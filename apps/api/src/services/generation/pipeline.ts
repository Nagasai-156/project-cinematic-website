import { nanoid } from "nanoid";
import type { CWBSceneDocument } from "@cwb/scene-spec";
import { analyzeIntent, type Intent } from "./intent.js";
import { planSections, type SectionPlan } from "./planner.js";
import { composeSections } from "./composer.js";
import { generateAllImages, type GeneratedImage } from "./image-gen.js";
import { generateAllVideos, type GeneratedVideo } from "./video-gen.js";
import { extractAllFrames, createFrameResult, buildVideoSegments, type FrameResult } from "./frames.js";
import { buildStandaloneSite } from "../export/builder.js";
import path from "path";

export interface GenerationProgress {
  stage: string;
  step: number;
  totalSteps: number;
  progress: number;
  message: string;
}

export type ProgressCallback = (progress: GenerationProgress) => void;

export interface GenerationResult {
  document: CWBSceneDocument;
  frames: FrameResult;
  outputDir: string;
}

function progress(cb: ProgressCallback | undefined, stage: string, step: number, totalSteps: number, progress: number, message: string, extra?: { imageUrl?: string; videoUrl?: string }) {
  cb?.({ stage, step, totalSteps, progress, message, ...extra });
}

/**
 * Full AI generation pipeline with robust error handling.
 * Every stage catches errors and either recovers or reports clearly.
 */
export interface GenerationOptions {
  /** Force a specific archetype experience instead of AI-chosen one */
  experience?: string;
  /** Custom image prompt for Imagen 3 background (overrides AI-generated one) */
  imagePrompt?: string;
}

