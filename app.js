/* AURA — casting runway: ten looks, five visible (two left, centre, two right), infinite loop, GSAP only. */
const LOOKS=[
  {name:"Essential Tee & Dark Denim",          src:"assets/look01.webp"},
  {name:"Half-Zip Knit & Cream Trousers",      src:"assets/look02.webp"},
  {name:"Olive Overshirt & Charcoal Trousers", src:"assets/look03.webp"},
  {name:"Linen Shirt & Navy Trousers",         src:"assets/look04.webp"},
  {name:"Navy Crew Knit & Stone Chinos",       src:"assets/look05.webp"},
  {name:"Charcoal Topcoat & Black Trousers",   src:"assets/look06.webp"},
  {name:"Powder Blue Oxford & Khaki Chinos",   src:"assets/look07.webp"},
  {name:"Camel Bomber & Black Trousers",       src:"assets/look08.webp"},
  {name:"Cream Hoodie & Dark Denim",           src:"assets/look09.webp"},
  {name:"Field Jacket & Black Trousers",       src:"assets/look10.webp"}
];
const N=LOOKS.length, EASE="expo.out";
const $=id=>document.getElementById(id);
const runway=$("runway"), dotsEl=$("dots"), heroEl=$("hero"), indexEl=$("index"), lookEl=$("lookName"),
      sheet=$("sheet"), sheetName=$("sheetName"), countEl=$("count"), shopBtn=$("shopBtn");
const pad=n=>String(n).padStart(2,"0");
let current=0, count=0;
const isMobile=()=>innerWidth<=760;

// ---- geometry ------------------------------------------------------------------------
// Models keep the photo's own 900:1400 proportion. The spacing is chosen so the third model
// on each side sits fully outside the viewport, which leaves exactly five on screen.
function metrics(){
  const W=innerWidth, vh=innerHeight, mob=isMobile();
  const Hmax=vh*(mob?0.44:0.65);
  const Wm=Math.min(Hmax*900/1400, mob?W*0.36:W*0.22);
  const H=Wm*1400/900;
  const s=((W/2)+(Wm/2))/3*1.02;
  return {H,Wm,s};
}

// ---- build ---------------------------------------------------------------------------
const models=LOOKS.map(L=>{
  const el=document.createElement("div"); el.className="model"; el.setAttribute("role","button");
  el.setAttribute("aria-label",L.name);
  el.innerHTML=`<img src="${L.src}" alt="${L.name}" draggable="false">`;
  runway.appendChild(el); return el;
});
LOOKS.forEach((_,i)=>{ const d=document.createElement("div"); d.className="dot"; d.onclick=()=>goTo(i); dotsEl.appendChild(d); });
const dots=[...dotsEl.children];
const lastD=new Array(N).fill(null);

// circular offset of model i from the centre, in -4..5
function geom(i){ let d=((i-current)%N+N)%N; if(d>N/2) d-=N; return d; }

function layout(animate){
  const {H,Wm,s}=metrics();
  models.forEach((el,i)=>{
    el.style.width=Wm+"px"; el.style.height=H+"px";
    const d=geom(i), a=Math.abs(d);
    const props={x:d*s, xPercent:-50, scale:d===0?1.08:(a===1?0.96:0.9), opacity:1, zIndex:100-a};
    const wrapped=lastD[i]!==null && Math.abs(d-lastD[i])>2;   // crossed the loop: place it off-screen, no tween
    lastD[i]=d;
    if(!animate||wrapped) gsap.set(el,props);
    else gsap.to(el,{...props,duration:1.2,ease:EASE,overwrite:"auto"});
    el.classList.toggle("is-center",d===0);
  });
  dots.forEach((el,i)=>el.classList.toggle("on",i===current));
  indexEl.innerHTML=`<b>${pad(current+1)}</b> / ${pad(N)}`;
}
function setLook(animate){
  lookEl.textContent=LOOKS[current].name;
  if(animate) gsap.fromTo(lookEl,{y:8,opacity:0},{y:0,opacity:1,duration:.9,ease:EASE});
}

