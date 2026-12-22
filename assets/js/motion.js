"use strict";
(()=>{
  const sky=$("#activity"), c=sky.getContext("2d");
  // Snapshot of the same public data used by the profile, for offline visits.
  const fallback=[["2026-06-28",[0,0,0,0,0,0,0]],["2026-07-05",[0,0,0,0,0,0,0]],["2026-07-12",[0,0,0,0,0,0,0]],["2026-07-19",[0,0,0,0,0,0,0]],["2026-07-26",[0,0,0,0,0,0,0]],["2026-08-02",[0,0,4,0,0,0,0]],["2026-08-09",[0,0,0,0,0,0,0]],["2026-08-16",[0,0,0,0,0,0,0]],["2026-08-23",[0,0,2,0,0,0,0]],["2026-08-30",[0,0,0,8,3,2,0]],["2026-09-06",[0,0,0,3,17,23,0]],["2026-09-13",[0,0,10,0,0,0,0]],["2026-09-20",[0,0,0,0,0,0,0]],["2026-09-27",[0,4,1,2,0,2,1]],["2026-10-04",[0,0,0,0,0,0,0]],["2026-10-11",[0,0,0,4,2,0,0]],["2026-10-18",[0,0,0,0,0,0,0]],["2026-10-25",[0,0,0,0,1,0,0]],["2026-11-01",[0,17,0,10,0,2,4]],["2026-11-08",[3,3,0,1,0,4,0]],["2026-11-15",[2,1,0,1,0,0,7]],["2026-11-22",[0,0,3,4,0,0,0]],["2026-11-29",[0,0,0,0,4,13,0]],["2026-12-06",[0,0,0,0,0,0,0]],["2026-12-13",[1,0,0,1,0,0,0]],["2026-12-20",[20,0]]];
  let weeks=[],selected=0, reveal=0,shown=false;
  const label=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
  const date=i=>label.format(new Date(weeks[i][0]));
  const counts=w=>w[1].reduce((a,b)=>a+b,0);
  function data(){
    const input=window.activityWeeks;
    weeks=Array.isArray(input)&&input.length>=26&&input.every(w=>Array.isArray(w)&&w.length&&w.every(d=>Array.isArray(d)&&Number.isFinite(Date.parse(d[0]))&&Number.isSafeInteger(d[1])&&d[1]>=0))
      ? input.slice(-26).map(w=>[w[0][0],w.map(d=>d[1])]) : fallback;
    $(".sky-foot span:first-child").textContent=date(0);
    $(".sky-foot span:last-child").textContent=date(weeks.length-1);
    sky.setAttribute("aria-valuemax",weeks.length);
    select(weeks.reduce((a,w,i)=>counts(w)>counts(weeks[a])?i:a,0));
  }
  function select(i){
    selected=Math.max(0,Math.min(weeks.length-1,i));
    const n=counts(weeks[selected]);
    const text="Week of "+date(selected)+" · "+n+" contribution"+(n===1?"":"s");
    $(".sky-head output").textContent=text;
    sky.setAttribute("aria-valuetext",text);sky.setAttribute("aria-valuenow",selected+1);
    render();
  }
  function render(){
    if(!weeks.length)return;
    const W=sky.clientWidth,H=sky.clientHeight,dpr=Math.min(devicePixelRatio,2);
    if(!W||!H)return;
    if(sky.width!==Math.round(W*dpr)||sky.height!==Math.round(H*dpr)){
      sky.width=Math.round(W*dpr);sky.height=Math.round(H*dpr);
    }
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
    const w=W/(weeks.length+2),b=w*.71,dx=w*.24,dy=Math.min(7,w*.18);
    const max=Math.max(1,...weeks.flatMap(w=>w[1]));
    function face(color,a,b,u,v){
      c.fillStyle=color;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...u);c.lineTo(...v);c.closePath();c.fill();
    }
    for(let j=6;j>=0;j--)weeks.forEach((week,i)=>{
      const count=week[1][j]||0,hot=i===selected;
      const x=(i+.1)*w+dx*j,y=H-3-j*dy;
      const z=y-2-(H-dy*8-10)*Math.sqrt(count/max)*reveal;
      const top=hot?"#a2fff5":count?"#67dffc":"#223550";
      const side=hot?"#0d888b":count?"#364aaf":"#101728";
      const f=c.createLinearGradient(0,z,0,y);
      f.addColorStop(0,hot?"#5debd6":count?"#408dca":"#23334b");f.addColorStop(1,hot?"#196380":"#162147");
      face(f,[x,y],[x+b,y],[x+b,z],[x,z]);
      face(side,[x+b,y],[x+b+dx*.87,y-dy*.87],[x+b+dx*.87,z-dy*.87],[x+b,z]);
      face(top,[x,z],[x+b,z],[x+b+dx*.87,z-dy*.87],[x+dx*.87,z-dy*.87]);
    });
  }
  data();
  new ResizeObserver(render).observe(sky);
  addEventListener("activitydata",data);
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting||shown)return;
    shown=true;
    const start=performance.now();
    function step(now){
      reveal=reduced?1:1-Math.pow(1-Math.min(1,(now-start)/850),3);
      render();if(reveal<1)requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }).observe(sky);
  sky.onpointermove=sky.onpointerdown=e=>{
    const w=sky.clientWidth/(weeks.length+2);
    select(Math.floor(e.offsetX/w-Math.max(0,Math.min(6,(sky.clientHeight-e.offsetY)/Math.min(7,w*.18)))*.16));
  };
  sky.onkeydown=e=>{
    if(e.key==="Home")select(0);
    else if(e.key==="End")select(weeks.length-1);
    else if(e.key.startsWith("Arrow"))select(selected+(/Left|Down/.test(e.key)?-1:1));
    else return;
    e.preventDefault();
  };
})();

