import { Hono } from "hono";
import { buildStandaloneSite } from "../services/export/builder.js";
import { buildTemplateSite, buildPreviewHTML } from "../services/export/template-builder.js";
import type { CWBSceneDocument } from "@cwb/scene-spec";
import path from "path";
import fs from "fs/promises";
import { execSync } from "child_process";

export const exportRoute = new Hono();

/**
 * POST /api/export
 * Build a standalone site and return as ZIP.
 */
exportRoute.post("/", async (c) => {
  const body = await c.req.json<{
    document: CWBSceneDocument;
    framesDir: string;
  }>();

  if (!body.document || !body.framesDir) {
    return c.json({ error: "document and framesDir are required" }, 400);
  }

  const outputDir = path.resolve(`generated/export-${Date.now()}`);
  const framesDir = path.resolve(body.framesDir);

  try {
    // Build the site using pre-built template
    await buildTemplateSite(body.document, framesDir, outputDir);

    // Create ZIP using tar (available on most systems)
    const zipPath = `${outputDir}.zip`;
    const siteName = body.document.meta.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    try {
      // Try PowerShell Compress-Archive on Windows
      execSync(
        `powershell -Command "Compress-Archive -Path '${outputDir}/*' -DestinationPath '${zipPath}' -Force"`,
        { stdio: "pipe", timeout: 60000 }
      );
    } catch {
      try {
        // Fallback to tar
        execSync(
          `cd "${outputDir}" && tar -czf "${zipPath}" .`,
          { stdio: "pipe", timeout: 60000 }
        );
      } catch {
        return c.json({ error: "Failed to create ZIP archive" }, 500);
      }
    }

    // Read and return ZIP
    const zipBuffer = await fs.readFile(zipPath);

    // Cleanup
    await fs.rm(outputDir, { recursive: true, force: true }).catch(() => {});
    await fs.unlink(zipPath).catch(() => {});

    return new Response(zipBuffer, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${siteName}.zip"`,
        "Content-Length": String(zipBuffer.length),
      },
    });
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Export failed" },
      500
    );
  }
});

/**
 * POST /api/export/preview
 * Build and return the standalone HTML (no ZIP, for iframe preview).
 */
exportRoute.post("/preview", async (c) => {
  const body = await c.req.json<{
    document: CWBSceneDocument;
    framesDir: string;
  }>();

  if (!body.document) {
    return c.json({ error: "document is required" }, 400);
  }

  try {
    // Build the base URL for frames
    const apiBaseUrl = `${c.req.url.split("/api/")[0]}`;
    const framesBaseUrl = body.framesDir ? `${apiBaseUrl}/${body.framesDir}/` : "frames/";

    // Generate preview HTML using template builder
    const html = await buildPreviewHTML(body.document, framesBaseUrl);
    return c.html(html);
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Preview build failed" },
      500
    );
  }
});
