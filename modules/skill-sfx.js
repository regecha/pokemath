/* ── 스킬 효과음 v2 (WebAudio 합성 · 외부 음원 없음) ──
   · 포켓몬 타입(0~17)마다 '발사 소리(CAST)'와 '명중 소리(HIT)'가 달라요.
   · 명중할 때는 타입 소리 위에 '타격 레이어(저음 쿵 + 딱 하는 클릭)'가 겹쳐서 묵직해요. 단단한 타입일수록 더 묵직해요.
   · 세기 단계: 오답(약한 공격) = 작고 가볍게 / 정답 = 기본 / 3연속 콤보 = 한 번 더 '탁!' + 반짝 / 5성급 정답 = 쿠웅 하는 큰 울림
   · 트레이너 스킬(공격·반격·응원·체력 회복)과 특성 연출(방어막·바위벽·독·요정 등)에도 어울리는 소리가 나요.
   · 설정에서 소리를 끄면 나지 않아요. T = tone(주파수,길이,파형,음량,시작지연,끝주파수) / N = noise(길이,음량,대역주파수,시작지연) */
(function(){try{
const T=(f,d,ty,v,dl,f2)=>tone(f,d,ty,v,dl,f2),N=(d,v,fr,dl)=>noise(d,v,fr,dl);
const on=()=>{try{return !!S.meta.settings.sound&&!window.__sim;}catch(e){return false;}};
const withMul=(m,fn,pan)=>{const o=AU.mul,op=AU.pv,pp=AU.pan;AU.mul=m;AU.pv=.95+Math.random()*.1;AU.pan=pan==null?null:pan;try{fn();}finally{AU.mul=o;AU.pv=op;AU.pan=pp;}};
const panOf=x=>{try{return Math.max(-.8,Math.min(.8,(x/VW()-.5)*1.5));}catch(e){return 0;}};

/* ── 소리 엔진: 필터 노이즈(주파수 스윕)·FM·떨림·종소리·리버브·바삭거림(크래클)로 실제 소리처럼 만들어요 ── */
const rnd=(a,b)=>a+Math.random()*(b-a);
const sfxLite=()=>{try{return !!(S.meta.settings&&S.meta.settings.lowfx)||document.documentElement.classList.contains('heatLite')||document.documentElement.classList.contains('cool');}catch(e){return false;}};
let activeV=0;
function nbuf(c,br){const k=br?'__nbB':'__nbW';if(c[k])return c[k];const len=Math.max(1,Math.floor(c.sampleRate*.5)),b=c.createBuffer(1,len,c.sampleRate),ch=b.getChannelData(0);let l=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;if(br){l=(l+.02*w)/1.02;ch[i]=l*3.5;}else ch[i]=w;}return c[k]=b;}
function revIn(c){if(c.__rv)return c.__rv;const len=Math.floor(c.sampleRate*.65),b=c.createBuffer(2,len,c.sampleRate);for(let k=0;k<2;k++){const ch=b.getChannelData(k);for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
 const cv=c.createConvolver();cv.buffer=b;const wet=c.createGain();wet.gain.value=.7;cv.connect(wet);wet.connect(sfxBus(c));const inp=c.createGain();inp.connect(cv);return c.__rv=inp;}
function outTo(c,node,rv){let dst=sfxBus(c);const nds=[node];if(c.createStereoPanner&&(AU.pan!=null||AU.sw)){const p=c.createStereoPanner(),n0=c.currentTime;if(AU.sw){p.pan.setValueAtTime(AU.sw[0],n0);p.pan.linearRampToValueAtTime(AU.sw[1],n0+AU.sw[2]);}else p.pan.value=AU.pan;p.connect(dst);dst=p;nds.push(p);}node.connect(dst);if(rv&&!sfxLite()){const s=c.createGain();s.gain.value=rv;node.connect(s);s.connect(revIn(c));nds.push(s);}return nds;}
/* 필터 노이즈: ty 필터종류, f0→f1 주파수 스윕, q, at 올라오는 시간, br 1이면 저음 위주(갈색) 노이즈 */
function N2(o){const c=ac();if(!c)return;const cap=sfxLite()?16:36;if(activeV>=cap)return;activeV++;const t=c.currentTime+(o.dl||0),d=Math.max(.01,o.d);const s=c.createBufferSource();s.buffer=nbuf(c,o.br);s.loop=true;
 const f=c.createBiquadFilter();f.type=o.ty||'bandpass';f.Q.value=o.q||1;const pv=AU.pv||1;f.frequency.setValueAtTime(o.f0*pv,t);if(o.f1&&o.f1!==o.f0)f.frequency.exponentialRampToValueAtTime(o.f1*pv,t+d);
 const g=c.createGain(),v=Math.max(.0003,(o.v||.1)*(AU.mul||1));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.at||.003));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 s.connect(f);f.connect(g);const nds=outTo(c,g,o.rv);nds.push(s,f);let done=false;s.onended=()=>{if(done)return;done=true;activeV=Math.max(0,activeV-1);nds.forEach(n=>{try{n.disconnect();}catch(e){}});};
 s.start(t,Math.random()*.4);s.stop(t+d+.05);}
/* 톤: f0→f1 피치 스윕, vib[떨림속도,깊이Hz], fm[배율,세기], tr 진폭 떨림(Hz) */
function T2(o){const c=ac();if(!c)return;const cap=sfxLite()?16:36;if(activeV>=cap)return;activeV++;const t=c.currentTime+(o.dl||0),d=Math.max(.01,o.d),osc=c.createOscillator();osc.type=o.ty||'sine';const pv=AU.pv||1;osc.frequency.setValueAtTime(o.f0*pv,t);if(o.f1&&o.f1!==o.f0)osc.frequency.exponentialRampToValueAtTime(o.f1*pv,t+d);
 const ex=[],extra=[osc];if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg);lg.connect(osc.frequency);ex.push(l);extra.push(lg);}
 if(o.fm){const m=c.createOscillator(),mg=c.createGain();m.frequency.value=o.f0*pv*o.fm[0];mg.gain.value=o.f0*pv*o.fm[1];m.connect(mg);mg.connect(osc.frequency);ex.push(m);extra.push(mg);}
 const g=c.createGain(),v=Math.max(.0003,(o.v||.08)*(AU.mul||1));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.at||.005));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 let last=g;osc.connect(g);extra.push(g);if(o.tr){const tg=c.createGain();tg.gain.value=.5;const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.tr;lg.gain.value=.5;l.connect(lg);lg.connect(tg.gain);g.connect(tg);last=tg;ex.push(l);extra.push(lg,tg);}
 const nds=outTo(c,last,o.rv).concat(extra,ex);let done=false;osc.onended=()=>{if(done)return;done=true;activeV=Math.max(0,activeV-1);nds.forEach(n=>{try{n.disconnect();}catch(e){}});};
 osc.start(t);osc.stop(t+d+.05);ex.forEach(e=>{e.start(t);e.stop(t+d+.05);});}
