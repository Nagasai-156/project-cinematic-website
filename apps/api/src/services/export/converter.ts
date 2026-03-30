import type { CWBSceneDocument, Section, ContentBlock } from "@cwb/scene-spec";

/**
 * Converts a CWBSceneDocument (complex spec) → SceneData (template format).
 * The template format is what the pre-built React template consumes.
 */

// Template types (mirrors packages/template/src/lib/types.ts)
export interface SceneData {
  meta: { title: string; description: string; favicon?: string };
  theme: ThemeData;
  pages: PageData[];
  frames: FrameData;
  webgl: WebGLData;
}

interface ThemeData {
  colors: { bg: string; surface: string; text: string; muted: string; accent: string; accentAlt: string };
  fonts: { heading: string; body: string };
  radius: string;
  style: "minimal" | "bold" | "elegant" | "brutalist" | "glassmorphic";
}

interface PageData {
  id: string;
  path: string;
  sections: SectionData[];
}

interface FrameData {
  totalFrames: number;
  format: "jpg" | "webp";
  basePath: string;
}

interface WebGLData {
  particles: { count: number; color: string; size: number; speed: number; opacity: number };
  bloom: { enabled: boolean; intensity: number };
  vignette: { enabled: boolean; darkness: number };
  grain: { enabled: boolean; opacity: number };
}

type SectionData = Record<string, unknown>;

export function convertToSceneData(
  doc: CWBSceneDocument,
  framesBasePath: string = "frames/",
): SceneData {
  const t = doc.theme;
  const pp = doc.webglLayer?.postProcessing;

  // Detect style from theme
  const style = detectStyle(t);

  // Surface color — derive from background (slightly lighter)
  const bgHex = t.colors.background || "#0a0a0f";
  const surfaceColor = t.colors.secondary || lightenHex(bgHex, 10);

  const theme: ThemeData = {
    colors: {
      bg: t.colors.background,
      surface: surfaceColor,
      text: t.colors.text,
      muted: t.colors.textMuted,
      accent: t.colors.accent || t.colors.primary,
      accentAlt: t.colors.secondary || t.colors.accent || t.colors.primary,
    },
    fonts: {
      heading: t.fonts.heading,
      body: t.fonts.body,
    },
    radius: radiusToCSS(t.borderRadius),
    style,
  };

  // Convert sections to template format
  const sections = doc.sections.map((s) => convertSection(s));

  // Find particle config from persistent nodes
  const particleNode = doc.webglLayer?.persistentNodes?.find((n) => n.type === "particles");
  const particleProps = (particleNode?.props || {}) as Record<string, unknown>;

  return {
    meta: {
      title: doc.meta.title,
      description: doc.meta.description,
    },
    theme,
    pages: [
      {
        id: "main",
        path: "/",
        sections,
      },
    ],
    frames: {
      totalFrames: doc.frameLayer.totalFrames,
      format: doc.frameLayer.format === "jpeg" ? "jpg" : (doc.frameLayer.format as "jpg" | "webp"),
      basePath: framesBasePath,
    },
    webgl: {
      particles: {
        count: (particleProps.count as number) || 80,
        color: (particleProps.color as string) || t.colors.accent || "#7c3aed",
        size: (particleProps.size as number) || 2,
        speed: (particleProps.speed as number) || 0.5,
        opacity: (particleProps.opacity as number) || 0.6,
      },
      bloom: {
        enabled: pp?.bloom?.enabled ?? false,
        intensity: pp?.bloom?.intensity ?? 0.5,
      },
      vignette: {
        enabled: pp?.vignette?.enabled ?? true,
        darkness: pp?.vignette?.darkness ?? 0.5,
      },
      grain: {
        enabled: pp?.noise?.enabled ?? false,
        opacity: pp?.noise?.opacity ?? 0.03,
      },
    },
  };
}

