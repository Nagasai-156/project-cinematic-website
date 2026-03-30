import { buildStandaloneSite } from "./src/services/export/builder.js";
import type { CWBSceneDocument } from "@cwb/scene-spec";
import fs from "fs/promises";

async function main() {
  // Use a minimal test document
  const doc: any = {
    version: "1.0",
    meta: { id: "test", title: "Test Site", description: "test", prompt: "test", generatedAt: new Date().toISOString(), totalScrollHeight: 500 },
    frameLayer: { totalFrames: 3, format: "jpeg", width: 1280, height: 720, pathPattern: "frames/frame-{index}.jpg", playback: { mode: "linear", interpolation: true, preload: "progressive", preloadAhead: 30 }, source: { imagePrompt: "", imageModel: "", videoPrompt: "", videoModel: "", videoDuration: 8, extractionFps: 30 } },
    webglLayer: { enabled: false, renderer: { alpha: true, antialias: true, maxPixelRatio: 2, adaptiveQuality: true }, postProcessing: { bloom: { enabled: false, intensity: 0, threshold: 0, radius: 0 }, vignette: { enabled: false, darkness: 0, offset: 0 }, noise: { enabled: false, opacity: 0 }, chromaticAberration: { enabled: false, offset: 0 } }, persistentNodes: [] },
    sections: [{ id: "hero", name: "Hero", scrollRange: [0, 1], frameRange: [0, 2], htmlContent: { layout: "center", blocks: [{ type: "heading", level: 1, text: "Hello World", animation: "fade-up" }] }, webglNodes: [], transition: { type: "crossfade", duration: 0.05 } }],
    assets: { framesSize: 0, assetsSize: 0, items: [] },
    theme: { colors: { primary: "#fff", secondary: "#ccc", accent: "#f00", background: "#000", text: "#fff", textMuted: "#999" }, fonts: { heading: "Inter", body: "Inter" }, borderRadius: "md", buttonStyle: "solid", spacing: "comfortable", customCSS: "" },
  };

  const outputDir = "./generated/test-site-build/site";
  const framesDir = "./generated/test-site-build/frames";

  // Create a fake frames dir
  await fs.mkdir(framesDir, { recursive: true });
  await fs.writeFile(`${framesDir}/frame-0001.jpg`, "fake");

  console.log("Building site...");
  await buildStandaloneSite(doc, framesDir, outputDir, {
    skipFrameCopy: true,
    framesBasePath: "../frames/",
  });

  // Check output
  const files = await fs.readdir(outputDir);
  console.log("Output files:", files);

  const html = await fs.readFile(`${outputDir}/index.html`, "utf-8");
  console.log("HTML length:", html.length);
  console.log("Has canvas:", html.includes("cwb-frame-canvas"));

  const js = await fs.readFile(`${outputDir}/main.js`, "utf-8");
  console.log("JS length:", js.length);
  console.log("Frames path in JS:", js.match(/img\.src = '([^']+)'/)?.[1] || "NOT FOUND");

  console.log("\nSUCCESS - site built at", outputDir);
}

main().catch(e => console.error("FAILED:", e.message));
