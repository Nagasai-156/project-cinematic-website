import { nanoid } from "nanoid";
import type { GeneratedVideo } from "./video-gen.js";
import type { VideoSegment } from "@cwb/scene-spec";
import fs from "fs/promises";
import path from "path";

export interface FrameResult {
  /** Root directory where all frames are stored */
  outputDir: string;
  /** Total number of frames across all segments */
  totalFrames: number;
  /** Frame format */
  format: "webp" | "jpeg";
  /** Frame dimensions */
  width: number;
  height: number;
  /** Path pattern for ALL frames (sequentially numbered) */
  pathPattern: string;
  /** Per-segment frame info */
  segments: FrameSegment[];
}

export interface FrameSegment {
  /** Scene name this segment belongs to */
  sceneName: string;
  /** Frame range within the global sequence [start, end) */
  frameStart: number;
  frameEnd: number;
  /** Number of frames in this segment */
  frameCount: number;
  /** Source video path */
  videoPath: string;
}

/**
 * Create a FrameResult from already-extracted frames (video upload flow).
 */
export function createFrameResult(uploadResult: {
  framesDir: string;
  totalFrames: number;
  format: string;
  width: number;
  height: number;
}): FrameResult {
  const format = uploadResult.format === "jpeg" || uploadResult.format === "jpg" ? "jpeg" : "webp";
  return {
    outputDir: uploadResult.framesDir,
    totalFrames: uploadResult.totalFrames,
    format,
    width: uploadResult.width,
    height: uploadResult.height,
    pathPattern: `frames/frame-{index}.${format === "jpeg" ? "jpg" : "webp"}`,
    segments: [
      {
        sceneName: "uploaded",
        frameStart: 0,
        frameEnd: uploadResult.totalFrames,
        frameCount: uploadResult.totalFrames,
        videoPath: "",
      },
    ],
  };
}

/**
 * Extract frames from multiple generated videos.
 * Videos are concatenated into one continuous frame sequence.
 *
 * Video 1 (8s) → frames 0-399
 * Video 2 (8s) → frames 400-799
 * Video 3 (8s) → frames 800-1199
 *
 * All frames are numbered sequentially: frame-0001.webp, frame-0002.webp, etc.
 */
export async function extractAllFrames(
  videos: GeneratedVideo[],
  outputDir: string,
  fps: number = 50,
  onProgress?: (completed: number, total: number) => void
): Promise<FrameResult> {
  const framesDir = path.join(outputDir, "frames");
  await fs.mkdir(framesDir, { recursive: true });

  const segments: FrameSegment[] = [];
  let globalFrameIndex = 0;

  for (let i = 0; i < videos.length; i++) {
    const video = videos[i];
    console.log(`[frames] Extracting frames from video ${i + 1}/${videos.length}: "${video.sceneName}"`);

    const segmentFrameCount = await extractVideoFrames(
      video.filePath,
      framesDir,
      globalFrameIndex,
      fps
    );

    segments.push({
      sceneName: video.sceneName,
      frameStart: globalFrameIndex,
      frameEnd: globalFrameIndex + segmentFrameCount,
      frameCount: segmentFrameCount,
      videoPath: video.filePath,
    });

    globalFrameIndex += segmentFrameCount;
    onProgress?.(i + 1, videos.length);
  }

  // Detect dimensions from first frame
  const { width, height } = await getFrameDimensions(
    path.join(framesDir, "frame-0001.jpg")
  );

  return {
    outputDir: framesDir,
    totalFrames: globalFrameIndex,
    format: "jpeg",
    width,
    height,
    pathPattern: "frames/frame-{index}.jpg",
    segments,
  };
}

/**
 * Extract frames from a single video using FFmpeg.
 * Frames are numbered starting from globalOffset + 1.
 */
async function extractVideoFrames(
  videoPath: string,
  framesDir: string,
  globalOffset: number,
  fps: number
): Promise<number> {
  const { execSync } = await import("child_process");

  // Extract to a temp directory first, then rename with global offset
  const tempDir = path.join(framesDir, `_temp_${nanoid(6)}`);
  await fs.mkdir(tempDir, { recursive: true });

  try {
    // Extract frames with FFmpeg — JPEG is 100x faster than WebP
    execSync(
      `ffmpeg -y -i "${videoPath}" -vf "fps=${fps}" -q:v 3 "${path.join(tempDir, "frame-%04d.jpg")}"`,
      { stdio: "pipe", timeout: 120000 }
    );

    // Count extracted frames
    const tempFiles = (await fs.readdir(tempDir))
      .filter((f) => f.endsWith(".jpg"))
      .sort();

    // Rename with global offset
    for (let i = 0; i < tempFiles.length; i++) {
      const globalIndex = globalOffset + i + 1; // 1-indexed
      const newName = `frame-${String(globalIndex).padStart(4, "0")}.jpg`;
      await fs.rename(
        path.join(tempDir, tempFiles[i]),
        path.join(framesDir, newName)
      );
    }

    return tempFiles.length;
  } finally {
    // Clean up temp directory
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

/**
 * Get dimensions of a frame image using FFprobe.
 */
async function getFrameDimensions(
  framePath: string
): Promise<{ width: number; height: number }> {
  try {
    const { execSync } = await import("child_process");
    const output = execSync(
      `ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "${framePath}"`,
      { encoding: "utf-8", timeout: 10000 }
    ).trim();

    const [w, h] = output.split(",").map(Number);
    if (w && h) return { width: w, height: h };
  } catch {
    // Fallback
  }
  return { width: 1920, height: 1080 };
}

/**
 * Build VideoSegment array for the scene document from FrameResult segments.
 */
export function buildVideoSegments(
  frameResult: FrameResult,
  sceneMapping: { sceneName: string; sectionIds: string[]; imagePrompt: string; videoPrompt: string }[]
): VideoSegment[] {
  return frameResult.segments.map((seg, i) => {
    const mapping = sceneMapping.find((m) => m.sceneName === seg.sceneName) || sceneMapping[i];
    return {
      id: `segment-${i}`,
      sectionIds: mapping?.sectionIds || [],
      imagePrompt: mapping?.imagePrompt || "",
      videoPrompt: mapping?.videoPrompt || "",
      frameRange: [seg.frameStart, seg.frameEnd] as [number, number],
    };
  });
}
