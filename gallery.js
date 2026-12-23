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
    const src = wedding.gallery?.[i];
    if (src) {
      const image = new Image();
      image.alt = '';
      image.onload = () => tile.append(image);
      image.src = src;
    }
    tile.onclick = () => openPhoto(tile);
    grid.append(tile);
  }

  function openPhoto(tile) {
    if (dialog.open) return;
    selected = tile;
    const image = tile.querySelector('img');
    photo.replaceChildren();
    if (image) photo.append(image.cloneNode());
    dialog.showModal();
    const rect = tile.getBoundingClientRect();
    const ratio = image ? image.naturalWidth/image.naturalHeight : .75;
    const width = Math.min(dialog.clientWidth*.91,dialog.clientHeight*.86*ratio,960);
    const height = width/ratio;
    const px = n => n+'px';
    const timing = {
      duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 460,
      easing:'cubic-bezier(.25,.1,.25,1)',fill:'both'
    };
    // Animate the crop window so the image keeps its original proportions.
    zoom = photo.animate([
      {left:px(rect.left),top:px(rect.top),width:px(rect.width),height:px(rect.height)},
      {left:px((dialog.clientWidth-width)/2),top:px((dialog.clientHeight-height)/2),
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