/* 종소리(금속·유리처럼 배음이 어긋난 소리) */
function Bell(f,d,v,dl,rv,mul){const lite=sfxLite(),P=[[1,1,1],[2.756,.55,.7],[5.404,.3,.45],[8.933,.16,.3]];(lite?P.slice(0,2):P).forEach(([m,a,dk])=>{if(f*m<11000)T2({f0:f*m,d:d*dk*(mul||1),v:v*a,dl:dl||0,rv:rv||0,at:.002});});}
/* 바삭바삭 소리: 짧은 딱딱딱(불꽃·번개·자갈·유리 조각) */
function crackle(n,dur,v,fa,fb,dl){const cnt=sfxLite()?Math.max(1,Math.ceil(n*.5)):n;for(let i=0;i<cnt;i++)N2({d:.018,v:v*rnd(.4,1),f0:rnd(fa,fb),q:3,dl:(dl||0)+Math.pow(Math.random(),1.3)*dur});}

/* 타입별 발사 소리 */
const CAST=[
 /* 0 노말 */d=>{N2({d:.14,v:.2,f0:500,f1:1800,q:.8,dl:d});T2({f0:220,f1:140,d:.12,v:.1,ty:'triangle',dl:d});},
 /* 1 불꽃 */d=>{N2({d:.38,v:.16,f0:500,f1:2200,q:.7,at:.12,dl:d});N2({d:.38,v:.14,f0:200,f1:900,ty:'lowpass',br:1,at:.1,dl:d});crackle(5,.35,.1,2500,6000,d);},
 /* 2 물   */d=>{N2({d:.36,v:.14,f0:900,f1:2400,q:.6,at:.1,dl:d});for(let i=0;i<4;i++){const f=rnd(300,600);T2({f0:f,f1:f*2.2,d:.06,v:.05,dl:d+i*.07});}},
 /* 3 풀 채찍 휘두르기 */d=>{N2({d:.1,v:.5,f0:3000,f1:900,q:1,at:.01,dl:d});N2({d:.03,v:.5,f0:2200,q:2,dl:d+.08});N2({d:.2,v:.12,f0:4500,q:1,dl:d+.05});T2({f0:900,f1:300,d:.1,v:.04,ty:'triangle',dl:d});},
 /* 4 전기 */d=>{T2({f0:90,f1:230,d:.3,v:.07,ty:'sawtooth',fm:[3,.6],dl:d});T2({f0:1500,f1:3500,d:.25,v:.03,dl:d});crackle(7,.3,.12,3500,8000,d);},
 /* 5 얼음 */d=>{[3000,3800,4700,5600].forEach((f,i)=>T2({f0:f,d:.3,v:.03,at:.06,dl:d+i*.03,rv:.25}));N2({d:.25,v:.05,f0:6500,ty:'highpass',at:.08,dl:d});},
 /* 6 격투 */d=>{N2({d:.1,v:.18,f0:700,f1:2200,dl:d});T2({f0:140,f1:90,d:.1,v:.09,ty:'sawtooth',dl:d});},
 /* 7 독 침 뱉기 */d=>{N2({d:.1,v:.4,f0:2500,f1:4500,q:1.5,dl:d});T2({f0:500,f1:1100,d:.08,v:.07,dl:d+.02});T2({f0:320,f1:700,d:.1,v:.05,dl:d+.1});N2({d:.25,v:.1,f0:4500,q:.8,dl:d+.05});},
 /* 8 땅   */d=>{N2({d:.26,v:.22,f0:120,f1:300,ty:'lowpass',br:1,at:.12,dl:d});T2({f0:50,f1:70,d:.26,v:.14,at:.1,dl:d});crackle(4,.2,.07,600,1500,d+.06);},
 /* 9 비행 */d=>{N2({d:.34,v:.14,f0:400,f1:2800,q:2,at:.12,dl:d});N2({d:.3,v:.08,f0:1000,f1:300,q:2,at:.08,dl:d+.08});},
 /*10 에스퍼*/d=>{T2({f0:440,f1:880,d:.36,v:.07,vib:[6,8],rv:.3,dl:d});T2({f0:447,f1:894,d:.36,v:.05,vib:[6,8],dl:d});T2({f0:1320,f1:1760,d:.3,v:.025,ty:'triangle',dl:d+.05,rv:.3});},
 /*11 벌레 */d=>{T2({f0:180,f1:225,d:.24,v:.06,ty:'sawtooth',tr:60,dl:d});N2({d:.2,v:.1,f0:3200,q:.8,dl:d});},
 /*12 바위 */d=>{T2({f0:1300,f1:220,d:.38,v:.04,dl:d});N2({d:.38,v:.12,f0:300,ty:'lowpass',br:1,at:.2,dl:d});},
 /*13 고스트*/d=>{T2({f0:330,f1:170,d:.4,v:.07,vib:[5,10],rv:.5,at:.08,dl:d});N2({d:.38,v:.06,f0:900,q:3,at:.15,rv:.4,dl:d});},
 /*14 드래곤*/d=>{T2({f0:95,f1:60,d:.4,v:.09,ty:'sawtooth',fm:[.5,1.2],tr:30,dl:d});N2({d:.4,v:.09,f0:600,q:3,dl:d});N2({d:.4,v:.08,f0:1400,q:3,dl:d});},
 /*15 악   */d=>{T2({f0:110,f1:70,d:.35,v:.06,ty:'sawtooth',at:.1,dl:d});T2({f0:117,f1:74,d:.35,v:.05,ty:'sawtooth',at:.1,dl:d});N2({d:.3,v:.1,f0:500,ty:'lowpass',at:.12,rv:.25,dl:d});},
 /*16 강철 챙 뽑기 */d=>{N2({d:.2,v:.35,f0:4000,f1:8000,q:2,at:.02,dl:d});T2({f0:2000,f1:3600,d:.12,v:.03,dl:d});Bell(1400,.2,.03,d+.02);T2({f0:700,f1:1400,d:.15,v:.04,ty:'triangle',dl:d});},
 /*17 페어리*/d=>{[1319,1568,1976,2349].forEach((f,i)=>Bell(f,.3,.035,d+i*.05,.35));N2({d:.15,v:.025,f0:7000,ty:'highpass',dl:d});}
];
/* 타입별 명중 소리 */
const HIT=[
 /* 0 노말 퍽 */d=>{T2({f0:170,f1:45,d:.2,v:.2,dl:d});N2({d:.14,v:.2,f0:500,ty:'lowpass',br:1,dl:d});N2({d:.04,v:.6,f0:1100,q:1.2,dl:d});T2({f0:300,f1:120,d:.12,v:.08,ty:'triangle',dl:d});},
 /* 1 불꽃: 화르륵 폭발 */d=>{T2({f0:100,f1:32,d:.45,v:.3,dl:d});N2({d:.5,v:.28,f0:3500,f1:250,ty:'lowpass',at:.005,dl:d});crackle(10,.6,.12,2000,7000,d+.05);N2({d:.3,v:.1,f0:800,f1:300,dl:d});},
 /* 2 물: 촤악 */d=>{N2({d:.3,v:.2,f0:3500,f1:1500,q:.7,dl:d});N2({d:.22,v:.14,f0:700,ty:'lowpass',dl:d});for(let i=0;i<6;i++){const f=rnd(1200,3000);T2({f0:f,f1:f*.6,d:.05,v:.05,dl:d+.04+Math.random()*.3});}T2({f0:140,f1:60,d:.12,v:.14,dl:d});},
 /* 3 풀 짝 */d=>{N2({d:.06,v:.4,f0:1500,q:2,dl:d});T2({f0:340,f1:140,d:.12,v:.2,ty:'triangle',dl:d});T2({f0:680,f1:280,d:.08,v:.06,ty:'triangle',dl:d});[0,.05,.1].forEach(o=>N2({d:.09,v:.1,f0:3500,q:1,dl:d+o}));},
 /* 4 전기: 지지직 번쩍 */d=>{N2({d:.07,v:.3,f0:1500,ty:'highpass',at:.001,dl:d});T2({f0:4000,f1:150,d:.18,v:.1,dl:d});T2({f0:120,f1:100,d:.3,v:.12,ty:'sawtooth',tr:50,dl:d});crackle(8,.35,.15,3000,8000,d+.04);},
 /* 5 얼음: 쨍그랑 산산조각 */d=>{T2({f0:900,f1:200,d:.03,v:.08,ty:'square',dl:d});N2({d:.22,v:.18,f0:5500,ty:'highpass',dl:d});for(let i=0;i<9;i++)Bell(rnd(2500,6500),.08,.04,d+.03+Math.random()*.4,.25,.5);T2({f0:110,f1:60,d:.1,v:.08,dl:d});},
 /* 6 격투 연타 */d=>{[0,.07,.14].forEach((o,i)=>{T2({f0:150-i*10,f1:50,d:.12,v:.16-i*.02,dl:d+o});N2({d:.06,v:.3,f0:900,dl:d+o});N2({d:.05,v:.7,f0:1400,q:1.5,dl:d+o});});T2({f0:90,f1:40,d:.25,v:.2,dl:d+.14});},
 /* 7 독: 찍! 부글부글 */d=>{N2({d:.2,v:.2,f0:2500,f1:300,ty:'lowpass',dl:d});T2({f0:400,f1:120,d:.15,v:.1,dl:d});for(let i=0;i<5;i++){const f=rnd(350,700);T2({f0:f,f1:f*.55,d:.06,v:.06,dl:d+.08+i*.06});}N2({d:.45,v:.04,f0:6000,ty:'highpass',dl:d});crackle(6,.4,.05,4000,8000,d+.05);},
 /* 8 땅: 우르르 쿠웅 */d=>{T2({f0:62,f1:28,d:.55,v:.34,dl:d});N2({d:.6,v:.3,f0:180,ty:'lowpass',br:1,dl:d});N2({d:.3,v:.15,f0:500,ty:'lowpass',br:1,dl:d});crackle(8,.5,.1,500,1800,d+.08);},
 /* 9 비행 스걱 */d=>{N2({d:.1,v:.3,f0:2500,f1:7000,q:1.2,dl:d});N2({d:.1,v:.26,f0:2500,f1:7000,q:1.2,dl:d+.07});T2({f0:1800,f1:700,d:.1,v:.05,dl:d});N2({d:.18,v:.1,f0:2500,dl:d});},
 /*10 에스퍼: 우웅~ 염동 파동 */d=>{T2({f0:1200,f1:180,d:.4,v:.1,fm:[2,1.5],rv:.4,dl:d});T2({f0:600,f1:90,d:.4,v:.08,dl:d});N2({d:.3,v:.05,f0:2000,q:4,rv:.4,dl:d});T2({f0:90,f1:50,d:.15,v:.08,dl:d});},
 /*11 벌레: 찌찌찍 물어뜯기 */d=>{for(let i=0;i<8;i++)T2({f0:rnd(800,1600),d:.015,v:.05,ty:'square',dl:d+Math.random()*.25});T2({f0:190,f1:170,d:.22,v:.06,ty:'sawtooth',tr:55,dl:d});N2({d:.05,v:.12,f0:2000,dl:d});T2({f0:180,f1:80,d:.08,v:.1,dl:d});},
 /*12 바위: 쾅! 와르르 */d=>{T2({f0:95,f1:35,d:.35,v:.32,dl:d});N2({d:.3,v:.26,f0:900,ty:'lowpass',dl:d});N2({d:.08,v:.2,f0:1400,dl:d});for(let i=0;i<6;i++)N2({d:.03,v:.12,f0:rnd(900,3000),q:6,dl:d+.06+i*.045});},
 /*13 고스트: 스으윽 영혼 타격 */d=>{N2({d:.5,v:.12,f0:2800,f1:350,q:6,rv:.5,dl:d});T2({f0:650,f1:140,d:.45,v:.07,vib:[7,12],rv:.5,dl:d});T2({f0:220,f1:90,d:.4,v:.04,ty:'sawtooth',dl:d});T2({f0:100,f1:50,d:.2,v:.1,dl:d});},
 /*14 드래곤 포효폭발 */d=>{T2({f0:75,f1:28,d:.65,v:.36,dl:d});N2({d:.55,v:.28,f0:2500,f1:200,ty:'lowpass',dl:d});T2({f0:100,f1:55,d:.45,v:.12,ty:'sawtooth',fm:[.5,1.5],dl:d});N2({d:.45,v:.1,f0:700,q:2,dl:d});T2({f0:210,f1:120,d:.4,v:.09,ty:'sawtooth',fm:[.5,1.2],dl:d});N2({d:.4,v:.3,f0:1000,q:2,dl:d});},
 /*15 악 불길한충격 */d=>{T2({f0:98,f1:60,d:.55,v:.09,rv:.3,dl:d});T2({f0:139,f1:80,d:.55,v:.07,rv:.3,dl:d});T2({f0:110,f1:50,d:.4,v:.06,ty:'sawtooth',dl:d});N2({d:.3,v:.2,f0:450,ty:'lowpass',dl:d});T2({f0:196,f1:120,d:.45,v:.12,rv:.3,dl:d});T2({f0:278,f1:160,d:.45,v:.09,rv:.3,dl:d});T2({f0:220,f1:110,d:.35,v:.12,ty:'sawtooth',dl:d});N2({d:.3,v:.6,f0:600,q:2,dl:d});},
 /*16 강철 챙그랑 */d=>{Bell(880,.7,.1,d,.15,1.4);Bell(1320,.5,.05,d,.15);N2({d:.04,v:.25,f0:4500,q:1.5,dl:d});T2({f0:130,f1:70,d:.1,v:.12,dl:d});},
 /*17 페어리: 반짝! 마법 종소리 */d=>{[1568,2349,3136,3951].forEach((f,i)=>Bell(f,.5,.045,d+i*.035,.4));for(let i=0;i<8;i++)T2({f0:rnd(3500,7000),d:.06,v:.025,dl:d+.05+Math.random()*.55,rv:.3});T2({f0:140,f1:70,d:.12,v:.08,dl:d});}
];
/* 타입별 '묵직함'(0 가벼움 ~ 1.5 아주 묵직) : 타격 레이어의 저음 크기를 정해요 */
const CG=[1.97, 1.15, 0.97, 0.93, 1.26, 0.75, 1.97, 1.06, 1.7, 0.88, 0.81, 1.07, 1.56, 1.14, 1.4, 1.0, 0.84, 0.75],FG=[1.97, 1.0, 0.9, 1.02, 1.26, 0.75, 1.97, 1.16, 1.7, 1.3, 1.23, 1.97, 1.56, 1.19, 1.97, 1.0, 0.84, 0.77],HG=[1.33, 0.87, 1.06, 1.67, 1.54, 1.2, 1.09, 1.29, 1.33, 1.1, 1.13, 1.33, 1.33, 1.54, 0.87, 1.33, 0.7, 0.98];
const WT=[1,.7,.35,.4,.6,.35,1.4,.5,1.5,.5,.3,.45,1.3,.35,1.3,1,1.1,.2];

