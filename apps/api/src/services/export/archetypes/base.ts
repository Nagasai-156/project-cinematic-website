/**
 * Shared utilities for all archetypes.
 * Provides: meta tags, font loading, Tailwind CDN, reset CSS.
 */

export interface ArchetypeInput {
  doc: any; // CWBSceneDocument
  framesBase: string;
  aiCSS: string;
  aiJS: string;
  bodyContent: string;
}

export function fontUrl(fonts: { heading: string; body: string; accent?: string }): string {
  const set = new Set([fonts.heading, fonts.body]);
  if (fonts.accent) set.add(fonts.accent);
  return `https://fonts.googleapis.com/css2?${[...set].map(f => `family=${f.replace(/ /g, "+")}:wght@200;300;400;500;600;700;800;900`).join("&")}&display=swap`;
}

export function headHTML(doc: any): string {
  const { meta, theme } = doc;
  const t = theme.colors;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${fontUrl(theme.fonts)}" rel="stylesheet">
<script src="https://cdn.tailwindcss.com"><\/script>
<script>
tailwind.config = {
  theme: {
    extend: {
      colors: {
        brand: '${t.primary}',
        accent: '${t.accent}',
        surface: '${t.background}',
        muted: '${t.textMuted || "#888"}',
      },
      fontFamily: {
        heading: ['${theme.fonts.heading}', 'serif'],
        body: ['${theme.fonts.body}', 'system-ui', 'sans-serif'],
      },
    },
  },
}
<\/script>
<style>
:root{--c-primary:${t.primary};--c-accent:${t.accent};--c-bg:${t.background};--c-text:${t.text};--c-muted:${t.textMuted||"#888"};--font-h:'${theme.fonts.heading}',serif;--font-b:'${theme.fonts.body}',system-ui,sans-serif}
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
html{background:var(--c-bg);-webkit-font-smoothing:antialiased;scroll-behavior:smooth}
body{font-family:var(--font-b);color:var(--c-text);overflow-x:hidden}
::selection{background:${t.accent}40}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}
`;
}

export function extractSectionHTML(section: any): string {
  const blocks = section.htmlContent?.blocks || [];
  let html = "";
  for (const block of blocks) {
    if ((block as any).type === "raw" && (block as any).html) {
      html += (block as any).html;
    } else if ((block as any).html) {
      html += (block as any).html;
    } else if ((block as any).type === "heading") {
      html += `<h${(block as any).level || 2} class="font-heading">${(block as any).text || ""}</h${(block as any).level || 2}>`;
    } else if ((block as any).type === "text" || (block as any).type === "paragraph") {
      html += `<p>${(block as any).text || (block as any).content || ""}</p>`;
    } else if ((block as any).type === "button") {
      html += `<a href="${(block as any).href || "#"}">${(block as any).text || "Learn More"}</a>`;
    } else if ((block as any).text || (block as any).content) {
      html += `<p>${(block as any).text || (block as any).content}</p>`;
    }
  }
  return html;
}