export async function generateFromPrompt(
  prompt: string,
  onProgress?: ProgressCallback,
  options?: GenerationOptions
): Promise<GenerationResult> {
  const jobId = nanoid(10);
  const outputDir = `generated/${jobId}`;
  const totalSteps = 5;

  // ── Step 1: Intent Analysis ──────────────────────────────────────
  progress(onProgress, "intent", 1, totalSteps, 0, "Understanding your vision...");

  let intent: Intent;
  try {
    intent = await analyzeIntent(prompt);
  } catch (err: any) {
    console.error("[pipeline] Intent analysis failed:", err.message, err.stack?.substring(0, 300));
    throw new Error(`Failed to analyze prompt: ${err.message}`);
  }

  // Override experience if specified
  if (options?.experience) {
    intent.experience = options.experience;
  }

  // Override image prompt if user provided one
  if (options?.imagePrompt && intent.videoScenes.length > 0) {
    intent.videoScenes[0].imagePrompt = options.imagePrompt;
  }

  progress(onProgress, "intent", 1, totalSteps, 0.5,
    `Planning "${intent.title}" — ${intent.experience} experience`);

  let sectionPlan: SectionPlan;
  try {
    sectionPlan = await planSections(intent);
  } catch (err: any) {
    console.error("[pipeline] Section planning failed:", err.message);
    throw new Error(`Failed to plan sections: ${err.message}`);
  }

  progress(onProgress, "intent", 1, totalSteps, 1,
    `${sectionPlan.sections.length} sections planned`);

  // ── Step 2: Image Generation ─────────────────────────────────────
  let images: GeneratedImage[] = [];
  const hasVideo = intent.needsVideo && intent.videoScenes.length > 0;

  if (hasVideo) {
    progress(onProgress, "images", 2, totalSteps, 0,
      `Generating ${intent.videoScenes.length} cinematic image...`);

    try {
      images = await generateAllImages(
        intent.videoScenes.map(vs => ({ name: vs.name, imagePrompt: vs.imagePrompt })),
        `${outputDir}/images`,
        (completed, total) => {
          const imageUrl = images[completed - 1]?.filePath ? `/${images[completed - 1].filePath}` : undefined;
          progress(onProgress, "images", 2, totalSteps, completed / total,
            `Created image ${completed}/${total}`, { imageUrl });
        }
      );
      // Send final image URL after all images generated
      if (images.length > 0) {
        progress(onProgress, "images", 2, totalSteps, 1,
          `Created image ${images.length}/${images.length}`, { imageUrl: `/${images[0].filePath}` });
      }
    } catch (err: any) {
      console.error("[pipeline] Image generation failed:", err.message);
      // Continue without video — site will still work, just no cinematic background
      progress(onProgress, "images", 2, totalSteps, 1,
        "Image generation failed — continuing without cinematic video");
    }
  } else {
    progress(onProgress, "images", 2, totalSteps, 1, "Skipping images (not needed)");
  }

  // ── Step 3: Video Generation ─────────────────────────────────────
  let videos: GeneratedVideo[] = [];

  if (images.length > 0) {
    progress(onProgress, "videos", 3, totalSteps, 0,
      `Animating ${images.length} scene with Veo 3...`);

    try {
      videos = await generateAllVideos(
        images,
        intent.videoScenes.map(vs => vs.videoPrompt),
        `${outputDir}/videos`,
        (completed, total, sceneName) => {
          const videoUrl = videos[completed - 1]?.filePath ? `/${videos[completed - 1].filePath}` : undefined;
          progress(onProgress, "videos", 3, totalSteps, completed / total,
            completed < total
              ? `Animating "${sceneName}"... (${completed}/${total} done)`
              : `Cinematic video created!`,
            { videoUrl });
        }
      );
    } catch (err: any) {
      console.error("[pipeline] Video generation failed:", err.message);
      progress(onProgress, "videos", 3, totalSteps, 1,
        "Video generation failed — continuing without video");
    }
  } else {
    progress(onProgress, "videos", 3, totalSteps, 1, "Skipping video");
  }

  // ── Step 4: Frame Extraction ─────────────────────────────────────
  let frames: FrameResult;

  if (videos.length > 0) {
    progress(onProgress, "frames", 4, totalSteps, 0,
      `Extracting scroll frames...`);

    try {
      frames = await extractAllFrames(
        videos, outputDir, 30,
        (completed, total) => {
          progress(onProgress, "frames", 4, totalSteps, completed / total * 0.5,
            `Extracted frames from video ${completed}/${total}`);
        }
      );
    } catch (err: any) {
      console.error("[pipeline] Frame extraction failed:", err.message);
      frames = createFrameResult({
        framesDir: `${outputDir}/frames`,
        totalFrames: 0, format: "jpg", width: 1920, height: 1080,
      });
      progress(onProgress, "frames", 4, totalSteps, 1,
        "Frame extraction failed — continuing without frames");
    }
  } else {
    frames = createFrameResult({
      framesDir: `${outputDir}/frames`,
      totalFrames: 0, format: "jpg", width: 1920, height: 1080,
    });
    progress(onProgress, "frames", 4, totalSteps, 1, "No frames to extract");
  }

  // ── Step 5: Compose & Build Website ──────────────────────────────
  progress(onProgress, "frames", 4, totalSteps, 0.6, "Designing your website...");

  let document: CWBSceneDocument;
  try {
    document = await composeSections(intent, sectionPlan, frames);
  } catch (err: any) {
    console.error("[pipeline] Composition failed:", err.message);
    throw new Error(`Failed to design website: ${err.message}`);
  }

  // Add video segments
  if (videos.length > 0 && frames.segments) {
    try {
      const sceneMapping = intent.videoScenes.map(vs => ({
        sceneName: vs.name,
        sectionIds: sectionPlan.sections
          .filter(s => vs.coversSections.includes(s.name))
          .map(s => s.id),
        imagePrompt: vs.imagePrompt,
        videoPrompt: vs.videoPrompt,
      }));
      document.videoSegments = buildVideoSegments(frames, sceneMapping);
    } catch { /* non-critical */ }
  }

  // Build the site
  progress(onProgress, "frames", 4, totalSteps, 0.9, "Building your website...");

  try {
    const siteDir = path.join(outputDir, "site");
    await buildStandaloneSite(document, frames.outputDir, siteDir, {
      skipFrameCopy: true,
      framesBasePath: frames.totalFrames > 0 ? `/${outputDir}/frames/` : "",
      experience: intent.experience,
    });
  } catch (err: any) {
    console.error("[pipeline] Site build failed:", err.message);
    throw new Error(`Failed to build website: ${err.message}`);
  }

  // ── Done ─────────────────────────────────────────────────────────
  progress(onProgress, "done", 5, totalSteps, 1, "Your cinematic website is ready!");

  return { document, frames, outputDir };
}

/**
 * Generate from video upload flow.
 */
export async function generateFromUpload(
  prompt: string,
  uploadResult: {
    framesDir: string;
    totalFrames: number;
    format: string;
    width: number;
    height: number;
  },
  onProgress?: ProgressCallback
): Promise<GenerationResult> {
  const frames = createFrameResult(uploadResult);

  progress(onProgress, "intent", 1, 3, 0, "Understanding your vision...");
  const intent = await analyzeIntent(prompt);

  progress(onProgress, "planning", 2, 3, 0, "Planning sections...");
  const sectionPlan = await planSections(intent);

  progress(onProgress, "compose", 3, 3, 0, "Designing your website...");
  const document = await composeSections(intent, sectionPlan, frames);

  return { document, frames, outputDir: uploadResult.framesDir };
}
