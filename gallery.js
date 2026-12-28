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
      image.onload = () => tile.append(image);
      image.src = src;
    }
    tile.onclick = () => openPhoto(tile,entry);
    grid.append(tile);
  }

  function openPhoto(tile,entry) {
    if (dialog.open) return;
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
    dialog.showModal();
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
  dialog.onclick = closePhoto;
  dialog.oncancel = event => {event.preventDefault();closePhoto()};
  window.addEventListener('orientationchange',finish);
})();
