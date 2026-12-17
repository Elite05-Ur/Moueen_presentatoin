(() => {
  const overlay=document.getElementById('intro');
  if(!overlay)return;
  const video=document.getElementById('intro-video'),deck=document.querySelector('.deck');
  const start=document.getElementById('intro-start'),sound=document.getElementById('intro-sound');
  let clip=0,finished=false;
  // Fit each complete clip into 2.25 seconds; the final fade takes 0.5s.
  function speedUp(){
    if(Number.isFinite(video.duration)&&video.duration>0)
      video.playbackRate=Math.min(16,Math.max(.25,video.duration/2.25));
  }
  video.addEventListener('loadedmetadata',speedUp);
  speedUp();
  deck.inert=true;deck.setAttribute('aria-hidden','true');
  // Warm the second local clip while the screen video plays.
  const preload=document.createElement('link');preload.rel='preload';preload.as='video';preload.href='./files/assets/intro-cat.mp4';document.head.append(preload);
  function finish(){
    if(finished)return;finished=true;video.pause();overlay.classList.add('leaving');
    deck.inert=false;deck.removeAttribute('aria-hidden');
    setTimeout(()=>{overlay.remove();deck.querySelector('a,button')?.focus({preventScroll:true});},500);
    removeEventListener('keydown',keyboard,true);
  }
  function play(){video.play().then(()=>{start.hidden=true;}).catch(()=>{start.hidden=false;});}
  video.addEventListener('ended',()=>{
    if(clip===0){clip=1;video.src='./files/assets/intro-cat.mp4';video.setAttribute('aria-label','Cat animation: Let’s begin');document.getElementById('intro-step').textContent='2 / 2 · Let’s begin!';play();}
    else finish();
  });
  video.addEventListener('error',finish);
  start.onclick=play;
  sound.onclick=()=>{video.muted=!video.muted;sound.textContent=video.muted?'Sound on':'Mute';};
  document.getElementById('intro-skip').onclick=finish;
  function keyboard(e){
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish();}
    else if(['ArrowRight','ArrowLeft'].includes(e.key))e.stopImmediatePropagation();
  }
  addEventListener('keydown',keyboard,true);
  play();
})();
