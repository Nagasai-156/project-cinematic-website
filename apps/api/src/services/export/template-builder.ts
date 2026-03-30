import type { CWBSceneDocument } from "@cwb/scene-spec";
import fs from "fs/promises";
import path from "path";
import { convertToSceneData } from "./converter.js";

/**
 * NEW: Template-based site builder.
 *
 * Instead of generating a monolithic HTML file, this:
 * 1. Converts CWBSceneDocument → SceneData (template format)
 * 2. Writes scene.json
 * 3. Copies pre-built template (already a professional React app)
 * 4. Result: Guaranteed professional quality every time
 */

const TEMPLATE_DIST = path.resolve(import.meta.dirname, "../../../../packages/template/dist");

export async function buildTemplateSite(
  document: CWBSceneDocument,
  framesDir: string,
  outputDir: string,
  options?: { framesBasePath?: string; skipFrameCopy?: boolean },
): Promise<string> {
  await fs.mkdir(outputDir, { recursive: true });

  // 1. Convert CWBSceneDocument → SceneData
  const framesBase = options?.framesBasePath || "frames/";
  const sceneData = convertToSceneData(document, framesBase);

  // 2. Write scene.json
  await fs.writeFile(path.join(outputDir, "scene.json"), JSON.stringify(sceneData, null, 2));

  // 3. Copy pre-built template dist
  try {
    await copyDir(TEMPLATE_DIST, outputDir);
  } catch (e) {
    console.warn("[template-builder] Pre-built template not found, generating inline fallback");
    // Fallback: generate a minimal index.html that loads scene.json
    await fs.writeFile(path.join(outputDir, "index.html"), generateFallbackHTML(sceneData as unknown as Record<string, unknown>));
  }

  // 4. Copy frames
  if (!options?.skipFrameCopy) {
    await fs.mkdir(path.join(outputDir, "frames"), { recursive: true });
    await copyFrames(framesDir, path.join(outputDir, "frames"));
  }

  return outputDir;
}

/**
 * Generates a preview HTML that loads scene.json inline.
 * Used by the preview endpoint — injects scene data as window.__SCENE_DATA__
 * and serves the template.
 */
export async function buildPreviewHTML(
  document: CWBSceneDocument,
  framesBasePath: string,
): Promise<string> {
  const sceneData = convertToSceneData(document, framesBasePath);

  // Try to read the pre-built template's index.html
  try {
    let html = await fs.readFile(path.join(TEMPLATE_DIST, "index.html"), "utf-8");
    // Inject scene data before the closing </head> tag
    const injection = `<script>window.__SCENE_DATA__ = ${JSON.stringify(sceneData)};</script>`;
    html = html.replace("</head>", `${injection}\n</head>`);
    return html;
  } catch {
    // Fallback
    return generateFallbackHTML(sceneData as unknown as Record<string, unknown>);
  }
}

// ─── Utilities ───

async function copyDir(src: string, dest: string): Promise<void> {
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await fs.mkdir(destPath, { recursive: true });
      await copyDir(srcPath, destPath);
    } else {
      // Don't overwrite scene.json we already wrote
      if (entry.name === "scene.json") continue;
      await fs.copyFile(srcPath, destPath);
    }
  }
}

async function copyFrames(src: string, dest: string): Promise<void> {
  try {
    const files = await fs.readdir(src);
    for (const file of files) {
      if (file.match(/\.(webp|jpeg|jpg|png)$/)) {
        await fs.copyFile(path.join(src, file), path.join(dest, file));
      }
    }
  } catch {
    console.warn("[template-builder] No frames found to copy");
  }
}

/**
 * Fallback: Single-file HTML that mimics the template when dist isn't available.
 * This is a simplified version that still looks professional.
 */
