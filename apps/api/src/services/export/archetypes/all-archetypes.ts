/**
 * ALL 30 ARCHETYPES — Each provides unique scroll CSS + JS.
 * Shared rendering (sections, nav, footer, cards, stats) comes from shared-renderer.
 */

import { buildPage, type ArchetypeConfig } from "./shared-renderer.js";

// Helper to create archetype builder functions
function archetype(config: ArchetypeConfig) {
  return (doc: any, framesBase: string) => buildPage(doc, framesBase, config);
}

// ═══════════════════════════════════════════════════
// SCROLL-DRIVEN EXPERIENCES (1-10)
// ═══════════════════════════════════════════════════

/** 1. Classic Pro — Normal vertical scroll with entrance reveals */
export const classicPro = archetype({
  scrollCSS: `
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis [data-anim]:nth-child(1){transition-delay:0ms}
.cp-reveal.vis [data-anim]:nth-child(2){transition-delay:100ms}
.cp-reveal.vis [data-anim]:nth-child(3){transition-delay:200ms}
.cp-reveal.vis [data-anim]:nth-child(4){transition-delay:300ms}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(20px);transition:opacity .5s cubic-bezier(.16,1,.3,1),transform .5s cubic-bezier(.16,1,.3,1)}
`,
  scrollJS: "",
});

/** 2. Parallax Flow — Sections with parallax translate on scroll */
export const parallaxFlow = archetype({
  scrollCSS: `
.cp-reveal [data-anim]{opacity:0;transform:translateY(30px);transition:opacity .7s cubic-bezier(.16,1,.3,1),transform .7s cubic-bezier(.16,1,.3,1)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(20px);transition:opacity .5s,transform .5s}
.cp-section{will-change:transform}
`,
  scrollJS: `
// Parallax: sections shift slightly based on scroll position
function parallaxTick(){
  document.querySelectorAll('.cp-section').forEach(el=>{
    const rect=el.getBoundingClientRect();
    const center=(rect.top+rect.height/2)/innerHeight;
    el.style.transform='translateY('+(center-.5)*-20+'px)';
  });
  requestAnimationFrame(parallaxTick);
}
requestAnimationFrame(parallaxTick);
`,
});

/** 3. Section Snap — Full viewport sections that snap */
export const sectionSnap = archetype({
  scrollCSS: `
html{scroll-snap-type:y mandatory}
.cp-section,.cp-hero,.cp-cta,.cp-footer{scroll-snap-align:start;min-height:100vh;display:flex;align-items:center}
.cp-footer{min-height:auto;scroll-snap-align:end}
.cp-stats-bg{min-height:100vh;display:flex;align-items:center}
.snap-dots{position:fixed;right:1.5rem;top:50%;transform:translateY(-50%);z-index:100;display:flex;flex-direction:column;gap:.6rem}
.snap-dot{width:8px;height:8px;border-radius:50%;border:1px solid var(--accent);opacity:.3;transition:all .3s;cursor:pointer}
.snap-dot.active{opacity:1;background:var(--accent);transform:scale(1.3)}
.cp-reveal [data-anim]{opacity:0;transform:translateY(30px) scale(.98);transition:opacity .5s,transform .5s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
@media(max-width:768px){.snap-dots{display:none}}
`,
  scrollJS: `
// Section snap dots
const snapSecs=document.querySelectorAll('.cp-section,.cp-hero,.cp-cta');
const dotsC=document.createElement('div');dotsC.className='snap-dots';document.body.appendChild(dotsC);
snapSecs.forEach((s,i)=>{const d=document.createElement('div');d.className='snap-dot';d.onclick=()=>s.scrollIntoView({behavior:'smooth'});dotsC.appendChild(d)});
const dots=dotsC.querySelectorAll('.snap-dot');
const snapObs=new IntersectionObserver(e=>{e.forEach(en=>{if(en.isIntersecting){const i=Array.from(snapSecs).indexOf(en.target);dots.forEach((d,j)=>d.classList.toggle('active',j===i))}})},{threshold:.5});
snapSecs.forEach(s=>snapObs.observe(s));
`,
});

