/**
 * SHARED RENDERER — Used by ALL 30 archetypes.
 * Renders structured section data into HTML.
 * Each archetype wraps this with its own scroll/animation CSS+JS.
 */

import { fontUrl } from "./base.js";
import { framePlayerCSS, framePlayerHTML, framePlayerJS } from "./frame-player.js";

// ─── Section type inference ───

export function inferSection(s: any): { type: string; data: any } {
  const name = (s.name || "").toLowerCase();
  const blocks = s.htmlContent?.blocks || [];
  const heading = blocks.find((b: any) => b.type === "heading")?.text || s.name || "";
  const text = blocks.find((b: any) => b.type === "text" || b.type === "paragraph")?.text || "";
  const buttons = blocks.filter((b: any) => b.type === "button").map((b: any) => ({ text: b.text || "Learn More", href: b.href || "#", variant: b.variant }));
  const badge = blocks.find((b: any) => b.type === "badge")?.text;
  const gridBlock = blocks.find((b: any) => b.type === "grid");
  const statBlock = blocks.find((b: any) => b.type === "stat" || b.type === "stats");
  const testimonials = blocks.filter((b: any) => b.type === "testimonial" || b.type === "quote");
  const navBlock = blocks.find((b: any) => b.type === "nav");
  const listBlock = blocks.find((b: any) => b.type === "list");

  // ── STEP 1: Structural matches (nav, hero, footer) by name ──
  if (navBlock || name.includes("nav")) return { type: "nav", data: { logo: blocks.find((b: any) => b.type === "heading")?.text || "", links: (navBlock?.links || navBlock?.items || []).map((l: any) => ({ text: l.text || l.label, href: "#" + (l.sectionId || l.id || "") })) } };
  if (name.includes("hero") || name.includes("golden") || name.includes("first") || name.includes("genesis") || name.includes("welcome") || name.includes("intro") || name.includes("arrival") || name.includes("aperture") || name.includes("overture") || blocks.some((b: any) => b.level === 1)) return { type: "hero", data: { badge, heading, subheading: text, buttons } };
  if (name.includes("footer") || name.includes("closing")) return { type: "footer", data: { brand: heading, tagline: text, copyright: `© ${new Date().getFullYear()} ${heading}. All rights reserved.` } };

  // ── STEP 2: BLOCK-TYPE DETECTION — prioritize actual data over name guessing ──
  // If the section has a stat block, render as stats regardless of name
  if (statBlock) return { type: "stats", data: { heading, items: (statBlock?.items || []).map((s: any) => ({ value: s.value || s.number || "0", label: s.label || s.text || "" })) } };
  // If the section has a grid block, render as features regardless of name
  if (gridBlock) return { type: "features", data: { heading, subheading: text, items: (gridBlock?.items || []).map((it: any) => ({ icon: it.icon || "◆", title: it.title || "", desc: it.description || it.text || "" })) } };
  // If the section has testimonials, render as testimonial (but also include CTA button if present)
  if (testimonials.length > 0) return { type: "testimonial", data: { heading, quotes: testimonials.map((t: any) => ({ text: t.quote || t.text || "", author: t.author || t.name || "", role: t.role || t.title || "" })) } };
  // If the section has a list block, render as FAQ/list
  if (listBlock) return { type: "faq", data: { heading, items: (listBlock?.items || []).map((it: any) => typeof it === "string" ? { q: it, a: "" } : { q: it.text || it.question || "", a: it.answer || "" }) } };

  // ── STEP 3: Name-based fallbacks for sections without rich blocks ──
  if (name.includes("stat") || name.includes("number") || name.includes("metric") || name.includes("accolade") || name.includes("spotlight") || name.includes("data vault")) return { type: "stats", data: { heading, items: (statBlock?.items || []).map((s: any) => ({ value: s.value || s.number || "0", label: s.label || s.text || "" })) } };
  if (name.includes("feature") || name.includes("service") || name.includes("benefit") || name.includes("craft") || name.includes("process") || name.includes("ameniti") || name.includes("solution") || name.includes("core") || name.includes("matrix") || name.includes("security") || name.includes("manifesto") || name.includes("discipline") || name.includes("tech")) return { type: "features", data: { heading, subheading: text, items: (gridBlock?.items || []).map((it: any) => ({ icon: it.icon || "◆", title: it.title || "", desc: it.description || it.text || "" })) } };
  if (name.includes("testimonial") || name.includes("review") || name.includes("client") || name.includes("voice")) return { type: "testimonial", data: { heading, quotes: testimonials.map((t: any) => ({ text: t.quote || t.text || "", author: t.author || t.name || "", role: t.role || t.title || "" })) } };
  if (name.includes("faq") || name.includes("question")) return { type: "faq", data: { heading, items: (listBlock?.items || []).map((it: any) => typeof it === "string" ? { q: it, a: "" } : { q: it.text || it.question || "", a: it.answer || "" }) } };
  if (name.includes("cta") || name.includes("start") || name.includes("join") || name.includes("ready") || name.includes("await") || name.includes("taste") || name.includes("contact") || name.includes("rendezvous") || name.includes("action") || name.includes("deploy") || name.includes("begin") || name.includes("pre-order") || name.includes("reserve") || name.includes("claim") || name.includes("book")) return { type: "cta", data: { heading, subheading: text, button: buttons[0] || { text: "Get Started", href: "#" } } };
  if (name.includes("gallery") || name.includes("portfolio") || name.includes("range") || name.includes("product") || name.includes("collection") || name.includes("showcase")) return { type: "gallery", data: { heading, subheading: text, items: (gridBlock?.items || []).map((it: any) => ({ title: it.title || "", desc: it.description || it.text || "", icon: it.icon })) } };

  // ── STEP 4: If has buttons, treat as CTA ──
  if (buttons.length > 0) return { type: "cta", data: { heading, subheading: text, button: buttons[0] } };

  return { type: "content", data: { heading, body: text, layout: s.htmlContent?.layout } };
}

