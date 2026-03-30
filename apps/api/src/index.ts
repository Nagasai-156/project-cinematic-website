import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { generateRoute } from "./routes/generate.js";
import { uploadRoute } from "./routes/upload.js";
import { exportRoute } from "./routes/export.js";
import { assetsRoute } from "./routes/assets.js";

const app = new Hono();

// Middleware
app.use("*", cors());

// Health check
app.get("/", (c) => c.json({ name: "Cinematic Website Builder API", version: "0.1.0" }));

// Routes
app.route("/api/generate", generateRoute);
app.route("/api/upload", uploadRoute);
app.route("/api/export", exportRoute);
app.route("/api/assets", assetsRoute);

// Serve generated frames as static files
app.use("/generated/*", serveStatic({ root: "./" }));

const port = Number(process.env.PORT) || 4000;
console.log(`CWB API running on http://localhost:${port}`);

serve({ fetch: app.fetch, port });

export default app;
