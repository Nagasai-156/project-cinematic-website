import { useState, useEffect } from "react";
import type { SceneData } from "../lib/types";

/**
 * Loads scene.json — tries window.__SCENE_DATA__ first (injected by preview server),
 * then fetches from /scene.json.
 */
export function useScene(): { scene: SceneData | null; error: string | null; loading: boolean } {
  const [scene, setScene] = useState<SceneData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        // Check if injected by server
        const injected = (window as unknown as Record<string, unknown>).__SCENE_DATA__;
        if (injected) {
          setScene(injected as SceneData);
          setLoading(false);
          return;
        }

        // Fetch from file
        const res = await fetch("/scene.json");
        if (!res.ok) throw new Error(`Failed to load scene.json: ${res.status}`);
        const data = await res.json();
        setScene(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load scene");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return { scene, error, loading };
}
