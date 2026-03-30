"use client";

import { useState, useEffect } from "react";
import { useStudioStore, API_URL } from "../lib/store";

const STAGES = [
  {
    key: "intent",
    label: "Understanding Your Vision",
    detail: "AI is analyzing your prompt and planning the cinematic experience",
    icon: "01",
    aliases: ["planning"],
  },
  {
    key: "images",
    label: "Creating Visual Draft",
    detail: "Generating cinematic background images with Imagen 3",
    icon: "02",
    aliases: [],
  },
  {
    key: "videos",
    label: "Motion Pass",
    detail: "Animating scenes with Veo 3 — this takes ~1 min per scene",
    icon: "03",
    aliases: [],
  },
  {
    key: "frames",
    label: "Building Website",
    detail: "Extracting scroll frames and designing your unique website",
    icon: "04",
    aliases: ["compose"],
  },
  {
    key: "done",
    label: "Website Ready",
    detail: "Your cinematic website is ready to preview",
    icon: "05",
    aliases: [],
  },
];

export function GenerationProgress() {
  const { generationProgress, generatedImageUrl, generatedVideoUrl, error } = useStudioStore();
  const [dots, setDots] = useState("");
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentStage = generationProgress?.stage || "intent";
  const currentMessage = generationProgress?.message || "Starting...";

  const stageIndex = STAGES.findIndex(
    (s) => s.key === currentStage || s.aliases.includes(currentStage)
  );
  const activeIndex = stageIndex >= 0 ? stageIndex : 0;
  const overallProgress = ((activeIndex + (generationProgress?.progress || 0)) / STAGES.length) * 100;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      {/* Media Preview Area */}
      <div className="w-full max-w-lg mb-8 flex gap-3 justify-center min-h-[140px] items-center">
        {/* Generated Image */}
        {generatedImageUrl && (
          <div className="relative rounded-xl overflow-hidden border border-[var(--border)] shadow-lg flex-1 max-w-[240px]">
            <img
              src={`${API_URL}${generatedImageUrl}`}
              alt="Generated background"
              className="w-full h-[140px] object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1">
              <span className="text-[10px] text-green-400 font-medium">Imagen 3</span>
            </div>
          </div>
        )}

        {/* Generated Video */}
        {generatedVideoUrl && (
          <div className="relative rounded-xl overflow-hidden border border-[var(--border)] shadow-lg flex-1 max-w-[240px]">
            <video
              src={`${API_URL}${generatedVideoUrl}`}
              className="w-full h-[140px] object-cover"
              autoPlay
              loop
              muted
              playsInline
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1">
              <span className="text-[10px] text-purple-400 font-medium">Veo 3</span>
            </div>
          </div>
        )}

        {/* Placeholder when no media yet */}
        {!generatedImageUrl && !generatedVideoUrl && (
          <div className="relative w-28 h-28">
            <div className="absolute inset-0 rounded-full bg-[var(--accent)]/20 animate-pulse-slow" />
            <div className="absolute inset-3 rounded-full bg-[var(--accent)]/30 animate-pulse-slow" style={{ animationDelay: "0.5s" }} />
            <div className="absolute inset-6 rounded-full bg-[var(--accent)]/50 animate-pulse-slow" style={{ animationDelay: "1s" }} />
            <div className="absolute inset-9 rounded-full bg-[var(--accent)] animate-pulse-slow" style={{ animationDelay: "1.5s" }} />
          </div>
        )}
      </div>

      {/* Current status message */}
      <h2 className="text-2xl font-semibold mb-2 text-center max-w-lg">
        {currentMessage}{dots}
      </h2>
      <p className="text-[var(--text-muted)] mb-2 text-sm">
        Step {activeIndex + 1} of {STAGES.length} &mdash; {formatTime(elapsed)}
      </p>

      {/* Overall progress bar */}
      <div className="w-full max-w-md mb-8">
        <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${Math.max(3, overallProgress)}%`,
              background: "linear-gradient(90deg, var(--accent), #a855f7)",
            }}
          />
        </div>
      </div>

      {/* Stage indicators */}
      <div className="flex flex-col gap-2.5 w-full max-w-md">
        {STAGES.map((stage, i) => {
          const isDone = i < activeIndex;
          const isActive = i === activeIndex;

          return (
            <div
              key={stage.key}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 ${
                isDone
                  ? "bg-green-500/5 border border-green-500/20"
                  : isActive
                  ? "bg-[var(--surface-light)] border border-[var(--accent)]/40 shadow-lg shadow-[var(--accent)]/5"
                  : "opacity-40"
              }`}
            >
              {/* Step number / check */}
              <span className={`text-sm font-bold w-8 h-8 flex items-center justify-center rounded-lg shrink-0 ${
                isDone
                  ? "bg-green-500/20 text-green-400"
                  : isActive
                  ? "bg-[var(--accent)]/20 text-[var(--accent)]"
                  : "bg-white/5 text-[var(--text-muted)]"
              }`}>
                {isDone ? "\u2713" : stage.icon}
              </span>

              {/* Label + detail */}
              <div className="flex-1 min-w-0">
                <span className={`text-sm font-medium block ${isDone ? "text-green-400" : isActive ? "text-white" : ""}`}>
                  {stage.label}
                </span>
                {isActive && (
                  <span className="text-xs text-[var(--text-muted)] block mt-0.5 truncate">
                    {stage.detail}
                  </span>
                )}
              </div>

              {/* Status indicator */}
              {isActive && (
                <div className="ml-auto w-5 h-5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin shrink-0" />
              )}
              {isDone && (
                <span className="text-xs text-green-400 shrink-0">Done</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Error display */}
      {error && (
        <div className="mt-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm max-w-md w-full">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Live log */}
      <div className="mt-6 px-4 py-3 rounded-xl bg-[var(--surface-light)] border border-[var(--border)] max-w-md w-full">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-[var(--text-muted)] font-mono">Live</span>
        </div>
        <p className="text-xs text-[var(--text-muted)] font-mono truncate">
          {currentMessage}
        </p>
      </div>

      {/* Tip */}
      <p className="mt-4 text-xs text-[var(--text-muted)] text-center max-w-sm">
        {activeIndex >= 2
          ? "Video generation takes ~1-2 min. Your credits are being used for the best quality."
          : activeIndex >= 1
          ? "AI is creating unique cinematic images for your website background."
          : "AI is analyzing your prompt to plan the perfect cinematic experience."}
      </p>
    </div>
  );
}
