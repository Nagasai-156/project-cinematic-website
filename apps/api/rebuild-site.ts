import { buildStandaloneSite } from "./src/services/export/builder.js";
import fs from "fs/promises";
import path from "path";

async function main() {
  // Find the job with 720 frames
  const jobId = "mPgZClEDje"; // latest job with 720 frames
  const baseDir = `./generated/${jobId}`;
  const framesDir = `${baseDir}/frames`;
  const siteDir = `${baseDir}/site`;

  // Check frames exist
  const frames = (await fs.readdir(framesDir)).filter(f => f.endsWith(".jpg"));
  console.log(`Found ${frames.length} frames in ${framesDir}`);

  // Create a minimal but correct document for this job
  const doc: any = {
    version: "1.0",
    meta: { id: jobId, title: "Shadow & Light: A Photographic Journal", description: "A cinematic photography portfolio", prompt: "photographer portfolio", generatedAt: new Date().toISOString(), totalScrollHeight: 600 },
    frameLayer: { totalFrames: frames.length, format: "jpeg", width: 1280, height: 720, pathPattern: "frames/frame-{index}.jpg", playback: { mode: "linear", interpolation: true, preload: "progressive", preloadAhead: 50 }, source: { imagePrompt: "", imageModel: "imagen-3.0", videoPrompt: "", videoModel: "veo-3.0", videoDuration: 8, extractionFps: 30 } },
    webglLayer: { enabled: true, renderer: { alpha: true, antialias: true, maxPixelRatio: 2, adaptiveQuality: true }, postProcessing: { bloom: { enabled: true, intensity: 0.3, threshold: 0.8, radius: 0.5 }, vignette: { enabled: true, darkness: 0.6, offset: 0.9 }, noise: { enabled: true, opacity: 0.03 }, chromaticAberration: { enabled: false, offset: 0 } }, persistentNodes: [] },
    sections: [
      { id: "hero", name: "Hero", scrollRange: [0, 0.25], frameRange: [0, 179], htmlContent: { layout: "center", blocks: [{ type: "badge", text: "A Photographic Journal" }, { type: "heading", level: 1, text: "Shadow & Light", animation: "split-chars" }, { type: "text", text: "Exploring the interplay between darkness and illumination through cinematic photography", animation: "fade-up" }, { type: "button", text: "Enter The Gallery", href: "#gallery", variant: "primary", animation: "fade-up" }] }, webglNodes: [], transition: { type: "crossfade", duration: 0.05 } },
      { id: "gallery", name: "The Gallery", scrollRange: [0.27, 0.50], frameRange: [180, 359], htmlContent: { layout: "left", blocks: [{ type: "heading", level: 2, text: "The Midnight Gallery", animation: "slide-left" }, { type: "text", text: "Each frame tells a story. A collection of moments captured between dusk and dawn, where light dances with shadow.", animation: "slide-left" }] }, webglNodes: [], transition: { type: "crossfade", duration: 0.05 } },
      { id: "about", name: "The Artist", scrollRange: [0.52, 0.72], frameRange: [360, 539], htmlContent: { layout: "right", blocks: [{ type: "heading", level: 2, text: "The Artist", animation: "fade-up" }, { type: "text", text: "With over a decade behind the lens, every photograph is a meditation on light, form, and the invisible threads that connect us.", animation: "fade-up" }, { type: "list", style: "checks", items: ["Narrative Storytelling", "Analogue & Digital Process", "Fine Art Printing"], animation: "fade-up" }] }, webglNodes: [], transition: { type: "slide-up", duration: 0.05 } },
      { id: "contact", name: "Collaborate", scrollRange: [0.75, 1.0], frameRange: [540, 719], htmlContent: { layout: "center", blocks: [{ type: "heading", level: 2, text: "Let's Create Together", animation: "fade-up" }, { type: "text", text: "Available for editorial, commercial, and fine art commissions worldwide.", animation: "fade-up" }, { type: "button", text: "Get In Touch", href: "mailto:hello@shadowandlight.com", variant: "primary", animation: "fade-up" }] }, webglNodes: [], transition: { type: "blur", duration: 0.05 } },
    ],
    assets: { framesSize: frames.length * 35000, assetsSize: 0, items: [] },
    theme: { colors: { primary: "#1a1a1a", secondary: "#2a2a2a", accent: "#e8d5b7", background: "#0a0a0a", text: "#f0ece4", textMuted: "#8a8478" }, fonts: { heading: "Cormorant Garamond", body: "Inter" }, borderRadius: "sm", buttonStyle: "outline", spacing: "dramatic", customCSS: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=Inter:wght@300;400;500&display=swap');\n\nh1.cwb-heading { font-size: clamp(3.5rem, 10vw, 7rem); letter-spacing: 0.05em; font-weight: 300; }\n.cwb-badge { font-family: 'Inter', sans-serif; letter-spacing: 0.2em; font-weight: 300; border: 1px solid rgba(232,213,183,0.2); background: rgba(10,10,10,0.4); backdrop-filter: blur(10px); }\n.cwb-button-primary { background: transparent; border: 1px solid #e8d5b7; color: #e8d5b7; letter-spacing: 0.1em; }\n.cwb-button-primary:hover { background: #e8d5b7; color: #0a0a0a; }\n.cwb-text { font-weight: 300; letter-spacing: 0.02em; }\n.cwb-list li { color: #e8d5b7; font-weight: 300; }` },
  };

  console.log("Building site...");
  await buildStandaloneSite(doc, framesDir, siteDir, {
    skipFrameCopy: true,
    framesBasePath: "../frames/",
  });

  console.log("Site built at", siteDir);
  console.log("Preview URL: http://localhost:4050/generated/" + jobId + "/site/index.html");
}

main().catch(e => console.error("FAILED:", e.message));
