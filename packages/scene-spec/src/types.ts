// ============================================================================
// CWB Scene Document Specification v1.0
// The canonical format for cinematic website experiences.
// Hybrid architecture: AI video frames (base) + WebGL overlay + HTML content
// ============================================================================

/** Root document — everything needed to render a cinematic website */
export interface CWBSceneDocument {
  version: "1.0";
  meta: SceneMeta;
  frameLayer: FrameLayerConfig;
  webglLayer: WebGLLayerConfig;
  sections: Section[];
  assets: AssetManifest;
  theme: ThemeConfig;
  /** Optional multi-video segments (different cinematic for different sections) */
  videoSegments?: VideoSegment[];
}

// ---------------------------------------------------------------------------
// Meta
// ---------------------------------------------------------------------------

export interface SceneMeta {
  id: string;
  title: string;
  description: string;
  prompt: string;
  generatedAt: string;
  totalScrollHeight: number; // in vh units (e.g., 500 = 5x viewport)
}

// ---------------------------------------------------------------------------
// Layer 1: Frame Layer (AI Video → Extracted Frames → Scroll Playback)
// ---------------------------------------------------------------------------

export interface FrameLayerConfig {
  /** Total number of extracted frames */
  totalFrames: number;
  /** Frame image format */
  format: "webp" | "jpeg" | "png";
  /** Frame dimensions */
  width: number;
  height: number;
  /** Path pattern for frames: e.g., "frames/frame-{index}.webp" */
  pathPattern: string;
  /** Playback configuration */
  playback: FramePlayback;
  /** Source video info (for regeneration) */
  source: FrameSource;
}

export interface FramePlayback {
  /** How scroll maps to frames */
  mode: "linear" | "eased" | "keyframed";
  /** Easing function name (when mode is "eased") */
  easing?: string;
  /** Specific scroll-to-frame keyframes (when mode is "keyframed") */
  keyframes?: FrameKeyframe[];
  /** Enable frame interpolation for smoother playback */
  interpolation: boolean;
  /** Preload strategy */
  preload: "all" | "progressive" | "viewport";
  /** Number of frames to preload ahead */
  preloadAhead: number;
}

export interface FrameKeyframe {
  /** Scroll progress (0.0 to 1.0) */
  scroll: number;
  /** Frame index */
  frame: number;
}

export interface FrameSource {
  /** Original AI prompt used for image generation */
  imagePrompt: string;
  /** AI model used for image (e.g., "flux-pro", "dall-e-4") */
  imageModel: string;
  /** Original AI prompt used for video generation */
  videoPrompt: string;
  /** AI model used for video (e.g., "kling-2.0", "runway-gen3") */
  videoModel: string;
  /** Video duration in seconds */
  videoDuration: number;
  /** FPS used for frame extraction */
  extractionFps: number;
}

// ---------------------------------------------------------------------------
// Layer 2: WebGL Overlay (Interactive 3D elements on top of frames)
// ---------------------------------------------------------------------------

export interface WebGLLayerConfig {
  /** Whether WebGL layer is enabled */
  enabled: boolean;
  /** Renderer settings */
  renderer: RendererConfig;
  /** Post-processing effects */
  postProcessing: PostProcessingConfig;
  /** Global WebGL nodes that persist across all sections */
  persistentNodes: WebGLNode[];
}

export interface RendererConfig {
  /** Use transparent background (to show frame layer beneath) */
  alpha: true;
  /** Antialiasing */
  antialias: boolean;
  /** Pixel ratio cap */
  maxPixelRatio: number;
  /** Enable adaptive quality */
  adaptiveQuality: boolean;
}

export interface PostProcessingConfig {
  bloom: { enabled: boolean; intensity: number; threshold: number; radius: number };
  vignette: { enabled: boolean; darkness: number; offset: number };
  noise: { enabled: boolean; opacity: number };
  chromaticAberration: { enabled: boolean; offset: number };
}

/** A 3D node in the WebGL overlay */
export interface WebGLNode {
  id: string;
  type: WebGLNodeType;
  props: Record<string, unknown>;
  transform: Transform;
  /** Scroll-driven animation bindings */
  scrollAnimation?: ScrollAnimation;
  /** Interaction bindings */
  interactions?: Interaction[];
  children?: WebGLNode[];
}