// ─── Section HTML renderers ───

export function renderNav(data: any, title: string, contentSections: any[]): string {
  const links = data?.links?.length ? data.links : contentSections.slice(0, 6).map((s: any) => ({ text: s.data.heading?.split(":")[0]?.substring(0, 20) || "Section", href: "#" + s.id }));
  return `<nav class="cp-nav" id="nav">
  <a href="#" class="cp-logo">${data?.logo || title.split(":")[0].split("–")[0].split("|")[0].trim()}</a>
  <div class="cp-nav-links">${links.map((l: any) => `<a href="${l.href}" class="cp-nav-link">${l.text}</a>`).join("")}</div>
</nav>`;
}

export function renderHero(id: string, d: any, idx: number): string {
  return `<section id="${id}" class="cp-section cp-hero cp-reveal" data-idx="${idx}">
  <div class="cp-container cp-hero-inner">
    ${d.badge ? `<span class="cp-badge" data-anim="fade-up">${d.badge}</span>` : ""}
    <h1 class="cp-hero-title" data-anim="fade-up">${d.heading}</h1>
    ${d.subheading ? `<p class="cp-hero-sub" data-anim="fade-up">${d.subheading}</p>` : ""}
    ${d.buttons?.length ? `<div class="cp-hero-actions" data-anim="fade-up">${d.buttons.map((b: any) => `<a href="${b.href}" class="cp-btn ${b.variant === "secondary" || b.variant === "ghost" ? "cp-btn-outline" : "cp-btn-fill"}">${b.text}</a>`).join("")}</div>` : ""}
  </div>
  <div class="cp-hero-gradient"></div>
</section>`;
}

