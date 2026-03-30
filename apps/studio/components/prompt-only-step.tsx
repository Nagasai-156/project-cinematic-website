"use client";

import { useState } from "react";
import { useStudioStore, API_URL } from "../lib/store";

const ARCHETYPES = [
  { value: "", label: "Auto (AI picks best)", group: "auto" },
  { value: "classic-pro", label: "Classic Pro", desc: "Vertical scroll, entrance reveals", group: "scroll" },
  { value: "parallax-flow", label: "Parallax Flow", desc: "Depth movement per section", group: "scroll" },
  { value: "section-snap", label: "Section Snap", desc: "Full-screen snap transitions", group: "scroll" },
  { value: "cinematic-scroll", label: "Cinematic Scroll", desc: "Video frames on scroll", group: "scroll" },
  { value: "horizontal-story", label: "Horizontal Story", desc: "Horizontal content movement", group: "scroll" },
  { value: "reveal-stack", label: "Reveal Stack", desc: "Cards stack with sticky", group: "scroll" },
  { value: "curtain-peel", label: "Curtain Peel", desc: "Sections peel up", group: "scroll" },
  { value: "zoom-dive", label: "Zoom Dive", desc: "Infinite zoom feel", group: "scroll" },
  { value: "split-scroll", label: "Split Scroll", desc: "Two-speed columns", group: "scroll" },
  { value: "filmstrip-sync", label: "Filmstrip Sync", desc: "Bottom filmstrip indicator", group: "scroll" },
  { value: "text-cinema", label: "Text Cinema", desc: "Giant kinetic typography", group: "anim" },
  { value: "morph-transition", label: "Morph Transition", desc: "Scale morph between sections", group: "anim" },
  { value: "particle-world", label: "Particle World", desc: "Floating particles", group: "anim" },
  { value: "liquid-distortion", label: "Liquid Distortion", desc: "Wavy borders", group: "anim" },
  { value: "orbit-product", label: "Orbit Product", desc: "Rotate on entry", group: "anim" },
  { value: "depth-parallax", label: "Depth Parallax", desc: "Multi-layer Z-depth", group: "anim" },
  { value: "glitch-cyber", label: "Glitch Cyber", desc: "RGB split, scanlines", group: "anim" },
  { value: "gradient-mesh", label: "Gradient Mesh", desc: "Animated gradients", group: "anim" },
  { value: "magazine-grid", label: "Magazine Grid", desc: "Asymmetric bento layout", group: "layout" },
  { value: "mosaic-reveal", label: "Mosaic Reveal", desc: "Cards flip into place", group: "layout" },
  { value: "timeline-journey", label: "Timeline Journey", desc: "Alternating timeline", group: "layout" },
  { value: "dashboard-live", label: "Dashboard Live", desc: "Animated counters", group: "layout" },
  { value: "card-deck", label: "Card Deck", desc: "Cards fan on hover", group: "layout" },
  { value: "story-book", label: "Story Book", desc: "Page-turn transitions", group: "layout" },
  { value: "split-hero", label: "Split Hero", desc: "Diagonal clip-path", group: "layout" },
  { value: "explorer-map", label: "Explorer Map", desc: "Side nav with labels", group: "interactive" },
  { value: "choose-path", label: "Choose Path", desc: "Focus active section", group: "interactive" },
  { value: "cursor-playground", label: "Cursor Playground", desc: "Custom cursor effects", group: "interactive" },
  { value: "scroll-theater", label: "Scroll Theater", desc: "Spotlight/stage effect", group: "interactive" },
  { value: "infinite-canvas", label: "Infinite Canvas", desc: "Scattered positioning", group: "interactive" },
];

const EXAMPLES = [
  { prompt: "Luxury real estate agency — waterfront penthouses, modern architecture, golden hour drone footage", image: "Aerial cinematic drone shot of a stunning waterfront mansion at golden hour, warm sunlight reflecting off infinity pool and ocean, 8K photorealistic" },
  { prompt: "Futuristic AI startup — neural networks, holographic interfaces, dark neon aesthetic", image: "Dark cinematic shot of a futuristic server room with glowing blue neural network visualizations, volumetric fog, neon accents, 8K" },
  { prompt: "Artisan coffee roastery — warm tones, exposed brick, latte art, single origin beans", image: "Warm cinematic interior of an artisan coffee shop, exposed brick walls, steam rising from fresh espresso, golden morning light through windows, 8K" },
  { prompt: "Space exploration mission — galaxies, nebulae, deep space telescope, cosmic discoveries", image: "Ultra-cinematic deep space photograph, vibrant nebula with stars being born, volumetric cosmic dust, James Webb telescope quality, 8K" },
];