/** 4. Cinematic Scroll — Video-focused with dimming overlay */
export const cinematicScroll = archetype({
  scrollCSS: `
.cwb-frame-overlay{background:linear-gradient(to bottom,var(--bg)00 0%,var(--bg)20 15%,var(--bg)80 45%,var(--bg) 75%)!important}
.cp-hero{min-height:120vh}
.cp-reveal [data-anim]{opacity:0;transform:translateY(20px);transition:opacity .8s,transform .8s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .5s,transform .5s}
`,
  scrollJS: "",
});

/** 5. Horizontal Story — Vertical scroll triggers horizontal movement */
export const horizontalStory = archetype({
  scrollCSS: `
.hscroll-container{position:relative}
.hscroll-track{position:sticky;top:0;height:100vh;overflow:hidden;display:flex;align-items:center}
.hscroll-slides{display:flex;transition:transform .1s linear;will-change:transform}
.hscroll-slides .cp-section{min-width:100vw;flex-shrink:0;min-height:100vh;display:flex;align-items:center;padding:2rem 4rem}
.cp-reveal [data-anim]{opacity:0;transform:translateX(40px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateX(20px);transition:opacity .4s,transform .4s}
.cp-footer{position:relative}
`,
  wrapSections: (html) => {
    const sectionCount = (html.match(/<section/g) || []).length;
    return `<div class="hscroll-container" style="height:${sectionCount * 100}vh"><div class="hscroll-track"><div class="hscroll-slides" id="hslides">${html}</div></div></div>`;
  },
  scrollJS: `
// Horizontal scroll driver
const hc=document.querySelector('.hscroll-container');
const slides=document.getElementById('hslides');
if(hc&&slides){
  const secs=slides.querySelectorAll('.cp-section');
  const totalW=(secs.length)*innerWidth;
  function hTick(){
    const rect=hc.getBoundingClientRect();
    const p=Math.max(0,Math.min(1,-rect.top/(rect.height-innerHeight)));
    slides.style.transform='translateX('+(-(totalW-innerWidth)*p)+'px)';
    // Reveal visible sections
    secs.forEach(s=>{const sr=s.getBoundingClientRect();if(sr.left<innerWidth&&sr.right>0)s.classList.add('vis')});
    requestAnimationFrame(hTick);
  }
  requestAnimationFrame(hTick);
}
`,
  revealJS: `
// Horizontal reveal handled in scrollJS
const obs=new IntersectionObserver(e=>{e.forEach(en=>{if(en.isIntersecting)en.target.classList.add('vis')})},{threshold:.1});
document.querySelectorAll('.cp-reveal').forEach(el=>{if(!el.closest('.hscroll-slides'))obs.observe(el)});
`,
});

