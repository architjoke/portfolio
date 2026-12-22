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
  const colors=["#ffb866","#a99bff","#74c6ff","#ff8468","#68f4db","#f2a5da"];
  projects.forEach((project,i)=>project.style.setProperty("--accent",colors[i]));
  for(const box of $$(".pass,.drawing")){
    const el=box;
    el.addEventListener("pointermove",e=>{
      if(reduced||e.pointerType!=="mouse")return;
      const r=el.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      box.style.setProperty("--x",x*100+"%");
      box.style.setProperty("--y",y*100+"%");
      const amount=box.matches(".pass")?12:5;
      box.style.transform="perspective(1000px) rotateY("+((x-.5)*amount)+"deg) rotateX("+((.5-y)*amount)+"deg)";
    });
    el.onpointerleave=()=>{box.style.transform=""};
    addEventListener("motionchange",()=>{box.style.transform=""});
  }
  const pass=$(".pass");
  // The card's light effects rest while it is off screen, so they cost nothing elsewhere on the page.
  if(pass)new IntersectionObserver(([e])=>pass.classList.toggle("away",!e.isIntersecting),{rootMargin:"80px"}).observe(pass);
  // The turn: the card lifts off the page, light crosses it and a ring of sparks opens behind.
  function flourish(){
    if(reduced||!pass.animate)return;
    const holder=$(".pass-holder"), ease="cubic-bezier(.2,.7,.2,1)";
    $(".pass-card").animate([{scale:1,translate:"0 0"},{scale:1.07,translate:"0 -16px",offset:.4},{scale:1,translate:"0 0"}],{duration:1050,easing:"ease-in-out"});
    $$(".pass-side").forEach(side=>side.animate([{"--shine":"-60%"},{"--shine":"160%"}],{duration:1050,easing:"ease-in-out",pseudoElement:"::after"}));
    const burst=document.createElement("span");
    burst.className="pass-burst";burst.setAttribute("aria-hidden","true");
    for(let i=0;i<2;i++){
      const ring=document.createElement("b");burst.append(ring);
      ring.animate([{scale:.45,opacity:0},{opacity:.75,offset:.25},{scale:1.25+i*.2,opacity:0}],{duration:1100,delay:i*140,easing:ease,fill:"both"});
    }
    const reach=holder.clientWidth;
    for(let i=0;i<18;i++){
      const spark=document.createElement("i"), a=(i+Math.random()*.6)/18*Math.PI*2, r=reach*(.4+Math.random()*.16);
      const at=k=>Math.cos(a)*r*k+"px "+Math.sin(a)*r*k*1.12+"px";
      burst.append(spark);
      spark.animate([{translate:at(.45),scale:.3,opacity:0},{translate:at(.8),scale:1,opacity:1,offset:.35},{translate:at(1),scale:.2,opacity:0}],{duration:950+Math.random()*350,delay:120,easing:ease,fill:"both"});
    }
    $(".pass-burst")?.remove();
    holder.prepend(burst);
    setTimeout(()=>burst.remove(),1500);
  }
  pass.onclick=()=>{
    flourish();
    const flipped=pass.getAttribute("aria-pressed")!=="true";
    pass.setAttribute("aria-pressed",flipped);
    $$(".pass-side").forEach((s,i)=>s.setAttribute("aria-hidden",Boolean(i)!==flipped));
    pass.setAttribute("aria-label","Flip Archit’s profile card. "+$(".pass-side[aria-hidden=false]").textContent.trim());
  };
  view(false);

  /* Live 3D. Every project ships with a still, so this only ever adds to the page:
     a pointer brings the model to life on its card, and the case study lets you turn it. */
  const saveData=navigator.connection&&navigator.connection.saveData;
  let loading,stage,live=null,ticket=0;
  const load=()=>loading||=import("./work3d.js?v=28").then(m=>{
    stage=m.createStage();stage.poses=m.poses;
    stage.canvas.addEventListener("webglcontextlost",()=>{unmount();loading=Promise.reject(Error("WebGL context lost"));loading.catch(()=>{})});
    return stage;
  });
  function unmount(){
    ticket++;
    if(!live)return;
    cancelAnimationFrame(live.frame);live.observer.disconnect();
    live.host.classList.remove("live");stage.canvas.remove();
    live=null;
  }
  async function mount(id,host,turnable){
    unmount();
    const mine=++ticket;
    try{
      await load();
      const item=await stage.build(id);
      if(mine!==ticket||!host.isConnected)return null;
      const canvas=stage.canvas,view={host,px:0,py:0,tx:0,ty:0,turn:0,velocity:0,drag:null,clock:stage.poses[id],last:0,dirty:true,turnable};
      live=view;
      const size=()=>{
        const w=host.clientWidth,h=host.clientHeight;
        if(!w||!h)return;
        stage.resize(w,h,Math.min(devicePixelRatio||1,turnable?1.75:1.5));view.dirty=true;
      };
      host.append(canvas);size();
      view.observer=new ResizeObserver(size);view.observer.observe(host);
      const frame=now=>{
        view.frame=requestAnimationFrame(frame);
        if(document.hidden||now-view.last<(view.drag===null?30:14)||(reduced&&!view.dirty))return;
        const dt=Math.min(.05,(now-view.last)/1000);view.last=now;
        if(!reduced){
          view.clock+=dt;
          view.px+=(view.tx-view.px)*.09;view.py+=(view.ty-view.py)*.09;
          if(view.drag===null){view.turn+=view.velocity;view.velocity*=.93}
        }
        stage.render(item,id,view.clock,view.px,view.py,view.turn);
        view.dirty=false;host.classList.add("live");
        if(turnable)canvas.setAttribute("aria-valuenow",Math.round((view.turn*180/Math.PI%360+360)%360));
      };
      view.frame=requestAnimationFrame(frame);
      return view;
    }catch{unmount();return null} // The still remains.
  }
  const canHover=matchMedia("(hover:hover) and (pointer:fine)");
  if(!saveData)for(const link of projects){
    const host=link.querySelector(".cover");let wait;
    link.addEventListener("pointerenter",e=>{
      if(e.pointerType!=="mouse"||reduced||!canHover.matches)return;
      wait=setTimeout(()=>{if(!$("#study").open)mount(link.parentElement.id,host,false)},90);
    });
    link.addEventListener("pointermove",e=>{
      if(!live||live.host!==host)return;
      const r=link.getBoundingClientRect();
      live.tx=(e.clientX-r.left)/r.width*2-1;live.ty=(e.clientY-r.top)/r.height*2-1;
    });
    link.addEventListener("pointerleave",()=>{clearTimeout(wait);if(live?live.host===host:!$("#study").open)unmount()});
  }
  addEventListener("motionchange",()=>{if(reduced&&live&&!live.turnable)unmount();else if(live)live.dirty=true});
  async function openModel(id){
    const host=$("#study .illustration");
    if(saveData||!host)return;
    const view=await mount(id,host,true);
    if(!view)return;
    const canvas=stage.canvas;
    host.querySelector("figcaption").textContent="Concept model · Drag to rotate";
    host.querySelector("img").alt="";
    for(const [k,v] of Object.entries({role:"slider",tabindex:"0","aria-label":"Rotate the 3D model. "+$("#"+id+" img").alt.replace("3D model. ",""),"aria-valuemin":"0","aria-valuemax":"359","aria-valuenow":"0"}))canvas.setAttribute(k,v);
  }
  const model=()=>live&&live.turnable?live:null;
  function bind(canvas){
    canvas.addEventListener("pointerdown",e=>{const v=model();if(!v)return;v.drag=e.clientX;v.velocity=0;canvas.setPointerCapture(e.pointerId)});
    canvas.addEventListener("pointermove",e=>{
      const v=model();if(!v||v.drag===null)return;
      v.velocity=Math.max(-.12,Math.min(.12,(e.clientX-v.drag)*.008));v.turn+=v.velocity;v.drag=e.clientX;v.dirty=true;
    });
    canvas.addEventListener("lostpointercapture",()=>{const v=model();if(v){v.drag=null;if(reduced)v.velocity=0}});
    canvas.addEventListener("keydown",e=>{
      const v=model(),way={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];
      if(!v||!(way||e.key==="Home"))return;
      e.preventDefault();v.turn=way?v.turn+way*.2:0;v.dirty=true;
    });
  }
  let bound=false;
  const show=id=>load().then(s=>{if(!bound){bound=true;bind(s.canvas)}return openModel(id)}).catch(()=>{});
  addEventListener("studyopen",e=>{if(!saveData)show(e.detail)});
  $("#study").addEventListener("close",()=>{
    unmount();
    if(stage)for(const k of ["role","tabindex","aria-label","aria-valuemin","aria-valuemax","aria-valuenow"])stage.canvas.removeAttribute(k);
  });
  // A shared project link opens its case study before this file runs.
  if($("#study").open){
    const id=$("#study").dataset.project.split("/")[1];
    $("#study .study-content").style.setProperty("--accent",$("#"+id+" .project").style.getPropertyValue("--accent"));
    show(id);
  }
})();
