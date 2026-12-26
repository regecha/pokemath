/* ===== 단체 보스 레이드 장면 =====
   선생님 큰 화면과 학생 화면이 함께 쓰는 그림이에요.
   · 보스: 발판에 서기 · 등장 · 필살기 힘 모으기 · 필살기 · 분노 · 쓰러짐 · 돌아가기
   · 우리 반 포켓몬: 볼에서 나오기 · 방어막 · 어질어질 · 느낌표
   · 필살기 그림은 modules/ultfx.js의 속성 장면 18가지를 그대로 써요. ultfx.js 다음에 불러요
   · 난수는 Math.random만 써요 */
(function(){
'use strict';
const U=window.ULTFX,G=window.PXG;
if(!U||!G||typeof PXF==='undefined')return;
const F=PXF,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,floor=Math.floor,ceil=Math.ceil,round=Math.round,sqrt=Math.sqrt,pow=Math.pow;
const {play,C,q,eo,eo3,ei,r1,cl,lerp,pset,ell,tap,mkS,spr,puff,rock,sparks,blast,crack,hal,thin,K_RCK,R_SMK,R_FIR}=G,{CA,rampA,R_DSA,TH,MOTE}=U;
const off=()=>typeof pxFxOff==='function'&&pxFxOff();
const snd=(n,o)=>{try{SND.go(n,o||{pr:1,vary:0});}catch(e){}};
const sd9=()=>Math.random()*900|0;
const anim=(el,kf,o)=>{try{return el&&el.animate(kf,o);}catch(e){return null;}};

/* ---------- 자리 ----------
   전투 배경 그림 속 발판 자리(위 발판 · 아래 발판)예요. 배경을 새로 그려서 발판 자리가 달라지면 이 숫자만 고치면 돼요.
   w,h: 그림 크기 · up,dn: 발판 가운데의 세로 자리(0~1) · rx: 위 발판 반지름(그림 너비의 몇 배) */
const PAD={l:{w:320,h:180,up:.497,dn:.8,rx:.335},p:{w:320,h:560,up:.255,dn:.565,rx:.41}};
function pads(ov){const W=ov.clientWidth,H=ov.clientHeight,por=innerHeight>innerWidth*1.05&&typeof ART!=='undefined'&&ART.bgP&&ART.bgP.battle,k=PAD[por?'p':'l'],s=max(W/k.w,H/k.h);
 return{W,H,x:W/2,up:H/2+(k.up-.5)*k.h*s,dn:H/2+(k.dn-.5)*k.h*s,rx:k.w*k.rx*s};}
/* 보스를 발판에 세워요: 그림 파일의 빈 여백을 빼고, 진짜 몸이 mw×mh 안에 꼭 맞고 발이 by에 닿게 */
function stand(el,o){const im=el&&el.querySelector('.sp img');if(!im)return;const tk=el.__tk=(el.__tk||0)+1;
 const put=b=>{if(el.__tk!==tk)return;const bw=b.x1-b.x0+1,bh=b.y1-b.y0+1,f=min(o.mw/bw,o.mh/bh),s=el.style;s.width=(b.w*f).toFixed(1)+'px';s.height=(b.h*f).toFixed(1)+'px';s.left=(o.cx-(b.x0+bw/2)*f).toFixed(1)+'px';s.top=(o.by-(b.y1+1)*f).toFixed(1)+'px';el.__body={w:bw*f,h:bh*f,l:b.x0*f,t:b.y0*f};if(o.sh){const w=bw*f*1.02;o.sh.style.width=w.toFixed(0)+'px';o.sh.style.height=max(12,w*.17).toFixed(0)+'px';o.sh.style.left=o.cx+'px';o.sh.style.top=o.by-w*.012+'px';}if(o.ok)o.ok(el.__body);};
 put({w:100,h:100,x0:8,x1:91,y0:6,y1:95});
 const go=()=>{const u=im.currentSrc||im.src;if(typeof gifBBox==='function'&&u)gifBBox(u).then(b=>{if(b)put(b);});};go();U.bodyPre(el);
 if(!im.__rf){im.__rf=1;im.addEventListener('load',()=>{if(el.__stand)el.__stand();});}el.__stand=()=>stand(el,o);}
/* 우리 반 포켓몬이 서는 자리 n개. x,y: 발끝 · s: 그림 크기 · gap: 한 칸 너비 · row: 줄(0이 맨 뒤). 가운데부터 바깥으로 채워요
   o:{W,H, top: 뒷줄 머리가 닿아도 되는 높이, bot: 이름표까지 들어가는 맨 아래, pad: 아래 발판 가운데 높이, tag: 이름표 높이} */
function spots(n,o){const W=o.W,AH=o.bot-o.top,fit=R=>{const mc=ceil(n/R),rowH=R===1?min(AH,o.H*.3):AH/R,gap=min(W*.965/(mc+(R>1?.5:0)),rowH*(R===1?1.05:.98));return{R,rowH,gap,s:min(gap*1.1,rowH-o.tag*.7)};};
 /* 줄 수: 그림이 가장 크게 보이는 줄 수를 골라요 (비슷하면 줄이 적은 쪽) */
 let k=fit(1);for(let R=2;R<=min(9,n);R++){const q=fit(R);if(q.s>k.s*1.04)k=q;}
 const R=k.R,gap=k.gap,s=k.s,rowH=R===1?k.rowH:min(k.rowH,s*1.32+o.tag),out=[];let left=n;
 /* 세로로 긴 화면에서는 줄이 벌어지지 않게 모으고, 아래 발판 둘레에 놓아요 */
 const yB=R===1?min(o.bot-o.tag,o.pad+o.H*.075):min(o.bot-o.tag,max(o.pad+(R-1)*rowH*.5+s*.4,o.top+R*rowH-o.tag));
 for(let r=R-1;r>=0;r--){const c=min(left,ceil(left/(r+1))),eq=R>1&&(n%R===0),dx=eq?((R-1-r)&1?-.25:.25)*gap:0,y=yB-(R-1-r)*rowH;for(let i=0;i<c;i++)out.push({x:W/2+(i-(c-1)/2)*gap+dx,y,s,gap,row:r,z:10+r*100});left-=c;}
 return out.sort((a,b)=>(abs(a.x-W/2)+(R-1-a.row)*gap*.7)-(abs(b.x-W/2)+(R-1-b.row)*gap*.7));}

/* 화면 흔들기 */
function shake(el,p){if(!el||skLite())return;const a=round(p||4);anim(el,[{transform:'translate3d(0,0,0)'},{transform:`translate3d(${a}px,${-a*.5}px,0)`,offset:.18},{transform:`translate3d(${-a*.8}px,${a*.5}px,0)`,offset:.4},{transform:`translate3d(${a*.45}px,${a*.3}px,0)`,offset:.64},{transform:`translate3d(${-a*.15}px,0,0)`,offset:.84},{transform:'translate3d(0,0,0)'}],{duration:340,easing:'ease-out'});}

/* 도트 칸으로 바꾼 보스 몸 자리 */
const box=el=>{const r=U.bodyRect(el),S=F.S();return{S,x:(r.left+r.width/2)/S,y:(r.top+r.height/2)/S,w:r.width/S,h:r.height/S,b:(r.top+r.height)/S,t:r.top/S,R:max(r.width,r.height)/S*.5};};
/* 발밑에서 양옆으로 퍼지는 흙먼지 */
const dust=(b,t,n,sd,z)=>{const w=b.w*.5,R=cl(w*.2,3,15)*(z||1);if(thin())n=ceil(n*.6);for(let i=0;i<n;i++){const d=i&1?1:-1,u=.5+.6*r1(i+sd),k=(t-40*r1(i*3+sd))/(440+260*r1(i*5+sd));if(k>0&&k<1)puff(b.x+d*w*(.3+u*.95*eo(k)),b.b-R*(.1+.8*k)*u,R*(.55+.65*r1(i*7+sd)),k,R_DSA,i*3+sd,{nz:G.N8});}};
/* 튀어 오르는 자갈 */
const pebs=(b,t,n,sd,v)=>{if(t<=0)return;if(thin())n=ceil(n*.6);for(let i=0;i<n;i++){const z=i*9+sd,T=640+300*r1(z),k=t/T;if(k>=1)continue;const d=i&1?1:-1,u=t/1000,vy=-(b.h*(.75+.85*r1(z+1)))*(v||1),vx=d*b.w*(.35+.75*r1(z+2)),g=b.h*3.6,Y=b.b+vy*u+.5*g*u*u;if(Y>b.b+3)continue;rock(b.x+d*b.w*.28*r1(z+3)+vx*u,Y,1.2+2*r1(z+4),i+sd,u*9*d,K_RCK);}};
/* 울부짖을 때 땅을 타고 번지는 바람 고리 */
const rings=(b,T,n,c)=>{for(let j=0;j<n;j++){const k=(T-j*150)/560;if(k<=0||k>=1)continue;const rx=b.w*(.3+.85*eo(k)),ry=max(2,rx*.22),m=round(rx*2.4),z=1-k;for(let i=0;i<m;i++){if((i*7+j*3)%5===0)continue;const a=i/m*TAU,X=b.x+cos(a)*rx,Y=b.b-1+sin(a)*ry;pset(X,Y,CA(c||'#fff2dc',.85*z));pset(X,Y+1,CA('#8a6a4a',.42*z));}}};

/* ---------- 등장 : 하늘에서 쿵 내려앉고 울부짖어요 ---------- */
function enter(el,o){o=o||{};return new Promise(res=>{const sp=el&&el.querySelector('.sp');if(!sp||off()){res();return;}
 const FALL=430,HIT=640,ROAR=1180,END=2150,b=box(el),sd=sd9(),H=(b.b+6)*b.S,sh=o.sh,og='50% 96%';
 anim(sp,[{transform:`translateY(${-H}px)`,easing:'step-end',transformOrigin:og},{transform:`translateY(${-H}px)`,offset:(HIT-FALL)/END,easing:'cubic-bezier(.55,.02,.9,.6)',transformOrigin:og},{transform:'translateY(0) scale(1.05,.9)',offset:HIT/END,transformOrigin:og,easing:'ease-out'},{transform:'scale(.985,1.035)',offset:(HIT+170)/END,transformOrigin:og},{transform:'none',offset:(HIT+330)/END,transformOrigin:og},{transform:'none',offset:ROAR/END,transformOrigin:og},{transform:'scale(1.02,.965)',offset:(ROAR+90)/END,transformOrigin:og},{transform:'scale(1.055)',offset:(ROAR+190)/END,transformOrigin:og},...Array.from({length:10},(_,i)=>({transform:`translate(${(i&1?-1:1)*(2.4-i*.18)}px,0) scale(${1.05-i*.004})`,offset:(ROAR+230+i*46)/END,transformOrigin:og})),{transform:'none',transformOrigin:og}],{duration:END,easing:'linear'});
 if(sh)anim(sh,[{transform:'translate(-50%,-50%) scale(.12)',opacity:0},{transform:'translate(-50%,-50%) scale(.34)',opacity:.5,offset:(HIT-FALL)/HIT},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:HIT,easing:'ease-in'});
 const at=(ms,f)=>setTimeout(()=>{if(el.isConnected)try{f();}catch(e){}},ms);
 at(HIT-FALL,()=>snd('v_fall',{pr:1,rate:.8}));at(HIT,()=>{snd('slam',{pr:1,rate:.74});snd('o_quake',{pr:1,rate:.86});shake(o.field,9);if(o.onLand)o.onLand();});at(ROAR+120,()=>{snd('v_roar',{pr:1,rate:o.big?.8:.94});shake(o.field,5);if(o.onRoar)o.onRoar();});
 play(END,t=>{const T=t-HIT,R=t-ROAR-170;if(t<HIT&&t>HIT-FALL){const k=(t-HIT+FALL)/FALL,y=b.b-(b.b+6)*(1-k*k);for(let i=0;i<9;i++){const x=b.x+(r1(i+sd)-.5)*b.w*.95,L=b.h*(.25+.3*r1(i*3+sd));for(let j=0;j<L;j++)if((j+i)%4)pset(x,y-b.h*.7-j,CA('#ffffff',.5*(1-j/L)));}}
  if(T>0){dust(b,T,22,sd,1.25);dust(b,T-90,12,sd+50,.8);pebs(b,T,12,sd);const cr=min(1,T/110)*(1-q(T,700,420));if(cr>0)crack(b.x,b.b-1,b.w*.52*min(1,T/130),cr,sd,[CA('#6b5230',.8*min(1,cr*2)),CA('#3f2e18',.8*min(1,cr*2))],{n:8,sy:.2,w:1.5});}
  if(R>0)rings(b,R,3);});
 at(END,res);});}

/* ---------- 필살기 힘 모으기 : 방어 문제를 푸는 동안 이어져요 ----------
   발밑에 빛 고리가 돌고, 땅에서 기운이 피어오르고, 알갱이가 가슴으로 모여들어요. len(ms) 동안 점점 세져요 */
function charging(el,ty,len){const st={stop(){st.out=st.out||performance.now();}};if(!el||off())return st;const th=TH[ty]||TH[0],m=MOTE[ty],sd=sd9(),cL=th.c,cM=th.m;let e=null;
 const sp=el.querySelector('.sp'),an=anim(sp,[{transform:'none',transformOrigin:'50% 96%'},{transform:'scale(1.012,.985)',transformOrigin:'50% 96%'},{transform:'scale(1.008,1.016)',transformOrigin:'50% 96%'},{transform:'none',transformOrigin:'50% 96%'}],{duration:1500,iterations:Infinity,easing:'ease-in-out'});
 let f=0;e=play(6e5,t=>{const o=st.out?1-(performance.now()-st.out)/280:1;if(o<=0||!el.isConnected){e.dur=0;if(an)an.cancel();return;}const b=box(el),g=cl(t/(len||3e4),0,1),a=min(1,t/420)*o,S=thin();f++;
  hal(b.x,b.y,b.R*(1.1+.25*g),cM,(.12+.2*g+.04*sin(t*.012))*a);
  // 발밑 빛 고리 두 겹
  for(let j=0;j<2;j++){const rx=b.w*(.56+.12*j)+sin(t*.004+j)*1.5,ry=max(2.5,rx*.2),n=round(rx*2.5),w=t*(j?-.00045:.0006);for(let i=0;i<n;i++){if((i+(j?3:0))%7>4)continue;const an_=i/n*TAU+w,X=b.x+cos(an_)*rx,Y=b.b-1+sin(an_)*ry;pset(X,Y,CA(i%7===2?cL:cM,(.45+.5*g)*a));if(sin(an_)>0)pset(X,Y+1,CA(th.d,.5*a));}}
  // 땅에서 피어오르는 기운: 가느다란 빛줄기가 몸 둘레를 타고 올라가요
  const nr=S?9:18;for(let i=0;i<nr;i++){const L=760+420*r1(i+sd),tt=t+r1(i*3+sd)*L,k=(tt%L)/L,c=floor(tt/L)*13+i,s=r1(c)<.5?-1:1,X=b.x+s*b.w*(.36+.34*r1(c+1)),h=b.h*(.1+.16*r1(c+2))*(.7+.8*g),Y=b.b-b.h*(.1+.75*r1(c+3)*(.6+.5*g))*eo(k),al=a*min(1,k*5)*(1-k)*(.7+.5*g);for(let j=0;j<h;j++)pset(X+(j>h*.6?s*-.6:0),Y+j,CA(j<h*.35?cL:cM,al*(1-j/h)));}
  // 사방에서 가슴으로 모여드는 알갱이
  const nm=S?8:round(12+10*g);for(let i=0;i<nm;i++){const L=820+460*r1(i*5+sd),tt=t+r1(i*7+sd)*L,p=(tt%L)/L,c=floor(tt/L)*17+i,an_=r1(c)*TAU,d=b.R*(1.15+.7*r1(c+1))*(1-p*p),w=(r1(c+2)<.5?-1:1)*p*(1-p)*b.R*.9,X=b.x+cos(an_)*d-sin(an_)*w,Y=b.y+sin(an_)*d*.8+cos(an_)*w*.5,al=a*min(1,p*5)*min(1,(1-p)*4);if(al<.1)continue;if(m)m(X,Y,i,al,c+p*6);else{pset(X,Y,CA(i%3?cL:cM,al));if(i&1)pset(X+1,Y,CA(cM,al*.8));}}
  const r=b.R*(.05+.13*g)*(1+.1*sin(t*.018));hal(b.x,b.y,r*2.4,cL,(.35+.3*g)*a);hal(b.x,b.y,r,'#ffffff',(.3+.45*g)*a);
  if(g>.55&&f%3===0&&!S)for(let i=0;i<2;i++){const s=i?1:-1;pset(b.x+s*b.w*(.3+.4*r1(f+i)),b.b-r1(f*3+i)*b.h*.16,C('#d8c08c'));}
 });return st;}

/* ---------- 필살기 : 속성마다 다른 장면이 우리 반 전체를 덮쳐요 ----------
   cells: [{el, row}] 맞는 포켓몬들. onHit(cell)은 그 자리에 닿는 순간마다 불러요 */
function strike(el,ty,cells,o){o=o||{};return new Promise(res=>{const all=()=>cells.forEach(c=>{try{o.onHit&&o.onHit(c);}catch(e){}});if(!el||off()||!U.SC[ty]||!cells.length){setTimeout(()=>{all();res();},260);return;}
 try{const CH=o.ch==null?620:o.ch,Z=[],rows={};cells.forEach(c=>{(rows[c.row||0]=rows[c.row||0]||[]).push([c,zRect(c.box||c.el)]);});
  Object.values(rows).forEach(L=>{L.sort((a,b)=>a[1].left-b[1].left);const k=min(L.length,L.length>9?4:L.length>4?3:L.length),per=L.length/k;for(let i=0;i<k;i++){const P=L.slice(round(i*per),round((i+1)*per));if(!P.length)continue;const l=min(...P.map(p=>p[1].left)),t=min(...P.map(p=>p[1].top)),r=max(...P.map(p=>p[1].left+p[1].width)),b=max(...P.map(p=>p[1].top+p[1].height));Z.push({r:{left:l,top:t,width:r-l,height:b-t},c:P.map(p=>p[0])});}});
  const g=U.geo(U.bodyRect(el),Z.map(z=>z.r),{minU:o.minU||.14}),sx=g.src.x*g.S,sp=el.querySelector('.sp'),pw=1.4;g.dimA=.5;U.mouth(g,el);
  if(CH){snd('b_chB');try{window.SKSND&&SKSND.cast(ty,pw,false,true,0,sx);}catch(e){}
   anim(sp,[{transform:'translateY(0) scale(1)'},{transform:'translateY(1%) scale(1.02,.965)',offset:.32},{transform:'translateY(1.4%) scale(1.03,.95)',offset:.6},{transform:'translateY(-3.5%) scale(1.06)',offset:.69},{transform:'translateY(-2%) scale(1.035)',offset:.82},{transform:'translateY(0) scale(1)'}],{duration:CH/.62,easing:'ease-out'});}
  const r=U.strike(ty,g,{ch:CH,onRel(){snd('b_rel',{pr:1,rate:.9,vary:0});try{window.SKSND&&SKSND.epicBoom(ty,0);}catch(e){}shake(o.field,6);if(o.onRel)o.onRel();},onHit(i){const u=g.tg[i];try{window.SKSND&&SKSND.hit(ty,pw,true,true,0,u.x*g.S);}catch(e){}Z[i].c.forEach(c=>{try{o.onHit&&o.onHit(c);}catch(e){}});if(i===g.tg.length-1)shake(o.field,8);}});
  setTimeout(res,r.last+420);
 }catch(e){console.warn('raidfx',e);all();res();}});}

/* ---------- 분노 ---------- */
function rage(el,st,o){o=o||{};if(!el||off())return 0;const ok=U.bossRage(el,st);if(!ok)return 0;setTimeout(()=>shake(o.field,st>1?8:5),200);return st>1?1550:1200;}

/* ---------- 쓰러짐 : 몸 곳곳이 펑펑 터지고, 큰 연기와 함께 사라져요 ---------- */
const R_POP=rampA([['#a8401c',.5],['#e2702a',.72],['#ffa63c',.86],['#ffd86a',.95],'#fff2b8','#ffffff']);
function defeat(el,o){o=o||{};return new Promise(res=>{const sp=el&&el.querySelector('.sp'),sh=o.sh;if(!sp||off()){if(sp)sp.style.visibility='hidden';if(el)el.classList.add('gone');if(sh)sh.style.opacity=0;res();return;}
 const N=8,GAP=165,LAST=N*GAP+160,END=LAST+1150,b=box(el),sd=sd9(),P=Array.from({length:N},(_,i)=>({x:b.x+(r1(i*3+sd)-.5)*b.w*.72,y:b.y+(r1(i*5+sd)-.5)*b.h*.7,T:i*GAP+30})),at=(ms,f)=>setTimeout(()=>{if(el.isConnected)try{f();}catch(e){}},ms);
 anim(sp,Array.from({length:27},(_,i)=>({transform:`translate(${(i&1?-1:1)*(i<2?0:3)}px,${i%3===0?1:0}px)`,filter:i%4===0?'brightness(1.55)':'brightness(1)'})),{duration:LAST,easing:'linear'});
 P.forEach((p,i)=>at(p.T,()=>{snd(i%2?'v_pn1':'v_pn2',{pr:.8+.05*i,vary:0});if(i%3===0)shake(o.field,4);}));
 at(LAST,()=>{snd('v_boom',{pr:1,rate:.9});snd('faint',{pr:1,rate:.8});shake(o.field,10);sp.style.visibility='hidden';el.classList.add('gone');if(sh)sh.style.opacity=0;if(o.gmax)U.release(el,true);else{const c=sp.cloneNode(true);c.style.visibility='';c.classList.add('rfGone');el.appendChild(c);anim(c,[{transform:'none',opacity:1,filter:'brightness(1.5)'},{transform:'translateY(5%) scale(1.02,.9)',opacity:.9,offset:.35},{transform:'translateY(11%) scale(.95,.72)',opacity:0}],{duration:520,easing:'ease-in',fill:'forwards'});setTimeout(()=>c.remove(),540);}if(o.onBoom)o.onBoom();});
 play(END,t=>{for(let i=0;i<N;i++){const p=P[i],k=(t-p.T)/430;if(k>0&&k<1){blast(p.x,p.y,b.R*(.17+.07*r1(i+sd)),k,i*7+sd,R_POP,R_SMK);sparks(p.x,p.y,thin()?4:8,t-p.T,{sd:i*11+sd,sp:b.R*2.2,g:b.R*1.6,life:380,cols:[C('#ffffff'),C('#ffe08a'),C('#ff9a3c')],w:.7});}}
  const T=t-LAST;if(T>0){for(let i=0;i<(thin()?10:18);i++){const a=i/18*TAU+r1(i+sd)*.4,k=(T-30*r1(i*3+sd))/(620+320*r1(i*5+sd)),u=eo(cl(k,0,1));if(k>0&&k<1)puff(b.x+cos(a)*b.w*(.18+.42*u),b.b-b.h*.36+sin(a)*b.h*(.12+.24*u)-b.h*.12*u,b.R*(.2+.16*r1(i*7+sd)),k,R_SMK,i*5+sd,{nz:G.N8});}dust(b,T,16,sd+9,1.1);
   sparks(b.x,b.y,thin()?16:34,T,{sd,sp:b.R*3.6,g:b.R*1.7,life:820,cols:[C('#ffffff'),C('#ffe88a'),C('#ffc24a'),C('#ff9ad2')],w:1});}});
 at(END,res);});}
/* ---------- 시간이 다 되면: 한 번 울부짖고 하늘로 훌쩍 뛰어 돌아가요 ---------- */
function flee(el,o){o=o||{};return new Promise(res=>{const sp=el&&el.querySelector('.sp'),sh=o.sh;if(!sp||off()){if(sp)sp.style.visibility='hidden';if(el)el.classList.add('gone');if(sh)sh.style.opacity=0;res();return;}
 const b=box(el),sd=sd9(),J=1050,END=1900,H=(b.b+10)*b.S,og='50% 96%';snd('v_roar',{pr:1,rate:.92});
 anim(sp,[{transform:'none',transformOrigin:og},{transform:'scale(1.02,.965)',offset:.05,transformOrigin:og},{transform:'scale(1.05)',offset:.1,transformOrigin:og},...Array.from({length:8},(_,i)=>({transform:`translate(${i&1?-2:2}px,0) scale(1.045)`,offset:.12+i*.03,transformOrigin:og})),{transform:'none',offset:.4,transformOrigin:og},{transform:'scale(1.06,.86)',offset:J/END-.02,transformOrigin:og,easing:'cubic-bezier(.2,.6,.4,1)'},{transform:`translateY(${-H}px) scale(.96,1.05)`,offset:J/END+.24,transformOrigin:og},{transform:`translateY(${-H}px)`,transformOrigin:og}],{duration:END,fill:'forwards'});
 if(sh)anim(sh,[{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:J/END},{transform:'translate(-50%,-50%) scale(.3)',opacity:0,offset:J/END+.2},{transform:'translate(-50%,-50%) scale(.3)',opacity:0}],{duration:END,fill:'forwards'});
 setTimeout(()=>{snd('v_jet',{pr:1,rate:.8});snd('thud',{pr:1,rate:.8});shake(o.field,5);el.classList.add('gone');},J);
 play(END,t=>{rings(b,t-150,2);const T=t-J;if(T>0){dust(b,T,20,sd,1.2);pebs(b,T,7,sd,.7);}});setTimeout(res,END-250);});}

/* ---------- 우리 반 포켓몬 위에 얹는 작은 그림 ----------
   한 번만 그려서 CSS 변수로 나눠 써요: 방어막 · 어질어질 별 · 느낌표 */
const DST=mkS(['...a...','..aba..','aabbbaa','.abbba.','.aabaa.','.a...a.'],{a:'#f0a010',b:'#ffe566'});
function toURL(w,h,draw,n){n=n||1;const c=document.createElement('canvas');c.width=w*n;c.height=h;const x=c.getContext('2d');for(let f=0;f<n;f++){const im=x.createImageData(w,h);G.onto({w,h,d:new Uint32Array(im.data.buffer)},()=>draw(f/n,f));x.putImageData(im,f*w,0);}return'url('+c.toDataURL()+')';}
/* 방어막: 속이 비치는 푸른 비눗방울. 왼쪽 위가 밝고, 벌집 무늬가 아래쪽에 살짝 비쳐요 */
function domeArt(n){const c=n/2-.5,R=n/2-1;return toURL(n,n,()=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(x-c)/R,dy=(y-c)/R,d=sqrt(dx*dx+dy*dy);if(d>1.02)continue;const li=cl(.5-(dx*.55+dy*.75)*.62,0,1),e=pow(d,5);let col;if(d>1-1.25/R)col=CA(li>.62?'#ffffff':li>.36?'#c4ecff':'#6cbcf6',.96);else if(d>1-2.6/R)col=CA(li>.5?'#d6f2ff':'#8accfa',.52);else{const hx=((x+(floor(y/4)&1)*4)%8),hy=y%4,ln=(hx===0||(hy===0&&hx<8))&&d>.42;col=CA(li>.5?'#d2f0ff':'#7cc4fa',.1+.26*e+(ln?.13*(1-li):0));}pset(x,y,col);}
  const g=(a0,a1,r,w,al)=>{for(let a=a0;a<a1;a+=.6/R)for(let k=0;k<w;k++)pset(c+cos(a)*(R*r-k),c+sin(a)*(R*r-k),CA('#ffffff',al));};g(PI*1.12,PI*1.42,.84,max(1,round(n/26)),.95);g(PI*1.47,PI*1.54,.84,max(1,round(n/26)),.95);g(PI*.16,PI*.3,.84,1,.55);});}
