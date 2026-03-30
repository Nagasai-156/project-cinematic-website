import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { generateFromPrompt, generateFromUpload } from "../services/generation/pipeline.js";

export const generateRoute = new Hono();

/**
 * POST /api/generate
 * Full AI pipeline with SSE streaming + keepalive pings.
 * Pings every 5s to prevent browser from closing the connection during Veo waits.
 */
generateRoute.post("/", async (c) => {
  const body = await c.req.json<{ prompt: string; experience?: string; imagePrompt?: string }>();

  if (!body.prompt?.trim()) {
    return c.json({ error: "Prompt is required" }, 400);
  }

  return streamSSE(c, async (stream) => {
    // Keepalive: send a ping every 5 seconds to prevent timeout
    const keepalive = setInterval(() => {
      stream.writeSSE({ event: "ping", data: "" }).catch(() => {});
    }, 5000);

    try {
      const result = await generateFromPrompt(body.prompt, (progress) => {
        stream.writeSSE({
          event: "progress",
          data: JSON.stringify(progress),
        }).catch(() => {});
      }, { experience: body.experience, imagePrompt: body.imagePrompt });

      clearInterval(keepalive);

      await stream.writeSSE({
        event: "complete",
        data: JSON.stringify({
          document: result.document,
          framesDir: result.frames.outputDir,
          outputDir: result.outputDir,
          siteUrl: `/${result.outputDir}/site/index.html`,
        }),
      });
    } catch (error) {
      clearInterval(keepalive);
      await stream.writeSSE({
        event: "error",
        data: JSON.stringify({
          error: true,
          message: error instanceof Error ? error.message : "Generation failed",
        }),
      }).catch(() => {});
    }
  });
});

/**
 * POST /api/generate/from-upload
 * Upload flow with SSE streaming + keepalive.
 */
generateRoute.post("/from-upload", async (c) => {
  const body = await c.req.json<{
    prompt: string;
    framesDir: string;
    totalFrames: number;
    format: string;
    width: number;
    height: number;
  }>();

  if (!body.prompt?.trim()) {
    return c.json({ error: "Prompt is required" }, 400);
  }
  if (!body.framesDir || !body.totalFrames) {
    return c.json({ error: "Frame data is required (upload a video first)" }, 400);
  }

  return streamSSE(c, async (stream) => {
    const keepalive = setInterval(() => {
      stream.writeSSE({ event: "ping", data: "" }).catch(() => {});
    }, 5000);

    try {
      const result = await generateFromUpload(
        body.prompt,
        {
          framesDir: body.framesDir,
          totalFrames: body.totalFrames,
          format: body.format || "webp",
          width: body.width || 1920,
          height: body.height || 1080,
        },
        (progress) => {
          stream.writeSSE({
            event: "progress",
            data: JSON.stringify(progress),
          }).catch(() => {});
        }
      );

      clearInterval(keepalive);

      await stream.writeSSE({
        event: "complete",
        data: JSON.stringify({
          document: result.document,
          framesDir: result.frames.outputDir,
          outputDir: result.outputDir,
        }),
      });
    } catch (error) {
      clearInterval(keepalive);
      await stream.writeSSE({
        event: "error",
        data: JSON.stringify({
          error: true,
          message: error instanceof Error ? error.message : "Generation failed",
        }),
      }).catch(() => {});
    }
  });
});

/**
 * POST /api/generate/quick
 * Non-streaming version.
 */
generateRoute.post("/quick", async (c) => {
  const body = await c.req.json<{
    prompt: string;
    framesDir?: string;
    totalFrames?: number;
    format?: string;
    width?: number;
    height?: number;
  }>();

  if (!body.prompt?.trim()) {
    return c.json({ error: "Prompt is required" }, 400);
  }

  try {
    let result;
    if (body.framesDir && body.totalFrames) {
      result = await generateFromUpload(body.prompt, {
        framesDir: body.framesDir,
        totalFrames: body.totalFrames,
        format: body.format || "webp",
        width: body.width || 1920,
        height: body.height || 1080,
      });
    } else {
      result = await generateFromPrompt(body.prompt);
    }

    return c.json({
      document: result.document,
      framesDir: result.frames.outputDir,
    });
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Generation failed" },
      500
    );
  }
});