function convertSection(s: Section): SectionData {
  const fe = s.frameEffect || { playback: "scroll-forward", display: "fullscreen" };
  const base = {
    id: s.id,
    frameEffect: {
      playback: fe.playback || "scroll-forward",
      display: fe.display || "fullscreen",
      filter: fe.filter || "none",
      speed: fe.speed ?? 1,
      frameRange: [s.frameRange[0], s.frameRange[1]] as [number, number],
    },
    transition: s.transition?.type === "cut" ? "none" : (s.transition?.type || "fade"),
  };

  const blocks = s.htmlContent?.blocks || [];
  const layout = s.htmlContent?.layout || "center";

  // Try to infer section type from blocks
  const hasStatBlock = blocks.some((b) => b.type === "stat");
  const hasGridBlock = blocks.some((b) => b.type === "grid");
  const hasTestimonialBlock = blocks.some((b) => b.type === "testimonial");
  const hasFormBlock = blocks.some((b) => b.type === "form");
  const hasNavBlock = blocks.some((b) => b.type === "nav");
  const headingBlock = blocks.find((b) => b.type === "heading") as { text: string; level?: number } | undefined;
  const textBlock = blocks.find((b) => b.type === "text") as { text: string } | undefined;
  const buttonBlocks = blocks.filter((b) => b.type === "button") as { text: string; href: string; variant?: string }[];
  const badgeBlock = blocks.find((b) => b.type === "badge") as { text: string } | undefined;
  const listBlock = blocks.find((b) => b.type === "list") as { items: string[] } | undefined;

  // Determine section type
  const name = (s.name || "").toLowerCase();

  // Hero section
  if (name.includes("hero") || name.includes("intro") || (headingBlock?.level === 1)) {
    return {
      ...base,
      type: "hero",
      badge: badgeBlock?.text,
      heading: headingBlock?.text || s.name,
      subheading: textBlock?.text,
      buttons: buttonBlocks.map((b) => ({
        text: b.text,
        href: b.href || "#",
        variant: (b.variant as "primary" | "secondary" | "ghost") || "primary",
      })),
      layout: mapLayout(layout, ["center", "left", "bottom"]),
    };
  }

  // Stats section
  if (hasStatBlock || name.includes("stat") || name.includes("number") || name.includes("metric")) {
    const statBlock = blocks.find((b) => b.type === "stat") as { items: { value: string; label: string }[] } | undefined;
    return {
      ...base,
      type: "stats",
      heading: headingBlock?.text,
      items: statBlock?.items || [],
      layout: mapLayout(layout, ["center", "left", "split"]),
    };
  }

  // Features/grid section
  if (hasGridBlock || name.includes("feature") || name.includes("service") || name.includes("benefit")) {
    const gridBlock = blocks.find((b) => b.type === "grid") as { columns?: number; items: { icon?: string; title: string; description: string }[] } | undefined;
    return {
      ...base,
      type: "features",
      heading: headingBlock?.text || s.name,
      subheading: textBlock?.text,
      items: (gridBlock?.items || []).map((item) => ({
        icon: item.icon || "\u25C6",
        title: item.title,
        description: item.description,
      })),
      columns: (gridBlock?.columns || 3) as 2 | 3 | 4,
      layout: mapLayout(layout, ["center", "left"]),
    };
  }

  // Testimonial section
  if (hasTestimonialBlock || name.includes("testimonial") || name.includes("review") || name.includes("client")) {
    const testimonialBlocks = blocks.filter((b) => b.type === "testimonial") as { quote: string; author: string; role: string }[];
    return {
      ...base,
      type: "testimonial",
      heading: headingBlock?.text,
      quotes: testimonialBlocks.map((t) => ({
        text: t.quote,
        author: t.author,
        role: t.role,
      })),
      layout: testimonialBlocks.length > 1 ? "cards" : "center",
    };
  }

  // Form section
  if (hasFormBlock || name.includes("contact") || name.includes("form")) {
    const formBlock = blocks.find((b) => b.type === "form") as { fields: { name: string; type: string; placeholder: string }[]; submitText?: string } | undefined;
    return {
      ...base,
      type: "form",
      heading: headingBlock?.text || "Get in Touch",
      subheading: textBlock?.text,
      fields: formBlock?.fields || [
        { name: "name", type: "text", placeholder: "Your Name" },
        { name: "email", type: "email", placeholder: "Your Email" },
        { name: "message", type: "textarea", placeholder: "Your Message" },
      ],
      submitText: formBlock?.submitText || "Send",
    };
  }

  // FAQ section
  if (name.includes("faq") || name.includes("question")) {
    const items = listBlock?.items?.map((item, i) => ({
      question: typeof item === "string" ? item : (item as unknown as { text: string }).text || "",
      answer: "",
    })) || [];
    return {
      ...base,
      type: "faq",
      heading: headingBlock?.text || "FAQ",
      items,
    };
  }

  // Pricing section
  if (name.includes("pricing") || name.includes("plan")) {
    return {
      ...base,
      type: "pricing",
      heading: headingBlock?.text || "Pricing",
      plans: [],
    };
  }

  // CTA section
  if (name.includes("cta") || name.includes("call to action") || name.includes("get started")) {
    return {
      ...base,
      type: "cta",
      heading: headingBlock?.text || s.name,
      subheading: textBlock?.text,
      button: buttonBlocks[0]
        ? { text: buttonBlocks[0].text, href: buttonBlocks[0].href || "#" }
        : { text: "Get Started", href: "#" },
      layout: mapLayout(layout, ["center", "left", "split"]),
    };
  }

  // Footer section
  if (name.includes("footer") || name.includes("closing")) {
    return {
      ...base,
      type: "footer",
      brand: headingBlock?.text || "Brand",
      tagline: textBlock?.text,
      links: buttonBlocks.map((b) => ({ label: b.text, href: b.href || "#" })),
      copyright: `\u00A9 ${new Date().getFullYear()} All rights reserved.`,
    };
  }

  // Default: content section
  return {
    ...base,
    type: "content",
    heading: headingBlock?.text || s.name,
    body: textBlock?.text || "",
    list: listBlock?.items,
    layout: mapLayout(layout, ["center", "left", "right", "split"]),
  };
}