function generateFallbackHTML(scene: Record<string, unknown>): string {
  const sceneStr = JSON.stringify(scene);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${(scene as any).meta?.title || "Cinematic Website"}</title>
<script>window.__SCENE_DATA__ = ${sceneStr};</script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html{background:#0a0a0f;color:#f0f0f5}
body{font-family:Inter,system-ui,sans-serif;overflow-x:hidden}
#root{min-height:100vh}
.loading{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0a0a0f;z-index:999}
.loading p{color:#6b7280;font-size:14px;letter-spacing:0.1em;text-transform:uppercase}
</style>
</head>
<body>
<div id="root">
  <div class="loading"><p>Loading cinematic experience...</p></div>
</div>
<script type="module">
import('https://esm.sh/react@19/jsx-runtime').then(async () => {
  // Minimal inline renderer when template dist isn't available
  const scene = window.__SCENE_DATA__;
  if (!scene) return;

  const root = document.getElementById('root');
  const theme = scene.theme;

  // Apply theme
  document.documentElement.style.setProperty('--cwb-bg', theme.colors.bg);
  document.documentElement.style.setProperty('--cwb-text', theme.colors.text);
  document.documentElement.style.setProperty('--cwb-muted', theme.colors.muted);
  document.documentElement.style.setProperty('--cwb-accent', theme.colors.accent);
  document.body.style.background = theme.colors.bg;
  document.body.style.color = theme.colors.text;

  // Load fonts
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=' +
    [theme.fonts.heading, theme.fonts.body].filter((v,i,a)=>a.indexOf(v)===i).map(f=>f.replace(/ /g,'+')).join('&family=') +
    ':wght@300;400;500;600;700&display=swap';
  document.head.appendChild(link);

  // Render sections
  const page = scene.pages[0];
  if (!page) return;

  const totalH = Math.max(400, page.sections.length * 100);
  let html = '<canvas id="fc" style="position:fixed;inset:0;width:100vw;height:100vh;z-index:0"></canvas>';
  html += '<div style="position:fixed;top:0;left:0;height:2px;background:' + theme.colors.accent + ';z-index:100;transition:width 0.1s" id="pb"></div>';

  page.sections.forEach((s, i) => {
    html += '<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;z-index:5;padding:2rem;transition:opacity 0.5s" class="sec" data-i="' + i + '">';
    html += '<div style="max-width:1100px;width:100%;text-align:center">';

    if (s.type === 'hero') {
      if (s.badge) html += '<span style="display:inline-block;padding:0.5rem 1.5rem;font-size:0.7rem;letter-spacing:0.2em;text-transform:uppercase;border:1px solid ' + theme.colors.accent + '30;border-radius:100px;color:' + theme.colors.accent + ';margin-bottom:2rem">' + s.badge + '</span>';
      html += '<h1 style="font-family:' + theme.fonts.heading + ',serif;font-size:clamp(3rem,8vw,7rem);font-weight:300;line-height:0.95;letter-spacing:-0.03em;margin-bottom:1.5rem">' + (s.heading||'') + '</h1>';
      if (s.subheading) html += '<p style="color:' + theme.colors.muted + ';font-size:1.1rem;max-width:550px;margin:0 auto 2rem;line-height:1.8">' + s.subheading + '</p>';
      if (s.buttons) html += '<div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap">' + s.buttons.map(b => '<a href="' + b.href + '" style="padding:1rem 2.5rem;font-size:0.85rem;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;border:1px solid ' + theme.colors.accent + ';color:' + theme.colors.accent + ';transition:all 0.3s">' + b.text + '</a>').join('') + '</div>';
    } else if (s.type === 'features') {
      html += '<h2 style="font-family:' + theme.fonts.heading + ',serif;font-size:clamp(2rem,5vw,4rem);font-weight:300;margin-bottom:3rem">' + (s.heading||'') + '</h2>';
      html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:1.5rem">';
      (s.items||[]).forEach(item => { html += '<div style="padding:2rem;border:1px solid rgba(255,255,255,0.06);backdrop-filter:blur(20px);text-align:left"><div style="font-size:1.5rem;margin-bottom:1rem">' + (item.icon||'') + '</div><h3 style="font-family:' + theme.fonts.heading + ',serif;font-size:1.15rem;margin-bottom:0.75rem">' + item.title + '</h3><p style="font-size:0.85rem;color:' + theme.colors.muted + ';line-height:1.7">' + item.description + '</p></div>'; });
      html += '</div>';
    } else if (s.type === 'stats') {
      if (s.heading) html += '<h2 style="font-family:' + theme.fonts.heading + ',serif;font-size:clamp(2rem,4vw,3rem);font-weight:300;margin-bottom:2rem">' + s.heading + '</h2>';
      html += '<div style="display:flex;gap:4rem;flex-wrap:wrap;justify-content:center">';
      (s.items||[]).forEach(stat => { html += '<div><span style="display:block;font-family:' + theme.fonts.heading + ',serif;font-size:clamp(2rem,4vw,3.5rem);font-weight:300;color:' + theme.colors.accent + '">' + stat.value + '</span><span style="font-size:0.75rem;letter-spacing:0.1em;text-transform:uppercase;color:' + theme.colors.muted + '">' + stat.label + '</span></div>'; });
      html += '</div>';
    } else if (s.type === 'cta') {
      html += '<h2 style="font-family:' + theme.fonts.heading + ',serif;font-size:clamp(2rem,5vw,4rem);font-weight:300;margin-bottom:1.5rem">' + (s.heading||'') + '</h2>';
      if (s.subheading) html += '<p style="color:' + theme.colors.muted + ';margin-bottom:2rem">' + s.subheading + '</p>';
      if (s.button) html += '<a href="' + s.button.href + '" style="padding:1rem 2.5rem;font-size:0.85rem;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;background:' + theme.colors.accent + ';color:white">' + s.button.text + '</a>';
    } else if (s.type === 'testimonial') {
      if (s.heading) html += '<h2 style="font-family:' + theme.fonts.heading + ',serif;font-size:clamp(2rem,4vw,3rem);font-weight:300;margin-bottom:2rem">' + s.heading + '</h2>';
      (s.quotes||[]).forEach(q => { html += '<div style="max-width:600px;margin:2rem auto"><p style="font-size:1.3rem;font-style:italic;line-height:1.8;margin-bottom:1rem">"' + q.text + '"</p><p style="color:' + theme.colors.muted + ';font-size:0.85rem">' + q.author + ' &mdash; ' + q.role + '</p></div>'; });
    } else if (s.type === 'footer') {
      html += '<div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:2rem"><p style="font-family:' + theme.fonts.heading + ',serif;font-size:1.15rem;margin-bottom:0.5rem">' + (s.brand||'') + '</p>';
      if (s.tagline) html += '<p style="color:' + theme.colors.muted + ';font-size:0.85rem">' + s.tagline + '</p>';
      if (s.copyright) html += '<p style="color:' + theme.colors.muted + ';font-size:0.75rem;margin-top:1rem;opacity:0.5">' + s.copyright + '</p>';
      html += '</div>';
    } else {
      html += '<h2 style="font-family:' + theme.fonts.heading + ',serif;font-size:clamp(2rem,4vw,3rem);font-weight:300;margin-bottom:1.5rem">' + (s.heading||s.name||'') + '</h2>';
      if (s.body) html += '<p style="color:' + theme.colors.muted + ';max-width:550px;margin:0 auto;line-height:1.8">' + s.body + '</p>';
    }

    html += '</div></div>';
  });

  html += '<div style="height:' + totalH + 'vh;pointer-events:none"></div>';
  root.innerHTML = html;

  // Frame player
  const canvas = document.getElementById('fc');
  const ctx = canvas.getContext('2d', {alpha:false});
  const frames = scene.frames;
  const imgs = new Array(frames.totalFrames);
  let cur = -1;
  const dpr = Math.min(devicePixelRatio, 2);

  function resize() {
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    if (cur >= 0 && imgs[cur]) drawF(imgs[cur]);
  }

  function drawF(img) {
    const vw=innerWidth,vh=innerHeight;
    const ir=img.naturalWidth/img.naturalHeight,vr=vw/vh;
    let dw,dh,ox,oy;
    if(ir>vr){dh=vh;dw=vh*ir;ox=(vw-dw)/2;oy=0;}
    else{dw=vw;dh=vw/ir;ox=0;oy=(vh-dh)/2;}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.drawImage(img,ox,oy,dw,dh);
  }

  async function preloadF() {
    const total = frames.totalFrames;
    for (let i = 0; i < total; i += 20) {
      const batch = [];
      for (let j = i; j < Math.min(i+20, total); j++) {
        batch.push(new Promise(res => {
          const img = new Image();
          img.onload = () => { imgs[j] = img; res(); };
          img.onerror = () => res();
          img.src = frames.basePath + 'frame-' + String(j+1).padStart(4,'0') + '.' + frames.format;
        }));
      }
      await Promise.all(batch);
      if (i === 0 && imgs[0]) drawF(imgs[0]);
    }
  }

  const secs = document.querySelectorAll('.sec');
  const pb = document.getElementById('pb');
  const total = secs.length;

  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    pb.style.width = (p*100)+'%';

    const fi = Math.round(p * (frames.totalFrames - 1));
    if (fi !== cur && imgs[fi]) { cur = fi; drawF(imgs[fi]); }

    secs.forEach((el, i) => {
      const s = i / total, e = (i+1) / total;
      const active = p >= s - 0.02 && p <= e + 0.02;
      el.style.opacity = active ? '1' : '0';
      el.style.pointerEvents = active ? 'auto' : 'none';
    });

    requestAnimationFrame(update);
  }

  resize();
  addEventListener('resize', resize);
  preloadF();
  requestAnimationFrame(update);
});
</script>
</body>
</html>`;
}
