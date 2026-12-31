(() => {
  const book=document.getElementById('letters');
  const stack=book.querySelector('.stack');
  const all=Array.from(stack.children);
  let sheets=all, phase;
  const menu=document.getElementById('contents'), list=document.getElementById('jumpList');
  const bookTitle=document.querySelector('#guestbook h2').textContent;
  const titles=['저희, 결혼합니다','결혼식 날짜','오시는 길',bookTitle,'마음 전하실 곳','우리의 순간들','사진 선물하기','혼배미사 순서','감사 편지'];
  function refreshDay(){
    const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
    const value=today<wedding.date?'before':today===wedding.date?'today':'after';
    if(busy||phase===value)return;
    const current=at(page);
    phase=value;
    sheets=all.filter(sheet=>phase!=='before'||!sheet.matches('.photoGift'));
    if(page)page=sheets.indexOf(current)+1;
    if(phase!=='before')for(const d of document.querySelectorAll('#rsvp dialog[open]'))d.close();
    document.getElementById('rsvp').hidden=phase!=='before';
    for(const sheet of all){
      sheet.hidden=!sheets.includes(sheet);
      sheet.classList.toggle('featured',phase==='today'?sheet.matches('.location,.mass,.photoGift'):phase==='after'&&sheet.matches('.closing,.photoGift'));
    }
    if(menu.open)buildMenu();
    document.querySelector('.replies').setAttribute('aria-label',phase==='before'?'참석 여부와 방명록':bookTitle);
    report();
  }
  function buildMenu(){
    list.replaceChildren();
    sheets.forEach((sheet,i)=>{
      const button=document.createElement('button');
      const num=document.createElement('small');
      num.textContent=String(i+1).padStart(2,'0');
      const title=sheet.matches('.replies')&&phase==='before'?'참석 여부 · '+bookTitle:titles[all.indexOf(sheet)];
      button.append(num,title);
      if(sheet.classList.contains('featured')){
        const mark=document.createElement('em');
        mark.textContent=phase==='today'?'오늘':'추천';
        button.append(mark);
      }
      if(page===i+1)button.setAttribute('aria-current','page');
      button.onclick=()=>{menu.close();if(page!==i+1)turn(i+1-page)};
      list.append(button);
    });
  }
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
    status.setAttribute('aria-label',status.textContent+' · 편지 목차 열기');
    status.classList.toggle('highlight',phase!=='before');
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
  refreshDay();
  const missal=document.getElementById("missalLink");
  missal.onclick=()=>{missal.hash=location.hash};
  const url=new URL(location.href);
  if(url.searchParams.get("return")==="mass"){
    const resume=()=>{
      if(document.documentElement.classList.contains("preparing"))return;
      watcher.disconnect();
      turn(sheets.findIndex(sheet=>sheet.matches(".mass"))+1-page);
      url.searchParams.delete("return");
      history.replaceState(history.state,"",url);
    };
    const watcher=new MutationObserver(resume);
    watcher.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
    resume();
  }
  setInterval(refreshDay,15000);
  document.addEventListener('visibilitychange',refreshDay);
  window.addEventListener('pageshow',()=>sheets.forEach(fit));
  async function turn(direction){
    const target=page+direction;
    if(busy||target<0||target>sheets.length||document.querySelector('dialog[open],html.preparing'))return;
    if(direction>0&&at(page).matches('.replies')&&window.promptAttendance?.(()=>turn(direction)))return;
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
      if(page===0&&target>1)window.setEnvelopeOpen(true,true);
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
  status.onclick=()=>{
    if(busy)return;
    refreshDay();buildMenu();menu.showModal();
  };
  menu.onclick=e=>{if(e.target===menu)menu.close()};
  prev.onclick=()=>turn(-1);
  next.onclick=()=>turn(1);
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.closest(interactive)||document.querySelector('dialog[open]'))return;
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
      e.preventDefault();turn(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);
    }
  });
})();