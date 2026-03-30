import { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";

export const assetsRoute = new Hono();

/**
 * Serve generated frames and assets as static files.
 * GET /api/assets/generated/:path
 */
assetsRoute.get(
  "/generated/*",
  serveStatic({ root: "./" })
);
