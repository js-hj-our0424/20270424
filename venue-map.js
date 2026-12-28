(() => {
  const id = wedding.naverMapClientId?.trim();
  if (!id) return;
  const preview = document.getElementById('mapPreview');
  const panel = document.getElementById('venueMap');

  const script = document.createElement('script');
  script.src = 'https://oapi.map.naver.com/openapi/v3/maps.js?' + new URLSearchParams({
    ncpKeyId:id
  });
  window.navermap_authFailure = script.onerror = () => { panel.hidden = true; preview.hidden = false; };
  script.onload = () => {
    if (!window.naver?.maps?.Map) return;
    const maps = window.naver.maps;
    // https://www.songdocatholic.org/location-contact
    const center = new maps.LatLng(wedding.destination.lat,wedding.destination.lng);
    panel.hidden = false;
    const map = new maps.Map(panel,{center,zoom:16,zoomControl:true,
      zoomControlOptions:{style:maps.ZoomControlStyle.SMALL,position:maps.Position.TOP_RIGHT},
      draggable:true,pinchZoom:true,scrollWheel:false});
    new maps.Marker({position:center,map,title:wedding.venue});
    preview.hidden = true;
  };
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry=>entry.isIntersecting)) return;
    observer.disconnect();
    document.head.append(script);
  });
  observer.observe(document.getElementById('address'));
})();



