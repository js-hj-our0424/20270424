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
  const start=new Date(wedding.date+'T'+wedding.time+':00+09:00');
  const end=new Date(start.getTime()+wedding.durationMinutes*60000);
  const stamp=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const title=wedding.groom+' & '+wedding.bride+' 결혼식';
  const place=wedding.venue+' · '+wedding.address;
  const escape=s=>s.replace(/[\\;,]/g,c=>'\\'+c).replace(/\r?\n/g,'\\n');
  const encoder=new TextEncoder();
  function fold(line){
    let bytes=0,out='';
    for(const char of line){
      const n=encoder.encode(char).length;
      if(bytes+n>75){out+='\r\n ';bytes=1}
      out+=char;bytes+=n;
    }
    return out;
  }
  let calendarUrl;
  el('saveDate').onclick=()=>{
    show('결혼식 일정 저장',new Intl.DateTimeFormat('ko-KR',{dateStyle:'full',timeStyle:'short',timeZone:'Asia/Seoul'}).format(start)+'\n'+wedding.venue);
    if(!calendarUrl){
      const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//JSHJ//Wedding//KO','CALSCALE:GREGORIAN',
        'BEGIN:VEVENT','UID:20270424@js-hj-our0424.github.io','DTSTAMP:'+stamp(new Date()),
        'DTSTART:'+stamp(start),'DTEND:'+stamp(end),'SUMMARY:'+escape(title),'LOCATION:'+escape(place),
        'END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
      calendarUrl=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));
    }
    link('휴대폰 캘린더에 저장 (.ics)',calendarUrl).download='wedding-20270424.ics';
    link('Google 캘린더에 추가','https://calendar.google.com/calendar/render?'+new URLSearchParams({
      action:'TEMPLATE',text:title,dates:stamp(start)+'/'+stamp(end),location:place,ctz:'Asia/Seoul'
    }));
  };
})();