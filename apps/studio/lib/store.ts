import { create } from "zustand";
import type { CWBSceneDocument } from "@cwb/scene-spec";

export interface UploadResult {
  jobId: string;
  framesDir: string;
  totalFrames: number;
  format: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
}

export interface GenerationProgressData {
  stage: string;
  step?: number;
  totalSteps?: number;
  progress: number;
  message: string;
  /** URL of generated image (sent during images stage) */
  imageUrl?: string;
  /** URL of generated video (sent during videos stage) */
  videoUrl?: string;
}

interface StudioState {
  // Flow: "choose" → "upload" → "prompt" → "generating" → "preview"
  //   OR: "choose" → "prompt-only" → "generating" → "preview"
  view: "choose" | "upload" | "prompt" | "prompt-only" | "generating" | "preview";

  // Upload
  uploadResult: UploadResult | null;
  uploadProgress: number;

  // Prompt
  prompt: string;
  /** Optional image/background prompt for Imagen 3 */
  imagePrompt: string;
  /** Selected archetype experience (empty = AI picks) */
  experience: string;

  // Generation — media URLs captured during progress
  generationProgress: GenerationProgressData | null;
  generatedImageUrl: string | null;
  generatedVideoUrl: string | null;
  error: string | null;

  // Result
  document: CWBSceneDocument | null;
  framesDir: string | null;
  siteUrl: string | null;

  // Deploy
  deployUrl: string | null;
  isDeploying: boolean;

  // Actions
  setUploadResult: (result: UploadResult) => void;
  setUploadProgress: (progress: number) => void;
  setPrompt: (prompt: string) => void;
  setImagePrompt: (imagePrompt: string) => void;
  setExperience: (experience: string) => void;
  startGeneration: () => void;
  updateProgress: (progress: GenerationProgressData) => void;
  completeGeneration: (doc: CWBSceneDocument, framesDir: string, siteUrl?: string) => void;
  failGeneration: (error: string) => void;
  setDeployUrl: (url: string) => void;
  setDeploying: (deploying: boolean) => void;
  goToStep: (view: StudioState["view"]) => void;
  reset: () => void;
}

const API_URL = typeof window !== "undefined"
  ? (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4100")
  : "http://localhost:4100";

export const useStudioStore = create<StudioState>((set) => ({
  view: "choose",
  uploadResult: null,
  uploadProgress: 0,
  prompt: "",
  imagePrompt: "",
  experience: "",
  generationProgress: null,
  generatedImageUrl: null,
  generatedVideoUrl: null,
  error: null,
  document: null,
  framesDir: null,
  siteUrl: null,
  deployUrl: null,
  isDeploying: false,

  setUploadResult: (result) => set({ uploadResult: result, view: "prompt" }),
  setUploadProgress: (progress) => set({ uploadProgress: progress }),
  setPrompt: (prompt) => set({ prompt }),
  setImagePrompt: (imagePrompt) => set({ imagePrompt }),
  setExperience: (experience) => set({ experience }),

  startGeneration: () =>
    set({
      view: "generating",
      generationProgress: { stage: "init", progress: 0, message: "Starting..." },
      document: null,
      framesDir: null,
      siteUrl: null,
      deployUrl: null,
      generatedImageUrl: null,
      generatedVideoUrl: null,
      error: null,
    }),

  updateProgress: (progress) => {
    const updates: Partial<StudioState> = { generationProgress: progress };
    if (progress.imageUrl) updates.generatedImageUrl = progress.imageUrl;
    if (progress.videoUrl) updates.generatedVideoUrl = progress.videoUrl;
    set(updates);
  },

  completeGeneration: (document, framesDir, siteUrl) =>
    set({
      view: "preview",
      document,
      framesDir,
      siteUrl: siteUrl || null,
      generationProgress: { stage: "done", progress: 1, message: "Complete!" },
    }),

  failGeneration: (error) =>
    set({
      generationProgress: null,
      error,
    }),

  setDeployUrl: (url) => set({ deployUrl: url, isDeploying: false }),
  setDeploying: (deploying) => set({ isDeploying: deploying }),
  goToStep: (view) => set({ view }),

  reset: () =>
    set({
      view: "choose",
      uploadResult: null,
      uploadProgress: 0,
      prompt: "",
      imagePrompt: "",
      experience: "",
      generationProgress: null,
      generatedImageUrl: null,
      generatedVideoUrl: null,
      error: null,
      document: null,
      framesDir: null,
      siteUrl: null,
      deployUrl: null,
      isDeploying: false,
    }),
}));

export { API_URL };
