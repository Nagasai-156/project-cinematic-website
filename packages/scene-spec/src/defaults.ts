import type {
  CWBSceneDocument,
  FrameLayerConfig,
  WebGLLayerConfig,
  PostProcessingConfig,
  ThemeConfig,
  Transform,
} from "./types.js";

export const DEFAULT_TRANSFORM: Transform = {
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
};

export const DEFAULT_POST_PROCESSING: PostProcessingConfig = {
  bloom: { enabled: true, intensity: 0.5, threshold: 0.8, radius: 0.4 },
  vignette: { enabled: true, darkness: 0.5, offset: 0.5 },
  noise: { enabled: true, opacity: 0.03 },
  chromaticAberration: { enabled: false, offset: 0.002 },
};

export const DEFAULT_FRAME_LAYER: FrameLayerConfig = {
  totalFrames: 400,
  format: "webp",
  width: 1920,
  height: 1080,
  pathPattern: "frames/frame-{index}.webp",
  playback: {
    mode: "linear",
    interpolation: true,
    preload: "progressive",
    preloadAhead: 30,
  },
  source: {
    imagePrompt: "",
    imageModel: "flux-pro",
    videoPrompt: "",
    videoModel: "kling-2.0",
    videoDuration: 8,
    extractionFps: 50,
  },
};

export const DEFAULT_WEBGL_LAYER: WebGLLayerConfig = {
  enabled: true,
  renderer: {
    alpha: true,
    antialias: true,
    maxPixelRatio: 2,
    adaptiveQuality: true,
  },
  postProcessing: DEFAULT_POST_PROCESSING,
  persistentNodes: [],
};

export const THEMES: Record<string, ThemeConfig> = {
  "dark-cinematic": {
    colors: {
      primary: "#0a0a0f",
      secondary: "#1a1a2e",
      accent: "#e94560",
      background: "#000000",
      text: "#f0f0f0",
      textMuted: "#888899",
    },
    fonts: { heading: "Inter", body: "Inter" },
    borderRadius: "md",
    buttonStyle: "solid",
    spacing: "spacious",
    customCSS: "",
  },
  "light-clean": {
    colors: {
      primary: "#ffffff",
      secondary: "#f8f9fa",
      accent: "#2563eb",
      background: "#ffffff",
      text: "#111827",
      textMuted: "#6b7280",
    },
    fonts: { heading: "Inter", body: "Inter" },
    borderRadius: "lg",
    buttonStyle: "solid",
    spacing: "comfortable",
    customCSS: "",
  },
  "warm-sunset": {
    colors: {
      primary: "#1c1017",
      secondary: "#2d1b2e",
      accent: "#ff6b35",
      background: "#0f0a0a",
      text: "#ffeedd",
      textMuted: "#cc9977",
    },
    fonts: { heading: "Playfair Display", body: "Lora" },
    borderRadius: "sm",
    buttonStyle: "outline",
    spacing: "dramatic",
    customCSS: "",
  },
  "neon-cyber": {
    colors: {
      primary: "#0a0a1a",
      secondary: "#111133",
      accent: "#00ffaa",
      background: "#050510",
      text: "#e0e0ff",
      textMuted: "#6666aa",
    },
    fonts: { heading: "Space Grotesk", body: "JetBrains Mono" },
    borderRadius: "none",
    buttonStyle: "glow",
    spacing: "spacious",
    customCSS: "",
  },
  "minimal-mono": {
    colors: {
      primary: "#fafafa",
      secondary: "#f0f0f0",
      accent: "#000000",
      background: "#ffffff",
      text: "#111111",
      textMuted: "#777777",
    },
    fonts: { heading: "DM Sans", body: "DM Sans" },
    borderRadius: "sm",
    buttonStyle: "outline",
    spacing: "comfortable",
    customCSS: "",
  },
};

/** Creates a minimal valid scene document (useful for testing) */
export function createEmptyDocument(prompt: string): CWBSceneDocument {
  return {
    version: "1.0",
    meta: {
      id: crypto.randomUUID(),
      title: "Untitled",
      description: "",
      prompt,
      generatedAt: new Date().toISOString(),
      totalScrollHeight: 500,
    },
    frameLayer: { ...DEFAULT_FRAME_LAYER },
    webglLayer: { ...DEFAULT_WEBGL_LAYER },
    sections: [],
    assets: { framesSize: 0, assetsSize: 0, items: [] },
    theme: { ...THEMES["dark-cinematic"] },
  };
}
