/* AURA — casting runway (five models) and fitting room (original model, garment swap). */
const CAST=[
  {name:"Essential Tee",src:"assets/cast0.png",wardrobe:true},
  {name:"Model 2",src:"assets/cast1.png",wardrobe:false},
  {name:"Model 3",src:"assets/cast2.png",wardrobe:false},
  {name:"Model 4",src:"assets/cast3.png",wardrobe:false},
  {name:"Model 5",src:"assets/cast4.png",wardrobe:false}
];
// wardrobe (fitting room) only exists for the original model, so the other four are marked unavailable
const WARDROBE=[
  {name:"Essential Tee",       src:"assets/orig.png",   thumb:"assets/prod_tee.png"},
  {name:"Navy Bomber",         src:"assets/bomber.png", thumb:"assets/prod_bomber.png"},
  {name:"Olive Crew Knit",     src:"assets/sweater.png",thumb:"assets/prod_sweater.png"},
  {name:"Striped Longsleeve",  src:"assets/stripe.png", thumb:"assets/prod_stripe.png"}
];
const N=CAST.length, EASE="expo.out", SOFT="power3.inOut";
const $=id=>document.getElementById(id);
const runway=$("runway"), railList=$("railList"), dotsEl=$("dots"), heroEl=$("hero"), rail=$("rail"),
      controls=$("controls"), backBtn=$("back"), shopBtn=$("shopBtn"), sheet=$("sheet"), sheetName=$("sheetName"),
      countEl=$("count"), indexEl=$("index");
let current=0, mode="runway", count=0, wearIdx=0, busy=false;

// ---- build -------------------------------------------------------------------
const cast=CAST.map(M=>{const el=document.createElement("div");el.className="model";
  el.innerHTML=`<img src="${M.src}" alt="${M.name}" draggable="false">`;runway.appendChild(el);return el;});
const wear=WARDROBE.map(W=>{const el=document.createElement("div");el.className="model wear";
  el.innerHTML=`<img src="${W.src}" alt="${W.name}" draggable="false">`;el.style.opacity=0;runway.appendChild(el);return el;});
const cards=WARDROBE.map(W=>{const el=document.createElement("div");el.className="rail-item";
  el.innerHTML=`<div class="thumb"><img src="${W.thumb}" alt=""></div><span>${W.name}</span><i class="chev">&rsaquo;</i><i class="check">&#10003;</i>`;railList.appendChild(el);return el;});
CAST.forEach((_,i)=>{const d=document.createElement("div");d.className="dot";d.onclick=()=>goTo(i);dotsEl.appendChild(d);});
const dots=[...dotsEl.children];
const lockEl=$("lock");
const setIndex=(i,n)=>indexEl.innerHTML=`<b>${String(i+1).padStart(2,"0")}</b> / ${String(n).padStart(2,"0")}`;
const isMobile=()=>innerWidth<=760;
const focalX=()=>isMobile()?0:innerWidth*.27-innerWidth/2;          // room figure: centre on mobile, left of centre on desktop
const spacing=()=>isMobile()?innerWidth*.5:Math.min(innerWidth*.19,300);

// ---- intro -------------------------------------------------------------------
(function intro(){
  const parts=[..."Try the Look."].map(c=>{const s=document.createElement("span");s.className="ch";s.textContent=c===" "?" ":c;heroEl.appendChild(s);return s;});
  gsap.fromTo(parts,{yPercent:110,opacity:0},{yPercent:0,opacity:1,duration:1.4,ease:EASE,stagger:.04,delay:.2});
  gsap.fromTo("#sub",{opacity:0,y:10},{opacity:1,y:0,duration:1.2,ease:EASE,delay:.9});
  gsap.fromTo("#index",{opacity:0},{opacity:1,duration:1.2,delay:1});
  layout(false);
  cast.forEach((el,i)=>gsap.fromTo(el,{clipPath:"inset(100% 0 0 0)",yPercent:4},{clipPath:"inset(0% 0 0 0)",yPercent:0,duration:1.6,ease:EASE,delay:.35+Math.abs(i-current)*.1}));
})();

// ---- carousel --------------------------------------------------------------------
function geom(i){ let d=i-current; if(d>N/2)d-=N; if(d<-N/2)d+=N; return d; }
function layout(animate=true,dur=1.5){
  const s=spacing();
  cast.forEach((el,i)=>{
    const d=geom(i), a=Math.abs(d);
    gsap.to(el,{x:d*s,xPercent:-50,rotationY:-d*14,scale:d===0?1.03:1-.05*a,opacity:1,filter:"none",
      zIndex:100-a*10,yPercent:0,duration:animate?dur:0,ease:EASE,overwrite:"auto"});
    el.classList.toggle("is-center",d===0);
  });
  dots.forEach((d,i)=>d.classList.toggle("on",i===current));
  setIndex(current,N);
  lockEl.classList.toggle("show",mode==="runway"&&!CAST[current].wardrobe);
}
const syncRoom=()=>document.body.classList.toggle("room",mode==="look");
function goTo(i){
  if(mode!=="runway"||busy) return;
  current=(i+N)%N; layout(true,1.4);
}
$("prev").onclick=()=>goTo(current-1);
$("next").onclick=()=>goTo(current+1);
addEventListener("keydown",e=>{ if(mode!=="runway")return; if(e.key==="ArrowLeft")goTo(current-1); if(e.key==="ArrowRight")goTo(current+1); if(e.key==="Enter"&&current===0)openRoom(); });
addEventListener("resize",()=>{ if(mode==="runway") layout(false); });
let dragX=null, wheelLock=false;
runway.addEventListener("pointerdown",e=>{dragX=e.clientX;});
addEventListener("pointerup",()=>{dragX=null;});
addEventListener("pointermove",e=>{ if(dragX==null||mode!=="runway")return; const dx=e.clientX-dragX; if(Math.abs(dx)>70){dragX=null;goTo(current+(dx<0?1:-1));} });
runway.addEventListener("wheel",e=>{ if(mode!=="runway")return; e.preventDefault(); if(wheelLock)return;
  const v=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY; if(Math.abs(v)<8)return;
  wheelLock=true; goTo(current+(v>0?1:-1)); setTimeout(()=>wheelLock=false,850); },{passive:false});
