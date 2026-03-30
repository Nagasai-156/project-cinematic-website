/**
 * CLASSIC-PRO Archetype — Hand-coded, production-grade.
 *
 * AI provides structured DATA only (text, colors, fonts).
 * ALL HTML/CSS is hand-coded here for guaranteed quality.
 * Natural document flow. Sticky nav. Real footer. IntersectionObserver reveals.
 */

import { fontUrl } from "./base.js";
import { framePlayerCSS, framePlayerHTML, framePlayerJS } from "./frame-player.js";

interface NavData { logo: string; links: { text: string; href: string }[] }
interface HeroData { badge?: string; heading: string; subheading?: string; buttons?: { text: string; href: string; variant?: string }[] }
interface FeaturesData { heading: string; subheading?: string; items: { icon: string; title: string; desc: string }[] }
interface StatsData { heading?: string; items: { value: string; label: string }[] }
interface TestimonialData { heading?: string; quotes: { text: string; author: string; role: string }[] }
interface CTAData { heading: string; subheading?: string; button: { text: string; href: string } }
interface ContentData { heading: string; body: string; layout?: string }
interface GalleryData { heading: string; items: { title: string; desc: string; icon?: string }[] }
interface FooterData { brand: string; tagline?: string; columns?: { title: string; links: { text: string; href: string }[] }[]; copyright?: string }
interface FAQData { heading: string; items: { q: string; a: string }[] }

function inferSection(s: any): { type: string; data: any } {
  const name = (s.name || "").toLowerCase();
  const blocks = s.htmlContent?.blocks || [];

  // Extract common fields
  const heading = blocks.find((b: any) => b.type === "heading")?.text || s.name || "";
  const text = blocks.find((b: any) => b.type === "text" || b.type === "paragraph")?.text || "";
  const buttons = blocks.filter((b: any) => b.type === "button").map((b: any) => ({ text: b.text || "Learn More", href: b.href || "#", variant: b.variant }));
  const badge = blocks.find((b: any) => b.type === "badge")?.text;
  const gridBlock = blocks.find((b: any) => b.type === "grid");
  const statBlock = blocks.find((b: any) => b.type === "stat" || b.type === "stats");
  const testimonials = blocks.filter((b: any) => b.type === "testimonial" || b.type === "quote");
  const navBlock = blocks.find((b: any) => b.type === "nav");
  const listBlock = blocks.find((b: any) => b.type === "list");
  const rawBlock = blocks.find((b: any) => b.type === "raw");

  if (name.includes("nav")) {
    return { type: "nav", data: { logo: heading, links: (navBlock?.links || navBlock?.items || []).map((l: any) => ({ text: l.text || l.label, href: "#" + (l.sectionId || l.id || "") })) } };
  }
  if (name.includes("hero") || name.includes("golden") || name.includes("first") || blocks.some((b: any) => b.level === 1)) {
    return { type: "hero", data: { badge, heading, subheading: text, buttons } };
  }
  if (name.includes("footer") || name.includes("closing")) {
    return { type: "footer", data: { brand: heading, tagline: text, copyright: `© ${new Date().getFullYear()} ${heading}. All rights reserved.` } };
  }
  if (statBlock || name.includes("stat") || name.includes("number") || name.includes("metric")) {
    return { type: "stats", data: { heading, items: (statBlock?.items || []).map((s: any) => ({ value: s.value || s.number || "0", label: s.label || s.text || "" })) } };
  }
  if (gridBlock || name.includes("feature") || name.includes("service") || name.includes("benefit") || name.includes("craft") || name.includes("process") || name.includes("ameniti")) {
    return { type: "features", data: { heading, subheading: text, items: (gridBlock?.items || []).map((it: any) => ({ icon: it.icon || "◆", title: it.title || "", desc: it.description || it.text || "" })) } };
  }
  if (testimonials.length > 0 || name.includes("testimonial") || name.includes("review") || name.includes("voice") || name.includes("fan")) {
    return { type: "testimonial", data: { heading, quotes: testimonials.map((t: any) => ({ text: t.quote || t.text || "", author: t.author || t.name || "", role: t.role || t.title || "" })) } };
  }
  if (listBlock || name.includes("faq") || name.includes("question")) {
    const items = (listBlock?.items || []).map((it: any) => typeof it === "string" ? { q: it, a: "" } : { q: it.text || it.question || "", a: it.answer || "" });
    return { type: "faq", data: { heading, items } };
  }
  if (name.includes("cta") || name.includes("start") || name.includes("join") || name.includes("ready") || name.includes("await") || name.includes("taste")) {
    return { type: "cta", data: { heading, subheading: text, button: buttons[0] || { text: "Get Started", href: "#" } } };
  }
  if (name.includes("gallery") || name.includes("portfolio") || name.includes("range") || name.includes("product") || name.includes("collection")) {
    return { type: "gallery", data: { heading, items: (gridBlock?.items || []).map((it: any) => ({ title: it.title || "", desc: it.description || it.text || "", icon: it.icon })) } };
  }
  // Default: content section
  return { type: "content", data: { heading, body: text, layout: s.htmlContent?.layout } };
}