/** 6. Reveal Stack — Sections stack on top of each other with sticky */
export const revealStack = archetype({
  scrollCSS: `
.cp-section,.cp-hero,.cp-cta{position:sticky;top:0;min-height:100vh;display:flex;align-items:center;background:var(--bg);box-shadow:0 -20px 60px rgba(0,0,0,.3)}
.cp-alt{background:color-mix(in srgb,var(--bg),var(--accent) 3%)}
.cp-stats-bg{position:sticky;top:0;min-height:100vh;display:flex;align-items:center}
.cp-footer{position:relative}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .5s,transform .5s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: "",
});

/** 7. Curtain Peel — Sections slide up revealing next underneath */
export const curtainPeel = archetype({
  scrollCSS: `
.cp-section,.cp-hero,.cp-cta{position:sticky;top:0;min-height:100vh;display:flex;align-items:center;background:var(--bg);z-index:1;transition:transform .3s ease,clip-path .3s ease}
.cp-alt{background:color-mix(in srgb,var(--bg),var(--accent) 3%)}
.cp-stats-bg{position:sticky;top:0;min-height:100vh;display:flex;align-items:center}
.cp-section.peeled{clip-path:inset(0 0 100% 0)}
.cp-footer{position:relative;z-index:2}
.cp-reveal [data-anim]{opacity:0;transform:translateY(20px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: `
// Curtain peel effect
const peelSecs=document.querySelectorAll('.cp-section,.cp-hero,.cp-cta');
function peelTick(){
  peelSecs.forEach((s,i)=>{
    const rect=s.getBoundingClientRect();
    if(rect.bottom<0)s.classList.add('peeled');
    else s.classList.remove('peeled');
  });
  requestAnimationFrame(peelTick);
}
requestAnimationFrame(peelTick);
`,
});

/** 8. Zoom Dive — Sections scale in as you scroll deeper */
export const zoomDive = archetype({
  scrollCSS: `
.cp-section,.cp-hero,.cp-cta{min-height:100vh;display:flex;align-items:center;will-change:transform,opacity}
.cp-reveal [data-anim]{opacity:0;transform:scale(.9);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:scale(.95);transition:opacity .4s,transform .4s}
`,
  scrollJS: `
// Zoom effect: sections scale based on scroll position + reveal inner content
const zoomSecs=document.querySelectorAll('.cp-section,.cp-hero,.cp-cta');
function zoomTick(){
  zoomSecs.forEach(s=>{
    const rect=s.getBoundingClientRect();
    const p=1-Math.max(0,Math.min(1,rect.top/innerHeight));
    const scale=.85+p*.15;
    const opacity=Math.max(0,Math.min(1,p*2));
    s.style.transform='scale('+scale+')';
    s.style.opacity=opacity;
    if(p>0.15)s.classList.add('vis');
  });
  requestAnimationFrame(zoomTick);
}
requestAnimationFrame(zoomTick);
`,
  revealJS: "// Zoom handles reveal via zoomTick",
});

/** 9. Split Scroll — Two-column layout, left/right scroll at different speeds */
export const splitScroll = archetype({
  scrollCSS: `
.cp-section:nth-child(odd) .cp-container{transform:translateX(-20px)}
.cp-section:nth-child(even) .cp-container{transform:translateX(20px)}
.cp-reveal [data-anim]{opacity:0;transition:opacity .6s,transform .6s}
.cp-section:nth-child(odd) .cp-reveal [data-anim]{transform:translateX(-40px)}
.cp-section:nth-child(even) .cp-reveal [data-anim]{transform:translateX(40px)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: `
// Split parallax: odd/even sections shift differently
const splitSecs=document.querySelectorAll('.cp-section');
function splitTick(){
  splitSecs.forEach((s,i)=>{
    const rect=s.getBoundingClientRect();
    const p=(rect.top/innerHeight-.5)*20;
    const dir=i%2===0?1:-1;
    s.querySelector('.cp-container').style.transform='translateX('+(p*dir)+'px)';
  });
  requestAnimationFrame(splitTick);
}
requestAnimationFrame(splitTick);
`,
});

/** 10. Filmstrip Sync — Horizontal progress indicator syncs with scroll */
export const filmstripSync = archetype({
  scrollCSS: `
.filmstrip{position:fixed;bottom:0;left:0;right:0;height:60px;z-index:99;background:var(--bg);border-top:1px solid var(--accent)10;display:flex;align-items:center;gap:2px;padding:8px;overflow:hidden}
.filmstrip-frame{height:44px;min-width:60px;background:var(--accent)08;border:1px solid var(--accent)15;border-radius:2px;flex-shrink:0;transition:border-color .3s,opacity .3s;opacity:.4}
.filmstrip-frame.active{border-color:var(--accent);opacity:1}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
body{padding-bottom:60px}
@media(max-width:768px){.filmstrip{height:40px;padding:4px}.filmstrip-frame{height:32px;min-width:44px}}
`,
  scrollJS: `
// Filmstrip indicator
const strip=document.createElement('div');strip.className='filmstrip';
const allS=document.querySelectorAll('.cp-section,.cp-hero,.cp-cta');
allS.forEach((_,i)=>{const f=document.createElement('div');f.className='filmstrip-frame';strip.appendChild(f)});
document.body.appendChild(strip);
const stripFrames=strip.querySelectorAll('.filmstrip-frame');
const stripObs=new IntersectionObserver(e=>{e.forEach(en=>{const i=Array.from(allS).indexOf(en.target);if(i>=0)stripFrames[i]?.classList.toggle('active',en.isIntersecting)})},{threshold:.3});
allS.forEach(s=>stripObs.observe(s));
`,
});

// ═══════════════════════════════════════════════════
// ANIMATION-HEAVY (11-18)
// ═══════════════════════════════════════════════════

/** 11. Text Cinema — Giant kinetic typography reveals */
export const textCinema = archetype({
  scrollCSS: `
.cp-hero-title{font-size:clamp(5rem,15vw,12rem)!important;font-weight:100!important;letter-spacing:-.06em!important;overflow:hidden}
.cp-title{font-size:clamp(3rem,8vw,6rem)!important;font-weight:100!important;overflow:hidden}
.cp-reveal [data-anim]{opacity:0;transform:translateY(100%);transition:opacity .8s cubic-bezier(.16,1,.3,1),transform .8s cubic-bezier(.16,1,.3,1)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis [data-anim]:nth-child(1){transition-delay:0ms}
.cp-reveal.vis [data-anim]:nth-child(2){transition-delay:150ms}
.cp-reveal.vis [data-anim]:nth-child(3){transition-delay:300ms}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(40px);transition:opacity .6s,transform .6s}
`,
  scrollJS: "",
});

/** 12. Morph Transition — Sections crossfade with scale morph */
export const morphTransition = archetype({
  scrollCSS: `
.cp-section,.cp-hero,.cp-cta{will-change:opacity,transform;transition:opacity .5s,transform .5s}
.cp-reveal [data-anim]{opacity:0;transform:scale(.92) translateY(15px);transition:opacity .7s cubic-bezier(.16,1,.3,1),transform .7s cubic-bezier(.16,1,.3,1)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:scale(.95);transition:opacity .5s,transform .5s}
.cp-card:hover{transform:scale(1.03)!important}
`,
  scrollJS: "",
});

/** 13. Particle World — Extra particle effects */
export const particleWorld = archetype({
  scrollCSS: `
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
.cwb-frame-overlay{background:linear-gradient(to bottom,var(--bg)00,var(--bg)50,var(--bg))!important}
`,
  scrollJS: `
// Extra floating particles via CSS
for(let i=0;i<20;i++){
  const p=document.createElement('div');
  p.style.cssText='position:fixed;width:'+(2+Math.random()*4)+'px;height:'+(2+Math.random()*4)+'px;border-radius:50%;background:var(--accent);opacity:'+(0.05+Math.random()*0.15)+';left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;z-index:1;pointer-events:none;animation:floatP '+(8+Math.random()*12)+'s ease-in-out infinite '+(Math.random()*5)+'s';
  document.body.appendChild(p);
}
const sty=document.createElement('style');sty.textContent='@keyframes floatP{0%,100%{transform:translateY(0) translateX(0)}25%{transform:translateY(-30px) translateX(10px)}50%{transform:translateY(-10px) translateX(-15px)}75%{transform:translateY(-40px) translateX(5px)}';
document.head.appendChild(sty);
`,
});

/** 14. Liquid Distortion — Wavy border effects between sections */
export const liquidDistortion = archetype({
  scrollCSS: `
.cp-section::before{content:'';position:absolute;top:-40px;left:0;right:0;height:80px;background:inherit;clip-path:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 80'%3E%3Cpath d='M0,40 C200,80 400,0 600,40 C800,80 1000,0 1200,40 L1200,80 L0,80 Z'/%3E%3C/svg%3E");z-index:1}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: "",
});

/** 15. Orbit Product — Sections rotate in subtly on entry */
export const orbitProduct = archetype({
  scrollCSS: `
.cp-reveal [data-anim]{opacity:0;transform:rotate(-2deg) translateY(30px);transition:opacity .7s,transform .7s cubic-bezier(.16,1,.3,1)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:rotate(1deg) translateY(15px);transition:opacity .5s,transform .5s}
.cp-card:hover{transform:rotate(0) scale(1.02)!important}
`,
  scrollJS: "",
});

/** 16. Depth Parallax — Multi-layer depth with different scroll speeds */
export const depthParallax = archetype({
  scrollCSS: `
.cp-section{will-change:transform;perspective:1000px}
.cp-reveal [data-anim]{opacity:0;transform:translateZ(-50px) translateY(20px);transition:opacity .7s,transform .7s}
.cp-reveal.vis [data-anim]{opacity:1;transform:translateZ(0)}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:translateZ(0)}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateZ(-30px);transition:opacity .5s,transform .5s}
`,
  scrollJS: `
// Depth parallax: elements at different z-depths
const dSecs=document.querySelectorAll('.cp-section');
function depthTick(){
  dSecs.forEach(s=>{
    const rect=s.getBoundingClientRect();
    const p=rect.top/innerHeight;
    s.style.transform='translateY('+(p*-15)+'px) scale('+(1-Math.abs(p)*.02)+')';
  });
  requestAnimationFrame(depthTick);
}
requestAnimationFrame(depthTick);
`,
});

/** 17. Glitch Cyber — Glitch effects on transitions */
export const glitchCyber = archetype({
  scrollCSS: `
@keyframes glitch1{0%{clip-path:inset(20% 0 60% 0)}20%{clip-path:inset(60% 0 10% 0)}40%{clip-path:inset(40% 0 30% 0)}60%{clip-path:inset(10% 0 70% 0)}80%{clip-path:inset(70% 0 5% 0)}100%{clip-path:inset(30% 0 40% 0)}}
.cp-hero-title{text-shadow:2px 0 var(--accent),-2px 0 #ff004080}
.cp-title{text-shadow:1px 0 var(--accent),-1px 0 #ff004060}
.cp-section{border-bottom:1px solid var(--accent)10}
.cp-card{border:1px solid var(--accent)15;font-family:var(--fb)}
.cp-card:hover{animation:glitch1 .15s steps(4) 1;border-color:var(--accent)}
.cp-reveal [data-anim]{opacity:0;transform:translateX(-10px);transition:opacity .4s steps(4),transform .4s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transition:opacity .3s steps(3)}
.cp-nav{border-bottom:1px solid var(--accent)20}
`,
  scrollJS: "",
});

/** 18. Gradient Mesh — Animated gradient backgrounds per section */
export const gradientMesh = archetype({
  scrollCSS: `
.cp-hero{background:radial-gradient(ellipse at 20% 50%,var(--accent)15,transparent 60%),radial-gradient(ellipse at 80% 50%,color-mix(in srgb,var(--accent),blue 30%)10,transparent 60%)}
.cp-section:nth-child(odd){background:radial-gradient(ellipse at 70% 30%,var(--accent)06,transparent 50%)}
.cp-section:nth-child(even){background:radial-gradient(ellipse at 30% 70%,var(--accent)08,transparent 50%)}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
.cp-card{background:var(--accent)05!important;border-color:var(--accent)10!important}
.cp-card:hover{background:var(--accent)10!important}
`,
  scrollJS: "",
});

// ═══════════════════════════════════════════════════
// LAYOUT-DRIVEN (19-25)
// ═══════════════════════════════════════════════════

/** 19. Magazine Grid — Asymmetric grid layout for feature cards */
export const magazineGrid = archetype({
  scrollCSS: `
.cp-grid{grid-template-columns:repeat(12,1fr)!important;gap:1rem!important}
.cp-grid .cp-card:nth-child(1){grid-column:span 8}
.cp-grid .cp-card:nth-child(2){grid-column:span 4}
.cp-grid .cp-card:nth-child(3){grid-column:span 4}
.cp-grid .cp-card:nth-child(4){grid-column:span 4}
.cp-grid .cp-card:nth-child(5){grid-column:span 4}
.cp-grid .cp-card:nth-child(6){grid-column:span 6}
.cp-grid .cp-card:nth-child(7){grid-column:span 6}
@media(max-width:768px){.cp-grid .cp-card{grid-column:span 12!important}}
.cp-reveal [data-anim]{opacity:0;transform:translateY(20px);transition:opacity .5s,transform .5s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: "",
});

/** 20. Mosaic Reveal — Cards flip/rotate into position */
export const mosaicReveal = archetype({
  scrollCSS: `
.cp-card{transform:rotateY(8deg) translateY(30px);opacity:0;transition:all .6s cubic-bezier(.16,1,.3,1)!important}
.cp-reveal.vis .cp-card{transform:none;opacity:1}
.cp-quote{transform:rotateX(5deg) translateY(20px);opacity:0;transition:all .5s!important}
.cp-reveal.vis .cp-quote{transform:none;opacity:1}
.cp-stat{transform:translateY(20px);opacity:0;transition:all .4s!important}
.cp-reveal.vis .cp-stat{transform:none;opacity:1}
.cp-reveal [data-anim]{opacity:0;transform:translateY(20px);transition:opacity .5s,transform .5s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
`,
  scrollJS: "",
});

/** 21. Timeline Journey — Connected timeline with alternating sides */
export const timelineJourney = archetype({
  scrollCSS: `
.cp-section:not(.cp-hero):not(.cp-cta){border-left:2px solid var(--accent)15;margin-left:50%;padding-left:3rem;position:relative}
.cp-section:not(.cp-hero):not(.cp-cta):nth-child(even){margin-left:0;margin-right:50%;border-left:0;border-right:2px solid var(--accent)15;padding-right:3rem;padding-left:0;text-align:right}
.cp-section:not(.cp-hero):not(.cp-cta)::before{content:'';position:absolute;width:12px;height:12px;border-radius:50%;background:var(--accent);border:2px solid var(--bg)}
.cp-section:not(.cp-hero):not(.cp-cta)::before{left:-7px;top:50%}
.cp-section:not(.cp-hero):not(.cp-cta):nth-child(even)::before{left:auto;right:-7px}
@media(max-width:768px){.cp-section:not(.cp-hero):not(.cp-cta){margin-left:1rem!important;margin-right:0!important;border-right:0!important;border-left:2px solid var(--accent)15!important;padding-left:2rem!important;text-align:left!important}.cp-section:not(.cp-hero):not(.cp-cta)::before{left:-7px!important;right:auto!important}}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: "",
});

/** 22. Dashboard Live — Animated number counters + metric cards */
export const dashboardLive = archetype({
  scrollCSS: `
.cp-stat-val{font-variant-numeric:tabular-nums}
.cp-card{border:1px solid var(--accent)15;border-radius:8px;background:var(--accent)04!important}
.cp-card-icon{font-size:2rem!important;margin-bottom:1.5rem!important}
.cp-stats{background:var(--accent)06;padding:2rem;border-radius:8px;border:1px solid var(--accent)10}
.cp-reveal [data-anim]{opacity:0;transform:translateY(20px);transition:opacity .5s,transform .5s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: `
// Animate stat counters
const counters=document.querySelectorAll('.cp-stat-val');
const cObs=new IntersectionObserver(e=>{e.forEach(en=>{if(en.isIntersecting&&!en.target.dataset.done){
  en.target.dataset.done='1';
  const text=en.target.textContent||'';
  const num=parseFloat(text.replace(/[^0-9.]/g,''))||0;
  const suffix=text.replace(/[0-9.]/g,'');
  const start=performance.now();
  (function step(now){const t=Math.min(1,(now-start)/1500);en.target.textContent=Math.round(num*(1-Math.pow(1-t,3)))+suffix;if(t<1)requestAnimationFrame(step)})(start);
}})},{threshold:.5});
counters.forEach(c=>cObs.observe(c));
`,
});

/** 23. Card Deck — Cards fan out on hover */
export const cardDeck = archetype({
  scrollCSS: `
.cp-grid{perspective:1000px}
.cp-card{transform-origin:bottom center;transition:all .5s cubic-bezier(.16,1,.3,1)!important}
.cp-grid:hover .cp-card:nth-child(1){transform:rotate(-3deg) translateY(-10px)}
.cp-grid:hover .cp-card:nth-child(2){transform:rotate(-1deg) translateY(-5px)}
.cp-grid:hover .cp-card:nth-child(3){transform:rotate(1deg) translateY(-5px)}
.cp-grid:hover .cp-card:nth-child(4){transform:rotate(3deg) translateY(-10px)}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card{opacity:1;transform:none}
.cp-card{opacity:0}
.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: "",
});

/** 24. Story Book — Page-turn style transitions */
export const storyBook = archetype({
  scrollCSS: `
.cp-section,.cp-hero,.cp-cta{perspective:1200px;min-height:100vh;display:flex;align-items:center}
.cp-section .cp-container{transform-origin:left center;transition:transform .8s cubic-bezier(.16,1,.3,1)}
.cp-reveal [data-anim]{opacity:0;transform:perspective(800px) rotateY(5deg) translateX(30px);transition:opacity .7s,transform .7s cubic-bezier(.16,1,.3,1)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateX(20px);transition:opacity .5s,transform .5s}
`,
  scrollJS: "",
});

/** 25. Split Hero — Diagonal split sections */
export const splitHero = archetype({
  scrollCSS: `
.cp-section:nth-child(odd){clip-path:polygon(0 0,100% 3%,100% 97%,0 100%)}
.cp-section:nth-child(even){clip-path:polygon(0 3%,100% 0,100% 100%,0 97%)}
.cp-hero{clip-path:polygon(0 0,100% 0,100% 92%,0 100%)}
.cp-section{margin-top:-3vh;padding:clamp(5rem,12vh,8rem) 0}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: "",
});

// ═══════════════════════════════════════════════════
// INTERACTIVE/IMMERSIVE (26-30)
// ═══════════════════════════════════════════════════

/** 26. Explorer Map — Scroll position indicator like a map */
export const explorerMap = archetype({
  scrollCSS: `
.explorer-sidebar{position:fixed;left:2rem;top:50%;transform:translateY(-50%);z-index:99;display:flex;flex-direction:column;gap:.5rem}
.explorer-node{width:10px;height:10px;border-radius:50%;border:1px solid var(--accent)30;transition:all .3s;cursor:pointer;position:relative}
.explorer-node.active{background:var(--accent);border-color:var(--accent);box-shadow:0 0 12px var(--accent)50}
.explorer-node::after{content:attr(data-label);position:absolute;left:20px;top:50%;transform:translateY(-50%);font-size:.6rem;color:var(--muted);white-space:nowrap;opacity:0;transition:opacity .3s}
.explorer-node:hover::after,.explorer-node.active::after{opacity:1}
@media(max-width:768px){.explorer-sidebar{display:none}}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: `
// Explorer map sidebar
const sidebar=document.createElement('div');sidebar.className='explorer-sidebar';
const expSecs=document.querySelectorAll('.cp-section,.cp-hero,.cp-cta');
expSecs.forEach((s,i)=>{
  const node=document.createElement('div');node.className='explorer-node';
  node.dataset.label=s.querySelector('.cp-title,.cp-hero-title')?.textContent?.substring(0,25)||'Section '+(i+1);
  node.onclick=()=>s.scrollIntoView({behavior:'smooth'});
  sidebar.appendChild(node);
});
document.body.appendChild(sidebar);
const expNodes=sidebar.querySelectorAll('.explorer-node');
const expObs=new IntersectionObserver(e=>{e.forEach(en=>{const i=Array.from(expSecs).indexOf(en.target);if(i>=0)expNodes[i]?.classList.toggle('active',en.isIntersecting)})},{threshold:.3});
expSecs.forEach(s=>expObs.observe(s));
`,
});

/** 27. Choose Path — Highlighted active section with dimmed others */
export const choosePath = archetype({
  scrollCSS: `
.cp-section{transition:opacity .4s,filter .4s}
body.has-focus .cp-section:not(.in-focus){opacity:.3;filter:blur(2px)}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: `
// Focus effect: dim non-active sections
const focusSecs=document.querySelectorAll('.cp-section');
const focusObs=new IntersectionObserver(e=>{
  let anyActive=false;
  e.forEach(en=>{en.target.classList.toggle('in-focus',en.isIntersecting);if(en.isIntersecting)anyActive=true});
  document.body.classList.toggle('has-focus',true);
},{threshold:.4});
focusSecs.forEach(s=>focusObs.observe(s));
`,
});

/** 28. Cursor Playground — Enhanced cursor interactions */
export const cursorPlayground = archetype({
  scrollCSS: `
@media(pointer:fine){
  body{cursor:none}
  .cp-cursor{position:fixed;width:20px;height:20px;border:2px solid var(--accent);border-radius:50%;z-index:9999;pointer-events:none;transition:width .2s,height .2s,border-radius .2s,background .2s;mix-blend-mode:difference}
  .cp-cursor.hovering{width:60px;height:60px;background:var(--accent)20}
  .cp-cursor-dot{position:fixed;width:4px;height:4px;background:var(--accent);border-radius:50%;z-index:10000;pointer-events:none}
}
.cp-reveal [data-anim]{opacity:0;transform:translateY(25px);transition:opacity .6s,transform .6s}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
`,
  scrollJS: `
// Custom cursor
if(matchMedia('(pointer:fine)').matches){
  const cur=document.createElement('div');cur.className='cp-cursor';document.body.appendChild(cur);
  const dot=document.createElement('div');dot.className='cp-cursor-dot';document.body.appendChild(dot);
  let mx=0,my=0,cx=0,cy=0;
  document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px'});
  (function cl(){cx+=(mx-cx)*.1;cy+=(my-cy)*.1;cur.style.left=cx+'px';cur.style.top=cy+'px';requestAnimationFrame(cl)})();
  document.querySelectorAll('a,.cp-btn,.cp-card,.cp-nav-link').forEach(el=>{
    el.addEventListener('mouseenter',()=>cur.classList.add('hovering'));
    el.addEventListener('mouseleave',()=>cur.classList.remove('hovering'));
  });
}
`,
});

/** 29. Scroll Theater — Spotlight/stage effect */
export const scrollTheater = archetype({
  scrollCSS: `
body{background:#000!important}
.cp-section{background:transparent!important}
.cp-section .cp-container{background:radial-gradient(ellipse at 50% 50%,var(--bg) 40%,transparent 80%);padding:4rem;border-radius:24px}
.cp-hero{background:transparent!important}
.cp-reveal [data-anim]{opacity:0;transform:scale(.95);transition:opacity .8s,transform .8s cubic-bezier(.16,1,.3,1)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1;transform:none}
.cp-card,.cp-quote,.cp-stat{opacity:0;transform:scale(.95);transition:opacity .5s,transform .5s}
.cp-footer{background:transparent!important}
`,
  scrollJS: "",
});

/** 30. Infinite Canvas — Sections with scattered/rotated positioning */
export const infiniteCanvas = archetype({
  scrollCSS: `
.cp-section:nth-child(3n+1) .cp-container{transform:rotate(-.5deg)}
.cp-section:nth-child(3n+2) .cp-container{transform:rotate(.3deg);margin-left:5vw}
.cp-section:nth-child(3n) .cp-container{transform:rotate(-.2deg);margin-right:5vw;margin-left:auto}
.cp-card{border-radius:12px!important;transform:rotate(-1deg);transition:all .4s!important}
.cp-card:hover{transform:rotate(0) scale(1.02)!important}
.cp-card:nth-child(even){transform:rotate(1deg)}
.cp-reveal [data-anim]{opacity:0;transform:translateY(30px) rotate(-2deg);transition:opacity .6s,transform .6s cubic-bezier(.16,1,.3,1)}
.cp-reveal.vis [data-anim]{opacity:1;transform:none}
.cp-reveal.vis .cp-card,.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{opacity:1}
.cp-quote,.cp-stat{opacity:0;transform:translateY(15px);transition:opacity .4s,transform .4s}
.cp-reveal.vis .cp-quote,.cp-reveal.vis .cp-stat{transform:none}
`,
  scrollJS: "",
});

// ─── Registry ───

export const ARCHETYPES: Record<string, (doc: any, framesBase: string) => string> = {
  "classic-pro": classicPro,
  "parallax-flow": parallaxFlow,
  "section-snap": sectionSnap,
  "cinematic-scroll": cinematicScroll,
  "horizontal-story": horizontalStory,
  "reveal-stack": revealStack,
  "curtain-peel": curtainPeel,
  "zoom-dive": zoomDive,
  "split-scroll": splitScroll,
  "filmstrip-sync": filmstripSync,
  "text-cinema": textCinema,
  "morph-transition": morphTransition,
  "particle-world": particleWorld,
  "liquid-distortion": liquidDistortion,
  "orbit-product": orbitProduct,
  "depth-parallax": depthParallax,
  "glitch-cyber": glitchCyber,
  "gradient-mesh": gradientMesh,
  "magazine-grid": magazineGrid,
  "mosaic-reveal": mosaicReveal,
  "timeline-journey": timelineJourney,
  "dashboard-live": dashboardLive,
  "card-deck": cardDeck,
  "story-book": storyBook,
  "split-hero": splitHero,
  "explorer-map": explorerMap,
  "choose-path": choosePath,
  "cursor-playground": cursorPlayground,
  "scroll-theater": scrollTheater,
  "infinite-canvas": infiniteCanvas,
};
