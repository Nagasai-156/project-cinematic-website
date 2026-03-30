import { getGeminiClient } from "./src/services/llm/client.js";
import fs from "fs/promises";

async function main() {
  const client = getGeminiClient();

  // Use first generated test image
  const imgPath = "./test-output/images/scene-99-test.png";

  try {
    await fs.access(imgPath);
  } catch {
    console.log("No test image found at", imgPath);
    console.log("Generating a test image first...");
    const { generateImage } = await import("./src/services/generation/image-gen.js");
    await generateImage("Dark photography studio with dramatic volumetric light beams from above, cinematic noir atmosphere, 16:9", "test", "./test-output/images", 99);
    console.log("Test image generated");
  }

  const imgBytes = (await fs.readFile(imgPath)).toString("base64");
  console.log("Image loaded, size:", Math.round(imgBytes.length / 1024), "KB base64");

  console.log("Calling Veo 3...");
  const operation = await client.models.generateVideos({
    model: "veo-3.0-generate-preview",
    prompt: "Slow dolly forward through a dark photography studio with volumetric light beams. Cinematic. 8 seconds.",
    image: { imageBytes: imgBytes, mimeType: "image/png" as const },
    config: { numberOfVideos: 1, durationSeconds: 8, aspectRatio: "16:9" as const },
  });

  console.log("Response type:", typeof operation);
  console.log("Response keys:", Object.keys(operation || {}));
  console.log("Has name?", !!(operation as any)?.name);
  console.log("Has generatedVideos?", !!(operation as any)?.generatedVideos);
  console.log("Full response (first 1000 chars):", JSON.stringify(operation).slice(0, 1000));
}

main();
