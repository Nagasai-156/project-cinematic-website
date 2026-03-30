"use client";

import { useState } from "react";
import { useStudioStore, API_URL } from "../lib/store";

const EXAMPLES = [
  "A dark cinematic portfolio for a photographer — moody, noir, with gallery showcase",
  "A futuristic SaaS landing page — neon gradients, floating UI elements, cyberpunk vibe",
  "An elegant restaurant website — warm sunset tones, Italian fine dining, atmospheric",
  "A creative agency portfolio — minimal, bold typography, dramatic black and white",
  "A product launch page for wireless headphones — sleek, dark, floating product shots",
];

export function PromptStep() {
  const {
    prompt, setPrompt, uploadResult,
    startGeneration, completeGeneration, failGeneration, updateProgress,
    goToStep,
  } = useStudioStore();
  const [isHovered, setIsHovered] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !uploadResult) return;

    startGeneration();

    try {
      const response = await fetch(`${API_URL}/api/generate/from-upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          framesDir: uploadResult.framesDir,
          totalFrames: uploadResult.totalFrames,
          format: uploadResult.format,
          width: uploadResult.width,
          height: uploadResult.height,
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
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.document) {
                completeGeneration(data.document, data.framesDir);
                return;
              }
              if (data.stage) {
                updateProgress(data);
              }
              if (data.message && !data.stage) {
                failGeneration(data.message);
                return;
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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      {/* Upload info badge */}
      <div className="mb-8 flex items-center gap-3">
        <button
          onClick={() => goToStep("upload")}
          className="text-sm text-[var(--text-muted)] hover:text-white transition-colors"
        >
          ← Change video
        </button>
        {uploadResult && (
          <div className="px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs">
            {uploadResult.totalFrames} frames extracted ({uploadResult.format})
          </div>
        )}
      </div>

      {/* Hero */}
      <div className="text-center mb-12 max-w-3xl">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-[1.1] tracking-tight">
          <span className="text-white/90">Now describe your</span>
          <br />
          <span className="gradient-text">cinematic website.</span>
        </h1>
        <p className="text-lg text-[var(--text-muted)] max-w-xl mx-auto">
          Tell us the mood, style, sections, and content — our AI will design a
          completely unique site to match your video.
        </p>
      </div>

      {/* Prompt Input */}
      <form onSubmit={handleSubmit} className="w-full max-w-2xl">
        <div
          className={`relative rounded-2xl border transition-all duration-300 ${
            isHovered || prompt
              ? "border-[var(--accent)]/50 glow-accent"
              : "border-[var(--border)]"
          } bg-[var(--surface-light)]`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the cinematic website you want to create..."
            className="w-full bg-transparent text-white px-6 py-5 text-lg resize-none focus:outline-none placeholder:text-[var(--text-muted)]/50 min-h-[120px]"
            rows={3}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                handleSubmit(e);
              }
            }}
          />
          <div className="flex items-center justify-between px-4 pb-4">
            <span className="text-xs text-[var(--text-muted)]">
              {prompt.length > 0 ? `${prompt.length} chars` : "Ctrl+Enter to generate"}
            </span>
            <button
              type="submit"
              disabled={!prompt.trim()}
              className="px-6 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-[var(--accent)]/25"
            >
              Generate Cinematic Site
            </button>
          </div>
        </div>
      </form>

      {/* Show error if any */}
      {useStudioStore.getState().error && (
        <div className="mt-4 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {useStudioStore.getState().error}
        </div>
      )}

      {/* Examples */}
      <div className="mt-10 max-w-2xl w-full">
        <p className="text-xs text-[var(--text-muted)] mb-3 text-center">Try an example:</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {EXAMPLES.map((example, i) => (
            <button
              key={i}
              onClick={() => setPrompt(example)}
              className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-white hover:border-[var(--accent)]/30 transition-all truncate max-w-[280px]"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