export function renderFeatures(id: string, d: any, idx: number, isAlt: boolean): string {
  return `<section id="${id}" class="cp-section ${isAlt ? "cp-alt" : ""} cp-reveal" data-idx="${idx}">
  <div class="cp-container">
    <div class="cp-section-header" data-anim="fade-up">
      <h2 class="cp-title">${d.heading}</h2>
      ${d.subheading ? `<p class="cp-subtitle">${d.subheading}</p>` : ""}
    </div>
    <div class="cp-grid cp-grid-${Math.min(4, Math.max(2, d.items?.length || 3))}" data-anim="fade-up">
      ${(d.items || []).map((it: any, i: number) => `<div class="cp-card" style="transition-delay:${i * 80}ms"><span class="cp-card-icon">${it.icon}</span><h3 class="cp-card-title">${it.title}</h3><p class="cp-card-desc">${it.desc}</p></div>`).join("")}
    </div>
  </div>
</section>`;
}

export function renderStats(id: string, d: any, idx: number): string {
  return `<section id="${id}" class="cp-section cp-stats-bg cp-reveal" data-idx="${idx}">
  <div class="cp-container">
    ${d.heading ? `<h2 class="cp-title cp-tc" data-anim="fade-up">${d.heading}</h2>` : ""}
    <div class="cp-stats" data-anim="fade-up">
      ${(d.items || []).map((st: any) => `<div class="cp-stat"><span class="cp-stat-val">${st.value}</span><span class="cp-stat-lbl">${st.label}</span></div>`).join("")}
    </div>
  </div>
</section>`;
}

export function renderTestimonial(id: string, d: any, idx: number, isAlt: boolean): string {
  return `<section id="${id}" class="cp-section ${isAlt ? "cp-alt" : ""} cp-reveal" data-idx="${idx}">
  <div class="cp-container">
    ${d.heading ? `<h2 class="cp-title cp-tc" data-anim="fade-up">${d.heading}</h2>` : ""}
    <div class="cp-quotes" data-anim="fade-up">
      ${(d.quotes || []).map((q: any) => `<blockquote class="cp-quote"><p>"${q.text}"</p><cite><strong>${q.author}</strong><span>${q.role}</span></cite></blockquote>`).join("")}
    </div>
  </div>
</section>`;
}

export function renderCTA(id: string, d: any, idx: number): string {
  return `<section id="${id}" class="cp-section cp-cta cp-reveal" data-idx="${idx}">
  <div class="cp-container cp-tc">
    <h2 class="cp-cta-title" data-anim="fade-up">${d.heading}</h2>
    ${d.subheading ? `<p class="cp-cta-sub" data-anim="fade-up">${d.subheading}</p>` : ""}
    <div data-anim="fade-up"><a href="${d.button?.href || "#"}" class="cp-btn cp-btn-fill cp-btn-lg">${d.button?.text || "Get Started"}</a></div>
  </div>
</section>`;
}

export function renderGallery(id: string, d: any, idx: number, isAlt: boolean): string {
  return `<section id="${id}" class="cp-section ${isAlt ? "cp-alt" : ""} cp-reveal" data-idx="${idx}">
  <div class="cp-container">
    <h2 class="cp-title cp-tc" data-anim="fade-up">${d.heading}</h2>
    ${d.subheading ? `<p class="cp-subtitle cp-tc" data-anim="fade-up">${d.subheading}</p>` : ""}
    <div class="cp-grid cp-grid-${Math.min(4, Math.max(2, d.items?.length || 3))}" data-anim="fade-up">
      ${(d.items || []).map((it: any, i: number) => `<div class="cp-card" style="transition-delay:${i * 80}ms">${it.icon ? `<span class="cp-card-icon">${it.icon}</span>` : ""}<h3 class="cp-card-title">${it.title}</h3><p class="cp-card-desc">${it.desc}</p></div>`).join("")}
    </div>
  </div>
</section>`;
}