export function buildClassicPro(doc: any, framesBase: string): string {
  const { meta, theme, sections, frameLayer } = doc;
  const t = theme.colors;
  const bg = t.background || "#0a0a0f";
  const txt = t.text || "#f0f0f5";
  const accent = t.accent || t.primary || "#7c3aed";
  const muted = t.textMuted || "#888";
  const fh = theme.fonts.heading || "Inter";
  const fb = theme.fonts.body || "Inter";
  const aiCSS = (theme as any).fullCSS || theme.customCSS || "";
  const totalFrames = frameLayer?.totalFrames || 0;
  const hasFrames = totalFrames > 0;
  const fmt = frameLayer?.format === "jpeg" ? "jpg" : (frameLayer?.format || "jpg");

  // Parse all sections
  const parsed = sections.map((s: any) => ({ id: s.id, ...inferSection(s) }));
  const navData = parsed.find((p: { id: string; type: string; data: any }) => p.type === "nav")?.data as NavData | undefined;
  const footerData = parsed.find((p: { id: string; type: string; data: any }) => p.type === "footer")?.data as FooterData | undefined;
  const contentSections = parsed.filter((p: { id: string; type: string; data: any }) => p.type !== "nav" && p.type !== "footer");

  // Build nav links from sections if AI didn't provide them
  const navLinks = navData?.links?.length
    ? navData.links
    : contentSections.slice(0, 6).map((s: { id: string; type: string; data: any }) => ({ text: s.data.heading?.split(":")[0]?.substring(0, 20) || "Section", href: "#" + s.id }));

  function renderSection(s: { id: string; type: string; data: any }, idx: number): string {
    const d = s.data;
    const isAlt = idx % 2 === 1;

    switch (s.type) {
      case "hero": return `
<section id="${s.id}" class="cp-hero cp-reveal">
  <div class="cp-container cp-hero-inner">
    ${d.badge ? `<span class="cp-badge" data-anim="fade-up">${d.badge}</span>` : ""}
    <h1 class="cp-hero-title" data-anim="fade-up">${d.heading}</h1>
    ${d.subheading ? `<p class="cp-hero-sub" data-anim="fade-up">${d.subheading}</p>` : ""}
    ${d.buttons?.length ? `<div class="cp-hero-actions" data-anim="fade-up">${d.buttons.map((b: any) => `<a href="${b.href}" class="cp-btn ${b.variant === "secondary" || b.variant === "ghost" ? "cp-btn-outline" : "cp-btn-fill"}">${b.text}</a>`).join("")}</div>` : ""}
  </div>
  <div class="cp-hero-gradient"></div>
  ${hasFrames ? '<canvas id="hero-canvas" class="cp-hero-canvas"></canvas>' : ''}
</section>`;

      case "features": return `
<section id="${s.id}" class="cp-section ${isAlt ? "cp-section-alt" : ""} cp-reveal">
  <div class="cp-container">
    <div class="cp-section-header" data-anim="fade-up">
      <h2 class="cp-title">${d.heading}</h2>
      ${d.subheading ? `<p class="cp-subtitle">${d.subheading}</p>` : ""}
    </div>
    <div class="cp-grid cp-grid-${Math.min(4, Math.max(2, d.items?.length || 3))}" data-anim="fade-up">
      ${(d.items || []).map((it: any, i: number) => `
      <div class="cp-card" style="transition-delay:${i * 80}ms">
        <span class="cp-card-icon">${it.icon}</span>
        <h3 class="cp-card-title">${it.title}</h3>
        <p class="cp-card-desc">${it.desc}</p>
      </div>`).join("")}
    </div>
  </div>
</section>`;

      case "stats": return `
<section id="${s.id}" class="cp-section cp-stats-section cp-reveal">
  <div class="cp-container">
    ${d.heading ? `<h2 class="cp-title cp-tc" data-anim="fade-up">${d.heading}</h2>` : ""}
    <div class="cp-stats" data-anim="fade-up">
      ${(d.items || []).map((st: any) => `
      <div class="cp-stat">
        <span class="cp-stat-val">${st.value}</span>
        <span class="cp-stat-lbl">${st.label}</span>
      </div>`).join("")}
    </div>
  </div>
</section>`;

      case "testimonial": return `
<section id="${s.id}" class="cp-section ${isAlt ? "cp-section-alt" : ""} cp-reveal">
  <div class="cp-container">
    ${d.heading ? `<h2 class="cp-title cp-tc" data-anim="fade-up">${d.heading}</h2>` : ""}
    <div class="cp-quotes" data-anim="fade-up">
      ${(d.quotes || []).map((q: any) => `
      <blockquote class="cp-quote">
        <p>"${q.text}"</p>
        <cite><strong>${q.author}</strong><span>${q.role}</span></cite>
      </blockquote>`).join("")}
    </div>
  </div>
</section>`;

      case "cta": return `
<section id="${s.id}" class="cp-cta cp-reveal">
  <div class="cp-container cp-tc">
    <h2 class="cp-cta-title" data-anim="fade-up">${d.heading}</h2>
    ${d.subheading ? `<p class="cp-cta-sub" data-anim="fade-up">${d.subheading}</p>` : ""}
    <div data-anim="fade-up">
      <a href="${d.button?.href || "#"}" class="cp-btn cp-btn-fill cp-btn-lg">${d.button?.text || "Get Started"}</a>
    </div>
  </div>
</section>`;

      case "gallery": return `
<section id="${s.id}" class="cp-section ${isAlt ? "cp-section-alt" : ""} cp-reveal">
  <div class="cp-container">
    <h2 class="cp-title cp-tc" data-anim="fade-up">${d.heading}</h2>
    <div class="cp-grid cp-grid-${Math.min(4, Math.max(2, d.items?.length || 3))}" data-anim="fade-up">
      ${(d.items || []).map((it: any, i: number) => `
      <div class="cp-gallery-item" style="transition-delay:${i * 80}ms">
        ${it.icon ? `<span class="cp-gallery-icon">${it.icon}</span>` : ""}
        <h3>${it.title}</h3>
        ${it.desc ? `<p>${it.desc}</p>` : ""}
      </div>`).join("")}
    </div>
  </div>
</section>`;

      case "faq": return `
<section id="${s.id}" class="cp-section ${isAlt ? "cp-section-alt" : ""} cp-reveal">
  <div class="cp-container cp-faq-container">
    <h2 class="cp-title cp-tc" data-anim="fade-up">${d.heading}</h2>
    <div class="cp-faq-list" data-anim="fade-up">
      ${(d.items || []).map((it: any) => `
      <details class="cp-faq-item">
        <summary>${it.q}</summary>
        ${it.a ? `<p>${it.a}</p>` : ""}
      </details>`).join("")}
    </div>
  </div>
</section>`;

      default: return `
<section id="${s.id}" class="cp-section ${isAlt ? "cp-section-alt" : ""} cp-reveal">
  <div class="cp-container ${d.layout === "left" ? "" : d.layout === "split" ? "cp-split" : "cp-tc"}">
    <h2 class="cp-title" data-anim="fade-up">${d.heading}</h2>
    ${d.body ? `<p class="cp-subtitle" data-anim="fade-up">${d.body}</p>` : ""}
  </div>
</section>`;
    }
  }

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
<style>
:root{--bg:${bg};--txt:${txt};--accent:${accent};--muted:${muted};--fh:'${fh}',serif;--fb:'${fb}',system-ui,sans-serif}
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
html{background:var(--bg);scroll-behavior:smooth;-webkit-font-smoothing:antialiased}
body{font-family:var(--fb);color:var(--txt);overflow-x:hidden;line-height:1.6}
::selection{background:${accent}40}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}

