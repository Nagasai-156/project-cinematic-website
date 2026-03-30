import { z } from "zod";

// ============================================================================
// Zod Schemas — validate scene documents at runtime & constrain LLM output
// ============================================================================

const transformSchema = z.object({
  position: z.tuple([z.number(), z.number(), z.number()]),
  rotation: z.tuple([z.number(), z.number(), z.number()]),
  scale: z.tuple([z.number(), z.number(), z.number()]),
});

const easingSchema = z.enum([
  "linear", "easeInQuad", "easeOutQuad", "easeInOutQuad",
  "easeInCubic", "easeOutCubic", "easeInOutCubic",
  "easeOutExpo", "easeInOutExpo", "spring",
]);

const animationTrackSchema = z.object({
  property: z.string(),
  from: z.number(),
  to: z.number(),
  easing: easingSchema,
});

const scrollAnimationSchema = z.object({
  scrollRange: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
  tracks: z.array(animationTrackSchema),
});

const interactionEffectSchema = z.object({
  type: z.enum(["scale", "glow", "reveal", "rotate", "bounce", "ripple"]),
  config: z.record(z.unknown()),
});

const interactionSchema = z.object({
  trigger: z.enum(["hover", "click", "proximity"]),
  effect: interactionEffectSchema,
});

const webglNodeSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    id: z.string(),
    type: z.enum([
      "group", "particles", "text3d", "floating-element", "light-rays",
      "fog-plane", "glass-card", "mesh", "gltf-model", "ring", "sphere", "plane",
    ]),
    props: z.record(z.unknown()),
    transform: transformSchema,
    scrollAnimation: scrollAnimationSchema.optional(),
    interactions: z.array(interactionSchema).optional(),
    children: z.array(webglNodeSchema).optional(),
  })
);

const textAnimationSchema = z.enum([
  "fade-up", "fade-in", "slide-left", "slide-right",
  "typewriter", "blur-in", "split-chars", "none",
]);

const headingBlockSchema = z.object({
  type: z.literal("heading"),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  text: z.string(),
  animation: textAnimationSchema,
});

const textBlockSchema = z.object({
  type: z.literal("text"),
  text: z.string(),
  animation: textAnimationSchema,
});

const buttonBlockSchema = z.object({
  type: z.literal("button"),
  text: z.string(),
  href: z.string(),
  variant: z.enum(["primary", "secondary", "ghost"]),
  animation: textAnimationSchema,
});

const imageBlockSchema = z.object({
  type: z.literal("image"),
  src: z.string(),
  alt: z.string(),
  width: z.number(),
  height: z.number(),
});

const spacerBlockSchema = z.object({
  type: z.literal("spacer"),
  height: z.number(),
});

const formBlockSchema = z.object({
  type: z.literal("form"),
  fields: z.array(z.object({
    name: z.string(),
    type: z.enum(["text", "email", "textarea"]),
    placeholder: z.string(),
  })),
  submitText: z.string(),
});

const navBlockSchema = z.object({
  type: z.literal("nav"),
  links: z.array(z.object({
    text: z.string(),
    sectionId: z.string(),
  })),
});

const statBlockSchema = z.object({
  type: z.literal("stat"),
  items: z.array(z.object({
    value: z.string(),
    label: z.string(),
  })),
  animation: textAnimationSchema,
});

const gridBlockSchema = z.object({
  type: z.literal("grid"),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]),
  items: z.array(z.object({
    title: z.string(),
    description: z.string(),
    icon: z.string().optional(),
  })),
  animation: textAnimationSchema,
});

const testimonialBlockSchema = z.object({
  type: z.literal("testimonial"),
  quote: z.string(),
  author: z.string(),
  role: z.string(),
  animation: textAnimationSchema,
});

const badgeBlockSchema = z.object({
  type: z.literal("badge"),
  text: z.string(),
  variant: z.enum(["default", "accent", "outline"]),
});

const dividerBlockSchema = z.object({
  type: z.literal("divider"),
  style: z.enum(["line", "gradient", "dots", "none"]),
});

const listBlockSchema = z.object({
  type: z.literal("list"),
  items: z.array(z.string()),
  style: z.enum(["bullets", "numbered", "checks", "arrows"]),
  animation: textAnimationSchema,
});

const contentBlockSchema = z.discriminatedUnion("type", [
  headingBlockSchema,
  textBlockSchema,
  buttonBlockSchema,
  imageBlockSchema,
  spacerBlockSchema,
  formBlockSchema,
  navBlockSchema,
  statBlockSchema,
  gridBlockSchema,
  testimonialBlockSchema,
  badgeBlockSchema,
  dividerBlockSchema,
  listBlockSchema,
]);

const htmlContentSchema = z.object({
  layout: z.enum([
    "center", "left", "right", "split", "fullscreen", "bottom",
    "stacked", "asymmetric", "scattered", "minimal", "hero-mega",
  ]),
  blocks: z.array(contentBlockSchema),
  customClass: z.string().optional(),
  customStyles: z.record(z.string()).optional(),
});

