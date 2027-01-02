/* ── 이야기 전용 절차적 효과음 (Web Audio) ──
   이순신 연대기(yi_*)와 본편 스토리(st_*)의 핵심 장면 효과음을 Web Audio로 부드럽게 합성해요.
   · 설정의 효과음(S.meta.settings.sound), 음량(sfxVol), 백그라운드(AU.bgOff), 시뮬레이션(__sim)을 존중해요.
   · 모든 소리는 로우패스/밴드패스 필터와 부드러운 어택·릴리즈를 거쳐 클리핑 없이 귀에 편안하게 들려요.
   · 호출: window.STSFX.play('yi_drum') 등 */
(function(){
 'use strict';

 const LAST={};

 function canPlay(){
  try{
   if(window.__sim)return false;
   if(typeof S==='undefined'||!S||!S.meta||!S.meta.settings||!S.meta.settings.sound)return false;
   if(typeof AU!=='undefined'&&AU&&AU.bgOff)return false;
   if(typeof sfxVol==='function'&&sfxVol()<=0)return false;
   return true;
  }catch(e){return false;}
 }

 function getCtx(){
  try{
   const c=typeof ac==='function'?ac():null;
   if(!c)return null;
   const out=typeof sfxBus==='function'?sfxBus(c):c.destination;
   return {c,out};
  }catch(e){return null;}
 }

 function noiseBuf(c){
  if(c.__stNoise)return c.__stNoise;
  const sr=c.sampleRate||44100,len=sr*2;
  const b=c.createBuffer(1,len,sr),ch=b.getChannelData(0);
  // 살짝 따뜻한 핑크빛 노이즈를 섞어 거친 고음을 줄여요
  let b0=0,b1=0,b2=0;
  for(let i=0;i<len;i++){
   const w=Math.random()*2-1;
   b0=0.997*b0+w*0.029;
   b1=0.985*b1+w*0.032;
   b2=0.950*b2+w*0.048;
   ch[i]=Math.max(-1,Math.min(1,(b0+b1+b2+w*0.35)*0.65));
  }
  c.__stNoise=b;
  return b;
 }

 function warmBrassWave(c){
  if(c.__stBrass)return c.__stBrass;
  const N=12,re=new Float32Array(N),im=new Float32Array(N);
  for(let i=1;i<N;i++)im[i]=(1/i)*Math.exp(-i*0.24);
  c.__stBrass=c.createPeriodicWave(re,im);
  return c.__stBrass;
 }

 // x:st 팩이 이미 메모리에 올라와 있을 때만 아주 살짝 레이어링해요
 function layerPack(name,g,delay){
  try{
   if(typeof SND==='undefined'||!SND||!SND.NM||!SND.NM[name])return;
   SND.go(name,{g:g==null?0.24:g,delay:delay||0,pr:0,vary:0.03});
  }catch(e){}
 }

 function cleanEnd(src,nodes){
  src.onended=()=>{
   for(let i=0;i<nodes.length;i++){try{nodes[i].disconnect();}catch(e){}}
  };
 }

 function makeTone(c,out,o){
  const t0=o.t,dur=Math.max(0.04,o.dur||0.3),atk=Math.max(0.004,o.atk||0.008);
  const peak=Math.min(0.45,Math.max(0.001,o.g||0.18));
  const osc=c.createOscillator(),flt=c.createBiquadFilter(),gn=c.createGain();
  if(o.wave==='brass')osc.setPeriodicWave(warmBrassWave(c));
  else osc.type=o.wave||'sine';
  osc.frequency.setValueAtTime(Math.max(24,o.f0||220),t0);
  if(o.f1&&o.f1!==o.f0){
   const rampAt=t0+(o.rampDur||dur);
   osc.frequency.exponentialRampToValueAtTime(Math.max(24,o.f1),rampAt);
  }
  flt.type=o.flt||'lowpass';
  flt.frequency.setValueAtTime(o.fc0||2400,t0);
  if(o.fc1&&o.fc1!==o.fc0)flt.frequency.exponentialRampToValueAtTime(Math.max(60,o.fc1),t0+dur);
  if(o.q)flt.Q.value=o.q;

  gn.gain.setValueAtTime(0.0001,t0);
  if(o.rev){
   const rise=dur*0.82;
   gn.gain.exponentialRampToValueAtTime(peak,t0+rise);
   gn.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  }else{
   gn.gain.linearRampToValueAtTime(peak,t0+atk);
   if(o.hold&&o.hold>atk)gn.gain.setValueAtTime(peak,t0+o.hold);
   gn.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  }

  const nodes=[osc,flt,gn];
  osc.connect(flt);flt.connect(gn);
  if(o.pan!=null&&c.createStereoPanner){
   const pn=c.createStereoPanner();pn.pan.setValueAtTime(o.pan,t0);
   gn.connect(pn);pn.connect(out);nodes.push(pn);
  }else{
   gn.connect(out);
  }
  cleanEnd(osc,nodes);
  osc.start(t0);
  osc.stop(t0+dur+0.04);
  return osc;
 }

 function makeNoise(c,out,o){
  const t0=o.t,dur=Math.max(0.03,o.dur||0.3),atk=Math.max(0.004,o.atk||0.01);
  const peak=Math.min(0.42,Math.max(0.001,o.g||0.16));
  const src=c.createBufferSource(),flt=c.createBiquadFilter(),gn=c.createGain();
  src.buffer=noiseBuf(c);src.loop=true;
  flt.type=o.flt||'bandpass';
  flt.frequency.setValueAtTime(Math.max(50,o.fc0||800),t0);
  if(o.fcMid){
   flt.frequency.exponentialRampToValueAtTime(Math.max(50,o.fcMid),t0+dur*(o.midAt||0.42));
   if(o.fc1)flt.frequency.exponentialRampToValueAtTime(Math.max(50,o.fc1),t0+dur);
  }else if(o.fc1&&o.fc1!==o.fc0){
   flt.frequency.exponentialRampToValueAtTime(Math.max(50,o.fc1),t0+dur);
  }
  if(o.q)flt.Q.value=o.q;

  gn.gain.setValueAtTime(0.0001,t0);
  if(o.rev){
   gn.gain.exponentialRampToValueAtTime(peak,t0+dur*0.85);
   gn.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  }else{
   gn.gain.linearRampToValueAtTime(peak,t0+atk);
   if(o.hold&&o.hold>atk)gn.gain.setValueAtTime(peak,t0+o.hold);
   gn.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  }

  const nodes=[src,flt,gn];
  src.connect(flt);flt.connect(gn);
  if((o.pan0!=null||o.pan!=null)&&c.createStereoPanner){
   const pn=c.createStereoPanner();
   pn.pan.setValueAtTime(o.pan0!=null?o.pan0:o.pan,t0);
   if(o.pan1!=null)pn.pan.linearRampToValueAtTime(o.pan1,t0+dur);
   gn.connect(pn);pn.connect(out);nodes.push(pn);
  }else{
   gn.connect(out);
  }
  cleanEnd(src,nodes);
  src.start(t0,Math.random()*0.9);
  src.stop(t0+dur+0.05);
 }

 const FX={
  // ── 이순신 연대기 효과음 ──

  // 1) 북소리: 묵직한 전고 3타 (110→52Hz 피치 드롭 + 북가죽 타격음)
  yi_drum(c,out,t){
   const hits=[[0,0.34,112,52,0.40],[0.26,0.28,108,50,0.34],[0.50,0.40,115,49,0.56]];
   hits.forEach(([dl,g,f0,f1,dur])=>{
    const st=t+dl;
    makeTone(c,out,{t:st,wave:'sine',f0,f1,rampDur:0.11,dur,atk:0.005,g,fc0:380});
    makeTone(c,out,{t:st,wave:'triangle',f0:f0*1.48,f1:f1*1.42,rampDur:0.09,dur:dur*0.55,atk:0.004,g:g*0.32,fc0:520});
    makeNoise(c,out,{t:st,flt:'bandpass',fc0:460,fc1:240,q:1.7,dur:0.055,atk:0.004,g:g*0.42});
   });
  },

  // 2) 화포/천자총통: 묵직한 저음 폭발 + 화약 굉음 + 파열음
  yi_cannon(c,out,t){
   // 포구 파열음(크랙)
   makeNoise(c,out,{t,flt:'bandpass',fc0:1450,fc1:380,q:1.1,dur:0.12,atk:0.004,g:0.32});
   makeTone(c,out,{t,wave:'triangle',f0:230,f1:58,rampDur:0.09,dur:0.16,atk:0.004,g:0.26,fc0:700});
   // 저음 충격파
   makeTone(c,out,{t:t+0.005,wave:'sine',f0:96,f1:33,rampDur:0.32,dur:0.90,atk:0.006,g:0.40,fc0:210});
   // 화약 굉음과 바다 잔향
   makeNoise(c,out,{t:t+0.01,flt:'lowpass',fc0:1150,fc1:160,q:0.7,dur:1.05,atk:0.015,hold:0.09,g:0.34});
   // 2차 포성 잔향
   makeTone(c,out,{t:t+0.19,wave:'sine',f0:78,f1:31,rampDur:0.28,dur:0.68,atk:0.015,g:0.18,fc0:170});
   makeNoise(c,out,{t:t+0.18,flt:'lowpass',fc0:540,fc1:130,q:0.8,dur:0.78,atk:0.03,g:0.18});
   layerPack('f_blast',0.20);
  },

  // 3) 나팔/출진 신호: 따뜻한 금관 5도 스웰 (소라 나팔·군호)
  yi_horn(c,out,t){
   const gn=c.createGain(),flt=c.createBiquadFilter(),osc=c.createOscillator(),osc2=c.createOscillator();
   const vib=c.createOscillator(),vg=c.createGain();
   osc.setPeriodicWave(warmBrassWave(c));
   osc2.type='triangle';
   osc.frequency.setValueAtTime(174.6,t);
   osc.frequency.exponentialRampToValueAtTime(196.0,t+0.14);
   osc.frequency.setValueAtTime(196.0,t+0.30);
   osc.frequency.exponentialRampToValueAtTime(293.7,t+0.44);
   osc.frequency.setValueAtTime(293.7,t+1.05);
   osc.frequency.exponentialRampToValueAtTime(286.0,t+1.35);

   osc2.frequency.setValueAtTime(174.6,t);
   osc2.frequency.exponentialRampToValueAtTime(196.0,t+0.14);
   osc2.frequency.setValueAtTime(196.0,t+0.30);
   osc2.frequency.exponentialRampToValueAtTime(293.7,t+0.44);

   vib.frequency.value=4.8;vg.gain.value=2.4;
   vib.connect(vg);vg.connect(osc.frequency);vg.connect(osc2.frequency);

   flt.type='lowpass';
   flt.frequency.setValueAtTime(420,t);
   flt.frequency.exponentialRampToValueAtTime(1180,t+0.48);
   flt.frequency.exponentialRampToValueAtTime(520,t+1.35);
   flt.Q.value=1.4;

   gn.gain.setValueAtTime(0.0001,t);
   gn.gain.linearRampToValueAtTime(0.24,t+0.16);
   gn.gain.linearRampToValueAtTime(0.30,t+0.48);
   gn.gain.setValueAtTime(0.27,t+0.92);
   gn.gain.exponentialRampToValueAtTime(0.0001,t+1.38);

   const g2=c.createGain();g2.gain.value=0.45;
   osc.connect(flt);osc2.connect(g2);g2.connect(flt);
   flt.connect(gn);gn.connect(out);
   const nodes=[osc,osc2,vib,vg,g2,flt,gn];
   cleanEnd(osc,nodes);
   osc.start(t);osc2.start(t);vib.start(t);
   osc.stop(t+1.42);osc2.stop(t+1.42);vib.stop(t+1.42);
   // 숨결 노이즈
   makeNoise(c,out,{t:t+0.04,flt:'bandpass',fc0:880,fc1:1050,q:2.2,dur:0.85,atk:0.15,g:0.04});
  },

  // 4) 활시위/화살비: 팽팽한 시위 튕김 + 연속 화살 바람 가르기
  yi_arrow(c,out,t){
   // 활시위 튕김
   makeTone(c,out,{t,wave:'triangle',f0:235,f1:132,rampDur:0.12,dur:0.18,atk:0.004,g:0.26,fc0:1600});
   makeTone(c,out,{t,wave:'sine',f0:470,f1:264,rampDur:0.08,dur:0.11,atk:0.004,g:0.11,fc0:2000});
   // 화살 4발 휘파람
   const arrows=[[0.05,-0.55,0.45,3300,1450],[0.13,-0.30,0.60,3050,1300],[0.22,-0.65,0.25,3450,1500],[0.30,-0.20,0.70,2900,1250]];
   arrows.forEach(([dl,p0,p1,fc0,fc1],idx)=>{
    makeNoise(c,out,{t:t+dl,flt:'bandpass',fc0,fc1,q:4.6,dur:0.20,atk:0.018,g:0.19-idx*0.015,pan0:p0,pan1:p1});
   });
   // 과녁 꽂히는 둔탁한 울림
   makeTone(c,out,{t:t+0.39,wave:'triangle',f0:175,f1:72,rampDur:0.05,dur:0.09,atk:0.004,g:0.20,fc0:620});
  },

  // 5) 울돌목 파도/소용돌이: 밀려와 굽이치는 해류와 포말
  yi_wave(c,out,t){
   // 깊은 물살
   makeNoise(c,out,{t,flt:'lowpass',fc0:170,fcMid:540,midAt:0.44,fc1:140,q:0.9,dur:1.65,atk:0.32,hold:0.55,g:0.30,pan0:-0.35,pan1:0.35});
   // 부서지는 포말
   makeNoise(c,out,{t:t+0.08,flt:'bandpass',fc0:420,fcMid:1850,midAt:0.42,fc1:480,q:1.3,dur:1.50,atk:0.38,hold:0.52,g:0.24,pan0:0.30,pan1:-0.30});
   // 소용돌이 저음 맥동
   makeTone(c,out,{t:t+0.05,wave:'sine',f0:68,f1:46,rampDur:1.2,dur:1.45,atk:0.30,g:0.16,fc0:160});
   layerPack('f_splash',0.22,0.12);
  },

  // 6) 사찰/추모의 범종: 은은한 맥놀이가 남는 따뜻한 금속 종소리
  yi_bell(c,out,t){
   // 나무 종채 타격
   makeNoise(c,out,{t,flt:'lowpass',fc0:380,fc1:160,q:1.0,dur:0.045,atk:0.004,g:0.14});
   // 범종 기음 + 미세 디튠(맥놀이) + 비화성 배음
   const parts=[
    [196.0,0.24,2.35],[197.3,0.17,2.20],
    [392.0,0.10,1.45],[541.0,0.065,0.95],[798.0,0.035,0.58]
   ];
   parts.forEach(([f,g,dur])=>{
    makeTone(c,out,{t,wave:'sine',f0:f,dur,atk:0.008,g,fc0:1900,fc1:620});
   });
  },

  // ── 본편 스토리 효과음 ──

  // 7) 시간 역행/멈춘 시계: 역재생 스웰 차임 + 시계 초침 + 역방향 공기 스윕
  st_rewind(c,out,t){
   // 역방향 공기 스윕
   makeNoise(c,out,{t,flt:'bandpass',fc0:380,fc1:2600,q:2.4,dur:0.58,rev:true,g:0.14});
   // 역방향 엔벨로프 차임(거꾸로 감기는 음열)
   const notes=[659.25,523.25,440.0,369.99,293.66];
   notes.forEach((f,i)=>{
    makeTone(c,out,{t:t+i*0.105,wave:'sine',f0:f*0.985,f1:f,dur:0.20,rev:true,g:0.14,fc0:2800});
    makeTone(c,out,{t:t+i*0.105,wave:'triangle',f0:f*2,dur:0.16,rev:true,g:0.045,fc0:3200});
   });
   // 느려지며 멈추는 시계 째깍
   [0.54,0.74].forEach((dl,i)=>{
    makeTone(c,out,{t:t+dl,wave:'sine',f0:i?1480:1760,f1:900,dur:0.035,atk:0.004,g:0.10,fc0:3000});
   });
  },

  // 8) 영점 장치/0의 파동: 묘한 공명 드론 + 디지털 0 펄스
  st_zero(c,out,t){
   // LFO로 맥동하는 불협·공명 드론
   const o1=c.createOscillator(),o2=c.createOscillator(),o3=c.createOscillator();
   const flt=c.createBiquadFilter(),gn=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();
   o1.type='sine';o1.frequency.setValueAtTime(110,t);
   o2.type='triangle';o2.frequency.setValueAtTime(110.9,t);
   o3.type='sine';o3.frequency.setValueAtTime(233.1,t); // 신비로운 감5도 배음
   flt.type='lowpass';flt.frequency.setValueAtTime(920,t);flt.frequency.exponentialRampToValueAtTime(340,t+1.15);
   gn.gain.setValueAtTime(0.0001,t);
   gn.gain.linearRampToValueAtTime(0.16,t+0.12);
   gn.gain.setValueAtTime(0.14,t+0.70);
   gn.gain.exponentialRampToValueAtTime(0.0001,t+1.18);
   lfo.frequency.value=6.0;lg.gain.value=0.05;
   lfo.connect(lg);lg.connect(gn.gain);
   const g3=c.createGain();g3.gain.value=0.35;
   o1.connect(flt);o2.connect(flt);o3.connect(g3);g3.connect(flt);
   flt.connect(gn);gn.connect(out);
   const nodes=[o1,o2,o3,g3,flt,gn,lfo,lg];
   cleanEnd(o1,nodes);
   o1.start(t);o2.start(t);o3.start(t);lfo.start(t);
   o1.stop(t+1.22);o2.stop(t+1.22);o3.stop(t+1.22);lfo.stop(t+1.22);
   // 디지털 펄스 3연음
   [[0.07,880],[0.21,659.25],[0.35,440]].forEach(([dl,f])=>{
    makeTone(c,out,{t:t+dl,wave:'triangle',f0:f,dur:0.085,atk:0.004,g:0.12,fc0:1800});
    makeTone(c,out,{t:t+dl,wave:'sine',f0:f*1.5,dur:0.055,atk:0.004,g:0.05,fc0:2400});
   });
  },

  // 9) 천공의 도감/별 문양/맹세: 맑게 반짝이며 오르는 6음 별 차임
  st_star(c,out,t){
   const notes=[523.25,587.33,659.25,783.99,987.77,1046.5];
   notes.forEach((f,i)=>{
    const st=t+i*0.085,last=i===notes.length-1;
    makeTone(c,out,{t:st,wave:'sine',f0:f,dur:last?1.15:0.65,atk:0.008,g:last?0.18:0.13,fc0:3800,pan:(i-2.5)*0.16});
    makeTone(c,out,{t:st+0.008,wave:'triangle',f0:f*2,dur:last?0.78:0.38,atk:0.01,g:0.045,fc0:4200,pan:(i-2.5)*0.16});
   });
   // 마지막 별 화음 잔광
   makeTone(c,out,{t:t+0.44,wave:'sine',f0:1567.98,dur:0.95,atk:0.03,g:0.06,fc0:3600});
   layerPack('d_dream',0.20,0.05);
  },

  // 10) 기라티나/디아루가/붉은 고리: 깊은 차원 균열 울림 + 기묘한 고음 시머
  st_portal(c,out,t){
   // 차원 저음 진동
   makeTone(c,out,{t,wave:'sine',f0:60,f1:40,rampDur:1.25,dur:1.45,atk:0.12,g:0.34,fc0:180});
   makeTone(c,out,{t:t+0.02,wave:'brass',f0:90,f1:64,rampDur:1.15,dur:1.30,atk:0.15,g:0.16,fc0:320,fc1:140});
   makeNoise(c,out,{t,flt:'lowpass',fc0:260,fcMid:520,midAt:0.35,fc1:150,q:1.2,dur:1.35,atk:0.18,g:0.20});
   // 갈라지는 고음 시머 (서로 어긋나며 벌어짐)
   makeTone(c,out,{t:t+0.08,wave:'sine',f0:740,f1:835,rampDur:1.15,dur:1.35,atk:0.22,g:0.085,fc0:2200,pan:-0.35});
   makeTone(c,out,{t:t+0.08,wave:'sine',f0:1110,f1:1015,rampDur:1.15,dur:1.35,atk:0.22,g:0.075,fc0:2400,pan:0.35});
   layerPack('d_surge',0.22);
  }
 };

 function play(kind){
  try{
   const fn=FX[kind];
   if(!fn||!canPlay())return false;
   const env=getCtx();
   if(!env)return false;
   const now=performance.now();
   if(LAST[kind]&&now-LAST[kind]<70)return true;
   LAST[kind]=now;
   fn(env.c,env.out,env.c.currentTime+0.01);
   return true;
  }catch(e){return false;}
 }

 window.STSFX={play,kinds:Object.keys(FX)};
})();