function mapLayout(layout: string, allowed: string[]): string {
  if (allowed.includes(layout)) return layout;
  // Map complex layouts to simpler ones
  if (layout === "hero-mega" || layout === "fullscreen") return allowed.includes("center") ? "center" : allowed[0];
  if (layout === "asymmetric" || layout === "scattered") return allowed.includes("left") ? "left" : allowed[0];
  if (layout === "minimal" || layout === "stacked") return allowed.includes("center") ? "center" : allowed[0];
  return allowed[0];
}

function detectStyle(theme: { borderRadius?: string; buttonStyle?: string; spacing?: string }): ThemeData["style"] {
  const br = theme.borderRadius || "md";
  const bs = theme.buttonStyle || "solid";
  if (br === "none" && (bs === "outline" || bs === "underline")) return "brutalist";
  if (br === "full" || br === "lg") return "bold";
  if (bs === "ghost" || bs === "underline") return "elegant";
  if (bs === "glow" || bs === "gradient") return "glassmorphic";
  return "minimal";
}

function radiusToCSS(radius?: string): string {
  switch (radius) {
    case "none": return "0";
    case "sm": return "0.25rem";
    case "md": return "0.5rem";
    case "lg": return "1rem";
    case "full": return "9999px";
    default: return "0.5rem";
  }
}

function lightenHex(hex: string, amount: number): string {
  hex = hex.replace("#", "");
  const r = Math.min(255, parseInt(hex.slice(0, 2), 16) + amount);
  const g = Math.min(255, parseInt(hex.slice(2, 4), 16) + amount);
  const b = Math.min(255, parseInt(hex.slice(4, 6), 16) + amount);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}
