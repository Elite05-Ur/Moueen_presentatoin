(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced)return;
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2000';
  document.body.append(canvas);
  const ctx=canvas.getContext('2d'),colors=['#55b8ff','#ffcc59','#ff7c9e','#8be5b5','#c59dff'];
  let pieces=[],frame=null,last=0;
  function resize(){const d=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);}
  addEventListener('resize',resize);resize();
  function burst(x,y,n=34){
    for(let i=0;i<n;i++)pieces.push({x,y,vx:(Math.random()-.5)*420,vy:-80-Math.random()*340,age:0,life:1+Math.random(),angle:Math.random()*6,spin:(Math.random()-.5)*9,color:colors[i%colors.length],size:4+Math.random()*5});
    pieces=pieces.slice(-1200);
    if(!frame){last=performance.now();frame=requestAnimationFrame(draw);}
  }
  function draw(now){
    const dt=Math.min((now-last)/1000,.04);last=now;ctx.clearRect(0,0,innerWidth,innerHeight);
    pieces=pieces.filter(p=>p.age<p.life);
    for(const p of pieces){p.age+=dt;p.vy+=460*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;ctx.save();ctx.globalAlpha=Math.min(1,(p.life-p.age)*2);ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle=p.color;ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*.55);ctx.restore();}
    frame=pieces.length?requestAnimationFrame(draw):null;
  }
  function celebrate(big=false){
    const waves=big?4:2;
    for(let i=0;i<waves;i++)setTimeout(()=>{
      burst(innerWidth*.15,innerHeight*.7,big?150:100);
      burst(innerWidth*.85,innerHeight*.7,big?150:100);
      if(big)burst(innerWidth*.5,innerHeight*.5,90);
    },i*400);
  }
  let celebrationLoop=null;
  window.coffeeConfetti=()=>{
    if(celebrationLoop)return;
    celebrate(true);
    celebrationLoop=setInterval(()=>{
      if(!document.hidden)celebrate(true);
    },1800);
  };
  window.stopCoffeeConfetti=()=>{clearInterval(celebrationLoop);celebrationLoop=null;};
  addEventListener('pagehide',()=>window.stopCoffeeConfetti());
  const pages=[...document.querySelectorAll('.pg')];
  let previous=null;
  function checkSlide(){
    const current=pages.find(p=>p.classList.contains('act'));
    if(!current||current===previous)return;
    previous=current;
    if(document.getElementById('coffee-intro'))return;
    const index=pages.indexOf(current);
    if(index===0)celebrate(true);
    else if(index===pages.length-1)celebrate(true);
  }
  const observer=new MutationObserver(checkSlide);
  pages.forEach(page=>observer.observe(page,{attributes:true,attributeFilter:['class']}));
  addEventListener('presentation:intro-ended',()=>celebrate(true));
  checkSlide();
})();
