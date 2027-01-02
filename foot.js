/* 全ページ共通のフッター：紙の丘の上の小さな町 */
{
  const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const f=document.getElementById("footWord");
  if(f){
    f.innerHTML=[...f.textContent].map((c,i)=>`<span style="--i:${i};--c:${["#fbf8f2","#f0db93","#e5b4ab","#a9bfcf"][i%4]};--r:${[-3,2,-2,3,-1,2,-3,2,0][i%9]}deg">${c}</span>`).join("");
    if("IntersectionObserver" in window){ const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ f.classList.add("on"); io.disconnect(); } }),{threshold:.4}); io.observe(f); }
  }
  if(document.getElementById("footHills"))
{ /* 紙の丘・うえへ */
  const svg=document.getElementById("footHills");
  const draw=()=>{ const W=svg.clientWidth||1200, H=svg.clientHeight||120, sp=W<640;
    const K=window.Kirie; if(!K) return;
    const r=K.rnd(7), id="f", C=K.C, s=sp?.62:.9;
    const house=(x,y,s,wall,roof)=>K.sheet(id,`M${x-11*s} ${y} V${y-16*s} H${x+11*s} V${y}Z`,wall)+K.sheet(id,`M${x-14*s} ${y-15*s} L${x} ${y-28*s} L${x+14*s} ${y-15*s}Z`,roof)+`<rect x="${x-3*s}" y="${y-9*s}" width="${6*s}" height="${9*s}" rx="${3*s}" fill="#cf968c"/>`;
    let h=K.defs(id,.24);
    h+=K.sheet(id,K.bushPath(0,W,H*.5,H+2,sp?14:22,sp?30:46,r,14),C.pinkLL);
    h+=K.sheet(id,K.bushPath(0,W,H*.68,H+2,sp?12:18,sp?26:38,r,10),C.sageLL);
    [[.07,.0],[.2,.1],[.44,.04],[.68,.08],[.8,0],[.95,.06]].forEach(([fx,dy],i)=>{ h+=K.tree(id,W*fx,H*(.8+dy),s*(i%2?.78:.95),i%3==1?C.pink:i%2?C.sageD:C.sage,i%3==1?C.pinkL:i%2?C.sage:C.sageL); });
    h+=house(W*.31,H*.8,s,"#fbf8f2","#e5b4ab")+house(W*.56,H*.82,s*.8,"#f2ebdd","#f0db93");
    h+=K.sheet(id,K.bushPath(0,W,H*.93,H+4,sp?8:10,sp?16:22,r,6),"#667960");
    svg.setAttribute("viewBox",`0 0 ${W} ${H}`); svg.innerHTML=h; };
  draw(); let fw=0; addEventListener("resize",()=>{ if(svg.clientWidth!==fw){ fw=svg.clientWidth; draw(); } });
  document.getElementById("footChick").addEventListener("click",()=>scrollTo({top:0,behavior:RM?"auto":"smooth"}));
}
}