const ST={t:0};
/* 돌 카드(화염·물·번개·달·태양) 효과음: 연출 타이밍에 맞춰 '충전 → 발동 → 결과' 순서로 나요 */
const STONE={
 /* 화염의 돌: 불길이 확 번졌다가 상대 필드 전체가 쾅 하고 폭발 */
 fire:()=>withMul(.7,()=>{N2({d:.35,v:.2,f0:300,f1:1800,q:.7,at:.2});N2({d:.8,v:.2,f0:200,f1:400,ty:'lowpass',br:1,at:.1});
  T2({f0:90,f1:26,d:.7,v:.4,dl:.22});N2({d:.7,v:.32,f0:4000,f1:200,ty:'lowpass',dl:.22});N2({d:.3,v:.14,f0:900,f1:300,dl:.24});
  crackle(16,.8,.14,2000,7000,.3);T2({f0:60,f1:40,d:.6,v:.12,dl:.3});}),
 /* 물의 돌: 물결이 일고 방울이 올라오다 방어막이 퐁! */
 water:()=>{N2({d:.45,v:.12,f0:600,f1:2400,q:1.5,at:.15});N2({d:.4,v:.08,f0:1200,ty:'lowpass',dl:.1});
  for(let i=0;i<8;i++){const f=rnd(300,700);T2({f0:f,f1:f*2.2,d:.06,v:.05,dl:.05+i*.055});}
  T2({f0:300,f1:900,d:.25,v:.1,dl:.62});Bell(1568,.5,.05,.64,.3);N2({d:.3,v:.03,f0:7000,ty:'highpass',dl:.62,rv:.3});},
 /* 번개의 돌: 위잉 충전 → 번쩍 쾅! → 우르르 천둥 → 재행동 알림음 */
 thunder:()=>{T2({f0:80,f1:400,d:.1,v:.06,ty:'sawtooth'});
  N2({d:.12,v:.35,f0:800,ty:'highpass',at:.001,dl:.03});T2({f0:5000,f1:200,d:.2,v:.12,dl:.03});T2({f0:100,f1:90,d:.35,v:.12,ty:'sawtooth',tr:60,dl:.03});
  crackle(10,.4,.15,3000,8000,.06);N2({d:.9,v:.28,f0:400,ty:'lowpass',br:1,dl:.12});N2({d:.5,v:.2,f0:300,ty:'lowpass',br:1,dl:.32});T2({f0:70,f1:35,d:.4,v:.2,dl:.1});
  [1047,1319,1568].forEach((f,i)=>T2({f0:f,d:.2,v:.05,ty:'triangle',dl:.55+i*.06}));},
 /* 달의 돌: 은은한 울림 → 달이 내려앉아 철컥 봉인 */
 moon:()=>{T2({f0:220,f1:330,d:.3,v:.07,rv:.5,at:.1});Bell(880,.8,.05,0,.5);Bell(1318,.8,.04,.1,.5);
  T2({f0:110,f1:45,d:.35,v:.22,dl:.25});Bell(262,1,.1,.25,.6);N2({d:.5,v:.05,f0:3000,q:4,dl:.25,rv:.5});T2({f0:277,f1:270,d:.6,v:.05,dl:.25,rv:.5});
  N2({d:.03,v:.2,f0:1500,dl:.3});N2({d:.03,v:.2,f0:1100,dl:.38});},
 /* 태양의 돌: 따뜻하게 차오르는 빛 → 반짝 종소리 → 에너지가 쌓이는 땡! */
 sun:()=>{T2({f0:262,f1:524,d:.3,v:.06,ty:'triangle',at:.1});T2({f0:392,f1:392,d:.5,v:.05,at:.2,rv:.3});
  [1047,1319,1568,2093].forEach((f,i)=>Bell(f,.6,.06,.17+i*.06,.3));for(let i=0;i<10;i++)T2({f0:rnd(3000,7000),d:.06,v:.025,dl:.15+Math.random()*.45,rv:.3});
  N2({d:.4,v:.05,f0:5000,ty:'highpass',at:.15,dl:.1});T2({f0:988,d:.05,v:.04,ty:'square',dl:.65});T2({f0:1319,d:.18,v:.04,ty:'square',dl:.71});}
};
function stone(k){if(!on())return;try{withMul(1,()=>(STONE[k]||(()=>{}))());ST.t=performance.now()+(k==='fire'?600:0);}catch(e){}}
const DL={0:.1,6:.1,8:.12,12:.17,16:.12};
const TRAVEL={1:.44,2:.34,3:.43,5:.43,7:.49,9:.38,10:.43,11:.7,13:.36,14:.4,17:.49};
const PROJ=[1,2,3,5,7,9,10,11,13,14,17];
const CH={1:[180,'sawtooth',900],2:[300,'sine',1200],3:[400,'triangle',3000],5:[1800,'sine',6000],7:[250,'sawtooth',1500],9:[350,'sine',2000],10:[440,'sine',2500],11:[160,'sawtooth',4500],13:[220,'sine',900],14:[80,'sawtooth',700],17:[1320,'triangle',7000]};
/* 기 모으기: 원거리 기술은 발사 전에 올라가는 충전음이 먼저 나요 */
function charge(t,d){const c=CH[t];if(!c)return;T2({f0:c[0],f1:c[0]*2,d:.18,v:.05,ty:c[1],at:.1,dl:d});N2({d:.18,v:.05,f0:c[2]*.6,f1:c[2],q:1.5,at:.1,dl:d});if(t===14||t===1||t===8)T2({f0:55,f1:110,d:.18,v:.08,at:.1,dl:d});}
/* 명중 뒤 이어지는 여운(타입별 파편·잔향) */
const TAIL=[
 d=>T2({f0:90,f1:50,d:.25,v:.07,dl:d}),
 d=>{N2({d:.5,v:.1,f0:400,f1:900,at:.1,dl:d});crackle(8,.5,.07,2500,6000,d);},
 d=>{N2({d:.5,v:.08,f0:1500,f1:600,dl:d});for(let i=0;i<5;i++){const f=rnd(900,2200);T2({f0:f,f1:f*.6,d:.05,v:.035,dl:d+i*.08+Math.random()*.05});}},
 d=>{for(let i=0;i<5;i++)N2({d:.07,v:.12,f0:rnd(2500,4200),q:1,dl:d+i*.06});},
 d=>{T2({f0:110,f1:100,d:.45,v:.07,ty:'sawtooth',tr:45,dl:d});crackle(10,.45,.1,3000,8000,d);},
 d=>{for(let i=0;i<6;i++)Bell(rnd(3000,6500),.07,.03,d+i*.06,.25,.5);},
 d=>{T2({f0:210,f1:110,d:.15,v:.05,ty:'sawtooth',fm:[1,.4],dl:d});T2({f0:80,f1:45,d:.25,v:.1,dl:d});},
 d=>{N2({d:.45,v:.08,f0:3500,q:.8,dl:d});crackle(7,.4,.05,2500,5000,d);},
 d=>{for(let i=0;i<7;i++)N2({d:.04,v:.09,f0:rnd(300,1200),q:5,dl:d+i*.06+Math.random()*.03});N2({d:.5,v:.12,f0:200,ty:'lowpass',br:1,dl:d});},
 d=>N2({d:.3,v:.07,f0:2800,f1:900,q:2,dl:d}),
 d=>{T2({f0:440,d:.4,v:.04,vib:[6,6],rv:.5,dl:d});T2({f0:880,d:.35,v:.025,rv:.5,dl:d+.05});},
 d=>{for(let i=0;i<7;i++)T2({f0:rnd(900,1900),d:.014,v:.04,ty:'square',dl:d+Math.random()*.3});},
 d=>{for(let i=0;i<6;i++)N2({d:.04,v:.1,f0:rnd(800,2800),q:6,dl:d+i*.07+Math.random()*.04});N2({d:.4,v:.1,f0:250,ty:'lowpass',br:1,dl:d});},
 d=>T2({f0:300,f1:120,d:.5,v:.05,vib:[6,10],rv:.6,dl:d}),
 d=>{T2({f0:90,f1:45,d:.5,v:.12,ty:'sawtooth',fm:[.5,1.5],dl:d});N2({d:.5,v:.1,f0:900,f1:300,q:2,dl:d});},
 d=>T2({f0:55,f1:40,d:.6,v:.14,rv:.3,dl:d}),
 d=>{Bell(780,1,.05,d,.2,1.5);Bell(1170,.8,.03,d+.04,.2);},
 d=>{for(let i=0;i<7;i++)Bell(rnd(2500,5000),.3,.025,d+i*.07,.4);}
];
/* 공통 타격 층: 딱(찰나의 클릭) → 쿵(저음 낙하) → 퍼지는 충격파 → 파편 → 되튕김 */
const CK=[1200,3000,2500,1800,5000,6000,900,2000,400,4500,2500,2200,1000,1200,700,500,5500,7000];
function slam(t,w,ok,cb,d){
 N2({d:.02,v:.3,f0:CK[t],q:1.4,at:.001,dl:d});
 T2({f0:120,f1:38,d:.2,v:.04+.2*w*w,at:.002,dl:d});
 T2({f0:260,f1:90,d:.1,v:.05,ty:'triangle',at:.002,dl:d});
 N2({d:.1,v:.12,f0:900,q:.8,dl:d});
 if(ok){
  T2({f0:70,f1:30,d:.32,v:.03+.1*w*w,dl:d+.06});
  N2({d:.3,v:.06+.04*w,f0:600,f1:120,ty:'lowpass',br:1,dl:d+.06,rv:.15});
  N2({d:.1,v:.05,f0:Math.min(8000,CK[t]*1.6),q:1,dl:d});
  N2({d:.02,v:.1,f0:CK[t],q:2,dl:d+.09});
  if(w>=.9)crackle(5,.35,.08,800,3500,d+.1);
 }
 if(ok&&cb)comboHit(d);
}
function comboHit(d){ /* 콤보: 황금빛 충격 한 번 더 + 반짝 */
  N2({d:.12,v:.22,f0:1800,q:.8,dl:d+.07});T2({f0:90,f1:30,d:.3,v:.2,dl:d+.07});
  T2({f0:220,f1:110,d:.09,v:.05,ty:'square',dl:d+.07});
  [1175,1568,2349].forEach((f,i)=>Bell(f,.35,.045,d+.1+i*.045,.25));
}
function cast(t,pw,cb,epic,d,px){if(!on())return;t=(t|0);if(!CAST[t])t=0;d=d||0;const ok=pw>=1;
 withMul((ok?(epic?1.2:1):.55)*CG[t],()=>{
  if(PROJ.indexOf(t)>=0)charge(t,d);
  else if(t===4){T2({f0:90,f1:230,d:.17,v:.07,ty:'sawtooth',fm:[3,.6],at:.08,dl:d});T2({f0:1500,f1:3500,d:.17,v:.03,at:.08,dl:d});crackle(4,.15,.1,3500,8000,d);}
  else CAST[t](d+(DL[t]||0));
  if(ok&&cb)T2({f0:420,f1:1100,d:.14,v:.04,ty:'triangle',dl:d});
  if(ok&&epic){T2({f0:180,f1:640,d:.28,v:.04,ty:'sawtooth',dl:d});N2({d:.22,v:.06,f0:2400,dl:d});}
 },px==null?null:panOf(px));}