/* ── Nav ── */
.cp-nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:1rem 2rem;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);background:${bg}80;border-bottom:1px solid ${accent}08;transition:transform .3s ease,background .3s}
.cp-nav.scrolled{background:${bg}e0}
.cp-nav.hide{transform:translateY(-100%)}
.cp-logo{font-family:var(--fh);font-size:1.15rem;font-weight:600;letter-spacing:.02em;white-space:nowrap}
.cp-nav-links{display:flex;gap:2rem;align-items:center}
.cp-nav-link{color:var(--muted);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;font-weight:500;transition:color .3s;position:relative;white-space:nowrap}
.cp-nav-link::after{content:'';position:absolute;bottom:-4px;left:0;right:0;height:1px;background:var(--accent);transform:scaleX(0);transition:transform .3s}
.cp-nav-link:hover{color:var(--txt)}
.cp-nav-link:hover::after{transform:scaleX(1)}

/* ── Container ── */
.cp-container{max-width:1100px;width:100%;margin:0 auto;padding:0 2rem}
.cp-tc{text-align:center}
.cp-split{display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center}

/* ── Sections ── */
.cp-section{padding:clamp(4rem,10vh,7rem) 0;position:relative;background:${bg}}
.cp-section-alt{background:${bg}f5}
.cp-section-header{margin-bottom:3rem}
.cp-title{font-family:var(--fh);font-size:clamp(2rem,4vw,3.5rem);font-weight:300;line-height:1.1;letter-spacing:-.02em;margin-bottom:1rem}
.cp-subtitle{color:var(--muted);font-size:clamp(.95rem,1.2vw,1.1rem);max-width:600px;line-height:1.8;font-weight:300}
.cp-tc .cp-subtitle{margin:0 auto}

