"use strict";
(()=>{
  const gallery=$("#gallery"), paging=$(".paging"), tabs=$$(".views>button");
  const cards=projects.map(a=>a.parentElement);
  let current=0, reel=false;
  function paint(){
    cards.forEach((card,i)=>{
      let offset=(i-current+cards.length)%cards.length;
      if(offset>cards.length/2)offset-=cards.length;
      card.style.setProperty("--offset",offset);
      card.classList.toggle("middle",i===current);
      card.classList.toggle("distant",Math.abs(offset)>1);
      card.inert=reel&&i!==current;
    });
    $(".paging span").textContent="0"+(current+1)+" / 0"+cards.length;
  }
  function step(dir){
    current=(current+cards.length+dir)%cards.length;paint();
  }
  function view(state){
    reel=state;
    gallery.classList.toggle("reel",reel);
    paging.hidden=!reel;
    tabs.forEach((t,i)=>t.setAttribute("aria-pressed",!!i===reel));
    paint();
  }
  tabs.forEach((t,i)=>t.onclick=()=>view(Boolean(i)));
  $(".paging button:first-child").onclick=()=>step(-1);
  $(".paging button:last-child").onclick=()=>step(1);
  $("#work").addEventListener("keydown",e=>{
    if(!reel||!["ArrowLeft","ArrowRight"].includes(e.key))return;
    const inside=gallery.contains(document.activeElement);
    e.preventDefault();step(e.key==="ArrowLeft"?-1:1);
    if(inside)projects[current].focus({preventScroll:true});
  });
  let start,swiped=false;
  gallery.addEventListener("touchstart",e=>{
    start=e.touches[0];swiped=false;
  },{passive:true});
  gallery.addEventListener("touchend",e=>{
    if(!reel||!start)return;
    const x=e.changedTouches[0].clientX-start.clientX;
    const y=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(x)>Math.max(38,Math.abs(y)*1.5)){step(x<0?1:-1);swiped=true;setTimeout(()=>swiped=false,400)}
  },{passive:true});
  gallery.addEventListener("click",e=>{
    if(swiped && e.detail){e.preventDefault();e.stopPropagation();swiped=false}
  },true);
  const colors=["#ffb241","#bd94ff","#65cbff","#ff6648","#6bf1af","#ff81c9"];
  projects.forEach((project,i)=>project.style.setProperty("--accent",colors[i]));
  for(const el of $$(".project,.pass,.drawing")){
    const box=el.querySelector(".cover")||el;
    el.addEventListener("pointermove",e=>{
      if(reduced||e.pointerType!=="mouse")return;
      const r=el.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      box.style.setProperty("--x",x*100+"%");
      box.style.setProperty("--y",y*100+"%");
      const amount=el===box?5:10;
      box.style.transform="perspective(1000px) rotateY("+((x-.5)*amount)+"deg) rotateX("+((.5-y)*amount)+"deg)";
    });
    el.onpointerleave=()=>{box.style.transform=""};
    addEventListener("motionchange",()=>{box.style.transform=""});
  }
  const pass=$(".pass");
  pass.onclick=()=>{
    const flipped=pass.getAttribute("aria-pressed")!=="true";
    pass.setAttribute("aria-pressed",flipped);
    $$(".pass-side").forEach((s,i)=>s.setAttribute("aria-hidden",Boolean(i)!==flipped));
    pass.setAttribute("aria-label","Flip Archit’s profile card. "+$(".pass-side[aria-hidden=false]").textContent.trim());
  };
  view(false);
})();
