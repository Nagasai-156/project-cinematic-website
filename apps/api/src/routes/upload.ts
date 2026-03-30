import { Hono } from "hono";
import fs from "fs/promises";
import path from "path";
import { execSync } from "child_process";
import { nanoid } from "nanoid";

export const uploadRoute = new Hono();

/**
 * POST /api/upload/video
 * Accepts a video file upload, extracts frames using ffmpeg.
 * Returns the job ID and frame info.
 */
uploadRoute.post("/video", async (c) => {
  const body = await c.req.parseBody();
  const file = body["video"];

  if (!file || typeof file === "string") {
    return c.json({ error: "Video file is required" }, 400);
  }

  const jobId = nanoid(10);
  const jobDir = path.resolve(`generated/${jobId}`);
  const framesDir = path.join(jobDir, "frames");
  const videoPath = path.join(jobDir, "source.mp4");

  await fs.mkdir(framesDir, { recursive: true });

  // Save uploaded video
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(videoPath, buffer);

  // Get video info using ffprobe
  let duration = 8;
  let width = 1920;
  let height = 1080;
  try {
    const probeResult = execSync(
      `ffprobe -v quiet -print_format json -show_streams -show_format "${videoPath}"`,
      { encoding: "utf-8" }
    );
    const probe = JSON.parse(probeResult);
    const videoStream = probe.streams?.find((s: any) => s.codec_type === "video");
    if (videoStream) {
      width = videoStream.width || 1920;
      height = videoStream.height || 1080;
    }
    if (probe.format?.duration) {
      duration = parseFloat(probe.format.duration);
    }
  } catch {
    // ffprobe failed, use defaults
  }

  // Calculate FPS to get ~400 frames total
  const targetFrames = 400;
  const fps = Math.max(15, Math.min(60, Math.round(targetFrames / duration)));

  // Extract frames with ffmpeg
  try {
    execSync(
      `ffmpeg -i "${videoPath}" -vf "fps=${fps},scale=${Math.min(width, 1920)}:-2" -quality 80 -f image2 "${path.join(framesDir, "frame-%04d.webp")}"`,
      { stdio: "pipe", timeout: 120000 }
    );
  } catch (err: any) {
    // Try jpeg fallback if webp encoding fails
    try {
      execSync(
        `ffmpeg -i "${videoPath}" -vf "fps=${fps},scale=${Math.min(width, 1920)}:-2" -q:v 3 -f image2 "${path.join(framesDir, "frame-%04d.jpg")}"`,
        { stdio: "pipe", timeout: 120000 }
      );
    } catch {
      return c.json({ error: "Frame extraction failed. Ensure ffmpeg is installed." }, 500);
    }
  }

  // Count extracted frames and determine format
  const files = await fs.readdir(framesDir);
  const webpFrames = files.filter((f) => f.endsWith(".webp"));
  const jpgFrames = files.filter((f) => f.endsWith(".jpg"));
  const frameFiles = webpFrames.length > 0 ? webpFrames : jpgFrames;
  const format = webpFrames.length > 0 ? "webp" : "jpeg";
  const totalFrames = frameFiles.length;

  if (totalFrames === 0) {
    return c.json({ error: "No frames extracted from video" }, 500);
  }

  // Clean up source video to save space
  await fs.unlink(videoPath).catch(() => {});

  return c.json({
    jobId,
    framesDir: `generated/${jobId}/frames`,
    totalFrames,
    format,
    width: Math.min(width, 1920),
    height,
    pathPattern: `frames/frame-{index}.${format}`,
    fps,
    duration,
  });
});

/**
 * GET /api/upload/status/:jobId
 * Check the status of a frame extraction job.
 */
uploadRoute.get("/status/:jobId", async (c) => {
  const jobId = c.req.param("jobId");
  const framesDir = path.resolve(`generated/${jobId}/frames`);

  try {
    const files = await fs.readdir(framesDir);
    const frameFiles = files.filter((f) => f.endsWith(".webp") || f.endsWith(".jpg"));
    return c.json({
      jobId,
      totalFrames: frameFiles.length,
      ready: frameFiles.length > 0,
    });
  } catch {
    return c.json({ error: "Job not found" }, 404);
  }
});
