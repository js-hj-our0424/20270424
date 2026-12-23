(() => {
  const ceremony = date.getTime();
  const day = 86400000;
  const koreanDay = time => Math.floor((time + 9 * 3600000) / day);
  const pages = el('pages');
  const units = ['일','시간','분','초'].map(label => {
    const unit = document.createElement('div');
    unit.className = 'unit';
    unit.innerHTML = '<div class="paper"><span class="leaf"></span></div>' + label;
    pages.append(unit);
    return unit.querySelector('.leaf');
  });

  function flip(leaf, number) {
    const next = String(number).padStart(2,'0');
    if (leaf.textContent === next) return;
    const paper = leaf.parentElement;
    paper.querySelector('.turn')?.remove();
    if (leaf.textContent && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const old = leaf.cloneNode(true);
      old.classList.add('turn');
      old.setAttribute('aria-hidden','true');
      old.onanimationend = () => old.remove();
      paper.append(old);
    }
    leaf.textContent = next;
  }

  let timer;
  function refresh() {
    clearTimeout(timer);
    const now = Date.now();
    const diff = koreanDay(now) - koreanDay(ceremony);
    const before = now < ceremony;
    el('dday').textContent = diff === 0 ? 'D-Day' : diff > 0 ? 'D+' + diff : 'D' + diff;
    el('caption').textContent = before ? '우리의 평생이 시작되기까지' :
      diff === 0 ? '오늘, 저희가 부부가 되었습니다.' : '부부가 된 지 ' + diff + '일이 지났습니다.';
    pages.style.display = before ? '' : 'none';
    if (before) {
      const s = Math.ceil((ceremony - now) / 1000);
      [Math.floor(s/86400), Math.floor(s/3600)%24, Math.floor(s/60)%60, s%60]
        .forEach((value,i) => flip(units[i],value));
    }
    const period = before ? 1000 : day;
    timer = setTimeout(refresh, period - (now + 9 * 3600000) % period);
  }
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
})();
