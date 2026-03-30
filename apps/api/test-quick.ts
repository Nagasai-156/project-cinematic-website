import { buildStandaloneSite } from "./src/services/export/builder.js";
import fs from "fs/promises";

async function main() {
  const jobId = "mPgZClEDje";
  const framesDir = `./generated/${jobId}/frames`;
  const siteDir = `./generated/${jobId}/site`;

  const files = await fs.readdir(framesDir);
  const frameCount = files.filter((f) => f.endsWith(".jpg")).length;
  console.log(`Found ${frameCount} frames`);

  const doc: any = {
    version: "1.0",
    meta: { id: jobId, title: "Shadow & Light", description: "Cinematic photography", prompt: "photographer", generatedAt: new Date().toISOString(), totalScrollHeight: 600 },
    frameLayer: { totalFrames: frameCount, format: "jpeg", width: 1280, height: 720, pathPattern: "frames/frame-{index}.jpg", playback: { mode: "linear", interpolation: true, preload: "progressive", preloadAhead: 50 }, source: { imagePrompt: "", imageModel: "", videoPrompt: "", videoModel: "", videoDuration: 8, extractionFps: 30 } },
    webglLayer: { enabled: false, renderer: { alpha: true, antialias: true, maxPixelRatio: 2, adaptiveQuality: true }, postProcessing: { bloom: { enabled: false, intensity: 0, threshold: 0, radius: 0 }, vignette: { enabled: false, darkness: 0, offset: 0 }, noise: { enabled: false, opacity: 0 }, chromaticAberration: { enabled: false, offset: 0 } }, persistentNodes: [] },
    sections: [
      { id: "hero", name: "Hero", scrollRange: [0, 0.25], frameRange: [0, 179], htmlContent: { layout: "center", blocks: [{ type: "badge", text: "A Photographic Journal", animation: "fade-up" }, { type: "heading", level: 1, text: "Shadow & Light", animation: "fade-up" }, { type: "text", text: "Exploring light and darkness through cinematic photography", animation: "fade-up" }, { type: "button", text: "Enter Gallery", href: "#gallery", variant: "primary", animation: "fade-up" }] }, webglNodes: [], transition: { type: "crossfade", duration: 0.05 } },
      { id: "gallery", name: "Gallery", scrollRange: [0.27, 0.50], frameRange: [180, 359], htmlContent: { layout: "left", blocks: [{ type: "heading", level: 2, text: "The Midnight Gallery", animation: "slide-left" }, { type: "text", text: "Each frame tells a story captured between dusk and dawn.", animation: "slide-left" }] }, webglNodes: [], transition: { type: "crossfade", duration: 0.05 } },
      { id: "about", name: "About", scrollRange: [0.52, 0.72], frameRange: [360, 539], htmlContent: { layout: "right", blocks: [{ type: "heading", level: 2, text: "The Artist", animation: "fade-up" }, { type: "text", text: "A decade behind the lens. Every photo is a meditation on light.", animation: "fade-up" }, { type: "list", style: "checks", items: ["Narrative Storytelling", "Analogue & Digital", "Fine Art Printing"], animation: "fade-up" }] }, webglNodes: [], transition: { type: "slide-up", duration: 0.05 } },
      { id: "contact", name: "Contact", scrollRange: [0.75, 1.0], frameRange: [540, 719], htmlContent: { layout: "center", blocks: [{ type: "heading", level: 2, text: "Create Together", animation: "fade-up" }, { type: "text", text: "Available for commissions worldwide.", animation: "fade-up" }, { type: "button", text: "Get In Touch", href: "#", variant: "primary", animation: "fade-up" }] }, webglNodes: [], transition: { type: "blur", duration: 0.05 } },
    ],
    assets: { framesSize: 0, assetsSize: 0, items: [] },
    theme: {
      colors: { primary: "#1a1a1a", secondary: "#2a2a2a", accent: "#e8d5b7", background: "#0a0a0a", text: "#f0ece4", textMuted: "#8a8478" },
      fonts: { heading: "Cormorant Garamond", body: "Inter" },
      borderRadius: "sm", buttonStyle: "outline", spacing: "dramatic",
      customCSS: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600;700&family=Inter:wght@300;400;500&display=swap');
h1.cwb-heading{font-size:clamp(3.5rem,10vw,7rem);letter-spacing:0.05em;font-weight:300}
.cwb-badge{letter-spacing:0.2em;font-weight:300;border:1px solid rgba(232,213,183,0.2);background:rgba(10,10,10,0.4);backdrop-filter:blur(10px)}
.cwb-button-primary{background:transparent;border:1px solid #e8d5b7;color:#e8d5b7;letter-spacing:0.1em}
.cwb-button-primary:hover{background:#e8d5b7;color:#0a0a0a}`
    },
  };

  console.log("Building site...");
  await buildStandaloneSite(doc, framesDir, siteDir, {
    skipFrameCopy: true,
    framesBasePath: `/generated/${jobId}/frames/`,
  });

  const siteFiles = await fs.readdir(siteDir);
  console.log("Site files:", siteFiles);

  const js = await fs.readFile(`${siteDir}/main.js`, "utf-8");
  const match = js.match(/img\.src = '([^']+)'/);
  console.log("Frame URL pattern:", match?.[1] || "NOT FOUND");
  console.log("\nPreview: http://localhost:4050/generated/" + jobId + "/site/index.html");
}

main().catch((e) => console.error("FAILED:", e));
