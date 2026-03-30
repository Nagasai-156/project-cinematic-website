import { generateFromPrompt } from "./src/services/generation/pipeline.js";

async function main() {
  console.log("Testing full pipeline...\n");

  try {
    const result = await generateFromPrompt(
      "A dark cinematic portfolio for a photographer",
      (progress) => {
        console.log(`[${progress.stage}] Step ${progress.step}/${progress.totalSteps} (${Math.round(progress.progress * 100)}%) — ${progress.message}`);
      }
    );

    console.log("\n=== SUCCESS ===");
    console.log("Title:", result.document.meta.title);
    console.log("Sections:", result.document.sections.length);
    console.log("Total frames:", result.frames.totalFrames);
    console.log("Segments:", result.frames.segments.length);
    console.log("Output dir:", result.outputDir);
  } catch (error: any) {
    console.error("\n=== FAILED ===");
    console.error("Error:", error.message);
    console.error("Stack:", error.stack?.slice(0, 500));
  }
}

main();
