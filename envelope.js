(() => {
  const intro = document.getElementById('intro');
  const stage = intro.querySelector('.stage');
  const spring=stage.querySelector('.spring');
  for(let i=0;i<27;i++){
    const petal=document.createElement('span');
    petal.className='petal';
    const duration=12+(i*13%19)*.46;
    petal.style.setProperty('--x',(4+(i*37%93))+'%');
    petal.style.setProperty('--size',(10+(i*7%13))+'px');
    petal.style.setProperty('--duration',duration+'s');
    petal.style.setProperty('--delay',(-duration*((i*17%27)/27))+'s');
    spring.append(petal);
  }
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
  const frame = stage.querySelector('.mail-frame');
  const wax = frame.querySelector('.wax');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let previous, pending=false;
  function render(p){
    const height=stage.clientHeight;
    const rect=frame.getBoundingClientRect();
    const gap = (height-rect.height)/2;
    // Lift one edge before releasing the seal from the flap.
    const peel = ease(p/.105);
    const fall = Math.min(1,Math.max(0,(p-.105)/.17));
    const tilt = peel*(1-ease(fall));
    wax.style.transform = [
      "translate(-50%,-50%)",
      "translate("+(fall*142)+"%,"+(fall*fall*215-fall*64-peel*7)+"%)",
      "perspective(420px)",
      "rotate("+(-6-9*peel+65*fall)+"deg)",
      "rotateX("+(tilt*24-fall*48)+"deg)",
      "rotateY("+(-tilt*31)+"deg)",
      "scale("+(1+peel*.14-fall*.2)+")"
    ].join(" ");
    wax.style.filter = "drop-shadow(1px "+(5+peel*9)+"px "+(4+peel*5)+"px #562c2560)";
    wax.style.opacity = 1-ease((fall-.45)/.55);
    const angle = 180*ease((p-.125)/.245);
    const pull = ease((p-.26)/.48);
    const expand = ease((p-.68)/.32);
    const drop = (height-gap+rect.height*.6+30)*ease((p-.28)/.65);
    const zoom = 1-(1-.88*rect.width/stage.clientWidth)*(1-expand);
    // Card motion is relative to the screen. Cancel the envelope's translation.
    const top = (gap+rect.height*.12)*(1-pull)+height*.09*pull*(1-expand);
    const offset = top-gap-drop;
    const crop = Math.max(0,height-(rect.height-offset)/zoom);
    const style = stage.style;
    style.setProperty('--hint',1-ease(p/.16));
    style.setProperty('--spring',1-ease((p-.35)/.41));
    frame.classList.toggle('unsealed',angle>=90);
    style.setProperty('--turn',angle+'deg');
    style.setProperty('--fade',1-ease((p-.27)/.25));
    style.setProperty('--drop',drop+'px');
    style.setProperty('--offset',offset+'px');
    style.setProperty('--zoom',zoom);
    style.setProperty('--crop',crop+'px');
    const open = p >= .72;
    if(open !== stage.hasAttribute('data-open')){
      stage.toggleAttribute('data-open',open);
      stage.dispatchEvent(new Event('coverchange'));
    }
  }
  function update(){
    pending=false;
    const distance=intro.offsetHeight-stage.offsetHeight;
    const travel=reduced.matches || distance<=0 ? 1 :
      Math.max(0,Math.min(1,-intro.getBoundingClientRect().top/distance));
    // Reserve the last third of the gesture for gently expanding the open card.
    const p=travel<.68 ? travel*.78/.68 : .78+(travel-.68)*.22/.32;
    if(previous===p) return;
    previous=p;
    render(p);
  }
  function schedule(){
    if(!pending){pending=true;requestAnimationFrame(update)}
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  reduced.addEventListener('change',schedule);
  new ResizeObserver(()=>{previous=undefined;schedule()}).observe(stage);
  update();
})();