/* ── Hero ── */
.cp-hero{min-height:100vh;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:transparent}
.cp-hero-inner{text-align:center;position:relative;z-index:2}
.cp-hero-title{font-family:var(--fh);font-size:clamp(3rem,8vw,7rem);font-weight:200;line-height:.95;letter-spacing:-.04em;margin-bottom:1.5rem}
.cp-hero-sub{color:var(--muted);font-size:clamp(1rem,1.5vw,1.2rem);max-width:550px;margin:0 auto 2.5rem;line-height:1.8;font-weight:300}
.cp-hero-actions{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap}
.cp-hero-gradient{position:absolute;top:50%;left:50%;width:min(800px,100vw);height:min(800px,100vw);transform:translate(-50%,-50%);background:radial-gradient(circle,${accent}15 0%,transparent 60%);z-index:0;pointer-events:none}
${framePlayerCSS(bg)}
.cp-badge{display:inline-flex;align-items:center;gap:.5rem;padding:.45rem 1.2rem;font-size:.6rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;border:1px solid ${accent}30;border-radius:100px;color:var(--accent);margin-bottom:2rem}
.cp-badge::before{content:'';width:5px;height:5px;border-radius:50%;background:var(--accent);animation:cp-pulse 2s ease infinite}
@keyframes cp-pulse{0%,100%{opacity:1}50%{opacity:.3}}

/* ── Buttons ── */
.cp-btn{display:inline-flex;align-items:center;gap:.5rem;padding:.9rem 2.2rem;font-size:.75rem;font-weight:500;letter-spacing:.1em;text-transform:uppercase;border:1px solid transparent;border-radius:2px;cursor:pointer;transition:all .4s cubic-bezier(.16,1,.3,1);font-family:var(--fb);position:relative;overflow:hidden}
.cp-btn-fill{background:var(--accent);color:var(--bg);border-color:var(--accent)}
.cp-btn-fill:hover{opacity:.85;transform:translateY(-2px)}
.cp-btn-outline{border-color:${accent}40;color:var(--accent)}
.cp-btn-outline:hover{background:${accent}10}
.cp-btn-lg{padding:1.1rem 3rem;font-size:.8rem}

