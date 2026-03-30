import { getGeminiClient } from "../llm/client.js";
import fs from "fs/promises";
import path from "path";

export interface GeneratedImage {
  /** Local file path to saved image */
  filePath: string;
  /** Base64 data */
  base64: string;
  /** MIME type */
  mimeType: string;
  /** Which scene this was generated for */
  sceneName: string;
}

/**
 * Generate cinematic images using Google's AI models on Vertex AI.
 *
 * Strategy:
 * - Primary: Imagen 3.0 (best quality for cinematic backgrounds)
 * - Fallback: Nano Banana (Gemini Flash Image — fast, good quality)
 */
export async function generateImage(
  imagePrompt: string,
  sceneName: string,
  outputDir: string,
  index: number
): Promise<GeneratedImage> {
  await fs.mkdir(outputDir, { recursive: true });

  // Try Imagen 3 first (highest quality), fall back to Nano Banana
  try {
    return await generateWithImagen(imagePrompt, sceneName, outputDir, index);
  } catch (err) {
    console.log(`[image-gen] Imagen 3 failed for "${sceneName}", trying Nano Banana:`, (err as Error).message);
    return await generateWithNanoBanana(imagePrompt, sceneName, outputDir, index);
  }
}

/**
 * Generate multiple images in parallel for all video scenes.
 */
export async function generateAllImages(
  scenes: { name: string; imagePrompt: string }[],
  outputDir: string,
  onProgress?: (completed: number, total: number) => void
): Promise<GeneratedImage[]> {
  const results: GeneratedImage[] = [];

  // Generate sequentially to avoid rate limits (Vertex AI has strict RPM)
  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    console.log(`[image-gen] Generating image ${i + 1}/${scenes.length}: "${scene.name}"`);

    const image = await generateImage(scene.imagePrompt, scene.name, outputDir, i);
    results.push(image);

    onProgress?.(i + 1, scenes.length);
  }

  return results;
}

/**
 * Imagen 3.0 — Google's best image generation model.
 * Produces highest quality cinematic backgrounds.
 */
async function generateWithImagen(
  prompt: string,
  sceneName: string,
  outputDir: string,
  index: number
): Promise<GeneratedImage> {
  const client = getGeminiClient();

  const response = await client.models.generateImages({
    model: "imagen-3.0-generate-002",
    prompt: `Ultra-cinematic, wide-angle 16:9, photorealistic, 8K quality, dramatic lighting: ${prompt}`,
    config: {
      numberOfImages: 1,
      aspectRatio: "16:9",
      outputMimeType: "image/png",
    },
  });

  const image = response.generatedImages?.[0];
  if (!image?.image?.imageBytes) {
    throw new Error("Imagen returned no image data");
  }

  const filePath = path.join(outputDir, `scene-${index}-${sanitize(sceneName)}.png`);
  const buffer = Buffer.from(image.image.imageBytes, "base64");
  await fs.writeFile(filePath, buffer);

  return {
    filePath,
    base64: image.image.imageBytes,
    mimeType: "image/png",
    sceneName,
  };
}

/**
 * Nano Banana (Gemini 2.5 Flash Image) — fast image generation.
 * Good fallback when Imagen is rate-limited or unavailable.
 */
async function generateWithNanoBanana(
  prompt: string,
  sceneName: string,
  outputDir: string,
  index: number
): Promise<GeneratedImage> {
  const client = getGeminiClient();

  const response = await client.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: `Generate a cinematic, ultra-wide 16:9 image: ${prompt}. Make it photorealistic with dramatic lighting, depth, and cinematic color grading. No text or UI elements.`,
    config: {
      responseModalities: ["TEXT", "IMAGE"],
      maxOutputTokens: 500,
    },
  });

  // Extract image from response parts
  const parts = response.candidates?.[0]?.content?.parts || [];
  const imagePart = parts.find((p: any) => p.inlineData?.mimeType?.startsWith("image/"));

  if (!imagePart?.inlineData?.data || !imagePart?.inlineData?.mimeType) {
    throw new Error("Nano Banana returned no image");
  }

  const imageData: string = imagePart.inlineData.data;
  const imageMime: string = imagePart.inlineData.mimeType;

  const filePath = path.join(outputDir, `scene-${index}-${sanitize(sceneName)}.png`);
  const buffer = Buffer.from(imageData, "base64");
  await fs.writeFile(filePath, buffer);

  return {
    filePath,
    base64: imageData,
    mimeType: imageMime,
    sceneName,
  };
}

function sanitize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30);
}