/* 머리 위를 도는 별 (8장면) */
const dizzyArt=()=>toURL(30,15,k=>{const L=[];for(let i=0;i<3;i++){const a=(k+i)/3*TAU;L.push([sin(a),a]);}L.sort((a,b)=>a[0]-b[0]);for(const[s,a]of L)spr(DST,15+cos(a)*10.5,7.5+s*3.6,{sc:s<-.3?.72:1});},8);
let baked=0;function bake(){if(baked)return;baked=1;try{const r=document.documentElement.style;r.setProperty('--rfDome',domeArt(30));r.setProperty('--rfDomeB',domeArt(58));r.setProperty('--rfDizzy',dizzyArt());r.setProperty('--rfExc',toURL(9,12,()=>spr(U.EXS,4.5,6,{})));}catch(e){}}
/* 볼이 톡 떨어져 열리며 포켓몬이 나와요 (움직임은 CSS, 반짝이는 가루만 그림판으로) */
let popN=0;function popIn(cell,o){o=o||{};if(!cell)return;bake();cell.classList.remove('rcPop');void cell.offsetWidth;cell.classList.add('rcPop');setTimeout(()=>cell.classList.remove('rcPop'),1000);if(off()||popN>7)return;popN++;setTimeout(()=>{popN--;if(!cell.isConnected)return;if(!o.quiet)snd('summon',{pr:1,rate:1.15});const r=zRect(cell.querySelector('.rcMon')||cell),S=F.S(),x=(r.left+r.width/2)/S,y=(r.top+r.height*.72)/S,R=r.width/S*.5,sd=sd9();play(520,t=>{const k=t/300;if(k<1)for(let i=0;i<10;i++){const a=i/10*TAU,d=R*(.3+.95*eo(k));tap(x+cos(a)*d*.72,y+sin(a)*d*.6,x+cos(a)*d,y+sin(a)*d*.84,.9*(1-k)+.2,.2,CA(i&1?'#ffffff':'#ffe88a',1-k*.6));}sparks(x,y,9,t,{sd,sp:R*3.2,g:R*3,life:420,cols:[C('#ffffff'),C('#ffe88a'),C('#a8e4ff')],w:.6});});},470);}
/* ---------- 작은 구슬 공격 ----------
   우리 반이 한꺼번에 공격해도 보스가 이펙트에 가려지지 않게, 큰 기술은 한 번에 하나만 보여 주고 나머지는 속성 빛깔의 작은 구슬이 날아가 톡 터져요.
   모든 구슬을 한 장면으로 그려서 35명이 함께 공격해도 가벼워요. (x,y는 화면 px) */