/* ── Grid / Cards ── */
.cp-grid{display:grid;gap:1.25rem;margin-top:2rem}
.cp-grid-2{grid-template-columns:repeat(2,1fr)}
.cp-grid-3{grid-template-columns:repeat(3,1fr)}
.cp-grid-4{grid-template-columns:repeat(4,1fr)}
.cp-card{padding:2rem;border:1px solid ${accent}08;background:${accent}03;transition:all .4s cubic-bezier(.16,1,.3,1);position:relative;overflow:hidden}
.cp-card:hover{border-color:${accent}20;transform:translateY(-4px)}
.cp-card-icon{display:block;font-size:1.5rem;margin-bottom:1rem}
.cp-card-title{font-family:var(--fh);font-weight:500;font-size:1.05rem;margin-bottom:.6rem}
.cp-card-desc{font-size:.85rem;color:var(--muted);line-height:1.7}

/* ── Stats ── */
.cp-stats-section{background:${accent}06}
.cp-stats{display:flex;gap:clamp(2rem,5vw,5rem);flex-wrap:wrap;justify-content:center;margin-top:2rem}
.cp-stat{text-align:center;padding:1rem 0}
.cp-stat-val{display:block;font-family:var(--fh);font-size:clamp(2.5rem,5vw,4rem);font-weight:200;color:var(--accent);line-height:1}
.cp-stat-lbl{display:block;font-size:.65rem;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);margin-top:.6rem}

/* ── Quotes ── */
.cp-quotes{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:2rem;margin-top:2rem}
.cp-quote{padding:2rem;border-left:2px solid ${accent}30;text-align:left}
.cp-quote p{font-size:1.05rem;font-style:italic;line-height:1.8;color:var(--txt);margin-bottom:1rem;font-family:var(--fh);font-weight:300}
.cp-quote cite{display:block;font-style:normal}
.cp-quote cite strong{display:block;font-size:.85rem;font-weight:500}
.cp-quote cite span{font-size:.7rem;color:var(--muted)}

/* ── CTA ── */
.cp-cta{padding:clamp(5rem,12vh,8rem) 0;background:linear-gradient(135deg,${accent}08,${accent}03);position:relative}
.cp-cta-title{font-family:var(--fh);font-size:clamp(2.5rem,5vw,4.5rem);font-weight:200;line-height:1.1;margin-bottom:1.5rem}
.cp-cta-sub{color:var(--muted);font-size:1.05rem;max-width:500px;margin:0 auto 2.5rem;line-height:1.7}

/* ── Gallery ── */
.cp-gallery-item{padding:2rem;border:1px solid ${accent}08;text-align:center;transition:all .3s}
.cp-gallery-item:hover{background:${accent}06;border-color:${accent}15}
.cp-gallery-icon{display:block;font-size:2rem;margin-bottom:.75rem}
.cp-gallery-item h3{font-family:var(--fh);font-size:1rem;font-weight:500;margin-bottom:.4rem}
.cp-gallery-item p{font-size:.82rem;color:var(--muted);line-height:1.7}

/* ── FAQ ── */
.cp-faq-container{max-width:700px}
.cp-faq-list{margin-top:2rem}
.cp-faq-item{border-bottom:1px solid ${accent}08;padding:1.25rem 0}
.cp-faq-item summary{cursor:pointer;font-weight:500;font-size:.95rem;list-style:none;display:flex;justify-content:space-between;align-items:center;transition:color .3s}
.cp-faq-item summary::after{content:'+';font-size:1.2rem;color:var(--accent);transition:transform .3s}
.cp-faq-item[open] summary::after{transform:rotate(45deg)}
.cp-faq-item summary:hover{color:var(--accent)}
.cp-faq-item p{padding:.75rem 0 .25rem;color:var(--muted);font-size:.9rem;line-height:1.7}

/* ── Footer ── */
.cp-footer{border-top:1px solid ${accent}08;padding:3rem 0 2rem}
.cp-footer-inner{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:2rem}
.cp-footer-brand{font-family:var(--fh);font-size:1.1rem;font-weight:600;margin-bottom:.5rem}
.cp-footer-tagline{color:var(--muted);font-size:.85rem;max-width:300px;line-height:1.6}
.cp-footer-copy{text-align:center;padding-top:2rem;margin-top:2rem;border-top:1px solid ${accent}06;color:var(--muted);font-size:.7rem;letter-spacing:.05em}

