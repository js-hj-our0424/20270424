(() => {
  const ceremony = date.getTime();
  const day = 86400000;
  const koreanDay = time => Math.floor((time + 9 * 3600000) / day);
  const pages = el('pages');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const strokes = [
    'M12 3C3 1 -1 30 9 29C18 28 21 1 12 3',
    'M5 10L12 3L9 29',
    'M3 10C8 -3 25 3 12 16L2 28Q10 26 17 28',
    'M4 7C15 -3 23 10 9 15C24 13 14 37 2 26',
    'M12 3L2 20L18 19M15 10L12 29',
    'M18 4L7 4L4 15C22 7 16 36 2 27',
    'M16 3C5 6 -4 31 9 29C20 28 19 9 4 17',
    'M3 5L18 3Q9 16 6 29',
    'M10 15C-4 6 18 -4 17 7C16 15 1 17 3 26C6 34 25 27 10 15',
    'M16 12C12 21 -1 17 5 7C13 -4 24 6 6 29'
  ];
  const labels = ['일','시간','분','초'];
  const units = labels.map(label=>{
    const unit = document.createElement('div');
    unit.className = 'unit';
    unit.innerHTML = '<div class="paper"></div>'+label;
    pages.append(unit);
    return unit.firstElementChild;
  });

  function update(paper,value){
    const next = String(value).padStart(2,'0');
    if(paper.dataset.value === next) return;
    const old = paper.firstElementChild;
    const leaf = document.createElement('span');
    leaf.className = 'leaf';
    leaf.setAttribute('role','img');
    leaf.setAttribute('aria-label',next);
    leaf.innerHTML = '<svg viewBox="0 0 '+next.length*21+' 33" aria-hidden="true">'+
      [...next].map((digit,i)=>'<path transform="translate('+i*21+' 0)" pathLength="1" d="'+strokes[digit]+'"/>').join('')+'</svg>';
    paper.replaceChildren(leaf);
    paper.dataset.value = next;
    if(!old || reduced.matches || document.hidden) return;
    const paths = leaf.querySelectorAll('path');
    paths.forEach((path,i)=>path.animate([{strokeDashoffset:1},{strokeDashoffset:0}],
      {duration:560/paths.length,delay:130+i*560/paths.length,fill:'backwards'}));
    old.setAttribute('aria-hidden','true');
    paper.append(old);
    old.animate([{opacity:1},{opacity:0}],130).onfinish = ()=>old.remove();
  }
  let timer;
  function refresh() {
    clearTimeout(timer);
    const now = Date.now();
    const diff = koreanDay(now) - koreanDay(ceremony);
    const before = now < ceremony;
    el('dday').hidden = diff < 0;
    el('dday').textContent = diff < 0 ? '' : diff === 0 ? 'D-Day' : 'D+' + diff;
    el('caption').textContent = before ? '우리의 평생이 시작되기까지' :
      diff === 0 ? '오늘, 저희가 부부가 되었습니다.' : '부부가 된 지 ' + diff + '일이 지났습니다.';
    pages.style.display = before ? '' : 'none';
    if (before) {
      const s = Math.ceil((ceremony - now) / 1000);
      [Math.floor(s/86400), Math.floor(s/3600)%24, Math.floor(s/60)%60, s%60]
        .forEach((value,i) => update(units[i],value));
    }
    const period = before ? 1000 : day;
    timer = setTimeout(refresh, period - (now + 9 * 3600000) % period);
  }
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
})();
