/* MALUM v9 — local prototype, no remote form submissions. */
(() => {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root=document.body.dataset.root||'';
  const store={read(k,def=null){try{return JSON.parse(localStorage.getItem('malum-v9:'+k))??def;}catch{return def;}},write(k,v){try{localStorage.setItem('malum-v9:'+k,JSON.stringify(v));return true;}catch{return false;}},remove(k){try{localStorage.removeItem('malum-v9:'+k);}catch{}}};
  const escapeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const download=(text,name,type='text/plain;charset=utf-8')=>{const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
  let opener=null;
  const closeDialog=d=>{d.close();$$('video',d).forEach(v=>v.pause());};
  $$('[data-open-dialog]').forEach(b=>b.addEventListener('click',()=>{const d=document.getElementById(b.dataset.openDialog);if(!d)return;opener=b;d.showModal();$$('video[data-autoplay]',d).forEach(v=>{if(!reduced)v.play().catch(()=>{});});}));
  $$('dialog').forEach(d=>{if(!d.classList.contains('v9-reference')&&!d.id.startsWith('v9')&&!d.classList.contains('contact-dialog'))return;$$('[data-close]',d).forEach(b=>b.addEventListener('click',()=>closeDialog(d)));d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(d);});d.addEventListener('close',()=>{$$('video',d).forEach(v=>v.pause());opener?.focus({preventScroll:true});});});

  // Media only runs while visible; reduced motion starts paused.
  const mediaObserver=new IntersectionObserver(entries=>entries.forEach(e=>{const v=e.target;if(!e.isIntersecting||document.hidden||(reduced&&!v.hasAttribute('data-always-motion'))||v.dataset.userPaused==='true')v.pause();else if(!v.closest('dialog')||v.closest('dialog').open)v.play().catch(()=>{});}),{threshold:.15});
  $$('video[data-autoplay]').forEach(v=>mediaObserver.observe(v));
  $$('[data-media-toggle]').forEach(b=>{const v=document.getElementById(b.dataset.mediaToggle);if(!v)return;const label=()=>{b.textContent=v.paused?'Oynat ↗':'Duraklat Ⅱ';b.setAttribute('aria-pressed',String(!v.paused));};v.addEventListener('play',label);v.addEventListener('pause',label);b.addEventListener('click',()=>{if(v.paused){v.dataset.userPaused='false';v.play().catch(()=>{});}else{v.dataset.userPaused='true';v.pause();}label();});label();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)$$('video[data-autoplay]').forEach(v=>v.pause());else $$('video[data-autoplay]').forEach(v=>{const r=v.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&(!reduced||v.hasAttribute('data-always-motion'))&&v.dataset.userPaused!=='true'&&(!v.closest('dialog')||v.closest('dialog').open))v.play().catch(()=>{});});});

  // Rotatable globe with keyboard-accessible grid and searchable Turkish names.
  const emojis=[['😀','gülümse mutlu'],['😄','gül kahkaha'],['😂','gülmek komik'],['🥰','sevgi kalp'],['😎','havalı güneş'],['🤔','düşün merak'],['🤯','şaşkın zihin'],['👀','göz bak'],['✨','ışıltı yıldız'],['🔥','ateş'],['❤️','kalp sevgi'],['💙','mavi kalp'],['💚','yeşil kalp'],['💛','sarı kalp'],['👍','beğen tamam'],['👏','alkış'],['🙌','kutlama'],['🙏','teşekkür'],['🤝','anlaşma'],['🧠','beyin bilim'],['💡','fikir ışık'],['📚','kitap tarih'],['🎨','sanat boya'],['🎬','film sinema'],['📷','kamera fotoğraf'],['🌍','dünya'],['🌙','ay gece'],['☀️','güneş'],['🌈','gökkuşağı'],['🚀','roket uzay'],['🛸','uzaylı'],['🦖','dinozor tarih'],['🐱','kedi'],['🐰','tavşan'],['🦉','baykuş'],['🐸','kurbağa'],['🦋','kelebek'],['🌿','yaprak doğa'],['🌻','çiçek'],['🍄','mantar'],['🍎','elma'],['☕','kahve'],['🍿','patlamış mısır'],['🍕','pizza'],['🎉','parti kutlama'],['🎶','müzik'],['🌀','sarmal'],['⚡','enerji şimşek'],['🔮','kristal gelecek'],['💬','sohbet mesaj'],['🕰️','saat zaman'],['🗝️','anahtar'],['🏛️','tarih müze'],['🗿','heykel'],['🧬','bilim dna'],['🔭','teleskop'],['🧪','deney'],['🧭','pusula'],['🪐','gezegen'],['⭐','yıldız'],['🙂','gülümse'],['😅','gülmek ter'],['🤩','hayran'],['🙃','ters'],['🫠','erime'],['😴','uyku'],['🥳','kutlama'],['🤖','robot'],['👻','hayalet'],['😺','kedi gülme'],['💫','yıldız'],['💭','düşünce']];
  const globeInstances=[];
  function createGlobe(trigger){
    const field=document.getElementById(trigger.dataset.emojiTarget);if(!field)return;
    const host=trigger.parentElement, panel=document.createElement('div');panel.className='emoji-popover';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','Emoji küresi');
    panel.innerHTML='<input class="emoji-search" aria-label="Emoji ara" placeholder="Bir duygu ara…"><div class="emoji-sphere" aria-label="Emojileri seç; boş alanı sürükleyerek döndür"></div><div class="emoji-popover-foot"><span>Sürükle · döndür · seç</span><button type="button" class="emoji-grid-toggle">Liste görünümü</button><button type="button" class="emoji-dismiss" aria-label="Emoji seçiciyi kapat">✕</button></div>';
    host.append(panel);trigger.setAttribute('aria-expanded','false');
    const sphere=$('.emoji-sphere',panel), search=$('input',panel);let rot=.3,tilt=.1,drag=null,dragged=false,frame=0,last=0,grid=false,points=[];
    function render(){const box=sphere.getBoundingClientRect(),radius=Math.min(box.width*.43,103);points.forEach(p=>{const x=p.x*Math.cos(rot)-p.z*Math.sin(rot),z=p.x*Math.sin(rot)+p.z*Math.cos(rot),y=p.y*Math.cos(tilt)-z*Math.sin(tilt),zz=p.y*Math.sin(tilt)+z*Math.cos(tilt),scale=.78+zz*.28;p.el.style.transform=`translate(-50%,-50%) translate(${x*radius}px,${y*radius}px) scale(${scale})`;p.el.style.opacity=String(.28+(zz+1)*.36);p.el.style.zIndex=String(Math.round((zz+1)*50));p.el.style.pointerEvents=zz<-.2?'none':'auto';});}
    function tick(now){frame=0;if(panel.hidden||document.hidden||grid)return;if(!drag&&!reduced)rot+=Math.min(32,now-last)*.00012;last=now;render();if(!reduced)frame=requestAnimationFrame(tick);}
    function start(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick);}}
    function fill(){sphere.replaceChildren();const q=search.value.trim().toLocaleLowerCase('tr');const list=emojis.filter(e=>!q||e.join(' ').toLocaleLowerCase('tr').includes(q));points=list.map((entry,i)=>{const y=1-2*(i+.5)/list.length,r=Math.sqrt(1-y*y),angle=i*Math.PI*(3-Math.sqrt(5));const b=document.createElement('button');b.type='button';b.className='emoji-dot';b.textContent=entry[0];b.setAttribute('aria-label',entry[1]+' '+entry[0]);b.title=entry[1];b.addEventListener('click',()=>{if(dragged)return;const a=field.selectionStart??field.value.length,z=field.selectionEnd??a;field.value=field.value.slice(0,a)+entry[0]+field.value.slice(z);field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();field.setSelectionRange(a+entry[0].length,a+entry[0].length);hide();});sphere.append(b);return {x:Math.cos(angle)*r,y,z:Math.sin(angle)*r,el:b};});if(!list.length){const p=document.createElement('p');p.className='emoji-no-results';p.textContent='Bu aramada emoji bulunamadı.';sphere.append(p);}render();}
    function hide(){panel.hidden=true;trigger.setAttribute('aria-expanded','false');cancelAnimationFrame(frame);frame=0;}
    function show(){globeInstances.forEach(g=>g.hide());panel.hidden=false;trigger.setAttribute('aria-expanded','true');fill();start();search.focus();}
    trigger.addEventListener('click',()=>panel.hidden?show():hide());$('.emoji-dismiss',panel).addEventListener('click',()=>{hide();trigger.focus();});$('.emoji-grid-toggle',panel).addEventListener('click',e=>{grid=!grid;panel.classList.toggle('emoji-grid-mode',grid);e.target.textContent=grid?'Küre görünümü':'Liste görünümü';if(!grid)start();});search.addEventListener('input',fill);panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();hide();trigger.focus();}});
    sphere.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};dragged=false;});sphere.addEventListener('pointermove',e=>{if(!drag||grid)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>2)dragged=true;rot+=dx*.012;tilt=Math.max(-1.3,Math.min(1.3,tilt+dy*.008));drag={x:e.clientX,y:e.clientY};render();});const stop=()=>{drag=null;setTimeout(()=>{dragged=false;},50);};sphere.addEventListener('pointerup',stop);sphere.addEventListener('pointercancel',stop);sphere.addEventListener('pointerleave',stop);
    document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!host.contains(e.target))hide();});globeInstances.push({hide,panel});
  }
  $$('[data-emoji-target]').forEach(createGlobe);
  const emojiForm=$('#emojiDemoForm');if(emojiForm)emojiForm.addEventListener('submit',e=>{e.preventDefault();const input=$('#emojiDemoInput');const value=input.value.trim();if(!value)return;const bubble=document.createElement('span');bubble.textContent=value;$('#emojiSent').append(bubble);input.value='';input.focus();globeInstances.forEach(g=>g.hide());});

  // Local outbox: success never implies an email was delivered.
  const contact=$('#contactForm');if(contact)contact.addEventListener('submit',e=>{e.preventDefault();if(!contact.reportValidity())return;const fields=new FormData(contact);const entry={name:String(fields.get('name')).trim(),email:String(fields.get('email')).trim(),message:String(fields.get('message')).trim(),date:new Date().toISOString()};const result=$('#contactResult');if(!entry.name||!entry.message){result.textContent='Adını ve mesajını yazmalısın.';return;}const messages=store.read('outbox',[]);messages.push(entry);const saved=store.write('outbox',messages);result.textContent=saved?'Mesajın bu cihazda kaydedildi. Bu prototipte e-posta gönderimi bağlı değil.':'Tarayıcı kayıt yapamadı. Mesajını aşağıdan indirebilirsin.';const mail=$('#contactMail');mail.hidden=false;mail.href='mailto:contact@malumtr.com?subject='+encodeURIComponent('MALUM — '+entry.name)+'&body='+encodeURIComponent('Ad: '+entry.name+'\nE-posta: '+entry.email+'\n\n'+entry.message);const d=$('#contactDownload');d.hidden=false;d.onclick=()=>download(`MALUM — İletişim taslağı\nAd: ${entry.name}\nE-posta: ${entry.email}\nTarih: ${entry.date}\n\n${entry.message}\n`,'malum-mesaj.txt');globeInstances.forEach(g=>g.hide());});

  // Demo identity is deliberately scoped to this browser, salted PBKDF2 only.
  const account=store.read('session');$$('[data-account-label]').forEach(el=>{if(account)el.textContent=account.name.split(' ')[0];});
  $$('[data-password-toggle]').forEach(b=>b.addEventListener('click',()=>{const field=document.getElementById(b.dataset.passwordToggle);field.type=field.type==='password'?'text':'password';b.textContent=field.type==='password'?'Göster':'Gizle';b.setAttribute('aria-pressed',String(field.type==='text'));}));
  async function derive(password,salt){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(salt),iterations:180000,hash:'SHA-256'},key,256);return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');}
  const auth=$('#authForm');if(auth)auth.addEventListener('submit',async e=>{e.preventDefault();if(!auth.reportValidity())return;const result=$('#authResult'),submit=$('button[type=submit]',auth),email=$('#authEmail').value.trim().toLowerCase(),password=$('#authPassword').value,signup=auth.dataset.mode==='signup';result.classList.remove('error');submit.disabled=true;result.textContent='Kontrol ediliyor…';try{if(!crypto?.subtle)throw Error('Bu tarayıcı güvenli yerel kayıt özelliğini desteklemiyor. Prototipi yerel sunucu üzerinden açabilirsin.');const accounts=store.read('accounts',[]);let a=accounts.find(a=>a.email===email);if(signup){const name=$('#authName').value.trim();if(!name)throw Error('Adını yazmalısın.');if(a)throw Error('Bu e-posta için bu cihazda bir demo hesap var. Giriş yapabilirsin.');const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)));a={name,email,salt,hash:await derive(password,salt)};accounts.push(a);if(!store.write('accounts',accounts))throw Error('Tarayıcı kayıt izni vermedi; hesap oluşturulamadı.');}else if(!a||await derive(password,a.salt)!==a.hash)throw Error('E-posta veya şifre eşleşmedi. Hesabı bu tarayıcıda oluşturmuş olmalısın.');if(!store.write('session',{name:a.name,email:a.email}))throw Error('Oturum bu tarayıcıda kaydedilemedi.');auth.hidden=true;$('.auth-switch').hidden=true;const success=$('#authSuccess');success.hidden=false;$('[data-welcome]',success).textContent=`Hoş geldin, ${a.name.split(' ')[0]}.`;result.textContent='Demo oturumun bu cihazda açıldı.';}catch(err){result.classList.add('error');result.textContent=err.message||'İşlem tamamlanamadı.';}finally{submit.disabled=false;}});

  // Local chat: a visibly labelled guide, no simulated human delivery.
  const chat=$('#chatForm');if(chat){let channel='genel';let messages=store.read('chat',{});const list=$('#chatMessages'),name=account?.name||'Misafir';const greetings={genel:'Merhaba! Bir fikir, bir soru, bir hikâye… Söz sende. Bu prototipte mesajların yalnızca bu cihazda saklanıyor.',tasarim:'Hangi tasarım sende iz bıraktı? Görüşlerini burada kendine not edebilirsin.',hikaye:'Her malumun bir meçhulü var. Aklındaki hikâye önerisini bırak.'};const labels={genel:'Genel sohbet',tasarim:'Tasarım masası',hikaye:'Hikâye önerileri'};
    function bubble(text,own,at){const wrap=document.createElement('div');wrap.className='chat-bubble'+(own?' own':'');const p=document.createElement('p');p.textContent=text;const small=document.createElement('small');small.textContent=own?`${name} · ${new Date(at).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}`:'MALUM · Demo rehberi';wrap.append(p,small);list.append(wrap);}
    function render(){list.replaceChildren();bubble(greetings[channel],false);(messages[channel]||[]).forEach(m=>bubble(m.text,true,m.at));list.scrollTop=list.scrollHeight;$('#chatTitle').textContent=labels[channel];}
    $$('[data-channel]').forEach(b=>b.addEventListener('click',()=>{channel=b.dataset.channel;$$('[data-channel]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});render();}));
    chat.addEventListener('submit',e=>{e.preventDefault();const input=$('#chatInput'),text=input.value.trim();if(!text)return;const m={text,at:Date.now()};(messages[channel]??=[]).push(m);const saved=store.write('chat',messages);input.value='';render();$('#chatStatus').textContent=saved?'Bu cihazda kaydedildi. Başka bir kişiye iletilmedi.':'Mesaj bu oturumda görünüyor; tarayıcı kalıcı kayıt yapamadı.';globeInstances.forEach(g=>g.hide());input.focus();});$('#clearChat').addEventListener('click',()=>{messages[channel]=[];store.write('chat',messages);render();$('#chatStatus').textContent='Bu kanalın yerel mesajları temizlendi.';});const profile=$('#chatProfile');profile.textContent=account?account.name:'Misafir olarak buradasın';const exit=$('#signOut');if(exit){exit.hidden=!account;exit.addEventListener('click',()=>{store.remove('session');location.reload();});}render();}

  const codeForm=$('#whiskerForm');if(codeForm)codeForm.addEventListener('submit',e=>{e.preventDefault();const input=$('#whiskerCode'),result=$('#whiskerStatus');if(input.value.trim().toLocaleUpperCase('tr')==='MALUM'){result.textContent='Kod doğru. Meraklılar kulübüne hoş geldin. 👀';codeForm.classList.remove('error');}else{result.textContent='Bir ipucu: Aradığın kod sayfanın sol üstünde. Dört değil, beş harf.';codeForm.classList.remove('error');void codeForm.offsetWidth;codeForm.classList.add('error');input.focus();}});
  const camera=$('#cameraPhoto');if(camera){let zoom=1,flip=false,mono=false;$('#cameraZoom').addEventListener('click',e=>{zoom=zoom===1?1.4:1;e.currentTarget.textContent=zoom===1?'1×':'1.4×';camera.style.transform=`scale(${zoom}) scaleX(${flip?-1:1})`;});$('#cameraFlip').addEventListener('click',()=>{flip=!flip;camera.style.transform=`scale(${zoom}) scaleX(${flip?-1:1})`;});$('#cameraFilter').addEventListener('click',e=>{mono=!mono;camera.style.filter=mono?'grayscale(1)':'none';e.currentTarget.setAttribute('aria-pressed',String(mono));$('#cameraOutput').textContent=mono?'Siyah beyaz seçildi.':'Renkli görünüm.';});$('#cameraShutter').addEventListener('click',()=>{const frame=$('.camera-frame');frame.classList.remove('flash');void frame.offsetWidth;frame.classList.add('flash');$('#cameraOutput').textContent='Görelilik tamam. Kare hazır. ✓';$('#cameraSave').hidden=false;});$('#cameraSave').addEventListener('click',e=>{e.preventDefault();const c=document.createElement('canvas');c.width=camera.naturalWidth;c.height=camera.naturalHeight;const ctx=c.getContext('2d');ctx.translate(c.width/2,c.height/2);ctx.scale(zoom*(flip?-1:1),zoom);ctx.filter=mono?'grayscale(1)':'none';ctx.drawImage(camera,-c.width/2,-c.height/2,c.width,c.height);c.toBlob(blob=>{if(!blob)return;const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='malum-einstein-selfie.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);});});}

  // Scroll-linked preview. Video is local and encoded for accurate seeking.
  const seq=$('[data-scroll-sequence]');if(seq){const video=$('video',seq),still=$('[data-scroll-still]',seq),button=$('[data-sequence-play]',seq);let raf=0,manual=false;function draw(){raf=0;const p=Math.max(0,Math.min(1,-seq.getBoundingClientRect().top/(seq.offsetHeight-innerHeight)));seq.style.setProperty('--scrub',`${p*100}%`);const value=$('[data-scroll-value]');if(value)value.textContent=String(Math.round(p*100)).padStart(3,'0')+'%';if(video&&!manual&&Number.isFinite(video.duration)&&video.duration>0){const t=p*Math.max(0,video.duration-.08);if(Math.abs(video.currentTime-t)>.055&&!video.seeking)video.currentTime=t;}if(still&&!reduced){still.style.transform=`scale(${1+p*.1})`;still.style.filter=`brightness(${1-p*.55})`;}}function request(){if(!raf)raf=requestAnimationFrame(draw);}window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request);video?.addEventListener('loadedmetadata',request);video?.addEventListener('seeked',request);if(button&&video)button.addEventListener('click',()=>{manual=!manual;button.textContent=manual?'Kaydırarak kontrol et ↕':'Otomatik oynat ▷';if(manual)video.play().catch(()=>{});else{video.pause();request();}});draw();}

  // Boolean-inspired original blue/white cellular field.
  const canvas=$('#booleanCanvas');if(canvas){const ctx=canvas.getContext('2d');let width=0,height=0,t=0,seed=1,running=!reduced,last=0,frame=0;const page=canvas.parentElement;function size(){width=page.clientWidth;height=page.clientHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=width*d;canvas.height=height*d;ctx.setTransform(d,0,0,d,0,0);paint();}function paint(){const cell=width<600?22:28;ctx.font=`${Math.round(cell*.46)}px monospace`;ctx.textAlign='center';ctx.textBaseline='middle';for(let y=0;y<height+cell;y+=cell)for(let x=0;x<width+cell;x+=cell){const v=Math.sin(x/135+t+seed)+Math.cos(y/119-t*.7)+Math.sin((x+y)/190+seed*1.9);const on=v>0;ctx.fillStyle=on?'#0000ff':'#ffffff';ctx.fillRect(x,y,cell+.5,cell+.5);ctx.fillStyle=on?'#ffffff':'#0000ff';ctx.fillText(on?'>':'<',x+cell/2,y+cell/2);}}function tick(now){frame=0;if(document.hidden||!running)return;if(now-last>70){t+=.025;paint();last=now;}frame=requestAnimationFrame(tick);}$('#booleanShuffle').addEventListener('click',()=>{seed+=1.7;paint();});page.addEventListener('pointermove',e=>{if(!reduced){seed+=(e.movementX||0)*.0002;}});$('#booleanPause').addEventListener('click',e=>{running=!running;e.currentTarget.textContent=running?'Hareketi durdur Ⅱ':'Hareketi başlat ▷';if(running&&!frame)frame=requestAnimationFrame(tick);});window.addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&running&&!frame)frame=requestAnimationFrame(tick);});size();$('#booleanPause').textContent=running?'Hareketi durdur Ⅱ':'Hareketi başlat ▷';if(running)frame=requestAnimationFrame(tick);}

  // =========================================================================
  // MALUM v3: Full-Screen Auth Dialog Controls (Inside First IIFE Scope)
  // =========================================================================
  const authDialog = $('#v9AuthDialog');
  const authDialogStage = $('#modalAuthStage');
  const authDialogVideo = $('#dialogAuthVideo');
  const modalWelcome = $('#modalAuthWelcome');
  const modalFormPanel = $('#modalAuthFormPanel');
  const modalHeading = $('#modalAuthHeading');
  const modalForm = $('#modalAuthForm');
  const modalNameField = $('#modalNameField');
  const modalNameInput = $('#modalAuthName');
  const modalEmailInput = $('#modalAuthEmail');
  const modalPwInput = $('#modalAuthPassword');
  const modalPwToggle = $('#modalPasswordToggle');
  const modalSubmit = $('#modalAuthSubmit');
  const modalSwitchToSignup = $('#modalSwitchToSignup');
  const modalSwitchToSignin = $('#modalSwitchToSignin');
  const modalResult = $('#modalAuthResult');
  const modalSuccess = $('#modalAuthSuccess');
  const modalBeginSignup = $('#modalBeginSignup');
  const modalSuccessChat = $('#modalSuccessChat');

  function syncAccountLabels() {
    const sess = store.read('session');
    $$('[data-account-label]').forEach(el => {
      if (sess && sess.name) {
        el.textContent = sess.name.split(' ')[0].toUpperCase();
        el.title = `${sess.name} (${sess.email}) — Çıkış yapmak için tıkla`;
      } else {
        el.textContent = 'GİRİŞ YAP';
        el.removeAttribute('title');
      }
    });
    const chatProf = $('#chatProfile');
    if (chatProf) chatProf.textContent = sess ? sess.name : 'Misafir olarak buradasın';
    const exitBtn = $('#signOut');
    if (exitBtn) exitBtn.hidden = !sess;
  }

  function showAuthView(view) {
    if (!authDialog) return;
    if (modalResult) {
      modalResult.textContent = '';
      modalResult.classList.remove('error');
    }
    if (modalSuccess) modalSuccess.hidden = true;

    if (view === 'welcome') {
      if (authDialogStage) {
        authDialogStage.classList.remove('is-form');
        authDialogStage.classList.add('is-welcome');
      }
      if (modalWelcome) modalWelcome.hidden = false;
      if (modalFormPanel) modalFormPanel.hidden = true;
    } else {
      const isSignup = view === 'signup';
      if (authDialogStage) {
        authDialogStage.classList.remove('is-welcome');
        authDialogStage.classList.add('is-form');
      }
      if (modalWelcome) modalWelcome.hidden = true;
      if (modalFormPanel) modalFormPanel.hidden = false;
      if (modalForm) {
        modalForm.hidden = false;
        modalForm.dataset.mode = isSignup ? 'signup' : 'signin';
      }
      if (modalHeading) {
        modalHeading.innerHTML = isSignup
          ? 'Meraklılar kulübüne<br>hoş geldin.'
          : 'Yeniden merhaba,<br>meraklı insan.';
      }
      if (modalNameField) modalNameField.hidden = !isSignup;
      if (modalNameInput) modalNameInput.required = isSignup;
      if (modalPwInput) {
        modalPwInput.placeholder = isSignup ? 'En az 8 karakter' : 'Şifreni yaz';
        modalPwInput.autocomplete = isSignup ? 'new-password' : 'current-password';
      }
      if (modalSubmit) {
        modalSubmit.innerHTML = isSignup
          ? 'Üyelik oluştur <span aria-hidden="true">↗</span>'
          : 'Giriş yap <span aria-hidden="true">↗</span>';
      }
      if (modalSwitchToSignup) modalSwitchToSignup.hidden = isSignup;
      if (modalSwitchToSignin) modalSwitchToSignin.hidden = !isSignup;
    }
  }

  function openAuthModal(view = 'welcome') {
    if (!authDialog) return;
    const sess = store.read('session');
    if (sess && (view === 'signin' || view === 'welcome')) {
      if (confirm(`Şu an ${sess.name} olarak oturumun açık.\nÇıkış yapmak istiyor musun?`)) {
        store.remove('session');
        syncAccountLabels();
      }
      return;
    }
    const contactDialog = $('#v9Contact');
    if (contactDialog && contactDialog.open) {
      contactDialog.close();
    }
    showAuthView(view);
    if (!authDialog.open) {
      authDialog.showModal();
    }
    if (authDialogVideo) {
      authDialogVideo.play().catch(() => {});
    }
    setTimeout(() => {
      if (view === 'signup') modalNameInput?.focus({ preventScroll: true });
      else if (view === 'signin') modalEmailInput?.focus({ preventScroll: true });
      else modalBeginSignup?.focus({ preventScroll: true });
    }, 50);
  }

  function closeAuthModal() {
    if (!authDialog) return;
    if (authDialog.open) {
      authDialog.close();
    }
    if (authDialogVideo) {
      authDialogVideo.pause();
    }
  }

  $$('[data-open-auth]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      openAuthModal(el.dataset.openAuth || 'welcome');
    });
  });

  $$('[data-close-auth]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      closeAuthModal();
    });
  });

  $$('[data-auth-switch]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      showAuthView(el.dataset.authSwitch || 'signin');
    });
  });

  if (modalBeginSignup) {
    modalBeginSignup.addEventListener('click', e => {
      e.preventDefault();
      showAuthView('signup');
      modalNameInput?.focus({ preventScroll: true });
    });
  }

  if (modalPwToggle && modalPwInput) {
    modalPwToggle.addEventListener('click', () => {
      const show = modalPwInput.type === 'password';
      modalPwInput.type = show ? 'text' : 'password';
      modalPwToggle.textContent = show ? 'Gizle' : 'Göster';
      modalPwToggle.setAttribute('aria-pressed', String(show));
    });
  }

  if (modalSuccessChat) {
    modalSuccessChat.addEventListener('click', () => {
      closeAuthModal();
      const contactDialog = $('#v9Contact');
      if (contactDialog && !contactDialog.open) {
        contactDialog.showModal();
      }
    });
  }

  if (modalForm) {
    modalForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (!modalForm.reportValidity()) return;
      const isSignup = modalForm.dataset.mode === 'signup';
      const email = modalEmailInput.value.trim().toLowerCase();
      const password = modalPwInput.value;
      modalResult.classList.remove('error');
      modalSubmit.disabled = true;
      modalResult.textContent = 'Kontrol ediliyor…';
      try {
        const accounts = store.read('accounts', []);
        let a = accounts.find(x => x.email === email);
        if (isSignup) {
          const name = modalNameInput.value.trim();
          if (!name) throw Error('Adını yazmalısın.');
          if (a) throw Error('Bu e-posta için bu cihazda bir demo hesap var. Giriş yapabilirsin.');
          let salt = [1, 2, 3, 4], hash = password;
          if (crypto?.subtle) {
            salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
            hash = await derive(password, salt);
          }
          a = { name, email, salt, hash };
          accounts.push(a);
          if (!store.write('accounts', accounts)) throw Error('Tarayıcı kayıt izni vermedi; hesap oluşturulamadı.');
        } else {
          if (!a) throw Error('E-posta veya şifre eşleşmedi. İlk kez geliyorsan Üye ol bağlantısına tıkla.');
          if (crypto?.subtle && Array.isArray(a.salt) && a.salt.length === 16) {
            const check = await derive(password, a.salt);
            if (check !== a.hash) throw Error('E-posta veya şifre eşleşmedi.');
          } else if (a.hash !== password) {
            throw Error('E-posta veya şifre eşleşmedi.');
          }
        }
        if (!store.write('session', { name: a.name, email: a.email })) {
          throw Error('Oturum bu tarayıcıda kaydedilemedi.');
        }
        syncAccountLabels();
        modalForm.hidden = true;
        if (modalSwitchToSignup) modalSwitchToSignup.hidden = true;
        if (modalSwitchToSignin) modalSwitchToSignin.hidden = true;
        if (modalSuccess) {
          modalSuccess.hidden = false;
          const w = $('[data-welcome]', modalSuccess);
          if (w) w.textContent = `Hoş geldin, ${a.name.split(' ')[0]}.`;
        }
        modalResult.textContent = 'Demo oturumun bu cihazda açıldı.';
      } catch (err) {
        modalResult.classList.add('error');
        modalResult.textContent = err.message || 'İşlem tamamlanamadı.';
      } finally {
        modalSubmit.disabled = false;
      }
    });
  }

  syncAccountLabels();

})();