function goTo(i){
  const next=((i%N)+N)%N;
  if(next===current) return;
  current=next; layout(true); setLook(true);
}
$("prev").onclick=()=>goTo(current-1);
$("next").onclick=()=>goTo(current+1);
addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft") goTo(current-1);
  if(e.key==="ArrowRight") goTo(current+1);
});
addEventListener("resize",()=>layout(false));

// drag / swipe
let dragX=null;
runway.addEventListener("pointerdown",e=>{ dragX=e.clientX; });
addEventListener("pointerup",()=>{ dragX=null; });
addEventListener("pointermove",e=>{
  if(dragX==null) return;
  const dx=e.clientX-dragX;
  if(Math.abs(dx)>70){ dragX=null; goTo(current+(dx<0?1:-1)); }
});
// trackpad / wheel
let wheelLock=false;
runway.addEventListener("wheel",e=>{
  e.preventDefault(); if(wheelLock) return;
  const v=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  if(Math.abs(v)<8) return;
  wheelLock=true; goTo(current+(v>0?1:-1)); setTimeout(()=>wheelLock=false,850);
},{passive:false});
// click a side model to bring it to the centre; click the centre model to shop its look
models.forEach((el,i)=>el.addEventListener("click",()=>{
  if(geom(i)===0) openSheet(); else goTo(i);
}));

// ---- shop sheet ----------------------------------------------------------------------
function openSheet(){
  sheetName.textContent=LOOKS[current].name;
  sheet.setAttribute("aria-hidden","false");
  gsap.to(sheet,{y:"0%",duration:1.1,ease:EASE});
}
shopBtn.onclick=openSheet;
$("closeSheet").onclick=()=>{ sheet.setAttribute("aria-hidden","true"); gsap.to(sheet,{y:"105%",duration:.8,ease:"power3.in"}); };
$("addBtn").onclick=()=>{ count++; countEl.textContent=count;
  gsap.fromTo(countEl,{scale:1.7,color:"#8a6a45"},{scale:1,color:"#17161a",duration:.9,ease:"elastic.out(1,.5)"}); };

// ---- intro: wait until every photo is decoded, then reveal ---------------------------
const ready=Promise.all(models.map(el=>{
  const img=el.querySelector("img");
  return img.decode ? img.decode().catch(()=>{}) : Promise.resolve();
}));
(function intro(){
  const parts=[..."Try the Look."].map(c=>{ const s=document.createElement("span"); s.className="ch"; s.textContent=c===" "?" ":c; heroEl.appendChild(s); return s; });
  gsap.fromTo(parts,{yPercent:110,opacity:0},{yPercent:0,opacity:1,duration:1.4,ease:EASE,stagger:.04,delay:.2});
  gsap.fromTo("#sub",{opacity:0,y:10},{opacity:1,y:0,duration:1.2,ease:EASE,delay:.9});
  gsap.fromTo("#index",{opacity:0},{opacity:1,duration:1.2,delay:1});
  current=0; layout(false); setLook(false);
  gsap.fromTo(["#lookName","#shopBtn","#controls"],{opacity:0},{opacity:1,duration:1.2,delay:1.1,ease:EASE});
  ready.then(()=>{
    models.forEach((el,i)=>{
      const a=Math.abs(geom(i));
      gsap.fromTo(el,{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0% 0 0 0)",duration:1.6,ease:EASE,delay:.35+a*.08});
    });
  });
})();

// ---- cursor --------------------------------------------------------------------------
const cursor=$("cursor");
const cx=gsap.quickTo(cursor,"x",{duration:.25,ease:"power3"}), cy=gsap.quickTo(cursor,"y",{duration:.25,ease:"power3"});
addEventListener("pointermove",e=>{ cx(e.clientX); cy(e.clientY); });
document.addEventListener("pointerover",e=>{ const t=e.target.closest("button,.model,.dot,.arrow,.top nav a"); cursor.classList.toggle("ring",!!t); });