/* 날아가는 소리: 공격자 쪽에서 대상 쪽으로 소리가 이동해요 */
function flight(t,pw,ax,bx){if(!on())return;t=(t|0);if(!CAST[t])return;const ok=pw>=1;
 withMul((ok?1:.55)*FG[t],()=>{const dur=TRAVEL[t]||.34;AU.sw=[panOf(ax),panOf(bx),dur];try{CAST[t](0);trail(t,dur);}finally{AU.sw=null;}});}
/* 날아가는 동안 이어지는 소리: 명중 쪽으로 갈수록 음이 올라가요 (벌레처럼 오래 나는 기술도 끊기지 않아요) */
function trail(t,dur){const c=CH[t];if(!c)return;N2({d:dur,v:.07,f0:c[2]*.5,f1:c[2]*1.4,q:1.2,at:dur*.25,dl:.02});T2({f0:c[0]*1.5,f1:c[0]*3,d:dur,v:.03,ty:c[1],at:dur*.3,dl:.02,tr:t===11?55:0});}
function hit(t,pw,cb,epic,d,px){if(!on())return;t=(t|0);if(!HIT[t])t=0;d=d||0;const ok=pw>=1,w=WT[t],now=performance.now(),rapid=(now-ST.t)<90;ST.t=now;
 withMul((ok?1:.55)*HG[t],()=>{
  if(rapid){slam(t,w,ok,0,d);return;}
  HIT[t](d);slam(t,w,ok,cb,d);
  if(ok)TAIL[t](d+.12);
 },px==null?null:panOf(px));}
