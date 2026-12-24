(() => {
  const ceremony = date.getTime();
  const day = 86400000;
  const koreanDay = time => Math.floor((time + 9 * 3600000) / day);
  const pages = el('pages');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
    for(const digit of next){const part=document.createElement('span');part.textContent=digit;leaf.append(part)}
    paper.replaceChildren(leaf);
    paper.dataset.value = next;
    if(!old || reduced.matches || document.hidden) return;
    [...leaf.children].forEach((part,i)=>part.animate(
      [{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],
      {duration:560/next.length,delay:130+i*560/next.length,fill:'backwards'}));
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
