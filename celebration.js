(() => {
  const stage = document.querySelector('.stage');
  let views = 1;
  // Keep local previews separate from the public invitation counter.
  async function accessCount(increment) {
    if (location.hostname === 'localhost' || location.hostname === '[::1]' ||
        location.hostname.startsWith('127.')) {
      const response = await fetch('/api/views', {
        method:increment ? 'POST' : 'GET', cache:'no-store', headers:{'X-Invitation-View':'1'}
      });
      if (!response.ok) throw new Error('Local counter unavailable');
      return (await response.json()).count;
    }
    if (location.protocol !== 'https:') return 1;
    const root = 'projects/jshj-mobilewedding/databases/(default)/documents';
    const url = 'https://firestore.googleapis.com/v1/'+root;
    if (!increment) {
      const result = await fetch(url+'/statistics/views',{cache:'no-store'});
      if (!result.ok) throw new Error('Firestore HTTP '+result.status);
      return Number((await result.json()).fields.count.integerValue);
    }
    const response = await fetch(url+':commit', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({writes:[{
        update:{name:root+'/statistics/views',fields:{}},
        updateMask:{fieldPaths:[]},
        updateTransforms:[{fieldPath:'count',increment:{integerValue:'1'}}]
      }]})
    });
    if (!response.ok) throw new Error('Firestore HTTP '+response.status);
    const data = await response.json();
    return Number(data.writeResults[0].transformResults[0].integerValue);
  }
  const key = 'jshj-20270424:last-view-kst';
  async function dailyVisit() {
    const today = new Date(Date.now()+9*3600000).toISOString().slice(0,10);
    // Storage may be blocked. In that case only read the total.
    try {
      if (localStorage.getItem(key) === today) return accessCount(false);
      localStorage.setItem(key, today);
    } catch {
      return accessCount(false);
    }
    try {
      const count = await accessCount(true);
      if (!Number.isSafeInteger(count) || count < 1) throw new Error('Invalid counter');
      return count;
    } catch (error) {
      if (localStorage.getItem(key) === today) localStorage.removeItem(key);
      throw error;
    }
  }
  // Serialize simultaneous first visits from multiple tabs where supported.
  const visit = navigator.locks ? navigator.locks.request(key,dailyVisit) : dailyVisit();
  const request = visit.then(count=>{
    if (Number.isSafeInteger(count) && count>0) views=count;
  }).catch(error=>console.warn('조회 수를 저장하지 못했습니다.',error));
  window.viewsReady=request;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const colors = ['#ff7589','#ffbb55','#fff3ad','#fff8ea','#ed9cc5','#8edacf'];
  const symbols = ['💗','😊','⭐','💕','✨','💛','🥰'];
  const duration = 10000;
  const bursts = [[.22,.31,0],[.78,.26,500],[.5,.41,1050],[.18,.39,1700],
                  [.82,.35,2300],[.4,.24,2950],[.65,.39,3550],[.2,.28,4200],[.76,.32,4800],
                  [.48,.4,5500],[.25,.34,6150],[.8,.25,6800],[.38,.27,7450],
                  [.68,.38,8050],[.48,.32,8550]];
  let frame, generation = 0;
  function stop() {
    generation++;
    cancelAnimationFrame(frame);
    canvas.remove();
  }
  async function celebrate() {
    stop();
    if (!stage.hasAttribute('data-open') || reduced.matches) return;
    const token = generation;
    await Promise.race([request,new Promise(resolve=>setTimeout(resolve,180))]);
    if (token !== generation || stage.getBoundingClientRect().bottom < 1) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    const scale = Math.min(devicePixelRatio || 1,2);
    canvas.width = w*scale;
    canvas.height = h*scale;
    ctx.scale(scale,scale);
    stage.append(canvas);
    const particles = [];
    const count = Math.min(views,200);
    function add(i,emoji) {
      const [x,y,start] = bursts[i%bursts.length];
      const angle = i*2.39996 + Math.random()*.14;
      const radius = w*(.10+Math.random()*(emoji?.32:.24));
      const launch = start + Math.random()*(emoji ? 220 : 70);
      const lifetime = emoji ? 1850+Math.random()*500 : 1150+Math.random()*400;
      particles.push({
        x:x*w,y:y*h,dx:Math.cos(angle)*radius,dy:Math.sin(angle)*radius,
        start:launch,
        life:Math.min(lifetime,duration-launch),
        symbol:emoji ? symbols[i%symbols.length] : '',
        size:emoji ? 12+Math.random()*7 : 1+Math.random()*1.6,
        color:colors[Math.floor(Math.random()*colors.length)],spin:Math.random()*2-1
      });
    }
    for(let i=0;i<28*bursts.length;i++) add(i,false);
    for(let i=0;i<count;i++) add(i,true);
    const zero = performance.now();
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.lineCap='round';
    function draw(now) {
      ctx.clearRect(0,0,w,h);
      let alive = false;
      for(const p of particles) {
        const t = (now-zero-p.start)/p.life;
        if(t>=1) continue;
        alive = true;
        if(t<0) continue;
        const travel = 1-(1-t)**3;
        const x = p.x+p.dx*travel;
        const y = p.y+p.dy*travel+t*t*w*(p.symbol?.45:.19);
        ctx.globalAlpha = Math.min(1,(1-t)*2.3);
        if(p.symbol) {
          ctx.save();
          ctx.translate(x,y);
          ctx.rotate(p.spin*(t-.2));
          ctx.font = p.size+'px "Apple Color Emoji","Segoe UI Emoji",sans-serif';
          ctx.fillText(p.symbol,0,0);
          ctx.restore();
        } else {
          const tail = .2*(1-t)**3;
          ctx.strokeStyle=p.color;
          ctx.lineWidth=p.size;
          ctx.beginPath();
          ctx.moveTo(x-p.dx*tail,y-p.dy*tail);
          ctx.lineTo(x,y);
          ctx.stroke();
        }
      }
      if(alive) frame=requestAnimationFrame(draw);
      else stop();
    }
    frame=requestAnimationFrame(draw);
  }
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }).observe(stage);
  stage.addEventListener('coverchange',celebrate);
  reduced.addEventListener('change',stop);
  celebrate();
})();