/* 피해량에 맞춘 묵직함: 큰 피해일수록 화면 흔들림에 맞춰 저음이 깊게 울려요 */
function dmg(n,o){if(!on())return;o=o||{};n=n|0;if(n<=0)return;const k=Math.min(1,n/6);
 withMul(SKSND.recent()?.6:1,()=>{
  T2({f0:95,f1:32,d:.28,v:.05+.18*k});N2({d:.18,v:.04+.1*k,f0:500,f1:150,ty:'lowpass',br:1});
  if(o.hero){N2({d:.1,v:.1,f0:1500,q:1.5});T2({f0:200,f1:80,d:.12,v:.06,ty:'square'});}
  if(n>=4){T2({f0:60,f1:26,d:.5,v:.2,dl:.03});N2({d:.4,v:.14,f0:300,ty:'lowpass',br:1,dl:.03,rv:.2});N2({d:.05,v:.16,f0:3000,dl:.01});}
 },o.px==null?null:panOf(o.px));}
function epicBoom(t,d){if(!on())return;d=d||0;
 withMul(1,()=>{T(58,.55,'sine',.3,d,26);N(.5,.2,220,d);N(.3,.12,3200,d+.03);[523,784,1047,1568].forEach((f,i)=>T(f,.18,'triangle',.045,d+.05+i*.05));});}

