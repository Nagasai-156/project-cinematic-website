/**
 * SECTION-SNAP Archetype
 *
 * Full-viewport sections with CSS scroll-snap.
 * Each section fills the screen and snaps into place.
 * Bold, impactful, one section at a time.
 * Perfect for: Product showcases, landing pages, event sites.
 */

import { headHTML, extractSectionHTML } from "./base.js";
import { framePlayerCSS, framePlayerHTML, framePlayerJS } from "./frame-player.js";

export function buildSectionSnap(doc: any, framesBase: string): string {
  const { meta, theme, sections, frameLayer } = doc;
  const t = theme.colors;
  const aiCSS = (theme as any).fullCSS || theme.customCSS || "";
  const totalFrames = frameLayer?.totalFrames || 0;
  const hasFrames = totalFrames > 0;
  const fmt = frameLayer?.format === "jpeg" ? "jpg" : (frameLayer?.format || "jpg");
  const aiJS = (theme as any).customJS || "";

  const sectionsHTML = sections.map((s: any, i: number) => {
    const html = extractSectionHTML(s);
    const isNav = s.name.toLowerCase().includes("nav");
    const isFooter = s.name.toLowerCase().includes("footer");

    return `<section id="${s.id}" class="snap-section ${isNav ? 'snap-nav' : ''} ${isFooter ? 'snap-footer' : ''}" data-idx="${i}">
      <div class="snap-inner">${html}</div>
    </section>`;
  }).join("\n\n");

  return `${headHTML(doc)}
/* ── Section Snap ── */
html{scroll-snap-type:y mandatory;overflow-y:scroll;scroll-behavior:smooth}

.snap-section{scroll-snap-align:start;min-height:100vh;width:100%;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}

.snap-nav{min-height:auto;padding:1.5rem clamp(2rem,5vw,4rem);scroll-snap-align:none;position:fixed;top:0;left:0;right:0;z-index:100;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);background:${t.background}50;border-bottom:1px solid ${t.accent}06}

.snap-footer{background:${t.background};border-top:1px solid ${t.accent}08}

.snap-inner{max-width:1200px;width:100%;padding:clamp(2rem,5vw,4rem);margin:0 auto;position:relative;z-index:2}

/* Section indicator dots */
.snap-dots{position:fixed;right:2rem;top:50%;transform:translateY(-50%);z-index:100;display:flex;flex-direction:column;gap:.75rem}
.snap-dot{width:8px;height:8px;border-radius:50%;border:1px solid ${t.accent}40;background:transparent;cursor:pointer;transition:all .3s}
.snap-dot.active{background:var(--c-accent);border-color:var(--c-accent);transform:scale(1.3)}

/* Reveal */
[data-anim]{opacity:0;transform:translateY(30px);transition:opacity .6s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1)}
[data-anim="slide-left"]{transform:translateX(-50px) translateY(0)}
[data-anim="slide-right"]{transform:translateX(50px) translateY(0)}
[data-anim="scale"]{transform:scale(.9)}
.in-view [data-anim]{opacity:1!important;transform:none!important}
.in-view [data-anim]:nth-child(1){transition-delay:0ms}
.in-view [data-anim]:nth-child(2){transition-delay:100ms}
.in-view [data-anim]:nth-child(3){transition-delay:200ms}
.in-view [data-anim]:nth-child(4){transition-delay:300ms}
.in-view [data-anim]:nth-child(5){transition-delay:400ms}
.in-view [data-anim]:nth-child(6){transition-delay:500ms}

/* Section counter */
.snap-counter{position:fixed;bottom:2rem;right:2rem;z-index:100;font-family:var(--font-h);font-size:.75rem;color:var(--c-muted);letter-spacing:.1em}

.cwb-prog{position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,var(--c-accent),var(--c-primary));z-index:200;transform-origin:left}

${framePlayerCSS(t.background || "#0a0a0f")}

/* ═══ AI Styles ═══ */
${aiCSS}
</style>
</head>
<body>
<div class="cwb-prog" id="prog"></div>

${framePlayerHTML(hasFrames)}

${sectionsHTML}

<!-- Section dots -->
<div class="snap-dots" id="dots"></div>
<div class="snap-counter" id="counter"></div>

<script>
// Generate dots
const allSections = document.querySelectorAll('.snap-section:not(.snap-nav)');
const dots = document.getElementById('dots');
const counter = document.getElementById('counter');
allSections.forEach((s, i) => {
  const dot = document.createElement('div');
  dot.className = 'snap-dot';
  dot.addEventListener('click', () => s.scrollIntoView({ behavior: 'smooth' }));
  dots.appendChild(dot);
});
const dotEls = dots.querySelectorAll('.snap-dot');

// IntersectionObserver for snap sections
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in-view');
      const idx = Array.from(allSections).indexOf(e.target);
      dotEls.forEach((d, i) => d.classList.toggle('active', i === idx));
      counter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(allSections.length).padStart(2, '0');
    }
  });
}, { threshold: 0.5 });
allSections.forEach(el => obs.observe(el));

// Progress
const prog = document.getElementById('prog');
(function tick() {
  const max = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
  requestAnimationFrame(tick);
})();

// Smooth anchor
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.getElementById(a.getAttribute('href')?.slice(1)||'');
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
  });
});

${aiJS}

${framePlayerJS(hasFrames, totalFrames, framesBase, fmt)}
</script>
</body>
</html>`;
}
