// Each path follows one pen stroke in a 24 by 28 character box.
(() => {
  const strokes = {
    '저':['M2 6Q7 6 14 4Q11 13 1 21','M8 13Q12 15 15 19','M13 12L20 11','M21 2Q19 14 20 26'],
    '희':['M6 3L10 4','M1 8Q8 7 16 6','M9 10C1 9 1 19 8 18C15 17 16 9 8 10','M1 23Q8 22 17 20','M21 2Q20 14 20 26'],
    ',':['M7 21Q8 23 4 27'],
    '결':['M2 4L11 3Q10 9 3 13','M13 6L19 5','M13 10L19 9','M20 1L19 14','M5 16L19 15L18 20L6 21L6 26Q13 26 21 24'],
    '혼':['M9 2L14 3','M3 7Q11 6 21 5','M12 8C5 8 5 14 12 14C19 14 19 7 11 8','M12 14L11 18','M1 19Q11 17 23 17','M5 21L5 26L20 25'],
    '합':['M6 2L9 3','M1 6L14 5','M8 8C1 8 2 15 8 14C14 13 14 7 7 8','M18 1L17 15','M18 8L23 7','M5 17L5 26','M18 16L17 25L5 26','M6 21L17 20'],
    '니':['M3 6L3 20Q11 19 16 16','M21 2L20 26'],
    '다':['M13 4L3 6L3 21Q9 20 14 18','M18 2L17 26','M18 13L23 12'],
    '오': [
      'M13 4 C5 2 3 14 11 14 C20 14 21 2 11 4',
      'M12 16 L11.5 22',
      'M2 23 Q11 22 22 21'
    ],
    '정': [
      'M2 5 Q7 5 13 3 Q10 10 2 14',
      'M8 9 Q11 10 14 13',
      'M14 8 L20 7',
      'M20 2 Q19 8 19 15',
      'M14 17 C5 16 4 26 13 25 C22 24 21 15 12 17'
    ],
    '석': [
      'M9 3 Q7 10 1 15',
      'M7 8 Q11 10 14 14',
      'M13 8 L19 7',
      'M20 2 L19 15',
      'M6 19 Q13 18 19 18 L18 26'
    ],
    '혜': [
      'M4 4 L8 5',
      'M1 9 Q6 8 11 8',
      'M7 12 C0 11 1 22 6 21 C12 20 12 10 6 12',
      'M11 11 L15 10',
      'M11 17 L15 16',
      'M16 4 L15 23',
      'M21 2 Q20 12 20 26'
    ],
    '&': [
      'M21 23 C16 21 3 10 10 6 C17 2 18 10 10 14 C-3 21 12 31 20 13'
    ]
  };
  function glyph(letter,x,y,tilt){
    const paths = strokes[letter].map(d => '<path d="'+d+'"/>').join('');
    return '<g transform="translate('+x+' '+y+') rotate('+tilt+' 12 14)">'+paths+'</g>';
  }
  const stage = document.querySelector('.stage');
  const title = stage.querySelector('.lettering');
  const first = glyph('저',36,0,-3)+glyph('희',61,1,3)+glyph(',',85,0,0);
  const second = Array.from('결혼합니다',(ch,i)=>glyph(ch,2+25*i,35+i%2,[2,-2,3,-3,1][i])).join('');
  title.innerHTML = '<svg viewBox="0 0 130 66" aria-hidden="true">'+first+second+'</svg>';
  const signature = document.getElementById('signature');
  const name = signature.textContent;
  const letters = Array.from(name.replace(/ /g,''));
  const canSign = letters.every(letter => strokes[letter]);
  if(canSign){
  signature.setAttribute('aria-label',name);
  signature.setAttribute('role','img');
  const groups = letters.map((letter,i)=>glyph(letter,i*25+2,i%2,0));
  signature.innerHTML = '<svg viewBox="0 0 '+(letters.length*25+4)+' 31" aria-hidden="true">'+groups.join('')+'</svg>';

  }
  const farewell = document.getElementById('farewell');
  const page = document.querySelector('.photo-date');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function createWriter(page,configure){
    const timeline = [];
    let delay = 0;
    function ink(selector, duration, pause = 0, wait = 0) {
      delay += wait;
      page.querySelectorAll(selector).forEach(path => {
        const length = path.getTotalLength();
        const ms = duration || Math.round(38 + length * 2.6);
        timeline.push({path, length, start:delay, ms});
        delay += ms + pause;
      });
    }
    configure(ink);
    for (const {path,length} of timeline) {
      path.style.visibility = 'hidden';
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
    }
    let started = false;
    return function playOnce(visible) {
      if (!visible || started) return;
      started = true;
      let index = 0;
      const zero = performance.now();
      function draw(now) {
        const elapsed = (now - zero) * 2;
        while (index < timeline.length) {
          const {path,length,start,ms} = timeline[index];
          if (elapsed < start) break;
          const t = Math.min(1,(elapsed-start)/ms);
          path.style.visibility = 'visible';
          path.style.strokeDashoffset = String(length * (1-t));
          if (t < 1) break;
          path.style.strokeDasharray = 'none';
          index++;
        }
        if (index < timeline.length) requestAnimationFrame(draw);
      }
      requestAnimationFrame(draw);
    };
  }

  // Reveal the actual body font, keeping its metrics and spacing intact.
  const lines = farewell.querySelectorAll(':scope > span');
  const heart = farewell.querySelector('.heart');
  const hidden = 'inset(0 100% 0 0)';
  lines.forEach(line=>line.style.clipPath=hidden);
  heart.style.strokeDasharray='1';
  heart.style.strokeDashoffset='1';
  new IntersectionObserver((entries,observer)=>{
    if(!entries.some(entry=>entry.intersectionRatio>=.85)) return;
    observer.disconnect();
    lines.forEach((line,index)=>{
      line.animate([{clipPath:hidden},{clipPath:'inset(0 0% 0 0)'}],
        {duration:1200,delay:index*1340,fill:'forwards'});
    });
    heart.animate([{strokeDashoffset:1},{strokeDashoffset:0}],
      {delay:2680,duration:720,fill:'forwards',easing:'ease-in-out'});
  },{threshold:.85}).observe(farewell);
  const cover = createWriter(stage,ink=>ink('.lettering path',0,16));
  function syncCover(){
    const rect=title.getBoundingClientRect();
    cover(stage.hasAttribute('data-open') && rect.top>=0 && rect.bottom<=innerHeight);
  }
  stage.addEventListener('coverchange',syncCover);

  new IntersectionObserver(syncCover,{threshold:1}).observe(title);
  syncCover();

  const calendar = createWriter(page,ink=>{
    ink('#signature path',0,16);
    ink('.chosen .arrow path:first-child',520,0,160);
    ink('.chosen .arrow path:last-child',145);
    ink('.chosen .ring path',590,0,120);
  });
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