"use strict";
(()=>{
  // Orthographic renderer. Local horizontal (x,z) planes use the same projected
  // basis for their bevels, printed artwork, component pins and light paths.
  const canvas=$("#stack"), art=$(".art");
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
    const tx=document.createElement("canvas");tx.width=tx.height=1600;
    const c=tx.getContext("2d");c.scale(4,4);c.translate(200,200);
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
      // A machined plate: polished frame, dark gasket, then brushed gunmetal with a bevelled lip.
      rounded(c,-139,-139,278,278,22,"#050d1a",blend(c,-120,-100,118,122,silver),1.6);
      rounded(c,-135,-135,270,270,18,blend(c,-100,-130,110,122,metal));
      rounded(c,-130,-130,260,260,15,"#03070d");
      rounded(c,-127,-127,254,254,13,blend(c,-127,-127,127,127,["#8497a5","#5b6d7b","#74889a","#4a5b69","#647888","#3d4c59"]));
      c.save();c.beginPath();c.roundRect(-127,-127,254,254,13);c.clip();
      for(let i=0;i<620;i++){
        const y=random()*254-127, x=random()*300-170, w=60+random()*200;
        c.fillStyle=random()>.5?"#ffffff0b":"#00000012";c.fillRect(x,y,w,.35+random()*.5);
      }
      c.restore();
      rounded(c,-126,-126,252,252,12,null,"#dcebf566",1.4);
      // A milled groove frames the engraving: dark cut, bright lower lip.
      rounded(c,-113,-112,226,226,8,null,"#d6e6f088",1.1);
      rounded(c,-113,-113,226,226,8,null,"#0b141dd9",1.5);
      for(const x of [-101,101]) for(const y of [-101,101]){
        dot(c,x,y+.8,5.6,"#cfe0ea88");dot(c,x,y,5.4,"#0a1119");
        dot(c,x,y,4.3,blend(c,x-4,y-4,x+4,y+4,["#e8f3f8","#7f94a3","#46586a"]));
        c.fillStyle="#0a121b";c.beginPath();
        for(let k=0;k<6;k++)c.lineTo(x+cos(k*PI/3)*2,y+sin(k*PI/3)*2);
        c.fill();
      }
      // Soft contact shadow under the raised monogram.
      c.save();c.translate(0,-20);c.scale(2.5,2.5);c.translate(-33,-20);
      c.shadowColor="#02060be0";c.shadowBlur=26;c.shadowOffsetY=10;c.fillStyle="#1a2733";c.fill(logo);c.restore();
    }else {
      rounded(c,-104,-104,208,208,8,"#070b1b","#9479ff");
      for(let x=-95;x<96;x+=9)for(let z=-95;z<96;z+=9){
        c.fillStyle=random()<.25?"#ada3ff":"#56519b";c.fillRect(x,z,4,4);
      }
    }
    c.restore();return tx;
  }
  const artwork=[substrate(true),substrate(false)];
  // Twelve packages and the processor, as solid shapes, so they can stand up from the board.
  const chips=[], print=306/400; // artwork units to model units
  for(let side=0;side<4;side++)for(let n=0;n<3;n++)chips.push([side,-130+n*91,-170,72,32,3]);
  function parts(y,fill,stroke){
    for(const [side,x,z,w,h,r] of chips){
      plane(y);ctx.rotate(side*PI/2);
      rounded(ctx,x*print,z*print,w*print,h*print,r,fill,stroke,.7);
    }
    plane(y);rounded(ctx,-80,-80,160,160,7,fill,stroke,.7);
  }
  // Lettering is drawn live as vector outlines, so it stays sharp at every angle and screen size.
  // Cut into metal, the upper wall falls into shadow and the lower lip catches the light.
  let lettering=false;
  function engrave(y){
    // Fit the name to the milled frame, whatever font the visitor ends up with.
    ctx.font="700 26px Space, sans-serif";
    if("letterSpacing" in ctx)ctx.letterSpacing="2px";
    const fitted=Math.min(1.2,206/ctx.measureText("ARCHIT GUPTA").width);
    const passes=[[1.15,"#f1f9ffcc"],[.55,"#c3d6e2aa"],[-.6,"#02060ba6"],[0,"#070e16"]];
    ctx.textAlign="center";ctx.textBaseline="alphabetic";
    for(const [drop,colour] of passes){
      plane(y+drop);ctx.scale(print*fitted,print*fitted);
      ctx.fillStyle=colour;ctx.fillText("ARCHIT GUPTA",1,76/fitted);
    }
    if("letterSpacing" in ctx)ctx.letterSpacing="0px";
  }
  document.fonts?.load("700 26px Space").then(()=>{lettering=true;dirty=true},()=>{lettering=true});
  const gem=new Path2D("M12 36l8-13 4 13Z");
  // The monogram is a solid piece of polished metal sitting on the plate.
  function monogram(y){
    const at=lift=>{plane(y-lift);ctx.scale(print,print);ctx.translate(0,-20);ctx.scale(2.5,2.5);ctx.translate(-33,-20)};
    for(let j=0;j<6;j+=.8){
      at(j);ctx.fillStyle=j<1?"#0b141d":j<4.8?"#4f6474":"#8ea5b5";ctx.fill(logo);
    }
    at(6);
    const shift=sin(angle*1.7)*22;
    ctx.fillStyle=blend(ctx,shift-6,-4,60+shift,40,["#f7fdff","#b9ccd8","#ffffff","#9db2c1","#d5e4ec","#f4fbff","#a9bfcd"]);ctx.fill(logo);
    ctx.strokeStyle="#ffffffd9";ctx.lineWidth=.4;ctx.stroke(logo);
    ctx.fillStyle="#35e6d0";ctx.fill(gem);
    ctx.strokeStyle="#d5fff8";ctx.lineWidth=.3;ctx.stroke(gem);
  }
  let [top,base]=artwork, fitted=0;
  // The traces are thinner than a screen pixel. Shrinking them afresh every frame makes them
  // sparkle, so keep a copy that is already close to the size on screen.
  function fit(){
    const want=Math.min(1600,Math.ceil(328*scale*1.2/40)*40);
    if(want===fitted)return;
    fitted=want;
    [top,base]=artwork.map(from=>{
      let now=from;
      while(now.width>want){
        const size=Math.max(want,Math.ceil(now.width/2)), next=document.createElement("canvas");
        next.width=next.height=size;
        const c=next.getContext("2d");c.imageSmoothingQuality="high";c.drawImage(now,0,0,size,size);now=next;
      }
      return now;
    });
  }
  const flare=document.createElement("canvas");flare.width=flare.height=128;
  const light=flare.getContext("2d"), glow=light.createRadialGradient(64,64,0,64,64,64);
  for(const [p,c] of [[0,"#fff"],[.06,"#afffff"],[.22,"#2fe4ff8a"],[.5,"#118dff34"],[1,"#008dff00"]])glow.addColorStop(p,c);
  light.fillStyle=glow;light.fillRect(0,0,128,128);
  // Drawn by the graphics card where possible (hero-gl.js). The 2D drawing below is the fallback.
  const card=window.heroGL?.(canvas,{top,base,flare,logo,chips,changed:()=>{dirty=true}});
  const ctx=card?null:canvas.getContext("2d");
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
  const edges=[], webs=[[],[],[],[],[],[]];
  nodes.forEach((p,i)=>nodes.slice(0,i).forEach((q,j)=>{if(Math.hypot(...p.map((x,k)=>q[k]-x))<50)edges.push([i,j])}));
  edges.forEach((e,i)=>webs[i%6].push(e));
  const dust=Array.from({length:90},()=>[random()*2*PI,190+random()*100,random(),random()]);
  let active=-1,hover=-1,drag=null,angle=.61,turn=0,goal=0,spin=0,pitch=0,lean=0,sway=0,calm=1,px=0,py=0,tx=0,ty=0;
  let scrolled=scrollY;addEventListener("scroll",()=>{scrolled=scrollY},{passive:true});
  let clock=0,spread=0,focus=[0,0,0],inView=true,dirty=true,last=0,cost=0,relaxed=false,odd=false;
  function draw(){
    const w=canvas.width,h=canvas.height;
    scale=Math.min(w/630,h/540);X=w*.48;Y=h*.487+scale*(sin(clock*1.36)*5-6);
    cs=cos(angle);sn=sin(angle);tilt=.425+pitch+py*.065+cos(clock*.65)*.017;
    let a=-106-spread-focus[0]*12,b=0,d=100+spread+focus[2]*12;
    const callouts=place(a,b,d,wide/w);
    const degrees=Math.floor((angle*180/PI%360+360)%360);
    if(degrees!==shown)canvas.setAttribute("aria-valuenow",shown=degrees);
    if(card){
      card.draw({scale,X,Y,cs,sn,tilt,a,d,clock,angle,px,focus,nodes,edges,dust,callouts,ratio:w/wide});
      return;
    }
    fit();
    ctx.resetTransform();ctx.clearRect(0,0,w,h);
    ctx.imageSmoothingQuality="high";
    screen();
    for(const [u,r,o,s] of dust){
      const t=u+clock*.07;
      const rise=(o+clock*.04)%1;
      const [x,y]=xyz(sin(t)*r,(rise-.5)*315,cos(t)*r);
      ctx.globalAlpha=Math.min(1,sin(rise*PI)*2.5); // fade in and out instead of popping
      dot(ctx,x,y,.4+s*1.2,"#8ee6ff89");
      if(s>.85)bloom(x,y,13);
    }
    ctx.globalAlpha=1;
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
    for(let j=1;j<6;j+=1.2)parts(d-j,j<2?"#04060c":"#1a2130");
    parts(d-6,"#0b101b","#71859c");
    plane(d-6);
    rounded(ctx,-80,-80,160,160,7,"#0a0e20","#9b83ff",1.1);
    ctx.fillStyle="#6d67b8";
    ctx.beginPath();
    for(let x=-71.5;x<72;x+=11)for(let z=-71.5;z<72;z+=11)ctx.rect(x-2,z-2,4,4);
    ctx.fill();
    // Part marks and a pin-one dot on every package
    for(const [side,x,z] of chips){
      plane(d-6);ctx.rotate(side*PI/2);ctx.scale(print,print);
      ctx.fillStyle="#8fa3b8";ctx.fillRect(x+14,z+12,34,2.4);ctx.fillRect(x+14,z+18,22,2.4);
      dot(ctx,x+7,z+7,2,"#5e7186");
    }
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
      const lift=(clock*.4+i*.173)%1, y=start[1]-lift*(d-a-24);
      ctx.globalAlpha=Math.min(1,sin(lift*PI)*3);
      stroke([start[0],y],[start[0],y+6],"#b2fcff",1);
      if(i%3===0)bloom(start[0],y,13,33);
      ctx.globalAlpha=1;
    }
    slab(b+8,148,9,["#2f76a4","#999fff","#2b44ce","#74f9ff","#2d31ad","#85b2fc"],"#0a2457ab");
    edge(b+15,148,"#83aaff",2);
    edge(b+3,147,"#7effff",2.5);
    plane(b+2);
    rounded(ctx,-147,-147,294,294,18,"#0067b044");
    screen();
    const pts=nodes.map(([x,y,z],i)=>xyz(x,y+sin(clock*2+i)*6,z));
    ctx.lineWidth=1;ctx.strokeStyle="#78faff8a";
    for(const web of webs){
      ctx.beginPath();
      for(const [i,j] of web){ctx.moveTo(...pts[i]);ctx.lineTo(...pts[j])}
      ctx.stroke();
    }
    for(let i=0;i<pts.length;i++){
      const [x,y]=pts[i];dot(ctx,x,y,1.7,"#dbffff");
      if(i%3===0)bloom(x,y,17+sin(i+clock*1.5)*6);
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
    // Light rolls across the brushed plate as it turns.
    plane(a-.4);
    const roll=sin(angle*1.7)*120;
    rounded(ctx,-97,-97,194,194,10,blend(ctx,roll-130,-90,roll+130,90,["#fff0","#e6f4ff12","#f3faff52","#e6f4ff12","#fff0"]));
    if(lettering)engrave(a-.5);
    monogram(a);
    plane(a-1);
    const sweep=sin(clock*.52+px)*295;
    rounded(ctx,-153,-153,306,306,18,blend(ctx,sweep-108,-110,sweep+94,15,["#fff0","#b1f5ff08","#d4f5ff30","#fff0"]));
    screen();
    for(const [i,j] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
      if(sn*i+cs*j<-.2)continue;
      let p=xyz(i*147,a+16,j*147);
      bloom(...p,80,24);bloom(...p,150,3);
    }
    ctx.resetTransform();
    for(const {from,elbow,to,color,hot} of callouts){
      const unit=w/wide;
      stroke(from,elbow,color,.75*unit);stroke(elbow,to,color,.75*unit);
      dot(ctx,...from,(hot?4:2.3)*unit,color);
    }
  }
  // Each callout tracks the rightmost corner of its plane as it rotates.
  function place(a,b,d,ratio){
    return buttons.map((btn,i)=>{
      const r=[147,139,158][i],y=[a+6,b,d+9][i];
      const point=xyz(corner[0]*r,y,corner[1]*r);
      const anchorX=(X+scale*point[0])*ratio, anchorY=(Y+scale*point[1])*ratio;
      const bx=wide*.98-widths[i];
      const by=(Y+scale*(y+(i-1)*39))*ratio;
      btn.style.translate="0 "+by.toFixed(2)+"px"; // moved by the compositor: no page layout per frame
      const hot=active===i||hover===i, spot=(x,y)=>[x/ratio,y/ratio];
      return {hot,color:hot?"#ffffff":i===2?"#abaffb":"#7bffee",
        from:spot(anchorX,anchorY),elbow:spot(Math.max(anchorX+6,bx-22),by),to:spot(bx+3,by)};
    });
  }
  // Sizes are remembered, because reading them during a frame makes the browser lay the page out again.
  let wide=canvas.clientWidth, widths=buttons.map(b=>b.offsetWidth), shown="";
  buttons.forEach(b=>{b.style.top=0});
  const sizes=new ResizeObserver(()=>{widths=buttons.map(b=>b.offsetWidth);dirty=true});
  buttons.forEach(b=>sizes.observe(b));
  // The callouts hold the rightmost corner. When that changes, they slide along the edge to the next one.
  const corner=[1,-1];
  function follow(k){
    corner[0]+=((cos(angle)>0?1:-1)-corner[0])*k;
    corner[1]+=((sin(angle)>0?-1:1)-corner[1])*k;
  }
  function frame(now){
    requestAnimationFrame(frame);
    if(document.hidden || document.querySelector("dialog[open]") || !inView || (reduced && !dirty) || now-last<6)return;
    // Automatic motion runs at the screen’s own rate, like dragging. Slower devices get an even half rate.
    odd=!odd;
    const turning=drag!=null||Math.abs(spin)>.08;
    window.modelTurning=turning; // the backdrop pauses, so the turn gets the whole frame
    if(relaxed && odd && !dirty && !turning)return;
    const dt=Math.min((now-last)/1000,.06), ease=k=>1-Math.pow(1-k,dt*60);last=now;
    if(!reduced){
      clock+=dt;
      px+=(tx-px)*ease(.045);py+=(ty-py)*ease(.045);
      // In the hand, the model glides to where the pointer has taken it. Let go and it coasts.
      const near=1-Math.exp(-dt*20);
      if(drag!=null){
        const step=(goal-turn)*near;turn+=step;
        spin+=(clamp(step/dt,-5,5)-spin)*(1-Math.exp(-dt*16));
      }else{
        turn+=spin*dt;spin*=Math.exp(-dt*2.4);goal=turn;
        lean*=Math.exp(-dt*1.1);
      }
      pitch+=(lean-pitch)*near;
      // The idle sway fades out while the model is being turned and eases back in afterwards.
      calm+=((turning?0:1)-calm)*(1-Math.exp(-dt*(turning?9:.9)));
      sway+=dt*calm;
    }else{px=py=pitch=lean=spin=0;turn=goal}
    focus=focus.map((f,i)=>f+((i===hover||i===active?1:0)-f)*(reduced?1:ease(.1)));
    const progress=reduced?0:clamp(scrolled/innerHeight);
    spread+=((hover>=0||active>=0||drag!=null?9:0)+progress*24-spread)*(reduced?1:ease(.09));
    angle=.61+turn+sin(sway*.52)*.23-px*.22+progress*1.7;
    follow(reduced?1:ease(.16));
    const began=performance.now();
    draw();dirty=false;
    cost+=(performance.now()-began-cost)*.05;
    relaxed=cost>(relaxed?7:11);
  }
  new ResizeObserver(()=>{
    // Changing a canvas backing size clears it. Paint the same frame
    // synchronously, even if the page is paused or switching breakpoints.
    const d=Math.min(innerWidth < 900 ? 1.5 : 2,devicePixelRatio||1);
    wide=canvas.clientWidth;
    const w=Math.round(wide*d), h=Math.round(canvas.clientHeight*d);
    if(!w || !h || (canvas.width===w && canvas.height===h))return;
    canvas.width=w;canvas.height=h;
    if(art.getBoundingClientRect().bottom > 0) draw();
    dirty=true;
  }).observe(canvas);
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;dirty=true}).observe(art);
  window.addEventListener("motionchange",()=>{dirty=true;spin=0;goal=turn});
  window.addEventListener("pointermove",e=>{
    if(drag==null && e.pointerType==="mouse"){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}
  });
  canvas.onpointerdown=e=>{
    if(drag!=null||e.button>0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};goal=turn;canvas.setPointerCapture(e.pointerId);dirty=true;
  };
  // Followed on the window: the drag lasts until the button or finger is lifted, wherever that happens.
  window.addEventListener("pointermove",e=>{
    if(drag?.id!==e.pointerId)return;
    if(!e.buttons){drag=null;return} // let go outside the window
    // Pull right and the near face moves right. No movement is dropped, however quick the drag.
    goal-=(e.clientX-drag.x)*5.5/Math.max(420,canvas.clientWidth);
    lean=clamp(lean+(e.clientY-drag.y)*.0011,-.16,.2);
    drag.x=e.clientX;drag.y=e.clientY;dirty=true;
  });
  for(const end of ["pointerup","pointercancel"])window.addEventListener(end,e=>{if(drag?.id===e.pointerId)drag=null});
  canvas.onkeydown=e=>{
    if(e.key==="Home"){goal=turn=spin=0}
    else if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))spin=0,turn+=.21*(/Left|Down/.test(e.key)?1:-1),goal=turn;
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

