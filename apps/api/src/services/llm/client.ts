import { GoogleGenAI } from "@google/genai";

/**
 * Shared Gemini client — uses Vertex AI with your $300 free credits.
 *
 * Setup:
 * 1. Set GOOGLE_CLOUD_PROJECT in .env (your GCP project ID)
 * 2. Set GOOGLE_CLOUD_LOCATION in .env (e.g., "us-central1")
 * 3. Authenticate via: gcloud auth application-default login
 *    OR set GOOGLE_API_KEY for the simpler AI Studio route
 */

let _client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (_client) return _client;

  const apiKey = process.env.GOOGLE_API_KEY;
  const project = process.env.GOOGLE_CLOUD_PROJECT;
  const location = process.env.GOOGLE_CLOUD_LOCATION || "us-central1";

  if (apiKey) {
    // Simple route: Google AI Studio API key
    _client = new GoogleGenAI({ apiKey });
  } else if (project) {
    // Vertex AI route: uses Application Default Credentials
    _client = new GoogleGenAI({
      vertexai: true,
      project,
      location,
    });
  } else {
    throw new Error(
      "Missing AI config. Set either:\n" +
      "  GOOGLE_API_KEY (for Google AI Studio)\n" +
      "  GOOGLE_CLOUD_PROJECT (for Vertex AI with $300 free credits)"
    );
  }

  return _client;
}

// Default model — Gemini 2.5 Pro for best quality
export const GEMINI_MODEL = "gemini-2.5-pro";

/**
 * Helper: call Gemini and get text response.
 */
export async function callGemini(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000
): Promise<string> {
  const client = getGeminiClient();
  const maxRetries = 4;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await client.models.generateContent({
        model: GEMINI_MODEL,
        contents: userMessage,
        config: {
          systemInstruction: systemPrompt,
          maxOutputTokens: maxTokens,
          temperature: 0.7,
          thinkingConfig: { thinkingBudget: 1024 },
        },
      });

      const text = response.text;
      if (!text) throw new Error("Empty response from Gemini");
      return text;
    } catch (error: any) {
      const isRetryable = error?.message?.includes("429") || error?.message?.includes("RESOURCE_EXHAUSTED") || error?.message?.includes("fetch failed") || error?.message?.includes("ECONNRESET") || error?.message?.includes("socket") || error?.message?.includes("timeout") || error?.message?.includes("503") || error?.message?.includes("500");
      if (isRetryable && attempt < maxRetries) {
        const wait = Math.pow(2, attempt + 1) * 1000;
        console.log(`[llm] Error: ${error.message?.substring(0, 60)}, retrying in ${wait / 1000}s (${attempt + 1}/${maxRetries})...`);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
      throw error;
    }
  }
  throw new Error("Max retries exceeded");
}

/**
 * Helper: extract JSON from LLM response text.
 * Uses multiple strategies to handle messy LLM output.
 */
export function extractJSON(text: string): any {
  // Strategy 1: Try to find JSON block in markdown code fence
  const codeBlockMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)```/);
  if (codeBlockMatch) {
    try {
      return JSON.parse(codeBlockMatch[1].trim());
    } catch {
      // Code block found but not valid JSON; try to repair it
      const repaired = repairJSON(codeBlockMatch[1].trim());
      if (repaired) return repaired;
    }
  }

  // Strategy 2: Try parsing the whole text directly (if it's just JSON)
  try {
    return JSON.parse(text.trim());
  } catch {
    // Not pure JSON, continue
  }

  // Strategy 3: Find a balanced JSON object using brace counting
  const balanced = extractBalancedJSON(text);
  if (balanced) {
    try {
      return JSON.parse(balanced);
    } catch {
      const repaired = repairJSON(balanced);
      if (repaired) return repaired;
    }
  }

  // Strategy 4: Greedy regex as last resort
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      const repaired = repairJSON(jsonMatch[0]);
      if (repaired) return repaired;
    }
  }

  throw new Error("No JSON found in AI response");
}

/**
 * Extract a balanced JSON object from text by counting braces.
 */
function extractBalancedJSON(text: string): string | null {
  const start = text.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];

    if (escape) {
      escape = false;
      continue;
    }
    if (ch === "\\") {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        return text.substring(start, i + 1);
      }
    }
  }

  // If braces never balanced (truncated response), close them
  if (depth > 0) {
    let truncated = text.substring(start);
    // Remove any trailing incomplete key-value pair
    truncated = truncated.replace(/,\s*"[^"]*"?\s*:?\s*[^,}\]]*$/, "");
    // Close open arrays and objects
    while (depth > 0) {
      truncated += "}";
      depth--;
    }
    try {
      return truncated;
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Attempt to repair common JSON issues from LLM output.
 */
function repairJSON(text: string): any | null {
  let fixed = text;
  try {
    // Remove trailing commas before } or ]
    fixed = fixed.replace(/,\s*([}\]])/g, "$1");
    // Remove JavaScript-style comments
    fixed = fixed.replace(/\/\/[^\n]*/g, "");
    return JSON.parse(fixed);
  } catch {
    // Try even more aggressive repair: truncated JSON
    try {
      // Remove last incomplete entry and close brackets
      fixed = fixed.replace(/,\s*"[^"]*"?\s*:?\s*[^,}\]]*$/, "");
      // Count open brackets and close them
      const openBraces = (fixed.match(/{/g) || []).length;
      const closeBraces = (fixed.match(/}/g) || []).length;
      const openBrackets = (fixed.match(/\[/g) || []).length;
      const closeBrackets = (fixed.match(/]/g) || []).length;
      for (let i = 0; i < openBrackets - closeBrackets; i++) fixed += "]";
      for (let i = 0; i < openBraces - closeBraces; i++) fixed += "}";
      fixed = fixed.replace(/,\s*([}\]])/g, "$1");
      return JSON.parse(fixed);
    } catch {
      return null;
    }
  }
}
