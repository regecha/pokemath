/* ── 소리 재생기 ──
   배경음악과 효과음은 모두 '미리 만들어 둔 소리'예요 (snd/ 폴더). 게임 중에는 틀기만 해서 렉·발열이 거의 없어요.
   · snd/m-곡이름.js : 배경음악 한 곡
   · audio/bgm/*.mp3 : 선생님이 올리신 음악 파일. 어느 곡 자리에 쓸지는 modules/bgm-audio.js 의 표에 적어요. 표에 있으면 mp3가 먼저 나오고, 못 받으면 snd/ 의 같은 자리 곡이 대신 나와요
   · snd/x-묶음.js   : 효과음 묶음 (ui 메뉴 · fan 팡파르 · pz 마스터볼·티켓 축하 장면 · ty 타입 기술 · sg 전용 기술 · od 예전 모습으로 고르신 기술 · bt 전투 · wo 마을·오락실·울음소리·악기 · st 이야기)
   · 소리 파일도 일반 <script>로 불러와서 로컬(file://)에서도 그대로 열려요. 필요한 순간에만 받아요.
   · 게임 효과음:   sfx('이름')            (설정에서 효과음을 끄면 안 나요)
   · 그 밖의 소리:  SND.go('이름',{g:크기 배율, rate:높이 배율, pan:왼쪽-1~오른쪽1, delay:몇 초 뒤, at:앞을 몇 초 건너뛰기})   · 나던 소리 부드럽게 끝내기: SND.cut('이름',초)
   · 악기 한 음:    tone(높이,길이,파형,크기,지연,끝높이)
   · 배경음악:      MUS.play('곡 이름',센 편곡이면 true)   곡 목록은 MUS.SONGS
   · 소리 파일을 바꾸면 index.html의 modules/sound.js?v=… 숫자를 올려 주세요 (소리 파일도 같은 숫자를 써요) */
