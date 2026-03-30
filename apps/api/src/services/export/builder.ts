import type { CWBSceneDocument } from "@cwb/scene-spec";
import fs from "fs/promises";
import path from "path";
import { buildArchetype, type ExperienceType } from "./archetypes/index.js";

export async function buildStandaloneSite(
  document: CWBSceneDocument,
  framesDir: string,
  outputDir: string,
  options?: { framesBasePath?: string; skipFrameCopy?: boolean; experience?: string }
): Promise<string> {
  await fs.mkdir(outputDir, { recursive: true });
  if (!options?.skipFrameCopy) {
    await fs.mkdir(path.join(outputDir, "frames"), { recursive: true });
    await copyFrames(framesDir, path.join(outputDir, "frames"));
  }
  await fs.writeFile(path.join(outputDir, "scene.json"), JSON.stringify(document, null, 2));
  const framesBase = options?.framesBasePath || "frames/";

  // Route to the correct archetype builder — ALL archetypes now have frame player
  const experience = (options?.experience || "classic-pro") as ExperienceType;
  const html = buildArchetype(experience, document, framesBase);

  await fs.writeFile(path.join(outputDir, "index.html"), html);
  return outputDir;
}

async function copyFrames(src: string, dest: string): Promise<void> {
  try {
    const files = await fs.readdir(src);
    for (const file of files) {
      if (file.match(/\.(webp|jpeg|jpg|png)$/)) {
        await fs.copyFile(path.join(src, file), path.join(dest, file));
      }
    }
  } catch { console.warn("[export] No frames found to copy"); }
}

/**
 * Minimal engine + AI-generated unique content.
 * The engine handles: scroll tracking, frame playback, WebGL particles, cursor.
 * Everything visual comes from the AI's HTML/CSS/JS.
 */
function generateSite(doc: CWBSceneDocument, framesBase: string): string {
  const { meta, theme, sections, frameLayer, webglLayer } = doc;
  const t = theme.colors;
  const totalFrames = frameLayer.totalFrames;
  const hasFrames = totalFrames > 0;

  // Google Fonts
  const fonts = new Set([theme.fonts.heading, theme.fonts.body]);
  if (theme.fonts.accent) fonts.add(theme.fonts.accent);
  const fontUrl = `https://fonts.googleapis.com/css2?${[...fonts].map(f => `family=${f.replace(/ /g, "+")}:wght@200;300;400;500;600;700;800;900`).join("&")}&display=swap`;

  // Extract raw HTML from each section
  const sectionsHTML = sections.map((section, idx) => {
    const fe = (section as any).frameEffect || { playback: "none", display: "fullscreen", filter: "none", speed: 1 };
    const blocks = section.htmlContent?.blocks || [];

    // Get raw HTML from blocks
    let innerHTML = "";
    for (const block of blocks) {
      if ((block as any).type === "raw" && (block as any).html) {
        innerHTML += (block as any).html;
      } else if ((block as any).type === "heading") {
        innerHTML += `<h${(block as any).level || 2}>${(block as any).text || ""}</h${(block as any).level || 2}>`;
      } else if ((block as any).type === "text" || (block as any).type === "paragraph") {
        innerHTML += `<p>${(block as any).text || (block as any).content || ""}</p>`;
      } else if ((block as any).type === "button") {
        innerHTML += `<a href="${(block as any).href || "#"}" class="cta-btn">${(block as any).text || "Learn More"}</a>`;
      } else if ((block as any).type === "nav") {
        // Nav handled separately in persistent header
      } else if ((block as any).html) {
        innerHTML += (block as any).html;
      } else if ((block as any).text || (block as any).content) {
        innerHTML += `<p>${(block as any).text || (block as any).content}</p>`;
      }
    }

    return `
    <section class="cwb-s" id="${section.id}" data-idx="${idx}"
      data-start="${section.scrollRange[0]}" data-end="${section.scrollRange[1]}"
      data-fs="${section.frameRange[0]}" data-fe="${section.frameRange[1]}"
      data-pb="${fe.playback || "scroll-forward"}"
      data-dp="${fe.display || "fullscreen"}"
      data-fl="${fe.filter || "none"}"
      data-sp="${fe.speed || 1}">
      ${innerHTML}
    </section>`;
  }).join("\n");

  // AI-generated CSS (the main visual identity)
  const aiCSS = (theme as any).fullCSS || theme.customCSS || "";
  const aiJS = (theme as any).customJS || "";

  const pp = webglLayer?.postProcessing;
  const hasVignette = pp?.vignette?.enabled && (pp.vignette.darkness > 0);
  const hasNoise = pp?.noise?.enabled;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${fontUrl}" rel="stylesheet">
<style>
/* ── Engine Reset ── */
:root {
  --c-primary: ${t.primary}; --c-secondary: ${t.secondary || t.primary}; --c-accent: ${t.accent};
  --c-bg: ${t.background}; --c-text: ${t.text}; --c-muted: ${t.textMuted};
  --font-h: '${theme.fonts.heading}', serif;
  --font-b: '${theme.fonts.body}', system-ui, sans-serif;
}
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
html{background:var(--c-bg);-webkit-font-smoothing:antialiased;scroll-behavior:smooth}
body{font-family:var(--font-b);color:var(--c-text);overflow-x:hidden}
::selection{background:${t.accent}40}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}