const shotL=[];let shotOn=0,shotT=0;
function shot(x0,y0,x1,y1,ty,o){o=o||{};if(off()){setTimeout(()=>{try{o.onHit&&o.onHit();}catch(e){}},160);return;}
 const S=F.S(),h=Math.hypot(x1-x0,y1-y0)/S;if(!shotOn)shotT=0;shotL.push({x0:x0/S,y0:y0/S,x1:x1/S,y1:y1/S,ty,c:o.crit?1:0,b:(Math.random()-.5)*h*.34,t0:shotT,T:cl(250+h*.9,300,460),sd:sd9(),on:o.onHit});if(shotOn)return;shotOn=1;let idle=0;
 const e=play(6e5,t=>{shotT=t;if(!shotL.length){if(!idle)idle=t;else if(t-idle>400){e.dur=0;shotOn=0;}return;}idle=0;const u0=cl(G.H*.0115,2.4,5.5);
  for(let q0=shotL.length-1;q0>=0;q0--){const s=shotL[q0],T=t-s.t0,th=TH[s.ty]||TH[0],m=MOTE[s.ty],r=u0*(s.c?1.45:1),dx=s.x1-s.x0,dy=s.y1-s.y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
   const at=v=>{v=cl(v,0,1);const w=sin(v*PI)*s.b;return[s.x0+dx*v+nx*w,s.y0+dy*v+ny*w];};
   if(T<s.T){const v=pow(T/s.T,1.35),a=at(v);
    for(let j=5;j>=0;j--){const p=at(v-j*.03),p2=at(v-(j+1)*.03);if(v-j*.03<=0)continue;tap(p[0],p[1],p2[0],p2[1],r*(.86-j*.13),r*(.74-j*.13),CA(j<2?th.m:th.d,.78-j*.12));}
    for(let i=0;i<(s.c?7:5);i++){const vv=v-.05-.055*i-.03*r1(i+s.sd);if(vv<=.02)continue;const p=at(vv),g=(v-vv)*L*.16,x=p[0]+(r1(i*3+s.sd)-.5)*r*2.6,y=p[1]+(r1(i*5+s.sd)-.5)*r*2.6+g,al=.95-i*.13;if(m)m(x,y,i+(s.sd|0),al,i+T*.012);else{pset(x,y,CA(i&1?th.c:th.m,al));if(i%3===0)pset(x+1,y,CA(th.m,al*.7));}}
    hal(a[0],a[1],r*3.1,th.m,.34);ell(a[0],a[1],r+.7,r+.7,CA(th.d,.9));ell(a[0],a[1],r,r,C(th.m));ell(a[0]-r*.18,a[1]-r*.2,r*.66,r*.66,C(th.c));ell(a[0]-r*.26,a[1]-r*.3,r*.34,r*.34,C('#ffffff'));continue;}
   if(!s.hit){s.hit=1;if(s.on)setTimeout(s.on,0);}
   const k=(T-s.T)/(s.c?460:380);if(k>=1){shotL.splice(q0,1);continue;}const R=r*(s.c?5.2:4),x=s.x1,y=s.y1,z=1-k;
   hal(x,y,R*(.9+.5*k),th.m,.5*z*z);const f=k/.3;if(f<1){ell(x,y,R*.34*(1-f*.4),R*.34*(1-f*.4),C(th.c));ell(x,y,R*.22*(1-f*.5),R*.22*(1-f*.5),C('#ffffff'));}
   for(let j=0;j<=s.c;j++){const kk=cl((k-j*.14)/(1-j*.14),0,1);if(kk<=0)continue;const rr=R*(.4+.75*eo(kk)),n=round(rr*4.6);for(let i=0;i<n;i++){if((i+j)%4===3)continue;const an=i/n*TAU;pset(x+cos(an)*rr,y+sin(an)*rr,CA(j?'#ffffff':th.c,.9*(1-kk)));}}
   const N=s.c?10:7;for(let i=0;i<N;i++){const an=(i+r1(i+s.sd)*.8)/N*TAU,v=R*(1.1+.9*r1(i*3+s.sd)),d=v*eo(k),X=x+cos(an)*d,Y=y+sin(an)*d*.9+R*1.1*k*k,al=min(1,z*1.7);if(m&&i%2===0)m(X,Y,i,al,an+k*4);else tap(X,Y,X-cos(an)*R*.24*z,Y-sin(an)*R*.24*z,.75*z+.2,.2,CA(i%3?th.c:th.m,al));}
   if(s.c&&k<.55){const q2=1-k/.55;for(let i=0;i<4;i++){const an=i*PI/2+PI/4;tap(x+cos(an)*R*.3,y+sin(an)*R*.3,x+cos(an)*R*(.6+1.1*eo(k/.55)),y+sin(an)*R*(.6+1.1*eo(k/.55)),1.15*q2,.2,CA('#fff6c8',q2));}}}
 });}
