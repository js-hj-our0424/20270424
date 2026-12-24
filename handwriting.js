(() => {
  const stage = document.querySelector('.stage');
  const title = stage.querySelector('.lettering');
  const signature=document.getElementById('signature');
  const farewell = document.getElementById('farewell');
  const page = document.querySelector('.photo-date');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function writer(lines,tail=[]){
    const sequence=[];
    let delay=0,started=false;
    for(const line of lines){
      const text=line.textContent;
      line.setAttribute('aria-label',text);
      line.replaceChildren();
      for(const ch of text){
        const part=document.createElement('span');
        part.textContent=ch;
        part.style.cssText='display:inline-block;white-space:pre;clip-path:inset(-15% 100% -15% 0)';
        line.append(part);
        sequence.push(()=>part.animate([{clipPath:'inset(-15% 100% -15% 0)'},{clipPath:'inset(-15% -5% -15% 0)'}],
          {duration:180,delay:start,fill:'forwards'}));
        const start=delay;
        delay+=ch===' '?55:150;
      }
      delay+=100;
    }
    for(const [path,duration] of tail){
      if(!path) continue;
      path.setAttribute('pathLength','1');
      path.style.strokeDasharray='1';
      path.style.strokeDashoffset='1';
      const start=delay;
      sequence.push(()=>path.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{delay:start,duration,fill:'forwards'}));
      delay+=duration;
    }
    return visible=>{
      if(!visible||started)return;
      started=true;
      sequence.forEach(play=>play());
    };
  }
  const sign=writer(farewell.querySelectorAll(':scope > span'),[[farewell.querySelector('.heart'),720]]);
  new IntersectionObserver((entries,observer)=>{
    if(entries.some(e=>e.intersectionRatio>=.85)){sign(true);observer.disconnect()}
  },{threshold:.85}).observe(farewell);
  const cover=writer(title.querySelectorAll('span'));
  function syncCover(){
    const rect=title.getBoundingClientRect();
    cover(stage.hasAttribute('data-open') && rect.top>=0 && rect.bottom<=innerHeight);
  }
  stage.addEventListener('coverchange',syncCover);

  new IntersectionObserver(syncCover,{threshold:1}).observe(title);
  syncCover();

  const calendar=writer([signature],[
    [page.querySelector('.chosen .arrow path:first-child'),260],
    [page.querySelector('.chosen .arrow path:last-child'),75],
    [page.querySelector('.chosen .ring path'),300]
  ]);
  function checkCalendar(){
    const rect=signature.getBoundingClientRect();
    if(page.getBoundingClientRect().top>innerHeight*.18 || rect.top<0 || rect.bottom>innerHeight) return;
    calendar(true);
    window.removeEventListener('scroll',checkCalendar);
    window.removeEventListener('resize',checkCalendar);
  }
  window.addEventListener('scroll',checkCalendar,{passive:true});
  window.addEventListener('resize',checkCalendar);
  checkCalendar();
})();