(() => {
  const el=id=>document.getElementById(id);
  const dialog=el('guestTools'),options=el('toolOptions');
  function show(title,note){
    options.replaceChildren();
    el('toolTitle').textContent=title;
    el('toolNote').textContent=note;
    dialog.showModal();
  }
  function link(label,href,parent=options){
    const a=document.createElement('a');
    a.textContent=label;
    a.href=href;
    if(href.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
    parent.append(a);
    return a;
  }
  const {name,lat,lng}=wedding.destination;
  el('map').onclick=()=>{
    show('길찾기',name+'\n'+wedding.address);
    const dest=encodeURIComponent(name);
    link('네이버 지도','nmap://navigation?dlat='+lat+'&dlng='+lng+'&dname='+dest+'&appname='+encodeURIComponent('https://js-hj-our0424.github.io/20270424/'));
    link('카카오맵','https://map.kakao.com/link/to/'+dest+','+lat+','+lng);
    link('티맵','tmap://route?goalname='+dest+'&goalx='+lng+'&goaly='+lat);
    link('앱이 열리지 않으면 웹 지도로 보기',el('mapPreview').href).className='webFallback';
  };
  const list=wedding.contacts.map(c=>({...c,phone:c.phone.replace(/[ ()-]/g,'')})).filter(c=>/^\+?\d{8,15}$/.test(c.phone));
  el('contactUs').hidden=!list.length;
  el('contactUs').onclick=()=>{
    show('연락하기','전화 또는 문자를 선택해 주세요.');
    for(const {label,phone} of list){
      const row=document.createElement('div');
      const title=document.createElement('span');
      title.textContent=label;
      row.append(title);
      link('전화','tel:'+phone,row).setAttribute('aria-label',label+' 전화');
      link('문자','sms:'+phone,row).setAttribute('aria-label',label+' 문자');
      options.append(row);
    }
  };

  function add(parent,tag,text=''){
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  }
  function icon(control,d){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',d);
    svg.append(path);
    control.prepend(svg);
  }
  let giftTimer;
  for(const person of wedding.contacts.filter(c=>['groom','bride'].includes(c.role))){
    const {label,bank,account,holder}=person;
    const card=add(el('giftDetails'),'article');
    card.setAttribute('aria-label',label);
    add(card,'h3',label);
    const phone=person.phone.replace(/[ ()-]/g,'');
    const validPhone=/^\+?\d{8,15}$/.test(phone);
    const actions=add(card,'div');
    if(validPhone){
      icon(link('전화','tel:'+phone,actions),'M5 3h3l2 5-2.5 2a15 15 0 0 0 6.5 6.5l2-2.5 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z');
      icon(link('문자','sms:'+phone,actions),'M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H10l-6 3 1-3a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3Z M7 9h10M7 13h6');
    }
    if(bank&&account&&holder){
      const gift=add(actions,'button','축의금 보내기');
      icon(gift,'M4 5h16q2 0 2 2v11q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Z M2 7l5 4M22 7l-5 4M12 16l-3.4-3.4C6 9.5 10 7 12 10c2-3 6-.5 3.4 2.6Z');
      gift.type='button';
      const note=add(card,'output');
      const digits=account.replace(/\D/g,'');
      gift.onclick=async()=>{
        for(const output of el('giftDetails').querySelectorAll('output'))output.replaceChildren();
        clearTimeout(giftTimer);
        try{
          await navigator.clipboard.writeText(digits);
          note.textContent=bank+' · '+holder+' 계좌번호를 복사했어요.';
          giftTimer=setTimeout(()=>note.replaceChildren(),3500);
        }catch{
          note.textContent=bank+' · '+holder+' 계좌번호를 길게 눌러 복사해 주세요.';
          add(note,'strong',digits);
        }
      };
    }
  }
})();