/* Revision 2 — inline film lettering, contact tabs, signup welcome. */
(() => {
 'use strict';
 const $=s=>document.querySelector(s);
 const tabs=[...document.querySelectorAll('[data-contact-tab]')];
 function selectTab(tab){tabs.forEach(b=>{const active=b===tab;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;document.getElementById(b.dataset.contactTab).hidden=!active;});}
 document.querySelectorAll('[data-open-dialog="v9Contact"]').forEach(b=>b.addEventListener('click',()=>{if(tabs[0])selectTab(tabs[0]);}));
 tabs.forEach((b,i)=>{b.addEventListener('click',()=>selectTab(b));b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?tabs[0]:e.key==='End'?tabs.at(-1):tabs[(i+1)%tabs.length];selectTab(next);next.focus();});});
 const begin=$('#beginSignup');
 if(begin)begin.addEventListener('click',()=>{$('#authWelcome').hidden=true;$('#authFormPanel').hidden=false;$('.auth-stage').classList.replace('is-welcome','is-form');$('#authName').focus({preventScroll:true});});
 if(location.hash==='#sohbet'){const dialog=$('#v9Contact');if(dialog&&!dialog.open)dialog.showModal();}

 function syncVideo(video,paint){
  if(!video)return;let callback=null,frame=null;
  function stop(){if(callback!==null){video.cancelVideoFrameCallback(callback);callback=null;}if(frame!==null){cancelAnimationFrame(frame);frame=null;}}
  function tick(){if(document.hidden)return;if('requestVideoFrameCallback' in video){if(callback!==null)return;callback=video.requestVideoFrameCallback((_,meta)=>{callback=null;paint(meta.mediaTime);if(!video.paused&&!video.ended)tick();});}else if(frame===null){frame=requestAnimationFrame(()=>{frame=null;paint(video.currentTime);if(!video.paused&&!video.ended)tick();});}}
  for(const event of ['loadeddata','play','seeked'])video.addEventListener(event,()=>{paint(video.currentTime);tick();});
  for(const event of ['timeupdate','pause','ended'])video.addEventListener(event,()=>paint(video.currentTime));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(!video.paused)tick();});paint(0);
 }
 const logo=$('#logoLocalization');
 const palettes=[[0,'#e7e4db','#181816'],[.50,'#e83512','#1f0f09'],[.71,'#d6d8d4','#272625'],[.92,'#171413','#dfd8c4'],[1.12,'#c0a882','#1c140c'],[1.33,'#eb3512','#1f0f0a'],[1.54,'#99bbc6','#12171b'],[1.75,'#524a41','#e0d8c4'],[1.96,'#e7e4db','#181716'],[2.17,'#e93511','#200f0a'],[2.38,'#d4d7d4','#282726'],[2.58,'#181413','#e0d8c4'],[2.79,'#99bbc6','#13181c']];
 if(logo)syncVideo($('#malumLogoFilm'),t=>{const p=palettes.findLast(p=>t+.001>=p[0])||palettes[0];logo.style.setProperty('--logo-paper',p[1]);logo.style.setProperty('--logo-ink',p[2]);});
 const title=$('#cityTitle'),quote=$('#cityQuote');
 if(title)syncVideo($('#cityFilm'),t=>{const opening=t<2.45,closing=t>10.7;title.hidden=!(opening||closing);title.style.opacity=String(opening?Math.min(1,Math.max(0,(2.2-t)/.65)):Math.min(1,Math.max(0,(t-10.7)/.7)));quote.hidden=!(t>5.7&&t<9.1);quote.style.opacity=String(Math.min(1,Math.max(0,(t-5.7)/.5),Math.max(0,(9.1-t)/.5)));});
})();