cast.forEach((el,i)=>el.addEventListener("click",()=>{ if(mode!=="runway")return; if(i===0&&current===0) openRoom(); else goTo(i); }));


// ---- fitting room: the original model steps forward, the others leave the runway ----
function openRoom(){
  if(mode!=="runway"||busy||current!==0||!CAST[0].wardrobe) return;
  busy=true; mode="look"; wearIdx=0; syncRoom();
  cast.forEach((el,k)=>{ if(k===0) return;
    gsap.to(el,{yPercent:14,opacity:0,duration:1,ease:SOFT,delay:Math.abs(k-current)*.06}); });
  gsap.to(cast[0],{x:focalX(),xPercent:-50,rotationY:0,scale:1,duration:1.4,ease:EASE});
  gsap.delayedCall(1.05,()=>gsap.to(cast[0],{opacity:0,duration:.4}));
  const hero=wear[0];
  gsap.set(hero,{x:focalX(),xPercent:-50,rotationY:0,scale:1,zIndex:120,opacity:1,filter:"none"});
  gsap.fromTo(hero,{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0% 0 0 0)",duration:1.4,ease:EASE,delay:.55,onComplete:()=>busy=false});
  gsap.to(controls,{opacity:0,y:16,duration:.6,ease:"power3.in",pointerEvents:"none"});
  gsap.to(rail,{opacity:1,pointerEvents:"auto",duration:.1,delay:1.1});
  gsap.fromTo(cards,{x:90,opacity:0,clipPath:"inset(0 0 0 100%)"},{x:0,opacity:1,clipPath:"inset(0 0 0 0%)",duration:1.1,ease:EASE,stagger:.1,delay:1.05});
  gsap.fromTo(".rail-head",{opacity:0},{opacity:1,duration:.8,delay:1});
  gsap.to(backBtn,{opacity:1,pointerEvents:"auto",duration:.8,delay:1.4});
  setActive(0);
  sheetName.textContent=WARDROBE[0].name;
  setIndex(0,WARDROBE.length);
}
backBtn.onclick=()=>{
  if(busy)return; busy=true; mode="runway"; syncRoom();
  wear.forEach(el=>gsap.to(el,{opacity:0,duration:.6,ease:SOFT}));
  cast.forEach(el=>gsap.to(el,{yPercent:0,opacity:1,duration:1.2,ease:EASE}));
  gsap.to(rail,{opacity:0,duration:.5,pointerEvents:"none"});
  gsap.to(backBtn,{opacity:0,pointerEvents:"none",duration:.4});
  gsap.to(controls,{opacity:1,y:0,duration:1,ease:EASE,pointerEvents:"auto",delay:.4});
  current=0; layout(true,1.4); setTimeout(()=>busy=false,1400);
};

// ---- garment swap: wipe reveal, no blur ---------------------------------------
function setActive(i){
  cards.forEach((el,k)=>el.classList.toggle("on",k===i));
}
cards.forEach((el,k)=>el.addEventListener("click",()=>swap(k)));
function swap(i){
  if(mode!=="look"||i===wearIdx||busy) return;
  busy=true;
  const from=wear[wearIdx], to=wear[i];
  gsap.set(to,{zIndex:150,opacity:1,x:focalX(),xPercent:-50,scale:1,rotationY:0});
  gsap.set(from,{zIndex:140});
  const tl=gsap.timeline({onComplete:()=>{gsap.set(from,{opacity:0});busy=false;}});
  tl.fromTo(to,{clipPath:"inset(0% 0% 100% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:1.1,ease:EASE},0)
    .fromTo(to,{yPercent:2.5},{yPercent:0,duration:1.1,ease:EASE},0)
    .to(from,{opacity:0,duration:.5,ease:"power2.in"},.25);
  wearIdx=i;
  sheetName.textContent=WARDROBE[i].name;
  setIndex(i,WARDROBE.length);
  setActive(i);
}

// ---- shop sheet -----------------------------------------------------------------
shopBtn.onclick=()=>{ sheetName.textContent=WARDROBE[wearIdx].name; sheet.setAttribute("aria-hidden","false"); gsap.to(sheet,{y:"0%",duration:1.1,ease:EASE}); };
$("closeSheet").onclick=()=>{ sheet.setAttribute("aria-hidden","true"); gsap.to(sheet,{y:"105%",duration:.8,ease:"power3.in"}); };
$("addBtn").onclick=()=>{ count++; countEl.textContent=count;
  gsap.fromTo(countEl,{scale:1.7,color:"#8a6a45"},{scale:1,color:"#17161a",duration:.9,ease:"elastic.out(1,.5)"}); };

// ---- cursor -----------------------------------------------------------------------
const cursor=$("cursor");
const cx=gsap.quickTo(cursor,"x",{duration:.25,ease:"power3"}), cy=gsap.quickTo(cursor,"y",{duration:.25,ease:"power3"});
addEventListener("pointermove",e=>{ cx(e.clientX); cy(e.clientY); });
document.addEventListener("pointerover",e=>{ const t=e.target.closest("button,.model,.rail-item,.dot,.arrow,.top nav a"); cursor.classList.toggle("ring",!!t); });
