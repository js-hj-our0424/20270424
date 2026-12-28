(() => {
  const book=document.getElementById('letters');
  const stack=book.querySelector('.stack');
  const sheets=Array.from(stack.children);
  const prev=document.getElementById('prevSheet'), next=document.getElementById('nextSheet');
  const status=document.getElementById('sheetNumber');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // 0 is the sealed envelope. The open cover and envelope share one stage.
  let page=0, busy=false;
  const at=n=>sheets[Math.max(0,n-1)];
  const visible=sheet=>sheet.classList.contains('shown');
  function fit(sheet){
    if(!visible(sheet))return;
    const scale=Math.min(1,stack.clientHeight/sheet.offsetHeight);
    sheet.style.setProperty('--fit',scale);
  }
  function report(){
    prev.disabled=page===0;
    next.disabled=page===sheets.length;
    next.textContent=page===0?'편지 열기  ›':'다음  ›';
    status.textContent=page===0?'정석 & 혜정':page+' / '+sheets.length;
    at(page).dispatchEvent(new Event('sheetshown'));
  }
  sheets.forEach((sheet,i)=>{
    sheet.classList.toggle('shown',i===0);
    sheet.inert=i!==0;
  });
  document.documentElement.classList.add('tapBook');
  const observer=new ResizeObserver(()=>sheets.forEach(fit));
  observer.observe(stack);
  sheets.forEach(sheet=>observer.observe(sheet));
  report();
  window.addEventListener('pageshow',()=>sheets.forEach(fit));
  async function turn(direction){
    const target=page+direction;
    if(busy||target<0||target>sheets.length||document.querySelector('dialog[open],html.preparing'))return;
    busy=true;
    const from=at(page),to=at(target);
    if(from.contains(document.activeElement))document.activeElement.blur();
    const animations=[];
    try{
      if(from===to){
        await window.setEnvelopeOpen(target===1);
      }else{
        to.classList.add('shown');
        fit(to);
        const back=direction>0?from:to,front=direction>0?to:from;
        front.style.zIndex='2';
        back.style.zIndex='1';
        const timing={duration:reduced.matches?0:680,easing:'cubic-bezier(.32,0,.18,1)',fill:'both',direction:direction>0?'normal':'reverse'};
        animations.push(back.animate([
          {transform:'none',filter:'brightness(1)'},
          {transform:'translate(5%,9%) rotate(6deg) scale(.86)',filter:'brightness(.78)'}
        ],timing));
        animations.push(front.animate([
          {transform:'translate(110%,12%) rotate(12deg) scale(.94)'},
          {transform:'none'}
        ],timing));
        await Promise.all(animations.map(a=>a.finished));
      }
    }finally{
      if(from!==to){
        from.classList.remove('shown');
        from.inert=true;
        to.inert=false;
        from.style.zIndex=to.style.zIndex='';
      }
      animations.forEach(a=>a.cancel());
      page=target;
      busy=false;
      report();
    }
  }
  const interactive='button,a,input,select,textarea,label,dialog,form,.map-area,[contenteditable]';

  let gesture, ignoreClick=false, wheelTotal=0, wheelLocked=false, wheelTimer;
  const speed=.5;
  function blocked(e){
    return busy||e.target.closest(interactive)||window.visualViewport?.scale>1.01||
      document.querySelector('dialog[open],html.preparing');
  }
  stack.addEventListener('wheel',e=>{
    clearTimeout(wheelTimer);
    wheelTimer=setTimeout(()=>{wheelLocked=false;wheelTotal=0},280);
    if(e.ctrlKey||blocked(e)){wheelLocked=true;return}
    e.preventDefault();
    if(wheelLocked)return;
    const delta=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;
    wheelTotal+=delta*speed*(e.deltaMode===1?16:e.deltaMode===2?stack.clientHeight:1);
    if(Math.abs(wheelTotal)>=24){wheelLocked=true;turn(Math.sign(wheelTotal))}
  },{passive:false});
  stack.addEventListener('touchstart',e=>{
    gesture=null;
    if(e.touches.length!==1||blocked(e))return;
    const t=e.touches[0];
    gesture={x:t.clientX,y:t.clientY};
  },{passive:true});
  stack.addEventListener('touchcancel',()=>{gesture=null});
  stack.addEventListener('touchend',e=>{
    const origin=gesture;
    gesture=null;
    if(!origin||blocked(e))return;
    const t=e.changedTouches[0], dx=origin.x-t.clientX, dy=origin.y-t.clientY;
    const distance=Math.abs(dx)>Math.abs(dy)?dx:dy;
    if(Math.abs(distance)>12)ignoreClick=true;
    if(Math.abs(distance)*speed>=24)turn(Math.sign(distance));
  },{passive:true});
  let start;
  stack.addEventListener('pointerdown',e=>{ignoreClick=busy;start=[e.clientX,e.clientY]},{passive:true});
  stack.addEventListener('click',e=>{
    if(ignoreClick||e.defaultPrevented||e.target.closest(interactive)||busy)return;
    if(e.detail && start && Math.hypot(e.clientX-start[0],e.clientY-start[1])>12)return;
    if(document.activeElement.matches('input,textarea,select')){document.activeElement.blur();return}
    const bounds=stack.getBoundingClientRect();
    const x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height;
    // The nearest edge determines the direction in a corner.
    turn(page===0||x+y>=1?1:-1);
  });
  status.onclick=()=>turn(1);
  prev.onclick=()=>turn(-1);
  next.onclick=()=>turn(1);
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.closest(interactive)||document.querySelector('dialog[open]'))return;
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
      e.preventDefault();turn(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);
    }
  });
})();