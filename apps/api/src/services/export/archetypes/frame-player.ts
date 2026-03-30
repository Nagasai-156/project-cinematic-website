/**
 * Shared cinematic frame player — used by ALL archetypes.
 * Renders scroll-driven video frames as a fixed background canvas.
 */

export function framePlayerCSS(bg: string): string {
  return `
/* ── Cinematic Frame Canvas ── */
.cwb-frame-canvas{position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:-1;pointer-events:none}
.cwb-frame-overlay{position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:0;pointer-events:none;background:linear-gradient(to bottom,${bg}00 0%,${bg}30 20%,${bg}90 50%,${bg} 80%)}
`;
}

export function framePlayerHTML(hasFrames: boolean): string {
  if (!hasFrames) return "";
  return `
<!-- Cinematic Video Frame Background -->
<canvas id="cwb-frame-canvas" class="cwb-frame-canvas"></canvas>
<div class="cwb-frame-overlay"></div>
`;
}

export function framePlayerJS(hasFrames: boolean, totalFrames: number, framesBase: string, format: string): string {
  if (!hasFrames || totalFrames === 0) return "";
  const fmt = format === "jpeg" ? "jpg" : (format || "jpg");

  return `
// ═══ Cinematic Frame Player ═══
(function(){
  const cv=document.getElementById('cwb-frame-canvas');
  if(!cv)return;
  const cx=cv.getContext('2d',{alpha:false});
  const TOTAL=${totalFrames};
  const BASE='${framesBase}';
  const FMT='${fmt}';
  const dpr=Math.min(devicePixelRatio,2);
  const fr=new Array(TOTAL);
  let cur=-1,smoothP=0;

  function rsz(){
    cv.width=innerWidth*dpr;
    cv.height=innerHeight*dpr;
    if(cur>=0&&fr[cur])drw(fr[cur]);
  }

  function drw(img){
    if(!cx||!img)return;
    const vw=innerWidth,vh=innerHeight;
    const ir=img.naturalWidth/img.naturalHeight,vr=vw/vh;
    let dw,dh,ox,oy;
    if(ir>vr){dh=vh;dw=vh*ir;ox=(vw-dw)/2;oy=0}
    else{dw=vw;dh=vw/ir;ox=0;oy=(vh-dh)/2}
    cx.setTransform(dpr,0,0,dpr,0,0);
    cx.drawImage(img,ox,oy,dw,dh);
  }

  function ld(i){
    return new Promise(r=>{
      if(fr[i])return r(fr[i]);
      const img=new Image();
      img.onload=()=>{fr[i]=img;r(img)};
      img.onerror=()=>r(null);
      img.src=BASE+'frame-'+String(i+1).padStart(4,'0')+'.'+FMT;
    });
  }

  async function preload(){
    // First 60 frames immediately for fast first paint
    const n=Math.min(60,TOTAL);
    await Promise.all(Array.from({length:n},(_,i)=>ld(i)));
    if(fr[0]){drw(fr[0]);cur=0}
    // Rest in background
    for(let i=n;i<TOTAL;i+=30){
      await Promise.all(Array.from({length:Math.min(30,TOTAL-i)},(_,j)=>ld(i+j)));
    }
  }

  // Smooth lerp scroll-driven playback
  function tick(){
    const max=document.documentElement.scrollHeight-innerHeight;
    const rawP=max>0?scrollY/max:0;
    smoothP+=(rawP-smoothP)*0.1;
    const fi=Math.round(smoothP*(TOTAL-1));
    if(fi!==cur&&fi>=0&&fi<TOTAL&&fr[fi]){
      cur=fi;
      drw(fr[fi]);
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize',rsz);
  rsz();
  preload();
  requestAnimationFrame(tick);
})();
`;
}
