import { z } from "zod";
import { callGemini, extractJSON } from "../llm/client.js";

const videoSceneSchema = z.object({
  name: z.string(),
  imagePrompt: z.string(),
  videoPrompt: z.string(),
  coversSections: z.array(z.string()),
});

export const intentSchema = z.object({
  siteType: z.enum([
    "portfolio", "landing", "agency", "product", "saas", "personal",
    "restaurant", "event", "ecommerce", "blog", "startup", "creative",
  ]),
  title: z.string(),
  description: z.string(),
  mood: z.enum(["dark-cinematic", "light-clean", "warm-sunset", "neon-cyber", "minimal-mono"]),
  colorPalette: z.object({
    primary: z.string(),
    accent: z.string(),
    background: z.string(),
    text: z.string(),
  }),
  sections: z.array(z.object({
    name: z.string(),
    purpose: z.string(),
    contentHints: z.string(),
  })).min(6).max(15),
  needsVideo: z.boolean(),
  videoScenes: z.array(videoSceneSchema).min(0).max(2),
  tone: z.enum(["professional", "playful", "elegant", "bold", "minimal", "dramatic"]),

  /** The page architecture — determines how the site fundamentally works */
  experience: z.string(), // Any of 30 archetype names — validated in sanitization
});

export type Intent = z.infer<typeof intentSchema>;

