(() => {
  const stack=document.querySelector('#letters .stack');
  const sheets=[...stack.querySelectorAll(':scope > #intro, :scope > section')];
  const stage=sheets[0].querySelector('.stage');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pages=sheets.slice(0,-1).map((sheet,i)=>({
    sheet,face:i===0?stage:sheet,next:sheets[i+1],direction:i%2?1:-1
  }));
  let pending=false;
  function reset(face){
    face.style.removeProperty('transform');
    face.style.removeProperty('transform-origin');
    face.style.removeProperty('filter');
  }
  function paint(){
    pending=false;
    if(reduced.matches){
      for(const {face} of pages)reset(face);
      return;
    }
    // offsetTop remains in document flow even while a sheet is moving.
    const y=-stack.getBoundingClientRect().top;
    const height=stage.offsetHeight;
    for(const page of pages){
      const end=page.next.offsetTop;
      page.height=page.face.offsetHeight;
      page.span=Math.min(height,end-page.sheet.offsetTop);
      page.distance=y-end+page.span;
    }
    for(const {face,direction,span,distance,height:sheetHeight} of pages){
      if(distance<=0 || distance>=span || !span){
        if(face.style.transform)reset(face);
        continue;
      }
      const t=distance/span;
      const ease=t*t*(3-2*t);
      const scale=1-.105*ease;
      // Let the front sheet settle down and back under the next sheet.
      const sink=span*.058*ease;
      face.style.transformOrigin='50% '+(sheetHeight-span/2)+'px';
      face.style.transform='translate3d(0,'+(distance+sink)+'px,0) rotate('+(direction*1.4*ease)+'deg) scale('+scale+')';
      face.style.filter='brightness('+(1-.16*ease)+')';
    }
  }
  function schedule(){
    if(!pending){pending=true;requestAnimationFrame(paint)}
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
  const observer=new ResizeObserver(schedule);
  sheets.forEach(sheet=>observer.observe(sheet));
  paint();
})();