(() => {
  const get = id => document.getElementById(id);
  const attendee = get('attendee'), writer = get('writer'), message = get('message');
  const answer = get('answerState'), state = get('bookState'), form = get('letterForm');
  const responses = [...document.querySelectorAll('#rsvp button[data-status]')];
  const box = get('mailBox'), notes = get('notes'), pause = get('pauseMail');
  const prev = get('prevMail'), next = get('nextMail');
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const preview = location.protocol === 'file:' || (local && !new URLSearchParams(location.search).has('live'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let db, connection, entries = [], timer, paused = reduced.matches, moving = false;
  const key = 'jshj-20270424:demo';
  const music=get('piano');
  if(wedding.music){
    const player=new Audio();
    player.preload='auto';
    window.musicReady=new Promise(done=>{
      for(const event of ['canplay','error'])player.addEventListener(event,done,{once:true});
    });
    player.loop=true;
    player.volume=.32;
    function begin(){
      if(!background()&&player.paused)player.play().catch(sync);
    }
    window.addEventListener('envelopeopening',begin,{once:true});
    player.src=wedding.music;
    music.hidden=false;
    function sync(){
      music.textContent=player.paused?'♫':'Ⅱ';
      music.setAttribute('aria-label',player.paused?'배경음악 재생':'배경음악 일시정지');
      music.setAttribute('aria-pressed',String(!player.paused));
    }
    let away=false,blurred=false,frozen=false,resumeMusic=false;
    let frame=0,check=0,lastFrame=0,stalled=false;
    const background=()=>away||blurred||frozen||document.hidden||
      document.visibilityState==='hidden'||document.webkitHidden;
    function updatePlayback(){
      if(background()||stalled){
        if(!player.paused){
          resumeMusic=true;
          player.pause();
        }
      }else if(resumeMusic){
        resumeMusic=false;
        player.play().catch(sync);
      }
      sync();
    }
    // Some in-app browsers stop drawing before reporting visibility changes.
    function watchFrame(){
      frame=0;
      lastFrame=performance.now();
      if(stalled){
        stalled=false;
        updatePlayback();
      }
      if(!player.paused)frame=requestAnimationFrame(watchFrame);
    }
    function monitor(){
      if(background()){
        updatePlayback();
        return;
      }
      if(!frame){
        lastFrame=performance.now();
        frame=requestAnimationFrame(watchFrame);
      }
      if(!check)check=setInterval(()=>{
        if(performance.now()-lastFrame>1500)stalled=true;
        if(stalled||background())updatePlayback();
      },500);
      sync();
    }
    player.onplay=monitor;
    player.onplaying=monitor;
    player.onpause=()=>{
      if(player.paused){
        clearInterval(check);
        check=0;
        if(!stalled){cancelAnimationFrame(frame);frame=0}
      }
      sync();
    };
    for(const event of ['visibilitychange','webkitvisibilitychange'])
      document.addEventListener(event,updatePlayback,true);
    document.addEventListener('freeze',()=>{frozen=true;updatePlayback()});
    document.addEventListener('resume',()=>{frozen=false;updatePlayback()});
    window.addEventListener('pagehide',()=>{away=true;updatePlayback()});
    window.addEventListener('pageshow',()=>{away=false;updatePlayback()});
    window.addEventListener('blur',()=>{blurred=true;updatePlayback()});
    function regainFocus(){
      blurred=false;
      updatePlayback();
    }
    window.addEventListener('focus',regainFocus);
    // A real touch also restores focus in WebViews that omit the focus event.
    document.addEventListener('pointerdown',e=>{
      if(!e.isTrusted||!blurred||music.contains(e.target))return;
      regainFocus();
    },true);
    music.onclick=async e=>{
      window.removeEventListener('envelopeopening',begin);
      if(e.isTrusted)blurred=false;
      if(background())return;
      resumeMusic=false;
      if(!player.paused)return player.pause();
      try{await player.play()}catch{if(background())return;sync();music.textContent='!';music.setAttribute('aria-label','음악을 불러오지 못했어요. 다시 재생')}
    };
  }
  function deliver(){
    if(reduced.matches)return;
    const scene=get('delivery');
    scene.hidden=false;
    setTimeout(()=>scene.hidden=true,2450);
  }
  function demo(){
    const read = () => JSON.parse(localStorage.getItem(key) || '{"notes":[]}');
    const save = data => {localStorage.setItem(key,JSON.stringify(data));render(data.notes)};
    return {
      uid:'preview',
      listen(ready){
        render(read().notes);
        ready();
      },
      async cancelAttendance(){const data=read();delete data.attendance;save(data)},
      readAttendance:async()=>read().attendance,
      async attend(name,side,status,headcount){save({...read(),attendance:{name,side,status,headcount,createdAt:Date.now()}})},
      async send(name,text,privateNote){
        const data = read();
        const list=privateNote ? (data.privateNotes ??= []) : data.notes; list.unshift({id:String(Date.now()),uid:'preview',name,text,createdAt:Date.now()});
        save(data);
      },
      async mine(){return read().privateNotes || []}, async remove(id,privateNote){const data=read();const field=privateNote?"privateNotes":"notes";data[field]=data[field].filter(n=>n.id!==id);save(data)}
    };
  }
  async function cloud(){
    const base = 'https://www.gstatic.com/firebasejs/11.10.0/firebase-';
    const [app,auth,f] = await Promise.all(['app','auth','firestore'].map(part=>import(base+part+'.js')));
    const projectId = 'jshj-mobilewedding';
    const firebase = app.initializeApp({projectId,authDomain:projectId+'.firebaseapp.com',
      apiKey:'AIzaSyDDuz_kuqXpFtT001d7KPd6Dlgbjo3wfA4',appId:'1:343579571662:web:a9d823a3564f71b79a67f9'});
    const login = auth.getAuth(firebase);
    await login.authStateReady();
    const {uid} = login.currentUser || (await auth.signInAnonymously(login)).user;
    const store = f.getFirestore(firebase), book = f.collection(store,'guestbook'), locked = f.collection(store,'privateGuestbook');
    return {
      uid,
      listen(ready){
        f.onSnapshot(f.query(book,f.orderBy('createdAt','desc')), {includeMetadataChanges:true}, snap=>{
          if (!snap.metadata.hasPendingWrites && !snap.metadata.fromCache){
            render(snap.docs.map(d=>({id:d.id,...d.data(),createdAt:d.data().createdAt.toMillis()})));
            ready();
          }
        },()=>{ready();state.textContent='편지를 불러오지 못했어요. 새로고침해 주세요.'});
      },
      async uploadPart(item,sender,report){
        const {file,id,part,receipt}=item;
        const token=await login.currentUser.getIdToken();
        return new Promise((resolve,reject)=>{
          const xhr=new XMLHttpRequest();
          xhr.open('POST','https://jshj-wedding-photo.stuffy326.workers.dev/photo');
          xhr.setRequestHeader('Authorization','Bearer '+token);
          xhr.setRequestHeader('X-Sender',encodeURIComponent(sender));
          xhr.setRequestHeader('X-Filename',encodeURIComponent(file.name));
          // The original photo endpoint accepts only single-file headers.
          if(file.size>partSize) xhr.setRequestHeader('X-Transfer',[id,part,file.size].join(':'));
          if(receipt)xhr.setRequestHeader('X-Receipt',receipt);
          xhr.timeout=600000;
          xhr.responseType='json';
          xhr.upload.onprogress=e=>{if(e.lengthComputable)report(.95*e.loaded/e.total)};
          xhr.onerror=xhr.ontimeout=()=>reject(new Error('network'));
          xhr.onload=()=>{
            if(xhr.status!==200 || xhr.response?.ok!==true)return reject(new Error(String(xhr.status)));
            report(1);
            resolve(xhr.response.receipt);
          };
          xhr.send(file.slice(part*partSize,(part+1)*partSize,'application/octet-stream'));
        });
      },
      cancelAttendance(){return f.deleteDoc(f.doc(store,'attendance',uid))},
      async readAttendance(){return (await f.getDocFromServer(f.doc(store,'attendance',uid))).data()},
      attend(name,side,status,headcount){return f.setDoc(f.doc(store,'attendance',uid),{name,side,status,headcount,createdAt:f.serverTimestamp()})},
      send(name,text,privateNote){return f.addDoc(privateNote?locked:book,{uid,name,text,createdAt:f.serverTimestamp()})},
      async mine(){const result=await f.getDocs(f.query(locked,f.where('uid','==',uid)));return result.docs.map(d=>({id:d.id,...d.data(),createdAt:d.data().createdAt.toMillis()}))},
      remove(id,privateNote){return f.deleteDoc(f.doc(privateNote?locked:book,id))}
    };
  }
  function connect(){
    if (!connection) connection = (preview ? Promise.resolve(demo()) : cloud()).then(api=>{
      db = api;
      api.restored=get('rsvp').hidden?Promise.resolve():restoreAttendance(api);
      api.firstLetters=new Promise(done=>api.listen(done));
      return db;
    }).catch(error=>{connection=null;throw error});
    return connection;
  }
  if (preview) get('storageNote').hidden=false;
  // Retry on entry if initial authentication failed.
  form.closest('.replies').addEventListener('sheetshown',()=>{
    if(!connection)connect().catch(()=>state.textContent='방명록 연결을 확인해 주세요.');
    fit();
  });
  // Upload only. Never request a download URL or enumerate bucket objects.
  const files=get('giftFiles'), pick=get('pickPhotos'), send=get('sendPhotos');
  const sender=get('photoSender'), clear=get('clearPhotos'), selection=get('photoSelection');
  const result=get('photoResult'), progress=get('photoProgress');
  const partSize=50000000;
  const supported=/\.(jpe?g|png|webp|heic|heif|mp4|mov|m4v|webm)$/i;
  let queue=[], busy=false;
  function resetPhotos(){
    queue=[];
    files.value='';
    selection.hidden=true;
    progress.hidden=true;
    result.textContent='';
  }
  pick.onclick=()=>files.click();
  clear.onclick=resetPhotos;
  files.onchange=()=>{
    const selected=Array.from(files.files);
    // Keep the File references alive for all later slices.
    if(!selected.length)return;
    queue=[];
    selection.hidden=true;
    for(const file of selected){
      if(!file.size || !supported.test(file.name)){
        result.textContent='빈 파일을 제외하고 JPG, PNG, WebP, HEIC, HEIF, MP4, MOV, M4V, WebM 중에서 선택해 주세요.';
        return;
      }
    }
    queue=selected.map(file=>({file,id:file.size>partSize?crypto.randomUUID():null,part:0,receipt:null}));
    if(!sender.value) sender.value=attendee.value;
    selection.hidden=false;
    send.textContent=preview?'전송 미리보기':'두 사람에게 보내기';
    result.textContent=queue.length+'개를 선택했어요.'+(preview?' 미리보기에서는 실제로 전송되지 않아요.':'');
  };
  send.onclick=async()=>{
    if(!queue.length||busy)return;
    busy=true;
    pick.disabled=send.disabled=clear.disabled=sender.disabled=true;
    progress.hidden=false;
    const count=queue.length;
    const label=sender.value.trim();
    const total=queue.reduce((bytes,item)=>bytes+item.file.size,0);
    let completed=0;
    progress.value=queue[0].part*partSize/total;
    result.textContent='전송을 준비하고 있어요.';
    try{
      const api=preview?null:await connect();
      while(queue.length){
        const item=queue[0],file=item.file;
        const parts=Math.ceil(file.size/partSize);
        let waits=0;
        while(item.part<parts){
          const offset=item.part*partSize;
          const length=Math.min(partSize,file.size-offset);
          const report=fraction=>{progress.value=(completed+offset+length*fraction)/total};
          result.textContent=(count-queue.length+1)+' / '+count+(parts>1?' · '+(item.part+1)+' / '+parts+'조각':'')+(preview?' 미리보기':' 보내는 중…');
          if(preview){
            await new Promise(resolve=>setTimeout(resolve,300));
          }else{
            try{
              item.receipt=await api.uploadPart(item,label,report);
            }catch(error){
              if(error.message!=='429' || ++waits>3)throw error;
              result.textContent='전송 대기 중 · 1분 뒤 자동으로 이어서 보내요.';
              await new Promise(resolve=>setTimeout(resolve,61000));
              continue;
            }
          }
          report(1);
          item.part++;
          waits=0;
        }
        completed+=file.size;
        queue.shift();
      }
      resetPhotos();
      result.textContent=preview?'미리보기 완료 · 파일은 전송되지 않았어요.':'소중한 순간을 선물해 주셔서 감사합니다.';
    }catch(error){
      progress.hidden=true;
      send.textContent='이어서 보내기';
      result.textContent=error.message==='415'?'지원하지 않는 파일 형식이에요.': '전송이 중단됐어요. 이 화면에서 이어서 보낼 수 있어요.';
    }finally{
      busy=false;
      pick.disabled=send.disabled=clear.disabled=sender.disabled=false;
    }
  };
  function filled(field){
    if(field.value.trim()) return true;
    field.setCustomValidity('내용을 입력해 주세요.');
    field.reportValidity();
    field.setCustomValidity('');
    return false;
  }
  const selected = status=>{
    if(status==='불참석')guests.value='0';
    else if(guests.value==='0')guests.value='1';
    responses.forEach(b=>{
    const active=b.dataset.status===status;
    b.setAttribute('aria-pressed',String(active));
    b.setAttribute('aria-label',b.dataset.status+(active?' 응답 취소':''));
    });
  };
  const guests=get('headcount'),guestSide=get('guestSide');
  function linkedSide(){
    const code=new URLSearchParams(location.hash.slice(1)).get('side');
    return code==='g'?'정석':code==='b'?'혜정':'';
  }
  guestSide.value=linkedSide();
  guestSide.onchange=()=>{
    attendanceRevision++;
    selected('');
    answer.textContent='참석 여부를 눌러 변경 내용을 전달해 주세요.';
  };
  const absent=new Option('0명','0');
  absent.hidden=absent.disabled=true;
  guests.add(absent);
  for(let n=2;n<=6;n++)guests.add(new Option(n+'명',String(n)));
  const thanks=n=>(n?'본인 포함 '+n+'명 참석':'불참석')+' · 다시 누르면 응답이 취소돼요.';
  const popup=get('rsvpDialog'),openRsvp=get('openRsvp'),summary=get('replySummary');
  const invitation=summary.textContent,replyLabel=openRsvp.textContent;
  let confirmed=null,attendanceKnown=false;
  const reminder=get('rsvpReminder'),reminderKey='jshj-20270424:reminded';
  let lastReminder='',dismissed=false;
  window.promptAttendance=proceed=>{
    const day=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
    if(dismissed||day>=wedding.date||get('rsvp').hidden||!attendanceKnown||confirmed||openRsvp.disabled||lastReminder===day)return false;
    try{if([day,'dismissed'].includes(localStorage.getItem(reminderKey)))return false}catch{}
    get('replyNow').onclick=()=>{reminder.close();openRsvp.click()};
    get('replyLater').onclick=()=>{
      dismissed=true;
      try{localStorage.setItem(reminderKey,'dismissed')}catch{}
      reminder.close();
      proceed();
    };
    reminder.showModal();
    lastReminder=day;
    try{localStorage.setItem(reminderKey,day)}catch{}
    return true;
  };
  function summarize(record){
    confirmed=record;
    summary.textContent=!record?invitation:record.status==='참석'
      ?'✓ 참석 예정 · 총 '+record.headcount+'명':'✓ 불참석으로 전달했어요.';
    openRsvp.textContent=record?'응답 변경':replyLabel;
  }
  openRsvp.onclick=()=>{
    if(confirmed){
      attendee.value=confirmed.name;
      if(!customWriter)writer.value=confirmed.name;
      guestSide.value=confirmed.side||linkedSide();
      guests.value=String(confirmed.headcount||1);
    }
    selected(confirmed?.status||'');
    answer.textContent=confirmed?thanks(confirmed.headcount):'성함을 쓰고 참석 여부를 선택해 주세요.';
    popup.showModal();
  };
  get('closeRsvp').onclick=()=>popup.close();
  function normalize(record){
    if(!record)return null;
    if(!record.status&&['정석','혜정'].includes(record.side)){
      return {name:record.name,side:record.side,status:'참석',headcount:1+(record.companions||0)};
    }
    return record;
  }
  let attendanceRevision=0;
  const attendanceKey=api=>'jshj-20270424:rsvp:'+api.uid;
  function rememberAttendance(api,record){
    record=normalize(record);
    if(preview)return;
    try{
      if(record)localStorage.setItem(attendanceKey(api),JSON.stringify({name:record.name,side:record.side,status:record.status,headcount:record.headcount}));
      else localStorage.removeItem(attendanceKey(api));
    }catch{} // Browser storage may be unavailable.
  }
  async function restoreAttendance(api){
    if(attendanceRevision)return;
    const initialName=attendee.value;
    function show(record){
      record=normalize(record);
      const valid=record && typeof record.name==='string' && record.name.trim() &&
        record.name.length<=30 && (!initialName||initialName===record.name) && responses.some(b=>b.dataset.status===record.status);
      summarize(valid?record:null);
      const name=valid?record.name:initialName;
      guestSide.value=valid&&['정석','혜정'].includes(record.side)?record.side:linkedSide();
      window.prepareNameFonts(name);
      attendee.value=name;
      if(!customWriter)writer.value=name;
      guests.value=String(valid&&record.headcount>0?record.headcount:1);
      selected(valid?record.status:'');
      answer.textContent=valid?thanks(record.headcount):'성함을 쓰고 참석 여부를 선택해 주세요.';
    }
    if(!preview){
      try{show(JSON.parse(localStorage.getItem(attendanceKey(api))))}catch{}
    }
    try{
      const record=await api.readAttendance();
      attendanceKnown=true;
      if(attendanceRevision)return;
      rememberAttendance(api,record);
      show(record);
    }catch{} // Keep the confirmed local copy if reads are restricted or offline.
    await window.prepareNameFonts(attendee.value);
  }
  window.addEventListener('hashchange',()=>{
    attendanceRevision++;
    summarize(null);
    guestSide.value=linkedSide();
    guests.value='1';
    selected('');
    answer.textContent='성함을 쓰고 참석 여부를 선택해 주세요.';
  });
  let customWriter = false;
  writer.addEventListener('input',()=>{
    customWriter = !!writer.value.trim() && writer.value !== attendee.value;
  });
  attendee.addEventListener('input',()=>{
    if(!customWriter) writer.value = attendee.value;
  });
  guests.onchange=()=>{attendanceRevision++;selected('');answer.textContent='본인 포함 '+guests.value+'명 · 참석 여부를 선택해 주세요.'};
  attendee.oninput=()=>{attendanceRevision++;selected('');answer.textContent='성함을 쓰고 참석 여부를 선택해 주세요.'};
  for(const button of responses) button.onclick=async()=>{
    if(!filled(attendee)) return;
    const cancel=button.getAttribute('aria-pressed')==='true';
    const side=guestSide.value;
    if(!side&&!cancel){
      answer.textContent='신랑 측 또는 신부 측을 선택해 주세요.';
      guestSide.focus();
      return;
    }
    const name=attendee.value.trim(),status=button.dataset.status,headcount=status==='참석'?Math.max(1,Number(guests.value)):0;
    openRsvp.disabled=guestSide.disabled=guests.disabled=true;
    responses.forEach(b=>b.disabled=true);
    attendanceRevision++; attendee.readOnly=true;
    answer.textContent=cancel?'응답을 취소하고 있어요.':'응답을 전달하고 있어요.';
    try{
      const api=await connect();
      if(cancel){
        await api.cancelAttendance();
        attendanceKnown=true;
        rememberAttendance(api,null);
        selected('');
        guests.value='1';
        summarize(null);
        summary.textContent='응답이 취소되었어요.';
        popup.close();
        return;
      }
      await api.attend(name,side,status,headcount);
      attendanceKnown=true;
      rememberAttendance(api,{name,side,status,headcount});
      summarize({name,side,status,headcount});
      popup.close();
      selected(status);
      answer.textContent=thanks(headcount);
      if(!writer.value) writer.value=name;
    }catch{answer.textContent=cancel?'취소하지 못했어요. 기존 응답은 유지됩니다.':'저장하지 못했어요. 연결을 확인하고 다시 눌러 주세요.'}
    finally{openRsvp.disabled=guestSide.disabled=guests.disabled=false;attendee.readOnly=false;responses.forEach(b=>b.disabled=false)}
  };
  const sealed = get('sealed'), manage = get('manageSealed'), dialog = get('privateDialog');
  const choices = [...form.querySelectorAll('[name=visibility]')];
  function visibilityChanged(){
    manage.hidden = !sealed.checked;
    state.textContent = sealed.checked ? '비공개 편지는 아래 목록에 표시되지 않아요.' : '이름과 글이 공개돼요.';
  }
  choices.forEach(input=>input.onchange=visibilityChanged);
  visibilityChanged();
  manage.onclick=async()=>{
    const list=get('privateList');
    list.textContent='불러오는 중…';
    dialog.showModal();
    try{
      const api=await connect();
      const mine=await api.mine();
      list.replaceChildren();
      if(!mine.length) list.textContent='보낸 비공개 편지가 없어요.';
      for(const item of mine.sort((a,b)=>b.createdAt-a.createdAt)){
        const row=card(item,true);
        list.append(row);
      }
    }catch{list.textContent='비공개 편지를 불러오지 못했어요.'}
  };
  get('closePrivate').onclick=()=>dialog.close();
  dialog.onclose=()=>{get('privateList').replaceChildren();schedule()};

  form.onsubmit=async event=>{
    event.preventDefault();
    if(!filled(writer)||!filled(message)||form.querySelector('[type=submit]').disabled) return;
    const button=form.querySelector('[type=submit]');
    const privateNote=sealed.checked;
    choices.forEach(input=>input.disabled=true);
    button.disabled=writer.readOnly=message.readOnly=true;
    state.textContent='편지를 보내고 있어요.';
    try{
      await (await connect()).send(writer.value.trim(),message.value.trim(),privateNote);
      message.value='';
      deliver();
      state.textContent='따뜻한 마음이 두 사람에게 전해졌습니다.';
    }catch{state.textContent='저장하지 못했어요. 잠시 후 다시 시도해 주세요.'}
    finally{choices.forEach(input=>input.disabled=false);button.disabled=writer.readOnly=message.readOnly=false}
  };

  function card(item,privateNote=false){
    const node=document.createElement('article');
    node.className='note';
    node.innerHTML='<header><span></span><time></time></header><p></p>';
    node.querySelector('span').textContent='From. '+item.name;
    node.querySelector('time').textContent=new Date(item.createdAt).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'});
    node.querySelector('p').textContent=item.text;
    if(!privateNote){
      const open=document.createElement('button');
      open.className='readNote';
      open.setAttribute('aria-haspopup','dialog');
      open.append(node.querySelector('span'),node.querySelector('p'));
      node.replaceChildren(open);
      open.onclick=()=>{
        reader.querySelector('strong').textContent='From. '+item.name;
        reader.querySelector('p').textContent=item.text;
        reader.showModal();
        schedule();
      };
    }

    if(item.uid===db.uid){
      const button=document.createElement('button');
      button.textContent='삭제';
      button.onclick=async()=>{
        if(!confirm('이 편지를 삭제할까요?'))return;
        button.disabled=true;
        try{await db.remove(item.id,privateNote);if(privateNote){node.remove();if(!get("privateList").childElementCount) dialog.close();}state.textContent='편지를 삭제했어요.'}
        catch{state.textContent='삭제하지 못했어요. 다시 시도해 주세요.';button.disabled=false}
      };
      (privateNote?node.querySelector('header'):node).append(button);
    }
    return node;
  }
  const reader=get('readLetter');
  get('closeLetter').onclick=()=>reader.close();
  reader.onclose=()=>{
    reader.querySelector('p').textContent='';
    if(notes.contains(document.activeElement) && !document.activeElement.matches(':focus-visible')) document.activeElement.blur();
    schedule();
  };
  let first=0, capacity=1, motion;
  function windowRows(start,count){
    return Array.from({length:count},(_,i)=>card(entries[(start+i)%entries.length]));
  }
  function paint(){
    if(motion){motion.cancel();motion=null}
    moving=false;
    notes.replaceChildren(...windowRows(first,Math.min(entries.length,capacity)));
    if(!entries.length) notes.textContent='첫 번째 축하 편지를 기다리고 있어요.';
    schedule();
  }
  function fit(){
    const height=box.clientHeight;
    capacity=Math.max(1,Math.floor(height/40));
    notes.style.setProperty('--row-height',height/capacity+'px');
    first=0;
    paint();
  }
  function render(items){
    entries=items;
    first=0;
    
    paint();
  }
  function schedule(){
    clearTimeout(timer);
    const overflow=entries.length>capacity;
    pause.hidden=prev.hidden=next.hidden=!overflow;
    pause.textContent=paused?'재생':'멈춤';
    if(box.clientHeight && overflow && !paused && !moving && !document.hidden && !reader.open && !dialog.open && !notes.matches(':focus-within'))
      timer=setTimeout(()=>slide(1),3000);
  }
  function slide(step){
    if(moving || entries.length<=capacity)return;
    clearTimeout(timer);
    moving=true;
    const count=Math.abs(step);
    const target=(first+step+entries.length)%entries.length;
    if(step<0) notes.prepend(...windowRows(target,count));
    else notes.append(...windowRows(first+capacity,count));
    const delta=box.clientHeight*count/capacity;
    const frames=[{transform:'translateY(0)'},{transform:'translateY(-'+delta+'px)'}];
    const current=motion=notes.animate(step>0?frames:frames.reverse(),{duration:reduced.matches?0:390,easing:'ease-in-out',fill:'forwards'});
    current.onfinish=()=>{
      if(current!==motion)return;
      first=target;
      paint();
    };
  }
  pause.onclick=()=>{paused=!paused;schedule()};
  prev.onclick=()=>slide(-capacity);
  next.onclick=()=>slide(capacity);
  notes.addEventListener('focusin',()=>clearTimeout(timer));
  notes.addEventListener('focusout',()=>setTimeout(schedule,0));
  new ResizeObserver(fit).observe(box);
  document.addEventListener('visibilitychange',schedule);
  const startup=connect();
  window.attendanceReady=startup.then(api=>api.restored).catch(()=>{});
  window.guestbookReady=startup.then(async api=>{
    await api.firstLetters;
    if(entries.length&&document.fonts){
      const sample=entries.slice(0,8).map(x=>x.name+x.text).join('');
      await document.fonts.load('18px NanumSeongSirCe',sample);
    }
  }).catch(()=>{});
})();