const SND=(()=>{
 const VER=(/[?&]v=([\w.]+)/.exec((document.currentScript&&document.currentScript.src)||'')||[])[1]||'1';
 const lite=()=>{try{return !!(S.meta.settings&&S.meta.settings.lowfx)||document.documentElement.classList.contains('heatLite')||document.documentElement.classList.contains('cool');}catch(e){return false;}};
 const soundOn=()=>{try{return !!S.meta.settings.sound;}catch(e){return false;}};
 const small=(navigator.deviceMemory||8)<=2;                       // 메모리가 적은 기기: 곡을 하나만 들고 있어요
 const saver=()=>{try{const c=navigator.connection;return !!c&&(c.saveData||/2g/.test(c.effectiveType||''));}catch(e){return false;}};
 const now=()=>performance.now();
 /* ── 파일 받기 ── 하나씩 차례로 받고, 급한 것(지금 틀 곡)은 바로 받아요 */
 const E={},Q=[];let busy=0;
 const ent=k=>E[k]||(E[k]={k,st:0,w:[],r:[],n:0,t:0});
 const run=(a,e)=>{const l=a.splice(0);l.forEach(f=>{try{f(e);}catch(x){console.warn('sound',x);}});};
 const fail=e=>{e.bytes=null;e.st=0;e.n++;e.t=now()+Math.min(60000,3000*Math.pow(2,e.n));};   // 못 받으면 조용히 두었다가 나중에 다시 해 봐요
 function put(k,meta,b64){const e=ent(k);e.meta=meta;e.b64=b64;}
 /* 글자(base64) → 소리 바이트. 화면이 멈칫하지 않게 조금씩 나눠서 해요 */
 function toBytes(s,cb){
  if(Uint8Array.fromBase64){try{cb(Uint8Array.fromBase64(s).buffer);return;}catch(e){}}
  const n=s.length,u=new Uint8Array(n/4*3-(s[n-1]==='=')-(s[n-2]==='=')),P=32768;let i=0,o=0;
  (function go(){const t=now();do{const b=atob(s.substr(i,P)),m=b.length;for(let k=0;k<m;k++)u[o++]=b.charCodeAt(k);i+=P;}while(i<n&&now()-t<3);if(i<n)setTimeout(go,0);else cb(u.buffer);})();}
 /* mp3로 바꿔 틀 곡들 {곡 이름:{src 파일, vol 크기, loopStart·loopEnd 되풀이할 자리(초), rate 빠르기, v 버전}} */
 const MP={};
 function pull(e){const f=MP[e.k];if(f&&!f.gone&&window.fetch)pullMp3(e,f);else pullJs(e);}
 function pullMp3(e,f){
  busy++;let done=false;const a=window.AbortController?new AbortController():null;
  const end=b=>{if(done)return;done=true;clearTimeout(tm);busy--;
   if(b&&b.byteLength>2000){e.bytes=b;e.mp=f;e.st=2;e.n=0;run(e.w,e);next();}
   else if(f.only){fail(e);run(e.w,null);next();}
   else pullJs(e);};   // 음악 파일을 못 받으면(인터넷 끊김 · file:// 로 열었을 때) 같은 자리의 snd/ 곡으로
  const tm=setTimeout(()=>{end(null);try{a&&a.abort();}catch(x){}},90000);
  try{fetch(f.src+(f.v?'?v='+f.v:''),a?{signal:a.signal}:{}).then(r=>{if(r.status===404)f.gone=1;if(!r.ok)throw r.status;return r.arrayBuffer();}).then(end,()=>end(null));}catch(x){end(null);}}
 function pullJs(e){
  busy++;let done=false;const s=document.createElement('script');
  const end=ok=>{if(done)return;done=true;clearTimeout(tm);s.onload=s.onerror=null;s.remove();busy--;
   if(ok&&e.b64){const b=e.b64;e.b64='';toBytes(b,x=>{e.bytes=x;e.mp=null;e.st=2;e.n=0;run(e.w,e);});}
   else{fail(e);run(e.w,null);}
   next();};
  const tm=setTimeout(()=>end(false),60000);
  s.onload=()=>end(true);s.onerror=()=>end(false);s.async=true;
  s.src='snd/'+(e.k.slice(0,2)==='x:'?'x-'+e.k.slice(2):'m-'+e.k)+'.js?v='+VER;document.head.appendChild(s);}
 function next(){while(busy<1&&Q.length){const e=Q.shift();if(e.st===1)pull(e);}}
 function load(k,cb,hurry){const e=ent(k);
  if(e.bytes||e.buf){cb&&cb(e);return;}
  if(!e.st&&now()<e.t){cb&&cb(null);return;}
  if(cb)e.w.push(cb);
  if(e.st===1){const i=Q.indexOf(e);if(hurry&&i>=0){Q.splice(i,1);pull(e);}return;}
  e.st=1;if(hurry)pull(e);else{Q.push(e);next();}}
 /* ── 바로 틀 수 있게 풀기 ── 브라우저가 뒤에서 풀어 줘요 (화면은 안 멈춰요) */
 function ready(k,cb,hurry){const c=AU.ctx,e=ent(k);
  if(!c){cb(null);return;}
  if(e.buf){cb(e);return;}
  e.r.push(cb);if(e.dec)return;
  load(k,x=>{if(e.dec||e.buf)return;if(!x||!x.bytes){run(e.r,null);return;}e.dec=1;
   const song=k.slice(0,2)!=='x:',ab=song?x.bytes.slice(0):x.bytes;if(!song)e.bytes=null;let d=0;   // 곡은 원본을 조금 더 들고 있고(다시 틀 때 바로), 효과음은 풀고 나면 원본을 버려요
   const mp=x.mp,ok=b=>{if(d)return;d=1;e.dec=0;e.buf=b;if(mp)e.meta=seam(mp,b);if(e.meta.m)mark(e);run(e.r,e);},no=()=>{if(d)return;d=1;e.dec=0;fail(e);run(e.r,null);};
   try{const p=c.decodeAudioData(ab,ok,no);if(p&&p.catch)p.catch(no);}catch(x2){no();}},hurry);}
 /* mp3 한 곡: 되풀이할 자리를 정하고, 이음매 바로 앞 0.09초를 '되돌아갈 자리 바로 앞 소리'로 겹쳐 넘겨서 '툭' 끊기지 않게 해요 */
 function seam(f,b){const sr=b.sampleRate,D=b.duration;let end=f.loopEnd>0&&f.loopEnd<=D?f.loopEnd:0;
  if(!end){const x=b.getChannelData(0);let i=x.length-1;while(i>0&&Math.abs(x[i])<8e-4)i--;end=i>sr?Math.min(D,i/sr+.05):D;}   // 적어 둔 자리가 없으면 소리가 끝나는 곳까지
  const st=f.loopStart>0&&f.loopStart<end-5?f.loopStart:0,n=Math.floor(Math.min(.09,st)*sr),A=Math.round(end*sr)-n,Z=Math.round(st*sr)-n;
  if(n>400)try{for(let h=0;h<b.numberOfChannels;h++){const x=b.getChannelData(h);for(let i=0;i<n;i++){const q=(i+.5)/n*Math.PI/2;x[A+i]=x[A+i]*Math.cos(q)+x[Z+i]*Math.sin(q);}}}catch(e){}
  return{I:st,L:end-st,g:f.vol||1,o:0,r:f.rate||1};}
 /* 묶음 맨 앞에 '딱' 표시가 있어요. 소리 자리(a[0])는 모두 이 표시에서부터 잰 시간이에요. 기기마다 푸는 방식이 달라 조금씩 밀려도 표시를 찾으면 딱 맞아요 */
 const NM={};
 function mark(e){const x=e.buf.getChannelData(0),sr=e.buf.sampleRate,n=Math.min(x.length,Math.floor(sr*.16));let m=0,k=0;for(let i=0;i<n;i++){const v=Math.abs(x[i]);if(v>m){m=v;k=i;}}
  const off=k/sr;Object.keys(e.meta.m).forEach(n2=>{const a=e.meta.m[n2];NM[n2]={e,s:a[0]+off,d:a[1],g:a[2]};});}
 const PK={};'tap page wrong no coin heal flip summon shake gdPet ball hit thud slam crit faint streak5'.split(' ').forEach(n=>{PK[n]='x:ui';});
 'level win lose rare evolve legend legshard thunder streak7 streak10 gdCharge gdCharge10'.split(' ').forEach(n=>{PK[n]='x:fan';});'ballD ballM ticket'.split(' ').forEach(n=>{PK[n]='x:pz';});
 const packOf=n=>PK[n]||(/^ok\d$/.test(n)?'x:ui':/^(ca|fl|hi)\d|^(sl[LMH]|cmb|epic|dmg\d)$/.test(n)?'x:ty':/^[tkos]_|^b_(warn|chG|chB|rel)$/.test(n)?'x:bt':/^[df]_/.test(n)?'x:st':/^v_/.test(n)?'x:sg':/^q_/.test(n)?'x:od':'x:wo');
 /* ── 효과음 틀기 ── 한꺼번에 너무 많이 나지 않게 해요. 아직 못 받은 소리면 false (받아 두고 다음부터 나요) */
 const V=[],LAST={};
 function end(v){const i=V.indexOf(v);if(i>=0)V.splice(i,1);v.n.forEach(x=>{try{x.disconnect();}catch(e){}});}
 function fx(n,o){
  o=o||{};if(window.__sim)return true;
  const c=ac();if(!c)return false;
  const a=NM[n];if(!a||!a.e.buf){const e=ent(packOf(n));if(!e.r.length&&!e.dec)ready(e.k,()=>{},true);return false;}
  if(AU.bgOff||!sfxVol())return true;
  const t=c.currentTime+(o.delay||0);
  if(!o.multi){if(LAST[n]&&Math.abs(t-LAST[n])<.03)return true;LAST[n]=t;}   // 같은 소리가 겹쳐 나면 하나로
  const cap=lite()?12:26;
  if(V.length>=cap){if(!o.pr)return true;const old=V.shift();try{old.g.gain.setTargetAtTime(0,c.currentTime,.02);old.s.stop(c.currentTime+.12);}catch(e){}}
  const s=c.createBufferSource(),g=c.createGain(),nd=[s,g];s.buffer=a.e.buf;
  const vr=o.vary==null?.05:o.vary,r=(o.rate||1)*(vr?1+(Math.random()-.5)*vr:1);s.playbackRate.value=r;   // 같은 소리도 매번 아주 조금씩 다르게
  const v=a.g*(o.g==null?1:o.g),lead=o.at?-o.at:Math.min(.003,a.s);let dur=a.d+lead;
  g.gain.setValueAtTime(v,t);s.connect(g);let last=g;
  if((o.pan||o.sw)&&c.createStereoPanner){const p=c.createStereoPanner();if(o.sw){p.pan.setValueAtTime(o.sw[0],t);p.pan.linearRampToValueAtTime(o.sw[1],t+o.sw[2]);}else p.pan.value=o.pan;last.connect(p);last=p;nd.push(p);}
  last.connect(sfxBus(c));
  if(o.len&&o.len*r<dur){g.gain.setValueAtTime(v,t+o.len);g.gain.setTargetAtTime(0,t+o.len,.045);dur=Math.min(dur,(o.len+.3)*r);}
  const x={s,g,n:nd,k:n};V.push(x);s.onended=()=>end(x);
  s.start(t,a.s-lead,dur);return true;}
 /* 나고 있는 소리를 부드럽게 끝내요 (장면을 건너뛸 때) */
 function cut(n,tc){const c=AU.ctx;if(!c)return;V.filter(x=>x.k===n).forEach(x=>{try{const t=c.currentTime,g=x.g.gain,v=g.value;g.cancelScheduledValues(t);g.setValueAtTime(v,t);g.setTargetAtTime(0,t,tc||.05);x.s.stop(t+(tc||.05)*7);}catch(e){}});}
 const go=(n,o)=>soundOn()?fx(n,o):true;
 /* ── 악기 한 음 ── 오락실처럼 음높이를 정해서 내는 소리예요. 파형 이름마다 어울리는 악기: 세모=마림바 · 사인=종 · 네모=게임기 소리 · 톱니=금관
    미끄러지는 음은 뜻에 맞는 소리로 바꿔요 (낮은 쿵 · 펑 · 실수 · 뿅 · 부스터 …) */
 const INS={triangle:['mar',[48,60,72,84],.95],sine:['bel',[60,72,84,96],.95],square:['chp',[48,60,72,84],1.5],sawtooth:['brs',[43,55,67],1.1]};
 const lg=x=>Math.log(x)/Math.LN2;
 function wave(c,ty){const K='__w'+ty;if(c[K])return c[K];const N=14,re=new Float32Array(N),im=new Float32Array(N);for(let i=1;i<N;i++)im[i]=(ty==='square'?(i&1?1/i:0):1/i)*Math.exp(-i*.16);return c[K]=c.createPeriodicWave(re,im);}
 function osc(f,d,ty,v,dl,f2){const c=ac();if(!c||V.length>30||AU.bgOff||window.__sim)return;const t=c.currentTime+(dl||0),o=c.createOscillator(),q=c.createBiquadFilter(),g=c.createGain();
  if(ty==='square'||ty==='sawtooth')o.setPeriodicWave(wave(c,ty));else o.type=ty==='triangle'?'triangle':'sine';
  o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);
  q.type='lowpass';q.frequency.value=Math.min(9000,Math.max(f,f2||0)*5);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.008,d*.2));g.gain.setValueAtTime(v,t+d*.35);g.gain.setTargetAtTime(0,t+d*.35,d*.22);
  o.connect(q);q.connect(g);g.connect(sfxBus(c));const x={s:o,g,n:[o,q,g]};V.push(x);o.onended=()=>end(x);o.start(t);o.stop(t+d+.12);}
 function noise(d,v,fr,dl){const c=ac();if(!c||V.length>30||AU.bgOff||window.__sim)return;const t=c.currentTime+(dl||0);
  if(!c.__n1){const n=c.sampleRate,b=c.createBuffer(1,n,n),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1;c.__n1=b;}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=c.__n1;s.loop=true;f.type='bandpass';f.frequency.value=fr;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.setTargetAtTime(0,t+.003,Math.max(.01,d*.24));
  s.connect(f);f.connect(g);g.connect(sfxBus(c));const x={s,g,n:[s,f,g]};V.push(x);s.onended=()=>end(x);s.start(t,Math.random()*.5);s.stop(t+d+.08);}
 function tone(f,d,ty,v,dl,f2){
  if(!(f>0)||!(v>0))return;ty=INS[ty]?ty:'sine';dl=dl||0;
  const e=E['x:wo'];if(!e||!e.buf){if(!e||(!e.r.length&&!e.dec))ready('x:wo',()=>{});osc(f,d,ty,v*.8,dl,f2);return;}
  const s=f2?lg(f2/f):0,P=(n,g,rate,len)=>fx(n,{g,rate:Math.max(.5,Math.min(2,rate||1)),len,delay:dl,vary:0});
  if(ty==='sawtooth'&&d>=.1){
   if(s<=-.45)return P(f>=400?'a_fall':d>=.28&&f<=180?'a_boom':'a_bad',v*10.5);
   if(s>=.45)return P(d>=.18?'a_up':'a_spring',v*12,d>=.18?1:f/330);}
  if(!f2&&d<=.06&&f>=2000)return P(f>=4000?'b_hat':'b_snr',v*(f>=4000?100:60));            // 리듬 게임: 하이햇 · 스네어
  if(ty==='sine'&&f<=100&&s<-.4)return P('b_kick',v*8);                                      // 리듬 게임: 킥
  if(ty==='triangle'&&!f2&&f<200&&d>=.25)return P('b_bas',v*13,f/130.8,d*1.1);              // 리듬 게임: 베이스
  if(f<=260&&(s<-.45&&f2<=130||f<125&&!s&&d<.4))return P('drm',v*.75,f/(s?160:95));          // 낮은 '쿵'
  if(s>=.45&&f<1100&&ty!=='sine')return P(d>=.12?'a_spring':'w_jump',v*13,f/(d>=.12?330:420));   // 뿅
  if(Math.abs(s)>.45){osc(f,d,ty,v*.9,dl,f2);return;}
  const m=69+12*lg(f/440),I=INS[ty];let b=I[1][0];I[1].forEach(x=>{if(Math.abs(x-m)<Math.abs(b-m))b=x;});
  fx(I[0]+b,{g:v*I[2],rate:Math.pow(2,(m-b)/12),len:Math.max(.1,d*1.2),delay:dl,multi:1,vary:0});}
 /* ── 게임 효과음 ── 팡파르가 나올 때는 배경음악이 살짝 비켜 줘요 */
 const DUCK={level:1.5,win:2.5,lose:2.2,evolve:1.8,legend:2.2,legshard:3,streak7:.8,streak10:1.8,ballM:2,ticket:2,thunder:1.8};
 const VARY={tap:.06,hit:.08,thud:.08,slam:.08,shake:.16,flip:.16,page:.16};
 function sfx(n,p){
  if(n==='ok')n='ok'+Math.max(0,Math.min(8,Math.round(p)||0));   // 연속 정답일수록 한 음씩 올라가요
  if(fx(n,{vary:VARY[n]||0,pr:n==='tap'||n==='shake'?0:1})){if(DUCK[n])MUS.duck(DUCK[n]);return;}
  // 아직 소리를 받는 중이면 아주 짧은 소리로 대신해요
  if(n==='tap')osc(620,.05,'sine',.03);else if(n.slice(0,2)==='ok'){osc(784,.12,'triangle',.05);osc(1175,.2,'triangle',.05,.07);}else if(n==='wrong')osc(330,.2,'triangle',.05,0,250);else if(n==='coin'||n==='ball'||n==='ballM'||n==='ticket')osc(1175,.18,'triangle',.04);else if(n==='hit'||n==='slam'||n==='thud')osc(130,.2,'triangle',.12,0,50);}
 /* ── 미리 받아 두기 ── 화면이 한가할 때 하나씩 */
 const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:3000}):setTimeout(f,300);
 function warm(l){(function go(){if(!l.length||!soundOn())return;const k=l.shift();idle(()=>ready(k,()=>setTimeout(go,150)));})();}
 /* 이야기에서 나오면 이야기 소리는 내려놔요 (메모리 아끼기) */
 function drop(k){const e=E[k];if(e&&e.buf&&e.meta&&e.meta.m){Object.keys(e.meta.m).forEach(n=>{delete NM[n];});e.buf=null;e.bytes=null;e.st=0;}}
 return {put,load,ready,fx,cut,go,osc,noise,tone,sfx,warm,drop,lite,small,saver,E,V,NM,MP,VER};
})();