/* 트레이너 스킬 */
const TR={
 atk:()=>{T(300,.22,'sine',.06,0,1300);T(620,.2,'triangle',.04,0,2500);N(.25,.1,2000,.2);T(1400,.25,'sawtooth',.04,.2,400);},
 atkhit:()=>{N(.16,.26,900,0);T(120,.22,'sine',.2,0,40);T(1760,.1,'square',.06,0);[1319,1760,2349].forEach((f,i)=>T(f,.1,'triangle',.04,.04+i*.04));},
 counterhit:()=>{N(.07,.24,4500,0);N(.07,.22,4500,.08);T(240,.2,'sawtooth',.1,0,90);T(130,.22,'sine',.18,.02,42);N(.14,.18,800,.02);},
 heal:()=>{[523,659,784,1047,1319].forEach((f,i)=>T(f,.18,'sine',.06,i*.07));[1047,1319,1568].forEach((f,i)=>T(f,.22,'triangle',.04,.3+i*.07));N(.4,.03,6500,.1);},
 cheer:()=>{[392,523,659,784].forEach((f,i)=>{T(f,.14,'square',.04,i*.08);T(f/2,.14,'triangle',.06,i*.08);});N(.05,.15,2500,.3);N(.05,.15,2500,.4);T(1047,.4,'triangle',.05,.34);},
 counter:()=>{T(1200,.5,'sine',.08,0);T(1800,.4,'sine',.05,0);N(.05,.2,6000,0);T(110,.3,'sawtooth',.07,0,70);T(1500,.4,'sine',.06,.12);N(.08,.18,5000,.12);},
 mana:()=>{[880,1320,1760,2217].forEach((f,i)=>T(f,.14,'triangle',.05,i*.06));T(440,.3,'sine',.04,0,880);}
};
function tr(k){if(!on())return;try{(TR[k]||TR.atk)();}catch(e){}}

