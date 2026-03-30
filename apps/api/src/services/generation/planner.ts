import { z } from "zod";
import type { Intent } from "./intent.js";
import { callGemini, extractJSON } from "../llm/client.js";

export const sectionPlanSchema = z.object({
  sections: z.array(z.object({
    id: z.string(),
    name: z.string(),
    scrollRange: z.tuple([z.number(), z.number()]),
    frameRange: z.tuple([z.number(), z.number()]),
    videoSceneIndex: z.number().int().min(0),
    layout: z.enum(["center", "left", "right", "split", "fullscreen", "bottom"]),
    heading: z.string(),
    subtext: z.string(),
    buttonText: z.string().nullish(),
    buttonHref: z.string().nullish(),
    textAnimation: z.enum([
      "fade-up", "fade-in", "slide-left", "slide-right",
      "typewriter", "blur-in", "split-chars", "none",
    ]),
    webglEffects: z.array(z.enum([
      "particles", "floating-element", "glass-card", "light-rays",
      "ring", "sphere", "fog-plane",
    ])),
  })),
  totalScrollHeight: z.number(),
});

export type SectionPlan = z.infer<typeof sectionPlanSchema>;

/**
 * Stage 2: Plan ALL sections with scroll ranges, layouts, frame assignments.
 * Handles 8-15 sections including navigation and footer.
 */
export async function planSections(intent: Intent): Promise<SectionPlan> {
  const numScenes = intent.videoScenes.length;
  const framesPerScene = 240; // 8s × 30fps
  const totalFrames = Math.max(1, numScenes * framesPerScene);
  const numSections = intent.sections.length;
  const hasFrames = numScenes > 0;

  // Calculate scroll height based on section count (more sections = taller page)
  const scrollHeight = Math.max(600, numSections * 120);

  const systemPrompt = `You are a cinematic website architect. Plan how ${numSections} content sections map to a scroll experience.

${hasFrames ? `This website has ${numScenes} video segment(s), total ${totalFrames} frames.
Video segments:
${intent.videoScenes.map((vs, i) => `  Segment ${i}: "${vs.name}" (frames ${i * framesPerScene}-${(i + 1) * framesPerScene - 1})`).join("\n")}` : "No video frames — all sections use frameRange [0, 0] and videoSceneIndex 0."}

Rules:
- scrollRange: Navigation starts at 0.0, Footer ends at 1.0
- Navigation section: tiny scroll range (0.0 to 0.01)
- Footer section: small scroll range at the end
- Hero gets the largest scroll range (15-20%)
- Content sections: 8-12% each
- Small gaps between sections for transitions
${hasFrames ? `- Distribute frames across visual sections (not nav/footer/pricing/FAQ)
- Nav, Footer, Pricing, FAQ use frameRange [0, 0]` : "- All frameRange [0, 0]"}
- Use varied layouts: center, left, right, split (not all center!)
- Use varied text animations across sections
- WebGL: use "particles" for ambient, "glass-card" for content, "light-rays" for dramatic

IMPORTANT: Return ONLY valid JSON.`;

  const userMessage = `Plan ${numSections} sections for "${intent.title}" (${intent.siteType}).
Mood: ${intent.mood} | Tone: ${intent.tone}
Total scroll height: ${scrollHeight}vh

Sections:
${intent.sections.map((s, i) => `${i + 1}. "${s.name}" — ${s.purpose}`).join("\n")}

${hasFrames ? `Video scene: "${intent.videoScenes[0]?.name}" covers all visual sections` : "No video."}

Return JSON:
{
  "sections": [
    {
      "id": "nav",
      "name": "Navigation",
      "scrollRange": [0.0, 0.01],
      "frameRange": [0, 0],
      "videoSceneIndex": 0,
      "layout": "center",
      "heading": "${intent.title}",
      "subtext": "",
      "textAnimation": "fade-in",
      "webglEffects": ["particles"]
    },
    ... (all ${numSections} sections)
  ],
  "totalScrollHeight": ${scrollHeight}
}`;

  const text = await callGemini(systemPrompt, userMessage, 4000);
  const raw = extractJSON(text);

  // Sanitize enums
  const validEffects = new Set(["particles", "floating-element", "glass-card", "light-rays", "ring", "sphere", "fog-plane"]);
  const validAnimations = new Set(["fade-up", "fade-in", "slide-left", "slide-right", "typewriter", "blur-in", "split-chars", "none"]);
  const validLayouts = new Set(["center", "left", "right", "split", "fullscreen", "bottom"]);

  if (raw.sections) {
    for (const section of raw.sections) {
      if (section.webglEffects) {
        section.webglEffects = section.webglEffects.filter((e: string) => validEffects.has(e));
        if (section.webglEffects.length === 0) section.webglEffects = ["particles"];
      } else {
        section.webglEffects = ["particles"];
      }
      if (!section.textAnimation || !validAnimations.has(section.textAnimation)) {
        section.textAnimation = "fade-up";
      }
      if (!section.layout || !validLayouts.has(section.layout)) {
        section.layout = "center";
      }
      if (section.buttonText === null) section.buttonText = undefined;
      if (section.buttonHref === null) section.buttonHref = undefined;
      // Ensure frameRange exists
      if (!section.frameRange) section.frameRange = [0, 0];
      if (!section.videoSceneIndex && section.videoSceneIndex !== 0) section.videoSceneIndex = 0;
    }
  }

  // Ensure totalScrollHeight
  if (!raw.totalScrollHeight) raw.totalScrollHeight = scrollHeight;

  return sectionPlanSchema.parse(raw);
}
