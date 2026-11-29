/* AURA — casting runway: ten looks, five visible at a time, infinite loop, GSAP only. */
const LOOKS=[
  {name:"Essential Tee & Dark Denim",          src:"assets/m01.webp"},
  {name:"Half-Zip Knit & Cream Trousers",      src:"assets/m02.webp"},
  {name:"Olive Overshirt & Charcoal Trousers", src:"assets/m03.webp"},
  {name:"Linen Shirt & Navy Chinos",           src:"assets/m04.webp"},
  {name:"Navy Crew Knit & Stone Chinos",       src:"assets/m05.webp"},
  {name:"Charcoal Topcoat & Black Trousers",   src:"assets/m06.webp"},
  {name:"Powder Blue Oxford & Camel Chinos",   src:"assets/m07.webp"},
  {name:"Camel Bomber & Black Trousers",       src:"assets/m08.webp"},
  {name:"Cream Hoodie & Dark Denim",           src:"assets/m09.webp"},
  {name:"Field Jacket & Black Trousers",       src:"assets/m10.webp"}
];
const N=LOOKS.length, VISIBLE_HALF=2;
const $=id=>document.getElementById(id);
const runway=$("runway"), dotsEl=$("dots"), heroEl=$("hero"), sheet=$("sheet"), sheetName=$("sheetName"),
      countEl=$("count"), indexEl=$("index"), lookEl=$("lookName"), shopBtn=$("shopBtn");
let current=0, count=0, busy=false;
const isMobile=()=>innerWidth<=760;

// ---- geometry: five models on screen, centre slightly larger -------------------------
function metrics(){
  const W=innerWidth, vh=innerHeight, mob=isMobile();
  const H=mob?Math.min(W*0.62,vh*0.42):Math.min(vh*0.5,W*0.36);
  const s=mob?H*0.32:H*0.40;
  return {H,s};
}
function sizeRunway(){
  const {H}=metrics();
  runway.style.height=H+"px";
  models.forEach(el=>el.style.height=H+"px");
}

// ---- build -----------------------------------------------------------------------------
const models=LOOKS.map((L,i)=>{
  const el=document.createElement("div"); el.className="model"; el.setAttribute("role","button");
  el.innerHTML=`<img src="${L.src}" alt="${L.name}" draggable="false">`;
  runway.appendChild(el); return el;
});
LOOKS.forEach((_,i)=>{ const d=document.createElement("div"); d.className="dot"; d.onclick=()=>goTo(i); dotsEl.appendChild(d); });
const dots=[...dotsEl.children];
models.forEach(el=>el.dataset.d="0");
const lastD=models.map(()=>0);

// circular offset of model i from the centre, in -4..5
function offset(i){ let d=((i-current)%N+N)%N; if(d>N/2) d-=N; return d; }

// ---- placement ------------------------------------------------------------------------
function place(animate){
  const {s}=metrics();
  models.forEach((el,i)=>{
    const d=offset(i), a=Math.abs(d);
    const vis=a<=VISIBLE_HALF;
    const scale=a===0?1.08:(a===1?0.96:0.9);
    const state={x:d*s, scale, opacity:vis?1:0, zIndex:100-a};
    const wrapped=Math.abs(d-lastD[i])>2;      // jumped across the loop: move without tweening (always hidden)
    lastD[i]=d;
    if(!animate||wrapped){
      gsap.set(el,{...state,xPercent:-50,yPercent:0});
    }else{
      gsap.to(el,{...state,xPercent:-50,yPercent:0,duration:1.15,ease:"expo.out",delay:a*0.025,overwrite:"auto"});
    }
    el.classList.toggle("is-center",a===0);
  });
  dots.forEach((el,i)=>el.classList.toggle("on",i===current));
  indexEl.innerHTML=`<b>${String(current+1).padStart(2,"0")}</b> / ${String(N).padStart(2,"0")}`;
  lookEl.textContent=LOOKS[current].name;
  if(animate) gsap.fromTo(lookEl,{y:10,opacity:0},{y:0,opacity:1,duration:.9,ease:"expo.out"});
}