export async function analyzeIntent(prompt: string): Promise<Intent> {
  const systemPrompt = `You are an expert web designer creating UNIQUE websites. Every site uses a different architecture.

## EXPERIENCE ARCHETYPES — Pick the BEST one for the prompt:

SCROLL-DRIVEN:
- "classic-pro" — Normal vertical scroll, entrance reveals. FOR: SaaS, agencies, corporate
- "parallax-flow" — Sections with parallax depth movement. FOR: Luxury, resorts, restaurants
- "section-snap" — Full-screen sections snap into place. FOR: Product launches, presentations
- "cinematic-scroll" — Video-focused with cinematic overlay. FOR: Film, fashion, immersive
- "horizontal-story" — Horizontal scroll storytelling. FOR: Timelines, brand stories
- "reveal-stack" — Sections stack on top like cards (sticky). FOR: Portfolios, case studies
- "curtain-peel" — Sections peel up revealing the next. FOR: Fashion, events
- "zoom-dive" — Sections scale in as you scroll deeper. FOR: Space, science, exploration
- "split-scroll" — Odd/even sections shift in opposite directions. FOR: Comparisons, dual-content
- "filmstrip-sync" — Bottom filmstrip syncs with scroll. FOR: Photography, film

ANIMATION-HEAVY:
- "text-cinema" — Giant kinetic typography hero. FOR: Editorial, manifestos, bold brands
- "morph-transition" — Scale morph transitions between sections. FOR: Creative studios
- "particle-world" — Floating particle effects throughout. FOR: Tech, AI, data companies
- "liquid-distortion" — Wavy borders between sections. FOR: Drinks, cosmetics, water
- "orbit-product" — Sections rotate subtly on entry. FOR: Product showcases
- "depth-parallax" — Multi-layer Z-depth parallax. FOR: Gaming, VR/AR
- "glitch-cyber" — Glitch effects, RGB split, scanlines. FOR: Cyberpunk, tech, hacker
- "gradient-mesh" — Animated gradient backgrounds per section. FOR: Modern SaaS, fintech

LAYOUT-DRIVEN:
- "magazine-grid" — Asymmetric bento grid cards. FOR: Food, ecommerce, editorial
- "mosaic-reveal" — Cards flip/rotate into position. FOR: Interior design, real estate
- "timeline-journey" — Connected timeline alternating sides. FOR: History, roadmaps
- "dashboard-live" — Animated counters, metric cards. FOR: SaaS, fintech, analytics
- "card-deck" — Cards fan out on hover. FOR: Services, team, plans
- "story-book" — Page-turn style 3D transitions. FOR: Education, publishing
- "split-hero" — Diagonal clip-path between sections. FOR: Fashion, modern brands

INTERACTIVE:
- "explorer-map" — Side navigation dots with labels. FOR: Travel, hospitality
- "choose-path" — Active section highlighted, others dim. FOR: Storytelling, focus
- "cursor-playground" — Enhanced custom cursor interactions. FOR: Creative agencies
- "scroll-theater" — Spotlight/stage effect on dark bg. FOR: Film, awards, events
- "infinite-canvas" — Scattered/rotated card positioning. FOR: Art, creative studios

## RULES
- Pick the experience that BEST matches the prompt
- needsVideo=true for MOST sites (video adds cinematic quality to ANY archetype)
- needsVideo=false ONLY for very simple text-heavy sites (blogs, docs)
- Always generate 1 videoScene with detailed imagePrompt and videoPrompt
- Generate 8-15 sections including Navigation and Footer
- Section names must be specific to the business

Return ONLY valid JSON.`;

  const userMessage = `Create a website for: "${prompt}"

Return JSON:
{
  "siteType": "...",
  "title": "compelling title",
  "description": "one-line description",
  "mood": "dark-cinematic|light-clean|warm-sunset|neon-cyber|minimal-mono",
  "colorPalette": { "primary": "#hex", "accent": "#hex", "background": "#hex", "text": "#hex" },
  "experience": "classic-pro|parallax-flow|cinematic-scroll|section-snap|magazine-grid|horizontal-story",
  "sections": [
    { "name": "Navigation", "purpose": "...", "contentHints": "..." },
    ... (8-15 total, first=Navigation, last=Footer)
    { "name": "Footer", "purpose": "...", "contentHints": "..." }
  ],
  "needsVideo": true/false,
  "videoScenes": [...] or [],
  "tone": "..."
}

Rules:
- Choose experience archetype wisely — it defines the entire site structure
- needsVideo=true by default. Only false for text-heavy sites.
- 8-15 sections, first=Navigation, last=Footer
- Image/video prompts: 60+ words, ultra-cinematic`;

  const text = await callGemini(systemPrompt, userMessage, 4000);
  const parsed = extractJSON(text);

  // Sanitize AI hallucinations before zod parsing
  const validSiteTypes = ["portfolio", "landing", "agency", "product", "saas", "personal", "restaurant", "event", "ecommerce", "blog", "startup", "creative"];
  const validMoods = ["dark-cinematic", "light-clean", "warm-sunset", "neon-cyber", "minimal-mono"];
  const validTones = ["professional", "playful", "elegant", "bold", "minimal", "dramatic"];
  const validExperiences = [
    "classic-pro","parallax-flow","section-snap","cinematic-scroll","horizontal-story",
    "reveal-stack","curtain-peel","zoom-dive","split-scroll","filmstrip-sync",
    "text-cinema","morph-transition","particle-world","liquid-distortion","orbit-product",
    "depth-parallax","glitch-cyber","gradient-mesh",
    "magazine-grid","mosaic-reveal","timeline-journey","dashboard-live","card-deck","story-book","split-hero",
    "explorer-map","choose-path","cursor-playground","scroll-theater","infinite-canvas",
  ];

  if (!validSiteTypes.includes(parsed.siteType)) parsed.siteType = "product";
  if (!validMoods.includes(parsed.mood)) parsed.mood = "dark-cinematic";
  if (!validTones.includes(parsed.tone)) parsed.tone = "bold";
  if (!validExperiences.includes(parsed.experience)) parsed.experience = "classic-pro";

  // Ensure videoScenes is valid
  if (!Array.isArray(parsed.videoScenes)) parsed.videoScenes = [];
  // Cap at 2 video scenes
  if (parsed.videoScenes.length > 2) parsed.videoScenes = parsed.videoScenes.slice(0, 2);
  // Validate each video scene has required fields
  parsed.videoScenes = parsed.videoScenes.filter((vs: any) =>
    vs && typeof vs.name === "string" && typeof vs.imagePrompt === "string" &&
    typeof vs.videoPrompt === "string" && Array.isArray(vs.coversSections)
  );

  // FORCE video generation — this is a cinematic website builder!
  // If AI didn't provide a video scene, create one from the description
  parsed.needsVideo = true;
  if (parsed.videoScenes.length === 0) {
    const sectionNames = (parsed.sections || []).map((s: any) => s.name);
    parsed.videoScenes = [{
      name: "Cinematic " + (parsed.title || "Scene"),
      imagePrompt: `Ultra-cinematic wide-angle 16:9 photograph, photorealistic 8K quality, dramatic lighting: ${parsed.description || prompt}. Rich composition with depth, volumetric light, atmospheric haze, professional color grading matching ${parsed.mood || "dark-cinematic"} mood.`,
      videoPrompt: `Smooth cinematic camera dolly forward through the scene. Slow, elegant camera movement with parallax depth. Maintain consistent dramatic lighting throughout. No cuts, one continuous 8-second shot. Professional cinematography quality.`,
      coversSections: sectionNames,
    }];
  }

  // Ensure sections array
  if (!Array.isArray(parsed.sections) || parsed.sections.length < 6) {
    // Add minimal sections if AI didn't provide enough
    const defaults = [
      { name: "Navigation", purpose: "Top navigation", contentHints: "Logo, links" },
      { name: "Hero", purpose: "Hero section", contentHints: "Headline, CTA" },
      { name: "About", purpose: "About section", contentHints: "Story, description" },
      { name: "Features", purpose: "Features", contentHints: "Grid of features" },
      { name: "Testimonials", purpose: "Reviews", contentHints: "Customer quotes" },
      { name: "CTA", purpose: "Call to action", contentHints: "Final CTA" },
      { name: "Footer", purpose: "Footer", contentHints: "Links, copyright" },
    ];
    parsed.sections = parsed.sections?.length > 0 ? parsed.sections : defaults;
    while (parsed.sections.length < 6) parsed.sections.push(defaults[parsed.sections.length % defaults.length]);
  }
  if (parsed.sections.length > 15) parsed.sections = parsed.sections.slice(0, 15);

  return intentSchema.parse(parsed);
}
