(() => {
  const intro = document.getElementById('intro');
  const stage = intro.querySelector('.stage');
  const details = {
    groomParents:wedding.groomParents, brideParents:wedding.brideParents,
    son:wedding.groom, daughter:wedding.bride
  };
  for(const [id,value] of Object.entries(details)) document.getElementById(id).textContent = value;
  const caption = document.getElementById('coverCaption');
  caption.textContent = wedding.coverCaption;
  function fitCaption(){
    caption.style.fontSize = '';
    const available = caption.clientWidth;
    if (available && caption.scrollWidth > available) {
      const size = parseFloat(getComputedStyle(caption).fontSize);
      caption.style.fontSize = (size * (available - 3) / caption.scrollWidth) + 'px';
    }
  }
  new ResizeObserver(fitCaption).observe(stage);
  document.fonts.ready.then(fitCaption);
  if(wedding.coverPhoto){
    const photo = new Image();
    photo.alt = wedding.groom + ' & ' + wedding.bride;
    photo.onload = () => {
      const area = stage.querySelector('.print');
      area.append(photo);
      area.classList.remove('photo-slot');
    };
    photo.src = wedding.coverPhoto;
  }
  const ease = x => {
    const t = Math.min(1, Math.max(0,x));
    return t*t*(3-2*t);
  };
  let last, pending = false;
  function update(){
    pending = false;
    const distance = intro.offsetHeight - stage.offsetHeight;
    const p = distance > 0 ? Math.min(1,Math.max(0,-intro.getBoundingClientRect().top/distance)) : 0;
    if(p === last) return;
    if ((p >= .32) !== stage.hasAttribute('data-open')) {
      stage.toggleAttribute('data-open',p >= .32);
      stage.dispatchEvent(new Event('coverchange'));
    }
    last = p;
    const reveal = ease((p-.18)/.4);
    const exit = ease((p-.59)/.41);
    const style = stage.style;
    style.setProperty('--closed',1-ease((p-.15)/.46));
    style.setProperty('--turn', (104*ease(p/.34))+'deg');
    style.setProperty('--fade', 1-ease(p/.18));
    style.setProperty('--drop', (20*reveal+85*exit)+'%');
    style.setProperty('--rise', (25-21*reveal-4*exit)+'%');
    style.setProperty('--zoom', .84+.16*exit);
  }
  function schedule(){
    if(!pending){pending=true;requestAnimationFrame(update)}
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('pageshow',schedule);
  update();
})();