/* 방어막이 막아 내는 순간: 부딪힌 자리에서 푸른 조각이 튀어요. 여러 마리가 함께 막아도 한 장면으로 그려서 가벼워요 */
function guards(){const L=[];let t0=0,on=0;return{add(el){if(!el||off())return;const r=zRect(el),S=F.S();L.push({x:(r.left+r.width/2)/S,y:(r.top+r.height*.52)/S,R:max(r.width,r.height)/S*.52,sd:sd9(),t:t0});if(on)return;on=1;play(3600,t=>{t0=t;const few=L.length>10||thin();for(const g of L){const T=t-g.t;if(T<0||T>560)continue;const k=T/320;if(k<1){const n=round(g.R*5);for(let i=0;i<n;i++){const a=i/n*TAU;if((i+g.sd)%5===0)continue;const z=g.R*(1+.3*eo(k));pset(g.x+cos(a)*z,g.y+sin(a)*z,CA(i%3?'#bfe8ff':'#ffffff',(1-k)*.95));}}
  for(let i=0;i<(few?5:8);i++){const z=i*7+g.sd,u=T/1000,k2=T/(360+180*r1(z));if(k2>=1)continue;const a=r1(z+1)*TAU,v=g.R*(2.2+2.4*r1(z+2)),X=g.x+cos(a)*(g.R*.8+v*u),Y=g.y+sin(a)*(g.R*.8+v*u)+g.R*4*u*u,m=1+(r1(z+3)*2|0);for(let j=0;j<=m;j++)for(let h=0;h<=j;h++)pset(X+h,Y+j,CA(j===m?'#6cbcf6':'#e4f7ff',.95*(1-k2*k2)));}}});}};}
/* 거다이맥스 보스의 어깨 뒤를 도는 붉은 구름 (그림은 modules/ultfx.js의 전투용과 같아요) */
function ring(el,et){try{const sp=el.querySelector('.sp'),b=el.__body;if(!sp||!b||!U.crownBake)return;const S=F.S(),w=cl(round(min(b.w*1.22,b.h*1.5)/S/4)*4,28,132),k=U.crownBake(w,!!et),st=sp.style;st.setProperty('--gcb',k.b);st.setProperty('--gcw',w*S+'px');st.setProperty('--gch',k.h*S+'px');st.setProperty('--gcx',(b.l+b.w/2).toFixed(1)+'px');st.setProperty('--gcy',(b.t+b.h*.26).toFixed(1)+'px');el.classList.add('gx');}catch(e){}}

window.RAIDFX={pads,stand,spots,shake,enter,charging,strike,rage,defeat,flee,bake,popIn,shot,guards,ring,domeArt,PAD,off};
})();