const sectionTransitionSchema = z.object({
  type: z.enum(["crossfade", "cut", "slide-up", "zoom", "blur"]),
  duration: z.number().min(0).max(0.2),
});

const sectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  scrollRange: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
  frameRange: z.tuple([z.number().int().min(0), z.number().int().min(0)]),
  htmlContent: htmlContentSchema,
  webglNodes: z.array(webglNodeSchema),
  transition: sectionTransitionSchema,
});

const frameKeyframeSchema = z.object({
  scroll: z.number().min(0).max(1),
  frame: z.number().int().min(0),
});

const framePlaybackSchema = z.object({
  mode: z.enum(["linear", "eased", "keyframed"]),
  easing: z.string().optional(),
  keyframes: z.array(frameKeyframeSchema).optional(),
  interpolation: z.boolean(),
  preload: z.enum(["all", "progressive", "viewport"]),
  preloadAhead: z.number().int().min(1).max(100),
});

const frameSourceSchema = z.object({
  imagePrompt: z.string(),
  imageModel: z.string(),
  videoPrompt: z.string(),
  videoModel: z.string(),
  videoDuration: z.number().min(1).max(30),
  extractionFps: z.number().min(15).max(60),
});

const frameLayerSchema = z.object({
  totalFrames: z.number().int().min(1),
  format: z.enum(["webp", "jpeg", "png"]),
  width: z.number().int().min(1),
  height: z.number().int().min(1),
  pathPattern: z.string(),
  playback: framePlaybackSchema,
  source: frameSourceSchema,
});

const rendererSchema = z.object({
  alpha: z.literal(true),
  antialias: z.boolean(),
  maxPixelRatio: z.number().min(1).max(3),
  adaptiveQuality: z.boolean(),
});

const postProcessingSchema = z.object({
  bloom: z.object({
    enabled: z.boolean(),
    intensity: z.number().min(0).max(5),
    threshold: z.number().min(0).max(1),
    radius: z.number().min(0).max(2),
  }),
  vignette: z.object({
    enabled: z.boolean(),
    darkness: z.number().min(0).max(2),
    offset: z.number().min(0).max(2),
  }),
  noise: z.object({
    enabled: z.boolean(),
    opacity: z.number().min(0).max(1),
  }),
  chromaticAberration: z.object({
    enabled: z.boolean(),
    offset: z.number().min(0).max(0.01),
  }),
});

const webglLayerSchema = z.object({
  enabled: z.boolean(),
  renderer: rendererSchema,
  postProcessing: postProcessingSchema,
  persistentNodes: z.array(webglNodeSchema),
});

const assetEntrySchema = z.object({
  id: z.string(),
  type: z.enum(["frame-sequence", "texture", "model", "hdri", "font", "image"]),
  path: z.string(),
  size: z.number().min(0),
  format: z.string(),
});

const assetManifestSchema = z.object({
  framesSize: z.number().min(0),
  assetsSize: z.number().min(0),
  items: z.array(assetEntrySchema),
});

const themeSchema = z.object({
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    accent: z.string(),
    background: z.string(),
    text: z.string(),
    textMuted: z.string(),
  }).catchall(z.string()),
  fonts: z.object({
    heading: z.string(),
    body: z.string(),
    accent: z.string().optional(),
  }),
  borderRadius: z.enum(["none", "sm", "md", "lg", "full"]),
  buttonStyle: z.enum(["solid", "outline", "ghost", "gradient", "glow", "underline"]),
  spacing: z.enum(["compact", "comfortable", "spacious", "dramatic"]),
  customCSS: z.string(),
});

const sceneMetaSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  prompt: z.string(),
  generatedAt: z.string(),
  totalScrollHeight: z.number().min(100).max(2000),
});

const videoSegmentSchema = z.object({
  id: z.string(),
  sectionIds: z.array(z.string()),
  imagePrompt: z.string(),
  videoPrompt: z.string(),
  frameRange: z.tuple([z.number().int().min(0), z.number().int().min(0)]),
});

/** Full scene document schema — use this to validate AI output */
export const cwbSceneDocumentSchema = z.object({
  version: z.literal("1.0"),
  meta: sceneMetaSchema,
  frameLayer: frameLayerSchema,
  webglLayer: webglLayerSchema,
  sections: z.array(sectionSchema).min(1).max(20),
  assets: assetManifestSchema,
  theme: themeSchema,
  videoSegments: z.array(videoSegmentSchema).optional(),
});

export type ValidatedCWBSceneDocument = z.infer<typeof cwbSceneDocumentSchema>;

// Re-export individual schemas for partial validation during generation
export {
  sectionSchema,
  webglNodeSchema,
  frameLayerSchema,
  webglLayerSchema,
  themeSchema,
  htmlContentSchema,
  contentBlockSchema,
  transformSchema,
  postProcessingSchema,
};