/* ── Progress ── */
.cp-prog{position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,var(--accent),${t.primary || accent});z-index:200;transform-origin:left;will-change:transform}

/* ── Reveal Animations ── */
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis [data-anim]:nth-child(1){transition-delay:0ms}
.cp-reveal.vis [data-anim]:nth-child(2){transition-delay:100ms}
.cp-reveal.vis [data-anim]:nth-child(3){transition-delay:200ms}
.cp-reveal.vis [data-anim]:nth-child(4){transition-delay:300ms}

/* Cards stagger */
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-gallery-item,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-gallery-item,.cp-quote,.cp-stat{opacity:0;transform:translateY(20px);transition:opacity .5s cubic-bezier(.16,1,.3,1),transform .5s cubic-bezier(.16,1,.3,1)}

/* ── Responsive ── */
@media(max-width:768px){
  .cp-grid-3,.cp-grid-4{grid-template-columns:repeat(2,1fr)}
  .cp-split{grid-template-columns:1fr;gap:2rem}
  .cp-nav-links{display:none}
  .cp-stats{gap:1.5rem}
  .cp-footer-inner{flex-direction:column}
  .cp-hero-actions{flex-direction:column;align-items:center}
}
@media(max-width:480px){
  .cp-grid-2,.cp-grid-3,.cp-grid-4{grid-template-columns:1fr}
}

/* ═══ AI Custom CSS ═══ */
${aiCSS}
</style>
</head>
<body>

<div class="cp-prog" id="prog"></div>

${framePlayerHTML(hasFrames)}

<!-- Nav -->
<nav class="cp-nav" id="nav">
  <a href="#" class="cp-logo">${navData?.logo || meta.title.split(":")[0].split("–")[0].split("|")[0].trim()}</a>
  <div class="cp-nav-links">
    ${navLinks.map((l: { text: string; href: string }) => `<a href="${l.href}" class="cp-nav-link">${l.text}</a>`).join("\n    ")}
  </div>
</nav>

<!-- Sections -->
${contentSections.map((s: { id: string; type: string; data: any }, i: number) => renderSection(s, i)).join("\n")}

<!-- Footer -->
<footer class="cp-footer" id="${parsed.find((p: { id: string; type: string; data: any }) => p.type === "footer")?.id || "footer"}">
  <div class="cp-container">
    <div class="cp-footer-inner">
      <div>
        <div class="cp-footer-brand">${footerData?.brand || meta.title.split(":")[0].trim()}</div>
        <p class="cp-footer-tagline">${footerData?.tagline || meta.description}</p>
      </div>
    </div>
    <p class="cp-footer-copy">${footerData?.copyright || `© ${new Date().getFullYear()} ${meta.title.split(":")[0].trim()}. All rights reserved.`}</p>
  </div>
</footer>

<script>
// Scroll progress
const prog=document.getElementById('prog');
(function tick(){const m=document.documentElement.scrollHeight-innerHeight;prog.style.transform='scaleX('+(m>0?Math.min(1,scrollY/m):0)+')';requestAnimationFrame(tick)})();

// Reveal
const obs=new IntersectionObserver(e=>{e.forEach(en=>{if(en.isIntersecting)en.target.classList.add('vis')})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.cp-reveal').forEach(el=>obs.observe(el));

// Nav hide/show
const nav=document.getElementById('nav');let lastY=0;
window.addEventListener('scroll',()=>{
  if(scrollY>lastY+5&&scrollY>150)nav.classList.add('hide');
  else if(scrollY<lastY-3)nav.classList.remove('hide');
  if(scrollY>50)nav.classList.add('scrolled');else nav.classList.remove('scrolled');
  lastY=scrollY;
},{passive:true});

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{const t=document.getElementById(a.getAttribute('href')?.slice(1)||'');if(t){e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'})}});
});

${framePlayerJS(hasFrames, totalFrames, framesBase, fmt)}
</script>
</body>
</html>`;
}