(()=>{
  const canvas=$("#atmosphere"),c=canvas.getContext("2d");
  const sections=[$(".hero"),...links.map(a=>$(a.hash))];
  const names=["Intro",...links.map(a=>a.textContent)];
  const rail=$(".stops");
  const stops=names.map((name,i)=>{
    const a=document.createElement("a");
    a.href=i?links[i-1].hash:"#top";a.setAttribute("aria-label","Go to "+name);
    a.innerHTML="<span>0"+(i+1)+" / "+name+"</span>";
    rail.append(a);return a;
  });
  let width,height,dx=0,dy=0,px=-400,py=-400,mouse=false,chapter=0,from=0,change=0;
  let time=0,last=0,start=0,frames=0,dirty=true,angle=$("#angle"),rate=$("#rate");
  const cursor=$(".cursor"),progress=$(".chapters>span");
  const {sin,cos,PI}=Math;
  const rand=i=>(sin(i*741.43)*26352.47%1+1)%1;
  const count=innerWidth<700?1350:3400;
  const points=Array.from({length:count},(_,i)=>{
    const u=i%100/100,v=(i/100|0)/Math.ceil(count/100),a=i*2.399963,y=2*i/count-1;
    return {u,v,a,y,r:Math.sqrt(1-y*y),s:rand(i+23),n:rand(i+8)};
  });
  function resize(){
    width=innerWidth;height=innerHeight;
    const d=Math.min(devicePixelRatio,1.4);
    canvas.width=width*d;canvas.height=height*d;c.setTransform(d,0,0,d,0,0);
    dirty=true;scroll();
  }
  function scroll(){
    const pct=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const index=pct>.99?sections.length-1:Math.max(0,sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.38).length-1);
    if(index!==chapter || !stops[chapter].hasAttribute("aria-current")){
      stops[chapter].removeAttribute("aria-current");
      from=chapter;chapter=index;change=time;dirty=true;
      window.dispatchEvent(new CustomEvent("chapter",{detail:index}));
      stops[chapter].setAttribute("aria-current","location");
    }
    progress.textContent=Math.max(0,Math.round(pct*100)).toString().padStart(2,"0")+"%";
  }
  addEventListener("scroll",scroll,{passive:true});
  addEventListener("resize",resize);
  addEventListener("motionchange",()=>{dirty=true;start=performance.now();frames=0;rate.textContent=reduced?"Paused":"Live"});
  document.addEventListener("visibilitychange",()=>{start=performance.now();frames=0});
  start=performance.now();
  resize();
  rate.textContent=reduced?"Paused":"Live";
  document.addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse")return;
    px=e.clientX;py=e.clientY;
    if(!mouse){dx=px;dy=py;mouse=true}
    cursor.classList.add("visible");
    cursor.classList.toggle("target",!!e.target.closest("a,button,summary,canvas,[data-sphere]"));
  });
  document.documentElement.addEventListener("pointerleave",()=>{mouse=false;cursor.classList.remove("visible")});
  const colors=["#64e6ff","#b5adff","#65f7cb","#a68aff","#68f4db","#80c9ff","#64e6ff"];
  addEventListener("glworld",()=>{dirty=true;window.dispatchEvent(new CustomEvent("chapter",{detail:chapter}))});
  // One particle surface reshapes at chapter boundaries. Each function returns
  // viewport-relative x,y and depth, sharing a stable point index across morphs.
  function surface(k,p){
    const {u,v,a,y,r,n,s}=p, t=time*.28,rad=Math.min(height,width*.72);
    let x,z,b;
    switch(k){
      case 0:
        x=u*1.14-.07+v*.03;
        z=sin(6*x+t+v*2.3)*.11+cos(x*12-v*2+t)*.07;
        return [width*x,height*(.84-.34*x+z+(v-.5)*(.25+.1*sin(x*8+t))),.35+n*.65];
      case 1:
      case 4:
        b=a+t;z=sin(b)*r;
        return [width*.75+cos(b)*r*rad*.45,height*.51+y*rad*.45,.5+.5*z];
      case 2:
        x=u*1.3-.15;
        return [width*x,height*(.8-.62*v)+rad*(.08*sin(12*x+t+v*3)+.09*sin(7*v-t)),v];
      case 3:
        return [width*(.5+.6*cos(a+t)*(.4+n)),height*(.5+.53*sin(a+t)*(.4+n)),s];
      default:
        b=a+t;z=1+.33*cos(PI*6*v+time*.66);
        return [width*.76+rad*.38*cos(b)*z,height*.51+rad*.33*sin(b)*z*.68+rad*.19*sin(v*6*PI+time*.66),n];
    }
  }
  function render(){
    c.clearRect(0,0,width,height);
    const f=reduced?1:Math.min(1,(time-change)*.74),mix=f*f*(3-2*f);
    // The WebGL world draws the particle cloud when available; this 2D cloud is the fallback.
    if(!window.glWorld)for(const p of points){
      let [x,y,z]=surface(chapter,p);
      if(mix<1){
        const old=surface(from,p);x=old[0]+(x-old[0])*mix;y=old[1]+(y-old[1])*mix;
      }
      if(!reduced && mouse){
        x+=(dx/width-.5)*z*26;y+=(dy/height-.5)*z*22;
        const a=x-dx,b=y-dy,d=a*a+b*b;
        if(d<18000){const force=.86*(1-d/18000)**3;x+=a*force;y+=b*force}
      }
      const power=chapter===0?.72:chapter===5?.6:.27;
      c.globalAlpha=(.19+z*.68)*power*(x<width*.43?.32:1);
      c.fillStyle=p.s>.5?colors[chapter]:"#8883ff";
      const size=(.35+p.n*1.3)*(.7+z*.55);
      c.fillRect(x,y,size,size);
    }
    for(let i=0;i<165;i++){
      const p=points[i],x=p.s*width,y=((p.n+time*.004)%1)*height;
      c.globalAlpha=.22+.16*sin(time+p.a);c.fillStyle="#afffff";
      c.fillRect(x,y,1.6,1.6);
      if(i%11===0){c.fillRect(x-3,y,8,1);c.fillRect(x,y-3,1,8)}
    }
    c.globalAlpha=1;
  }
  function animate(now){
    requestAnimationFrame(animate);
    if(document.hidden || document.querySelector("dialog[open]")) { frames=0;start=now;return; }
    if(!reduced){
      frames++;
      if(now-start>700){
        rate.textContent=Math.round(frames*1000/(now-start))+" fps";start=now;frames=0;
      }
      if(mouse){
        dx+=(px-dx)*.24;dy+=(py-dy)*.24;
        cursor.style.translate=dx+"px "+dy+"px";
      }
      if(now-last<32&&!dirty)return;
      time+=Math.min(.09,(now-last)*.001);
    }else if(!dirty)return;
    last=now;dirty=false;
    angle.textContent=$("#stack").getAttribute("aria-valuenow").padStart(3,"0")+"°";
    render();
  }
  requestAnimationFrame(animate);
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(!e.isIntersecting)continue;
      if(!reduced)e.target.classList.add("arrive");
      observer.unobserve(e.target);
    }
  },{threshold:.09});
  $$(".section h2,.job,.stats,.pass-holder,.lab,.process li,.projects article,.recognition,.section .label").forEach(el=>observer.observe(el));
})();