export type WebGLNodeType =
  | "group"
  | "particles"
  | "text3d"
  | "floating-element"
  | "light-rays"
  | "fog-plane"
  | "glass-card"
  | "mesh"
  | "gltf-model"
  | "ring"
  | "sphere"
  | "plane";

export interface Transform {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

export interface ScrollAnimation {
  /** Scroll range this animation is active (0.0 to 1.0) */
  scrollRange: [number, number];
  /** Properties to animate */
  tracks: AnimationTrack[];
}

export interface AnimationTrack {
  /** Property path (e.g., "transform.position.y", "props.opacity") */
  property: string;
  /** Start and end values */
  from: number;
  to: number;
  /** Easing function */
  easing: EasingType;
}

export type EasingType =
  | "linear"
  | "easeInQuad"
  | "easeOutQuad"
  | "easeInOutQuad"
  | "easeInCubic"
  | "easeOutCubic"
  | "easeInOutCubic"
  | "easeOutExpo"
  | "easeInOutExpo"
  | "spring";

export interface Interaction {
  trigger: "hover" | "click" | "proximity";
  effect: InteractionEffect;
}

export interface InteractionEffect {
  type: "scale" | "glow" | "reveal" | "rotate" | "bounce" | "ripple";
  config: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Sections (Logical content sections mapped to scroll ranges)
// ---------------------------------------------------------------------------

export interface Section {
  id: string;
  name: string;
  /** Scroll range this section occupies (0.0 to 1.0) */
  scrollRange: [number, number];
  /** Frame range for this section */
  frameRange: [number, number];
  /** How frames are displayed in this section */
  frameEffect: FrameEffect;
  /** HTML content overlay for this section */
  htmlContent: HTMLContent;
  /** WebGL nodes specific to this section (appear/disappear with scroll) */
  webglNodes: WebGLNode[];
  /** Section transition style */
  transition: SectionTransition;
}

// ---------------------------------------------------------------------------
// Frame Effects — How frames are used per section
// ---------------------------------------------------------------------------

export interface FrameEffect {
  /** How frames play in response to scroll */
  playback: FramePlaybackMode;
  /** How frames are visually presented */
  display: FrameDisplayMode;
  /** Visual filter/treatment applied to frames */
  filter?: FrameFilter;
  /** Speed multiplier (0.5 = slow, 2 = fast). Default 1 */
  speed?: number;
}

/** How frames play back within this section */
export type FramePlaybackMode =
  | "scroll-forward"       // Normal: scroll down = play forward (default)
  | "scroll-bidirectional" // Play forward on scroll down, reverse on scroll up
  | "freeze"               // Hold one specific frame while content overlays
  | "speed-ramp"           // Start slow, accelerate, slow down at end
  | "ping-pong"            // Loop forward then backward within frame range
  | "jump-cut"             // Skip frames (every Nth frame) for dramatic effect
  | "none";                // No frames — pure content section (static background)

/** How the frame is visually displayed */
export type FrameDisplayMode =
  | "fullscreen"           // Full viewport cover (default)
  | "letterbox"            // Cinematic bars top/bottom (2.35:1 ratio)
  | "split-left"           // Frame on left half, content on right
  | "split-right"          // Frame on right half, content on left
  | "circle-mask"          // Frame visible through a circular window
  | "device-mockup"        // Frame inside a laptop/phone mockup
  | "parallax"             // Frame scrolls slower than content (depth effect)
  | "ken-burns"            // Slow zoom + pan on a frozen/slow frame
  | "picture-in-picture"   // Small frame floating, content is main
  | "gallery-grid"         // Multiple small frames in a grid layout
  | "fade-to-solid";       // Frame fades to solid background color at edges

/** Visual filter applied to the frame */
export type FrameFilter =
  | "none"                 // Raw frame as-is
  | "color-shift"          // Gradual color temperature change across scroll
  | "progressive-blur"     // Start blurred, sharpen as you scroll
  | "zoom-in"              // Frame scales up while scrolling through section
  | "horizontal-pan"       // Pan across a frame horizontally
  | "glitch"               // Glitch/distortion effect at transition points
  | "rgb-split"            // RGB channel separation on fast scroll
  | "pixelate-reveal"      // Start pixelated, reveal full clarity
  | "duotone"              // Apply duotone color grade
  | "vignette-focus"       // Strong vignette focuses on center
  | "grain-heavy";         // Heavy film grain overlay

export interface HTMLContent {
  /** Layout positioning */
  layout: "center" | "left" | "right" | "split" | "fullscreen" | "bottom"
    | "stacked" | "asymmetric" | "scattered" | "minimal" | "hero-mega";
  /** Content blocks */
  blocks: ContentBlock[];
  /** Per-section custom CSS class name (AI generates matching CSS in theme.customCSS) */
  customClass?: string;
  /** Per-section inline style overrides */
  customStyles?: Record<string, string>;
}

export type ContentBlock =
  | HeadingBlock
  | TextBlock
  | ButtonBlock
  | ImageBlock
  | SpacerBlock
  | FormBlock
  | NavBlock
  | StatBlock
  | GridBlock
  | TestimonialBlock
  | BadgeBlock
  | DividerBlock
  | ListBlock;

export interface HeadingBlock {
  type: "heading";
  level: 1 | 2 | 3;
  text: string;
  animation: TextAnimation;
}

export interface TextBlock {
  type: "text";
  text: string;
  animation: TextAnimation;
}

export interface ButtonBlock {
  type: "button";
  text: string;
  href: string;
  variant: "primary" | "secondary" | "ghost";
  animation: TextAnimation;
}

export interface ImageBlock {
  type: "image";
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface SpacerBlock {
  type: "spacer";
  height: number;
}

export interface FormBlock {
  type: "form";
  fields: { name: string; type: "text" | "email" | "textarea"; placeholder: string }[];
  submitText: string;
}

export interface NavBlock {
  type: "nav";
  links: { text: string; sectionId: string }[];
}

export interface StatBlock {
  type: "stat";
  items: { value: string; label: string }[];
  animation: TextAnimation;
}

export interface GridBlock {
  type: "grid";
  columns: 2 | 3 | 4;
  items: { title: string; description: string; icon?: string }[];
  animation: TextAnimation;
}

export interface TestimonialBlock {
  type: "testimonial";
  quote: string;
  author: string;
  role: string;
  animation: TextAnimation;
}

export interface BadgeBlock {
  type: "badge";
  text: string;
  variant: "default" | "accent" | "outline";
}

export interface DividerBlock {
  type: "divider";
  style: "line" | "gradient" | "dots" | "none";
}

export interface ListBlock {
  type: "list";
  items: string[];
  style: "bullets" | "numbered" | "checks" | "arrows";
  animation: TextAnimation;
}

export type TextAnimation =
  | "fade-up"
  | "fade-in"
  | "slide-left"
  | "slide-right"
  | "typewriter"
  | "blur-in"
  | "split-chars"
  | "none";

export interface SectionTransition {
  type: "crossfade" | "cut" | "slide-up" | "zoom" | "blur";
  duration: number; // in scroll percentage (e.g., 0.05 = 5% of total scroll)
}

// ---------------------------------------------------------------------------
// Assets & Theme
// ---------------------------------------------------------------------------

export interface AssetManifest {
  /** Total size of all frames in bytes */
  framesSize: number;
  /** Total size of all other assets */
  assetsSize: number;
  /** Individual asset entries */
  items: AssetEntry[];
}

export interface AssetEntry {
  id: string;
  type: "frame-sequence" | "texture" | "model" | "hdri" | "font" | "image";
  path: string;
  size: number;
  format: string;
}

export interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    textMuted: string;
    /** AI can add any extra custom colors per site */
    [key: string]: string;
  };
  fonts: {
    heading: string;
    body: string;
    /** Optional accent/display font for creative sites */
    accent?: string;
  };
  /** Custom border radius style */
  borderRadius: "none" | "sm" | "md" | "lg" | "full";
  /** Button style */
  buttonStyle: "solid" | "outline" | "ghost" | "gradient" | "glow" | "underline";
  /** Overall spacing feel */
  spacing: "compact" | "comfortable" | "spacious" | "dramatic";
  /** AI-generated custom CSS injected per site — this is the key to uniqueness */
  customCSS: string;
}

/** Multi-video support — different cinematic backgrounds per section */
export interface VideoSegment {
  id: string;
  /** Which sections use this video's frames */
  sectionIds: string[];
  /** Image prompt for this segment */
  imagePrompt: string;
  /** Camera motion prompt */
  videoPrompt: string;
  /** Frame range within the global frame array */
  frameRange: [number, number];
}
