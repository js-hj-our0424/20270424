(() => {
  const grid = document.getElementById('galleryGrid');
  const dialog = document.getElementById('viewer');
  const photo = dialog.querySelector('button');
  let selected, zoom, shade;

  for (let i = 0; i < 16; i++) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.setAttribute('aria-label','사진 '+(i+1)+' 크게 보기');
    tile.setAttribute('aria-haspopup','dialog');
    const entry = wedding.gallery?.[i];
    const src = typeof entry==='string' ? entry : entry?.src;
    if (src) {
      const image = new Image();
      image.alt = '';
      image.draggable=false;
      image.onload = () => {tile.append(image);tile.disabled=false};
      image.src = src;
    }
    tile.disabled=true;
    tile.onclick = () => openPhoto(tile,entry);
    grid.append(tile);
  }

  function openPhoto(tile,entry,shift=0) {
    if (dialog.open && !shift) return;
    if(shift){
      selected.style.removeProperty('opacity');
      zoom.cancel();
      shade.cancel();
    }
    selected = tile;
    const image = tile.querySelector('img');
    photo.replaceChildren();
    photo.classList.toggle('polaroid',!!image);
    if(image){
      const caption=document.createElement('span');
      caption.className='memory';
      for(const value of [entry?.date,entry?.comment]){
        if(!value)continue;
        const line=document.createElement('span');
        line.textContent=value;
        caption.append(line);
      }
      const enlarged=image.cloneNode();
      enlarged.style.objectPosition=entry?.position||'center';
      photo.append(enlarged,caption);
      photo.setAttribute('aria-label',[entry?.date,entry?.comment,'사진 닫기'].filter(Boolean).join(' · '));
    }else photo.setAttribute('aria-label','사진 닫기');
    if(!shift)dialog.showModal();
    const rect = tile.getBoundingClientRect();
    const ratio = image ? image.naturalWidth/image.naturalHeight : .75;
    const border=image?6:0;
    const foot=image?(entry?.date?80:56):0;
    const maxHeight=dialog.clientHeight*.94-foot-border;
    const maxWidth=dialog.clientWidth-12-2*border;
    const crop=entry?.portraitCrop && maxWidth<maxHeight;
    const width=Math.min(maxWidth,maxHeight*ratio)+2*border;
    const height=(crop?Math.min(maxHeight,maxWidth/.62):(width-2*border)/ratio)+border+foot;
    const px = n => n+'px';
    const timing = {
      duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 460,
      easing:'cubic-bezier(.25,.1,.25,1)',fill:'both'
    };
    // Animate the crop window so the image keeps its original proportions.
    zoom = photo.animate([
      {padding:'0px',left:px(rect.left),top:px(rect.top),width:px(rect.width),height:px(rect.height)},
      {padding:px(border)+' '+px(border)+' '+px(foot),left:px((dialog.clientWidth-width)/2),top:px((dialog.clientHeight-height)/2),
       width:px(width),height:px(height)}
    ],timing);
    shade = dialog.animate([
      {backdropFilter:'blur(0px)',backgroundColor:'rgba(22,18,14,0)'},
      {backdropFilter:'blur(12px)',backgroundColor:'rgba(22,18,14,.56)'}
    ],timing);
    if(shift){
      zoom.finish();
      shade.finish();
      photo.animate([{transform:'translateX('+(shift*32)+'%)',opacity:.25},{transform:'none',opacity:1}],
        {duration:timing.duration?270:0,easing:'ease-out'});
    }
    tile.style.opacity = '0';
  }

  function finish(){
    if (!selected) return;
    selected.style.removeProperty('opacity');
    zoom.cancel();
    shade.cancel();
    dialog.close();
    selected.focus({preventScroll:true});
    selected = null;
    photo.replaceChildren();
  }
  function closePhoto(){
    if (!selected || zoom.playbackRate < 0) return;
    if (!zoom.currentTime) return finish();
    zoom.onfinish = finish;
    zoom.reverse();
    shade.reverse();
  }
  function change(step){
    if(!selected||zoom.playbackRate<0)return;
    const tiles=Array.from(grid.children).filter(t=>t.querySelector('img'));
    if(tiles.length<2)return;
    const tile=tiles[(tiles.indexOf(selected)+step+tiles.length)%tiles.length];
    openPhoto(tile,wedding.gallery[Array.from(grid.children).indexOf(tile)],step);
  }
  let origin,swiped=false;
  dialog.addEventListener('pointerdown',e=>{
    swiped=false;
    origin=e.isPrimary?[e.clientX,e.clientY]:null;
    if(origin&&e.target.hasPointerCapture!==undefined&&e.pointerId>=0)e.target.setPointerCapture(e.pointerId);
  });
  dialog.addEventListener('pointermove',e=>{
    if(!origin||!e.isPrimary)return;
    const dx=e.clientX-origin[0],dy=e.clientY-origin[1];
    if(Math.abs(dx)>10)swiped=true;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&Math.abs(dx)>Math.abs(dy))
      photo.style.translate=dx*.8+'px 0';
  });
  dialog.addEventListener('pointercancel',()=>{origin=null;photo.style.translate=''});
  dialog.addEventListener('pointerup',e=>{
    if(!origin)return;
    const dx=e.clientX-origin[0],dy=e.clientY-origin[1];
    origin=null;
    photo.style.translate='';
    swiped=swiped||Math.hypot(dx,dy)>12;
    if(Math.abs(dx)>28&&Math.abs(dx)>Math.abs(dy))change(dx<0?1:-1);
  });
  dialog.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();change(e.key==='ArrowLeft'?-1:1);
    }
  };
  dialog.onclick=e=>{if(!swiped||!e.detail)closePhoto()};
  dialog.oncancel = event => {event.preventDefault();closePhoto()};
  window.addEventListener('orientationchange',finish);
})();
