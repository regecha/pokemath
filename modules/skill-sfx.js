/* ── 스킬 효과음 v3 ──
   소리는 모두 미리 만들어 둔 것이에요 (snd/x-ty.js 타입 기술 · snd/x-bt.js 트레이너·특성·돌 카드). 여기서는 언제·얼마나 크게 낼지만 정해요.
   · 포켓몬 타입(0~17)마다 기 모으기(ca) → 날아가기(fl) → 명중(hi) 소리가 달라요.
   · 명중할 때는 타입 소리 위에 '타격 층(slL 가벼움 · slM 보통 · slH 묵직함)'이 겹쳐요. 단단한 타입일수록 묵직해요.
   · 세기 단계: 오답(약한 공격) = 작고 짧게 / 정답 = 기본 / 3연속 콤보 = 한 번 더 '탁!' + 종소리(cmb) / 5성급 = 쿠웅 하는 큰 울림(epic)
   · 왼쪽에서 때리면 왼쪽에서, 오른쪽에서 때리면 오른쪽에서 들려요.
   · 대표 포켓몬의 전용 기술(85가지)은 장면마다 제 소리가 따로 있어요 → modules/sig-sfx.js
   · 설정에서 소리를 끄면 나지 않아요. */
(function(){try{
const on=()=>{try{return !!S.meta.settings.sound&&!window.__sim;}catch(e){return false;}};
const panOf=x=>{try{return x==null?0:Math.max(-.7,Math.min(.7,(x/VW()-.5)*1.4));}catch(e){return 0;}};
const panEl=el=>{try{return el&&el.getBoundingClientRect?panOf(center(el)[0]):0;}catch(e){return 0;}};
const P=(n,g,o)=>SND.fx(n,Object.assign({g:g,pr:1},o));
/* 물대포(2)·벌레 떼(11)는 선생님이 고르신 예전 소리(snd/x-od.js)로 나요. 아직 못 받았으면 지금 소리로 */
const Q=(t,n,g,o)=>((t===2||t===11)&&P('q_'+n,g,o))||P(n,g,o);
/* 타입별 '묵직함'(0 가벼움 ~ 1.5 아주 묵직) */
const WT=[1,.7,.35,.4,.6,.35,1.4,.5,1.5,.5,.3,.45,1.3,.35,1.3,1,1.1,.2];
/* 몸으로 부딪치는 기술은 달려가는 만큼 늦게 소리를 내요 */
const DL={0:.1,6:.1,8:.12,12:.17,16:.12},FLY=[0,1,2,3,5,7,9,10,11,13,14,17];
const ST={t:0,n:0,bolt:0,c:0,own:0,sig:0};
const ty=t=>{t=t|0;return t>=0&&t<18?t:0;};
/* 기 모으기·발사 */
function cast(t,pw,cb,epic,d,px,vol){if(!on())return;t=ty(t);const ok=pw>=1,id=++ST.c;
 Promise.resolve().then(()=>{if(ST.own===id)return;   // 바로 이어 전용 기술이 시작되면 그 기술의 모으는 소리가 대신 나요
  Q(t,'ca'+t,(ok?(epic?1.3:1):.5)*(vol||1),{rate:ok?(epic?.9:1):1.1,pan:panOf(px),delay:(d||0)+(DL[t]||0)});});}
/* 전용 기술(modules/sig-sfx.js)이 알려 줘요: 0 제 소리로 시작함 · 1 지금이 가장 크게 맞는 순간 · 2 연출이 끝남(바로 이어지는 타입 명중 소리는 건너뛰어요) */
function own(m){if(m===0)ST.own=ST.c;else if(m===1)ST.t=performance.now();else ST.sig=performance.now();}
/* 날아가는 소리: 공격한 쪽에서 맞는 쪽으로 소리가 움직여요 */
function flight(t,pw,ax,bx){if(!on())return;t=ty(t);const n=FLY.indexOf(t)<0?0:t;Q(n,'fl'+n,pw>=1?1:.5,{sw:[panOf(ax),panOf(bx),.4]});}
/* 명중. 여러 마리가 잇달아 맞으면 뒤로 갈수록 작게 내서 시끄럽지 않아요 */
function hit(t,pw,cb,epic,d,px,vol){if(!on())return;t=ty(t);d=d||0;const ok=pw>=1,w=WT[t],now=performance.now(),gap=now-ST.t,pan=panOf(px);
 if(ST.sig){const s=now-ST.sig<60;ST.sig=0;if(s)return;}
 ST.n=gap<450?ST.n+1:0;ST.t=now;const v=(vol||1)/Math.sqrt(1+ST.n*.7);
 if(gap<90){Q(t,ok?'slM':'slL',(ok?.8:.5)*v,{pan:pan,delay:d,multi:1});return;}
 if(!ok){if(!Q(t,'hi'+t,.4*v,{rate:1.12,pan:pan,delay:d,len:.32,pr:0}))soft(d,.05);Q(t,'slL',.6*v,{pan:pan,delay:d,pr:0});return;}
 if(!Q(t,'hi'+t,(epic?1.15:1)*v,{pan:pan,delay:d}))soft(d,.12);
 Q(t,w>=1?'slH':w>=.5?'slM':'slL',.75*v,{pan:pan,delay:d});if(cb)combo(d,pan);}
const combo=(d,pan)=>P('cmb',1,{pan:pan||0,delay:(d||0)+.07});
const soft=(d,v)=>SND.osc(150,.2,'triangle',v,d,48);   // 아직 소리를 받는 중일 때만 쓰는 짧은 '퍽'
/* 피해량에 맞춘 묵직함: 큰 피해일수록 화면 흔들림에 맞춰 저음이 깊게 울려요 */
function dmg(n,o){if(!on())return;o=o||{};n=n|0;if(n<=0)return;const k=n>=4?3:n>=2?2:1,pan=panOf(o.px);
 P('dmg'+k,(SKSND.recent()?.6:1)*(k===3?Math.min(1.25,.85+n*.04):1),{pan:pan,pr:k===3?1:0});if(o.hero)P('slM',.55,{pan:pan});}
function epicBoom(t,d){if(!on())return;P('epic',1,{delay:d||0,vary:0});MUS.duck(1.3,.5);}
/* 트레이너 스킬 · 돌 카드 */
function tr(k){if(on())P('t_'+k,1,{vary:0});}
function stone(k){if(!on())return;P('s_'+k,1,{vary:0});MUS.duck(1.4,.55);ST.t=performance.now()+(k==='fire'?600:0);}
window.SKSND={cast,hit,flight,dmg,epicBoom,tr,stone,own,recent:()=>performance.now()-ST.t<700};

/* 이미 있는 연출 함수에 소리를 붙여요 (연출 코드는 그대로, 호출될 때 소리만 함께 나요) */
const wrap=(n,fn)=>{const f=window[n];if(typeof f!=='function'||f.__sk)return;const w=function(...a){try{if(on())fn.apply(this,a);}catch(e){}return f.apply(this,a);};w.__sk=1;window[n]=w;};
wrap('skBolt',function(k,x,y,pw){ST.bolt=performance.now();hit(4,pw,false,false,0,x);});
wrap('skBurst',function(k,el,pw,cb){let x=null;try{x=center(el)[0];}catch(e){}if(k&&k.fx==='bolt'&&performance.now()-ST.bolt<700){if(cb)combo(0,panOf(x));return;}hit(k&&k.t,pw,cb,false,0,x);});
wrap('skShoot',function(k,a,b,pw){flight(k&&k.t,pw,a[0],b[0]);});
wrap('skEpicBurst',function(k){epicBoom(k&&k.t);});
wrap('trainerAtkFx',function(a,b,lv,style){tr('atk');setTimeout(()=>{if(!on())return;tr(style==='counter'?'counterhit':'atkhit');ST.t=performance.now();},450);});
wrap('trainerHealFx',function(el){if(el)tr('heal');});
wrap('trainerCheerFx',function(el){if(el)tr('cheer');});
wrap('trainerCounterReadyFx',function(el){if(el)tr('counter');});
wrap('trainerManaFx',function(el){if(el)tr('mana');});
/* 특성: 독 · 요정 · 바위벽 · 강철 · 얼음(ix=얼어붙음) · 뽑기 · 성장 · 방어막(ix=깨짐) · 튼튼 · 돌진 · 회피 · 갑옷 */
const KW=['poison','fairy','rockwall','steelup','ice','draw','grow','shield','tough','rush','dodge','armor'];
wrap('kwFx',function(kind,el,ix){if(!el||KW.indexOf(kind)<0)return;P('k_'+(ix&&kind==='ice'?'icehit':ix&&kind==='shield'?'break':kind),1,{pan:panEl(el)});});
const OTH={pxEmberFx:'ember',heroBlockFx:'block',quakeFx:'quake',fightAuraFx:'aura',sneakFx:'sneak',wingFx:'wing',dragonFangFx:'fang'};
Object.keys(OTH).forEach(n=>wrap(n,function(el){P('o_'+OTH[n],1,{pan:panEl(el)});}));
}catch(e){console.warn('skill-sfx',e);}})();
