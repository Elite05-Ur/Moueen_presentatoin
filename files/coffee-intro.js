(() => {
  const intro=document.getElementById('coffee-intro');
  if(!intro)return;
  const deck=document.querySelector('.deck');
  deck.inert=true;
  let started=false;
  function begin(){
    if(started)return;started=true;
    intro.classList.add('leaving');
    setTimeout(()=>{intro.remove();deck.inert=false;dispatchEvent(new Event('presentation:intro-ended'));},600);
  }
  const video=intro.querySelector('video'),button=document.getElementById('coffee-play');
  function speed(){if(Number.isFinite(video.duration))video.playbackRate=Math.min(16,Math.max(.25,video.duration/3.4));}
  video.addEventListener('loadedmetadata',speed);if(video.readyState>=1)speed();
  video.addEventListener('ended',begin,{once:true});video.addEventListener('error',begin,{once:true});
  function play(){video.play().then(()=>{button.hidden=true;}).catch(()=>{button.hidden=false;});}
  button.onclick=play;play();
})();
