import { useState, useCallback, useMemo, useEffect } from "react";
import { useScene } from "./hooks/use-scene";
import { useScrollProgress, sectionProgress } from "./hooks/use-scroll-progress";
import { applyTheme } from "./lib/theme";
import type { SectionData, FrameEffect } from "./lib/types";
import { FrameCanvas } from "./components/engine/FrameCanvas";
import { ScrollSpacer } from "./components/engine/ScrollSpacer";
import { ProgressBar } from "./components/engine/ProgressBar";
import { CustomCursor } from "./components/engine/CustomCursor";
import { LoadingScreen } from "./components/engine/LoadingScreen";
import { SectionRenderer } from "./components/sections/SectionRenderer";

export function App() {
  const { scene, error, loading: sceneLoading } = useScene();
  const scroll = useScrollProgress();
  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);

  // Apply theme on load
  useEffect(() => {
    if (scene) {
      applyTheme(scene.theme);
      document.title = scene.meta.title;
    }
  }, [scene]);

  const onLoadProgress = useCallback((pct: number) => setLoadProgress(pct), []);
  const onReady = useCallback(() => setReady(true), []);

  // Calculate which sections are visible and which frame effect is active
  const page = scene?.pages[0]; // Single page for now
  const sections = page?.sections ?? [];
  const totalSections = sections.length;

  // Evenly distribute sections across scroll range
  const sectionRanges = useMemo(() => {
    return sections.map((_, i) => ({
      start: i / totalSections,
      end: (i + 1) / totalSections,
    }));
  }, [sections, totalSections]);

  // Find active section and its frame effect
  const activeIndex = useMemo(() => {
    for (let i = 0; i < sectionRanges.length; i++) {
      const { start, end } = sectionRanges[i];
      if (scroll.progress >= start && scroll.progress <= end) return i;
    }
    return 0;
  }, [scroll.progress, sectionRanges]);

  const activeEffect: FrameEffect | null = sections[activeIndex]?.frameEffect ?? null;

  // Scroll height — 100vh per section (minimum 400vh)
  const scrollHeight = Math.max(400, totalSections * 100);

  if (sceneLoading) {
    return <LoadingScreen progress={0} done={false} />;
  }

  if (error || !scene) {
    return (
      <div className="fixed inset-0 flex items-center justify-center" style={{ background: "#0a0a0f" }}>
        <div className="text-center">
          <h1 className="text-2xl font-light mb-4" style={{ color: "#f0f0f5" }}>Failed to load</h1>
          <p className="text-sm" style={{ color: "#6b7280" }}>{error ?? "No scene data found"}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Loading overlay */}
      <LoadingScreen progress={loadProgress} title={scene.meta.title} done={ready} />

      {/* Layer 0: Frame canvas */}
      <FrameCanvas
        frames={scene.frames}
        progress={scroll.progress}
        velocity={scroll.velocity}
        activeEffect={activeEffect}
        onLoadProgress={onLoadProgress}
        onReady={onReady}
      />

      {/* Layer 5: Section overlays */}
      {sections.map((section: SectionData, i: number) => {
        const range = sectionRanges[i];
        const sp = sectionProgress(scroll.progress, range.start, range.end);

        return (
          <div
            key={section.id}
            className={`cwb-section ${sp.active ? "active" : ""}`}
            id={section.id}
          >
            <SectionRenderer section={section} active={sp.active} />
          </div>
        );
      })}

      {/* Scroll spacer */}
      <ScrollSpacer totalHeight={scrollHeight} />

      {/* Progress bar */}
      <ProgressBar progress={scroll.progress} />

      {/* Custom cursor */}
      <CustomCursor />
    </>
  );
}
