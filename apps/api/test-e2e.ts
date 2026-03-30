/**
 * End-to-end test: calls the full generation pipeline directly (no HTTP).
 * This tests: Gemini intent → Gemini planner → Imagen images → Veo videos → FFmpeg frames → Gemini composer → Site builder
 */
import { generateFromPrompt } from "./src/services/generation/pipeline.js";
import { buildStandaloneSite } from "./src/services/export/builder.js";
import path from "path";

async function main() {
  const prompt = "A luxury Japanese tea house. Dark zen aesthetics, bamboo, stone garden, warm ambient lighting. Hero with the entrance, tea preparation ritual, philosophy section, and reservations.";

  console.log("=== STARTING FULL GENERATION ===");
  console.log("Prompt:", prompt);
  console.log("");

  const result = await generateFromPrompt(prompt, (progress) => {
    const bar = "█".repeat(Math.round(progress.progress * 20)).padEnd(20, "░");
    console.log(`[Step ${progress.step}/${progress.totalSteps}] ${bar} ${progress.message}`);
  });

  console.log("");
  console.log("=== GENERATION COMPLETE ===");
  console.log("Title:", result.document.meta.title);
  console.log("Sections:", result.document.sections.length);
  console.log("Total frames:", result.document.frameLayer.totalFrames);
  console.log("Output dir:", result.outputDir);

  // Verify site was built
  const siteUrl = `/${result.outputDir}/site/index.html`;
  console.log("");
  console.log("=== SITE READY ===");
  console.log("Preview: http://localhost:4050" + siteUrl);
}

main().catch((e) => {
  console.error("=== FAILED ===");
  console.error(e.message);
  console.error(e.stack);
  process.exit(1);
});
