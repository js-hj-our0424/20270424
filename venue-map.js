(() => {
  const id = wedding.naverMapClientId?.trim();
  if (!id) return;
  const panel = document.getElementById('venueMap');

  const script = document.createElement('script');
  script.src = 'https://oapi.map.naver.com/openapi/v3/maps.js?' + new URLSearchParams({
    ncpKeyId:id, submodules:'geocoder', callback:'initVenueMap'
  });
  window.navermap_authFailure = script.onerror = () => { panel.hidden = true; };
  window.initVenueMap = () => {
    const maps = window.naver.maps;
    maps.Service.geocode({query:wedding.address}, (status,response) => {
      if (status !== maps.Service.Status.OK) return;
      const address = response.v2.addresses[0];
      if (!address) return;
      const center = new maps.LatLng(Number(address.y),Number(address.x));
      panel.hidden = false;
      const map = new maps.Map(panel,{center,zoom:16,zoomControl:true,scrollWheel:false});
      new maps.Marker({position:center,map,title:wedding.venue});
    });
  };
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry=>entry.isIntersecting)) return;
    observer.disconnect();
    document.head.append(script);
  });
  observer.observe(document.getElementById('address'));
})();