/* 특성(패시브) 연출 */
const KW={
 poison:()=>{[[520,0],[400,.07],[650,.14],[470,.21]].forEach(([f,o])=>T(f,.07,'sine',.06,o,f*.6));N(.25,.05,900,0);},
 fairy:()=>{[2093,2637,3136,3951].forEach((f,i)=>T(f,.12,'triangle',.04,i*.05));T(660,.3,'sine',.04,0);},
 rockwall:()=>{T(70,.3,'sine',.2,0,40);N(.25,.2,300,0);N(.1,.12,1500,.06);},
 steelup:()=>{[880,1397,2217].forEach((f,i)=>T(f,.34,'sine',.05,i*.03));N(.05,.15,5200,0);},
 ice:(ix)=>{[3136,2349,1568,2093].forEach((f,i)=>T(f,.16,'triangle',.045,i*.04));N(.12,.1,7000,0);if(ix){T(90,.12,'square',.06,.05,50);N(.1,.2,3000,.05);}},
 draw:()=>{T(400,.25,'sine',.05,0,1200);[1047,1319,1568].forEach((f,i)=>T(f,.1,'triangle',.04,.1+i*.05));},
 grow:()=>{T(300,.1,'sine',.06,0,600);T(450,.1,'sine',.06,.08,900);T(700,.15,'triangle',.05,.16,1200);},
 shield:(ix)=>{if(ix){N(.2,.2,4500,0);T(1500,.2,'square',.05,0,300);T(2400,.12,'triangle',.04,.03,800);}else{T(300,.3,'sine',.08,0,700);T(900,.25,'triangle',.04,.05,1400);N(.1,.05,3000,0);}},
 tough:()=>{T(95,.2,'sine',.18,0,50);N(.1,.15,500,0);T(180,.1,'square',.05,0);},
 rush:()=>{N(.2,.14,1800,0);T(300,.2,'sawtooth',.05,0,900);N(.06,.12,3500,.15);},
 dodge:()=>{T(700,.3,'sine',.05,0,300);N(.25,.07,2600,0);T(1000,.25,'sine',.03,.05,450);},
 armor:()=>{T(520,.3,'sine',.06,0,500);T(1560,.2,'sine',.04,0);N(.04,.2,5000,0);T(120,.12,'square',.06,0,70);}
};
const OTH={
 pxEmberFx:()=>{T(200,.3,'sawtooth',.04,0,600);N(.3,.1,1800,0);N(.03,.09,3400,.08);N(.03,.08,3000,.16);N(.03,.07,3600,.24);},
 heroBlockFx:()=>{T(900,.25,'sine',.08,0);N(.05,.2,5000,0);T(120,.15,'sine',.12,0,50);T(1350,.3,'sine',.04,.02);},
 quakeFx:()=>{N(.5,.2,160,0);T(55,.5,'sine',.25,0,35);N(.1,.08,1200,.15);N(.1,.07,1800,.25);},
 fightAuraFx:()=>{T(150,.25,'sawtooth',.07,0,300);N(.2,.1,700,0);T(220,.3,'square',.04,.05,660);},
 sneakFx:()=>{N(.1,.1,3000,0);T(1200,.06,'square',.04,.1,600);N(.05,.14,4200,.1);},
 wingFx:()=>{N(.12,.1,1500,0);N(.12,.1,1900,.14);T(400,.2,'sine',.03,0,900);},
 dragonFangFx:()=>{T(110,.2,'sawtooth',.08,0,60);N(.1,.15,900,0);N(.05,.2,2600,.12);T(90,.2,'square',.07,.12,45);}
};

