(() => {
  const id = wedding.naverMapClientId?.trim();
  if (!id) return;
  const preview = document.getElementById('mapPreview');
  const panel = document.getElementById('venueMap');

  let ready;
  window.mapReady=new Promise(resolve=>{ready=resolve});
  const script = document.createElement('script');
  script.src = 'https://oapi.map.naver.com/openapi/v3/maps.js?' + new URLSearchParams({
    ncpKeyId:id
  });
  window.navermap_authFailure = script.onerror = () => { panel.hidden = true; preview.hidden = false; ready(); };
  script.onload = () => {
    try{
    if (!window.naver?.maps?.Map) return script.onerror();
    const maps = window.naver.maps;
    // https://www.songdocatholic.org/location-contact
    const center = new maps.LatLng(wedding.destination.lat,wedding.destination.lng);
    panel.hidden = false;
    const map = new maps.Map(panel,{center,zoom:16,zoomControl:true,
      zoomControlOptions:{style:maps.ZoomControlStyle.SMALL,position:maps.Position.TOP_RIGHT},
      draggable:true,pinchZoom:true,scrollWheel:false});
    new maps.Marker({position:center,map,title:wedding.venue});
    preview.hidden = true;
    maps.Event.addListener(map,'tilesloaded',ready);
    panel.closest('.location').addEventListener('sheetshown',()=>{
      map.setSize(new maps.Size(panel.clientWidth,panel.clientHeight));
    });
    }catch{script.onerror()}
  };
  document.head.append(script);
})();