/* ── Engine: Loader ── */
.cwb-loader{position:fixed;inset:0;z-index:10000;background:var(--c-bg);display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .8s,visibility .8s}
.cwb-loader.done{opacity:0;visibility:hidden;pointer-events:none}
.cwb-loader-bar{width:100px;height:1px;background:${t.accent}20;position:relative;overflow:hidden}
.cwb-loader-bar::after{content:'';position:absolute;inset:0;background:var(--c-accent);animation:ld 1s ease infinite}
@keyframes ld{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
.cwb-loader p{margin-top:1.5rem;font-size:.6rem;letter-spacing:.3em;text-transform:uppercase;color:var(--c-muted)}

/* ── Engine: Scroll Spacer ── */
#scroll-spacer{height:${meta.totalScrollHeight || 800}vh;position:relative;z-index:2;pointer-events:none}

/* ── Engine: Frame Canvas ── */
#frame-canvas{position:fixed;inset:0;width:100vw;height:100vh;z-index:0;background:var(--c-bg);will-change:transform,filter,clip-path;transition:filter .3s,clip-path .4s cubic-bezier(.16,1,.3,1)}
${hasFrames ? "" : "#frame-canvas{display:none}"}
#frame-canvas.letterbox{clip-path:inset(12% 0)}
#frame-canvas.split-left{clip-path:inset(0 50% 0 0)}
#frame-canvas.split-right{clip-path:inset(0 0 0 50%)}
#frame-canvas.circle-mask{clip-path:circle(var(--cr,40%) at 50% 50%)}
#frame-canvas.pip{width:35vw;height:35vh;top:10vh;right:5vw;left:auto;border-radius:12px;box-shadow:0 30px 80px rgba(0,0,0,.6)}
#frame-canvas.fade-to-solid{mask-image:radial-gradient(ellipse 80% 80% at 50% 50%,black 30%,transparent 70%)}
#frame-canvas.fz{transform:scale(var(--zm,1))}
#frame-canvas.fb{filter:blur(var(--bl,0px))}
#frame-canvas.fh{filter:hue-rotate(var(--hu,0deg)) saturate(var(--sa,1))}
#frame-canvas.fg{animation:gl .12s steps(2) infinite}
#frame-canvas.fd{filter:grayscale(1) sepia(.5) hue-rotate(var(--hu,180deg)) saturate(2)}
@keyframes gl{0%{transform:translate(0)}25%{transform:translate(-3px,2px)}50%{transform:translate(2px,-2px)}75%{transform:translate(-1px,-3px)}100%{transform:translate(0)}}

/* ── Engine: WebGL ── */
#webgl-canvas{position:fixed;inset:0;width:100vw;height:100vh;z-index:1;pointer-events:none}

/* ── Engine: Overlays ── */
.ov-t{position:fixed;top:0;left:0;right:0;height:15vh;background:linear-gradient(${t.background},transparent);z-index:2;pointer-events:none}
.ov-b{position:fixed;bottom:0;left:0;right:0;height:15vh;background:linear-gradient(to top,${t.background},transparent);z-index:2;pointer-events:none}
${hasVignette ? `.ov-v{position:fixed;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at center,transparent 40%,${t.background}${Math.round((pp?.vignette?.darkness||.4)*255).toString(16).padStart(2,"0")} 100%)}` : ""}

/* ── Engine: Progress ── */
.cwb-prog{position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,var(--c-accent),var(--c-primary));z-index:200;transform-origin:left;will-change:transform}

