(() => {
  const book = document.getElementById('letters');
  const stack = book.querySelector('.stack');
  const sheets = [...stack.querySelectorAll('section')];
  const fold = document.createElement('div');
  fold.className = 'fold';
  fold.setAttribute('aria-hidden','true');
  stack.append(fold);
  fold.hidden = true;
  const motion = matchMedia('(prefers-reduced-motion: reduce), (max-height:540px)');
  function setCalendarTurn(turning){
    const calendar = sheets[0];
    if(calendar.hasAttribute('data-turning') === turning) return;
    calendar.toggleAttribute('data-turning',turning);
    calendar.dispatchEvent(new Event('calendarturn'));
  }
  let step = 0, pending = false;
  function setup(){
    step = 0;
    book.classList.remove('bound');
    fold.hidden = true;
    sheets.forEach(sheet => {
      sheet.style.removeProperty('opacity');
      sheet.style.removeProperty('clip-path');
      sheet.inert = false;
    });
    if(motion.matches) return setCalendarTurn(false);
    book.classList.add('bound');
    const height = stack.clientHeight;
    if(sheets.some(sheet => sheet.scrollHeight > height+1)){
      book.classList.remove('bound');
      return setCalendarTurn(false);
    }
    step = height * .87;
    book.style.setProperty('--travel',Math.ceil(step*(sheets.length-1))+'px');
    sheets.forEach((sheet,i) => sheet.style.zIndex = 2*(sheets.length-i));
    paint();
  }
  function paint(){
    pending = false;
    if(!step) return;
    const progress = Math.max(0,-book.getBoundingClientRect().top / step);
    const index = Math.min(Math.floor(progress),sheets.length-1);
    const t = index===sheets.length-1 ? 0 : Math.min(1,Math.max(0,(progress-index-.1)/.88));
    if(index > 0 || t === 1) setCalendarTurn(true);
    else if(t === 0) setCalendarTurn(false);
    const active = sheets[index];
    sheets.forEach((sheet,i) => {
      sheet.inert = i !== index + (t>.5 ? 1 : 0);
      sheet.style.opacity = i < index || i > index+1 ? '0' : '1';
      if(i!==index) sheet.style.clipPath = 'none';
    });
    // The right corner lifts first. Both ends meet the top at the end of the turn.
    const height = stack.clientHeight;
    const skew = Math.sin(t*Math.PI)*stack.clientWidth*.13;
    const center = height*(1-t);
    active.style.clipPath = 'polygon(0 0,100% 0,100% '+(center-skew)+'px,0 '+(center+skew)+'px)';
    fold.hidden = t===0 || t===1;
    fold.style.zIndex = Number(active.style.zIndex)+1;
    fold.style.setProperty('--edge',center+'px');
    fold.style.setProperty('--angle',Math.atan2(-2*skew,stack.clientWidth)+'rad');
    fold.style.setProperty('--depth',Math.min(height*.28,height*t*.78)+'px');
  }
  function schedule(){
    if(!pending && step){pending=true;requestAnimationFrame(paint)}
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('resize',setup);
  motion.addEventListener('change',setup);
  setup();
})();



