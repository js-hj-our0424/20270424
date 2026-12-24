(() => {
  const book = document.getElementById('letters');
  const stack = book.querySelector('.stack');
  const sheets = [...stack.querySelectorAll(':scope > #intro, :scope > section')];
  const motion = matchMedia('(prefers-reduced-motion: reduce), (max-height:540px)');
  function setCalendarTurn(turning){
    const calendar = sheets[1];
    if(calendar.hasAttribute('data-turning') === turning) return;
    calendar.toggleAttribute('data-turning',turning);
    calendar.dispatchEvent(new Event('calendarturn'));
  }
  let opening = 0, step = 0, pending = false;
  function setup(){
    step = 0;
    book.classList.remove('bound');

    sheets.forEach(sheet => {
      sheet.style.removeProperty('opacity');
      sheet.style.removeProperty('transform');
      sheet.style.removeProperty('z-index');
      sheet.inert = false;
    });
    if(motion.matches) return setCalendarTurn(false);
    book.classList.add('bound');
    const height = stack.clientHeight;
    if(sheets.slice(1).some(sheet => sheet.scrollHeight > height+1)){
      book.classList.remove('bound');
      return setCalendarTurn(false);
    }
    opening = height * 1.15;
    step = height * .65;
    book.style.setProperty('--travel',Math.ceil(opening+step*(sheets.length-1))+'px');
    sheets.forEach((sheet,i) => sheet.style.zIndex = 2*(sheets.length-i));
    paint();
  }
  function paint(){
    pending = false;
    if(!step) return;
    const progress = Math.max(0,(-book.getBoundingClientRect().top-opening) / step);
    const index = Math.min(Math.floor(progress),sheets.length-1);
    const t = index===sheets.length-1 ? 0 : Math.min(1,Math.max(0,(progress-index-.015)/.97));
    if((index === 0 && t === 1) || (index === 1 && t === 0)) setCalendarTurn(false);
    else if(index > 1 || (index === 1 && t === 1) || (index === 0 && t === 0)) setCalendarTurn(true);

    const cover = sheets[0].querySelector(".stage");
    const covered = index > 0 || t === 1;
    if(covered !== cover.hasAttribute("data-covered")){
      cover.toggleAttribute("data-covered",covered);
      cover.dispatchEvent(new Event("covervisibility"));
    }
    // Separate the two sheets before exchanging their stacking order.
    // Reversing the scroll follows the same path in reverse.
    const lift = Math.sin(Math.PI*t);
    const front = index + (t >= .5 ? 1 : 0);
    sheets.forEach((sheet,i) => {
      const outgoing = i === index;
      const incoming = i === index+1;
      sheet.inert = i !== front;
      sheet.style.zIndex = i === front ? '2' : '1';
      if(!outgoing && !incoming){
        sheet.style.opacity = '0';
        sheet.style.transform = 'none';
        return;
      }
      const sign = outgoing ? -1 : 1;
      const depth = outgoing ? t : 1-t;
      const scale = 1 - .075*depth - .105*lift;
      const y = sign * 45 * lift;
      const tilt = sign * 3.2 * lift;
      // Keep underlying text from showing through the transparent location page.
      sheet.style.opacity = sheets[front].classList.contains('location') && i !== front
        ? String(Math.max(0,(lift-.94)/.06)) : '1';
      sheet.style.transform = 'translateY('+y+'%) rotate('+tilt+'deg) scale('+scale+')';
    });
  }

  // Finish a partial turn when the wheel or touch gesture stops.
  let settleTimer;
  function settle(){
    if(!step) return;
    const pos = (-book.getBoundingClientRect().top-opening)/step;
    if(pos <= 0 || pos >= sheets.length-1) return;
    const nearest = Math.round(pos);
    const distance = pos-nearest;
    const rest = Math.abs(distance)*step >= 18 && Math.sign(distance)===direction
      ? nearest+direction : nearest;
    if(Math.abs(pos-rest)<.008) return;
    window.scrollTo({top:book.offsetTop+opening+rest*step,behavior:'smooth'});
  }
  let touching = false, direction = 0, previousY = window.scrollY;
  function queueSettle(){
    clearTimeout(settleTimer);
    if(!touching && step) settleTimer = setTimeout(settle,85);
  }
  stack.addEventListener('touchstart',()=>{touching=true;clearTimeout(settleTimer)},{passive:true});
  function release(){touching=false;queueSettle()}
  stack.addEventListener('touchend',release,{passive:true});
  stack.addEventListener('touchcancel',release,{passive:true});
  window.addEventListener('scroll',()=>{
    direction = Math.sign(window.scrollY-previousY);
    previousY = window.scrollY;
    queueSettle();
  },{passive:true});
  function schedule(){
    if(!pending && step){pending=true;requestAnimationFrame(paint)}
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('resize',setup);
  motion.addEventListener('change',setup);
  setup();
})();