export function renderFAQ(id: string, d: any, idx: number, isAlt: boolean): string {
  return `<section id="${id}" class="cp-section ${isAlt ? "cp-alt" : ""} cp-reveal" data-idx="${idx}">
  <div class="cp-container cp-faq-container">
    <h2 class="cp-title cp-tc" data-anim="fade-up">${d.heading}</h2>
    <div class="cp-faq-list" data-anim="fade-up">
      ${(d.items || []).map((it: any) => `<details class="cp-faq-item"><summary>${it.q}</summary>${it.a ? `<p>${it.a}</p>` : ""}</details>`).join("")}
    </div>
  </div>
</section>`;
}

export function renderContent(id: string, d: any, idx: number, isAlt: boolean): string {
  return `<section id="${id}" class="cp-section ${isAlt ? "cp-alt" : ""} cp-reveal" data-idx="${idx}">
  <div class="cp-container ${d.layout === "split" ? "cp-split" : ""}">
    <h2 class="cp-title" data-anim="fade-up">${d.heading}</h2>
    ${d.body ? `<p class="cp-subtitle" data-anim="fade-up">${d.body}</p>` : ""}
  </div>
</section>`;
}

export function renderFooter(data: any, title: string, id: string): string {
  return `<footer class="cp-footer" id="${id}">
  <div class="cp-container">
    <div class="cp-footer-inner">
      <div><div class="cp-footer-brand">${data?.brand || title.split(":")[0].trim()}</div>
      <p class="cp-footer-tagline">${data?.tagline || ""}</p></div>
    </div>
    <p class="cp-footer-copy">${data?.copyright || `© ${new Date().getFullYear()} ${title.split(":")[0].trim()}. All rights reserved.`}</p>
  </div>
</footer>`;
}

export function renderSection(s: { id: string; type: string; data: any }, idx: number): string {
  const isAlt = idx % 2 === 1;
  switch (s.type) {
    case "hero": return renderHero(s.id, s.data, idx);
    case "features": return renderFeatures(s.id, s.data, idx, isAlt);
    case "stats": return renderStats(s.id, s.data, idx);
    case "testimonial": return renderTestimonial(s.id, s.data, idx, isAlt);
    case "cta": return renderCTA(s.id, s.data, idx);
    case "gallery": return renderGallery(s.id, s.data, idx, isAlt);
    case "faq": return renderFAQ(s.id, s.data, idx, isAlt);
    default: return renderContent(s.id, s.data, idx, isAlt);
  }
}

// ─── Shared CSS for all archetypes ───

