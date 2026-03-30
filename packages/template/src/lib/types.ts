/** Scene data — the ONLY thing AI generates. Template renders it. */
export interface SceneData {
  meta: {
    title: string;
    description: string;
    favicon?: string;
  };
  theme: ThemeData;
  pages: PageData[];
  frames: FrameData;
  webgl: WebGLData;
}

export interface ThemeData {
  colors: {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    accentAlt: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  radius: string; // "0" | "0.5rem" | "1rem" | "9999px"
  style: "minimal" | "bold" | "elegant" | "brutalist" | "glassmorphic";
}

export interface PageData {
  id: string;
  path: string; // "/" or "/about"
  sections: SectionData[];
}

export interface FrameData {
  totalFrames: number;
  format: "jpg" | "webp";
  basePath: string; // "/frames/" or API URL
}

export interface WebGLData {
  particles: {
    count: number;
    color: string;
    size: number;
    speed: number;
    opacity: number;
  };
  bloom: { enabled: boolean; intensity: number };
  vignette: { enabled: boolean; darkness: number };
  grain: { enabled: boolean; opacity: number };
}

// ── Section Types ──
export type SectionData =
  | HeroSection
  | FeaturesSection
  | StatsSection
  | TestimonialSection
  | CTASection
  | ContentSection
  | GallerySection
  | PricingSection
  | TeamSection
  | FAQSection
  | FormSection
  | LogoCloudSection
  | TimelineSection
  | FooterSection;

interface SectionBase {
  id: string;
  frameEffect: FrameEffect;
  transition?: "fade" | "slide-up" | "blur" | "none";
}

export interface FrameEffect {
  playback: "scroll-forward" | "scroll-bidirectional" | "freeze" | "speed-ramp" | "ping-pong" | "jump-cut" | "none";
  display: "fullscreen" | "letterbox" | "split-left" | "split-right" | "circle-mask" | "parallax" | "ken-burns" | "pip" | "fade-to-solid";
  filter: "none" | "color-shift" | "progressive-blur" | "zoom-in" | "glitch" | "rgb-split" | "duotone" | "grain-heavy";
  speed?: number;
  frameRange?: [number, number];
}

// ── Individual Section Types ──

export interface HeroSection extends SectionBase {
  type: "hero";
  badge?: string;
  heading: string;
  subheading?: string;
  buttons?: { text: string; href: string; variant: "primary" | "secondary" | "ghost" }[];
  layout: "center" | "left" | "bottom";
}

export interface FeaturesSection extends SectionBase {
  type: "features";
  heading: string;
  subheading?: string;
  items: { icon: string; title: string; description: string }[];
  columns: 2 | 3 | 4;
  layout: "center" | "left";
}

export interface StatsSection extends SectionBase {
  type: "stats";
  heading?: string;
  items: { value: string; label: string }[];
  layout: "center" | "left" | "split";
}

export interface TestimonialSection extends SectionBase {
  type: "testimonial";
  heading?: string;
  quotes: { text: string; author: string; role: string; avatar?: string }[];
  layout: "center" | "cards";
}

export interface CTASection extends SectionBase {
  type: "cta";
  heading: string;
  subheading?: string;
  button: { text: string; href: string };
  layout: "center" | "left" | "split";
}

export interface ContentSection extends SectionBase {
  type: "content";
  heading: string;
  body: string;
  list?: string[];
  image?: string;
  layout: "center" | "left" | "right" | "split";
}

export interface GallerySection extends SectionBase {
  type: "gallery";
  heading?: string;
  items: { src: string; alt: string; caption?: string }[];
  columns: 2 | 3 | 4;
}

export interface PricingSection extends SectionBase {
  type: "pricing";
  heading: string;
  plans: {
    name: string;
    price: string;
    period?: string;
    features: string[];
    cta: string;
    highlighted?: boolean;
  }[];
}

export interface TeamSection extends SectionBase {
  type: "team";
  heading: string;
  members: { name: string; role: string; avatar?: string }[];
}

export interface FAQSection extends SectionBase {
  type: "faq";
  heading: string;
  items: { question: string; answer: string }[];
}

export interface FormSection extends SectionBase {
  type: "form";
  heading: string;
  subheading?: string;
  fields: { name: string; type: string; placeholder: string }[];
  submitText: string;
}

export interface LogoCloudSection extends SectionBase {
  type: "logo-cloud";
  heading?: string;
  logos: { name: string; src?: string }[];
}

export interface TimelineSection extends SectionBase {
  type: "timeline";
  heading: string;
  events: { year: string; title: string; description: string }[];
}

export interface FooterSection extends SectionBase {
  type: "footer";
  brand: string;
  tagline?: string;
  links?: { label: string; href: string }[];
  socials?: { platform: string; href: string }[];
  copyright?: string;
}
