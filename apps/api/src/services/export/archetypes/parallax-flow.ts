/**
 * PARALLAX-FLOW Archetype
 *
 * Natural document flow with sticky parallax background images/gradients.
 * Content scrolls over fixed backgrounds.
 * Perfect for: luxury brands, resorts, hotels, restaurants, portfolios.
 */

import { headHTML, extractSectionHTML } from "./base.js";
import { framePlayerCSS, framePlayerHTML, framePlayerJS } from "./frame-player.js";

export function buildParallaxFlow(doc: any, framesBase: string): string {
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

    if (isNav) {
      return `<header id="${s.id}" class="pf-nav">${html}</header>`;
    }
    if (isFooter) {
      return `<footer id="${s.id}" class="pf-footer">${html}</footer>`;
    }

    // Alternate between parallax-bg and content sections
    const hasParallax = i % 2 === 1;
    return `<section id="${s.id}" class="pf-section ${hasParallax ? 'pf-parallax' : 'pf-content'}" data-idx="${i}">
      <div class="pf-inner">${html}</div>
    </section>`;
  }).join("\n\n");

  return `${headHTML(doc)}
/* ── Parallax Flow ── */
.pf-nav{position:fixed;top:0;left:0;right:0;z-index:100;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);background:${t.background}60;border-bottom:1px solid ${t.accent}08;transition:transform .3s ease}
.pf-nav.hide{transform:translateY(-100%)}

.pf-section{position:relative;min-height:100vh;display:flex;align-items:center;justify-content:center;overflow:hidden}

/* Parallax sections have a fixed background effect */
.pf-parallax{background-attachment:fixed;background-size:cover;background-position:center}
.pf-parallax::before{content:'';position:absolute;inset:0;background:${t.background}80;z-index:1}
.pf-parallax .pf-inner{position:relative;z-index:2}

/* Content sections */
.pf-content{background:var(--c-bg)}
.pf-inner{max-width:1200px;width:100%;padding:clamp(3rem,8vw,6rem) clamp(1.5rem,4vw,3rem);margin:0 auto}

.pf-footer{position:relative;background:var(--c-bg);border-top:1px solid ${t.accent}08;padding:clamp(3rem,6vw,5rem) clamp(1.5rem,4vw,3rem)}
.pf-footer .pf-inner{max-width:1200px;margin:0 auto}

/* Reveal */
[data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1)}
[data-anim="slide-left"]{transform:translateX(-40px) translateY(0)}
[data-anim="slide-right"]{transform:translateX(40px) translateY(0)}
[data-anim="scale"]{transform:scale(.92)}
.vis[data-anim],
.vis [data-anim]{opacity:1!important;transform:none!important}

/* Stagger */
.vis [data-anim]:nth-child(1){transition-delay:0ms}
.vis [data-anim]:nth-child(2){transition-delay:80ms}
.vis [data-anim]:nth-child(3){transition-delay:160ms}
.vis [data-anim]:nth-child(4){transition-delay:240ms}
.vis [data-anim]:nth-child(5){transition-delay:320ms}
.vis [data-anim]:nth-child(6){transition-delay:400ms}
.vis [data-anim]:nth-child(7){transition-delay:480ms}
.vis [data-anim]:nth-child(8){transition-delay:560ms}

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

<script>
// Reveal observer
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis'); });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.pf-section, .pf-footer, [data-anim]').forEach(el => obs.observe(el));

// Nav hide/show
const nav = document.querySelector('.pf-nav');
let lastY = 0;
window.addEventListener('scroll', () => {
  if (scrollY > lastY + 5 && scrollY > 100) nav?.classList.add('hide');
  else if (scrollY < lastY - 3) nav?.classList.remove('hide');
  lastY = scrollY;
}, { passive: true });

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

// Parallax scroll effect
function parallaxTick() {
  document.querySelectorAll('.pf-parallax').forEach(el => {
    const rect = el.getBoundingClientRect();
    const offset = (rect.top / innerHeight) * 30;
    el.style.backgroundPositionY = offset + '%';
  });
  requestAnimationFrame(parallaxTick);
}
requestAnimationFrame(parallaxTick);

${aiJS}

${framePlayerJS(hasFrames, totalFrames, framesBase, fmt)}
</script>
</body>
</html>`;
}