export function sharedComponentCSS(bg: string, accent: string, muted: string): string {
  return `
.cp-container{max-width:1100px;width:100%;margin:0 auto;padding:0 2rem}
.cp-tc{text-align:center}
.cp-split{display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center}
.cp-section{padding:clamp(4rem,10vh,7rem) 0;position:relative}
.cp-alt{background:${accent}04}
.cp-section-header{margin-bottom:3rem}
.cp-title{font-family:var(--fh);font-size:clamp(2rem,4vw,3.5rem);font-weight:300;line-height:1.1;letter-spacing:-.02em;margin-bottom:1rem}
.cp-subtitle{color:var(--muted);font-size:clamp(.95rem,1.2vw,1.1rem);max-width:600px;line-height:1.8;font-weight:300}
.cp-tc .cp-subtitle{margin:0 auto}
.cp-hero{min-height:100vh;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:transparent}
.cp-hero-inner{text-align:center;position:relative;z-index:2}
.cp-hero-title{font-family:var(--fh);font-size:clamp(3rem,8vw,7rem);font-weight:200;line-height:.95;letter-spacing:-.04em;margin-bottom:1.5rem}
.cp-hero-sub{color:var(--muted);font-size:clamp(1rem,1.5vw,1.2rem);max-width:550px;margin:0 auto 2.5rem;line-height:1.8;font-weight:300}
.cp-hero-actions{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap}
.cp-hero-gradient{position:absolute;top:50%;left:50%;width:min(800px,100vw);height:min(800px,100vw);transform:translate(-50%,-50%);background:radial-gradient(circle,${accent}15 0%,transparent 60%);z-index:0;pointer-events:none}
.cp-badge{display:inline-flex;align-items:center;gap:.5rem;padding:.45rem 1.2rem;font-size:.6rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;border:1px solid ${accent}30;border-radius:100px;color:var(--accent);margin-bottom:2rem}
.cp-badge::before{content:'';width:5px;height:5px;border-radius:50%;background:var(--accent);animation:cp-pulse 2s ease infinite}
@keyframes cp-pulse{0%,100%{opacity:1}50%{opacity:.3}}
.cp-btn{display:inline-flex;align-items:center;gap:.5rem;padding:.9rem 2.2rem;font-size:.75rem;font-weight:500;letter-spacing:.1em;text-transform:uppercase;text-decoration:none;border:1px solid transparent;border-radius:2px;cursor:pointer;transition:all .4s cubic-bezier(.16,1,.3,1);font-family:var(--fb);position:relative;overflow:hidden}
.cp-btn-fill{background:var(--accent);color:var(--bg);border-color:var(--accent)}
.cp-btn-fill:hover{opacity:.85;transform:translateY(-2px)}
.cp-btn-outline{border-color:${accent}40;color:var(--accent)}
.cp-btn-outline:hover{background:${accent}10}
.cp-btn-lg{padding:1.1rem 3rem;font-size:.8rem}
.cp-grid{display:grid;gap:1.25rem;margin-top:2rem}
.cp-grid-2{grid-template-columns:repeat(2,1fr)}.cp-grid-3{grid-template-columns:repeat(3,1fr)}.cp-grid-4{grid-template-columns:repeat(4,1fr)}
.cp-card{padding:2rem;border:1px solid ${accent}08;background:${bg}60;backdrop-filter:blur(16px);transition:all .4s cubic-bezier(.16,1,.3,1);overflow:hidden}
.cp-card:hover{border-color:${accent}20;transform:translateY(-4px)}
.cp-card-icon{display:block;font-size:1.5rem;margin-bottom:1rem}
.cp-card-title{font-family:var(--fh);font-weight:500;font-size:1.05rem;margin-bottom:.6rem}
.cp-card-desc{font-size:.85rem;color:var(--muted);line-height:1.7}
.cp-stats-bg{background:${accent}06}
.cp-stats{display:flex;gap:clamp(2rem,5vw,5rem);flex-wrap:wrap;justify-content:center;margin-top:2rem}
.cp-stat{text-align:center;padding:1rem 0}
.cp-stat-val{display:block;font-family:var(--fh);font-size:clamp(2.5rem,5vw,4rem);font-weight:200;color:var(--accent);line-height:1}
.cp-stat-lbl{display:block;font-size:.65rem;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);margin-top:.6rem}
.cp-quotes{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:2rem;margin-top:2rem}
.cp-quote{padding:2rem;border-left:2px solid ${accent}30;text-align:left}
.cp-quote p{font-size:1.05rem;font-style:italic;line-height:1.8;margin-bottom:1rem;font-family:var(--fh);font-weight:300}
.cp-quote cite{display:block;font-style:normal}
.cp-quote cite strong{display:block;font-size:.85rem;font-weight:500}
.cp-quote cite span{font-size:.7rem;color:var(--muted)}
.cp-cta{padding:clamp(5rem,12vh,8rem) 0;background:linear-gradient(135deg,${accent}08,${accent}03)}
.cp-cta-title{font-family:var(--fh);font-size:clamp(2.5rem,5vw,4.5rem);font-weight:200;line-height:1.1;margin-bottom:1.5rem}
.cp-cta-sub{color:var(--muted);font-size:1.05rem;max-width:500px;margin:0 auto 2.5rem;line-height:1.7}
.cp-faq-container{max-width:700px}
.cp-faq-list{margin-top:2rem}
.cp-faq-item{border-bottom:1px solid ${accent}08;padding:1.25rem 0}
.cp-faq-item summary{cursor:pointer;font-weight:500;font-size:.95rem;list-style:none;display:flex;justify-content:space-between;align-items:center}
.cp-faq-item summary::after{content:'+';font-size:1.2rem;color:var(--accent);transition:transform .3s}
.cp-faq-item[open] summary::after{transform:rotate(45deg)}
.cp-faq-item p{padding:.75rem 0 .25rem;color:var(--muted);font-size:.9rem;line-height:1.7}
.cp-footer{border-top:1px solid ${accent}08;padding:3rem 0 2rem;background:${bg}}
.cp-footer-inner{display:flex;justify-content:space-between;flex-wrap:wrap;gap:2rem}
.cp-footer-brand{font-family:var(--fh);font-size:1.1rem;font-weight:600;margin-bottom:.5rem}
.cp-footer-tagline{color:var(--muted);font-size:.85rem;max-width:300px;line-height:1.6}
.cp-footer-copy{text-align:center;padding-top:2rem;margin-top:2rem;border-top:1px solid ${accent}06;color:var(--muted);font-size:.7rem}
.cp-nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:1rem 2rem;backdrop-filter:blur(24px);background:${bg}80;border-bottom:1px solid ${accent}08;transition:transform .3s,background .3s}
.cp-nav.scrolled{background:${bg}e0}
.cp-nav.hide{transform:translateY(-100%)}
.cp-logo{font-family:var(--fh);font-size:1.15rem;font-weight:600;white-space:nowrap}
.cp-nav-links{display:flex;gap:2rem}
.cp-nav-link{color:var(--muted);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;font-weight:500;transition:color .3s;position:relative;white-space:nowrap}
.cp-nav-link::after{content:'';position:absolute;bottom:-4px;left:0;right:0;height:1px;background:var(--accent);transform:scaleX(0);transition:transform .3s}
.cp-nav-link:hover{color:var(--txt)}.cp-nav-link:hover::after{transform:scaleX(1)}
.cp-prog{position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,var(--accent),var(--c-primary,var(--accent)));z-index:200;transform-origin:left;will-change:transform}
@media(max-width:768px){.cp-grid-3,.cp-grid-4{grid-template-columns:repeat(2,1fr)}.cp-split{grid-template-columns:1fr}.cp-nav-links{display:none}.cp-hero-actions{flex-direction:column;align-items:center}}
@media(max-width:480px){.cp-grid-2,.cp-grid-3,.cp-grid-4{grid-template-columns:1fr}}
`;
}

