(() => {
  const key='jshj-20270424:theme';
  const system=matchMedia('(prefers-color-scheme: dark)');
  const root=document.documentElement;
  const sheet=document.getElementById('nightStyle');
  let preference;
  try{preference=localStorage.getItem(key)}catch{}
  function apply(){
    const dark=preference==='dark'||(preference!=='light'&&system.matches);
    const mode=dark?'dark':'light';
    root.dataset.theme=mode;
    sheet.media=dark?'all':'not all';
    document.querySelector('meta[name="theme-color"]').content=dark?'#151d1b':'#edece5';
    document.querySelectorAll('meta[name="color-scheme"],meta[name="supported-color-schemes"]').forEach(meta=>meta.content='only '+mode);
    const button=document.getElementById('themeToggle');
    if(button){
      const label=dark?'라이트모드로 전환':'다크모드로 전환';
      button.title=label;
      button.setAttribute('aria-label',label);
    }
  }
  apply();
  document.addEventListener('DOMContentLoaded',()=>{
    apply();
    document.getElementById('themeToggle')?.addEventListener('click',()=>{
      preference=root.dataset.theme==='dark'?'light':'dark';
      try{localStorage.setItem(key,preference)}catch{}
      apply();
    });
  });
  if(system.addEventListener)system.addEventListener('change',apply);
  else system.addListener(apply);
  window.addEventListener('storage',e=>{
    if(e.key===key||e.key===null){preference=e.newValue;apply()}
  });
})();