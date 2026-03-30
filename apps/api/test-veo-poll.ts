import { getGeminiClient } from "./src/services/llm/client.js";

async function main() {
  const client = getGeminiClient();

  // Poll the operation we created earlier
  const opName = "projects/ai-builder-490613/locations/us-central1/publishers/google/models/veo-3.0-generate-preview/operations/ea181fd8-6eb3-4db2-b7d7-dd05a0740f3a";

  console.log("Polling existing operation...");
  const status = await client.operations.get({ operationName: opName });

  console.log("Done?", status?.done);
  console.log("Keys:", Object.keys(status || {}));
  console.log("Full response (first 1000 chars):", JSON.stringify(status).slice(0, 1000));
}

main().catch(e => console.error("Error:", e.message?.slice(0, 300)));
