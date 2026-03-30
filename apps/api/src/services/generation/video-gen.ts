import { getGeminiClient } from "../llm/client.js";
import type { GeneratedImage } from "./image-gen.js";
import fs from "fs/promises";
import path from "path";

export interface GeneratedVideo {
  /** Local file path to saved video */
  filePath: string;
  /** Which scene this was generated for */
  sceneName: string;
  /** Video duration in seconds */
  duration: number;
}

/**
 * Generate cinematic videos using Veo 3 on Vertex AI.
 *
 * Flow: Takes a generated image + camera motion prompt → 8-second video.
 * Veo 3 creates smooth, cinematic camera movement through the scene.
 */
export async function generateVideo(
  image: GeneratedImage,
  videoPrompt: string,
  outputDir: string,
  index: number
): Promise<GeneratedVideo> {
  await fs.mkdir(outputDir, { recursive: true });

  // Try Veo 3 first, fall back to Veo 2
  try {
    return await generateWithVeo3(image, videoPrompt, outputDir, index);
  } catch (err) {
    console.log(`[video-gen] Veo 3 failed for "${image.sceneName}", trying Veo 2:`, (err as Error).message);
    return await generateWithVeo2(image, videoPrompt, outputDir, index);
  }
}

/**
 * Generate multiple videos sequentially for all scenes.
 * Videos are generated one at a time because Veo is slow (~60-120s per video).
 */
export async function generateAllVideos(
  images: GeneratedImage[],
  videoPrompts: string[],
  outputDir: string,
  onProgress?: (completed: number, total: number, sceneName: string) => void
): Promise<GeneratedVideo[]> {
  const results: GeneratedVideo[] = [];

  for (let i = 0; i < images.length; i++) {
    const image = images[i];
    const prompt = videoPrompts[i];

    console.log(`[video-gen] Generating video ${i + 1}/${images.length}: "${image.sceneName}"`);
    onProgress?.(i, images.length, image.sceneName);

    const video = await generateVideo(image, prompt, outputDir, i);
    results.push(video);

    onProgress?.(i + 1, images.length, image.sceneName);
  }

  return results;
}

/**
 * Veo 3 — Google's latest video generation model.
 * Supports image-to-video with camera motion prompts.
 */
async function generateWithVeo3(
  image: GeneratedImage,
  videoPrompt: string,
  outputDir: string,
  index: number
): Promise<GeneratedVideo> {
  const client = getGeminiClient();

  const prompt = `Smooth cinematic camera movement: ${videoPrompt}. Maintain consistent lighting and atmosphere throughout. No cuts, no transitions — one continuous smooth camera move. Professional cinematography quality.`;

  // Read the image file for image-to-video
  const imageBytes = image.base64 || (await fs.readFile(image.filePath)).toString("base64");

  const operation = await client.models.generateVideos({
    model: "veo-3.0-generate-preview",
    prompt,
    image: {
      imageBytes,
      mimeType: image.mimeType as "image/png" | "image/jpeg",
    },
    config: {
      numberOfVideos: 1,
      durationSeconds: 8,
      aspectRatio: "16:9",
      personGeneration: "allow_all",
    },
  });

  // Poll for completion — Veo is async, can take 60-180 seconds
  const completedOperation = await pollForCompletion(client, operation);

  // Save the video (handles both URI and inline bytes)
  const filePath = path.join(outputDir, `scene-${index}-${sanitize(image.sceneName)}.mp4`);
  await extractAndSaveVideo(completedOperation, "Veo 3", filePath);

  return {
    filePath,
    sceneName: image.sceneName,
    duration: 8,
  };
}

/**
 * Veo 2 — Fallback video generation model.
 */
async function generateWithVeo2(
  image: GeneratedImage,
  videoPrompt: string,
  outputDir: string,
  index: number
): Promise<GeneratedVideo> {
  const client = getGeminiClient();

  const prompt = `Smooth cinematic camera movement through an environment: ${videoPrompt}. No people, no faces. One continuous smooth camera move, no cuts. Architecture and scenery only.`;

  const imageBytes = image.base64 || (await fs.readFile(image.filePath)).toString("base64");

  const operation = await client.models.generateVideos({
    model: "veo-2.0-generate-001",
    prompt,
    image: {
      imageBytes,
      mimeType: image.mimeType as "image/png" | "image/jpeg",
    },
    config: {
      numberOfVideos: 1,
      durationSeconds: 8,
      aspectRatio: "16:9",
      personGeneration: "allow_all",
    },
  });

  const completedOperation = await pollForCompletion(client, operation);

  const filePath = path.join(outputDir, `scene-${index}-${sanitize(image.sceneName)}.mp4`);
  await extractAndSaveVideo(completedOperation, "Veo 2", filePath);

  return {
    filePath,
    sceneName: image.sceneName,
    duration: 8,
  };
}

/**
 * Extract video from a completed Veo operation.
 * The video can be returned as a URI (GCS) or inline as videoBytes (base64).
 * If it's bytes, save to a temp file and return that path.
 */
