"use strict";
(()=>{
  // Orthographic renderer. Local horizontal (x,z) planes use the same projected
  // basis for their bevels, printed artwork, component pins and light paths.
  const canvas=$("#stack"), ctx=canvas.getContext("2d"), art=$(".art");
  const buttons=$$(".layer"), info=$("#explanation");
  const layers=[
    ["Product","I start with a person and a decision. For a student housing advisor, that decision is who to call first and why.","Explore University Living","#intent"],
    ["Artificial intelligence","Can two photos tell a crew whether a pothole was fixed? I use computer vision to align the photos and compare the damage.","Explore road inspection","#road"],
    ["Backend engineering","Two clicks on Submit should still produce one exam score. I use PostgreSQL locks to coordinate requests arriving at the same time.","Explore the assessment engine","#exam"]
  ];
  const {sin,cos,PI}=Math;
  let seed=107;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
  function rounded(c,x,y,w,h,r,fill,stroke,weight=1){
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
  }
  function dot(c,x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();
  }
  function blend(c,x,y,u,v,colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  const metal=["#294255","#668297","#eeffff","#405263","#0e1b28","#293849","#afbad6","#566077","#132333"];
  const silver=["#edfaff","#86aabc","#f5ffff","#a0bdd2","#667e9c","#eafcff","#e2fbff"];
  const logo=new Path2D("M0 36 18 2h9l10 34h-9l-6.5-23L10 36zm60-24Q56 9 51 10a10 10 0 0 0 1 20q4 0 6-2v-5h-8v-7h16v16q-6 6-15 6a18 18 0 0 1 0-36q9-1 14 4Z");
  // Bake the tiny PCB traces into textures once, independent of frame rate.
  function substrate(lid){
    const tx=document.createElement("canvas");tx.width=tx.height=1200;
    const c=tx.getContext("2d");c.scale(3,3);c.translate(200,200);
    rounded(c,-200,-200,400,400,22,blend(c,-110,-210,90,200,lid?
      ["#7795ac","#203647","#122033","#26364c","#0b1424","#2a425a"]:["#223748","#06202b","#0f1937","#272548","#05101a"]));
    c.save();c.clip();
    for(let i=0;i<19000;i++){
      c.fillStyle=random()>.5?"#d8faff15":"#0002";c.fillRect(random()*400-200,random()*400-200,.6,.7);
    }
    for(let side=0;side<4;side++){
      c.rotate(PI/2);
      for(let t=0;t<68;t++){
        const x=t*5.2-175,y=-(148+random()*42),u=x*.73;
        const end=-70-random()*27;
        c.strokeStyle=random()<.1?"#80fffcc0":lid?"#80c3d550":"#71ced395";
        c.lineWidth=random()*.7+.35;
        c.beginPath();c.moveTo(x,y);c.lineTo(x,y+6);c.lineTo(u,y+6+Math.abs(x-u));c.lineTo(u,end);c.stroke();
        dot(c,x,y,1,c.strokeStyle);
        if(t%8===2)dot(c,x,y,1.6,random()<.6?"#99fff9":"#c1a368");
      }
      for(let n=0;n<3;n++){
        let x=-130+n*91;
        for(let j=0;j<15;j++) {
          c.fillStyle=lid?"#9eb6cb":"#d9bb86";c.fillRect(x+j*5,-191,2.9,7);
        }
        if(!lid){
          rounded(c,x,-170,72,32,3,"#05080f","#708398");
          for(let j=0;j<25;j++){
            c.fillStyle="#b5cedd";c.fillRect(x+1+j*2.8,-137,1.1,6);
          }
          c.font="6px monospace";c.fillStyle="#abaabb";c.fillText("AG · 0"+n,x+10,-151);
        }
      }
      for(let n=0;n<9;n++)rounded(c,-143+34*n,-179,16,3,1,n<3?"#88ffec":"#b5bfd3");
      dot(c,-173,-173,10,"#05111b");dot(c,-173,-173,7,blend(c,-178,-178,-168,-168,metal));
      dot(c,-173,-173,4,"#0a1022");
    }
    if(lid){
      rounded(c,-139,-139,278,278,22,"#050d1a",blend(c,-120,-100,118,122,silver),1.6);
      rounded(c,-135,-135,270,270,18,blend(c,-100,-130,110,122,metal));
      rounded(c,-129,-129,258,258,14,blend(c,-182,76,136,-100,["#05121f","#1c3649","#293e52","#0a1627","#090e19","#315261"]),"#0d1b25",2.4);
      rounded(c,-121,-121,242,242,10,null,"#8effff6b",.8);
      for(let i=-100;i<110;i+=3){
        c.fillStyle="#fff1";c.fillRect(i,-112,.55,224);
      }
      c.save();c.scale(2.78,2.78);c.translate(-33,-21);
      c.shadowColor="#030710";c.shadowBlur=16;c.shadowOffsetY=13;
      c.fillStyle="#091725";c.fill(logo);
      c.shadowBlur=c.shadowOffsetY=0;
      c.fillStyle=blend(c,0,0,65,35,silver);c.fill(logo);
      c.strokeStyle="#f6ffff";c.lineWidth=.45;c.stroke(logo);
      c.shadowColor="#37fdec";c.shadowBlur=25;c.fillStyle="#6cfff7";c.fill(new Path2D("M12 36l8-13 4 13Z"));c.restore();
      c.fillStyle="#bcdde4";c.font="600 10px monospace";c.textAlign="center";
      c.fillText("A R C H I T   /   G U P T A",0,84);
      for(const x of [-101,101]) for(const y of [-101,101]) dot(c,x,y,2,"#cbefff");
    }else {
      rounded(c,-104,-104,208,208,8,"#070b1b","#9479ff");
      for(let x=-95;x<96;x+=9)for(let z=-95;z<96;z+=9){
        c.fillStyle=random()<.25?"#ada3ff":"#56519b";c.fillRect(x,z,4,4);
      }
    }
    c.restore();return tx;
  }
  const top=substrate(true), base=substrate(false);
  const flare=document.createElement("canvas");flare.width=flare.height=128;
  const light=flare.getContext("2d"), glow=light.createRadialGradient(64,64,0,64,64,64);
  for(const [p,c] of [[0,"#fff"],[.06,"#afffff"],[.22,"#2fe4ff8a"],[.5,"#118dff34"],[1,"#008dff00"]])glow.addColorStop(p,c);
  light.fillStyle=glow;light.fillRect(0,0,128,128);
  let scale,X,Y,cs,sn,tilt;
  const xyz=(x,y,z)=>[cs*x-sn*z,y+tilt*(sn*x+cs*z)];
  function plane(y){
    ctx.setTransform(scale*cs,scale*sn*tilt,-scale*sn,scale*cs*tilt,X,Y+y*scale);
  }
  const screen=()=>ctx.setTransform(scale,0,0,scale,X,Y);
  function bloom(x,y,w,h=w){
    ctx.globalCompositeOperation="lighter";
    ctx.drawImage(flare,x-w/2,y-h/2,w,h);ctx.globalCompositeOperation="source-over";
  }
  function stroke(a,b,color,w=1){
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
  }
  function edge(y,r,col,width=1.3){
    plane(y);rounded(ctx,-r,-r,r*2,r*2,19,null,col,width);
  }
  // Each rounded slab is swept vertically, using moving screen-space specular bands.
  function slab(y,r,h,colors,surface){
    screen();
    const rim=blend(ctx,-r*1.4,0,r*1.4,0,colors);
    for(let j=h;j>0;j-=1.4){
      plane(y+j);
      ctx.beginPath();ctx.roundRect(-r,-r,r*2,r*2,19);
      screen();ctx.lineWidth=2.2;ctx.strokeStyle=rim;ctx.stroke();
    }
    plane(y);
    if(typeof surface==="string")rounded(ctx,-r,-r,r*2,r*2,19,surface);
    else ctx.drawImage(surface,-r,-r,r*2,r*2);
    edge(y,r,"#c1eeffca");edge(y+h,r,"#7486aad0",.9);
  }
  function pins(y,r,n){
    for(let j=0;j<4;j++){
      plane(y);ctx.rotate(j*PI/2);
      if(sn*(j%2?-1:0)+cs*(j%2?0:1)>0 ? j>1:j<2)continue;
      for(let i=0;i<n;i++){
        const x=(i/(n-1)-.5)*(r*2-55);
        ctx.fillStyle=i%8<2?"#fff1ba":"#8497af";
        ctx.fillRect(x,r-3,2,8);
      }
    }
  }
  const nodes=Array.from({length:105},()=>[random()*232-116,random()*43-24,random()*232-116]);
  const edges=[];
  nodes.forEach((p,i)=>nodes.slice(0,i).forEach((q,j)=>{if(Math.hypot(...p.map((x,k)=>q[k]-x))<50)edges.push([i,j])}));
  const dust=Array.from({length:90},()=>[random()*2*PI,190+random()*100,random(),random()]);
  let active=-1,hover=-1,drag,angle=.61,turn=0,velocity=0,px=0,py=0,tx=0,ty=0;
  let clock=0,spread=0,focus=[0,0,0],inView=true,dirty=true,last=0;
  function draw(){
    const w=canvas.width,h=canvas.height;
    scale=Math.min(w/630,h/540);X=w*.48;Y=h*.487+scale*(sin(clock*1.36)*5-6);
    ctx.resetTransform();ctx.clearRect(0,0,w,h);
    cs=cos(angle);sn=sin(angle);tilt=.425+py*.065+cos(clock*.65)*.017;
    let a=-106-spread-focus[0]*12,b=0,d=100+spread+focus[2]*12;
    screen();
    for(const [u,r,o,s] of dust){
      const t=u+clock*.07;
      const [x,y]=xyz(sin(t)*r,((o+clock*.04)%1-.5)*315,cos(t)*r);
      dot(ctx,x,y,.4+s*1.2,"#8ee6ff89");
      if(s>.85)bloom(x,y,13);
    }
    // Below the processor, a faint set of alignment and rotation marks.
    plane(d+48);
    for(let i=0;i<3;i++){
      ctx.beginPath();ctx.arc(0,0,225+9*i,0,2*PI);
      ctx.strokeStyle=["#56dcf644","#86a5ff65","#6ee5ff26"][i];
      ctx.lineWidth=i===1?6:1;
      if(i===1)ctx.setLineDash([1,6]);ctx.stroke();ctx.setLineDash([]);
    }
    for(let i=0;i<3;i++){
      ctx.beginPath();ctx.arc(0,0,245,clock*.28+i*2.1,clock*.28+i*2.1+.62);
      ctx.strokeStyle="#92bfff";ctx.lineWidth=1.7;ctx.stroke();
    }
    screen();bloom(0,d+44,425,52);
    slab(d+25,157,8,metal,"#050821");
    edge(d+23,160,"#938aff",3);
    slab(d+3,166,16,["#191a42","#8986dc","#171738","#0c1325","#626780","#1b1537","#afb8f4"],"#201843");
    pins(d+12,166,54);
    slab(d,164,4,metal,base);
    edge(d-2,160,"#acaaff");
    screen();
    for(const sign of [-1,1])for(const j of [-1,1]){
      const [x,y]=xyz(140*sign,d-2,140*j);
      bloom(x,y,36,18);
    }
    // Light paths carry data between all three levels.
    for(let i=0;i<48;i++){
      const side=i%4,n=(Math.floor(i/4)-5.5)*24;
      const x=[n,136,n,-136][side],z=[136,n,-136,n][side];
      const start=xyz(x,d,z),end=xyz(x,a+24,z);
      stroke(start,end,i%3?"#8a89ff38":"#63ffff80",i%3?.6:1);
      const y=start[1]-((clock*.4+i*.173)%1)*(d-a-24);
      stroke([start[0],y],[start[0],y+6],"#b2fcff",1);
      if(i%3===0)bloom(start[0],y,13,33);
    }
    slab(b+8,148,9,["#2f76a4","#999fff","#2b44ce","#74f9ff","#2d31ad","#85b2fc"],"#0a2457ab");
    edge(b+15,148,"#83aaff",2);
    edge(b+3,147,"#7effff",2.5);
    plane(b+2);
    rounded(ctx,-147,-147,294,294,18,"#0067b044");
    screen();
    const pts=nodes.map(([x,y,z],i)=>xyz(x,y+sin(clock*2+i)*6,z));
    for(const [i,j] of edges)stroke(pts[i],pts[j],"#78faff8a",1);
    for(let i=0;i<pts.length;i++){
      const [x,y]=pts[i];dot(ctx,x,y,1.7,"#dbffff");
      if(i%3===0)bloom(x,y,16+sin(i+clock*3)*10);
    }
    bloom(0,-3,330+focus[1]*100,128);
    edge(b-18,147,"#8af9ff8c",1.4);
    for(const i of [-1,1])for(const j of [-1,1]){
      const p=xyz(141*i,b+6,141*j);bloom(...p,76,32);bloom(...p,118,4);
    }
    edge(a+36,146,"#5ffaff9a",2);
    slab(a+18,152,11,["#18657a","#396275","#0a3348","#419db6","#0a263f","#4dcbda"],"#052935");
    pins(a+23,152,53);
    edge(a+17,152,"#4affee",4);
    edge(a+15,152,"#efffff",1);
    slab(a+7,156,6,metal,"#162736");
    slab(a,153,7,metal,top);
    plane(a-1);
    const sweep=sin(clock*.52+px)*295;
    rounded(ctx,-153,-153,306,306,18,blend(ctx,sweep-108,-110,sweep+94,15,["#fff0","#b1f5ff08","#d4f5ff30","#fff0"]));
    screen();
    for(const [i,j] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
      if(sn*i+cs*j<-.2)continue;
      let p=xyz(i*147,a+16,j*147);
      bloom(...p,80,24);bloom(...p,150,3);
    }
    // Each callout tracks the rightmost corner of its plane as it rotates.
    const ratio=canvas.clientWidth/w;
    buttons.forEach((btn,i)=>{
      const r=[147,139,158][i],y=[a+6,b,d+9][i];
      const point=xyz(cs>0?r:-r,y,sn>0?-r:r);
      const anchorX=(X+scale*point[0])*ratio, anchorY=(Y+scale*point[1])*ratio;
      const bw=btn.offsetWidth, bx=canvas.clientWidth*.98-bw;
      const by=(Y+scale*(y+(i-1)*39))*ratio;
      btn.style.top=by+"px";
      const hot=active===i||hover===i;
      ctx.resetTransform();ctx.scale(1/ratio,1/ratio);
      const end=[bx+3,by], elbow=[Math.max(anchorX+6,bx-22),by];
      const col=hot?"#fff":i===2?"#abaffb":"#7bffee";
      stroke([anchorX,anchorY],elbow,col,.75);stroke(elbow,end,col,.75);
      dot(ctx,anchorX,anchorY,hot?4:2.3,col);
    });
    canvas.setAttribute("aria-valuenow",Math.floor((angle*180/PI%360+360)%360));
  }
  function frame(now){
    requestAnimationFrame(frame);
    if(document.hidden || document.querySelector("dialog[open]") || !inView || (reduced && !dirty) || (!dirty && now-last<25))return;
    const dt=Math.min((now-last)/1000,.06);last=now;
    if(!reduced){
      clock+=dt;
      px+=(tx-px)*.06;py+=(ty-py)*.06;
      if(!drag){turn+=velocity;velocity*=.93}
    }else px=py=0;
    focus=focus.map((f,i)=>f+((i===hover||i===active?1:0)-f)*(reduced?1:.14));
    const progress=reduced?0:clamp(scrollY/innerHeight);
    spread+=((hover>=0||active>=0||drag?9:0)+progress*24-spread)*(reduced?1:.12);
    angle=.61+turn+sin(clock*.52)*.23+px*.22+progress*1.7;
    draw();dirty=false;
  }
  new ResizeObserver(()=>{
    // Changing a canvas backing size clears it. Paint the same frame
    // synchronously, even if the page is paused or switching breakpoints.
    const d=Math.min(innerWidth < 900 ? 1.5 : 2,devicePixelRatio||1);
    const w=Math.round(canvas.clientWidth*d), h=Math.round(canvas.clientHeight*d);
    if(!w || !h || (canvas.width===w && canvas.height===h))return;
    canvas.width=w;canvas.height=h;
    if(art.getBoundingClientRect().bottom > 0) draw();
    dirty=true;
  }).observe(canvas);
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;dirty=true}).observe(art);
  window.addEventListener("motionchange",()=>{dirty=true;velocity=0});
  window.addEventListener("pointermove",e=>{
    if(!drag && e.pointerType==="mouse"){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}
  });
  canvas.onpointerdown=e=>{drag=e.clientX;velocity=0;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(drag==null)return;
    velocity=clamp((e.clientX-drag)*.011,-.13,.13);turn+=velocity;drag=e.clientX;dirty=true;
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    if(e.key==="Home")turn=0;
    else if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))turn+=.21*(/Left|Down/.test(e.key)?-1:1);
    else return;
    e.preventDefault();dirty=true;
  };
  function choose(i){
    active=i;dirty=true;info.hidden=i<0;
    buttons.forEach((b,j)=>b.setAttribute("aria-expanded",i===j));
    if(i<0)return;
    const [name,copy,action,id]=layers[i];
    info.querySelector("strong").textContent=name;
    info.querySelector("p").textContent=copy;
    const link=info.querySelector("a");link.textContent=action+" ↗";link.href=id;
    link.onclick=e=>{e.preventDefault();study($(id+" a"))};
  }
  buttons.forEach((b,i)=>{
    b.onpointerenter=b.onfocus=()=>{hover=i;dirty=true};
    b.onpointerleave=b.onblur=()=>{hover=-1;dirty=true};
    b.onclick=()=>choose(active===i?-1:i);
  });
  function close(){buttons[active]?.focus({preventScroll:true});choose(-1)}
  info.querySelector("button").onclick=close;
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active>=0&&!$("dialog[open]"))close()});
  document.addEventListener("click",e=>{if(active>=0&&!e.target.closest(".layer,#explanation,dialog"))choose(-1)});
  requestAnimationFrame(frame);
})();