/* ── Engine: Sections ── */
.cwb-s{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:5;pointer-events:none;opacity:0;will-change:opacity,transform;padding:clamp(1rem,3vw,2.5rem)}
.cwb-s.active{pointer-events:auto}

/* ── Engine: Cursor ── */
@media(pointer:fine){
body{cursor:none}
.cwb-dot{position:fixed;width:5px;height:5px;border-radius:50%;background:var(--c-accent);z-index:9999;pointer-events:none;transform:translate(-50%,-50%);mix-blend-mode:difference}
.cwb-ring{position:fixed;width:32px;height:32px;border-radius:50%;border:1px solid ${t.accent}50;z-index:9998;pointer-events:none;transform:translate(-50%,-50%);transition:width .2s,height .2s,border-color .2s;opacity:.35}
.cwb-ring.h{width:50px;height:50px;border-color:var(--c-accent);opacity:.6}
}

/* ══════════════════════════════════════════════
   AI-GENERATED UNIQUE STYLES FOR: ${meta.title}
   ══════════════════════════════════════════════ */
${aiCSS}
</style>
</head>
<body>

<div class="cwb-loader" id="loader"><div class="cwb-loader-bar"></div><p>${meta.title}</p></div>

<canvas id="frame-canvas"></canvas>
<canvas id="webgl-canvas"></canvas>

<div class="ov-t"></div><div class="ov-b"></div>
${hasVignette ? '<div class="ov-v"></div>' : ""}

<div class="cwb-prog" id="prog"></div>
<div class="cwb-dot" id="dot"></div><div class="cwb-ring" id="ring"></div>

${sectionsHTML}

<div id="scroll-spacer"></div>

<script>
// ═══════════════════════════════════════
// CWB ENGINE — Scroll + Frames + WebGL
// ═══════════════════════════════════════
const HAS_FRAMES=${hasFrames},TOTAL=${totalFrames},BASE='${framesBase}',FMT='${frameLayer.format==="jpeg"?"jpg":frameLayer.format}';
let scrollY=0,smoothY=0;const LERP=.09;
function gp(){const m=document.documentElement.scrollHeight-innerHeight;return m>0?Math.max(0,Math.min(1,smoothY/m)):0}

// Loader
const loader=document.getElementById('loader');let rdy=false;
function hide(){if(rdy)return;rdy=true;loader.classList.add('done');setTimeout(()=>loader.remove(),800)}

// Frames
const cv=document.getElementById('frame-canvas'),cx=cv?cv.getContext('2d',{alpha:false}):null;
const fr=new Array(TOTAL);let cf=-1;const dpr=Math.min(devicePixelRatio,2);
function rsz(){if(!cv)return;cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;if(cf>=0&&fr[cf])drw(fr[cf])}
function drw(img){if(!cx||!img)return;const vw=innerWidth,vh=innerHeight,ir=img.naturalWidth/img.naturalHeight,vr=vw/vh;let dw,dh,ox,oy;if(ir>vr){dh=vh;dw=vh*ir;ox=(vw-dw)/2;oy=0}else{dw=vw;dh=vw/ir;ox=0;oy=(vh-dh)/2}cx.setTransform(dpr,0,0,dpr,0,0);cx.drawImage(img,ox,oy,dw,dh)}
function ldf(i){return new Promise(r=>{if(fr[i])return r(fr[i]);const img=new Image();img.onload=()=>{fr[i]=img;r(img)};img.onerror=()=>r(null);img.src=BASE+'frame-'+String(i+1).padStart(4,'0')+'.'+FMT})}
async function preload(){if(!HAS_FRAMES){hide();return}const n=Math.min(60,TOTAL);await Promise.all(Array.from({length:n},(_,i)=>ldf(i)));if(fr[0])drw(fr[0]);hide();for(let i=n;i<TOTAL;i+=30)await Promise.all(Array.from({length:Math.min(30,TOTAL-i)},(_,j)=>ldf(i+j)))}