/* ── 배경음악 ── 완성된 곡을 끊김 없이 되풀이해요. 한 곡 = [앞머리 I초][한 바퀴 L초][이어붙임 여유 o초: snd/ 곡은 2.4, mp3는 0] */
const MUS=(()=>{
 let ctx=null,dest=null,out=null,cur=null,want=null,seq=0,dk=0;
 const SONGS={};('adventure hill rain eve star lab town town2 study study2 stadium camp porch arcade battle boss boss2 pvp wild rogue rogue_i hack hackL '
  +[...Array(14)].map((_,i)=>'gym'+i).join(' ')+' '+[...Array(8)].map((_,i)=>'sc'+i+' sc'+i+'_i').join(' ')).split(' ').forEach(k=>{SONGS[k]=1;});
 /* 장소 곡: 잠깐 다녀오면 듣던 자리에서 잇고, 한 곡이 끝나면 잠깐 조용히 쉬었다가 다음 곡이 나와요 (오래 들어도 귀가 편하게). 전투 곡은 늘 처음부터, 쉬지 않고 되풀이해요 */
 const CALM=/^(adventure|hill|rain|eve|star|lab|town2?|study2?|stadium|camp|porch|arcade|rogue|sc\d)$/,POS={},REST=k=>k==='arcade'?2500:6000;
 const lev=(k,e)=>e.mp?1:CALM.test(k)?.7:.83;   // snd/ 곡은 mp3보다 조금 크게 만들어져 있어서, 섞여 나와도 크기가 같게 낮춰요 (장소 곡 -3dB · 전투 곡 -1.6dB)
 let next=k=>k,tick=0;   // next(지금 곡) = 다음에 틀 곡 (화면이 정해요)
 const full=(k,i)=>{k=SONGS[k]?k:'adventure';return i&&SONGS[k+'_i']?k+'_i':k;};
 /* 소리 크기를 지금 값에서부터 부드럽게 옮겨요 ('툭' 소리 방지) */
 const glide=(p,v,tc,t)=>{t=t||ctx.currentTime;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{const x=p.value;p.cancelScheduledValues(t);p.setValueAtTime(x,t);}p.setTargetAtTime(v,t,tc);};
 function bind(c,d){if(ctx===c&&dest===d)return;ctx=c;dest=d;out=c.createGain();out.connect(d);cur=null;want=null;}
 const at=c=>{const x=Math.max(0,ctx.currentTime-c.t0)*c.r,b=c.s.loopEnd;return x<b?x:c.s.loopStart+(x-c.s.loopStart)%c.L;};
 function off(tc){const c=cur;if(!c)return;cur=null;
  try{if(CALM.test(c.k))POS[c.k]={p:at(c),t:performance.now(),h:c.h+ctx.currentTime-c.s0};glide(c.g.gain,0,tc);c.s.onended=()=>{try{c.s.disconnect();c.g.disconnect();}catch(e){}};c.s.stop(ctx.currentTime+tc*7);}catch(e){}trim();}
 /* 풀어 둔 곡은 두 개까지만(작은 기기는 하나) 들고 있고, 받아 둔 원본은 네 곡까지만 들고 있어요 */
 function trim(){const l=Object.values(SND.E).filter(e=>SONGS[e.k]&&e.k!==want&&!(cur&&cur.k===e.k)).sort((a,b)=>(b.used||0)-(a.used||0));
  l.filter(e=>e.buf).slice(SND.small?0:1).forEach(e=>{e.buf=null;});l.filter(e=>e.bytes).slice(4).forEach(e=>{e.bytes=null;if(!e.buf)e.st=0;});}
 function start(k,e){
  const calm=CALM.test(k),t=ctx.currentTime+(cur&&calm?.8:.03);off(calm?.25:.12);   // 장소 곡으로 바뀔 때는 앞 곡이 잦아든 다음에
  const s=ctx.createBufferSource(),g=ctx.createGain(),m=e.meta,sv=calm&&POS[k],near=sv&&performance.now()-sv.t<180000,o=m.o==null?2.4:m.o,r=m.r||1,from=near&&sv.p<m.I+o+m.L?sv.p:0;
  s.buffer=e.buf;s.loop=true;s.loopStart=m.I+o;s.loopEnd=m.I+o+m.L;if(r!==1)s.playbackRate.value=r;s.connect(g);g.connect(out);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(m.g*lev(k,e),t+(from?.7:.04));
  s.start(t,from);e.used=performance.now();cur={k,s,g,r,L:m.L,I:m.I,t0:t-from/r,s0:t,h:near?sv.h:0,nx:'',end:0};trim();if(!tick)tick=setInterval(turn,1000);}
 /* 1초마다: 곡이 끝나 가면 다음 곡을 미리 받아 두고, 마지막 음이 잦아들면 쉬었다가 틀어요 */
 function turn(){const c=cur;if(!c){clearInterval(tick);tick=0;return;}if(c.end||want!==c.k||!CALM.test(c.k)||ctx.state!=='running')return;
  const x=(ctx.currentTime-c.t0)*c.r-c.I,left=(c.L-x%c.L)/c.r;if(x<0)return;
  if(c.h+ctx.currentTime-c.s0+left<60)return;   // 한 곡을 1분쯤은 들려줘요
  if(!c.nx&&left<25){try{c.nx=next(c.k);}catch(e){}if(!SONGS[c.nx])c.nx=c.k;if(c.nx!==c.k)SND.load(c.nx);}
  if(c.nx&&left<2.4){c.end=1;setTimeout(()=>{if(cur!==c||want!==c.k){c.end=0;return;}const n=c.nx,my=++seq;want=n;off(.4);delete POS[c.k];delete POS[n];if(n!==c.k)SND.ready(n,()=>{});setTimeout(()=>{if(my===seq)get(n,my);},REST(n));},Math.max(0,left*1000-1200));}}
 function play(key,intense){
  const k=full(key,intense);if(!ctx||!out)return;
  if(want===k)return;   // 이미 나오고 있거나 받는 중이에요
  want=k;const my=++seq;
  // 새 곡이 아직 준비되지 않았으면 지금 곡을 천천히 줄이고 기다려요
  get(k,my,cur?setTimeout(()=>{if(my===seq)off(.3);},260):0);}
 function get(k,my,w){let tries=0;(function go(){SND.ready(k,e=>{if(my!==seq)return;clearTimeout(w);
   if(e)start(k,e);else{off(.3);if(tries++<6)setTimeout(()=>{if(my===seq)go();},4000*tries);else want=null;}},true);})();}
 function stop(tc){seq++;want=null;off(tc||.1);}
 /* 팡파르가 나올 때 배경음악을 잠깐 줄여요 */
 function duck(sec,to){if(!out||!cur)return;const t=ctx.currentTime;if(t+sec<dk)return;dk=t+sec;glide(out.gain,to==null?.42:to,.05);out.gain.setTargetAtTime(1,t+sec,.4);}
 /* key 지금 곡 · L 한 바퀴(초) · I 앞머리(초) · at 처음부터 들려준 시간(초) */
 function info(){return cur?{key:cur.k,L:cur.L,I:cur.I,at:ctx.currentTime-cur.t0,mp3:!!(SND.E[cur.k]&&SND.E[cur.k].mp)}:null;}
 /* mp3 표를 받아 그 자리의 곡을 바꿔요 (표: modules/bgm-audio.js). boss2 처럼 snd/ 에 없는 곡은 only */
 function mp3(map,v){Object.keys(map).forEach(k=>{SND.MP[k]=Object.assign({v},map[k],{only:!SONGS[k]||k==='boss2'});SONGS[k]=1;});}
 return {bind,play,stop,duck,info,mp3,SONGS,load:k=>{const n=full(k);SND.load(n);},now:()=>ctx?ctx.currentTime:0,get playing(){return !!want;},get want(){return want||'';},set next(f){next=f;}};
})();
/* 화면이 다 열리고 한가해지면 메뉴 소리와 첫 곡을 미리 받아 둬요 → 첫 터치에 바로 나와요 */
addEventListener('load',()=>setTimeout(()=>{try{if(SND.saver())return;const s=S.meta.settings;if(s.sound)SND.load('x:ui');if(s.bgm)MUS.load('adventure');}catch(e){}},1200));