export function PromptOnlyStep() {
  const {
    prompt, setPrompt,
    imagePrompt, setImagePrompt,
    experience, setExperience,
    startGeneration, completeGeneration, failGeneration, updateProgress,
    goToStep, error,
  } = useStudioStore();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    startGeneration();

    try {
      const response = await fetch(`${API_URL}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          ...(experience && { experience }),
          ...(imagePrompt.trim() && { imagePrompt: imagePrompt.trim() }),
        }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No response stream");

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("event: ")) continue;
          if (line.trim() === "" || line === "data: ") continue;
          if (line.startsWith("data: ")) {
            const raw = line.slice(6).trim();
            if (!raw) continue;
            try {
              const data = JSON.parse(raw);
              if (data.document) {
                completeGeneration(data.document, data.framesDir || data.outputDir, data.siteUrl);
                return;
              }
              if (data.error) {
                failGeneration(data.message || "Generation failed");
                return;
              }
              if (data.stage) {
                updateProgress(data);
              }
            } catch {
              // Skip unparseable lines
            }
          }
        }
      }
    } catch (error) {
      failGeneration(error instanceof Error ? error.message : "Generation failed");
    }
  };

  const applyExample = (ex: typeof EXAMPLES[0]) => {
    setPrompt(ex.prompt);
    setImagePrompt(ex.image);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      {/* Back button */}
      <div className="mb-6">
        <button
          onClick={() => goToStep("choose")}
          className="text-sm text-[var(--text-muted)] hover:text-white transition-colors"
        >
          &larr; Back
        </button>
      </div>

      {/* Hero */}
      <div className="text-center mb-8 max-w-3xl">
        <div className="inline-block mb-4 px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] text-xs font-medium">
          Full AI Generation &mdash; Imagen 3 + Veo 3 + Gemini Pro
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-[1.1] tracking-tight">
          <span className="text-white/90">Describe your</span>{" "}
          <span className="gradient-text">cinematic website.</span>
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-2xl space-y-4">
        {/* Website Prompt */}
        <div>
          <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5 uppercase tracking-wider">
            Website Idea
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Luxury real estate agency — waterfront penthouses, modern architecture, golden hour..."
            className="w-full bg-[var(--surface-light)] border border-[var(--border)] focus:border-[var(--accent)]/50 text-white px-5 py-4 text-base rounded-xl resize-none focus:outline-none placeholder:text-[var(--text-muted)]/40 min-h-[100px] transition-colors"
            rows={3}
          />
        </div>

        {/* Image Prompt */}
        <div>
          <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5 uppercase tracking-wider">
            Background Image Prompt <span className="text-[var(--text-muted)]/50">(for Imagen 3 &mdash; optional, AI generates if empty)</span>
          </label>
          <textarea
            value={imagePrompt}
            onChange={(e) => setImagePrompt(e.target.value)}
            placeholder="Aerial cinematic drone shot of waterfront mansions at golden hour, warm sunlight, 8K photorealistic..."
            className="w-full bg-[var(--surface-light)] border border-[var(--border)] focus:border-[var(--accent)]/50 text-white px-5 py-3 text-sm rounded-xl resize-none focus:outline-none placeholder:text-[var(--text-muted)]/40 min-h-[80px] transition-colors"
            rows={2}
          />
        </div>

        {/* Archetype Selector + Advanced Toggle */}
        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors mb-2"
          >
            {showAdvanced ? "Hide" : "Show"} Style Options
          </button>

          {showAdvanced && (
            <div className="bg-[var(--surface-light)] border border-[var(--border)] rounded-xl p-4">
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-2 uppercase tracking-wider">
                Experience / Archetype
              </label>

              {/* Group headers + grid */}
              <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                {[
                  { key: "auto", label: "Automatic" },
                  { key: "scroll", label: "Scroll-Driven" },
                  { key: "anim", label: "Animation-Heavy" },
                  { key: "layout", label: "Layout-Driven" },
                  { key: "interactive", label: "Interactive" },
                ].map((group) => (
                  <div key={group.key}>
                    <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-1">
                      {group.label}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {ARCHETYPES.filter((a) => a.group === group.key).map((a) => (
                        <button
                          key={a.value}
                          type="button"
                          onClick={() => setExperience(a.value)}
                          className={`text-left px-3 py-2 rounded-lg text-xs transition-all ${
                            experience === a.value
                              ? "bg-[var(--accent)]/20 border border-[var(--accent)]/50 text-white"
                              : "bg-white/3 border border-transparent hover:border-[var(--border)] text-[var(--text-muted)] hover:text-white"
                          }`}
                        >
                          <span className="font-medium block">{a.label}</span>
                          {a.desc && <span className="text-[10px] opacity-60">{a.desc}</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-[var(--text-muted)]">
            {prompt.length > 0 ? `${prompt.length} chars` : "Ctrl+Enter to generate"}
            {experience && ` \u00b7 ${experience}`}
          </span>
          <button
            type="submit"
            disabled={!prompt.trim()}
            className="px-8 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-[var(--accent)]/25"
          >
            Generate Cinematic Site
          </button>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="mt-4 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm max-w-2xl">
          {error}
          <button onClick={() => goToStep("prompt-only")} className="ml-3 underline hover:text-red-300">
            Try again
          </button>
        </div>
      )}

      {/* Examples */}
      <div className="mt-8 max-w-2xl w-full">
        <p className="text-xs text-[var(--text-muted)] mb-3 text-center">Try an example (fills both prompts):</p>
        <div className="grid grid-cols-2 gap-2">
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              onClick={() => applyExample(ex)}
              className="text-left text-xs px-3 py-2.5 rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-white hover:border-[var(--accent)]/30 transition-all"
            >
              <span className="line-clamp-2">{ex.prompt}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Pipeline info */}
      <div className="mt-8 max-w-2xl w-full px-4 py-3 rounded-xl bg-[var(--surface-light)] border border-[var(--border)] text-xs text-[var(--text-muted)]">
        <strong className="text-white">Pipeline:</strong>{" "}
        Gemini 2.5 Pro (design) &rarr; Imagen 3 (images) &rarr; Veo 3 (video) &rarr; FFmpeg (frames) &rarr; Unique CSS/HTML
      </div>
    </div>
  );
}