// Frame effects
function eio(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function gff(el,sp){const s=+el.dataset.fs||0,e=+el.dataset.fe||(TOTAL-1),pb=el.dataset.pb,spd=+el.dataset.sp||1,rng=e-s;
switch(pb){case'scroll-forward':return s+Math.round(sp*spd*rng);case'scroll-bidirectional':return s+Math.round(sp*spd*rng);case'freeze':return s+Math.round(rng*.5);case'speed-ramp':return s+Math.round(eio(sp)*rng);case'ping-pong':{const c=(sp*spd*2)%2;return s+Math.round((c<=1?c:2-c)*rng)};case'jump-cut':return s+Math.round(sp*rng/3)*3;case'none':return-1;default:return s+Math.round(sp*rng)}}
function adp(el,sp){if(!cv)return;const d=el.dataset.dp,f=el.dataset.fl;cv.className='';
switch(d){case'letterbox':cv.classList.add('letterbox');break;case'split-left':cv.classList.add('split-left');break;case'split-right':cv.classList.add('split-right');break;case'circle-mask':cv.classList.add('circle-mask');cv.style.setProperty('--cr',(10+sp*50)+'%');break;case'picture-in-picture':cv.classList.add('pip');break;case'fade-to-solid':cv.classList.add('fade-to-solid');break;case'parallax':cv.style.transform='translateY('+sp*-20+'%)';break;case'ken-burns':cv.style.transform='scale('+(1+sp*.2)+') translate('+sp*-3+'%,'+sp*-2+'%)';break}
switch(f){case'zoom-in':cv.classList.add('fz');cv.style.setProperty('--zm',String(1+sp*.3));break;case'progressive-blur':cv.classList.add('fb');cv.style.setProperty('--bl',(10-sp*10)+'px');break;case'color-shift':cv.classList.add('fh');cv.style.setProperty('--hu',sp*30+'deg');cv.style.setProperty('--sa',String(.8+sp*.4));break;case'glitch':if((sp>.08&&sp<.15)||(sp>.85&&sp<.92))cv.classList.add('fg');break;case'duotone':cv.classList.add('fd');break;case'grain-heavy':cv.style.filter='contrast(1.1) brightness(.95)';break}}

// Main loop
const allS=document.querySelectorAll('.cwb-s');const prog=document.getElementById('prog');
let actS=null;
function tick(){
  scrollY=window.scrollY;smoothY+=(scrollY-smoothY)*LERP;
  const p=gp();prog.style.transform='scaleX('+p+')';
  // Dispatch scroll progress as CSS variable on body
  document.body.style.setProperty('--scroll', String(p));
  document.body.style.setProperty('--scrollPx', scrollY + 'px');

  let best=null,bestO=0;
  allS.forEach(el=>{
    const s=+el.dataset.start,e=+el.dataset.end;
    const sp=Math.max(0,Math.min(1,(p-s)/(e-s)));
    const inR=p>=s-.02&&p<=e+.02;
    if(inR){
      let op=1;const fd=.1;if(sp<fd)op=sp/fd;if(sp>1-fd)op=(1-sp)/fd;op=Math.max(0,Math.min(1,op));
      el.style.opacity=op;el.classList.add('active');
      // Set section-local scroll progress as CSS var
      el.style.setProperty('--sp', String(sp));
      el.style.setProperty('--spPct', (sp*100)+'%');
      // Reveal elements with data-anim
      el.querySelectorAll('[data-anim]:not(.vis)').forEach((b,i)=>{
        const d=+b.dataset.delay||(i*80);setTimeout(()=>b.classList.add('vis'),d);
      });
      if(op>bestO){best=el;bestO=op}
    } else {
      el.style.opacity=0;el.classList.remove('active');
      if(p<s-.15||p>e+.15)el.querySelectorAll('.vis').forEach(b=>b.classList.remove('vis'));
    }
  });
  if(HAS_FRAMES&&best){actS=best;const s=+actS.dataset.start,e=+actS.dataset.end;const sp=Math.max(0,Math.min(1,(p-s)/(e-s)));const fi=gff(actS,sp);if(fi>=0&&fi<TOTAL&&fi!==cf&&fr[fi]){cf=fi;drw(fr[fi])}adp(actS,sp)}
  requestAnimationFrame(tick);
}

// Cursor
const dot=document.getElementById('dot'),ring=document.getElementById('ring');
if(dot&&ring&&matchMedia('(pointer:fine)').matches){
  let mx=0,my=0,cx2=0,cy2=0;
  document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
  (function cl(){cx2+=(mx-cx2)*.12;cy2+=(my-cy2)*.12;dot.style.left=mx+'px';dot.style.top=my+'px';ring.style.left=cx2+'px';ring.style.top=cy2+'px';requestAnimationFrame(cl)})();
  document.querySelectorAll('a,button,[data-hover]').forEach(el=>{el.addEventListener('mouseenter',()=>ring.classList.add('h'));el.addEventListener('mouseleave',()=>ring.classList.remove('h'))});
}

// Smooth scroll nav
document.querySelectorAll('a[href^="#"]').forEach(a=>{a.addEventListener('click',e=>{const id=a.getAttribute('href')?.slice(1);const t=document.getElementById(id||'');if(t){e.preventDefault();const s=+t.dataset.start||0;const m=document.documentElement.scrollHeight-innerHeight;scrollTo({top:s*m,behavior:'smooth'})}})});

// WebGL depth particles
const glC=document.getElementById('webgl-canvas'),gl=glC?(glC.getContext('webgl2')||glC.getContext('webgl')):null;
if(gl){
  const W=gl.canvas;W.width=innerWidth*dpr;W.height=innerHeight*dpr;
  const vs=\`#version 300 es
  in vec3 a_p;in float a_s;in float a_a;
  uniform float u_t;uniform vec2 u_r;uniform float u_sc;
  out float v_a;out float v_d;
  void main(){float d=a_p.z;float x=a_p.x+sin(u_t*(.2+d*.1)+a_p.y*3.)*.02;float y=a_p.y+cos(u_t*(.15+d*.08)+a_p.x*5.)*.015;y=fract(y+u_t*(.005+a_a*.003)+u_sc*(.05+d*.08));float px=1.-d*.3;gl_Position=vec4((x*2.-1.)*px,(y*2.-1.)*px,0.,1.);gl_PointSize=a_s*min(u_r.x,u_r.y)*(.001+d*.0005);v_a=a_a*(.3+.7*sin(u_t*.6+a_p.x*8.))*(1.-d*.4);v_d=d;}\`;
  const fs=\`#version 300 es
  precision highp float;in float v_a;in float v_d;out vec4 fc;uniform vec3 u_c;uniform vec3 u_c2;
  void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.2,d)*v_a;vec3 c=mix(u_c,u_c2,v_d);fc=vec4(c,a*.5);}\`;
  function cmp(s,t){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);return sh}
  const prg=gl.createProgram();gl.attachShader(prg,cmp(vs,gl.VERTEX_SHADER));gl.attachShader(prg,cmp(fs,gl.FRAGMENT_SHADER));gl.linkProgram(prg);gl.useProgram(prg);
  const N=180;const da=new Float32Array(N*5);for(let i=0;i<N;i++){da[i*5]=Math.random();da[i*5+1]=Math.random();da[i*5+2]=Math.random();da[i*5+3]=1.5+Math.random()*5;da[i*5+4]=.06+Math.random()*.3}
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,da,gl.STATIC_DRAW);
  const aP=gl.getAttribLocation(prg,'a_p'),aS=gl.getAttribLocation(prg,'a_s'),aA=gl.getAttribLocation(prg,'a_a');
  gl.enableVertexAttribArray(aP);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,20,0);
  gl.enableVertexAttribArray(aS);gl.vertexAttribPointer(aS,1,gl.FLOAT,false,20,12);
  gl.enableVertexAttribArray(aA);gl.vertexAttribPointer(aA,1,gl.FLOAT,false,20,16);
  const uT=gl.getUniformLocation(prg,'u_t'),uR=gl.getUniformLocation(prg,'u_r'),uC=gl.getUniformLocation(prg,'u_c'),uC2=gl.getUniformLocation(prg,'u_c2'),uSc=gl.getUniformLocation(prg,'u_sc');
  const hex='${t.accent}'.replace('#',''),hex2='${t.secondary||t.primary}'.replace('#','');
  const r=parseInt(hex.substr(0,2),16)/255,g=parseInt(hex.substr(2,2),16)/255,b=parseInt(hex.substr(4,2),16)/255;
  const r2=parseInt(hex2.substr(0,2),16)/255,g2=parseInt(hex2.substr(2,2),16)/255,b2=parseInt(hex2.substr(4,2),16)/255;
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
  function rgl(t){W.width=innerWidth*dpr;W.height=innerHeight*dpr;gl.viewport(0,0,W.width,W.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(uT,t*.001);gl.uniform2f(uR,W.width,W.height);gl.uniform3f(uC,r,g,b);gl.uniform3f(uC2,r2,g2,b2);gl.uniform1f(uSc,gp());gl.drawArrays(gl.POINTS,0,N);requestAnimationFrame(rgl)}
  requestAnimationFrame(rgl);
}

// Init
addEventListener('resize',rsz);rsz();preload();requestAnimationFrame(tick);
if(!HAS_FRAMES)setTimeout(hide,600);

// ═══ AI-Generated Custom JS ═══
${aiJS}
</script>
</body>
</html>`;
}