// ─── Shared JS for all archetypes ───

export function sharedJS(): string {
  return `
// Progress bar
const prog=document.getElementById('prog');
(function tp(){const m=document.documentElement.scrollHeight-innerHeight;prog.style.transform='scaleX('+(m>0?Math.min(1,scrollY/m):0)+')';requestAnimationFrame(tp)})();

// Nav hide/show
const nav=document.getElementById('nav');let lastY=0;
window.addEventListener('scroll',()=>{if(scrollY>lastY+5&&scrollY>150)nav?.classList.add('hide');else if(scrollY<lastY-3)nav?.classList.remove('hide');if(scrollY>50)nav?.classList.add('scrolled');else nav?.classList.remove('scrolled');lastY=scrollY},{passive:true});

// Smooth anchor scroll
document.querySelectorAll('a[href^="#"]').forEach(a=>{a.addEventListener('click',e=>{const t=document.getElementById(a.getAttribute('href')?.slice(1)||'');if(t){e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'})}})});
`;
}

// ─── Head HTML generator ───

export function buildHead(doc: any, extraCSS: string): string {
  const { meta, theme } = doc;
  const t = theme.colors;
  const bg = t.background || "#0a0a0f";
  const accent = t.accent || t.primary || "#7c3aed";
  const muted = t.textMuted || "#888";
  const fh = theme.fonts.heading || "Inter";
  const fb = theme.fonts.body || "Inter";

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
:root{--bg:${bg};--txt:${t.text||"#f0f0f5"};--accent:${accent};--muted:${muted};--fh:'${fh}',serif;--fb:'${fb}',system-ui,sans-serif}
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
html{background:var(--bg);scroll-behavior:smooth;-webkit-font-smoothing:antialiased}
body{font-family:var(--fb);color:var(--txt);overflow-x:hidden;line-height:1.6}
::selection{background:${accent}40}
img{max-width:100%;display:block}a{color:inherit;text-decoration:none}
${sharedComponentCSS(bg, accent, muted)}
${framePlayerCSS(bg)}
${extraCSS}
</style>
</head>`;
}

// ─── Full page builder ───

export interface ArchetypeConfig {
  /** Extra CSS specific to this archetype's scroll/animation behavior */
  scrollCSS: string;
  /** Extra JS for unique scroll effects */
  scrollJS: string;
  /** Wraps section HTML (e.g. adds wrapper divs for horizontal scroll) */
  wrapSections?: (sectionsHTML: string) => string;
  /** Custom reveal JS (replaces default IntersectionObserver) */
  revealJS?: string;
}

export function buildPage(doc: any, framesBase: string, config: ArchetypeConfig): string {
  const { meta, theme, sections, frameLayer } = doc;
  const t = theme.colors;
  const bg = t.background || "#0a0a0f";
  const totalFrames = frameLayer?.totalFrames || 0;
  const hasFrames = totalFrames > 0;
  const fmt = frameLayer?.format === "jpeg" ? "jpg" : (frameLayer?.format || "jpg");
  const aiCSS = (theme as any).fullCSS || theme.customCSS || "";

  // Parse sections
  const parsed = sections.map((s: any) => ({ id: s.id, ...inferSection(s) }));
  const navData = parsed.find((p: { id: string; type: string; data: any }) => p.type === "nav")?.data;
  const footerData = parsed.find((p: { id: string; type: string; data: any }) => p.type === "footer")?.data;
  const contentSections = parsed.filter((p: { id: string; type: string; data: any }) => p.type !== "nav" && p.type !== "footer");

  // Render all content sections
  const sectionsHTML = contentSections.map((s: { id: string; type: string; data: any }, i: number) => renderSection(s, i)).join("\n");
  const wrappedSections = config.wrapSections ? config.wrapSections(sectionsHTML) : sectionsHTML;

  const revealJS = config.revealJS || `
const obs=new IntersectionObserver(e=>{e.forEach(en=>{if(en.isIntersecting)en.target.classList.add('vis')})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.cp-reveal').forEach(el=>obs.observe(el));
`;

  // When frames exist, make sections semi-transparent so video shows through
  const frameCSS = hasFrames ? `
/* ── Frame-aware: semi-transparent sections so cinematic video shows through ── */
.cp-section,.cp-cta,.cp-stats-bg{background:${bg}cc!important}
.cp-alt{background:${bg}d0!important}
.cp-hero{background:transparent!important}
.cp-footer{background:${bg}e8!important}
` : "";

  return `${buildHead(doc, config.scrollCSS + "\n" + frameCSS + "\n" + aiCSS)}
<body>
<div class="cp-prog" id="prog"></div>
${framePlayerHTML(hasFrames)}
${renderNav(navData, meta.title, contentSections)}
${wrappedSections}
${renderFooter(footerData, meta.title, parsed.find((p: { id: string; type: string; data: any }) => p.type === "footer")?.id || "footer")}
<script>
${sharedJS()}
${revealJS}
${config.scrollJS}
${framePlayerJS(hasFrames, totalFrames, framesBase, fmt)}
</script>
</body>
</html>`;
}
