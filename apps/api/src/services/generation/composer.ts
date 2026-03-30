import { nanoid } from "nanoid";
import type { CWBSceneDocument } from "@cwb/scene-spec";
import type { Intent } from "./intent.js";
import type { SectionPlan } from "./planner.js";
import type { FrameResult } from "./frames.js";
import { callGemini, extractJSON } from "../llm/client.js";

/**
 * Composer generates STRUCTURED content blocks — NOT raw HTML.
 * The archetype builder handles all rendering.
 * AI provides: text content, grid items, stats, testimonials, etc.
 */
export async function composeSections(
  intent: Intent,
  plan: SectionPlan,
  frames: FrameResult
): Promise<CWBSceneDocument> {
  const systemPrompt = `You are a web content designer. Generate STRUCTURED content for each section of a website.

## BLOCK TYPES (use these, NOT raw HTML):
- { "type": "heading", "text": "...", "level": 1|2|3 }
- { "type": "text", "text": "paragraph of content" }
- { "type": "badge", "text": "LABEL" }
- { "type": "button", "text": "CTA Text", "href": "#section-id", "variant": "primary|secondary|ghost" }
- { "type": "stat", "items": [{ "value": "150+", "label": "Projects" }, ...] }  (4-6 items)
- { "type": "grid", "columns": 3, "items": [{ "icon": "🚀", "title": "Feature", "description": "..." }, ...] }  (3-6 items)
- { "type": "testimonial", "quote": "...", "author": "Name", "role": "CEO, Company" }  (use multiple blocks for multiple quotes)
- { "type": "list", "items": ["item 1", "item 2", ...] }
- { "type": "nav", "links": [{ "text": "About", "sectionId": "about" }, ...] }

## RULES
1. Navigation section: ONE nav block with 4-6 links to other sections
2. Hero section: badge + heading(level 1) + text + 1-2 buttons
3. Features/Services: heading(level 2) + text + grid(3-4 items with emoji icons)
4. Stats: heading(level 2) + stat(4-6 impressive numbers with labels)
5. Testimonials: heading(level 2) + 2-3 testimonial blocks
6. CTA: heading(level 2) + text + button
7. Footer: heading(level 3, brand name) + text(tagline)
8. Every section MUST have a heading + at least one more block
9. Content must be SPECIFIC to "${intent.title}" — real features, real stats, real testimonials
10. Grid items: use relevant emoji icons (🚀 💡 🔒 📊 ⚡ 🎯 etc.)
11. Stats: use impressive but realistic numbers (150+, 99.9%, 50K+, etc.)

## THEME
Generate a complete theme with:
- colors: primary, secondary, accent, background, text, textMuted (hex colors matching ${intent.mood})
- fonts: Pick from these PROFESSIONAL pairings ONLY:
  * Elegant: heading="Playfair Display", body="Lato"
  * Modern: heading="Poppins", body="Inter"
  * Bold: heading="Montserrat", body="Open Sans"
  * Luxury: heading="Cormorant Garamond", body="Raleway"
  * Tech: heading="Space Grotesk", body="DM Sans"
  * Classic: heading="Merriweather", body="Source Sans Pro"
  * Minimal: heading="Outfit", body="Work Sans"
  DO NOT use monospace, handwriting, or novelty fonts.
- customCSS: 20-40 lines of bonus CSS (@keyframes, decorative effects)

IMPORTANT: Return ONLY valid JSON — no markdown, no code fences.`;

  const userMessage = `Generate content for: "${intent.title}" (${intent.siteType})
Description: ${intent.description}
Mood: ${intent.mood} | Tone: ${intent.tone}

Sections (${plan.sections.length}):
${plan.sections.map((s, i) => `${i + 1}. "${s.name}" (id: "${s.id}") — ${s.heading}`).join("\n")}

JSON:
{
  "version": "1.0",
  "meta": { "id": "${nanoid(12)}", "title": "${intent.title}", "description": "${intent.description}", "prompt": "${intent.title}", "generatedAt": "${new Date().toISOString()}", "totalScrollHeight": ${plan.totalScrollHeight} },
  "frameLayer": {},
  "webglLayer": { "enabled": false, "renderer": {}, "postProcessing": { "vignette": { "enabled": true, "darkness": 0.4, "offset": 0.5 }, "noise": { "enabled": true, "opacity": 0.02 } }, "persistentNodes": [] },
  "sections": [
    {
      "id": "${plan.sections[0]?.id || "nav"}", "name": "${plan.sections[0]?.name || "Navigation"}",
      "scrollRange": [${plan.sections[0]?.scrollRange[0] || 0}, ${plan.sections[0]?.scrollRange[1] || 0.01}],
      "frameRange": [0, 0],
      "htmlContent": { "layout": "center", "blocks": [
        { "type": "nav", "links": [{ "text": "...", "sectionId": "..." }, ...] }
      ] },
      "webglNodes": [], "transition": { "type": "cut", "duration": 0 }
    },
    ... (ALL ${plan.sections.length} sections with STRUCTURED blocks)
  ],
  "theme": {
    "colors": { "primary": "#hex", "secondary": "#hex", "accent": "#hex", "background": "#hex", "text": "#hex", "textMuted": "#hex" },
    "fonts": { "heading": "Google Font Name", "body": "Google Font Name" },
    "customCSS": "20-40 lines of unique CSS"
  },
  "assets": { "framesSize": 0, "assetsSize": 0, "items": [] }
}

CRITICAL: Every section MUST have real content — grids with 3+ items, stats with 4+ numbers, testimonials with actual quotes. Do NOT leave sections with just a heading.`;

  const text = await callGemini(systemPrompt, userMessage, 16000);
  const generated = extractJSON(text);

  // Sanitize sections — ensure scrollRange, frameRange, and blocks exist
  if (generated.sections) {
    const n = generated.sections.length;
    generated.sections.forEach((s: any, i: number) => {
      if (!s.scrollRange) s.scrollRange = [i / n, (i + 1) / n];
      if (!s.frameRange) s.frameRange = [0, 0];
      if (!s.htmlContent) s.htmlContent = { layout: "center", blocks: [] };
      if (!s.webglNodes) s.webglNodes = [];
      if (!s.transition) s.transition = { type: "crossfade", duration: 0.5 };

      // CRITICAL: AI sometimes puts rich content in s.blocks instead of s.htmlContent.blocks
      // Prefer s.blocks if it has more/richer content (grids, stats, testimonials, etc.)
      if (s.blocks && Array.isArray(s.blocks) && s.blocks.length > 0) {
        const topHasRich = s.blocks.some((b: any) => ["grid", "stat", "stats", "testimonial", "list"].includes(b.type));
        const htmlHasRich = (s.htmlContent?.blocks || []).some((b: any) => ["grid", "stat", "stats", "testimonial", "list"].includes(b.type));
        if (topHasRich && !htmlHasRich) {
          s.htmlContent.blocks = s.blocks;
        } else if (s.blocks.length > (s.htmlContent?.blocks?.length || 0)) {
          s.htmlContent.blocks = s.blocks;
        }
        delete s.blocks; // clean up non-standard field
      }

      // CRITICAL: Generate fallback blocks if AI left them empty
      const blocks = s.htmlContent?.blocks;
      if (!blocks || blocks.length === 0) {
        const name = (s.name || "").toLowerCase();
        const planSection = plan.sections[i];
        const heading = planSection?.heading || s.name || "Section";
        const subtext = planSection?.subtext || "";

        if (name.includes("nav")) {
          s.htmlContent.blocks = [{ type: "nav", links: plan.sections.filter((_: any, j: number) => j > 0 && j < n - 1).slice(0, 6).map((ps: any) => ({ text: ps.name?.split(":")[0]?.substring(0, 20), sectionId: ps.id })) }];
        } else if (name.includes("hero") || name.includes("welcome") || name.includes("genesis") || name.includes("access") || i === 1) {
          s.htmlContent.blocks = [
            { type: "badge", text: intent.siteType.toUpperCase() },
            { type: "heading", text: heading, level: 1 },
            { type: "text", text: subtext || intent.description },
            { type: "button", text: "Explore", href: "#", variant: "primary" },
          ];
        } else if (name.includes("footer")) {
          s.htmlContent.blocks = [
            { type: "heading", text: intent.title.split(":")[0].trim(), level: 3 },
            { type: "text", text: intent.description },
          ];
        } else if (name.includes("stat") || name.includes("metric") || name.includes("number") || name.includes("log")) {
          s.htmlContent.blocks = [
            { type: "heading", text: heading, level: 2 },
            { type: "stat", items: [{ value: "500+", label: "Projects" }, { value: "99.9%", label: "Uptime" }, { value: "50K+", label: "Users" }, { value: "24/7", label: "Support" }] },
          ];
        } else if (name.includes("feature") || name.includes("service") || name.includes("tool") || name.includes("core") || name.includes("matrix") || name.includes("solution") || name.includes("operation") || name.includes("cell")) {
          s.htmlContent.blocks = [
            { type: "heading", text: heading, level: 2 },
            { type: "text", text: subtext },
            { type: "grid", columns: 3, items: [
              { icon: "🚀", title: "Performance", description: "Lightning fast execution and delivery" },
              { icon: "🔒", title: "Security", description: "Enterprise-grade protection built in" },
              { icon: "⚡", title: "Automation", description: "Intelligent workflows that scale" },
            ]},
          ];
        } else if (name.includes("testimonial") || name.includes("review") || name.includes("voice") || name.includes("recruit")) {
          s.htmlContent.blocks = [
            { type: "heading", text: heading, level: 2 },
            { type: "testimonial", quote: "This completely transformed our workflow. Incredible results.", author: "Alex Chen", role: "CTO, TechCorp" },
            { type: "testimonial", quote: "The best investment we've made this year. Highly recommended.", author: "Sarah Kim", role: "Director, Innovation Lab" },
          ];
        } else if (name.includes("cta") || name.includes("contact") || name.includes("start") || name.includes("join") || name.includes("comm") || name.includes("encrypt")) {
          s.htmlContent.blocks = [
            { type: "heading", text: heading, level: 2 },
            { type: "text", text: subtext || "Ready to get started? Join us today." },
            { type: "button", text: "Get Started", href: "#", variant: "primary" },
          ];
        } else {
          s.htmlContent.blocks = [
            { type: "heading", text: heading, level: 2 },
            { type: "text", text: subtext || "Discover what makes us different." },
          ];
        }
      }
    });
  }

  const document: CWBSceneDocument = {
    ...generated,
    version: "1.0",
    meta: {
      ...generated.meta,
      id: generated.meta?.id || nanoid(12),
      generatedAt: new Date().toISOString(),
      prompt: intent.title,
      totalScrollHeight: generated.meta?.totalScrollHeight || plan.totalScrollHeight || 800,
    },
    frameLayer: {
      totalFrames: frames.totalFrames,
      format: (frames.format as any) || "jpeg",
      width: frames.width,
      height: frames.height,
      pathPattern: frames.pathPattern,
      playback: { mode: "linear", interpolation: true, preload: "progressive", preloadAhead: 30 },
      source: {
        imagePrompt: intent.videoScenes[0]?.imagePrompt || "",
        imageModel: "imagen-3.0",
        videoPrompt: intent.videoScenes[0]?.videoPrompt || "",
        videoModel: "veo-3.0",
        videoDuration: 8,
        extractionFps: 30,
      },
    },
    assets: { framesSize: 0, assetsSize: 0, items: [] },
  };

  return document;
}