function goTo(i){
  if(busy) return;
  const next=((i%N)+N)%N;
  if(next===current) return;
  current=next; place(true);
}
$("prev").onclick=()=>goTo(current-1);
$("next").onclick=()=>goTo(current+1);
addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft") goTo(current-1);
  if(e.key==="ArrowRight") goTo(current+1);
});
addEventListener("resize",()=>{ sizeRunway(); place(false); });

// swipe (touch and mouse drag)
let dragX=null;
runway.parentElement.addEventListener("pointerdown",e=>{ dragX=e.clientX; });
addEventListener("pointerup",()=>{ dragX=null; });
addEventListener("pointermove",e=>{
  if(dragX==null) return;
  const dx=e.clientX-dragX;
  if(Math.abs(dx)>60){ dragX=null; goTo(current+(dx<0?1:-1)); }
});

// wheel (horizontal trackpad)
let wheelLock=false;
runway.addEventListener("wheel",e=>{
  e.preventDefault(); if(wheelLock) return;
  const v=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  if(Math.abs(v)<10) return;
  wheelLock=true; goTo(current+(v>0?1:-1));
  setTimeout(()=>wheelLock=false,700);
},{passive:false});

// click a side model to bring it to the centre; click the centre model to shop its look
models.forEach((el,i)=>el.addEventListener("click",()=>{
  if(offset(i)===0) openSheet(); else goTo(i);
}));

// ---- sheet -----------------------------------------------------------------------------
function openSheet(){
  sheetName.textContent=LOOKS[current].name;
  sheet.setAttribute("aria-hidden","false");
  gsap.to(sheet,{y:"0%",duration:1.1,ease:"expo.out"});
}
shopBtn.onclick=openSheet;
$("closeSheet").onclick=()=>{ sheet.setAttribute("aria-hidden","true"); gsap.to(sheet,{y:"105%",duration:.8,ease:"power3.in"}); };
$("addBtn").onclick=()=>{ count++; countEl.textContent=count;
  gsap.fromTo(countEl,{scale:1.7,color:"#8a6a45"},{scale:1,color:"#17161a",duration:.9,ease:"elastic.out(1,.5)"}); };

// ---- intro: wait until every photo is decoded, then reveal ---------------------------
const ready=Promise.all(models.map(el=>{
  const img=el.querySelector("img");
  return img.decode ? img.decode().catch(()=>{}) : new Promise(r=>{ if(img.complete) r(); else { img.onload=r; img.onerror=r; } });
}));
(function intro(){
  const parts=[..."Try the Look."].map(c=>{ const s=document.createElement("span"); s.className="ch"; s.textContent=c===" "?" ":c; heroEl.appendChild(s); return s; });
  gsap.fromTo(parts,{yPercent:110,opacity:0},{yPercent:0,opacity:1,duration:1.4,ease:"expo.out",stagger:.04,delay:.2});
  gsap.fromTo("#sub",{opacity:0,y:10},{opacity:1,y:0,duration:1.2,ease:"expo.out",delay:.9});
  gsap.fromTo("#index",{opacity:0},{opacity:1,duration:1.2,delay:1});
  sizeRunway();
  current=0; place(false);
  ready.then(()=>{
    models.forEach((el,i)=>{
      const d=offset(i), a=Math.abs(d);
      gsap.fromTo(el,{clipPath:"inset(100% 0 0 0)",yPercent:4},{clipPath:"inset(0% 0 0 0)",yPercent:0,duration:1.6,ease:"expo.out",delay:.35+a*.08});
    });
    gsap.fromTo(".bottombar",{opacity:0,y:14},{opacity:1,y:0,duration:1.1,ease:"expo.out",delay:1.1});
  });
})();

// ---- cursor -----------------------------------------------------------------------------
const cursor=$("cursor");
const cx=gsap.quickTo(cursor,"x",{duration:.25,ease:"power3"}), cy=gsap.quickTo(cursor,"y",{duration:.25,ease:"power3"});
addEventListener("pointermove",e=>{ cx(e.clientX); cy(e.clientY); });
document.addEventListener("pointerover",e=>{ const t=e.target.closest("button,.model,.dot,.arrow"); cursor.classList.toggle("ring",!!t); });