async function extractAndSaveVideo(
  result: any,
  modelName: string,
  filePath: string
): Promise<void> {
  const video = result.generatedVideos?.[0] || result.response?.generatedVideos?.[0];

  if (!video) {
    // Check for safety filter
    if (result.raiMediaFilteredCount || result.raiMediaFilteredReasons) {
      throw new Error(`${modelName} video was blocked by safety filter: ${result.raiMediaFilteredReasons?.[0] || "unknown reason"}`);
    }
    console.error(`[video-gen] ${modelName} response:`, JSON.stringify(result).slice(0, 500));
    throw new Error(`${modelName} returned no video`);
  }

  // Option 1: Video returned as URI (download it)
  if (video.video?.uri) {
    await downloadVideo(video.video.uri, filePath);
    return;
  }

  // Option 2: Video returned as inline bytes (save directly)
  if (video.video?.videoBytes) {
    const buffer = Buffer.from(video.video.videoBytes, "base64");
    await fs.writeFile(filePath, buffer);
    console.log(`[video-gen] Saved ${modelName} video (${Math.round(buffer.length / 1024)}KB) to ${filePath}`);
    return;
  }

  console.error(`[video-gen] ${modelName} video structure:`, JSON.stringify(video).slice(0, 500));
  throw new Error(`${modelName} returned video in unknown format`);
}

/**
 * Poll a Veo operation until it completes.
 * Uses ai.operations.getVideosOperation() as per the Google GenAI SDK docs.
 *
 * Pattern from SDK docs:
 *   while (!operation.done) {
 *     await sleep(10000);
 *     operation = await ai.operations.getVideosOperation({operation: operation});
 *   }
 *   console.log(operation.response?.generatedVideos?.[0]?.video?.uri);
 */
async function pollForCompletion(
  client: ReturnType<typeof getGeminiClient>,
  operation: any,
  maxWaitMs: number = 300000 // 5 minutes max
): Promise<any> {
  // If the operation already has results, return immediately
  if (operation.done && operation.response?.generatedVideos?.length > 0) {
    return operation.response;
  }

  if (!operation.name) {
    throw new Error("Video generation returned no operation name — cannot poll for result");
  }

  console.log(`[video-gen] Polling operation: ${operation.name}`);
  const startTime = Date.now();
  const pollIntervalMs = 15000; // Check every 15 seconds

  let currentOp = operation;

  let consecutiveErrors = 0;

  while (Date.now() - startTime < maxWaitMs) {
    await new Promise((r) => setTimeout(r, pollIntervalMs));

    const elapsed = Math.round((Date.now() - startTime) / 1000);
    console.log(`[video-gen] Polling... ${elapsed}s elapsed`);

    try {
      // Use the SDK's getVideosOperation method
      currentOp = await client.operations.getVideosOperation({ operation: currentOp });
      consecutiveErrors = 0; // Reset on success

      if (currentOp?.done) {
        console.log(`[video-gen] Operation completed after ${elapsed}s`);
        return currentOp.response || currentOp;
      }
    } catch (pollErr: any) {
      consecutiveErrors++;
      console.warn(`[video-gen] Poll error (attempt ${consecutiveErrors}): ${pollErr.message}`);
      // Allow up to 5 consecutive poll failures before giving up
      if (consecutiveErrors >= 5) {
        throw new Error(`Video polling failed after ${consecutiveErrors} retries: ${pollErr.message}`);
      }
      // Wait a bit longer before retrying
      await new Promise((r) => setTimeout(r, 5000));
    }
  }

  throw new Error(`Video generation timed out after ${maxWaitMs / 1000}s`);
}

/**
 * Download a video from a URL or GCS URI to a local file.
 */
async function downloadVideo(uri: string, filePath: string): Promise<void> {
  if (uri.startsWith("gs://")) {
    // GCS URI — use the Google Cloud Storage client or signed URL
    // For now, use the REST API to download
    const bucket = uri.split("/")[2];
    const objectPath = uri.split("/").slice(3).join("/");
    const url = `https://storage.googleapis.com/${bucket}/${objectPath}`;

    const response = await fetch(url);
    if (!response.ok) {
      // Try with auth header
      const { GoogleAuth } = await import("google-auth-library");
      const auth = new GoogleAuth();
      const client = await auth.getClient();
      const token = await client.getAccessToken();

      const authResponse = await fetch(
        `https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(objectPath)}?alt=media`,
        { headers: { Authorization: `Bearer ${token.token}` } }
      );

      if (!authResponse.ok) throw new Error(`Failed to download video: ${authResponse.statusText}`);
      const buffer = Buffer.from(await authResponse.arrayBuffer());
      await fs.writeFile(filePath, buffer);
      return;
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(filePath, buffer);
  } else {
    // Regular HTTP URL
    const response = await fetch(uri);
    if (!response.ok) throw new Error(`Failed to download video: ${response.statusText}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(filePath, buffer);
  }
}

function sanitize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30);
}