window.SKSND={cast,hit,flight,dmg,epicBoom,tr,stone,recent:()=>performance.now()-ST.t<700};

/* 이미 있는 연출 함수에 소리를 붙여요 (연출 코드는 그대로, 호출될 때 소리만 함께 나요) */
const wrap=(n,fn)=>{const f=window[n];if(typeof f!=='function'||f.__sk)return;const w=function(...a){try{fn.apply(this,a);}catch(e){}return f.apply(this,a);};w.__sk=1;window[n]=w;};
wrap('skBolt',function(k,x,y,pw){ST.bolt=performance.now();hit(4,pw,false,false,0,x);});
wrap('skBurst',function(k,el,pw,cb){let x=null;try{x=center(el)[0];}catch(e){}if(k&&k.fx==='bolt'&&performance.now()-(ST.bolt||0)<700){if(cb&&on())withMul(1,()=>comboHit(0),x==null?null:panOf(x));return;}hit(k&&k.t,pw,cb,false,0,x);});
wrap('skShoot',function(k,a,b,pw){flight(k&&k.t,pw,a[0],b[0]);});
wrap('skEpicBurst',function(k){epicBoom(k&&k.t);});
wrap('trainerAtkFx',function(a,b,lv,style){if(!on())return;const ctr=style==='counter',wt=450;withMul(1,()=>TR.atk());setTimeout(()=>{if(on())withMul(1,()=>{(ctr?TR.counterhit:TR.atkhit)();ST.t=performance.now();});},wt);});
wrap('trainerHealFx',function(el){if(el)tr('heal');});
wrap('trainerCheerFx',function(el){if(el)tr('cheer');});
wrap('trainerCounterReadyFx',function(el){if(el)tr('counter');});
wrap('trainerManaFx',function(el){if(el)tr('mana');});
wrap('kwFx',function(kind,el,ix){if(!el||!on())return;const f=KW[kind];if(f)f(ix);});
Object.keys(OTH).forEach(n=>wrap(n,function(el){if(!on())return;OTH[n]();}));
}catch(e){console.warn('skill-sfx',e);}})();
