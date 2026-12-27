// ===== 대표 포켓몬 전용 기술 이펙트 (도트 이펙트 엔진 PXF 위에 그려요) =====
const SIGFX=(()=>{
const F0=PXF,P=F0.P,ez=F0.ez,hz=F0.hz,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos;
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// 광선 머리를 뚝 자르지 않고 둥글게 감싸는 폭 곡선
const capR=u=>u>.86?Math.sqrt(Math.max(.03,1-Math.pow((u-.86)/.14,2))):1;
// 좌표는 모두 "캔버스 칸" 단위로 써요 (화면 px ÷ S)
const mk=(c,q)=>{const S=F.S();return{S,sc:cl(c.pw||1,.6,1.8),ax:c.x0/S,ay:c.y0/S,bx:c.x1/S,by:c.y1/S,R:Math.max(c.mini?8:14,c.R/S)*(c.rs||1)*(q||1),big:(c.pw||1)>=1,cb:!!c.cb,epic:!!c.epic};};
// 길이가 긴 스킬은 전체를 빠르게 재생해 최대 2초 안쪽으로 맞춰요(SPEED). 타이밍·움직임이 그대로 비율만 줄어요.
let SPD=1;const SPEED={icelance:1.18,bodyrush:1.08,multiattack:1.08,terapagosrush:1.08,daimonji:1.5,stoneedge:1.12,overheat:1.12,blueflare:1.12,dracometeor:1.08};
/* 타격 순간 맞추기: 흔들림·불똥·멈칫은 진짜 시계가 아니라 '그림 시계'로 움직여요.
   (맞는 순간 그림을 잠깐 멈추는 '멈칫'이 있어서, 진짜 시계로 예약하면 여러 번 때리는 기술일수록 그림과 어긋나요.)
   몬스터 그림(DOM)을 바꾸거나 치우는 예약만 window.setTimeout을 써요 */
const setTimeout=(f,ms)=>{let on=1;add(ms||0,140*SPD,()=>{if(on){on=0;Promise.resolve().then(f);}});};
const F=Object.assign({},F0,{
 /* 멈칫: 연속 타격 사이에는 멈추지 않고, 마지막 큰 한 방에서만 번쩍임이 지나간 뒤에 한 번 멈춰요 (그래야 그림·흔들림·소리가 끝까지 맞아요) */
 hold(ms){if(ms>=90)setTimeout(()=>F0.hold(Math.min(ms,140)),60);},
 debris(x,y,o){if(SPD===1)return F0.debris(x,y,o);const s=SPD;return F0.debris(x,y,Object.assign({},o,{delay:(o.delay||0)/s,dur:(o.dur||560)/s,pre:(o.pre||0)/s,stagger:o.stagger?o.stagger/s:o.stagger,sp:(o.sp||170)*s,g:(o.g!=null?o.g:320)*s*s}));}});
const waitS=ms=>wait(ms/SPD);
const add=(d,du,f,o)=>{const s=SPD;if(s===1)return F.add(d,du,0,0,(P_,p,k)=>f(k,p),o||{nf:1});let px=null;return F.add(d/s,du/s,0,0,(P_,p,k)=>{if(!px)px=Object.create(p,{age:{get(){return p.age*s}},dur:{get(){return du}}});return f(k,px);},o||{nf:1});};
const fn=p=>Math.floor(Math.max(0,p.age)/33);
const glow=(x,y,r,c,a)=>{P.blend('lighter');P.halo(x,y,r,c,a);P.blend();};
// 한 번만 그려 두고 계속 찍어 쓰는 그림(비싼 정적 요소를 매 프레임 다시 그리지 않으려고)
const bake=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(w));cv.height=Math.max(1,Math.ceil(h));const g=cv.getContext('2d'),q=Math.round;g.lineCap='round';g.lineJoin='round';let cf='',cs='';const B={g,ga:a=>{if(g.globalAlpha!==a)g.globalAlpha=a;},
 rect:(x,y,w,h,c)=>{if(c!==cf){cf=c;g.fillStyle=c;}g.fillRect(q(x),q(y),Math.max(1,q(w)),Math.max(1,q(h)));},
 disc:(x,y,r,c)=>{if(r<0)return;if(c!==cf){cf=c;g.fillStyle=c;}g.beginPath();g.arc(x,y,Math.max(.5,r),0,TAU);g.fill();},
 poly:(pts,c)=>{if(!pts||pts.length<3)return;if(c!==cf){cf=c;g.fillStyle=c;}g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fill();},
 line:(x0,y0,x1,y1,c,th)=>{th=th||1;if(c!==cs){cs=c;g.strokeStyle=c;}g.lineWidth=th;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}};
 fn(B);return cv;};
// 기 모으기: 알갱이가 소용돌이치며 한 점으로 모여요
function gather(x,y,R,cols,dur,n){add(0,dur,(k,p)=>{const e=ez.in(k),m=P.thin?Math.max(4,Math.ceil(n*.6)):n;glow(x,y,R*(.35+.55*e),cols[0],.55*e);glow(x,y,R*(.16+.24*e),cols[1],.8*e);
 P.ga(.3+.7*k);for(let i=0;i<m;i++){const a=hz(i+1)*TAU+k*(4+hz(i)*3),d=R*(1-ez.out(k))*(.5+.8*hz(i+7)),big=i%4===0;P.rect(x+cos(a)*d,y+sin(a)*d*.78,1+big,1+big,cols[i%cols.length]);}
 P.ga(1);P.disc(x,y,Math.max(1,R*.13*e),'#ffffff');});}
// 충격 고리(빛 번짐 + 도트 고리)
function ring(x,y,R,col,delay,dur,th,r0){r0=r0||0;add(delay,dur||420,(k)=>{const r=R*(r0+(1-r0)*ez.out(k));P.ringGlow(x,y,r,Math.max(2,R*.1*(1-k)),col,.8*(1-k*.6),1);P.ga(k>.4?(1-k*.6)*(1-(k-.4)*1.55):1-k*.6);P.ring(x,y,Math.max(2,r),k<.3?'#ffffff':col,th||1);P.ga(1);});}
const eRingFlat=(x,y,r,col,delay,dur)=>add(delay,dur,(k)=>{const rr=r*ez.out(k);P.ringGlow(x,y,rr,Math.max(2,r*.16*(1-k)),col,.85*(1-k),.32);});

// ===== 독 속성 공용: 스산한 독기 오라 =====
const PPAL=[{o:'#1a0630',c2:'#6a1a9e',c:'#c45cf0'},{o:'#0f2a10',c2:'#2f8f2a',c:'#9bea5a'}];
// 바닥에 깔리는 독안개 + 보라·초록 도깨비불 + 피어오르는 영혼 연기
function miasma(x,y,R,delay,dur,amt){amt=amt||1;
 add(delay,dur,(k,p)=>{const f=fn(p),e=Math.min(1,k*5)*(k>.75?(1-k)/.25:1);if(e<=0)return;
  const np=P.thin?6:9,nj=P.thin?9:12,nb=P.thin?9:12;
  P.ga(.38*e);for(let i=0;i<np;i++){const a=i/np*TAU+k*.9,rx=R*(.9+.25*hz(i+3));P.disc(x+cos(a)*rx*.8,y+R*.55+sin(a)*rx*.22,Math.max(2,R*.42),i%2?'#3a1060':'#1a0830');}P.ga(1);
  glow(x,y+R*.4,R*1.6,'#6a1a9e',.38*e);glow(x,y+R*.2,R*.9,'#8fe04a',.14*e);
  const n=Math.max(4,Math.round((P.thin?5:8)*amt));for(let i=0;i<n;i++){const a=i/n*TAU+k*1.2,rx=R*.9,fx=x+cos(a)*rx,fy=y+R*.55+sin(a)*rx*.28,H=R*(1.1+.6*hz(i*2.1+Math.floor(f/5))),pal=PPAL[i%2];
   for(let j=0;j<nj;j++){const q=j/(nj-1),w=sin(f*.15+i*1.7+q*5)*R*.35*q,rr=Math.max(1,R*.24*(1-q*.85)),cc=q<.35?pal.c:(q<.7?pal.c2:pal.o);P.ga(.5*e*(1-q*.7));P.disc(fx+w,fy-q*H,rr,cc);if(q<.3&&(!P.thin||j%2===0)){P.ga(.45*e);P.disc(fx+w,fy-q*H,rr*.4,'#f4ecff');}}
   if(!P.thin||i%2===0)glow(fx,fy-H*.3,R*.5,pal.c,.22*e);}P.ga(1);
  for(let i=0;i<nb;i++){const ph=(k*1.7+hz(i))%1,xx=x+(hz(i+9)-.5)*R*2+sin(ph*7+i)*R*.25,yy=y+R*.6-ph*R*2.6;P.ga(Math.sin(ph*PI)*.65*e);P.disc(xx,yy,Math.max(1,R*(.1+.2*ph)),i%3?'#7a2fb8':'#8fe04a');}P.ga(1);});}
// 속이 비치는 독안개: 보랏빛 안개가 낮게 깔려 천천히 피어오르고, 독방울이 보글보글 올라와 톡 터져요
function pmist(x,y,R,delay,dur,amt){amt=amt||1;add(delay,dur,(k,p)=>{const t=p.age,e=Math.min(1,k*6)*(k>.6?Math.pow((1-k)/.4,1.2):1);if(e<=.01)return;
  const n=P.thin?7:11;for(let i=0;i<n;i++){const a=i/n*TAU+t*.0009*(i&1?1:-1),d=R*(.35+.65*hz(i+3)),g=i%4===3;P.halo(x+cos(a)*d+sin(t*.003+i)*R*.12,y+R*.4+sin(a)*d*.35-R*(.2+.8*hz(i+6))*k,R*(.6+.45*hz(i+9))*(1+.5*k),g?'#86d44e':'#8f3fd6',(g?.34:.5)*e*amt);}
  // 가늘게 피어오르는 독기
  for(let i=0;i<(P.thin?3:5);i++){const pts=[],x0=x+(hz(i+21)-.5)*R*1.7,H=R*(1.2+.8*hz(i+23)),ph=t*.004+i*1.9;for(let q=0;q<=8;q++){const u=q/8;pts.push([x0+sin(ph+u*4.2)*R*.24*u,y+R*.6-u*H-R*.35*k]);}rib(pts,u=>R*.15*Math.sin(u*PI)*(1-.4*u)+.3,i%2?'#c08af5':'#7a30c0',.3*e);}
  // 독방울
  const nb=Math.round((P.thin?6:10)*amt);for(let i=0;i<nb;i++){const v=(t*.00075*(1+.4*hz(i+2))+hz(i+31))%1,X=x+(hz(i+33)-.5)*R*2.1+sin(v*6+i)*R*.12,Y=y+R*.65-v*R*1.8,r=Math.max(1.6,R*(.07+.11*hz(i+35))*(.5+.5*Math.min(1,v*3)));pbub(X,Y,r,v>.9?(v-.9)/.1:0,e*.9,i%3===0);}});}
// 독방울 하나: 속이 비치고 가장자리만 밝아요. pop 0→1 톡 터지는 정도
function pbub(x,y,r,pop,a,g){if(a<=.02)return;const L=g?'#c6f59a':'#e0b8ff';if(pop>0){P.ga(a*(1-pop));for(let j=0;j<6;j++){const an=j/6*TAU+.4,d=r*(1+.9*pop);P.px(x+cos(an)*d,y+sin(an)*d,j&1?L:'#ffffff');}P.ga(1);return;}
 P.ga(.3*a);P.disc(x,y,r,g?'#6fb83a':'#9a48e0');P.ga(.8*a);P.ring(x,y,r,L,1);P.ga(a);P.rect(x-r*.5,y-r*.5,r>3?2:1,1,'#ffffff');P.ga(1);}
// 떠오르는 해골 유령
function skull(x,y,s,delay,dur){add(delay,dur,(k)=>{const a=Math.sin(k*PI)*.9,yy=y-s*1.2*ez.out(k),r=s*(.9+.25*k);if(a<=0)return;
 glow(x,yy,r*2.4,'#8fe04a',.4*a);glow(x,yy,r*1.6,'#b23cd8',.35*a);P.ga(a);
 P.disc(x,yy-r*.15,r*.62,'#efe6ff');P.rect(x-r*.38,yy+r*.25,r*.76,r*.5,'#efe6ff');
 P.disc(x-r*.25,yy-r*.05,r*.2,'#1a0630');P.disc(x+r*.25,yy-r*.05,r*.2,'#1a0630');P.disc(x-r*.25,yy-r*.05,r*.08,'#9bea5a');P.disc(x+r*.25,yy-r*.05,r*.08,'#9bea5a');
 P.poly([[x,yy+r*.12],[x-r*.09,yy+r*.32],[x+r*.09,yy+r*.32]],'#1a0630');for(let i=0;i<4;i++)P.rect(x-r*.3+i*r*.2,yy+r*.5,Math.max(1,r*.06),r*.25,'#1a0630');P.ga(1);});}
// 부드럽게 일렁이는 불꽃 (둥근 불덩이를 겹쳐 위로 갈수록 가늘고 어두워져요)
function sflame(x,y,h,w,lean,pal){const n=P.thin?6:8,t=(x*.7+y)*.05;for(let j=0;j<n;j++){const q=j/(n-1),sw=Math.sin(t+q*4+lean*.1)*w*.5*q,cx=x+lean*q*q+sw,cy=y-q*h,rr=Math.max(1,w*1.5*(1-q*.82)),cc=q<.25?'#fff1c4':q<.5?pal.c:q<.8?pal.c2:pal.o,a=q<.8?.9:.55;P.ga(a*(1-q*.3));P.disc(cx,cy,rr,cc);}P.ga(1);}
// 입자 불꽃: 둥근 불씨가 올라가며 흰색→노랑→주황→빨강→그을음으로 변해요 (삼각형 없이 자연스러운 불길)
function fire(x,y,o){const r=o.r||10,n0=o.n||6,n=P.thin?Math.max(3,Math.ceil(n0*.65)):n0,h=o.h||30,sp=o.sp||10,t=o.t||0,seed=o.seed||0,a=o.a==null?1:o.a,sw=o.sway==null?.3:o.sway,cs=o.cs||['#fff6d0','#ffe27a','#ffa63a','#ff6a22','#c9300f','#4a1006'];
 for(let i=0;i<n;i++){const u=(t*1.4+hz(i*1.37+seed))%1,px=x+(hz(i*3.1+seed)-.5)*sp+sin(u*7+i*2+seed)*sp*sw*u,py=y-Math.pow(u,.85)*h,rr=Math.max(1,r*(1-u*.78)*(.75+.5*hz(i+seed*.3))),ci=Math.min(5,(u*6)|0);
  P.ga(a*Math.pow(1-u,.6)*(ci>4?.5:.85));if(rr<1.5&&u>.4)P.rect(px-.5,py-.5,2,2,cs[ci]);else P.disc(px,py,rr,cs[ci]);if(u<.5&&rr>=(P.thin?6:4)){P.ga(a*.55*(1-u*2));P.disc(px,py,rr*.5,cs[0]);}}P.ga(1);}
// 번쩍이는 별 모양 섬광
function burst(x,y,R,c1,c2,delay,rays){add(delay,360,(k)=>{const r=R*ez.out(k),n0=rays||8,n=P.thin?Math.max(4,Math.ceil(n0*.7)):n0;glow(x,y,r*1.5,c2,.7*(1-k));
 for(let i=0;i<n;i++){const a=i/n*TAU+.3,L=r*(i%2?.62:1);P.ray(x,y,a,L,Math.max(1,R*.08*(1-k)),k<.4?'#ffffff':c1,.9*(1-k*.7));}P.disc(x,y,Math.max(1,R*.32*(1-k)),'#ffffff');});}
function sparks(x,y,n,cols,sp,dur,up){F.debris(x*F.S(),y*F.S(),{n,cols,sp:sp||200,g:up?-40:300,dur:dur||620,sz:2,pre:.085,draw:(a,b,s,c,k)=>F.spark4(a,b,s>=2?2:1,c,'#ffffff')});}
function embers(x,y,n,cols,dur){F.debris(x*F.S(),y*F.S(),{n,cols,sp:90,g:-70,dur:dur||900,sz:2,up:true,sx:12,stagger:18,draw:(a,b,s,c,k)=>{P.ga(1-k*k);if(s>2.4){P.rect(a-1,b,3,1,c);P.rect(a,b-1,1,3,c);}else P.rect(a,b,2-(k>.6),2-(k>.6),c);P.ga(1);}});}
// ===== 불덩이 =====
function fball(x,y,r,k,pal,f){glow(x,y,r*3.2,pal.c2,.5);glow(x,y,r*1.9,pal.c,.7);
 const nf=P.thin?4:6;for(let i=0;i<nf;i++){const a=i/nf*TAU+k*9,h=Math.max(2,r*.7*(.65+.6*hz(i*1.7+f)));F.flame(x+cos(a)*r*.85,y+sin(a)*r*.7+r*.3,h,pal);}
 P.disc(x,y,r,pal.c2);P.disc(x,y,r*.78,pal.c);P.disc(x,y,r*.48,'#fff7d8');}
// 휘어지며 일렁이는 불꽃 혀 (아래가 넓고 위로 갈수록 좁아져요)
function tongue(x,y,h,w,lean,pal){const q=s=>[[x-w*s,y],[x-w*s*.8+lean*.15,y-h*.4],[x+lean*s*.9,y-h*(.55+.45*s)],[x+w*s*.45+lean*.3,y-h*.5],[x+w*s,y]];
 P.poly(q(1),pal.o);P.poly(q(.78),pal.c2);P.poly(q(.5),pal.c);P.poly(q(.22),'#fffbe8');}
const PAL_FIRE={c:'#ffe27a',c2:'#ff7a2e',o:'#b3200f',w:'#ffffff'};
const shk=()=>{try{window.shakeBoard&&shakeBoard();}catch(e){}};
// 빛 고리를 al 만큼 옅게 (P.ringGlow는 P.ga 값을 따르지 않아서, 옅어지는 고리는 꼭 이걸로 그려요). fq: 퍼질수록 스르르 옅어지는 정도
const rgA=(al,x,y,r,w,c,a,sy)=>{if(al>.015)P.ringGlow(x,y,r,w,c,a*Math.min(1,al),sy);},fq=q=>Math.pow(Math.max(0,1-q),.62);
// 둘레를 어둡게: 스르르 어두워져서 그대로 있다가 t1에 스르르 걷혀요 (t0~t1, ms)
const dimH=(col,a,t1,t0)=>{t0=t0||0;const D=t1-t0,sm=v=>{v=cl(v,0,1);return v*v*(3-2*v);};add(t0,D,k=>{const q=k*D;P.fill(col,a*sm(q/200)*sm((D-q)/340));});};
const vig=(col,a,dur,delay)=>add(delay||0,dur,(k)=>{P.fill(col,a*Math.sin(k*PI));});
// 지그재그 번개 선 (seed가 바뀔 때마다 모양이 달라져요)
function jag(x0,y0,x1,y1,seg,jit,seed){const L=Math.hypot(x1-x0,y1-y0)||1,dep=Math.max(2,Math.min(6,Math.ceil(Math.log2(Math.max(2,seg)))));return frac(x0,y0,x1,y1,dep,Math.max(.14,Math.min(.36,jit/L*1.7)),seed);}
// 자연스러운 번개 줄기: 중점 변위(프랙탈)로 크고 작은 꺾임이 섞이게 만들어요
function frac(x0,y0,x1,y1,depth,rough,seed){let pts=[[x0,y0],[x1,y1]];for(let d=0;d<depth;d++){const out=[pts[0]];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,o=(hz(seed*3.7+i*13.7+d*5.3)-.5)*2*rough*L*(1-d*.07);out.push([(a[0]+b[0])/2-dy/L*o,(a[1]+b[1])/2+dx/L*o],b);}pts=out;}return pts;}
function drawBolt(pts,th,cols){if(pts.length<2)return;for(let i=0;i<cols.length;i++){const t=Math.max(1,th+(cols.length-1-i));P.path(pts,cols[i],t);}}
const lift=(el,dy,ms)=>{try{if(el&&el.animate)el.animate([{transform:'none'},{transform:`translateY(${-dy}px) rotate(-2deg)`,offset:.35},{transform:`translateY(${-dy*.8}px) rotate(2deg)`,offset:.7},{transform:'none'}],{duration:ms,easing:'ease-in-out'});}catch(e){}};

const FX={};

// 벌레 기술 공용 도구: 리본(끝이 뾰족한 곡선 띠) · 파편 · 번쩍이는 십자 빛
const rib=(pts,w,col,al)=>{const Lp=[],Rp=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const ww=w(i/(n-1));Lp.push([pts[i][0]-ty*ww,pts[i][1]+tx*ww]);Rp.push([pts[i][0]+ty*ww,pts[i][1]-tx*ww]);}P.ga(al);P.poly(Lp.concat(Rp.reverse()),col);P.ga(1);};
const shard=(x,y,r,l,col,al)=>{const ca=cos(r),sa=sin(r),T=(px,py)=>[x+px*ca-py*sa,y+px*sa+py*ca];if(al!=null)P.ga(al);P.poly([T(-l,0),T(0,-l*.28),T(l*1.3,0),T(0,l*.28)],col);if(al!=null)P.ga(1);};
const shd=shard;
const flare=(x,y,r,col,a,rot)=>{rot=rot||0;glow(x,y,r*.9,col,.6*a);for(let i=0;i<4;i++)P.ray(x,y,rot+i*PI/2,r*(i%2?1.5:2.4),Math.max(1,r*.09*(.3+.7*Math.min(1,a))),i%2?col:'#ffffff',a);P.disc(x,y,Math.max(1,r*.18*a),'#ffffff');};
/* ── 이음새 없는 줄기: 몸통에서 머리까지 한 덩어리로 살짝 부풀었다가 둥글게 끝나요 (머리와 몸통 사이가 벌어지지 않아요)
   L 길이 · W 몸통 반폭 · B 머리 반폭 · tl 시작 쪽이 가늘어지는 비율 · wob(u) 옆으로 흔들림 · lay [[굵기 비율,색,진하기],…] 바깥부터 */
const jetW=(L,W,B,tl)=>{B=Math.max(.6,Math.min(B,L*.5));const rs=B*3;const nb=B*1.5;return u=>{const s=(1-u)*L,q=cl(1-(s-nb)/rs,0,1);return(W+(B-W)*q*q*(3-2*q))*(s<nb?Math.sqrt(Math.max(0,1-Math.pow(1-s/nb,2))):1)*(u<tl?Math.pow(Math.max(0,u)/tl,.7):1);};};
const jet=(ax,ay,ux,uy,L,W,B,tl,wob,lay,a)=>{if(L<2)return;const n=P.thin?16:24;for(const[m,col,al]of lay){const Lm=Math.max(1,L-(1-m)*B*.8),w=jetW(Lm,W*m,B*m,tl),us=[],pts=[];for(let i=0;i<=n;i++){const u=1-Math.pow(1-i/n,1.9),s=u*Lm,o=wob?wob(s/L):0;us.push(u);pts.push([ax+ux*s-uy*o,ay+uy*s+ux*o]);}
 rib(pts,v=>w(us[Math.round(v*n)]),col,al*a);}};
/* 물기둥: 바닥이 일자로 잘리지 않게 앞쪽이 둥근 밑동으로 서고, 옆선은 살짝 일렁여요. yb 바닥 · H 높이 · w0 밑동 반폭 · w1 위쪽 반폭 */
const spout=(x,yb,H,w0,w1,col,al,t,wv)=>{if(H<2)return;const n=P.thin?8:12,A=[],B=[];for(let i=0;i<=n;i++){const v=i/n,w=(w1+(w0-w1)*Math.pow(1-v,2))*(v>.86?Math.sqrt(Math.max(0,1-Math.pow((v-.86)/.14,2))):1),o=sin(v*8-t*.011)*w0*(wv||0)*v;A.push([x-w+o,yb-H*v]);B.push([x+w+o,yb-H*v]);}
 for(let i=1;i<9;i++){const an=PI*i/9;B.unshift([x+cos(an)*w0,yb+sin(an)*w0*.3]);}P.ga(al);P.poly(A.concat(B.reverse()),col);P.ga(1);};
// 하늘에서 내려오는 빛기둥: 위에서 아래로 쏟아져 닿고, 밑동에 빛이 둥글게 고였다가 옅어져요
const lightDown=(s,x,yb,delay,dur)=>add(delay,dur,(k,p)=>{const f=Math.min(1,p.age/90),a=(k<.3?1:Math.pow(1-(k-.3)/.7,1.3)),H=s.cv.height,br=1+.05*sin(p.age*.03);if(a<=.01)return;P.blend('lighter');P.blit(s.cv,x,yb,{a:a*br*.95,sc:f<1?1:1-.12*k,ch:H*ez.in(f),ox:s.ox,oy:s.oy});P.blend();
 if(f<1)glow(x,yb-s.oy+H*ez.in(f),s.ox*.9,'#ffffff',.8);else{const q=Math.min(1,(p.age-90)/420);P.ringGlow(x,yb,s.ox*(.7+1.1*ez.out(q)),Math.max(1.5,s.ox*.16*(1-q)),'#fff4c4',.8*(1-q),.34);}});
// 땅을 친 자리에서 납작하게 퍼져 나가는 흙먼지
const dustRing=(x,y,r,delay,dur,cols)=>add(delay,dur,(k)=>{const e=ez.out(k),a=Math.pow(1-k,1.4),n=P.thin?12:22,cs=cols||['#d9c49c','#b99a6c'];for(let i=0;i<n;i++){const an=i/n*TAU+hz(i)*.4,d=r*(.3+.72*e)*(.8+.3*hz(i+4)),s=r*(.09+.07*hz(i+7))*(.7+.8*e);P.halo(x+cos(an)*d,y+sin(an)*d*.3-r*.12*e*hz(i+2),s*1.6,cs[i%3?0:1],.55*a);}});
/* 구름 덩이 하나: 가장자리가 스르르 옅어지는 둥근 솜 (색마다 한 번만 그려 두고 크기만 바꿔 찍어요). 겹쳐 쌓으면 선 없는 뭉게구름이 돼요 */
const CTN=new Map(),cotton=(g,x,y,r,col,a)=>{if(r<.6||a<=.02)return;let c=CTN.get(col);if(!c){if(CTN.size>60)CTN.clear();c=document.createElement('canvas');c.width=c.height=48;const q=c.getContext('2d'),G=q.createRadialGradient(24,24,0,24,24,24),n=parseInt(col.slice(1),16);for(const[u,v]of[[0,1],[.4,.94],[.62,.7],[.8,.32],[.92,.09],[1,0]])G.addColorStop(u,`rgba(${n>>16},${n>>8&255},${n&255},${v})`);q.fillStyle=G;q.fillRect(0,0,48,48);CTN.set(col,c);}
 if(g){g.globalAlpha=a;g.drawImage(c,x-r,y-r,r*2,r*2);g.globalAlpha=1;}else P.blit(c,x,y,{a,sc:r/24,ox:24,oy:24});};
/* 물줄기가 계속 부딪히는 자리: 왕관처럼 튀는 물이 잇달아 나오고, 옆으로 물보라가 갈라지고, 발밑에는 물거품과 동그란 물결이 고여요 */
const wHit=(bx,by,yb,R,W,t0,dur,ang)=>{const cs=[W[2],W[3],W[4]],B0=ang+PI;add(t0,dur,(k,p)=>{const t=p.age,a=Math.min(1,t/90)*(1-cl((t-dur+200)/200,0,1)),g=Math.min(1,.55+t/900);if(a<=.02)return;
 glow(bx,by,R*(1.7+.2*sin(t*.08)),W[2],.45*a);glow(bx,by,R*.85,W[4],.45*a);
 for(let j=0;j<2;j++){const q=(t*.0014+j/2)%1;rgA(fq(q)*a,bx,yb,R*(.7+2.7*q)*g,Math.max(1.2,R*.18*(1-q*.6)),W[3],.8,.36);}
 for(let j=0;j<3;j++){const v=t*.0026+j/3,q=v%1,c=Math.floor(v);crown(bx,by+R*.4,R*g,q,{n:P.thin?6:9,H:.8+.4*hz(c+j),sp:1.5,w:.24,sd:c*7+j*31,a:.92*a,cs});}
 for(let i=0;i<(P.thin?12:26);i++){const v=t*.0034+hz(i+3),q=v%1,z=i*5+Math.floor(v)*3,an=B0+(hz(z)-.5)*2.7,d=R*(.35+1.9*q)*(.6+.5*hz(z+1)),x=bx+cos(an)*d,y=by+sin(an)*d*.85+R*1.5*q*q-R*.5*q;P.ga(a*Math.pow(1-q,.7));P.line(x-cos(an)*R*.16,y-sin(an)*R*.12,x,y,W[3],1);P.disc(x,y,Math.max(1,R*(.06+.1*hz(z+2))),i%3?W[4]:W[3]);}P.ga(1);
 foam(bx,by+R*.3,R*.9*g,P.thin?8:14,R*.24,[W[2],W[3],W[4]],.75*a,t*1.4,.5);foam(bx,yb,R*1.35*g,P.thin?10:18,R*.2,[W[3],W[4],W[4]],.85*a,t);});};
/* 물 마무리: 부드러운 물기둥이 솟았다가 가라앉고, 앞뒤로 물이 왕관처럼 튀었다가 동그란 물결을 남겨요 */
const wEnd=(bx,by,yb,R,W,t0,H0)=>add(t0,1100,(k,p)=>{const kt=p.age,e=ez.out(cl(kt/520,0,1)),al=k>.62?(1-k)/.38:1,q=cl(kt/920,0,1),q2=cl((kt-140)/840,0,1),cs=[W[2],W[3],W[4]];
 glow(bx,by,R*(1.6+2.6*e),W[1],.5*al);glow(bx,by,R*(1+1.6*e),W[2],.5*al);if(kt<260)glow(bx,by,R*(1+2*e),W[4],.9*(1-kt/260));
 for(let j=0;j<3;j++){const v=cl((kt-j*130)/820,0,1);if(v<=0||v>=1)continue;rgA(fq(v),bx,yb,R*(.7+(3.3+j*.8)*ez.out(v)),Math.max(1.2,R*.2*(1-v)),j===1?W[4]:W[3],.85,.36);}P.ga(1);
 crown(bx,yb,R,q,{n:16,H:2.7,sp:2.9,w:.2,sd:3,cs,half:-1});
 const H=R*H0*Math.pow(Math.sin(Math.min(1,kt/900)*PI),.8),w=R*(1.15-.25*k);if(H>2){spout(bx,yb,H,w*1.5,w*.5,W[1],.5*al,kt,.05);spout(bx,yb,H*.93,w*1.05,w*.34,W[2],.7*al,kt+90,.06);spout(bx,yb-R*.05,H*.86,w*.55,w*.17,W[3],.85*al,kt+180,.07);foam(bx,yb,w*1.5,P.thin?10:18,R*.15,[W[4],W[3]],.75*al,kt);}
 crown(bx,yb,R,q,{n:16,H:2.7,sp:2.9,w:.2,sd:3,cs,half:1});crown(bx,yb,R,q2,{n:9,H:1.7,sp:3.9,w:.14,sd:31,a:.85,cs});
 for(let i=0;i<(P.thin?12:24);i++){const an=hz(i+1)*TAU,v=cl(kt/(640+320*hz(i+7)),0,1);if(v>=1)continue;const d=R*(.4+3.6*hz(i+4)*v);P.ga(al);P.disc(bx+cos(an)*d,yb+sin(an)*d*.36-4*R*(1.4+2.6*hz(i+9))*v*(1-v),Math.max(1,R*(.06+.07*hz(i+2))),i%2?W[3]:W[4]);}P.ga(1);});
// 물 왕관: 튀어 오른 물줄기가 포물선으로 휘어 땅에 떨어져요. q 0→1, half -1 뒤쪽만 / 1 앞쪽만 / 0 전부
const crown=(x,yb,R,q,o)=>{const n0=o.n||14,n=P.thin?Math.ceil(n0*.6):n0,sd=o.sd||0,a=o.a==null?1:o.a,cs=o.cs,hf=o.half||0;if(q<=0||q>=1)return;
 for(let i=0;i<n;i++){const an=(i+.8*(hz(i+sd)-.5))/n*TAU,bk=sin(an)<0;if(hf&&(hf<0)!==bk)continue;const v=q*(1.12+.25*hz(i+sd+8)),t1=Math.min(1,v),t0=cl(v-.42,0,1);if(t0>=.98)continue;
  const sp=R*(o.sp||2.2)*(.7+.55*hz(i+sd+3)),H=R*(o.H||2)*(.65+.6*hz(i+sd+6)),pts=[];for(let j=0;j<=8;j++){const t=lerp(t0,t1,j/8);pts.push([x+cos(an)*(R*.35+sp*t),yb+sin(an)*(R*.12+sp*t*.36)-4*H*t*(1-t)]);}
  const w=R*(o.w||.15)*(1-q*.45),al=a*(bk?.6:.9)*(1-cl((v-(o.f||.85))/(o.f?.38:.45),0,1));rib(pts,u=>w*(.35+.65*u)*Math.sqrt(Math.max(0,1-Math.pow(u,6)))+.3,cs[0],al*.8);rib(pts,u=>w*.45*(.2+.8*u)*(u>.97?.4:1)+.25,cs[1],al);
  if(t1<1){const e=pts[8];P.ga(al);P.disc(e[0],e[1],Math.max(.8,w*.62),cs[2]);P.ga(1);}}};
// 불꽃 혀: 밑동은 둥글고 끝은 가늘게 흔들리며 타올라요. (dx,dy)=타오르는 쪽, cs=[바깥,가운데,속]
const lick=(x,y,dx,dy,h,w,t,sd,cs,al)=>{h*=.84+.16*sin(t*.019+sd*2.3)+.08*sin(t*.043+sd*1.3);if(h<2)return;const n=P.thin?7:11,ph=t*.014+sd*1.7;
 for(let L=0;L<cs.length;L++){const m=[1,.6,.3][L],H=h*[1,.8,.52][L],pts=[];for(let i=0;i<=n;i++){const v=i/n,V=v*H/h,s=w*(1.5*V*sin(V*5.2-ph)+.7*V*V*sin(V*9.5-ph*1.7+sd));pts.push([x+dx*H*v-dy*s,y+dy*H*v+dx*s]);}
  rib(pts,u=>w*m*(u<.3?Math.sqrt(Math.max(0,1-Math.pow(1-u/.3,2))):Math.pow(1-(u-.3)/.7,1.15))+.2,cs[L],al*[.6,.7,.85][L]);}};
// 휘어진 깃털(불꽃 날개·바람 날개용): an 방향으로 나가며 curl 만큼 휘어요
const plume=(x,y,an,curl,len,w,c1,c2,al)=>{const pts=[[x,y]],n=9;let X=x,Y=y;for(let i=1;i<=n;i++){const a=an+curl*i/n;X+=cos(a)*len/n;Y+=sin(a)*len/n;pts.push([X,Y]);}rib(pts,u=>w*Math.pow(Math.sin(Math.min(1,u*.92+.08)*PI),.7)+.25,c1,al*.7);if(c2)rib(pts,u=>w*.42*Math.sin(u*PI)+.25,c2,al*.85);};
/* 타격 멈춤: 섬광이 다 퍼진 순간에 짧게 한 번 (맞는 소리와 그림이 어긋나지 않게 명중 뒤에만 써요) */
const stop1=(ms,at)=>setTimeout(()=>F0.hold(ms),at);
/* 선생님이 '고치기 전' 모습으로 고르신 기술(악몽의 발톱 · 물의파동 · 문포스 · 전설이 쓰는 스톤에지)이 쓰는 그때 도구예요.
   멈칫 · 번쩍임 · 고리 · 불똥이 고르신 영상과 똑같이 나오게 그대로 두었어요. 다른 기술은 모두 위의 지금 도구를 써요 */
const NOW={setTimeout,F,ring,sparks},THEN=(debris=>{
const setTimeout=(f,ms)=>window.setTimeout(f,ms),F=Object.assign({},F0,{debris:debris,
 flash(col){if(typeof CLASS_RAID!=='undefined'&&CLASS_RAID.isActive&&CLASS_RAID.isActive())return;F0.add(0,180,0,0,(P_,p,k)=>{if(k<.34)P.fill(col,.32);else if(k<.67)P.fill(col,.3,true);});}});
function ring(x,y,R,col,delay,dur,th,r0){r0=r0||0;add(delay,dur||420,(k)=>{const r=R*(r0+(1-r0)*ez.out(k));P.ga(1-k*.6);P.ringGlow(x,y,r,Math.max(2,R*.1*(1-k)),col,.8,1);P.ring(x,y,Math.max(2,r),k<.3?'#ffffff':col,th||1,k>.5);P.ga(1);});}
function sparks(x,y,n,cols,sp,dur,up){F.debris(x*F.S(),y*F.S(),{n,cols,sp:sp||200,g:up?-40:300,dur:dur||620,sz:2,up:!!up,draw:(a,b,s,c,k)=>F.spark4(a,b,s>=2?2:1,c,'#ffffff')});}
function embers(x,y,n,cols,dur){F.debris(x*F.S(),y*F.S(),{n,cols,sp:90,g:-70,dur:dur||900,sz:2,up:true,sx:12,stagger:18,draw:(a,b,s,c,k)=>{P.ga(1-k);P.rect(a,b,s,s,c);P.ga(1);}});}
const flare=(x,y,r,col,a,rot)=>{rot=rot||0;glow(x,y,r*.9,col,.6*a);for(let i=0;i<4;i++)P.ray(x,y,rot+i*PI/2,r*(i%2?1.5:2.4),Math.max(1,r*.09),i%2?col:'#ffffff',a);P.disc(x,y,Math.max(1,r*.18*a),'#ffffff');};
const stop1=(ms,at)=>setTimeout(()=>F.hold(ms),at);
return{setTimeout,F,ring,sparks,embers,flare,stop1};})(F.debris);
/* 밑동 물거품: 물기둥이 선 자리를 빙 둘러 보글보글 */
const foam=(x,yb,rx,n,r,cols,al,t,sd)=>{P.ga(al);for(let i=0;i<n;i++){const an=(i+.9*hz(i+11))/n*TAU+(sd||0),b=1+.25*sin(t*.012+i*2.1),d=rx*(.74+.38*hz(i+3));P.disc(x+cos(an)*d,yb+sin(an)*d*.3-r*.3*b,Math.max(.8,r*(.35+.85*hz(i*3+7))*b),cols[i%cols.length]);}P.ga(1);};
/* 빛기둥: 위에서 내려온 빛이 바닥에서 둥글게 번지며 옅어져요 (옆도 부드럽게 옅어져서 네모로 잘려 보이지 않아요). 한 번 구워 두고 찍어요 */
const LCOL_CH=new Map();
const lightCol=(w,h,c1,c2)=>{w=Math.max(4,Math.round(w));h=Math.max(8,Math.round(h));const key=w+'|'+h+'|'+c1+'|'+c2;let s=LCOL_CH.get(key);if(s)return s;if(LCOL_CH.size>12)LCOL_CH.clear();const D=w*2+1,ry=w*.42,H=Math.ceil(h+ry)+1,rgb=q=>[parseInt(q.slice(1,3),16),parseInt(q.slice(3,5),16),parseInt(q.slice(5,7),16)],A=rgb(c1),B=rgb(c2);
 const cv=document.createElement('canvas');cv.width=D;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(D,H),px=im.data;
 for(let y=0;y<H;y++){const v=y/h,hw=w*(.62+.38*Math.pow(Math.min(1,v),2.2)),dn=y>h?(y-h)/ry:0,top=Math.min(1,v/.16),tp=top*top*(3-2*top);
  for(let x=0;x<D;x++){const u=Math.abs(x-w)/hw,d=Math.sqrt(u*u+dn*dn);if(d>=1)continue;const e=Math.pow(1-d*d,1.7),core=Math.pow(Math.max(0,1-d*2.1),1.5),al=Math.min(1,e*.62+core*.5)*tp,i=(y*D+x)*4;px[i]=A[0]+(B[0]-A[0])*core;px[i+1]=A[1]+(B[1]-A[1])*core;px[i+2]=A[2]+(B[2]-A[2])*core;px[i+3]=al*255;}}
 g.putImageData(im,0,0);s={cv,ox:w,oy:h};LCOL_CH.set(key,s);return s;};
// 빛기둥 세우기: q 0→1 동안 밑동에서 솟았다가(굵기·높이가 함께 자라요) 가늘어지며 꺼져요
const lightUp=(s,x,yb,q,a)=>{if(a<=.01)return;const up=ez.out(Math.min(1,q*3.2)),sc=(.3+.7*up)*(1-.45*Math.max(0,q-.35)/.65);P.blend('lighter');P.blit(s.cv,x,yb,{a,sc,ox:s.ox,oy:s.oy});P.blend();};
/* ── 작고 부드러운 그림 도구: 진한 테두리 없이 속이 비치는 면과 가는 빛으로만 그려요 ── */
// 반투명 방울 하나. cs=[몸, 밝은 쪽, 테 빛, 몸 진하기]
const BUBS=new Map();
const bub=(x,y,r,cs,a)=>{if(r<.7||a<=.02)return;const q=Math.max(1.5,Math.round(r*2)/2),key=q+cs[0]+cs[2]+cs[3];let s=BUBS.get(key);if(!s){if(BUBS.size>140)BUBS.clear();const c=Math.ceil(q)+1.5,D=c*2;
 s={c,cv:bake(D,D,B=>{const g=B.g;B.ga(cs[3]);B.disc(c,c,q,cs[0]);B.ga(cs[3]*.75);B.disc(c-q*.1,c-q*.12,q*.8,cs[1]);B.ga(.3);B.disc(c-q*.24,c-q*.28,q*.46,cs[2]);g.strokeStyle=cs[2];g.lineWidth=1;g.globalAlpha=.55;g.beginPath();g.arc(c,c,Math.max(.6,q-.5),.25,1.9);g.stroke();if(q>=2.5){B.ga(.9);B.rect(c-q*.52,c-q*.56,q>=6?2:1,1,'#ffffff');}})};BUBS.set(key,s);}
 P.blit(s.cv,x,y,{a,ox:s.c,oy:s.c});};
// 납작한 타원 면
const ellF=(x,y,rx,ry,col,a)=>{if(a<=.02||rx<.6)return;const n=P.thin?12:20,o=[];for(let i=0;i<n;i++){const an=i/n*TAU;o.push([x+cos(an)*rx,y+sin(an)*ry]);}P.ga(a);P.poly(o,col);P.ga(1);};
// 찰랑이는 웅덩이: 가장자리가 둥글게 일렁이고 속이 비쳐요. cs=[가장자리, 속, 윤기]
const pud=(x,y,rx,ry,t,sd,cs,a)=>{if(rx<1||a<=.02)return;const n=P.thin?16:26,sh=(m,w,dx,dy)=>{const o=[];for(let i=0;i<n;i++){const an=i/n*TAU,q=m*(1+w*(.075*sin(an*3+sd+t*.0035)+.05*sin(an*5-t*.0046+sd*2)));o.push([x+cos(an)*rx*q+rx*dx,y+sin(an)*ry*q+ry*dy]);}return o;};
 P.ga(.5*a);P.poly(sh(1,1,0,0),cs[0]);P.ga(.5*a);P.poly(sh(.8,1.2,0,-.04),cs[1]);P.ga(.32*a);P.poly(sh(.42,1.6,-.18,-.2),cs[2]);P.ga(1);};
// 길을 따라 흐르는 꼬리 띠: 뒤쪽은 가늘고 옅게, 앞쪽은 둥글게. lay=[[굵기 비율,색,진하기,시작(0~1)],…]
const tailR=(f,u0,u1,w,lay,a)=>{if(u1-u0<.004)return;const n=P.thin?10:18;for(const[m,col,al,s]of lay){const pts=[],v0=lerp(u0,u1,s||0);for(let i=0;i<=n;i++)pts.push(f(lerp(v0,u1,i/n)));rib(pts,u=>w*m*Math.pow(u,.75)*capR(u)+.2,col,al*a);}};
/* 가는 칼자국: 휘어진 초승달 모양으로 빠르게 그어졌다가 가늘어지며 사라져요. an 방향 · L 길이 · b 휘는 정도 · w 반폭 · q 그어진 정도 0→1 · a 진하기 · cs=[번짐,몸,속] */
const cut=(x,y,an,L,b,w,q,a,cs)=>{if(q<=0||a<=.02)return;const n=P.thin?9:15,ux=cos(an),uy=sin(an),pts=[];for(let i=0;i<=n;i++){const v=i/n*q,s=(v-.5)*L,o=b*L*(1-(2*v-1)*(2*v-1));pts.push([x+ux*s-uy*o,y+uy*s+ux*o]);}
 const W=u=>{const v=u*q;return Math.pow(Math.max(0,Math.sin(PI*v)),.8)*Math.min(1,(q-v)/.1+(q>=1?1:0));};
 rib(pts,u=>w*2.1*W(u)+.2,cs[0],.32*a);rib(pts,u=>w*W(u)+.2,cs[1],.8*a);rib(pts,u=>w*.42*W(u)+.15,cs[2],.95*a);};
// 불꽃 하나: 밑동은 둥글고 허리가 통통하며 끝만 살랑거려요. cs=[바깥,가운데,속]
const flm=(x,yb,h,w,t,sd,cs,a)=>{h*=.86+.14*sin(t*.017+sd*2.1)+.07*sin(t*.041+sd);if(h<2||a<=.02)return;const n=P.thin?7:11,ph=t*.012+sd*1.9;
 for(let L=0;L<3;L++){const H=h*[1,.72,.44][L],W=w*[1,.62,.32][L],pts=[];for(let i=0;i<=n;i++){const v=i/n;pts.push([x+w*.8*Math.pow(v*H/h,1.6)*sin(v*3.1-ph),yb-H*v-(L?w*.12*L:0)]);}
  rib(pts,u=>W*(u<.24?Math.sqrt(Math.max(0,1-Math.pow(1-u/.24,2))):Math.pow(Math.max(0,1-(u-.24)/.76),.85))+.15,cs[L],a*[.62,.8,.95][L]);}};
// 나란히 타오르는 불길: 가운데는 높고 바깥은 낮게, 위로 작은 불씨가 날려요. rx=퍼진 반폭 · h=높이 · n=불꽃 수
const blaze=(x,yb,rx,h,n,t,sd,cs,a)=>{if(h<2||a<=.02)return;const L=[];for(let i=0;i<n;i++){const q=n>1?(i/(n-1))*2-1:0;L.push([q,i,(i%2?-1:1)]);}L.sort((u,v)=>u[2]-v[2]);
 for(const[q,i,s]of L)flm(x+q*rx,yb+(1-q*q)*rx*.12*s-Math.abs(q)*rx*.04,h*(1-.45*q*q)*(s>0?.8:1)*(.84+.28*hz(i*2.7+sd)),Math.max(1.2,rx/n*1.35*(1-.25*Math.abs(q))),t,sd+i*1.3,cs,a);
 const m=P.thin?3:6;for(let i=0;i<m;i++){const u=(t*.0011+hz(i*3+sd))%1;P.ga(a*(1-u)*.9);P.rect(x+(hz(i+sd+5)-.5)*rx*1.9+sin(u*6+i)*rx*.12,yb-h*(.5+.9*u),i%3?1:2,i%3?1:2,cs[u<.5?1:0]);}P.ga(1);};
// 작은 돌 조각: 테두리 없이 어두운 면과 밝은 면 두 가지로만
const chunk=(x,y,r,rot,c1,c2,al)=>{r=Math.max(1,r);P.ga(al);if(r<1.6){P.disc(x,y,r,c1);P.ga(1);return;}const cs=cos(rot),sn=sin(rot),o=[],f=[];for(let i=0;i<7;i++){const a=i/7*TAU,d=r*(.8+.36*hz(i*1.37+3)),u=cos(a)*d,v=sin(a)*d;o.push([x+u*cs-v*sn,y+u*sn+v*cs]);if(i<4)f.push([x+(u*.62-.1*r)*cs-(v*.62-.1*r)*sn,y+(u*.62-.1*r)*sn+(v*.62-.1*r)*cs]);}P.poly(o,c1);P.poly(f,c2);P.ga(1);};
// 한 번 구워 두고 쓰는 작은 그림 창고
const SMALL=new Map();
const small=(key,w,h,fn)=>{let s=SMALL.get(key);if(s)return s;if(SMALL.size>170)SMALL.clear();s=bake(w,h,fn);SMALL.set(key,s);return s;};
// 사슬: 길(pts)을 따라 고리를 하나씩 번갈아 엮어요. s=고리 크기 · off=흘러가는 정도. cs=[몸, 밝은 테]
const chn=(pts,s,cs,a,off)=>{if(pts.length<2||a<=.02)return;s=Math.max(3,Math.round(s));const w=Math.round(s*1.5)+2,h=s+2,A=small('ca'+s+cs[0],w,h,B=>{const g=B.g;for(const[lw,c,al,d]of[[2,cs[0],1,0],[1,cs[1],.9,-.4]]){g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.ellipse(w/2,h/2+d,s*.68,s*.36,0,0,TAU);g.stroke();}}),
  E=small('cb'+s+cs[0],w,h,B=>{B.ga(1);B.line(w/2-s*.42,h/2,w/2+s*.42,h/2,cs[0],2);B.line(w/2-s*.36,h/2-.5,w/2+s*.36,h/2-.5,cs[1],1);});
 const st=s*.98;let need=((off||0)%2)*st,i=1,n=0,px=pts[0][0],py=pts[0][1],acc=0;need=need<0?need+2*st:need;for(;i<pts.length&&n<90;){const dx=pts[i][0]-px,dy=pts[i][1]-py,l=Math.hypot(dx,dy);if(acc+l>=need){const u=(need-acc)/(l||1);px+=dx*u;py+=dy*u;acc=need;need+=st;P.blit(n&1?E:A,px,py,{a,rot:Math.atan2(dy,dx),ox:w/2,oy:h/2});n++;}else{acc+=l;px=pts[i][0];py=pts[i][1];i++;}}};
// 손으로 찍은 도트 그림: 글자 한 자가 한 칸. pal={글자:색}
const pix=(key,rows,pal)=>small('px'+key,rows[0].length,rows.length,B=>{B.ga(1);rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=pal[r[x]];if(c)B.rect(x,y,1,1,c);}});});
// 곱은옥: 통통한 머리에 구멍이 하나, 꼬리가 휘어 내려와요
const MAGA=['....rrrrrr....','..rroooooorr..','.rowwoooooosr.','.rwwooooooosr.','rowoohhooooosr','roooohhooooosr','rooooooooooosr','.roooooooooosr','..rroooooooosr','....rrrroooosr','.......roooosr','.......rooosr.','.....rrooosr..','...rroooosr...','...rrrrrrr....'];
const maga=(x,y,r,rot,a)=>P.blit(pix('mg',MAGA,{r:'#a9483a',o:'#e4735c',s:'#cd5c47',w:'#ffc3a6',h:'#ffe6cc'}),x,y,{a,rot,sc:r/6.4,ox:7,oy:7.5});
// 불씨를 품은 돌 공: 갈색 겉면에 달아오른 이음매. hot 0→1
const pyrB=(x,y,r,rot,hot,a)=>{r=Math.max(4,Math.round(r));const n=r*2+1,mk1=h=>small('pb'+r+h,n,n,B=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++){const dx=i-r,dy=j-r,d=Math.hypot(dx,dy);if(d>r+.2)continue;const an=Math.atan2(dy,dx)+PI/2,s5=((an/TAU*5%1)+1)%1,pd=r*.46*Math.cos(PI/5)/Math.cos((s5-.5)*TAU/5),sp=Math.min(s5,1-s5)*TAU/5*d,seam=Math.abs(d-pd)<.62||(d>pd&&sp<.62);let col;if(seam)col=h?(d<r*.75?'#ffe08c':'#ffac54'):'#6b4a33';else if(d>r-.7)col=h?'#8a4a2e':'#7a5638';else{const v=(-dx-dy*1.2)/r;col=v>.75?'#c98d5e':v>-.1?'#a96f46':'#8f5a39';}B.rect(i,j,1,1,col);}});
 P.blit(mk1(hot>.5?1:0),x,y,{a,rot,ox:r+.5,oy:r+.5});};
// 수호신의 나무망치(금테·초록 보석·덩굴. 똑바로 옆에서 본 모습이라 때리는 끝이 반듯해요) · 재앙의 그릇(눈이 타오르는 옛 청동솥). 글자 한 자가 도트 한 칸이에요
const HAMMER=[['.........................................................','........................................aa...............','.......................................bcd...............','......................................bacda..............','................................aaaaaabacddaaddddb.......','...............................bacddddaacddadddccb.......','.....eeeee......................bccdddaacddaddcaabeee....','....eoqqoue.....................baaccdbacddaccaaboqque...','...eoqjjqgeehhhi.................baaacbacddcaaaabqjjoue..','...eqjjjjgoolmmneeeeeeeeeeeeeeeeebbaaaabcdaaaaabgjjjqoe..','...eqjjjqgjjlmlmoooojjjjjjjjooooooobbabbpabbbbbjgqjjqoe..','...eqjjjjgjqlmmnooooooqqqqqqqqqqjjjjjoodpalmmnqjgjjjqoe..','...eqqqjjgqqlmmnqqqjjjjoooqqqqqqooojjjjdpalmmnqqgjjqooe..','...eqjjqqgqjllmnqqqqqqqqjllmmmmmnoooojjdpallmnjqgqqjqoe..','...eojjjjgqqhninjooooooolmnthhtnnnojqqqdpahninqqgjjjque..','...eoqqqqgoolmmnoqqquuulnhiivwiitnnoooodpalaaaaagqqqouf..','...eoooqqgqqlmmnuuuuuulnhivvvwwwitntquudpaaddppbgqqouuf..','...eoqqqogqomnntqqqqqmmhivvvvwwwxhttiqqdpadppaaqgoqqouf..','...eoqqqqgoomnntooooomniwwvzwwvxxxtnhoodpapaaabogqqqouf..','...eoooooeoommntoomoumtiwwzvwwwwxxtnhoodpabbbbooeooouuf..','...euooooeuumlmtunnnnntwwwwwwwxxxxxnhnndpamlmtuueooougf..','...euuuooeoohnihuttttntxxxwwwxxxAAAnhtdpaahnihooeoouggf..','...euuuuueggntthgghggntixxwwxxxxAAmnhudpauntthggeuuuggf..','...fuuuooeuuntthuuuuunntxxxxxxAvAAmnigdpagntthuueoouggf..','...fguuuueggntthggggghnthxAAABBBBlmhigdpagntthggeuuugef..','...fguuuufeethhieeeefftnntAAABBBlmtiggdpagthhieefuuugef..','...fggguufggtmhieeefggfhtnnmABllmtieeedpaetmhiggfuugeef..','...fgggggfeetlmieefgffefhtnnmmnnhiffffdpafhlmieefgggeef..','...feggggfeehniifffeeeeffiihhhiiieeeeedpaehaaieefgggeef..','...feegggffehiiiffffffffffffffffffffffdpaadddaaffgggeef..','...feeeegfeehiiiffeeeeeefffffeeeeeefffdpappdddaefgeeeef..','...feeeeefffhiiiffffffeeeeffffffffffaaadpbaappdafeeeeef..','...feeeeefffhiiifffffffnnnnnntthhiiaddpppbbaaapaaeeeeef..','...feeeeefffiiii.......hnnnnntthhiiadppbpabbbbbbfeeeeef..','....feeeef.............hnnnnntthhiappaab.....i..feeeef...','.....fffff.............iitttthhddiaaaab.........fffff....','.........................eoouggpdaddddpb.................','.........................eoogggeadddppab.................','.........................eoouggeadppaab..................','.........................eoouggeppaaabb..................','...................aaaaa.duougeebbaabb...................','..................bpddddadauuggef........................','..................bappdddaddugeff........................','...................baappdapdaueef........................','....................baaappopaueff........................','....................bbaabboouueff........................','........................hnnnntthii.......................','........................hnnnntthii.......................','........................iittthhiii.......................','..........................CDDCEE.........................','..........................CDEEEE.........................','..........................CEDCEE.........................','..........................CDDCEE.........................','..........................CDDCEE.........................','..........................CDEEEE.........................','..........................CEDCEE.........................','..........................CDDCCE.........................','.........................CDDDCEEE........................','.........................CDDEECEE........................','.........................CDEDCCEE........................','.........................CEDDCCEE........................','.........................CDDDCEEE........................','.........................CDDEECEE........................','........................hnnnntthii.......................','........................hnnnntthii.......................','........................itttthhiii.......................','.........................hllmmnti........................','........................hmmmmnnthi.......................','........................hmmnntthii.......................','........................inntthhiii.......................','.........................hhhhiiii........................','.........................iiiiiiii........................','...........................iiii..........................','.........................................................'],
 {a:'#358a3a',b:'#24602e',c:'#c6f294',d:'#8ad75e',e:'#6b4226',f:'#4a2c1a',g:'#8a5a32',h:'#9a6a1c',i:'#6b4412',j:'#f6dba0',l:'#fffbe0',m:'#ffe98e',n:'#f0c650',o:'#c79556',p:'#56b248',q:'#e3b875',t:'#cf9a2e',u:'#a97641',v:'#c4ffd4',w:'#6be394',x:'#2bbf6c',z:'#ffffff',A:'#148a52',B:'#0c5a3a',C:'#6a3826',D:'#8c4f33',E:'#43241a'}];
const DING=[['..............................................................','..............................................................','...........aaaaaaaaab....................aaaaaaaaab...........','...........accccccccb....................accccccccb...........','...........addbbbbddb....................addbbbbddb...........','...........acb....aeb....................acb....aeb...........','...........acb....aeb....................acb....aeb...........','...........acb....aeb....................acb....aeb...........','...........acb....aeb....................acb....aeb...........','...........acb....aeb....................acb....aeb...........','...........acb....aeb....................acb....aeb...........','...........acb....aeb....................acb....aeb...........','...........acb....aeb.aaaaaaaaaaaaaaaaab.acb....aeb...........','...........acdaaaaeeeaeeeeeeeeeeeeeeeeddadddaaaaceb...........','..........aeeeeeeffffffffffffffffffffffffffffddddddb..........','........aaeeffffffffffffffffffffffffffffffffffffffddab........','.......aeeffffffffffffffffffffffffffffffffffffffffffddb.......','......aggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccb......','......acggggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccbb......','......bcccgggiiiiiiijjjjjjjjjjjjjjjjjjjjjjccccccccccbbbb......','.......bcccccciiiiiiiiiiiiiiigggggggggggggccccccbbbbbbb.......','........bbcccccccccccciiiiiiigggggggggggdddaaaaabbbbbb........','..........bdddccccccccccccccceeeeeeeeddddddaaaaabbbb..........','...........aeeddddddddccccccceeeeeeeedddbbbbbbbbbbb...........','...........aggggggggggdddddddaaaaaaaabbbeddddaaabbb...........','...........aiiiiiiiiiiiiiiggggggggcccccceeeeddddaab...........','..........aggkkkkiiigggggggggggccccccceeeeedddlllabb..........','..........aggkgggkgkkkkkgmmmmmccmmmmmemmllldllaalbbb..........','.......ab.aggkgkgkgkgggkgmgccmccmccememeedldlalalbbbab........','......accagggkgkkkgkgkgkgmgmcmccmcmememeldldlalalbbbeeb.......','......bddcgggkgggkgkgkkkgmgmmmccmmmememmldldllaalbbbaab.......','.......adcgggnnggggkgggggmcccccccceemeeeddlddaakkbbbab........','.......agcggnnnnnnnngggggccccccccceeeeeeddkkkkkkkkbbeb........','......acccccnnnnnnnnnnnccccccaieaeeeeeekkkkkkkkkkkbbeeb.......','......bddcccnlllllllnnnnnccccaieaeeeekkkkkoooooookbbaab.......','.......adeecnnncccccllnnnneeeaieaeddkkkkooaaabbkkkbbab........','.......agbeellleeeeeeellnnnneaieadkkkkooaaabbbbooobbeb........','......acb.adeeeeeeppqqqpplnndaieadkkoppqqqppbbbbbbbbeeb.......','......bdb.bddcgggcprstttqplndaieaakopqtttsrpddabbbbbaab.......','.......bb..aacgggcprstuusqplaaieaaopqsuutsrpdaabbbb.bb........','..........agacgggccprtutsqpaaaieaaapqstutrpedaabbeb...........','.........accbbgkkkcepqrrqpaaaaieaaaapqrrqpeemmmbbeeb..........','.........bdb..akgkkedapppaaaaaieaaaaapppccemmamb.aab..........','..........bbolgkgckedabaaaaaaageaaaaaaaeccemdamblbb...........','.............okggkkedabaaaaaaageaaaaaaaeccemmabmo.............','..............lkkkeedbbaaaaaaageaaaaaaaecceemmmo..............','..............aggceedbkkkkkkaageaammmmmmccceddab..............','..............agccedabooboeekageamaaobooccceddab..............','..............agccedab....biiiigggcb....acceedab..............','..............agccedab.....aeedabbb.....acceedab..............','.............aiiggcedb.....aeedabbb.....aggccedab.............','.............aiiggcedb.....acceddab.....bggccedab.............','.............aeeddabb......bcceddab......adaabbbb.............','.............aggcedab.......aabbbb.......accedabb.............','.............aggcedab.......aedabb.......bccedabb.............','.............agccedb........aedabb........aceedbb.............','.............agccedb........aedabb........aceedab.............','............aggccedab......aeddaabb......acceedabb............','...........aggcceedab......bbbbbbbb......bcceeddabb...........','...........aggcceedb......................acceedabb...........','...........abbgbbgbb......................abbcbbcbb...........','...........b..b..b........................b..b..b.............','..............................................................'],
 {a:'#5c3a1c',b:'#3b2413',c:'#cf9b50',d:'#83562a',e:'#a9763a',f:'#1c120c',g:'#eec67c',h:'#2c1b11',i:'#fdeab8',j:'#46290f',k:'#66a890',l:'#2f6152',m:'#46846f',n:'#95ccb2',o:'#1f4238',p:'#26160c',q:'#a3340e',r:'#ea6a1c',s:'#ffb23c',t:'#ffe88e',u:'#fffdf0'}];
// 솥에 새긴 무늬만 따로 (빛날 때 겹쳐 찍어요)
const DINGL=['..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','.............pppp.............................................','.............p...p.ppppp.ppppp..ppppp.pp......................','.............p.p.p.p...p.p...p..p...p.p.......................','.............p.ppp.p.p.p.p.p.p..p.p.p.p.......................','.............p...p.p.ppp.p.ppp..ppp.p.pp......................','.............pp....p.....p..........p..........pp.............','............pppppppp......................pppppppp............','............ppppppppppp................ppppppppppp............','............p.......ppppp............ppppp.......p............','............ppp.......pppp..........pppp.......ppp............','........................pppp......pppp........................','....................eee...pp......pp...eee....................','...................eeeeee..p......p..eeeeee...................','...................eeeeeee..........eeeeeee...................','....................eeeeee..........eeeeee....................','...............ppp...eeee............eeee...ppp...............','...............p.pp........................pp.p...............','...............p..p........................p..p...............','..............p..pp........................pp..p..............','...............ppp..........................ppp...............','......................pppppp......pppppp......................','............................p....p............................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................','..............................................................'];
/* 좌우로 뒤집은 판 */
const pixM=(key,rows,pal)=>small('pm'+key,rows[0].length,rows.length,B=>{B.ga(1);rows.forEach((r,y)=>{const n=r.length;for(let x=0;x<n;x++){const c=pal[r[x]];if(c)B.rect(n-1-x,y,1,1,c);}});});
/* 승리의 V 문장 (금테에 달아오른 주황 날, 꼭짓점에 노란 보석) */
const VEE=[['.............................................................','.............................................................','.a.........................................................a.','..ba.....................................................ba..','..acbba...............................................bbbca..','...baacba...........................................bbcaaa...','...addaaca.........................................bcaadda...','....bdeaafbbbba...............................bbbbbfaaeda....','....bddeaacgaaca.............................bcaagcaaedda....','....abdeeaaaahaaa...........................baahaaaaeedba....','.....bddeeiihhhafa.........................bfahhhiieedda.....','.....abdeeeihhhhafa.......................bfahhhhieeedba.....','......bddeeiihhhaba.......................bbahhhiieedda......','......abdeeeihhhhbda.....................bdbhhhhieeedba......','.......bddeeiihhhbba.....................bbbhhhiieedda.......','.......abdeeeihhhhba.....................bbhhhhieeedba.......','........bddeeiihhhbba...................bbbhhhiieedda........','........abdeeeihhhhba...................bbhhhhieeedba........','.........addeeeihhhbba.................bbbhhhieeedda.........','..........bdeeeiihhhba.................bbhhhiieeeda..........','..........addjjjieeebba...............bbbeeeijjjdda..........','...........bdjjjiieeebfa.............bfbeeeiijjjda...........','...........abdjjjieeebba.............bbbeeeijjjdba...........','............bdjjjiieeeafa...........bfaeeeiijjjda............','............abfjjjieeeaaa...........baaeeeijjjfba............','.............bffjjiieeeaaa.........baaeeeiijjffa.............','.............abfjjjieeeeafa.......bfaeeeeijjjfba.............','..............bffjjjieeeaafa.....bfaaeeeijjjffa..............','..............abfjjjiieeeaaa.....baaeeeiijjjfba..............','...............affjjjieeeeaaa...baaeeeeijjjffa...............','................bfjjjiieeeeafa.bfaeeeeiijjjfa................','................aafjjjiieeeeafbfaeeeeiijjjfaa................','.................bffjjjieeeeaaaaaeeeeijjjffa.................','.................aafkkkiijjjjjcjjjjjiikkkfaa.................','..................affkkkiijjjcccjjjiikkkffa..................','...................bffkkkijjjclcjjjikkkffa...................','...................aafkkkiijcclccjiikkkfaa...................','....................affkkkiccmllcdikkkffa....................','.....................bffkkccmmlllddkkffa.....................','.....................aafkkcnnnlllldkkfaa.....................','......................affccnnnllllbbffa......................','.......................bffcllloooobffa.......................','.......................aafccllooobbfaa.......................','........................aafddloobbfaa........................','.........................affdloobffa.........................','..........................bffbobffa..........................','..........................aafbbbfaa..........................','...........................aafbfaa...........................','............................aafaa............................','.............................aaa.............................','..............................a..............................','.............................................................'],{a:'#8a4312',b:'#c4751c',c:'#ffeea6',d:'#eea732',e:'#f26c24',f:'#ffd25e',g:'#fffbe4',h:'#d5461a',i:'#fff0b6',j:'#ff9a3a',k:'#ffc664',l:'#ffd45c',m:'#ffffff',n:'#fff2b0',o:'#ff9a2e'}];
/* 말려 넘어가는 큰 물결 (오른쪽으로 넘어가요) */
const WAVE=[['................................................aa................','...........................................aa......aa.............','..................................aa...............aa.............','............................................aa..........aa........','........................................aaaaaaaa........aa........','...................................aaaaaaaaaaaaaa.......aa........','.............................aa.aaaaaaaaaaaaaaaaaaaaaaa...........','..........................aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.........','..........................aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.........','..........................aaaaabaaabbaaabbaabaaaaaaaaaaaaa........','.........................aaaabbcbbbcccbbbbcbbbbbaaaaaaaaaaaaa..aa.','........................aaaaaccbdddeefffffffdcccaaaaaaaaaaaaaa.aa.','......................aaaaaabbbcddeefffffddgffffdbbaaaaaaaaaaa....','.....................aaaaabbbccdeefffffddgfffdggfgccaaaaaaaaab....','.....................aaabbbccddeeffffddgfffdgfggdggaaaaaaaaaaa....','.....................abbbcfdddeeffffdgfffdggggdhgaaaaaaaaaaaaaa...','...................aaabccfddddeffffdgfffdgggdggaaaabbbaabaaaaaaaa.','..................aaaaaeefdddeffffdgfffdfggdggaaaacacabbcaaaaaaaa.','.................aaaaabefdddeffffdgfffdgggfggeaabbaaabccaabaaabb..','.................aaabbcfdddeffffdgfffdfggfggeeabc.aabc.abbcbbbaa..','................aaaaccbfddeeffffdfffdgggfgggee....bc..a.caaccaaaa.','...............aaabbbccdddeffffdgffdgggdhggee....aaa.aaaaaaaaaabb.','...............aaaacccdddeffffdgfffdgggfggfe......b..aabaabbaabbb.','...............aaabbfdddeefffdggffdgggdhggee.........abcaacbbbccc.','...............abbbcfdddeffffdgfffgfggfggfee............aabaccccc.','..............aabccfdddeffffdgfffdgggdhggfe..............cbbaacc..','.............aaabbfdddefffffggffdgfggdhggee...............bbbcc...','.............aabceddddeffffdgfffdgfgdggggee.................c.....','.............bbcefdddeffffdgfffdgfggdgggfee.......................','..............defdddefffffdgfffdgfggdhggfee.......................','...........aadefdddeeffffdgfffdggfgddhggfdd.......................','...........abbfdddeefffffdgfffdgffgdggggfdd.......................','..........abcfddddeedfffdgfffddgffgdggggfdd.......................','.........aaaefdddeeffffedgfffdggffgdggggffd.......................','.........aabfddddefdfffdgffffdgffgddgggggfd.......................','........abbcddddeefdffedgfffddgffgddgggggfdd......................','........aabfdddeefdfffefgfffddgffgddgggggfdd......................','........bbcddddeffdffeegffffdggffgddgggggffdd.....................','.........fddddeefddffedgffffdggffgddgggggffdd.....................','.........ddddeeffdfffefgffffdggfffgdggggggfhd.....................','........fddddeefddffeefgffffdggfffgddgggggffdd....................','........ddddeeffddffeeffffffdggfffgddghggggffdd.............aa....','aaa....dddddeefddfffedgfffffddgffgggdfhhggggfff............aaaaa..','aaaa..fddddeeeffffffddgfffffddgggggggfhhhggggfff..........aaaaaa..','aaaaaadddddeefffffffddggffffdddggggggffhhgggggfff.....aaaaabbbbb..','aaaaaaaadddeefffffffddgffffffddgggggggffhhggggggff...aaaaabbbbbb..','bbbbaaaaaaaaefffffffddggfffffddggggggggffhhhgggggffa.aaaaaac.c....','ccbbbbbbaaaaaaaaffffdddgffffggddgggggggaaffhhggggfaaabbbbbb.......','.....cccfaaaaaaaafafdddggaaagggdfhhggaaaaafffhaaaabbbbcccc........','.........bbbaaaaaaaaadaaaaaaaagaaaaaaaaaaaaafaaaaahffcc...........','..........bbbbbbbbbbbbbaaaaaaaaaaaaaabbbbaaaabbbbb................','...........cbbbbbccccfccbbbbbbbbaaaacccccbbbg..cc.................','...............c........cccccccccbbbbb....c.......................','.................................cccc.............................'],{a:'#ffffff',b:'#d6f3fb',c:'#a9dcf0',d:'#92d8f2',e:'#c4effa',f:'#62b8e4',g:'#3d92cf',h:'#2a6fb0'}];
const mixH=(a,b,q)=>{const f=(s,i)=>parseInt(s.slice(i,i+2),16);let o='#';for(const i of[1,3,5])o+=Math.round(f(a,i)+(f(b,i)-f(a,i))*q).toString(16).padStart(2,'0');return o;};
// 잎사귀 하나 (밝은 쪽·어두운 쪽 두 빛깔에 가는 잎맥). cs=[몸, 밝은 쪽, 잎맥]
const lf=(x,y,L,rot,cs,a)=>{L=Math.max(4,Math.round(L));if(a<=.02)return;const H=Math.ceil(L*.56)+2,c=H/2,s=small('lf'+L+cs[0],L+2,H,B=>{const w=u=>L*.25*Math.pow(Math.max(0,Math.sin(PI*Math.pow(u,.85))),.85),up=[],dn=[];for(let i=0;i<=10;i++){const u=i/10;up.push([1+u*L,c-w(u)]);dn.push([1+u*L,c+w(u)]);}B.ga(1);B.poly(up.concat(dn.slice().reverse()),cs[0]);B.poly(up.concat([[1+L,c],[1,c]]),cs[1]);if(L>6)B.line(2,c,L-1,c,cs[2],1);});P.blit(s,x,y,{a,rot,ox:(L+2)/2,oy:c});};
// 꽃잎 하나: 끝이 살짝 갈라진 둥근 꽃잎. cs=[몸, 밝은 쪽, 결]
const ptl=(x,y,L,rot,cs,a)=>{L=Math.max(4,Math.round(L));if(a<=.02)return;const H=Math.ceil(L*.8)+2,c=H/2,s=small('pt'+L+cs[0]+cs[1],L+2,H,B=>{const sh=m=>{const q=v=>1+L*(.08*(1-m)+v*(m+(1-m)*.5)),w=v=>L*v*m;return[[q(0),c],[q(.22),c-w(.21)],[q(.5),c-w(.36)],[q(.78),c-w(.35)],[q(1),c-w(.18)],[q(.86),c],[q(1),c+w(.18)],[q(.78),c+w(.35)],[q(.5),c+w(.36)],[q(.22),c+w(.21)]];};B.ga(1);B.poly(sh(1),cs[0]);B.poly(sh(.62),cs[1]);if(L>7){B.ga(.8);B.line(2,c,1+L*.5,c,cs[2],1);}});P.blit(s,x,y,{a,rot,ox:(L+2)/2,oy:c});};
// 휘감아 도는 가는 바람결 (기울어진 타원의 한 토막)
const swirl=(x,y,rx,ry,tl,a0,len,w,col,al)=>{if(al<=.02||rx<1)return;const n=P.thin?9:16,ct=cos(tl),st=sin(tl),o=[];for(let i=0;i<=n;i++){const a=a0+len*i/n,u=cos(a)*rx,v=sin(a)*ry;o.push([x+u*ct-v*st,y+u*st+v*ct]);}rib(o,u=>w*Math.pow(u,.7)*capR(u)+.15,col,al);};
// 길 f(u)를 따라 q까지 자라는 덩굴: 끝으로 갈수록 가늘고, 자란 자리마다 잎이 돋아요. cs=[그늘, 몸, 밝은 쪽], lc=잎 빛깔
const vine=(f,q,w,cs,a,k,lc,L0)=>{if(q<=.02||a<=.02)return;const n=P.thin?12:24,pts=[];for(let i=0;i<=n;i++)pts.push(f(i/n*q));const W=u=>w*(1-.66*u)*(u>.92?Math.sqrt(Math.max(0,1-Math.pow((u-.92)/.08,2))):1);
 rib(pts,u=>W(u)+.5,cs[0],.85*a);rib(pts,u=>W(u),cs[1],a);rib(pts.map(p=>[p[0]-w*.25,p[1]-w*.3]),u=>W(u)*.36,cs[2],.9*a);
 for(let i=1;i<=k;i++){const u=i/(k+.5);if(u>=q)break;const g=Math.min(1,(q-u)*5),p=f(u),p2=f(u+.02),an=Math.atan2(p2[1]-p[1],p2[0]-p[0])+(i%2?1:-1)*.95,L=(L0||w*4)*(.8+.4*hz(i+2))*g;lf(p[0]+cos(an)*L*.5,p[1]+sin(an)*L*.5,L,an,lc,a);}};
// 끝이 또르르 말린 어린 덩굴의 길. d=휘는 쪽(±1)
const curlF=(x,yb,h,d)=>u=>{if(u<.55){const v=u/.55;return[x+d*h*.14*v*v,yb-h*.8*v];}const v=(u-.55)/.45,r=h*.19*(1-.72*v),a=(d>0?PI:0)+d*v*5.4;return[x+d*h*.33+cos(a)*r,yb-h*.8+sin(a)*r];};
// 옅어지며 퍼지는 가는 빛 고리
const rg=(x,y,R,col,delay,dur,a,w)=>add(delay,dur||480,k=>P.ringGlow(x,y,R*(.25+.75*ez.out(k)),Math.max(1.4,R*(w||.062)*(1-.6*k)),col,(a||.7)*Math.pow(1-k,.85),1));
// 네 갈래 반짝별: 속이 비치는 부드러운 별. cs=[바깥, 가운데, 속]
const twk=(x,y,r,rot,cs,a)=>{if(r<1.2||a<=.02)return;for(const[m,c,q]of[[1,cs[0],.55],[.7,cs[1],.8],[.42,cs[2],1]]){const o=[];for(let i=0;i<8;i++){const an=rot+i*PI/4,d=r*m*(i&1?.24:(i&2?.72:1));o.push([x+cos(an)*d,y+sin(an)*d]);}P.ga(q*a);P.poly(o,c);}P.ga(1);};
// 눈 결정 (도트): 작은 것은 손으로 찍은 모양 그대로, 큰 것은 여섯 가지에 잔가지가 달려요
const FLK=[0,['.w.','www','.w.'],['..w..','.w.w.','w.b.w','.w.w.','..w..'],['...w...','.w.w.w.','..wbw..','wwb.bww','..wbw..','.w.w.w.','...w...']];
const flk=(x,y,r,a)=>{r=Math.max(1,Math.round(r));if(a<=.02)return;const n=r*2+1,s=r<4?pix('fl'+r,FLK[r],{w:'#f4fcff',b:'#bfe6fa'}):small('fk'+r,n,n,B=>{const put=(u,v,c)=>B.rect(r+u,r+v,1,1,c);B.ga(1);for(let i=0;i<6;i++){const an=i*PI/3-PI/2,ca=cos(an),sa=sin(an);for(const f of[.45,.75])for(const g of[-1,1]){const l=r*(f<.6?.36:.24),b=an+g*PI/3;for(let q=0;q<=l;q+=.5)put(ca*r*f+cos(b)*q,sa*r*f+sin(b)*q,'#cfeefc');}for(let q=0;q<=r;q+=.5)put(ca*q,sa*q,q>r*.3?'#ffffff':'#bfe6fb');}B.rect(r-1,r-1,3,3,'#8fcdf2');});P.blit(s,x,y,{a,ox:r+.5,oy:r+.5});};
// 땅에서 돋은 맑은 얼음 결정 하나
const icy=(x,yb,h,w,lean,a)=>{if(h<2||a<=.02)return;const t=[x+lean,yb-h],l=[x-w+lean*.7,yb-h*.74],r=[x+w+lean*.7,yb-h*.7],bl=[x-w*.7,yb],br=[x+w*.7,yb],bm=[x+w*.05,yb+w*.35],mt=[x+w*.14+lean*.7,yb-h*.66];P.ga(.52*a);P.poly([t,l,bl,bm,br,r],'#93cdee');P.ga(.55*a);P.poly([t,l,bl,bm,mt],'#e0f5ff');P.ga(.4*a);P.poly([t,mt,r],'#ffffff');P.ga(.75*a);P.line(t[0],t[1],mt[0],mt[1],'#ffffff',1);P.line(mt[0],mt[1],bm[0],bm[1],'#ffffff',1);P.ga(1);};
// 지직거리는 가는 전기 한 가닥. cs=[번짐, 심지]
const arcZ=(x0,y0,x1,y1,seed,a,cs,jit)=>{if(a<=.02)return;const q=jag(x0,y0,x1,y1,5,jit||Math.hypot(x1-x0,y1-y0)*.16,seed);P.ga(.4*a);P.path(q,cs[0],3);P.ga(.95*a);P.path(q,cs[1],1);P.ga(1);};
// 또렷하게 꺾이며 내려오는 번개의 길
const zig=(x0,y0,x1,y1,n,w,f)=>{const o=[[x0,y0]],l=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l,ny=(x1-x0)/l;for(let i=1;i<n;i++){const u=(i+(i&1?.22:-.22))/n,d=((i+f)&1?1:-1)*w*(.65+.5*hz(f*3+i));o.push([lerp(x0,x1,u)+nx*d,lerp(y0,y1,u)+ny*d]);}o.push([x1,y1]);return o;};
// 구슬 겉을 따라 도는 전기 토막 (다리처럼 뻗지 않고 둥글게 감싸요)
const arcO=(x,y,r,f,n,a,cA,cB,sy)=>{for(let i=0;i<n;i++){const a0=i/n*TAU+f*1.9+hz(f+i)*.8,l=.75+.5*hz(f*2+i),d=r*(1+.16*hz(f+i*3));arcZ(x+cos(a0)*d,y+sin(a0)*d*(sy||1),x+cos(a0+l)*d,y+sin(a0+l)*d*(sy||1),f*5+i,a,i%3===1?cB:cA,r*.3);}};
// 초승달 (도트). cs=[몸, 밝은 쪽, 그늘]
const moonS=(x,y,r,rot,cs,a)=>{r=Math.max(3,Math.round(r));if(a<=.02)return;const n=r*2+1,s=small('mn'+r+cs[0],n,n,B=>{B.ga(1);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i-r,v=j-r,d=Math.hypot(u,v),e=Math.hypot(u-r*.42,v+r*.1);if(d>r+.3||e<r*.8)continue;const q=e-r*.8;B.rect(i,j,1,1,d>r-r*.16&&u<0?cs[2]:q<r*.13?cs[1]:u<-r*.55?cs[0]:cs[1]);}});P.blit(s,x,y,{a,rot,ox:r+.5,oy:r+.5});};
// 휘감아 도는 물결 띠: 속이 비치는 물빛에 하얀 물마루 한 줄. cs=[물빛, 밝은 물빛, 물마루]
const wavS=(x,y,rx,ry,tl,a0,len,w,cs,a)=>{swirl(x,y,rx,ry,tl,a0,len,w,cs[0],.42*a);swirl(x,y-w*.18,rx,ry,tl,a0+len*.1,len*.9,w*.62,cs[1],.55*a);swirl(x,y-w*.5,rx,ry,tl,a0+len*.2,len*.78,w*.17,cs[2],.85*a);};
// 땅에서 솟는 작은 돌기둥
const spk=(x,y,h,w,cs,a)=>{if(h<1.5||a<=.02)return;P.ga(a);P.poly([[x-w,y],[x-w*.35,y-h*.72],[x+w*.12,y-h],[x+w*.55,y-h*.55],[x+w,y],[x,y+w*.4]],cs[0]);P.poly([[x-w*.8,y],[x-w*.25,y-h*.68],[x+w*.08,y-h*.92],[x+w*.05,y+w*.2]],cs[1]);P.ga(1);};
// 반짝이는 가루가 가운데로 모여요 (가운데 흰 덩어리 없이)
const motes=(x,y,R,cols,dur,n)=>add(0,dur,k=>{const m=P.thin?Math.ceil(n*.6):n;for(let i=0;i<m;i++){const s=(k-i/m*.5)/.5;if(s<=0||s>=1)continue;const an=i*2.4+hz(i)*.8,d=R*(1-s*s),z=s<.6&&i%3===0?2:1;P.ga(sin(PI*Math.min(1,s*1.1)));P.rect(x+cos(an)*d,y+sin(an)*d*.9,z,z,cols[i%cols.length]);}P.ga(1);});
// 연기처럼 부드러운 뭉치가 천천히 떠올라요
const puffs=(x,y,R,delay,dur,col,n,a)=>{for(let i=0;i<n;i++)add(delay+i*dur*.11,dur*.66,k=>P.halo(x+(hz(i+2)-.5)*R*2.4+sin(k*3+i)*R*.12,y-k*R*1.5,R*(.5+.5*k),col,a*sin(PI*Math.min(1,k*1.1))));};
// 맞는 순간 넓게 번지는 부드러운 빛 (예전 기술들처럼 옅고 둥글게)
const bloom=(x,y,r,col,delay,dur,a)=>add(delay,dur,k=>{const g=1-k,e=ez.out(k);glow(x,y,r*(.72+.34*e),col,(a||.5)*g);glow(x,y,r*(.4+.2*e),col,(a||.5)*.8*g*g);});
// 옅어지는 번쩍임 한 번 (격자무늬 없이)
const quiet=()=>typeof CLASS_RAID!=='undefined'&&CLASS_RAID.isActive&&CLASS_RAID.isActive(); /* 단체 보스전에서는 문제를 가리지 않게 번쩍이지 않아요 */
const fl1=(col,a,dur,delay)=>{if(!quiet())add(delay||0,dur,k=>P.fill(col,a*(1-k)*(1-k)));};
const fl0=col=>fl1(col,.3,190); /* 다듬은 기술의 명중 번쩍임: 멈칫하는 동안 바둑판 무늬가 남지 않게 스르르 옅어져요 */
/* 기운 구슬: 속에서 빛결이 소용돌이치는 구슬이에요 (여덟 장을 돌려 가며 움직여요). cs=[테, 그늘, 본색, 밝은 색, 아주 밝은 색, 흰빛] */
const orbP=(x,y,r,t,cs,a)=>{if(r<1||a<=.02)return;const q=13,n=q*2+3,f=Math.floor(t/58)%8,s=small('op'+cs[1]+cs[2]+f,n,n,B=>{const ph=f/8*TAU;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const dx=(i-q-1)/q,dy=(j-q-1)/q,d=Math.hypot(dx,dy);if(d>1.03)continue;
  const an=Math.atan2(dy,dx),z=Math.sqrt(Math.max(0,1-d*d)),w=sin(an*2+d*5.6-ph)*.5+sin(an*3-d*7+ph*2+1.1)*.3+sin(dx*5+dy*4-ph)*.2;
  let b=.2+.5*z+.24*w*(.4+.6*d)+(-dx*.5-dy*.8)*.12+(d<.42?(.42-d)*1.1:0);if(d>.93)b=Math.min(b,.16);B.rect(i,j,1,1,cs[Math.max(0,Math.min(5,Math.floor(b*6)))]);}});P.blit(s,x,y,{a,sc:r/q,ox:n/2,oy:n/2});};
/* 도트 불꽃: 여덟 장이 돌아가며 너울거리는 불길 하나. (x,yb)=밑동 · h=높이 · cs=[바깥, 가운데, 밝은 곳, 속] · rot=기울기 */
const fireS=(x,yb,h,t,sd,cs,a,rot)=>{if(h<3||a<=.02)return;const H=h>25?38:h>13?24:15,W=Math.round(H*.66)|1,f=(Math.floor(t/60+sd*2.7)%8+8)%8,s=small('fr'+H+cs[0]+cs[2]+f,W,H,B=>{const ph=f/8*TAU;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=1-(j+.5)/H,u=(i+.5-W/2)/(W/2);
  const sw=.2*v*sin(v*4.6-ph)+.1*v*sin(v*9-ph*2+1.3),w=.86*Math.pow(1-v,.72)*(.62+.38*Math.min(1,v*4))*(v<.09?.74+.26*Math.sqrt(1-Math.pow((.09-v)/.09,2)):1),g=w-Math.abs(u-sw)+v*(.2*sin(u*8+v*7-ph*2)+.1*sin(u*15-v*9+ph*3));
  if(g<=.02||w<.05)continue;const q=Math.min(1,g/(w*.95)),e=q*1.12-v*.42+.09*sin(v*12-ph*2+u*5)+.1;B.rect(i,j,1,1,cs[e>.78?3:e>.5?2:e>.24?1:0]);}});P.blit(s,x,yb,{a,rot:rot||0,sc:h/H,ox:W/2,oy:H-1});};
/* 나란히 너울거리는 큰 불길: 가운데는 높고 바깥은 낮아요. rx=퍼진 반폭 · n=불꽃 수 */
const fireL=(x,yb,rx,h,n,t,sd,cs,a)=>{if(h<2||a<=.02)return;const L=[];for(let i=0;i<n;i++)L.push([n>1?i/(n-1)*2-1:0,i,i%2]);L.sort((u,v)=>u[2]-v[2]);for(const[q,i,s]of L)fireS(x+q*rx,yb+(1-q*q)*rx*(s?.14:-.06),h*(1-.5*q*q)*(s?.78:1)*(.84+.3*hz(i*2.7+sd)),t,i*1.9+sd,cs,a,q*.16);
 const m=P.thin?4:8;for(let i=0;i<m;i++){const u=(t*.0012+hz(i*3+sd))%1;P.ga(a*(1-u));P.rect(x+(hz(i+sd+5)-.5)*rx*2+sin(u*6+i)*rx*.12,yb-h*(.45+.95*u),i%3?1:2,i%3?1:2,cs[u<.5?2:1]);}P.ga(1);};
/* 바닥에 붙은 불 한 무더기: 큰 불길 뒤로 작은 불길 둘이 겹쳐요 */
const fireG=(x,yb,h,t,sd,cs,a)=>{fireS(x-h*.24,yb-h*.02,h*.66,t,sd+3,cs,a,-.16);fireS(x+h*.25,yb-h*.02,h*.6,t,sd+5,cs,a,.18);fireS(x,yb,h,t,sd,cs,a,0);};
/* 휘어지는 길을 따라 뒤로 휘날리는 불꼬리. f=길 · e=머리 자리 · r=굵기 · len=꼬리 길이(길 비율) */
const fireT=(f,e,r,len,t,cs,a)=>{for(let j=5;j>=0;j--){const q=e-j*len/6;if(q<=.015)continue;const[x,y]=f(q),[u,v]=f(Math.max(0,q-.04)),an=Math.atan2(v-y,u-x),w=r*(1-.1*j);for(const s of[-1,1])fireS(x-sin(an)*s*w*.42,y+cos(an)*s*w*.42,w*(1.9-.08*j),t,j*1.7+s,cs,a*(1-.09*j),an+PI/2-s*.1);if(j<2)fireS(x,y,w*2.3,t,j+7,cs,a,an+PI/2);}};
/* 벼락 한 줄기: 굵은 본줄기에서 잔가지가 갈라져요. cs=[번짐, 본색, 심지] · nb=잔가지 수 */
const bolt3=(x0,y0,x1,y1,w,sd,a,cs,nb)=>{if(a<=.02)return;const q=frac(x0,y0,x1,y1,P.thin?4:5,.27,sd),L=Math.hypot(x1-x0,y1-y0),A=Math.atan2(y1-y0,x1-x0),put=(p,w)=>{P.ga(.3*a);P.path(p,cs[0],w*2.7);P.ga(.85*a);P.path(p,cs[1],w*1.4);P.ga(a);P.path(p,cs[2],Math.max(1,w*.6));};
 for(let i=0;i<(nb||0);i++){const j=Math.floor(q.length*(.14+.62*hz(sd+i*3.1))),[u,v]=q[j],an=A+(i%2?1:-1)*(.4+.55*hz(sd+i)),l=L*(.15+.2*hz(sd+i*7));put(frac(u,v,u+cos(an)*l,v+sin(an)*l,3,.3,sd+i*5),w*.4);}put(q,w);P.ga(1);};
/* 큰 달: 왼쪽은 크림빛 초승달, 오른쪽은 보랏빛 그늘. 분화구가 얕게 파였고 테두리가 은은하게 빛나요 */
const moonB=(x,y,r,rot,a)=>{r=Math.max(5,Math.round(r));if(a<=.02)return;const n=r*2+3,c=r+1,s=small('mB'+r,n,n,B=>{const CR=[[-.66,-.36,.15],[-.76,.14,.13],[-.46,.6,.17],[-.36,-.76,.11],[.1,-.3,.23],[.44,.3,.2],[.0,.4,.13],[.52,-.4,.13],[-.14,-.02,.09],[.18,.74,.12]],L=['#ffffff','#fff8dc','#ffe9b4','#f0c88c','#cfa070'],D=['#b8a6f0','#8f7cd8','#7565c2','#5f50a8','#4c3f90'];B.ga(1);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(i-c)/r,v=(j-c)/r,d=Math.hypot(u,v);if(d>1.01)continue;const e=Math.hypot(u-.46,v+.12),lit=e>.93;let q=lit?(e>1.18?1:e>1.02?1.45:2):(d>.94?0:d>.84?1.2:2+(u*.4+v*.6)*.9);
   for(const[p,g,w]of CR){const du=u-p,dv=v-g,h=Math.hypot(du,dv)/w;if(h<1){const z=(du*.6+dv*.8)/w;q+=h>.72?(z<-.1?1:-.7):z<-.15?1.05:.6;}}
   if(!lit&&e>.88)q=Math.min(q,.9);if(lit&&d>.93)q=Math.min(q,.6);B.rect(i,j,1,1,(lit?L:D)[Math.max(0,Math.min(4,Math.round(q)))]);}});P.blit(s,x,y,{a,rot,ox:r+1.5,oy:r+1.5});};
/* 오래된 나무 목간: 결이 있는 판에 빛나는 무늬가 새겨져 있어요 (gl=무늬 빛 · lit=빛나는 정도) */
const slab=(x,yb,q,rot,a,gl,lit)=>{if(a<=.02)return;const W=13,H=34,s=small('slab',W,H,B=>{B.ga(1);const C=['#4f3520','#74512f','#94693d','#b58750','#d4aa70'];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=Math.abs(i-6),tp=j<4?(3-j)*1.5:0;if(u>6-tp||(j>30&&u>5-(j-31)*.0-(hz(i)*2)))continue;let c=2+(sin(i*1.9+sin(j*.21)*1.3)>.55?-1:0)+(i<3?1:0)+(i>10?-1:0);if(i===0||u>5-tp&&i<6)c=3;if(i===12||j===H-1||u>5-tp&&i>6)c=0;if(j===9||j===26)c=1;if(j===8||j===25)c=4;B.rect(i,j,1,1,C[Math.max(0,Math.min(4,c))]);}}),
 g=small('slabg'+gl,W,H,B=>{B.ga(1);for(const[i,j,w,h]of[[6,11,1,13],[4,13,5,1],[3,16,7,1],[4,19,2,1],[7,19,2,1],[3,20,1,2],[9,20,1,2],[4,23,5,1]])B.rect(i,j,w,h,gl);});P.blit(s,x,yb,{a,rot,sc:q,ox:6.5,oy:H-1});if(lit>.02){P.blit(g,x,yb,{a:a*lit,rot,sc:q,ox:6.5,oy:H-1});glow(x+sin(rot)*17*q,yb-cos(rot)*17*q,13*q,gl,.42*a*lit);}};
/* 용의 이빨: 위턱 한 줄 (아래턱은 뒤집어 써요) */
const FANG=[['..........................aaaaaaaaaab..........................','....................aaaaaaccdddddddccaaaaab....................','................aaaacdddddddddddddddddddddcaaab................','.............aaacdddddddeeeeeeeaeeeeeeedddddddcaab.............','..........aaaddeeeeeeeeeffghheeafgghheeeeeeeeeeeddaab..........','........aacddddeeeeeeeeeefghheebfgghheeeeeeeeeeeddddcab........','......aaddddaaaaeeeeeeeeefghhei.egghheeeeeeeeeeaaaaddddab......','....aaddeeeeeeeefggfhheeefghhei.iggheeffgghhheeeeeeeeeeddab....','..aadddaffgfhheeffgfhheeeigfhi...egheiffgghhheeffghhheeadddab..','aadddaaaafgfhheeffgghheei.efhi...eghi.efgghhheeffghheeaaaadddab','adeeeeeebfgghheiffgghheei.ighi...ighi.ifgghheeeifghheebeeeeeedb','adfgghei.igghhi.ifgghhei...ei.....ei...egghheei.eghhei.eghheedb','aaafghei..eghhi..egghhei...ii.....ei...egghhei..eghhi..eghheaab','abbighhi..ighhi..egghhei....i.....i....egghhei..eghei..egheibbb','b...ighi...eghi..ifghhei...............egghhei..eghi...eghi...b','.....ihi...ighi...eghhei...............egghhi...efhi...ehi.....','......ii....ihi...eghhei...............ifghhi...ehi....ei......','.......i.....ei...ighhi.................eghei...ei.....i.......','........i....ii....efhi.................eghi....ei....i........','..............i....ifhi.................efhi....i..............','....................ehi.................ifi....................','....................ei...................ei....................','....................ii...................ei....................','.....................i...................i.....................','...............................................................','...............................................................','...............................................................','...............................................................','...............................................................','...............................................................'],{a:'#c44a24',b:'#8c2f1c',c:'#ffa552',d:'#ec7432',e:'#f0a860',f:'#fff0cf',g:'#ffffff',h:'#ffd59a',i:'#c9743a'}];
/* 위아래 턱이 벌어졌다가 콱 다물려요. gap=벌어진 정도 · z=크기 */
const jaws=(x,y,gap,z,a,col)=>{if(a<=.02)return;const f=(sy,yy)=>{const cv=sy>0?pix('fg',FANG[0],FANG[1]):small('fgd',63,30,B=>{B.ga(1);FANG[0].forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=FANG[1][r[i]];if(c)B.rect(i,29-j,1,1,c);}});});P.blit(cv,x,yy,{a,sc:z,ox:31.5,oy:sy>0?20:9});};
 glow(x,y-gap,24*z,col,.42*a);glow(x,y+gap,24*z,col,.42*a);f(1,y-gap);f(-1,y+gap);};
/* 진짜 깃털 그림: 깃대가 휘고 결이 갈라져 있어요. big=눈무늬 있는 긴 깃 / 아니면 작은 깃 · cs=색 묶음 이름 */
const FTA=['.....................................','.....................................','.....................................','.....................................','.....................................','................244244..4............','..........442442332332.427778774.....','.....6.4243233233233234277888887333..','....4.64332332332332332375555555100..','.66666666666666666555555588998870....','.....421221221221221221227788877.....','.....6421221221221221221127777.......','.......121221221111221222011.........','........11012121..1111001............','............110....1.................','.....................................','.....................................','.....................................'],FTB=['.........................','.........................','.........................','.........................','.........................','.........................','.........244242..242431..','....6.44233233342335500..','.....63233233255555120...','.66666666666552212210....','...6.22122121212200......','...440221220.1201........','......01101...1..........','.........................','.........................','.........................','.........................'];
const FTP={a:{0:'#5a2f8a',1:'#7d47b4',2:'#a567d8',3:'#c792ee',4:'#e6c8fb',5:'#f3e2ff',6:'#ffffff',7:'#ff8fc4',8:'#ffd3e8',9:'#7a2f86'},b:{0:'#9a3a84',1:'#c558a2',2:'#e880c0',3:'#f7aad8',4:'#ffd8ee',5:'#ffe9f6',6:'#ffffff',7:'#a98af0',8:'#e2d6ff',9:'#7a2a68'},c:{0:'#3f3a96',1:'#5a56ba',2:'#7f7cdc',3:'#a9a8f2',4:'#d4d6ff',5:'#e8ebff',6:'#ffffff',7:'#ff9fd0',8:'#ffdcef',9:'#4a2f8a'}};
const fthB=(x,y,L,rot,k,a,big,fl)=>{if(L<3||a<=.02)return;const A=big?FTA:FTB,w=A[0].length,h=A.length,s=fl?small('ft'+(big?'A':'B')+k+'f',w,h,B=>{B.ga(1);A.forEach((r,j)=>{for(let i=0;i<w;i++){const c=FTP[k][r[i]];if(c)B.rect(i,h-1-j,1,1,c);}});}):pix('ft'+(big?'A':'B')+k,A,FTP[k]);P.blit(s,x,y,{a,rot,sc:L/(big?34:22),ox:1,oy:big?(fl?6.5:10.5):(fl?5:11)});};
/* 전설 기술의 명중 순간: 빛이 크게 번졌다 잦아들고, 끝이 스러지는 빛살이 천천히 돌고, 고리 셋이 차례로 퍼지며 별 조각이 흩날려요.
   C=[흰빛, 밝은 빛, 본색, 곁색] · o.q 크기 · o.r 빛살 수 · o.d 길이(ms) · o.g 고리 수 */
const grand=(x,y,R,at,C,o)=>{o=o||{};const q=o.q||1,N=o.r==null?12:o.r,D=o.d||880,n=o.g==null?3:o.g;
 add(at,D,k=>{const e=ez.out(k),a=1-k;glow(x,y,R*(1.7+2.5*e)*q,C[2],.5*a);glow(x,y,R*(.9+1.25*e)*q,C[1],.66*a);
  for(let i=0;i<N;i++){const an=i/N*TAU+.17+k*.3,L=R*(1.5+2.8*e)*q*(i%2?.6:1);P.ray(x,y,an,L,Math.max(1,R*.1*a),C[i%3?1:3],.58*a);}
  if(k<.6)twk(x,y,R*(.6+1.45*e)*q,.2+k*.9,[C[2],C[1],C[0]],1-k/.6);
  const m=P.thin?6:12;for(let i=0;i<m;i++){const an=i*2.4+.6,d=R*(.6+3*e*(.55+.45*hz(i+2)))*q;P.ga(Math.min(1,a*1.4));F.spark4(x+cos(an)*d,y+sin(an)*d*.8+k*k*R*.8,i%3?1:2,C[i%3===1?3:1],'#ffffff');}P.ga(1);});
 for(let j=0;j<n;j++)rg(x,y,R*(2.4+1.5*j)*q,C[j],at+j*95,600,.82-.13*j,.055);};
/* 전설 기술의 명중 떨림: 번쩍 → 짧게 멈칫 → 두 번 흔들 */
const boomL=(x,y,at,fc,cols,n)=>{fl1(fc,.3,200,at);stop1(130,at+80);setTimeout(()=>{shk();setTimeout(shk,150);sparks(x,y,n||14,cols,290,760,true);},at);};
/* 암모나이트 화석: 또르르 말린 껍데기를 한 칸씩 찍은 그림. 검은 테두리 대신 갈색 그늘로 부드럽게 잡아요. lit=말린 줄이 청록빛으로 켜진 판 */
const AMMO=new Map();
const ammo=(r,lit)=>{r=Math.max(6,Math.round(r));const key=r+(lit?'l':'');let s=AMMO.get(key);if(s)return s;if(AMMO.size>24)AMMO.clear();const n=r*2+1,F_=['#8d6b43','#ab895a','#c8a878','#dfc798','#f3e4bf'],g=.165,b=r*.2125,rb=Math.max(12,Math.round(r*1.5));
 s={c:r+.5,cv:bake(n,n,B=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=x-r,dy=y-r-.3,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),th=(Math.log(Math.max(d,.9)/b)/g-a)/TAU,w=Math.floor(th),fr=th-w,mx=Math.min(r+.2,b*Math.exp(g*(a+TAU*2)));if(d>mx)continue;
  let col;if(d>mx-1)col=F_[0];else if(d<r*.12)col=lit?'#e6fffb':F_[0];else if(fr<.13||fr>.95)col=lit?(fr<.06||fr>.97?'#d4fff8':'#74e2d8'):F_[0];
  else{const v=.6+.42*sin(fr*PI)+(-dx*.5-dy*.8)/r*.5-(((a+(fr-.5)*.5)/TAU*rb+w*3+50)%1<.32?.26:0);col=F_[v<.5?1:v<.82?2:v<1.12?3:4];}
  B.rect(x,y,1,1,col);}})};AMMO.set(key,s);return s;};
/* ===== 솔가레오·루나아라·네크로즈마 전용 연출 공용 도구 (v3) =====
   기존 화려한 기술(하이퍼빔·영원무한빔·얼음창)의 방식을 따라요:
   · 선은 조각조각 잇지 않고 rib(한 덩어리 띠)로 그려서 끊김이 없어요 · 빔 머리·꼬리는 capR/cap0으로 둥글게
   · 폭발은 삼각형 대신 겹쳐 번지는 빛 덩어리(blob)와 휘어지는 베기 곡선으로 그려요 */
const SX={
 bl(on){P.blend(on?'lighter':'');},
 // 이어지는 한 줄 경로(점 목록) → 한 덩어리 띠. wf(u): 0~1 위치별 폭. 끝은 둥글게(capR), 시작은 뾰족/둥글게(cap0)
 band(pts,wf,col,al){rib(pts,wf,col,al);},
 // 겹겹의 빛 띠 (바깥 → 안쪽 흰 심지)
 beam(pts,W,cols,al,round0){const cap0=u=>round0?(u<.07?Math.sqrt(Math.max(.05,1-Math.pow((.07-u)/.07,2))):1):Math.pow(Math.min(1,u*2.2),.9);
  const wf=mu=>u=>W*mu*cap0(u)*capR(u);P.blend('lighter');cols.forEach(([mu,col,la])=>rib(pts,wf(mu),col,la*al));P.blend();},
 // 닫힌 고리(타원) 띠: rot은 장축 방향, 빔 둘레를 감는 고리에 써요
 loop(x,y,rx,ry,rot,w,col,al,a0,a1){a0=a0||0;a1=a1==null?TAU:a1;const cs=cos(rot),sn=sin(rot),N=P.thin?18:24,pts=[];for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N,ex=cos(a)*rx,ey=sin(a)*ry;pts.push([x+ex*cs-ey*sn,y+ex*sn+ey*cs]);}
  P.blend('lighter');rib(pts,u=>w*(a1-a0<TAU-.1?Math.sin(PI*u)+.15:1),col,al);P.blend();},
 // 휘어지는 베기 곡선(양끝이 가늘어지는 초승달 모양 띠)
 slash(x,y,r,a0,a1,w,cols,al){const N=P.thin?16:20,pts=[];for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N;pts.push([x+cos(a)*r,y+sin(a)*r*.82]);}
  P.blend('lighter');cols.forEach(([mu,col,la])=>rib(pts,u=>w*mu*Math.pow(Math.sin(PI*Math.min(1,Math.max(0,u))),.75)+.3,col,la*al));P.blend();},
 // 겹쳐 번지는 빛 덩어리 (불덩이·혼령불·무지개 안개 모두)
 blob(x,y,r,ph,al,cols,n){n=P.thin?Math.max(8,Math.ceil((n||24)*.6)):(n||24);P.blend('lighter');P.ga(.22*al);for(let i=0;i<n;i++){const an=hz(i)*TAU,d=r*Math.sqrt(hz(i+3))*(.9+.14*sin(ph*3+i)),rr=r*(.3+.3*hz(i+7));P.disc(x+cos(an)*d,y+sin(an)*d*.95-r*.14*hz(i+9),rr,cols[i%cols.length]);}P.ga(1);P.blend();glow(x,y,r*.85,cols[cols.length-1],.4*al);},
 // 중력으로 휘어 떨어지는 파편 꼬리(곡선)
 arcs(x,y,n,Rr,k,cols,w,al,g){const m=P.thin?Math.max(3,Math.ceil(n*.6)):n,nj=P.thin?5:7;P.blend('lighter');for(let i=0;i<m;i++){const an=hz(i+1)*TAU,sp=Rr*(.55+.9*hz(i+4)),pts=[];for(let j=0;j<=nj;j++){const t=Math.max(0,Math.min(1,k*1.15)-(nj-j)/nj*.22);pts.push([x+cos(an)*sp*t,y+sin(an)*sp*t*.8+(g||Rr*.9)*t*t]);}
  rib(pts,u=>w*(.15+.85*u)*(1+(i%4===0)),cols[i%cols.length],al);}P.blend();},
 // 초승달
 moon(x,y,r,rot,col,al){const d=.42,ri=.82,xx=(1-ri*ri+d*d)/(2*d),th=Math.acos(xx),ps=Math.atan2(Math.sin(th),xx-d),pts=[],cs=cos(rot),sn=sin(rot),T=(a,b)=>[x+(a*cs-b*sn)*r,y+(a*sn+b*cs)*r];
  for(let i=0;i<=22;i++){const a=th+(TAU-2*th)*i/22;pts.push(T(cos(a),sin(a)));}
  for(let i=0;i<=18;i++){const a=(TAU-ps)-(TAU-2*ps)*i/18;pts.push(T(d+ri*cos(a),ri*sin(a)));}
  P.ga(al);P.poly(pts,col);P.ga(1);},
 wisp(x,y,s,rot,al,col,dk){s=Math.max(2,s);const cs=cos(rot),sn=sin(rot),T=(a,b)=>[x+a*cs-b*sn,y+a*sn+b*cs],pts=[];for(let i=0;i<=6;i++){const u=i/6;pts.push(T(-s*(.2+3.4*u),sin(u*5+x*.2)*s*.5*u));}
  P.ga(al);rib(pts,u=>s*.9*Math.pow(1-u,.9)+.2,col,al);P.disc(x,y,s,col);P.disc(x-s*.3,y-s*.15,Math.max(1,s*.24),dk||'#0b0220');P.disc(x+s*.38,y-s*.15,Math.max(1,s*.24),dk||'#0b0220');P.ga(1);},
 bat(x,y,s,rot,fl,al,col){const cs=cos(rot),sn=sin(rot),T=(a,b)=>[x+a*cs-b*sn,y+a*sn+b*cs],w=Math.sin(fl)*s;P.ga(al);
  [-1,1].forEach(sg=>P.poly([T(0,-s*.2),T(sg*s*.5,-s*1.5+w),T(sg*s*1.3,-s*1.5+w*.9),T(sg*s*2.1,-s*.6+w*.6),T(sg*s*1.5,-s*.3),T(sg*s*1.1,s*.2),T(sg*s*.6,-s*.1),T(sg*s*.3,s*.3)],col));P.disc(x,y,Math.max(1,s*.5),col);P.ga(1);},
 gem(x,y,s,sx,al,GX){s=Math.max(3,s);sx=Math.max(.22,Math.abs(sx));const N=[x,y-s],E=[x+s*.74*sx,y],S=[x,y+s*1.2],W=[x-s*.74*sx,y],C=[x,y-s*.1],Cl=[x+s*.3*sx,y+s*.1];
  glow(x,y,s*2.8,GX[2],.5*al);P.ga(al);P.poly([N,E,C],GX[4]);P.poly([E,S,Cl],GX[3]);P.poly([S,W,C],GX[2]);P.poly([W,N,C],GX[5]);P.poly([C,E,Cl],GX[5]);
  [[N,E],[E,S],[S,W],[W,N]].forEach(([a,b])=>P.line(a[0],a[1],b[0],b[1],GX[0],1));P.line(N[0],N[1],S[0],S[1],GX[1],1);P.ga(1);},
 scr(){const S=F.S();return[Math.ceil((VW()||420)/S),Math.ceil((VH()||760)/S)];}
};
// 솔가레오의 선스틸 창: 길쭉한 자루 + 태양 문양 날밑(날개) + 잎 모양 창날. 외곽선·윗면(밝음)·아랫면(진함)·금장식으로 입체감을 내요
const LANCE=(()=>{const S=[];const add=(c,pts,ol)=>S.push({c,g:pts,o:ol});
 const mir=a=>a.map(([x,y])=>[x,-y]),both=(c,a,ol)=>{add(c,a,ol);};
 // 자루
 add('m',[[-1.02,-.05],[.28,-.05],[.28,.05],[-1.02,.05]],1);add('h',[[-1.02,-.05],[.28,-.05],[.28,-.02],[-1.02,-.02]]);add('d',[[-1.02,.02],[.28,.02],[.28,.05],[-1.02,.05]]);
 [-.86,-.62,-.38,-.14].forEach(x=>{add('g',[[x,-.075],[x+.07,-.075],[x+.07,.075],[x,.075]],1);add('gh',[[x,-.075],[x+.07,-.075],[x+.07,-.03],[x,-.03]]);});
 // 뒤꽁무니: 태양 장식
 add('g',[[-1.02,0],[-1.08,-.1],[-1.17,-.12],[-1.24,0],[-1.17,.12],[-1.08,.1]],1);add('r',[[-1.1,0],[-1.15,-.05],[-1.2,0],[-1.15,.05]]);
 // 날밑: 양쪽으로 휘어 뒤로 젖혀진 금빛 날개
 const wing=sg=>[[.2,0],[.14,sg*.12],[.02,sg*.3],[-.12,sg*.46],[-.02,sg*.46],[.14,sg*.36],[.3,sg*.2],[.42,sg*.1],[.4,0]];
 add('g',wing(-1),1);add('g',wing(1),1);add('gh',[[.2,0],[.14,-.12],[.02,-.3],[.12,-.2],[.3,-.1],[.38,0]]);add('gd',[[.2,0],[.14,.12],[.02,.3],[.12,.2],[.3,.1],[.38,0]]);
 add('g',[[.14,0],[.26,-.1],[.42,0],[.26,.1]],1);add('r',[[.22,0],[.28,-.05],[.34,0],[.28,.05]]);add('rh',[[.26,-.02],[.29,-.04],[.31,-.01]]);
 // 창날: 잎 모양, 윗면 밝고 아랫면 진하게, 가운데 능선과 금 상감
 const blade=[[.38,0],[.44,.11],[.56,.2],[.72,.2],[.88,.12],[1.02,.04],[1.12,0],[1.02,-.04],[.88,-.12],[.72,-.2],[.56,-.2],[.44,-.11]];
 add('b',blade,1);add('bh',[[.38,0],[.44,-.11],[.56,-.2],[.72,-.2],[.88,-.12],[1.02,-.04],[1.12,0],[.7,0]]);add('bd',[[.38,0],[.44,.11],[.56,.2],[.72,.2],[.88,.12],[1.02,.04],[1.12,0],[.7,0]]);
 add('bw',[[.44,-.02],[.58,-.12],[.74,-.13],[.9,-.08],[1.04,-.03],[.8,-.03]]);
 add('gi',[[.5,0],[.6,-.06],[.78,-.07],[.94,-.03],[.78,0],[.6,.02]]);add('gi',[[.5,0],[.6,.06],[.78,.07],[.94,.03],[.78,.01],[.6,-.01]]);
 add('r',[[.55,0],[.62,-.04],[.69,0],[.62,.04]]);
 return S;})();
const LCOL={o:'#3a0e04',m:'#9aa4bc',h:'#e8eefc',d:'#5d6785',g:'#e0a020',gh:'#ffe27a',gd:'#a8640c',r:'#ff4a2a',rh:'#ffe0c0',b:'#c9d4ec',bh:'#ffffff',bd:'#7a86a8',bw:'#f4f8ff',gi:'#ffc23a'};
const lanceArt=(x,y,rot,L,al,hot)=>{const c0=cos(rot),s0=sin(rot),T=([u,v],ox,oy)=>[x+u*L*c0-v*L*s0+ox,y+u*L*s0+v*L*c0+oy];
 P.ga(al);for(const it of LANCE){if(!it.o)continue;for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1]])P.poly(it.g.map(p=>T(p,ox,oy)),LCOL.o);}
 for(const it of LANCE)P.poly(it.g.map(p=>T(p,0,0)),(hot&&(it.c==='h'||it.c==='bh'||it.c==='bw'))?'#fff3b0':LCOL[it.c]);P.ga(1);};

Object.assign(FX,{
// 리자몽 · 불대문자: 불덩이가 날아가 상대 위에 불꽃으로 "大" 글자를 새겨요
daimonji(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,pal=PAL_FIRE,tC=c.nocharge?30:760,tF=440,tH=tC+tF,Z=R*(1.6+.25*sc),TT=1900,T0=tH,Jx=bx,Jy=by-Z*.5;
 // 1) 기 모으기 (원래 모습) + 사방으로 휘날리는 불씨

 if(!c.nocharge)add(0,tC+40,(k,p)=>{const t=p.age/1000,e=ez.in(k),a=Math.min(1,k*4),f=fn(p);
  glow(ax,ay+R*.3,R*(1+2*e),pal.c2,.5*a);glow(ax,ay,R*(.5+1.1*e),pal.c,.7*e);glow(ax,ay,R*(.25+.4*e),'#fff1c4',.8*e);
  const n=10;for(let i=0;i<n;i++){const an=i/n*TAU+k*(6+9*e),rr=R*(1.45-.8*e);fire(ax+cos(an)*rr,ay+R*.64+sin(an)*rr*.3,{r:R*(.07+.07*e),n:6,h:R*(.7+1.9*e),sp:R*.22,t:t+i*.13,seed:i*5,a});}
  for(let i=0;i<30;i++){const an=hz(i+1)*TAU+k*5,d=R*2.4*(1-ez.out(k))*(.5+.7*hz(i+7));P.ga(.3+.7*k);P.rect(ax+cos(an)*d,ay+sin(an)*d*.7,1+(i%4===0),1+(i%4===0),i%3?'#ffd45c':'#ff7a2e');}
  P.ga(1);const cr=R*(.18+.5*e)*(1+.08*sin(t*30));P.disc(ax,ay,cr*1.25,'#c9300f');P.disc(ax,ay,cr,'#ff6a22');P.disc(ax,ay,cr*.72,'#ffc04a');P.disc(ax,ay,cr*.42,'#fff1c4');
  fire(ax,ay+cr*.4,{r:cr*.5,n:12,h:cr*2.6,sp:cr*1.4,t,seed:5,a:a*e,sway:.5});
  for(let h=0;h<3;h++)for(let i=0;i<14;i++){const u=((i/14+t*.9+h*.33)%1),an=h*TAU/3+u*9,rr=R*(1.5-1.2*u)*(.6+.4*e);P.ga(Math.min(1,u*3)*(1-u*.2)*e);P.rect(ax+cos(an)*rr,ay+R*.5-u*R*.9+sin(an)*rr*.3,2,2,u<.5?'#ffa63a':'#ffe27a');}P.ga(1);});
 if(!c.nocharge){eRingFlat(ax,ay+R*.6,R*2.4,'#ff9a3c',80,650);eRingFlat(ax,ay+R*.6,R*3.4,'#ff6a22',320,700);ring(ax,ay,R*1.7,'#ffd45c',tC-160,380,1);}
 // 2) 불꽃 포켓몬 일반 공격의 불꽃 발사체(skFireStreak)를 그대로 쓰고, 주변에 불씨를 더 많이 휘날려요
 const SS=m.S,dx0=Jx*SS-c.x0,dy0=Jy*SS-c.y0,LL=Math.hypot(dx0,dy0)||1,nx0=-dy0/LL,ny0=dx0/LL,bow0=Math.min(70,LL*.22)*(c.x0<=Jx*SS?1:-1)*(Math.abs(ny0)>.01?Math.sign(-ny0)||1:1),
  atp=u=>{const uu=Math.min(1.2,Math.max(0,u)),e=ez.in(uu)*.4+uu*.6,bw=Math.sin(Math.min(1,Math.max(0,u))*PI)*bow0;return[(c.x0+dx0*e+nx0*bw)/SS,(c.y0+dy0*e+ny0*bw)/SS];};
 add(tC,tF+260,(k,p)=>{const t=p.age/1000,kk=Math.min(1,p.age/tF),e0=ez.in(kk)*.4+kk*.6,fl=kk>=1?Math.max(0,1-(p.age-tF)/260):1;
  if(fl>0){const[hx,hy]=atp(kk*.97),pul=1+.12*sin(t*40),[h2x,h2y]=atp(kk*.97+.012),dl=Math.hypot(h2x-hx,h2y-hy)||1,W=Math.max(6,R*.17)*Math.min(1,.3+kk*1.1);
   // 부드러운 불꽃 꼬리: 겹친 둥근 불빛이 지나온 길을 따라 흰색→노랑→주황→빨강→검붉게 식어요
   const nx1=-(h2y-hy)/dl,ny1=(h2x-hx)/dl;
   for(const[lm,col,al]of[[1,'#8a1c0c',.5],[.82,'#d9381a',.7],[.62,'#ff6a22',.8],[.42,'#ffa63a',.9],[.24,'#ffe27a',.95],[.11,'#fff6d0',1]])
    for(let i=46;i>=0;i-=4){const q=i/46,u=Math.max(0,kk*.97-q*.32),[tx,ty]=atp(u),wob=sin(t*13+i*.7)*W*.4*q,rr=Math.max(1,W*lm*(1.6-q*1.4)*1.1*(.9+.1*sin(t*25+i)));
     P.ga(fl*al*(1-q*.75));P.disc(tx+nx1*wob,ty+ny1*wob,rr,col);}
   for(let i=0;i<6;i++){const q=.05+i*.13,u=Math.max(0,kk*.97-q*.32),[tx,ty]=atp(u);fire(tx,ty,{r:W*.45,n:3,h:W*3,sp:W*1.2,t:t+i*.1,seed:i*6,a:fl*(1-q),sway:.6});}
   P.ga(1);emFireball(P,hx,hy,(h2x-hx)/dl,(h2y-hy)/dl,W,t,fl);
   glow(hx,hy,R*2.4*pul,pal.c2,.5*fl);glow(hx,hy,R*1.4*pul,pal.c,.55*fl);glow(hx,hy,R*.7,'#fff1c4',.7*fl);
   for(let i=0;i<8;i++){const u=Math.max(0,kk*.97-i*.044),[fx,fy]=atp(u);fire(fx,fy+R*.1,{r:R*.3*(1-i/10),n:4,h:R*(1.2-i*.08),sp:R*.55,t:t+i*.07,seed:i*9,a:fl*(1-i/9),sway:.5});}
   for(let i=0;i<8;i++){const an=t*(11+i%3*2)+i*TAU/8,rd=R*(.35+.25*sin(t*6+i)),ox=hx+cos(an)*rd,oy=hy+sin(an)*rd*.8;fire(ox,oy,{r:R*.14,n:3,h:R*.7,sp:R*.2,t:t+i*.11,seed:i*4+2,a:fl});}}
  for(let i=0;i<70;i++){const u=((t*1.5+hz(i*1.9))%1),k2=Math.max(0,kk-u*.32),e2=ez.in(k2)*.4+k2*.6,tx=lerp(ax,Jx,e2),ty=lerp(ay,Jy,e2),ang=hz(i*5.3)*TAU,d=R*(.25+1.3*u)*(.4+hz(i*2.7)),ex=tx+cos(ang)*d,ey=ty+sin(ang)*d-u*R*1.1,sz=hz(i)>.75?2:1,al=(kk>=1?Math.max(0,1-(p.age-tF)/260):1);
   P.ga(Math.pow(1-u,.7)*al);P.rect(ex,ey,sz,sz,u<.25?'#fff7d8':u<.55?'#ffd45c':'#ff7a2e');}
  P.ga(1);});
 // 3) 충돌: 한 점에서 큰 섬광
 setTimeout(()=>{F.hold(110);F.flash('#fff1d0');shk();},tH);
 burst(Jx,Jy,R*2.4,'#ffd45c','#ff7a2e',tH,10);ring(Jx,Jy,R*2.6,'#ff9a3c',tH,480,2);
 vig('#6a1200',.28,TT+400,tH-100);
 // 4) 중심에서 5방향 동시 확산 → 大 완성 → 폭발
 const th=Z*.115,L=[ [[0,0],[0,-.19],[.01,-.38]], [[0,0],[-.54,0],[-1.08,0]], [[0,0],[.54,0],[1.08,0]], [[0,0],[-.1,.54],[-.9,1.32]], [[0,0],[.14,.79],[.92,1.32]] ];
 const bez=(A,B,C,q)=>[(1-q)*(1-q)*A[0]+2*(1-q)*q*B[0]+q*q*C[0],(1-q)*(1-q)*A[1]+2*(1-q)*q*B[1]+q*q*C[1]];
 const tE=T0+TT*.7;
 add(T0,TT,(k,p)=>{const t=p.age/1000,grow=ez.out(Math.min(1,k/.34)),boom=k>.7?(k-.7)/.3:0,fade=boom>0?Math.max(0,1-boom*2.2):1,pulse=.85+.15*sin(k*50);
  glow(Jx,Jy+Z*.45,Z*(1.9+.2*sin(k*16)+boom*2.5),pal.c2,.6*(k<.7?1:Math.max(0,1-boom*1.6)));glow(Jx,Jy+Z*.4,Z*(1.1+boom),pal.c,.45*fade);
  if(fade>0){const flash=boom>0?Math.min(1,boom*6):0,wd=Z*.12,SP=L.map(([A,B,C])=>{const M=Math.max(4,Math.round(grow*(P.thin?12:18))),pts=[];for(let j=0;j<=M;j++){const qq=grow*j/M,[px,py]=bez(A,B,C,qq);pts.push([Jx+px*Z,Jy+py*Z,qq]);}return pts;});
    // 글자를 따라 불길이 너울거려요: 획 뒤에서 큰 불길이 치솟고
    const FF=['#c93a14','#f5842e','#ffc24a','#fff0b0'],tt=p.age;SP.forEach((pts,si)=>{const st=P.thin?4:3;for(let j=pts.length-1;j>0;j-=st){const q=pts[j];fireS(q[0]+(hz(j*2+si)-.5)*wd,q[1]+wd*.7,R*(1.15+.75*hz(j*1.3+si*3))*(.35+.65*Math.min(1,grow*1.3)),tt,j*1.7+si*5,FF,.94*fade,(hz(j+si*2)-.5)*.36);}});
    // 층별로 모든 획을 한꺼번에 칠해서 획 사이 경계 없이 하나의 글자로 이어져요 (가장자리는 불길처럼 일렁여요)
    P.ga(fade);
   for(const[wm,col]of[[1.5,pal.o],[1.22,pal.c2],[1,pal.c],[.62,'#ffd98a'],[.3,flash>.2?'#ffffff':'#fffbe8']]){
    for(const pts of SP)for(const q of pts)P.disc(q[0],q[1]-wd*.1*(1.5-wm),Math.max(1.5,wd*wm*pulse*(.9+.14*sin(q[2]*PI)+(.05+.09*(1.5-wm))*sin(q[2]*17-tt*.021)+.06*sin(q[2]*31+tt*.034))),col);
    P.disc(Jx,Jy,Math.max(1.5,wd*wm*pulse*1.05),col);}
   P.ga(1);
    // 글자 위로는 작은 불길이 핥고 지나가요
    SP.forEach((pts,si)=>{for(let j=2;j<pts.length;j+=P.thin?5:4){const q=pts[j];fireS(q[0]+(hz(j+si+3)-.5)*wd*1.3,q[1]+wd*.45,R*(.5+.45*hz(j*2.1+si)),tt+70,j*2.3+si*3,FF,.8*fade,(hz(j*3+si)-.5)*.3);}
    if(grow<1){const q=pts[pts.length-1];glow(q[0],q[1],R*1.2,'#fff7d8',.9);P.disc(q[0],q[1],R*.2,'#ffffff');}});}
  if(k>.1&&k<.7){for(let i=0;i<18;i++){const u=((t*1.3+hz(i*3.1))%1),ang=hz(i*7.7)*TAU,d=Z*(.3+1.3*u);P.ga(Math.pow(1-u,.8));P.rect(Jx+cos(ang)*d,Jy+Z*.45+sin(ang)*d*.8-u*R*.6,1+(i%4===0),1+(i%4===0),i%2?'#ffd45c':'#ff7a2e');}P.ga(1);}
 },{nf:1});
 // 5방향 시작 신호: 퍼지는 순간 번쩍 + 충격
 ring(Jx,Jy,Z*1.2,'#ffd45c',tH+40,420,1);setTimeout(()=>{sparks(Jx,Jy,18,['#ffe27a','#ff9a3c','#ffffff'],260,650);shk();},tH+60);
 // 大가 폭발: 글자 전체에서 불똥과 큰 폭발
 setTimeout(()=>{F.hold(130);F.flash('#fff7e0');shk();setTimeout(shk,130);setTimeout(shk,280);
  L.forEach(([A,B,C])=>{for(let q=.15;q<=1;q+=.28){const[px,py]=bez(A,B,C,q);sparks(Jx+px*Z,Jy+py*Z,7,['#ffe27a','#ff9a3c','#ffffff'],340,800);embers(Jx+px*Z,Jy+py*Z,4,['#ffe27a','#ff7a2e'],1100);}});
  burst(Jx,Jy+Z*.45,Z*2.4,'#fff1c0','#ff6a2a',0,16);ring(Jx,Jy+Z*.45,Z*2.2,'#ffd45c',0,560,2);ring(Jx,Jy+Z*.45,Z*3.2,'#ff7a2e',90,680,1);ring(Jx,Jy+Z*.45,Z*4.2,'#ff5a2a',200,760,1);},tE);
 return waitS(tE+250);},
});
Object.assign(FX,{
// 피카츄 · 10만볼트: 볼에서 전기가 튀고 → 굵은 번개 줄기가 번쩍이며 쏟아져요
thunder100k(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=720,tB=700,tH=tC+130,Y=['#7a4a00','#f7b500','#fff59a','#ffffff'],BL='#8fb0ff',gy=R*.6;
 const bolt=(x0,y0,x1,y1,seg,jit,seed,th,cols)=>drawBolt(jag(x0,y0,x1,y1,seg,jit,seed),th,cols||[Y[1],Y[2],Y[3]]);
 // 1) 전기 모으기: 몸에서 전기가 터지며 번쩍이는 구체로 뭉쳐요
 add(0,tC+40,(k,p)=>{const t=p.age/1000,f=fn(p),e=ez.in(k),a=Math.min(1,k*4);glow(ax,ay,R*(.9+1.8*e),'#ffd23f',.55*e);glow(ax,ay,R*(.45+.7*e),Y[2],.4*e);glow(ax,ay,R*(1.2+1.5*e),BL,.18*e);
  const n1=P.thin?6:7,n2=P.thin?4:5;
  for(let i=0;i<n1;i++){const an=i/n1*TAU+t*6,r1=R*(.35+.55*e);bolt(ax+cos(an)*r1*.4,ay+sin(an)*r1*.35,ax+cos(an+.6)*r1*(1.5+.4*hz(i+f)),ay+sin(an+.6)*r1*(1.2+.3*hz(i*2+f)),4,R*.17,i*7+f,1,[Y[1],Y[3]]);}
  const cr=R*(.12+.4*e)*(1+.08*sin(t*40));P.disc(cr*0+ax,ay,cr*1.35,Y[1]);P.disc(ax,ay,cr,Y[2]);P.disc(ax,ay,cr*.6,Y[3]);
  for(let i=0;i<n2;i++){const an=hz(i+f*.37)*TAU;bolt(ax,ay,ax+cos(an)*R*(.5+.9*e),ay+sin(an)*R*(.45+.8*e),5,R*.16,i*5+f,1,[Y[1],Y[3]]);}
  for(let i=0;i<4;i++){const an=hz(i*3+f*.21)*TAU,gx=ax+cos(an)*R*1.7*e,gy2=ay+gy+sin(an)*R*.5*e;bolt(gx,gy2,gx+(hz(i+f)-.5)*R*.8,gy2+(hz(i*2+f)-.5)*R*.2,3,R*.1,i+f,1,[Y[1],Y[3]]);}
  for(let i=0;i<24;i++){const an=hz(i+1)*TAU+t*3,d=R*2.4*(1-ez.out(k))*(.5+.7*hz(i+7));P.ga(.3+.7*k);P.rect(ax+cos(an)*d,ay+sin(an)*d*.7,1+(i%4===0),1+(i%4===0),i%2?Y[3]:Y[2]);}P.ga(1);});
 eRingFlat(ax,ay+gy,R*2.4,Y[1],80,620);eRingFlat(ax,ay+gy,R*3.4,BL,320,700);vig('#0a1030',.4,tH+900,0);
 // 2) 방전: 굵은 번개 다발이 번쩍이며 쏟아지고, 가지를 쳐요
 add(tC,tB,(k,p)=>{const f=fn(p),g=k<.1?ez.out(k/.1):1,a=k>.78?(1-k)/.22:1,ex=ax+(bx-ax)*g,ey=ay+(by-ay)*g;P.ga(a);
  for(let b=0;b<3;b++){const pts=jag(ax,ay,ex,ey,14,R*(b?.95:.7),f*3+b*17);drawBolt(pts,b?1:3,b?[Y[1],Y[2]]:[Y[1],Y[2],Y[3]]);
   if(b===0)for(let i=2;i<pts.length-2;i++){if(hz(i*1.7+f)>.55){const q=pts[i],an=Math.atan2(by-ay,bx-ax)+(hz(i*3+f)-.5)*2.2,L2=R*(1+1.3*hz(i*5+f));const fk=jag(q[0],q[1],q[0]+cos(an)*L2,q[1]+sin(an)*L2,4,R*.18,i+f);drawBolt(fk,1,[Y[1],Y[3]]);
     if(hz(i*7+f)>.6){const q2=fk[2],an2=an+(hz(i+f)-.5)*1.6;drawBolt(jag(q2[0],q2[1],q2[0]+cos(an2)*L2*.6,q2[1]+sin(an2)*L2*.6,3,R*.12,i*2+f),1,[Y[2]]);}}}}
  P.ga(1);glow(ax,ay,R*1.4,Y[2],.5*a);glow(ex,ey,R*1.5,Y[1],.5*a*g);glow(lerp(ax,ex,.5),lerp(ay,ey,.5),Math.hypot(bx-ax,by-ay)*.3*g+R,BL,.15*a);},{nf:1});
 // 3) 감전: 구체가 터지고, 땅을 타고 전기가 퍼지며 상대 몸에 전기가 계속 튀어요
 add(tH+50,900,(k,p)=>{const f=fn(p),t=p.age/1000,e=ez.out(Math.min(1,k*1.8)),a=k>.6?(1-k)/.4:1;glow(bx,by,R*(1.3+1.6*e),'#ffd23f',.5*a);glow(bx,by,R*(.6+.9*e),Y[2],.4*a);
  P.ga(a);P.disc(bx,by,Math.max(1,R*(.25+.5*e)),Y[2]);P.disc(bx,by,Math.max(1,R*(.15+.3*e)),Y[3]);P.ga(1);
  P.ga(a);const nb1=P.thin?8:10,nb2=P.thin?5:6;
  for(let i=0;i<nb1;i++){const an=i/nb1*TAU+f*.45,L=R*(1+2.4*e)*(.6+.5*hz(i+f));bolt(bx,by,bx+cos(an)*L,by+sin(an)*L*.85,9,R*.62,i*5+f,1,[Y[1],Y[3]]);}
  for(let i=0;i<nb2;i++){const an=i/nb2*TAU+.3,L=R*(1.2+2.8*e);bolt(bx,by+gy,bx+cos(an)*L,by+gy+sin(an)*L*.32,9,R*.55,i*3+f,1,[Y[1],Y[3]]);}P.ga(1);
  if(k>.35){const la=Math.sin(Math.min(1,(k-.35)/.65)*PI);for(let i=0;i<6;i++){const an=hz(i*3+f*.5)*TAU,r1=R*(.7+.3*hz(i+f));P.ga(la);bolt(bx+cos(an)*r1,by+sin(an)*r1*.9,bx+cos(an+.9)*r1*1.1,by+sin(an+.9)*r1,3,R*.1,i*9+f,1,[Y[1],Y[3]]);P.ga(1);}}},{nf:1});
 setTimeout(()=>{F.hold(110);shk();sparks(bx,by,22,[Y[2],Y[3],Y[1]],300,850);},tH);
 ring(bx,by,R*2.6,'#ffd23f',tH,460,1);ring(bx,by,R*3.8,Y[2],tH+130,560,1);eRingFlat(bx,by+gy,R*4.4,Y[1],tH,720);
 F.debris(bx*m.S,by*m.S,{n:30,cols:[Y[1],Y[2],Y[3]],sp:340,g:380,dur:850,sz:3,delay:tH,draw:(a2,b2,s2,c2)=>{P.poly([[a2,b2-s2],[a2+s2*.5,b2],[a2,b2+s2],[a2-s2*.5,b2]],c2);}});
 return waitS(tH+70);},
// 뮤츠 · 사이코키네시스: 눈이 번쩍이며 염력 문양이 펼쳐지고, 회전하는 만다라가 날아가 상대를 구체 안에 가둔 채 들어 올려 조여 터뜨려요
psycho(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx),
 K=['#4a1480','#a64bff','#ff7ad9','#ffc8f0','#ffffff'],tC=440,tP=400,tG=tC+tP-40,TG=980,tB=tG+TG;
 const sigil=(x,y,r,rot,al,sy)=>{const pt=(a,rr)=>[x+cos(a)*rr,y+sin(a)*rr*sy],nc=P.thin?28:36,nt=P.thin?15:18;P.ga(al);
  for(let q=0;q<2;q++){const rr=r*(q?.82:1),rp=[];for(let i=0;i<nc;i++)rp.push(pt(rot+i/nc*TAU,rr));P.path(rp,q?K[2]:K[3],1,true);}
  for(let i=0;i<nt;i++){const a=rot+i/nt*TAU,p0=pt(a,r*.9),p1=pt(a,r*(i%3?1:1.13));P.line(p0[0],p0[1],p1[0],p1[1],i%3?K[2]:K[4],1);}
  for(let t=0;t<2;t++){const v=[0,1,2].map(i=>pt(rot*(t?-1:1)+i/3*TAU+t*PI/3,r*.72));P.path(v,t?K[1]:K[3],1,true);v.forEach(q=>P.rect(q[0]-1,q[1]-1,2,2,K[4]));}
  P.ga(1);};
 vig('#12041f',.45,tB+520,0);
 gather(ax,ay,R*1.5,[K[2],K[3],K[4]],tC,22);
 // 1) 눈이 번쩍! 발밑에 염력 문양이 펼쳐지고 파편이 떠올라요
 add(0,tC,(k)=>{const e=ez.out(k);glow(ax,ay,R*(.9+1.2*e),K[1],.5*e);glow(ax,ay,R*(.4+.5*e),K[3],.75*e);
  sigil(ax,ay+R*.75,R*(.8+.9*e),k*3.2,e,.36);rgA(e,ax,ay+R*.75,R*(.9+.9*e),Math.max(2,R*.16),K[2],.6,.36);
  for(let i=0;i<14;i++){const t=(k*1.3+hz(i))%1;P.ga(Math.sin(t*PI)*e);P.rect(ax+(hz(i*3)-.5)*R*2.2,ay+R*.7-t*R*2.6,1+(i%3===0),1+(i%3===0),i%2?K[3]:K[2]);}P.ga(1);
  if(k>.55){const q=(k-.55)/.45;flare(ax-R*.2,ay-R*.1,R*(.35+.5*q),K[4],q,0);flare(ax+R*.2,ay-R*.1,R*(.35+.5*q),K[4],q,0);}});
 // 2) 회전하는 염력 만다라가 날아가요 (잔상 + 꼬인 염력 줄기)
 add(tC,tP+120,(k)=>{const e=ez.in(Math.min(1,k*(tP+120)/tP)),cl2=k>.85?(1-k)/.15:1;
  for(let g=4;g>=0;g--){const ee=Math.max(0,e-g*.07),x=lerp(ax,bx,ee),y=lerp(ay,by,ee);if(g)sigil(x,y,R*(.55+.35*ee),ee*12,.3*(1-g/5)*cl2,1);}
  const x=lerp(ax,bx,e),y=lerp(ay,by,e);glow(x,y,R*1.6,K[1],.6*cl2);glow(x,y,R*.8,K[3],.7*cl2);sigil(x,y,R*(.6+.4*e),e*12,cl2,1);
  for(let s=0;s<2;s++){const pts=[];for(let i=0;i<=24;i++){const t=i/24*e,o=Math.sin(t*14-k*30+s*PI)*R*.4*Math.sin(i/24*PI);pts.push([lerp(ax,bx,t)+nx*o,lerp(ay,by,t)+ny*o]);}rib(pts,u=>R*.07*Math.sin(u*PI)+.4,s?K[3]:K[2],.8*cl2);}
  });
 // 3) 구체에 가두고 들어 올려 조여요
 add(tG,TG,(k,p)=>{const f=fn(p),a=k>.9?(1-k)/.1:Math.min(1,k/.08),sq=ez.in(k),r0=R*(2.5-1.25*sq)*(1+.05*sin(k*46)),yb=by+R*.9;
  glow(bx,by,R*(2.6-.6*sq),K[1],.5*a);P.ga(.24*a);P.disc(bx,by,r0,K[1]);P.ga(.2*a);P.disc(bx,by,r0*.78,K[2]);P.ga(1);
  P.ga(a*.6);P.ring(bx,by,Math.max(2,r0),K[3],1,true);P.ga(1);
  sigil(bx,yb,R*(2.9-.9*sq),-k*5,a,.38);sigil(bx,by,r0*.92,k*(7+10*sq),a*.9,1);
  for(let arm=0;arm<8;arm++){const pts=[],base=arm/8*TAU+k*(8+6*sq);for(let i=0;i<=18;i++){const t=i/18,rad=R*(3-2.3*t)*(1-.25*sq),an=base+t*3.4;pts.push([bx+cos(an)*rad,by+sin(an)*rad*.88]);}rib(pts,u=>(R*.18*(1-u)+.6)*Math.pow(Math.min(1,u/.34),.75)+.15,arm%2?K[2]:K[3],.95*a);}
  for(let j=0;j<3;j++){const q=((k*3+j/3)%1),rad=R*(2.7-2*q);P.ga(a*Math.sin(q*PI));rgA(a*sin(q*PI),bx,by,rad,Math.max(2,R*.14),K[2],.85,1);P.ring(bx,by,Math.max(2,rad),K[4],1,true);}P.ga(1);
  for(let i=0;i<16;i++){const an=hz(i)*TAU+k*(3+hz(i+3)*2),d=R*(1.6+.9*hz(i+7))*(1-.35*sq),y=by+sin(an)*d*.6-k*R*(.4+hz(i)*.5)*(i%2?1:.6);P.ga(a);shard(bx+cos(an)*d,y,an+k*8,R*.14,i%2?K[3]:K[2]);}P.ga(1);});
 try{lift(c.toEl,16,TG);}catch(e){}
 // 4) 쥐어짜듯 터져요
 add(tB,720,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.6+3.6*e),K[2],.85*a);glow(bx,by,R*(.9+1.7*e),K[4],.95*a);flare(bx,by,R*(1+2.2*e),K[3],a,k*2);
  for(let i=0;i<14;i++){const an=i/14*TAU+.1;P.ray(bx,by,an,R*(1.2+3.4*e)*(i%2?.6:1),Math.max(1,R*.1*a),i%2?K[3]:K[4],.9*a);}
  for(let i=0;i<18;i++){const an=i/18*TAU+hz(i)*.4,d=R*(.6+3.4*e)*(.5+.6*hz(i+3));shard(bx+cos(an)*d,by+sin(an)*d*.85,an+k*8,R*.2*(1-k*.5),i%2?K[2]:K[3],a);}});
 ring(bx,by,R*3.4,K[2],tB,540,2);ring(bx,by,R*4.8,K[3],tB+110,640,1);ring(bx,by,R*6.2,K[1],tB+240,700,1);
 setTimeout(()=>{F.hold(140);F.flash('#ffe0f6');shk();setTimeout(shk,150);sparks(bx,by,24,[K[2],K[4],K[3],K[1]],300,900,true);},tB);
 return waitS(tB+100);},
// 팬텀 · 섀도볼: 검은 보랏빛 구체가 소용돌이치며 날아가 안으로 빨려 들었다가 터져요
shadowball(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=640,tF=420,tH=tC+tF,Rb=R*(.66+.14*sc),GF=['#c9a6ff','#9a5cff','#6a34b8','#3a1a70','#1e0a3c','#0a0316'];
 // 일렁이는 그림자 불꽃에 휩싸인 어둠의 구체: 소용돌이 무늬 + 윤기 + 가장자리 도깨비불
 const orb=(x,y,r,t,al)=>{al=al==null?1:al;glow(x,y,r*3.2,'#5b2a8c',.5*al);glow(x,y,r*1.9,'#9a5cff',.35*al);
  for(let i=0;i<10;i++){const an=i/10*TAU+t*2.4;fire(x+cos(an)*r*.85,y+sin(an)*r*.85+r*.2,{r:Math.max(1,r*.2),n:5,h:r*(.9+.5*hz(i)),sp:r*.4,t:t+i*.1,seed:i*5,a:al,cs:GF,sway:.6});}
  P.ga(al);P.disc(x,y,r*1.07,'#9a5cff');P.disc(x,y,r,'#2a1050');P.disc(x-r*.06,y-r*.06,r*.9,'#140726');P.disc(x-r*.1,y-r*.1,r*.7,'#0a0316');
  for(let arm=0;arm<3;arm++)for(let j=0;j<16;j++){const u=j/16,an=arm*TAU/3+u*5+t*5,rr=r*(.15+.78*u);P.rect(x+cos(an)*rr,y+sin(an)*rr,1+(u>.5),1+(u>.5),u>.6?'#9a5cff':'#5b2a8c');}
  P.arc(x,y,r*.9,PI*1.05,PI*1.55,'#d9c2ff',2);P.disc(x-r*.42,y-r*.45,Math.max(1,r*.18),'#e9dcff');P.px(x-r*.42,y-r*.45,'#ffffff');P.ga(1);};
 const mini=(x,y,r,al)=>{P.ga(al);glow(x,y,r*2.6,'#9a5cff',.5);P.disc(x,y,r*1.1,'#9a5cff');P.disc(x,y,r,'#1a0a30');P.disc(x-r*.3,y-r*.3,Math.max(1,r*.25),'#e9dcff');P.ga(1);};
 // 1) 기 모으기: 그림자 불꽃이 감싸며 구체가 자라나요
 add(0,tC+40,(k,p)=>{const t=p.age/1000,e=ez.in(k),a=Math.min(1,k*4);
  glow(ax,ay+R*.3,R*(1+1.8*e),'#2a1050',.75*a);glow(ax,ay,R*(.6+.9*e),'#5b2a8c',.55*e);
  const n=11;for(let i=0;i<n;i++){const an=i/n*TAU-k*(6+8*e),rr=R*(1.45-.75*e);fire(ax+cos(an)*rr,ay+R*.62+sin(an)*rr*.3,{r:R*(.07+.08*e),n:9,h:R*(.8+1.7*e),sp:R*.24,t:t+i*.12,seed:i*5,a,cs:GF});}
  for(let i=0;i<24;i++){const an=hz(i+1)*TAU-k*5,d=R*2.4*(1-ez.out(k))*(.5+.7*hz(i+7));P.ga(.3+.7*k);P.rect(ax+cos(an)*d,ay+sin(an)*d*.7,1+(i%4===0),1+(i%4===0),i%3?'#9a5cff':'#d9c2ff');}
  P.ga(1);orb(ax,ay-R*.1,Math.max(1,Rb*(.2+.8*e)),t,a);});
 eRingFlat(ax,ay+R*.6,R*2.4,'#9a5cff',60,640);eRingFlat(ax,ay+R*.6,R*3.4,'#5b2a8c',300,700);vig('#0a0316',.5,tH+900,0);
 // 2) 비행: 일렁이는 그림자 꼬리를 끌어요
 const pos=kk=>{const e=ez.in(kk);return[lerp(ax,bx,e)+sin(kk*14)*R*.12,lerp(ay-R*.1,by,e)-sin(kk*PI)*R*.45];};
 add(tC,tF+40,(k,p)=>{const t=p.age/1000,kk=Math.min(1,k),[x,y]=pos(kk);
  for(const[lm,col,al]of[[1,'#12062a',.6],[.8,'#2a1050',.75],[.55,'#5b2a8c',.85],[.3,'#9a5cff',.9]])
   for(let i=30;i>=1;i--){const q=i/30,[tx,ty]=pos(Math.max(0,kk-q*.34)),wob=sin(t*12+i*.7)*Rb*.3*q;P.ga(al*(1-q*.8));P.disc(tx+wob*.4,ty+wob,Math.max(1,Rb*lm*(1-q*.8)),col);}
  P.ga(1);for(let i=0;i<7;i++){const q=(i+1)/8,[tx,ty]=pos(Math.max(0,kk-q*.3));fire(tx,ty,{r:Rb*.25,n:3,h:Rb*1.6,sp:Rb*.9,t:t+i*.1,seed:i*6,a:1-q,cs:GF,sway:.6});}
  orb(x,y,Rb,t*2);});
 // 3) 명중: 어둠 폭발 + 안개 구름 + 도깨비불 고리, 작은 그림자 구슬들이 튀어나가요
 setTimeout(()=>{F.hold(120);F.flash('#d9c2ff');shk();setTimeout(shk,140);},tH);
 add(tH,1150,(k,p)=>{const t=p.age/1000,e=ez.out(Math.min(1,k*1.5)),a=k>.6?(1-k)/.4:1;
  glow(bx,by,R*(1.4+2.6*e),'#5b2a8c',.7*a);glow(bx,by,R*(.8+1.4*e),'#9a5cff',.5*a*(k<.4?1:.5));
  P.ga(.55*a);for(let i=0;i<14;i++){const an=i/14*TAU+.3,d=R*(.2+1.7*e)*(.6+.5*hz(i)),x=bx+cos(an)*d,y=by+sin(an)*d*.65-e*R*.5*hz(i+3);P.disc(x,y,R*(.3+.55*e)*(.7+.5*hz(i+9)),i%2?'#2a1050':'#140726');}P.ga(1);
  P.ga(a);P.disc(bx,by,Math.max(1,R*(.3+1.1*e)),'#0a0316');P.disc(bx,by,Math.max(1,R*(.3+1.1*e)*.35),'#9a5cff');P.ga(1);
  const n=16;for(let i=0;i<n;i++){const an=i/n*TAU+k*1.4,rr=R*(.5+1.9*e);fire(bx+cos(an)*rr,by+sin(an)*rr*.75+R*.25,{r:R*.09*e+1,n:9,h:R*(1+1.4*e)*(.7+.6*hz(i)),sp:R*.4,t:t+i*.09,seed:i*7,a,cs:GF,sway:.6});}});
 for(let i=0;i<6;i++){const an=i/6*TAU+.5,tx=bx+cos(an)*R*2.8,ty=by+sin(an)*R*1.7;
  add(tH+40,620,(k)=>{const e=ez.out(k),x=lerp(bx,tx,e),y=lerp(by,ty,e)-sin(k*PI)*R*.7,al=k>.7?(1-k)/.3:1;
   for(let j=7;j>=1;j--){const kk=Math.max(0,k-j*.04),ee=ez.out(kk),px=lerp(bx,tx,ee),py=lerp(by,ty,ee)-sin(kk*PI)*R*.7,a2=1-j/8;P.ga(a2*.7*al);P.disc(px,py,Math.max(1,R*.2*a2),j%2?'#2a1050':'#5b2a8c');}P.ga(1);mini(x,y,R*.22,al);});}
 ring(bx,by,R*3,'#d9c2ff',tH,520,2);ring(bx,by,R*4.2,'#9a5cff',tH+120,600,1);eRingFlat(bx,by+R*.7,R*4.2,'#5b2a8c',tH,720);
 F.debris(bx*m.S,by*m.S,{n:26,cols:['#9a5cff','#d9c2ff','#5b2a8c','#ffffff'],sp:340,g:420,dur:850,sz:3,delay:tH,draw:(a2,b2,s2,c2)=>{P.poly([[a2,b2-s2],[a2+s2*.6,b2],[a2,b2+s2*1.2],[a2-s2*.6,b2]],c2);}});
 setTimeout(()=>{sparks(bx,by,16,['#ffffff','#d9c2ff','#9a5cff'],260,750);},tH+40);
 return waitS(tH+150);},
// 갸라도스 · 파괴광선: 입 앞에 에너지가 압축되고, 눈부신 굵은 광선이 쏟아져 상대를 꿰뚫은 뒤 대폭발해요
hyperbeam(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx),
 O=['#3a0a08','#c4400f','#ff7a2e','#ffd45c','#fff7d0'],tC=560,tS=170,tHit=tC+tS,tE=tC+920,Wb=R*(big?.9:.75),yb=by+R*.9,Sx=big?1.2:1;
 const bl=on=>P.blend(on?'lighter':'');
 const fire=(x,y,r,ph,al,core)=>{bl(1);for(let i=0;i<30;i++){const an=hz(i)*TAU,d=r*Math.sqrt(hz(i+3))*(.9+.14*sin(ph*3+i)),rr=r*(.3+.3*hz(i+7));P.ga(.24*al);P.disc(x+cos(an)*d,y+sin(an)*d*.95-r*.12*hz(i+9),rr,i%3?O[2]:O[3]);}P.ga(1);bl(0);glow(x,y,r*.85,O[4],(core==null?.4:core)*al);};
 const LC=lightCol(R*2.4,yb+R*3,O[2],O[4]);
 vig('#1a0802',.45,tE+900,0);
 // 1) 에너지 압축: 사방의 빛이 입 앞으로 빨려 들어가요
 gather(ax,ay,R*1.9,[O[2],O[3],O[4]],tC,30);
 add(0,tC,(k)=>{const e=ez.in(k);bl(1);glow(ax,ay,R*(.8+1.7*e),O[2],.55*e);glow(ax,ay,R*(.4+.8*e),O[3],.8*e);P.ga(.9);P.disc(ax,ay,Math.max(1,R*(.12+.5*e)),O[4]);P.ga(1);bl(0);
  for(let i=0;i<16;i++){const an=hz(i)*TAU+k*4,d=R*(2.8-2.4*e)*(.6+.6*hz(i+3)),x=ax+cos(an)*d,y=ay+sin(an)*d*.85;P.ga(Math.min(1,k*3)*.85);P.line(x,y,x-cos(an)*R*.45,y-sin(an)*R*.38,i%2?O[3]:O[4],1);}P.ga(1);
  for(let j=0;j<3;j++){const q=((k*1.8+j/3)%1),rr=R*(2.3-2*q);P.ga(q*e);P.ring(ax,ay,Math.max(2,rr),j%2?O[3]:O[2],1,true);}P.ga(1);
  rgA(e,ax,ay+R*.7,R*(1+1.3*e),Math.max(2,R*.16),O[2],.7,.38);});
 setTimeout(shk,tC-30);
 // 2) 광선: 겹겹의 빛 띠 · 흐르는 에너지 마디 · 앞으로 나아가는 충격 고리
 add(tC,tE-tC+400,(k,p)=>{const kt=p.age,g=ez.out(cl(kt/tS,0,1)),tl=kt>tE-tC?cl((kt-(tE-tC))/400,0,1):0,a=1-tl,W=Wb*(1-tl*.85)*(.94+.06*sin(kt*.06)),Lg=Math.max(2,(L+R*.1)*g),hx=ax+ux*Lg,hy=ay+uy*Lg;
  bl(1);jet(ax,ay,ux,uy,Lg,W,W*1.14,.14,null,[[2.1,O[1],.07],[1.85,O[1],.1],[1.6,O[2],.16],[1.35,O[2],.22],[1.1,O[3],.4],[.85,O[3],.5],[.6,O[4],.75]],a);
  for(let i=0;i<6;i++){const u0=((kt*.0017+i/6)%1)*g,cx=lerp(ax,hx,u0),cy=lerp(ay,hy,u0);glow(cx,cy,W*2.2,O[3],.32*a);glow(cx,cy,W*1.1,O[4],.4*a);}
  bl(0);jet(ax,ay,ux,uy,Lg,W,W*1.14,.14,null,[[.26,'#ffffff',.9]],a);
  for(let i=0;i<6;i++){const t=((kt*.0013+i/6)%1)*g,cx=lerp(ax,hx,t),cy=lerp(ay,hy,t),rr=W*(1.1+.5*t),pp=[];for(let q=0;q<=18;q++){const an=q/18*TAU;pp.push([cx+nx*cos(an)*rr+ux*sin(an)*rr*.3,cy+ny*cos(an)*rr+uy*sin(an)*rr*.3]);}
   P.ga(a*(1-t)*.9);for(let q=0;q<18;q++)P.line(pp[q][0],pp[q][1],pp[q+1][0],pp[q+1][1],i%2?O[3]:O[4],1);P.ga(1);}
  bl(1);for(let i=0;i<16;i++){const t=((kt*.0021+hz(i))%1)*g,o=(hz(i*3)>.5?1:-1)*W*(1.2+hz(i+4)*.9),x=lerp(ax,hx,t)+nx*o,y=lerp(ay,hy,t)+ny*o;P.ga(a*(1-t));P.line(x,y,x-ux*R*.7,y-uy*R*.7,i%2?O[3]:O[4],1);}P.ga(1);bl(0);
  glow(ax,ay,R*(1.5+.4*sin(kt*.05)),O[3],.7*a);flare(ax,ay,R*(1+.3*sin(kt*.07)),O[4],a,ang);glow(hx,hy,R*1.8,O[3],.6*a);});
 // 3) 명중: 광선이 꽂히는 곳이 환하게 소용돌이쳐요
 add(tHit,tE-tHit+260,(k,p)=>{const kt=p.age,tl=kt>tE-tHit?cl((kt-(tE-tHit))/260,0,1):0,a=Math.min(1,kt/120)*(1-tl);
  glow(bx,by,R*(1.8+.3*sin(kt*.08)),O[2],.6*a);fire(bx,by,R*(1.1+.12*sin(kt*.07))*Sx,kt*.01,a*.8,.25);
  for(let j=0;j<3;j++){const q=((kt*.0019+j/3)%1);rgA(fq(q)*a,bx,yb,R*(.8+3.4*q)*Sx,Math.max(2,R*.22*(1-q*.5)),O[3],.85,.42);}P.ga(1);
  bl(1);for(let i=0;i<12;i++){const an=hz(i)*TAU+kt*.004,d=R*(.8+1.5*((kt*.002+hz(i+3))%1)),t=(kt*.002+hz(i+3))%1;P.ga(a*(1-t));P.line(bx+cos(an)*d,by+sin(an)*d*.9,bx+cos(an)*(d+R*.5),by+sin(an)*(d+R*.5)*.9,i%2?O[3]:O[4],1);}P.ga(1);bl(0);});
 for(let i=0;i<7;i++)setTimeout(shk,tHit+i*120);
 setTimeout(()=>{fl0('#fff0cc');sparks(bx,by,16,[O[4],O[3],O[2]],300,700,true);},tHit);
 // 4) 마무리 대폭발
 add(tE,1200,(k,p)=>{const e=ez.out(k),a=k>.6?(1-k)/.4:1,kt=k*1200;
  glow(bx,by,R*(2.2+4.6*e),O[1],.7*a);glow(bx,by,R*(1.3+2.8*e),O[2],.85*a);
  fire(bx,by,R*(.9+2.3*Math.min(1,e*1.15))*Sx,k*8,a*.8,.3);
  for(let i=0;i<5;i++){const an=i/5*TAU+.4,d=R*(.7+1.6*e)*Sx;fire(bx+cos(an)*d,by+sin(an)*d*.8-R*.3*e,R*(.6+.9*Math.min(1,e*1.3))*Sx,k*9+i,a*.7,.1);}
  glow(bx,by,R*(.8+1.5*e),O[4],(.9-.7*k)*a);
  lightUp(LC,bx,yb,k,a);
  flare(bx,by,R*(1+2.4*e),O[4],a,k*1.5);
  rgA(Math.min(1,a*1.25),bx,yb,R*(1+5*e)*Sx,Math.max(2,R*.36*(1-k*.5)),O[3],.85,.42);
  bl(1);for(let i=0;i<14;i++){const an=i/14*TAU+.1;P.ray(bx,by,an,R*(1.2+3.6*e)*(i%2?.6:1),Math.max(1,R*.1*a),i%2?O[3]:O[4],.85*a);}
  bl(1);for(let i=0;i<26;i++){const an=hz(i+1)*TAU,sp=R*(2.2+3.4*hz(i+4))*Sx,t=kt/1000,t0=Math.max(0,t-.06),x=bx+cos(an)*sp*Math.min(1,t*1.3),y=by+sin(an)*sp*.8*Math.min(1,t*1.3)+R*2.2*t*t,x0=bx+cos(an)*sp*Math.min(1,t0*1.3),y0=by+sin(an)*sp*.8*Math.min(1,t0*1.3)+R*2.2*t0*t0;P.ga(a);P.line(x0,y0,x,y,i%2?O[3]:O[4],1+(i%5===0));}P.ga(1);bl(0);});
 ring(bx,by,R*3.6,O[2],tE,560,2);ring(bx,by,R*5,O[3],tE+110,660,1,.3);ring(bx,by,R*6.6,O[2],tE+240,720,1,.45);
 stop1(130,tE+70);setTimeout(()=>{fl0('#fff6dc');shk();setTimeout(shk,140);setTimeout(shk,300);setTimeout(shk,500);sparks(bx,by,30,[O[4],O[3],O[2],O[1]],340,980,true);},tE);
 return waitS(tE+200);},
// 루카리오 · 파동탄: 두 손에 파동이 소용돌이치며 모여 푸른 구체가 되어 날아가요
aurasphere(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,tC=560,tF=400,tH=tC+tF,Rb=R*(.98+.22*sc),
 B={d:'#0d2f9a',a:'#1a4fcf',b:'#2f7bff',c:'#6fb7ff',e:'#bfe6ff',f:'#e8f6ff',w:'#ffffff'},PB={c:'#bfe6ff',c2:'#3d8bff',o:'#1a4fcf',w:'#ffffff'};
 // 파동의 구체: 안쪽에서 소용돌이치는 기운 + 겹겹이 도는 고리
 const orb=(x,y,r,k,f,spin)=>{glow(x,y,r*3.8,B.a,.5);glow(x,y,r*2.3,B.c,.7);glow(x,y,r*1.5,B.e,.5);
  P.disc(x,y,r,B.d);P.disc(x,y,r*.92,B.a);P.disc(x,y,r*.78,B.b);
  for(let a_=0;a_<3;a_++)for(let i=0;i<14;i++){const t=i/14,an=a_*TAU/3+t*3.4+spin,rr=r*(.18+.72*t);P.ga(.3+.7*(1-t));P.disc(x+cos(an)*rr,y+sin(an)*rr*.96,Math.max(1,r*.13*(1-t*.6)),i%3?B.e:B.f);}
  P.ga(1);P.disc(x,y,r*.46,B.e);P.disc(x,y,r*.32,B.f);P.disc(x,y,r*.18,B.w);
  for(let q=0;q<2;q++){const tilt=q?.5:-.45,N=36;for(let i=0;i<N;i++){const an=i/N*TAU+spin*(q?-1.4:1.4),px=x+cos(an)*r*1.45,py=y+sin(an)*r*1.45*Math.abs(tilt)*.9;const rx=px-x,ry=py-y,cs=cos(q?.7:-.7),sn=sin(q?.7:-.7);P.ga(.55+.45*(sin(an)>0?1:0));P.rect(x+rx*cs-ry*sn,y+rx*sn+ry*cs,1+(i%6===0),1+(i%6===0),i%6===0?B.w:B.c);}}
  P.ga(1);};
 const ringE=(x,y,rx,ry,col)=>{const N=64;for(let i=0;i<N;i++){const a0=i/N*TAU,a1=(i+1)/N*TAU;P.line(x+cos(a0)*rx,y+sin(a0)*ry,x+cos(a1)*rx,y+sin(a1)*ry,col,2);}};
 const plume=(cx,cy,w,h,k,seed,al,nn)=>{for(let j=0;j<nn;j++){const ph=(k*1.3+j*.137+hz(j+seed)*.3)%1,x=cx+(hz(j*1.7+seed)-.5)*w,y=cy-h*ph*(.6+.5*hz(j+3+seed)),rr=w*.16*(1-ph*.65)*(.7+.6*hz(j*2+seed));if(rr<1)continue;glow(x,y,rr*2.4,ph<.4?B.c:B.b,.5*(1-ph*.6)*al);P.ga(al*(1-ph*.5));P.disc(x,y,Math.max(1,rr*.75),ph<.35?B.f:ph<.7?B.e:B.c);P.ga(1);}};
 // ① 파동을 끌어모아요: 땅에서 푸른 오라가 불꽃처럼 솟고 기운이 한 점으로 빨려 들어가요
 add(0,tC,(k,p)=>{const t=p.age,f=fn(p),e=ez.in(k);
  glow(ax,ay+R*.4,R*(1.4+.8*e),B.b,.4*e);
  plume(ax,ay+R*.75,R*2.8,R*3.2,t*.0014,3,.35+.6*e,44);
  P.ga(1);
  for(let i=0;i<34;i++){const ph=((t*.0011+hz(i)*2)%1),an=hz(i+3)*TAU,d=R*(2.6*(1-ph)+.2);P.ga(ph);P.rect(ax+cos(an)*d,ay-R*.3+sin(an)*d*.8,1+(i%4===0),1+(i%4===0),i%2?B.e:B.w);}
  P.ga(1);
  const rr=Rb*ez.out(cl(k*1.15,0,1));if(rr>1)orb(ax,ay-R*.3,rr,k,f,t*.012);});
 // 발사: 던지는 순간 충격파가 퍼져요
 dimH('#06123a',.25,tH+460);ring(ax,ay-R*.3,R*2.2,B.e,tC,420,2);ring(ax,ay-R*.3,R*3.4,B.c,tC+80,520,1);
 setTimeout(()=>{F.hold(70);},tC);
 // ② 비행: 소용돌이 기운을 감고 날아가며 공기를 찢는 고리를 남겨요
 const sy0=ay-R*.3,pos=kk=>{const e=ez.in(kk)*.85+kk*.15;return[lerp(ax,bx,e),lerp(sy0,by,e)];},nL=Math.hypot(bx-ax,by-sy0)||1,nx=-(by-sy0)/nL,ny=(bx-ax)/nL;
 add(tC,tF,(k,p)=>{const t=p.age,f=fn(p),[x,y]=pos(k);
  for(let s=22;s>=1;s--){const kk=Math.max(0,k-s*.026),[px,py]=pos(kk),a=1-s/23;glow(px,py,Math.max(2,Rb*(.4+.9*a)),s>10?B.b:B.c,.3*a+.08);
   for(let q=-1;q<=1;q+=2){const o=sin(kk*26+s*.5+q)*Rb*.7*a;P.ga(a);P.disc(px+nx*o*q,py+ny*o*q,Math.max(1,Rb*.2*a),q>0?B.e:B.c);}P.ga(1);}
  for(let g=1;g<=4;g++){const kk=k-g*.09;if(kk<0)continue;const[px,py]=pos(kk),rr=Rb*(1.1+.5*g),a=1-g/5;P.ga(a*.7);const ang=Math.atan2(by-sy0,bx-ax)+PI/2;for(let i=0;i<24;i++){const an=i/24*TAU,ex=cos(an)*rr*.28,ey=sin(an)*rr,xx=px+ex*cos(ang-PI/2)-ey*sin(ang-PI/2),yy=py+ex*sin(ang-PI/2)+ey*cos(ang-PI/2);P.rect(xx,yy,1,1,i%3?B.e:B.w);}P.ga(1);}
  orb(x,y,Rb,k,f,t*.02+tC*.01);});
 // ③ 명중: 구체가 파열하며 거대한 파동이 퍼져요
 add(tH,820,(k,p)=>{const t=p.age,f=fn(p),e=ez.out(k),a=1-k;
  glow(bx,by,Rb*(2+5.2*e),B.a,.62*a);glow(bx,by,Rb*(1.2+3*e),B.c,.7*a);glow(bx,by,Rb*(.8+1.5*e),B.f,.8*a);
  P.halo(bx,by,Rb*(1.1+3.3*e),B.b,.95*a);P.halo(bx,by,Rb*(.95+2.5*e),B.c,.9*a);P.ga(a);P.disc(bx,by,Math.max(1,Rb*(.4+1.1*e)),B.e);P.disc(bx,by,Math.max(1,Rb*(.25+.6*e)),B.w);
  for(let a_=0;a_<4;a_++)for(let i=0;i<18;i++){const tt=i/18,an=a_*TAU/4+tt*3.6+e*4.5,rr=Rb*(.3+2.8*e*tt);P.ga(a*(1-tt*.4));P.disc(bx+cos(an)*rr,by+sin(an)*rr*.9,Math.max(1,Rb*.2*(1-tt*.7)),i%2?B.e:B.f);}
  P.ga(1);
  for(let i=0;i<14;i++){const an=i/14*TAU+.15;P.ray(bx,by,an,Rb*(1.2+4.4*e)*(i%2?.6:1),Math.max(1,Rb*.1*a),i%2?B.e:B.w,.95*a);}
  // 땅에서 솟는 푸른 파동 불꽃
  plume(bx,by+Rb*.8,Rb*4.4,Rb*3.6,k*1.1,9,a,52);});
 ring(bx,by,Rb*3.2,B.e,tH,520,2);ring(bx,by,Rb*5,B.c,tH+100,660,2);ring(bx,by,Rb*7,B.f,tH+220,760,1);
 add(tH,900,(k)=>{const e=ez.out(k),a=1-k;P.ga(a*.6);ringE(bx,by+Rb*.6,Rb*(1.2+5*e),Rb*(.45+1.8*e),B.e);P.ga(1);});
 setTimeout(()=>{F.hold(150);F.flash('#d9efff');shk();sparks(bx,by,30,[B.f,B.w,B.c,B.b],330,900,true);F.debris(bx*F.S(),by*F.S(),{n:12,cols:[B.b,B.c,B.e],sp:290,g:260,dur:700,sz:3,pre:.06,draw:(a,b,s,cc,kk)=>{glow(a,b,s*2.2,cc,.5*(1-kk));P.ga(1-kk);P.disc(a,b,Math.max(.8,s*.42),B.f);P.ga(1);}});},tH);
 return waitS(tH+560);},
});
Object.assign(FX,{
// 개굴닌자 · 물수리검: 물로 만든 수리검 세 장이 부채꼴로 날아가 베고 물보라를 일으켜요
shuriken(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,per=big?3:2,tC=440,vg=190,fl=240,
 W={d:'#0b3a7a',a:'#1e6fd9',b:'#4db5ff',c:'#9fdcff',e:'#dff4ff',w:'#ffffff'};
 // 날카로운 4날 수리검: 휘어진 날마다 한쪽은 밝은 강철빛, 한쪽은 어둡게 칠하고 날 끝에 반짝임을 줘요
 // 수리검은 크기별로 한 번만 그려 두고(날마다 밝은 면·어두운 면) 돌려서 찍어요
 const SH={};const shuriSp=r=>{const rr=Math.max(1,Math.round(r));if(SH[rr])return SH[rr];const D=Math.ceil(rr*2.4)+4,c=D/2;
  return SH[rr]={rr,c,cv:bake(D,D,B=>{const x=c,y=c,o=[];for(let i=0;i<8;i++){const tip=i%2===0,q=i*PI/4+(tip?0:.42),d=tip?rr:rr*.3;o.push([x+cos(q)*d,y+sin(q)*d]);}
   B.poly(o.map(([px,py])=>[x+(px-x)*1.1,y+(py-y)*1.1]),W.d);
   for(let i=0;i<4;i++){const tip=o[2*i],inN=o[2*i+1],inP=o[(2*i+7)%8];B.poly([[x,y],tip,inP],i%2?W.c:W.e);B.poly([[x,y],tip,inN],i%2?W.a:W.b);B.line(tip[0],tip[1],inP[0],inP[1],W.w,1);}
   B.disc(x,y,Math.max(1,rr*.3),W.d);B.disc(x,y,Math.max(1,rr*.22),W.a);B.disc(x,y,Math.max(1,rr*.12),W.e);})};};
 const shuri=(x,y,r,rot,al,gl)=>{if(gl)glow(x,y,r*2.4,W.b,.45*gl);const sp=shuriSp(r);P.blit(sp.cv,x,y,{a:al==null?1:al,rot,sc:r/sp.rr,ox:sp.c,oy:sp.c});};
 // 날카로운 베기 자국: 양 끝이 뾰족한 칼날 모양
 const slash=(x,y,L,ang,w,al)=>{const ux=cos(ang),uy=sin(ang),nx=-uy,ny=ux;P.ga(al);P.poly([[x-ux*L,y-uy*L],[x+nx*w,y+ny*w],[x+ux*L,y+uy*L],[x-nx*w,y-ny*w]],W.b);P.poly([[x-ux*L*.96,y-uy*L*.96],[x+nx*w*.5,y+ny*w*.5],[x+ux*L*.96,y+uy*L*.96],[x-nx*w*.5,y-ny*w*.5]],W.w);P.ga(1);};
 const glint=(x,y,r,al)=>{P.ga(al);P.ray(x,y,0,r,1,W.w,1);P.ray(x,y,PI/2,r*.8,1,W.w,1);P.ray(x,y,PI,r,1,W.w,1);P.ray(x,y,-PI/2,r*.8,1,W.w,1);P.ga(1);};
 const shard=(x,y,s,rot,col)=>{P.poly([[x+cos(rot)*s*1.6,y+sin(rot)*s*1.6],[x+cos(rot+2.4)*s*.5,y+sin(rot+2.4)*s*.5],[x+cos(rot+PI)*s*.6,y+sin(rot+PI)*s*.6],[x+cos(rot-2.4)*s*.5,y+sin(rot-2.4)*s*.5]],col);};
 const nT=per*3,tF0=tC+3*vg+70,flB=330,tHB=tF0+flB,tE=tHB;
 // ① 손끝에 물이 소용돌이치며 날 선 수리검으로 굳어요
 add(0,tC+80,(k,p)=>{const e=ez.in(k),f=fn(p);glow(ax,ay,R*(.6+.9*e),W.b,.5*e);
  for(let i=0;i<26;i++){const t=i/26,rad=R*(1.5-1.2*e*(.5+.5*t)),ang=t*8+k*10;P.ga(.35+.65*t);P.rect(ax+cos(ang)*rad,ay+sin(ang)*rad*.8,1+(i%5===0),1+(i%5===0),[W.c,W.e,W.b][i%3]);}
  P.ga(1);P.ring(ax,ay,R*(1.1-.7*e),W.c,1,true);shuri(ax,ay,Math.max(1,R*.7*e),k*18,Math.min(1,e*1.4),e);if(k>.85)glint(ax,ay,R*1.1*(k-.85)/.15,1);});
 // ② 연속으로 던지는 수리검: 잔상과 바람 가르는 선이 길게 남아요
 const mkThrow=(t0,dur,sx,sy,tx,ty,r,bow,boss)=>{
  const pos=kk=>{const e=kk*kk*(3-2*kk)*.35+kk*.65,dx=tx-sx,dy=ty-sy,L=Math.hypot(dx,dy)||1;return[lerp(sx,tx,e)-dy/L*Math.sin(kk*PI)*bow,lerp(sy,ty,e)+dx/L*Math.sin(kk*PI)*bow];};
  add(t0,dur,(k,p)=>{const[x,y]=pos(k),f=fn(p);
   for(let s=8;s>=1;s--){const kk=Math.max(0,k-s*.052),[px,py]=pos(kk),a=1-s/9;P.ga(a*.9);P.line(px,py,x,y,s>4?W.a:W.c,Math.max(1,Math.round(r*.26*a)));P.ga(1);}
   P.ga(.9);P.line(pos(Math.max(0,k-.2))[0],pos(Math.max(0,k-.2))[1],x,y,W.w,1);P.ga(1);
   for(let s=3;s>=1;s--){const kk=Math.max(0,k-s*.06),[px,py]=pos(kk);shuri(px,py,r*(1-.1*s),(kk*40+t0)%TAU,.22*(4-s)/3,0);}
   shuri(x,y,r,k*(boss?26:38)+t0,1,1);if(f%2===0)glint(x+cos(k*40+t0)*r,y+sin(k*40+t0)*r,r*.7,1);});};
 // 명중: 날카로운 베기 자국 + 물방울이 파편처럼 튀어요
 const hit=(th,x,y,r,sl,boss)=>{
  add(th,boss?620:330,(k,p)=>{const e=ez.out(k),a=1-k*k;glow(x,y,r*(1.2+1.4*e),W.b,.55*a);
   for(let i=0;i<sl;i++){const ang=-.7+i*(PI/sl)+hz(i+x)*.3,L=r*(1.0+1.3*ez.out(cl(k*2.2,0,1))),w=r*(.12+.1*(1-k));slash(x,y,L,ang,w,a);}
   P.ga(a);P.ring(x,y,Math.max(2,r*(.4+1.6*e)),W.e,1,k>.5);P.ga(1);
   for(let i=0;i<(boss?16:8);i++){const an=hz(i+x*.1)*TAU,d=r*(.4+1.7*e)*(.5+hz(i*2+x*.1)*.6);P.ga(a);shard(x+cos(an)*d,y+sin(an)*d*.9+e*e*r*.5,Math.max(1,r*.2*(1-k*.6)),an,i%2?W.c:W.e);P.ga(1);}
   if(k<.3)glint(x,y,r*(1.2+.8*k),1-k*3);});
  setTimeout(()=>{F.hold(boss?130:45);if(boss){F.flash('#e6f6ff');}shk();sparks(x,y,boss?20:6,[W.e,W.w,W.c,W.b],boss?300:200,boss?760:480,true);},th);};
 // 작은 수리검 3연속(부채꼴)
 for(let w=0;w<3;w++)for(let i=0;i<per;i++){const j=w*per+i,t0=tC+w*vg+i*45,sx=ax+(hz(j)-.5)*R*.6,sy=ay+(hz(j+3)-.5)*R*.6,tx=bx+(hz(j*3)-.5)*R*2.0,ty=by+(hz(j*5)-.5)*R*1.4,r=R*(.62+.14*hz(j));
  mkThrow(t0,fl,sx,sy,tx,ty,r,(j%2?1:-1)*R*(.5+.6*hz(j+8)),false);hit(t0+fl,tx,ty,R*.95,2,false);}
 // 마지막: 커다란 수리검이 크게 휘어 날아가 상대를 가로질러 베요
 mkThrow(tF0,flB,ax,ay,bx,by,R*1.15*(big?1.15:1),R*1.5,true);
 add(tF0-120,120,(k)=>{glow(ax,ay,R*(1+1.2*k),W.c,.6*k);glint(ax,ay,R*1.4*k,k);});
 hit(tHB,bx,by,R*1.6,5,true);
 ring(bx,by,R*3.2,W.c,tE,520,2);ring(bx,by,R*4.6,W.e,tE+110,640,1);
 add(tE+40,520,(k,p)=>{const e=ez.out(k),a=1-k;P.ga(a);for(let i=0;i<4;i++){const an=-.5+i*.9,d=R*(1.6+1.8*e);slash(bx+cos(an)*d*.1,by+sin(an)*d*.1,d,an+PI/2,R*.07*(1-k),a*.8);}P.ga(1);});
 return waitS(tE+440);},
// 한카리아스 · 용성군: 하늘 높이 쏘아 올린 기운이 터져 용의 운석이 비처럼 쏟아져요
dracometeor(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,n=big?5:4,tC=340,tUp=240,tR=tC+tUp,dir=bx>=ax?1:-1,PF={c:'#ffe27a',c2:'#ff7a2e',o:'#b3200f',w:'#ffffff'},HOT=['#ffffff','#fff1b0','#ffd45c','#ff9a3c','#ff5a2a','#b3200f'],gap=big?85:105,hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],hot=t=>{t=cl(t,0,.9999)*5;const i=Math.floor(t),f=t-i,A=hx(HOT[i]),B=hx(HOT[i+1]);return'#'+[0,1,2].map(q=>Math.round(A[q]+(B[q]-A[q])*f).toString(16).padStart(2,'0')).join('');},ell=(x,y,rx,ry,col,al)=>{P.ga(al);for(let yy=-ry;yy<=ry;yy++){const w=rx*Math.sqrt(Math.max(0,1-(yy/ry)*(yy/ry)));P.rect(x-w,y+yy,w*2,1,col);}P.ga(1);};
 // ① 용의 기운을 모아 하늘로 쏘아 올려요
 gather(ax,ay,R*1.6,['#b49bff','#ff9a3c','#fff1b0'],tC,24);
 ring(ax,ay,R*1.9,'#b49bff',tC,420,2);
 const upx=ax+dir*R*.35;
 add(tC,tUp+130,(k)=>{const kk=Math.min(1,k*(tUp+130)/tUp),e=ez.out(kk),e0=ez.out(Math.max(0,(k*(tUp+130)-150)/tUp)),sw=u=>sin(u*5.2)*R*.13*(1-u*.6),P0=u=>[upx+sw(u),lerp(ay,-R*1.6,u)],pts=[];for(let i=0;i<=14;i++)pts.push(P0(lerp(e0,e,i/14)));
  const [hx2,hy2]=P0(e),W=u=>Math.pow(u,.8)*capR(u);if(e-e0>.01){rib(pts,u=>R*.42*W(u)+.2,'#b49bff',.42);rib(pts,u=>R*.27*W(u)+.2,'#ff9a3c',.75);rib(pts,u=>R*.13*W(u)+.2,'#fff1b0',1);}
  if(kk<1){glow(hx2,hy2,R*1.5,'#ff9a3c',.8);P.disc(hx2,hy2,Math.max(1,R*.24),'#fff8e0');}
  for(let i=0;i<7;i++){const u=lerp(e0,e,hz(i+2)),q=P0(u);P.ga(.85*(1-k));P.rect(q[0]+(hz(i+5)-.5)*R*1.1,q[1]+k*R*.5,1+(i%3===0),1+(i%3===0),i%2?'#fff1b0':'#cdbcff');}P.ga(1);});
 // ② 하늘이 붉게 달아오르며 어두워져요
 const last0=tR+100+(n-1)*gap+60,total=last0+480+900;
 add(tR-40,total-tR+40,(k)=>{const a=Math.sin(Math.min(1,k*1.08)*PI);P.fill('#240603',.34*a);glow(bx-dir*R*1.5,-R*1.6,R*8.5,'#ff4a1a',.46*a);glow(bx-dir*R*3,-R,R*5,'#ffb347',.3*a);});
 setTimeout(()=>{F.flash('#ffd9a0');},tR);
 // ③ 불타는 운석 비
 const ms=[];for(let i=0;i<n;i++){const last=i===n-1,a=(i/(n-1))*2-1,q={i,last,x:last?bx:bx+a*R*1.7+(hz(i*3)-.5)*R*.8,y:last?by:by+(hz(i*5)-.3)*R*1.0,t:tR+100+i*gap+(last?60:0),r:R*(last?.82:.4+hz(i+2)*.18),fall:last?470:330};q.sx=q.x-dir*R*(last?3.4:2.2+hz(i)*1.8);q.sy=-R*1.9;ms.push(q);}
 ms.forEach(q=>{const{sx,sy,i,last,r:r0}=q,L=Math.hypot(q.x-sx,q.y-sy)||1,ux=(q.x-sx)/L,uy=(q.y-sy)/L,pos=kk=>{const e=ez.in(kk);return[lerp(sx,q.x,e),lerp(sy,q.y,e)];};
  // 낙하 지점 경고 표시
  add(q.t-280,280,(k)=>{const rr=R*(last?1.15:.66)*(1.25-.3*k);P.ga(.35+.5*sin(k*PI*3)**2);P.ring(q.x,q.y+R*.1,Math.max(2,Math.round(rr/2)*2),'#ff5a2a',last?2:1,true);P.ga(1);});
  add(q.t,q.fall,(k,p)=>{const f=fn(p),[x,y]=pos(k);
   for(let j=22;j>=1;j-=(P.thin?4:3)){const kk=Math.max(0,k-j*.0222),[tx,ty]=pos(kk),a=1-j/23,pj=(hz(j*2.1+f*.5)-.5)*r0*.55*a,rad=r0*(.12+.78*a*a+.2*a)*1.2,t=1-a;
    glow(tx-uy*pj,ty+ux*pj,Math.max(2,rad*2.4),hot(.32+t*.68),.5*Math.min(1,a*1.6));if(j%3===0){P.ga(a*.8);P.disc(tx-uy*pj,ty+ux*pj,Math.max(1,rad*.5),hot(.12+t*.7));P.ga(1);}
    if(j%2===0||j===19){const sp=(hz(j*5.7+f*.3)-.5)*r0*2.6;P.ga(a);P.rect(tx-uy*sp,ty+ux*sp,1+(j%8===0),1+(j%8===0),HOT[1+j%3]);P.ga(1);}}
   P.ga(1);glow(x,y,r0*3.4,'#ff4a1a',.45);glow(x,y,r0*1.8,'#ff9a3c',.55);
   // 운석 몸체: 면마다 빛을 받는 정도가 달라 입체적으로 보이고, 분화구·용암 균열·달궈진 앞면이 있어요
   {const rot=k*3.2+i*1.7,lx=ux,ly=uy;
    // 운석 몸체는 한 번만 그려 두고 회전해서 찍어요
    const sp=q.sp||(q.sp=(()=>{const D=Math.ceil(r0*2.9)+8,c=D/2,rot2=0,NV=14,vs=[];return{c,cv:bake(D,D,B=>{const x=c,y=c;
     for(let v=0;v<NV;v++){const an=v/NV*TAU+rot2,rr=r0*(.92+.18*hz(v*1.3+i*7)+(v%4===0?.07:0));vs.push([x+cos(an)*rr,y+sin(an)*rr*.94,an]);}
     for(let v=0;v<NV;v++){const A=vs[v],Bv=vs[(v+1)%NV],mx=(A[0]+Bv[0])/2-x,my=(A[1]+Bv[1])/2-y,ml=Math.hypot(mx,my)||1,lit=(mx*lx+my*ly)/ml,t=cl((lit+1)/2,0,1),col=t>.82?'#d9682c':t>.62?'#a8472a':t>.4?'#74331f':t>.2?'#4a2216':'#2a130e';
      B.poly([[x,y],[A[0],A[1]],[Bv[0],Bv[1]]],col);const qq=.62;B.poly([[x+(A[0]-x)*qq+mx*.12,y+(A[1]-y)*qq+my*.12],[x+(A[0]-x)*.95,y+(A[1]-y)*.95],[x+(Bv[0]-x)*.6,y+(Bv[1]-y)*.6]],t>.5?'#c2592c':'#5a2a1a');
      if(t>.55){B.ga(.35+.5*(t-.55)/.45);B.line(A[0],A[1],Bv[0],Bv[1],t>.8?'#ffd45c':'#ff9a3c',1);B.ga(1);}else{B.ga(.5);B.line(A[0],A[1],Bv[0],Bv[1],'#120806',1);B.ga(1);}}
     for(let v=0;v<3;v++){const an=rot2*.9+v*2.3+i,d=r0*(.22+.3*hz(v+i*3)),cx=x+cos(an)*d,cy=y+sin(an)*d*.94,cr=Math.max(1,r0*(.13+.07*hz(v*2+i)));B.disc(cx+lx*cr*.35,cy+ly*cr*.35,cr+.5,'#c2592c');B.disc(cx,cy,cr,'#1a0a06');B.disc(cx-lx*cr*.2,cy-ly*cr*.2,Math.max(1,cr*.6),'#2b140c');}
     for(let v=0;v<4;v++){let px=x+(hz(v*3+i)-.5)*r0*.3,py=y+(hz(v*3+i+1)-.5)*r0*.3,an=rot2+v*1.6+hz(v+i)*.8;for(let sg=0;sg<3;sg++){const nx=px+cos(an)*r0*.2,ny=py+sin(an)*r0*.19;B.line(px,py,nx,ny,'#ff7a2e',1);B.ga(.75);B.line(px,py,nx,ny,'#ffd45c',1);B.ga(1);px=nx;py=ny;an+=(hz(v*7+sg+i)-.5)*1.4;}}
     for(let v=0;v<7;v++){const o=(v-3)/3,an=Math.atan2(uy,ux)+o*1.1,rr=r0*(1.0+.12*(1-Math.abs(o)));B.ga(.85-.5*Math.abs(o));B.disc(x+cos(an)*rr,y+sin(an)*rr,Math.max(1,r0*.2*(1-Math.abs(o)*.5)),Math.abs(o)<.4?'#fff1b0':'#ffb347');B.ga(1);}})};})());
    glow(x,y,r0*1.1,'#ff7a2e',.3);P.blit(sp.cv,x,y,{rot,ox:sp.c,oy:sp.c});
    glow(x+ux*r0*.9,y+uy*r0*.9,r0*1.1,'#ffd45c',.5);
    // 떨어져 나가는 불붙은 파편
    for(let v=0;v<5;v++){const age=(k*9+v*.37)%1,[tx,ty]=pos(Math.max(0,k-age*.08)),sp=(hz(v*4.1+i)-.5)*r0*2.8*(.3+age),px=tx-uy*sp,py=ty+ux*sp,a=1-age;P.ga(a);P.rect(px,py,1+(v%3===0)*2,1+(v%3===0)*2,v%2?'#ff9a3c':'#3a1b12');if(v%2)glow(px,py,3,'#ff7a2e',.6*a);P.ga(1);}
    }
  });
  // 충돌: 불덩이·화염 기둥·충격파·파편
  const ex=q.x,ey=q.y,eR=R*(last?1.7:.78),tH=q.t+q.fall,nf=last?6:3,dur=last?950:640;
  add(tH,dur,(k,p)=>{const f=fn(p),e=ez.out(k),a=1-k;glow(ex,ey,eR*(.8+1.3*e),'#ff4a1a',.7*a);glow(ex,ey,eR*(.5+.8*e),'#ffd45c',.8*a);
   P.ga(a);P.disc(ex,ey,Math.max(1,eR*.58*e+1),'#ff7a2e');P.disc(ex,ey,Math.max(1,eR*.42*e),'#ffd45c');P.disc(ex,ey,Math.max(1,eR*.24*(1-k*.5)),'#ffffff');
   P.ga(1);for(let j=0;j<nf+(last?2:0);j++){const ph=(k*1.25+j*.2)%1,x0=ex+(hz(j*1.7+i)-.5)*eR*1.15+sin(f*.35+j)*eR*.08,y0=ey+eR*.18-eR*(.15+1.15*ph)*(.7+.5*hz(j+3)),rr=eR*.3*(1-ph*.8)*(1-k*.35);if(rr<1)continue;glow(x0,y0,rr*2.2,hot(.3+ph*.6),.55*(1-ph*.5)*a);P.ga(a*(1-ph*.6));P.disc(x0,y0,Math.max(1,rr*.7),hot(.15+ph*.7));P.ga(1);}
   P.ga(1);});
  add(tH,1500,(k)=>{const a=1-k;ell(ex,ey+R*.14,eR*.62,eR*.26,'#140704',.55*a);ell(ex,ey+R*.14,eR*.42,eR*.17,'#ff6a22',.5*a*a);ell(ex,ey+R*.14,eR*.26,eR*.1,'#ffd45c',.5*a*a*a);});
  ring(ex,ey,eR*1.9,'#ffe27a',tH,420,3);ring(ex,ey,eR*2.6,'#ffb347',tH+40,560,2);if(last){ring(ex,ey,eR*3.8,'#ff5a2a',tH+90,720,2);}
  burst(ex,ey,eR*1.3,'#ffd45c','#ff7a2e',tH,last?8:4);
  setTimeout(()=>{F.debris(ex*F.S(),ey*F.S(),{n:last?7:4,cols:['#6b3321','#8a4526','#c2592c'],sp:last?340:250,g:520,dur:820,sz:3,pre:.09,draw:(a,b,s,c,kk,p,ph)=>chunk(a,b,s*(.7+.1*(ph%4)),ph+kk*7,c,'#ffb35c',1-kk*kk)});
   sparks(ex,ey,P.thin?(last?5:3):(last?9:4),['#ffe27a','#ff9a3c','#ffffff','#ff5a2a'],last?300:230,780,true);embers(ex,ey,last?2:1,['#5a4a46','#ff9a3c','#ffd45c'],1100);
   if(last){F.hold(230);F.flash('#fff1d0');setTimeout(shk,140);}else F.hold(75);shk();},tH);
 });
 return waitS(last0+470+300);},
// 에이스번 · 화염볼: 공을 띄워 불을 붙이고 힘껏 걷어차면, 불꽃이 휘감긴 거대한 공이 혜성처럼 날아가 폭발해요
pyroball(c){const m=mk(c,1.28),{S,ax,ay,bx,by,R,sc}=m,tK=542,tF=800,tH=1103,ag=ay+R*.74,gy=by+R*.74,r0=R*.46,r1=R*(.6+.05*sc),TY=Math.min(ay,by)-R*4.2,sd=bx>65?-1:1,x0=bx+sd*R*2.4,
 FC=['#f0803e','#ffc169','#fff3c8'],LAY=[[1.35,'#e2623a',.26,0],[1,'#f0803e',.36,.15],[.7,'#ffb457',.55,.35],[.36,'#fff3c8',.7,.58]],
 // 공 둘레에 붙은 불꽃
 burn=(x,y,r,t,h,a)=>{glow(x,y,r*2.9,'#f58a48',.45*h*a);for(let i=0;i<6;i++){const q=(i-2.5)/2.5;flm(x+q*r*.8,y+r*.35*(1-Math.abs(q)*.4),r*(1.7-.7*Math.abs(q))*h,r*.42,t,i,FC,.8*a);}};
 vig('#2c1408',.26,tH+620,0);
 // ① 톡톡 튀기며 공을 달궈요
 add(0,tK,(k,p)=>{const t=p.age,b=t/181,j=Math.abs(sin(b*PI)),y=ag-r0-j*R*(.9+.28*(b|0)),h=cl((t-120)/320,0,1);ellF(ax,ag+R*.08,R*(.52-.16*j),R*(.15-.05*j),'#1c2a12',.28);if(h>0)burn(ax,y,r0,t,h,1);pyrB(ax,y,r0,t*.013,h,1);});
 for(let i=0;i<3;i++)dustRing(ax,ag,R*.9,i*181+172,300,['#efe7d2','#d9ceb0']);
 // ② 뻥! 하늘로 차올려요
 add(tK,250,(k)=>{const g=1-k;glow(ax,ag-r0,R*(1.2+.8*k),'#ffc169',.6*g);P.ga(.85*g);P.disc(ax,ag-r0,R*(.25+.4*k),'#fff3c8');P.ga(1);});eRingFlat(ax,ag,R*2.2,'#ffc169',tK,420);dustRing(ax,ag,R*1.7,tK,520,['#efe7d2','#d9ceb0']);
 const up=u=>[lerp(ax,lerp(ax,x0,.55),u),lerp(ag-r0,TY,u)],dn=u=>[lerp(x0,bx,u),lerp(TY,by,u)];
 add(tK,235,(k,p)=>{const e=ez.out(k)*.5+k*.5,[x,y]=up(e);tailR(up,Math.max(0,e-.4),e,r0*1.15,LAY,1);burn(x,y,r0,p.age,.7,1);pyrB(x,y,r0,p.age*.03,1,1);});
 // ③ 불꽃 꼬리를 달고 비스듬히 내리꽂혀요
 add(tF,tH-tF,(k,p)=>{const e=ez.in(k)*.5+k*.5,[x,y]=dn(e),r=lerp(r0,r1,k);ellF(bx,gy,R*(.35+.75*k),R*(.1+.22*k),'#241408',.3*k);tailR(dn,Math.max(0,e-.5),e,r*1.25,LAY,1);
  glow(x,y,r*3,'#f58a48',.5);P.ga(.75);P.disc(x,y,r*1.22,'#ffb457');P.ga(1);pyrB(x,y,r,p.age*.03,1,1);for(let i=1;i<6;i++){const[u,v]=dn(Math.max(0,e-i*.07));P.ga(1-i/6);P.rect(u+(hz(i)-.5)*r*1.8,v+(hz(i+4)-.5)*r,i%2?2:1,i%2?2:1,FC[i%3]);}P.ga(1);});
 // ④ 펑: 둥근 불꽃이 부풀고 바닥에 불길이 번져요. 공은 옆으로 튕겨 나가요
 bloom(bx,by,R*3.6,'#f58a48',tH,620,.55);fl1('#ffe9c4',.26,200,tH);
 add(tH,980,(k,p)=>{const t=p.age;if(t<340){const g=1-t/340,e=ez.out(1-g);glow(bx,by,R*3.1,'#f58a48',.65*g);glow(bx,by,R*1.7,'#fff0b8',.75*g);for(let i=0;i<7;i++){const an=i/7*TAU+.4,d=R*(.3+.85*e);P.ga(.6*g);P.disc(bx+cos(an)*d,by+sin(an)*d*.8,R*(.3+.3*e),i%2?'#f58a48':'#ffb457');}P.ga(.8*g);P.disc(bx,by,R*(.4+.6*e),'#ffc97a');P.disc(bx,by,R*(.28+.34*e),'#fff3c8');P.ga(1);}
  for(let i=0;i<4;i++){const s=(t-120-i*75)/720;if(s<=0||s>=1)continue;P.halo(bx+(hz(i+2)-.5)*R*2.6,by-s*R*1.7,R*(.5+.55*s),'#a8a0a0',.3*sin(PI*Math.min(1,s*1.15)));}
  const u=Math.min(1,t/150)*(t>460?Math.max(0,1-(t-460)/480):1);if(u>.02)blaze(bx,gy+R*.2,R*1.8,R*1.45*u,8,t,5,FC,.92*Math.min(1,u*1.4));});
 add(tH,620,(k,p)=>{const x=bx-sd*R*3.2*k,y=by-sin(PI*Math.min(1,k*1.1))*R*1.9+k*k*R*1.1,a=k>.7?(1-k)/.3:1;burn(x,y,r0*(1-.25*k),p.age,.7*(1-k*.6),a);pyrB(x,y,r0*(1-.2*k),-p.age*.02*sd,k<.6?1:0,a);});
 eRingFlat(bx,gy,R*3.1,'#ffb457',tH,560);ring(bx,by,R*2.5,'#ffc169',tH,460,1,.3);
 F.debris(bx*S,by*S,{n:9,cols:['#a96f46','#c98d5e','#8f5a39'],sp:250,g:560,dur:760,sz:3,delay:tH,draw:(a,b,s,c2,k,p,ph)=>chunk(a,b,s*.75,ph+k*5,c2,'#ffcf8a',1-k*k)});
 setTimeout(shk,tK);setTimeout(()=>{shk();sparks(bx,by,10,['#ffc169','#fff3c8','#f58a48'],280,720);},tH);stop1(120,tH+80);
 return wait(1297);},
// 레쿠쟈 · 용의 승천: 빛무리를 두른 용이 몸을 꿈틀대며 하늘로 솟구쳤다가, 초록 화염을 휘감고 포효하며 내리꽂혀요
dragonascent(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,tC=420,tUp=430,tD=tC+tUp-40,tF=480,tH=tD+tF,topY=-R*5,
 G=['#1aa86d','#2fdc8a','#8ff5c0','#d5ffe9','#f4fffa'],NB=big?26:22;
 const upP=t=>t<0?[ax,ay-t*R*4.5]:[ax+sin(t*TAU*1.3)*R*1.0*Math.min(1,t*3)+t*R*.9,lerp(ay,topY,t)];
 const S0x=bx-R*6.5,V=by-topY,diveP=t=>{if(t<=1){const a=Math.min(1,1-t);return[lerp(S0x,bx,t)+sin(t*TAU*1.7)*R*1.1*a*a,lerp(topY,by,t)];}const u=t-1;return[bx+R*6.5*u+-R*5.5*u*u,by+V*u-V*2.7*u*u];};
 // ── 용 에너지 실루엣: 겹겹의 초록 빛 층으로 그린 용의 머리·몸 (브레이브버드의 새처럼 반투명 빛이 겹쳐 입체감을 내요)
 const LAY=[[1.16,'#0a5a37',.85],[1,G[1],1],[.76,G[2],1],[.34,G[3],.9]];
 const head=(x,y,fx,fy,s,al,open,ph)=>{open=open||0;ph=ph||0;const T=(a,b)=>{a*=.84;b*=1.3;return[x+(fx*a-fy*b)*s,y+(fy*a+fx*b)*s];};
  const hornA=[[-.3,-.5],[-1,-.95],[-1.9,-1.3],[-2.8,-1.25],[-2.05,-1.02],[-1.35,-.72],[-.65,-.3]],hornB=[[-.5,-.28],[-1.3,-.42],[-2.2,-.18],[-3,.05],[-2.2,-.02],[-1.4,.0],[-.7,.12]],
   fin=[[-.2,.3],[-.8,.85],[-1.7,1.3],[-1.2,.6],[-1.9,.8],[-1.0,.3],[-.7,.3]],
   sk=[[-1.5,-.3],[-.9,-.55],[-.2,-.64],[.6,-.62],[1.1,-.5],[1.6,-.34],[2.15,-.24],[2.5,-.1],[2.55,.06],[2.25,.15],[1.3,.2],[.3,.24],[-.4,.34],[-1.5,.45]],
   hi=[[-1.1,-.5],[-.2,-.6],[.6,-.58],[1.1,-.46],[1.6,-.32],[2.1,-.22],[1.6,-.14],[.6,-.2],[-.4,-.24]],
   jaw0=[[.1,.28],[1.0,.3],[1.9,.27],[2.25,.2],[2.1,.38],[1.3,.52],[.6,.62],[0,.64],[-.4,.46]],hg=[.1,.3],co=Math.cos(open),si=Math.sin(open),
   jaw=jaw0.map(q=>{const dx=q[0]-hg[0],dy=q[1]-hg[1];return[hg[0]+dx*co-dy*si,hg[1]+dx*si+dy*co];}),parts=[hornA,hornB,fin,sk,jaw];
  glow(...T(.6,0),s*3,G[1],.14*al);
  // 휘날리는 수염 (빛줄기)
  for(let w2=0;w2<2;w2++){const wp=[];for(let i=0;i<=15;i++){const a=2.1-i*.34,b=.12+w2*.14+Math.sin(ph*3-i*.6+w2)*.3*(i/15)+i*.045;wp.push(T(a,b));}rib(wp,u=>s*.11*(1-u)+.4,G[1],.55*al);rib(wp,u=>s*.06*(1-u)+.3,w2?G[4]:G[3],.9*al);}
  LAY.forEach(([mu,col,aa])=>parts.forEach(pt=>{P.ga(aa*al);P.poly(pt.map(q=>T(.5+(q[0]-.5)*mu,q[1]*mu)),col);}));
  if(open>.05){P.ga(al*.5);P.poly([T(.3,.26),T(2.1,.22),T(1.4,.26+Math.sin(open)*1.1),T(.5,.3+Math.sin(open)*.6)],'#0d6b43');P.ga(1);}
  P.ga(al*.4);P.poly(hi.map(q=>T(.5+(q[0]-.5)*.75,q[1]*.75)),G[4]);
  P.ga(al*.85);for(let i=0;i<6;i++){const a=.55+i*.3;P.poly([T(a,.2),T(a+.13,.2),T(a+.06,.2+.15)],G[4]);}
  for(let i=0;i<5;i++){const a=.75+i*.3,jy=Math.sin(open)*(a-.1);P.poly([T(a,.3+jy),T(a+.12,.3+jy),T(a+.06,.17+jy*.9)],G[4]);}
  // 눈: 눈매 날카로운 하얀 빛
  const e0=T(.8,-.22);P.ga(al*.7);P.poly([T(.3,-.17),T(.78,-.5),T(1.35,-.38),T(.8,-.02)],'#0d6b43');P.ga(1);glow(e0[0],e0[1],s*.8,G[3],.9*al);P.ga(al);P.poly([T(.42,-.17),T(.78,-.4),T(1.22,-.31),T(.8,-.08)],G[4]);P.ga(1);};
 // ── 몸통: 꿈틀대는 에너지 몸 · 등줄기 가시 · 몸을 휘감는 빛줄기
 const snake=(hd,tHd,n,lag,Rw,al,ph,amp,open)=>{const raw=[];for(let i=0;i<=n;i++)raw.push(hd(tHd-i*lag));
  const nrm=(arr,i)=>{const a=arr[Math.max(0,i-1)],b=arr[Math.min(n,i+1)];let tx=a[0]-b[0],ty=a[1]-b[1];const l=Math.hypot(tx,ty)||1;return[tx/l,ty/l];};
  const pts=raw.map((q,i)=>{const[tx,ty]=nrm(raw,i),o=Math.sin(ph-i*.5)*amp*Math.min(1,i/5)*(1-i/n*.3);return[q[0]-ty*o,q[1]+tx*o];});
  const TT=pts.map((q,i)=>nrm(pts,i)),w=u=>Rw*(.8+.2*Math.min(1,u*5))*(1-.8*Math.pow(u,1.1))+.4,W=pts.map((q,i)=>w(i/n));
  rib(pts,u=>w(u)*3.1,G[1],.09*al);rib(pts,u=>w(u)*2.1,G[2],.12*al);for(let i=0;i<=n;i+=3)glow(pts[i][0],pts[i][1],W[i]*3.4,G[1],.2*al);
  LAY.forEach(([mu,col,aa])=>{
   for(let i=2;i<n-1;i+=2){const[tx,ty]=TT[i],nx=-ty,ny=tx,q=pts[i],ww=W[i],h=ww*(1.15+.5*sin(i*1.7))*(i<12?1.25:1)*(1-i/n*.55)*mu,E=[q[0]-nx*ww*.9*mu,q[1]-ny*ww*.9*mu];
    P.ga(aa*al);P.poly([[E[0]+tx*ww*.4*mu,E[1]+ty*ww*.4*mu],[E[0]-tx*ww*.4*mu,E[1]-ty*ww*.4*mu],[E[0]-nx*h-tx*ww*1.2,E[1]-ny*h-ty*ww*1.2]],col);}
   rib(pts,u=>w(u)*mu,col,aa*al);});
  P.ga(1);
  const hl=pts.map((q,i)=>[q[0]+TT[i][1]*W[i]*.38,q[1]-TT[i][0]*W[i]*.38]);rib(hl,u=>w(u)*.22,G[4],.75*al);
  P.ga(al);for(let i=1;i<n;i++){if(i%5!==2)continue;const[tx,ty]=TT[i],nx=-ty,ny=tx,q=pts[i],ww=W[i];P.ga(al*.6);P.line(q[0]-nx*ww*.9,q[1]-ny*ww*.9,q[0]+nx*ww*.9,q[1]+ny*ww*.9,G[4],1);}P.ga(1);
  // 몸을 휘감아 도는 에너지 줄기
  for(let s=0;s<2;s++){let pa=null;for(let i=1;i<n-1;i++){const[tx,ty]=TT[i],nx=-ty,ny=tx,o=Math.sin(ph*1.4-i*.75+s*PI)*W[i]*1.45,q=[pts[i][0]+nx*o,pts[i][1]+ny*o];if(pa){P.ga(al*(1-i/n)*.9);P.line(pa[0],pa[1],q[0],q[1],s?G[3]:G[4],1);}pa=q;}P.ga(1);}
  const h0=pts[0],h1=pts[3];let fx=h0[0]-h1[0],fy=h0[1]-h1[1];const l=Math.hypot(fx,fy)||1;fx/=l;fy/=l;head(h0[0],h0[1],fx,fy,Rw*1.3,al,open,ph);return{pts,W,TT,fx,fy};};
 vig('#03140c',.42,tH+800,0);
 // 1) 기 모으기
 gather(ax,ay,R*1.5,[G[2],G[3],G[4]],tC,24);
 add(0,tC,(k)=>{const e=ez.out(k);glow(ax,ay,R*(.9+1.4*e),G[1],.55*e);
  for(let j=0;j<3;j++){const q=((k*1.6)+j/3)%1,r=R*(.5+q*1.6);rgA(fq(q)*e,ax,ay+R*.5,r,Math.max(2,R*.12),G[2],.8,.4);}P.ga(1);
  for(let s=0;s<2;s++){let pa=null;for(let i=0;i<16;i++){const t=i/16,an=k*9+s*PI+t*5,rr=R*(1.1-.5*t)*e,q=[ax+cos(an)*rr,ay+R*.5-t*R*3.2*e];if(pa){P.ga((1-t)*.8*e);P.line(pa[0],pa[1],q[0],q[1],s?G[3]:G[2],2);}pa=q;}}P.ga(1);});
 // 2) 솟구침
 add(tC,tUp+200,(k,p)=>{const th=lerp(-.04,1.9,ez.in(k)),hp=upP(th),a=th>1.55?Math.max(0,(1.9-th)/.35):1,ph=p.age/90;
  glow(hp[0],hp[1],R*2.8,G[1],.5*a);const r=snake(upP,th,NB,.03,R*.6,a,ph,R*.5,0);
  for(let i=0;i<14;i++){const q=r.pts[2+i*2];if(!q)continue;const t=(k*3+hz(i))%1;P.ga(a*(1-t)*.9);shard(q[0]+(hz(i)-.5)*R*1.6,q[1]+t*R*.8,-PI/2,R*.22,i%2?G[3]:G[2]);}P.ga(1);glow(hp[0],hp[1],R*1.2,G[3],.6*a);});
 add(tC-30,300,(k)=>{const e=ez.out(k),a=1-k;glow(ax,ay,R*(1+2*e),G[2],.7*a);P.ringGlow(ax,ay+R*.5,R*(.8+3*e),Math.max(2,R*.28*a),G[3],.9*a,.4);flare(ax,ay,R*(.6+1*e),G[3],a,k*2);});
 // 3) 하늘 끝 번쩍임
 add(tC+tUp-80,420,(k,p)=>{const e=ez.out(k),a=1-k,f=fn(p),cx0=lerp(ax+R*.9,bx-R*5,.5);glow(cx0,R*.5,R*(2+5*e),G[1],.6*a);glow(cx0,R*.5,R*(1+2*e),G[4],.8*a);
  P.ringGlow(cx0,R*.5,R*(1+4.4*e),Math.max(1.5,R*.3*a),G[3],.7*a,.6);
  for(let i=0;i<9;i++){const an=PI*(.08+.84*hz(i*3+1)),d=R*(1+4.6*e)*(.45+.55*hz(i)),x=cx0+cos(an)*d*1.25,y=R*.5+sin(an)*d*.8+k*k*R*1.2;twk(x,y,R*(.34+.26*hz(i+4))*(1-k*.5),0,[G[1],G[2],G[4]],a);}
  P.ga(1);});
 // 4) 급강하: 포효하는 용이 초록 화염을 휘감고 내리꽂아요
 add(tD,tF+40,(k,p)=>{const kk=Math.min(1,k*(tF+40)/tF),th=lerp(-.1,1.02,ez.in(kk)*.55+kk*.45),hp=diveP(th),f=fn(p),ph=p.age/80;
  const b2=diveP(th-.06),ang=Math.atan2(hp[1]-b2[1],hp[0]-b2[0]),ux=cos(ang),uy=sin(ang),nx=-uy,ny=ux,cl2=R*(4+6*k),W=R*(1.5+1.2*k);
  [[1,G[1],.1],[.65,G[2],.15],[.35,G[3],.22]].forEach(([mu,col,aa])=>{P.ga(aa);P.poly([[hp[0]+ux*R,hp[1]+uy*R],[hp[0]-ux*cl2+nx*W*mu,hp[1]-uy*cl2+ny*W*mu],[hp[0]-ux*cl2-nx*W*mu,hp[1]-uy*cl2-ny*W*mu]],col);});P.ga(1);
  glow(hp[0],hp[1],R*3.2,G[1],.7);const r=snake(diveP,th,NB,.04,R*.7,1,ph,R*.45,.25+.35*kk);
  for(let i=0;i<12;i++){const q=r.pts[1+i*2];if(!q)continue;const pts2=[];for(let j=0;j<=6;j++){const t=j/6;pts2.push([q[0]-ux*R*(.4+2.2*t)+nx*sin(ph*2+i+t*4)*R*.35*t,q[1]-uy*R*(.4+2.2*t)+ny*sin(ph*2+i+t*4)*R*.35*t]);}rib(pts2,u=>R*.3*(1-u)+.3,i%3===0?G[4]:G[3],.55*(1-i/16));}
  for(let i=0;i<9;i++){const o=(i-4)*R*.3,len=R*(2+hz(i)*3);P.ga(.6*(1-Math.abs(i-4)/6));P.line(hp[0]+nx*o-ux*R*.8,hp[1]+ny*o-uy*R*.8,hp[0]+nx*o-ux*(R*.8+len),hp[1]+ny*o-uy*(R*.8+len),i%2?G[2]:G[4],1);}P.ga(1);});
 // 5) 충돌: 거대한 용의 머리가 빛으로 솟아 포효해요
 add(tH,900,(k,p)=>{const e=ez.out(k),a=1-k,f=fn(p);
  glow(bx,by,R*(1.8+3.8*e),G[1],.85*a);glow(bx,by,R*(1+1.8*e),G[4],.95*a);
  const ph=ez.out(Math.min(1,k*2.4)),yb=by+R*.6,Hh=(by+R*6)*ph,Wd=R*(1.05+.6*ph)*(1-k*.75);
  const yT=Math.max(0,yb-Hh),hT=yb-yT;P.vfade(bx,yT,hT,Wd*.7,Wd*1.7,G[1],.42*a,.7,.08);
  P.vfade(bx,yT,hT,Wd*.45,Wd,G[2],.62*a,.62,.08);
  P.vfade(bx,yT,hT,Wd*.18,Wd*.45,G[4],.95*a,.55,.06);
  for(let s=0;s<3;s++){let pa=null;for(let i=0;i<=22;i++){const t=i/22,y=yb-Hh*t,x=bx+sin(t*13-k*14+s*2.1)*Wd*1.25*(1-t*.5);if(pa){P.ga(a*(1-t*.5)*.9);P.line(pa[0],pa[1],x,y,s%2?G[3]:G[2],2);}pa=[x,y];}}P.ga(1);
  P.ringGlow(bx,by+R*.6,R*(1+4.2*e),Math.max(2,R*.32*a),G[3],.9*a,.42);
  for(let i=0;i<16;i++){const an=i/16*TAU+.1;P.ray(bx,by,an,R*(1.2+3.2*e)*(i%2?.6:1),Math.max(1,R*.1*a),i%2?G[3]:G[4],.9*a);}
  for(let i=0;i<22;i++){const t=(k*.9+hz(i))%1,x=bx+(hz(i*3)-.5)*R*3.2,y=by+R*.6-t*R*(3+4*hz(i+5));P.ga((1-t)*a*1.4);shard(x,y,-PI/2,R*.18,i%2?G[3]:G[2]);}P.ga(1);});
 add(tH,760,(k,p)=>{const th=1.02+.58*ez.out(Math.min(1,k*1.1)),a=k>.65?Math.max(0,(1-k)/.35):1;snake(diveP,th,NB,.04,R*.7,a,p.age/80,R*.4,.12+.6*Math.min(1,k*2.6));});
 ring(bx,by,R*3.4,G[1],tH,560,2);ring(bx,by,R*4.8,G[3],tH+120,660,1);ring(bx,by,R*6.4,G[2],tH+260,720,1);
 setTimeout(()=>{F.hold(150);F.flash('#d9ffe9');shk();setTimeout(shk,160);setTimeout(shk,320);sparks(bx,by,28,[G[4],G[3],G[2],G[1]],320,900);},tH);
 return waitS(tH+160);},
// 거북왕 · 하이드로캐논: 사방의 물이 대포로 빨려 들어가 압축되고, 소용돌이치는 굵은 물대포가 상대를 때려 거대한 물기둥으로 터져요
hydrocannon(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx),
 W=['#0b3f94','#1f74e0','#5fb8ff','#bfeaff','#ffffff'],tC=520,tS=180,tHit=tC+tS,tE=tC+820,Wb=R*(big?.85:.72),yb=by+R*.9,Sx=big?1.2:1;
 const bub=(x,y,r,al)=>{P.ga(.8*al);P.ring(x,y,Math.max(2,r),W[3],1,true);P.ga(al);P.rect(x-r*.4,y-r*.45,1,1,W[4]);P.ga(1);};
 vig('#031a3a',.4,tE+1000,0);
 // 1) 물 모으기: 소용돌이치는 물줄기가 대포 앞으로 감겨 들어가요
 add(0,tC,(k)=>{const e=ez.in(k);glow(ax,ay,R*(.9+1.4*e),W[1],.5*e);glow(ax,ay,R*(.4+.7*e),W[3],.75*e);
  for(let s=0;s<4;s++){const pts=[],base=s/4*TAU+k*8;for(let i=0;i<=16;i++){const t=i/16,an=base+t*3.8,rr=R*(2.5-2.1*e)*(1-t*.75)+R*.2*t;pts.push([ax+cos(an)*rr,ay+sin(an)*rr*.85]);}
   rib(pts,u=>R*.2*Math.sin(u*PI)*e+.4,W[1],.85*e);rib(pts,u=>R*.1*Math.sin(u*PI)*e+.3,W[3],.9*e);}
  for(let i=0;i<10;i++){const an=hz(i)*TAU+k*3,d=R*(2.4-2*e)*(.6+.5*hz(i+3));bub(ax+cos(an)*d,ay+sin(an)*d*.85,R*(.12+.12*hz(i+5)),Math.min(1,k*3));}
  rgA(e,ax,ay+R*.7,R*(1+1.2*e),Math.max(2,R*.15),W[2],.7,.38);});
 setTimeout(shk,tC-30);
 // 2) 물대포: 꼬이며 흐르는 물줄기가 끊김 없이 이어지다 둥근 머리로 끝나요 (머리와 몸통이 한 덩어리)
 add(tC,tE-tC+360,(k,p)=>{const kt=p.age,g=ez.out(cl(kt/tS,0,1)),tl=kt>tE-tC?cl((kt-(tE-tC))/360,0,1):0,a=1-tl,Wd=Wb*(1-tl*.8)*(.95+.05*sin(kt*.07)),Br=Wd*1.22,Lg=Math.max(2,(L+R*.45)*g),tx=ax+ux*Lg,ty=ay+uy*Lg,hx=tx-ux*Br,hy=ty-uy*Br,wo=u=>sin(u*8-kt*.025)*R*.07*(1-u*.6),W1=jetW(Lg,Wd,Br,.12);
  glow(hx,hy,Br*2.2,W[2],.45*a);
  jet(ax,ay,ux,uy,Lg,Wd,Br,.12,wo,[[1.22,W[0],.8],[1,W[1],1],[.74,W[2],.95],[.42,W[3],.95]],a);
  // 꼬이며 흐르는 하얀 물살: 줄기 폭을 따라 머리 안쪽까지 감겨 들어가요
  for(let s=0;s<3;s++){const q=[];for(let i=0;i<=30;i++){const t=i/30*.985,o=wo(t)+sin(t*13-kt*.03+s*2.1)*W1(t)*.62;q.push([ax+ux*Lg*t+nx*o,ay+uy*Lg*t+ny*o]);}rib(q,u=>R*.06*Math.sin(u*PI)+.4,W[4],.85*a);}
  for(let i=0;i<5;i++){const t=(kt*.0014+i/5)%1;glow(ax+ux*Lg*t,ay+uy*Lg*t,Math.max(2,W1(t)*1.8),W[3],.28*a);}
  for(let i=0;i<14;i++){const t=(kt*.0016+hz(i))%1,o=(hz(i*3)-.5)*Wd*2.1;bub(ax+ux*Lg*t+nx*o,ay+uy*Lg*t+ny*o,R*(.1+.1*hz(i+4)),a*(1-t*.5));}
  for(let i=0;i<16;i++){const t=(kt*.002+hz(i+7))%1,o=(hz(i*5)>.5?1:-1)*Wd*(1+hz(i+2)*1.0);P.ga(a*(1-t));P.line(ax+ux*Lg*t+nx*o,ay+uy*Lg*t+ny*o,ax+ux*(Lg*t-R*.5)+nx*o,ay+uy*(Lg*t-R*.5)+ny*o,W[3],1);}P.ga(1);
  // 머리에서 부서지는 물거품과 둘레의 물방울
  for(let i=0;i<12;i++){const v=(kt*.0034+hz(i+3))%1,an=ang+(hz(i*2+1)-.5)*2.5,d=Br*(.45+.75*v);P.ga(.85*a*Math.sin(v*PI));P.disc(hx+cos(an)*d,hy+sin(an)*d,Math.max(1,R*(.07+.09*hz(i+2))*(1-v*.4)),i%3?W[4]:W[3]);}P.ga(1);
  for(let i=0;i<6;i++){const an=hz(i)*TAU+kt*.004,d=Br*(1.1+.45*hz(i+3));bub(hx+cos(an)*d,hy+sin(an)*d,R*(.07+.07*hz(i+5)),a*.9);}
  glow(ax,ay,R*1.5,W[3],.65*a);flare(ax,ay,R*.9,W[4],a,ang);});
 // 3) 명중: 물줄기가 부딪힌 자리에서 물이 왕관처럼 잇달아 튀고, 발밑에 물거품이 고여요
 wHit(bx,by,yb,R*Sx,W,tHit,tE-tHit+240,ang);
 for(let i=0;i<7;i++)setTimeout(shk,tHit+i*115);
 setTimeout(()=>{fl0('#dff3ff');sparks(bx,by,12,[W[4],W[3],W[2]],260,640,true);},tHit);
 // 4) 마무리: 물기둥이 솟았다가 동그란 물결을 남기며 가라앉아요
 wEnd(bx,by,yb,R*Sx,W,tE,3.7);
 stop1(130,tE+70);setTimeout(()=>{fl0('#e6f6ff');shk();setTimeout(shk,140);setTimeout(shk,300);sparks(bx,by,18,[W[4],W[3],W[2]],320,860,true);},tE);
 return waitS(tE+200);},
// 이상해꽃 · 솔라빔: 햇빛을 모아 꽃봉오리에 빛이 가득 차면 → 눈부신 광선을 쏴요
solarbeam(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=900,tB=720,tH=tC+120,ang=Math.atan2(by-ay,bx-ax),ux=cos(ang),uy=sin(ang),nx=-uy,ny=ux,Ln=Math.hypot(bx-ax,by-ay)||1,Y=['#3f9a24','#9be34a','#f4f27a','#fffbd0','#ffffff'];
 // 1) 햇빛 모으기: 하늘에서 빛줄기가 쏟아져 모이고, 꽃잎이 활짝 열리며 태양이 차올라요
 add(0,tC+60,(k,p)=>{const t=p.age/1000,e=ez.in(k),f=fn(p);P.fill('#fff7a0',.16*Math.sin(k*PI));
  for(let i=0;i<7;i++){const sx=ax+(i-3)*R*2.3,w=R*(.35+.15*sin(t*3+i)),al=(.12+.1*sin(t*5+i*2))*e;P.ga(al);P.poly([[sx-w,-6],[sx+w,-6],[ax+w*.15,ay],[ax-w*.15,ay]],Y[3]);P.ga(Math.min(1,al*3));P.line(sx,-6,ax,ay,Y[2],1);}P.ga(1);
  for(let i=0;i<22;i++){const u=((hz(i)+k*(1.3+hz(i+2)))%1),x0=ax+(hz(i+5)-.5)*R*8,x=lerp(x0,ax,ez.in(u)),y=lerp(-6,ay,ez.in(u));P.ga(.3+.7*u);P.rect(x,y,1+(i%3===0),2+(i%2),i%2?Y[2]:Y[4]);}P.ga(1);
  glow(ax,ay,R*(.9+2*e),Y[2],.55*e);glow(ax,ay,R*(.45+.8*e),Y[4],.85*e);
  for(let i=0;i<14;i++){const an=i/14*TAU+t*1.6,L=R*(.5+1.5*e)*(i%2?.55:1);P.ray(ax,ay,an,L,Math.max(1,R*.06),i%2?Y[2]:Y[3],.8*e);}
  const n=8;for(let i=0;i<n;i++){const an=i/n*TAU+t*.8,rr=R*(.35+.55*e),cx=ax+cos(an)*rr,cy=ay+sin(an)*rr*.85,L=R*(.15+.5*e),W2=R*.14*e,ca=cos(an),sa=sin(an);
   P.poly([[cx+ca*L,cy+sa*L],[cx-sa*W2,cy+ca*W2],[cx-ca*L*.4,cy-sa*L*.4],[cx+sa*W2,cy-ca*W2]],Y[1]);P.poly([[cx+ca*L*.85,cy+sa*L*.85],[cx-sa*W2*.4,cy+ca*W2*.4],[cx-ca*L*.1,cy-sa*L*.1]],Y[3]);}
  P.disc(ax,ay,Math.max(1,R*(.12+.32*e)),Y[3]);P.disc(ax,ay,Math.max(1,R*(.06+.16*e)),Y[4]);});
 // 2) 광선: 겹겹의 빛 + 꼬여 도는 두 가닥 + 앞으로 달려 나가는 빛의 고리
 add(tC,tB,(k,p)=>{const t=p.age/1000,f=fn(p),g=k<.12?ez.out(k/.12):1,a=k>.8?(1-k)/.2:1,w=R*(.42+.07*sin(f*1.7))*a*g,ex=ax+(bx-ax)*g,ey=ay+(by-ay)*g,N=P.thin?11:16;
  const q=(ww,col,al)=>{const Lf=[],Rt=[];for(let j=0;j<=N;j++){const s2=j/N,wv=ww*(1+.1*sin(t*22+j*1.4))*(.06+.94*Math.min(1,s2*5))*capR(s2),x=lerp(ax,ex,s2),y=lerp(ay,ey,s2);Lf.push([x+nx*wv,y+ny*wv]);Rt.push([x-nx*wv,y-ny*wv]);}P.ga(al);P.poly(Lf.concat(Rt.reverse()),col);};
  glow(lerp(ax,ex,.5),lerp(ay,ey,.5),Ln*.35*g+R,Y[1],.18*a);
  q(w*2.1,Y[0],.5);q(w*1.5,Y[1],.9);q(w*.95,Y[2],1);q(w*.5,Y[3],1);q(w*.22,Y[4],1);P.ga(1);
  const nb=P.thin?18:24,nr=P.thin?4:6,nj=16;P.ga(a);for(let st=0;st<2;st++){const bp=[];for(let j=0;j<=nb;j++){const s2=j/nb*g,off=sin(s2*Ln/R*2.2-t*14+st*PI)*w*1.15;bp.push([ax+ux*Ln*s2+nx*off,ay+uy*Ln*s2+ny*off]);}P.path(bp,Y[1],3);P.path(bp,st?Y[3]:Y[2],1);}P.ga(1);
  for(let i=0;i<nr;i++){const s2=((i/nr+t*2)%1)*g,x=ax+ux*Ln*s2,y=ay+uy*Ln*s2,r=w*1.7,rp=[];P.ga(a*(1-s2*.4));for(let j=0;j<nj;j++){const th=j/nj*TAU;rp.push([x+nx*cos(th)*r+ux*sin(th)*r*.4,y+ny*cos(th)*r+uy*sin(th)*r*.4]);}P.path(rp,Y[3],1,true);}P.ga(1);
  for(let i=0;i<24;i++){const s2=((i/24+k*3)%1)*g,x=lerp(ax,ex,s2),y=lerp(ay,ey,s2),o=(hz(i*2.3)-.5)*w*3.4;P.ga(a);P.rect(x+nx*o,y+ny*o,1+(i%4===0),1+(i%4===0),i%2?Y[4]:Y[1]);}P.ga(1);
  glow(ax,ay,R*1.7,Y[3],.9*a);glow(ex,ey,R*1.9,Y[2],.8*a*g);
  for(let i=0;i<4;i++){const an=i*PI/2+ang;P.ray(ax,ay,an,R*(1.1+.4*sin(f))*(i%2?.6:1),Math.max(1,R*.07),Y[4],.9*a);}});
 // 3) 명중: 눈부신 폭발 + 하늘로 솟는 빛기둥 + 빛의 꽃잎이 활짝 펴져요
 add(tH,tB+300,(k,p)=>{const t=p.age/1000,f=fn(p),e=ez.out(Math.min(1,k*1.5)),a=k>.6?(1-k)/.4:1;
  glow(bx,by,R*(1.4+2.2*e),Y[2],.85*a);glow(bx,by,R*(.7+1.1*e),Y[4],.8*a);
  const H=R*(2+4*e),pw=R*(.55+.4*e)*(k<.5?1:a);const yT=Math.max(0,by-H),hT=by+R*.3-yT;P.vfade(bx,yT,hT,pw*.35,pw,Y[2],.7*a,.75,.12);P.vfade(bx,yT,hT,pw*.15,pw*.5,Y[4],.7*a,.7,.12);
  P.ga(a);P.disc(bx,by,Math.max(1,R*(.4+.9*e)),Y[2]);P.disc(bx,by,Math.max(1,R*(.25+.55*e)),Y[4]);P.ga(1);
  for(let i=0;i<16;i++){const an=i/16*TAU+k*3,L=R*(.8+2.8*e)*(i%2?.6:1);P.ray(bx,by,an,L,Math.max(1,R*.07*a),i%2?Y[2]:Y[3],.9*a);}
  const n=8;for(let i=0;i<n;i++){const an=i/n*TAU+.2+k*1.2,rr=R*(.6+2*e),cx=bx+cos(an)*rr,cy=by+sin(an)*rr*.8,L=R*(.35+.5*e),W2=R*.17,ca=cos(an),sa=sin(an);P.ga(a);P.poly([[cx+ca*L,cy+sa*L],[cx-sa*W2,cy+ca*W2],[cx-ca*L*.4,cy-sa*L*.4],[cx+sa*W2,cy-ca*W2]],Y[1]);P.poly([[cx+ca*L*.85,cy+sa*L*.85],[cx-sa*W2*.4,cy+ca*W2*.4],[cx-ca*L*.1,cy-sa*L*.1]],Y[3]);P.ga(1);}});
 ring(bx,by,R*3,Y[2],tH,520,2);ring(bx,by,R*4.4,Y[1],tH+130,620,1);eRingFlat(bx,by+R*.7,R*4.4,Y[1],tH,720);vig('#fff7a0',.2,760,tH-40);
 F.debris(bx*m.S,by*m.S,{n:22,cols:[Y[0],Y[1],'#2f8f2a'],sp:300,g:420,dur:900,sz:3,delay:tH,pre:.09,draw:(a2,b2,s2,c2)=>{P.poly([[a2,b2-s2*1.3],[a2+s2*.6,b2],[a2,b2+s2*1.3],[a2-s2*.6,b2]],c2);}});
 setTimeout(()=>{F.hold(140);F.flash('#fffbd0');shk();setTimeout(shk,150);sparks(bx,by,22,[Y[2],Y[3],Y[4]],280,850);},tH);
  // 전설이 쓸 때: 맞은 자리에 햇살 꽃이 겹겹이 피고 황금 꽃잎과 꽃가루가 흩날려요
 if(c.lg){const SP=[['#f6c945','#fff0a0','#ffffff'],['#9be34a','#e2f9a4','#ffffff']];dimH('#1c2208',.32,tH+760);
  add(tH+30,980,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/320)),o=t<520?1:Math.max(0,1-(t-520)/460);for(let q=0;q<2;q++){const n=q?10:12;for(let i=0;i<n;i++){const an=i/n*TAU+(q?-1:1)*t*.0005+q*.3,d=R*(q?1:1.75)*e;ptl(bx+cos(an)*d,by+sin(an)*d*.92,R*(q?.92:1.12)*e,an,SP[(i+q)%2],.88*o);}}glow(bx,by,R*1.3,'#fffbd0',.7*o);});
  add(tH+240,900,k=>{const n=P.thin?10:18;for(let i=0;i<n;i++){const an=i*2.4,d=R*(1.6+2.4*ez.out(k)*(.6+.5*hz(i)));ptl(bx+cos(an)*d+sin(k*6+i)*R*.2,by+sin(an)*d*.75+k*k*R*1.4,R*.44,an+k*4,SP[i%2],Math.min(1,k*6)*Math.min(1,(1-k)*2));}});
  motes(bx,by,R*2.6,['#fff6b0','#ffffff','#d8f59a'],620,18);rg(bx,by,R*4.2,'#fff2a0',tH+160,640,.7);}
return waitS(tH);},
});
// ── 도트 주먹: 팔레트 도트를 직접 찍어 만든 돌 건틀릿(한 번만 생성해 회전해서 찍어요)
const pixFist=()=>{const W=72,H=40,G=[];for(let y=0;y<H;y++)G.push(new Array(W).fill(null));
  const RA=['#14151c','#232531','#31344a','#434861','#585e7a','#727992','#939ab3','#b6bdd2','#d8dded','#f3f5fb'],RED=['#5d6a86','#a9bbdb','#ffffff','#e6eefc','#ffffff'];
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  // 다각형을 도트로 채움(안티앨리어싱 없음). 윗줄/왼쪽은 밝게, 아랫줄/오른쪽은 어둡게 한 칸씩 깎아 면 느낌을 내요
  const fill=(pts,tone,o)=>{o=o||{};const pal=o.pal||RA;let y0=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[1])))),y1=Math.min(H-1,Math.ceil(Math.max(...pts.map(p=>p[1]))));
   const rows=[];for(let y=y0;y<=y1;y++){const xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];const ya=a[1],yb=b[1],yy=y+.5;if((ya<=yy&&yb>yy)||(yb<=yy&&ya>yy))xs.push(a[0]+(yy-ya)/(yb-ya)*(b[0]-a[0]));}xs.sort((p,q)=>p-q);
    for(let k=0;k+1<xs.length;k+=2){const xa=Math.ceil(xs[k]-.5),xb=Math.ceil(xs[k+1]-.5)-1;if(xb>=xa)rows.push([y,xa,xb]);}}
   const top=rows.length?Math.min(...rows.map(r=>r[0])):0,bot=rows.length?Math.max(...rows.map(r=>r[0])):0;
   for(const[y,xa,xb]of rows){for(let x=xa;x<=xb;x++){if(x<0||x>=W)continue;let t=tone;
     if(o.bevel!==0){if(y===top||x===xa)t+=1;if(y===bot||x===xb)t-=1;if(y===top&&x===xa)t+=0;}
     if(o.tex&&rnd()<o.tex)t+=rnd()<.5?-1:1;G[y][x]=typeof o.col==='string'?o.col:pal[Math.max(0,Math.min(pal.length-1,t))];}}};
  const line=(x0,y0,x1,y1,col)=>{x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(;;){if(x0>=0&&x0<W&&y0>=0&&y0<H)G[y0][x0]=col;if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}};
  const px=(x,y,col)=>{if(x>=0&&x<W&&y>=0&&y<H)G[y][x]=col;};
  const disc=(cx,cy,r,tone,o)=>{const pts=[];for(let i=0;i<20;i++){const a=i/20*Math.PI*2;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}fill(pts,tone,o);};
  // ① 손목 갑옷(왼쪽): 비스듬한 면 3개 + 붉은 홈 두 줄
  fill([[3,9],[26,7],[27,13],[4,15]],6);                       // 윗면(밝음)
  fill([[4,15],[27,13],[28,28],[5,30]],4,{tex:.05});           // 앞면
  fill([[5,30],[28,28],[26,33],[7,34]],2);                     // 아랫면(어두움)
  fill([[2,10],[4,15],[5,30],[3,29]],3);                       // 왼쪽 모서리 면
  for(const ox of [0,5]){fill([[10+ox,17],[13+ox,17],[13+ox,24],[10+ox,24]],0,{col:RED[1],bevel:0});fill([[11+ox,18],[12+ox,18],[12+ox,23],[11+ox,23]],0,{col:RED[2],bevel:0});px(11+ox,18,RED[4]);px(11+ox,19,RED[3]);}
  line(6,27,26,25,RA[2]);line(6,28,26,26,RA[6]);
  // ② 검은 커프 + 붉은 빛 띠
  fill([[27,8],[35,7],[35,33],[27,32]],1,{bevel:0});fill([[29,9],[33,9],[33,32],[29,31]],0,{col:RED[1],bevel:0});fill([[30,9],[32,9],[32,31],[30,31]],0,{col:RED[2],bevel:0});for(let y=10;y<31;y+=1)px(31,y,RED[3]);
  line(27,10,35,9,RA[3]);line(27,31,35,32,RA[0]);
  // ③ 주먹 덩어리: 돌처럼 각진 큰 면들(손등)
  fill([[34,10],[46,6],[58,8],[58,32],[46,34],[34,31]],3,{bevel:0});
  fill([[36,11],[46,7],[56,9],[52,15],[38,17]],6,{tex:.06});                     // 윗면 큰 돌
  fill([[38,17],[52,15],[55,27],[40,30]],4,{tex:.06});                           // 가운데 큰 돌
  fill([[40,30],[55,27],[57,32],[46,34],[38,32]],2,{tex:.04});                   // 아래 그늘 돌
  // ④ 엄지: 손가락 아래로 접힌 돌(먼저 그려 손가락이 덮게)
  fill([[44,30],[60,28],[64,32],[60,37],[46,37]],4,{tex:.06});line(46,32,60,30,RA[7]);line(47,36,60,36,RA[1]);
  // ⑤ 네 손가락: 앞쪽에 쌓인 각진 돌 마디(위→아래), 마디마다 어두운 틈
  const FB=[[7,15,66],[15,22,69],[22,29,68],[29,35,63]];
  for(const[y0,y1,xe]of FB){const poly=[[53,y0],[xe-3,y0-1],[xe,y0+2],[xe,y1-2],[xe-3,y1],[53,y1]];
   fill(poly,5,{tex:.07});fill([[xe-9,y0+2],[xe-4,y0+2],[xe-1,y0+4],[xe-1,y1-3],[xe-4,y1-2],[xe-9,y1-2]],6,{tex:.05});
   for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];line(p[0],p[1],q[0],q[1],RA[1]);}
   line(54,y0+1,xe-4,y0,RA[8]);px(xe-5,y0+3,RA[9]);px(xe-4,y0+3,RA[9]);px(xe-6,y0+4,RA[8]);px(xe-2,y0+4,RA[7]);line(xe-6,y0+6,xe-6,y1-4,RA[3]);}
  // ⑥ 균열과 하이라이트
  line(44,19,48,24,RA[1]);line(50,10,52,15,RA[1]);
  for(let i=0;i<30;i++){const x=36+Math.floor(rnd()*28),y=9+Math.floor(rnd()*22);if(G[y][x]&&G[y][x]!==RED[1]&&G[y][x]!==RED[2])G[y][x]=rnd()<.5?RA[Math.min(9,RA.indexOf(G[y][x])+1)]||G[y][x]:G[y][x];}
  // ⑦ 바깥 윤곽(한 칸) — 가장자리 도트를 가장 어두운 색으로
  const solid=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&G[y][x];const E=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(G[y][x]&&(!solid(x-1,y)||!solid(x+1,y)||!solid(x,y-1)||!solid(x,y+1)))E.push([x,y]);
  for(const[x,y]of E)G[y][x]='#0f1016';
  // 손목 끝: 왼쪽 가장자리를 도트 단위로 흩어지게
  for(let y=0;y<H;y++)for(let x=0;x<16;x++){if(G[y][x]&&rnd()>(x/16)*1.1+.08)G[y][x]=null;}
  const cells=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(G[y][x])cells.push({x,y,col:G[y][x]});return{W,H,cells};};
const fistSpr=()=>{if(window.__pfs)return window.__pfs;const R0=pixFist(),PPU=R0.W/2.9;const cv=bake(R0.W,R0.H,B=>{for(const c of R0.cells)B.rect(c.x,c.y,1,1,c.col);});return window.__pfs={cv,PPU,ox:R0.W*.55,oy:R0.H*.5};};
window.__pixFistFn=pixFist;
/* 흰색 주먹: 코멧펀치의 도트 주먹 모양에서 색만 밝은 흰색으로 바꿔 (인파이트에서 써요) */
window.__whiteFist=()=>{if(window.__pfsW)return window.__pfsW;const R0=pixFist(),PPU=R0.W/2.9,lo=[88,98,130],hi=[255,255,255],hx=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));
 const cv=bake(R0.W,R0.H,B=>{for(const c of R0.cells){let col=c.col;if(/^#[0-9a-f]{6}$/i.test(col)){const[r,g,b]=hx(col),l=Math.min(1,(.3*r+.59*g+.11*b)/255/.82),tt=Math.pow(l,.7),n=lo.map((v,i)=>Math.round(v+(hi[i]-v)*tt));col='#'+n.map(v=>v.toString(16).padStart(2,'0')).join('');}B.rect(c.x,c.y,1,1,col);}});
 return window.__pfsW={cv,PPU,ox:R0.W*.55,oy:R0.H*.5};};
/* 독 주먹: 코멧펀치의 도트 주먹 모양 그대로, 색만 독 속성(보라 몸통 + 독 초록 포인트)으로 바꿔요 (조타구 독의 주먹) */
window.__poisonFist=()=>{if(window.__pfsP)return window.__pfsP;const R0=pixFist(),PPU=R0.W/2.9/1.3,lo=[30,12,56],mid=[138,52,200],hi=[236,206,255],hx=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),mx=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)),hex=n=>'#'+n.map(v=>v.toString(16).padStart(2,'0')).join('');
 /* 로봇 같은 손목 보호대(보석·금속 띠)는 빼고 주먹만 남겨요. 손목 쪽은 독에 녹아 흩어지는 도트로 */
 const X0=36,hh=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
 const cv=bake(R0.W,R0.H,B=>{for(const c of R0.cells){if(c.x<X0)continue;const k=(c.x-X0)/9;if(k<1&&hh(c.x,c.y)>.25+k*.75)continue;let col=c.col;if(/^#[0-9a-f]{6}$/i.test(col)){
   if(col.toLowerCase()==='#0f1016')col='#12061c';
   else{const[r,g,b]=hx(col),l=Math.min(1,(.3*r+.59*g+.11*b)/255/.82),t=Math.pow(l,.7);col=hex(t<.55?mx(lo,mid,t/.55):mx(mid,hi,(t-.55)/.45));}}
   B.rect(c.x,c.y,1,1,col);}});
 return window.__pfsP={cv,PPU,ox:R0.W*.72,oy:R0.H*.5};};
Object.assign(FX,{
// 잠만보 · 지진: 쿵! 발을 구르면 땅을 가르는 균열이 상대에게 내달리고, 쩍쩍 갈라진 틈에서 빛과 바위가 솟구쳐요
earthquake(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,E=['#2a1608','#5a3f26','#8a6a42','#c9a874','#efe0b8'],DU='#d9bf8c',ya=ay+R*.9,yb=(()=>{let y=by+R*.9;try{if(c.toEl){const r=spriteRect(c.toEl);y=Math.max(y,(r.top+r.height)/m.S+R*.95);}}catch(e){}return y;})(),tS=420,tT=tS+360,tB=tT+120,TB=1250,Sx=big?1.25:1;
 const jag=(x0,y0,x1,y1,n,amp,sd)=>frac(x0,y0,x1,y1,n>=12?5:(n>=8?4:3),n>=12?.13:.2,sd);
 const part=(pts,u)=>{const n=pts.length-1,f=cl(u,0,1)*n,i=Math.floor(f),o=pts.slice(0,i+1);if(i<n){const t=f-i;o.push([lerp(pts[i][0],pts[i+1][0],t),lerp(pts[i][1],pts[i+1][1],t)]);}return o.length>1?o:[pts[0],pts[0]];};
 // 갈라진 틈: 어두운 틈 · 빛나는 가장자리 · 뜨거운 속
 const crack=(pts,u,w,al)=>{const q=part(pts,u);if(q.length<2)return;const n=q.length-1,tp=t=>(w*(1-.78*t)+.35)*(.75+.5*hz(Math.round(t*n)*1.3+w));
  rib(q,t=>tp(t)*1.9,E[2],.16*al);rib(q,t=>tp(t)*1.3,E[1],.75*al);rib(q,t=>tp(t)*.8,'#120a04',al);rib(q,t=>tp(t)*.34,'#030201',al);
  const q2=q.map(p=>[p[0],p[1]-w*.95]);rib(q2,t=>Math.max(.4,tp(t)*.14),E[3],.5*al);};
 vig('#1a0e04',.42,tB+TB+300,0);
 // 1) 쿵! 발구르기: 발밑에 먼지 고리, 자갈이 튀어요
 add(0,tS+100,(k)=>{const e=ez.out(k);glow(ax,ya,R*(.8+.8*e),E[2],.4*e);
  for(let i=0;i<2;i++){const q=(k*1.4+i/2)%1;rgA(fq(q),ax,ya,R*(.5+q*1.8),Math.max(2,R*.18),DU,.8,.4);}P.ga(1);
  for(let i=0;i<12;i++){const t=(k*1.6+hz(i))%1,x=ax+(hz(i*3)-.5)*R*2.2,y=ya-Math.sin(t*PI)*R*(.4+.8*hz(i+5));P.ga(Math.sin(t*PI)*e);P.rect(x,y,1+(i%3===0),1+(i%3===0),i%2?E[2]:E[3]);}P.ga(1);});
 setTimeout(()=>{shk();F.debris(ax*m.S,ya*m.S,{n:9,cols:[E[2],E[3],DU],sp:190,g:420,dur:560,sz:2,up:true,pre:.05,draw:(a,b,s,cc,kk,p,ph)=>chunk(a,b,s*.8,ph+kk*6,cc,E[4],1)});},tS-40);
 // 2) 균열이 상대를 향해 땅을 가르며 달려가요
 const main=jag(ax,ya,bx,yb,12,0,3);
 add(tS-40,tT-tS+120,(k,p)=>{const u=ez.out(Math.min(1,k*1.15)),a=k>.85?(1-k)/.15:1;crack(main,u,R*.2,a);
  const q=part(main,u),h=q[q.length-1];for(let i=0;i<6;i++){const t=(k*2+hz(i))%1;P.halo(h[0]-(h[0]-ax)*hz(i+2)*.25+(hz(i)-.5)*R*.6,h[1]-t*R*.9,R*(.3+.34*t),DU,(1-t)*a*.8);}P.ga(1);});
 add(tS-40,tT-tS+120,(k)=>{const u=ez.out(Math.min(1,k*1.15)),q=part(main,u);for(let i=2;i<q.length;i+=2){const t=(k-i/q.length*.5);if(t<0)continue;P.halo(q[i][0],q[i][1]-t*R*2,R*(.34+.5*t),DU,Math.max(0,.5-t)*1.3);}P.ga(1);});
 // 3) 상대 발밑에서 사방으로 쩍쩍 갈라져요 (원근 있는 땅)
 const NB=big?10:8,br=[];for(let i=0;i<NB;i++){const an=i/NB*TAU+.35+(hz(i)-.5)*.5,Ln=R*(2.4+2.2*hz(i+3))*Sx,pts=jag(0,0,cos(an)*Ln,sin(an)*Ln,8,0,i+11).map(q=>[bx+q[0],yb+q[1]*.42]),sub=[];
  for(const sg of[-1,1]){const j=3+Math.floor(hz(i+sg)*(pts.length-6)),b=pts[j],an2=an+sg*(.6+.3*hz(i+7)),L2=Ln*.45;sub.push(jag(b[0],b[1],b[0]+cos(an2)*L2,b[1]+sin(an2)*L2*.42,5,0,i*5+sg+20));}br.push({pts,sub,d:i*35});}
 add(tT,TB,(k,p)=>{const a=k>.88?(1-k)/.12:1,kt=k*TB;
  glow(bx,yb,R*(2+1.2*Math.min(1,kt/400)),E[2],.2*a);
  br.forEach((b,i)=>{const u=ez.out(cl((kt-b.d)/460,0,1));crack(b.pts,u,R*.22*Sx,a);b.sub.forEach(sp=>crack(sp,cl((u-.5)*2,0,1),R*.13,a));});
  // 가운데 큰 틈: 불규칙하게 점점 벌어져요
  const g=ez.out(cl(kt/380,0,1)),w=R*(.25+.8*g)*Sx,h=R*(.08+.22*g);
  {const rim=[],dk=[],dp=[];for(let q2=0;q2<14;q2++){const an=q2/14*TAU,nz=.7+.55*hz(q2*1.7+2),rx=w*1.5*nz,ry=h*1.5*nz+R*.03;rim.push([bx+cos(an)*rx*1.3,yb+sin(an)*ry*1.3]);dk.push([bx+cos(an)*rx,yb+sin(an)*ry]);dp.push([bx+cos(an)*rx*.55,yb+sin(an)*ry*.55]);}
   P.ga(a*.7);P.poly(rim,E[1]);P.ga(a);P.poly(dk,'#120a04');P.poly(dp,'#030201');P.ga(1);}});
 // 4) 바위 덩어리가 튀어 오르고 떨어져요
 add(tT+60,TB,(k,p)=>{const kt=k*TB;for(let i=0;i<16;i++){const t0=(kt-i*22-60)/1000;if(t0<0)continue;const vx=(hz(i*3)-.5)*R*5.5*Sx,vy=R*(2.2+1.6*hz(i+9)),g2=R*11,x=bx+vx*t0*1.1,y=yb-vy*t0+.5*g2*t0*t0;if(y>yb+R*.3)continue;const sz=R*(.12+.2*hz(i+2)),rot=t0*(4+hz(i)*8)+i,ca=cos(rot),sa=sin(rot),Q=(px,py)=>[x+px*ca-py*sa,y+px*sa+py*ca];
   P.ga(.95);P.poly([Q(-sz,-sz*.7),Q(sz*.9,-sz),Q(sz*1.1,sz*.6),Q(-sz*.4,sz)],E[0]);P.poly([Q(-sz*.8,-sz*.55),Q(sz*.7,-sz*.8),Q(sz*.9,sz*.4),Q(-sz*.3,sz*.8)],i%2?E[1]:E[2]);P.poly([Q(-sz*.5,-sz*.4),Q(sz*.4,-sz*.6),Q(sz*.2,0)],E[3]);P.ga(1);}});
 // 5) 흙먼지: 충격파 고리와 퍼지는 먼지 구름
 add(tT,TB,(k)=>{const a=k>.7?(1-k)/.3:1,e=ez.out(Math.min(1,k*2));
  for(let j=0;j<3;j++){const q=cl(k*2.2-j*.22,0,1),r=R*(.8+q*4.6)*Sx;rgA(fq(q)*a,bx,yb,r,Math.max(2,R*.26*(1-q*.5)),j%2?E[3]:DU,.85,.4);}P.ga(1);
  for(let i=0;i<14;i++){const an=i/14*TAU+hz(i)*.4,d=R*(.8+3.4*e)*(.5+.6*hz(i+3))*Sx,x=bx+cos(an)*d,y=yb+sin(an)*d*.4-R*(.2+.9*k)*(.5+hz(i+5));P.halo(x,y,R*(.55+1*hz(i+7))*(.6+.6*k),i%3?DU:'#b99a68',.62*a*(1-k*.4));}P.ga(1);});
 setTimeout(()=>{F.hold(130);F.flash('#fff0cc');shk();setTimeout(shk,140);setTimeout(shk,300);setTimeout(shk,480);F.debris(bx*m.S,yb*m.S,{n:18,cols:[E[2],E[1],E[3]],sp:330,g:560,dur:820,sz:3,up:true,pre:.05,draw:(a,b,s,cc,kk,p,ph)=>chunk(a,b,s*(.6+.12*(ph%4)),ph+kk*7,cc,E[4],1)});},tT);
 try{lift(c.toEl,10,700);}catch(e){}
  // 전설이 쓸 때: 갈라진 땅에서 바위 기둥들이 둥글게 치솟고 흙먼지가 한 번 더 크게 밀려 나가요
 if(c.lg){const RK=[['#5b4028','#8f6b43','#cfa976'],['#694a2e','#a37c4f','#dcba88'],['#50371f','#83603b','#c29a66']],n=P.thin?6:9,
   // 땅을 밀고 솟은 바위: 윗면이 비스듬히 깎이고 왼쪽 면은 밝고 오른쪽 면은 어두워요
   rk=(x,y,h,w,ln,cs,a)=>{const A=[x-w,y],B=[x-w*.82+ln,y-h*.8],T0=[x-w*.2+ln,y-h],C=[x+w*.62+ln,y-h*.88],D0=[x+w*1.02+ln*.7,y-h*.46],E0=[x+w*1.06,y],M=[x+w*.16+ln*.9,y-h*.7],N0=[x+w*.1,y+w*.18];P.ga(a);P.poly([A,B,T0,C,D0,E0,N0],cs[0]);P.poly([A,B,M,N0],cs[1]);P.poly([B,T0,C,M],cs[2]);P.ga(.55*a);P.line(x-w*.5+ln*.5,y-h*.5,x-w*.28+ln*.3,y-h*.2,cs[0],1);P.line(M[0],M[1],x+w*.62+ln*.5,y-h*.34,cs[1],1);P.ga(1);},at=fr=>add(tT+40,TB-120,(k,p)=>{const t=p.age,a=t>TB-420?Math.max(0,1-(t-TB+420)/300):1;for(let i=0;i<n;i++){const an=i/n*TAU+.2;if((sin(an)>=0)!==fr)continue;const g=ez.out(cl((t-(i*5%n)*26)/150,0,1))*(1-.06*sin(cl((t-150-(i*5%n)*26)/160,0,1)*PI)),d=R*(1.7+.5*hz(i+4)),x=bx+cos(an)*d*1.3,y=yb+sin(an)*d*.44,h=R*(1.05+1.15*hz(i+7))*g,w=R*(.46+.2*hz(i));if(g<=.03)continue;P.halo(x,y,R*1.1,DU,.5*a*(1-.5*g));rk(x+w*1.1,y-R*.04,h*.55,w*.7,cos(an)*h*.1,RK[(i+1)%3],a);rk(x,y,h,w,cos(an)*h*.2,RK[i%3],a);}});at(false);at(true);
  dustRing(bx,yb,R*3.6,tT+60,900);dimH('#1a0e04',.16,tB+TB);F.debris(bx*m.S,yb*m.S,{n:12,cols:[E[2],E[3],'#b98f5a'],sp:380,g:520,dur:960,sz:4,up:true,delay:tT+180,pre:.05,draw:(a,b,s,cc,kk,p,ph)=>chunk(a,b,s*(.6+.12*(ph%4)),ph+kk*7,cc,E[4],1-kk*kk)});}
return waitS(tT+TB*.55);},
// 망나뇽 · 역린: 분노의 포효 → 불꽃 덩어리가 날아가 용오름으로 상대를 휘감고 → 거대한 발톱이 세 번 크게 휘몰아쳐요
outrage(c){const m=mk(c,1.28),{S,ax,ay,bx,by,R,sc}=m,tA=380,T1=1090,T2=1465,tJ=1560,T3=1675,tH=1763,gy=by+R*.74,sy=ay-R*.3,sd=Math.random()<.5?1:-1,Z=R*(.37+.05*sc),
 D=['#cf5f42','#f0904e','#ffc67a','#fff3d2'],VI='#8f74d8',LAY=[[1.35,VI,.22,0],[1,D[0],.28,.12],[.72,D[1],.45,.32],[.36,D[3],.6,.6]],CC=['#e2703e','#ffc27a','#fff6de'],FC=['#ef7f45','#ffbd68','#fff1c6'],
 dx=bx-ax,dy=by-sy,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,
 // 용의 기운이 지나는 길: 크게 휘저으며 다가가서 → 상대 둘레를 돌고 → 솟구쳤다가 내리꽂혀요
 way=u=>{const o=sin(u*PI*2)*R*1.75*sd*(1-.25*u);return[lerp(ax,bx,u)+nx*o,lerp(sy,by,u)+ny*o];},
 orbit=a=>[bx+cos(a)*R*1.55,by+sin(a)*R*.62+sin(a*.5)*R*.3],AE=(tJ-T1)*.0125*sd-.4,[ox,oy]=orbit(AE),
 dive=u=>{const v=1-u;return[v*v*ox+2*v*u*(bx+(ox-bx)*.7)+u*u*bx,v*v*oy+2*v*u*(by-R*4.2)+u*u*by];},
 head=(x,y,t,a)=>{glow(x,y,Z*4,D[0],.4*a);glow(x,y,Z*2.3,D[2],.55*a);P.ga(.55*a);P.disc(x,y,Z*1.12*(1+.06*sin(t*.03)),D[1]);P.ga(a);P.disc(x,y,Z*.86,D[2]);P.disc(x,y,Z*.55,D[3]);P.ga(1);};
 vig('#2a1630',.28,tH+620,0);
 // ① 발밑에서 용의 기운이 불꽃처럼 피어올라요
 add(0,480,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/220)),o=t>360?Math.max(0,1-(t-360)/120):1;glow(ax,ay+R*.1,R*2,D[1],.34*e*o);blaze(ax,ay+R*.82,R*1.2,R*2*e,7,t,3,FC,.9*o);});
 ring(ax,ay+R*.1,R*1.8,D[2],90,430,1);embers(ax,ay+R*.4,8,[D[1],D[2],VI],800);
 // ② 용의 기운이 이리저리 휘저으며 날아가요
 add(tA,T1-tA,(k,p)=>{const t=tA+p.age,e=k<.5?2*k*k*.8+k*.2:1-(2*(1-k)*(1-k)*.8+(1-k)*.2);tailR(way,Math.max(0,e-.36),e,Z*1.45,LAY,1);
  for(let i=1;i<6;i++){const q=e-i*.05;if(q<=0)break;const[x,y]=way(q);P.ga(.7*(1-i/6));P.disc(x+sin(t*.02+i*2)*Z*1.3,y+cos(t*.017+i*2.4)*Z*1.1,Math.max(.8,Z*.2),i%2?D[2]:VI);}P.ga(1);
  const[x,y]=way(e);head(x,y,t,Math.min(1,k*6));});
 // ③ 상대 둘레를 돌며 할퀴고 또 할퀴어요 (가는 발톱 자국 세 줄씩)
 add(T1,tJ-T1,(k,p)=>{const t=p.age,A=t*.0125*sd-.4;tailR(u=>orbit(A-(1-u)*2.4*sd),0,1,Z*1.25,LAY,1);const[x,y]=orbit(A);head(x,y,t,1);});
 for(const[T,an]of[[T1,-.95*sd],[T2,PI+.95*sd]]){add(T,330,(k,p)=>{const t=p.age,q=Math.min(1,t/95),a=t<150?1:Math.max(0,1-(t-150)/180),w=R*.135*(1-.45*k);for(let i=0;i<3;i++){const o=(i-1)*R*.54;cut(bx-sin(an)*o,by+cos(an)*o,an,R*(i===1?3.3:2.65),.15*sd,w,q,a,CC);}
   if(t<150)glow(bx,by,R*1.4,D[2],.35*(1-t/150));});
  setTimeout(()=>sparks(bx,by,4,[D[2],D[3]],210,420),T+40);}
 // ④ 크게 엇갈려 할퀴는 사이, 솟구친 기운이 위에서 내리꽂혀요
 add(T3,330,(k,p)=>{for(let i=0;i<2;i++){const t=p.age-i*34;if(t<=0)continue;const q=Math.min(1,t/80),a=t<120?1:Math.max(0,1-(t-120)/170);cut(bx,by,(i?PI-.78:.78),R*4,i?-.1:.1,R*.21*(1-.45*k),q,a,CC);}});
 add(tJ,tH-tJ,(k,p)=>{const e=k*k*.55+k*.45;tailR(dive,Math.max(0,e-.6),e,Z*1.5,LAY,1);const[x,y]=dive(e);head(x,y,p.age,1);});
 // 용의 이빨이 위아래에서 벌어졌다가, 기운이 꽂히는 순간 콱 물어요
 const zf=R/17.9*(1.05+.05*sc);
 add(tH-270,270,(k,p)=>{const t=p.age,o=Math.min(1,t/110),e=t<175?ez.out(t/175):1-Math.pow((t-175)/95,2.2),g=R*(.62+1.75*Math.max(0,e))+(t<175?sin(t*.09)*R*.03:0);jaws(bx,by,g,zf*(.8+.2*Math.min(1,t/150)),.96*o,D[1]);});
 add(tH,430,(k,p)=>{const t=p.age,a=t<170?1:Math.max(0,1-(t-170)/260),g=R*(.62-.1*sin(PI*cl(t/150,0,1)))+(t>170?R*.5*ez.out((t-170)/260):0);jaws(bx,by,g,zf*(1+.06*sin(PI*cl(t/150,0,1))),.96*a,D[2]);});
 // ⑤ 부드럽게 터지고, 바닥에 잔불이 잠깐 피어올라요
 bloom(bx,by,R*3.4,D[1],tH,560,.5);fl1('#ffe9cf',.22,190,tH);
 add(tH,920,(k,p)=>{const t=p.age;if(t<320){const g=1-t/320,e=ez.out(1-g);glow(bx,by,R*3,D[1],.65*g);glow(bx,by,R*1.6,D[3],.75*g);P.ga(.7*g);P.disc(bx,by,R*(.4+.95*e),D[1]);P.ga(.8*g);P.disc(bx,by,R*(.32+.7*e),D[2]);P.disc(bx,by,R*(.22+.42*e),D[3]);P.ga(1);}
  for(let i=0;i<4;i++){const s=(t-90-i*70)/680;if(s<=0||s>=1)continue;P.halo(bx+(hz(i+2)-.5)*R*2.2,by-R*.1-s*R*1.3,R*(.5+.5*s),'#9a8cb0',.3*sin(PI*Math.min(1,s*1.15)));}
  const u=Math.min(1,t/150)*(t>380?Math.max(0,1-(t-380)/500):1);if(u>.02)blaze(bx,gy+R*.2,R*1.7,R*1.35*u,8,t,5,FC,.9*Math.min(1,u*1.4));});
 eRingFlat(bx,gy,R*3,D[2],tH,560);ring(bx,by,R*2.6,D[2],tH,480,1,.3);
 setTimeout(()=>{shk();sparks(bx,by,10,[D[2],D[3],D[1]],270,680);},tH);stop1(120,tH+80);
 return wait(1876);},
// 라프라스 · 냉동빔: 굵고 눈부신 냉기 빔이 상대를 꿰뚫고, 닿은 곳부터 얼음 결정이 자라 상대를 통째로 얼린 뒤 산산이 깨져요
icebeam(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx),
 I=['#1c6fa8','#46b8e8','#a6e8ff','#e0f8ff','#ffffff'],tC=420,tR=240,tF=tC+tR,tK=tC+1250,yb=by+R*.9,Sx=big?1.2:1;
 // 얼음 결정: 속이 비치는 맑은 얼음. 면마다 옅게 칠하고, 가장자리는 가는 빛줄기로만 그려요 (빛은 왼쪽 위에서 들어와요)
 const crys=(x,y,len,w,rot,al)=>{if(len<1.5||w<.4)return;const ca=cos(rot),sa=sin(rot),T=(a,b)=>[x+a*ca-b*sa,y+a*sa+b*ca],sh=len*.72,b0=-len*.04;
  if(w<2){P.ga(al*.6);P.poly([T(len,0),T(sh,-w),T(b0,-w*.7),T(b0,w*.7),T(sh,w)],I[2]);P.ga(al*.95);P.line(...T(b0,-w*.4),...T(len,0),I[4],1);P.ga(1);return;}
  const A=T(b0,-w*.86),B=T(sh,-w),C=T(len,0),D=T(sh,w),E=T(b0,w*.86),f1=T(b0,-w*.3),f2=T(sh,-w*.34),g1=T(b0,w*.36),g2=T(sh,w*.34);
  P.ga(al*.3);P.poly([A,B,C,D,E],'#2f8fd0');P.ga(al*.5);P.poly([A,B,f2,f1],'#c9efff');P.ga(al*.34);P.poly([f1,f2,g2,g1],'#8fd8f7');P.ga(al*.42);P.poly([g1,g2,D,E],'#2b7cc0');
  P.ga(al*.62);P.poly([B,C,f2],'#ffffff');P.ga(al*.42);P.poly([f2,C,g2],'#d6f4ff');P.ga(al*.4);P.poly([g2,C,D],'#5fb8e8');
  P.ga(al*.5);P.poly([T(len*.2,-w*.2),T(len*.32,-w*.24),T(len*.55,w*.2),T(len*.43,w*.24)],'#ffffff');                                             // 속에 비친 빛
  P.ga(al*.95);P.path([A,B,C],'#ffffff',1);P.ga(al*.7);P.path([C,D,E],'#9fe2fb',1);P.ga(al*.5);P.line(f1[0],f1[1],f2[0],f2[1],'#f2fcff',1);P.line(g1[0],g1[1],g2[0],g2[1],'#74c6ee',1);
  P.ga(al);P.rect(C[0],C[1],1,1,'#ffffff');P.ga(1);};
 // 얼음 덩어리 윤곽(정규화 좌표: 가로 -1~1, 세로 0(아래)~1(위))
 const BS=[[-1,0],[-1.03,.52],[-.85,.87],[-.4,1],[.42,.97],[.87,.8],[1.03,.46],[1,0],[.55,-.1],[-.05,-.14],[-.6,-.1]];
 vig('#031a2e',.4,tK+700,0);
 // 1) 냉기 모으기: 서리 소용돌이와 눈 결정
 gather(ax,ay,R*1.4,[I[2],I[3],I[4]],tC,22);
 add(0,tC,(k)=>{const e=ez.out(k);glow(ax,ay,R*(.9+1.2*e),I[1],.5*e);glow(ax,ay,R*(.4+.5*e),I[4],.7*e);
  for(let i=0;i<8;i++){const an=hz(i)*TAU+k*(3+hz(i+3)*2),d=R*(1.9-1.3*e)*(.6+.5*hz(i+5));crys(ax+cos(an)*d,ay+sin(an)*d*.8,R*.3,R*.07,an+k*6,Math.min(1,k*3)*.9);}
  for(let i=0;i<3;i++){const q=(k*1.4+i/3)%1;rgA(fq(q)*e,ax,ay+R*.6,R*(.5+q*1.5),Math.max(2,R*.14),I[3],.8,.4);}P.ga(1);});
 // 2) 굵은 냉동빔: 겹겹이 빛나는 띠 · 회오리치는 결정 · 서리 안개
 add(tC,tK-tC-250,(k,p)=>{const kt=k*(tK-tC-250),g=ez.out(cl(kt/tR,0,1)),a=kt>900?Math.max(0,1-(kt-900)/260):1,W=R*(.42+.04*sin(kt*.05)),hx=lerp(ax,bx,g),hy=lerp(ay,by,g),pts=[];
  for(let i=0;i<=16;i++){const t=i/16,o=sin(t*9-kt*.03)*R*.06;pts.push([lerp(ax,hx,t)+nx*o,lerp(ay,hy,t)+ny*o]);}
  const w=u=>W*(u<.14?.06+u*6.7:1)*capR(u);
  rib(pts,u=>w(u)*2.3,I[1],.18*a);rib(pts,u=>w(u)*1.55,I[1],.55*a);rib(pts,w,I[2],.95*a);rib(pts,u=>w(u)*.55,I[3],a);rib(pts,u=>w(u)*.2,I[4],a);
  for(let s=0;s<2;s++){const q2=[];for(let i=0;i<=22;i++){const t=i/22,o=sin(t*16-kt*.03+s*PI)*W*1.55;q2.push([lerp(ax,hx,t)+nx*o,lerp(ay,hy,t)+ny*o]);}rib(q2,u=>R*.06*Math.sin(u*PI)+.4,s?I[3]:I[4],.85*a);}
  for(let i=0;i<14;i++){const t=((kt*.0016)+i/14)%1*g,o=sin(i*2.3+kt*.02)*W*2;crys(lerp(ax,bx,t)+nx*o,lerp(ay,by,t)+ny*o,R*.26,R*.06,i*1.7+kt*.01,a*.9);}
  glow(hx,hy,R*1.5,I[2],.7*a);flare(hx,hy,R*.7,I[4],a*.8,kt*.004);glow(ax,ay,R*1.2,I[3],.6*a);});
 // 3) 얼어붙는 연출: 땅이 서리로 덮이고 → 면이 선 얼음 기둥이 튕기듯 솟아 → 몸이 얼음 덩어리에 갇혀요
 const ob=t=>{const q=t-1;return 1+2.70158*q*q*q+1.70158*q*q;}; // 살짝 넘쳤다가 자리 잡는 곡선
 const NS=big?14:12,sp=[];
 for(let i=0;i<NS;i++){const an=i/NS*TAU+.25+(hz(i+20)-.5)*.3,rr=R*(1.7+.7*hz(i))*Sx,tall=(i%3===0),L2=R*(tall?2.1+.8*hz(i+4):1+.9*hz(i+4))*Sx;
  sp.push({x:bx+cos(an)*rr,y:yb+sin(an)*rr*.38,len:L2,rot:-PI/2+cos(an)*(.5+.25*hz(i+2))+(hz(i+2)-.5)*.2,w:R*(tall?.32:.2+.1*hz(i+6)),d:60+hz(i+11)*200,back:sin(an)<0});}
 for(let i=0;i<5;i++){const sg=i%2?1:-1,rr=R*(1.55+.6*hz(i+31))*Sx; // 앞쪽 작은 결정(덩어리 양옆)
  sp.push({x:bx+sg*rr*(1.0+.2*hz(i+36)),y:yb+R*(.35+.15*hz(i+37)),len:R*(.6+.6*hz(i+32))*Sx,rot:-PI/2+sg*(.2+.3*hz(i+33)),w:R*(.11+.07*hz(i+34)),d:180+hz(i+35)*240,back:false});}
 sp.sort((p,q)=>p.y-q.y);
 const drawSp=(kt,a,back)=>sp.forEach(q=>{if(q.back!==back)return;const g=ob(cl((kt-q.d)/420,0,1));if(g<=.01)return;crys(q.x,q.y,q.len*g,q.w*(.55+.45*cl(g,0,1)),q.rot,a);
   // 뿌리: 바닥에 흩어진 작은 얼음 조각
   if(g>.5){P.ga(.5*a);for(let j=0;j<3;j++)P.disc(q.x+(j-1)*q.w*.9,q.y+(j===1?q.w*.3:0),Math.max(1,q.w*(.55-.12*Math.abs(j-1))),I[4]);P.ga(1);}});
 add(tF,tK-tF+60,(k,p)=>{const kt=k*(tK-tF+60),a=kt>tK-tF?Math.max(0,1-(kt-(tK-tF))/60):1,f=ez.out(cl(kt/520,0,1)),fr=ez.out(cl((kt-40)/640,0,1));
  glow(bx,by,R*(2+1.2*f),I[1],.4*a);
  // 땅 서리: 바닥에 퍼지는 얼음판 + 방사형 결정 무늬
  P.ga(.4*a);P.poly([0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const an=i/12*TAU,r2=R*(1.5+.5*hz(i+40))*f*Sx;return[bx+cos(an)*r2*1.45,yb+sin(an)*r2*.5];}),I[3]);P.ga(.5*a);P.poly([0,1,2,3,4,5,6,7,8,9].map(i=>{const an=i/10*TAU+.2,r2=R*(1.0+.4*hz(i+50))*f*Sx;return[bx+cos(an)*r2*1.4,yb+sin(an)*r2*.48];}),I[2]);P.ga(1);
  for(let i=0;i<16;i++){const an=i/16*TAU+.1,L3=R*(1.2+1.6*hz(i+60))*f*Sx;P.ga(.45*a);P.line(bx+cos(an)*L3*.5,yb+sin(an)*L3*.17,bx+cos(an)*L3*1.4,yb+sin(an)*L3*.48,i%2?I[4]:I[3],1);}P.ga(1);
  rgA(a,bx,yb,R*(1+3.2*f)*Sx,Math.max(2,R*.2),I[2],.7,.4);
  drawSp(kt,a,true);
  // 얼음 덩어리: 면이 나뉜 투명한 얼음. 아래에서부터 차오르며 안의 포켓몬이 비쳐 보여요
  const bw=R*1.35*Sx,bh=R*2.5*fr,X=u=>bx+u*bw,Y=v=>yb-v*bh,Q=(pts)=>pts.map(q=>[X(q[0]),Y(q[1])]);
  if(fr>.03){
   P.ga(.32*a);P.poly(Q(BS),'#3f9bd8');P.ga(.24*a);P.poly(Q(BS.map(q=>[q[0]*.84,q[1]*.9+.03])),'#bdeaff');                         // 옅은 몸통 + 맑은 속
   P.ga(.42*a);P.poly(Q([[-1,0],[-1.03,.52],[-.85,.87],[-.64,.8],[-.78,.5],[-.76,0]]),'#c9efff');                                    // 왼쪽 비스듬한 면
   P.ga(.36*a);P.poly(Q([[1,0],[1.03,.46],[.87,.8],[.66,.72],[.8,.45],[.78,0]]),'#2470b4');                                         // 오른쪽 그늘 면
   P.ga(.6*a);P.poly(Q([[-.85,.87],[-.4,1],[.42,.97],[.87,.8],[.66,.72],[.38,.86],[-.38,.88],[-.64,.8]]),'#ffffff');                  // 윗면(가장 밝음)
   P.ga(.42*a);P.poly(Q([[-.52,.08],[-.4,.08],[-.18,.66],[-.3,.66]]),'#ffffff');P.poly(Q([[-.24,.16],[-.19,.16],[-.02,.56],[-.07,.56]]),'#ffffff');P.poly(Q([[.42,.12],[.48,.12],[.6,.42],[.54,.42]]),I[4]); // 비스듬히 비친 빛
   P.ga(.6*a);P.path([[X(.3),Y(.22)],[X(.12),Y(.42)],[X(.26),Y(.6)],[X(.16),Y(.74)]],I[4],1);P.line(X(.12),Y(.42),X(-.06),Y(.5),I[3],1);  // 속에 간 실금
   P.ga(.5*a);for(let i=0;i<6;i++)P.disc(X(-.5+hz(i+70)),Y(.14+.6*hz(i+72)),i%3?.8:1.4,I[4]);                                       // 갇힌 공기 방울
   P.ga(.95*a);P.path([[X(-1),Y(0)],[X(-1.03),Y(.52)],[X(-.85),Y(.87)],[X(-.4),Y(1)],[X(.42),Y(.97)]],'#ffffff',1);P.ga(.75*a);P.path([[X(.42),Y(.97)],[X(.87),Y(.8)],[X(1.03),Y(.46)],[X(1),Y(0)]],'#a9e6fd',1);
   P.ga(.5*a);P.path([[X(-.76),Y(0)],[X(-.78),Y(.5)],[X(-.64),Y(.8)],[X(-.38),Y(.88)],[X(.38),Y(.86)],[X(.66),Y(.72)],[X(.8),Y(.45)],[X(.78),Y(0)]],'#e6f9ff',1);
   // 반짝이는 빛 스윕
   const gl=((kt*.0013)%1);glow(X(-.5+1*gl),Y(.15+.7*gl),R*.5,I[4],.6*a*Math.sin(gl*PI));
   // 덩어리 위로 삐죽 나온 작은 얼음 가시
   if(fr>.7){const gg=ob(cl((kt-520)/320,0,1));crys(X(-.62),Y(.82),R*.8*gg,R*.14,-PI/2-.35,a);crys(X(.58),Y(.8),R*.95*gg,R*.16,-PI/2+.3,a);crys(X(.0),Y(.99),R*.6*gg,R*.12,-PI/2,a);}}
  // 앞줄 결정
  drawSp(kt,a,false);
  // 서리 입김 + 눈가루
  for(let i=0;i<14;i++){const t=(kt*.0011+hz(i))%1;P.ga(Math.sin(t*PI)*a*.28);P.disc(bx+(hz(i*3)-.5)*R*3*Sx,yb-t*R*2.2,Math.max(1,R*(.3+.5*t)),I[3]);}P.ga(1);
  for(let i=0;i<14;i++){const t=(kt*.0014+hz(i+9))%1;P.ga(Math.sin(t*PI)*a);P.rect(bx+(hz(i*5)-.5)*R*3.4,yb-R*.3-t*R*3.2,1+(i%3===0),1+(i%3===0),i%2?I[4]:I[3]);}P.ga(1);});
 try{const el=c.toEl;if(el&&el.animate&&(typeof skLite!=='function'||!skLite()))el.animate([{filter:'none'},{filter:'brightness(1.3)',offset:.15},{filter:'brightness(1.3)',offset:.9},{filter:'none'}],{duration:tK-tF});}catch(e){}
 // 4) 쨍! 하고 깨져 흩어져요
 add(tK,700,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.4+3*e),I[2],.8*a);glow(bx,by,R*(.8+1.5*e),I[4],.95*a);flare(bx,by,R*(.9+1.8*e),I[3],a,k*2);
  for(let i=0;i<8;i++){const an=i/8*TAU+.25;P.ray(bx,by,an,R*(1+2.4*e)*(i%2?.6:1),Math.max(1,R*.07*a),I[4],.6*a);}
  for(let i=0;i<(P.thin?12:22);i++){const an=hz(i)*TAU,d=R*(.6+3.2*e)*(.45+.6*hz(i+3)),x=bx+cos(an)*d*1.1,y=by+sin(an)*d*.8+R*2.6*k*k-R*.5*e,z=i%3===0;crys(x,y,R*(z?.7:.26+.3*hz(i+5))*(1-.3*k),R*(z?.24:.09),an+k*(hz(i+6)-.5)*9,a);}
  for(let i=0;i<18;i++){const t=(k*.9+hz(i+2))%1,x=bx+(hz(i*3)-.5)*R*5*e,y=by-R*.5+t*R*3;P.ga((1-t)*a*1.2);P.rect(x,y,1+(i%3===0),1+(i%3===0),i%2?I[4]:I[3]);}P.ga(1);});
 ring(bx,by,R*3.4,I[1],tK,540,2);ring(bx,by,R*4.8,I[3],tK+110,640,1);
 stop1(110,tK+60);setTimeout(()=>{fl0('#e6fbff');shk();setTimeout(shk,140);sparks(bx,by,24,[I[4],I[3],I[2],I[1]],300,880,true);},tK);
 return waitS(tK+100);},
// 마기라스 · 스톤에지: 날카로운 바위 기둥이 상대를 둘러싸며 솟구쳤다가 부서져요
// (전설이 쓰면 선생님이 고르신 고치기 전 모습, 다른 몬스터가 쓰면 다듬은 모습이에요)
stoneedge(c){const old=!!(c.k&&c.k.was),{setTimeout,F,ring,sparks}=old?THEN:NOW,m=mk(c),{ax,ay,bx,by,R,sc}=m,n=sc>=1.3?8:7,tC=720,gap=sc>=1.3?65:80,FL=320,tL=i=>tC+i*gap,tArr=i=>tL(i)+FL,tS=tArr(n-1)+520,K=['#33261b','#5e4733','#8c7152','#b8996e','#d9c39a'],GL='#ffd45c',gy=R*.5;
 // 울퉁불퉁한 바위 덩어리: 거친 윤곽, 흙빛 면, 갈라진 금, 모서리만 은은히 밝아요
 const shard=(x,y,L,W,ang,sd,al,gl)=>{const ca=cos(ang),sa=sin(ang),J=q=>hz(sd*5+q),T=(u,v)=>[x+ca*u-sa*v,y+sa*u+ca*v],N=9,pts=[];for(let j=0;j<N;j++){const th=j/N*TAU,rr=.78+.4*J(j+1),u=cos(th)*L*rr*(cos(th)>0?1.15:.95),v=sin(th)*W*rr*1.25;pts.push(T(u,v));}
  const c0=T(L*.05,0);if(gl>0)glow(x,y,L*2.2,GL,.35*gl*al);P.ga(al);
  P.poly(pts,K[0]);P.poly([pts[0],pts[1],pts[2],pts[3],pts[4],c0],K[2]);P.poly([c0,pts[4],pts[5],pts[6],pts[7],pts[8],pts[0]],K[1]);P.poly([pts[1],pts[2],pts[3],T(L*.1,-W*.1)],K[3]);
  for(let q=0;q<3;q++){const a1=pts[(q*3+1)%N];P.line(c0[0],c0[1],a1[0],a1[1],K[0],1);}
  for(let j=0;j<N;j++){const a1=pts[j],b1=pts[(j+1)%N];P.line(a1[0],a1[1],b1[0],b1[1],j<4?K[3]:K[0],1);}
  for(let q=0;q<4;q++){const o=T((J(q+20)-.5)*L,(J(q+30)-.5)*W);P.rect(o[0],o[1],1,1,K[4]);}
  if(gl>0){P.ga(al*gl*.8);P.disc(pts[0][0],pts[0][1],Math.max(1,W*.18),GL);}P.ga(1);};
 // 땅에서 솟는 거칠고 울퉁불퉁한 돌기둥
 const pillar=(x,y,h,w,lean,sd,al)=>{const J=q=>hz(sd*7+q),tip=[x+lean*h+(J(50)-.5)*w*.3,y-h],sd2=sg=>{const o=[];for(let j=1;j<=6;j++){const q=j/7,jag=(j%2?1:.62)*(.8+.5*J(j+sg*3));o.push([x+sg*w*(1-q*.85)*jag+lean*h*q*q,y-h*q*(.9+.18*J(j+sg))]);}return o;},Lp=sd2(-1),Rp=sd2(1);
  P.ga(al);P.poly([[x,y],[x-w,y],...Lp,tip],K[1]);P.poly([[x,y],[x+w,y],...Rp,tip],K[2]);P.poly([[x-w*.1,y],[x-w*.8,y],...Lp.slice(0,3).map(q=>[q[0]+w*.25,q[1]]),[tip[0]-w*.05,tip[1]+h*.18]],K[0]);
  P.poly([[x+w*.5,y],[x+w*.9,y],...Rp.slice(0,2),[x+w*.35,y-h*.5]],K[3]);
  let pp=[x-w,y];for(const q of Lp.concat([tip])){P.line(pp[0],pp[1],q[0],q[1],K[0],1);pp=q;}pp=[x+w,y];for(const q of Rp.concat([tip])){P.line(pp[0],pp[1],q[0],q[1],K[3],1);pp=q;}
  for(let v=0;v<4;v++){let p0=[x+(J(v+60)-.5)*w*1.2,y-h*(.1+.1*v)];for(let j=0;j<3;j++){const q=[p0[0]+(J(v*7+j)-.5)*w*.6,p0[1]-h*.12*(.6+J(j+v))];P.line(p0[0],p0[1],q[0],q[1],K[0],1);p0=q;}}
  for(let q=0;q<10;q++)P.rect(x+(J(q+80)-.5)*w*1.5*(1-J(q+90)*.7),y-J(q+100)*h*.85,1,1,K[4]);P.ga(1);};
 const orbPos=(i,t)=>{const an=i/n*TAU+t*2.6;return[ax+cos(an)*R*1.15,ay-R*.5+sin(an)*R*.45,an];};
 // 1) 기 모으기: 땅이 갈라지고 돌조각이 솟아올라 금빛을 두르고 맴돌아요
 add(0,tL(n-1)+40,(k,p)=>{const t=p.age/1000,age=p.age,e=ez.out(Math.min(1,age/520)),f=fn(p);
  glow(ax,ay+gy,R*(1+1.8*e),'#9a7e5e',.45*e);glow(ax,ay-R*.3,R*(.8+1*e),GL,.4*e);
  for(let i=0;i<7;i++){const an=i/7*TAU+.2,L=R*(.5+1.3*e),pts=jag(ax,ay+gy,ax+cos(an)*L,ay+gy+sin(an)*L*.38,5,R*.1,i*5);P.ga(Math.min(1,e*2));drawBolt(pts,1,[GL,'#7a7a8e']);P.ga(1);}
  for(let i=0;i<n;i++){if(age>=tL(i))continue;const[x,y]=orbPos(i,t),rise=cl((age-i*40)/420,0,1),yy=lerp(ay+gy,y,ez.out(rise)),xx=lerp(ax,x,ez.out(rise));shard(xx,yy,R*.42,R*.2,orbPos(i,t)[2]+PI/2+(.4*sin(t*8+i)),i,1,ez.out(rise)*Math.min(1,age/600));}
  for(let i=0;i<22;i++){const u=((t*1.2+hz(i))%1),xx=ax+(hz(i+3)-.5)*R*3,yy=ay+gy-u*R*1.2;P.ga((1-u)*.8*e);P.disc(xx,yy,Math.max(1,R*.1*(1-u*.5)),'#9a7e5e');}P.ga(1);});
 if(!old)dimH('#1c1812',.27,tS+560);eRingFlat(ax,ay+gy,R*2.6,'#b4b4c6',80,620);eRingFlat(ax,ay+gy,R*3.8,'#7a7a8e',300,700);ring(ax,ay-R*.2,R*1.7,GL,tC-200,420,1);
 // 2) 돌조각이 날아가 상대 주변에 꽂히고, 그 자리에서 돌기둥이 솟구쳐요
 const tg=[];for(let i=0;i<n;i++){const last=i===n-1,an=i/(n-1)*TAU+.3,d=last?0:R*(1.15+.35*hz(i));tg.push({x:bx+cos(an)*d*1.1,y:by+sin(an)*d*.7+gy,h:R*(last?3.4:2+hz(i+3)*.8),w:R*(last?.85:.5),lean:(hz(i)-.5)*.5,last});}
 tg.forEach((q,i)=>{
  add(tL(i),FL,(k,p)=>{const t=p.age/1000,e=ez.in(k),[sx,sy,san]=orbPos(i,tL(i)/1000),tx=q.x,ty=q.y-R*.3,x=lerp(sx,tx,e),y=lerp(sy,ty,e)-sin(k*PI)*R*.9,k2=Math.min(1,k+.04),x2=lerp(sx,tx,ez.in(k2)),y2=lerp(sy,ty,ez.in(k2))-sin(k2*PI)*R*.9,ang=Math.atan2(y2-y,x2-x);
   for(let j=9;j>=1;j--){const kk=Math.max(0,k-j*.035),ee=ez.in(kk),px=lerp(sx,tx,ee),py=lerp(sy,ty,ee)-sin(kk*PI)*R*.9,a2=1-j/10;P.ga(a2*.6);P.disc(px,py,Math.max(1,R*.22*a2),'#9a7e5e');P.ga(a2*.9);P.rect(px+(hz(j+i)-.5)*R*.3,py+(hz(j*2+i)-.5)*R*.3,1,1,GL);}P.ga(1);
   shard(x,y,R*.48,R*.22,ang+(k<1?t*0:0),i,1,1);});
  add(tArr(i)-20,tS-tArr(i)+60,(k,p)=>{const age=p.age,g=ez.out(Math.min(1,age/110)),life=tS-tArr(i)+20;if(age>life)return;
   if(age<150)glow(q.x,q.y,R*(.9+.8*(1-age/150)),GL,.7*(1-age/150));
   pillar(q.x,q.y,q.h*g,q.w,q.lean,i+2,1);if(age<200){const e2=age/200;if(old){P.ga(1-e2);for(let j=0;j<6;j++){const an=j/6*TAU,d=R*(.3+.9*e2);P.disc(q.x+cos(an)*d,q.y+sin(an)*d*.35,Math.max(1,R*.16),'#b4b4c6');}P.ga(1);}else for(let j=0;j<7;j++){const an=j/7*TAU+i,d=R*(.3+.9*e2);P.halo(q.x+cos(an)*d,q.y+sin(an)*d*.35,R*.34,'#cbb899',.9*(1-e2));}}},{nf:1});
  for(let j=0;j<5;j++)F.debris(q.x*m.S,q.y*m.S,{n:1,cols:[K[2],K[3],K[4]],sp:140+hz(i*3+j)*150,g:340,dur:700,sz:3,delay:tArr(i),draw:(a2,b2,s2,c2)=>{P.poly([[a2,b2-s2],[a2+s2,b2],[a2,b2+s2*.8],[a2-s2*.7,b2]],c2);}});
  setTimeout(()=>{if(old)F.hold(q.last?100:40);shk();if(q.last){F.flash('#f4f0e0');sparks(q.x,q.y-R,18,[GL,'#ffffff',K[3]],300,800);}},tArr(i));});
 // 3) 모든 돌기둥이 한꺼번에 산산조각: 파편과 돌먼지, 충격파
 const lastq=tg[n-1];
 tg.forEach((q,i)=>{for(let j=0;j<5;j++)F.debris(q.x*m.S,(q.y-q.h*.5)*m.S,Object.assign({n:1,sp:240+hz(i*7+j)*240,g:420,dur:900,sz:3+(j%2),delay:tS},old?{cols:[K[2],K[3],K[4],GL],draw:(a2,b2,s2,c2)=>{P.poly([[a2,b2-s2],[a2+s2*.9,b2-s2*.2],[a2+s2*.3,b2+s2],[a2-s2,b2+s2*.3]],c2);P.rect(a2,b2-s2,1,s2*2,'#ffffff');}}
  :{cols:[K[1],K[2],K[3]],pre:.05,draw:(a2,b2,s2,c2,kk,p,ph)=>chunk(a2,b2,s2*(.75+.09*(ph%4)),ph+kk*6,c2,K[4],1)}));});
 add(tS,900,(k,p)=>{const t=p.age/1000,e=ez.out(Math.min(1,k*1.4)),a=k>.5?(1-k)/.5:1;glow(bx,by+gy*.8,R*(1.3+2.4*e),'#c8ad84',.45*a);glow(bx,by,R*(.6+1*e),GL,.4*a*(k<.4?1:.4));
  if(old)P.ga(.4*a);for(let i=0;i<16;i++){const an=i/16*TAU+.2,d=R*(.4+2*e)*(.6+.5*hz(i)),x=bx+cos(an)*d,y=by+gy+sin(an)*d*.4-e*R*.5*hz(i+3);if(old)P.disc(x,y,R*(.3+.5*e)*(.7+.5*hz(i+9)),i%2?'#8c7152':'#6b5440');else P.halo(x,y,R*(.5+.8*e)*(.7+.5*hz(i+9)),i%2?'#c4a981':'#a08560',.6*a);}P.ga(1);});
 ring(bx,by+gy*.8,R*3.8,'#e8e8f4',tS,560,2);ring(bx,by+gy*.8,R*5.2,GL,tS+120,650,1);eRingFlat(bx,by+gy,R*4.6,'#b4b4c6',tS,760);if(old)vig('#1a1a24',.28,tS+700,tS-40);
 setTimeout(()=>{F.hold(150);F.flash('#f4f0e0');shk();setTimeout(shk,140);setTimeout(shk,300);sparks(bx,by,24,[GL,'#ffffff',K[3]],320,850);},tS);
 return waitS(tS+60);},
// 메타그로스 · 코멧펀치: 쇠주먹이 혜성처럼 날아가 꽝! 부딪혀요
cometpunch(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,N=big?4:3,tC=520,gap=150,fl=190,ang=Math.atan2(by-ay,bx-ax),dx=cos(ang),dy=sin(ang),
 M={o:'#141c3a',d:'#2c3c70',a:'#4a5f95',b:'#3f74f0',c:'#8fb4ff',e:'#cfe2ff',w:'#ffffff',g:'#6fe0ff'},DU={l:'#eceafd',m:'#c3c2ee',d:'#8f90cb',x:'#5f619f'};
 const fist=(x,y,s,rot,al,gl)=>{const A0=al==null?1:al;if(gl)glow(x,y,s*2.2,M.c,.28*gl*A0);const F0=fistSpr();P.blit(F0.cv,x,y,{a:A0,rot,sc:s/F0.PPU,ox:F0.ox,oy:F0.oy});};
 // ── 강철빛 빛무리: 은은한 빛 + 주먹 앞에서 퍼지는 바람 고리 + 뒤로 흩날리는 별가루 (ph 0 주먹 뒤, 1 주먹 앞)
 const halo=(x,y,s,rot,a,t,big,ph)=>{const c_=cos(rot),s_=sin(rot);
  if(ph===0){glow(x,y,s*(big?3:2.4),M.c,.24*a);glow(x,y,s*1.6,M.e,.24*a);return;}
  for(let q=0;q<2;q++){const v=((t*.0034+q/2)%1),rx=s*(.3+v*.4),ry=s*(.4+v*1.05),pts=[];for(let i=0;i<=12;i++){const an=-PI*.62+i/12*PI*1.24,u=cos(an)*rx+s*(.95-.35*v),w=sin(an)*ry;pts.push([x+u*c_-w*s_,y+u*s_+w*c_]);}rib(pts,u=>s*.05*Math.sin(u*PI)+.25,q?M.c:M.e,a*(1-v)*.85);}
  for(let i=0;i<(big?9:5);i++){const v=((t*.0021+hz(i)*3)%1),o=(hz(i+5)-.5)*s*1.9*(1+.4*v),u=-s*(.4+2.6*v),X=x+u*c_-o*s_,Y=y+u*s_+o*c_;P.ga(a*(1-v));if(i%3===0)F.spark4(X,Y,big?2:1,'#ffffff',M.c);else P.rect(X,Y,1,1,i%2?M.e:M.w);}P.ga(1);};
 // ── 푸른 빛줄기: 펀치마다 방향·크기가 정해져 있어 한 번만 구워요
 const BC={};const beams=(x,y,rot,s,a,len)=>{const key=Math.round(s)+'|'+Math.round(rot*40)+'|'+len;let bs=BC[key];
  if(!bs){const Rb=Math.ceil(s*(.75+1.5+3.6*len)+4),c_=cos(rot),s_=sin(rot),T=(u,v)=>[Rb+u*c_-v*s_,Rb+u*s_+v*c_];
   bs=BC[key]={Rb,cv:bake(Rb*2,Rb*2,B=>{for(let i=0;i<13;i++){const o=(i-6)/6,ow=o*s*.95,L=s*(1.4+3.4*hz(i+7)*len)*(1-.45*Math.abs(o)),w0=s*(.12-.07*Math.abs(o)),core=Math.abs(o)<.45;
    B.ga(core?.7:.4);B.poly([T(-s*.75,ow-w0),T(-s*.75-L,ow*1.12),T(-s*.75,ow+w0)],core?M.e:(i%2?M.b:M.c));
    if(core){B.ga(.9);B.poly([T(-s*.75,ow-w0*.4),T(-s*.75-L*.7,ow*1.08),T(-s*.75,ow+w0*.4)],M.w);}}B.ga(1);})};}
  glow(x-cos(rot)*s*1.6,y-sin(rot)*s*1.6,s*(1.1+len*.25),M.c,.28*a);P.blit(bs.cv,x-bs.Rb,y-bs.Rb,{a});};
 // 구름 덩어리: 뒤→앞으로 여러 겹의 원을 쌓고 (그늘→중간톤→밝은 면→반짝이) 층별로 칠해 하나의 입체 구름처럼 보이게 해요
 const blob=(cs,a)=>{cs.sort((p,q)=>p[1]-q[1]);
  for(const[x,y,r]of cs)cotton(0,x+r*.05,y+r*.14,r*1.3,DU.d,a*.6);
  for(const[x,y,r]of cs)cotton(0,x-r*.06,y-r*.14,r*1.12,DU.m,a*.62);
  for(const[x,y,r]of cs)cotton(0,x-r*.14,y-r*.36,r*.85,DU.l,a*.6);
  for(const[x,y,r]of cs)if(r>5)cotton(0,x-r*.22,y-r*.56,r*.42,'#ffffff',a*.6);P.ga(1);};
 const dust=(th,x,y,r,n,dur)=>add(th,dur,(k)=>{const e=ez.out(Math.min(1,k*1.35)),rise=ez.out(Math.min(1,k*1.2)),a=Math.min(1,(1-k)*1.7),cs=[],M2=n*3;
  // 뭉게구름: 반타원 둔덕 안에 크고 작은 덩어리를 겹쳐 쌓고, 윗면에는 몽글몽글한 탑을 올려요
  for(let i=0;i<M2;i++){const h1=hz(i*3+x*.07),h2=hz(i*5+1+x*.07),h3=hz(i*7+2+x*.07),t=(i/(M2-1)-.5)*2,cap=Math.pow(Math.max(0,1-t*t),.55),px=x+t*r*(.5+1.9*e)+(h1-.5)*r*.25,
   ht=cap*(.2+.8*h2),py=y+r*.3-ht*r*1.5*rise,rr=r*(.3+.42*h3+.3*cap*(1-ht))*(.35+.75*e);cs.push([px,py,rr]);}
  for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2,h=hz(i*11+4+x*.07);cs.push([x+t*r*(.42+1.2*e),y+r*.32,r*(.46+.28*h)*(.4+.75*e)]);}      // 바닥 줄
  for(let i=0;i<4;i++){const t=(i/3-.5)*1.3,h=hz(i*13+6+x*.07);cs.push([x+t*r*(.3+.9*e),y-r*(1.0+.45*h)*rise+r*.3,r*(.34+.2*h)*(.35+.8*e)]);}   // 위로 솟은 탑
  for(const sd of [-1,1]){const h=hz(sd*3+x*.07);cs.push([x+sd*r*(1.35+1.8*e),y+r*.22-r*.1*rise,r*(.3+.14*h)*(.4+.7*e)]);}
  blob(cs,a);
  });
 const rock=(a,b,sz,kk,i)=>{P.ga(1-kk*kk);const r=sz*(.9+hz(i)*.8),an=hz(i+4)*TAU+kk*4;const p=[];for(let q=0;q<6;q++){const t=an+q*PI/3,rr=r*(.7+.5*hz(i*7+q));p.push([a+cos(t)*rr,b+sin(t)*rr*.85]);}P.poly(p,'#2e323d');const p2=p.map(([px,py])=>[a+(px-a)*.72-r*.1,b+(py-b)*.72-r*.1]);P.poly(p2,'#6b7184');P.poly(p2.slice(0,3).concat([[a-r*.1,b-r*.1]]),'#a9b0c4');P.ga(1);};
 // ── 충돌: 날카로운 청백색 별 폭발 + 먼지 + 돌 파편
 const star=(x,y,r,a,rot)=>{glow(x,y,r*2.3,M.b,.6*a);glow(x,y,r*1.4,M.c,.7*a);P.blend('lighter');for(let i=0;i<8;i++)P.ray(x,y,rot+i*TAU/8,r*(i%2?1.2:2.1),Math.max(1,r*.1),i%2?M.c:M.e,.7*a);P.blend();glow(x,y,r*.95,M.w,a);};
 const hit=(th,x,y,r,boss)=>{
  add(th,boss?620:300,(k,p)=>{const e=ez.out(Math.min(1,k*1.8)),a=1-k*k;star(x,y,r*(.55+.8*e),a,.2+hz(x));
   if(boss)for(let i=0;i<(P.thin?8:16);i++){const an=i/16*TAU+.3*hz(i),d=r*(.6+2.3*ez.out(k)*(.6+.5*hz(i+3))),X=x+cos(an)*d,Y=y+sin(an)*d*.9+r*.7*k*k,L=r*.55*(1-k);P.ga(a);P.line(X-cos(an)*L,Y-sin(an)*L,X,Y,M.c,1);F.spark4(X,Y,i%3?1:2,'#ffffff',i%2?M.c:M.g);}P.ga(1);});
  ring(x,y,r*(boss?2.5:1.8),M.e,th,boss?520:320,1);if(boss){ring(x,y,r*3.4,M.c,th+90,620,1,.3);dustRing(x,y+R*.8,R*3.4,th,780,['#dfe6ff','#9fb4e8']);}
  if(boss)stop1(140,th+60);
  setTimeout(()=>{if(boss)fl0('#e8f2ff');shk();setTimeout(shk,boss?120:70);if(boss){setTimeout(shk,260);setTimeout(shk,420);}
   sparks(x,y,boss?20:7,[M.w,M.e,M.c,M.g],boss?320:200,boss?800:440,true);
   if(boss)F.debris(x*F.S(),(y+R*.6)*F.S(),{n:9,cols:['#2e323d','#6b7184','#a9b0c4'],sp:260,g:520,dur:820,sz:2,up:true,draw:(a,b,s,cc,kk)=>rock(a,b,s,kk,Math.round(a+b))});},th);};
 // ── 날아가는 주먹
 const punch=(t0,dur,sx,sy,tx,ty,s,boss)=>{const rot=Math.atan2(ty-sy,tx-sx),pos=kk=>{const e=boss?kk*kk*kk:kk*kk*(2.0-1.0*kk);return[lerp(sx,tx,e),lerp(sy,ty,e)];};
  add(t0,dur,(k,p)=>{const[x,y]=pos(k);
   const nq=P.thin?5:8;P.blend('lighter');for(let q=nq;q>=1;q--){const kk=Math.max(0,k-q*(P.thin?.085:.055)),[px,py]=pos(kk),a=1-q/(nq+1);P.halo(px,py,Math.max(2,s*(.4+.8*a)),q>(nq>>1)?M.b:M.c,.26*a+.04);}P.blend();
   beams(x,y,rot,s,Math.min(1,k*3+.3),boss?1.25:.9);
   halo(x,y,s,rot,Math.min(1,k*3+.4),p.age+t0,boss,0);
   fist(x,y,s,rot,1,1);
   halo(x,y,s,rot,Math.min(1,k*3+.4),p.age+t0,boss,1);});};
 fistSpr();vig('#0a1230',.3,tC+N*gap+1500,0);
 // ① 힘을 모아요: 푸른 기운이 모이고 주먹이 나타나요
 add(0,tC,(k,p)=>{const e=ez.in(k),t=p.age;glow(ax,ay,R*(.8+1.2*e),M.b,.4*e);
  for(let i=0;i<26;i++){const ph=((t*.0013+hz(i)*2)%1),an=hz(i+3)*TAU,d=R*2.4*(1-ph);P.ga(ph*e);P.rect(ax+cos(an)*d,ay+sin(an)*d*.85,1+(i%4===0),1+(i%4===0),i%2?M.e:M.w);}P.ga(1);
  const px=ax+dx*R*.4,py=ay+dy*R*.4;halo(px,py,R*(.5+.3*e),ang,e*.8,t,false,0);fist(px,py,R*(.5+.3*e),ang,Math.min(1,e*1.5),e);halo(px,py,R*(.5+.3*e),ang,e*.8,t,false,1);});
 // ② 연속 주먹
 for(let j=0;j<N;j++){const t0=tC+j*gap,sx=ax+dx*R*.8,sy=ay+dy*R*.8,tx=bx+(hz(j*3)-.5)*R*1.3,ty=by+(hz(j*5)-.5)*R*1.2;
  punch(t0,fl,sx,sy,tx,ty,R*(.72+.08*hz(j)),false);hit(t0+fl,tx,ty,R*(.9+.1*hz(j)),false);}
 // ③ 마지막 일격
 const tW=tC+N*gap+80,tFb=tW+430,fB=350,tHb=tFb+fB;
 add(tW,420,(k)=>{const e=ez.out(k),sx=ax-dx*R*.6*e,sy=ay-dy*R*.6*e;glow(sx,sy,R*(1.5+1.3*e),M.b,.5*e);P.ga(e);P.ring(sx,sy,R*(2.4-1.4*e),M.w,2,true);P.ga(1);halo(sx,sy,R*(.85+.6*e),ang,e,k*420,true,0);fist(sx,sy,R*(.85+.6*e),ang,1,1+e);halo(sx,sy,R*(.85+.6*e),ang,e,k*420,true,1);});
 punch(tFb,fB,ax-dx*R*.6,ay-dy*R*.6,bx,by,R*1.5*(big?1.1:1),true);
 hit(tHb,bx,by,R*1.7,true);
 return waitS((tHb+490)/1.22);},
// 리피아 · 리프블레이드: 초록 칼날이 교차해 베고 나뭇잎이 휘몰아쳐요
leafblade(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=680,tD=tC,tDur=250,tS=tC+tDur-40,G=['#1d5f1c','#37a02a','#8fe04a','#d8ffb0','#ffffff'];
 // 나뭇잎 한 장 (잎맥 포함)
 const leaf=(x,y,len,ang,c1,c2,al,vein)=>{const ca=cos(ang),sa=sin(ang),w=len*.34,T=(u,v)=>[x+ca*u-sa*v,y+sa*u+ca*v],tip=T(len,0),up=T(len*.15,-w),dn=T(len*.15,w),bk=T(-len*.85,0);P.ga(al);P.poly([tip,up,bk,dn],c1);P.poly([tip,up,bk,T(len*.05,0)],c2);if(len>6)P.line(tip[0],tip[1],bk[0],bk[1],G[4],1);if(vein){for(let j=1;j<4;j++){const q=T(len*(.6-j*.35),0),qu=T(len*(.35-j*.35),-w*.55),qd=T(len*(.35-j*.35),w*.55);P.line(q[0],q[1],qu[0],qu[1],G[3],1);P.line(q[0],q[1],qd[0],qd[1],G[0],1);}}P.ga(1);};
 // 1) 나뭇잎 바람 모으기 + 칼날 잎 두 장이 형성돼요
 add(0,tC+40,(k,p)=>{const t=p.age/1000,e=ez.in(k),a=Math.min(1,k*4);glow(ax,ay,R*(.9+1.5*e),G[1],.5*e);glow(ax,ay,R*(.4+.6*e),G[3],.5*e);
  for(let i=0;i<26;i++){const u=((hz(i)+k*1.1)%1),an=hz(i+3)*TAU+u*7,d=R*2.3*(1-ez.out(u)),x=ax+cos(an)*d,y=ay+sin(an)*d*.75-u*R*.3;leaf(x,y,R*.16*(.6+.5*hz(i+7)),an+PI/2+u*9,i%2?G[1]:G[0],i%2?G[2]:G[1],.35+.65*u,false);}
  for(let sgn=-1;sgn<=1;sgn+=2){const an=t*5*sgn+(sgn>0?0:PI*.5),cx=ax+cos(an)*R*.55*e,cy=ay-R*.2+sin(an)*R*.35*e;glow(cx,cy,R*.7*e,G[2],.5);leaf(cx,cy,R*(.2+.75*e),an+PI/2,G[1],G[2],e,true);}});
 eRingFlat(ax,ay+R*.6,R*2.4,G[2],80,620);ring(ax,ay,R*1.8,G[3],tC-220,420,1);
 // 2) 돌진: 칼날 잎이 잎새 꼬리를 끌며 상대에게 날아가요
 add(tD,tDur,(k,p)=>{const e=ez.in(k),x=lerp(ax,bx,e),y=lerp(ay,by,e),ang=Math.atan2(by-ay,bx-ax);
  for(let j=14;j>=1;j--){const kk=Math.max(0,k-j*.03),ee=ez.in(kk),px=lerp(ax,bx,ee),py=lerp(ay,by,ee),a2=1-j/15;glow(px,py,R*.5*a2,G[1],.45*a2);if(j%2===0)leaf(px+(hz(j)-.5)*R*.6,py+(hz(j+9)-.5)*R*.6,R*.2*a2,ang+j,G[1],G[2],a2,false);}
  glow(x,y,R*1.1,G[3],.7);leaf(x,y,R*1.0,ang,G[1],G[3],1,true);});
 // 3) 베기: 칼날 같은 초승달 참격 세 번 (빠르게 쓸고 지나가요)
 const sl=[{ang:-.62,t:tS,bow:.45,L:2.1,W:.34},{ang:.62,t:tS+120,bow:-.45,L:2.1,W:.34},{ang:-PI/2+.15,t:tS+250,bow:.3,L:2.5,W:.42}];
 sl.forEach((q,i)=>add(q.t,520,(k,p)=>{const dx=cos(q.ang),dy=sin(q.ang),nx=-dy,ny=dx,Lh=R*q.L,P0=[bx-dx*Lh,by-dy*Lh],P1=[bx+dx*Lh,by+dy*Lh],C1=[bx+nx*R*q.bow*2.2,by+ny*R*q.bow*2.2];
   const bz=u=>[(1-u)*(1-u)*P0[0]+2*(1-u)*u*C1[0]+u*u*P1[0],(1-u)*(1-u)*P0[1]+2*(1-u)*u*C1[1]+u*u*P1[1]],h=ez.out(Math.min(1,k/.3)),tl=cl((k-.22)/.6,0,1)*h,al=k>.75?(1-k)/.25:1;
   if(h-tl<.02)return;glow(bx,by,R*1.7,G[2],.5*al*(1-k));
   const N=22,O=[],In=[];for(let j=0;j<=N;j++){const u=tl+(h-tl)*j/N,[cx,cy]=bz(u),tx=bz(Math.min(1,u+.01)),w=R*q.W*Math.pow(Math.max(0,Math.sin(Math.PI*u)),.7),tn=Math.hypot(tx[0]-cx,tx[1]-cy)||1,ex=-(tx[1]-cy)/tn,ey=(tx[0]-cx)/tn;O.push([cx+ex*w,cy+ey*w,w,u]);In.push([cx-ex*w*.4,cy-ey*w*.4]);}
   for(const[wm,col]of[[1.28,G[0]],[1,G[1]],[.7,G[2]],[.4,G[3]],[.18,G[4]]]){const poly=[];for(let j=0;j<=N;j++){const[ox,oy,w,u]=O[j],[ix,iy]=In[j],cx=(ox+ix)/2,cy=(oy+iy)/2;poly.push([cx+(ox-cx)*wm,cy+(oy-cy)*wm]);}for(let j=N;j>=0;j--){const[ox,oy]=O[j],[ix,iy]=In[j],cx=(ox+ix)/2,cy=(oy+iy)/2;poly.push([cx+(ix-cx)*wm,cy+(iy-cy)*wm]);}P.ga(al);P.poly(poly,col);}
   P.ga(1);const hd=bz(h);for(let j=0;j<6;j++){leaf(hd[0]+(hz(j+i*7)-.5)*R*.9,hd[1]+(hz(j*3+i)-.5)*R*.9,R*.18,hz(j+i)*TAU,G[1],G[2],al*.9,false);}}));
 sl.forEach((q,i)=>setTimeout(()=>{shk();sparks(bx,by,i===2?14:7,[G[2],G[3],G[4]],i===2?280:200,560);},q.t+90));
 // 4) 잎사귀 소용돌이 + 마지막 폭발
 const tF=sl[2].t+130;
 add(tS+60,1300,(k,p)=>{const t=p.age/1000,f=fn(p),a=k>.72?(1-k)/.28:1,e=Math.min(1,k*3);for(let i=0;i<46;i++){const ph=hz(i),an=i/46*TAU*2+t*(5+hz(i+5)*2),d=R*(.5+1.9*Math.sin(Math.min(1,k*1.2)*PI*.9)*(.5+.7*ph))*e,x=bx+cos(an)*d,y=by+sin(an)*d*.55-R*(.1+k*1.1*ph);leaf(x,y,R*(.12+.12*hz(i+9)),an*2+t*8,i%3?G[1]:G[0],i%2?G[2]:G[1],a*.95,false);}});
 add(tF,620,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.3+2.4*e),G[2],.8*a);P.ga(a);P.disc(bx,by,Math.max(1,R*(.3+.8*e)),G[4]);P.ga(1);for(let i=0;i<12;i++){const an=i/12*TAU+.4;P.ray(bx,by,an,R*(.8+2.6*e)*(i%2?.62:1),Math.max(1,R*.08*a),i%2?G[2]:G[4],.9*a);}});
 ring(bx,by,R*3,G[1],tF,540,2);ring(bx,by,R*4.2,G[3],tF+120,620,1);eRingFlat(bx,by+R*.7,R*4.4,G[2],tF,740);vig('#c8ffa0',.18,640,tF-40);
 F.debris(bx*m.S,by*m.S,{n:34,cols:[G[1],G[2],G[0],G[3]],sp:340,g:300,dur:950,sz:3,delay:tF,pre:.07,draw:(a2,b2,s2,c2)=>{P.poly([[a2+s2*1.6,b2],[a2,b2-s2*.6],[a2-s2*1.4,b2],[a2,b2+s2*.6]],c2);}});
 setTimeout(()=>{F.hold(130);F.flash('#e8ffd0');shk();setTimeout(shk,140);sparks(bx,by,20,[G[3],G[4],G[2]],290,820);},tF);
  // 전설이 쓸 때: 큰 바람 칼날 두 줄이 더 그어지고, 잎과 빛이 소용돌이로 활짝 퍼져요
 if(c.lg){const GC=['#3aa53a','#a8ee6a','#f4ffdc'],LF=[['#2f8f36','#8fe05a','#1d5f2a'],['#4fb23c','#c4f08a','#2a7a34']];dimH('#0c2412',.34,tF+520);
  [[tS+190,-.16,.12],[tS+300,PI*.5+.5,-.12]].forEach(([T,an,bd])=>add(T,430,(k,p)=>cut(bx,by,an,R*5.6,bd,R*.24,Math.min(1,p.age/110),k<.4?1:Math.pow(1-(k-.4)/.6,1.2),GC)));
  add(tF-20,880,(k,p)=>{const t=p.age,o=Math.min(1,t/90)*Math.min(1,(1-k)*2.2),e=ez.out(k);for(let j=0;j<4;j++)swirl(bx,by+R*(.8-.55*j),R*(1.9+.9*e+.12*j),R*(.6+.08*j),j%2?.1:-.1,t*.011+j*1.5,2.7,R*.12,j%2?'#eaffd0':'#8fe05a',.6*o);const n=P.thin?10:18;for(let i=0;i<n;i++){const an=i/n*TAU+t*.004,d=R*(1+2.5*e*(.75+.35*hz(i+2)));lf(bx+cos(an)*d,by+sin(an)*d*.72-k*R*.6,R*(.62-.14*k),an+PI*.6+t*.006,LF[i%2],o);}});
  bloom(bx,by,R*4,'#8fe05a',tF,680,.5);rg(bx,by,R*4,'#d8ffb0',tF+60,620,.8);}
return waitS(tF);},
// 샤미드 · 파도타기: 거대한 파도가 화면을 가로질러 휩쓸고 상대를 덮쳐요
surf(c){const m=mk(c),{S,ax,ay,bx,by,R,sc}=m,Wc=Math.ceil((VW()||420)/S),Hc=Math.ceil((VH()||800)/S),
 v=by<ay?-1:1,front=v>0, // v<0: 내가 위쪽 상대를 공격(파도의 뒷모습) · v>0: 아래쪽을 향해 밀려옴(파도의 앞면)
 B=['#06255e','#0d4aa8','#1f78e0','#4db8ff','#a8e6ff','#e8f9ff','#ffffff'],PD=['#041a44','#0a3380','#1859b8','#3a94e0','#7fc4f4','#bfe6ff','#e8f6ff'],
 tR=380,tHit=1300,tC=850,tEnd=tHit+tC+500,Wd0=R*1.1,Wd1=R*2.7,Hs0=R*.8,Hs1=R*2.9,
 y0a=ay+v*R*.55,y1a=by+R*.95; // 시작(내 발밑) → 끝(상대 발밑)
 const tube=(xc,ya,yb,al,pal,w)=>{const h=yb-ya;if(h<1||al<=.02)return;w=w||1;if(al!==1)P.ga(al);const h0=h*.18,h1=h*.22,h2=h*.3;P.rect(xc,ya,w,h0+.6,pal[3]);P.rect(xc,ya+h0,w,h1+.6,pal[2]);P.rect(xc,ya+h0+h1,w,h2+.6,pal[1]);P.rect(xc,ya+h0+h1+h2,w,h2+.6,pal[0]);if(al!==1)P.ga(1);};
 // 파도 한 겹: 내 발밑에서 솟아 커지며 상대에게 밀려가는 넓은 물벽
 const wall=(tt,lag,hm,pal,fine)=>{const tau=cl((tt-tR)/(tHit-tR),0,1),tz=Math.pow(tau,1.35),cr=cl((tt-tHit)/tC,0,1),rise=ez.out(cl(tt/tR,0,1)),fl=Math.floor(tt/50);
  const xc0=lerp(ax,bx,tz),yc0=lerp(y0a,y1a,tz)+v*R*3.2*ez.out(cr)-v*lag,Wd=lerp(Wd0,Wd1,tz)*(1+.45*cr)*(lag?1.08:1);
  let Hs=lerp(Hs0,Hs1,tz)*rise*hm*(1-.94*cr*cr);const Bow=R*.8*(1-cr*.5);
  Hs=Math.max(0,Math.min(Hs,yc0+R-3));if(Hs<1.5)return{xc0,yc0,Wd,Hs,top:yc0,cr};
  const x0=Math.floor(xc0-Wd),x1=Math.ceil(xc0+Wd);let topMin=1e9;
  const st=P.thin?2:1,nq=P.thin?2:4;
  for(let x=x0;x<=x1;x+=st){if(x<0||x>=Wc)continue;const tl=(x-xc0)/Wd,e=Math.sqrt(Math.max(0,1-tl*tl));if(e<.04)continue;
   const yb=yc0-v*Bow*e,h=Hs*Math.pow(e,.34)*(1+.03*sin(x*.11-tt*.012+hm)+.02*sin(x*.27+tt*.02)),y0=yb-h;topMin=Math.min(topMin,y0);
   if(!front){ // 뒷모습: 위(먼 쪽)로 갈수록 밝은 물마루
    P.rect(x,y0,st,h,pal[1]);P.rect(x,y0,st,h*.72,pal[2]);P.rect(x,y0,st,h*.4,pal[3]);P.rect(x,y0,st,Math.max(1,h*.14),pal[4]);P.rect(x,yb-h*.2,st,h*.2,pal[0]);
    {const lp=R*.42*Math.pow(e,.5);P.rect(x,y0-lp,st,lp,pal[4]);P.rect(x,y0-lp,st,Math.max(1,lp*.35),pal[5]);P.rect(x,y0-lp-1,st,2,pal[6]);if(hz(x*.5+fl)>.45)P.rect(x,y0-lp-2,st,1,pal[5]);}
   }else{ // 앞면: 말려 내려온 거품 가장자리 + 속이 비치는 푸른 면
    tube(x,y0+R*.5,yb,1,pal,st);P.rect(x,y0,st,R*.55,pal[5]);P.rect(x,y0+R*.3,st,R*.3,pal[3]);P.rect(x,y0+R*.62,st,R*.22,pal[0]);
    P.rect(x,y0-1,st,2,pal[6]);if(hz(x*1.3+fl)>.55)P.rect(x,y0+R*.3,st,2,pal[6]);}
   {const at=Math.abs(tl);if(at>.55){P.ga(Math.min(.55,(at-.55)*1.5));P.rect(x,y0+h*.12,st,h*.88,pal[0]);P.ga(1);}else{P.ga(.16*(1-at/.55));P.rect(x,y0+h*.2,st,h*.5,pal[4]);P.ga(1);}
   if(at>.9)P.rect(x,y0+h*.05,st,Math.max(1,h*.12),pal[5]);}
   if(fine){for(let q=0;q<nq;q++)if(hz(x*.6+q*3.1+fl*.013)>.9)P.rect(x,y0+h*(.25+.14*q),st,Math.max(2,R*.28),pal[3+(q&1)]);
    if(hz(x*.5+fl)>.25)P.rect(x,yb-1,st,2,pal[5]);if(front&&hz(x*.9+fl)>.4)P.rect(x,yb,st,2+Math.floor(hz(x)*3),pal[hz(x*3)>.5?6:5]);}}
  return{xc0,yc0,Wd,Hs,top:topMin,cr};};
 const eRing=(x,y,r,col,delay,dur)=>add(delay,dur,(k)=>{const rr=r*ez.out(k);P.ringGlow(x,y,rr,Math.max(2,r*.16*(1-k)),col,.85*(1-k),.32);});
 const base=by+R*1.0;
 // 바다 빛깔로 화면이 물들어요
 add(0,tEnd,(k,p)=>{const tt=p.age;P.fill('#0a3a8c',.2*Math.min(1,tt/500)*(tt>tHit+tC?1-(tt-tHit-tC)/500:1));});
 // 시전자 발밑에서 물이 솟구쳐요
 gather(ax,ay,R*1.5,[B[3],B[4],B[6]],tR,22);eRing(ax,ay+v*R*.6,R*2.6,B[4],40,620);eRing(ax,ay+v*R*.6,R*3.8,B[3],200,720);
 setTimeout(()=>{sparks(ax,ay+v*R*.3,16,[B[6],B[5],B[4]],260,640);},tR*.7);
 for(let j=0;j<3;j++)eRing(bx,base-R*.15,R*(1.8+j*1),B[4],tR+260+j*220,620);
 // 큰 파도(뒤따르는 짙은 파도 + 본 파도) + 튀는 물보라
 add(0,tEnd,(k,p)=>{const tt=p.age;
  {const tau=cl((tt-tR)/(tHit-tR),0,1),tz=Math.pow(tau,1.35),cx0=lerp(ax,bx,tz),cy0=lerp(y0a,y1a,tz),Wn=lerp(Wd0,Wd1,tz),fade=tt>tHit?Math.max(0,1-(tt-tHit)/700):1;
   P.ga(.28*fade*Math.min(1,tt/500));P.poly([[cx0-Wn*.95,cy0],[cx0-Wn*.6,cy0+v*R*1.3],[cx0+Wn*.6,cy0+v*R*1.3],[cx0+Wn*.95,cy0],[cx0+Wn*.7,cy0-v*R*.3],[cx0-Wn*.7,cy0-v*R*.3]],'#031a40');P.ga(1);
   const nw=P.thin?4:6;
   for(let i=1;i<=nw;i++){const t2=Math.max(0,tau-i*.07),z2=Math.pow(t2,1.35),xx=lerp(ax,bx,z2),yy=lerp(y0a,y1a,z2),w2=lerp(Wd0,Wd1,z2)*(.7+.1*i),a2=(1-i/(nw+1))*.7*fade*(tau>0?1:0);
    P.ringGlow(xx,yy+v*R*.25,w2,Math.max(2,R*.22),i%2?B[5]:B[4],a2*.9,.22);}}
  wall(tt,R*3,.88,PD,false);
  const ns=P.thin?28:42,o=wall(tt,0,1,B,true),a=tt>tHit+tC?Math.max(0,1-(tt-tHit-tC)/500):1;
  if(o.Hs>3){glow(o.xc0,o.top+R*.3,R*3.2,B[4],.28*a);
   for(let i=0;i<ns;i++){const ph=((tt/(480+hz(i)*300))+hz(i+3))%1,l=(hz(i+9)*2-1)*o.Wd*.95,e=Math.sqrt(Math.max(0,1-(l/o.Wd)**2)),h=o.Hs*Math.pow(e,.34),yb=o.yc0-v*R*.8*e,x=o.xc0+l+(hz(i+7)-.5)*ph*R*2.4,y=yb-h-ph*R*(1.2+hz(i+5)*1.6)+ph*ph*R*(2.6+hz(i+2)*1.8);
    if(e<.1)continue;P.ga(a*(1-ph*ph));const big=i%5===0;P.rect(x,y,1+big,1+big,i%3?B[6]:B[4]);}P.ga(1);}});
 // 내려치는 순간: 커다란 물기둥과 물보라
 const tK=tHit+80;
 setTimeout(()=>{F.hold(150);F.flash('#cdeeff');shk();setTimeout(shk,130);setTimeout(shk,300);
  F.debris(bx*S,(base-R*.9)*S,{n:64,cols:[B[6],B[5],B[4],B[3],B[2]],up:true,sp:430,g:560,dur:1050,sz:3,sx:R*S*1.1,draw:(xx,yy,sz,cc)=>{P.rect(xx,yy,sz,sz,cc);if(sz>=2)P.px(xx,yy,'#ffffff');}});
  F.debris(bx*S,(base-R*.5)*S,{n:30,cols:[B[6],B[5],B[4]],up:false,sp:300,g:700,dur:850,sz:2,sx:R*S*1.6,draw:(xx,yy,sz,cc)=>{P.rect(xx,yy,2,1,cc);}});
  sparks(bx,base-R*.8,20,[B[6],B[4],B[3]],300,760);},tK);
 add(tK-40,tC+500,(k,p)=>{const e=ez.out(Math.min(1,k*1.6)),a=1-k;glow(bx,base-R*1.1,R*(1.2+3.8*e),B[5],.6*a);glow(bx,base-R*.5,R*(1.5+4.2*e),B[3],.45*a);
  P.ga(a*.7);const W=R*(2+5*e);P.poly([[bx-W,base],[bx-W*.7,base-R*.5*(1-k)],[bx,base-R*.7*(1-k)],[bx+W*.7,base-R*.5*(1-k)],[bx+W,base],[bx+W*.6,base+R*.5],[bx-W*.6,base+R*.5]],B[2],.5);P.ga(1);
  for(let j=0;j<4;j++){const kk=cl(k*1.4-j*.12,0,1);if(kk<=0||kk>=1)continue;P.ringGlow(bx,base-R*.1,R*(1+4.4*ez.out(kk)),Math.max(2,R*.2*(1-kk)),j%2?B[5]:B[6],.75*(1-kk),.3);}});
 eRing(bx,base-R*.2,R*4,B[6],tK,620);eRing(bx,base-R*.2,R*6,B[4],tK+150,760);
 return waitS(tHit+60);},
// 아보크 · 크로스포이즌: 독 송곳니 같은 X자 베기 두 번 → 교차 순간 독이 터져요
crosspoison(c){const m=mk(c),{S,ax,ay,bx,by,R,sc}=m,tC=330,tS1=tC,tS2=tC+150,tX=tS2+130,K=['#220a38','#5a1a92','#9a44d8','#d9a6ff','#fff0ff'],G=['#3f8f1c','#8fe04a','#e4ff9a'],Z=R*(1.55+.2*sc);
 // 시전자: 송곳니에 독 빛이 맺혀요
 add(0,tC+40,(k,p)=>{const e=Math.sin(k*PI*.9),f=fn(p);glow(ax,ay,R*(.9+.7*e),K[2],.55*e);glow(ax,ay,R*.5,G[1],.4*e);
  for(let i=0;i<10;i++){const a=hz(i+f*.02)*TAU,d=R*(1.1-k*.7)*(.5+.6*hz(i+4));P.ga(.4+.6*k);P.rect(ax+cos(a)*d,ay+sin(a)*d*.8,2,2,i%2?G[1]:K[3]);}P.ga(1);
  const L=R*.55*e;for(const sg of[-1,1]){const x=ax+sg*R*.22,y=ay+R*.1;P.poly([[x-2,y-L],[x+2,y-L],[x,y+L*.25]],K[4]);P.poly([[x-1,y-L*.8],[x+1,y-L*.8],[x,y+L*.1]],G[1]);}});
 ring(ax,ay,R*1.6,K[3],tC-120,420,1);pmist(ax,ay,R*.9,0,tX+260,.8);vig('#1a0630',.3,tX+500,0);
 // 번쩍이는 독 칼날 하나: 대각선 위쪽에서 아래로 길게 휘두르고 잔상이 남아요
 const blade=(ang,t0,kind)=>{const dx=cos(ang),dy=sin(ang),nx=-dy,ny=dx;
  add(t0,520,(k,p)=>{const g=ez.out(Math.min(1,k*3.2)),a=k>.55?(1-(k-.55)/.45):1,x0=bx-dx*Z,y0=by-dy*Z,x1=lerp(x0,bx+dx*Z,g),y1=lerp(y0,by+dy*Z,g),wd=R*.34*(1-k*.4);
   glow(bx,by,R*2.3,K[2],.35*a);P.ga(a);
   const poly=(w,col)=>P.poly([[x0+nx*w*.1,y0+ny*w*.1],[lerp(x0,x1,.5)+nx*w,lerp(y0,y1,.5)+ny*w],[x1,y1],[lerp(x0,x1,.5)-nx*w*.55,lerp(y0,y1,.5)-ny*w*.55]],col);
   poly(wd*1.35,K[0]);poly(wd,K[1]);poly(wd*.78,K[2]);poly(wd*.5,K[3]);poly(wd*.22,K[4]);
   P.line(x0,y0,x1,y1,G[1],1);
   for(let i=0;i<9;i++){const q=i/8*g,yy=lerp(y0,y1,q),xx=lerp(x0,x1,q);if(hz(i+kind)>.35){P.rect(xx+nx*wd*(1.4+hz(i)*.9),yy+ny*wd*(1.4+hz(i)*.9)+k*R*.8,1,2+(i%3),G[1+(i&1)]);}}
   P.ga(1);});};
 blade(PI*.25,tS1,1);blade(PI*.75,tS2,2);
 // 교차 순간: 송곳니 자국 + 독이 터져요
 add(tX,700,(k,p)=>{const e=ez.out(Math.min(1,k*1.5)),a=k>.6?(1-k)/.4:1;glow(bx,by,R*(1.2+2.2*e),K[2],.7*a);glow(bx,by,R*(.7+1.2*e),G[1],.5*a);P.ga(a);
  for(let i=0;i<8;i++){const an=i/8*TAU+.4,L=R*(.9+2.4*e)*(i%2?.55:1);P.ray(bx,by,an,L,Math.max(1,R*.12*a),i%2?G[2]:K[3],.95*a);}
  for(const sg of[-1,1]){const x=bx+sg*R*.34,y=by-R*.3;P.poly([[x-R*.12,y],[x+R*.12,y],[x,y+R*.75*Math.min(1,e*1.6)]],K[4]);P.poly([[x-R*.07,y+1],[x+R*.07,y+1],[x,y+R*.55*Math.min(1,e*1.6)]],G[1]);}
  P.ga(1);});
 F.debris(bx*S,by*S,{n:24,cols:[K[3],K[2],G[1],G[2]],sp:330,g:480,dur:820,sz:3,delay:tX,draw:(a,b,s,c2)=>{P.poly([[a,b-s],[a+s*.7,b],[a,b+s],[a-s*.7,b]],c2);}});
 F.debris(bx*S,(by-R*.2)*S,{n:12,cols:[G[1],K[3]],sp:40,g:320,dur:1000,sz:2,sx:R*S*.5,delay:tX+80,stagger:50,draw:(a,b,s,c2)=>{P.rect(a,b,s,s+1,c2);}});
 ring(bx,by,R*3,K[3],tX,540,2);ring(bx,by,R*4.2,G[1],tX+110,600,1);vig('#4a1a78',.22,tX+700,tX-40);pmist(bx,by,R*1.25,tX,1300,1.1);embers(bx,by,14,[G[1],K[3],G[2]],1200);
 setTimeout(()=>{shk();setTimeout(shk,140);sparks(bx,by,16,[K[4],K[3],G[2]],300,700);},tS1+90);
 stop1(110,tX+60);setTimeout(()=>{fl0('#ecd2ff');shk();},tX);
 return waitS(tX);},
// 무한다이노 · 맹독 파동: 독 에너지를 모아 꼬인 빛줄기로 쏘고, 땅에서 독 수정이 솟구쳐요
venomblast(c){const m=mk(c),{S,ax,ay,bx,by,R,sc}=m,tC=520,tB=420,tH=tC+tB,K=['#2a0a48','#6a1fae','#9a48e0','#c98cff','#f6ecff'],G=['#3f8f1c','#86d44e','#dcffb4'],dx=bx-ax,dy=by-ay,Ln=Math.hypot(dx,dy)||1,ux=dx/Ln,uy=dy/Ln,nx=-uy,ny=ux;
 // 에너지 모으기: 마법진 같은 고리 + 독 수정 알갱이가 빨려들어요
 add(0,tC+60,(k,p)=>{const e=ez.in(k),f=fn(p);glow(ax,ay,R*(.8+1.4*e),K[2],.6*e);glow(ax,ay,R*(.35+.6*e),K[3],.8*e);
  for(let r=0;r<2;r++){const rr=R*(1.5-.5*e)*(1-r*.3),n=14;for(let i=0;i<n;i++){const a=i/n*TAU+k*(r?-5:5),x=ax+cos(a)*rr,y=ay+sin(a)*rr*.5;P.ga(.35+.65*e);P.rect(x,y,1+(i%7===0),1+(i%7===0),i%3?K[3]:G[1]);}}
  for(let i=0;i<20;i++){const a=hz(i+1)*TAU+k*5,d=R*1.9*(1-ez.out(k))*(.5+.7*hz(i+7));P.ga(.3+.7*k);P.poly([[ax+cos(a)*d,ay+sin(a)*d*.8-3],[ax+cos(a)*d+2,ay+sin(a)*d*.8],[ax+cos(a)*d,ay+sin(a)*d*.8+3],[ax+cos(a)*d-2,ay+sin(a)*d*.8]],i%3?K[3]:G[1]);}
  P.ga(1);P.disc(ax,ay,Math.max(1,R*.3*e),K[4]);});
 eRingFlat(ax,ay+R*.5,R*2.2,K[3],40,560);pmist(ax,ay,R*1.0,0,tC+380);vig('#1a0630',.3,tH+300,0);
 // 독 물줄기: 속이 비치는 보랏빛 줄기를 보라·초록 두 가닥이 감고 흘러요. 끝은 둥글고, 독방울이 함께 떠내려가요
 add(tC,tB+360,(k,p)=>{const t=p.age,g=ez.out(Math.min(1,k*3.2)),a=k>.7?(1-k)/.3:1,Lg=Ln*g,tx=ax+ux*Lg,ty=ay+uy*Lg,wo=u=>sin(u*7-t*.012)*R*.06;glow(tx,ty,R*1.5,K[2],.6*a);
  jet(ax,ay,ux,uy,Lg+R*.25*g,R*.3,R*.42,.12,wo,[[1.5,K[1],.35],[1.12,K[1],.55],[.8,K[2],.6],[.45,K[3],.65],[.18,K[4],.85]],a);
  const W1=jetW(Lg,R*.36,R*.44,.1),N=P.thin?18:28;for(let s=0;s<2;s++){const o=[];for(let i=0;i<=N;i++){const u=i/N*.98,w=sin(u*Lg/R*2.4-t*.02+s*PI)*W1(u)*1.12;o.push([ax+ux*Lg*u+nx*w,ay+uy*Lg*u+ny*w]);}
   rib(o,u=>R*.12*Math.sin(u*PI)+.4,s?G[1]:K[3],.85*a);rib(o,u=>R*.045*Math.sin(u*PI)+.3,s?G[2]:K[4],.9*a);}
  for(let i=0;i<9;i++){const u=(t*.0016+hz(i))%1,o=(hz(i*3+1)-.5)*R*1.3;pbub(ax+ux*Lg*u+nx*o,ay+uy*Lg*u+ny*o,R*(.07+.08*hz(i+4)),u>.92?(u-.92)/.08:0,a*.9,i%3===0);}});
 // 맞은 자리에서 큰 독방울이 부풀었다가 톡톡 터져요 (뾰족한 수정 대신)
 for(let i=0;i<8;i++){const sd=i-3.5,X=bx+sd*R*.55+(hz(i+5)-.5)*R*.3,Y=by+R*.45-R*(.15+.95*hz(i+2)),r=R*(.3+.34*hz(i+3))*(Math.abs(sd)<1?1.25:1);add(tH+40+Math.round(hz(i+8)*260),620,(k)=>{const g=ez.out(Math.min(1,k*2.4)),pop=k>.8?(k-.8)/.2:0,y=Y-R*.5*k,s=1+.05*sin(k*30);pbub(X+sin(k*9+i)*R*.08,y,r*g*s,pop,.95,i%3===1);if(!pop&&r*g>3){P.ga(.5);P.arc(X+sin(k*9+i)*R*.08,y,r*g*.68,PI*1.05,PI*1.5,'#ffffff',1);P.ga(1);}});}
 // 폭발: 독 돔 + 안개 + 번쩍임
 add(tH,820,(k)=>{const e=ez.out(Math.min(1,k*1.4)),a=k>.55?(1-k)/.45:1;glow(bx,by,R*(1.4+3.4*e),K[2],.7*a);glow(bx,by,R*(.8+1.8*e),K[3],.8*a);glow(bx,by+R*.4,R*(1+2.2*e),G[1],.3*a);glow(bx,by,R*(.7+1.1*e),K[4],.85*a);P.ga(a);
  for(let i=0;i<12;i++){const an=i/12*TAU+.2,L=R*(.9+2.8*e)*(i%2?.55:1);P.ray(bx,by,an,L,Math.max(1,R*.1*a),i%3===0?G[2]:K[3],.9*a);}P.ga(1);});
 eRingFlat(bx,by+R*.7,R*3.6,K[3],tH,640);eRingFlat(bx,by+R*.7,R*5.2,G[1],tH+120,760);ring(bx,by,R*3,K[4],tH,520,2);vig('#4a1070',.3,tH+900,tH-60);pmist(bx,by,R*1.5,tH,1500,1.25);embers(bx,by,22,[G[1],K[3],G[2],K[4]],1400);
 F.debris(bx*S,by*S,{n:34,cols:[K[3],K[2],G[1],K[4]],sp:380,g:520,dur:900,sz:3,delay:tH,draw:(a,b,s,c2)=>{P.poly([[a,b-s],[a+s*.7,b],[a,b+s],[a-s*.7,b]],c2);}});
 stop1(120,tH+60);setTimeout(()=>{fl0('#e6d0ff');shk();setTimeout(shk,150);setTimeout(shk,320);sparks(bx,by,22,[K[4],K[3],G[2]],320,760);},tH);
 return waitS(tH);},

// 질뻐기 · 오물폭탄: 독 덩어리가 부글부글 뭉쳐 → 포물선으로 날아가 → 철퍼덕 터지며 독 물보라와 독 가스가 피어올라요
sludgebomb(c){const m=mk(c,1.25),{S,ax,ay,bx,by,R,sc}=m,tC=420,tF=540,tH=tC+tF,Z=R*(.7+.09*sc),gy=by+R*.76,sy=ay-R*.35,hA=Math.max(R*2.2,Math.abs(by-ay)*.12+R*1.5),
 V=['#7a33bd','#a457e2','#ecd0ff',.85],VB=['#7430b6','#9a4cdc','#dcb4ff',.95],V2=['#a35ce4','#c890f6','#f6e8ff',.5],G=['#6fae3a','#a3e45a','#ecffb8',.5],PC=['#5f2796','#8f45d2','#d9a8ff'],CR=['#9a4fdc','#cf9af6','#f6e6ff'],
 // 독 방울이 엉겨 붙은 덩어리: 큰 방울 둘레에서 작은 방울이 부풀었다 꺼져요
 clump=(x,y,r,t,a)=>{glow(x,y,r*2.5,'#9a48e0',.42*a);for(let i=0;i<6;i++){const an=i/6*TAU+t*.0013,q=r*(.36+.1*hz(i+5)+.06*sin(t*.008+i*1.9));bub(x+cos(an)*r*.74,y+sin(an)*r*.7,q,V,a);}
  bub(x,y,r*.86,VB,a);
  for(let i=0;i<4;i++){const an=i*1.7+.5+t*.0011,d=r*(.34+.3*hz(i+3)),q=r*(.17+.1*hz(i+9))*(1+.22*sin(t*.009+i*2.3));bub(x+cos(an)*d,y+sin(an)*d*.9,q,V2,a);}
  bub(x+cos(t*.0011+3.3)*r*.8,y+sin(t*.0011+3.3)*r*.74,r*.2,G,a);},
 arc=e=>[lerp(ax,bx,e),lerp(sy,by,e)-sin(PI*e)*hA],fly=k=>ez.in(k)*.45+k*.55;
 // 1) 발밑에서 독이 보글보글 올라와 큰 덩어리로 뭉쳐요
 add(0,tC+30,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,k*1.25)),o=k>.86?(1-k)/.14:1;
  pud(ax,ay+R*.68,R*1.15*e,R*.36*e,t,1,PC,.8*o);
  for(let i=0;i<9;i++){const u=(t*.0021+i/9)%1,an=i*2.1,x=ax+cos(an)*R*1.05*(1-u*u),y=ay+R*.64-u*(R*1.15),q=R*.13*(1-u*.45);bub(x,y+sin(an)*R*.15,q,i%4===1?G:V2,Math.min(1,u*5)*(1-u*.4));}
  clump(ax,sy,Z*(.3+.7*e),t,o>.99?1:1);});
 eRingFlat(ax,ay+R*.68,R*1.7,'#bd78f0',60,480);
 // 2) 높이 던져 올려요: 방울을 흘리며 포물선으로, 바닥엔 옅은 그림자
 add(tC,tF,(k,p)=>{const t=tC+p.age,e=fly(k),[x,y]=arc(e);
  ellF(lerp(ax,bx,e),lerp(ay+R*.68,gy,e),R*(.75-.25*sin(PI*e)),R*.2,'#1a0a28',.2);
  tailR(arc,Math.max(0,e-.34),e,Z*.62,[[1.25,'#8f45d2',.22,0],[.85,'#a457e2',.3,.3],[.45,'#d9a8ff',.3,.55]],1);
  for(let i=1;i<8;i++){const q=Math.max(0,e-i*.045),[u,v]=arc(q),a=1-i/8.5;if(q>0)bub(u+(hz(i)-.5)*R*.5,v+i*R*.05,Z*(.42*a+.06),i%3===2?G:V2,a);}
  clump(x,y,Z,t,1);});
 // 3) 철퍼덕: 독 물결이 왕관처럼 튀고, 웅덩이에서 방울이 보글보글 올라와 터져요
 bloom(bx,by,R*3.4,'#b36cf0',tH,560,.5);fl1('#e6c8ff',.3,200,tH);vig('#32104e',.2,tH+800,60);
 add(tH,1180,(k,p)=>{const t=p.age,q=t/760,e=ez.out(Math.min(1,t/300)),a=t<680?1:Math.pow(Math.max(0,1-(t-680)/500),1.2);
  if(t<240){const g=1-t/240;glow(bx,by,R*2.1,'#c07cf2',.7*g);glow(bx,by,R*1.1,'#ffffff',.6*g);}
  pud(bx,gy,R*2.05*e,R*.72*e,t,2,PC,a);
  crown(bx,gy,R*1.15,q,{n:13,H:1.45,sp:1.4,w:.17,sd:2,half:-1,a:.85,f:.42,cs:CR});crown(bx,gy,R*.75,Math.max(0,(t-60)/700),{n:7,H:2,sp:.9,w:.19,sd:9,a:.85,f:.45,cs:CR});crown(bx,gy,R*1.15,q,{n:13,H:1.45,sp:1.4,w:.17,sd:2,half:1,a:.9,f:.42,cs:CR});
  for(let i=0;i<9;i++){const s=(t-120-i*62)/460;if(s<=0||s>=1)continue;const an=i*2.4,d=.25+.65*hz(i+4),x=bx+cos(an)*R*1.7*d,y=gy+sin(an)*R*.44*d-s*R*(.4+.6*hz(i+7)),r=R*(.12+.15*hz(i+2))*Math.min(1,.4+s*1.4);pbub(x,y,r,s>.82?(s-.82)/.18:0,a,i%3===1);}});
 F.debris(bx*S,(by+R*.3)*S,{n:18,cols:['v','v','g'],sp:290,g:560,dur:860,sz:4,delay:tH,draw:(a,b,s,c2,k)=>bub(a,b,s*(1-k*.4)*.75,c2==='g'?G:V2,1-k*k)});
 eRingFlat(bx,gy,R*3,'#c58af4',tH,560);pmist(bx,by,R*1.25,tH+90,1000,.7);
 setTimeout(()=>{shk();sparks(bx,by,8,['#d9a8ff','#e4ff9a'],230,620);},tH);stop1(120,tH+80);
 return waitS(tH);},
});
Object.assign(FX,{
// 쥬피썬더 · 번개: 먹구름이 몰려오고 → 하늘에서 벼락이 연달아 내리꽂혀요
stormbolt(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,wS=sc>=1.3?1.05:.9,tD=520,CB='#5b7bd8',CB2='#9fb6ff',CY='#fff59a',CW='#ffffff',
 S=[{t:tD,x:bx-R*1.8,w:.5,d:300,sd:11},{t:tD+190,x:bx+R*1.7,w:.55,d:300,sd:23},{t:tD+400,x:bx,w:1,d:1250,main:1,sd:37}],tEnd=tD+400+1300,
 hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],mix=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+[0,1,2].map(q=>Math.round(A[q]+(B[q]-A[q])*cl(t,0,1)).toString(16).padStart(2,'0')).join('');},
 litAt=t=>S.reduce((mx,s)=>{const d=t-s.t;if(d<0)return mx;let v=Math.exp(-d/110)*(s.main?1:.55);if(s.main){if(d>150&&d<215)v=Math.max(v,.6);if(d>290&&d<350)v=Math.max(v,.4);}return Math.max(mx,v);},0);
 // 번개 줄기(위에서 아래로)와 가지를 미리 만들어 둬요
 const mkBolt=(s)=>{const sx=s.x+(hz(s.sd)-.5)*R*.8,pts=frac(sx,-R*.3,s.x,by,s.main?6:5,s.main?.3:.28,s.sd),br=[],n=pts.length;
  const NB=s.main?9:4;for(let b=0;b<NB;b++){const j=Math.floor(n*(.12+.72*(b+hz(b*2.3+s.sd)*.7)/NB)),q=pts[Math.min(n-2,j)],sg=hz(b*3.1+s.sd)>.5?1:-1,th0=sg*(.35+.75*hz(b*5.7+s.sd)),L=R*(s.main?1.3+2.4*hz(b*3+s.sd):.8+1.2*hz(b*3+s.sd)),ex=q[0]+Math.sin(th0)*L,ey=q[1]+Math.cos(th0)*L*(.7+.5*hz(b*7+s.sd)),bp=frac(q[0],q[1],ex,ey,4,.3,b+s.sd*1.7),sub=[];
   if(s.main&&hz(b*11+s.sd)>.35){const mq=bp[Math.floor(bp.length*.45)],sg2=-sg,a2=sg2*(.4+.6*hz(b+2)),L2=L*.5;sub.push(frac(mq[0],mq[1],mq[0]+Math.sin(a2)*L2,mq[1]+Math.cos(a2)*L2*.8,3,.3,b*3+s.sd));}
   br.push({bp,sub});}
  return{pts,br};};
 S.forEach(s=>s.b=mkBolt(s));
 const strokes=(pts,th,al,upto)=>{const n=pts.length-1,last=upto==null?n:upto*n,seg=[];for(let j=0;j<n;j++){if(j>last)break;const x0=pts[j][0],y0=pts[j][1];let x1=pts[j+1][0],y1=pts[j+1][1];if(j+1>last){const f=last-j;x1=x0+(x1-x0)*f;y1=y0+(y1-y0)*f;}seg.push([x0,y0,x1,y1,1-.45*j/n]);}
  P.ga(al);[[CB,th*2.4+3],[CB2,th*1.5+2],[CY,th*.9+1],[CW,th*.45+1]].forEach(([col,w])=>{seg.forEach(([x0,y0,x1,y1,ta])=>{const ww=Math.max(1,Math.round(w*ta));P.line(x0,y0,x1,y1,col,ww);if(ww>2)P.disc(x1,y1,ww*.5,col);});});P.ga(1);};
 // 먹구름: 겹겹이 소용돌이치고, 번개가 칠 때마다 안쪽에서 번쩍여요
 const cl_=[],TW=[];for(let q=0;q<6;q++)TW.push({x:bx+(q/5-.5)*R*8.6+(hz(q*7)-.5)*R*.9,w:R*(2.0+1.2*hz(q+2))*wS,h:R*(.9+.6*hz(q+5)),s:hz(q+9)*6});
 TW.forEach((T,q)=>{for(let i=0;i<30;i++){const u=hz(q*31+i*1.7),v=hz(q*17+i*2.9),x=T.x+(u-.5)*T.w,dome=1-Math.pow(Math.abs(u-.5)*2,1.7),hh=T.h*dome*Math.pow(v,.8),y=R*1.05-hh+(hz(i+q*5)-.5)*R*.18,r=R*(.28+.38*hz(i*3+q))*wS*(.7+.5*dome);cl_.push({x,y,r,hf:hh/(T.h||1),s:T.s+i*.3,q});}
  for(let i=0;i<9;i++){const x=T.x+((i/8)-.5)*T.w*1.1,y=R*(1.05+.12*hz(i+q*3)),r=R*(.3+.25*hz(i*2+q))*wS;cl_.push({x,y,r,hf:-.1,s:T.s+i,q});}});
 cl_.sort((p,q)=>q.y-p.y);
 // 먹구름 덩어리는 한 번만 그려 두고(어두운 판 + 번개 칠 때 번쩍이는 밝은 판), 프레임마다 겹쳐 찍어요
 const CS=TW.map((T,q)=>{const ps=cl_.filter(o=>o.q===q);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;ps.forEach(o=>{x0=Math.min(x0,o.x-o.r);x1=Math.max(x1,o.x+o.r);y0=Math.min(y0,o.y-o.r);y1=Math.max(y1,o.y+o.r);});
  const mg=Math.ceil(R*.5)+3,dr=lit=>bake(x1-x0+mg*2,y1-y0+mg*2,B=>{ps.forEach(o=>{const x=o.x-x0+mg,y=o.y-y0+mg,hf=cl(o.hf,0,1),base=mix('#0c1024','#2a3566',hf),mid=mix('#141a38','#3d4a86',hf),hi=mix('#27305a','#66769f',hf);
   const g=B.g;cotton(g,x,y,o.r*1.32,mix(base,'#5c6ec8',lit*.6),.95);cotton(g,x-o.r*.14,y-o.r*.16,o.r*1.05,mix(mid,'#8d9eec',lit*.75),.8);cotton(g,x-o.r*.28,y-o.r*.34,o.r*.62,mix(hi,'#e1e8ff',lit*.9),.75);});});
  return{b:dr(0),l:dr(1),ox:x0-mg,oy:y0-mg};});
 add(0,tEnd,(k,p)=>{const t=p.age,a=cl(t/320,0,1)*(t>tEnd-420?(tEnd-t)/420:1),lit=litAt(t);
  P.fill('#070a1c',.5*a);
  TW.forEach(T=>{P.halo(T.x,R*.7,T.w*.8,'#0b0f24',.55*a*(1-lit*.5));if(lit>.03)P.halo(T.x,R*.7,T.w*.8,'#4a5aae',.55*a*lit*.5);});
  CS.forEach((c,q)=>{const T=TW[q],sw=sin(t*.0011+T.s)*R*.1,sy=sin(t*.0009+T.s*2)*R*.04;P.blit(c.b,c.ox+sw,c.oy+sy,{a});if(lit>.02)P.blit(c.l,c.ox+sw,c.oy+sy,{a:a*lit});});
  P.ga(1);
  P.ga(a);
  glow(bx,R*.5,R*5,'#8aa0ff',.36*lit*a);glow(bx,R*.2,R*2.8,'#e8eeff',.3*lit*a);
  // 구름 속 잔번개
  if(t>tD-260&&t<tD+60){const f=fn(p);for(let i=0;i<3;i++){const x0=bx+(hz(i*3+f)-.5)*R*8,y0=R*(.2+.8*hz(i+f));drawBolt(jag(x0,y0,x0+(hz(i+f*2)-.5)*R*3,y0+R*.8,5,R*.25,i+f),1,[CB,CW]);}}
  P.ga(1);});
 // 낙뢰 지점 경고
 add(tD-260,260,(k)=>{const rr=R*(1.5-.6*k);P.ga(.4+.5*sin(k*PI*4)**2);P.ring(bx,by+R*.1,Math.max(2,rr),CY,2,true);P.ring(bx,by+R*.1,Math.max(2,rr*.55),CB2,1,true);P.ga(1);});
 // 내리치는 번개
 S.forEach(s=>{const main=!!s.main,th=Math.max(1,R*(main?.11:.06)*wS),ex=s.x,ey=by,{pts,br}=s.b;
  // 번개 줄기와 가지는 한 번만 그려 두고, 위에서 아래로 드러나는 만큼만 찍어요
  const BG=(()=>{const lst=[pts];br.forEach(b=>{lst.push(b.bp);b.sub.forEach(q=>lst.push(q));});let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;lst.forEach(l=>l.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}));
   const mg=Math.ceil(th*2.4+4)+2,st=(B,pp,t_,al_)=>{const n=pp.length-1;[[CB2,t_*2.2+3,.28],[CB2,t_*1.3+2,.55],[CY,t_*.8+1,.9],[CW,t_*.4+1,1]].forEach(([col,w,la])=>{B.ga(al_*la);for(let j=0;j<n;j++){const ta=(pp===pts?1-.35*j/n:1-.85*j/n),ww=Math.max(1,Math.round(w*ta));B.line(pp[j][0]-x0+mg,pp[j][1]-y0+mg,pp[j+1][0]-x0+mg,pp[j+1][1]-y0+mg,col,ww);if(ww>2)B.disc(pp[j+1][0]-x0+mg,pp[j+1][1]-y0+mg,ww*.5,col);}});B.ga(1);};
   return{ox:x0-mg,oy:y0-mg,cv:bake(x1-x0+mg*2,y1-y0+mg*2,B=>{st(B,pts,th,1);br.forEach(b=>{st(B,b.bp,th*.42,.9);b.sub.forEach(q=>st(B,q,th*.25,.7));});})};})();
  add(s.t,s.d,(k,p)=>{const t=p.age,f=fn(p);let al=1;if(main){al=t<150?1:t<215?.3:t<290?.95:t<350?.35:t<420?.7:cl(1-(t-420)/830,0,1)**1.4;}else al=cl(1-t/s.d,0,1);
   const rv=cl(t/(main?85:60),0,1);
   glow(ex,by,R*(main?2.7:1.4)*(.7+.3*al),CB,.55*al);glow(ex,by,R*(main?1.5:.85),CY,.65*al);
   if(main){P.ga(.15*al);P.rect(ex-R*.5,0,R*1,by,CB2);P.ga(.2*al);P.rect(ex-R*.2,0,R*.4,by,CW);P.ga(1);}
   P.blit(BG.cv,BG.ox,BG.oy,{a:al,ch:rv>=1?BG.cv.height:(lerp(-R*.3,by,rv)-BG.oy+th*2+3)});
   if(rv>=1){glow(ex,by,R*(main?1.7:.95),CW,.75*al);P.ga(al);P.disc(ex,by,Math.max(1,R*(main?.45:.26)),CW);
    // 땅을 타고 퍼지는 전기
    for(let i=0;i<(main?9:4);i++){const an=(i/(main?9:4))*TAU+hz(i+f)*.4,L=R*(main?2.1:1.1)*(.5+.6*hz(i*2+f)),ee=ez.out(cl(t/200,0,1));drawBolt(frac(ex,by,ex+cos(an)*L*ee,by+sin(an)*L*.38*ee,3,.3,i*5+f),1,[CB,CY,CW]);}
    P.ga(1);}
   P.ga(1);});
  setTimeout(()=>{F.hold(main?170:60);if(main){F.flash('#f4f8ff');}shk();sparks(ex,by,main?30:10,[CY,CW,CB2,CB],main?340:230,main?900:560,true);},s.t+70);
  ring(ex,by,R*(main?2.8:1.5),CY,s.t+70,main?620:400,main?2:1);if(main){ring(ex,by,R*4.2,CB2,s.t+200,760,1);ring(ex,by,R*1.6,CW,s.t+90,380,2);for(let i=0;i<6;i++)setTimeout(()=>embers(ex+(hz(i)-.5)*R*2.4,by+(hz(i+4)-.3)*R*.5,4,[CY,CB2,CW],900),s.t+200+i*120);}
 });
 return waitS(S[2].t+700);},
// 부스터 · 오버히트: 불줄기가 뻗은 뒤 상대 위에 불타는 태양이 떠올라 폭발해요
overheat(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,pal=PAL_FIRE,tC=780,tB=560,tS=tC+260,TT=1500,tE=tS+TT*.62,Sy=by-R*.45,gy=R*.62,ang=Math.atan2(by-ay,bx-ax),ux=cos(ang),uy=sin(ang),nx=-uy,ny=ux,Ln=Math.hypot(bx-ax,by-ay)||1,SC=['#ff5a2a','#ff9a3c','#ffd45c','#fff1c4'];
 // 1) 온몸에 열기를 끌어모아요: 발밑이 갈라져 달아오르고 불기둥이 솟고, 흰 불덩이가 부풀어요
 add(0,tC+60,(k,p)=>{const t=p.age/1000,e=ez.in(k),a=Math.min(1,k*4);glow(ax,ay+gy*.5,R*(1+2.4*e),'#d9381a',.6*e);glow(ax,ay,R*(.6+1.2*e),'#ffd45c',.55*e);
  for(let i=0;i<9;i++){const an=i/9*TAU+.3,L=R*(.5+1.9*e),pts=jag(ax,ay+gy,ax+cos(an)*L,ay+gy+sin(an)*L*.38,5,R*.12,i*5);P.ga(Math.min(1,e*2));drawBolt(pts,1,['#fff1c4','#ff5a2a']);P.ga(1);}
  const n=P.thin?7:10,nf=P.thin?5:6;for(let i=0;i<n;i++){const an=i/n*TAU-k*(7+9*e),rr=R*(1.5-.75*e);fire(ax+cos(an)*rr,ay+gy+sin(an)*rr*.3,{r:R*(.08+.1*e),n:nf,h:R*(.8+2*e),sp:R*.24,t:t+i*.12,seed:i*5,a});}
  for(let i=0;i<30;i++){const an=hz(i+1)*TAU-k*5,d=R*2.6*(1-ez.out(k))*(.5+.7*hz(i+7));P.ga(.3+.7*k);P.rect(ax+cos(an)*d,ay+sin(an)*d*.7,1+(i%4===0),1+(i%4===0),i%3?'#ffd45c':'#ff7a2e');}P.ga(1);
  const cr=R*(.15+.55*e)*(1+.07*sin(t*30));P.disc(ax,ay,cr*1.3,'#d9381a');P.disc(ax,ay,cr,'#ff7a2e');P.disc(ax,ay,cr*.7,'#ffd45c');P.disc(ax,ay,cr*.4,'#ffffff');fire(ax,ay+cr*.4,{r:cr*.5,n:12,h:cr*2.6,sp:cr*1.4,t,seed:5,a:a*e,sway:.5});});
 eRingFlat(ax,ay+gy,R*2.6,'#ff9a3c',80,650);eRingFlat(ax,ay+gy,R*3.8,'#ff5a2a',320,720);ring(ax,ay,R*1.8,'#ffd45c',tC-220,440,1);vig('#a31212',.4,tE+900,0);
 // 2) 불줄기: 점점 굵어지는 거대한 화염이 소용돌이치며 쏟아져요
 add(tC,tB,(k,p)=>{const t=p.age/1000,f=fn(p),g=ez.out(Math.min(1,k/.4)),a=k>.8?(1-k)/.2:1,ex=ax+(bx-ax)*g,ey=ay+(by-ay)*g,N=18;
  const q=(w0,w1,col,al)=>{const Lf=[],Rt=[];for(let j=0;j<=N;j++){const s2=j/N,w=lerp(w0,w1,s2)*(1+.14*sin(t*20+j*1.5)),x=lerp(ax,ex,s2),y=lerp(ay,ey,s2);Lf.push([x+nx*w,y+ny*w]);Rt.push([x-nx*w,y-ny*w]);}P.ga(al*a);P.poly(Lf.concat(Rt.reverse()),col);};
  glow(lerp(ax,ex,.55),lerp(ay,ey,.55),Ln*.4*g+R,'#ff7a2e',.3*a);
  q(R*.3,R*1.15,'#7a1208',.6);q(R*.26,R*.95,'#d9381a',.8);q(R*.2,R*.75,'#ff6a22',.9);q(R*.14,R*.52,'#ffa63a',.95);q(R*.08,R*.3,'#ffe27a',1);q(R*.03,R*.12,'#ffffff',1);P.ga(1);
  const nj=P.thin?18:24,nf=P.thin?12:16;P.ga(a);for(let st=0;st<2;st++){const bp=[];for(let j=0;j<=nj;j++){const s2=j/nj*g,off=sin(s2*Ln/R*2.4-t*13+st*PI)*lerp(R*.25,R*.9,s2);bp.push([ax+ux*Ln*s2+nx*off,ay+uy*Ln*s2+ny*off]);}P.path(bp,'#ff6a22',4);P.path(bp,st?'#fff1c4':'#ffd45c',2);}P.ga(1);
  for(let i=0;i<nf;i++){const s2=(((i/nf)+t*1.6)%1)*g,x=ax+ux*Ln*s2+(hz(i*3+f)-.5)*R*.3,y=ay+uy*Ln*s2+(hz(i*5+f)-.5)*R*.3,w=lerp(R*.3,R*1.1,s2),o=(hz(i)-.5)*w*1.6;fire(x+nx*o,y+ny*o,{r:lerp(R*.1,R*.28,s2),n:3,h:R*.9,sp:R*.25,t:t+i*.07,seed:i*4,a:a*.9});}
  glow(ax,ay,R*1.7,'#fff1c4',.9*a);glow(ex,ey,R*1.9,'#ffd45c',.8*a*g);});
 // 3) 불타는 태양: 표면이 이글거리는 거대한 불덩이가 떠올라 부풀다가 폭발해요
 add(tS-40,TT+420,(k,p)=>{const t=p.age/1000,age=p.age,rise=ez.out(Math.min(1,age/520)),exp=age>tE-(tS-40)?cl((age-(tE-(tS-40)))/380,0,1):0,fade=exp>0?Math.max(0,1-exp*1.15):1,Rs=R*(.5+1.55*rise)*(1+.06*sin(t*34))*(1+exp*1.1);if(fade<=0)return;
  glow(bx,Sy,Rs*2.6,'#d9381a',.5*fade);glow(bx,Sy,Rs*1.7,'#ff7a2e',.6*fade);
  const n=P.thin?14:20,nf=P.thin?3:4,ns=P.thin?28:42;for(let i=0;i<n;i++){const an=i/n*TAU+t*.7,rr=Rs*(.95+.08*hz(i+Math.floor(t*10)));fire(bx+cos(an)*rr*.92,Sy+sin(an)*rr*.92,{r:R*.2*rise+1,n:nf,h:R*(.9+1.6*hz(i*1.3))*rise,sp:R*.34,t:t+i*.05,seed:i*3,a:fade,sway:.5});}
  P.ga(fade);P.disc(bx,Sy,Math.max(1,Rs),'#a31212');P.disc(bx,Sy,Math.max(1,Rs*.94),'#d9381a');P.disc(bx,Sy,Math.max(1,Rs*.82),'#ff6a22');
  P.ga(.8*fade);for(let i=0;i<ns;i++){const an=hz(i)*TAU,d=Rs*Math.sqrt(hz(i+9))*.9,r=Rs*.13*(.6+.8*hz(i+3)),ph=(hz(i+5)+t*.9)%1;P.disc(bx+cos(an+t*.3)*d,Sy+sin(an+t*.3)*d,Math.max(1,r),SC[Math.min(3,(ph*4)|0)]);}
  P.ga(fade);P.disc(bx,Sy,Math.max(1,Rs*.45),'#ffd45c');P.disc(bx,Sy,Math.max(1,Rs*.3),'#fff1c4');P.disc(bx,Sy,Math.max(1,Rs*.14),'#ffffff');
  for(let i=0;i<5;i++){const a0=t*.9+i*1.26;P.arc(bx,Sy,Rs*1.04,a0,a0+.55,'#ffd45c',2);}P.ga(1);},{nf:1});
 // 4) 폭발: 하얀 섬광 + 사방으로 뻗는 불줄기 + 바닥을 쓸고 가는 불길
 setTimeout(()=>{F.flash('#ffd9a0');shk();},tS);
 add(tE,1100,(k,p)=>{const t=p.age/1000,e=ez.out(Math.min(1,k*1.4)),a=k>.55?(1-k)/.45:1;glow(bx,Sy,R*(2+4*e),'#ff9a3c',.7*a);glow(bx,Sy,R*(1+2*e),'#ffffff',.75*a);
  for(let i=0;i<18;i++){const an=i/18*TAU+.2,L=R*(1+3.2*e)*(i%2?.62:1);P.ray(bx,Sy,an,L,Math.max(1,R*.09*a),i%3?'#ffd45c':'#ffffff',.9*a);}
  const m2=P.thin?9:12,nf=P.thin?4:5;for(let i=0;i<m2;i++){const an=i/m2*TAU,rr=R*(.5+2.7*e);fire(bx+cos(an)*rr,by+gy+sin(an)*rr*.32,{r:R*.1*e+1,n:nf,h:R*(1+1.6*hz(i)),sp:R*.4,t:t+i*.08,seed:i*7,a});}});
 for(let i=0;i<3;i++)ring(bx,Sy,R*(3.4+i*.9),i%2?'#ffd45c':'#ff7a2e',tE+i*130,560,i?1:2);eRingFlat(bx,by+gy,R*5.2,'#ff5a2a',tE,780);
 F.debris(bx*m.S,Sy*m.S,{n:36,cols:['#ffe27a','#ff9a3c','#ff5a2a','#ffffff'],sp:380,g:360,dur:950,sz:3,delay:tE,draw:(a2,b2,s2,c2)=>{P.poly([[a2,b2-s2],[a2+s2*.7,b2],[a2,b2+s2],[a2-s2*.7,b2]],c2);}});
 setTimeout(()=>{F.hold(160);F.flash('#fff1d0');shk();setTimeout(shk,140);setTimeout(shk,300);sparks(bx,Sy,26,['#ffe27a','#ffffff','#ff7a2e'],340,900);},tE);
 for(let i=0;i<8;i++)setTimeout(()=>embers(bx+(hz(i)-.5)*R*3.4,by,6,['#ffe27a','#ff9a3c','#ff5a2a'],1100),tE+i*100);
 return waitS(tE+120);},
blueflare(c){const BC=['#f0fcff','#c8f2ff','#7fcaff','#3a8cff','#12309e','#06134a'];const m=mk(c),{ax,ay,bx,by,R,sc}=m,pal=PAL_FIRE,tC=780,tB=560,tS=tC+260,TT=1500,tE=tS+TT*.62,Sy=by-R*.45,gy=R*.62,ang=Math.atan2(by-ay,bx-ax),ux=cos(ang),uy=sin(ang),nx=-uy,ny=ux,Ln=Math.hypot(bx-ax,by-ay)||1,SC=['#2f7bff','#6cc0ff','#aee6ff','#eafcff'];
 // 1) 온몸에 열기를 끌어모아요: 발밑이 갈라져 달아오르고 불기둥이 솟고, 흰 불덩이가 부풀어요
 add(0,tC+60,(k,p)=>{const t=p.age/1000,e=ez.in(k),a=Math.min(1,k*4);glow(ax,ay+gy*.5,R*(1+2.4*e),'#1f4fe0',.6*e);glow(ax,ay,R*(.6+1.2*e),'#aee6ff',.55*e);
  for(let i=0;i<9;i++){const an=i/9*TAU+.3,L=R*(.5+1.9*e),pts=jag(ax,ay+gy,ax+cos(an)*L,ay+gy+sin(an)*L*.38,5,R*.12,i*5);P.ga(Math.min(1,e*2));drawBolt(pts,1,['#eafcff','#2f7bff']);P.ga(1);}
  const n=P.thin?7:10,nf=P.thin?5:6;for(let i=0;i<n;i++){const an=i/n*TAU-k*(7+9*e),rr=R*(1.5-.75*e);fire(ax+cos(an)*rr,ay+gy+sin(an)*rr*.3,{cs:BC,r:R*(.08+.1*e),n:nf,h:R*(.8+2*e),sp:R*.24,t:t+i*.12,seed:i*5,a});}
  for(let i=0;i<30;i++){const an=hz(i+1)*TAU-k*5,d=R*2.6*(1-ez.out(k))*(.5+.7*hz(i+7));P.ga(.3+.7*k);P.rect(ax+cos(an)*d,ay+sin(an)*d*.7,1+(i%4===0),1+(i%4===0),i%3?'#aee6ff':'#4a9cff');}P.ga(1);
  const cr=R*(.15+.55*e)*(1+.07*sin(t*30));P.disc(ax,ay,cr*1.3,'#1f4fe0');P.disc(ax,ay,cr,'#4a9cff');P.disc(ax,ay,cr*.7,'#aee6ff');P.disc(ax,ay,cr*.4,'#ffffff');fire(ax,ay+cr*.4,{cs:BC,r:cr*.5,n:12,h:cr*2.6,sp:cr*1.4,t,seed:5,a:a*e,sway:.5});});
 eRingFlat(ax,ay+gy,R*2.6,'#6cc0ff',80,650);eRingFlat(ax,ay+gy,R*3.8,'#2f7bff',320,720);ring(ax,ay,R*1.8,'#aee6ff',tC-220,440,1);vig('#0a2a8a',.4,tE+900,0);
 // 2) 불줄기: 점점 굵어지는 거대한 화염이 소용돌이치며 쏟아져요
 add(tC,tB,(k,p)=>{const t=p.age/1000,f=fn(p),g=ez.out(Math.min(1,k/.4)),a=k>.8?(1-k)/.2:1,ex=ax+(bx-ax)*g,ey=ay+(by-ay)*g,N=18;
  const q=(w0,w1,col,al)=>{const Lf=[],Rt=[];for(let j=0;j<=N;j++){const s2=j/N,w=lerp(w0,w1,s2)*(1+.14*sin(t*20+j*1.5)),x=lerp(ax,ex,s2),y=lerp(ay,ey,s2);Lf.push([x+nx*w,y+ny*w]);Rt.push([x-nx*w,y-ny*w]);}P.ga(al*a);P.poly(Lf.concat(Rt.reverse()),col);};
  glow(lerp(ax,ex,.55),lerp(ay,ey,.55),Ln*.4*g+R,'#4a9cff',.3*a);
  q(R*.3,R*1.15,'#0b2470',.6);q(R*.26,R*.95,'#1f4fe0',.8);q(R*.2,R*.75,'#3a8cff',.9);q(R*.14,R*.52,'#7fcaff',.95);q(R*.08,R*.3,'#c8f2ff',1);q(R*.03,R*.12,'#ffffff',1);P.ga(1);
  const nj=P.thin?18:24,nf=P.thin?12:16;P.ga(a);for(let st=0;st<2;st++){const bp=[];for(let j=0;j<=nj;j++){const s2=j/nj*g,off=sin(s2*Ln/R*2.4-t*13+st*PI)*lerp(R*.25,R*.9,s2);bp.push([ax+ux*Ln*s2+nx*off,ay+uy*Ln*s2+ny*off]);}P.path(bp,'#3a8cff',4);P.path(bp,st?'#eafcff':'#aee6ff',2);}P.ga(1);
  for(let i=0;i<nf;i++){const s2=(((i/nf)+t*1.6)%1)*g,x=ax+ux*Ln*s2+(hz(i*3+f)-.5)*R*.3,y=ay+uy*Ln*s2+(hz(i*5+f)-.5)*R*.3,w=lerp(R*.3,R*1.1,s2),o=(hz(i)-.5)*w*1.6;fire(x+nx*o,y+ny*o,{cs:BC,r:lerp(R*.1,R*.28,s2),n:3,h:R*.9,sp:R*.25,t:t+i*.07,seed:i*4,a:a*.9});}
  glow(ax,ay,R*1.7,'#eafcff',.9*a);glow(ex,ey,R*1.9,'#aee6ff',.8*a*g);});
 // 3) 불타는 태양: 표면이 이글거리는 거대한 불덩이가 떠올라 부풀다가 폭발해요
 add(tS-40,TT+420,(k,p)=>{const t=p.age/1000,age=p.age,rise=ez.out(Math.min(1,age/520)),exp=age>tE-(tS-40)?cl((age-(tE-(tS-40)))/380,0,1):0,fade=exp>0?Math.max(0,1-exp*1.15):1,Rs=R*(.5+1.55*rise)*(1+.06*sin(t*34))*(1+exp*1.1);if(fade<=0)return;
  glow(bx,Sy,Rs*2.6,'#1f4fe0',.5*fade);glow(bx,Sy,Rs*1.7,'#4a9cff',.6*fade);
  const n=P.thin?14:20,nf=P.thin?3:4,ns=P.thin?28:42;for(let i=0;i<n;i++){const an=i/n*TAU+t*.7,rr=Rs*(.95+.08*hz(i+Math.floor(t*10)));fire(bx+cos(an)*rr*.92,Sy+sin(an)*rr*.92,{cs:BC,r:R*.2*rise+1,n:nf,h:R*(.9+1.6*hz(i*1.3))*rise,sp:R*.34,t:t+i*.05,seed:i*3,a:fade,sway:.5});}
  P.ga(fade);P.disc(bx,Sy,Math.max(1,Rs),'#0a2a8a');P.disc(bx,Sy,Math.max(1,Rs*.94),'#1f4fe0');P.disc(bx,Sy,Math.max(1,Rs*.82),'#3a8cff');
  P.ga(.8*fade);for(let i=0;i<ns;i++){const an=hz(i)*TAU,d=Rs*Math.sqrt(hz(i+9))*.9,r=Rs*.13*(.6+.8*hz(i+3)),ph=(hz(i+5)+t*.9)%1;P.disc(bx+cos(an+t*.3)*d,Sy+sin(an+t*.3)*d,Math.max(1,r),SC[Math.min(3,(ph*4)|0)]);}
  P.ga(fade);P.disc(bx,Sy,Math.max(1,Rs*.45),'#aee6ff');P.disc(bx,Sy,Math.max(1,Rs*.3),'#eafcff');P.disc(bx,Sy,Math.max(1,Rs*.14),'#ffffff');
  for(let i=0;i<5;i++){const a0=t*.9+i*1.26;P.arc(bx,Sy,Rs*1.04,a0,a0+.55,'#aee6ff',2);}P.ga(1);},{nf:1});
 // 4) 폭발: 하얀 섬광 + 사방으로 뻗는 불줄기 + 바닥을 쓸고 가는 불길
 setTimeout(()=>{F.flash('#cfeaff');shk();},tS);
 add(tE,1100,(k,p)=>{const t=p.age/1000,e=ez.out(Math.min(1,k*1.4)),a=k>.55?(1-k)/.45:1;glow(bx,Sy,R*(2+4*e),'#6cc0ff',.7*a);glow(bx,Sy,R*(1+2*e),'#ffffff',.75*a);
  for(let i=0;i<18;i++){const an=i/18*TAU+.2,L=R*(1+3.2*e)*(i%2?.62:1);P.ray(bx,Sy,an,L,Math.max(1,R*.09*a),i%3?'#aee6ff':'#ffffff',.9*a);}
  const m2=P.thin?9:12,nf=P.thin?4:5;for(let i=0;i<m2;i++){const an=i/m2*TAU,rr=R*(.5+2.7*e);fire(bx+cos(an)*rr,by+gy+sin(an)*rr*.32,{cs:BC,r:R*.1*e+1,n:nf,h:R*(1+1.6*hz(i)),sp:R*.4,t:t+i*.08,seed:i*7,a});}});
 for(let i=0;i<3;i++)ring(bx,Sy,R*(3.4+i*.9),i%2?'#aee6ff':'#4a9cff',tE+i*130,560,i?1:2);eRingFlat(bx,by+gy,R*5.2,'#2f7bff',tE,780);
 F.debris(bx*m.S,Sy*m.S,{n:36,cols:['#c8f2ff','#6cc0ff','#2f7bff','#ffffff'],sp:380,g:360,dur:950,sz:3,delay:tE,draw:(a2,b2,s2,c2)=>{P.poly([[a2,b2-s2],[a2+s2*.7,b2],[a2,b2+s2],[a2-s2*.7,b2]],c2);}});
 setTimeout(()=>{F.hold(160);F.flash('#e6f8ff');shk();setTimeout(shk,140);setTimeout(shk,300);sparks(bx,Sy,26,['#c8f2ff','#ffffff','#4a9cff'],340,900);},tE);
 for(let i=0;i<8;i++)setTimeout(()=>embers(bx+(hz(i)-.5)*R*3.4,by,6,['#c8f2ff','#6cc0ff','#2f7bff'],1100),tE+i*100);
 return waitS(tE+120);},
// 블래키 · 악의파동: 어둠의 고리가 번져 나가 상대를 삼키고 금빛 고리가 번쩍여요
darkpulse(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=640,tP=520,tH=tC+tP-90,V=['#07020f','#1a0b30','#3a1a6e','#7a3cff','#c9a0ff','#f0e0ff'],DC=['#a97cff','#6a30d8','#3a1a78','#220c48','#10051f','#07020f'],
  dx=bx-ax,dy=by-ay,Ln=Math.hypot(dx,dy)||1,ux=dx/Ln,uy=dy/Ln,nx=-uy,ny=ux;
 // 어둠 구슬: 가장자리로 갈수록 옅어지는 검보랏빛
 const orb=(x,y,r,a)=>{if(r<1)return;glow(x,y,r*2.5,V[3],.6*a);P.ga(.25*a);P.disc(x,y,r*1.32,V[2]);P.ga(.45*a);P.disc(x,y,r*1.14,V[1]);P.ga(.88*a);P.disc(x,y,r*.95,V[0]);P.ga(.85*a);P.ring(x,y,r*1.16,V[4],1);P.ga(.5*a);P.arc(x,y,r*.68,PI*1.08,PI*1.5,V[4],1);P.ga(1);};
 vig('#0b0418',.55,tH+900,0);
 // 1) 어둠의 기운 모으기: 검보랏빛 연기가 소용돌이치며 구슬로 빨려들어요
 add(0,tC+70,(k,p)=>{const t=p.age/1000,q0=Math.min(1,p.age/tC),e=ez.in(q0),a=Math.min(1,k*4)*(1-cl((p.age-tC)/70,0,1));
  glow(ax,ay+R*.3,R*(1+1.8*e),V[2],.7*a);glow(ax,ay,R*(.5+.9*e),V[3],.5*e*a);
  const n=P.thin?6:8,nf=P.thin?4:6;for(let i=0;i<n;i++){const an=i/n*TAU-q0*(6+8*e),rr=R*(1.4-.8*e);fire(ax+cos(an)*rr,ay+R*.62+sin(an)*rr*.3,{r:R*(.08+.1*e),n:nf,h:R*(.8+1.8*e),sp:R*.24,t:t+i*.12,seed:i*5,a:a*.8,cs:DC});}
  for(let s=0;s<4;s++){const pts=[],b0=s/4*TAU-q0*7;for(let i=0;i<=12;i++){const u=i/12,an=b0-u*3,rr=R*(2.4-1.5*e)*(1-u*.88);pts.push([ax+cos(an)*rr,ay+sin(an)*rr*.75]);}rib(pts,u=>R*.17*Math.sin(u*PI)*q0+.3,V[1],.5*a);rib(pts,u=>R*.06*Math.sin(u*PI)*q0+.25,V[4],.75*a);}
  for(let i=0;i<18;i++){const an=hz(i+1)*TAU-q0*5,d=R*2.4*(1-ez.out(q0))*(.5+.7*hz(i+7));P.ga((.3+.6*q0)*a);P.rect(ax+cos(an)*d,ay+sin(an)*d*.7,1+(i%4===0),1+(i%4===0),i%3?V[4]:V[5]);}
  orb(ax,ay,R*(.15+.5*e)*(1+.05*sin(t*28)),a);});
 eRingFlat(ax,ay+R*.6,R*2.4,V[3],60,640);eRingFlat(ax,ay+R*.6,R*3.2,V[3],300,700);ring(ax,ay,R*1.8,V[4],tC-220,440,1);
 // 2) 파동: 어둠의 물결이 고리를 이루며 점점 넓어져 상대에게 밀려가요 (소리와 같은 순간에 닿아요)
 const TF=tH-tC,go=q=>q*.35+q*q*.65,sg=uy>=0?1:-1;
 add(tC,TF+240,(k,p)=>{const t=p.age,g=go(Math.min(1,t/TF)),a=1-cl((t-TF)/240,0,1),Lg=Ln*g;
  const rings=front=>{for(let i=0;i<(P.thin?5:7);i++){const q=(t-i*66)/TF;if(q<=.02||q>1.08)continue;const e=go(Math.min(1,q)),x=ax+dx*e,y=ay+dy*e,r=R*(.45+1.1*Math.min(1,q)),al=a*Math.min(1,q*5)*(1-cl((q-.92)/.16,0,1)),pts=[];
    for(let j=0;j<=12;j++){const th=(front===(sg>0)?0:PI)+j/12*PI,rr=r*(1+.05*sin(th*3+t*.02+i));pts.push([x+nx*cos(th)*rr+ux*sin(th)*rr*.36,y+ny*cos(th)*rr+uy*sin(th)*rr*.36]);}
    if(front)glow(x,y,r*1.1,V[3],.25*al);rib(pts,u=>R*(front?.13:.09)*Math.sin(u*PI)+.3,V[3],(front?.7:.4)*al);rib(pts,u=>R*.045*Math.sin(u*PI)+.3,i%2?V[4]:V[5],(front?.95:.5)*al);}};
  rings(false);
  jet(ax,ay,ux,uy,Math.max(2,Lg+R*.2*g),R*.26,R*.62,.1,u=>sin(u*9-t*.02)*R*.07,[[1.5,V[2],.28],[1.1,V[1],.45],[.72,V[0],.55],[.3,V[2],.6],[.1,V[4],.7]],a);
  glow(ax+ux*Lg,ay+uy*Lg,R*1.6,V[3],.55*a);
  for(let i=0;i<(P.thin?4:7);i++){const u=(i+.6)/7.4*g,rr=R*(.35+.8*u);fire(ax+ux*Ln*u+nx*(hz(i)-.5)*rr*1.6,ay+uy*Ln*u+ny*(hz(i)-.5)*rr*1.6,{r:R*.15,n:4,h:R*.9,sp:rr*.8,t:t/1000+i*.1,seed:i*8,a:a*.8,cs:DC});}
  rings(true);});
 // 3) 명중: 어둠이 뭉게뭉게 부풀며 물결로 퍼지고, 그 속에서 눈빛이 번뜩여요
 stop1(120,tH+70);setTimeout(()=>{fl0('#d8c0ff');shk();setTimeout(shk,150);},tH);
 add(tH,1080,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/420)),a=k>.62?(1-k)/.38:1,rv=R*(.7+1.1*e);
  glow(bx,by,R*(1.8+2.4*e),V[2],.75*a);glow(bx,by,R*(1.1+1.6*e),V[3],.5*a);
  P.ga(.2*a);P.disc(bx,by,rv*1.45,V[2]);P.ga(.32*a);P.disc(bx,by,rv*1.22,V[1]);P.ga(.55*a);P.disc(bx,by,rv,V[0]);P.ga(.4*a);P.disc(bx,by,rv*.78,V[0]);P.ga(1);
  const n=P.thin?7:11,nf=P.thin?4:6;for(let i=0;i<n;i++){const an=i/n*TAU+k*1.5,rr=rv*1.02;fire(bx+cos(an)*rr,by+sin(an)*rr*.85+R*.25,{r:R*.16*e+1,n:nf,h:R*(1+1.6*e)*(.7+.6*hz(i)),sp:R*.45,t:t/1000+i*.09,seed:i*7,a:a*.85,cs:DC,sway:.5});}
  for(let s=0;s<5;s++){const pts=[],b0=s/5*TAU+k*2.6;for(let i=0;i<=12;i++){const u=i/12,an=b0+u*1.5,rr=rv*(.55+.95*u);pts.push([bx+cos(an)*rr,by+sin(an)*rr*.88]);}rib(pts,u=>R*.13*Math.sin(u*PI)+.3,V[3],.5*a);rib(pts,u=>R*.045*Math.sin(u*PI)+.25,V[4],.8*a);}
  if(t>110&&t<640){const o=ez.out(cl((t-110)/110,0,1))*(1-ez.in(cl((t-520)/120,0,1))),sz=R*.95;if(o>.05)for(const sd of[-1,1]){const pts=[];for(let i=0;i<=8;i++){const u=i/8;pts.push([bx+sd*sz*(.2+.72*u),by+sz*(.1-.36*u)-Math.sin(u*PI)*sz*.06]);}glow(bx+sd*sz*.55,by-sz*.06,sz*.7,'#ff2f56',.55*o);rib(pts,u=>sz*.15*o*Math.sin(u*PI)+.2,'#ff3f66',.95*o);rib(pts,u=>sz*.06*o*Math.sin(u*PI)+.15,'#ffe3ea',o);}}
  if(t<200)glow(bx,by,R*(1.3+1.6*e),V[5],.9*(1-t/200));});
 for(let j=0;j<3;j++)add(tH+20+j*120,560,(k)=>{const r=R*(1+(2.4+j*.55)*ez.out(k)),a=1-k;rgA(fq(k),bx,by,r,Math.max(1.2,R*.17*a),j===1?V[4]:V[3],.8,1);if(k<.55){P.ga(a);P.ring(bx,by,r,V[5],1);}P.ga(1);});
 eRingFlat(bx,by+R*.8,R*3.8,V[3],tH,720);
 F.debris(bx*m.S,by*m.S,{n:18,cols:[V[3],V[4],V[2]],sp:330,g:380,dur:860,sz:3,delay:tH,draw:(a2,b2,s2,c2)=>{P.poly([[a2,b2-s2],[a2+s2*.6,b2],[a2,b2+s2*1.2],[a2-s2*.6,b2]],c2);}});
 setTimeout(()=>{sparks(bx,by,14,[V[4],V[5],V[3]],270,780);},tH+40);
 return waitS(tH);},
// 뮤 · 고대의 힘: 바위들이 빛을 두르고 떠올라 하나씩 날아가 부딪혀요
ancientpower(c){const m=mk(c,1.22),{S,ax,ay,bx,by,R,sc}=m,TS=[1258,1381,1486,1601],FT=190,tB=1470,tH=1716,ag=ay+R*.74,gy=by+R*.78,r0=R*.62,r1=R*(1.04+.06*sc),
 CY='#3cc4ba',CL='#9cf0e6',CW='#eafffb',DS=['#efe7d2','#d9ceb0'],A0=ammo(r0,0),A1=ammo(r0,1),B1=ammo(r1,1),
 // 땅에 그려지는 옛 무늬: 가는 타원 두 줄과 작은 눈금
 glyph=(x,y,r,rot,a)=>{if(a<=.02||r<2)return;P.ringGlow(x,y,r,Math.max(2,r*.1),CY,.45*a,.34);const E=(q,al)=>{const o=[];for(let i=0;i<32;i++){const an=i/32*TAU;o.push([x+cos(an)*r*q,y+sin(an)*r*q*.34]);}P.ga(al*a);P.path(o,CL,1,true);P.ga(1);};E(1,.7);E(.8,.3);
  for(let i=0;i<8;i++){const an=rot+i/8*TAU,u=x+cos(an)*r*.9,v=y+sin(an)*r*.9*.34;P.ga(.9*a);P.rect(u-1,v,3,1,CL);P.rect(u,v-1,1,3,CW);}P.ga(1);},
 pos=(i,t)=>{const a=i/4*TAU+t*.0034+t*t*.0000013,u=cl((t-70-i*70)/360,0,1),up=1-Math.pow(1-u,3);return[ax+cos(a)*R*1.62,ay-R*.35+sin(a)*R*.5+(1-up)*R*1.5+sin(t*.004+i*2)*R*.06,sin(a),up];},
 TG=[[-.55,-.45],[.6,-.2],[-.35,.35],[.4,.5]];
 vig('#0c2624',.3,tH+760,0);
 // ① 옛 무늬가 켜지고 화석들이 흙을 털며 떠올라 천천히 돌아요 → 차례로 무늬에 빛이 들어와요
 add(0,TS[3]-FT+260,(k,p)=>{const t=p.age,a=Math.min(1,t/260)*(t>1420?Math.max(0,1-(t-1420)/260):1);
  glow(ax,ay-R*.2,R*2.3,CY,.34*a);glyph(ax,ag,R*(1.2+.75*ez.out(Math.min(1,t/420))),t*.0012,a);
  for(let i=0;i<10;i++){const u=(t*.0009+hz(i+2)*2)%1;P.ga(sin(u*PI)*.8*a);P.rect(ax+(hz(i*3)-.5)*R*3.2,ag-u*R*2.2,1,1+(i%3===0),i%3?CL:CW);}P.ga(1);
  const L=[];for(let i=0;i<4;i++){if(t>=TS[i]-FT)continue;const[x,y,z,up]=pos(i,t);if(up>0)L.push([z,i,x,y,up]);}L.sort((u,v)=>u[0]-v[0]);
  for(const[z,i,x,y,up]of L){const lit=cl((t-520-i*120)/200,0,1),rot=t*.0016*(i%2?1:-1)+i*1.3,s=(.9+.12*z)*(.5+.5*up);
   if(up<1)P.halo(x,ag,R*.7,'#cbb488',.5*(1-up));if(lit>0)glow(x,y,r0*2,CY,.45*lit);
   P.blit((lit>=.5?A1:A0).cv,x,y,{a:Math.min(1,up*2),rot,sc:s,ox:A0.c,oy:A0.c});
   if(lit>0&&lit<1)P.ringGlow(x,y,r0*(1+1.2*lit),2,CL,.7*(1-lit),1);}});
 dustRing(ax,ag,R*1.7,40,620,DS);
 // ② 하나씩 휙 날아가 콩 부딪혀요
 TS.forEach((T1,i)=>{const T0=T1-FT,[x0,y0]=pos(i,T0),tx=bx+TG[i][0]*R,ty=by+TG[i][1]*R,dx=tx-x0,dy=ty-y0,L=Math.hypot(dx,dy)||1,sd=i%2?1:-1,f=u=>{const e=ez.in(u)*.6+u*.4,o=sin(PI*e)*R*.85*sd;return[x0+dx*e-dy/L*o,y0+dy*e+dx/L*o];};
  add(T0,FT,(k,p)=>{const[x,y]=f(k);tailR(f,Math.max(0,k-.55),k,r0*.8,[[1.1,CY,.25,0],[.7,CL,.35,.3],[.3,CW,.5,.55]],1);glow(x,y,r0*2,CY,.5);P.blit(A1.cv,x,y,{rot:i+p.age*.016*sd,ox:A1.c,oy:A1.c});});
  add(T1,380,k=>{const g=1-k;glow(tx,ty,R*(.9+.5*k),CL,.55*g*g);P.ga(g);P.disc(tx,ty,Math.max(1,R*.24*(1-k*1.6)),CW);P.ga(1);P.ringGlow(tx,ty,R*(.4+1.3*ez.out(k)),Math.max(1.2,R*.15*g),CL,.8*g,1);});
  F.debris(tx*S,ty*S,{n:4,cols:['#a98a5c','#cfb383'],sp:190,g:520,dur:560,sz:3,delay:T1,draw:(a,b,s,c2,k,p,ph)=>chunk(a,b,s*.75,ph+k*5,c2,'#e6d3a8',1-k*k)});});
 // ③ 커다란 화석이 위에서 쿵 떨어져 부서지고, 땅에 옛 무늬와 가는 금이 번져요
 add(tB,tH-tB,(k)=>{const e=k*k*k,y=lerp(by-R*3.6,by-R*.1,e),a=Math.min(1,k*4);ellF(bx,gy,R*(.5+.7*e),R*(.14+.2*e),'#141008',.28*a);
  tailR(u=>[bx,lerp(y-R*2.6,y,u)],0,1,r1*.75,[[1.1,CY,.2*a,0],[.7,CL,.26*a,.3],[.3,CW,.35*a,.55]],1);glow(bx,y,r1*1.9,CY,.5*a);P.blit(B1.cv,bx,y,{a,rot:-.5+e*.5,ox:B1.c,oy:B1.c});});
 add(tH,330,(k)=>{const j=sin(k*30)*(1-k)*R*.05,a=k>.6?(1-k)/.4:1;glow(bx,by,r1*2,CL,.5*(1-k));P.blit(B1.cv,bx+j,by-R*.1,{a,ox:B1.c,oy:B1.c});});
 const CK=[];for(let i=0;i<6;i++){const an=i/6*TAU+hz(i)*.5,L=R*(1.9+.8*hz(i+3));CK.push(jag(bx,gy,bx+cos(an)*L,gy+sin(an)*L*.36,6,R*.1,i*7+2));}
 add(tH,940,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/220)),a=t<420?1:Math.max(0,1-(t-420)/520);glyph(bx,gy,R*2.4*e,-t*.0015,.9*a);
  P.ga(.6*a);for(const q of CK){const n=Math.max(2,Math.ceil(q.length*e));P.path(q.slice(0,n),'#7a603a',1);}P.ga(.7*a*Math.max(0,1-t/500));for(const q of CK)P.path(q.slice(0,Math.max(2,Math.ceil(q.length*e*.6))),CL,1);P.ga(1);
  if(t<260){const g=1-t/260;glow(bx,by,R*3,CL,.65*g);glow(bx,by,R*1.5,'#ffffff',.6*g);}});
 bloom(bx,by,R*3.6,CY,tH,620,.5);fl1('#dffbf4',.28,200,tH);eRingFlat(bx,gy,R*3.2,CL,tH,580);ring(bx,by,R*2.4,CL,tH,460,1,.3);dustRing(bx,gy,R*2.1,tH,820,DS);
 F.debris(bx*S,by*S,{n:15,cols:['#a98a5c','#cfb383','#8a6c44'],sp:270,g:560,dur:820,sz:4,delay:tH+190,draw:(a,b,s,c2,k,p,ph)=>chunk(a,b,s*.8*(1-k*.3),ph+k*6,c2,'#e6d3a8',1-k*k)});
 setTimeout(shk,TS[0]);setTimeout(()=>{shk();sparks(bx,by,8,[CL,CW,'#ffe9b0'],240,640,true);},tH);stop1(120,tH+80);
  // 전설이 쓸 때: 땅의 옛 무늬에서 빛의 장막이 솟고 작은 무늬 조각들이 떠올라요
 if(c.lg){dimH('#0c2624',.2,tH+760);for(const h of[0,1])add(tH-10,900,(k,p)=>{P.blend('lighter');const t=p.age,o=Math.min(1,t/90)*Math.pow(1-k,.8),n=P.thin?12:22,r=R*2.35*ez.out(Math.min(1,t/220));for(let i=0;i<n;i++){const an=i/n*TAU-t*.0012;if((sin(an)>=0)!==!!h)continue;const H=R*(2.1+1.1*sin(i*2.3+t*.008))*ez.out(Math.min(1,t/260));P.vfade(bx+cos(an)*r,gy+sin(an)*r*.34-H,H,R*.1,R*.17,i%2?CY:CL,(h?.42:.26)*o,.92,.05);}P.blend();});
  add(tH+40,960,k=>{const n=P.thin?8:14;for(let i=0;i<n;i++){const an=i*2.4,d=R*(.6+1.9*hz(i+2)),u=(k-hz(i+5)*.25)/.75;if(u<=0||u>=1)continue;const x=bx+cos(an)*d,y=gy+sin(an)*d*.34-u*R*3.2;glow(x,y,R*.4,CL,.5*sin(PI*u));P.ga(sin(PI*u));P.rect(x-1,y,3,1,CW);P.rect(x,y-1,1,3,CW);if(i%2){P.rect(x-2,y-2,1,1,CL);P.rect(x+2,y+2,1,1,CL);}P.ga(1);}});
  rg(bx,by,R*4,CL,tH+90,640,.75);setTimeout(shk,tH+170);}
return wait(1767);},
// 그란돈 · 단애의 칼: 땅이 갈라지며 붉은 용암빛 칼날이 줄지어 솟아올라요
precipice(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=760,n=sc>=1.3?7:6,gy=R*.5,LV=['#fff1c4','#ffd45c','#ff8a2a','#d9381a','#6a1208','#2a0a0a'];
 const gp=u=>[lerp(ax,bx,u)+sin(u*9)*R*.35*Math.sin(u*PI),lerp(ay,by,u)+gy];
 // 1) 발구르기: 땅이 붉게 달아오르며 사방으로 갈라지고 바위 조각이 떠올라요
 add(0,tC+60,(k,p)=>{const t=p.age/1000,e=ez.in(k),f=fn(p);glow(ax,ay+gy,R*(1+2.2*e),'#d9381a',.6*e);glow(ax,ay+gy,R*(.5+.9*e),'#ffd45c',.5*e);
  for(let i=0;i<8;i++){const an=i/8*TAU+.3,L=R*(.5+1.7*e),pts=jag(ax,ay+gy,ax+cos(an)*L,ay+gy+sin(an)*L*.38,5,R*.12,i*5);P.ga(Math.min(1,e*2));drawBolt(pts,1,['#ffd45c','#d9381a']);P.ga(1);}
  for(let i=0;i<10;i++){const u=((t*.9+hz(i))%1),xx=ax+(hz(i+3)-.5)*R*2.4,yy=ay+gy-u*R*1.6*e,sz=Math.max(1,R*.1*(1-u*.4));P.ga((1-u)*e);P.rect(xx,yy,sz,sz,i%3?'#7a2412':'#ff8a2a');}P.ga(1);
  for(let i=0;i<9;i++){const an=i/9*TAU,rr=R*(.5+.5*hz(i));fire(ax+cos(an)*rr,ay+gy+sin(an)*rr*.3,{r:R*.1*e+1,n:5,h:R*(.4+1.1*e),sp:R*.25,t:t+i*.1,seed:i*5,a:e,cs:LV});}});
 vig('#7a1208',.32,tC+1500,0);eRingFlat(ax,ay+gy,R*2.6,'#ff8a2a',80,620);eRingFlat(ax,ay+gy,R*3.8,'#d9381a',300,700);
 // 2) 땅의 균열: 용암이 번뜩이며 상대에게 달려가요
 add(tC-60,1500,(k,p)=>{const age=p.age,t=age/1000,u=ez.out(Math.min(1,age/430)),a=age>980?Math.max(0,1-(age-980)/520):1;if(a<=0)return;
  const M=34,pts=[];for(let j=0;j<=M;j++){const[x,y]=gp(u*j/M);pts.push([x+(hz(j*2.1)-.5)*R*.2,y+(hz(j*3.3)-.5)*R*.12]);}
  P.ga(a);for(let j=0;j<M;j++){P.line(pts[j][0],pts[j][1],pts[j+1][0],pts[j+1][1],LV[4],5);P.line(pts[j][0],pts[j][1],pts[j+1][0],pts[j+1][1],LV[3],3);P.line(pts[j][0],pts[j][1],pts[j+1][0],pts[j+1][1],LV[2],2);P.line(pts[j][0],pts[j][1],pts[j+1][0],pts[j+1][1],LV[1],1);}P.ga(1);
  const hd=pts[M];glow(hd[0],hd[1],R*1.1,LV[2],.7*a);for(let i=0;i<6;i++)fire(lerp(ax,hd[0],i/6*.9+.1),lerp(ay+gy,hd[1],i/6*.9+.1),{r:R*.1,n:4,h:R*.7,sp:R*.3,t:t+i*.1,seed:i*4,a:a*.8,cs:LV});});
 // 3) 바위 칼날: 검은 현무암에 용암이 흐르는 날카로운 칼날이 줄지어 솟구쳐요
 const bl=[];for(let i=0;i<n;i++){const last=i===n-1,t=(i+1)/n,[gx,gyy]=last?[bx,by+gy]:gp(t*.92);bl.push({x:last?bx:gx+(i%2?1:-1)*R*.4,y:last?by+gy:gyy+R*.05,h:R*(last?3.6:1.5+t*1.1),w:R*(last?1:.58),t:tC+i*(sc>=1.3?90:105),lean:(last?0:(i%2?.16:-.16)),sd:i*3+1});}
 const blade=(x,y,h,w,lean,sd,a,t)=>{const J=i=>hz(sd*7+i),tip=[x+lean*h,y-h],side=sg=>{const o=[];for(let j=1;j<=4;j++){const q=j/5;o.push([x+sg*w*(1-q)*(.85+.4*J(j+sg*3))+lean*h*q*q,y-h*q*(.92+.16*J(j+sg))]);}return o;},Lp=side(-1),Rp=side(1);
  glow(x,y-h*.35,h*.7,LV[3],.35*a);
  P.ga(a);P.poly([[x,y],[x-w,y],...Lp,tip],'#4a1410');P.poly([[x,y],[x+w,y],...Rp,tip],'#9a3418');P.poly([[x-w*.1,y],[x-w*.75,y],...Lp.slice(0,3).map(q=>[q[0]+w*.2,q[1]]),[tip[0]-w*.02,tip[1]+h*.12]],'#2e0c08');
  const edge=(arr,col,th)=>{let pp=[arr===Lp?x-w:x+w,y];for(const q of arr.concat([tip])){P.line(pp[0],pp[1],q[0],q[1],col,th);pp=q;}};edge(Lp,LV[2],2);edge(Rp,LV[1],2);
  P.ga(a*.9*(.8+.2*sin(t*20)));for(let v=0;v<3;v++){let pp=[x+(v-1)*w*.45,y];for(let j=1;j<=4;j++){const q=[x+(v-1)*w*.45*(1-j/5)+(J(v*5+j)-.5)*w*.5+lean*h*j/5*j/5,y-h*j/5*(.55+.15*J(j+v))];P.line(pp[0],pp[1],q[0],q[1],LV[2],1);P.line(pp[0],pp[1],q[0],q[1],LV[0],1);pp=q;}}
  P.ga(a);P.line(x,y,tip[0],tip[1],LV[3],1);P.ga(a);glow(tip[0],tip[1],w*.9,LV[1],.6*a);P.ga(1);};
 bl.forEach((q,i)=>{
  add(q.t-60,950,(k,p)=>{const t=p.age/1000,g=ez.out(Math.min(1,k*6)),a=k>.72?(1-k)/.28:1;
   if(k<.5){const e=1-k*2;glow(q.x,q.y,q.w*3*e+4,LV[2],.7*e*a);for(let j=0;j<5;j++)fire(q.x+(j-2)*q.w*.45,q.y,{r:q.w*.2,n:5,h:R*(.5+1.3*e),sp:q.w*.4,t:t+j*.1,seed:j*3+i,a:e*a,cs:LV});}
   blade(q.x,q.y,q.h*g,q.w,q.lean,q.sd,a,t);
   glow(q.x,q.y+2,q.w*(1.4+1.2*Math.min(1,k*3)),LV[2],.5*a);},{nf:1});
  for(let j=0;j<5;j++)F.debris(q.x*m.S,q.y*m.S,{n:1,cols:['#3a0e0a','#7a2412','#ff8a2a','#ffd45c'],sp:150+hz(i*3+j)*160,g:340,dur:760,sz:3,delay:q.t+40,draw:(a2,b2,s2,c2)=>{P.poly([[a2,b2-s2],[a2+s2,b2],[a2+s2*.3,b2+s2],[a2-s2*.8,b2+s2*.3]],c2);}});
  setTimeout(()=>{F.hold(q.w>R*.9?140:50);shk();if(q.w>R*.9){F.flash('#ffcf9a');sparks(q.x,q.y-R,24,[LV[1],'#ffffff',LV[2]],320,850);setTimeout(shk,140);}},q.t+80);});
 // 4) 마지막 대형 칼날 후: 용암이 튀고 충격파가 번져요
 const last=bl[n-1];ring(bx,by+gy,R*3.6,'#ff9a3c',last.t+60,560,2);ring(bx,by+gy,R*5,LV[1],last.t+200,650,1);eRingFlat(bx,by+gy,R*4.4,LV[3],last.t,760);
 add(last.t,1200,(k,p)=>{const t=p.age/1000,e=ez.out(Math.min(1,k*1.4)),a=k>.5?(1-k)/.5:1;glow(bx,by+gy,R*(1+2.2*e),LV[3],.6*a);glow(bx,by+gy,R*(.6+1.2*e),LV[2],.6*a);
  for(let i=0;i<12;i++){const an=i/12*TAU,rr=R*(.3+1.7*e);fire(bx+cos(an)*rr,by+gy+sin(an)*rr*.35,{r:R*.09*e+1,n:6,h:R*(.8+1.2*hz(i)),sp:R*.3,t:t+i*.1,seed:i*6,a,cs:LV});}});
 for(let i=0;i<6;i++)setTimeout(()=>embers(bx+(hz(i)-.5)*R*3,by+R*.3,6,['#ffe27a','#ff9a3c','#ff5a2a'],1100),last.t+i*110);
 return waitS(last.t+140);},
// 가이오가 · 근원의 파동: 바다의 문양이 빛나며 물이 끌려오고, 물구슬 여러 개가 레이저처럼 차례로 꽂혀 해일로 터져요
originpulse(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx),
 O=['#082c70','#1a62d4','#3fa9f5','#a9e4ff','#ffffff'],tC=560,tW=560,gap=100,tHit=tC+70,tE=tC+gap*4+70,Sx=big?1.15:1,yb=by+R*.9;
 const bub=(x,y,r,al)=>{P.ga(.8*al);P.ring(x,y,Math.max(2,r),O[3],1,true);P.ga(al);P.rect(x-r*.4,y-r*.45,1,1,O[4]);P.ga(1);};
 vig('#031a42',.5,tE+950,0);
 // 물구슬은 한 번만 그려 두고 크기만 바꿔 찍어요 (가볍게)
 const OR=Math.max(4,Math.round(R*.46*Sx)),OB=bake(OR*2+4,OR*2+4,B=>{const o=OR+2;B.disc(o,o,OR*1.1,O[0]);B.disc(o,o,OR,O[1]);B.ga(.95);B.disc(o-OR*.1,o-OR*.1,OR*.78,O[2]);B.ga(.9);B.disc(o-OR*.28,o-OR*.3,OR*.42,O[3]);B.ga(1);B.disc(o-OR*.34,o-OR*.36,Math.max(1,OR*.14),O[4]);});
 // 1) 문양과 물의 소환
 add(0,tC,(k)=>{const e=ez.in(k);glow(ax,ay,R*(1+2.2*e),O[1],.5*e);glow(ax,ay,R*(.5+1.1*e),O[3],.7*e);
  for(let j=0;j<2;j++){const q=((k*1.4+j/2)%1);rgA(fq(q)*e,ax,ay+R*.7,R*(.6+3*q),Math.max(2,R*.16*(1-q*.5)),j%2?O[4]:O[3],.9,.38);}P.ga(1);
  for(let s=0;s<5;s++){const pts=[],base=s/5*TAU+k*7;for(let i=0;i<=18;i++){const t=i/18,an=base+t*4.2,rr=R*(3.2-2.8*e)*(1-t*.8)+R*.2*t;pts.push([ax+cos(an)*rr,ay+sin(an)*rr*.85]);}
   rib(pts,u=>R*.22*Math.sin(u*PI)*e+.4,O[2],.85*e);rib(pts,u=>R*.1*Math.sin(u*PI)*e+.3,O[4],.9*e);}
  for(let i=0;i<6;i++){const an=hz(i)*TAU+k*3,d=R*(3-2.6*e)*(.6+.5*hz(i+3));bub(ax+cos(an)*d,ay+sin(an)*d*.85,R*(.1+.12*hz(i+5)),Math.min(1,k*3));}});
 setTimeout(shk,tC-40);
 // 2) 물구슬 다섯 개가 시전자 주위 여기저기에 떠오르고, 차례로 레이저처럼 쏘아져 상대에 꽂혀요
 const OFF=[[-2.25,-.4],[-1.25,-1.6],[1.25,-1.6],[2.25,-.4],[0,-2.05]],hc=(()=>{let x=ax,y=ay;try{if(c.fromEl){const q=center(c.fromEl);x=q[0]/m.S;y=q[1]/m.S;}}catch(e){}return[x,y];})(),orbP=(w,kt)=>{const o=OFF[w],bob=Math.sin(kt*.006+w*1.9)*R*.1,bx2=Math.cos(kt*.004+w*2.3)*R*.06;return [hc[0]+o[0]*R*Sx+bx2,hc[1]+o[1]*R*Sx+bob];};
 for(let w=0;w<5;w++){const tf=tC+[0,1,2,3,4][w]*gap,ta=Math.round(tC*.35+[0,3,1,4,2][w]*55),life=tf+300-ta,tx=bx+(hz(w*3+1)-.5)*R*.9,ty=by+(hz(w*5+2)-.5)*R*.8;
  // 물구슬
  add(ta,life,(k,p)=>{const kt=p.age,fa=tf-ta,gr=ez.out(Math.min(1,kt/260)),pre=kt>fa-140&&kt<=fa,after=kt>fa?cl((kt-fa)/300,0,1):0,[x,y]=orbP(w,kt),Rb=R*.34*Sx*gr*(1+(pre?.18:0)+(kt>fa?.25*(1-after):0))*(1-after*.9),al=1-after;
   if(Rb<1)return;{const hl=(1+(pre?.35:0))*al;glow(x,y,Rb*5,O[1],.28*hl);glow(x,y,Rb*3.2,O[2],.42*hl);glow(x,y,Rb*1.9,O[3],.45*hl);rgA(hl,x,y,Rb*(2.2+.25*Math.sin(kt*.012+w)),Math.max(1,Rb*.12),O[3],.7,1);for(let i=0;i<4;i++){const an=i/4*TAU+kt*.003+w;P.ray(x,y,an,Rb*(2.6+.6*Math.sin(kt*.01+i)),1,i%2?O[3]:O[4],.5*hl);}}P.blit(OB,x,y,{a:al,sc:Rb/OR,ox:OR+2,oy:OR+2});
   P.ga(.7*al);for(let s2=0;s2<2;s2++){const q=[];for(let i=0;i<=8;i++){const an=s2*3.1+i*.31+kt*.01,rr=Rb*(.8-.45*i/8);q.push([x+cos(an)*rr,y+sin(an)*rr]);}P.path(q,O[4],1);}P.ga(1);
   for(let i=0;i<2;i++){const an=hz(i+w*5)*TAU+kt*.004,d=Rb*(1.25+.35*hz(i+3));bub(x+cos(an)*d,y+sin(an)*d,R*(.05+.05*hz(i+5)),al*.9*gr);}});
  // 레이저: 구슬에서 상대로 일직선
  add(tf,420,(k,p)=>{const kt=p.age,[x,y]=orbP(w,tf-ta+kt),g=ez.out(Math.min(1,kt/80)),t0=cl((kt-150)/150,0,1),ww=R*.1*Sx*(1-cl((kt-210)/210,0,1)),al=1-cl((kt-250)/170,0,1);
   const s0=[lerp(x,tx,t0),lerp(y,ty,t0)],s1=[lerp(x,tx,g),lerp(y,ty,g)],seg=[],n=10;
   for(let i=0;i<=n;i++)seg.push([lerp(s0[0],s1[0],i/n),lerp(s0[1],s1[1],i/n)]);
   if(ww<.5)return;const wf=u=>ww*(.55+.45*Math.sin(u*PI*.9+.15))*(1+1.3*Math.max(0,1-u*5));
   [[2.1,O[1],.8],[1.25,O[2],.95],[.5,O[4],1]].forEach(([mu,col,aa])=>{rib(seg,u=>wf(u)*mu,col,aa*al);P.ga(aa*al);P.disc(s1[0],s1[1],Math.max(1,wf(1)*mu),col);P.disc(s0[0],s0[1],Math.max(1,wf(0)*mu),col);});P.ga(1);
   glow(x,y,R*.7,O[3],.45*al);glow(s1[0],s1[1],R*.6,O[2],.45*al);
   for(let i=0;i<5;i++){const t=((kt*.004+hz(i+w*3))%1),c=[lerp(s0[0],s1[0],t),lerp(s0[1],s1[1],t)];P.ga(al*.9);P.disc(c[0]+(hz(i*3)-.5)*ww*3,c[1]+(hz(i*5)-.5)*ww*3,Math.max(1,R*.04),O[4]);P.ga(1);}});
  // 착탄: 물이 터지며 튀어요
  add(tf+70,400,(k,p)=>{const e=ez.out(k),al=1-k;glow(tx,ty,R*(.8+2*e),O[2],.8*al);glow(tx,ty,R*(.4+.9*e),O[4],.8*al);crown(tx,ty+R*.25,R*.8,k*.95,{n:8,H:1.5,sp:1.7,w:.14,sd:w*7,a:.9,cs:[O[2],O[4],O[4]]});
   for(let i=0;i<8;i++){const an=hz(i+w)*TAU,d=R*(.3+1.5*e)*(.6+.5*hz(i+w+3));P.ga(al);P.disc(tx+cos(an)*d,ty+sin(an)*d*.8+R*.7*k*k-R*.5*e,Math.max(1,R*.08*(1-k*.5)),i%2?O[3]:O[4]);}P.ga(1);});
  setTimeout(shk,tf+70);}
 // 3) 마지막 구슬이 꽂히면 물이 왕관처럼 튀어 올랐다가 동그란 물결을 남기며 떨어져요
 add(tE,1000,(k,p)=>{const kt=p.age,e=ez.out(cl(kt/520,0,1)),al=k>.62?(1-k)/.38:1,q=cl(kt/880,0,1),q2=cl((kt-130)/800,0,1);
  glow(bx,by,R*(1.6+2.8*e)*Sx,O[1],.5*al);glow(bx,by,R*(1+1.7*e)*Sx,O[2],.5*al);if(kt<280)glow(bx,by,R*(1+2.2*e)*Sx,O[4],1-kt/280);
  for(let j=0;j<3;j++){const v=cl((kt-j*130)/800,0,1);if(v<=0||v>=1)continue;rgA(fq(v),bx,yb,R*(.7+(3.3+j*.8)*ez.out(v))*Sx,Math.max(1.2,R*.2*(1-v)),j===1?O[4]:O[3],.85,.36);}P.ga(1);
  const cs=[O[2],O[3],O[4]];crown(bx,yb,R*Sx,q,{n:16,H:2.7,sp:2.9,w:.19,sd:3,cs,half:-1});
  // 가운데에서 부드럽게 솟았다 가라앉는 물기둥
  const H=R*3.4*Sx*Math.pow(Math.sin(Math.min(1,kt/860)*PI),.8),w=R*(1.05-.25*k)*Sx;if(H>2){spout(bx,yb,H,w*1.5,w*.5,O[1],.5*al,kt,.05);spout(bx,yb,H*.93,w*1.05,w*.34,O[2],.7*al,kt+90,.06);spout(bx,yb-R*.05,H*.86,w*.55,w*.17,O[3],.85*al,kt+180,.07);foam(bx,yb,w*1.5,P.thin?10:18,R*.15,[O[4],O[3]],.75*al,kt);}
  crown(bx,yb,R*Sx,q,{n:16,H:2.7,sp:2.9,w:.19,sd:3,cs,half:1});crown(bx,yb,R*Sx,q2,{n:9,H:1.7,sp:3.9,w:.13,sd:31,a:.85,cs});
  for(let i=0;i<(P.thin?12:22);i++){const an=hz(i+1)*TAU,v=cl(kt/(620+300*hz(i+7)),0,1);if(v>=1)continue;const d=R*(.4+3.6*hz(i+4)*v)*Sx;P.ga(al);P.disc(bx+cos(an)*d,yb+sin(an)*d*.36-4*R*(1.4+2.4*hz(i+9))*v*(1-v),Math.max(1,R*(.06+.07*hz(i+2))),i%2?O[3]:O[4]);}P.ga(1);});
 stop1(120,tE+70);setTimeout(()=>{fl0('#e6f6ff');shk();setTimeout(shk,160);sparks(bx,by,18,[O[4],O[3],O[2],'#ffffff'],320,820,true);},tE);
 return waitS(tE+900);},
// 거다이맥스 거북왕: 등의 대포마다 물이 차오르고, 가까운 포문부터 차례로 물줄기를 뿜어 한곳을 때려요. c.guns 포문 자리(px)
gmcannon(c){const m=mk(c),{S,ax,ay,bx,by,R,sc}=m,W=['#0b3f94','#1f74e0','#5fb8ff','#bfeaff','#ffffff'],Sx=sc>=1.3?1.15:1,yb=by+R*.9,G=(c.guns&&c.guns.length?c.guns:[[0,0],[-1,-.3],[1,-.3],[-1.9,.2],[1.9,.2]].map(o=>[(ax+o[0]*R)*S,(ay+o[1]*R)*S])).map(q=>[q[0]/S,q[1]/S]),n=G.length,tC=480,gap=78,tE=tC+gap*(n-1)+380;
 vig('#031a3a',.36,tE+900,0);
 const q2=(a,b,d,u)=>[(1-u)*(1-u)*a[0]+2*u*(1-u)*b[0]+u*u*d[0],(1-u)*(1-u)*a[1]+2*u*(1-u)*b[1]+u*u*d[1]];
 G.forEach((g,w)=>{const tf=tC+w*gap,tx=bx+(hz(w*3+1)-.5)*R*1.1*Sx,ty=by+(hz(w*5+2)-.5)*R*.7,md=[lerp(g[0],tx,.42)+(g[0]-ax)*.55,lerp(g[1],ty,.62)],dur=tE-tf+60;
  // 포문에 물이 차올라요
  add(Math.max(0,tf-420),420,(k,p)=>{const e=ez.in(k);glow(g[0],g[1],R*(.25+.55*e),W[1],.6*e);glow(g[0],g[1],R*(.12+.28*e),W[3],.8*e);P.ga(e);P.disc(g[0],g[1],Math.max(.8,R*.13*e),W[3]);P.disc(g[0],g[1],Math.max(.6,R*.07*e),W[4]);for(let i=0;i<5;i++){const an=hz(i+w*3)*TAU+k*3,d=R*.85*(1-e)*(.5+.6*hz(i+w)); P.disc(g[0]+cos(an)*d,g[1]+sin(an)*d,Math.max(.8,R*.045),i%2?W[3]:W[4]);}P.ga(1);});
  // 물줄기: 바깥쪽 포문일수록 부드럽게 휘어서 한곳으로 모여요
  add(tf,dur,(k,p)=>{const t=p.age,hd=ez.out(Math.min(1,t/130)),tl=cl((t-dur+190)/190,0,1),u0=tl*.96,a=1-tl*.35,ww=R*.27*Sx*(1-.35*tl)*(1+.07*sin(t*.06+w*2)),N=P.thin?9:14,pts=[];if(hd-u0<.03)return;
   for(let i=0;i<=N;i++){const u=lerp(u0,hd,i/N),q=q2(g,md,[tx,ty],u),o=sin(u*11-t*.03+w)*R*.03;pts.push([q[0]+o,q[1]+o*.5]);}
   const wf=v=>{const u=lerp(u0,hd,v);return ww*(.42+.58*Math.min(1,u*2.4))*(1+.35*u)*(v>.94&&hd<1?.8:1);};
   rib(pts,v=>wf(v)*1.45,W[0],.5*a);rib(pts,v=>wf(v)*1.12,W[1],.92*a);rib(pts,v=>wf(v)*.72,W[2],a);rib(pts,v=>wf(v)*.36,W[3],a);
   for(let i=0;i<3;i++){const s=(t*.0042+i/3+w*.13)%1,s2=Math.min(1,s+.13);if(s>=hd||s<u0)continue;const A=q2(g,md,[tx,ty],s),Z=q2(g,md,[tx,ty],Math.min(hd,s2));P.ga(a*.9);P.line(A[0],A[1],Z[0],Z[1],W[4],1);}
   for(let i=0;i<4;i++){const s=(t*.0032+hz(i+w*4))%1;if(s>=hd||s<u0)continue;const A=q2(g,md,[tx,ty],s);P.ga(a*(1-s*.5));P.disc(A[0]+(hz(i*3+w)-.5)*ww*4.4,A[1]+(hz(i*5+w)-.5)*ww*3+s*s*R*.2,Math.max(.8,R*.035),i%2?W[3]:W[4]);}P.ga(1);
   if(hd<1){const h=pts[N];P.disc(h[0],h[1],ww*1.35,W[2]);P.disc(h[0],h[1],ww*.8,W[4]);}
   const f=1-Math.min(1,t/170);glow(g[0],g[1],R*(.4+.5*f),W[3],(.35+.6*f)*(1-tl));},{nf:1});
  setTimeout(shk,tf+110);});
 wHit(bx,by,yb,R*Sx,W,tC+120,tE-tC,Math.atan2(by-ay,bx-ax));
 setTimeout(()=>{sparks(bx,by,8,[W[4],W[3],W[2]],220,520,true);},tC+120);
 wEnd(bx,by,yb,R*Sx,W,tE,4);
 stop1(130,tE+70);setTimeout(()=>{fl0('#e6f6ff');shk();setTimeout(shk,140);setTimeout(shk,300);sparks(bx,by,20,[W[4],W[3],W[2]],330,880,true);},tE);
 return waitS(tE+200);},
// 이브이 · 스피드스타: 노란 별들이 소용돌이치며 날아가 차례로 맞아 반짝여요
swift(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,n=big?15:12,W=3,tC=520,wGap=230,fl=400,
 G={d:'#8a4a06',a:'#d98a10',b:'#f2b32a',c:'#ffd84a',e:'#ffe98a',f:'#fff7c4',w:'#ffffff',s:'#9fc2ff'};
 // 입체감 있는 별: 각 모서리가 한쪽은 밝고 한쪽은 어두워요
 // 별은 반지름별로 한 번만 그려 두고(각 모서리 한쪽은 밝고 한쪽은 어둡게) 돌려서 찍어요
 const SS={};const starSp=r=>{const rr=Math.max(1,Math.round(r));if(SS[rr])return SS[rr];const D=Math.ceil(rr*2.5)+4,c=D/2;
  return SS[rr]={rr,c,cv:bake(D,D,B=>{const x=c,y=c,o=[];for(let i=0;i<10;i++){const q=i*PI/5-PI/2,d=i%2?rr*.46:rr;o.push([x+cos(q)*d,y+sin(q)*d]);}
   B.poly(o.map(([px,py])=>[x+(px-x)*1.16,y+(py-y)*1.16]),G.d);
   for(let i=0;i<5;i++){const tip=o[2*i],iL=o[(2*i+9)%10],iR=o[(2*i+1)%10];B.poly([[x,y],tip,iL],i%2?G.e:G.c);B.poly([[x,y],tip,iR],i%2?G.a:G.b);}
   for(let i=0;i<5;i++){const tip=o[2*i];B.line(x,y,tip[0],tip[1],G.f,1);}
   B.poly(o.filter((_,i)=>i%2).map(([px,py])=>[x+(px-x)*.9,y+(py-y)*.9]),G.f);B.disc(x,y,Math.max(1,rr*.18),G.w);})};};
 const star=(x,y,r,rot,al)=>{glow(x,y,r*2.2,G.b,.4);const sp=starSp(r);P.blit(sp.cv,x,y,{a:al==null?1:al,rot,sc:r/sp.rr,ox:sp.c,oy:sp.c});};
 const flare=(x,y,r,al)=>{P.ga(al);glow(x,y,r*1.6,G.e,.7);for(let i=0;i<4;i++){const an=i*PI/2+PI/4*(i%2?0:0);P.ray(x,y,an,r*(i%2?.7:1.2),Math.max(1,r*.09),G.w,.95);}P.disc(x,y,Math.max(1,r*.2),G.w);P.ga(1);};
 const emb=(x,y,r,rot,al)=>{ // 시전자 뒤에 떠오르는 금빛 별 문양
  P.ga(al);const pv=[];for(let i=0;i<5;i++){const q=rot+i*TAU/5-PI/2;pv.push([x+cos(q)*r,y+sin(q)*r*.92]);}
  for(let i=0;i<5;i++){const a=pv[i],b=pv[(i+2)%5];P.line(a[0],a[1],b[0],b[1],G.b,2);P.line(a[0],a[1],b[0],b[1],G.f,1);}
  P.ring(x,y,r*1.08,G.c,1,false);P.ring(x,y,r*1.2,G.b,1,true);for(let i=0;i<5;i++)P.disc(pv[i][0],pv[i][1],Math.max(1,r*.05),G.w);
  glow(x,y,r*1.3,G.b,.35*al);P.ga(1);};
 const tw=[];for(let i=0;i<46;i++)tw.push([lerp(ax,bx,.5)+(hz(i)-.5)*R*13,lerp(ay,by,.5)+(hz(i+9)-.7)*R*8,hz(i+4)*6]);
 const tLast=tC+(W-1)*wGap+(n/W-1)*45+fl,tE=tLast+60;
 // ① 밤하늘처럼 어두워지며 별빛이 모여요
 add(0,tE+1500,(k,p)=>{const t=p.age,a=cl(t/300,0,1)*(t>tE+1000?cl(1-(t-tE-1000)/500,0,1):1);if(a<=0)return;
  P.fill('#070b24',.42*a);
  P.ga(a);tw.forEach(([x,y,s],i)=>{const tt=.5+.5*sin(t*.006+s);P.ga(a*tt);const big_=i%6===0;P.rect(x,y,1+big_,1+big_,i%3?G.f:G.w);if(big_){P.rect(x-2,y,5,1,G.e);P.rect(x,y-2,1,5,G.e);}});P.ga(1);
  const g=cl(t/tC,0,1);emb(ax,ay-R*.1,R*(.4+1.3*ez.out(g)),t*.0022,a*(t>tLast?cl(1-(t-tLast)/300,0,1):1));
  for(let i=0;i<22;i++){const ph=(t*.0012+hz(i)*2)%1,an=hz(i+3)*TAU+t*.002,d=R*(2.2*(1-ph))*(t<tC?1:.4);P.ga(a*(1-ph)*(t<tC+300?1:.4));P.rect(ax+cos(an)*d,ay+sin(an)*d*.8,1+(i%4===0),1+(i%4===0),i%2?G.e:G.w);}
  P.ga(1);glow(ax,ay,R*(.6+.8*g),G.c,.4*a*(t<tLast?1:0));});
 // ② 별 세례: 세 번에 나눠 휘어지며 따라가 꽂혀요
 const per=n/W;
 for(let j=0;j<n;j++){const w=Math.floor(j/per),i=j%per,t0=tC+w*wGap+i*45,size=R*(.4+.2*hz(j+2))*(w===W-1?1.2:1),a0=(j/n*TAU)+hz(j)*.6,
   sx=ax+cos(a0)*R*(1.0+.5*hz(j+7)),sy=ay-R*.2+sin(a0)*R*.8,tx=bx+(hz(j*3)-.5)*R*1.5,ty=by+(hz(j*5)-.5)*R*1.2,sg=(j%2?1:-1),
   dx=tx-sx,dy=ty-sy,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,cx=(sx+tx)/2+nx*sg*R*(1.8+hz(j)*1.4),cy=(sy+ty)/2+ny*sg*R*(1.8+hz(j)*1.4)-R*.9,
   pos=kk=>{const e=kk<.5?2*kk*kk:1-Math.pow(-2*kk+2,2)/2,u=1-e;return[u*u*sx+2*u*e*cx+e*e*tx,u*u*sy+2*u*e*cy+e*e*ty];};
  add(t0,fl,(k,p)=>{const[x,y]=pos(k);
   // 꼬리: 지나온 길을 따라 매끈하게 가늘어지는 빛 띠 + 반짝이
   const tl=[],nT=P.thin?8:12;for(let s=0;s<=nT;s++)tl.push(pos(Math.max(0,k-(nT-s)/nT*.4)));
   P.blend('lighter');rib(tl,u=>size*.95*u*u+.3,G.b,.3);rib(tl,u=>size*.55*u*u+.3,G.c,.45);rib(tl,u=>size*.2*u+.2,G.f,.8);P.blend();
   for(let s=0;s<4;s++){const v=((p.age*.0024+s/4+hz(j))%1),[px,py]=pos(Math.max(0,k-.42*v));P.ga(Math.sin(v*PI)*.9);F.spark4(px+(hz(s+j)-.5)*size*1.5,py+(hz(s*2+j)-.5)*size*1.5+v*size*.5,1,s&1?G.f:G.w,G.e);}P.ga(1);
   star(x,y,size,k*(11+j%4)+j,1);});
  add(t0+fl,360,(k)=>{const e=ez.out(k),a=1-k;flare(tx,ty,R*(.5+1.0*e),a);P.ga(a);P.ring(tx,ty,Math.max(2,R*(.3+1.1*e)),G.e,1,k>.5);P.ga(1);});
  setTimeout(()=>{sparks(tx,ty,6,[G.f,G.w,G.c],200,520,true);},t0+fl);}
 // ③ 마무리: 거대한 별이 내려앉아 별빛으로 폭발해요
 add(tLast-250,760,(k,p)=>{const e=ez.out(k),a=Math.min(1,k*3);glow(bx,by-R*.4,R*(1+3.2*e),G.c,.55*a);
  for(let i=0;i<18;i++){const ph=((k*1.3+hz(i)*.5)%1),an=hz(i+2)*TAU,d=R*3.6*(1-ph);P.ga(a*ph);P.rect(bx+cos(an)*d,by-R*.4+sin(an)*d*.8,1+(i%3===0),1+(i%3===0),i%2?G.f:G.e);}P.ga(1);
  star(bx,by-R*.4-R*.9*(1-e),Math.max(1,R*(.25+1.6*e)),p.age*.0045,a);});
 add(tE,760,(k,p)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.4+3.6*e),G.c,.8*a);glow(bx,by,R*(.8+1.8*e),G.w,.8*a);
  for(let i=0;i<12;i++){const an=i/12*TAU+.2;P.ray(bx,by,an,R*(1+3.6*e)*(i%2?.62:1),Math.max(1,R*.1*a),i%2?G.e:G.w,.95*a);}
  flare(bx,by,R*(.8+2.4*e),a);
  for(let i=0;i<10;i++){const an=i/10*TAU+k*1.5,d=R*(.8+3.0*e)*(.6+.5*hz(i+4));star(bx+cos(an)*d,by+sin(an)*d*.8-R*.3*e,Math.max(1,R*.22*(1-k*.4)),k*9+i,a);}});
 ring(bx,by,R*2.6,G.c,tE,520,2);ring(bx,by,R*3.8,G.e,tE+110,640,2);ring(bx,by,R*5.2,G.w,tE+240,700,1);
 stop1(110,tE+60);setTimeout(()=>{fl0('#fff8d0');shk();sparks(bx,by,30,[G.f,G.w,G.c,G.s],320,900,true);},tE);
 for(let i=0;i<6;i++)setTimeout(()=>embers(bx+(hz(i)-.5)*R*3,by-R*.8+(hz(i+4)-.3)*R,5,[G.f,G.e,G.w],1000),tE+120+i*110);
 return waitS((tE+520)/1.12);},
// 찌르호크 · 브레이브버드: 하늘빛 바람 에너지로 빛나는 맹금의 실루엣이 날개 끝에 비행운을 끌며 전속력으로 부딪쳐요
bravebird(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,tC=280,tF=300,tH=tC+tF,B0='#4cc3f0',B1='#7ad6f8',B2='#a6e8ff',B3='#d3f6ff',B4='#f5ffff';
 const dx=bx-ax,dy=by-ay,dist=Math.hypot(dx,dy)||1,ux=dx/dist,uy=dy/dist,nx=-uy,ny=ux,ang=Math.atan2(dy,dx);
 // 날카로운 깃털 조각 (r: 회전, l: 길이)
 const fth=(x,y,r,l,col,al)=>{const ca=cos(r),sa=sin(r),T=(px,py)=>[x+px*ca-py*sa,y+px*sa+py*ca];P.ga(al);P.poly([T(-l,0),T(-l*.1,-l*.22),T(l*1.2,0),T(-l*.1,l*.22)],col);P.ga(1);};
 // 하늘빛으로 빛나는 새 실루엣 (앞이 진행 방향): 길게 젖힌 날개와 갈라진 날개 끝, 뾰족한 머리·부리·꼬리. fl: 날개를 펼친 정도(0=접음)
 const bird=(x,y,a,s,fl,al)=>{const ca=cos(a),sa=sin(a);
  [[1.26,B0,.38],[1.12,B1,.7],[.98,B2,1],[.64,B3,.85]].forEach(([mul,col,aa])=>{const z=s*mul,T=(px,py)=>[x+(px*ca-py*sa)*z,y+(px*sa+py*ca)*z];
   P.ga(aa*al);
   P.poly([T(1.45,0),T(.9,-.13),T(.55,-.24),T(-.2,-.26),T(-.8,-.12),T(-1.1,0),T(-.8,.12),T(-.2,.26),T(.55,.24),T(.9,.13)],col);
   for(const sg of[-1,1]){const g=.82+.3*fl;P.poly([T(.42,sg*.14),T(.2,sg*.5),T(-.1,sg*1.1*g),T(-.6,sg*1.85*g),T(-.62,sg*1.32*g),T(-.95,sg*1.58*g),T(-.9,sg*1.05*g),T(-1.25,sg*1.22*g),T(-1.1,sg*.7*g),T(-1.5,sg*.72*g),T(-.95,sg*.35),T(-.55,sg*.2)],col);}
   P.poly([T(-.9,0),T(-1.4,.16),T(-1.75,.34),T(-1.62,.08),T(-2.15,0),T(-1.62,-.08),T(-1.75,-.34),T(-1.4,-.16)],col);});
  P.ga(1);};
 const pos=kk=>{const e=ez.in(kk);return[lerp(ax,bx,e),lerp(ay,by,e)];};
 // 1) 바람 모으기: 하늘빛 바람줄기가 소용돌이치고, 날개를 활짝 편 새의 실루엣이 떠올라요
 add(0,tC,(k,p)=>{const e=ez.out(k);glow(ax,ay,R*(.8+1.3*e),B1,.6*e);glow(ax,ay,R*(.45+.6*e),B3,.7*e);
  for(let s=0;s<3;s++){let pa=null;for(let i=0;i<12;i++){const a0=k*8+s*TAU/3-i*.2,r=R*(1.8-1.1*e)*(1-i*.028),q=[ax+cos(a0)*r,ay+sin(a0)*r*.75];if(pa){P.ga((1-i/12)*Math.min(1,k*3));P.line(pa[0],pa[1],q[0],q[1],s%2?B3:B4,1+(i<4?1:0));}pa=q;}}
  P.ga(1);
  for(let i=0;i<7;i++){const a=hz(i+1)*TAU+k*(3+hz(i)*2),d=R*(1.9-1.5*e)*(.7+.5*hz(i+4));fth(ax+cos(a)*d,ay+sin(a)*d*.75,a+k*6,R*.2,i%2?B3:B2,Math.min(1,k*4)*(1-k*.3));}
  if(k>.4){const q=(k-.4)/.6;bird(ax,ay,ang,R*(.3+.85*ez.out(q)),1,q);}});
 // 2) 돌진: 날개를 접고 가속해요. 날개 끝에서 하늘빛 비행운이, 몸 주위로는 나선 회오리가 감겨요
 add(tC,tF,(k,p)=>{const[x,y]=pos(k),f=fn(p),s=R*1.22,len=Math.min(dist*.55,R*5.5)*(.35+.65*k);
  {const wk=(m,w,col,al)=>{const pts=[];for(let i=0;i<=14;i++){const u=i/14;pts.push([x-ux*len*m*(1-u),y-uy*len*m*(1-u)]);}rib(pts,u=>w*Math.pow(Math.sin(PI*Math.pow(u,.8)),1.15)+.3,col,al);};wk(1.12,R*1.5,B1,.24);wk(.98,R*1,B1,.22);wk(.84,R*.62,B2,.4);}
  const nl=big?9:6;for(let j=0;j<nl;j++){const o=(hz(j*1.3)-.5)*R*2.8,st=R*(.9+hz(j+9)*1.6),ln=R*(1.6+hz(j+5)*2.4)*(.5+.5*k);P.ga(.55+.4*hz(j+f*.3));P.line(x-ux*st+nx*o,y-uy*st+ny*o,x-ux*(st+ln)+nx*o,y-uy*(st+ln)+ny*o,j%2?B3:B4,1);}P.ga(1);
  for(const sg of[-1,1]){let pa=null;for(let i=0;i<12;i++){const kk=Math.max(0,k-i*.032),[tx,ty]=pos(kk),q=[tx+(-.6*ux+sg*1.85*nx*.82)*s*.98,ty+(-.6*uy+sg*1.85*ny*.82)*s*.98];if(pa){P.ga((1-i/12)*.9);P.line(pa[0],pa[1],q[0],q[1],i<5?B4:B3,i<3?3:2);}pa=q;}}P.ga(1);
  const swirl=fr=>{const L=R*7;for(let q2=0;q2<3;q2++){let pq=null,pd=0;for(let i=0;i<=44;i++){const t=i/44,tx=x-ux*L*t,ty=y-uy*L*t,r=R*(.55+1.45*t),ph=q2*TAU/3+k*18-t*7.4,o=sin(ph)*r,d=cos(ph),q=[tx+nx*o,ty+ny*o];if(pq&&((d+pd>0)===fr)){const a2=1-t*.9;P.ga(a2*(fr?.55:.3));P.line(pq[0],pq[1],q[0],q[1],B2,fr?4:3);P.ga(a2*(fr?1:.5));P.line(pq[0],pq[1],q[0],q[1],fr?B4:B3,fr?2:1);}pq=q;pd=d;}}P.ga(1);};
  swirl(false);
  for(let i=5;i>=1;i--){const kk=Math.max(0,k-i*.055),[tx,ty]=pos(kk);bird(tx,ty,ang,s*.95,0,.38*(1-i/6));}
  for(let i=0;i<9;i++){const kk=k-i*.075;if(kk<0)continue;const[tx,ty]=pos(kk),o=(hz(i*2.7)-.5)*R*2,dr=(k-kk)*R*5;fth(tx+nx*(o+(hz(i)-.5)*dr*.4)-ux*dr*.5,ty+ny*(o+(hz(i)-.5)*dr*.4)-uy*dr*.5,i*1.7+k*9,R*.22,i%2?B3:B2,1-(k-kk)*3.2);}
  glow(x,y,R*3.2,B0,.8);glow(x,y,R*1.8,B2,.8);bird(x,y,ang,s,0,1);swirl(true);});
 vig(B1,.15,tF+330,tC);
 // 3) 충돌: 거대한 푸른 새 실루엣이 터지며 충격파와 날카로운 깃털이 퍼져요
 add(tH,600,(k,p)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.4+3.2*e),B1,.85*a);glow(bx,by,R*(.9+1.8*e),B3,.9*a);
  if(k<.75)bird(bx,by,ang,R*(1.3+2.8*e),.3+.7*e,(1-k/.75)*.95);
  P.ga(a);P.disc(bx,by,Math.max(1,R*(.55+1.2*e)*(1-k*.5)),B4);P.ga(1);
  const nf=big?22:16;for(let i=0;i<nf;i++){const an=i/nf*TAU+hz(i)*.6,ds=R*(.7+3.3*e)*(.55+.6*hz(i+3)),xx=bx+cos(an)*ds,yy=by+sin(an)*ds*.85+R*1.1*k*k;fth(xx,yy,an+k*(2+hz(i)*4),R*(.34+.24*hz(i+5)),i%3?B3:B2,1-k*k);}
  for(let i=0;i<12;i++){const an=i/12*TAU+.2;P.ray(bx,by,an,R*(1+2.9*e)*(i%2?.6:1),Math.max(1,R*.09*a),i%2?B2:B4,.9*a);}
  for(let q2=0;q2<3;q2++){let pq=null;for(let i=0;i<=20;i++){const t=i/20,an=q2*TAU/3+e*4+t*3.4,rd=R*(.5+3.4*e*t),q=[bx+cos(an)*rd,by+sin(an)*rd*.85];if(pq){P.ga(a*(1-t*.5)*.5);P.line(pq[0],pq[1],q[0],q[1],B2,4);P.ga(a*(1-t*.55));P.line(pq[0],pq[1],q[0],q[1],B4,2);}pq=q;}}P.ga(1);
  P.ray(bx,by,ang,R*5*e,Math.max(1,R*.2*a),B4,a);});
 ring(bx,by,R*3.4,B1,tH,500,2);ring(bx,by,R*5,B3,tH+120,620,1);
 setTimeout(()=>{F.hold(120);F.flash('#e6fbff');shk();sparks(bx,by,big?22:15,[B4,B3,B2],280,760);},tH);
 return waitS(tH);},
// 버터플 등 · 벌레의 야단법석: 빛나는 나비 날개가 펼쳐져 날갯짓마다 진동파와 인분이 쏟아지고, 상대는 공명에 휩싸여요
bugbuzz(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx),G=['#1d3a0a','#5fa818','#b2ec3a','#e8ff95','#ffffff'],V=['#ffd84a','#fff3a0'],tC=400,n=big?9:7,gap=85,tR=tC+380,tW=tC+n*gap+260;
 const wing=(cx0,cy0,sgn,ph,s,al)=>{const fx=.38+.62*Math.abs(cos(ph)),T=(px,py,mu)=>[cx0+sgn*px*(mu||1)*s*fx,cy0+py*(mu||1)*s-px*(mu||1)*s*.12*sin(ph)*.6];
  const up=[[0,0],[.35,-.55],[1,-1.25],[1.8,-1.55],[2.4,-1.1],[2.2,-.45],[1.5,-.05],[.5,.1]],lo=[[0,.05],[.9,.2],[1.5,.65],[1.6,1.25],[1,1.35],[.45,.8]];
  [[1.16,G[0],.5],[1,G[1],.95],[.8,G[2],1],[.52,G[3],.75]].forEach(([mu,col,aa])=>{P.ga(aa*al);[up,lo].forEach(w=>P.poly(w.map(q=>T(q[0],q[1],mu)),col));});
  P.ga(al*.8);[[1.9,-1.2],[1.5,-.55],[1.1,-.1],[1.25,.75]].forEach(q=>{const a=T(.1,0),b=T(q[0],q[1],.95);P.line(a[0],a[1],b[0],b[1],G[4],1);});
  const e1=T(1.75,-.8);P.ga(al);P.disc(e1[0],e1[1],Math.max(1,s*.26),V[0]);P.disc(e1[0],e1[1],Math.max(1,s*.14),G[0]);P.disc(e1[0]-1,e1[1]-1,Math.max(1,s*.05),G[4]);P.ga(1);};
 const sp4=(x,y,r,col,a)=>{P.ga(a);P.rect(x-r,y,2*r+1,1,col);P.rect(x,y-r,1,2*r+1,col);P.rect(x,y,1,1,'#ffffff');P.ga(1);};
 vig('#0a1a06',.32,tW+500,0);
 // 1) 날개 펼치기
 add(0,tC,(k,p)=>{const e=ez.out(k);glow(ax,ay,R*(.8+1.2*e),G[1],.5*e);glow(ax,ay,R*(.4+.5*e),G[3],.7*e);
  const s=R*.55*ez.out(Math.min(1,k*1.6));for(let sg=-1;sg<=1;sg+=2)wing(ax+sg*R*.1,ay-R*.1,sg,k*PI*3.2,s,Math.min(1,k*2.5));
  for(let i=0;i<14;i++){const a=hz(i+2)*TAU+k*3,d=R*(2-1.4*e)*(.5+.7*hz(i+5)),x=ax+cos(a)*d,y=ay+sin(a)*d*.8-k*R*.4;sp4(x,y,1+(i%3===0),i%2?V[1]:G[3],Math.min(1,k*4)*.9);}});
 // 2) 날갯짓 · 진동파
 add(tC,n*gap+260,(k,p)=>{const a=k>.82?(1-k)/.18:1,s=R*.55;glow(ax,ay,R*1.5,G[1],.4*a);for(let sg=-1;sg<=1;sg+=2)wing(ax+sg*R*.1,ay-R*.1,sg,(tC+k*(n*gap+260))/1000*PI*11,s,a);});
 for(let i=0;i<n;i++){const st=tC+i*gap,spd=.82+.12*hz(i);
  add(st,440,(k)=>{const e=ez.out(k),cx=lerp(ax,bx,e),cy=lerp(ay,by,e),r=R*(.35+1.1*k),spn=.85+.2*(i%2),a=1-k*.55,pts=[];for(let j=0;j<=18;j++){const t=j/18,an=ang-spn+2*spn*t;pts.push([cx+cos(an)*r,cy+sin(an)*r*.92]);}
   const w=u=>R*.2*Math.pow(Math.sin(PI*u),.7)*(1-k*.45);
   glow(cx+ux*r*.6,cy+uy*r*.6,r*.9,G[1],.3*a);rib(pts,u=>w(u)*1.5,G[0],.45*a);rib(pts,u=>w(u)*1.15,G[1],.9*a);rib(pts,u=>w(u)*.8,G[2],a);rib(pts,u=>w(u)*.45,G[3],a);rib(pts,u=>w(u)*.16,G[4],a);
   const pts2=pts.map(q=>[q[0]+ux*R*.55,q[1]+uy*R*.55]);rib(pts2,u=>w(u)*.5,G[2],.45*a);});}
 for(let i=0;i<22;i++){const st=tC+hz(i*2)*n*gap,off=(hz(i*3+1)-.5)*R*2.1,ph=hz(i)*TAU;
  add(st,560,(k)=>{const e=ez.out(k),x=lerp(ax,bx,e)+nx*(off+sin(k*9+ph)*R*.25),y=lerp(ay,by,e)+ny*(off+sin(k*9+ph)*R*.25)-sin(k*PI)*R*.3,a=k>.75?(1-k)/.25:1;sp4(x,y,1+(i%4===0),i%2?V[1]:G[3],a);if(i%5===0)glow(x,y,R*.35,V[0],.5*a);});}
 // 3) 공명: 상대 주변에서 겹겹이 울려요
 add(tR,tW-tR+520,(k,p)=>{const f=fn(p),a=k>.8?(1-k)/.2:1,dur=tW-tR+520,tt=k*dur;
  glow(bx,by,R*(1.3+.25*sin(tt*.05)),G[1],.55*a);glow(bx,by,R*.8,G[3],.4*a);
  for(let j=0;j<4;j++){const q=((tt/260)+j/4)%1,r=R*(.5+q*2.1);P.ga(a*(1-q)*.9);rgA(a*fq(q),bx,by,r,Math.max(2,R*.14),G[2],.8,1);P.ring(bx,by,Math.max(2,r),j%2?G[3]:G[4],1,true);}P.ga(1);
  for(let i=0;i<12;i++){const an=i/12*TAU+hz(f+i)*.3,d0=R*(.55+.25*hz(i)),d1=d0+R*(.7+.8*hz(f*3+i));let px=bx+cos(an)*d0,py=by+sin(an)*d0*.85;P.ga(a);for(let q=1;q<=4;q++){const t=q/4,j2=(hz(f+i*4+q)-.5)*R*.5,xx=bx+cos(an)*lerp(d0,d1,t)-sin(an)*j2,yy=by+sin(an)*lerp(d0,d1,t)*.85+cos(an)*j2;P.line(px,py,xx,yy,i%2?G[3]:G[4],1+(q===2&&i%3===0));px=xx;py=yy;}}P.ga(1);
  for(let i=0;i<6;i++){const an=hz(i+9)*TAU,d=R*(.8+1.6*hz(i+f%5));sp4(bx+cos(an)*d,by+sin(an)*d*.85,2,i%2?V[1]:G[3],.9*a);}});
 for(let i=0;i<5;i++)setTimeout(()=>{F.hold(30);shk();},tR+i*130);
 ring(bx,by,R*3.2,G[2],tW-60,560,2);ring(bx,by,R*4.6,G[3],tW+60,650,1);
 add(tW-60,560,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.4+2.8*e),G[3],.8*a);flare(bx,by,R*(1+2*e),G[3],a,k*2);});
 setTimeout(()=>{F.hold(110);F.flash('#f2ffc8');shk();sparks(bx,by,22,[G[3],G[4],G[2],V[1]],300,800);},tW-60);
 return waitS(tW);},
// 스라크 · 핫삼 · 쁘사이저 · 시저크로스: 어둠 속에서 번뜩인 두 개의 거대한 날이 X자로 가르고, 베인 자국이 벌어지며 폭발해요
xscissor(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,G=['#0c3b3a','#1f8f7e','#5fd6b4','#d6ffe9','#ffffff'],tC=340,gp=210,t1=tC,t2=tC+gp,tE=t2+300,Ld=R*(big?3.1:2.7),TH=R*(big?.66:.52);
 vig('#062220',.45,tE+480,0);
 add(0,tC,(k)=>{const e=ez.out(k);glow(ax,ay,R*(.7+1.1*e),G[1],.6*e);glow(ax,ay,R*(.3+.5*e),G[3],.85*e);
  for(let i=0;i<16;i++){const a=hz(i+1)*TAU+k*(5+hz(i)*3),d=R*(2.2-1.7*e)*(.6+.6*hz(i+7)),x=ax+cos(a)*d,y=ay+sin(a)*d*.8;shard(x,y,a+k*8,R*.2,i%2?G[2]:G[3],Math.min(1,k*3));}
  if(k>.45){const q=(k-.45)/.55;flare(ax,ay,R*(.4+1*q),G[3],q,k*4);}});
 const blade=(t,ang,bw,fl)=>{const ux=cos(ang),uy=sin(ang),nx=-uy,ny=ux,PT=u=>{const q=u*2-1,o=R*bw*(1-q*q);return[bx+ux*Ld*q+nx*o,by+uy*Ld*q+ny*o];};
  const seg=(u0,u1,n)=>{const a=[];for(let i=0;i<=n;i++)a.push(PT(lerp(u0,u1,i/n)));return a;};
  add(t-110,150,(k)=>{const q=PT(0);flare(q[0],q[1],R*(.5+.6*k),G[3],Math.sin(k*PI),ang);});
  add(t,460,(k)=>{const h=ez.out(cl(k*2.3,0,1)),tl=h*cl((k-.1)*1.6,0,1),a=k>.5?1-(k-.5)/.5:1;if(h-tl<.02)return;const pts=seg(tl,h,24),hp=PT(h);
   const w=u=>TH*Math.pow(Math.sin(PI*cl(u,0,1)),.55)*(.25+.75*u);
   glow(hp[0],hp[1],R*1.2,G[2],.6*a);rib(pts,u=>w(u)*1.6,G[0],.5*a);rib(pts,u=>w(u)*1.2,G[1],.9*a);rib(pts,u=>w(u)*.85,G[2],a);rib(pts,u=>w(u)*.5,G[3],a);rib(pts,u=>w(u)*.2,G[4],a);
   if(k<.5)flare(hp[0],hp[1],R*.9,G[3],1-k*1.6,k*8);});
  add(t+160,700,(k)=>{const a=1-k,sp=R*.4*ez.out(k),pts=seg(0,1,26),w=u=>R*.12*Math.sin(PI*u)*a+.4;
   glow(bx,by,R*1.6,G[1],.35*a);rib(pts.map(q=>[q[0]+nx*sp,q[1]+ny*sp]),w,G[2],.85*a);rib(pts.map(q=>[q[0]-nx*sp,q[1]-ny*sp]),w,G[2],.85*a);rib(pts,u=>R*.2*Math.sin(PI*u)*(1-k*k)+.4,G[4],a);});
  add(t+150,700,(k)=>{for(let i=0;i<10;i++){const an=ang+(i%2?PI:0)+(hz(i)-.5)*1.3,d=R*(.4+2.4*ez.out(k))*(.5+.7*hz(i+3));shard(bx+cos(an)*d,by+sin(an)*d*.85+R*k*k*.9,an+k*9,R*.2*(1-k*.5),i%2?G[2]:G[3],1-k);}});
  setTimeout(()=>{shk();sparks(bx,by,fl?12:8,[G[3],G[4],G[2]],250,620);},t+150);};
 blade(t1,.62,.5,0);blade(t2,PI-.62,-.5,1);
 add(tE,700,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.4+2.8*e),G[2],.75*a);glow(bx,by,R*(.8+1.3*e),G[4],.9*a);
  for(const an of[.62,PI-.62])for(let sg=0;sg<2;sg++)P.ray(bx,by,an+sg*PI,R*(1.3+3.8*e),Math.max(1,R*.18*a),G[3],a);
  flare(bx,by,R*(.9+1.7*e),G[3],a,PI/4);});
 ring(bx,by,R*3.2,G[2],tE,520,1);ring(bx,by,R*4.6,G[3],tE+110,620,1);
 stop1(110,tE+60);setTimeout(()=>{fl0('#dcfff0');shk();setTimeout(shk,170);sparks(bx,by,24,[G[3],G[4],G[2],G[1]],310,820);},tE);
 return waitS(tE);},
// 헤라크로스 · 메가혼: 빛의 거대한 뿔이 맺히고, 충격파를 두른 채 돌진해 상대를 들이받아 기둥처럼 쳐올려요
megahorn(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,big=sc>=1.3,tC=440,tF=320,tH=tC+tF,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,G=['#12300a','#3f8a12','#8fd424','#d4ff6a','#ffffff'],H=['#5a4020','#b9a678','#efe2bd','#fffbe8'],Lh=R*4.4;
 const horn=(tx,ty,s,al,spin)=>{const Ls=Lh*s,pts=[];for(let i=0;i<=18;i++){const u=i/18,bow=Math.sin(u*PI)*Ls*.1;pts.push([tx-ux*Ls*(1-u)+nx*bow,ty-uy*Ls*(1-u)+ny*bow]);}
  const w=u=>Ls*.2*Math.pow(1-u,.8)+.4;glow(tx-ux*Ls*.5,ty-uy*Ls*.5,Ls*.7,G[2],.4*al);
  rib(pts,u=>w(u)*1.45,G[1],.45*al);rib(pts,u=>w(u)*1.18,H[0],al);rib(pts,u=>w(u),H[1],al);rib(pts,u=>w(u)*.6,H[2],al);rib(pts,u=>w(u)*.22,H[3],al);
  P.ga(.6*al);for(let i=0;i<6;i++){const u=((i+spin)%6)/6*.9,j=cl(Math.round(u*18),0,18),q=pts[j],ww=w(u);P.line(q[0]+nx*ww-ux*ww*.3,q[1]+ny*ww-uy*ww*.3,q[0]-nx*ww+ux*ww*.3,q[1]-ny*ww+uy*ww*.3,H[0],1);}P.ga(1);};
 const LC=lightCol(R*1.7,R*8.5,G[2],G[4]);
 vig('#0a1a06',.35,tH+700,0);
 gather(ax,ay,R*1.3,[G[2],G[3],G[4]],tC,22);
 add(0,tC,(k)=>{const e=ez.out(k);horn(ax+ux*R*(.5+.6*e),ay+uy*R*(.5+.6*e),.18+.4*e,Math.min(1,k*2.2)*.95,k*8);});
 add(tC,tF+60,(k,p)=>{const e=ez.in(Math.min(1,k*(tF+60)/tF)),x=lerp(ax,bx,e),y=lerp(ay,by,e),s=.58+.25*e,cl2=R*(2+3.5*e),W=R*(1.3+.6*e);
  [[1,G[1],.22],[.7,G[2],.3],[.4,G[3],.4]].forEach(([mu,col,aa])=>{P.ga(aa);P.poly([[x+ux*R*.9,y+uy*R*.9],[x-ux*cl2+nx*W*mu,y-uy*cl2+ny*W*mu],[x-ux*cl2-nx*W*mu,y-uy*cl2-ny*W*mu]],col);});P.ga(1);
  for(let i=0;i<11;i++){const o=(i-5)*R*.24,len=R*(1.6+hz(i)*1.8)*e;P.ga(.85*(1-Math.abs(i-5)/7));P.line(x+nx*o-ux*R*.6,y+ny*o-uy*R*.6,x+nx*o-ux*(R*.6+len),y+ny*o-uy*(R*.6+len),i%2?G[2]:G[4],1);}P.ga(1);
  for(let i=5;i>=1;i--){const kk=Math.max(0,e-i*.075);horn(lerp(ax,bx,kk),lerp(ay,by,kk),s,.3*(1-i/6),k*12);}
  for(let i=0;i<7;i++){const t=(k*3+i/7)%1,gx=lerp(x,ax,t),gy=lerp(y,ay,t)+R*(.7+.2*hz(i)),r=R*(.15+.35*t);P.ga(.5*(1-t));P.disc(gx+(hz(i)-.5)*R,gy,Math.max(1,r),i%2?'#c8b88a':G[2]);}P.ga(1);
  glow(x,y,R*1.6,G[1],.7);glow(x,y,R*.8,G[3],.8);horn(x,y,s,1,k*14);});
 add(tH,820,(k,p)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.6+3.4*e),G[2],.8*a);glow(bx,by,R*(.9+1.6*e),G[4],.95*a);
  P.ringGlow(bx,by+R*.6,R*(1+4*e),Math.max(2,R*.3*a),G[3],.9*a,.42);
  const y0=by+R*.7;
  // 빛기둥: 가장자리가 부드럽고, 바닥은 둥근 빛 웅덩이로 고여요
  lightUp(LC,bx,y0,k,Math.min(1,a*1.15));
  if(k<.55)horn(bx+ux*R*.6,by+uy*R*.6,.9+.5*e,(1-k/.55)*.95,0);
  for(let i=0;i<14;i++){const an=i/14*TAU+.15;P.ray(bx,by,an,R*(1.1+2.9*e)*(i%2?.6:1),Math.max(1,R*.1*a),i%2?G[3]:G[4],.9*a);}
  for(let i=0;i<12;i++){const hx=bx+(hz(i)-.5)*R*3.4*e,hy=by-R*(.8+3.2*hz(i+4))*Math.sin(k*PI)+R*1.6*k*k;P.ga(a);P.rect(hx,hy,2+(i%3===0),2+(i%3===0),i%2?H[1]:G[2]);}P.ga(1);});
 ring(bx,by,R*3.4,G[1],tH,540,2);ring(bx,by,R*4.8,G[3],tH+120,640,1);
 stop1(120,tH+60);setTimeout(()=>{fl0('#eaffc0');shk();setTimeout(shk,170);sparks(bx,by,24,[G[4],G[3],G[2],H[1]],300,820);},tH);
 return waitS(tH+120);},
});
// 초승달 도트 그림: 한 번만 구워 두고 계속 찍어 써요 (r = 반지름 칸 수 · full=그림자 쪽까지 둥근 달 구슬 / 아니면 초승달만)
const MOONSP=new Map(),MRGB={};
const mrgb=h=>MRGB[h]||(MRGB[h]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
const moonSpr=(r,full)=>{r=Math.max(2,Math.round(r/2)*2);const key=r+(full?'f':'c');let s=MOONSP.get(key);if(s)return s;if(MOONSP.size>80)MOONSP.clear();
 const D=r*2+3,c=r+1,ox=r*.38,oy=-r*.14,ri=r*.84,cv=document.createElement('canvas');cv.width=cv.height=D;const g=cv.getContext('2d'),im=g.createImageData(D,D),px=im.data;
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.sqrt(i*i+j*j);if(d>r+.2)continue;const di=Math.sqrt((i-ox)*(i-ox)+(j-oy)*(j-oy)),rim=d>r-1.2;let col;
  if(di>=ri)col=rim?'#ffffff':di<ri+1.7?'#ffc2e6':di<ri+3.2&&((i+j)&1)?'#ffc2e6':'#ffe1f1';
  else{if(!full)continue;col=rim?'#f5a6d3':((i+j)&1)?'#c9a6ff':'#b494f2';if(di>ri-1.6)col='#f08cc6';}
  const o=((c+j)*D+(c+i))*4,v=mrgb(col);px[o]=v[0];px[o+1]=v[1];px[o+2]=v[2];px[o+3]=255;}
 g.putImageData(im,0,0);s={c,cv};MOONSP.set(key,s);return s;};
Object.assign(FX,{
// 페어리 포켓몬 · 문포스: 달빛이 내려오는 마법진 위에서 달 구슬을 키워 별가루 꼬리와 함께 날려 보내면, 상대 발밑에 마법진이 펼쳐지고 달빛 기둥이 내리꽂히며 커다란 초승달 문양과 별가루 비가 쏟아져요
moonblast(c){const{setTimeout,F,ring,sparks,embers,flare}=THEN,m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=460,tF=360,tH=tC+tF,Rb=R*(.62+.1*sc),CL=['#ffe1f1','#ffc2e6','#b9a6ff','#fff4a8','#ffffff'];
 const star=(x,y,s,col)=>{x=Math.round(x);y=Math.round(y);P.rect(x-s,y,s*2+1,1,col);P.rect(x,y-s,1,s*2+1,col);P.px(x,y,'#ffffff');},lo=()=>P.thin;
 // 달 구슬(미리 구운 그림 + 빛무리 + 맴도는 별) / seal=true면 초승달 문양만
 const moon=(x,y,r,k,rot,a,seal)=>{a=a==null?1:a;if(r<2){P.disc(x,y,Math.max(1,r),'#ffffff');return;}
  if(!seal)glow(x,y,r*3.4,'#e05aa0',.42*a);glow(x,y,seal?r*2.4:r*2.1,'#ffc2e6',.7*a);
  const sp=moonSpr(r,!seal);P.blit(sp.cv,x,y,{ox:sp.c,oy:sp.c,rot:rot||0,a});
  const n=lo()?3:6;P.ga(a);for(let i=0;i<n;i++){const an=i/n*TAU+k*9,rr=r*(1.6+.25*sin(k*20+i));star(x+cos(an)*rr,y+sin(an)*rr*.85,1,CL[i%5]);}P.ga(1);};
 // 달빛 마법진: 납작한 이중 고리 + 돌아가는 육망성 + 룬 점
 const circle=(x,y,rx,rot,al,c1,c2,hit)=>{if(al<=.01||rx<2)return;const sy=.32,ri=rx*.62;
  P.ringGlow(x,y,rx,Math.max(1.5,R*.12),c1,.8*al,sy);if(!hit)P.ringGlow(x,y,ri,Math.max(1,R*.08),c2,.7*al,sy);
  if(!lo()){P.ga(al);for(let t=0;t<2;t++)for(let i=0;i<3;i++){const a0=rot+t*PI/3+i*TAU/3,a1=a0+TAU/3;P.line(x+cos(a0)*ri,y+sin(a0)*ri*sy,x+cos(a1)*ri,y+sin(a1)*ri*sy,t?c2:c1,1);}
   for(let i=0;i<12;i++){const an=-rot*1.5+i/12*TAU,b=i%3===0;P.rect(x+cos(an)*rx,y+sin(an)*rx*sy,b?2:1,b?2:1,b?'#ffffff':c1);}P.ga(1);}};
 vig('#2a0a44',.4,tH+950,0);
 // ① 기 모으기: 하늘에서 달빛이 내려와 바닥의 마법진이 돌고, 별가루가 소용돌이치며 모여 달 구슬이 돼요
 add(0,tC,(k,p)=>{const e=ez.in(k),gy=ay+R*.75,rx=R*1.9*ez.out(Math.min(1,k*1.6)),fa=Math.min(1,k*3);
  if(!lo()){const top=Math.max(0,ay-R*6);P.vfade(ax,top,ay-top,R*.55*e+1,R*.15+R*.3*e,'#ffe1f1',.2*e,.7,.25);}
  circle(ax,gy,rx,k*3.2,fa,'#ffc2e6','#b9a6ff');
  for(let i=0;i<6;i++){const an=i/6*TAU-k*4;star(ax+cos(an)*rx,gy+sin(an)*rx*.32,i%2?1:2,CL[i%5]);}
  glow(ax,ay,R*(.7+1.1*e),'#ffc2e6',.5*e);glow(ax,ay,R*.5*e+1,'#ffffff',.7*e);
  const N=lo()?9:12;for(let s=0;s<2;s++)for(let i=0;i<N;i++){const t=i/N,rad=R*(2-1.7*t*(.55+.45*e)),ang=(s?PI:0)+t*5.2+k*6;P.ga(.25+.75*t);P.rect(ax+cos(ang)*rad,ay+sin(ang)*rad*.8,1+(i%5===0),1+(i%5===0),CL[(i+s)%5]);}
  P.ga(1);moon(ax,ay,Math.max(1,Rb*e*(1+.05*sin(k*38))),k,k*2.2);});
 // ② 발사: 달빛 리본과 반짝이는 별가루 꼬리를 끌며 달이 빙글 돌아 날아가요
 const arch=R*.8,pos=kk=>{const e=ez.in(kk);return[lerp(ax,bx,e),lerp(ay,by,e)-sin(kk*PI)*arch];};
 add(tC,tF,(k,p)=>{const[x,y]=pos(k),pts=[];for(let i=0;i<=10;i++)pts.push(pos(Math.max(0,k-i*.04)));
  rib(pts.slice().reverse(),u=>R*.34*u+.3,'#e87fbd',.55);rib(pts.slice().reverse(),u=>R*.16*u+.2,'#ffe1f1',.85);
  const T=lo()?7:12,f=Math.floor(k*26);for(let i=1;i<=T;i++){const kk=Math.max(0,k-i*.03),[tx,ty]=pos(kk);if(i%2===0||(i+f)%5===0){P.ga(1-i/(T+2)*.6);star(tx+(hz(i+k*9)-.5)*R*.7,ty+(hz(i*3+k*7)-.5)*R*.7,i%4===0?2:1,CL[(i+f)%5]);}}
  P.ga(1);for(let i=0;i<3;i++){const an=k*16+i*TAU/3,rr=Rb*1.5;star(x+cos(an)*rr,y+sin(an)*rr*.8,i?1:2,CL[i]);}
  moon(x,y,Rb,k,k*7);});
 // ③ 명중: 발밑 마법진 → 달빛 기둥 + 분홍 폭발 + 큼직한 초승달 문양
 add(tH-120,900,(k)=>{const a=Math.sin(Math.min(1,k)*PI);circle(bx,by+R*.55,R*(2.5+.4*k)*ez.out(Math.min(1,k*3)),k*3.4+.6,k<.15?k/.15:Math.min(1,a*1.6),'#ffc2e6','#fff4a8',true);});
 add(tH,860,(k)=>{const e=ez.out(k),a=1-k,pa=k<.12?k/.12:k<.55?1:Math.max(0,1-(k-.55)/.45),w=R*(.8+.18*sin(k*30))*(k<.12?.5+k*4:1),y0=Math.max(0,by-R*7);
  // 기둥이 하늘에서 내려꽂히듯 생기고, 위쪽 끝은 그라데이션으로 부드럽게 사라져요
  const dn=ez.out(Math.min(1,k/.14)),yb=y0+(by-y0)*dn,fb=dn<1?.3:0,V=(hw,col,al,ft)=>P.vfade(bx,y0,yb-y0,hw,hw,col,al*pa,ft,fb);
  V(w*1.8,'#ffc2e6',.26,.82);V(w,'#ffe1f1',.5,.72);V(w*.4,'#ffffff',.9,.6);
  const NS=lo()?3:4;for(let i=0;i<NS;i++){const u=((k*1.4+hz(i+5))%1),sy=y0+u*(by-y0);if(sy>yb)continue;P.ga(pa*Math.min(1,u*4)*(1-u*.4));star(bx+(hz(i+9)-.5)*w*2.4,sy,1,CL[i%5]);}P.ga(1);
  glow(bx,by,R*(1.2+3.4*e),'#f5a0d2',.8*a);P.ga(a);P.disc(bx,by,Math.max(1,R*(.3+1.4*e)),'#ffe1f1');P.disc(bx,by,Math.max(1,R*(.18+.95*e)),'#ffffff');P.ga(1);
  const NR=lo()?4:6;for(let i=0;i<NR;i++){const an=i/NR*TAU+.3;P.ray(bx,by,an,R*(.9+2.8*e)*(i%2?.6:1),Math.max(1,R*.11*a),i%2?'#b9a6ff':'#ffe1f1',.9*a);}
  if(k<.28)flare(bx,by,R*(.7+.9*k),'#ffe1f1',1-k/.28,k*2);
  // 커다란 초승달 문양: 상대 위에 떠올라 천천히 돌다 흩어져요
  if(k>.08&&k<.82){const t=k<.28?(k-.08)/.2:1-(k-.28)/.54,tt=Math.max(0,Math.min(1,t)),r=R*(1.15+.3*ez.out(Math.min(1,(k-.08)*3)));moon(bx,by-R*(.5+.5*ez.out(Math.min(1,k*2))),r,k,-.7+k*1.1,tt*.92,true);}});
 ring(bx,by,R*3,'#ffc2e6',tH,520,2);ring(bx,by,R*4.6,'#b9a6ff',tH+130,660,1);
 // 별가루 비: 반짝이는 가루가 천천히 흩날리며 내려앉아요
 add(tH+100,800,(k)=>{const n=lo()?6:8,f=Math.floor(k*30);for(let i=0;i<n;i++){const d0=hz(i+31)*.4,u=cl((k-d0)/.55,0,1);if(u<=0||u>=1)continue;const x=bx+(hz(i+3)-.5)*R*4.4+sin(u*6+i)*R*.2,y=by-R*3.2+u*R*3.8;P.ga(Math.sin(u*PI));if(i%3===0)star(x,y,((f+i)&3)===0?2:1,CL[i%5]);else P.rect(x,y,1+(i%4===0),1,CL[i%5]);}P.ga(1);});
 setTimeout(()=>{F.hold(110);F.flash('#ffe1f1');shk();setTimeout(shk,140);sparks(bx,by,P.thin?4:7,['#ffe1f1','#ffc2e6','#fff4a8','#ffffff'],270,800,true);},tH);
 for(let i=0;i<2;i++)setTimeout(()=>embers(bx+(hz(i)-.5)*R*2,by+(hz(i+4)-.2)*R,P.thin?1:2,['#ffe1f1','#ffc2e6','#fff4a8'],900),tH+150+i*120);
 return waitS(tH+820);},
});
// 광선 시작점을 뚝 자르지 않고 둥글게 뾰족이 이어 주는 도우미
const beamR=(seg,w,layers,al)=>{for(const[mu,col,a]of layers){rib(seg,u=>w*mu*Math.min(1,.28+u*3.2)*capR(u),col,a*al);const p0=seg[0];P.ga(a*al);P.disc(p0[0],p0[1],Math.max(1,w*mu*.28),col);}P.ga(1);};
Object.assign(FX,{
// 마기아나 · 플뢰르 캐논: 가슴의 소울하트가 점화되며 강철 톱니 고리가 돌고, 꽃 모양 포구에서 분홍 광선이 발사돼요. 명중하면 상대 위에서 커다란 꽃이 피어나고 하트가 떠올라요
fleurcannon(c){const m=mk(c),{ax,ay,bx,by,R,sc,epic}=m,X=epic?1.2:1,tC=c.nocharge?30:520,tF=340,tH=tC+tF,lo=()=>P.thin,
 CL=['#ffe3f1','#ff9ccb','#ff6fb5','#dfe6f2','#9fb0c8','#5b6b86','#ffffff'];
 // 꽃잎 한 장(끝이 뾰족한 마름모) / 하트
 const pet=(x,y,an,L,W,col,al)=>{if(al<=.01||L<1)return;const ca=cos(an),sa=sin(an),T=(u,v)=>[x+u*ca-v*sa,y+u*sa+v*ca];P.ga(al);P.poly([T(0,0),T(L*.45,-W),T(L,0),T(L*.45,W)],col);P.ga(1);};
 const hrt=(x,y,s,col)=>{s=Math.max(1,s);P.disc(x-s*.5,y-s*.3,s*.55,col);P.disc(x+s*.5,y-s*.3,s*.55,col);P.poly([[x-s*1.02,y-s*.1],[x+s*1.02,y-s*.1],[x,y+s*1.1]],col);};
 vig('#2a0a30',.32,tH+900,0);
 // ① 소울하트 점화: 하트가 고동치고 강철 톱니 고리가 모여들며, 마지막에 꽃잎이 활짝 펼쳐져요
 add(0,tC,(k)=>{const e=ez.in(k),pu=1+.1*sin(k*34),hs=R*(.2+.34*e)*pu;
  glow(ax,ay,R*(.9+1.4*e),CL[2],.42*e);glow(ax,ay,R*(.4+.5*e),CL[0],.55*e);
  const n=lo()?8:12,r1=R*(1.9-.9*e),r2=R*(1.1-.35*e);
  P.ga(.3+.7*e);for(let i=0;i<n;i++){const an=i/n*TAU+k*5,b=i%3===0;P.rect(ax+cos(an)*r1-1,ay+sin(an)*r1*.8-1,b?3:2,b?3:2,b?CL[3]:CL[4]);}
  if(!lo())for(let i=0;i<8;i++){const an=-i/8*TAU-k*7;P.rect(ax+cos(an)*r2,ay+sin(an)*r2*.8,2,2,CL[1]);}
  P.ga(1);P.ringGlow(ax,ay,r1,Math.max(1,R*.07),CL[3],.5*e,.8);
  hrt(ax,ay,hs*1.18,'#7a1a4a');hrt(ax,ay,hs,CL[2]);hrt(ax-hs*.1,ay-hs*.1,hs*.62,CL[1]);hrt(ax-hs*.2,ay-hs*.2,Math.max(1,hs*.28),CL[6]);
  if(k>.55){const u=ez.out((k-.55)/.45);for(let i=0;i<6;i++)pet(ax,ay,i/6*TAU+k*2,R*(.3+.9*u),R*.22*u,i%2?CL[0]:CL[1],.9*u);}});
 // ② 발사: 꽃 모양 포구에서 분홍 광선이 뻗고, 꽃잎과 빛 고리가 광선을 따라 흘러가요
 add(tC,tF,(k)=>{const e=ez.out(Math.min(1,k*1.9)),fd=k<.7?1:Math.max(0,1-(k-.7)/.3),hx=lerp(ax,bx,e),hy=lerp(ay,by,e),N=lo()?5:8,seg=[];
  for(let i=0;i<=N;i++){const u=i/N;seg.push([lerp(ax,hx,u),lerp(ay,hy,u)+sin(u*PI)*sin(k*30)*R*.05]);}
  const w=R*.46*fd*(1+.06*sin(k*50));
  beamR(seg,w,[[2.1,CL[2],.3],[1.35,CL[1],.65],[.7,CL[0],.95],[.28,CL[6],1]],1);
  glow(hx,hy,R*1.3,CL[1],.6*fd);glow(ax,ay,R*1.1,CL[2],.55*fd);
  for(let i=0;i<6;i++)pet(ax,ay,i/6*TAU+k*3,R*(.9+.4*sin(k*20)),R*.28,i%2?CL[0]:CL[1],.85*fd);
  const RN=lo()?2:3;for(let i=0;i<RN;i++){const u=(k*1.6+i/RN)%1;if(u<e)P.ringGlow(lerp(ax,hx,u),lerp(ay,hy,u),R*(.35+.25*u),Math.max(1,R*.06),CL[3],.6*(1-u)*fd,1);}
  const NP=lo()?4:7;for(let i=0;i<NP;i++){const u=e*((k*1.3+hz(i+3))%1);pet(lerp(ax,hx,u),lerp(ay,hy,u)+sin(u*9+i+k*7)*R*.35,k*10+i,R*.28,R*.13,i%2?CL[0]:CL[2],(1-u*.4)*fd);}});
 // ③ 명중: 상대 위에서 겹겹의 꽃잎이 피어나고, 소울하트가 위로 떠올라요
 add(tH,900,(k)=>{const e=ez.out(Math.min(1,k*1.6)),a=k<.15?1:Math.max(0,1-(k-.15)/.85),rot=k*.9,NP=lo()?6:8;
  glow(bx,by,R*X*(1.2+3*e),CL[2],.6*a);glow(bx,by,R*X*(.5+1.1*e),CL[0],.8*a);
  for(let i=0;i<NP;i++)pet(bx,by,i/NP*TAU+rot,R*X*(.7+2.1*e),R*X*(.5-.15*k),i%2?CL[2]:CL[1],.9*a);
  for(let i=0;i<NP;i++)pet(bx,by,i/NP*TAU+rot+PI/NP,R*X*(.45+1.3*e),R*X*.3,CL[0],.95*a);
  P.ga(a);P.disc(bx,by,Math.max(1,R*(.2+.5*(1-k))),CL[6]);P.ga(1);
  if(k>.12&&k<.8){const t=(k-.12)/.68;P.ga(Math.sin(t*PI));hrt(bx,by-R*(.4+1.6*ez.out(t)),R*.42*(1-.25*t),CL[1]);P.ga(1);}});
 ring(bx,by,R*2.6,CL[1],tH,520,2);ring(bx,by,R*4,CL[3],tH+120,640,1);
 // 꽃잎 비: 작은 꽃잎이 천천히 흩날리며 내려앉아요
 add(tH+80,800,(k)=>{const n=lo()?5:8;for(let i=0;i<n;i++){const u=cl((k-hz(i+31)*.35)/.6,0,1);if(u<=0||u>=1)continue;
  pet(bx+(hz(i+3)-.5)*R*4+sin(u*6+i)*R*.25,by-R*2.6+u*R*3.4,u*8+i,R*.3,R*.13,i%2?CL[0]:CL[1],Math.sin(u*PI));}});
 setTimeout(()=>{F.hold(110);F.flash('#ffd6ee');shk();setTimeout(shk,140);sparks(bx,by,P.thin?4:7,[CL[0],CL[1],CL[3],CL[6]],280,800,true);},tH);
 for(let i=0;i<2;i++)setTimeout(()=>embers(bx+(hz(i)-.5)*R*2,by+(hz(i+4)-.2)*R,P.thin?1:2,[CL[0],CL[1],CL[3]],900),tH+150+i*120);
  // 꽃빛 리본 두 줄이 광선을 감아 돌고, 맞은 자리에서 꽃잎과 하트가 둥글게 흩날려요
 const PT=[['#ff9ccb','#ffd6ea','#ffffff'],['#ffb8da','#ffecf6','#ffffff']],Lb=Math.hypot(bx-ax,by-ay)||1,nX=-(by-ay)/Lb,nY=(bx-ax)/Lb;
 add(tC,tF+30,(k,p)=>{const e=ez.out(Math.min(1,k*1.9)),fd=k<.7?1:Math.max(0,1-(k-.7)/.3);if(e<.08)return;for(let s=0;s<2;s++){const o=[];for(let i=0;i<=18;i++){const u=i/18,w=sin(u*e*Lb/R*.95-p.age*.02+s*PI)*R*.74*Math.min(1,u*5);o.push([lerp(ax,bx,u*e)+nX*w,lerp(ay,by,u*e)+nY*w]);}rib(o,u=>R*.1*Math.sin(PI*Math.min(1,u*.95+.05))+.2,s?CL[6]:CL[1],.85*fd);}});
 add(tH+30,880,k=>{const e=ez.out(k),n=lo()?9:16,a=Math.min(1,(1-k)*1.9);for(let i=0;i<n;i++){const an=i/n*TAU+.1,d=R*X*(.8+(2.3+.7*hz(i+3))*e);ptl(bx+cos(an)*d,by+sin(an)*d*.82+k*k*R*1.1,R*(.54-.15*k)*(.8+.4*hz(i)),an+k*(i%2?3.4:-3.4),PT[i%2],a);}for(let i=0;i<6;i++){const an=i/6*TAU-PI/2,d=R*X*(.9+1.7*e);P.ga(a*.9);hrt(bx+cos(an)*d,by+sin(an)*d*.85,R*.24*(1-.3*k),i%2?CL[2]:CL[1]);P.ga(1);}});
return waitS(tH+840);}
});
Object.assign(FX,{
// 코라이돈 · 충돌 코스: 발밑에서 열기가 치솟고 속도선이 모이다가, 불꽃 혜성이 되어 정면으로 돌진해 충돌해요. 십자 충격과 갈라지는 땅, 튀어 오르는 파편이 이어져요
collisioncourse(c){const m=mk(c,1.34),{S,ax,ay,bx,by,R,sc}=m,tC=c.nocharge?30:440,tH=tC+235,t2=tC+431,t3=tC+571,gy=by+R*.706,ag=ay+R*.706,X=1+.08*(sc-1),sd=bx>VW()/S/2+1?-1:1,oy=ay-R*.5,
 OB=['#9a2f18','#dc5222','#f78a32','#ffbe52','#ffeaa6','#ffffff'],FC=['#d8481e','#f5842e','#ffc24a','#fff0b0'],OR='#ff9c3e',YL='#ffe39a',RD='#ee5a2a',RC=['#8f6d47','#b08a5c','#6f5236'],DS=['#efe0cc','#d9bfa0'],
 // 높이 뛰어올랐다가 내리꽂히는 길
 fly=u=>[lerp(ax,bx,u)+sd*sin(PI*u)*R*1.3,lerp(oy,by-R*.1,u)-Math.pow(sin(PI*u),1.2)*R*2.3*u],
 ball=(x,y,r,t,a)=>{glow(x,y,r*3.2,OR,.52*a);glow(x,y,r*1.8,YL,.4*a);orbP(x,y,r,t,OB,a);},
 // 태양 같은 기운을 두른 고리 (앞뒤로 나눠 그려요)
 belt=(x,y,r,t,a,fr)=>{for(let j=0;j<2;j++){const a0=t*(j?-.011:.013)+j*1.7;for(let i=0;i<2;i++){const b=a0+i*PI,s=sin(b+.8)>0;if(s!==fr)continue;swirl(x,y,r*(1.75-.2*j),r*.52,j?.38:-.38,b,1.9,r*.2,j?YL:OR,.9*a);}}};
 vig('#38160a',.42,t3+560,0);
 // ① 온몸에서 태양 같은 기운이 끓어올라 불덩이가 돼요
 if(!c.nocharge){add(0,tC+20,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/330)),o=t>tC-30?Math.max(0,1-(t-tC+30)/50):1;P.halo(ax,ag,R*2.2,OR,.42*e*o);fireL(ax,ag+R*.1,R*1.5*e,R*1.7*e,7,t,2,FC,.9*o);belt(ax,oy,R*.8*e,t,o,false);ball(ax,oy,R*.8*e*(1+.05*sin(t*.03)),t,o);belt(ax,oy,R*.8*e,t,o,true);
   for(let i=0;i<7;i++){const an=i/7*TAU+t*.002,q=ez.out(cl((t-60-i*20)/300,0,1));chunk(ax+cos(an)*R*1.9,ag+sin(an)*R*.5-q*R*(.7+.8*hz(i))-sin(t*.01+i)*R*.06,R*(.13+.09*hz(i+3)),t*.004+i,RC[i%3],'#e0bd8c',q*o);}});
  motes(ax,oy,R*2.6,['#ffffff',YL,OR],tC-40,18);eRingFlat(ax,ag,R*2.3,OR,60,540);rg(ax,oy,R*2.6,YL,tC-30,440,.85);eRingFlat(ax,ag,R*2.7,YL,tC-10,500);dustRing(ax,ag,R*1.9,tC-30,600,DS);}
 // ② 훌쩍 뛰어올라 별똥별처럼 내리꽂혀요
 add(tC,tH-tC+150,(k,p)=>{const t=p.age,q=cl(t/(tH-tC),0,1),e=q*q*(1.4-.4*q),tl=t>tH-tC?(t-(tH-tC))/150:0,o=1-tl,[x,y]=fly(e);tailR(fly,Math.max(0,e-.75+.6*tl),e,R*.95,[[1.25,RD,.34,0],[.95,OR,.55,.12],[.6,YL,.7,.32],[.26,'#ffffff',.8,.5]],o);
  if(q<1){fireT(fly,e,R*.98,.42,t+tC,FC,.95);belt(x,y,R*.78,t+tC,1,false);ball(x,y,R*.8,t+tC,1);belt(x,y,R*.78,t+tC,1,true);}});
 // ③ 쿵! 첫 충돌
 grand(bx,by,R,tH,['#ffffff',YL,OR,RD],{q:.86,g:2,d:640});eRingFlat(bx,gy,R*3.2,OR,tH,560);dustRing(bx,gy,R*2.2,tH,700,DS);
 // ④ 땅이 쩍 갈라지며 속에서 불빛이 새어 나오고, 돌이 튀어 올라요
 const CK=[];for(let i=0;i<7;i++){const an=i/7*TAU+.3+hz(i+1)*.5,D=R*(2+.9*hz(i+3))*X;CK.push(jag(bx,gy,bx+cos(an)*D,gy+sin(an)*D*.36,6,R*.14,i*7+5));}
 add(tH+30,1120,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/150))*(t<t2-tH-30?.55:.55+.45*ez.out(cl((t-(t2-tH-30))/150,0,1))),a=t<760?1:Math.max(0,1-(t-760)/360),h=.75+.25*sin(t*.02);P.halo(bx,gy,R*2.4*e,OR,.42*h*a);for(const q of CK){const w=q.slice(0,Math.max(2,Math.ceil(q.length*e)));P.ga(.4*a);P.path(w,RD,4);P.ga(.8*a);P.path(w,'#7a3416',2);P.ga(h*a);P.path(w,'#ffd27a',1);}P.ga(1);});
 F.debris(bx*S,(by+R*.5)*S,{n:18,cols:RC,sp:360,g:560,dur:820,sz:3,up:true,delay:t2,draw:(a,b,s,c2,k,p,ph)=>chunk(a,b,s*.92,ph+k*5,c2,'#e0bd8c',1-k*k)});
 eRingFlat(bx,gy,R*3.4,YL,t2,560);
 // ⑤ 한 번 더! 땅속 기운이 커다란 불기둥으로 터져 올라요
 add(t3-15,900,(k,p)=>{const t=p.age,g=ez.out(Math.min(1,t/170))*(k>.5?1-(k-.5)/.5*.45:1),a=k>.5?Math.max(0,1-(k-.5)/.46):1,tt=t+t3;P.halo(bx,by-R*.4,R*3.2,OR,.42*a);
  for(const[w,cc,al]of[[1.5,RD,.3],[1.12,OR,.5],[.74,YL,.66],[.34,'#ffffff',.8]])spout(bx,gy+R*.05,R*5.4*g*(.76+.24*Math.min(1,w)),R*w*X,R*w*.5*X,cc,al*a,tt,.14);
  fireL(bx,gy+R*.18,R*2.1*X,R*3.5*g,7,tt,5,FC,.95*a);for(let i=0;i<8;i++){const v=(t*.0019+hz(i))%1,an=i*2.4;chunk(bx+cos(an)*R*(1+1.7*v),gy-R*(.3+4.2*v)+v*v*R*1.4,R*(.12+.1*hz(i+4)),t*.012+i,RC[i%3],'#ffc987',a*sin(PI*Math.min(1,v*1.1)));}});
 grand(bx,by,R,t3,['#ffffff',YL,OR,RD],{q:1.06});eRingFlat(bx,gy,R*4,OR,t3,660);eRingFlat(bx,gy,R*3,YL,t3+110,580);dustRing(bx,gy,R*2.9,t3,860,DS);fl1('#fff0d8',.26,200,t3);
 for(let i=0;i<(P.thin?9:18);i++)add(t3+60+i*20,740,k=>{const x=bx+(hz(i*3+1)-.5)*R*5+sin(k*7+i)*R*.25,y=gy-k*R*(2.2+2.6*hz(i+5));P.ga(sin(PI*Math.min(1,k*1.05)));P.rect(x,y,i%3?1:2,i%3?1:2,[YL,OR,'#ffffff'][i%3]);P.ga(1);});
 setTimeout(()=>{shk();setTimeout(shk,140);sparks(bx,by,14,[YL,'#ffffff',OR],300,780,true);embers(bx,by,12,[OR,YL],900);},t3);
 fl1('#fff0d8',.26,190,tH);stop1(110,tH+70);setTimeout(()=>{shk();sparks(bx,by,10,[YL,'#ffffff'],260,640);},tH);
 return waitS(tC+1150);},
});
Object.assign(FX,{
// 루기아 · 에어로블라스트: 하늘을 가르는 거대한 소용돌이 바람이 몰아쳐요
aeroblast(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=520,tF=440,tH=tC+tF,ang=Math.atan2(by-ay,bx-ax),ux=cos(ang),uy=sin(ang),nx=-uy,ny=ux,
 CL=['#2f6fc0','#5aa0e8','#9fd0ff','#d8eeff','#ffffff'];
 // 깃털 모양 바람결 / 납작한 바람 고리
 const feather=(x,y,L,rot,col,al)=>{const c0=cos(rot),s0=sin(rot),T=(u,v)=>[x+u*c0-v*s0,y+u*s0+v*c0];P.ga(al);P.poly([T(-L,0),T(-L*.2,-L*.28),T(L,0),T(-L*.2,L*.28)],col);P.ga(1);};
 const wring=(x,y,r,rot,col,al,w)=>{let pa=null;for(let i=0;i<=16;i++){const an=rot+i/16*TAU*.82,q=[x+cos(an)*r,y+sin(an)*r*.48];if(pa){P.ga(al*(1-i/22));P.line(pa[0],pa[1],q[0],q[1],col,w||1);}pa=q;}P.ga(1);};
 vig('#06203f',.42,tH+1300,0);
 gather(ax,ay,R*1.8,[CL[2],CL[3],CL[4]],tC,26);
 // ① 날개를 펼쳐 바람을 빨아들여요: 소용돌이 바람이 모이고 깃털이 흩날려요
 add(0,tC,(k)=>{const e=ez.in(k);glow(ax,ay,R*(.9+1.8*e),CL[1],.5*e);glow(ax,ay,R*(.4+.9*e),CL[4],.55*e);
  for(let s=0;s<4;s++){let pa=null;for(let i=0;i<=14;i++){const t=i/14,an=k*9+s*TAU/4+t*5.5,rr=R*(2-1.4*t)*(1-.3*e);const q=[ax+cos(an)*rr,ay+sin(an)*rr*.6];if(pa){P.ga((1-t*.5)*e);P.line(pa[0],pa[1],q[0],q[1],s%2?CL[3]:CL[4],1+(t<.4));}pa=q;}}
  for(let w=-1;w<=1;w+=2)for(let j=0;j<4;j++){const an=-PI/2+w*(.4+j*.32),LL=R*(.8+1*e)*(1-j*.1);P.ga(e*.9);P.ray(ax,ay-R*.1,an,LL,Math.max(1,R*.11),j%2?CL[3]:CL[2],.9);}P.ga(1);});
 for(let j=0;j<3;j++)ring(ax,ay,R*(1.6+j*.9),CL[3],tC*.35+j*90,420,1);
 // ② 하늘을 가르는 거대 소용돌이: 4가닥 바람줄기 + 퍼지는 충격 고리 + 깃털/잎
 add(tC,tF+220,(k,p)=>{const g=ez.in(Math.min(1,p.age/tF)),hx=lerp(ax,bx,g),hy=lerp(ay,by,g),tail=Math.max(0,g-.85),f=p.age;
  glow(hx,hy,R*3.4,CL[1],.55);glow(hx,hy,R*1.8,CL[3],.7);glow(hx,hy,R*.8,CL[4],.85);
  // 앞쪽으로 갈수록 넓어지다 둥근 머리로 말려 들어가는 바람줄기 (앞이 평평하게 잘리지 않아요)
  const N=P.thin?16:24,nose=u=>u>.58?Math.sqrt(Math.max(0,1-Math.pow((u-.58)/.42,2))):1,wf=u=>Math.pow(Math.sin(PI*Math.min(1,Math.pow(u,1.25)*.97+.015)),.85);
   // 굵은 바람줄기 두 가닥이 성글게 감아 돌아요: 뒤로 도는 쪽은 옅게, 앞으로 도는 쪽은 또렷하게
   const M=P.thin?26:44,tw=s=>{const sg=[];let q=[],z0=null;for(let i=0;i<=M;i++){const u=i/M,t=tail+(g-tail)*u,amp=R*(.3+1.75*Math.pow(u,1.15))*(1-.2*g)*nose(u),ph=f*.017+s*PI+u*TAU*1.35,z=cos(ph)>0,pt=[lerp(ax,bx,t)+nx*sin(ph)*amp+ux*cos(ph)*amp*.26,lerp(ay,by,t)+ny*sin(ph)*amp+uy*cos(ph)*amp*.26,u];q.push(pt);if(z0!==null&&z!==z0){sg.push([z0,q]);q=[pt];}z0=z;}if(q.length>1)sg.push([z0,q]);return sg;},
    put=(q,fr)=>{if(q.length<2)return;const u0=q[0][2],u1=q[q.length-1][2],w=v=>{const u=lerp(u0,u1,v);return wf(u)*(.45+.55*u);},n=q.length;for(const[m,cc,al]of fr?[[.56,CL[1],.5],[.36,CL[2],.8],[.23,CL[3],.95],[.09,CL[4],1]]:[[.44,CL[1],.34],[.24,CL[2],.42]])rib(q,v=>R*m*w(v)*(n>3?1:.8)+.25,cc,al);},S2=[tw(0),tw(1)];
   for(const sg of S2)for(const[z,q]of sg)if(!z)put(q,false);
   glow(hx-ux*R*.9,hy-uy*R*.9,R*1.5,CL[3],.32);for(const sg of S2)for(const[z,q]of sg)if(z)put(q,true);
  // 둥근 앞머리를 감싸는 바람결
  for(let i=0;i<3;i++){const an=ang+sin(f*.02+i*2.1)*.35,rr=R*(1.05-.24*i)*(1-.25*g);P.ga(.8-.18*i);P.arc(hx-ux*R*.55,hy-uy*R*.55,rr,an-1.05,an+1.05,i?CL[3]:CL[4],1);}P.ga(1);
  for(let i=0;i<3;i++){const t=Math.max(0,g-.08-i*.2);wring(lerp(ax,bx,t),lerp(ay,by,t),R*(2.3-.45*i)*(1-.15*g),f*.013+i*1.9,CL[3],.7-i*.14,1);}
  for(let i=0;i<16;i++){const t=Math.max(0,g-hz(i)*.55),a=(hz(i+3)-.5)*R*3*(.3+g);feather(lerp(ax,bx,t)+nx*a,lerp(ay,by,t)+ny*a,R*(.22+.1*hz(i+5)),ang+(hz(i+9)-.5)*.8,i%3?CL[3]:CL[4],.9);}
  P.ga(1);});
 // ③ 착탄: 거대한 바람 폭발 — 납작한 충격 고리가 겹겹이 퍼지고 소용돌이가 피어올라요
 ring(bx,by,R*3.2,CL[3],tH,580,2);ring(bx,by,R*4.8,CL[2],tH+110,660,1);ring(bx,by,R*6.2,CL[1],tH+230,720,1);
 eRingFlat(bx,by+R*.5,R*5.2,CL[3],tH,780);
 add(tH,1100,(k)=>{const e=ez.out(k),a=cl(1-k*k,0,1);glow(bx,by,R*(1.6+3.6*e),CL[1],.6*a);glow(bx,by,R*(.7+1.4*e),CL[4],.85*a);
  for(let i=0;i<4;i++)wring(bx,by+R*.3,R*(1+i*1.15)*(.4+1.2*e),k*5+i*1.4,i%2?CL[3]:CL[4],a*(1-.12*i),i<2?2:1);
  for(let s=0;s<4;s++){let pa=null;for(let i=0;i<=12;i++){const t=i/12,an=k*7+s*TAU/4+t*3.4,rr=R*(.4+3.4*e)*(.3+.7*t);const q=[bx+cos(an)*rr,by-R*1.6*t*e+sin(an)*rr*.5];if(pa){P.ga(a);P.line(pa[0],pa[1],q[0],q[1],CL[4],1+(t<.5));}pa=q;}}
  for(let i=0;i<12;i++){const an=i/12*TAU+.2,L2=R*(1.6+3*e)*(i%2?.65:1);P.ray(bx,by,an,L2,Math.max(1,R*.11*(1-k)),i%2?CL[3]:CL[4],.9*a);}
  for(let i=0;i<22;i++){const an=hz(i)*TAU+k*3,d=R*(.6+4.2*e)*(.35+.65*hz(i+3));feather(bx+cos(an)*d,by+sin(an)*d*.6-R*1.2*k,R*.2,an+k*5,i%4===0?CL[2]:CL[4],a);}
  P.ga(1);});
 stop1(120,tH+60);setTimeout(()=>{fl0('#e8f6ff');shk();setTimeout(shk,150);setTimeout(shk,320);sparks(bx,by,26,[CL[4],CL[3],CL[2]],340,860,true);embers(bx,by,8,[CL[4],CL[3]],1000);
  F.debris(bx*F.S(),(by+R*.5)*F.S(),{n:9,cols:['#6fae5a','#8fc46a','#5a9a5a'],sp:230,g:240,dur:900,sz:3,up:true,draw:(a,b,s,c2,k,p,ph)=>lf(a,b,R*.36,ph+k*7,[c2,'#cdeba0','#4f8a48'],1-k*k)});},tH);
 return waitS(tH+1100);},
// 칠색조 · 성스러운 불꽃: 무지개빛 불꽃의 새가 날아가 폭발해요
sacredfire(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=480,tF=450,tH=tC+tF,ang=Math.atan2(by-ay,bx-ax),
 RB=['#ff4a2a','#ff9a3c','#ffd45c','#9bea5a','#5ac8ff','#b49bff'],RL=['#ffb08c','#ffd08c','#fff2b8','#dcffb8','#c4ecff','#e0d6ff'],WH='#fff1c4',
 // 불꽃 날개: 어깨에서 뻗은 깃털 불꽃 다섯 장 (sd ±1 오른쪽/왼쪽, fl 퍼덕임)
 wing=(x,y,da,sd,s,fl,al)=>{const fx=cos(da),fy=sin(da),px=-fy*sd,py=fx*sd;for(let j=0;j<5;j++){const q=(j+1)/5,z=sin(q*PI*.8)*.22;plume(x+(px*.6*q+fx*z)*s,y+(py*.6*q+fy*z)*s,da+sd*PI*(.95-.42*q+fl),-sd*.55,s*(.5+.65*q),s*.12,RB[4-j],RL[4-j],al);}};
 vig('#2a0a08',.4,tH+1300,0);
 gather(ax,ay,R*1.7,[RB[1],RB[2],'#ffffff'],tC,22);
 // ① 무지갯빛 불길이 발밑을 빙 둘러 타오르며 몸으로 모여요
 const gy=ay+R*.75;add(0,tC+140,(k,p)=>{const t=p.age,e=ez.out(cl(t/tC,0,1)),a=1-cl((t-tC)/140,0,1);glow(ax,ay,R*(.9+1.5*e),RB[1],.5*e*a);
  const N=P.thin?8:12;for(let i=0;i<N;i++){const an=-PI/2+(i%2?1:-1)*Math.ceil(i/2)/N*TAU,j=Math.floor((cos(an)*.5+.5)*5.99),q=ez.out(cl((t-i*12)/320,0,1));lick(ax+cos(an)*R*(1.45-.4*e),gy+sin(an)*R*.42,-cos(an)*.22,-1,R*(1.5+.7*e+.5*hz(i))*q,R*.22,t,i*1.7,[RB[j],RL[j],WH],a*(sin(an)<0?.75:1));}
  glow(ax,ay,R*(.5+.8*e),WH,.75*e*a);P.ga(e*a*.9);P.disc(ax,ay,Math.max(1,R*.26*e),'#fffbe6');P.ga(1);});
 for(let j=0;j<3;j++)ring(ax,ay,R*(1.6+j*.8),RB[j*2],tC*.4+j*80,420,1);
 // ② 불꽃 혜성: 불꽃 날개를 퍼덕이며 무지개 꼬리를 끌고 날아가요
 const at=g=>[lerp(ax,bx,g),lerp(ay,by,g)-sin(g*PI)*R*1.2];
 add(tC,tF+130,(k,p)=>{const f=p.age,g=ez.in(Math.min(1,f/tF)),out=cl((f-tF)/130,0,1),a=1-out,h=at(g),h2=at(Math.max(0,g-.03)),da=g>.01?Math.atan2(h[1]-h2[1],h[0]-h2[0]):ang,dx=cos(da),dy=sin(da),t0=lerp(Math.max(0,g-.48),g,out*.8),fl=.06*sin(f*.03);
  for(let s=0;s<3;s++){const pts=[];for(let i=0;i<=12;i++){const u=i/12,q=at(lerp(t0,g,u)),w=(sin(f*.018+s*2+u*5)*.42+(s-1)*.5)*R*(1-u);pts.push([q[0]-dy*w,q[1]+dx*w]);}
   rib(pts,u=>(R*.46*Math.pow(u,.8)+.4)*capR(u),RB[s*2],.75*a);rib(pts,u=>(R*.27*Math.pow(u,.8)+.3)*capR(u),RB[s*2+1],.85*a);rib(pts,u=>(R*.1*Math.pow(u,.8)+.25)*capR(u),RL[s*2+1],.8*a);}
  glow(h[0],h[1],R*2.6,RB[1],.55*a);
  wing(h[0]-dx*R*.15,h[1]-dy*R*.15,da,1,R*1.75,fl,a);wing(h[0]-dx*R*.15,h[1]-dy*R*.15,da,-1,R*1.75,fl,a);
  // 꼬리를 따라 피어나는 불티와 불길
  const n=P.thin?5:9;for(let i=0;i<n;i++){const u=((f*.0021+i/n)%1),q=at(lerp(g,t0,u)),w=(hz(i*3)-.5)*R*1.1*(.4+u);lick(q[0]-dy*w,q[1]+dx*w,-dx-dy*(w>0?.5:-.5),-dy+dx*(w>0?.5:-.5),R*(1.1-.5*u),R*.17*(1-u*.5),f,i*2.3,[RB[i%6],RL[i%6]],a*(1-u*.6));}
  glow(h[0],h[1],R*1.5,WH,.9*a);P.ga(.95*a);P.disc(h[0]-dx*R*.1,h[1]-dy*R*.1,Math.max(1,R*.3),'#fffbe6');P.ga(1);});
 // ③ 착탄: 불꽃 날개가 활짝 펼쳐지고, 무지갯빛 불길이 부채처럼 솟아 타올라요
 for(let j=0;j<6;j++)ring(bx,by,R*(1.8+j*.7),RB[j],tH+j*55,540,1);
 eRingFlat(bx,by+R*.8,R*4.4,RB[1],tH,760);
 add(tH,1200,(k,p)=>{const t=p.age,e=ez.out(cl(t/420,0,1)),a=k>.6?(1-k)/.4:1,yb=by+R*.8;glow(bx,by,R*(1.8+2.6*e),RB[1],.6*a);glow(bx,by-R*.3,R*(1+1.4*e),WH,.85*a*(1-k*.7));
  if(t<640){const q=ez.out(cl(t/340,0,1)),al=1-cl((t-260)/380,0,1);wing(bx,by-R*.1,-PI/2,1,R*2.9*q,-.05*q,al);wing(bx,by-R*.1,-PI/2,-1,R*2.9*q,-.05*q,al);}
  const N=P.thin?9:15;for(let i=0;i<3;i++)glow(bx+(i-1)*R*1.3,yb-R*.3,R*1.7,[RB[0],RB[2],RB[4]][i],.4*a*e);
  for(let r=0;r<2;r++)for(let i=0;i<N;i++){if((i%2)!==r)continue;const s=i/(N-1)*2-1,q=ez.out(cl((t-Math.abs(s)*140)/380,0,1))*(1-.35*k),j=Math.floor(i/(N-1)*5.99);lick(bx+s*R*1.9,yb+(r?1:-1)*R*.42*Math.sqrt(1.02-s*s),s*.24,-1,R*(4.1-2.1*s*s)*(.72+.5*hz(i+3))*q,R*(.36-.08*Math.abs(s)),t,i*1.9,[RB[j],RL[j],WH],a*(r?1:.85));}
  for(let i=0;i<(P.thin?4:7);i++){const v=(t*.0014+hz(i+7))%1,s=(hz(i+2)-.5)*2;if(v*700>t)continue;lick(bx+s*R*1.7+sin(v*5+i)*R*.2,yb-R*(1.6+3.2*v),s*.2,-1,R*.95*(1-v*.6),R*.18*(1-v*.5),t,i*3.1,[RB[(i*2+1)%6],RL[(i*2+1)%6]],a*sin(v*PI));}
  for(let i=0;i<(P.thin?8:14);i++){const v=(t*.0011+hz(i))%1,j=i%6;if(v*900>t)continue;P.ga(a*(1-v));const x=bx+(hz(i+5)-.5)*R*4+sin(v*7+i)*R*.25,y=yb-R*(.8+4.4*v),z=v<.5?2:1;P.rect(x,y,z,z,j%2?RB[j]:RL[j]);}P.ga(1);});
 stop1(120,tH+70);setTimeout(()=>{fl0('#fff1d0');shk();setTimeout(shk,150);sparks(bx,by,18,[RB[1],RB[2],'#ffffff',RB[4]],320,820,true);embers(bx,by,10,[RB[1],RB[2],RB[3]],1000);},tH);
 return waitS(tH+1200);},
// 펄기아 · 공간격: 공간이 갈라지며 어둠의 균열에서 충격이 터져요
spacialrend(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=420,tR=260,tH=tC+tR,
 SP=['#12062a','#3a1a7a','#7a4ad8','#c9a6ff','#ffffff'];
 vig('#0a0418',.5,tH+1100,0);
 gather(ax,ay,R*1.5,[SP[3],SP[2],SP[4]],tC,22);
 add(0,tC,(k)=>{const e=ez.in(k);glow(ax,ay,R*(.8+1.4*e),SP[2],.5*e);
  for(let i=0;i<3;i++){const an=-.5+i*.6+k*1.2,L2=R*(1.5+1.2*e);P.ga(e);P.line(ax-cos(an)*L2,ay-sin(an)*L2*.8,ax+cos(an)*L2,ay+sin(an)*L2*.8,SP[4],1);}P.ga(1);});
 // 공간 균열 열림: 긴 마름모꼴 틈
 add(tC-60,tR+1000,(k,p)=>{const t=p.age,op=ez.out(Math.min(1,t/300)),fade=t>tR+520?cl(1-(t-tR-520)/480,0,1):1,a=op*fade,HW=R*3.4*op,HH=R*(.15+.95*op*(t>tR?1:.3)),rot=-.5;
  if(a<=.01)return;const T=(u,v)=>[bx+u*cos(rot)-v*sin(rot),by+u*sin(rot)+v*cos(rot)];
  glow(bx,by,R*(1.6+2.6*op),SP[2],.45*a);
  const lens=(w,h,col,al)=>{const pts=[];for(let i=0;i<=14;i++){const q=i/14,u=(q*2-1)*w,v=Math.sin(q*PI)*h;pts.push(T(u,-v));}for(let i=14;i>=0;i--){const q=i/14,u=(q*2-1)*w,v=Math.sin(q*PI)*h;pts.push(T(u,v));}P.ga(al*a);P.poly(pts,col);P.ga(1);};
  lens(HW*1.06,HH*1.3,SP[3],.95);lens(HW,HH,SP[4],1);lens(HW*.97,HH*.8,SP[0],1);lens(HW*.8,HH*.5,SP[1],1);
  for(let i=0;i<10;i++){const u=(hz(i+2)*2-1)*HW*.8,v=(hz(i+7)-.5)*HH*1.2;const[x,y]=T(u,v);P.ga(a*(.5+.5*sin(t*.02+i)));F.spark4(x,y,i%3===0?2:1,'#ffffff',SP[3]);}P.ga(1);});
 // 균열에서 터져나오는 충격파
 add(tH,820,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.5+3.4*e),SP[2],.6*a);glow(bx,by,R*(.7+1.2*e),SP[4],.8*a);
  for(let i=0;i<10;i++){const an=-.5+(i<5?0:PI)+(i%5-2)*.3,LL=R*(2+4.2*e)*(1-Math.abs(i%5-2)*.18);P.ray(bx,by,an,LL,Math.max(1,R*.12*(1-k)),i%2?SP[3]:SP[4],.9*a);}P.ga(1);});
 ring(bx,by,R*3.4,SP[3],tH,560,2);ring(bx,by,R*5,SP[2],tH+120,650,1);
 setTimeout(()=>{F.hold(150);F.flash('#e8dcff');shk();setTimeout(shk,150);sparks(bx,by,24,[SP[4],SP[3],SP[2]],330,800,true);},tH);
 return waitS(tH+820);},
// 디아루가 · 시간의 포효: 시계 문양이 돌며 시간을 뒤흔드는 강철빛 포효가 쏘아져요
roartime(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=500,tF=360,tH=tC+tF,ang=Math.atan2(by-ay,bx-ax),
 TM=['#0c2a5a','#2f6fd0','#7fc0ff','#d6eeff','#ffffff'],GD='#ffe27a';
 vig('#04122e',.42,tH+1000,0);
 const clock=(x,y,r,al,hand,sq)=>{P.ga(al);P.ring(x,y,Math.max(2,r),TM[2],1,false);P.ring(x,y,Math.max(2,r*.82),TM[3],1,true);for(let i=0;i<12;i++){const an=i/12*TAU,r0=r*(i%3===0?.68:.76),r1=r*.88;P.line(x+cos(an)*r0,y+sin(an)*r0*sq,x+cos(an)*r1,y+sin(an)*r1*sq,i%3===0?GD:TM[3],1);}
  P.line(x,y,x+cos(hand)*r*.62,y+sin(hand)*r*.62*sq,TM[4],1);P.line(x,y,x+cos(hand*.083)*r*.42,y+sin(hand*.083)*r*.42*sq,GD,2);P.ga(1);};
 add(0,tC,(k)=>{const e=ez.out(k);glow(ax,ay,R*(.8+1.6*e),TM[1],.5*e);clock(ax,ay-R*.2,R*(.8+1.6*e),e,k*14,.85);clock(ax,ay-R*.2,R*(.5+.9*e),e*.7,-k*10,.85);});
 gather(ax,ay,R*1.6,[TM[2],TM[3],TM[4]],tC,20);
 // 시간의 포효: 두꺼운 빛줄기 + 줄기를 따라 도는 시계 고리
 add(tC,tF+420,(k,p)=>{const g=ez.out(Math.min(1,p.age/tF)),al=p.age>tF+160?cl(1-(p.age-tF-160)/260,0,1):1,hx=ax+(bx-ax)*g,hy=ay+(by-ay)*g,w=R*(.45+.15*sin(p.age*.03))*al;
  const Lg=Math.hypot(hx-ax,hy-ay)+R*.35*g;
  glow(hx,hy,R*2.2,TM[2],.55*al);
  jet(ax,ay,cos(ang),sin(ang),Lg,w,w*1.25,.12,null,[[2.2,TM[0],.5],[1.85,TM[1],.45],[1.55,TM[1],.8],[1.1,TM[2],.9],[.62,TM[3],.95],[.28,TM[4],1]],al);
  for(let i=0;i<3;i++){const t=((p.age*.0018+i/3)%1)*g,cx2=ax+(bx-ax)*t,cy2=ay+(by-ay)*t;clock(cx2,cy2,R*(.5+.5*t),.9*al,p.age*.02+i,.55);}});
 // 착탄: 시간의 파문
 for(let j=0;j<3;j++)ring(bx,by,R*(2.4+j*1.5),j?TM[2]:TM[4],tH+j*100,600,j?1:2);
 add(tH,900,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.5+3*e),TM[1],.6*a);glow(bx,by,R*(.7+1.3*e),TM[4],.8*a);clock(bx,by,R*(1.2+2.8*e),a*.9,k*16,.8);
  for(let i=0;i<8;i++){const an=i/8*TAU+k,LL=R*(1.8+2.4*e)*(i%2?.65:1);P.ray(bx,by,an,LL,Math.max(1,R*.1*(1-k)),i%2?TM[3]:GD,.85*a);}P.ga(1);});
 stop1(120,tH+60);setTimeout(()=>{fl0('#d6eeff');shk();setTimeout(shk,140);sparks(bx,by,20,[TM[4],TM[3],GD],320,800,true);},tH);
 return waitS(tH+900);},
// 네크로즈마 · 포톤 게이저: 프리즘 결정이 모이고, 하늘의 프리즘 문에서 무지갯빛 기둥이 내리꽂혀 결정이 부서져 퍼져요
photongeyser(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=460,tF=380,tH=tC+tF,
 GX=['#0a0630','#3a1a8c','#7a5cff','#ff9ad8','#ffe27a','#ffffff'],RB=['#ff5a8a','#ffb347','#ffe27a','#7aff9a','#5ae8ff','#8a7aff'],pY=Math.min(R*.9,by*.25);
 const dia=(x,y,s,rot,col)=>{s=Math.max(2,s);const cs=cos(rot),sn=sin(rot),T=(a,b)=>[x+a*cs-b*sn,y+a*sn+b*cs];P.poly([T(s,0),T(0,s*.55),T(-s,0),T(0,-s*.55)],col);};
 // 면이 나뉜 보석(프리즘 결정)
 const gem=(x,y,s,rot,al)=>{s=Math.max(3,s);const cs=cos(rot),sn=sin(rot),T=(a,b)=>[x+a*cs-b*sn,y+a*sn+b*cs],N=T(0,-s),E=T(s*.72,0),S=T(0,s*1.15),W=T(-s*.72,0),C=[x,y-s*.1];
  glow(x,y,s*2.4,GX[2],.4*al);P.ga(al);P.poly([N,E,C],GX[4]);P.poly([E,S,C],GX[3]);P.poly([S,W,C],GX[2]);P.poly([W,N,C],GX[5]);P.line(N[0],N[1],E[0],E[1],GX[0],1);P.line(E[0],E[1],S[0],S[1],GX[0],1);P.line(S[0],S[1],W[0],W[1],GX[0],1);P.line(W[0],W[1],N[0],N[1],GX[0],1);P.ga(1);};
 const ell=(x,y,rx,ry,col,th,al,ph)=>{P.ga(al);let pa=null;for(let i=0;i<=24;i++){const an=i/24*TAU+ph,q=[x+cos(an)*rx,y+sin(an)*ry];if(pa)P.line(pa[0],pa[1],q[0],q[1],col,th);pa=q;}P.ga(1);};
 vig('#07031c',.5,tH+1000,0);
 gather(ax,ay,R*1.6,[GX[2],GX[3],GX[5]],tC,18);
 // ① 모으기: 프리즘 결정이 회전하며 커지고, 빛 조각이 나선을 그리며 빨려 들어와요
 add(0,tC,(k,p)=>{const t=p.age,e=ez.in(k),o=ez.out(Math.min(1,t/260));glow(ax,ay,R*(.8+1.4*e),GX[2],.5*e);
  for(let i=0;i<8;i++){const an=i/8*TAU+k*6,d=R*(2.1-1.7*e);P.ga(.5+.5*e);dia(ax+cos(an)*d,ay+sin(an)*d*.8,R*.22,an+PI/2,RB[(i+Math.floor(t*.01))%6]);}
  P.ga(1);gem(ax,ay,R*(.2+.55*e)*o,t*.004,o);});
 // ② 하늘에 프리즘 문이 열리고, 무지갯빛 빛기둥이 문 속에서 번져 나와 내리꽂혀요
 const arc=(x,y,rx,ry,col,th,al,a0,a1)=>{P.ga(al);let pa=null;for(let i=0;i<=14;i++){const an=a0+i/14*(a1-a0),q=[x+cos(an)*rx,y+sin(an)*ry];if(pa)P.line(pa[0],pa[1],q[0],q[1],col,th);pa=q;}P.ga(1);};
 const sm=v=>{v=cl(v,0,1);return v*v*(3-2*v);};
 add(tC-80,tF+500,(k,p)=>{const t=p.age,op=ez.out(Math.min(1,t/260)),dn=ez.in(cl((t-160)/(tF-80),0,1)),al=t>tF+260?cl(1-(t-tF-260)/260,0,1):1,W=R*(1.0+.12*sin(t*.03)),bot=Math.max(pY+4,by*dn),hu=Math.floor(t*.012),rx=R*(1.7+.5*op),ry=R*(.55+.15*op);
  glow(bx,pY,R*(2+3*op),GX[2],.5*op*al);
  // 문의 뒤쪽 테두리 (기둥보다 먼저)
  arc(bx,pY,rx,ry,GX[3],2,.9*op*al,PI,TAU);arc(bx,pY,rx*.7,ry*.7,GX[5],1,.7*op*al,PI,TAU);
  if(dn>0){const n=12,top=pY,H=bot-top,wT=W*.55,wB=W*1.35,wid=q=>wT+(wB-wT)*q+sin(q*7+t*.01)*W*.1,
    hd=q=>(dn<1&&q>.8)?Math.sqrt(Math.max(0,1-Math.pow((q-.8)/.2,2))):1;
   for(let g=1;g<=3;g++)glow(bx,top+H*g/4,R*(1.5+.4*g),GX[2],.22*al);
   // 부드럽게 겹쳐진 바깥 빛무리 + 흐르는 무지갯빛 띠 (위쪽은 문 속에서 서서히 번져 나와요)
   for(let i=0;i<n;i++){const q0=i/n,q1=(i+1)/n,qm=(q0+q1)/2,fa=sm(qm/.45)*al,y0=top+H*q0,y1=top+H*q1+1,w0=wid(q0)*hd(q0),w1=wid(q1)*hd(q1);
    if(fa<=.01)continue;P.ga(.28*fa);P.poly([[bx-w0*1.45,y0],[bx+w0*1.45,y0],[bx+w1*1.45,y1],[bx-w1*1.45,y1]],GX[2]);
    for(let j=0;j<7;j++){const f0=j/7*2-1,f1=(j+1)/7*2-1;P.ga(.82*fa);P.poly([[bx+f0*w0,y0],[bx+f1*w0,y0],[bx+f1*w1,y1],[bx+f0*w1,y1]],RB[(j+hu)%6]);}
    P.ga(.95*fa);P.poly([[bx-w0*.3,y0],[bx+w0*.3,y0],[bx+w1*.3,y1],[bx-w1*.3,y1]],GX[5]);}
   P.ga(1);
   // 기둥을 감는 세 갈래 빛 나선과 반짝이는 결정
   for(let s=0;s<3;s++)for(let i=0;i<=14;i++){const q=i/14,y=top+H*q;if(q>.97&&dn<1)continue;const x=bx+sin(q*8+t*.012+s*TAU/3)*wid(q)*1.25;P.ga(al*sm(q/.4)*.9);P.rect(x,y,2,2,RB[(s*2+i+hu)%6]);if(i%5===2)dia(x,y,R*.16,sin(q*8+t*.012+s*TAU/3)*1.2,GX[5]);}
   for(let i=0;i<10;i++){const ph=((t*.0013+hz(i)*2)%1),x=bx+(hz(i+4)-.5)*W*3,y=top+H*ph;P.ga(al*sm(ph/.4)*.9);F.spark4(x,y,i%4===0?2:1,i%2?GX[4]:GX[3],'#ffffff');}
   P.ga(1);glow(bx,bot,R*(1.2+.8*dn),GX[5],.7*dn*al);ell(bx,bot,R*(1.2+1.4*dn),R*(.4+.4*dn),GX[3],2,.8*al,0);}
  // 문 속 빛무리 + 문의 앞쪽 테두리 (기둥 위에 겹쳐 기둥이 문 속에서 나오는 것처럼)
  glow(bx,pY,R*(1.2+.8*op),GX[5],.55*op*al);glow(bx,pY,R*(.8+.5*op),RB[(hu)%6],.35*op*al);
  arc(bx,pY,rx,ry,GX[3],2,.95*op*al,0,PI);arc(bx,pY,rx*.7,ry*.7,GX[5],1,.8*op*al,0,PI);
  for(let i=0;i<10;i++){const an=i/10*TAU+t*.004;P.ga(op*al);dia(bx+cos(an)*rx,pY+sin(an)*ry,R*.18*op,an+PI/2,RB[(i+hu)%6]);}
  P.ga(1);});
 // ③ 착탄: 프리즘이 부서져 무지갯빛 결정이 사방으로 튀고, 마름모 충격파가 번져요
 add(tH,900,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.6+3.4*e),GX[2],.6*a);glow(bx,by,R*(.8+1.6*e),GX[5],.85*a);
  for(let i=0;i<14;i++){const an=i/14*TAU+.15,LL=R*(2+3.4*e)*(i%2?.65:1);P.ray(bx,by,an,LL,Math.max(1,R*.12*(1-k)),RB[i%6],.9*a);}
  for(let j=0;j<2;j++){const d=R*(.7+(4-j*1.2)*e),V=[[bx,by-d*.8],[bx+d,by],[bx,by+d*.8],[bx-d,by]];P.ga(a);for(let i=0;i<4;i++){const u=V[i],v=V[(i+1)%4];P.line(u[0],u[1],v[0],v[1],j?GX[3]:GX[5],j?1:2);}}
  for(let i=0;i<14;i++){const an=hz(i)*TAU,sp=R*(1.5+3.4*hz(i+3)),x=bx+cos(an)*sp*e,y=by+sin(an)*sp*e*.7-R*(1.6*hz(i+6))*Math.sin(Math.min(1,k*1.6)*PI)+R*1.6*k*k;P.ga(a);dia(x,y,R*(.18+.16*hz(i+9)),an+k*6,RB[i%6]);}
  P.ga(a);gem(bx,by,R*(.8+.9*e)*(1-k*.6),k*2,a);flare(bx,by,R*(1+2*e),GX[5],a,k*2);P.ga(1);});
 eRingFlat(bx,by+R*.5,R*4,GX[3],tH,620);eRingFlat(bx,by+R*.5,R*6,RB[4],tH+120,720);
 for(let j=0;j<3;j++)ring(bx,by,R*(2.6+j*1.5),[GX[3],GX[4],GX[2]][j],tH+j*90,600,j?1:2);
 setTimeout(()=>{F.hold(160);F.flash('#f2e8ff');shk();setTimeout(shk,150);sparks(bx,by,26,[GX[5],GX[4],GX[3],GX[2]],340,820,true);},tH);
 return waitS(tH+900);},
// 솔가레오 · 메테오 드라이브(선스틸 스트라이크): 태양이 떠올라 불꽃이 일렁이고, 솔가레오 본체가 불타는 혜성이 되어 꿰뚫어요
// 솔가레오 · 메테오 드라이브(선스틸 스트라이크) v2 — 실버디(멀티어택)처럼 "진짜 몸 그림"이 직접 날아가요
// 태양이 떠올라 솔가레오 뒤에서 이글거림 → 몸을 뒤로 당김 → 불꽃 혜성이 되어 가속 돌진(잔상·불꽃 꼬리·속도선) → 쾅! → 튕겨 돌아옴
// 몸 그림은 캔버스에 다시 그리지 않고 원본 <img>를 복제해 CSS 변환으로 움직여서, 확대·회전해도 도트가 깨지지 않아요
sunsteel(c){const m=mk(c),{S,R}=m,Z=R*1.5;
 let img=null;try{let ba=0;c.fromEl.querySelectorAll('img').forEach(n=>{const r=zRect(n),a=r.width*r.height;if(a>ba&&r.width>8&&r.height>8){ba=a;img=n;}});}catch(e){}
 if(!img||!img.animate||!document.body)return FX.sunsteelLegacy(c);
 const lite=(()=>{try{return typeof skLite==='function'&&!!skLite();}catch(e){return false;}})(),
 SU=['#4a0c00','#c8300a','#ff7a2e','#ffc23a','#fff3b0','#ffffff'],FC=[SU[1],SU[2],SU[3],SU[4]],
 sr=zRect(img),Rp=Math.max(sr.width,sr.height)/2,hh=Math.max(10,sr.height/S/2),Zb=Math.max(Z,hh*.55),
 c0x=(sr.left+sr.width/2)/S,c0y=(sr.top+sr.height/2)/S,bx=m.bx,by=m.by,
 dx=bx-c0x,dy=by-c0y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx),
 tA=c.nocharge?30:480,tP=150,tD=210,tL=tA+tP,tH=tL+tD,tK=140,tR=560,Dt=tH+tK+tR,
 cin=k=>k*k*k,cou=k=>1-Math.pow(1-k,3),cio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,
 P0x=c0x-ux*hh*.6,P0y=c0y-uy*hh*.6,stp=Math.min(hh*.6,L*.35),P1x=bx-ux*stp,P1y=by-uy*stp,
 TL=Math.max(-.45,Math.min(.45,Math.atan2(Math.sin(ang),Math.abs(Math.cos(ang)))*.35*(Math.cos(ang)>=0?1:-1)))*180/PI,
 g1=Math.max(3,Rp*.08),g2=Math.max(6,Rp*.22),
 TRO=['#7a1a05','#a82a0a','#d44a14','#ff6a22','#ff8a2e','#ffa83a','#ffc23a','#ffd96a'],TRI=['#c8300a','#e0501a','#ff7a2e','#ff9a3a','#ffb84a','#ffd45c','#ffe890','#fff3b0'];
 let flip=false;try{const t=getComputedStyle(img).transform;flip=!!t&&t!=='none'&&new DOMMatrix(t).a<0;}catch(e){}
 // 시간 t(ms)에 따른 몸의 위치·크기·기울기·불꽃 세기
 const pos=t=>{
  if(t<tA){const e=cou(cl(t/tA,0,1));return[c0x+Math.sin(t*.11)*.35*e,c0y-hh*.08*e+Math.sin(t*.07)*.3*e,1+.05*e,0,.2+.55*e];}
  if(t<tL){const e=cio((t-tA)/tP);return[lerp(c0x,P0x,e),lerp(c0y-hh*.08,P0y,e),lerp(1.05,.88,e),-TL*.6*e,lerp(.75,.95,e)];}
  if(t<tH){const q=cin((t-tL)/tD);return[lerp(P0x,P1x,q),lerp(P0y,P1y,q),lerp(.88,1.28,q),lerp(-TL*.6,TL,Math.min(1,q*2)),1];}
  if(t<tH+tK){const j=(t-tH)/tK,sk=Math.sin(j*14)*(1-j);return[P1x+ux*hh*.1*sk+nx*hh*.04*sk,P1y+uy*hh*.1*sk+ny*hh*.04*sk,1.28+.06*(1-j),TL,1-.3*j];}
  if(t<Dt){const e=cou((t-tH-tK)/tR);return[lerp(P1x,c0x,e),lerp(P1y,c0y,e),lerp(1.28,1,e),TL*(1-e),lerp(.7,0,e)];}
  return[c0x,c0y,1,0,0];};
 // 복제 이미지(잔상 3장 + 본체). 본체는 캔버스 위(163)에 두어 태양·꼬리가 몸 뒤로 자연스럽게 깔려요
 const pv=img.style.visibility,els=[];let done=false;
 const mkc=(op,ghost)=>{const e=img.cloneNode(false);['class','id','onerror','loading'].forEach(a=>e.removeAttribute(a));
  e.style.cssText=`position:fixed;left:${sr.left}px;top:${sr.top}px;width:${sr.width}px;height:${sr.height}px;z-index:163;pointer-events:none;margin:0;object-fit:contain;image-rendering:pixelated;opacity:${op};will-change:transform${ghost||lite?'':',filter'}${ghost?';filter:'+(lite?'brightness(1.8) sepia(1) saturate(4)':'brightness(1.9) sepia(1) saturate(5) hue-rotate(-18deg)'):''}`;
  document.body.appendChild(e);els.push(e);return e;};
 const NG=lite?1:3,ghosts=[];for(let i=0;i<NG;i++)ghosts.push(mkc(0,true));
 const main=mkc(1,false);
 const clean=()=>{if(done)return;done=true;els.forEach(e=>{try{e.remove();}catch(_){}});try{img.style.visibility=pv;}catch(_){}};
 try{img.style.visibility='hidden';}catch(e){}
 window.setTimeout(clean,Dt+900);
 const tfm=(x,y,s,r)=>`translate(${((x-c0x)*S).toFixed(1)}px,${((y-c0y)*S).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${s.toFixed(3)})${flip?' scaleX(-1)':''}`;
 let lastAK=-1,zUp=false;
 const aura=a=>a<=.03?'none':(lite?`brightness(${(1+.45*a).toFixed(2)})`:`drop-shadow(0 0 ${(g1*a).toFixed(1)}px ${SU[3]}) drop-shadow(0 0 ${(g2*a).toFixed(1)}px ${SU[2]}) brightness(${(1+.5*a).toFixed(2)})`);
 vig('#2a0600',.6,tH+1300,0);
 if(!c.nocharge){gather(c0x,c0y,hh*1.5,[SU[2],SU[3],SU[4]],tA,26);setTimeout(()=>embers(c0x,c0y,22,[SU[3],SU[2],SU[4]],1100),160);}
 // ⓪ 몸 그림 움직임(DOM): 한 프레임마다 캔버스 효과와 같은 시계로 갱신해서 꼬리와 몸이 정확히 맞아요
 add(0,Dt,(k)=>{
  if(done)return;
  const t=k*Dt,[x,y,s,r,au]=pos(t);
  main.style.transform=tfm(x,y,s,r);
  const ak=Math.round(au*10);if(ak!==lastAK){lastAK=ak;main.style.filter=aura(ak/10);}
  if(!zUp&&t>=tH){zUp=true;els.forEach(e=>{e.style.zIndex=161;});} // 타격 순간부터는 폭발이 몸 위로 덮이게
  for(let i=0;i<NG;i++){const g=ghosts[i],on=t>=tL+25&&t<tH+tK*.7;
   if(!on){if(g.style.opacity!=='0')g.style.opacity='0';continue;}
   const q=pos(Math.max(tL,t-(i+1)*42)),fo=t>tH?Math.max(0,1-(t-tH)/(tK*.7)):1;
   g.style.transform=tfm(q[0],q[1],q[2],q[3]);g.style.opacity=((lite?.4:[.5,.34,.2][i])*fo).toFixed(2);}
  if(k>=.985)clean();
 });
 // ① 태양이 몸 뒤에서 떠올라 불꽃 코로나가 이글거려요 (몸이 위에 있어서 태양이 뒤에 깔려요)
 add(0,tL+170,(k,p)=>{const t=k*(tL+170),f=fn(p),e=cou(cl(t/tA,0,1)),al=t>tL?Math.max(0,1-(t-tL)/170):1,
  sx=c0x,sy=c0y-hh*.1,SRm=hh*1.15,sr2=SRm*(.25+.75*e);
  glow(sx,sy,SRm*2.8*(.5+.5*e),SU[1],.5*e*al);glow(sx,sy,sr2*2.2,SU[2],.55*e*al);
  const nr=lite?10:14,nb=lite?6:10,na=lite?7:9;
  for(let i=0;i<nr;i++){const a=i/nr*TAU+t*.0016,l=sr2*(1.6+.5*sin(i*3+f*.4));P.ray(sx,sy,a,l,Math.max(1,hh*.05),i%2?SU[3]:SU[4],.6*e*al);}
  for(let i=0;i<nb;i++){const a=i/nb*TAU+t*.0014;SX.blob(sx+cos(a)*sr2*1.02,sy+sin(a)*sr2*1.02,sr2*.3,t*.008+i,.6*e*al,FC,na);}
  P.ga(.85*e*al);P.disc(sx,sy,sr2,SU[2]);P.disc(sx,sy,sr2*.84,SU[3]);P.disc(sx,sy,sr2*.58,SU[4]);P.disc(sx,sy,sr2*.32,SU[5]);P.ga(1);
  rgA(e*al,sx,sy,sr2*1.28,Math.max(2,hh*.08),SU[4],.75,1);
  SX.loop(sx,c0y+hh*.75,hh*(1.1+.3*e),hh*(.35+.1*e),0,hh*.05,SU[3],.8*e*al);});
 // ② 돌진: 몸 뒤로 한 줄기로 이어진 불꽃 꼬리, 쏟아지는 속도선, 몸을 감싸는 충격 고리와 불꽃
 {const T0=tL-30,DU=tD+tK+300;
 add(T0,DU,(k,p)=>{const t=T0+k*DU,f=fn(p);if(t<tL)return;
  const q=cin(cl((t-tL)/tD,0,1)),fade=t>tH?Math.max(0,1-(t-tH)/150):1,al=cl((t-tL)/50,0,1)*fade;if(al<=0)return;
  const lenF=.7*(t>tH?Math.max(0,1-(t-tH)/150):1),[hx,hy]=pos(Math.min(t,tH));
  // 속도선: 몸보다 빨리 뒤로 흘러가는 가늘고 긴 띠
  const NS=lite?9:18;
  for(let i=0;i<NS;i++){const o=(hz(i)-.5)*hh*3.4,s0=(hz(i+3)+(t-tL)*.004)%1,ln=Zb*(3+8*hz(i+7)),cx=hx-ux*Zb*(.8+10*s0)+nx*o,cy=hy-uy*Zb*(.8+10*s0)+ny*o;
   SX.band([[cx-ux*ln,cy-uy*ln],[cx-ux*ln*.5,cy-uy*ln*.5],[cx,cy]],u=>.2+.5*u,i%3?SU[3]:SU[5],.5*al);}
  // 불꽃 꼬리: 꼬리→머리 순서의 한 줄 경로(끊김 없는 띠), 꼬리로 갈수록 일렁여요
  const NT=lite?16:22,pts=[];for(let i=0;i<=NT;i++){const u=i/NT,qq=Math.max(0,q-(1-u)*lenF),w=sin((1-u)*7+f*.7)*Zb*.12*(1-u);pts.push([lerp(P0x,P1x,qq)+nx*w,lerp(P0y,P1y,qq)+ny*w]);}
  pts[NT]=[hx,hy];
  // 꼬리: 각진 띠 대신 부드러운 빛 번짐을 촘촘히 이어서, 머리는 밝고 꼬리 끝은 어둡게 사라지는 그라데이션
  P.blend('lighter');
  for(let i=0;i<=NT;i++){const u=i/NT,uu=Math.pow(u,.8),ci=Math.min(7,(u*8)|0),r=Zb*(.3+1.0*uu),aa=al*(.06+.5*Math.pow(u,.9));
   P.halo(pts[i][0],pts[i][1],r*1.5,TRO[ci],aa);P.halo(pts[i][0],pts[i][1],r*.75,TRI[ci],aa*.9);}
  P.blend();
  // 몸 둘레의 충격 고리(속도감)
  for(let j=0;j<4;j++){const qq=Math.max(0,q-.05-j*.065);if(q<=.05&&j>0)continue;
   SX.loop(lerp(P0x,P1x,qq),lerp(P0y,P1y,qq),Zb*.3,Zb*(1.3-j*.14),ang,Zb*.06,j%2?SU[3]:SU[5],(1-j*.2)*al);}
  // 몸을 감싸는 불꽃 테두리(몸 뒤로 번져서 가장자리만 이글거려요)
  for(let i=0;i<(lite?4:8);i++){const a=i/8*TAU+f*.5,rr=hh*(.55+.12*sin(f*.4+i*2));SX.blob(hx+cos(a)*rr*.8,hy+sin(a)*rr,hh*.38,f*.7+i,.6*al,FC,9);}
  glow(hx,hy,hh*2.1,SU[2],.5*al);glow(hx,hy,hh*1.1,SU[4],.4*al);});}
 // ③ 출발과 착탄 순간: 출발 고리, 그리고 불덩이가 겹겹이 부풀며 터지고 휘어지는 강철 베기·불기둥·불티
 ring(c0x,c0y,hh*1.7,SU[5],tL,360,2);ring(c0x,c0y,hh*2.4,SU[3],tL+60,420,1);eRingFlat(c0x,c0y+hh*.8,hh*3.2,SU[3],tL,520);
 setTimeout(()=>{shk();sparks(c0x,c0y,14,[SU[5],SU[4],SU[3]],260,520,true);},tL);
 add(tH,1250,(k)=>{const e=ez.out(k),e2=ez.out(Math.min(1,k*2.2)),a=k>.55?(1-k)/.45:1;
  glow(bx,by,Z*(3+5*e),SU[1],.55*a);glow(bx,by,Z*(1.8+3.2*e),SU[2],.8*a);glow(bx,by,Z*(.9+1.9*e),SU[4],.95*a);
  SX.blob(bx,by,Z*(.9+2.4*e2),k*8,a,FC,lite?20:26);
  const nb1=lite?4:6,nb2=lite?5:7,bd=lite?9:12;
  for(let i=0;i<nb1;i++){const an=i/nb1*TAU+.4,d=Z*(.8+2.2*e2);SX.blob(bx+cos(an)*d,by+sin(an)*d*.75-Z*.3*e,Z*(.55+1.1*e2)*(1-k*.3),k*9+i,.85*a,FC,bd);}
  for(let i=0;i<nb2;i++){const h=Z*(.4+i*.62)*e2,rr=Z*(1.05-.08*i)*(1-k*.5);SX.blob(bx+sin(i*2+k*8)*Z*.2,by+Z*.5-h,rr,k*10+i,.8*a*(k>.7?(1-k)/.3:1),FC,lite?8:10);}
  [[0,-.2,1.3],[.07,.6,1.05],[.14,1.3,.8]].forEach(([dl,a0,mul],j)=>{const q=Math.max(0,Math.min(1,(k-dl)*3.4));if(q<=0)return;SX.slash(bx,by,Z*(1.5+1.8*mul)*q,ang+a0-1.2+j*.2,ang+a0+1.3+j*.2,Z*.55*mul*(1-k*.7),[[1.6,SU[3],.55],[1,'#b9c3d9',1],[.45,SU[5],1]],a);});
  P.ga(.9*a);P.disc(bx,by,Math.max(1,Z*(.4+1.3*(1-k))*e2),SU[5]);P.ga(1);
  SX.arcs(bx,by,lite?10:15,Z*5,k,[SU[5],SU[4],SU[3],SU[2]],Z*.12,.95*a);
  flare(bx,by,Z*(1+2.4*e),SU[4],a*.8,k*2);});
 eRingFlat(bx,by+Z*.5,Z*3.8,SU[3],tH,640);eRingFlat(bx,by+Z*.5,Z*6,SU[2],tH+110,760);eRingFlat(bx,by+Z*.5,Z*8.4,SU[1],tH+240,900);
 for(let j=0;j<4;j++)ring(bx,by,Z*(2+j*1.3),[SU[5],SU[3],SU[2],SU[1]][j],tH+j*70,640,j<2?2:1);
 setTimeout(()=>{F.hold(220);F.flash('#fff0c0');shk();setTimeout(shk,120);setTimeout(shk,260);sparks(bx,by,36,[SU[5],SU[4],SU[3],SU[2]],420,900,true);embers(bx,by,26,[SU[3],SU[2],SU[4]],1200);},tH);
 return waitS(tH+1250);},
// (보관용) 예전 방식: 몸 그림을 못 구할 때만 쓰는 예비 연출
sunsteelLegacy(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,Z=R*1.5,tA=c.nocharge?40:700,tD=360,tH=tA+tD,
 SU=['#4a0c00','#c8300a','#ff7a2e','#ffc23a','#fff3b0','#ffffff'],FC=[SU[1],SU[2],SU[3],SU[4]],
 dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx);
 vig('#2a0600',.6,tH+1300,0);
 // 창 대신 솔가레오 본체가 불타는 혜성이 되어 날아가요(메테오 드라이브): 공격하는 솔가레오 그림을 그대로 떠서 쓰고, 그림을 못 구하면 예전처럼 창이 날아가요
 const BODY=(()=>{try{const im=c.fromEl&&(c.fromEl.querySelector('.sp img')||c.fromEl.querySelector('img'));if(!im||!im.complete||!im.naturalWidth)return null;let hh=Z*5.2;try{const rr=spriteRect(c.fromEl);if(rr&&rr.height>8)hh=rr.height/m.S*1.1;}catch(e){}const H=Math.max(14,Math.round(hh)),W=Math.max(8,Math.round(H*im.naturalWidth/im.naturalHeight)),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,W,H);return cv;}catch(e){return null;}})(),
 body=(x,y,rot,sc,al)=>{if(!BODY)return false;const cs=Math.cos(rot),tl=Math.atan2(Math.sin(rot),Math.abs(cs))*.35*(cs>=0?1:-1);P.blit(BODY,x,y,{rot:Math.max(-.45,Math.min(.45,tl)),sc,ox:BODY.width/2,oy:BODY.height/2,a:al});return true;};
 if(BODY&&c.fromEl){window.setTimeout(()=>{try{c.fromEl.style.opacity='0';}catch(e){}},tA);window.setTimeout(()=>{try{c.fromEl.style.opacity='';}catch(e){}},tH+380);}
 if(!c.nocharge){gather(ax,ay,Z*2.2,[SU[2],SU[3],SU[4]],tA,26);setTimeout(()=>embers(ax,ay,22,[SU[3],SU[2],SU[4]],1100),160);}
 // ① 태양이 떠올라 불꽃 코로나가 일렁이고, 강철 창이 모습을 드러내요
 add(0,tA+140,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/tA)),al=t>tA?Math.max(0,1-(t-tA)/140):1,sr=Z*(.35+1.3*e),f=fn(p);
  glow(ax,ay,Z*(2.6+2.6*e),SU[1],.5*e*al);glow(ax,ay,sr*2.4,SU[2],.55*e*al);
  for(let i=0;i<16;i++){const a=i/16*TAU+t*.0016,l=sr*(1.7+.5*sin(i*3+f*.4));P.ray(ax,ay,a,l,Math.max(1,Z*.05),i%2?SU[3]:SU[4],.55*e*al);}
  for(let i=0;i<10;i++){const a=i/10*TAU+t*.0014;SX.blob(ax+cos(a)*sr*1.02,ay+sin(a)*sr*1.02,sr*.34,t*.008+i,.6*e*al,FC,10);}
  P.ga(.7*e*al);P.disc(ax,ay,sr,SU[2]);P.disc(ax,ay,sr*.84,SU[3]);P.disc(ax,ay,sr*.58,SU[4]);P.disc(ax,ay,sr*.32,SU[5]);P.ga(1);
  rgA(e*al,ax,ay,sr*1.28,Math.max(2,Z*.08),SU[4],.75,1);
  SX.loop(ax,ay+Z*.6,Z*(1.7+.5*e),Z*(.55+.15*e),0,Z*.05,SU[3],.8*e*al);
  const lx=ax+ux*Z*.4,ly=ay+uy*Z*.4;glow(lx,ly,Z*2*e,SU[3],.4*e*al);if(!BODY)lanceArt(lx,ly,ang,Z*(.1+1.45*e),e*al,e>.7);});
 // ② 돌진: 한 줄기 불꽃 꼬리(끊김 없는 띠)와 속도선, 충격 고리, 선스틸 창을 앞세운 혜성
 add(tA,tD+130,(k,p)=>{const f=fn(p),q=ez.in(Math.min(1,k*1.12)),hx=ax+dx*q,hy=ay+dy*q,al=k>.88?Math.max(0,(1-k)/.12):1,r=Z*.95;
  for(let i=0;i<14;i++){const o=(hz(i)-.5)*Z*6,s0=hz(i+3),ln=Z*(3+6*hz(i+7)),cx=hx-ux*Z*(1+9*s0)+nx*o,cy=hy-uy*Z*(1+9*s0)+ny*o;SX.band([[cx-ux*ln,cy-uy*ln],[cx-ux*ln*.5,cy-uy*ln*.5],[cx,cy]],u=>.25+.55*u,i%3?SU[3]:SU[5],.5*al);}
  const N=30,pts=[];for(let i=0;i<=N;i++){const t=1-i/N,qq=Math.max(0,q-t*.55),w=sin(t*7+f*.7)*Z*.12*t;pts.push([ax+dx*qq+nx*w,ay+dy*qq+ny*w]);}
  SX.beam(pts,Z*1.1,[[1.5,SU[1],.5],[1.15,SU[2],.75],[.8,SU[3],.9],[.45,SU[4],1],[.2,SU[5],1]],al,false);
  for(let i=0;i<7;i++){const t=(i+.5)/7*.85,qq=Math.max(0,q-t*.55);SX.blob(ax+dx*qq+nx*sin(i*2+f*.5)*Z*.25,ay+dy*qq+ny*sin(i*2+f*.5)*Z*.25-Z*.1,Z*(.7-t*.5),f*.6+i,.8*al,FC,12);}
  for(let j=0;j<4;j++){const qq=q-.05-j*.065;if(qq<0)continue;SX.loop(ax+dx*qq,ay+dy*qq,Z*.3,Z*(1.3-j*.14),ang,Z*.06,j%2?SU[3]:SU[5],(1-j*.2)*al);}
  glow(hx,hy,r*3.8,SU[2],.6*al);glow(hx,hy,r*2.1,SU[4],.75*al);SX.blob(hx,hy,r*1.1,f*.7,al,FC,22);
  P.ga(al);P.disc(hx,hy,r*.9,SU[2]);P.disc(hx,hy,r*.68,SU[3]);P.disc(hx,hy,r*.42,SU[5]);P.ga(1);
  if(!body(hx,hy,ang,1,al))lanceArt(hx,hy,ang,Z*2.5,al,true);});
 // ③ 착탄: 불덩이가 겹겹이 부풀며 터지고, 휘어지는 강철 베기, 솟구치는 불기둥, 곡선으로 흩날리는 불티
 add(tH,1250,(k)=>{const e=ez.out(k),e2=ez.out(Math.min(1,k*2.2)),a=k>.55?(1-k)/.45:1;
  glow(bx,by,Z*(3+5*e),SU[1],.55*a);glow(bx,by,Z*(1.8+3.2*e),SU[2],.8*a);glow(bx,by,Z*(.9+1.9*e),SU[4],.95*a);
  SX.blob(bx,by,Z*(.9+2.4*e2),k*8,a,FC,34);
  for(let i=0;i<7;i++){const an=i/7*TAU+.4,d=Z*(.8+2.2*e2);SX.blob(bx+cos(an)*d,by+sin(an)*d*.75-Z*.3*e,Z*(.55+1.1*e2)*(1-k*.3),k*9+i,.85*a,FC,16);}
  for(let i=0;i<8;i++){const h=Z*(.4+i*.62)*e2,rr=Z*(1.05-.08*i)*(1-k*.5);SX.blob(bx+sin(i*2+k*8)*Z*.2,by+Z*.5-h,rr,k*10+i,.8*a*(k>.7?(1-k)/.3:1),FC,12);}
  const sp=ez.out(Math.min(1,k*3.2));[[0,-.2,1.3],[.07,.6,1.05],[.14,1.3,.8]].forEach(([dl,a0,mul],j)=>{const q=Math.max(0,Math.min(1,(k-dl)*3.4));if(q<=0)return;SX.slash(bx,by,Z*(1.5+1.8*mul)*q,ang+a0-1.2+j*.2,ang+a0+1.3+j*.2,Z*.55*mul*(1-k*.7),[[1.6,SU[3],.55],[1,'#b9c3d9',1],[.45,SU[5],1]],a);});
  P.ga(.9*a);P.disc(bx,by,Math.max(1,Z*(.4+1.3*(1-k))*e2),SU[5]);P.ga(1);
  SX.arcs(bx,by,18,Z*5,k,[SU[5],SU[4],SU[3],SU[2]],Z*.12,.95*a);
  {const aa=a*(k<.6?1:Math.max(0,(.9-k)/.3));if(!body(bx,by,ang,1-k*.25,aa))lanceArt(bx,by,ang,Z*2.5*(1-k*.5),aa,true);}
  flare(bx,by,Z*(1+2.4*e),SU[4],a*.8,k*2);});
 eRingFlat(bx,by+Z*.5,Z*3.8,SU[3],tH,640);eRingFlat(bx,by+Z*.5,Z*6,SU[2],tH+110,760);eRingFlat(bx,by+Z*.5,Z*8.4,SU[1],tH+240,900);
 for(let j=0;j<4;j++)ring(bx,by,Z*(2+j*1.3),[SU[5],SU[3],SU[2],SU[1]][j],tH+j*70,640,j<2?2:1);
 setTimeout(()=>{F.hold(220);F.flash('#fff0c0');shk();setTimeout(shk,120);setTimeout(shk,260);sparks(bx,by,36,[SU[5],SU[4],SU[3],SU[2]],420,900,true);embers(bx,by,26,[SU[3],SU[2],SU[4]],1200);},tH);
 return waitS(tH+1250);},
// 루나아라 · 문게이스트 빔: 별빛 하늘에 달이 뜨고, 영혼이 휘감긴 보랏빛 광선이 한 줄기로 상대를 덮쳐요
moongeist(c){const m=mk(c,2.36),{S,ax,ay,bx,by,R,sc}=m,tA=c.nocharge?40:700,tI=tA+200,tE=tI+560,gy=by+R*.783,ag=ay+R*.783,X=1+.08*(sc-1),my=ay-R*1.5,dx=bx-ax,dy=by-my,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,W=R*.54,
 VI='#b79cf4',DV='#7a5cc8',LV='#e8dcff',GD='#ffe9b0',CR='#fff6d8',MN=['#efe2ff','#ffffff','#b79cf4'],
 star=(x,y,t,i,a)=>{const v=.5+.5*sin(t*.006+i*2.1);P.ga(a*(.35+.65*v));if(i%3===0)F.spark4(x,y,i%6?1:2,'#ffffff',LV);else P.rect(x,y,1,1,i%2?GD:'#ffffff');P.ga(1);},
 // 달빛 줄기: 달 앞에서 가늘게 시작해 굵어지고, 날아가는 동안에는 앞이 화살처럼 뾰족해요
 beam=(Lg,w,tip,col,al)=>{const n=P.thin?14:22,pts=[];for(let i=0;i<=n;i++){const u=i/n*Lg;pts.push([sx+ux*u,sy+uy*u]);}rib(pts,u=>w*(.12+.88*Math.pow(Math.min(1,u*Lg/(R*1.7)),.8))*Math.min(1,tip>0?Math.pow((1-u)*Lg/(R*2.6*tip+.01),.9):1)+.15,col,al);},sx=ax+ux*R*.55,sy=my+uy*R*.55,L1=L-R*.55;
 vig('#110b2c',.48,tE+640,0);
 // ① 밤하늘에 별이 뜨고, 뒤에서 커다란 달이 떠올라요
 add(0,tE+140,(k,p)=>{const t=p.age,e=c.nocharge?1:ez.out(Math.min(1,t/480)),o=t>tE-60?Math.max(0,1-(t-(tE-60))/200):1,y=lerp(ay+R*.4,my,e),pw=cl((t-tA+160)/200,0,1);
  for(let i=0;i<20;i++){const an=i*2.4,d=R*(1.9+2.4*hz(i+2));star(ax+cos(an)*d,y+sin(an)*d*.8,t,i,e*o);}
  P.halo(ax,y,R*3.2,DV,.55*e*o);glow(ax,y,R*2.5,VI,.45*e*o);for(let j=0;j<3;j++)swirl(ax,y,R*(1.85+.32*j),R*(.62+.12*j),-.3+.25*j,t*.004*(j%2?-1:1)+j*2,2.6,R*.13,j%2?VI:LV,.62*e*o);
  moonB(ax,y,R*1.34*(.6+.4*e),-.25,e*o);glow(ax,y,R*(1.1+.7*pw),CR,(.16+.26*pw)*e*o);});
 if(!c.nocharge){motes(ax,my,R*3.4,['#ffffff',GD,VI],tA-50,24);eRingFlat(ax,ag,R*2.6,VI,60,640);puffs(ax,ay+R*.5,R*1.1,40,700,DV,6,.36);rg(ax,my,R*2.9,LV,tA-150,460,.8);rg(ax,my,R*2.2,GD,tA-60,440,.7);}
 // ② 달빛이 굵은 빛줄기로 쏟아지고, 빛 띠 두 줄이 빙글빙글 감아 돌아요
 add(tA,tE-tA+240,(k,p)=>{const t=p.age,g=Math.pow(cl(t/(tI-tA),0,1),1.25),tip=g<1?1:Math.max(0,1-(t-(tI-tA))/60),q=t>tE-tA?cl((t-(tE-tA))/240,0,1):0,a=1-q,w=W*(1-.85*q)*(.94+.06*sin(t*.045)),Lg=Math.max(3,L1*g+R*.1);
  const hel=fr=>{for(const s of[0,PI]){const n=P.thin?20:34;let sg=[],on=null;const put=()=>{if(sg.length>1)rib(sg,()=>R*.085,s?GD:'#ffffff',(fr?.95:.5)*a);sg=[];};for(let i=0;i<=n;i++){const u=i/n*Lg,ph=u/R*2.1-t*.019+s,z=cos(ph)>0,o=sin(ph)*w*1.7*Math.min(1,u/(R*1.4))*Math.min(1,(Lg-u)/(R*1.2)+.1);if(on!==null&&z!==on){sg.push([sx+ux*u+nx*o,sy+uy*u+ny*o]);if(on===fr)put();else sg=[];}on=z;sg.push([sx+ux*u+nx*o,sy+uy*u+ny*o]);}if(on===fr)put();}};
  beam(Lg,w*1.75,tip,DV,.34*a);hel(false);for(const[m,cc,al]of[[1,'#8a68dc',.72],[.78,'#b496f4',.8],[.52,'#e0d0ff',.88],[.24,'#ffffff',.95]])beam(Lg,w*m,tip,cc,al*a);hel(true);
  for(let i=0;i<(P.thin?8:16);i++){const v=(t*.0021+hz(i))%1,o=(hz(i+5)-.5)*W*4,x=sx+ux*Lg*v+nx*o,y=sy+uy*Lg*v+ny*o;P.ga(a*sin(PI*v));if(i%3===0)F.spark4(x,y,i%2?1:2,'#ffffff',LV);else P.rect(x,y,i%2?1:2,i%2?1:2,i%2?GD:LV);P.ga(1);}
  glow(sx,sy,w*1.9,CR,.5*a);const hx=sx+ux*Lg,hy=sy+uy*Lg;glow(hx,hy,w*(tip>0?2.2:3.2),LV,.6*a);if(tip>0){twk(hx,hy,R*1.15,t*.012,[VI,LV,'#ffffff'],1);for(const s of[-1,1]){const b=Math.atan2(uy,ux);moonS(hx-ux*R*.7+nx*s*R*.8,hy-uy*R*.7+ny*s*R*.8,R*.42,b+(s>0?-1.9:1.9)+PI,MN,.9*g);}}});
 for(let j=0;j<3;j++)rg(ax+ux*R*.6,my+uy*R*.6,R*(1.9+.3*j),j%2?GD:LV,tA+20+j*150,360,.75);
 // ③ 상대 뒤로 커다란 초승달이 떠오르며 달빛이 터져요
 grand(bx,by,R,tI,['#ffffff',CR,VI,GD],{q:1.06,d:960});eRingFlat(bx,gy,R*4,VI,tI,680);eRingFlat(bx,gy,R*3,LV,tI+110,600);
 add(tI,tE-tI+300,(k,p)=>{const t=p.age,o=Math.min(1,t/90)*(t>tE-tI?Math.max(0,1-(t-(tE-tI))/300):1);P.halo(bx,by,R*2.8,DV,.5*o);glow(bx,by,R*2*(1+.06*sin(t*.03)),LV,.46*o);for(let i=0;i<10;i++){const v=(t*.0014+i/10)%1,an=i*2.4;P.halo(bx+cos(an)*R*2.1*(.35+.65*v),by+sin(an)*R*1.2*(.35+.65*v)-v*R*.6,R*.72*(1-.4*v),i%2?DV:VI,.42*o*sin(PI*v));}});
 add(tI+20,1080,(k,p)=>{const o=k<.14?k/.14:Math.pow(1-(k-.14)/.86,.9),e=ez.out(k),y=by-R*.35-R*.45*e,r=R*(1.9+.35*e)*X;glow(bx,y,r*1.35,VI,.36*o);moonS(bx-R*.1,y,r,-.35,MN,.88*o);});
 // 초승달 조각과 달빛 가루가 흩날려요
 for(let i=0;i<(P.thin?7:12);i++){const an=i/12*TAU+.2,D0=R*(2.3+1.3*hz(i+2));add(tI+30,820,k=>{const e=ez.out(k),a=Math.min(1,(1-k)*1.8);moonS(bx+cos(an)*D0*e,by+sin(an)*D0*.8*e+k*k*R*.7,Math.max(3,R*(.22+.14*hz(i+4))),an+k*4,i%2?MN:['#fff0c4','#ffffff','#f0cfa8'],a);});}
 for(let i=0;i<(P.thin?12:24);i++)add(tI+200+i*28,960,k=>{const x=bx+(hz(i*3+1)-.5)*R*5.4+sin(k*5+i)*R*.25,y=by-R*(2.2-1.4*hz(i+4))+k*R*2.7;P.ga(sin(PI*k));if(i%3===0)F.spark4(x,y,i%2?1:2,'#ffffff',GD);else P.rect(x,y,i%3?1:2,i%3?1:2,[LV,GD,VI][i%3]);P.ga(1);});
 boomL(bx,by,tI,'#f1eaff',[GD,'#ffffff',LV],16);
 return waitS(tI+1250);},
// 네크로즈마 · 프리즘 레이저: 프리즘이 빛을 일곱 갈래로 쪼갰다가 렌즈 고리로 모아, 둥근 머리의 레이저로 꿰뚫어요
prismlaser(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,Z=R*1.5,tA=c.nocharge?40:700,tB=600,tI=tA+300,
 RB=['#ff5a8a','#ffb347','#ffe27a','#7aff9a','#5ae8ff','#8a7aff','#ff9ad8'],GX=['#0a0630','#3a1a8c','#7a5cff','#ff9ad8','#ffe27a','#ffffff'],
 dx0=bx-ax,dy0=by-ay,L0=Math.hypot(dx0,dy0)||1,px=ax+dx0/L0*Z*1.5,py=ay+dy0/L0*Z*1.5-Z*.5,dx=bx-px,dy=by-py,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,ang=Math.atan2(dy,dx);
 vig('#07031c',.65,tI+tB+900,0);
 if(!c.nocharge)gather(px,py,Z*2.2,[GX[2],GX[3],GX[5]],tA,26);
 // ① 프리즘이 빙글 돌며 나타나 무지갯빛 후광과 조각을 뿜어요
 add(0,tA+tB+220,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/tA)),al=t>tA+tB?Math.max(0,1-(t-tA-tB)/220):1;
  glow(px,py,Z*(1.5+2.4*e),GX[2],.5*e*al);
  for(let i=0;i<7;i+=(P.thin?2:1)){rgA(e*al,px,py,Z*(.9+.9*e+i*.08),Math.max(1.5,Z*.05),RB[i],.65,1);}
  const nr=P.thin?8:12,ng=P.thin?4:6;
  for(let i=0;i<nr;i++){const a=i/nr*TAU+t*.0014,l=Z*(1+2.1*e)*(i%2?.6:1);P.ray(px,py,a,l,Math.max(1,Z*.05),RB[i%7],.6*e*al);}
  for(let i=0;i<ng;i++){const a=i/ng*TAU+t*.003,d=Z*(1.5+.2*sin(t*.005+i)),x=px+cos(a)*d,y=py+sin(a)*d*.55;P.ga(e*al);SX.gem(x,y,Z*.2,cos(t*.005+i),e*al,GX);P.ga(1);}
  SX.gem(px,py,Z*(.2+.95*e),cos(t*.004),e*al,GX);});
 // ② 일곱 갈래 곡선 빛(끊김 없는 띠)이 한 점으로 모이고, 가운데 하얀 레이저는 머리가 둥글게 뻗어요
 add(tA,tB,(k,p)=>{const t=p.age,g=ez.out(Math.min(1,t/260)),al=t>tB-240?Math.max(0,(tB-t)/240):1,f=fn(p),nj=P.thin?14:20,nc=P.thin?16:20,nl=P.thin?4:5,ns=P.thin?7:10;
  for(let i=0;i<7;i++){const o=i-3,cx=px+ux*L*.42+nx*o*Z*1.35,cy=py+uy*L*.42+ny*o*Z*1.35,pts=[];
   for(let j=0;j<=nj;j++){const q=j/nj*g,a=(1-q)*(1-q),b=2*(1-q)*q,d=q*q;pts.push([a*px+b*cx+d*bx,a*py+b*cy+d*by]);}
   SX.beam(pts,Z*.11,[[2.4,RB[i],.3],[1.4,RB[i],.8],[.55,'#ffffff',.95]],al,false);}
  const cp=[];for(let j=0;j<=nc;j++){const q=j/nc*g;cp.push([px+dx*q,py+dy*q]);}
  SX.beam(cp,Z*.6*(1+.06*sin(t*.03)),[[2.2,GX[2],.3],[1.5,GX[3],.55],[1,GX[4],.85],[.55,GX[5],1],[.25,'#ffffff',1]],al,true);
  for(let j=0;j<nl;j++){const q=(((j+.5)/nl+t*.0006)%1)*g;if(q<.08)continue;SX.loop(px+dx*q,py+dy*q,Z*.18,Z*(.6+.55*q),ang,Z*.07,RB[(j+f)%7],.95*al);SX.loop(px+dx*q,py+dy*q,Z*.11,Z*(.4+.38*q),ang,Z*.035,GX[5],.9*al);}
  glow(px,py,Z*1.5,GX[5],.6*al);
  const hx=px+dx*g,hy=py+dy*g;glow(hx,hy,Z*1.8,GX[3],.55*al);glow(hx,hy,Z*.9,GX[5],.8*al);for(let i=0;i<7;i+=(P.thin?2:1))rgA(al,hx,hy,Z*(.5+i*.11),Math.max(1.5,Z*.045),RB[i],.75,1);
  P.ga(al);for(let i=0;i<ns;i++){const ph=((t*.0015+hz(i)*2)%1)*g,x=px+dx*ph+nx*(hz(i+5)-.5)*Z*2.4*(1-ph*.6),y=py+dy*ph+ny*(hz(i+5)-.5)*Z*2.4*(1-ph*.6);F.spark4(x,y,i%3?1:2,RB[i%7],'#ffffff');}P.ga(1);});
 // ③ 착탄: 일곱 빛깔 빛 덩어리가 번지고 물결 고리·곡선 빛줄기·결정 파편이 퍼져요
 add(tI,1250,(k)=>{const e=ez.out(k),e2=ez.out(Math.min(1,k*2.2)),a=k>.55?(1-k)/.45:1,nm=P.thin?5:7;
  glow(bx,by,Z*(2.6+4.6*e),GX[2],.55*a);glow(bx,by,Z*(1.3+2.4*e),GX[3],.7*a);glow(bx,by,Z*(.8+1.6*e),GX[5],.95*a);
  for(let i=0;i<7;i+=(P.thin?2:1)){const an=i/7*TAU+k*2,d=Z*(.5+2.1*e2);SX.blob(bx+cos(an)*d,by+sin(an)*d*.75,Z*(.55+1*e2),k*9+i,.8*a,[RB[i],RB[(i+2)%7],RB[(i+4)%7]],P.thin?8:10);}
  SX.blob(bx,by,Z*(.9+2*e2),k*7,a,[RB[0],RB[2],RB[4],RB[6]],P.thin?14:18);
  for(let i=0;i<7;i+=(P.thin?2:1)){const q=Math.max(0,Math.min(1,(k-i*.04)*2.6));if(q<=0)continue;rgA(a*fq(q),bx,by+Z*.3,Z*(1+4.6*q),Math.max(2,Z*.18*(1-q*.6)),RB[i],.9,.5);}
  const top=by-Z*7*e2*(k>.7?(1-k)/.3:1)-Z*.5,hh=by+Z*.5-top;if(hh>2)for(let i=0;i<7;i++){const x=bx+(i-3)*Z*.34;const tp=top+Z*.35*Math.abs(i-3)*.8;P.vfade(x-Z*.17,tp,hh-(tp-top),Z*.17,Z*.17,RB[i],.8*a,.5,0);if(!P.thin||i%2===0)P.vfade(x-Z*.05,tp,hh-(tp-top),Z*.05,Z*.05,'#ffffff',.9*a,.55,0);}
  SX.arcs(bx,by,P.thin?12:16,Z*5.2,k,RB,Z*.12,.95*a);
  for(let i=0;i<nm;i++){const an=hz(i+2)*TAU,sp=Z*(1.3+3.4*hz(i+5))*e,x=bx+cos(an)*sp,y=by+sin(an)*sp*.7-Z*1.5*Math.sin(Math.min(1,k*1.5)*PI)*hz(i+8);SX.gem(x,y,Z*(.2+.16*hz(i+9)),cos(k*9+i),a,GX);}
  SX.gem(bx,by,Z*(.9+1.1*e)*(1-k*.5),cos(k*9),a,GX);flare(bx,by,Z*(1.1+2.4*e),GX[5],a*Math.pow(1-k,1.3),k*2);});
 eRingFlat(bx,by+Z*.5,Z*3.8,GX[3],tI,640);eRingFlat(bx,by+Z*.5,Z*6,RB[4],tI+110,760);eRingFlat(bx,by+Z*.5,Z*8.4,GX[2],tI+240,900);
 for(let j=0;j<4;j++)ring(bx,by,Z*(2+j*1.3),[GX[5],GX[3],RB[4],GX[2]][j],tI+j*70,640,j<2?2:1);
 setTimeout(()=>{F.hold(220);F.flash('#f2e8ff');shk();setTimeout(shk,130);setTimeout(shk,270);sparks(bx,by,38,[GX[5],GX[4],GX[3],RB[4]],400,900,true);},tI);
 return waitS(tI+1250);},
// 코바르온 · 성스러운 칼: 푸른 강철빛 칼날이 교차하며 베어요
sacredsword(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=440,gap=150,tH=tC+4*gap,
 SW=['#0c2250','#2a5cc8','#6fa8ff','#cfe4ff','#ffffff'];
 vig('#041030',.4,tH+1000,0);
 gather(ax,ay,R*1.5,[SW[2],SW[3],SW[4]],tC,20);
 // 빛의 칼이 모여 형성돼요
 add(0,tC,(k)=>{const e=ez.out(k);glow(ax,ay,R*(.8+1.4*e),SW[1],.5*e);const L=R*(1+1.8*e),bl=Math.PI*.25;P.ga(e);
  P.poly([[ax-cos(bl)*L,ay-sin(bl)*L],[ax+cos(bl)*L*.9+sin(bl)*R*.15,ay+sin(bl)*L*.9-cos(bl)*R*.15],[ax+cos(bl)*L,ay+sin(bl)*L],[ax+cos(bl)*L*.9-sin(bl)*R*.15,ay+sin(bl)*L*.9+cos(bl)*R*.15]],SW[3]);
  P.line(ax-cos(bl)*L,ay-sin(bl)*L,ax+cos(bl)*L,ay+sin(bl)*L,SW[4],1);P.ga(1);});
 // 다섯 번의 베기: 날카로운 초승달 칼날이 목표를 가로질러요
 const CUT=[[-.9,1],[.9,-1],[-.2,.0],[1.2,1],[-1.2,-1]];
 CUT.forEach(([ra,fl],j)=>{const t0=tC+j*gap,last=j===4,Ls=R*(last?9:7),dur=260;
  add(t0,dur+340,(k,p)=>{const g=ez.out(Math.min(1,p.age/dur)),al=p.age>dur?cl(1-(p.age-dur)/340,0,1):1,rot=ra+(j%2?.0:0),ox=bx+(hz(j)-.5)*R*.6,oy=by+(hz(j+4)-.5)*R*.5,c0=cos(rot),s0=sin(rot);
   const T=(u,v)=>[ox+u*c0-v*s0,oy+u*s0+v*c0],n=14,top=[],bot=[];
   for(let i=0;i<=n;i++){const q=i/n,u=(q*2-1)*Ls*.5*g,v=-Math.sin(q*PI)*R*.8*fl*g,w=Math.sin(q*PI)*R*.4*(1-.3*(1-al));top.push(T(u,v-w));bot.push(T(u,v+w*.4));}
   glow(ox,oy,R*(1.6+1.2*g),SW[1],.4*al);P.ga(al);P.poly(top.concat(bot.reverse()),SW[2]);
   const t2=[],b2=[];for(let i=0;i<=n;i++){const q=i/n,u=(q*2-1)*Ls*.5*g,v=-Math.sin(q*PI)*R*.8*fl*g,w=Math.sin(q*PI)*R*.17;t2.push(T(u,v-w));b2.push(T(u,v+w*.3));}P.poly(t2.concat(b2.reverse()),SW[4]);P.ga(1);
   if(p.age<130){const[hx2,hy2]=T(Ls*.5*g,0);P.ga(1-p.age/130);F.spark4(hx2,hy2,3,SW[3],'#ffffff');P.ga(1);}});
  ring(bx,by,R*(last?4:2.2),SW[3],t0+60,420,last?2:1);
  setTimeout(()=>{F.hold(last?150:40);if(last)F.flash('#d6e8ff');shk();},t0+60);});
 // 마지막 일격 십자 섬광
 add(tH,820,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.6+3*e),SW[1],.6*a);glow(bx,by,R*(.8+1.4*e),SW[4],.85*a);flare(bx,by,R*(1.2+2.2*e),SW[4],a,k);
  for(let i=0;i<10;i++){const an=i/10*TAU+.1,LL=R*(1.8+3*e)*(i%2?.65:1);P.ray(bx,by,an,LL,Math.max(1,R*.1*(1-k)),i%2?SW[3]:SW[2],.9*a);}P.ga(1);});
 setTimeout(()=>{sparks(bx,by,26,[SW[4],SW[3],SW[2]],340,820,true);},tH);
 return waitS(tH+820);},
// 코라이돈 · 퓨전 플레어: 작은 태양이 터지며 열기가 몰아쳐요
fusionflare(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=480,tF=400,tH=tC+tF,ang=Math.atan2(by-ay,bx-ax),ux=cos(ang),uy=sin(ang),
 FU=['#4a0a06','#c9300f','#ff7a2e','#ffd45c','#fff6c8','#ffffff'];
 vig('#240402',.45,tH+1000,0);
 gather(ax,ay,R*1.7,[FU[2],FU[3],FU[4]],tC,24);
 add(0,tC,(k,p)=>{const e=ez.in(k),r=R*(.4+1.3*e);glow(ax,ay,r*3,FU[1],.5*e);glow(ax,ay,r*1.7,FU[2],.65*e);P.ga(e);P.disc(ax,ay,Math.max(1,r),FU[2]);P.disc(ax,ay,Math.max(1,r*.75),FU[3]);P.disc(ax,ay,Math.max(1,r*.45),FU[5]);P.ga(1);
  for(let i=0;i<10;i++){const an=i/10*TAU+k*4,L=r*(1.3+.5*sin(k*20+i));P.ga(e*.9);P.ray(ax,ay,an,L,Math.max(1,r*.12),i%2?FU[3]:FU[2],.9);}P.ga(1);});
 // 태양탄: 코로나와 불꽃 고리를 두르고 날아가요
 add(tC,tF+120,(k,p)=>{const g=ez.in(Math.min(1,k*(tF+120)/tF)),hx=ax+(bx-ax)*g,hy=ay+(by-ay)*g,f=p.age,r=R*(1.7+.3*sin(f*.04));
  for(let j=12;j>=1;j--){const t=Math.max(0,g-j*.03),a=1-j/13;glow(ax+(bx-ax)*t,ay+(by-ay)*t,Math.max(2,r*(.4+.7*a)),FU[(j>6)?1:2],.5*a+.1);}
  glow(hx,hy,r*3,FU[1],.5);glow(hx,hy,r*1.7,FU[2],.65);P.disc(hx,hy,Math.max(1,r),FU[2]);P.disc(hx,hy,Math.max(1,r*.78),FU[3]);P.disc(hx,hy,Math.max(1,r*.5),FU[5]);
  for(let i=0;i<10;i++){const an=i/10*TAU+f*.012,L=r*(1.4+.5*sin(f*.03+i*2));P.ray(hx,hy,an,L,Math.max(1,r*.11),i%2?FU[3]:FU[2],.9);}
  P.ga(.9);P.ring(hx,hy,Math.max(2,r*1.45),FU[3],1,true);P.ga(1);});
 // 착탄: 태양 폭발
 for(let j=0;j<3;j++)ring(bx,by,R*(2.4+j*1.5),[FU[4],FU[3],FU[2]][j],tH+j*90,620,j?1:2);
 add(tH,950,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(2+4*e),FU[1],.65*a);glow(bx,by,R*(1+2*e),FU[3],.8*a);P.ga(a);P.disc(bx,by,Math.max(1,R*(.4+1.6*e)),FU[2]);P.disc(bx,by,Math.max(1,R*(.3+1.1*e)),FU[3]);P.disc(bx,by,Math.max(1,R*(.18+.6*e)*(1-.4*k)),FU[5]);P.ga(1);
  for(let i=0;i<14;i++){const an=i/14*TAU+.1,L=R*(2.2+3.2*e)*(i%2?.65:1);P.ray(bx,by,an,L,Math.max(1,R*.14*(1-k)),i%2?FU[3]:FU[2],.9*a);}
  for(let i=0;i<14;i++){const ph=(k*1.3+i*.13)%1,an=-PI/2+(hz(i)-.5)*2,d=R*(.5+2.8*ph);P.ga(a*(1-ph*.5));P.disc(bx+cos(an)*d*.8,by+sin(an)*d,Math.max(1,R*(.2-.13*ph)),FU[(i%3)+1]);}P.ga(1);});
 setTimeout(()=>{F.hold(170);F.flash('#fff1d0');shk();setTimeout(shk,150);setTimeout(shk,320);sparks(bx,by,26,[FU[3],FU[4],FU[2]],340,820,true);embers(bx,by,12,[FU[2],FU[3],FU[4]],1100);},tH);
 return waitS(tH+950);}
});
// 자시안 · 거대한 검: 황금빛 도트 검(분홍 문양·푸른 보석)이 날아가 십자로 베고, 마지막엔 하늘에서 내리꽂혀요
const ZSW_ROWS=["....................................................................dhh...................................", "....................................................................kgmGh.................................", ".....................................................................gmmGh................................", ".....................................................................kkdmmG...............................", "......................................................................nnGgmG..............................", ".......................................................................bBddG..............................", ".......................................................................nnGGkk.............................", ".......................................................................dddGkn.....................gGG.....", ".......................................................................dmGdGkm....................mmmGG...", ".......................................................................mmmGmgGG...................mmGgGg..", "...............................................................GGGGGGGGGmGhddmd...................dmmddg..", "......hhGGhhhGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGhhhhGGGGnbbbnhGGGGGGGhGGdddhPPGmmdkmdmmhdmgGmdgmdghgmGmmdddg.", "..hGGGGggggpphggggggggggggggggggggghPPhggggggggggggggGGbmgggdddddGGmmGGPPPpPPGmGddGmGmgPGmhGGGGGgmGghdhBdd", "hhGhgggggggggpppppppppppppppppppppppppppppppphggggggGGGggggqhhhhPPPPPPPPppppPdmkddmmdddPPddgdmmmmgGmddnnng", "mddggggggggggppppppppppppppppppppppppppppddddmgggggGGGgggggddddddqqqqqqqqppqdmdkkkmdddkdkddkddddmdmddddbnk", "..dddgggggggpggggggggggggggggggGGGGkppGgggggggggggGGGggdggggddddmdkkkdddkqqkdgdkkkkkkkkkkkkkkkkdkkddkdddk.", "....mgddddddddddddddddddddddddGGGGdddddddddddddddGGGdgBbbBggdddddddGkkkdddddddmkkkk..........k...kkkddkd..", "....................................................ddddddd....dddddddddkdgGddk....................kgddk..", ".........................................................................kdghnn....................kgdk...", ".........................................................................kdgkkk....................ddk....", ".........................................................................kGddk............................", ".........................................................................kbdgkk...........................", ".........................................................................kbmgk............................", ".........................................................................dmmkk............................", "........................................................................dGmkk.............................", "........................................................................dmmk..............................", "........................................................................Gdk...............................", ".......................................................................kdk................................", ".......................................................................kk................................."],ZSW_PAL={"k": "#582818", "d": "#985828", "m": "#b8742c", "g": "#e8a838", "G": "#f8c858", "h": "#f8e898", "p": "#e87898", "P": "#f8aac4", "q": "#aa466e", "b": "#2a3e94", "B": "#5070d2", "n": "#1e2c68"},ZSW_W=106,ZSW_H=29,ZSW_TX=0,ZSW_TY=13.5;let ZSW=null;
Object.assign(FX,{
zaciansword(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=480,tF=250,gap=170,tS=tC+tF,tP=tS+2*gap+90,tH=tP+230,
 ZG='#ffe27a',ZP='#ff8fb8',ZB='#6f94ff',ZD='#7a3c14',ZH='#fff6c8',ang=Math.atan2(by-ay,bx-ax);
 if(!ZSW)ZSW=bake(ZSW_W,ZSW_H,B=>{ZSW_ROWS.forEach((r,y)=>{for(let x=0;x<r.length;x++){const ch=r[x];if(ch!=='.')B.rect(x,y,1,1,ZSW_PAL[ch]);}});});
 // 검 그리기: th=칼끝이 향하는 각도, Ls=칼 길이(칸), tip=true면 칼끝이 기준점
 const swd=(x,y,th,Ls,al,tip)=>{if(al<=.01)return;P.blit(ZSW,x,y,{rot:th+PI,sc:Ls/ZSW_W,a:al,ox:tip?ZSW_TX:ZSW_W/2,oy:ZSW_TY});};
 vig('#1a1004',.4,tH+1000,0);
 gather(ax,ay,R*1.6,[ZG,ZP,ZH],tC,22);
 // 1) 허공에 도트 검이 떠올라요
 add(0,tC,(k,p)=>{const e=ez.out(k),hv=Math.sin(p.age*.012)*R*.12,sx=ax,sy=ay-R*(.6+.5*e)+hv,th=-PI/2+(ang+PI/2)*.55*e,L=R*5.2*(.55+.45*e);
  glow(sx,sy,R*(1+1.6*e),ZG,.45*e);glow(sx,sy,R*(.5+.8*e),ZP,.3*e);
  swd(sx,sy,th,L,e);
  const sw=cl((k-.35)/.5,0,1);if(sw>0&&sw<1){const u=(sw*2-1)*L*.5;flare(sx+cos(th)*u,sy+sin(th)*u,R*.5*Math.sin(sw*PI),ZH,Math.sin(sw*PI),sw*3);}
  for(let i=0;i<6;i++){const ph=(k*1.2+hz(i))%1;P.ga(e*Math.sin(ph*PI));F.spark4(sx+(hz(i+3)-.5)*L*.9,sy-ph*R*1.6+(hz(i+8)-.5)*R*.5,i%2?2:1,i%3?ZG:ZB,'#ffffff');}P.ga(1);});
 // 2) 검이 날아가요(잔상 + 반짝이 꼬리)
 add(tC,tF+80,(k,p)=>{const g=ez.in(Math.min(1,p.age/tF)),al=p.age>tF?cl(1-(p.age-tF)/80,0,1):1,L=R*5.6;
  const sx0=ax,sy0=ay-R*1.1,th=ang;
  for(let j=6;j>=0;j--){const t=Math.max(0,g-j*.045),x=lerp(sx0,bx,t),y=lerp(sy0,by,t),a=(1-j/7)*al*.55;if(j>0){glow(x,y,R*(.9-j*.08),j%2?ZP:ZG,.3*a);swd(x,y,th,L,a*.7);}}
  const hx=lerp(sx0,bx,g),hy=lerp(sy0,by,g);glow(hx,hy,R*1.6,ZG,.5*al);swd(hx,hy,th,L,al);
  for(let i=0;i<8;i++){const t=Math.max(0,g-hz(i)*.3),x=lerp(sx0,bx,t)+(hz(i+5)-.5)*R*.9,y=lerp(sy0,by,t)+(hz(i+9)-.5)*R*.9;P.ga(al*.9);F.spark4(x,y,1,i%3?ZG:(i%2?ZP:ZB),'#ffffff');}P.ga(1);});
 // 3) 십자 베기: 검이 목표를 가로지르며 황금 초승달 궤적을 남겨요
 const CUT=[[-.85,1],[.85,-1]];
 CUT.forEach(([ra,fl],j)=>{const t0=tS+j*gap,Ls=R*8,dur=240;
  add(t0,dur+360,(k,p)=>{const g=ez.out(Math.min(1,p.age/dur)),al=p.age>dur?cl(1-(p.age-dur)/360,0,1):1,c0=cos(ra),s0=sin(ra),T=(u,v)=>[bx+u*c0-v*s0,by+u*s0+v*c0],n=14,top=[],bot=[],t2=[],b2=[];
   for(let i=0;i<=n;i++){const q=i/n,u=(q*2-1)*Ls*.5*g,v=-Math.sin(q*PI)*R*.7*fl*g,w=Math.sin(q*PI)*R*.38*(1-.3*(1-al)),w2=Math.sin(q*PI)*R*.16;top.push(T(u,v-w));bot.push(T(u,v+w*.4));t2.push(T(u,v-w2));b2.push(T(u,v+w2*.3));}
   glow(bx,by,R*(1.6+1.2*g),ZG,.4*al);P.ga(al);P.poly(top.concat(bot.reverse()),ZG);P.ga(al*.9);P.poly(t2.concat(b2.reverse()),ZH);P.ga(1);
   // 칼날이 궤적을 따라 지나가요
   if(p.age<dur+60){const q=cl(g,0,1),u=(q*2-1)*Ls*.5,v=-Math.sin(q*PI)*R*.7*fl,[hx,hy]=T(u,v),dx=T(u+1,-Math.sin(Math.min(1,q+.02)*PI)*R*.7*fl)[0]-hx,dy=T(u+1,-Math.sin(Math.min(1,q+.02)*PI)*R*.7*fl)[1]-hy;swd(hx,hy,Math.atan2(dy,dx),R*5,al,true);F.spark4(hx,hy,2,ZH,'#ffffff');}});
  ring(bx,by,R*2.4,j?ZP:ZG,t0+50,420,1);
  setTimeout(()=>{F.hold(45);shk();sparks(bx,by,8,[ZG,ZP,ZH],240,520,true);},t0/SPD+50);});
 // 4) 하늘에서 거대한 검이 내리꽂혀요
 add(tP,tH-tP+520,(k,p)=>{const t=p.age,dn=ez.in(cl(t/(tH-tP),0,1)),al=t>tH-tP+160?cl(1-(t-(tH-tP)-160)/360,0,1):1,Ls=R*10,y=lerp(by-R*16,by,dn);
  const col=Math.max(0,by-y);
  P.ga(.5*al);P.vfade(bx,0,Math.max(2,by),R*.3,R*.9,ZG,.35*al,.5,.1);P.ga(1);
  glow(bx,y-R*.5,R*2.2,ZG,.5*al);glow(bx,y,R*1.2,ZP,.4*al);
  swd(bx,y,PI/2,Ls,al,true);
  for(let i=0;i<8;i++){const ph=((t*.002+hz(i))%1),yy=y-ph*R*8;P.ga(al*(1-ph));F.spark4(bx+(hz(i+4)-.5)*R*1.6,yy,i%3===0?2:1,i%2?ZG:ZB,'#ffffff');}P.ga(1);});
 // 5) 착탄: 황금빛 폭발 + 십자 섬광 + 푸른 보석 파편
 add(tH,900,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.8+3.4*e),ZG,.6*a);glow(bx,by,R*(.9+1.6*e),ZH,.85*a);glow(bx,by,R*(1.2+2*e),ZP,.35*a);
  flare(bx,by,R*(1.2+2.2*e),ZH,a,k);
  for(let i=0;i<12;i++){const an=i/12*TAU+.1,LL=R*(2+3.4*e)*(i%2?.62:1);P.ray(bx,by,an,LL,Math.max(1,R*.11*(1-k)),i%3===0?ZP:(i%2?ZG:ZB),.9*a);}
  for(let i=0;i<8;i++){const an=i/8*TAU+.4,d=R*(.8+3.2*e);P.ga(a);F.spark4(bx+cos(an)*d,by+sin(an)*d*.8,i%2?2:1,i%2?ZB:ZP,'#ffffff');}P.ga(1);});
 for(let j=0;j<3;j++)ring(bx,by,R*(2.6+j*1.5),[ZH,ZG,ZP][j],tH+j*90,620,j?1:2);
 setTimeout(()=>{F.hold(160);F.flash('#fff2c8');shk();setTimeout(shk,150);sparks(bx,by,28,[ZH,ZG,ZP,ZB],340,860,true);},tH/SPD);
 return waitS(tH+900);}
});
Object.assign(FX,{
// 마샤도 · 인파이트: 기합을 모아 눈 깜짝할 새 주먹 연타를 퍼붓고, 거대한 주먹 한 방으로 땅이 갈라지게 날려버려요
closecombat(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=420,gap=85,N=9,t1=tC+80,tH=t1+N*gap+25,ang=Math.atan2(by-ay,bx-ax),ux=cos(ang),uy=sin(ang),nx=-uy,ny=ux,
 FC=['#4a0a06','#c9300f','#ff7a2e','#ffd45c','#fff6c8','#ffffff'];
 // 주먹 모양(도트): 손등·손가락 마디·엄지 / 별 모양 타격 섬광
 const fistOld=(x,y,s,a,al)=>{const ca=cos(a),sa=sin(a),T=(u,v)=>[x+u*ca-v*sa,y+u*sa+v*ca];P.ga(al);
  P.poly([T(-s*1.1,-s*.62),T(s*.7,-s*.7),T(s*.95,-s*.3),T(s*.95,s*.5),T(s*.7,s*.72),T(-s*1.1,s*.62)],FC[0]);
  P.poly([T(-s,-s*.5),T(s*.65,-s*.58),T(s*.85,-s*.25),T(s*.85,s*.45),T(s*.65,s*.6),T(-s,s*.5)],FC[2]);
  P.poly([T(-s*.9,-s*.4),T(s*.5,-s*.45),T(s*.5,-s*.12),T(-s*.9,-s*.1)],FC[3]);
  for(let i=0;i<4;i++){const v=(i-1.5)*s*.36,q=T(s*.88,v);P.disc(q[0],q[1],Math.max(1,s*.2),FC[3]);P.disc(q[0],q[1],Math.max(1,s*.12),FC[4]);}P.ga(1);};
 const fist=(x,y,s,a,al)=>{let F0=null;try{F0=window.__whiteFist&&window.__whiteFist();}catch(e){}if(!F0)return fistOld(x,y,s,a,al);P.blit(F0.cv,x,y,{a:al==null?1:al,rot:a,sc:s*.8/F0.PPU,ox:F0.ox,oy:F0.oy});};
 const burst2=(x,y,r,rot,c1,c2,al)=>{const p1=[],p2=[];for(let i=0;i<14;i++){const an=rot+i/14*TAU,rr=r*(i%2?.5:1)*(.85+.3*hz(i+rot*7));p1.push([x+cos(an)*rr,y+sin(an)*rr]);p2.push([x+cos(an)*rr*.6,y+sin(an)*rr*.6]);}P.ga(al);P.poly(p1,c1);P.poly(p2,c2);P.ga(1);};
 vig('#240402',.42,tH+1000,0);
 gather(ax,ay,R*1.5,[FC[2],FC[3],FC[5]],tC,22);
 // ① 기합: 붉은 기운이 불타오르며 주먹에 모여요
 add(0,tC,(k)=>{const e=ez.in(k);glow(ax,ay,R*(.8+1.6*e),FC[1],.55*e);glow(ax,ay,R*(.4+.9*e),FC[3],.6*e);
  for(let i=0;i<6;i++){const an=hz(i)*TAU,d=R*(1.8-1.4*e)*(.7+.5*hz(i+2));P.ga(e);P.line(ax+cos(an)*d,ay+sin(an)*d*.8,ax+cos(an)*d*.55,ay+sin(an)*d*.55*.8,i%2?FC[3]:FC[2],1);}P.ga(1);
  if(k>.45)fist(ax+ux*R*.5,ay+uy*R*.5,R*.55*ez.out((k-.45)/.55),ang,Math.min(1,(k-.45)*3));});
 ring(ax,ay,R*2.4,FC[3],tC*.5,380,1);
 // ② 연타: 속도선이 번쩍이고, 주먹이 잔상을 끌며 여기저기 꽂혀 별 모양으로 터져요
 add(t1-60,N*gap+140,(k,p)=>{const f=fn(p);for(let i=0;i<14;i++){const off=(hz(i+f*3.1)-.5)*R*5.2,len=R*(2+2.2*hz(i+f)),x0=bx-ux*R*3.2+nx*off+(hz(i*2+f)-.5)*R,y0=by-uy*R*3.2+ny*off+(hz(i*2+f)-.5)*R;P.ga(.8);P.line(x0,y0,x0+ux*len,y0+uy*len,i%3?FC[3]:FC[5],1);}P.ga(1);});
 for(let j=0;j<N;j++){const t0=t1+j*gap,ox=bx+(hz(j*3+1)-.5)*R*2.4,oy=by+(hz(j*5+2)-.5)*R*1.9,sx=ax+ux*R*.8,sy=ay+uy*R*.8,fa=Math.atan2(oy-sy,ox-sx);
  add(t0-75,75,(k)=>{const g=ez.in(k);for(let q=3;q>=0;q--){const t=Math.max(0,g-q*.13);fist(lerp(sx,ox,t),lerp(sy,oy,t),R*.5,fa,q?.28/q:1);}glow(lerp(sx,ox,g),lerp(sy,oy,g),R*.9,FC[3],.6);});
  add(t0,320,(k)=>{const e=ez.out(k),a=1-k;glow(ox,oy,R*(1+1.6*e),FC[2],.6*a);
   if(k<.55)burst2(ox,oy,R*(.7+1.1*e),j*.7,FC[5],FC[3],1-k);
   for(let i=0;i<8;i++){const an=i/8*TAU+j*.4,LL=R*(.8+1.5*e)*(i%2?.6:1);P.ray(ox,oy,an,LL,Math.max(1,R*.07*(1-k)),i%2?FC[3]:FC[4],.9*a);}P.ga(1);});
  ring(ox,oy,R*(1.3+.2*(j%3)),FC[3],t0,300,1);
  setTimeout(shk,t0);}
 // ③ 마지막 일격: 거대한 주먹이 내리꽂히고 땅이 갈라져요
 add(tH-170,170,(k)=>{const g=ez.in(k),d=R*5*(1-g),x=bx-ux*(d+R*.3),y=by-uy*(d+R*.3);for(let q=3;q>=1;q--)fist(x-ux*R*.9*q,y-uy*R*.9*q,R*1.5,ang,.22/q*3);glow(x,y,R*2.2,FC[2],.55);fist(x,y,R*1.5,ang,1);});
 add(tH,300,(k)=>{fist(bx-ux*R*.3,by-uy*R*.3,R*1.5*(1+.12*k),ang,1-k*k);});
 add(tH,950,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(2+4*e),FC[1],.65*a);glow(bx,by,R*(1+2*e),FC[3],.8*a);glow(bx,by,R*(.5+.9*e),FC[5],.9*a);
  if(k<.4)burst2(bx,by,R*(1.4+2.6*e),.3,FC[5],FC[3],1-k/.4);
  for(let i=0;i<14;i++){const an=i/14*TAU+.1,LL=R*(2.2+3.4*e)*(i%2?.62:1);P.ray(bx,by,an,LL,Math.max(1,R*.14*(1-k)),i%2?FC[3]:FC[2],.9*a);}flare(bx,by,R*(1+2*e),FC[5],a,k*1.4);P.ga(1);});
 for(let j=0;j<3;j++)ring(bx,by,R*(2.6+j*1.5),[FC[5],FC[3],FC[2]][j],tH+j*90,620,j?1:2);
 eRingFlat(bx,by+R*.5,R*4.2,FC[2],tH,760);
 dustRing(bx,by+R*.8,R*3.4,tH,760);
 stop1(140,tH+70);setTimeout(()=>{fl0('#fff1d0');shk();setTimeout(shk,150);setTimeout(shk,320);sparks(bx,by,28,[FC[3],FC[5],FC[2]],360,840,true);embers(bx,by,8,[FC[2],FC[3]],1000);
  F.debris(bx*F.S(),(by+R*.5)*F.S(),{n:14,cols:['#6a4a2a','#a88a58','#4a3018'],sp:210,g:420,dur:820,sz:3,up:true});},tH);
 return waitS(tH+631);},
// 이벨타르 · 악몽의 발톱: 어둠의 발톱이 허공을 세 번 길게 가르고 그림자가 터져요
nightclaw(c){const{setTimeout,ring,sparks,stop1}=THEN,m=mk(c,1.2),{S,ax,ay,bx,by,R,sc}=m,TS=[460,622,805],tH=1017,gy=by+R*.79,X=1+.12*(sc-1),
 FC=['#5a3596','#9468d8','#dcc0ff'],CC=['#7d45d4','#c896fa','#fbf0ff'],
 // 어둠 속에서 번뜩이는 두 눈빛 (가늘고 옅게)
 eyes=(x,y,s,a)=>{if(a<=.02)return;for(const d of[-1,1]){const u=x+d*s*1.15;glow(u,y,s*1.6,'#ff8ac4',.45*a);P.ga(a);P.poly([[u-d*s*.75,y+s*.34],[u+d*s*.8,y-s*.42],[u+d*s*.5,y+s*.3]],'#ff9acb');P.poly([[u-d*s*.3,y+s*.2],[u+d*s*.6,y-s*.24],[u+d*s*.36,y+s*.16]],'#ffe8f4');P.ga(1);}};
 vig('#140a2a',.36,tH+760,0);
 // ① 발밑에서 그림자가 불꽃처럼 일렁이고, 그 속에서 눈빛이 켜져요
 add(0,560,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/260)),o=t>430?Math.max(0,1-(t-430)/130):1;glow(ax,ay+R*.1,R*2.1,'#8a5ad8',.4*e*o);blaze(ax,ay+R*.88,R*1.3,R*1.75*e,7,t*.8,3,FC,.82*o);eyes(ax,ay-R*1.05,R*.3,Math.min(1,Math.max(0,(t-170)/110))*o);});
 // ② 세 번 할퀴어요: 가는 발톱 자국 세 줄씩, 앞 자국은 옅게 남아 있어요
 [[TS[0],-.9,.14],[TS[1],PI+.9,.14],[TS[2],-.62,.1],[TS[2]+26,PI+.62,.1]].forEach(([T,an,bd],j)=>{const L=R*(j<2?3.3:3.9)*X,w=R*(j<2?.14:.165);
  add(T,tH-T+150,(k,p)=>{const t=p.age,q=Math.min(1,t/90),h=T+t-tH,a=h>0?Math.max(0,1-h/105):t<120?1:Math.max(j<2?0:.55,1-(t-120)/190);for(let i=0;i<3;i++){const o=(i-1)*R*.54;cut(bx-sin(an)*o,by+cos(an)*o,an,L*(i===1?1:.8),bd,w*(h>0?.8:t<130?1:.72),q,a,CC);}if(t<150)glow(bx,by,R*1.6,'#a870f0',.4*(1-t/150));});
  if(j!==3)setTimeout(()=>{sparks(bx,by,4,['#dcb4ff','#ffffff'],220,420);if(j===2)shk();},T+40);});
 // ③ 갈라진 틈에서 어둠이 새어 나왔다가 스르르 닫혀요
 bloom(bx,by,R*3.8,'#8f5ce0',tH,620,.55);fl1('#dcbcff',.24,200,tH);
 add(tH,820,(k,p)=>{const t=p.age,op=ez.out(cl((t-100)/190,0,1))*(t>420?Math.max(0,1-Math.pow((t-420)/290,2)):1),H0=R*1.45*Math.min(1,.3+t/260),W0=R*.36*op;
  if(t<280){const g=1-t/280;glow(bx,by,R*2.8,'#a36cf0',.65*g);glow(bx,by,R*1.4,'#ffffff',.6*g);}
  if(W0>.6){glow(bx,by,R*1.7,'#7a48cc',.5*op);const n=P.thin?14:26,sh=(mu)=>{const A=[],D=[];for(let i=0;i<=n;i++){const v=i/n*2-1,w=W0*mu*Math.pow(1-v*v,1.1)+.15,ox=(sin(v*5+t*.005)*.05+sin(v*11-t*.004)*.03)*R+v*R*.2;A.push([bx+ox-w,by+v*H0*(.9+.1*mu)]);D.push([bx+ox+w,by+v*H0*(.9+.1*mu)]);}return A.concat(D.reverse());};
   P.ga(.55);P.poly(sh(1.42),'#c9a6fa');P.ga(.7);P.poly(sh(1),'#7a55c0');P.ga(.7);P.poly(sh(.62),'#4b358a');P.ga(1);if(t<620)eyes(bx,by-R*.32,R*.16,op*op);
   for(let i=0;i<5;i++){const u=(t*.0016+i/5)%1,d=i%2?1:-1;P.halo(bx+d*R*(.3+1.1*u),by+(hz(i+3)-.5)*R*1.8-u*R*.7,R*(.34+.4*u),'#6f4ab4',.42*op*(1-u));}}});
 ring(bx,by,R*2.5,'#bb8cf6',tH,480,1,.25);eRingFlat(bx,gy,R*2.8,'#a878ea',tH,560);
 setTimeout(()=>{shk();sparks(bx,by,10,['#dcb4ff','#ffffff','#ffb0dc'],260,700,true);},tH);stop1(120,tH+80);
 return wait(1965);},
});
Object.assign(FX,{
// 유크시 · 염동 폭풍: 염력 구슬 다섯 개가 오망성을 그리며 소용돌이치다 한 덩이로 뭉쳐 날아가, 블랙홀처럼 빨아들인 뒤 폭풍처럼 터져요
psyorb(c){const m=mk(c,1.32),{S,ax,ay,bx,by,R,sc}=m,tC=520,tG=800,tH=1073,oy=ay-R*.6,gy=by+R*.73,ag=ay+R*.73,X=1+.08*(sc-1),
 OB=['#d886dc','#f6c1ef','#fff2fc',.72],OS=['#b596ee','#e0ceff','#ffffff',.82],PK='#f4a9e2',VI='#bf9df4',WH='#ffeafa',
 fly=u=>[lerp(ax,bx,u)+sin(PI*u)*R*.35,lerp(oy,by-R*.1,u)-sin(PI*u)*R*.25],
 // 둘레를 도는 작은 구슬들: 뒤쪽 것 먼저, 앞쪽 것 나중에 (ph 0=뒤 1=앞)
 bead=(x,y,rx,t,a,ph)=>{for(let i=0;i<5;i++){const an=i/5*TAU+t*.0066,tl=-.3,u=cos(an)*rx,v=sin(an)*rx*.36;if((sin(an)>=0)!==!!ph)continue;const X0=x+u*cos(tl)-v*sin(tl),Y0=y+u*sin(tl)+v*cos(tl);glow(X0,Y0,R*.4,VI,.4*a);bub(X0,Y0,R*(ph?.17:.13),OS,a*(ph?1:.7));}};
 dimH('#241236',.38,tH+600);
 // ① 염력 구슬이 떠오르고 작은 구슬이 둘레를 돌아요
 add(0,tC,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/400)),y=oy+sin(t*.007)*R*.06,rx=R*(1.9-.85*e);glow(ax,y,R*1.8,PK,.42*e);bead(ax,y,rx,t,Math.min(1,t/200),0);swirl(ax,y,rx,rx*.36,-.3,t*.0066,3.4,R*.05,WH,.5*e);bub(ax,y,R*.56*e*(1+.05*sin(t*.02)),OB,1);bead(ax,y,rx,t,Math.min(1,t/200),1);});
 motes(ax,oy,R*2,[WH,PK,VI],tC-40,14);eRingFlat(ax,ag,R*1.9,PK,80,560);
 // ② 스르르 날아가 상대를 감싸요
 add(tC,tG-tC,(k,p)=>{const t=p.age+tC,e=k*k*(3-2*k),[x,y]=fly(e);tailR(fly,Math.max(0,e-.5),e,R*.4,[[1.2,VI,.24,0],[.7,PK,.34,.25],[.28,'#ffffff',.5,.5]],1);glow(x,y,R*1.7,PK,.42);bead(x,y,R*1.05,t,1,0);bub(x,y,R*.56,OB,1);bead(x,y,R*1.05,t,1,1);});
 add(tG,tH-tG,(k,p)=>{const t=p.age+tG,e=ez.out(k),r=R*(.56+.95*e)*X,y=by-R*.1;glow(bx,y,R*2,PK,.36);bead(bx,y,R*(1.05+.75*e)*X,t,1,0);bub(bx,y,r*(1-.07*sin(PI*cl((k-.6)/.4,0,1))),OB,1-.42*e);P.ringGlow(bx,y,R*(2.6-1.1*k)*X,R*.035,PK,.55*k,1);bead(bx,y,R*(1.05+.75*e)*X,t,1,1);});
 // ③ 톡 터지며 염동의 바람이 휘돌아요
 bloom(bx,by,R*3.3,PK,tH,600,.4);fl1('#ffe9fb',.23,190,tH);rg(bx,by,R*3,WH,tH,540,.85);rg(bx,by,R*2.4,VI,tH+90,560,.75);eRingFlat(bx,gy,R*2.9,PK,tH,580);
 add(tH,840,(k,p)=>{const t=p.age,o=t<90?t/90:Math.pow(1-(t-90)/750,.8),w=1+.5*ez.out(k);P.halo(bx,by,R*2,'#e9b8ee',.3*o);
  for(let j=0;j<6;j++){const h=(j-2.5)*.36;swirl(bx,by-R*h,R*(1.45+.25*Math.abs(j-2.5)*.6)*w*X,R*.5*w,(j%2?.3:-.26),t*.0098+j*1.35,2.7,R*.13*(1-.4*k),[PK,VI,'#ffffff'][j%3],.74*o);}});
 for(let i=0;i<(P.thin?9:16);i++){const a0=i/16*TAU;add(tH,860,k=>{const e=ez.out(k),an=a0+e*2.6,d=R*(.5+2.3*e*(.6+.4*hz(i+3)))*X,x=bx+cos(an)*d,y=by+sin(an)*d*.62-k*R*.5,a=Math.min(1,(1-k)*1.8);if(i%4===0)bub(x,y,R*.15*(1-.4*k),OS,a);else{P.ga(a);P.rect(x,y,i%3?1:2,i%3?1:2,[WH,PK,VI][i%3]);P.ga(1);}});}
 setTimeout(()=>{shk();sparks(bx,by,9,[WH,'#ffffff'],250,700,true);},tH);stop1(120,tH+80);
  // 감싼 구슬 겉으로 염력이 지직거리고, 터지면 넓은 염동 회오리가 작은 구슬들을 휘말아 돌아요
 add(tG+20,tH-tG,(k,p)=>{const r=R*(.7+.95*ez.out(k))*X;arcO(bx,by-R*.1,r*1.02,fn(p),P.thin?3:5,.85*sin(PI*Math.min(1,k*.9+.08)),[VI,'#ffffff'],[PK,'#fff2fc'],.96);});
 add(tH+30,840,(k,p)=>{const t=p.age,o=t<110?t/110:Math.pow(Math.max(0,1-(t-110)/730),.9),w=ez.out(Math.min(1,k*1.6));for(let j=0;j<4;j++)swirl(bx,by+R*(.75-.5*j),R*(1.7+.95*w+.12*j)*X,R*(.62+.1*w),(j%2?.2:-.16),t*.0125+j*1.6,2.9,R*(j===1?.08:.15)*(1-.45*k),[VI,'#ffffff',PK,VI][j],(j===1?.5:.58)*o);const n=P.thin?5:8;for(let i=0;i<n;i++){const an=i/n*TAU+t*.0075,d=R*(1.1+1.9*ez.out(k))*X,x=bx+cos(an)*d,y=by+sin(an)*d*.55-k*R*.5;glow(x,y,R*.55,PK,.45*o);bub(x,y,R*.22*(1-.3*k),OS,o);}});
 rg(bx,by,R*3.9,PK,tH+180,620,.6);
return waitS(tH+800);},
// 마나피 · 해류포: 물줄기가 소용돌이치며 물구슬이 되고, 물 나선을 두른 굵은 물대포로 쏘아져 물보라 기둥과 물결이 퍼져요
aquaspiral(c){const m=mk(c,1.24),{S,ax,ay,bx,by,R,sc}=m,tC=490,tH=730,tE=1330,X=1+.08*(sc-1),dx=bx-ax,oy=ay-R*.35,dy=by-oy,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,gy=by+R*.749,ag=ay+R*.749,W=R*.385,
 WB=['#5aaeea','#a6dafa','#f2fbff',.72],BL='#7cc3f4',LB='#d5efff',
 // 물줄기 둘레를 감아 도는 해류 두 줄: 앞쪽은 희고 또렷하게, 뒤쪽은 옅은 파랑
 coil=(Lg,t,a,ph)=>{const n=P.thin?20:38,tw=Lg/R*1.05;for(let s=0;s<2;s++){let r=[],pz=null;const put=z=>{if(r.length>1)rib(r,v=>R*(z?.075:.055)*Math.min(1,Math.sin(v*PI)*1.6)+.2,z?'#f0faff':BL,(z?.9:.5)*a);};for(let i=0;i<=n;i++){const v=i/n,an=v*tw-t*.0165+s*PI,z=cos(an)>=0,o=sin(an)*W*(1.32+.1*sin(v*9))*Math.min(1,v*5+.25)*(v>.9?1-(v-.9)*4:1),q=[ax+ux*Lg*v+nx*o,oy+uy*Lg*v+ny*o];if(pz===null)pz=z;r.push(q);if(z!==pz){if(pz===!!ph)put(pz);r=[q];pz=z;}}if(pz===!!ph)put(pz);}};
 dimH('#0e2440',.38,tE+440);
 // ① 물방울이 모여 둥근 물구슬이 돼요
 add(0,tC+70,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/400)),o=t>tC?Math.max(0,1-(t-tC)/70):1;glow(ax,oy,R*1.8,BL,.42*e*o);for(let j=0;j<3;j++)swirl(ax,oy,R*(1.75-.8*e+.12*j),R*(1.3-.7*e),.1*(j-1),t*.0088+j*2.1,1.9,R*.075,j%2?'#ffffff':LB,.62*o);for(let i=0;i<9;i++){const q=(t*.0021+i/9)%1,an=i*2.4+q*2,d=R*2*(1-q*q);bub(ax+cos(an)*d,oy+sin(an)*d*.8,R*(.09+.08*hz(i)),WB,Math.min(1,q*4)*o);}bub(ax,oy,R*.6*e*(1+.04*sin(t*.03)),WB,o);});
 eRingFlat(ax,ag,R*2,BL,60,560);eRingFlat(ax,ag,R*1.6,LB,230,520);
 // ② 부드러운 물줄기가 해류를 두르고 뻗어 가요
 add(tC,tE-tC+260,(k,p)=>{const t=p.age,g=ez.out(cl(t/(tH-tC),0,1)),q=t>tE-tC?cl((t-(tE-tC))/260,0,1):0,a=1-q,w=W*(1-.75*q)*(.96+.04*sin(t*.05)),Lg=Math.max(3,(L+R*.1)*g),wo=u=>sin(u*7-t*.02)*R*.05;coil(Lg,t,a,0);jet(ax,oy,ux,uy,Lg,w,w*1.2,.1,wo,[[1.18,'#5fb0ea',.5],[.9,'#8fd0f7',.7],[.58,'#c8eafd',.75],[.24,'#ffffff',.7]],a);coil(Lg,t,a,1);
  for(let i=0;i<(P.thin?5:9);i++){const v=(t*.0019+hz(i))%1,o=(i%2?1:-1)*W*(1.5+.7*hz(i+4));bub(ax+ux*Lg*v+nx*o,oy+uy*Lg*v+ny*o,R*(.06+.07*hz(i+6)),WB,a*(1-v*.5));}glow(ax+ux*Lg,oy+uy*Lg,R*1.2,BL,.32*a);});
 // ③ 찰싹! 물방울이 튀고 잔물결이 번져요
 bloom(bx,by,R*3.2,BL,tH,620,.26);fl1('#e6f6ff',.22,190,tH);rg(bx,by,R*2.9,LB,tH,540,.85);rg(bx,by,R*2.3,BL,tH+90,560,.7);
 for(let j=0;j<3;j++)eRingFlat(bx,gy,R*(3-.3*j),j%2?LB:BL,tH+j*170,620);
 add(tH,tE-tH+300,(k,p)=>{const t=p.age,o=t>tE-tH?Math.max(0,1-(t-(tE-tH))/300):Math.min(1,t/80);P.halo(bx,by,R*1.6,'#cdeaff',.42*o);for(let i=0;i<(P.thin?8:14);i++){const v=(t*.0021+hz(i))%1,an=-PI/2+(hz(i+3)-.5)*3.1,d=R*(.5+1.7*v)*X;bub(bx+cos(an)*d,by+sin(an)*d*.85+R*1.5*v*v,R*(.09+.11*hz(i+5))*(1-.35*v),WB,o*Math.min(1,(1-v)*2.4));}});
 // ④ 물방울이 후드득 떨어지고 웅덩이가 잔잔해져요
 for(let i=0;i<(P.thin?9:16);i++){const an=-PI/2+(i/15-.5)*2.7,D0=R*(1.3+1.1*hz(i+2)),v0=R*(1.1+.9*hz(i+7));add(tE-20+(i*7%16)*9,720,k=>{const x=bx+cos(an)*D0*ez.out(Math.min(1,k*1.3)),y=by-v0*sin(PI*Math.min(1,k*1.1))+k*k*R*1.1;bub(x,y,R*(.1+.1*hz(i+4)),WB,Math.min(1,(1-k)*2.5));});}
 add(tH+60,tE-tH+620,(k,p)=>{const o=sin(PI*Math.min(1,k*1.05));pud(bx,gy+R*.05,R*1.7*ez.out(Math.min(1,k*2.5))*X,R*.46,p.age,3,['#7cc3f4','#b9e3fb','#ffffff'],.9*o);});
 setTimeout(()=>{shk();sparks(bx,by,8,['#ffffff',LB],250,680);},tH);stop1(120,tH+80);
  // 물이 왕관처럼 튀고 해류가 상대를 휘감아 돌다가, 마지막에 물기둥이 솟구쳐요
 const CSW=['#7cc3f4','#c8eafd','#ffffff'];
 for(const h of[-1,1])add(tH-10,640,k=>crown(bx,gy,R*X,cl(k*.8,0,.999),{n:16,H:2.2,sp:2.3,w:.16,sd:4,cs:CSW,half:h,f:.6}));
 add(tH+40,tE-tH+260,(k,p)=>{const t=p.age,D=tE-tH+260,o=Math.min(1,t/120)*Math.min(1,(D-t)/240);for(let j=0;j<3;j++)wavS(bx,by+R*(.7-.62*j),R*(1.8-.12*j)*X,R*.5,(j%2?.14:-.12),t*.0112+j*2.1,2.7,R*.25,[BL,LB,'#ffffff'],.9*o);});
 add(tE-10,580,(k,p)=>{const u=sin(PI*Math.min(1,k*1.02)),t=p.age;if(u>.03){spout(bx,gy+R*.1,R*3.5*u,R*.74,R*.44,'#8fd0f7',.5,t,.16);spout(bx,gy+R*.1,R*3.1*u,R*.47,R*.27,'#d5efff',.65,t,.2);spout(bx,gy+R*.1,R*2.6*u,R*.2,R*.1,'#ffffff',.7,t,.24);}crown(bx,gy,R*X,cl(k*.8,0,.999),{n:14,H:2.7,sp:2,w:.15,sd:8,cs:CSW,f:.6});});
 setTimeout(()=>{shk();sparks(bx,by,10,['#ffffff',LB,BL],270,700,true);},tE);
return wait(1715);},
// 피오네 · 물의파동: 맑은 물방울이 모여 물거품 구슬이 되고, 파문을 퍼뜨리며 날아가 터지면서 물결 왕관·물방울 비가 쏟아져요
bubblepulse(c){const{setTimeout,F,ring,stop1}=THEN,m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=480,tF=380,tH=tC+tF,
 BP=['#0a3a7a','#2a86e8','#5fd0ff','#c4f4ff','#ffffff'],bow=Math.min(Math.hypot(bx-ax,by-ay)*.16,R*2.4),
 at=u=>{const e=u*u*.45+u*.55;return[ax+(bx-ax)*e,ay+(by-ay)*e-sin(u*PI)*bow];},
 bub=(x,y,r,al)=>{r=Math.max(2,r);P.ga(.3*al);P.disc(x,y,Math.max(1,r-1),BP[2]);P.ga(.9*al);P.ring(x,y,r,BP[3],1);P.ga(al);P.rect(x-r*.45,y-r*.5,Math.max(1,r*.28),Math.max(1,r*.2),BP[4]);P.ga(1);},
 orb=(x,y,r,al,t)=>{r=Math.max(2,r*(1+.05*sin(t*.02)));P.ga(.5*al);P.disc(x,y,r,BP[1]);P.ga(.55*al);P.disc(x-r*.1,y-r*.1,Math.max(1,r*.78),BP[2]);P.ga(.5*al);P.disc(x-r*.25,y-r*.28,Math.max(1,r*.4),BP[3]);P.ga(al);P.ring(x,y,r,BP[4],1);P.rect(x-r*.5,y-r*.55,Math.max(2,r*.3),Math.max(1,r*.18),BP[4]);P.px(x+r*.45,y+r*.4,BP[3]);P.ga(1);};
 vig('#031c48',.38,tH+1100,0);
 // ① 기 모으기: 물방울이 소용돌이치며 모여 구슬이 자라요
 add(0,tC,(k,p)=>{const e=ez.in(k);glow(ax,ay,R*(.9+1.3*e),BP[1],.42*e);
  for(let i=0;i<14;i++){const a0=hz(i+1)*TAU+k*5*(i%2?1:-1),d=R*(2.3*(1-ez.out(k))+.35)*(.6+.7*hz(i+5));bub(ax+cos(a0)*d,ay+sin(a0)*d*.8,R*(.07+.1*hz(i+9)),.4+.6*k);}
  orb(ax,ay,R*.8*ez.out(k),.9,p.age);});
 ring(ax,ay,R*2.2,BP[3],tC*.3,420,1);ring(ax,ay,R*2.9,BP[2],tC*.55,420,1);
 // ② 비행: 구슬이 파문을 퍼뜨리며 곡선을 그리고 날아가요
 add(tC,tF,(k,p)=>{const g=Math.min(1,p.age/tF),[hx,hy]=at(g);
  for(let j=9;j>=1;j--){const u=Math.max(0,g-j*.05),[x,y]=at(u),f=1-j/10;bub(x+sin(p.age*.02+j)*R*.12,y+cos(p.age*.017+j)*R*.1,R*.42*f,f*.85);}
  for(let q=0;q<2;q++){const ph=((p.age*.0032+q*.5)%1);P.ga(.75*(1-ph));P.ring(hx,hy,Math.max(2,R*(.95+ph*1.3)),BP[3],1,true);}P.ga(1);
  glow(hx,hy,R*2.4,BP[2],.55);glow(hx,hy,R*1.3,BP[3],.45);orb(hx,hy,R*.82,1,p.age);});
 // ③ 명중: 물이 톡 튀고, 커다란 물방울이 상대를 감싸 둥실 떠올랐다가 터지며 작은 물방울로 흩어져요
 const T2=640,gy=by+R*.95,cs=[BP[2],BP[3],BP[4]],upB=t=>by-R*.35*ez.out(cl((t-180)/420,0,1))+sin(t*.008)*R*.06;
 add(tH,T2,(k,p)=>{const t=p.age,g=ez.out(cl(t/240,0,1)),wb=.05*sin(t*.016)*(1-k*.6),r=R*2.15*g*(1+wb),Y=upB(t);
  glow(bx,by,R*(1.4+2.2*g),BP[1],.45);if(t<260)glow(bx,by,R*(1+2.4*g),BP[3],.95*(1-t/260));
  crown(bx,gy,R,cl(t/620,0,1),{n:12,H:1.7,sp:2.6,w:.17,sd:5,cs,half:-1});
  P.ga(.2);P.disc(bx,Y,r,BP[1]);P.ga(.14);P.disc(bx-r*.08,Y-r*.1,r*.82,BP[2]);P.ga(.8);P.ringGlow(bx,Y,r*.94,Math.max(1.4,R*.15),BP[2],.7,1);P.ga(.95);P.ring(bx,Y,r,BP[4],1);
  P.arc(bx,Y,r*.8,PI*1.08,PI*1.4,BP[4],2);P.disc(bx-r*.12,Y-r*.79,Math.max(1,R*.07),BP[4]);P.ga(.6);P.arc(bx,Y,r*.84,PI*.12,PI*.38,BP[3],1);P.ga(1);
  crown(bx,gy,R,cl(t/620,0,1),{n:12,H:1.7,sp:2.6,w:.17,sd:5,cs,half:1});
  for(let i=0;i<(P.thin?7:12);i++){const v=(t*.0012+hz(i+3))%1;if(v*830>t)continue;bub(bx+(hz(i*3)-.5)*R*4.6+sin(v*8+i)*R*.2,gy-v*R*3.6,R*(.1+.17*hz(i*5)),Math.min(1,(1-v)*4)*.95);}});
 eRingFlat(bx,gy,R*3,BP[2],tH,680);eRingFlat(bx,gy,R*4.2,BP[3],tH+140,760);
 add(tH+T2,560,(k)=>{const e=ez.out(k),a=1-k,Y=upB(T2);if(k<.3)glow(bx,Y,R*(2.2+.8*k),BP[3],.8*(1-k/.3));
  for(let i=0;i<14;i++){const an=i/14*TAU+.15*hz(i),d=R*(2.15+1.7*e),x=bx+cos(an)*d,y=Y+sin(an)*d+R*1.1*k*k,L=R*.5*(1-k);P.ga(a);P.line(x,y,x-cos(an)*L,y-sin(an)*L,i%2?BP[4]:BP[3],1);P.disc(x,y,Math.max(1,R*.09*(1-k*.5)),i%2?BP[3]:BP[4]);}P.ga(1);
  for(let i=0;i<9;i++){const an=i*2.4,d=R*(1.2+1.9*e)*(.6+.5*hz(i));bub(bx+cos(an)*d,Y+sin(an)*d*.8-R*1.2*k,R*(.13+.18*hz(i*5)),Math.min(1,a*2));}});
 eRingFlat(bx,gy,R*3.8,BP[3],tH+T2+30,520);
 stop1(100,tH+60);setTimeout(()=>{fl0('#d9f1ff');shk();setTimeout(shk,150);setTimeout(shk,T2+100);
  F.debris(bx*F.S(),by*F.S(),{n:16,cols:[BP[4],BP[3],BP[2]],sp:220,g:300,dur:760,sz:2,up:true,draw:(a,b,s2,c2,k)=>{P.ga(1-k*.6);P.disc(a,b,Math.max(1,s2*.55),c2);P.ga(1);}});},tH);
 return waitS(tH+1000);},
// 미라이돈 · 일렉트릭 드라이브: 푸른 번개를 두른 질주가 목표를 꿰뚫어요
voltdrive(c){const m=mk(c,1.32),{S,ax,ay,bx,by,R,sc}=m,tC=440,tH=745,gy=by+R*.717,ag=ay+R*.717,X=1+.08*(sc-1),dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,oy=ay-R*.3,
 OB=['#4a62c8','#5f8ff0','#7fc8ff','#b5ecff','#ecfbff','#ffffff'],CY='#8fdcff',LC='#e6faff',VI='#ab9dff',AC=[CY,'#ffffff'],AV=[VI,'#f3efff'],BC=['#5ab8ff','#b9ecff','#ffffff'],BV=['#8a74ff','#d3c8ff','#ffffff'],
 tri=u=>{const v=(u*2+.25)%1;return v<.5?4*v-1:3-4*v;},
 // 번개처럼 꺾이며 달리는 길
 fly=u=>{const o=tri(u)*R*1.25*sin(PI*Math.min(1,u*1.02));return[lerp(ax,bx,u)+nx*o,lerp(oy,by,u)+ny*o];};
 vig('#0e1640',.42,tH+860,0);
 // ① 빛바퀴가 엔진처럼 돌며 전기가 차올라요
 add(0,tC,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/340)),f=Math.floor(t/70);glow(ax,oy,R*2.4,CY,.46*e);P.halo(ax,ag,R*2,VI,.38*e);for(let j=0;j<5;j++)swirl(ax,ay+R*(.7-.42*j),R*(1.95-.2*Math.abs(j-1.5))*e,R*.52*e,j%2?.12:-.12,t*(.012+.007*k)*(j%2?1:-1)+j*1.6,j%2?2.6:-2.6,R*.12,j%2?VI:CY,.85*e);
  for(let i=0;i<3;i++){const a0=i/3*TAU+f*.9,d=R*(1.5+.4*hz(f+i));bolt3(ax+cos(a0)*d,oy+sin(a0)*d*.8,ax,oy,R*.07,f*3+i,.7*e,i%2?BV:BC,0);}orbP(ax,oy,R*.66*e,t,OB,1);arcO(ax,oy,R*.98*e,f,4,.95*e,AC,AV);});
 motes(ax,oy,R*2.5,['#ffffff',CY,VI],tC-40,18);eRingFlat(ax,ag,R*2.4,CY,60,520);rg(ax,oy,R*2.6,LC,tC-20,440,.85);rg(ax,oy,R*1.9,VI,tC+40,420,.7);
 // ② 번개처럼 꺾이며 순식간에 달려가요 (지나간 길에 번개가 남아요)
 add(tC,tH-tC+330,(k,p)=>{const t=p.age,q=cl(t/(tH-tC),0,1),e=q*q*(1.5-.5*q),tl=t>tH-tC?(t-(tH-tC))/330:0,o=1-tl,[x,y]=fly(e),u0=Math.max(0,e-.9),n=P.thin?18:30,pts=[];for(let i=0;i<=n;i++)pts.push(fly(lerp(u0,e,i/n)));
  for(const[w,cc,al]of[[.62,VI,.3],[.36,CY,.6],[.16,'#ffffff',.92]])rib(pts,u=>R*w*Math.pow(u,.6)*capR(u)*(1-.75*tl)+.2,cc,al*o);const f=Math.floor(t/52);for(let i=0;i<3;i++){const a=fly(lerp(u0,e,.12+.28*i+.1*hz(f+i))),b=fly(lerp(u0,e,.34+.28*i));arcZ(a[0],a[1],b[0],b[1],f*5+i,.8*o,i%2?AV:AC,R*.55);}
  if(q<1){glow(x,y,R*2.1,CY,.6);orbP(x,y,R*.66,t+tC,OB,1);arcO(x,y,R*1.02,Math.floor(t/50),4,.95,AC,AV);}});
 // ③ 전기 폭발: 십자로 스치는 빛 · 둥근 번개 우리 · 하늘에서 떨어지는 번개 셋
 for(const[an,d,cc]of[[-.32,0,VI],[PI+.42,45,CY]])add(tH+d,460,(k,p)=>{const t=p.age;cut(bx,by,an,R*6*X,.06,R*.2*(t<150?1:1-(t-150)/330),Math.min(1,t/70),t<170?1:Math.max(0,1-(t-170)/290),[cc,'#cdf1ff','#ffffff']);});
 add(tH,620,(k,p)=>{const t=p.age,f=Math.floor(t/75),o=t<300?1:Math.max(0,1-(t-300)/320),e=ez.out(Math.min(1,t/170));glow(bx,by,R*2.4,CY,.42*o);P.ga(.22*o);P.disc(bx,by,R*(1.1+.75*e)*X,'#9adcff');P.ga(1);arcO(bx,by,R*(1.05+.8*e)*X,f,6,.95*o,AC,AV,.92);arcO(bx,by,R*(.7+.5*e)*X,f+9,4,.8*o,AV,AC,.92);});
 for(const[d,q,s]of[[70,-1.6,3],[140,1.7,8],[215,-.3,13]]){const x=bx+q*R*X,y=gy+R*(s>12?.42:.12);add(tH+d,290,(k,p)=>{const f=Math.floor(p.age/60),o=k<.42?1:1-(k-.42)/.58;bolt3(x+(hz(s)-.5)*R*1.6,by-R*4.6,x,y,R*.15,f*5+s,o,s===8?BV:BC,3);glow(x,y,R*1.2,LC,.55*o);});eRingFlat(x,y,R*1.5,s===8?VI:CY,tH+d,420);}
 grand(bx,by,R,tH,['#ffffff',LC,CY,VI],{q:1});eRingFlat(bx,gy,R*3.8,CY,tH,640);eRingFlat(bx,gy,R*2.8,VI,tH+110,560);dustRing(bx,gy,R*2.2,tH,760,['#efe7d2','#d9ceb0']);
 // ④ 몸 둘레와 바닥에 남은 전기가 지직거려요
 add(tH+260,820,(k,p)=>{const t=p.age,f=Math.floor(t/90),o=Math.pow(1-k,1.1);for(let i=0;i<7;i++){const fl=i>3,a0=(fl?i/3*TAU:0)+hz(f*3+i)*TAU,rr=R*(fl?2.2:1.15+.4*hz(f+i))*X,yy=fl?gy:by,q=fl?.29:.8;arcZ(bx+cos(a0)*rr,yy+sin(a0)*rr*q,bx+cos(a0+.8)*rr,yy+sin(a0+.8)*rr*q,f*5+i,.9*o,i%2?AV:AC,R*.24);}for(let i=0;i<10;i++){const v=(t*.0016+hz(i))%1;P.ga(o*sin(PI*v));P.rect(bx+(hz(i+3)-.5)*R*4.4,gy-v*R*2.6,i%3?1:2,i%3?1:2,i%2?LC:VI);P.ga(1);}});
 boomL(bx,by,tH,'#eaf8ff',['#ffffff',LC,VI]);
 return waitS(tH+945);},
// 블리자포스 · 프리즈 랜스: 얼음 창들이 허공에 맺혔다가 연달아 꽂혀요
icelance(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=440,gap=120,N=5,tH=tC+N*gap+60,ang=Math.atan2(by-ay,bx-ax),
 IC=['#0a2a5a','#2a9bd8','#9fe0ff','#d9f6ff','#ffffff'];
 vig('#04163a',.42,tH+1000,0);
 gather(ax,ay,R*1.5,[IC[2],IC[3],IC[4]],tC,20);
 const OF=[[-1.6,-1.8],[1.3,-2.2],[-2.2,-.4],[2,-1],[0,-2.9]];
 // 얼음 창: 참고 도트 이미지(1170x378)의 좌표를 그대로 옮겼어요. 긴 얼음 자루 + 가시 달린 수정 날밑 + 분홍 무늬가 박힌 창날 + 뒤쪽 수정 장식
 const ZI={o:'#12306a',d:'#3563a1',m:'#5f95cf',l:'#8ecef1',h:'#c5ecf6',w:'#f4feff',pk:'#d79ac0',pd:'#a37896',it:'#9fc4ec',ib:'#8a82bc'},
 ZS=(()=>{const R=a=>a.map(([x,y])=>[x,356-y]),S=[];
  let VS=1.15;const add=(c,pts,ol)=>S.push({c,g:pts.map(([x,y])=>[(x-700)/608,(y-178)/608*VS]),o:ol});
  // 자루(창대): 뒤쪽 장식 없이 길게 뻗은 얼음 막대
  const X0=-430;
  add('m',[[X0,150],[630,152],[630,204],[X0,204]],1);
  add('h',[[X0,152],[630,152],[630,163],[X0,164]]);
  add('w',[[X0+60,154],[560,154],[560,158],[X0+60,158]]);
  add('l',[[X0,164],[630,164],[630,177],[X0,177]]);
  for(let x=X0+20;x<600;x+=48)add('d',[[x,178],[x+34,178],[x+26,190],[x-6,190]]);
  add('h',[[X0,190],[630,190],[630,195],[X0,195]]);
  add('l',[[X0,195],[630,195],[630,202],[X0,203]]);
  VS=.95;
  const head=[[632,98],[670,112],[700,132],[740,96],[770,128],[815,95],[850,112],[1000,142],[1155,177],[1050,206],[950,230],[880,246],[815,250],[775,222],[745,248],[700,224],[665,244],[632,252],[645,215],[632,204],[632,152],[645,140]];
  add('m',head,1);
  // 날밑·창날: 윗면은 밝게, 아랫면은 진하게
  add('l',[[645,140],[670,112],[700,132],[740,96],[770,128],[815,95],[850,112],[1000,142],[1155,177],[700,178]]);
  add('h',[[850,112],[1000,142],[1155,177],[1010,156],[870,126]]);
  add('h',[[740,96],[770,128],[752,150],[730,130]]);
  add('h',[[815,95],[850,112],[838,142],[812,124]]);
  add('h',[[632,98],[670,112],[668,150],[648,140]]);
  add('d',[[632,252],[665,244],[668,210],[645,215]]);
  add('d',[[745,248],[775,222],[760,200],[738,222]]);
  add('d',[[815,250],[880,246],[950,230],[1050,206],[1155,177],[1050,196],[960,214],[880,226],[820,232]]);
  add('l',[[700,224],[745,248],[738,222],[708,206]]);
  // 분홍 무늬: 두 개의 마름모가 이어진 모양 + 안쪽 면
  add('pk',[[685,178],[708,158],[745,160],[766,178],[745,196],[708,196]]);
  add('pk',[[766,178],[782,157],[865,147],[960,161],[1050,177],[960,193],[872,203],[782,198]]);
  add('it',[[700,178],[712,166],[742,167],[755,178]]);
  add('ib',[[700,178],[755,178],[742,190],[712,190]]);
  add('it',[[790,178],[800,164],[865,157],[955,167],[1030,178]]);
  add('ib',[[790,178],[1030,178],[955,189],[870,197],[800,192]]);
  add('h',[[850,178],[866,158],[880,178]]);
  add('d',[[850,178],[866,198],[880,178]]);
  return S;})();
 let sp=window.__iceLanceCv;
 if(!sp){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const it of ZS)for(const[u,v]of it.g){if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v;}
  const S0=80,pad=4,W=Math.ceil((x1-x0)*S0)+pad*2,H=Math.ceil((y1-y0)*S0)+pad*2,ox=-x0*S0+pad,oy=-y0*S0+pad;
  sp=window.__iceLanceCv={S0,ox,oy,cv:bake(W,H,B=>{const T=(it,px,py)=>it.g.map(([u,v])=>[ox+u*S0+px,oy+v*S0+py]);
   for(const it of ZS){if(!it.o)continue;for(const[px,py]of[[1,0],[-1,0],[0,1],[0,-1]])B.poly(T(it,px,py),ZI.o);}
   for(const it of ZS)B.poly(T(it,0,0),ZI[it.c]);})};}
 const lance=(x,y,rot,L,w,al)=>{const LL=L*.84*.7;P.blit(sp.cv,x,y,{rot,sc:LL/sp.S0,a:al,ox:sp.ox,oy:sp.oy});};
 for(let j=0;j<N;j++){const t0=tC+j*gap,o=OF[j],tx=bx+(hz(j*3)-.5)*R*1.6,ty=by+(hz(j*5+1)-.5)*R*1.2,x0=ax+o[0]*R,y0=ay+o[1]*R,ra=Math.atan2(ty-y0,tx-x0);
  add(0,t0+260,(k,p)=>{const t=p.age,fm=ez.out(Math.min(1,t/260));if(t>t0)return;glow(x0,y0,R*1.4*fm,IC[2],.45*fm);lance(x0,y0,ra,R*(1.4+.5*fm),R*.28,fm);if(t>t0-140){F.spark4(x0+cos(ra)*R*1.2,y0+sin(ra)*R*1.2,2,IC[4],IC[3]);}});
  add(t0,260,(k)=>{const g=ez.in(k),x=lerp(x0,tx,g),y=lerp(y0,ty,g),nq=P.thin?2:4;for(let q=1;q<=nq;q++){const t=Math.max(0,g-q*.1);glow(lerp(x0,tx,t),lerp(y0,ty,t),R*(1.1-q*.18),IC[2],.5-q*.1);}lance(x,y,ra,R*1.8,R*.3,1);});
  add(t0+260,420,(k)=>{const a=1-k,e=ez.out(k);glow(tx,ty,R*(1+1.6*e),IC[2],.6*a);for(let i=0;i<7;i++){const an=i/7*TAU+j,LL=R*(.8+1.6*e)*(i%2?.6:1);P.ray(tx,ty,an,LL,Math.max(1,R*.08*(1-k)),i%2?IC[3]:IC[4],.9*a);}
   });
  add(t0+260,tH+230-(t0+260),(k,p)=>{const t=p.age,q=sin(t*.09)*R*.05*Math.max(0,1-t/260),D=tH+230-(t0+260),a=Math.min(1,(D-t)/70);lance(tx+cos(ra)*(R*.12*ez.out(Math.min(1,t/70))+q),ty+sin(ra)*(R*.12*ez.out(Math.min(1,t/70))+q),ra,R*1.72,R*.28,a);});
  ring(tx,ty,R*1.6,IC[3],t0+260,380,1);
  setTimeout(()=>{shk();},t0+260);}
 add(tH+200,900,(k)=>{const e=ez.out(k),a=1-k,nr=P.thin?8:12,ns=P.thin?12:20;glow(bx,by,R*(1.8+3.4*e),IC[1],.6*a);glow(bx,by,R*(.9+1.7*e),IC[3],.8*a);
  for(let i=0;i<nr;i++){const an=i/nr*TAU+.1,LL=R*(2+3*e)*(i%2?.62:1);P.ray(bx,by,an,LL,Math.max(1,R*.12*(1-k)),i%2?IC[3]:IC[4],.9*a);}
  P.ga(a);for(let i=0;i<ns;i++){const an=hz(i)*TAU,v=R*(1.5+3*hz(i+4)),t=Math.min(1,k*1.2);F.spark4(bx+cos(an)*v*t,by+sin(an)*v*t*.8+R*1.2*t*t,i%4===0?2:1,i%2?IC[3]:IC[4],'#ffffff');}P.ga(1);});
 for(let j=0;j<3;j++)ring(bx,by,R*(2.6+j*1.4),[IC[4],IC[3],IC[2]][j],tH+200+j*90,620,j?1:2);
 F.debris(bx*m.S,by*m.S,{n:16,cols:[IC[2],IC[3],IC[1]],sp:350,g:460,dur:840,sz:3,delay:tH+200,pre:.06,draw:(a2,b2,s2,cc,kk,p,ph)=>{shard(a2,b2,ph+kk*5,s2*1.3,cc,.95);shard(a2,b2,ph+kk*5,s2*.6,'#ffffff',.8);P.ga(1);}});
 setTimeout(()=>{F.hold(150);F.flash('#e6f8ff');shk();setTimeout(shk,150);sparks(bx,by,24,[IC[4],IC[3],IC[2]],330,800,true);},tH+200);
 return waitS(tH+1100);},
// 쉐이미 · 꽃잎 폭풍: 꽃잎이 소용돌이치며 몰아쳐요
petalstorm(c){const m=mk(c,1.3),{S,ax,ay,bx,by,R,sc}=m,tF=440,tH=1001,gy=by+R*.728,ag=ay+R*.677,X=1+.08*(sc-1),OP=OGE_PAL[c.sf||0]||OGE_PAL[0],pk=!!(c.k&&c.k.c==='#ffd9ec'),
 // 쉐이미는 분홍 꽃잎, 오거폰은 가면마다 정해진 꽃잎 빛깔
 C1=pk?['#ee8fb8','#ffc4dc','#fff0f6']:[mixH(OP.PT[1],OP.PT[2],.55),OP.PT[2],OP.PT[4]],C2=pk?['#ffb3d1','#ffe0ec','#ffffff']:[OP.PT[2],OP.PT[3],OP.PT[4]],C3=pk?['#6cb244','#a9df6c','#4c8637']:[OP.GR[0],OP.GR[1],OP.GR[2]],LT=C2[1],MD=C1[1],
 dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,N=P.thin?18:30,CSL=[C1,C2,C1,C2,C3],
 way=(u,s)=>{const o=sin(u*PI*1.7)*R*1.05+s*R*.75*sin(PI*Math.min(1,u*1.1));return[lerp(ax,bx,u)+nx*o,lerp(ay-R*.1,by,u)+ny*o];},
 // 꽃잎 하나하나: 발밑에서 맴돌다 → 물결 길을 타고 날아가 → 상대 둘레를 돌고 → 흩날려 떨어져요
 A=(i,t)=>{const a=i*2.4+t*.0052,d=R*(.75+.85*hz(i))*Math.min(1,.35+t/420);return[ax+cos(a)*d,ay+R*.15+sin(a)*d*.42-R*.9*hz(i+7)*Math.min(1,t/420)];},
 B=(i,t)=>{const h=t-tH,a=i*2.4+h*.0088,d=R*(.95+.95*hz(i+3))*X*(1+.12*sin(h*.008+i)),tl=(i%3-1)*.45,u=cos(a)*d,v=sin(a)*d*.42;return[bx+u*cos(tl)-v*sin(tl),by+(hz(i+5)-.5)*R*.9+u*sin(tl)+v*cos(tl)];},
 pos=(i,t)=>{const t0=tF+(i%15)*15+hz(i)*30,T=350;if(t<t0)return[...A(i,t),1];const k=(t-t0)/T;if(k<1){const e=k*k*(3-2*k),[x0,y0]=A(i,t0),[x1,y1]=B(i,t0+T),s=(hz(i+2)-.5)*2,[u,v]=way(e,s),[u0,v0]=way(0,s),[u1,v1]=way(1,s);return[u+(x0-u0)*(1-e)+(x1-u1)*e,v+(y0-v0)*(1-e)+(y1-v1)*e,1];}
  const tD=tH+330+(i%6)*22;if(t<tD)return[...B(i,t),1];const q=(t-tD)/760;if(q>=1)return null;const[x,y]=B(i,tD),an=Math.atan2(y-by,x-bx),e=ez.out(Math.min(1,q*1.5));return[x+cos(an)*R*1.3*e+sin(q*7+i)*R*.25,y+sin(an)*R*.8*e+q*q*R*2,Math.min(1,(1-q)*2)];};
 dimH(pk?'#2a1024':OP.v,pk?.34:.4,tH+640);
 add(0,tF+120,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/300)),o=t>tF?Math.max(0,1-(t-tF)/120):1;glow(ax,ay,R*2,MD,.36*e*o);for(let j=0;j<3;j++)swirl(ax,ay+R*(.55-.5*j),R*(1.6-.25*j)*e,R*.5*e,.08*(j-1),t*.0085+j*2.1,2.1,R*.075,j%2?'#ffffff':LT,.5*o);});
 add(tF,tH-tF+80,(k,p)=>{const t=p.age,u=t/(tH-tF),e=Math.min(1,u*u*(3-2*Math.min(1,u))),o=u>1?Math.max(0,1-(u-1)*7):1;for(let j=0;j<3;j++){const s=(j-1)*.8,f=v=>way(v,s);tailR(f,Math.max(0,e-.45),e,R*(j===1?.3:.2),[[1.3,MD,.2,0],[.7,LT,.32,.25],[.3,'#ffffff',.4,.5]],o);}});
 // 맞은 자리에 큰 꽃이 옅게 피어나요
 add(tH-10,600,(k,p)=>{const t=p.age,op=1-Math.pow(1-cl(t/300,0,1),3),o=t>330?Math.max(0,1-(t-330)/270):1;P.halo(bx,by,R*2.3,LT,.34*o);for(let l=0;l<2;l++)for(let i=0;i<5;i++){const an=i/5*TAU-PI/2+l*TAU/10+t*.0003*(l?-1:1),r=R*(l?.72:1.12)*op*X;ptl(bx+cos(an)*r*.92,by+sin(an)*r*.92,R*(l?1:1.55)*(.35+.65*op),an,l?C2:C1,(l?.72:.55)*o);}P.ga(.85*o);P.disc(bx,by,R*.24*op,'#ffe08a');P.disc(bx,by,R*.12*op,'#fff8dc');P.ga(1);});
 add(tH-60,720,(k,p)=>{const t=p.age,o=t<120?t/120:t>420?Math.max(0,1-(t-420)/300):1;for(let j=0;j<4;j++)swirl(bx,by+R*(.6-.42*j),R*(1.95-.18*j)*X,R*.58,(j%2?.22:-.2),t*.0105+j*1.7,2.2,R*.085,j%2?'#ffffff':LT,.55*o);});
 add(0,tH+1200,(k,p)=>{const t=p.age;for(let i=0;i<N;i++){const q=pos(i,t);if(!q)continue;ptl(q[0],q[1],R*(.3+.13*hz(i+1)),i*1.7+t*.007*(i%2?1:-1),CSL[i%5],q[2]*Math.min(1,t/160));}});
 fl1(pk?'#ffe6f1':OP.f,.2,190,tH);bloom(bx,by,R*3.3,MD,tH,560,.13);rg(bx,by,R*3,LT,tH,540,.8);rg(bx,by,R*2.2,'#ffffff',tH+70,480,.5);eRingFlat(bx,gy,R*2.8,LT,tH,560);
 setTimeout(()=>{shk();sparks(bx,by,9,[LT,'#ffffff'],250,680);},tH);stop1(120,tH+80);
  // 발밑에 작은 꽃이 둥글게 하나씩 피어나요
 add(60,tF+60,(k,p)=>{const t=p.age,o=t>tF-60?Math.max(0,1-(t-tF+60)/120):1,n=P.thin?6:9;for(let i=0;i<n;i++){const g=ez.out(cl((t-i*26)/260,0,1));if(g<=.05)continue;const a=i/n*TAU+.3,x=ax+cos(a)*R*1.8,y=ag+sin(a)*R*.52;for(let j=0;j<5;j++){const b=j/5*TAU+a;ptl(x+cos(b)*R*.17*g,y+sin(b)*R*.14*g,R*.3*g,b,i%2?C1:C2,.92*o);}P.ga(o*g);P.rect(x-1,y-1,2,2,'#ffe08a');P.ga(1);}});
 // 맞는 순간 꽃잎이 사방으로 터지고, 꽃보라가 상대를 감아 올라가요
 add(tH+40,780,k=>{const e=ez.out(k),n=P.thin?9:16;for(let i=0;i<n;i++){const an=i/n*TAU+.2,d=R*(.5+(2.1+.7*hz(i+3))*e)*X;ptl(bx+cos(an)*d,by+sin(an)*d*.8+k*k*R*.9,R*(.54-.16*k)*(.8+.4*hz(i)),an+k*(i%2?3:-3),i%2?C2:C1,Math.min(1,(1-k)*1.9));}});
 add(tH+60,820,(k,p)=>{const o=sin(PI*Math.min(1,k*1.08));for(let j=0;j<4;j++)swirl(bx,gy-R*(.15+.95*j),R*(1.4+.28*j)*X,R*(.44+.06*j),.06*(j%2?1:-1),p.age*.0115+j*1.4,2.5,R*.12,j%2?'#ffffff':LT,.55*o);});
 add(tH+120,960,k=>{const n=P.thin?10:18;for(let i=0;i<n;i++){const u=k*1.35-i/n*.35;if(u<=0||u>=1)continue;const an=i*2.4+u*9,w=R*(1.15+.95*u)*X;ptl(bx+cos(an)*w,gy+R*.2-u*R*4.1+sin(an)*w*.3,R*.38,an*1.6,i%3?C2:C1,Math.sin(PI*u));}});
return wait(2103);},
// 타입:널 · 멀티어택: 실제 몸이 잔상을 끌며 5번 연달아 돌진하고(때릴 때마다 다른 속성 색), 마지막엔 헬멧이 번쩍이며 무지개빛으로 들이받아요
// 몸은 DOM 복제본(transform만 사용)으로 움직여서 가볍고, 이펙트는 캔버스에 그려요. 저사양 설정이면 기본 이펙트로 바뀌어요.
typenull(c){const m=mk(c),{S,ax,ay,bx,by,R}=m;
 let img=null;try{let ba=0;c.fromEl.querySelectorAll('img').forEach(n=>{const r=n.getBoundingClientRect(),a=r.width*r.height;if(a>ba&&r.width>8&&r.height>8){ba=a;img=n;}});}catch(e){}
 if(!img||!img.getBoundingClientRect||!document.body.animate)return FX.bodyrush(c);
 const TP=[['#ff5a2a','#ffd45c'],['#2f86ff','#c9e8ff'],['#ffd91a','#fffbc0'],['#43c85a','#dcffc4'],['#c45cff','#ffd6ff']],W='#ffffff',
  dx=bx-ax,dy=by-ay,Ln=Math.hypot(dx,dy)||1,ux=dx/Ln,uy=dy/Ln,nx=-uy,ny=ux,
  tC=440,gap=130,N=5,T0=tC-60,tw=60+N*gap+100,tFh=tw+170,tHB=T0+tFh,D=tFh+620;
 const star=(x,y,r,rot,c1,c2,al)=>{const p1=[],p2=[];for(let i=0;i<10;i++){const an=rot+i/10*TAU,rr=r*(i%2?.45:1);p1.push([x+cos(an)*rr,y+sin(an)*rr]);p2.push([x+cos(an)*rr*.58,y+sin(an)*rr*.58]);}P.ga(al);P.poly(p1,c1);P.poly(p2,c2);P.ga(1);};
 vig('#0a0a14',.34,tHB+1000,0);
 // ① 힘 모으기: 여러 속성의 빛이 차례로 번갈아 모이고, 헬멧이 번쩍해요
 gather(ax,ay,R*1.6,[TP[0][1],TP[1][1],TP[3][1]],tC,18);
 add(0,tC,(k)=>{const e=ez.in(k);glow(ax,ay,R*(.9+1.3*e),TP[Math.floor(k*7)%5][0],.5*e);glow(ax,ay,R*(.4+.7*e),W,.4*e);});
 ring(ax,ay,R*2.2,TP[2][1],tC*.5,340,1);
 add(tC-170,170,(k)=>{flare(ax,ay-R*.2,R*(.7+.9*k),W,Math.sin(k*PI),0);});
 // ② 몸이 직접 돌진 (복제 이미지 + 잔상 2장, transform만 사용)
 const hp=[];for(let j=0;j<N;j++)hp.push({x:bx+(hz(j*3+2)-.5)*R*1.8,y:by+(hz(j*5+1)-.5)*R*1.5});
 const sp=SPD;window.setTimeout(()=>{try{
  const sr=img.getBoundingClientRect(),sx=sr.left+sr.width/2,sy=sr.top+sr.height/2,Rp=R*S,pv=img.style.visibility;
  let flip=false;try{const t=getComputedStyle(img).transform;flip=!!t&&t!=='none'&&new DOMMatrix(t).a<0;}catch(e){}
  const tf=(x,y,s,r)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${s})${flip?' scaleX(-1)':''}`,
   rel=(px,py)=>[px-sx,py-sy],kf=[],K=(t,p,s,r,e)=>kf.push({transform:tf(p[0],p[1],s,r),offset:t/D,easing:e||'ease-out'});
  K(0,[0,0],1,0);K(60,[-ux*Rp*.35,-uy*Rp*.35],.9,0,'ease-in');
  for(let j=0;j<N;j++){const h=hp[j],t0=60+j*gap;
   K(t0+gap*.45,rel(h.x*S-ux*Rp*.9,h.y*S-uy*Rp*.9),1.1,(j%2?-1:1)*7,'cubic-bezier(.1,.9,.2,1)');
   K(t0+gap,rel(h.x*S-ux*Rp*2.4+nx*(j%2?1:-1)*Rp*.9,h.y*S-uy*Rp*2.4+ny*(j%2?1:-1)*Rp*.9),.98,0,'ease-out');}
  K(tw,[-ux*Rp*1.0,-uy*Rp*1.0],.84,0,'ease-in');
  K(tFh,rel(bx*S-ux*Rp*.5,by*S-uy*Rp*.5),1.32,0,'cubic-bezier(.1,.9,.2,1)');
  K(tFh+130,rel(bx*S-ux*Rp*.5,by*S-uy*Rp*.5),1.32,0,'linear');
  K(D,[0,0],1,0,'ease-in-out');
  const mkc=(op,gh)=>{const e=img.cloneNode(false);['class','id','onerror','loading'].forEach(a=>e.removeAttribute(a));
   e.style.cssText=`position:fixed;left:${sr.left}px;top:${sr.top}px;width:${sr.width}px;height:${sr.height}px;z-index:161;pointer-events:none;margin:0;object-fit:contain;image-rendering:pixelated;opacity:${op};will-change:transform${gh?';filter:brightness(1.6) saturate(.5)':''}`;
   document.body.appendChild(e);e.animate(kf,{duration:D/sp,delay:gh,fill:'both'});return e;};
  const els=[mkc(.2,90),mkc(.34,45),mkc(1,0)];img.style.visibility='hidden';
  const done=()=>{els.forEach(e=>{try{e.remove();}catch(_){}});img.style.visibility=pv;};
  window.setTimeout(done,D/sp+160);
 }catch(e){try{img.style.visibility='';}catch(_){}}},T0/sp);
 // ③ 타격 5번: 때릴 때마다 다른 속성(불 · 물 · 번개 · 풀 · 초능력)으로 터져요
 const acc=(j,x,y,e,k,c1,c2)=>{const a=1-k;P.ga(a);
  if(j===0){for(let i=0;i<3;i++)P.disc(x+(i-1)*R*.45,y-R*(.25+1.0*e)*(1-.2*(i%2)),Math.max(1,R*.3*(1-k)),i===1?c2:c1);}
  else if(j===1){for(let i=0;i<5;i++){const an=-PI/2+(i-2)*.55,d=R*(.6+1.5*e);P.disc(x+cos(an)*d,y+sin(an)*d+R*.6*e*e,Math.max(1,R*.16*(1-k)),i%2?c2:W);}}
  else if(j===2){if(k<.6)for(let b=0;b<2;b++){let px=x+(b?1:-1)*R*.25,py=y-R*1.6;for(let s=0;s<4;s++){const qx=px+(hz(s+b*4+j)-.5)*R*.9,qy=py+R*.4;P.line(px,py,qx,qy,s%2?W:c1,1);px=qx;py=qy;}}}
  else if(j===3){for(let i=0;i<6;i++){const an=i/6*TAU+.4,d=R*(.6+1.5*e);P.disc(x+cos(an)*d,y+sin(an)*d,Math.max(1,R*.17*(1-k)),i%2?c1:c2);}}
  else{star(x,y,R*(1.1+1.4*e),k*2,c1,c2,a*.85);}
  P.ga(1);};
 for(let j=0;j<N;j++){const th=tC+j*gap+gap*.45,c1=TP[j][0],c2=TP[j][1],tx=hp[j].x,ty=hp[j].y;
  add(th,320,(k)=>{const e=ez.out(k),a=1-k;glow(tx,ty,R*(1.1+1.7*e),c1,.6*a);glow(tx,ty,R*(.5+.8*e),W,.85*a);
   for(let i=0;i<6;i++){const an=i/6*TAU+j*.5,LL=R*(.9+1.6*e)*(i%2?.6:1);P.ray(tx,ty,an,LL,Math.max(1,R*.09*(1-k)),i%2?c2:W,.9*a);}
   acc(j,tx,ty,e,k,c1,c2);P.ga(1);});
  ring(tx,ty,R*(1.5+.2*(j%2)),c2,th,320,1);
  setTimeout(()=>{shk();sparks(tx,ty,5,[W,c2,c1],190,360,true);},th);}
 // ④ 마지막 전신 돌진: 헬멧이 번쩍! 무지개빛 충격파가 퍼져요
 add(T0+tw-110,150,(k)=>{flare(ax,ay-R*.2,R*(.8+1.1*k),W,Math.sin(k*PI),.4);});
 add(tHB,1000,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(2+4*e),TP[1][0],.45*a);glow(bx,by,R*(1.3+2.4*e),TP[0][1],.6*a);glow(bx,by,R*(.6+1.1*e),W,.9*a);
  if(k<.4)star(bx,by,R*(1.4+2.8*e),.2,W,TP[2][1],1-k/.4);
  for(let i=0;i<15;i++){const an=i/15*TAU+.1,LL=R*(2.2+3.4*e)*(i%2?.62:1);P.ray(bx,by,an,LL,Math.max(1,R*.14*(1-k)),i%3===0?W:TP[i%5][1],.9*a);}flare(bx,by,R*(1+2*e),W,a,k*1.3);P.ga(1);});
 for(let j=0;j<5;j++)ring(bx,by,R*(2.2+j*.9),TP[j][1],tHB+j*70,600,j?1:2);
 eRingFlat(bx,by+R*.5,R*4.4,TP[1][1],tHB,760);
 setTimeout(()=>{F.hold(170);F.flash('#fff6e0');shk();setTimeout(shk,150);setTimeout(shk,320);sparks(bx,by,24,[W,TP[0][1],TP[1][1],TP[3][1],TP[4][1]],360,860,true);embers(bx,by,5,[TP[0][1],TP[2][1]],900);
  F.crackLine(bx*F.S(),(by+R*.7)*F.S(),R*F.S()*3.2,{o:'#2a2a3a'},0);F.crackLine(bx*F.S(),(by+R*.9)*F.S(),R*F.S()*2.1,{o:'#7a7a92'},120);
  F.debris(bx*F.S(),(by+R*.5)*F.S(),{n:10,cols:['#5a5a6a','#9a9ab0','#3a3a48'],sp:200,g:420,dur:800,sz:3,up:true});},tHB);
 return waitS(tHB+950);},
// 실버디 · 멀티어택: 전신으로 돌진해 연달아 들이받아요
bodyrush(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=440,gap=125,N=5,t1=tC+60,tH=t1+N*gap+120,ang=Math.atan2(by-ay,bx-ax),ux=cos(ang),uy=sin(ang),nx=-uy,ny=ux,
 BR=['#2a2a3a','#7a7a92','#c8cade','#f0f2ff','#ffffff'],AC=['#ff9a3c','#ffd45c'];
 // 돌진하는 몸: 갑옷 같은 쐐기 모양 + 번뜩이는 눈빛 + 앞쪽 충격 구름
 const body=(x,y,s,a,al,hot)=>{const ca=cos(a),sa=sin(a),T=(u,v)=>[x+u*ca-v*sa,y+u*sa+v*ca];P.ga(al);
  P.poly([T(-s*1.1,-s*.8),T(s*.5,-s*.95),T(s*1.35,0),T(s*.5,s*.95),T(-s*1.1,s*.8)],BR[0]);
  P.poly([T(-s,-s*.65),T(s*.45,-s*.8),T(s*1.2,0),T(s*.45,s*.8),T(-s,s*.65)],hot?AC[0]:BR[1]);
  P.poly([T(-s*.9,-s*.5),T(s*.4,-s*.62),T(s*1.0,0),T(-s*.9,0)],hot?AC[1]:BR[2]);
  P.line(...T(-s*.7,-s*.3),...T(s*.9,-s*.05),BR[4],1);
  P.disc(...T(s*.45,-s*.22),Math.max(1,s*.14),BR[4]);P.ga(1);};
 const star=(x,y,r,rot,c1,c2,al)=>{const p1=[],p2=[];for(let i=0;i<12;i++){const an=rot+i/12*TAU,rr=r*(i%2?.45:1)*(.85+.3*hz(i+rot*5));p1.push([x+cos(an)*rr,y+sin(an)*rr]);p2.push([x+cos(an)*rr*.58,y+sin(an)*rr*.58]);}P.ga(al);P.poly(p1,c1);P.poly(p2,c2);P.ga(1);};
 vig('#0a0a14',.42,tH+1100,0);
 gather(ax,ay,R*1.6,[BR[2],BR[3],AC[1]],tC,22);
 // ① 힘 모으기: 금속빛이 번뜩이며 몸을 웅크려요
 add(0,tC,(k)=>{const e=ez.in(k);glow(ax,ay,R*(.8+1.6*e),BR[2],.5*e);glow(ax,ay,R*(.4+.8*e),AC[1],.4*e);
  for(let i=0;i<10;i++){const an=ang+PI+(i-4.5)*.13,L2=R*(1.2+2*e);P.ga(e);P.line(ax+cos(an)*R*.3,ay+sin(an)*R*.3,ax+cos(an)*L2,ay+sin(an)*L2,i%2?BR[3]:BR[4],1);}P.ga(1);
  body(ax-ux*R*.35*e,ay-uy*R*.35*e,R*.6*(1-.12*e),ang,Math.min(1,k*3),false);});
 ring(ax,ay,R*2.2,BR[3],tC*.55,360,1);
 // ② 연속 돌진: 매번 다른 각도로 부딪히고, 부딪힐 때마다 파편이 튀어요
 add(t1-40,N*gap+120,(k,p)=>{const f=fn(p);for(let i=0;i<12;i++){const off=(hz(i+f*2.7)-.5)*R*5,len=R*(2+2*hz(i+f)),x0=bx-ux*R*3.4+nx*off,y0=by-uy*R*3.4+ny*off;P.ga(.75);P.line(x0,y0,x0+ux*len,y0+uy*len,i%3?BR[3]:BR[4],1);}P.ga(1);});
 for(let j=0;j<N;j++){const t0=t1+j*gap,tx=bx+(hz(j*3+2)-.5)*R*1.8,ty=by+(hz(j*5+1)-.5)*R*1.5,a2=(j%2?-1:1)*(.5+.4*hz(j)),sx=ax+ux*R*.2+nx*(j%2?-1:1)*R*1.6,sy=ay+uy*R*.2+ny*(j%2?-1:1)*R*1.6,fa=Math.atan2(ty-sy,tx-sx);
  add(t0-gap*.9,gap*.9,(k)=>{const g=ez.in(k);for(let q=4;q>=1;q--){const t=Math.max(0,g-q*.1);body(lerp(sx,tx,t),lerp(sy,ty,t),R*.55,fa,.3/q*1.6,false);}
   const x=lerp(sx,tx,g),y=lerp(sy,ty,g);glow(x,y,R*1.4,BR[2],.55);body(x,y,R*.6,fa,1,g>.7);});
  add(t0,340,(k)=>{const e=ez.out(k),a=1-k;glow(tx,ty,R*(1.2+1.8*e),AC[0],.55*a);glow(tx,ty,R*(.6+.9*e),BR[4],.85*a);
   if(k<.5)star(tx,ty,R*(.8+1.2*e),j*.9,BR[4],AC[1],1-k*2);
   for(let i=0;i<8;i++){const an=i/8*TAU+j*.5,LL=R*(.9+1.7*e)*(i%2?.6:1);P.ray(tx,ty,an,LL,Math.max(1,R*.09*(1-k)),i%2?AC[1]:BR[4],.9*a);}P.ga(1);});
  ring(tx,ty,R*(1.5+.2*(j%2)),AC[1],t0,320,1);
  setTimeout(()=>{F.hold(j===N-1?60:32);shk();sparks(tx,ty,6,[BR[4],AC[1]],200,380,true);},t0);}
 // ③ 마지막 전신 돌진: 거대한 쐐기가 꽂히고 충격파가 퍼져요
 add(tH-210,210,(k)=>{const g=ez.in(k),d=R*6*(1-g),x=bx-ux*(d+R*.2),y=by-uy*(d+R*.2);for(let q=4;q>=1;q--)body(x-ux*R*1.1*q,y-uy*R*1.1*q,R*1.5,ang,.22/q*3,true);glow(x,y,R*2.6,AC[0],.6);body(x,y,R*1.6,ang,1,true);});
 add(tH,320,(k)=>{body(bx-ux*R*.2,by-uy*R*.2,R*1.6*(1+.1*k),ang,1-k*k,true);});
 add(tH,1000,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(2+4*e),AC[0],.65*a);glow(bx,by,R*(1+2*e),AC[1],.8*a);glow(bx,by,R*(.5+1*e),BR[4],.9*a);
  if(k<.4)star(bx,by,R*(1.4+2.8*e),.2,BR[4],AC[1],1-k/.4);
  for(let i=0;i<14;i++){const an=i/14*TAU+.1,LL=R*(2.2+3.4*e)*(i%2?.62:1);P.ray(bx,by,an,LL,Math.max(1,R*.14*(1-k)),i%2?AC[1]:BR[3],.9*a);}flare(bx,by,R*(1+2*e),BR[4],a,k*1.3);P.ga(1);});
 for(let j=0;j<3;j++)ring(bx,by,R*(2.6+j*1.5),[BR[4],AC[1],BR[2]][j],tH+j*90,640,j?1:2);
 eRingFlat(bx,by+R*.5,R*4.2,BR[2],tH,760);
 setTimeout(()=>{F.hold(170);F.flash('#fff6e0');shk();setTimeout(shk,150);setTimeout(shk,320);sparks(bx,by,28,[BR[4],AC[1],AC[0]],360,860,true);embers(bx,by,6,[AC[0],AC[1]],900);
  F.crackLine(bx*F.S(),(by+R*.7)*F.S(),R*F.S()*3.2,{o:BR[0]},0);F.crackLine(bx*F.S(),(by+R*.9)*F.S(),R*F.S()*2.1,{o:BR[1]},120);
  F.debris(bx*F.S(),(by+R*.5)*F.S(),{n:12,cols:['#5a5a6a','#9a9ab0','#3a3a48'],sp:200,g:420,dur:800,sz:3,up:true});},tH);
 return waitS(tH+1000);}
});
// ===== 실버디 · 멀티어택: 메모리 디스크의 힘이 모여 몸을 감싸고 → 실제 몸이 속성 오라를 두른 채 여섯 번 연달아 돌진(때릴 때마다 다른 속성) → 마지막엔 모든 속성이 합쳐진 무지개 충격 =====
// 몸은 DOM 복제본(transform·filter만 사용)이 직접 움직이고, 이펙트는 캔버스에 그려요. (총알 모양 대신 진짜 몸이 돌진해요)
Object.assign(FX,{
multiattack(c,o){const mono=!!(o&&o.mono),m=mk(c),{S,ax,ay,bx,by,R}=m;
 let img=null;try{let ba=0;c.fromEl.querySelectorAll('img').forEach(n=>{const r=n.getBoundingClientRect(),a=r.width*r.height;if(a>ba&&r.width>8&&r.height>8){ba=a;img=n;}});}catch(e){}
 if(!img||!img.getBoundingClientRect||!document.body.animate)return FX.bodyrush(c);
 const TP=mono?Array(6).fill(['#2fb8c8','#d8fbff']):[['#ff5a2a','#ffd45c'],['#2f86ff','#c9e8ff'],['#ffd91a','#fffbc0'],['#43c85a','#dcffc4'],['#5fe0f0','#e6ffff'],['#ff6ac8','#ffd6f0']],N=mono?3:TP.length,NO=mono?5:N,W=mono?'#eaffff':'#ffffff',
  dx=bx-ax,dy=by-ay,Ln=Math.hypot(dx,dy)||1,ux=dx/Ln,uy=dy/Ln,nx=-uy,ny=ux,
  tC=520,gap=125,T0=tC-60,tw=60+N*gap+100,tFh=tw+190,tHB=T0+tFh,D=tFh+640;
 const star=(x,y,r,rot,c1,c2,al)=>{const p1=[],p2=[];for(let i=0;i<10;i++){const an=rot+i/10*TAU,rr=r*(i%2?.45:1);p1.push([x+cos(an)*rr,y+sin(an)*rr]);p2.push([x+cos(an)*rr*.58,y+sin(an)*rr*.58]);}P.ga(al);P.poly(p1,c1);P.poly(p2,c2);P.ga(1);};
 vig(mono?'#06222a':'#0a0a18',.36,tHB+1000,0);
 // ① 힘 모으기: 여섯 속성의 메모리 빛구슬이 몸 주위를 돌며 빨려 들어와요
 gather(ax,ay,R*1.6,[TP[0][1],TP[1][1],TP[3][1]],tC,18);
 add(0,tC,(k)=>{const e=ez.in(k);glow(ax,ay,R*(.9+1.4*e),TP[Math.floor(k*9)%N][0],.45*e);glow(ax,ay,R*(.4+.7*e),W,.4*e);
  for(let i=0;i<NO;i++){const an=i/NO*TAU+k*6.5,d=R*(2.6-2.1*e),x=ax+cos(an)*d,y=ay+sin(an)*d*.8,r=R*(.2+.07*sin(k*18+i));
   glow(x,y,r*3.2,TP[i][0],.5*(1-.5*e));P.ga(1-.5*e);P.disc(x,y,r*1.1,TP[i][0]);P.disc(x,y,r*.7,TP[i][1]);P.disc(x-r*.2,y-r*.25,Math.max(1,r*.28),W);P.ga(1);}});
 ring(ax,ay,R*2.3,TP[2][1],tC*.5,340,1);
 add(tC-170,170,(k)=>{flare(ax,ay-R*.2,R*(.7+.9*k),W,sin(k*PI),0);});
 // ② 몸이 직접 돌진 (복제 이미지 + 잔상 2장). 몸 둘레에 속성별 오라가 번쩍이며 바뀌어요
 const hp=[];for(let j=0;j<N;j++)hp.push({x:bx+(hz(j*3+2)-.5)*R*1.8,y:by+(hz(j*5+1)-.5)*R*1.5});
 const sp=SPD;window.setTimeout(()=>{try{
  const sr=img.getBoundingClientRect(),sx=sr.left+sr.width/2,sy=sr.top+sr.height/2,Rp=R*S,pv=img.style.visibility,g1=Math.max(3,Rp*.1),g2=Math.max(6,Rp*.26);
  let flip=false;try{const t=getComputedStyle(img).transform;flip=!!t&&t!=='none'&&new DOMMatrix(t).a<0;}catch(e){}
  const tf=(x,y,s,r)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${s})${flip?' scaleX(-1)':''}`,
   aura=(a,b,br)=>`brightness(${br})`,
   A0='brightness(1)',
   rel=(px,py)=>[px-sx,py-sy],kf=[],kg=[],K=(t,p,s,r,e,fl)=>{const b={transform:tf(p[0],p[1],s,r),offset:t/D,easing:e||'ease-out'};kg.push(b);kf.push(Object.assign({},b,{filter:fl||A0}));};
  K(0,[0,0],1,0,null,A0);K(60,[-ux*Rp*.35,-uy*Rp*.35],.9,0,'ease-in',aura(TP[0][0],TP[0][1],1.2));
  for(let j=0;j<N;j++){const h=hp[j],t0=60+j*gap,c1=TP[j][0],c2=TP[j][1];
   K(t0+gap*.45,rel(h.x*S-ux*Rp*.9,h.y*S-uy*Rp*.9),1.1,(j%2?-1:1)*7,'cubic-bezier(.1,.9,.2,1)',aura(c1,c2,1.45));
   K(t0+gap,rel(h.x*S-ux*Rp*2.4+nx*(j%2?1:-1)*Rp*.9,h.y*S-uy*Rp*2.4+ny*(j%2?1:-1)*Rp*.9),.98,0,'ease-out',aura(c1,c2,1.15));}
  K(tw,[-ux*Rp*1.0,-uy*Rp*1.0],.84,0,'ease-in',aura(W,TP[5][0],1.35));
  K(tFh,rel(bx*S-ux*Rp*.5,by*S-uy*Rp*.5),1.32,0,'cubic-bezier(.1,.9,.2,1)',aura(W,TP[1][1],1.7));
  K(tFh+130,rel(bx*S-ux*Rp*.5,by*S-uy*Rp*.5),1.32,0,'linear',aura(W,TP[5][1],1.5));
  K(D,[0,0],1,0,'ease-in-out',A0);
  const mkc=(op,gh,main)=>{const e=img.cloneNode(false);['class','id','onerror','loading'].forEach(a=>e.removeAttribute(a));
   e.style.cssText=`position:fixed;left:${sr.left}px;top:${sr.top}px;width:${sr.width}px;height:${sr.height}px;z-index:161;pointer-events:none;margin:0;object-fit:contain;image-rendering:pixelated;opacity:${op};will-change:transform${gh?';filter:brightness(1.6) saturate(.6)':''}`;
   document.body.appendChild(e);e.animate(main?kf:kg,{duration:D/sp,delay:gh,fill:'both'});return e;};
  const els=[mkc(.2,90,false),mkc(.34,45,false),mkc(1,0,true)];img.style.visibility='hidden';
  const done=()=>{els.forEach(e=>{try{e.remove();}catch(_){}});img.style.visibility=pv;};
  window.setTimeout(done,D/sp+160);
 }catch(e){try{img.style.visibility='';}catch(_){}}},T0/sp);
 // ③ 타격 여섯 번: 때릴 때마다 다른 속성(불 · 물 · 번개 · 풀 · 얼음 · 요정)으로 터져요
 const acc=(j,x,y,e,k,c1,c2)=>{if(mono)j=4;const a=1-k;P.ga(a);
  if(j===0){for(let i=0;i<4;i++){const ox=(i-1.5)*R*.4,h=R*(.5+1.2*e)*(1-.15*(i%2));P.poly([[x+ox-R*.2,y],[x+ox,y-h],[x+ox+R*.2,y]],i%2?c2:c1);}}
  else if(j===1){for(let i=0;i<6;i++){const an=-PI/2+(i-2.5)*.5,d=R*(.6+1.5*e);P.disc(x+cos(an)*d,y+sin(an)*d+R*.9*e*e,Math.max(1,R*.17*(1-k)),i%2?c2:W);}}
  else if(j===2){if(k<.65)for(let b=0;b<2;b++){let px=x+(b?1:-1)*R*.3,py=y-R*1.7;for(let s=0;s<4;s++){const qx=px+(hz(s+b*4+j)-.5)*R*.9,qy=py+R*.43;P.line(px,py,qx,qy,s%2?W:c1,1);px=qx;py=qy;}}}
  else if(j===3){for(let i=0;i<7;i++){const an=i/7*TAU+.4+k*2,d=R*(.6+1.5*e),lx=x+cos(an)*d,ly=y+sin(an)*d;P.poly([[lx+cos(an)*R*.28,ly+sin(an)*R*.28],[lx-sin(an)*R*.12,ly+cos(an)*R*.12],[lx-cos(an)*R*.2,ly-sin(an)*R*.2],[lx+sin(an)*R*.12,ly-cos(an)*R*.12]],i%2?c1:c2);}}
  else if(j===4){for(let i=0;i<6;i++){const an=i/6*TAU+.2,d=R*(.5+1.5*e),lx=x+cos(an)*d,ly=y+sin(an)*d;P.poly([[lx+cos(an)*R*.4,ly+sin(an)*R*.4],[lx-sin(an)*R*.12,ly+cos(an)*R*.12],[lx-cos(an)*R*.14,ly-sin(an)*R*.14],[lx+sin(an)*R*.12,ly-cos(an)*R*.12]],i%2?c2:W);}}
  else{star(x,y,R*(1.1+1.4*e),k*2,c1,c2,a*.85);}
  P.ga(1);};
 for(let j=0;j<N;j++){const th=tC+j*gap+gap*.45,c1=TP[j][0],c2=TP[j][1],tx=hp[j].x,ty=hp[j].y;
  add(th,330,(k)=>{const e=ez.out(k),a=1-k;glow(tx,ty,R*(1.1+1.7*e),c1,.6*a);glow(tx,ty,R*(.5+.8*e),W,.85*a);
   for(let i=0;i<6;i++){const an=i/6*TAU+j*.5,LL=R*(.9+1.6*e)*(i%2?.6:1);P.ray(tx,ty,an,LL,Math.max(1,R*.09*(1-k)),i%2?c2:W,.9*a);}
   acc(j,tx,ty,e,k,c1,c2);P.ga(1);});
  ring(tx,ty,R*(1.5+.2*(j%2)),c2,th,330,1);
  setTimeout(()=>{shk();sparks(tx,ty,5,[W,c2,c1],190,360,true);},th);}
 // ④ 마지막 전신 돌진: 모든 속성이 합쳐져 무지개빛 충격파가 퍼져요
 add(T0+tw-110,150,(k)=>{flare(ax,ay-R*.2,R*(.8+1.1*k),W,sin(k*PI),.4);});
 add(tHB,1000,(k)=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(2+4*e),TP[1][0],.45*a);glow(bx,by,R*(1.4+2.6*e),TP[5][0],.4*a);glow(bx,by,R*(.7+1.2*e),W,.9*a);
  if(k<.4)star(bx,by,R*(1.4+2.8*e),.2,W,TP[2][1],1-k/.4);
  for(let i=0;i<18;i++){const an=i/18*TAU+.1,LL=R*(2.2+3.4*e)*(i%2?.62:1);P.ray(bx,by,an,LL,Math.max(1,R*.14*(1-k)),i%3===0?W:TP[i%N][i%2],.9*a);}flare(bx,by,R*(1+2*e),W,a,k*1.3);P.ga(1);});
 for(let j=0;j<N;j++)ring(bx,by,R*(2.2+j*.8),TP[j][1],tHB+j*60,600,j?1:2);
 eRingFlat(bx,by+R*.5,R*4.4,TP[1][1],tHB,760);
 setTimeout(()=>{F.hold(170);F.flash(mono?'#e6ffff':'#fff6e0');shk();setTimeout(shk,150);setTimeout(shk,320);sparks(bx,by,26,[W,TP[0][1],TP[1][1],TP[3][1],TP[5][1]],360,860,true);embers(bx,by,5,[TP[0][1],TP[2][1]],900);
  F.crackLine(bx*F.S(),(by+R*.7)*F.S(),R*F.S()*3.2,{o:mono?'#0f4a55':'#2a2a3a'},0);F.crackLine(bx*F.S(),(by+R*.9)*F.S(),R*F.S()*2.1,{o:mono?'#2fb8c8':'#7a7a92'},120);
  F.debris(bx*F.S(),(by+R*.5)*F.S(),{n:10,cols:mono?['#2fb8c8','#8fe6ef','#0f4a55']:['#5a5a6a','#9a9ab0','#3a3a48'],sp:200,g:420,dur:800,sz:3,up:true});},tHB);
 return waitS(tHB+950);}
});
// 테라파고스 · 멀티어택: 같은 몸통 돌진이지만 청록 수정빛 한 가지 색으로, 세 번만 단순하게 들이받아요
Object.assign(FX,{terapagosrush(c){return FX.multiattack(c,{mono:true});}});
// 눈설왕 · 눈보라: 큰 몸을 흔들자 눈발이 소용돌이쳐 모이고 → 새하얀 눈보라가 몰아쳐 상대를 뒤덮고 → 얼음 결정이 솟아올랐다가 산산이 부서져요
Object.assign(FX,{
blizzard(c){const m=mk(c,1.24),{S,ax,ay,bx,by,R,sc}=m,tB=470,tI=1010,tH=1564,gy=by+R*.745,ag=ay+R*.763,X=1+.08*(sc-1),GL='#a8dcff',IC=['#a9dcf5','#cdeefc','#eefaff'],
 dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,N=P.thin?14:23,
 way=(u,s)=>{const o=(sin(u*PI*1.6+.4)*.7+s*(.55+.75*u))*R;return[lerp(ax,bx,u)+nx*o,lerp(ay-R*.3,by-R*.1,u)+ny*o];},
 // 눈송이 하나하나: 둘레를 맴돌다 → 바람을 타고 날아가 → 상대 둘레에 몰아치고 → 소복이 내려앉아요
 A=(i,t)=>{const a=i*2.4-t*.0046,d=R*(1.15+.8*hz(i))*Math.min(1,.4+t/420);return[ax+cos(a)*d,ay-R*.1+sin(a)*d*.45-R*.7*hz(i+7)];},
 B=(i,t)=>{const a=i*2.4-(t-tI)*.0062,d=R*(1.15+hz(i+3))*X;return[bx+cos(a)*d,by-R*.1+(hz(i+5)-.5)*R*2+sin(a)*d*.36];},
 pos=(i,t)=>{const t0=tB+(i%16)*28+hz(i)*40,T=430;if(t<t0)return[...A(i,t),1];const k=(t-t0)/T;if(k<1){const e=k*k*(3-2*k),s=(hz(i+2)-.5)*2,[x0,y0]=A(i,t0),[x1,y1]=B(i,t0+T),[u,v]=way(e,s),[u0,v0]=way(0,s),[u1,v1]=way(1,s);return[u+(x0-u0)*(1-e)+(x1-u1)*e,v+(y0-v0)*(1-e)+(y1-v1)*e,1];}
  const tD=tH+(i%5)*18;if(t<tD)return[...B(i,t),1];const q=(t-tD)/820;if(q>=1)return null;const[x,y]=B(i,tD),an=Math.atan2(y-by,x-bx),e=ez.out(Math.min(1,q*1.6));return[x+cos(an)*R*.9*e+sin(q*6+i)*R*.2,y+sin(an)*R*.5*e+q*R*1.3,Math.min(1,(1-q)*1.8)];},
 // 얼음 결정: [자리, 높이, 반폭, 기울기, 돋는 때]
 IL=[[0,2.3,.48,.02,0],[-.62,1.85,.38,-.16,40],[.66,1.8,.38,.18,60],[-1.18,1.2,.3,-.3,100],[1.2,1.15,.3,.32,120],[-.3,1.05,.33,-.08,150],[.4,.95,.3,.1,165],[-1.55,.6,.2,-.24,190],[1.58,.58,.2,.26,200]];
 vig('#1a2a42',.3,tH+520,0);
 // ① 커다란 눈 결정이 천천히 돌며 떠올라요
 add(0,tB+170,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/340)),q=cl((t-tB)/170,0,1),o=1-q;glow(ax,ay-R*.45,R*1.9,GL,.45*e*o);flk(ax,ay-R*.45-R*.1*sin(t*.006),Math.max(4,R*.62*e),o*Math.min(1,t/160));rgA(e*o,ax,ag,R*1.3*e,R*.1,GL,.65,.32);});
 eRingFlat(ax,ag,R*2.1,GL,60,520);motes(ax,ay-R*.45,R*2,['#ffffff',GL,'#d9f3ff'],tB-40,14);
 // ② 눈바람이 상대에게 불어 가요
 for(let j=0;j<7;j++){const s=[-.7,.55,0,-1,.9,-.35,.3][j];add(tB+j*105,620,(k,p)=>{const e=k*1.5,f=u=>way(u,s);tailR(f,Math.max(0,e-.62),Math.min(1,e),R*(.09+.05*hz(j)),[[1.7,GL,.16,0],[.8,'#ffffff',.34,.12]],e>1?Math.max(0,1-(e-1)/.5):Math.min(1,k*6));});}
 // ③ 발밑부터 얼음이 돋아 상대를 살짝 덮어요
 add(tI,tH-tI,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/320));P.halo(bx,by,R*2,'#d3efff',.3*e);ellF(bx,gy+R*.06,R*1.85*e*X,R*.5*e,'#dff4ff',.45);
  for(const[q,h,w,l,d]of IL){const v=cl((t-d)/210,0,1),g=v<1?1-Math.pow(1-v,3)*(1-v*.4):1;icy(bx+q*R*X,gy+(1-Math.abs(q)*.5)*R*(h<1.1?.2:0),h*R*g,w*R*(.55+.45*g),l*R*g,Math.min(1,v*3));}
  const s=cl((t-370)/170,0,1);if(s>0&&s<1){P.ga(.85*sin(PI*s));for(let q=-2;q<3;q++){const u=lerp(-1.1,1.1,s)*R+q*.6;P.line(bx+u-R*.25,by+R*.55,bx+u+R*.25,by-R*.95,'#ffffff',1);}P.ga(1);}});
 for(let j=0;j<4;j++)add(tI-90+j*60,tH-tI+60,(k,p)=>{const o=sin(PI*k);swirl(bx,by+R*(.65-.45*j),R*(1.95-.15*j)*X,R*.52,j%2?.16:-.14,-p.age*.0085+j*1.7,-2,R*.075,j%2?'#ffffff':GL,.5*o);});
 // ④ 쨍! 얼음이 조각조각 흩어져요
 bloom(bx,by,R*3.3,GL,tH,560,.42);fl1('#eefaff',.24,190,tH);rg(bx,by,R*3,'#dff5ff',tH,540,.85);rg(bx,by,R*2.2,GL,tH+80,520,.7);eRingFlat(bx,gy,R*3,GL,tH,560);dustRing(bx,gy,R*2.2,tH,820,['#ffffff','#d6effb']);
 for(let i=0;i<(P.thin?10:18);i++){const an=-PI/2+(i/17-.5)*4.3,D0=R*(1.3+1.2*hz(i+2));add(tH,760,k=>{const e=ez.out(Math.min(1,k*1.8)),x=bx+cos(an)*D0*e,y=by-R*.2+sin(an)*D0*.85*e+k*k*R*2.2;shard(x,y,an+k*(hz(i)>.5?5:-5),R*(.13+.13*hz(i+5)),IC[i%3],Math.min(1,(1-k)*1.8)*.9);});}
 add(0,tH+920,(k,p)=>{const t=p.age;for(let i=0;i<N;i++){const q=pos(i,t);if(q)flk(q[0],q[1],[1,2,1,3,1,2][i%6],q[2]*Math.min(1,t/200)*(i%6===3?.95:.85));}});
 setTimeout(()=>{shk();sparks(bx,by,9,['#ffffff',GL],250,680);},tH);stop1(110,tH+70);
 return waitS(tH+540);},
});
// 타입:널 · 트라이어택: 불꽃·번개·얼음 세 빛구슬이 삼각형을 이루며 돌다가 → 하나의 삼각 대형으로 날아가 → 세 가지 빛이 한꺼번에 터져요
Object.assign(FX,{
triattack(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,
 TA=[['#ff5a2a','#ffd45c'],['#ffd91a','#fffbc0'],['#3fb4ff','#e6ffff']],W='#ffffff',
 tC=520,tF=440,tH=tC+tF;
 const tri=(x,y,r,rot,col,al,th)=>{P.ga(al);for(let i=0;i<3;i++){const a1=rot+i/3*TAU,a2=rot+(i+1)/3*TAU;P.line(x+cos(a1)*r,y+sin(a1)*r,x+cos(a2)*r,y+sin(a2)*r,col,th||1);}P.ga(1);};
 const orb=(x,y,r,i,al)=>{if(al<=.02)return;glow(x,y,r*3,TA[i][0],.5*al);P.ga(al);P.disc(x,y,r*1.1,TA[i][0]);P.disc(x,y,r*.75,TA[i][1]);P.disc(x-r*.2,y-r*.25,Math.max(1,r*.3),W);P.ga(1);};
 vig('#10101e',.36,tH+1000,0);
 gather(ax,ay,R*1.6,[TA[0][1],TA[1][1],TA[2][1]],tC,20);
 // ① 세 구슬: 불꽃 · 번개 · 얼음 빛이 삼각형을 이루며 돌아요
 add(0,tC,(k)=>{const e=ez.in(k),r=R*(2.3-.6*e),rot=-PI/2+k*4;glow(ax,ay,R*(.8+1.2*e),W,.35*e);
  tri(ax,ay,r,rot,W,.6*e,1);
  for(let i=0;i<3;i++){const an=rot+i/3*TAU,x=ax+cos(an)*r,y=ay+sin(an)*r*.9;orb(x,y,R*(.12+.2*ez.out(Math.min(1,k*1.6))),i,Math.min(1,k*2));
   P.ga(.6*e);P.line(x,y,ax,ay,TA[i][1],1);P.ga(1);}});
 ring(ax,ay,R*2.2,W,tC*.5,340,1);
 add(tC-170,170,(k)=>{flare(ax,ay-R*.2,R*(.7+.9*k),W,sin(k*PI),0);});
 // ② 세 구슬이 삼각 대형으로 나선을 그리며 날아가요
 add(tC,tF+60,(k,p)=>{const g=ez.in(Math.min(1,p.age/tF)),al=p.age>tF?cl(1-(p.age-tF)/60,0,1):1,spin=-PI/2+(1-g)*2.4,r0=R*(1.7*(1-g)+.25*g);
  for(let i=0;i<3;i++){const an=spin+i/3*TAU,x=lerp(ax,bx,g)+cos(an)*r0,y=lerp(ay,by,g)+sin(an)*r0*.9,pts=[],tl=Math.min(g,.3),
    at=s=>{const rr=R*(1.7*(1-s)+.25*s),aa=-PI/2+(1-s)*2.4+i/3*TAU;return[lerp(ax,bx,s)+cos(aa)*rr,lerp(ay,by,s)+sin(aa)*rr*.9];};
   // 꼬리: 구슬 바로 뒤가 굵고 끝은 가늘게 사라지는 빛 띠
   for(let q=0;q<=12;q++)pts.push(at(g-tl*(1-q/12)));
   P.blend('lighter');rib(pts,u=>R*.4*u*u+.2,TA[i][0],.28*al);rib(pts,u=>R*.24*Math.pow(u,1.6)+.2,TA[i][0],.55*al);P.blend();rib(pts,u=>R*.12*Math.pow(u,1.5)+.2,TA[i][1],.85*al);
   // 꼬리에서 떨어지는 불씨 · 전기 · 얼음 알갱이
   for(let q=0;q<4;q++){const v=(p.age*.003+q/4+i*.2)%1,[px,py]=at(Math.max(0,g-tl*v)),o=(hz(q+i*5)-.5)*R*.8*v,sz=1+(q&1&&v<.5?1:0);P.ga(Math.sin(v*PI)*.9*al);P.rect(px+o,py+(i===0?-1:1)*R*.35*v*v,sz,sz,q&1?W:TA[i][1]);}P.ga(1);
   orb(x,y,R*.34,i,al);}
  tri(lerp(ax,bx,g),lerp(ay,by,g),r0,spin,W,.5*al,1);});
 // ③ 명중: 세 색의 빛이 삼각 충격파로 터져요
 add(tH,1000,(k)=>{const e=ez.out(k),a=1-k;
  for(let i=0;i<3;i++){const an=-PI/2+i/3*TAU;glow(bx+cos(an)*R*e,by+sin(an)*R*e,R*(1.2+1.8*e),TA[i][0],.55*a);}
  glow(bx,by,R*(.7+1.1*e),W,.9*a);
  tri(bx,by,R*(1+3.2*e),-PI/2+k*1.2,W,a,2);tri(bx,by,R*(.6+2*e),PI/2-k*1.2,TA[1][1],a*.8,1);
  for(let i=0;i<12;i++){const an=i/12*TAU+.15,LL=R*(2+3.2*e)*(i%2?.62:1);P.ray(bx,by,an,LL,Math.max(1,R*.12*(1-k)),TA[i%3][i%2],.9*a);}
  flare(bx,by,R*(1+2*e),W,a,k*1.3);P.ga(1);});
 for(let j=0;j<3;j++)ring(bx,by,R*(2.4+j*1.2),TA[j][0],tH+j*80,620,j?1:2);
 eRingFlat(bx,by+R*.5,R*4.2,TA[2][1],tH,760);
 stop1(120,tH+60);setTimeout(()=>{fl0('#fff8ec');shk();setTimeout(shk,150);sparks(bx,by,24,[W,TA[0][1],TA[1][1],TA[2][1]],340,840,true);embers(bx,by,5,[TA[0][1],TA[1][1]],900);},tH);
 return waitS(tH+1000);}
});
// 무한다이노의 손 도트 그림(크기별 4장): 미리 찍어 둔 스프라이트를 캔버스에 구워 두고 통째로 찍어요
const EHS=[{b:64,w:80,h:89,ax:32.0,ay:84.44,kx:34.0,ky:60.0,tx:72.0,u:'data:image/png;base64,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'},{b:92,w:115,h:127,ax:46.0,ay:121.39,kx:48.88,ky:86.25,tx:103.5,u:'data:image/png;base64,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'},{b:128,w:160,h:177,ax:64.0,ay:168.89,kx:68.0,ky:120.0,tx:144.0,u:'data:image/png;base64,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'},{b:176,w:221,h:244,ax:88.0,ay:232.22,kx:93.5,ky:165.0,tx:198.9,u:'data:image/png;base64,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'}];
(()=>{try{for(const o of EHS){const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);o.cv=c;}catch(e){}};im.src=o.u;}}catch(e){}})();
const EHpick=T=>{let b=null,d=1e9;for(const o of EHS){if(!o.cv)continue;const x=Math.abs(o.b-T);if(x<d){d=x;b=o;}}return b;};
Object.assign(FX,{
// 무한다이노 · 무한다이빔(보스 필살기): 붉은 별빛이 소용돌이치며 모여 가는 파동포가 되어 닿으면, 하늘에서 무한다이맥스의 거대한 손이 내리찍고 땅이 갈라져요. 무한다이맥스에도 써요.
eternabeam(c){const m=mk(c),{S,ax,ay,bx,by,R,sc}=m,tC=700,tB=420,tH=tC+tB,
 E=['#10020a','#4a0820','#c81848','#ff5a86','#ffc8dc','#ffffff'],V=['#2a0c58','#8a3cf0','#d6a0ff'],
 dx=bx-ax,dy=by-ay,Ln=Math.hypot(dx,dy)||1,ux=dx/Ln,uy=dy/Ln,nx=-uy,ny=ux,gy=by+R*.75;
 dimH('#16020e',.46,tH+1240);
 // ① 기 모으기: 붉은 핵이 커지고, 별가루가 두 갈래 소용돌이로 빨려들어요
 add(0,tC+60,(k,p)=>{const e=ez.in(k),f=fn(p),pu=1+.08*sin(f*.7);
  glow(ax,ay,R*(.9+1.7*e)*pu,E[2],.5*e);glow(ax,ay,R*(.35+.65*e)*pu,E[4],.8*e);
  for(let s=0;s<2;s++)for(let i=0;i<10;i++){const t=i/10,rad=R*(2.3-1.8*e*(.45+.55*t))*(1-t*.25),an=s*PI+t*4.2+k*8;P.ga(.25+.75*t*e);P.rect(ax+cos(an)*rad,ay+sin(an)*rad*.78,1+(i%4===0),1+(i%4===0),i%3?E[3]:V[2]);}
  if(e>.35){const sd=Math.floor(f/4);for(let i=0;i<2;i++){const an=hz(sd*3+i)*TAU,d=R*(2.4-1.3*e),fp=frac(ax+cos(an)*d,ay+sin(an)*d*.8,ax,ay,3,.28,sd*5+i);P.ga(.6*e);P.path(fp,i?V[2]:E[4],1);}}
  P.ga(1);P.disc(ax,ay,Math.max(1,R*.3*e),E[5]);});
 eRingFlat(ax,ay+R*.6,R*2.2,E[3],0,tC);eRingFlat(ax,ay+R*.6,R*1.3,V[2],200,tC-160);
 // ② 파동포: 아주 가는 에너지 빔이 일직선으로 쏘아져 나가고, 그 위로 커다란 물결 고리가 연달아 퍼져 나가요 (빔의 시작과 머리는 둥글게)
 add(tC,tB+420,(k,p)=>{const f=fn(p),g=ez.out(Math.min(1,k*2.6)),a=k>.7?(1-k)/.3:1,hx=lerp(ax,bx,g),hy=lerp(ay,by,g),N=24,W0=R*.15,seg=[];
  for(let i=0;i<=N;i++){const q=i/N;seg.push([lerp(ax,hx,q),lerp(ay,hy,q)]);}
  const cap0=u=>u<.07?Math.sqrt(Math.max(.05,1-Math.pow((.07-u)/.07,2))):1,wf=mu=>u=>W0*mu*cap0(u)*capR(u)*(1+.14*sin(u*46-f*1.25)+.06*sin(u*17+f*.7));
  glow(ax,ay,R*.8,E[3],.55*a);glow(hx,hy,R*1.1,E[3],.5*a);
  P.blend('lighter');rib(seg,wf(1.7),E[1],.45*a);rib(seg,wf(1.15),E[2],.85*a);rib(seg,wf(.65),E[3],1*a);rib(seg,wf(.28),E[5],1*a);P.blend();
  // 에너지 느낌: 빔을 감아 도는 가는 이중 나선 + 빔을 따라 흐르는 밝은 알갱이 + 튀는 잔번개 (굵기는 그대로 가늘게)
  {const NH=P.thin?16:22;for(let h=0;h<2;h++){const hp=[];for(let i=0;i<=NH;i++){const u=i/NH,env=Math.sin(PI*Math.min(1,u*1.0))*(.55+.45*cap0(u)),off=Math.sin(u*26-f*.8+h*PI)*W0*2.1*env;hp.push([lerp(ax,hx,u)+nx*off,lerp(ay,hy,u)+ny*off]);}P.ga(a*(h?.65:.9));P.path(hp,h?V[2]:E[4],1);}
   for(let i=0;i<7;i++){const q=((i/7+f*.045)%1)*g,x=ax+ux*Ln*q,y=ay+uy*Ln*q;P.ga(a);P.line(x,y,x+ux*R*.55,y+uy*R*.55,E[5],1);P.ga(.5*a);glow(x,y,R*.32,E[3],.5*a);}
   const sd=Math.floor(f/2);for(let i=0;i<3;i++){const q0=hz(sd*3+i)*.8*g,q1=Math.min(g,q0+.12+hz(sd+i*7)*.1),sx=ax+ux*Ln*q0,sy=ay+uy*Ln*q0,ex=ax+ux*Ln*q1,ey=ay+uy*Ln*q1,fp=frac(sx,sy,ex,ey,4,.2,sd*5+i);P.ga(.9*a);P.path(fp,i%2?V[2]:E[4],1);}
   for(let i=0;i<6;i++){const q=((hz(i+40)+f*.06)%1)*g,sp=((hz(i+50)+f*.08)%1),o=(hz(i*3+9)>.5?1:-1)*R*(.25+.9*sp);P.ga(a*(1-sp));P.rect(ax+ux*Ln*q+nx*o,ay+uy*Ln*q+ny*o,1+(i%3===0),1+(i%3===0),i%2?E[4]:V[2]);}
   P.ga(1);}
  // 큰 물결 고리: 빔을 따라 달려나가며 점점 더 커지는 파동
  const gg=Math.max(.05,g);
  for(let i=0;i<4;i++){const q=((i/4+f*.028)%1)*g,cx=ax+ux*Ln*q,cy=ay+uy*Ln*q,pr=q/gg,hh=R*(.95+.75*pr),dd=R*(.14+.1*pr),fa=a*Math.sin(PI*Math.min(1,pr))*.9,col=i%2?V[2]:E[4],nw=14;
   for(const [d2,c2,al2] of [[dd*1.7,E[2],.5],[dd,col,1]]){P.ga(fa*al2);const rp=[];for(let j=0;j<nw;j++){const t=j/nw*TAU;rp.push([cx+nx*Math.sin(t)*hh+ux*Math.cos(t)*d2,cy+ny*Math.sin(t)*hh+uy*Math.cos(t)*d2]);}P.path(rp,c2,1,true);}}
  for(let i=0;i<8;i++){const q=((hz(i)+f*.03*(1+(i%3)*.3))%1)*g,o=(hz(i*3+1)-.5)*R*.7;P.ga(a);P.rect(ax+ux*Ln*q+nx*o,ay+uy*Ln*q+ny*o,1+(i%4===0),1+(i%4===0),i%2?E[4]:V[2]);}
  // 둥근 머리와 둥근 시작점
  P.ga(a);P.disc(hx,hy,Math.max(1,R*.3*a),E[2]);P.disc(hx,hy,Math.max(1,R*.22*a),E[3]);P.disc(hx,hy,Math.max(1,R*.12*a),E[5]);P.disc(ax,ay,Math.max(1,R*.2*a),E[3]);P.ga(1);});
 // ③ 무한다이맥스의 거대한 손: 빔이 닿는 순간 하늘에서 붉은 손이 내리찍어요
 const tD=tH-60,DF=340,tI=tD+DF,yLand=gy+R*.3-R*3.4,yStart=yLand-R*16;
 // 무한다이맥스의 손: 실체 없는 붉은 에너지 덩어리에서 빛으로 된 발톱이 휘어 내려가고, 위로는 유성 꼬리처럼 줄기가 길게 끌려요
 const AR=['#12060c','#e8405c','#ff8a9c','#fff0f4'],CL=['#0a0314','#2a1252','#8a5ce0'];
 const LEGS=[[-1.1,.05,-2.2,.2,-1.8,2.3],[-.5,.8,-1,1.6,-.7,3.2],[.1,.9,.1,1.8,.4,3.5],[.65,.7,1.25,1.2,1.05,3.1],[1.1,.05,2.2,.1,1.85,2.4]];
 const tail=(wx,wy,al,f)=>{const NS=[[-.7,AR[2],16,.2],[-.3,AR[0],21,.2],[.1,AR[1],24,.22],[.45,AR[0],18,.18],[.75,AR[2],14,.16],[-.05,AR[3],11,.1]];
  NS.forEach(([ox,col,L,wd],i)=>{const pts=[];for(let j=0;j<=8;j++){const u=j/8;pts.push([wx+ox*R*(1+u*.5)+sin(u*5+f*.3+i)*R*.18*u,wy-R*.9-u*R*L]);}
   rib(pts,u=>R*wd*Math.pow(1-u,.8)+.4,col,al*.5);rib(pts.slice(0,5),u=>R*wd*.8*Math.pow(1-u,.6)+.4,col,al*.8);});
  for(let i=0;i<8;i++){const u=((hz(i)+f*.03)%1)*.8;P.ga(al*(1-u));P.rect(wx+(hz(i*3+1)-.5)*R*1.6,wy-R*(1.2+u*14),1+(i%3===0),2,i%2?AR[2]:CL[2]);}P.ga(1);};
 const handOld=(wx,wy,al,spread,lenK,k2)=>{const f=Math.floor((k2||0)*30),pu=1+.07*sin(f*.6);tail(wx,wy,al,f);
  // 에너지 손: 딱딱한 손바닥 대신, 빛이 일렁이며 뭉친 붉은 에너지 덩어리
  glow(wx,wy,R*2.7*pu,E[1],.5*al);glow(wx,wy,R*1.9*pu,E[2],.6*al);glow(wx,wy,R*1.15*pu,E[3],.7*al);glow(wx,wy,R*.55,E[5],.85*al);
  // 핵 주위를 도는 에너지 알갱이와 번개 가닥
  for(let i=0;i<14;i++){const t=i/14,an=t*TAU+f*.22,rr=R*(.7+.45*sin(i*2.1+f*.3));P.ga(al*(.55+.45*sin(i+f*.4)));P.rect(wx+cos(an)*rr,wy+sin(an)*rr*.6,1+(i%4===0),1+(i%4===0),i%3?E[4]:V[2]);}
  for(let i=0;i<3;i++){const an=hz(Math.floor(f/3)*3+i)*TAU,fp=frac(wx+cos(an)*R*1.5,wy+sin(an)*R*1.0,wx,wy,2,.3,Math.floor(f/3)*5+i);P.ga(.8*al);P.path(fp,i?V[2]:E[4],1);}
  // 발톱 모양 에너지: 아래로 갈수록 가늘어지고 흐려지는 빛줄기 (겹겹의 빛 + 끝에서 흩어지는 가루)
  LEGS.forEach(([sx,sy,bx2,by2,ex,ey],i)=>{const pts=[];for(let j=0;j<=9;j++){const u=j/9,v=1-u,xx=v*v*sx+2*v*u*bx2*spread+u*u*ex*spread,yy=v*v*sy+2*v*u*by2+u*u*ey*lenK,w=sin(u*6-f*.35+i*1.7)*R*.07*u;pts.push([wx+xx*R+w,wy+yy*R]);}
   const fl=1+.12*sin(f*.7+i*2.3);
   P.blend('lighter');
   rib(pts,u=>R*.62*fl*Math.pow(1-u,.75)+.3,E[1],.38*al);
   rib(pts.slice(0,8),u=>R*.4*fl*Math.pow(1-u,.8)+.2,E[2],.6*al);
   rib(pts.slice(0,7),u=>R*.22*Math.pow(1-u,.85),E[3],.8*al);
   rib(pts.slice(0,5),u=>R*.09*(1-u*.8),E[5],.9*al);
   P.blend();
   const tp=pts[9],mp=pts[5];glow(mp[0],mp[1],R*.9,E[2],.28*al);glow(tp[0],tp[1],R*.8,E[3],.5*al);
   for(let j=0;j<3;j++){const u=((hz(i*7+j)+f*.045)%1);P.ga(al*(1-u));P.rect(tp[0]+(hz(i*5+j+9)-.5)*R*.4,tp[1]+u*R*1.1,1+(j===0),1+(j===0),j%2?E[4]:V[2]);}
   P.ga(1);});
  P.ga(1);};
 // 무한다이노의 손: 보내 준 도트 그림을 그대로 찍어요(자마젠타 거수탄 방패처럼 미리 찍어 둔 그림). 그림이 아직 안 불러졌으면 예전 에너지 손으로 대신해요.
 const hand=(wx,wy,al,spread,lenK,k2,fall)=>{const T=R*6.6,e=EHpick(T);if(!e)return handOld(wx,wy,al,spread,lenK,k2);
  const f=Math.floor((k2||0)*30),pu=1+.07*sin(f*.6),sc=T/e.b*(1+(spread-1)*.3),ty=wy+R*3.45*lenK,
   kx=wx+(e.kx-e.ax)*sc,ky=ty+(e.ky-e.ay)*sc,tpx=wx+(e.tx-e.ax)*sc,tpy=ty-e.ay*sc;
  // 뒤에서 번지는 보랏빛·붉은 오라
  glow(kx,ky,R*3.3*pu,V[1],.38*al);glow(kx,ky,R*2.1*pu,E[2],.4*al);
  // 내려오는 동안 위로 길게 남는 잔상
  if(fall){for(let i=3;i>=1;i--)P.blit(e.cv,wx,ty-i*R*1.2,{a:al*.13*(4-i),sc,ox:e.ax,oy:e.ay});}
  P.blit(e.cv,wx,ty,{a:al,sc,ox:e.ax,oy:e.ay});
  // 손바닥 한가운데의 붉은 핵: 두근두근 커졌다 작아지고 번개가 튀어요
  const cr=Math.max(2,e.b*.058*sc*pu);P.ga(.8*al);P.disc(kx,ky,cr*1.45,E[2]);P.ga(al);P.disc(kx,ky,cr,E[3]);P.disc(kx,ky,cr*.62,E[4]);P.disc(kx,ky,Math.max(1,cr*.34),E[5]);
  glow(kx,ky,R*.9*pu,E[3],.5*al);
  for(let i=0;i<3;i++){const sd=Math.floor(f/3)*3+i,an=hz(sd)*TAU,fp=frac(kx+cos(an)*R*1.3,ky+sin(an)*R*.9,kx,ky,2,.3,Math.floor(f/3)*5+i);P.ga(.85*al);P.path(fp,i?V[2]:E[4],1);}
  // 팔 윗부분은 보랏빛 안개로 흩어지고, 별가루가 위로 올라가요
  glow(tpx,tpy+R*.6,R*2.4,V[1],.3*al);
  for(let i=0;i<9;i++){const u=((hz(i)+f*.035)%1);P.ga(al*(1-u));P.rect(tpx+u*R*1.6+(hz(i*3+1)-.5)*R*1.4,tpy+R*.8-u*R*3.2,1+(i%3===0),1+(i%3===0),i%2?E[4]:V[2]);}
  P.ga(1);};
 // 땅에 드리우는 그림자: 손이 가까워질수록 커지고 짙어져요
 add(tD,DF+60,(k)=>{const g=ez.in(Math.min(1,k*1.15)),rx=R*(.8+2.6*g),pts=[];for(let i=0;i<14;i++){const an=i/14*TAU;pts.push([bx+cos(an)*rx,gy+sin(an)*rx*.26]);}P.ga(.4*g*(k>.9?(1-k)/.1:1));P.poly(pts,E[0]);P.ga(1);});
 add(tD-120,tH-tD+520,(k)=>{const a=k>.7?(1-k)/.3:1,e=ez.out(Math.min(1,k*3));glow(bx,by,R*(1.1+.7*e),E[2],.4*a);});
 add(tD,DF+420+420,(k,p)=>{const t=p.age,fall=Math.min(1,t/DF),g=ez.in(fall);let y=lerp(yStart,yLand,g),sp=1,lk=1,al=1;
  if(t>DF){const u=Math.min(1,(t-DF)/200);y=yLand+R*.25*Math.sin(u*PI);sp=1+.14*Math.sin(u*PI);lk=1-.05*Math.sin(u*PI);}
  if(t>DF+420){const u=(t-DF-420)/420;al=Math.max(0,1-u);y=yLand-R*2.2*u;}
  hand(bx,y,al,sp,lk,k,t<DF);});
 // ④ 내리찍는 순간: 땅 갈라짐 + 충격파 + 파편
 add(tI,1000,(k)=>{const e=ez.out(Math.min(1,k*2.2)),a=k>.5?(1-k)/.5:1;
  for(let i=0;i<9;i++){const an=i/9*TAU+hz(i)*.5,L=R*(2+1.8*hz(i+3))*e,fp=frac(bx,gy,bx+cos(an)*L,gy+sin(an)*L*.32,2,.22,i*3+1);P.ga(a);P.path(fp,E[3],1+(i%3===0));}
  glow(bx,gy,R*(1.3+2.8*e),E[2],.45*a);P.ga(1);});
 // ⑤ 폭발: 붉은 별빛 + 검붉은 연기
 add(tI,1000,(k)=>{const e=ez.out(Math.min(1,k*1.4)),a=k>.55?(1-k)/.45:1;glow(bx,by,R*(1.6+3.8*e),E[2],.65*a);glow(bx,by,R*(.7+1.7*e),E[4],.8*a);
  for(let i=0;i<12;i++){const an=i/12*TAU+.15,L=R*(1.4+3.6*e)*(i%2?.55:1);P.ray(bx,by,an,L,Math.max(1,R*.11*(1-k)),i%3===0?V[2]:E[4],.9*a);}
  flare(bx,by,R*(.9+2.1*e),E[3],a*Math.pow(1-k,1.3),k*1.1);
  for(let i=0;i<6;i++){const an=i/6*TAU+k*.7,rr=R*(.9+1.6*e)*(.8+.3*hz(i+2));P.halo(bx+cos(an)*rr*.8,by+R*.3+sin(an)*rr*.3-R*.5*k,R*(.7+.7*e),i%2?E[1]:'#7a1030',.6*a);}});
 for(let j=0;j<3;j++)ring(bx,by,R*(2.8+j*1.5),[E[5],E[3],V[2]][j],tI+j*90,620,j?1:2);
 eRingFlat(bx,gy,R*4.2,E[3],tI,660);eRingFlat(bx,gy,R*6,V[1],tI+120,780);vig('#3a0820',.24,860,tI-60);
 F.debris(bx*S,gy*S,{n:16,cols:[E[1],E[2],E[3]],sp:270,g:520,dur:900,sz:3,delay:tI,up:true,pre:.07,draw:(a,b,s,c2,kk,p,ph)=>{shard(a,b,ph+kk*6,s*1.1,c2,1-kk*kk);}});
 setTimeout(()=>{F.hold(220);F.flash('#ffd0e0');shk();setTimeout(shk,140);setTimeout(shk,300);setTimeout(shk,480);sparks(bx,by,22,[E[5],E[3],V[2],E[4]],330,840,true);embers(bx,by,14,[E[3],V[2],E[2]],1300);},tI);
 return waitS(tI+950);}
});
/*NEWFX-BEGIN*/
Object.assign(FX,{
// 아르세우스 · 심판의 뭉치: 플레이트 열여섯 장이 고리를 그리며 모이고, 황금빛 광선이 꽂힌 자리로 하늘에서 빛기둥이 내려와요
judgment(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=640,tF=340,tH=tC+tF,Rb=R*(.9+.2*sc),sy0=ay-R*.3,
 G={a:'#d99a10',b:'#ffcf3a',c:'#ffe58a',e:'#fff4c4',w:'#ffffff'},PL=['#ff7a5a','#ffb347','#ffe45a','#8fe36a','#5ad6c8','#6aa8ff','#a98aff','#ff8ad0'];
 const LC=lightCol(R*2.1,by+R*2.6,G.b,G.w);
 add(0,tC,(k,p)=>{const e=ez.in(k),t=p.age;P.fill('#1a1330',.2*sin(Math.min(1,k*1.1)*PI));
  glow(ax,sy0,R*(1.5+.9*e),G.b,.45*e);glow(ax,sy0,R*(.7+.5*e),G.e,.6*e);
  for(let i=0;i<16;i++){const an=i/16*TAU+t*.004*(1+e),rr=R*(2-.5*e),x=ax+cos(an)*rr,y=sy0+sin(an)*rr*.5,fr=sin(an)>0;P.ga((.35+.65*e)*(fr?1:.5));glow(x,y,R*.3,PL[i%8],.55);P.rect(x-1,y-1,3,3,PL[i%8]);P.rect(x,y-1,1,1,G.w);}
  P.ga(1);flare(ax,sy0,R*(.5+.8*e),G.e,e,t*.003);});
 ring(ax,sy0,R*2.4,G.e,tC,420,2);ring(ax,sy0,R*3.6,G.c,tC+90,520,1);
 add(tC,tF+150,(k,p)=>{const e=ez.in(Math.min(1,p.age/tF)),tl=cl((p.age-tF)/150,0,1),hx=lerp(ax,bx,e),hy=lerp(sy0,by,e),n=28;
  for(let i=0;i<n;i++){const t=lerp(tl,1,i/n),x=lerp(ax,hx,t),y=lerp(sy0,hy,t),w=Rb*(.22+.5*t)*(1+.2*sin(p.age*.03+i))*(1-tl*.6);glow(x,y,w*2.6,G.b,.5*t*(1-tl));P.ga((.3+.7*t)*(1-tl));P.disc(x,y,Math.max(1,w),i%3?G.c:G.e);P.disc(x,y,Math.max(1,w*.5),G.w);}
  P.ga(1);glow(hx,hy,Rb*1.7,G.c,.8*(1-tl));flare(hx,hy,Rb,G.w,1-tl,p.age*.01);});
 lightDown(LC,bx,by+R*.7,tH-50,880);
 add(tH,900,(k,p)=>{const e=ez.out(k),a=1-k;
  glow(bx,by,Rb*(2.4+4.2*e),G.b,.5*a);glow(bx,by,Rb*(1.3+2*e),G.e,.8*a);
  for(let i=0;i<16;i++){const an=i/16*TAU+.1;P.ray(bx,by,an,Rb*(1.4+4.2*e)*(i%2?.6:1),Math.max(1,Rb*.1*a),i%2?PL[i%8]:G.w,.9*a);}
  P.ga(1);flare(bx,by,Rb*(1+2.2*e),G.w,a,k*3);});
 ring(bx,by,Rb*3.2,G.e,tH,520,2);ring(bx,by,Rb*5.2,G.c,tH+100,660,2);ring(bx,by,Rb*7.2,G.b,tH+220,760,1);
 stop1(110,tH+70);setTimeout(()=>{fl0('#fff3c8');shk();sparks(bx,by,34,PL.concat([G.w]),340,900,true);},tH);
 return waitS(tH+600);},
// 비크티니 · V제너레이트: 등 뒤에 불꽃 V자가 피어오르고, V자 불꽃을 두른 채 돌진해서 상대에게 겹겹의 V자 불꽃 낙인을 새겨요
vgenerate(c){const m=mk(c,1.3),{S,ax,ay,bx,by,R,sc}=m,tC=540,tU=745,tH=875,gy=by+R*.677,ag=ay+R*.728,X=1+.08*(sc-1),z=R/18.2,cy=ay-R*1.2,ty=by-R*3.3,sd=bx>VW()/S/2+1?-1:1,by1=gy-23*z,
 FC=['#d8481e','#f5842e','#ffc24a','#fff0b0'],OR='#ff9c3e',YL='#ffe39a',RD='#ee5a2a',
 // 승리의 V 문장: 두 팔을 따라 불길이 타오르고, 양 끝에서 불꽃이 솟아요 (f=불길 세기)
 crest=(x,y,s,t,a,f,rot)=>{const q=z*s;if(f>.03)for(const d of[-1,1])for(let i=0;i<4;i++){const u=.16+.25*i;fireS(x+d*27*u*q,y+(20-45*u)*q,R*(.95+.22*i)*s*f*(.85+.3*hz(i+d+2)),t,i*1.7+d,FC,.92*a,d*.1);}
  P.blit(pix('vc',VEE[0],VEE[1]),x,y,{a,rot:rot||0,sc:q,ox:30.5,oy:27});if(f>.03)for(const d of[-1,1])fireS(x+d*26*q,y-19*q,R*1.05*s*f,t,d+5,FC,a,d*.26);},
 up=u=>[lerp(ax,bx,u)+sd*sin(PI*u)*R*1.2,lerp(cy,ty,u)],dn=u=>[bx,lerp(ty,by1,u)];
 vig('#3a1408',.42,tH+700,0);
 // ① 불씨가 모여들고, 불길 속에서 V 문장이 달궈져 나와요
 add(0,tC,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/400)),o=Math.min(1,t/140);glow(ax,cy,R*(1.2+1.7*e),OR,.55*e);glow(ax,cy,R*(.7+.9*e),YL,.45*e);P.halo(ax,ag,R*2.1,OR,.4*e);fireL(ax,ag+R*.1,R*1.4*e,R*1.5*e,7,t,2,FC,.9*o);
  for(let i=0;i<14;i++){const v=(t*.0021+hz(i))%1,an=i*2.4+v*3,d=R*2.5*(1-v)*(.7+.4*hz(i+3));P.ga(o*sin(PI*v));P.rect(ax+cos(an)*d,cy+sin(an)*d*.85,i%3?1:2,i%3?1:2,i%2?YL:OR);}P.ga(1);
  crest(ax,cy,(.25+.75*e)*(1+.08*sin(PI*Math.min(1,t/470))),t,o,cl((t-120)/260,0,1),0);const g=cl((t-300)/210,0,1);if(g>0&&g<1)twk(ax,cy+13*z,R*1.4*sin(PI*g),g*1.1,[OR,YL,'#ffffff'],sin(PI*g));});
 eRingFlat(ax,ag,R*2.3,OR,80,560);rg(ax,cy,R*2.5,YL,tC-30,460,.8);eRingFlat(ax,ag,R*2.6,YL,tC-10,520);embers(ax,ay,8,[OR,YL],820);
 // ② 불바퀴처럼 돌며 솟구쳤다가, 상대 머리 위에서 곧장 내리꽂혀요
 add(tC,tU-tC,(k,p)=>{const e=k*k*(3-2*k)*.6+k*.4,[x,y]=up(e),t=p.age+tC;tailR(up,Math.max(0,e-.55),e,R*.85,[[1.3,RD,.34,0],[.95,OR,.5,.18],[.5,YL,.65,.4]],1);for(let i=2;i>0;i--){const q=e-i*.11;if(q<=0)continue;const[u,v]=up(q);crest(u,v,1,t,.3-.1*i,0,sd*TAU*q);}
  glow(x,y,R*2.2,OR,.5);for(let i=0;i<8;i++){const an=i/8*TAU+t*.02*sd;fireS(x+cos(an)*R*.8,y+sin(an)*R*.8,R*1.5,t,i,FC,.75,an+PI/2-sd*1.1);}crest(x,y,1,t,1,0,sd*TAU*e);});
 add(tU,tH-tU,(k,p)=>{const e=k*k*.75+k*.25,[x,y]=dn(e),t=p.age+tU;ellF(bx,gy,R*(.8+.9*k),R*(.2+.24*k),'#2a0f06',.32*k);tailR(dn,Math.max(0,e-.9),e,R*1.3,[[1.25,RD,.3,0],[.95,OR,.46,.12],[.6,YL,.55,.3],[.25,'#ffffff',.6,.5]],1);for(let i=2;i>0;i--){const q=e-i*.16;if(q>0)crest(x,dn(q)[1],1,t,.3-.08*i,0,0);}glow(x,y,R*2,OR,.5);crest(x,y,1,t,1,.9,0);});
 // ③ 쾅! 꼭짓점이 땅에 꽂히면서 V자로 불길이 치솟아요
 add(tH-10,800,(k,p)=>{const t=p.age,g=ez.out(cl(t/190,0,1)),a=t<430?1:Math.max(0,1-(t-430)/340),tt=t+tH;P.halo(bx,by-R*.6,R*3,OR,.36*a);
  for(const d of[-1,1]){const f=u=>[bx+d*R*(.12+2.45*u+.35*u*u)*X+sin(tt*.012+u*6+d)*R*.1*u,gy-R*(4.5*u-.35*u*u)];const pts=[];for(let i=0;i<=12;i++)pts.push(f(i/12*g));const W=u=>Math.sqrt(Math.min(1,u*7+.12))*Math.pow(1-u*.92,.62)*(1+.09*sin(tt*.025+u*11));
   for(const[w,cc,al]of[[.78,RD,.36],[.56,OR,.62],[.36,YL,.8],[.15,'#ffffff',.9]])rib(pts,u=>R*w*W(u)+.2,cc,al*a);
   for(let i=0;i<6;i++){const u=.14+.155*i;if(u>g)break;const[x,y]=f(u);fireS(x+d*R*.12,y+R*.3,R*(1.35-.09*i)*a,tt,i*1.3+d,FC,.92*a,d*(.3+.22*hz(i)));}}
  crest(bx,by1-R*.1*sin(PI*cl(t/260,0,1)),1+.12*g,tt,a,1,0);});
 grand(bx,by,R,tH,['#ffffff',YL,OR,RD],{q:1.02});eRingFlat(bx,gy,R*3.8,OR,tH,640);eRingFlat(bx,gy,R*2.8,YL,tH+110,560);dustRing(bx,gy,R*2.5,tH,800,['#efe0cc','#d9bfa0']);
 // ④ 바닥에 불길이 번졌다가 잦아들어요
 add(tH+40,820,(k,p)=>{const t=p.age,g=Math.min(1,t/170)*(k>.45?Math.pow((1-k)/.55,.9):1);ellF(bx,gy+R*.06,R*2.5*Math.min(1,t/170)*X,R*.62,'#ffb45a',.3*g);for(let i=0;i<9;i++){const an=i/9*TAU+.35,x=bx+cos(an)*R*2.25*X,y=gy+sin(an)*R*.56;fireG(x,y+R*.12,R*(.72+.42*hz(i+2))*g,t,i*2.3,FC,.95*Math.min(1,g*1.6));}});
 for(let i=0;i<(P.thin?10:20);i++)add(tH+60+i*22,760,k=>{const x=bx+(hz(i*3+1)-.5)*R*5+sin(k*7+i)*R*.25,y=gy-k*R*(2.4+2.4*hz(i+5));P.ga(sin(PI*Math.min(1,k*1.05)));P.rect(x,y,i%3?1:2,i%3?1:2,[YL,OR,'#ffffff'][i%3]);P.ga(1);});
 boomL(bx,by,tH,'#fff0d8',[YL,'#ffffff',OR],16);setTimeout(()=>embers(bx,by,12,[OR,YL],900),tH);
 return waitS(tH+588);},
// 디안시 · 다이아스톰: 보석 조각이 소용돌이치며 모여 상대에게 날아가고, 맞은 자리에서 보석 폭풍이 휘몰아쳐요
diamondstorm(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=560,tF=380,tH=tC+tF,Rb=R*(.9+.2*sc),sy0=ay-R*.3,
 Cr={d:'#9a2a74',a:'#e05aa8',b:'#ff9fd0',c:'#ffd0ea',e:'#fff0f8',w:'#ffffff'},CL=[Cr.b,Cr.c,Cr.e,Cr.a,Cr.w];
 const dia=(x,y,s,col,hi)=>{s=Math.max(1,s);P.poly([[x,y-s*1.3],[x+s*.8,y],[x,y+s*1.3],[x-s*.8,y]],Cr.d);P.poly([[x,y-s*1.15],[x+s*.66,y],[x,y+s*1.15],[x-s*.66,y]],col);if(s>=2)P.poly([[x,y-s*1.15],[x+s*.66,y],[x,y]],hi||Cr.w);};
 add(0,tC,(k,p)=>{const e=ez.in(k),t=p.age;
  glow(ax,sy0,R*(1.4+.9*e),Cr.b,.45*e);glow(ax,sy0,R*(.7+.4*e),Cr.e,.6*e);
  for(let i=0;i<14;i++){const an=hz(i)*TAU+t*.006*(1+hz(i+4)),d=R*(2.4*(1-e)+.5)*(.6+.6*hz(i+8));P.ga(.35+.65*e);dia(ax+cos(an)*d,sy0+sin(an)*d*.7,R*(.16+.12*hz(i+2)),CL[i%5]);}
  P.ga(1);dia(ax,sy0,R*(.2+.5*e),Cr.e,Cr.w);flare(ax,sy0,R*(.4+.5*e),Cr.e,e,t*.003);});
 dimH('#2a0c24',.24,tH+460);ring(ax,sy0,R*2.3,Cr.c,tC,420,2);setTimeout(()=>F.hold(60),tC);
 add(tC,tF,(k,p)=>{const e=ez.in(k);
  for(let i=0;i<18;i++){const kk=cl(e-i*.028,0,1),x=lerp(ax,bx,kk),y=lerp(sy0,by,kk)+sin(kk*14+i)*Rb*.55*(1-kk*.3),a=1-i/20;glow(x,y,Rb*.5,Cr.b,.3*a);P.ga(a);dia(x,y,Rb*(.32-i*.007),CL[i%5]);}
  P.ga(1);const hx=lerp(ax,bx,e),hy=lerp(sy0,by,e);glow(hx,hy,Rb*1.5,Cr.c,.7);dia(hx,hy,Rb*.5,Cr.e,Cr.w);});
 add(tH,900,(k,p)=>{const e=ez.out(k),a=1-k;glow(bx,by,Rb*(2.2+4.4*e),Cr.b,.55*a);glow(bx,by,Rb*(1.1+2.2*e),Cr.e,.8*a);
  for(let i=0;i<40;i++){const tt=i/40,an=tt*TAU*3+e*5.5,rr=Rb*(.3+3.4*e*(.3+.7*hz(i+2)));P.ga(a*(1-tt*.3));dia(bx+cos(an)*rr,by+sin(an)*rr*.8,Rb*(.2+.2*hz(i+6))*(1-k*.4),CL[i%5]);}
  for(let i=0;i<12;i++){const an=i/12*TAU+.1;P.ray(bx,by,an,Rb*(1.3+3.8*e)*(i%2?.6:1),Math.max(1,Rb*.1*a),i%2?Cr.c:Cr.w,.9*a);}
  P.ga(1);flare(bx,by,Rb*(.9+1.8*e),Cr.w,a,k*2);});
 ring(bx,by,Rb*3,Cr.e,tH,500,2);ring(bx,by,Rb*5,Cr.b,tH+110,660,2);
 setTimeout(()=>{F.hold(140);F.flash('#ffe0f2');shk();sparks(bx,by,30,CL,330,900,true);},tH);
 return waitS(tH+600);},
// 지라치 · 파멸의 소원: 소원의 별이 하늘로 올라갔다가, 잠시 뒤 커다란 별빛이 되어 내리꽂혀요
wishstar(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=520,tU=300,tD=340,tH=tC+tU+tD,Rb=R*(.9+.2*sc),sy0=ay-R*.3,topY=by-Rb*9,
 Y={d:'#8a6a00',a:'#e0b000',b:'#ffe14a',c:'#fff08a',e:'#fff9c4',w:'#ffffff'};
 const star=(x,y,r,col,rot)=>{const o=[];for(let i=0;i<10;i++){const a=rot-PI/2+i*PI/5,d=i%2?r*.46:r;o.push([x+cos(a)*d,y+sin(a)*d]);}P.poly(o,col);};
 const bstar=(x,y,r,rot,a)=>{glow(x,y,r*2.4,Y.b,.5*a);P.ga(a);star(x,y,r*1.15,Y.a,rot);star(x,y,r,Y.b,rot);star(x,y,r*.6,Y.e,rot);P.disc(x,y,Math.max(1,r*.2),Y.w);P.ga(1);};
 add(0,tC,(k,p)=>{const e=ez.in(k),t=p.age;
  glow(ax,sy0,R*(1.3+.8*e),Y.b,.4*e);
  for(let i=0;i<22;i++){const ph=((t*.001+hz(i)*2)%1),an=hz(i+3)*TAU,d=R*(2.6*(1-ph)+.2);P.ga(ph);P.rect(ax+cos(an)*d,sy0+sin(an)*d*.8,1+(i%4===0),1+(i%4===0),i%2?Y.e:Y.w);}
  P.ga(1);bstar(ax,sy0-R*.9,R*(.2+.7*e),t*.004,e);});
 dimH('#14122e',.27,tH+460);ring(ax,sy0,R*2,Y.c,tC,400,2);setTimeout(()=>F.hold(50),tC);
 add(tC,tU,(k,p)=>{const e=ez.in(k),y=lerp(sy0-R*.9,topY,e),r=R*(.9-.5*e);
  tailR(u=>[ax,lerp(sy0-R*.9,topY,ez.in(u))],Math.max(0,k-.6),k,R*.4*(1-.4*k),[[1.5,Y.b,.3,0],[.95,Y.c,.6,.15],[.45,Y.w,.95,.35]],1);for(let i=0;i<8;i++){const u=k-.08-.5*hz(i+2);if(u<=0)continue;P.ga(.9*(1-(k-u)/.62));P.rect(ax+(hz(i+6)-.5)*R*1.3,lerp(sy0-R*.9,topY,ez.in(u)),1+(i%3===0),1+(i%3===0),i%2?Y.c:Y.e);}
  P.ga(1);bstar(ax,y,r,p.age*.01,1-k*.4);});
 add(tC+tU,tD,(k,p)=>{const e=ez.in(k),sx=bx+Rb*1.4,hx=lerp(sx,bx,e),hy=lerp(topY,by,e),n=26;
  for(let i=0;i<n;i++){const t=i/n,x=lerp(sx,hx,t),y=lerp(topY,hy,t),w=Rb*(.2+.5*t);glow(x,y,w*2.4,Y.b,.5*t);P.ga(.3+.7*t);P.disc(x,y,Math.max(1,w),i%3?Y.c:Y.e);P.disc(x,y,Math.max(1,w*.5),Y.w);}
  P.ga(1);bstar(hx,hy,Rb*(.5+.7*e),p.age*.012,1);});
 add(tH,900,(k,p)=>{const e=ez.out(k),a=1-k;glow(bx,by,Rb*(2.4+4.4*e),Y.b,.55*a);glow(bx,by,Rb*(1.2+2.2*e),Y.e,.85*a);
  bstar(bx,by,Rb*(1+2.4*e),k*.35,a);
  for(let i=0;i<5;i++){const an=i*TAU/5-PI/2+k*.6;P.ray(bx,by,an,Rb*(1.6+5*e),Math.max(1,Rb*.16*a),Y.w,.95*a);P.ray(bx,by,an+PI/5,Rb*(1+3.2*e),Math.max(1,Rb*.1*a),Y.c,.8*a);}
  P.ga(1);});
 ring(bx,by,Rb*3.2,Y.e,tH,520,2);ring(bx,by,Rb*5.2,Y.c,tH+110,660,2);ring(bx,by,Rb*7,Y.b,tH+230,760,1);
 // 별똥별 소나기: 작은 별들이 하늘에서 줄줄이 떨어져요
 add(tC+80,tU+tD+160,(k)=>{for(let i=0;i<9;i++){const u=(k*1.25+hz(i))%1,x=lerp(bx+Rb*(1+hz(i+3)*5),bx+(hz(i+7)-.5)*Rb*3,u),y=lerp(topY,by-Rb*.4,u);
  P.ga(Math.sin(u*PI)*.9);for(let j=1;j<=3;j++){const v=Math.max(0,u-j*.04);P.ga(Math.sin(u*PI)*.5/j);P.rect(lerp(bx+Rb*(1+hz(i+3)*5),bx+(hz(i+7)-.5)*Rb*3,v),lerp(topY,by-Rb*.4,v),2,2,Y.c);}
  P.ga(Math.sin(u*PI)*.9);star(x,y,Rb*(.2+.12*hz(i)),i%2?Y.e:Y.c,u*6+i);}P.ga(1);});
 // 별 모양 충격파와 튀어 나가는 작은 별
 add(tH,900,(k)=>{const e=ez.out(k),a=1-k;
  for(let j=0;j<2;j++){const r=Rb*(.8+(4.6-j*1.4)*e),V=[];for(let i=0;i<10;i++){const an=-PI/2+i*PI/5+k*.35,d=i%2?r*.46:r;V.push([bx+cos(an)*d,by+sin(an)*d]);}
   P.ga(a*(j?.7:.95));for(let i=0;i<10;i++){const u=V[i],v=V[(i+1)%10];P.line(u[0],u[1],v[0],v[1],j?Y.c:Y.w,j?1:2);}}
  for(let i=0;i<9;i++){const an=hz(i)*TAU,d=Rb*(.8+4.4*e*(.5+.5*hz(i+3)));P.ga(a);star(bx+cos(an)*d,by+sin(an)*d*.85,Rb*(.18+.14*hz(i+2)),i%2?Y.e:Y.b,k*5+i);}
  P.ga(1);});
 setTimeout(()=>{F.hold(150);F.flash('#fff7c8');shk();sparks(bx,by,34,[Y.w,Y.e,Y.c,Y.b],340,920,true);},tH);
 return waitS(tH+600);},
});
/*NEWFX-END*/
/*NEWFX2-BEGIN*/
{
// ===== 공용 틀: 모으기 → 발사 → 명중 세 단계를 만들고, 포켓몬마다 안에 그릴 도형(charge·proj·hit)만 달라요 =====
const rp=(x,y,pts,rot,col)=>{const cs=cos(rot),sn=sin(rot);P.poly(pts.map(([a,b])=>[x+a*cs-b*sn,y+a*sn+b*cs]),col);};
const heart=(x,y,s,col)=>{s=Math.max(1,s);P.disc(x-s*.5,y-s*.3,s*.55,col);P.disc(x+s*.5,y-s*.3,s*.55,col);P.poly([[x-s*1.02,y-s*.1],[x+s*1.02,y-s*.1],[x,y+s*1.1]],col);};
const crescent=(x,y,r,rot,col)=>{const o=[];for(let i=0;i<=14;i++){const a=PI/2+i*PI/14;o.push([cos(a)*r,sin(a)*r]);}for(let i=14;i>=0;i--){const a=PI/2+i*PI/14;o.push([r*.5+cos(a)*r*.82,sin(a)*r*.82]);}rp(x,y,o,rot,col);};
const note=(x,y,s,col)=>{s=Math.max(1,s);const o=[];for(let i=0;i<12;i++){const a=i/12*TAU,u=cos(a)*s*.64,v=sin(a)*s*.45;o.push([x+u*.92+v*.38,y-u*.38+v*.92]);}P.poly(o,col);const X=x+s*.42,w=Math.max(1,s*.2),T=y-s*1.75;P.rect(X,T,w,y-T-s*.12,col);P.poly([[X,T],[X+w,T],[X+s*.42,T+s*.5],[X+s*.86,T+s*.86],[X+s*.92,T+s*1.28],[X+s*.7,T+s*1.62],[X+s*.74,T+s*1.18],[X+s*.46,T+s*.9],[X+w,T+s*.68]],col);};
const shard=(x,y,l,w,rot,col)=>rp(x,y,[[l,0],[0,w],[-l*.7,0],[0,-w]],rot,col);
const star4=(x,y,r,rot,col)=>{const o=[];for(let i=0;i<8;i++){const a=i*PI/4,d=i%2?r*.3:r;o.push([cos(a)*d,sin(a)*d]);}rp(x,y,o,rot,col);};
const cross=(x,y,s,col)=>{P.rect(x-s,y,s*2+1,1,col);P.rect(x,y-s,1,s*2+1,col);};
const bolt=(x0,y0,x1,y1,col,th,seed)=>{let px=x0,py=y0;const n=7,dx=(x1-x0)/n,dy=(y1-y0)/n,L=Math.hypot(dx,dy)||1;for(let i=1;i<=n;i++){const o=i===n?0:(hz(seed+i*3.1)-.5)*L*1.5,nx=x0+dx*i-dy/L*o,ny=y0+dy*i+dx/L*o;P.line(px,py,nx,ny,col,th);px=nx;py=ny;}};
const chainL=(x0,y0,x1,y1,col,col2,n,s)=>{for(let i=0;i<=n;i++){const t=i/n,x=lerp(x0,x1,t),y=lerp(y0,y1,t);if(i%2)P.rect(x-s,y-s*.5,s*2,Math.max(1,s),col);else P.rect(x-s*.5,y-s,Math.max(1,s),s*2,col2);}};
const spike=(x,y,w,h,ln,cs,a)=>{const tp=[x+ln,y-h],b=[x+w*.12,y+w*.32],s1=[x-w*.86+ln*.42,y-h*.44],s2=[x+w*.74+ln*.5,y-h*.5];P.ga(a);P.poly([[x-w,y],s1,tp,b],cs[1]);P.poly([b,tp,s2,[x+w,y]],cs[0]);P.ga(a*.8);P.line(tp[0],tp[1],b[0],b[1]-h*.12,cs[2],1);P.ga(1);},
 spikes=(g,r,h0,h1,pal)=>{const q=Math.min(1,g.e*1.4);for(const i of[0,6,1,5,2,4,3]){const u=(i-3)/3,h=g.Rb*(h0+h1*q*(.5+.5*hz(i+4))),x=g.x+u*g.Rb*r,y=g.y+g.Rb*(.82+.36*(1-u*u));glow(x,y,g.Rb*.55,pal[i%2][1],.35*g.a);spike(x,y,g.Rb*(.25+.1*hz(i+2)),h,u*h*.24,pal[i%2],g.a);}};
const orbitN=(x,y,r,n,t,sp,fn)=>{for(let i=0;i<n;i++){const an=i/n*TAU+t*sp;fn(x+cos(an)*r,y+sin(an)*r*.55,i,an);}};
const raysN=(x,y,n,L,w,cols,a,off)=>{for(let i=0;i<n;i++){const an=i/n*TAU+(off||0);P.ray(x,y,an,L*(i%2?.62:1),Math.max(1,w),cols[i%cols.length],a);}};
const burstN=(x,y,n,rr,fn,e,seed)=>{for(let i=0;i<n;i++){const an=hz(i+seed)*TAU,d=rr*e*(.4+.6*hz(i+seed+7));fn(x+cos(an)*d,y+sin(an)*d*.85,i,an);}};
const trio=o=>c=>{const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=o.tC||560,tF=o.tF||340,tH=tC+tF,Rb=R*(.9+.2*sc),sy0=ay-R*.3,K=o.K,ang=Math.atan2(by-sy0,bx-ax);
 vig(o.dark||'#12122a',.3,tH+800,0);gather(ax,sy0,R*1.7,[K.c,K.e,K.w],tC,16);
 add(0,tC,(k,p)=>{const e=ez.in(k);P.fill(o.dark||'#12122a',.2*sin(Math.min(1,k*1.1)*PI));glow(ax,sy0,R*(1.4+.8*e),K.b,.45*e);glow(ax,sy0,R*(.7+.4*e),K.e,.55*e);o.charge({x:ax,y:sy0,R,e,k,t:p.age,K,ang});P.ga(1);});
 ring(ax,sy0,R*2.3,K.c,tC,420,2);setTimeout(()=>F.hold(60),tC);
 add(tC,tF,(k,p)=>{const e=ez.in(k),hx=lerp(ax,bx,e),hy=lerp(sy0,by,e);
  for(let s=18;s>=1;s--){const kk=Math.max(0,k-s*.028),q=ez.in(kk),a=1-s/19;glow(lerp(ax,bx,q),lerp(sy0,by,q),Rb*(.4+.8*a),s>8?K.b:K.c,.3*a+.05);}
  glow(hx,hy,Rb*1.6,K.c,.75);for(let i=0;i<3;i++){const an=i/3*TAU+p.age*.014;P.ga(.9);star4(hx+cos(an)*Rb*1.3,hy+sin(an)*Rb*.85,Rb*.2,an,K.e);}for(let i=1;i<=7;i++){const q=ez.in(Math.max(0,k-i*.06));P.ga(1-i/8);cross(lerp(ax,bx,q)+(hz(i*3.1)-.5)*Rb*1.6,lerp(sy0,by,q)+(hz(i*5.3)-.5)*Rb*1.6,1+(i%3===0),i%2?K.w:K.e);}P.ga(1);o.proj({x:hx,y:hy,Rb,e,k,t:p.age,K,ang,ax,ay:sy0,bx,by});P.ga(1);});
 add(tH,860,(k,p)=>{const e=ez.out(k),a=1-k;glow(bx,by,Rb*(2.2+4.4*e),K.b,.55*a);glow(bx,by,Rb*(1.1+2.2*e),K.e,.8*a);o.hit({x:bx,y:by,Rb,e,k,a,t:p.age,K,ang});P.ga(a*.4);star4(bx,by,Rb*(.8+2.8*e),k*2,K.w);raysN(bx,by,12,Rb*(1.4+4.6*e),Rb*.08*a+1,[K.w,K.c],.8*a,k);for(let i=0;i<10;i++){P.ga(a);cross(bx+(hz(i)-.5)*Rb*5*e,by+(hz(i+3)-.7)*Rb*3+k*k*Rb*3.5,1+(i%3===0),i%2?K.w:K.e);}P.ga(1);});
 ring(bx,by,Rb*3,K.e,tH,500,2);ring(bx,by,Rb*5,K.b,tH+110,660,2);ring(bx,by,Rb*7,K.c,tH+230,720,1);
 setTimeout(()=>{F.hold(140);F.flash(K.e);shk();sparks(bx,by,30,[K.w,K.e,K.c,K.b],330,900,true);},tH);
 return waitS(tH+580);};
const orb5=(x,y,r,c,al)=>{r=Math.max(2,r);glow(x,y,r*3,c[1],.4*al);P.ga(al);P.disc(x,y,r*1.08,c[0]);P.disc(x,y,r,c[1]);P.disc(x-r*.1,y-r*.1,r*.7,c[2]);P.disc(x-r*.2,y-r*.2,Math.max(1,r*.4),c[3]);P.disc(x-r*.3,y-r*.3,Math.max(1,r*.16),c[4]);P.ga(1);};
const polyN=(x,y,r,n,rot,col,th)=>{let pa=null;for(let i=0;i<=n;i++){const an=rot+i/n*TAU,q=[x+cos(an)*r,y+sin(an)*r];if(pa)P.line(pa[0],pa[1],q[0],q[1],col,th||1);pa=q;}};
const leaf=(x,y,L,rot,col)=>{L=Math.max(2,L);rp(x,y,[[L*.5,0],[L*.12,L*.22],[-L*.5,0],[L*.12,-L*.22]],rot,col);rp(x,y,[[L*.34,0],[L*.08,L*.1],[-L*.3,0],[L*.08,-L*.1]],rot,'rgba(255,255,255,.38)');};
const rock=(x,y,r,rot,c1,c2)=>{r=Math.max(2,r);const o=[],f=[];for(let i=0;i<9;i++){const a=i/9*TAU,d=r*(.78+.4*hz(i*1.37+3));o.push([cos(a)*d,sin(a)*d]);}rp(x,y,o,rot,c1);for(let i=0;i<4;i++){const a=PI*1.05+i*.55,d=r*(.55+.12*hz(i+9));f.push([cos(a)*d-r*.08,sin(a)*d-r*.08]);}f.push([r*.05,r*.05]);rp(x,y,f,rot,c2);};
const feather=(x,y,L,rot,col)=>{L=Math.max(3,L);rp(x,y,[[L*.5,0],[L*.15,L*.2],[-L*.35,L*.16],[-L*.5,0],[-L*.35,-L*.16],[L*.15,-L*.2]],rot,col);rp(x,y,[[L*.5,0],[-L*.5,0],[-L*.5,1],[L*.5,1]],rot,'rgba(255,255,255,.75)');};
const trail=(g,n,fn)=>{for(let i=1;i<=n;i++){const kk=Math.max(0,g.k-i*.05),q=ez.in(kk);fn(lerp(g.ax,g.bx,q),lerp(g.ay,g.by,q),i,1-i/(n+1));}};
const P1={a:'#a01c5a',b:'#ff6fae',c:'#ffa8cc',e:'#ffd8e8',w:'#ffffff'},P2={a:'#1a3a9a',b:'#3a78ff',c:'#86b8ff',e:'#cfe4ff',w:'#ffffff'},P3={a:'#b8782a',b:'#ffd96a',c:'#fff0a8',e:'#fffbe0',w:'#ffffff'},P4={a:'#2a1a6a',b:'#7a5cff',c:'#b8a4ff',e:'#e8e0ff',w:'#ffffff'},P5={a:'#b01846',b:'#ff5a8a',c:'#ffa0bf',e:'#ffe0ea',w:'#ffffff'},P6={a:'#1a4a9a',b:'#3a9aff',c:'#9fd0ff',e:'#e4f2ff',w:'#ffffff'},P7={a:'#102a6a',b:'#35c8ff',c:'#9be8ff',e:'#e6f9ff',w:'#ffffff'},P8={a:'#2a8a6a',b:'#7ae0b0',c:'#ffb8d8',e:'#fff4e8',w:'#ffffff'};
Object.assign(FX,{
// 엠라이트 · 마음의 파동: 하트 모양으로 구슬이 모여 심장처럼 뛰고, 하트 리본을 끌며 날아가, 하트 모양 충격파와 하트 폭죽으로 터져요
heartwave(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=560,tF=420,tH=tC+tF,sy=ay-R*.3,
 H=['#7a0f4a','#e8509a','#ff9ccb','#ffd8e8','#ffffff'];
 const hpt=(cx,cy,s,t)=>{const u=sin(t);return[cx+u*u*u*s,cy-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))*s/16];};
 const hring=(cx,cy,s,n,col,r,al,rot)=>{if(al<=0)return;P.ga(al);for(let i=0;i<n;i++){const q=hpt(cx,cy,s,i/n*TAU+(rot||0));P.disc(q[0],q[1],Math.max(1,r),col);}P.ga(1);};
 const bheart=(x,y,s,al)=>{s=Math.max(2,s);glow(x,y,s*3,H[1],.42*al);P.ga(al);heart(x,y,s*1.12,H[0]);heart(x,y,s,H[1]);heart(x-s*.1,y-s*.1,s*.66,H[2]);heart(x-s*.2,y-s*.2,Math.max(1,s*.3),H[4]);P.ga(1);};
 const cp=u=>{const e=ez.in(u)*.5+u*.5;return[lerp(ax,bx,e),lerp(sy,by,e)-sin(u*PI)*R*.9];};
 vig('#2a0620',.36,tH+900,0);
 gather(ax,sy,R*1.7,[H[2],H[3],H[4]],tC,20);
 // ① 모으기: 하트 모양으로 늘어선 구슬이 점점 채워지며 안으로 오므라들고, 하트가 심장처럼 뛰어요
 add(0,tC,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/320)),cl_=ez.in(k),pu=1+.09*sin(t*.02),s=R*(2.0-1.0*cl_)*pu;
  hring(ax,sy,s,Math.max(1,Math.round(26*e)),H[3],R*.1,.9,t*.0008);hring(ax,sy,s*.6,16,H[2],R*.07,.7*e,0);
  for(let i=0;i<5;i++){const ph=((t*.0012+hz(i))%1);P.ga(Math.sin(ph*PI)*.85);heart(ax+(hz(i+2)-.5)*R*1.6,sy+R*.5-ph*R*1.8,R*.16,H[3]);}
  P.ga(1);bheart(ax,sy,R*(.15+.45*cl_)*e*pu,e);});
 ring(ax,sy,R*2.2,H[3],tC,420,2);
 // ② 비행: 심장 박동하는 큰 하트 뒤로 작은 하트가 두 줄 리본처럼 물결쳐요
 add(tC,tF,(k,p)=>{const t=p.age,[hx,hy]=cp(k),pu=1+.1*sin(t*.03);
  for(let j=8;j>=1;j--){const q=cp(Math.max(0,k-j*.05));glow(q[0],q[1],R*(1.1-j*.09),H[2],.34*(1-j/9));}
  for(let s=0;s<2;s++)for(let i=1;i<=9;i++){const u=Math.max(0,k-i*.04),a1=cp(u),a2=cp(Math.min(1,u+.02)),dl=Math.hypot(a2[0]-a1[0],a2[1]-a1[1])||1,w=sin(t*.018-i*.8+s*PI)*R*.6;
   P.ga(1-i/10);heart(a1[0]-(a2[1]-a1[1])/dl*w,a1[1]+(a2[0]-a1[0])/dl*w,Math.max(1,R*.2*(1-i/11)),s?H[3]:H[2]);}
  P.ga(1);const ph=(t*.004)%1;P.ringGlow(hx,hy,R*(.9+.6*ph),Math.max(1.5,R*.07),H[3],.55*(1-ph),.45);
  bheart(hx,hy,R*.62*pu,1);});
 // ③ 명중: 하트 모양 충격파가 두 겹으로 퍼지고, 하트 폭죽이 터져요
 add(tH,900,(k)=>{const e=ez.out(k),a=1-k;
  glow(bx,by,R*(1.8+3.6*e),H[1],.6*a);glow(bx,by,R*(.9+1.8*e),H[3],.8*a);
  hring(bx,by,R*(.6+3.6*e),28,H[3],R*.11*(1-k)+1,a,0);hring(bx,by,R*(.4+2.4*e),20,H[2],R*.09*(1-k)+1,a*.9,.1);
  for(let i=0;i<14;i++){const an=i/14*TAU+.2,d=R*(.6+3.8*e*(.55+.45*hz(i)));P.ga(a);heart(bx+cos(an)*d,by+sin(an)*d*.85-e*R*.6,R*(.2+.16*hz(i+4)),i%3?H[2]:H[4]);}
  for(let i=0;i<10;i++){const an=i/10*TAU,LL=R*(1.6+3*e)*(i%2?.6:1);P.ray(bx,by,an,LL,Math.max(1,R*.08*(1-k)),i%2?H[3]:H[2],.8*a);}
  P.ga(a);heart(bx,by,R*(.7+1.6*e),H[1]);heart(bx,by,R*(.45+1.0*e),H[3]);P.ga(1);});
 ring(bx,by,R*3,H[4],tH+80,520,2);ring(bx,by,R*4.8,H[2],tH+190,660,1);
 setTimeout(()=>{F.hold(130);F.flash('#ffe0f0');shk();sparks(bx,by,24,[H[4],H[3],H[2]],320,860,true);},tH+80);
 return waitS(tH+900);},
// 아그놈 · 의지의 일격: 칼날이 모여 별 수리검이 되고, 잔상을 남기며 날아가, 명중하면 X자로 베어요
willstar(c){const m=mk(c,1.34),{S,ax,ay,bx,by,R,sc}=m,tL=560,tH=925,tS=1120,oy=ay-R*.55,gy=by+R*.732,ag=ay+R*.732,X=1+.08*(sc-1),
 ST=['#7fa6f6','#c3d8ff','#ffffff'],BL='#8fb4ff',LB='#dce9ff',sd=bx>65?-1:1,
 fly=u=>[lerp(ax,bx,u)+sd*sin(PI*u)*R*.8,lerp(oy,by-R*.1,u)],
 gem=(x,y,r,rot,a)=>{glow(x,y,r*2.1,BL,.5*a);twk(x,y,r*.72,rot+PI/4,ST,.8*a);twk(x,y,r,rot,ST,a);};
 dimH('#14203e',.38,tH+640);
 // ① 푸른 빛 조각이 모여 반짝별이 돼요
 add(0,tL,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/420));for(let i=0;i<8;i++){const q=cl((t-i*22)/360,0,1);if(q>=1)continue;const an=i/8*TAU+q*1.5,d=R*2.1*(1-q*q);shd(ax+cos(an)*d,oy+sin(an)*d*.85,an+PI,R*.17,i%2?LB:BL,Math.min(1,q*4)*.9);}gem(ax,oy+sin(t*.008)*R*.05,R*(.95*e+.05*sin(t*.018)),t*.0016,Math.min(1,t/160));});
 add(120,260,k=>{const o=sin(PI*k);P.blend('lighter');P.ray(ax,oy,0,R*2.1*o,R*.09,LB,.7*o);P.ray(ax,oy,PI,R*2.1*o,R*.09,LB,.7*o);P.blend();});
 motes(ax,oy,R*1.9,['#ffffff',BL,LB],tL-70,14);eRingFlat(ax,ag,R*1.9,BL,100,560);
 // ② 빙글빙글 돌며 별똥별처럼 날아가요
 add(tL,tH-tL,(k,p)=>{const e=k*k*(1.8-.8*k),[x,y]=fly(e);tailR(fly,Math.max(0,e-.5),e,R*.42,[[1.2,'#7f9ff0',.24,0],[.7,BL,.36,.2],[.3,'#ffffff',.65,.45]],1);for(let i=1;i<7;i++){const q=e-i*.075;if(q<=0)break;const[u,v]=fly(q);F.spark4(u+(hz(i)-.5)*R*.9,v+(hz(i+5)-.5)*R*.5,1,'#ffffff',BL);}gem(x,y,R*.95,p.age*.016,1);});
 // ③ 엇갈린 빛줄기가 가볍게 스쳐요
 const CS=['#7f9ff0','#c9dcff','#ffffff'];for(let j=0;j<2;j++)add(tH+j*32,400,(k,p)=>{const t=p.age;cut(bx,by,j?-PI*.75:-PI*.25,R*4.4*X,j?.07:-.07,R*.115*(t<130?1:1-(t-130)/400),Math.min(1,t/60),t<150?1:Math.max(0,1-(t-150)/250),CS);});
 bloom(bx,by,R*3.2,BL,tH,600,.34);fl1('#e9f1ff',.23,190,tH);rg(bx,by,R*2.6,LB,tH+20,500,.8);eRingFlat(bx,gy,R*2.8,BL,tH,560);
 // ④ 맞은 자리에 커다란 반짝별이 부드럽게 피어났다 스러져요
 add(tS,560,(k,p)=>{const e=ez.out(Math.min(1,k*1.5)),o=k<.35?1:Math.pow(1-(k-.35)/.65,1.2);glow(bx,by,R*2.3,BL,.36*o);twk(bx,by,R*(.75+.95*e)*X,PI/4-.1*e,ST,.62*o);twk(bx,by,R*(1+1.6*e)*X,.12*(1-e),ST,.85*o);});
 rg(bx,by,R*3.2,BL,tS,560,.7);
 for(let i=0;i<9;i++){const an=i/9*TAU+.3,d=R*(1.3+.8*hz(i+3));add(tS+40+i*26,520,k=>{const o=sin(PI*k);twk(bx+cos(an)*d,by+sin(an)*d*.75-k*R*.5,R*(.14+.12*hz(i))*o+1.2,0,ST,o);});}
 setTimeout(()=>{shk();sparks(bx,by,7,['#ffffff',LB],240,640,true);},tH);stop1(120,tH+125);
  // 빛 조각 여덟이 한가운데로 모여들었다가, 별이 피는 순간 작은 별들이 사방으로 퍼져요
 add(tH+40,tS-tH-40,k=>{const e=k*k;for(let i=0;i<8;i++){const an=i/8*TAU+.4,d=R*(3.3-2.9*e)*X,x=bx+cos(an)*d,y=by+sin(an)*d*.9;P.ray(x,y,an,R*1.2*(1-.4*e),R*.07,BL,.55*k);shd(x,y,an,R*.22,i%2?LB:'#ffffff',Math.min(1,k*2));}});
 add(tS-10,800,k=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.5+2.3*e),BL,.5*a);for(let i=0;i<10;i++){const an=i/10*TAU+.12;P.ray(bx,by,an,R*(1.3+2.5*e)*(i%2?.62:1)*X,Math.max(1,R*.1*a),i%2?BL:LB,.55*a);}const n=P.thin?6:10;for(let i=0;i<n;i++){const an=i/n*TAU+.35,d=R*(.6+2.7*e*(.75+.3*hz(i+4)))*X;twk(bx+cos(an)*d,by+sin(an)*d*.86,R*(.46-.2*k)*(.7+.5*hz(i)),k*1.6,ST,Math.min(1,a*1.6));}});
 rg(bx,by,R*4,LB,tS+70,620,.6);setTimeout(()=>{shk();sparks(bx,by,10,['#ffffff',LB,BL],280,700,true);},tS);
return waitS(tH+900);},
// 크레세리아 · 초승달춤: 초승달이 보랏빛·분홍빛으로 물들며 모여 하나로 합쳐 날아가고, 보름달 섬광과 달빛 줄기가 퍼져요
moonlight:trio({K:P3,dark:'#1a1840',charge:g=>{const{K}=g,V='#9a7cff',Pk='#ff9ad0';glow(g.x,g.y-g.R*.2,g.R*2.2*g.e,V,.28*g.e);
  orbitN(g.x,g.y,g.R*(2.1-.6*g.e),6,g.t,.004,(px,py,i,an)=>{P.ga(.4+.6*g.e);crescent(px,py,g.R*.42,an+PI/2,i%3===0?Pk:i%3===1?V:K.c);});
  for(let i=0;i<8;i++){const an=hz(i)*TAU+g.t*.002,d=g.R*(.6+1.6*hz(i+2));P.ga(.4+.6*Math.abs(sin(g.t*.01+i)));cross(g.x+cos(an)*d,g.y+sin(an)*d*.7,1,K.w);}
  P.ga(g.e);P.disc(g.x,g.y,Math.max(1,g.R*.4*g.e),K.c);crescent(g.x,g.y,g.R*.6*g.e,-.6,K.e);P.ga(1);},
 proj:g=>{const{K}=g,r=g.t*.012,V='#9a7cff',Pk='#ff9ad0';
  trail(g,5,(x,y,i,a)=>{P.ga(a*.85);crescent(x,y,g.Rb*(1.2-i*.12),r-i*.3,i%2?V:Pk);});
  P.ga(.55);P.disc(g.x,g.y,g.Rb*.75,K.b);P.ga(1);
  crescent(g.x,g.y,g.Rb*1.6,r,K.a);crescent(g.x,g.y,g.Rb*1.45,r,K.b);crescent(g.x,g.y,g.Rb*1.2,r,K.c);crescent(g.x,g.y,g.Rb*.9,r,K.e);
  for(let i=0;i<5;i++){const an=i*1.3+g.t*.01;cross(g.x+cos(an)*g.Rb*1.6,g.y+sin(an)*g.Rb*1.2,1+(i%2),K.w);}},
 hit:g=>{const{K}=g,V='#9a7cff',Pk='#ff9ad0';P.ga(g.a*.8);P.disc(g.x,g.y,Math.max(1,g.Rb*(.5+1.7*g.e)),K.e);P.ga(g.a*.5);P.disc(g.x,g.y,Math.max(1,g.Rb*(.9+2.6*g.e)),K.c);
  burstN(g.x,g.y,10,g.Rb*3.8,(px,py,i,an)=>{P.ga(g.a);crescent(px,py,g.Rb*(.5+.4*hz(i)),an+g.k*4,i%3===0?Pk:i%3===1?V:K.e);},g.e,5);
  raysN(g.x,g.y,12,g.Rb*(1.6+5*g.e),g.Rb*.13*g.a+1,[K.w,K.c,V],.75*g.a,g.k);
  for(let i=0;i<10;i++){P.ga(g.a);cross(g.x+(hz(i)-.5)*g.Rb*6*g.e,g.y+(hz(i+3)-.8)*g.Rb*3+g.k*g.k*g.Rb*3.5,1+(i%3===0),i%2?K.w:K.e);}P.ga(1);}}),
// 코스모그·코스모움 · 별가루 소용돌이: 별가루가 모여 세 갈래 은하가 되어 날아가고, 성운이 번지며 별이 터져요
stardust:c=>{const m=mk(c,1.36),{S,ax,ay,bx,by,R,sc}=m,tL=500,tH=901,gy=by+R*.696,ag=ay+R*.696,X=1+.08*(sc-1),oy=ay-R*.4,dx=bx-ax,dy=by-oy,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,N=P.thin?28:54,
 PK='#f8b9e8',VI='#ae9cff',CY='#ace8ff',YL='#fff2c0',CL=[YL,PK,'#ffffff',VI,CY],
 way=(u,s)=>{const o=(sin(u*PI*1.8+.2)*.95+s*.3*sin(PI*u))*R;return[lerp(ax,bx,u)+nx*o,lerp(oy,by,u)+ny*o];},
 // 은하 모양 소용돌이: 두 갈래 팔을 따라 별가루가 돌아요
 gal=(x,y,i,t,r0,fl)=>{const u=hz(i*1.3+2),d=r0*(.14+.86*Math.sqrt(u)),an=(i&1)*PI+d/r0*3.3-t+(hz(i+9)-.5)*.75;return[x+cos(an)*d,y+sin(an)*d*fl];},
 A=(i,t)=>gal(ax,oy,i,t*.0042,R*1.65*Math.min(1,.35+t/430),.5),B=(i,t)=>gal(bx,by-R*.05,i,(t-tH)*.0046+1,R*(1.7+.45*ez.out(cl((t-tH)/500,0,1)))*X,.62),
 pos=(i,t)=>{const t0=tL-60+(i%14)*14+hz(i)*30,T=330;if(t<t0)return[...A(i,t),1];const k=(t-t0)/T;if(k<1){const e=k*k*(3-2*k),s=i&1?1:-1,[x0,y0]=A(i,t0),[x1,y1]=B(i,t0+T),[u,v]=way(e,s),[u0,v0]=way(0,s),[u1,v1]=way(1,s),w=(hz(i+4)-.5)*R*.9*sin(PI*e);return[u+(x0-u0)*(1-e)+(x1-u1)*e+nx*w,v+(y0-v0)*(1-e)+(y1-v1)*e+ny*w,1];}
  const tD=tH+430+(i%7)*24;if(t<tD)return[...B(i,t),1];const q=(t-tD)/520;if(q>=1)return null;const[x,y]=B(i,t);return[x,y-q*q*R*.9,1-q];},
 // 은하의 옅은 띠
 arms=(x,y,r0,fl,rot,a)=>{for(let s=0;s<2;s++){const n=P.thin?10:18,o=[];for(let i=0;i<=n;i++){const v=i/n,d=r0*(.12+.88*v),an=s*PI+d/r0*3.3-rot;o.push([x+cos(an)*d,y+sin(an)*d*fl]);}rib(o,u=>r0*.17*Math.sin(PI*Math.min(1,u*.94+.06))+.2,s?PK:VI,.55*a);rib(o,u=>r0*.065*Math.sin(PI*Math.min(1,u*.94+.06))+.15,'#ffffff',.55*a);}};
 dimH('#171238',.42,tH+640);
 // ① 별가루가 작은 은하처럼 빙글빙글 돌아요
 add(0,tL+80,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/400)),o=t>tL?Math.max(0,1-(t-tL)/80):1;P.halo(ax,oy,R*1.9,VI,.36*e*o);glow(ax,oy,R*.8,PK,.45*e*o);arms(ax,oy,R*1.55*e,.5,t*.0042,o);});
 motes(ax,oy,R*2,[YL,PK,CY],tL-60,10);eRingFlat(ax,ag,R*1.9,VI,80,560);
 // ② 두 갈래 별빛 띠가 꼬이며 흘러가요
 add(tL,tH-tL+110,(k,p)=>{const t=p.age,q=cl(t/(tH-tL),0,1),e=q*q*(3-2*q),tl=t>tH-tL?(t-(tH-tL))/110:0,o=1-tl,f=u=>way(u,0);tailR(f,Math.max(0,e-.7+.65*tl),e,R*.55,[[1.2,VI,.24,0],[.75,PK,.3,.12],[.36,'#fff3fb',.42,.25],[.14,'#ffffff',.6,.4]],o);const[x,y]=way(e,0);glow(x,y,R*1.2,PK,.38*o);});
 // ③ 상대 둘레에 은하가 활짝 펼쳐져요
 bloom(bx,by,R*3.2,VI,tH,600,.36);fl1('#f1ebff',.22,190,tH);rg(bx,by,R*2.9,'#e6dcff',tH,540,.8);rg(bx,by,R*2.2,PK,tH+90,540,.6);eRingFlat(bx,gy,R*2.8,VI,tH,580);
 add(tH-30,880,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/300)),o=t<430?1:Math.max(0,1-(t-430)/450);P.halo(bx,by,R*2.2,VI,.34*e*o);glow(bx,by,R*1.1,PK,.32*e*o);arms(bx,by-R*.05,R*(1.7+.45*ez.out(cl((t-30)/500,0,1)))*e*X,.62,(t-30)*.0046+1,o);});
 // ④ 별가루가 반짝이며 떠올라 사라져요
 add(0,tH+1080,(k,p)=>{const t=p.age;for(let i=0;i<N;i++){const q=pos(i,t);if(!q)continue;const tw=.6+.4*sin(t*.014+i*2.3),a=q[2]*Math.min(1,t/220);if(i%8===3)twk(q[0],q[1],R*.2*(.7+.5*tw),0,[CL[i%5],'#ffffff','#ffffff'],a);else{const z=i%2===0?2:1;P.ga(a*tw);P.rect(q[0],q[1],z,z,CL[i%5]);P.ga(1);}}});
 setTimeout(()=>{shk();sparks(bx,by,8,[YL,'#ffffff'],240,680,true);},tH);stop1(120,tH+80);
  // 성운이 은하 둘레를 천천히 돌고, 한가운데 별이 밝게 빛나요
 add(tH-10,980,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/320)),o=t<520?1:Math.max(0,1-(t-520)/460);for(let i=0;i<5;i++){const an=i/5*TAU-t*.0016,d=R*1.6*e*X;P.halo(bx+cos(an)*d,by+sin(an)*d*.6,R*1.3,[VI,PK,CY,VI,PK][i],.36*o);}glow(bx,by,R*1.2,'#fff3fb',.5*o);twk(bx,by,R*(1+.14*sin(t*.02))*e,t*.0006,[PK,'#fff3fb','#ffffff'],.95*o);});
 // 별똥별 넷이 은하로 쏟아져 들어가요
 for(let i=0;i<5;i++)add(tH+50+i*85,320,k=>{const an=-PI*.5+(i-2)*.6,x0=bx+cos(an+.5)*R*4.4,y0=by+sin(an+.5)*R*4,x1=bx+cos(an)*R*.6,y1=by+sin(an)*R*.4,f=u=>[lerp(x0,x1,u)+sin(u*PI)*cos(an-1.57)*R*.5,lerp(y0,y1,u)+sin(u*PI)*sin(an-1.57)*R*.5],e=k*k*(3-2*k),o=Math.min(1,k*6)*Math.min(1,(1-k)*4),q=f(e);tailR(f,Math.max(0,e-.36),e,R*.085,[[1.9,i%2?PK:VI,.3,0],[1,'#fff3fb',.7,.3]],o);glow(q[0],q[1],R*.5,i%2?PK:VI,.45*o);twk(q[0],q[1],R*.34,k*2,[CL[i],'#ffffff','#ffffff'],o);});
 // 마지막에 별빛이 한 번 더 활짝 퍼져요
 add(tH+430,600,k=>{const e=ez.out(k),a=1-k;glow(bx,by,R*(1.4+2*e),VI,.45*a);const n=P.thin?8:14;for(let i=0;i<n;i++){const an=i*2.4,d=R*(.5+2.9*e*(.5+.5*hz(i+2)))*X;twk(bx+cos(an)*d,by+sin(an)*d*.75-k*R*.4,R*(.17+.18*hz(i)),0,[CL[i%5],'#ffffff','#ffffff'],Math.min(1,a*1.6));}});
 rg(bx,by,R*3.7,'#e6dcff',tH+430,560,.65);
return wait(1480);},
// 라티아스 · 미스트볼: 안개 소용돌이가 붉은 구슬로 뭉쳐, 이중 나선 안개를 끌며 곡선으로 날아가고, 명중하면 안개가 안으로 말렸다 하트 별빛과 함께 터져요
mistball(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=560,tF=420,tH=tC+tF,sy=ay-R*.3,
 LA=['#7a0f3a','#e8386f','#ff8fb4','#ffd9e6','#ffffff'];
 const orb=(x,y,r,al)=>{r=Math.max(2,r);glow(x,y,r*3.2,LA[1],.42*al);glow(x,y,r*1.7,LA[2],.55*al);P.ga(al);P.disc(x,y,r*1.08,LA[0]);P.disc(x,y,r,LA[1]);P.disc(x-r*.1,y-r*.1,r*.72,LA[2]);P.disc(x-r*.2,y-r*.2,Math.max(1,r*.42),LA[3]);P.disc(x-r*.3,y-r*.3,Math.max(1,r*.18),LA[4]);P.ga(1);};
 const puff=(x,y,r,col,al)=>{if(al<=0)return;P.ga(al);P.disc(x,y,Math.max(1,r),col);P.ga(1);};
 const cp=u=>{const e=ez.in(u)*.55+u*.45;return[lerp(ax,bx,e),lerp(sy,by,e)-sin(u*PI)*R*1.1];};
 vig('#2a0618',.38,tH+900,0);
 gather(ax,sy,R*1.7,[LA[2],LA[3],LA[4]],tC,22);
 // ① 모으기: 안개 덩이 세 겹이 서로 다른 속도로 소용돌이치며 구슬로 말려 들어가요
 add(0,tC,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/300)),cl_=ez.in(k);
  for(let j=0;j<3;j++){const n=8,rr=R*(2.3-j*.3-1.2*cl_),sp=(j%2?-1:1)*(.004+j*.0013);
   for(let i=0;i<n;i++){const an=i/n*TAU+t*sp+j,x=ax+cos(an)*rr,y=sy+sin(an)*rr*.5;puff(x,y,R*(.34-j*.05)*(.5+.5*e),j?LA[2]:LA[3],.5*e);}}
  for(let i=0;i<6;i++){const an=i/6*TAU-t*.006,rr=R*(1.7-1.1*cl_);P.ga(.4+.6*e);star4(ax+cos(an)*rr,sy+sin(an)*rr*.6,R*.18,t*.01,LA[4]);}
  P.ga(1);orb(ax,sy,R*(.25+.55*cl_)*e,e);});
 ring(ax,sy,R*2.2,LA[3],tC,420,2);
 // ② 비행: 구슬 뒤로 붉은·흰 안개 구슬이 이중 나선을 그리며 따라와요
 add(tC,tF,(k,p)=>{const t=p.age,[hx,hy]=cp(k);
  for(let j=8;j>=1;j--){const[tx,ty]=cp(Math.max(0,k-j*.05));glow(tx,ty,R*(1.1-j*.09),LA[2],.34*(1-j/9));}
  for(let s=0;s<2;s++)for(let i=1;i<=12;i++){const u=Math.max(0,k-i*.032),[x,y]=cp(u),[x2,y2]=cp(Math.min(1,u+.02)),dl=Math.hypot(x2-x,y2-y)||1,w=sin(t*.02-i*.7+s*PI)*R*.55*(1-i/14);
   puff(x-(y2-y)/dl*w,y+(x2-x)/dl*w,R*.17*(1-i/14),s?LA[3]:LA[2],1-i/13);}
  for(let i=1;i<=5;i++){const[x,y]=cp(Math.max(0,k-i*.06));puff(x,y+R*.1*i,R*(.3+.06*i),LA[3],.22*(1-i/6));}
  const ro=R*.95;for(let i=0;i<3;i++){const an=i/3*TAU+t*.012;P.ga(.9);star4(hx+cos(an)*ro,hy+sin(an)*ro*.6,R*.16,an,LA[4]);}P.ga(1);
  {const q2=cp(Math.min(1,k+.03)),wa=Math.atan2(q2[1]-hy,q2[0]-hx);P.ga(.95);rp(hx,hy,[[R*.5,0],[-R*1.05,R*.95],[-R*.5,0],[-R*1.05,-R*.95]],wa,LA[0]);rp(hx,hy,[[R*.4,0],[-R*.95,R*.82],[-R*.45,0],[-R*.95,-R*.82]],wa,LA[2]);rp(hx,hy,[[R*.3,0],[-R*.7,R*.55],[-R*.35,0],[-R*.7,-R*.55]],wa,LA[4]);P.ga(1);}
  orb(hx,hy,R*.62,1);});
 // ③ 명중: 안개가 한 점으로 말려 들어갔다가 하트와 별빛을 흩뿌리며 터져요
 add(tH,900,(k)=>{const q=Math.min(1,k/.16),e=ez.out(Math.max(0,(k-.1)/.9)),a=1-k;
  if(k<.16){glow(bx,by,R*(1.6-.6*q),LA[1],.6);P.ring(bx,by,Math.max(2,R*(2.6-2.1*q)),LA[3],1,true);P.ga(.85);P.disc(bx,by,Math.max(1,R*(1.2-.7*q)),LA[0]);P.ga(1);}
  else{glow(bx,by,R*(1.8+3.6*e),LA[1],.65*a);glow(bx,by,R*(.9+1.8*e),LA[3],.85*a);glow(bx,by,R*(.45+.8*e),LA[4],.9*a);
   for(let i=0;i<18;i++){const an=hz(i)*TAU,d=R*(.3+3.2*e*(.45+.55*hz(i+5)));puff(bx+cos(an)*d,by+sin(an)*d*.8-e*R*.5*hz(i+2),R*(.45+.5*hz(i+2))*(1-k*.45),i%3?LA[2]:LA[3],a*.7);}
   P.ga(a*.45);star4(bx,by,R*(.8+2.6*e),k*2.5,LA[3]);P.ga(a*.7);star4(bx,by,R*(.4+1.4*e),-k*3,LA[4]);
   for(let i=0;i<12;i++){const an=i/12*TAU+.1,LL=R*(1.8+3*e)*(i%2?.6:1);P.ray(bx,by,an,LL,Math.max(1,R*.1*(1-k)),i%2?LA[3]:LA[2],.9*a);}
   for(let i=0;i<7;i++){const an=hz(i+9)*TAU,d=R*(.8+3.4*e*(.5+.5*hz(i+4))),hs=R*(.22+.16*hz(i));P.ga(a);heart(bx+cos(an)*d,by+sin(an)*d*.8-e*R*.9,hs,i%2?LA[2]:LA[4]);}}
  P.ga(1);});
 ring(bx,by,R*3,LA[4],tH+80,520,2);ring(bx,by,R*4.8,LA[2],tH+190,660,1);
 setTimeout(()=>{F.hold(130);F.flash('#ffe4ee');shk();sparks(bx,by,24,[LA[4],LA[3],LA[2]],320,860,true);},tH+80);
 return waitS(tH+900);},
// 라티오스 · 라스터퍼지: 빛의 바늘이 모여 렌즈 플레어가 되고, 십자 섬광을 두른 혜성이 날아가, 명중하면 빛기둥과 다이아몬드 충격파가 퍼져요
luster(c){const m=mk(c,1.12),{S,ax,ay,bx,by,R,sc}=m,tB=480,tH=1001,tE=1330,oy=ay-R*.35,gy=by+R*.85,LB='#8fc0ff',LL='#cfe6ff',LP='#c9b6ff',W_='#ffffff',RB=['#ffa6bc','#ffd394','#fff2a8','#b2efbf','#a4dcff','#cdb8ff'],
 orb=(i,t)=>{const a=t*.0017+t*t*.0000008+i*TAU/6,k=1-Math.pow(1-cl(t/420,0,1),3);return[ax+cos(a)*R*1.55*k,oy+sin(a)*R*1.25*k];},
 star=(x,y,r,rot,a)=>{for(let i=0;i<8;i++)P.ray(x,y,rot+i*PI/4,r*(i%2?.62:1.15),Math.max(1,r*.13),i%2?LP:W_,.85*a);glow(x,y,r*.8,LL,.6*a);P.ga(a);P.disc(x,y,Math.max(1,r*.17),W_);P.ga(1);};
 dimH('#101a40',.38,tE+460);
 // ① 빛 구슬 여섯이 원을 그리며 돌고, 가는 선이 서로를 이어요
 add(0,tE+150,(k,p)=>{const t=p.age,a=Math.min(1,t/200)*(t>tE-20?Math.max(0,1-(t-tE+20)/170):1),O=[];for(let i=0;i<6;i++)O.push(orb(i,t));
  glow(ax,oy,R*2.2,LB,.34*a);P.ga(.5*a);for(let i=0;i<6;i++){const u=O[i],v=O[(i+1)%6];P.line(u[0],u[1],v[0],v[1],LL,1);}P.ga(.22*a);for(let i=0;i<6;i++)P.line(O[i][0],O[i][1],ax,oy,LB,1);P.ga(1);
  P.ringGlow(ax,oy,R*.86,2,LL,.5*a,.82);star(ax,oy,R*(.75+.08*sin(t*.02))*Math.min(1,t/320),t*.0012,a);
  // ② 구슬마다 가는 빛줄기가 뻗어 상대에게 모여요
  if(t>tB){const e=ez.out(Math.min(1,(t-tB)/330)),w=R*(.055+.05*cl((t-tB)/(tH-tB),0,1))*(t>tE?Math.max(0,1-(t-tE)/110):1);if(w>.05)for(let i=0;i<6;i++){const[x,y]=O[i],dx=bx+(x-ax)*.14-x,dy=by+(y-oy)*.14-y,L=Math.hypot(dx,dy)||1;jet(x,y,dx/L,dy/L,L*e,w,w*1.2,.12,null,[[3.4,i%2?LP:LB,.18],[1.7,i%2?LP:LL,.42],[.7,W_,.8]],a*(t>tH?.85:1));}}
  for(let i=0;i<6;i++){const[x,y]=O[i];glow(x,y,R*.5,LB,.6*a);P.ga(a);P.disc(x,y,Math.max(1.3,R*.13),LL);P.disc(x,y,Math.max(1,R*.075),W_);P.ga(1);}});
 gather(ax,oy,R*2,[LB,LL,LP],tB-40,14);
 // ③ 빛이 모인 자리에서 수정 별이 점점 밝아져요
 add(tB+250,tE-tB-250,(k,p)=>{const t=tB+250+p.age,u=cl((t-tB-250)/(tH-tB-250),0,1),q=t>=tH?1:.55*u,j=1+.06*sin(t*.045);glow(bx,by,R*(.8+.8*q),LB,.34*q+.08);star(bx,by,R*(.5+1.35*q)*j,t*.0008,.3+.5*q);
  if(t>=tH)for(let i=0;i<6;i++){const an=i/6*TAU+t*.0011,d=R*(.75+.35*ez.out(Math.min(1,(t-tH)/220)));shd(bx+cos(an)*d,by+sin(an)*d,an,R*.24,i%2?LL:'#e6dcff',.8);}});
 bloom(bx,by,R*3.2,LB,tE,520,.45);fl1('#e6f1ff',.24,180,tH);ring(bx,by,R*1.5,LL,tH,330,1);setTimeout(()=>{shk();sparks(bx,by,7,[LL,LP],230,560);},tH);
 // ④ 옅은 무지개 고리가 퍼지며 유리 조각처럼 반짝이고 사라져요
 fl1('#f4f8ff',.22,220,tE);
 add(tE,700,(k,p)=>{const t=p.age,e=ez.out(k),g=Math.pow(1-k,1.3),r=R*(.8+2.4*e);if(t<280){const f=1-t/280;glow(bx,by,R*2.1,LL,.5*f);glow(bx,by,R*.9,W_,.5*f);star(bx,by,R*1.75*(1-.4*k),.3*k,.9*f);}
  for(let i=0;i<6;i++){P.ga(.62*g);P.ring(bx,by,Math.max(1,r-(i-2.5)*1.25),RB[i],1.3);}P.ga(1);});
 eRingFlat(bx,gy,R*2.2,LL,tE,520);
 F.debris(bx*S,by*S,{n:14,cols:[LL,'#e6dcff','#ffe3ee',W_],sp:230,g:240,dur:820,sz:3,delay:tE,draw:(a,b,s,c2,k,p,ph)=>shd(a,b,ph+k*3,s*.8,c2,(1-k)*.9)});
 for(let i=0;i<8;i++)F.add(tE+80+i*55,420,(bx+(hz(i*3+1)-.5)*R*3.4)*S,(by+(hz(i*5+2)-.5)*R*2.8)*S,(P_,p,k,x,y)=>{const z=Math.round(3*sin(k*PI));if(z>0)F.spark4(x,y,z,RB[i%6],W_);},{nf:1});
 stop1(100,tE+90);
  // 프리즘처럼 여러 빛깔로 갈라지는 빛살과 반짝이는 수정 조각
 add(tE-10,760,k=>{const e=ez.out(Math.min(1,k*1.5)),a=Math.pow(1-k,1.1);for(let i=0;i<12;i++)P.ray(bx,by,i/12*TAU+.13+k*.35,R*(1.4+3*e)*(i%2?.66:1),Math.max(1,R*.17*a),RB[i%6],.75*a);for(let i=0;i<10;i++){const an=i/10*TAU+.2,d=R*(.7+2.5*e*(.7+.3*hz(i))),x=bx+cos(an)*d,y=by+sin(an)*d*.86+k*k*R*.8,z=R*.4*(1-.4*k),o=Math.min(1,(1-k)*1.8);shd(x,y,an+k*2.5,z,RB[i%6],o);shd(x,y,an+k*2.5,z*.55,W_,o*.9);}});
 rg(bx,by,R*4,'#e6dcff',tE+90,620,.65);setTimeout(()=>{shk();sparks(bx,by,10,[W_,LL,'#ffe3ee'],290,740,true);},tE);
return wait(1570);},
// 테오키스 · 사이코부스트: 푸른·붉은 이중 나선이 몸을 감싸며 솟고, 나선을 두른 염력 구슬이 날아가, 명중하면 나선 기둥과 염력 물결이 퍼져요
psychoboost(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,tC=560,tF=400,tH=tC+tF,sy=ay-R*.3,
 D=['#06204a','#35c8ff','#9be8ff','#e6f9ff','#ffffff'],RD=['#c81e3a','#ff4a5a','#ffb0b8'],V='#a98aff';
 // 이중 나선: at(u)→[x,y,가로x,가로y] 를 따라 두 띠가 감겨요. 뒤로 돌아간 쪽은 가늘고 흐리게, 앞은 굵고 밝게
 const dna=(at,T,ph,rr,w,al,n)=>{const f=u=>Math.min(1,u*7)*Math.min(1,(1-u)*7),S=[[],[]];for(let s=0;s<2;s++)for(let i=0;i<=n;i++){const u=i/n,a=u*T+ph+s*PI,o=sin(a)*rr(u),c0=at(u);S[s].push([c0[0]+c0[2]*o,c0[1]+c0[3]*o,cos(a),f(u)]);}
  const run=front=>{for(let s=0;s<2;s++){let g=[];const end=()=>{if(g.length>1){const q=g,m2=q.length-1,W=(u,k2)=>w*k2*(.35+.65*q[Math.round(u*m2)][3]);rib(q,u=>W(u,front?1.25:.85),s?RD[1]:D[1],(front?.95:.5)*al);rib(q,u=>W(u,front?.55:.32),s?RD[2]:D[3],(front?.95:.5)*al);}g=[];};
    for(let i=0;i<=n;i++){const z=S[s][i][2]>0;if(z===front)g.push(S[s][i]);else{if(g.length)g.push(S[s][i]);end();}}end();}};
  run(false);for(let i=1;i<n;i+=3){const p=S[0][i],q=S[1][i];P.ga(.4*al*p[3]);P.line(p[0],p[1],q[0],q[1],D[3],1);}P.ga(1);run(true);};
 // 염력 구슬: 안에서 빛결이 돌고, 둘레를 작은 빛 두 알이 돌아요
 const orb=(x,y,r,al,t)=>{r=Math.max(2,r);glow(x,y,r*3,D[1],.42*al);glow(x,y,r*2,V,.3*al);P.ga(.9*al);P.disc(x,y,r,'#1f7fd0');P.ga(.85*al);P.disc(x-r*.08,y-r*.08,r*.78,D[1]);P.ga(.8*al);P.disc(x-r*.16,y-r*.18,r*.5,D[2]);P.ga(al);P.disc(x-r*.24,y-r*.26,Math.max(1,r*.24),D[4]);
  for(let i=0;i<3;i++){const an=t*.012+i*TAU/3;P.ga(.8*al);P.arc(x,y,r*(.55+.13*i),an,an+1.5,i===1?RD[2]:D[4],1);}P.ga(.9*al);P.ring(x,y,r*1.05,D[3],1);
  for(let i=0;i<2;i++){const an=-t*.009+i*PI,X=x+cos(an)*r*1.7,Y=y+sin(an)*r*.75;glow(X,Y,r*.6,i?RD[1]:D[1],.8*al);P.ga(al);P.disc(X,Y,Math.max(1,r*.14),i?RD[2]:D[3]);}P.ga(1);};
 const cp=u=>{const e=ez.in(u)*.5+u*.5;return[lerp(ax,bx,e),lerp(sy,by,e)-sin(u*PI)*R*.5];};
 vig('#04102e',.4,tH+900,0);
 gather(ax,sy,R*1.7,[D[2],D[3],RD[2]],tC,20);
 // ① 모으기: 이중 나선이 몸을 감싸며 솟아오르고 점점 조여들어요
 add(0,tC,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/320)),c2=ez.in(k),Hh=R*2.9*e,rr=R*(1.1-.5*c2);
  glow(ax,sy,R*(1.2+.8*c2),V,.3*e);P.ringGlow(ax,sy+R*.95,R*(1.5-.5*c2),Math.max(1.5,R*.08),D[2],.55*e,.36);P.ringGlow(ax,sy+R*.95,R*(1-.3*c2),Math.max(1.2,R*.06),RD[2],.4*e,.36);
  if(Hh>4)dna(u=>[ax,sy+R*.95-Hh*u,1,0],8.4,t*.012,()=>rr,R*.13,e,P.thin?16:26);
  orb(ax,sy,R*(.25+.4*c2)*e,e,t);});
 ring(ax,sy,R*2.2,D[3],tC,420,2);
 // ② 비행: 구슬 뒤로 이중 나선이 매끈하게 꼬이며 따라와요
 add(tC,tF,(k,p)=>{const t=p.age,[hx,hy]=cp(k),L0=Math.max(.02,Math.min(k,.46));
  for(let j=6;j>=1;j--){const q=cp(Math.max(0,k-j*.055));glow(q[0],q[1],R*(1.1-j*.1),j&1?D[1]:V,.32*(1-j/7));}
  if(k>.05)dna(u=>{const v=k-L0*(1-u),a1=cp(Math.max(0,v-.01)),a2=cp(Math.min(1,v+.01)),dl=Math.hypot(a2[0]-a1[0],a2[1]-a1[1])||1,q=cp(Math.max(0,v));return[q[0],q[1],-(a2[1]-a1[1])/dl,(a2[0]-a1[0])/dl];},9.5,-t*.02,u=>R*(.28+.34*Math.sin(u*PI*.9)),R*.12,.95,P.thin?16:26);
  orb(hx,hy,R*.62,1,t);});
 // ③ 명중: 나선 기둥이 솟고, 푸른빛과 붉은빛 염력 물결이 번갈아 퍼지며 빛 구슬이 흩어져요
 add(tH,900,(k,p)=>{const e=ez.out(k),a=1-k,t=p.age;
  glow(bx,by,R*(1.8+3.2*e),D[1],.55*a);glow(bx,by,R*(1.3+2*e),V,.4*a);glow(bx,by,R*(.8+1.4*e),D[3],.8*a);
  for(let j=0;j<3;j++){const q=cl((t-j*110)/560,0,1);if(q<=0||q>=1)continue;const rr=R*(.7+3.1*ez.out(q)),o=[];for(let i=0;i<=30;i++){const an=i/30*TAU,r2=rr*(1+.05*sin(an*7+t*.012+j*2)*(1-q));o.push([bx+cos(an)*r2,by+sin(an)*r2*.86]);}P.ga((1-q)*.75);P.path(o,j===1?RD[2]:D[2],j?1:2);}P.ga(1);
  const e2=ez.out(Math.min(1,k*1.5));dna(u=>[bx,by+R*.95-R*(1.4+4*e2)*u,1,0],3.6+6.4*e2,t*.011,u=>R*(.5+.95*e2)*(1-.25*u),R*(.09+.05*e2)*(1-k*.35),Math.pow(a,.8),P.thin?18:30);
  P.blend('lighter');for(let i=0;i<10;i++){const an=i/10*TAU+.2;P.ray(bx,by,an,R*(1.6+2.6*e)*(i%2?.62:1),Math.max(1,R*.09*a),i%2?RD[2]:D[3],.6*a);}P.blend();
  for(let i=0;i<12;i++){const an=hz(i)*TAU,d=R*(.5+3.2*e*(.5+.5*hz(i+3))),X=bx+cos(an)*d,Y=by+sin(an)*d*.85-R*.4*e,r=R*(.1+.08*hz(i+6))*(1-k*.5),cc=i%2?RD[1]:D[1];glow(X,Y,r*3,cc,.6*a);P.ga(a);P.disc(X,Y,Math.max(1,r),i%2?RD[2]:D[3]);}P.ga(1);});
 ring(bx,by,R*3,D[4],tH+80,520,1);
 stop1(110,tH+110);setTimeout(()=>{fl0('#dff0ff');shk();sparks(bx,by,22,[D[4],D[2],RD[2]],320,820,true);},tH+80);
  // 푸른 빛기둥이 솟고, 푸른 구슬과 붉은 구슬이 둘레를 빠르게 돌다 흩어져요
 add(tH,640,k=>{lightUp(lightCol(R*1.3,R*6,'#35a8ff','#dff6ff'),bx,by+R*1.05,k,.6*Math.pow(1-k,.8));});
 add(tH+40,840,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,k*1.4)),o=Math.min(1,t/80)*Math.min(1,(1-k)*2.2),u1=t*.0105,f=(i,u)=>{const an=i*PI/3+u,rx=R*(1.5+1.5*e),tl=i%2?.35:-.35,X0=cos(an)*rx,Y0=sin(an)*rx*.42;return[bx+X0*cos(tl)-Y0*sin(tl),by+X0*sin(tl)+Y0*cos(tl)];};
  for(let i=0;i<6;i++){tailR(v=>f(i,u1-.95*(1-v)),0,1,R*.15,[[1.5,i%2?RD[1]:D[1],.42,0],[.8,i%2?RD[2]:D[3],.85,.3]],o);const q=f(i,u1);glow(q[0],q[1],R*.6,i%2?RD[1]:D[1],.6*o);P.ga(o);P.disc(q[0],q[1],Math.max(1.4,R*.16),i%2?RD[2]:D[3]);P.ga(1);}});
 rg(bx,by,R*4,RD[2],tH+200,600,.5);
return waitS(tH+900);},
// 메로엣타 · 태고의 노래: 오선지가 물결치며 음표를 싣고 날아가고, 명중하면 음표와 음파가 무지갯빛으로 퍼져요
relicsong:trio({K:P8,dark:'#14282a',charge:g=>{const{K}=g,GD='#ffe27a';orbitN(g.x,g.y,g.R*(2-.6*g.e),7,g.t,.004,(px,py,i)=>{P.ga(.4+.6*g.e);note(px,py,g.R*.22,i%3===0?GD:i%3===1?K.c:K.b);});
  for(let l=0;l<5;l++){P.ga(.5*g.e);P.rect(g.x-g.R*1.6*g.e,g.y-g.R*.5+l*g.R*.25,g.R*3.2*g.e,1,K.e);}P.ga(1);},
 proj:g=>{const{K}=g,GD='#ffe27a',dx=cos(g.ang),dy=sin(g.ang),nx=-dy,ny=dx;
  for(let l=0;l<5;l++){let pa=null;for(let i=0;i<=8;i++){const t=i/8,w=sin(t*5-g.t*.016)*g.Rb*.28*t,off=(l-2)*g.Rb*.3,qq=[g.x-dx*g.Rb*4.2*t+nx*(off+w),g.y-dy*g.Rb*4.2*t+ny*(off+w)];if(pa){P.ga(1-t*.8);P.line(pa[0],pa[1],qq[0],qq[1],l%2?K.e:K.c,1);}pa=qq;}}
  P.ga(1);trail(g,6,(x,y,i,a)=>{P.ga(a);note(x,y+sin(i*1.4+g.t*.02)*g.Rb*.9,g.Rb*.34*a+1,i%3===0?GD:i%3===1?K.c:K.b);});
  P.ga(1);glow(g.x,g.y,g.Rb*1.8,K.b,.4);P.disc(g.x,g.y,g.Rb*.95,K.a);P.disc(g.x,g.y,g.Rb*.75,K.e);note(g.x,g.y,g.Rb*.8,K.a);note(g.x-1,g.y-1,g.Rb*.62,K.b);},
 hit:g=>{const{K}=g,GD='#ffe27a',CS=[K.c,GD,K.b,K.e];burstN(g.x,g.y,16,g.Rb*3.6,(px,py,i)=>{P.ga(g.a);note(px,py,g.Rb*(.3+.25*hz(i)),CS[i%4]);},g.e,9);
  for(let i=0;i<4;i++){P.ga(g.a*.8);P.ringGlow(g.x,g.y,g.Rb*(.8+i*.9)*(.4+g.e),Math.max(1.5,g.Rb*.1*(1-g.k)),CS[i],.7*g.a,.45);}
  P.ga(g.a);note(g.x,g.y,g.Rb*(.8+1.4*g.e),K.e);raysN(g.x,g.y,10,g.Rb*(1.2+3.6*g.e),g.Rb*.08,[K.w,GD],.6*g.a);P.ga(1);}}),
});

const Q9={a:'#b88a00',b:'#ffd93a',c:'#fff08a',e:'#fffbd0',w:'#ffffff'},Q10={a:'#8a1c7a',b:'#e84acb',c:'#ff9fe8',e:'#ffdff8',w:'#ffffff'},Q11={a:'#1c6a2a',b:'#4ccb4a',c:'#a6f07a',e:'#e6ffc8',w:'#ffffff'},Q12={a:'#0a5a8a',b:'#2ab8e8',c:'#8ae8ff',e:'#e0fbff',w:'#ffffff'},
 Q13={a:'#2a1040',b:'#7a3aa8',c:'#7ee05a',e:'#c8ffb0',w:'#ffffff'},Q14={a:'#1a2a6a',b:'#4aa8ff',c:'#a8e0ff',e:'#e8f8ff',w:'#ffffff'},Q15={a:'#4a2a10',b:'#b8742a',c:'#e8b45a',e:'#fff0c0',w:'#ffffff'},Q16={a:'#5a0a0a',b:'#ff4a1a',c:'#ffa83a',e:'#ffe49a',w:'#ffffff'};
// 파오젠 · 재앙의 검에 쓰는 얼음 검: 자시안 거대한 검(ZSW_ROWS) 도트 그대로, 금빛 팔레트만 얼음색으로 바꿔 구워요
const ICEW_PAL={k:'#12306a',d:'#3563a1',m:'#5f95cf',g:'#8ecef1',G:'#c5ecf6',h:'#f4feff',p:'#9fc4ec',P:'#d9f6ff',q:'#5f7fc0',b:'#1f7fd0',B:'#7fe0ff',n:'#14509a'};
let ZSWI=null;
const iceSwd=(x,y,th,Ls,al,tip)=>{if(al<=.01)return;if(!ZSWI)ZSWI=bake(ZSW_W,ZSW_H,B=>{ZSW_ROWS.forEach((r,y)=>{for(let x=0;x<r.length;x++){const ch=r[x];if(ch!=='.')B.rect(x,y,1,1,ICEW_PAL[ch]);}});});P.blit(ZSWI,x,y,{rot:th+PI,sc:Ls/ZSW_W,a:al,ox:tip?ZSW_TX:ZSW_W/2,oy:ZSW_TY});};
Object.assign(FX,{
// 카푸꼬꼬꼭 · 수호신의 번개: 번개가 몸을 휘감고, 방전하는 구슬이 날아가, 하늘에서 갈라진 번개 다발이 내리쳐요
tapukoko:c=>{const m=mk(c,1.28),{S,ax,ay,bx,by,R,sc}=m,tL=500,tU=760,tH=900,gy=by+R*.739,ag=ay+R*.739,X=1+.08*(sc-1),oy=ay-R*.95,ty=by-R*2.65,sd=bx>VW()/S/2+1?-1:1,
 OB=['#c07a18','#eba42c','#ffcb4a','#ffe48a','#fff6cf','#ffffff'],YE='#ffdc5e',YL='#fff6cf',CY='#a9e6ff',AY=[YE,'#fffdf0'],AC=[CY,'#ffffff'],BY=['#ffd23f','#ffe98a','#ffffff'],BC=['#6cc8ff','#c4efff','#ffffff'],
 fly=u=>[lerp(ax,bx,u)+sd*sin(PI*u)*R*1.35,lerp(oy,ty,u)],
 orb=(x,y,r,t,a)=>{glow(x,y,r*3.2,YE,.5*a);glow(x,y,r*1.9,CY,.3*a);orbP(x,y,r,t,OB,a);const f=Math.floor(t/70);arcO(x,y,r*1.32,f,4,.95*a,AY,AC);arcO(x,y,r*1.8,f+7,3,.6*a,AC,AY);};
 vig('#241c3a',.42,tH+720,0);
 // ① 전기 구슬이 떠오르며 땅에서 번개가 휘감겨 올라와요
 add(0,tL,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/380)),y=lerp(ay,oy,e)+sin(t*.008)*R*.05,f=Math.floor(t/72);P.halo(ax,ag,R*2.1,YE,.36*e);for(let i=0;i<4;i++){const a0=i/4*TAU+f*.7,d=R*(1.35+.3*hz(f+i));bolt3(ax+cos(a0)*d,ag+sin(a0)*d*.3,ax+cos(a0)*R*.4,y+R*.3,R*.07,f*4+i,.7*e,i%2?BC:BY,0);}orb(ax,y,R*.74*e,t,Math.min(1,t/150));});
 motes(ax,oy,R*2.5,[YL,YE,CY],tL-40,18);eRingFlat(ax,ag,R*2.3,YE,60,560);rg(ax,oy,R*2.5,YL,tL-30,460,.8);eRingFlat(ax,ag,R*2.8,CY,tL-20,520);
 // ② 상대 머리 위로 솟구쳐 올라 번개구름을 휘감아요
 add(tL,tU-tL,(k,p)=>{const e=k*k*(3-2*k),[x,y]=fly(e);tailR(fly,Math.max(0,e-.5),e,R*.62,[[1.3,YE,.3,0],[.8,YL,.5,.28],[.32,'#ffffff',.75,.5]],1);if(e>.12){const[u,v]=fly(e-.12);arcZ(u,v,x,y,Math.floor(p.age/50),.8,AC,R*.4);}orb(x,y,R*.74,p.age+tL,1);});
 add(tU,tH-tU+520,(k,p)=>{const t=p.age,o=t>tH-tU+90?Math.max(0,1-(t-(tH-tU)-90)/430):1,e=ez.out(Math.min(1,t/140));P.halo(bx,ty,R*3,'#3a2c5a',.5*e*o);for(let j=0;j<4;j++)swirl(bx,ty+R*.1*j,R*(2.3-.3*j)*e,R*(.62-.08*j)*e,j%2?.08:-.08,t*.012+j*1.6,2.3,R*.13,j%2?CY:YE,.7*e*o);orb(bx,ty,R*(.74+.16*e),t+tU,o);
  if(t<tH-tU){ellF(bx,gy,R*1.5*e,R*.42*e,'#fff2b8',.42);const f=Math.floor(t/48);for(const s of[-1,1])arcZ(bx+s*R*.4,ty+R*.5,bx+s*(.4+hz(f+s+2))*R*1.1,lerp(ty,by,.4+.45*e),f*3+s,.7,s>0?AY:AC,R*.4);}});
 // ③ 번쩍! 굵은 번개가 곧게 내리치고, 양옆으로 두 줄기가 잇따라 떨어져요
 add(tH,430,(k,p)=>{const t=p.age,f=Math.floor(t/62),o=t<190?1:Math.max(0,1-(t-190)/240);P.halo(bx,lerp(ty,gy,.5),R*2.2,YE,.34*o);bolt3(bx,ty+R*.2,bx,gy-R*.1,R*.27*(1+.25*o),f*11+3,o,BY,P.thin?3:6);bolt3(bx+R*.12,ty,bx-R*.1,gy,R*.1,f*7+40,.8*o,BC,2);glow(bx,gy-R*.2,R*1.7,YL,.55*o);});
 for(const[d,q,s]of[[80,-1.95,5],[165,2,9]]){const x=bx+q*R*X,y=gy+R*.2;add(tH+d,300,(k,p)=>{const f=Math.floor(p.age/62),o=k<.45?1:1-(k-.45)/.55;bolt3(bx+q*R*.55,ty,x,y,R*.13,f*5+s,o,s>6?BC:BY,3);glow(x,y,R*1.1,YL,.5*o);});eRingFlat(x,y,R*1.5,s>6?CY:YE,tH+d,420);}
 grand(bx,by,R,tH,['#ffffff',YL,YE,CY],{q:1.02});eRingFlat(bx,gy,R*3.8,YE,tH,640);eRingFlat(bx,gy,R*2.9,CY,tH+110,560);dustRing(bx,gy,R*2.3,tH,760,['#efe7d2','#d9ceb0']);
 // ④ 바닥에 전기가 자르르 흐르고 불티가 떠올라요
 add(tH+60,860,(k,p)=>{const t=p.age,o=Math.min(1,k*8)*(k>.45?Math.pow((1-k)/.55,1.1):1),f=Math.floor(t/80),e=ez.out(Math.min(1,k*2.2));ellF(bx,gy,R*2.5*e*X,R*.72*e,'#fff0a8',.28*o);for(let i=0;i<8;i++){const a0=i/8*TAU+hz(f+i)*.7,a1=a0+.62+.35*hz(f+i+3),rr=R*(i%2?2.45:1.75)*e*X;arcZ(bx+cos(a0)*rr,gy+sin(a0)*rr*.29,bx+cos(a1)*rr,gy+sin(a1)*rr*.29,f*6+i,.95*o,i%3===2?AC:AY,R*.24);}for(let i=0;i<14;i++){const v=(t*.0017+hz(i))%1;P.ga(o*sin(PI*v));if(i%4===0)F.spark4(bx+(hz(i+3)-.5)*R*4.6,gy-v*R*2.6,1,CY,'#ffffff');else P.rect(bx+(hz(i+3)-.5)*R*4.6,gy-v*R*2.4,i%3?1:2,i%3?1:2,YL);P.ga(1);}});
 boomL(bx,by,tH,'#fffbe0',[YL,CY,'#ffffff']);
 return wait(1480);},
// 카푸나비나 · 사이코필드: 분홍 구슬 셋이 마법진을 그리며 날아가고, 명중하면 육각 사이코 필드가 겹겹이 번져요
tapulele:trio({K:Q10,charge:g=>{const{K}=g,VI='#8a7aff',CY='#7ae8ff';orbitN(g.x,g.y,g.R*(1.9-.5*g.e),3,g.t,.006,(px,py,i)=>{P.ga(.4+.6*g.e);glow(px,py,g.R*.5,i?VI:K.b,.5);P.disc(px,py,Math.max(1,g.R*.24),i?(i>1?CY:K.c):K.c);P.disc(px,py,Math.max(1,g.R*.12),K.w);});
  P.ga(.7*g.e);polyN(g.x,g.y,g.R*(1.6-.4*g.e),6,g.t*.004,K.c,1);polyN(g.x,g.y,g.R*(1.1-.3*g.e),6,-g.t*.005,VI,1);P.ga(1);},
 proj:g=>{const{K}=g,VI='#8a7aff',CY='#7ae8ff';glow(g.x,g.y,g.Rb*2.4,K.b,.4);P.ga(.9);polyN(g.x,g.y,g.Rb*1.8,6,g.t*.012,K.c,1);polyN(g.x,g.y,g.Rb*1.35,6,-g.t*.015,VI,1);P.ga(1);
  orb5(g.x,g.y,g.Rb*.7,[K.a,K.b,K.c,K.e,K.w],1);
  for(let i=0;i<3;i++){const an=i/3*TAU+g.t*.02,x=g.x+cos(an)*g.Rb*1.6,y=g.y+sin(an)*g.Rb*1.6;glow(x,y,g.Rb*.7,i?VI:K.b,.5);P.disc(x,y,Math.max(1,g.Rb*.34),i?(i>1?CY:K.c):K.c);P.disc(x,y,Math.max(1,g.Rb*.16),K.w);}
  trail(g,4,(x,y,i,a)=>{P.ga(a*.6);star4(x,y,g.Rb*.5*a+1,g.t*.01-i,K.c);});},
 hit:g=>{const{K}=g,VI='#8a7aff',CY='#7ae8ff';P.ga(g.a*.35);P.disc(g.x,g.y,Math.max(1,g.Rb*(.8+3.6*g.e)),K.a);P.ga(g.a*.5);P.disc(g.x,g.y,Math.max(1,g.Rb*(.5+2.2*g.e)),K.b);P.ga(g.a);
  for(let i=0;i<4;i++){polyN(g.x,g.y,g.Rb*(.7+i*.85)*(.4+g.e),6,g.k*(i%2?-2:2)+i*.4,[K.w,K.c,VI,CY][i],i<2?2:1);}
  burstN(g.x,g.y,16,g.Rb*3.6,(px,py,i,an)=>{star4(px,py,g.Rb*(.2+.15*hz(i)),an+g.k*3,i%3?K.c:K.e);},g.e,11);P.ga(g.a);P.disc(g.x,g.y,Math.max(1,g.Rb*(.3+1.1*g.e)),K.e);P.ga(1);}}),
// 카푸브루루 · 우드해머: 덩굴이 땅에서 솟고, 잎날 바람개비가 날아가, 뿌리 가시와 덩굴이 솟아요
tapubulu:c=>{const m=mk(c,1.24),{S,ax,ay,bx,by,R,sc}=m,tL=520,tS=770,tH=904,gy=by+R*.763,ag=ay+R*.763,z=R/17.36*(.93+.07*sc),sd=bx>VW()/S/2+1?-1:1,hl=35*z,qx=bx+sd*hl,qy=gy-22*z,hy0=ay-34*z,
  LC=['#5fae44','#a9df6c','#3f7f35'],GL='#a6e07a',WC=['#a8743f','#c9945a','#e6bd86'],FL=['#ff9fb8','#ffd3dd','#fff6f0'],AU='#ffe08a',VC=['#3f7a34','#63aa46','#b8e884'],
  // 거대한 나무망치: 기준점은 머리 한가운데. 내리치는 쪽으로 나이테 면이 가게 뒤집어 둔 판도 써요
  ham=(x,y,rot,s,a)=>P.blit(sd>0?pix('hm',HAMMER[0],HAMMER[1]):pixM('hm',HAMMER[0],HAMMER[1]),x,y,{a,rot,sc:z*s,ox:28.5,oy:21}),
  fly=u=>[lerp(ax,qx,u),lerp(hy0,qy-hl,u)-sin(PI*u)*R*.9],swing=u=>{const f=-PI/2-sd*u*PI/2;return[qx+cos(f)*hl,qy+sin(f)*hl];},
  orbit=(t,e,o,fr)=>{for(let i=0;i<12;i++){const a=i/12*TAU+t*.0056;if((sin(a)>0)!==fr)continue;const d=R*(2.5-1.05*e*e)*(.85+.3*hz(i));lf(ax+cos(a)*d,lerp(ay,hy0,.55*e)+sin(a)*d*.42,R*(.34+.1*hz(i+3)),a+1.9,LC,o);}};
  vig('#142408',.42,tH+760,0);
  // ① 땅에서 덩굴이 돋고 잎사귀가 휘돌며, 보석 박힌 거대한 나무망치가 솟아올라요
  add(0,tL,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/400)),o=Math.min(1,t/150)*(t>tL-110?Math.max(0,(tL-t)/110):1),y=lerp(ag-R*.3,hy0,e);
   glow(ax,y,R*(1.2+1.5*e),GL,.5*e);glow(ax,y,R*(.7+.9*e),AU,.5*e);P.halo(ax,ag,R*2,GL,.34*e);
   for(const[i,q,h,d]of[[0,-1.3,1.5,-1],[1,1.25,1.6,1],[2,-2,1,-1],[3,2,1.05,1]])vine(curlF(ax+q*R*.8,ag+R*.1,R*h,d),cl((t-i*25)/330,0,1),R*.095,VC,o,2,LC,R*.36);
   orbit(t,e,o,false);ham(ax,y,sin(t*.011)*.07*(1-k),(.3+.7*e)*(1+.09*sin(PI*Math.min(1,t/480))),Math.min(1,t/140));orbit(t,e,o,true);
   const g=cl((t-280)/220,0,1);if(g>0&&g<1){glow(ax,y,R*1.2*sin(PI*g),'#c4ffd4',.8);twk(ax,y,R*1.5*sin(PI*g),g*1.1,['#6be394','#c4ffd4','#ffffff'],sin(PI*g));}});
  motes(ax,hy0+R*.6,R*2.5,[GL,AU,'#ffffff'],tL-50,18);eRingFlat(ax,ag,R*2.2,GL,100,520);rg(ax,hy0,R*2.5,AU,tL-20,460,.75);eRingFlat(ax,ag,R*2.6,AU,tL,520);
  // ② 크게 돌며 날아올라요 (잔상과 잎사귀 꼬리)
  add(tL,tS-tL,(k,p)=>{const e=k<.5?2*k*k*.7+k*.3:1-(2*(1-k)*(1-k)*.7+(1-k)*.3),[x,y]=fly(e);tailR(fly,Math.max(0,e-.45),e,R*.62,[[1.5,GL,.26,0],[1,'#e4f7b8',.36,.25],[.45,'#ffffff',.5,.5]],1);
   for(let i=3;i>0;i--){const q=e-i*.075;if(q<=0)continue;const[u,v]=fly(q);ham(u,v,sd*TAU*q,1,.34-.09*i);}
   for(let i=1;i<9;i++){const q=e-i*.055;if(q<=0)break;const[u,v]=fly(q);lf(u+(hz(i)-.5)*R*1.7,v+(hz(i+4)-.5)*R*1.7,R*.34,i+p.age*.01,LC,1-i/9);}
   glow(x,y,R*1.7,AU,.42);ham(x,y,sd*TAU*e,1,1);});
  // ③ 자루 끝을 축으로 크게 휘둘러 내리쳐요
  add(tS,tH-tS,(k,p)=>{const e=k*k*(1.6*k-.6),q=Math.max(0,e),[x,y]=swing(e);ellF(bx,gy,R*(.8+.8*k),R*(.2+.2*k),'#14200a',.3*k);
   tailR(swing,Math.max(0,q-.9),q,R*1.05,[[1.25,GL,.3,0],[.95,'#ffeeb0',.42,.18],[.5,'#ffffff',.55,.42]],1);glow(x,y,R*1.8,AU,.45);ham(x,y,-sd*e*PI/2,1,1);});
  // ④ 쿵! 땅이 갈라지고 금빛·풀빛 고리가 크게 퍼져요
  grand(bx,by+R*.15,R,tH,['#ffffff','#fff0a8','#a4dd62','#ffcf6a'],{q:1.12});eRingFlat(bx,gy,R*3.6,'#d8f5b0',tH,620);eRingFlat(bx,gy,R*2.6,AU,tH+110,560);dustRing(bx,gy,R*2.7,tH,820,['#efe7d2','#d9ceb0']);
  const CK=[];for(let i=0;i<7;i++){const an=i/7*TAU+hz(i+1)*.5,L=R*(2+.8*hz(i+3));CK.push(jag(bx,gy,bx+cos(an)*L,gy+sin(an)*L*.36,5,R*.1,i*7+5));}
  add(tH,860,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/160)),a=t<360?1:Math.max(0,1-(t-360)/500);for(const q of CK){const s=q.slice(0,Math.max(2,Math.ceil(q.length*e)));P.ga(.42*a);P.path(s,'#eaffb0',3);P.ga(.75*a);P.path(s,'#4d5a2a',1);}P.ga(1);});
  add(tH,520,(k,p)=>{const t=p.age,b=t<240?sin(PI*t/240)*.13:0,a=t<250?1:Math.max(0,1-(t-250)/270),[x,y]=swing(1-b);if(t<220)glow(bx,gy-R*.3,R*2,'#ffffff',.62*(1-t/220));ham(x,y,-sd*(1-b)*PI/2,1,a);});
  // ⑤ 나뭇조각과 잎이 흩어지고, 맞은 자리를 둘러 굵은 덩굴과 꽃이 돋아요
  F.debris(bx*S,(by+R*.3)*S,{n:15,cols:WC,sp:320,g:640,dur:800,sz:3,up:true,delay:tH,draw:(a,b,s,c2,k,p,ph)=>chunk(a,b,s*.95,ph+k*6,c2,'#f0d3a0',1-k*k)});
  for(let i=0;i<(P.thin?10:18);i++){const an=-PI/2+(i/17-.5)*3.9,D0=R*(1.8+1.7*hz(i+2));add(tH+20,1020,k=>{const e=ez.out(Math.min(1,k*1.7)),x=bx+cos(an)*D0*e+sin(k*8+i)*R*.2,y=by+sin(an)*D0*.85*e+k*k*R*2.1;lf(x,y,R*(.32+.16*hz(i)),sin(k*7+i*2)*1.1+i,LC,Math.min(1,(1-k)*2.2));});}
  add(tH+40,960,(k,p)=>{const t=p.age,o=k>.68?(1-k)/.32:1;for(const[i,q,h,d]of[[0,-1.9,1.7,-1],[1,1.9,1.8,1],[2,-2.9,1.15,-1],[3,2.9,1.2,1],[4,-1.05,1.1,-1],[5,1.1,1.05,1]]){const g=cl((t-i*22)/240,0,1),f=curlF(bx+q*R*.78,gy+R*(i>3?.42:.06),R*h,d),sw=u=>{const[x,y]=f(u);return[x+sin(t*.006+i)*R*.1*u*u,y];};vine(sw,g,R*.115,VC,o,3,LC,R*.42);if(g>.9){const[x,y]=sw(.62);P.ga(o);for(let j=0;j<5;j++){const w=j/5*TAU+i;P.disc(x+cos(w)*R*.15,y+sin(w)*R*.15,Math.max(1,R*.11),FL[j%2]);}P.disc(x,y,Math.max(1,R*.08),'#ffe27a');P.ga(1);}}});
  boomL(bx,by,tH,'#f6ffd8',[GL,AU,'#ffffff']);
  return wait(1480);},
// 카푸느지느 · 수호신의 파도: 물방울이 솟아 소용돌이 물구슬로 날아가고, 명중하면 파도 기둥이 말려 올라가요
tapufini:c=>{const m=mk(c,1.32),{S,ax,ay,bx,by,R,sc}=m,tL=520,tH=903,gy=by+R*.7,ag=ay+R*.667,X=1+.08*(sc-1),z=R/18.5,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,
  WB=['#62c8ea','#b2ebf8','#f4feff',.72],BL='#6fd0f0',LB='#d9f8ff',PN='#ffc9e4',PK='#ff9fd0',WC=['#5cbfe6','#b8edfa','#ffffff'],
  run=s=>u=>{const o=s*R*(2*sin(PI*Math.pow(u,.9))+1.25*(1-u)+.9*u);return[lerp(ax,bx,u)+nx*o,lerp(ay+R*.1,gy-R*.1,u)+ny*o];},
  // 양옆에서 솟아 상대 쪽으로 말려 넘어가는 큰 물결 (h=솟은 정도 · in=가운데로 밀려든 정도)
  wv=(s,h,q,a,t)=>{const x=bx+s*(39-22*q)*z*X,H=WAVE[0].length,ch=Math.max(1,Math.round(H*h)),K=s<0?pix('wv',WAVE[0],WAVE[1]):pixM('wv',WAVE[0],WAVE[1]);glow(x,gy-H*z*h*.6,R*1.9,BL,.36*a);P.blit(K,x,gy+R*.34+sin(t*.012+s)*R*.05,{a,sc:z,ox:33,oy:ch,ch});};
  vig('#0a2438',.42,tH+700,0);
  // ① 물결이 발밑을 감돌며 소용돌이치고 물구슬이 커져요
  add(0,tL+60,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/360)),o=t>tL?Math.max(0,1-(t-tL)/60):1;glow(ax,ay,R*2.6,BL,.46*e*o);P.halo(ax,ag,R*2.2,BL,.36*e*o);
   for(let j=0;j<4;j++)wavS(ax,ag-R*.46*j,R*(2-.24*j)*e,R*(.6-.07*j)*e,.06*(j-1.5),t*.0085+j*1.7,2.6,R*.26,WC,o);for(let i=0;i<12;i++){const v=(t*.0016+hz(i))%1;bub(ax+(hz(i+3)-.5)*R*3.6+sin(v*6+i)*R*.14,ag-v*R*3,R*(.1+.14*hz(i+6)),WB,o*e*Math.min(1,(1-v)*3)*Math.min(1,v*5));}
   for(const s of[-1,1]){const q=ez.out(cl((t-90)/340,0,1)),[x,y]=run(s)(0),Y=y-R*.75*q+sin(t*.01+s)*R*.06;glow(x,Y,R*1.1*q,BL,.5*o);bub(x,Y,R*.46*q,WB,o);swirl(x,Y,R*.78*q,R*.24*q,.3*s,t*.014*s,3,R*.1,'#ffffff',.8*o);}});
  motes(ax,ay,R*2.6,[LB,PN,'#ffffff'],tL-50,18);eRingFlat(ax,ag,R*2.4,BL,60,560);rg(ax,ay,R*2.6,LB,tL-30,460,.8);eRingFlat(ax,ag,R*2.8,PN,tL-10,520);
  // ② 두 갈래 물길이 양옆으로 굽이쳐 나가요
  add(tL,tH-tL+90,(k,p)=>{const t=p.age,q=cl(t/(tH-tL-70),0,1),e=q*q*(1.7-.7*q),tl=q>=1?cl((t-(tH-tL-70))/160,0,1):0,o=1-tl;for(const s of[-1,1]){const f=run(s);tailR(f,Math.max(0,e-.75+.7*tl),e,R*.55,[[1.3,'#4fb2dc',.42,0],[1,BL,.66,.06],[.6,LB,.78,.16],[.24,'#ffffff',.88,.3]],o);const[x,y]=f(e);if(q<1){glow(x,y,R*1.6,BL,.5);bub(x,y,R*.52,WB,1);swirl(x,y,R*.8,R*.3,.4*s,t*.03*s,3,R*.12,'#ffffff',.85);}
   for(let i=1;i<9;i++){const v=e-i*.075;if(v<=0||tl>.5)break;const[u,w]=f(v);bub(u+(hz(i+s+2)-.5)*R*1.5,w+(hz(i+7)-.5)*R*1.1,R*(.09+.1*hz(i)),WB,o*(1-i/10));}}});
  // ③ 양옆에서 큰 물결이 솟아 말려 들며, 한가운데서 부딪쳐요
  add(tH-215,470,(k,p)=>{const t=p.age-215,h=ez.out(cl((t+215)/170,0,1)),q=cl((t+95)/95,0,1),qq=q*q,a=t<60?1:Math.max(0,1-(t-60)/195),sk=t>0?Math.max(.35,1-t/420):1;ellF(bx,gy+R*.1,R*2.9*h*X,R*.66*h,'#4fb8e0',.36*a);for(const s of[-1,1])wv(s,h*sk,qq,a,p.age);for(let i=0;i<(P.thin?7:12);i++){const an=PI*(i+.5)/12,b=1+.25*sin(p.age*.012+i*2.1);P.ga(.9*a*h);P.disc(bx+cos(an)*R*2.75*h*X,gy+R*.24+sin(an)*R*.4,Math.max(.8,R*(.1+.12*hz(i*3+7))*b),i%3?'#ffffff':LB);}P.ga(1);});
  grand(bx,by,R,tH,['#ffffff',LB,BL,PK],{q:1.04});eRingFlat(bx,gy,R*3.9,BL,tH,660);eRingFlat(bx,gy,R*3,PN,tH+110,600);
  // 물기둥이 솟고 물 왕관이 튀어요
  add(tH,760,(k,p)=>{const t=p.age,g=ez.out(cl(t/200,0,1))*(k>.5?1-(k-.5)/.5*.65:1),a=k>.5?Math.max(0,1-(k-.5)/.46):1;P.halo(bx,by-R*.4,R*2.6,BL,.4*a);crown(bx,gy,R,cl(t/700,0,1),{n:18,cs:WC,sp:2.7,H:3.1,w:.24,sd:3,half:-1});
   for(const[w,cc,al]of[[1.05,'#4fb2dc',.42],[.8,BL,.62],[.5,LB,.78],[.2,'#ffffff',.9]])spout(bx,gy+R*.06,R*4.6*g*(.72+.28*Math.min(1,w*1.2)),R*w*X,R*w*.52*X,cc,al*a,t+tH,.16);foam(bx,gy+R*.05,R*1.2*X,P.thin?7:12,R*.3,['#ffffff',LB],.95*a,t,1);crown(bx,gy,R,cl(t/700,0,1),{n:18,cs:WC,sp:2.7,H:3.1,w:.24,sd:3,half:1});});
  add(tH+20,900,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,k*1.5)),o=Math.min(1,t/90)*(k>.42?Math.pow((1-k)/.58,1.1):1);for(let j=0;j<4;j++)wavS(bx,gy-R*.62*j,R*(1.9+.75*e+.12*Math.abs(j-1.5))*X,R*(.56+.2*e),j%2?.13:-.11,t*.0088+j*1.45,2.6,R*(.3-.035*j),WC,o*(1-.08*j));});
  // ④ 분홍빛 물안개 속으로 물방울이 몽글몽글 떠올라요
  puffs(bx,by+R*.5,R*1.4,tH+100,1000,PN,7,.44);add(tH+40,1000,(k,p)=>{const o=sin(PI*Math.min(1,k*1.04));pud(bx,gy+R*.05,R*2.5*ez.out(Math.min(1,k*2.6))*X,R*.7,p.age,5,['#6fd0f0','#c4f1fb','#ffffff'],.85*o);});
  for(let i=0;i<(P.thin?9:16);i++)add(tH+110+i*32,740,k=>bub(bx+(hz(i*3+1)-.5)*R*4.8+sin(k*6+i)*R*.18,gy-k*R*(2.2+1.8*hz(i+5)),R*(.12+.2*hz(i+8)),i%4===1?['#f7a8d2','#ffd9ec','#ffffff',.7]:WB,Math.min(1,k*5)*Math.min(1,(1-k)*3)));
  boomL(bx,by,tH,'#e8fbff',['#ffffff',LB,PN],14);
  return wait(1480);},
// 총지엔 · 재앙의 덩굴: 시든 덩굴이 독기를 두르고 날아가, 명중하면 포자 구름과 덩굴이 사방으로 뻗어요
ruinwo:c=>{const m=mk(c,1.28),{S,ax,ay,bx,by,R,sc}=m,tL=560,tH=910,gy=by+R*.753,ag=ay+R*.753,X=1+.08*(sc-1),z=R/17.9,dx=bx-ax,dy=gy-ag,L=Math.hypot(dx,dy)||1,sg=dy>0?-1:1,nx=-dy/L*sg,ny=dx/L*sg,
  VC=['#35602a','#66983f','#b6dd74'],VD=['#2c4a34','#4d7a4a','#93c47a'],LC=['#76aa42','#c0e07c','#467a30'],VI='#a884e8',VL='#e2d4ff',GL='#a8d86a',GG='#d2ff8a',
  // 땅을 기어가는 덩굴 세 줄의 길
  run=i=>u=>{const o=(i-1)*R*1.3*sin(PI*Math.min(1,u*1.02))+sin(u*8.5+i*2.1)*R*.26*sin(PI*Math.min(1,u*1.15));return[lerp(ax,bx,u)+nx*o+(i-1)*R*(.3+.5*u),lerp(ag,gy,u)+ny*o];},
  // 상대를 빙 둘러 감아 오르는 덩굴 한 줄기 (sd=도는 쪽 · 앞쪽은 또렷하게, 뒤쪽은 옅게)
  coil=(q,sq,a,sd,w0,cs)=>{const TT=2.6,N=P.thin?34:60,f=u=>{const an=.35+(sd<0?PI:0)+sd*u*TAU*TT,rx=R*(1.62-.5*u)*sq*X*(sd<0?1.16:1);return[bx+cos(an)*rx,lerp(gy-R*.02,by-R*1.35,u)+sin(an)*rx*.27,sin(an)];},Bk=[],Fr=[];let s=[],z0=null;
   for(let j=0;j<=N;j++){const u=j/N;if(u>q)break;const[x,y,v]=f(u),n=v>=0;if(z0===null)z0=n;s.push([x,y,u]);if(n!==z0){(z0?Fr:Bk).push(s);s=[[x,y,u]];z0=n;}}if(s.length>1)(z0?Fr:Bk).push(s);
   const put=(s,al)=>{if(s.length<2)return;const u0=s[0][2],u1=s[s.length-1][2],w=v=>{const u=lerp(u0,u1,v);return R*w0*(1-.45*u)*Math.sqrt(Math.max(0,Math.min(1,(q-u)*9)));};rib(s,v=>w(v)+.45,cs[0],.85*al);rib(s,w,cs[1],al);rib(s.map(p=>[p[0]-R*.02,p[1]-R*.05]),v=>w(v)*.36,cs[2],.9*al);};
   return{bk:()=>{for(const s of Bk)put(s,.42*a);},fr:()=>{for(const s of Fr)put(s,a);for(let j=0;j<8;j++){const u=(j*.5+.25+(j%2?.08:-.08)-.35/TAU)/TT;if(u>q||u<0||u>1)continue;const[x,y,v]=f(u);if(v<.2)continue;lf(x,y-R*.2,R*.5*Math.min(1,(q-u)*6),-PI/2+(j%2?.75:-.75),LC,a);}}};},
  // 나무 목간이 서는 자리 (상대를 빙 둘러 다섯 장)
  SL=[[-2.35,.02,-.13,0],[2.35,.02,.13,45],[-1.3,-.42,-.06,85],[1.3,-.42,.06,120],[0,-.62,0,150]];
  vig('#141c0c',.44,tH+720,0);
  // ① 발밑에서 끝이 말린 덩굴이 돋고, 오래된 나무 목간이 떠올라 빙글빙글 돌아요
  const tabs=(t,e,o,fr)=>{for(let i=0;i<5;i++){const a=i/5*TAU+t*.0042,s=sin(a);if((s>0)!==fr)continue;slab(ax+cos(a)*R*2.15*e,ay+R*.35-R*.55*e+s*R*.55+sin(t*.007+i)*R*.06,z*(.72+.16*s)*e,cos(a)*.12,o*(.86+.14*s),i%2?'#d9c4ff':GG,cl((t-200-i*25)/160,0,1));}};
  add(0,tL+90,(k,p)=>{const t=p.age,o=t>tL-20?Math.max(0,1-(t-tL+20)/110):1,e=ez.out(Math.min(1,t/380));glow(ax,ay+R*.1,R*2.7,GL,.44*e*o);P.halo(ax,ag,R*2.2,VI,.4*e*o);tabs(t,e,o*Math.min(1,t/140),false);
   for(const[i,q,h,d]of[[4,-2.3,1.3,-1],[5,2.25,1.4,1],[0,-1.35,1.85,-1],[1,1.3,1.95,1],[2,-.62,2.5,-1],[3,.6,2.35,1]]){const f=curlF(ax+q*R*.78+sin(t*.004+i)*R*.03,ag+R*.12*(i>3?1:-.4),R*h,d),sw=u=>{const[x,y]=f(u);return[x+sin(t*.005+i)*R*.14*u*u,y];};vine(sw,cl((t-i*28)/390,0,1),R*.12,i>3?VD:VC,o,3,LC,R*.42);}tabs(t,e,o*Math.min(1,t/140),true);});
  motes(ax,ay,R*2.7,[GL,VL,VI],tL-50,20);eRingFlat(ax,ag,R*2.4,GL,80,560);rg(ax,ay,R*2.6,GG,tL-30,460,.7);eRingFlat(ax,ag,R*2.8,VI,tL-10,520);
  // ② 덩굴 세 줄이 땅을 타고 스르륵 뻗어 가요
  add(tL,tH-tL+420,(k,p)=>{const t=p.age,q=cl(t/(tH-tL),0,1),e=q*q*.35+q*.65,o=t>tH-tL+140?Math.max(0,1-(t-(tH-tL+140))/280):1;for(let i=0;i<3;i++){const f=run(i);vine(f,e,R*.15,i===1?VC:VD,o,10,LC,R*.44);if(q<1){const[x,y]=f(e);glow(x,y,R*.95,i===1?GL:VI,.6);for(let j=1;j<5;j++){const v=e-j*.05;if(v<=0)break;const[g,h]=f(v);P.halo(g,h+R*.05,R*.34*(1-j*.12),'#cbbd95',.4);}}}});
  // 하늘에서 목간이 차례로 떨어져 상대를 빙 둘러 꽂혀요
  const slabs=bk=>{for(const[i,[q,oy,rt,d]]of SL.entries()){if((oy<-.2)!==bk)continue;const T0=tH-210+d;add(T0,1000-d*.6,(k,p)=>{const t=p.age,u=cl(t/85,0,1),x=bx+q*R*X,y=gy+R*(oy+.16),a=k>.72?(1-k)/.28:1,lit=t<85?.35:.55+.45*sin((t-85)*.011)*(k<.6?1:.4);if(u<1){const yb=y-R*4.6*(1-u*u)-R*1.5;rib([[x,yb-R*(1.2+2.6*u)],[x,yb-R*.5*u],[x,yb]],v=>R*.4*v+.2,i%2?VL:GG,.5);}slab(x,y-R*4.6*(1-u*u)+(t>85&&t<150?sin((t-85)/65*PI)*R*.05:0),z*(bk?.86:1),rt,Math.min(1,t/40)*a,i%2?'#d9c4ff':GG,lit);});dustRing(bx+q*R*X,gy+R*(oy+.16),R*.75,T0+80,420,['#efe7d2','#d9ceb0']);}};
  slabs(true);
  // ③ 덩굴 두 줄기가 서로 반대로 감아 오르고, 꽉 조여요
  grand(bx,by,R,tH,['#ffffff',GG,GL,VI],{q:1});eRingFlat(bx,gy,R*3.8,'#d6f0a0',tH,640);eRingFlat(bx,gy,R*2.9,VI,tH+110,580);dustRing(bx,gy,R*2.5,tH,800,['#efe7d2','#d9ceb0']);
  add(tH-60,1000,(k,p)=>{const t=p.age-60,q=cl((t+60)/330,0,1),sq=1-.15*sin(PI*cl((t-250)/230,0,1)),a=t<620?1:Math.max(0,1-(t-620)/320),e=1-(1-q)*(1-q),A=coil(e,sq,a,1,.175,VC),B=coil(e,sq,a,-1,.125,VD);P.halo(bx,by,R*2.1,VI,.34*a*e);B.bk();A.bk();B.fr();A.fr();});
  // 양옆에서 굵은 덩굴이 솟구쳐 끝이 말려요
  add(tH+20,980,(k,p)=>{const t=p.age,o=k>.68?(1-k)/.32:1;for(const[i,q,h,d]of[[0,-3.1,2.5,-1],[1,3.1,2.6,1],[2,-2.2,1.5,-1],[3,2.2,1.6,1],[4,-3.9,1.4,-1],[5,3.9,1.45,1]]){const g=cl((t-i*24)/270,0,1),f=curlF(bx+q*R*.78,gy+R*(i>3?.34:i>1?.5:.04),R*h,d),sw=u=>{const[x,y]=f(u);return[x+sin(t*.006+i)*R*.12*u*u,y];};vine(sw,1-(1-g)*(1-g),R*(i<2?.17:.125),i%4<2?VC:VD,o,3,LC,R*.46);}});
  slabs(false);
  // ④ 보랏빛 포자가 피어오르고, 잎이 흩어져요
  puffs(bx,by+R*.4,R*1.4,tH+140,980,VI,7,.44);
  for(let i=0;i<(P.thin?11:20);i++)add(tH+70+i*26,760,k=>{const a=sin(PI*k),x=bx+(hz(i*3)-.5)*R*4.6+sin(k*5+i)*R*.18,y=gy-k*R*(1.8+2*hz(i+5));P.ga(a);if(i%5===0)F.spark4(x,y,1,'#ffffff',VL);else P.disc(x,y,i%3?1:1.7,i%2?VL:i%4?GG:VI);P.ga(1);});
  for(let i=0;i<(P.thin?9:16);i++){const an=i/16*TAU+.3,D0=R*(2+1.1*hz(i+4));add(tH+(i<8?30:560)+i*10,900,k=>{const e=ez.out(Math.min(1,k*1.5));lf(bx+cos(an)*D0*(.35+.75*e)+sin(k*7+i)*R*.2,by+sin(an)*D0*.65*(.35+.75*e)+k*k*R*2,R*(.36+.14*hz(i)),sin(k*6+i*2)*1.2+i,LC,Math.min(1,(1-k)*2.2));});}
  boomL(bx,by,tH,'#f0fbd8',[GG,VL,'#ffffff'],14);
  return wait(1480);},
// 파오젠 · 재앙의 검: 큰 얼음 검 하나가 날아가고, 하늘에서 얼음 검이 내리꽂혀요
ruinchien:trio({K:Q14,tC:380,charge:g=>{},
 proj:g=>{const{K}=g,Ls=g.Rb*6.6;trail(g,5,(x,y,i,a)=>{iceSwd(x,y,g.ang,Ls,a*.4,false);});
  iceSwd(g.x,g.y,g.ang,Ls,1,false);
  for(let i=0;i<5;i++){const u=(hz(i+1)-.5)*Ls*.8,v=(hz(i+6)-.5)*g.Rb*1.2;F.spark4(g.x+cos(g.ang)*u-sin(g.ang)*v,g.y+sin(g.ang)*u+cos(g.ang)*v,i%2?2:1,i%2?K.e:K.c,'#ffffff');}},
 hit:g=>{const{K}=g,e=g.e,Ls=g.Rb*5.2;
  for(let i=0;i<7;i++){const d=Math.abs(i-3),q=cl(e*1.95-i*.09,0,1),sx=g.x+(i-3)*g.Rb*.95,ty=lerp(g.y-g.Rb*6.2,g.y-g.Rb*.1+d*g.Rb*.15,q);iceSwd(sx,ty,PI/2,Ls*(1-d*.07),Math.min(1,g.a*1.75),true);}
  spikes(g,2.7,.6,1.9,[['#8fc9f2','#eefaff','#ffffff'],['#5fa6e2','#b8e4ff','#ffffff']]);P.ga(g.a);
  burstN(g.x,g.y,14,g.Rb*3.2,(px,py,i,an)=>{shard(px,py,g.Rb*.55,g.Rb*.2,an,i%2?K.e:K.c);},e,19);}}),
// 딩루 · 재앙의 그릇: 균열 사이로 빛나는 바위가 맴돌며 날아가, 땅에서 바위 가시가 솟고 먼지가 피어올라요
ruinting:c=>{const m=mk(c,1.24),{S,ax,ay,bx,by,R,sc}=m,tL=560,tD=790,tH=909,gy=by+R*.763,ag=ay+R*.763,z=R/17.36*(.93+.07*sc),sd=bx>=ax?1:-1,y0=ay-R*1.35,yT=by-R*3.5,yE=gy-29*z,
  GD='#e8b45a',GL='#ffe9ae',VD='#8fd8b8',HO='#ff9a3c',RC=['#a98a5c','#cfb383','#8a6c44'],DS=['#efe7d2','#d9ceb0'],
  // 재앙의 그릇: 기준점은 솥 한가운데. lit=새긴 무늬와 눈이 빛나는 정도
  pot=(x,y,rot,s,a,lit)=>{P.blit(pix('dg',DING[0],DING[1]),x,y,{a,rot,sc:z*s,ox:31,oy:31.5});if(lit>.03)P.blit(pix('dgl',DINGL,{p:'#ffd98a',e:'#fffbe6'}),x,y,{a:a*lit,rot,sc:z*s,ox:31,oy:31.5});
   if(lit>.2){const cs=cos(rot),sn=sin(rot),k=z*s;for(const u of[-8.6,8.6])glow(x+(u*cs-8*sn)*k,y+(u*sn+8*cs)*k,R*.62*s,HO,.8*lit*a);}},
  fly=u=>[lerp(ax,bx,u),lerp(y0,yT,u)-sin(PI*u)*R*.5],
  rocks=(t,e,o,fr)=>{for(let i=0;i<10;i++){const a=i/10*TAU+t*.0046;if((sin(a)>0)!==fr)continue;const d=R*2.35*(.45+.55*e);chunk(ax+cos(a)*d,lerp(ag,y0+R*.5,e)+sin(a)*d*.34+sin(t*.006+i)*R*.1,R*(.15+.11*hz(i)),i+t*.004,RC[i%3],'#e6d3a8',o);}};
  vig('#241a0c',.44,tH+780,0);
  // ① 땅이 울리며 흙먼지 속에서 재앙의 그릇이 떠오르고, 눈과 무늬에 불이 들어와요
  add(0,tL,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/400)),o=Math.min(1,t/180),y=lerp(ag-R*.1,y0,e),l=cl((t-270)/140,0,1)*(.72+.28*sin(t*.03));
   glow(ax,y,R*(1.4+1.6*e),GD,.5*e);glow(ax,y,R*(.8+1*e),HO,.34*e);P.halo(ax,ag,R*2.1,GD,.36*e);rocks(t,e,o,false);pot(ax+sin(t*.09)*R*.04*(1-e),y,sin(t*.012)*.05*(1-k*.5),.3+.7*e,Math.min(1,t/140),l);rocks(t,e,o,true);
   const g=cl((t-270)/230,0,1);if(g>0&&g<1)P.ringGlow(ax,y+R*.4,R*(.5+2.2*ez.out(g)),R*.12,GL,.8*(1-g),1);});
  dustRing(ax,ag,R*2.2,20,680,DS);dustRing(ax,ag,R*1.7,240,600,DS);motes(ax,y0+R*.4,R*2.5,[GD,GL,VD],tL-60,18);eRingFlat(ax,ag,R*2.5,GD,60,560);eRingFlat(ax,ag,R*2.9,GL,tL-20,520);
  // ② 상대 머리 위로 솟구쳐요
  add(tL,tD-tL,(k,p)=>{const e=k<.5?2*k*k*.7+k*.3:1-(2*(1-k)*(1-k)*.7+(1-k)*.3),[x,y]=fly(e);tailR(fly,Math.max(0,e-.45),e,R*.95,[[1.35,GD,.26,0],[.9,GL,.36,.28],[.45,'#ffffff',.42,.5]],1);
   for(let i=2;i>0;i--){const q=e-i*.09;if(q>0){const[u,v]=fly(q);pot(u,v,sd*sin(PI*q)*.42,1,.26-.08*i,0);}}pot(x,y,sd*sin(PI*e)*.42,1,1,.8);ellF(bx,gy,R*1.1*k,R*.3*k,'#1c140a',.26*k);});
  // ③ 쿵! 내리꽂혀요
  add(tD,tH-tD,(k,p)=>{const e=k*k*k,y=lerp(yT,yE,e);ellF(bx,gy,R*(1.1+.7*k),R*(.3+.18*k),'#1c140a',.26+.1*k);if(k>.25)tailR(u=>[bx,lerp(yT-R*1.6,y,u)],0,1,R*1.35,[[1.15,GD,.24*k,0],[.75,GL,.36*k,.3],[.35,'#ffffff',.4*k,.55]],1);pot(bx,y,0,1,1,1);});
  grand(bx,by+R*.1,R,tH,['#ffffff',GL,GD,VD],{q:.97});eRingFlat(bx,gy,R*3.8,GL,tH,640);eRingFlat(bx,gy,R*2.8,VD,tH+120,560);dustRing(bx,gy,R*2.9,tH,880,DS);
  // ④ 땅이 갈라져 불빛이 새어 나오고, 돌기둥이 둘러 솟아요
  const CK=[];for(let i=0;i<8;i++){const an=i/8*TAU+hz(i+1)*.5,L=R*(2.1+.9*hz(i+3));CK.push(jag(bx,gy,bx+cos(an)*L,gy+sin(an)*L*.36,5,R*.1,i*7+5));}
  add(tH,880,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/170)),a=t<420?1:Math.max(0,1-(t-420)/460);for(const q of CK){const s=q.slice(0,Math.max(2,Math.ceil(q.length*e)));P.ga(.5*a);P.path(s,HO,3);P.ga(.9*a);P.path(s,'#ffe9a8',1);}P.ga(1);});
  const SK=[];for(let i=0;i<13;i++){const an=i/13*TAU+.2;SK.push([bx+cos(an)*R*2.15,gy+sin(an)*R*.62,R*(.75+.95*hz(i+3)),R*(.24+.12*hz(i+6)),i]);}SK.sort((u,v)=>u[1]-v[1]);
  const spikes=fr=>add(tH-29,900,(k,p)=>{const t=p.age;for(const[x,y,h,w,i]of SK){if((y>gy)!==fr)continue;const u=cl((t-i*11)/120,0,1),o=t>560?Math.max(0,1-(t-560)/320):1;spk(x,y,h*ez.out(u)*(t>560?.4+.6*o:1),w,i%2?['#8d6a40','#d6b98a']:['#9c7a4c','#ecd6a6'],o);}});
  spikes(false);
  // ⑤ 그릇이 종처럼 울리고, 아가리에서 금빛 기운이 솟구쳐요
  const col=lightCol(R*1.1,R*4.6,GD,'#fff6d8');
  add(tH,760,(k,p)=>{const t=p.age,b=Math.abs(sin(PI*t/180))*Math.max(0,1-t/360),a=t<430?1:Math.max(0,1-(t-430)/330),x=bx+sin(t*.09)*R*.06*Math.max(0,1-t/320),y=yE-b*R*.3;if(t<230)glow(bx,by,R*2.2,'#ffffff',.6*(1-t/230));
   pot(x,y,sin(t*.05)*.06*Math.max(0,1-t/380),1,a,(.6+.4*sin(t*.04))*a);const q=cl((t-40)/620,0,1);if(q>0&&q<1){lightUp(col,x,y-13*z,q,(1-q)*.95);for(let i=0;i<10;i++){const v=(t*.0021+hz(i))%1;P.ga((1-q)*sin(PI*v));P.rect(x+(hz(i+4)-.5)*R*1.7,y-13*z-v*R*3.6,i%3?1:2,i%3?1:2,i%4===1?VD:GL);}P.ga(1);}});
  for(let i=0;i<3;i++)add(tH+60+i*130,600,k=>{const g=1-k;P.ringGlow(bx,yE,R*(1+2.5*ez.out(k)),Math.max(1.5,R*.15*g),i===1?VD:GL,(.8-.12*i)*g,.9);});
  spikes(true);
  F.debris(bx*S,(by+R*.4)*S,{n:18,cols:RC,sp:330,g:660,dur:860,sz:4,up:true,delay:tH,draw:(a,b,s,c2,k,p,ph)=>chunk(a,b,s*.9,ph+k*5,c2,'#e6d3a8',1-k*k)});
  boomL(bx,by,tH,'#fff0d0',[GL,HO,VD]);
  return wait(1480);},
// 위유이 · 재앙의 구슬: 불꽃을 두른 불덩이가 위성 불구슬을 거느리고 날아가고, 하늘에서 불구슬이 꼬리를 끌며 쏟아져요
ruinchi:c=>{const m=mk(c,1.25),{S,ax,ay,bx,by,R,sc}=m,TS=[965,1005,1045,1085,1125],tH=TS[0],tU=560,gy=by+R*.76,r0=R*.4,X=1+.12*(sc-1),
 FC=['#f0803e','#ffc169','#fff3c8'],LAY=[[1.3,'#e2623a',.26,0],[1,'#f0803e',.36,.15],[.7,'#ffb457',.55,.35],[.36,'#fff3c8',.7,.58]],
 TG=[[0,-.1],[-1.25,.3],[1.25,.25],[-.68,.72],[.72,.68]],TY=Math.min(ay,by)-R*3.6;
 dimH('#2c1010',.38,tH+760);
 // ① 곱은옥 다섯이 작은 불씨를 달고 빙글빙글 돌아요 → 위로 휙 솟구쳐요
 add(0,tU+190,(k,p)=>{const t=p.age,e=1-Math.pow(1-cl(t/360,0,1),3),o=t>tU?Math.max(0,1-(t-tU)/190):1;glow(ax,ay-R*.1,R*2.1,'#f0803e',.36*e*o);P.ringGlow(ax,ay-R*.1,R*1.45*e,2,'#ffb487',.4*o,.5);
  const L=[];for(let i=0;i<5;i++){const a=t*.0058+i/5*TAU,u=cl((t-tU-i*9)/150,0,1),q=u*u,x=ax+cos(a)*R*1.45*e*(1-.6*q),y=ay-R*.1+sin(a)*R*.72*e-q*(ay-TY);if(u<1)L.push([sin(a),i,x,y,u]);}L.sort((a,b)=>a[0]-b[0]);
  for(const[z,i,x,y,u]of L){const s=(.88+.12*z)*Math.min(1,e*1.2);glow(x,y,r0*2.2,'#f58a48',.42);if(u>0)tailR(v=>[x,lerp(y+R*1.5*u,y,v)],0,1,r0*.95,LAY,1);else flm(x,y+r0*.5,r0*2.5*s,r0*.72,t,i,FC,.75);maga(x,y,r0*s,sin(t*.004+i)*.35,1);}});
 // ② 하나씩 떨어져 콩콩 터지고, 작은 불길이 솟아요
 TS.forEach((T,i)=>{const tx=bx+TG[i][0]*R*X,ty=(i?gy-R*.75:by)+TG[i][1]*R*.55,sx=tx+(ax-bx||(i%2?1:-1)*R*.8)*.12,f=u=>[lerp(sx,tx,u),lerp(TY,ty,u)],B=i?1:1.5;
  add(T-255,255,(k,p)=>{const e=ez.in(k)*.55+k*.45,[x,y]=f(e);tailR(f,Math.max(0,e-.42),e,r0*1.25,LAY,1);glow(x,y,r0*2.4,'#f58a48',.5);maga(x,y,r0*1.05,p.age*.02,1);});
  add(T,420,(k)=>{const g=1-k,e=ez.out(k);glow(tx,ty,R*1.35*B,'#f58a48',.6*g);glow(tx,ty,R*.75*B,'#fff0b8',.65*g);if(k<.6){const h=1-k/.6;for(let j=0;j<5;j++){const an=j/5*TAU+i,d=R*(.12+.42*e)*B;P.ga(.4*h);P.disc(tx+cos(an)*d,ty+sin(an)*d*.8,R*(.16+.16*e)*B,j%2?'#f58a48':'#ffb457');}P.ga(.6*h);P.disc(tx,ty,R*(.2+.16*e)*B,'#fff3c8');P.ga(1);}});
  eRingFlat(tx,ty+R*.4,R*1.3*B,'#ffb487',T,400);
  add(T+40,620,(k,p)=>{const u=sin(PI*Math.min(1,k*1.05));if(u>.03)blaze(tx,ty+R*.6,R*.42*B,R*1.35*B*u,3,p.age,i*2+1,FC,.9);});
  F.debris(tx*S,ty*S,{n:3,cols:['#ec7a58','#ffbf98'],sp:170,g:420,dur:520,sz:2,delay:T,draw:(a,b,s,c2,k)=>{P.ga(1-k);P.rect(a,b,s,s,c2);P.ga(1);}});});
 bloom(bx,by,R*3.4,'#f58a48',tH,640,.5);fl1('#ffe4c6',.22,190,tH);
 add(tH+120,760,(k,p)=>{const t=p.age,u=Math.min(1,t/200)*(t>360?Math.max(0,1-(t-360)/400):1);if(u>.02)blaze(bx,gy+R*.25,R*1.75,R*.95*u,8,t,7,FC,.8*Math.min(1,u*1.4));for(let i=0;i<3;i++){const s=(t-60-i*90)/600;if(s>0&&s<1)P.halo(bx+(hz(i+2)-.5)*R*2.6,by-s*R*1.6,R*(.5+.5*s),'#a8a0a0',.26*sin(PI*s));}});
 setTimeout(()=>{shk();sparks(bx,by,7,['#ffc169','#fff3c8'],240,640);},tH);stop1(100,TS[4]+70);
  // 다섯째 구슬이 떨어지면 가운데에서 큰 불길이 솟고, 불꽃이 둥글게 번져 나가요
 const FQ=['#d4482a','#f58a3e','#ffc862','#fff6d4'];
 add(TS[4]-20,860,(k,p)=>{const t=p.age,u=Math.min(1,t/170)*(t>400?Math.max(0,1-(t-400)/460):1),e=ez.out(Math.min(1,k*1.5)),n=P.thin?7:11,rim=fr=>{for(let i=0;i<n;i++){const an=i/n*TAU+.2;if((sin(an)>=0)!==fr)continue;const d=R*(.7+1.75*e)*X;fireS(bx+cos(an)*d,gy+R*.2+sin(an)*d*.3,R*(1.05+.35*hz(i))*u*(1-.35*k),t,i*1.7,FQ,.9);}};
  glow(bx,by-R*.2,R*2.9,'#f58a48',.55*u);rim(false);if(u>.05){fireS(bx-R*.55,gy+R*.24,R*2.1*u,t,3,FQ,.9,-.1);fireS(bx+R*.55,gy+R*.24,R*2*u,t,6,FQ,.9,.1);fireS(bx,gy+R*.32,R*3.3*u,t,1,FQ,.95,0);}rim(true);});
 rg(bx,by,R*3.6,'#ffcf8a',TS[4]+20,580,.85);
 setTimeout(()=>{shk();sparks(bx,by,10,['#ffc169','#fff3c8','#f0803e'],290,760,true);embers(bx,by,P.thin?5:9,['#ffc169','#f0803e','#ffe9a8'],1000);},TS[4]);
return wait(1476);},
});
const Q17={a:'#3a1a5a',b:'#9a3ad8',c:'#d28aff',e:'#f0dcff',w:'#ffffff'},Q18={a:'#4a1a6a',b:'#b83aa8',c:'#ff8ad8',e:'#ffe0f4',w:'#ffffff'},Q19={a:'#7a1a5a',b:'#ff6ab8',c:'#ffb8e0',e:'#fff0f8',w:'#ffffff'},Q20={a:'#2a0a3a',b:'#8a2ac8',c:'#d86aff',e:'#f8d8ff',w:'#ffffff'},TOX='#7aff4a',TXB=['#5fbf3a','#a4f07a','#e6ffd0',.72],PRB=['#8a3fe0','#c08af5','#f0dcff',.72];
Object.assign(FX,{
// 조타구 · 독의 주먹: 독이 뚝뚝 떨어지는 주먹이 날아가, 명중하면 독이 튀며 웅덩이로 번져요
okidogi:trio({K:Q17,dark:'#12081e',charge:g=>{const{K}=g,e=g.e,F0=window.__poisonFist(),s=g.R*(.55+.45*e);
  P.ga(.4+.6*e);glow(g.x,g.y,g.R*(1+.8*e),K.b,.5*e);
  P.blit(F0.cv,g.x,g.y,{a:Math.min(1,e*1.6),rot:g.ang,sc:s/F0.PPU,ox:F0.ox,oy:F0.oy});
  for(let i=0;i<9;i++){const ph=((g.t*.0012+hz(i)*2)%1);P.ga(1-ph);bub(g.x+(hz(i+3)-.5)*g.R*1.6,g.y+g.R*.3+ph*g.R*1.6,g.R*.15*(1-ph*.3),i%2?TXB:PRB,1-ph);}
  for(let i=0;i<5;i++){const ph=((g.t*.0009+hz(i+9)*2)%1);P.ga(e*(1-ph));P.ring(g.x+(hz(i+1)-.5)*g.R*1.6,g.y-ph*g.R*1.4,Math.max(1,g.R*.18),TOX,1,false);}},
 proj:g=>{const{K}=g,F0=window.__poisonFist(),s=g.Rb*1.05,nx=-sin(g.ang),ny=cos(g.ang);
  trail(g,5,(x,y,i,a)=>{P.blit(F0.cv,x,y,{a:a*.35,rot:g.ang,sc:s/F0.PPU,ox:F0.ox,oy:F0.oy});bub(x+(hz(i)-.5)*g.Rb*.8,y+(hz(i+4)-.5)*g.Rb*.8+g.Rb*.1*i,g.Rb*.32*a,i%2?TXB:PRB,a);});
  glow(g.x,g.y,g.Rb*1.8,K.b,.4);P.ga(1);P.blit(F0.cv,g.x,g.y,{a:1,rot:g.ang,sc:s/F0.PPU,ox:F0.ox,oy:F0.oy});
  for(let i=0;i<4;i++){const ph=((g.t*.003+hz(i)*2)%1);bub(g.x-cos(g.ang)*g.Rb*(.3+ph*1.2)+nx*(hz(i+2)-.5)*g.Rb*.8,g.y-sin(g.ang)*g.Rb*(.3+ph*1.2)+ny*(hz(i+2)-.5)*g.Rb*.8+ph*g.Rb*.8,g.Rb*.2*(1-ph*.5),i%2?TXB:PRB,1-ph*.6);}P.ga(1);},
 hit:g=>{const{K}=g,e=g.e,F0=window.__poisonFist(),s=g.Rb*(1.25-.2*e);
  pud(g.x,g.y+g.Rb*.95,g.Rb*(.7+2.5*e),g.Rb*(.22+.55*e),g.t,3,['#5a2490','#9a3ad8','#d9a4ff'],g.a);
  P.blit(F0.cv,g.x,g.y,{a:g.a,rot:g.ang,sc:s/F0.PPU,ox:F0.ox*.9,oy:F0.oy});
  P.halo(g.x,g.y,g.Rb*(.9+2.3*e),K.b,.95*g.a);P.halo(g.x,g.y,g.Rb*(.6+1.5*e),K.c,.9*g.a);
  P.blit(F0.cv,g.x,g.y,{a:g.a,rot:g.ang,sc:s/F0.PPU,ox:F0.ox*.9,oy:F0.oy});
  burstN(g.x,g.y,22,g.Rb*3.4,(px,py,i)=>{bub(px,py,g.Rb*(.24+.24*hz(i)),i%2?TXB:PRB,g.a);},e,23);}}),
// 이야후 · 정신 독: 최면 고리와 소용돌이가 감아 돌며 날아가, 명중하면 최면 파동이 번져요
munkidori:trio({K:Q18,charge:g=>{const{K}=g,GR='#8aff6a';for(let i=0;i<40;i++){const t=i/40,an=t*9+g.t*.006,rr=g.R*2*(1-g.e*.4)*t;P.ga(.35+.65*g.e*(1-t*.5));P.disc(g.x+cos(an)*rr,g.y+sin(an)*rr*.7,Math.max(1,g.R*.12*(1-t*.4)),i%3?(i%2?K.c:GR):K.e);}
  P.ga(.6*g.e);P.ring(g.x,g.y,g.R*1.2,K.c,1,true);P.ga(1);},
 proj:g=>{const{K}=g,GR='#8aff6a';glow(g.x,g.y,g.Rb*2.4,K.b,.4);P.disc(g.x,g.y,g.Rb*1.1,K.a);P.disc(g.x,g.y,g.Rb*.9,K.b);
  for(let s=0;s<3;s++)for(let i=0;i<14;i++){const t=i/14,an=t*6+g.t*.025+s*TAU/3,rr=g.Rb*(.1+.9*t);P.ga(.5+.5*(1-t));P.disc(g.x+cos(an)*rr,g.y+sin(an)*rr,Math.max(1,g.Rb*.14),s?(s>1?K.e:GR):K.c);}
  P.ga(1);P.ring(g.x,g.y,g.Rb*1.5,K.c,1,true);P.ring(g.x,g.y,g.Rb*1.9,GR,1,true);P.disc(g.x,g.y,g.Rb*.22,K.w);
  trail(g,5,(x,y,i,a)=>{P.ga(a*.5);P.ring(x,y,Math.max(2,g.Rb*(1.1-i*.12)),i%2?GR:K.c,1,false);});},
 hit:g=>{const{K}=g,GR='#8aff6a';for(let i=0;i<5;i++){P.ga(g.a);P.ring(g.x,g.y,g.Rb*(.6+i*.8)*(.4+g.e),i%2?GR:K.c,2,i>2);}
  for(let s=0;s<3;s++)for(let i=0;i<20;i++){const t=i/20,an=t*7+g.e*6+s*TAU/3,rr=g.Rb*(.2+3*g.e*t);P.ga(g.a);P.disc(g.x+cos(an)*rr,g.y+sin(an)*rr*.9,Math.max(1,g.Rb*.17*(1-t*.4)),s?(s>1?K.e:GR):K.c);}
  burstN(g.x,g.y,12,g.Rb*3.6,(px,py,i)=>{P.ga(g.a);cross(px,py,1+(i%3===0),i%2?K.w:GR);},g.e,31);P.ga(g.a);P.disc(g.x,g.y,Math.max(1,g.Rb*(.4+1.2*g.e)),K.b);P.ga(1);}}),
// 기로치 · 독깃털: 독 묻은 깃털이 무지갯빛 부채꼴로 날아가, 명중하면 깃털이 흩날려요
fezandipiti:c=>{const m=mk(c,1.15),{S,ax,ay,bx,by,R,sc}=m,tL=500,tH=900,gy=by+R*.83,ag=ay+R*.83,N=P.thin?8:11,X=1+.12*(sc-1),KS=['a','b','c'],F1=['#a860d4','#e59af0','#ffe0f6'],F2=['#d873c4','#ffb4e0','#fff2fa'],F3=['#8f6ae0','#c4a8ff','#f1e8ff'],CS=[F1,F2,F3],
  // 양쪽으로 펼친 깃: s=왼쪽(-1)/오른쪽(1), i=아래에서 위로 몇 번째, op=펼친 정도
  fan=(s,i,op)=>{const an=-PI/2+s*lerp(.12,1.62-.27*i,op);return[ax+s*R*(.3+.42*op),ay+R*(.34-.09*i),an];};
  vig('#22103a',.32,tH+640,0);
  // ① 몸 양옆으로 깃털이 날개처럼 활짝 펼쳐져요
  add(0,690,(k,p)=>{const t=p.age,op=1-Math.pow(1-cl(t/390,0,1),3),o=t>tL?Math.max(0,1-(t-tL)/170):1;for(const s of[-1,1])glow(ax+s*R*1.3*op,ay-R*.3,R*1.9,'#d47ae0',.4*op*o);P.halo(ax,ag,R*1.9,'#c98af0',.28*op*o);
   for(const s of[-1,1]){for(let i=4;i>=0;i--){const[x,y,an]=fan(s,i,op),w=s*.05*sin(t*.006+i*.7),L=R*(2.25-.13*Math.abs(i-1.6))*(.4+.6*op);fthB(x,y,L,an+w,KS[i%3],.97*o,true,s<0);}
    for(let i=3;i>=0;i--){const[x,y,an]=fan(s,i+.5,op),w=s*.06*sin(t*.006+i+2),L=R*1.32*(.4+.6*op);fthB(x,y,L,an+w,KS[(i+1)%3],o,false,s<0);}}});
  motes(ax,ay-R*.1,R*2.1,['#ffb4e0','#ffffff','#c4a8ff'],tL-60,16);eRingFlat(ax,ag,R*2,'#d98ae6',90,540);
  // ② 깃털이 하나씩 떠올라 화살처럼 휘어 날아가요
  for(let i=0;i<N;i++){const T0=tL+((i*7)%N)*10,s=i%2?1:-1,j=(i>>1)%5,[fx,fy,fa]=fan(s,j,1),sx=fx+cos(fa)*R*.9,sy=fy+sin(fa)*R*.9,q=s*(.55+.45*hz(i)),tx=bx+(hz(i+1)-.5)*R*1.5,ty=by+(hz(i*3+2)-.5)*R*1.3,cx=lerp(sx,tx,.4)+q*R*1.5,cy=lerp(sy,ty,.4),DU=290,cs=CS[i%3],
   f=u=>[(1-u)*(1-u)*sx+2*u*(1-u)*cx+u*u*tx,(1-u)*(1-u)*sy+2*u*(1-u)*cy+u*u*ty];
   add(T0,DU,k=>{const e=k*k*.6+k*.4,[x,y]=f(e),[u,w]=f(Math.max(0,e-.05)),an=Math.atan2(y-w,x-u);tailR(f,Math.max(0,e-.34),e,R*.15,[[1.3,cs[0],.25,0],[.8,cs[1],.45,.3],[.4,'#ffffff',.6,.6]],1);fthB(x-cos(an)*R*1.1,y-sin(an)*R*1.1,R*1.25,an,KS[i%3],Math.min(1,k*6),true,s<0);});}
  // ③ 맞은 자리에 깃털이 꽃처럼 피었다가, 살랑살랑 떨어져요
  bloom(bx,by,R*3.4,'#e08aec',tH,600,.5);fl1('#ffdcf4',.24,190,tH);
  add(tH,640,(k,p)=>{const t=p.age,op=1-Math.pow(1-cl(t/260,0,1),3),o=t>380?Math.max(0,1-(t-380)/260):1;if(t<300){const g=1-t/300;glow(bx,by,R*2.9,'#e08aec',.65*g);glow(bx,by,R*1.4,'#ffffff',.65*g);}glow(bx,by,R*2.2,'#d47ae0',.3*o);
   for(let l=0;l<2;l++){const n=l?7:10,L=R*(l?1.2:1.95)*X*(.35+.65*op);for(let i=0;i<n;i++){const an=i/n*TAU+t*(l?-.0006:.0005)+l*.3,d=R*.12+(1-o)*R*.9;fthB(bx+cos(an)*d,by+sin(an)*d*.92,L,an,KS[(i+l)%3],(l?1:.94)*o,!l,cos(an)<0);}}P.ga(.9*o);P.disc(bx,by,R*.2*op,'#fff2fa');P.ga(1);});
  // 떨어지는 깃털: 좌우로 크게 살랑이며, 흔들리는 쪽으로 몸을 기울여요
  for(let i=0;i<(P.thin?6:9);i++){const an=(i+.5*hz(i))/9*TAU,D0=R*(1.7+1.2*hz(i+4)),ph=i*1.9;add(tH+360+i*24,1060,(k,p)=>{const e=ez.out(Math.min(1,k*2)),w=k*7.5+ph,x=bx+cos(an)*D0*(.55+.6*e)+sin(w)*R*.42,y=by+sin(an)*D0*.72*(.55+.5*e)-R*.3*sin(PI*Math.min(1,k*2))+k*k*R*1.6+Math.abs(cos(w))*R*.12,L=R*(i%3?1.32:1.6);fthB(x-cos(.5*cos(w))*L*.5,y-sin(.5*cos(w))*L*.5,L,.5*cos(w)+(i%2?0:PI),KS[i%3],Math.min(1,k*8)*Math.min(1,(1-k)*2.4),i%3===0,i%2===0);});}
  ring(bx,by,R*2.6,'#eca6f2',tH,480,1,.25);eRingFlat(bx,gy,R*2.7,'#d98ae6',tH,540);puffs(bx,by+R*.3,R,tH+140,900,'#e59af0',5,.3);
  setTimeout(()=>{shk();sparks(bx,by,9,['#ffc4ee','#ffffff','#c4a8ff'],250,680);},tH);stop1(120,tH+80);
  return wait(1477);},
// 복숭악동 · 악의 사슬: 독기 어린 사슬이 뻗어 나가 상대를 휘감고, 고리가 조여들며 독기가 폭발해요
pecharunt:c=>{const m=mk(c,1.25),{S,ax,ay,bx,by,R,sc}=m,tL=540,tW=740,tH=900,tB=tH+290,gy=by+R*.76,s0=R*.33,X=1+.1*(sc-1),dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,y0=ay-R*.15,
 CC=['#6a42aa','#e2caff'],V=['#7a33bd','#a457e2','#ecd0ff',.85],V2=['#a35ce4','#c890f6','#f6e8ff',.5],PC=['#6b35a0','#9a55d8','#d9a8ff'],
 orb=(x,y,r,t,a)=>{glow(x,y,r*2.3,'#9a48e0',.42*a);bub(x,y,r,V,a);for(let i=0;i<4;i++){const an=i*1.7+t*.002,d=r*(.4+.3*hz(i+3));bub(x+cos(an)*d,y+sin(an)*d,r*(.2+.1*hz(i+9)),V2,a);}},
 // 기울어진 고리를 따라 도는 사슬의 앞쪽(fr) 또는 뒤쪽 반
 half=(x,y,rx,ry,tl,fr,q)=>{const o=[],n=18,ct=cos(tl),st=sin(tl);for(let i=0;i<=n*q;i++){const a=(fr?0:PI)+i/n*PI,u=cos(a)*rx,v=sin(a)*ry;o.push([x+u*ct-v*st,y+u*st+v*ct]);}return o;};
 dimH('#1c0a30',.4,tB+460);
 // ① 독 구슬 둘레를 사슬 두 줄이 감아 돌아요
 add(0,tL+90,(k,p)=>{const t=p.age,e=1-Math.pow(1-cl(t/340,0,1),3),o=t>tL-30?Math.max(0,1-(t-tL+30)/120):1;pud(ax,ay+R*.76,R*1.15*e,R*.36*e,t,1,PC,.7*o);
  for(const fr of[false,true]){for(let i=0;i<2;i++)chn(half(ax,y0+(i-.5)*R*.62*e,R*(i?1.2:1.32)*e,R*.36*e,-.17,fr,1),s0,CC,(fr?1:.45)*e*o,t*.012*(fr?1:-1)*(i?1:-1)+40);if(!fr)orb(ax,y0,R*.56*e*(1+.05*sin(t*.012)),t,o);}});
 motes(ax,y0,R*1.9,['#c890f6','#ecd0ff','#a457e2'],tL-60,14);
 // ② 사슬 세 줄이 휘어 뻗어 나가 상대를 착 휘감아요
 add(tL,tH-tL-20,(k,p)=>{const t=p.age,u=ez.out(cl(t/(tW-tL),0,1)),tl=Math.pow(cl((t-(tW-tL)+70)/170,0,1),1.4);if(u-tl<.03)return;for(let i=0;i<3;i++){const sg=(i-1)*R,o=[],w=q=>(sin(q*PI)*.9+q*1.15)*sg+sin(q*10-t*.02+i)*R*.1*(1-q);for(let j=0;j<=20;j++){const q=lerp(tl,u,j/20);o.push([lerp(ax,bx,q)+nx*w(q),lerp(y0,by,q)+ny*w(q)]);}chn(o,s0,CC,Math.min(1,(u-tl)*4),t*.02+40);if(tl<=0)orb(o[20][0],o[20][1],R*.22,t,1);}});
 const BD=[[-.6,-.16,1.12],[-.02,-.16,1.34],[.56,-.16,1.2]];
 add(tW-10,tB-tW+10,(k,p)=>{const t=tW-10+p.age,h=t-tH,sq=h<0?1.1:1.1-.24*Math.min(1,h/70)+.03*sin(h*.12)*Math.max(0,1-h/200);if(h>=0)orb(bx,by,R*(.52+.04*sin(h*.05))*Math.min(1,h/90),t,.6);
  for(const fr of[false,true])BD.forEach((b,i)=>{const q=ez.out(cl((t-tW+10-i*32)/110,0,1));if(q>.05)chn(half(bx,by+b[0]*R,R*b[2]*sq*X,R*.32*sq,b[1],fr,q),s0,CC,fr?1:.45,t*.01*(fr?1:-1)*(i%2?1:-1)+40);});});
 // ③ 꽉 조이는 순간 독이 번쩍이고, 사슬이 풀리며 독거품이 보글보글 퍼져요
 bloom(bx,by,R*3.2,'#a45ce8',tH,520,.5);fl1('#e6c8ff',.22,190,tH);ring(bx,by,R*2.1,'#c58af4',tH,430,1,.3);
 add(tH,260,k=>{const g=1-k;glow(bx,by,R*2.4,'#b36cf0',.55*g);glow(bx,by,R*1.1,'#ffffff',.45*g);});
 add(tB,900,(k,p)=>{const t=p.age,e=ez.out(Math.min(1,t/260)),a=t<460?1:Math.pow(Math.max(0,1-(t-460)/440),1.2);if(t<240)glow(bx,by,R*2.2,'#c07cf2',.55*(1-t/240));pud(bx,gy,R*1.75*e,R*.56*e,t,2,PC,a*.95);
  for(let i=0;i<8;i++){const s=t/520,an=i/8*TAU+.3,d=R*(.3+1.5*s)*(.8+.4*hz(i+3));if(s>=1)continue;bub(bx+cos(an)*d,by+sin(an)*d*.5-sin(PI*Math.min(1,s*1.05))*R*(.8+.6*hz(i+6))+s*s*R*.9,R*(.2-.1*s)*(.8+.5*hz(i)),V2,(1-s)*1.2);}
  for(let i=0;i<8;i++){const s=(t-110-i*62)/430;if(s<=0||s>=1)continue;const an=i*2.4,d=.2+.65*hz(i+4);pbub(bx+cos(an)*R*1.45*d,gy+sin(an)*R*.38*d-s*R*(.5+.7*hz(i+7)),R*(.12+.13*hz(i+2))*Math.min(1,.4+s*1.4),s>.82?(s-.82)/.18:0,a,i%4===1);}});
 F.debris(bx*S,by*S,{n:12,cols:['a','b'],sp:250,g:520,dur:760,sz:3,delay:tB,draw:(a,b,s,c2,k,p,ph)=>{const z=Math.max(3,Math.round(s0)),w=Math.round(z*1.5)+2,h=z+2,cv=SMALL.get((c2==='a'?'ca':'cb')+z+CC[0]);if(cv)P.blit(cv,a,b,{a:1-k*k,rot:ph+k*6,ox:w/2,oy:h/2});}});
 eRingFlat(bx,gy,R*2.6,'#c58af4',tB,520);puffs(bx,by+R*.4,R,tB+60,860,'#a457e2',5,.32);
 setTimeout(()=>{shk();sparks(bx,by,7,['#d9a8ff','#ffffff'],230,560);},tH);stop1(110,tH+70);
  // 땅에 박힌 사슬 넷이 팽팽하게 당겨지고, 조여드는 동안 보랏빛 기운이 지직거려요
 add(tH-90,tB-tH+170,(k,p)=>{const t=p.age,q=ez.out(cl(t/130,0,1)),o=t>tB-tH+80?Math.max(0,1-(t-(tB-tH+80))/90):1;for(let i=0;i<4;i++){const s=i<2?-1:1,w=i%2?2.8:1.9,x0=bx+s*R*w*X,y1=gy+R*(i%2?-.15:.75),q2=[];for(let j=0;j<=10;j++){const v=j/10*q;q2.push([lerp(x0,bx+s*R*.4,v),lerp(y1,by-R*.05,v)-sin(v*PI)*R*(.14+.05*sin(t*.09+i))]);}pud(x0,y1,R*.46*q,R*.17*q,t,i,PC,.85*o);chn(q2,s0,CC,.95*o,40);}});
 add(tH,tB-tH,(k,p)=>arcO(bx,by,R*(1.28+.12*sin(p.age*.06))*X,fn(p),P.thin?3:5,.8,['#a457e2','#f0dcff'],['#c890f6','#ffffff'],.8));
 // 사슬이 터지며 보랏빛 도깨비불이 휘돌아 올라가요
 add(tB,800,(k,p)=>{const t=p.age,e=ez.out(k),a=Math.min(1,(1-k)*2);if(t<280)glow(bx,by,R*3.1,'#a45ce8',.6*(1-t/280));const n=P.thin?5:8;for(let i=0;i<n;i++){const an=i/n*TAU+e*1.9,d=R*(.6+2*e)*X;glow(bx+cos(an)*d,by+sin(an)*d*.5-R*1.1*k,R*.7,'#a457e2',.35*a);flm(bx+cos(an)*d,by+sin(an)*d*.5-R*1.1*k+R*.35,R*(.95-.3*k),R*.27,t,i,['#7a33bd','#b06cf0','#f0dcff'],a);}});
 rg(bx,by,R*3.7,'#d9a8ff',tB,580,.8);setTimeout(()=>{shk();sparks(bx,by,10,['#d9a8ff','#ffffff','#a457e2'],280,680,true);},tB);
return wait(1477);},
});
const Z2={a:'#5a0c24',b:'#e0283f',c:'#f2c24c',e:'#fff1b0',w:'#ffffff'};
// 자마젠타(왕관) 방패: 참고 도트 이미지(474x1024) 좌표를 정규화해서 옮긴 도형 목록 (왼쪽 반쪽만 적고 오른쪽은 거울)
const ZC={o:'#2e0a16',g0:'#8c6c2c',g1:'#b38f47',g2:'#d8b558',g3:'#f0d884',g4:'#fff4c0',r0:'#3f0c1e',r1:'#770f30',r2:'#a81e38',r3:'#e0485e'};
const ZP=(()=>{const L=[];
 const n=(a,b)=>[(a-237)/237,(b-470)/237],nn=p=>p.map(([a,b])=>n(a,b)),mm=p=>p.map(([a,b])=>n(474-a,b));
 const H=(part,c,pts,ol)=>{L.push({p:part,c,g:nn(pts),o:ol,sd:-1});L.push({p:part,c,g:mm(pts),o:ol,sd:1});};
 const F=(part,c,pts,ol)=>L.push({p:part,c,g:nn(pts),o:ol,sd:0});
 // ── 1) 불꽃 날개 (위 소용돌이 / 가운데 짙은 면 / 아래 잎사귀 둘)
 H('w','g2',[[8,265],[20,277],[50,292],[77,300],[93,317],[100,347],[103,395],[108,425],[100,442],[55,436],[0,418],[0,332],[40,346],[48,332],[30,312],[10,295]],1);
 H('w','g1',[[0,400],[100,420],[110,450],[105,482],[83,480],[50,463],[10,442],[0,430]]);
 H('w','g2',[[10,442],[50,463],[83,480],[110,510],[140,530],[172,570],[147,567],[110,557],[115,578],[120,597],[135,615],[163,650],[140,637],[100,617],[73,603],[50,583],[33,550],[23,520],[14,490]],1);
 H('w','g0',[[12,305],[20,322],[40,342],[47,362],[26,346],[14,324]]);
 H('w','r1',[[8,272],[22,284],[42,306],[55,332],[64,362],[80,384],[102,402],[103,424],[75,414],[48,398],[20,380],[0,366],[0,350],[30,366],[48,372],[42,345],[25,318],[10,295]]);
 H('w','r2',[[10,280],[30,298],[50,325],[60,355],[48,340],[28,315]]);
 H('w','g3',[[10,268],[30,280],[60,293],[88,305],[60,299],[30,291]]);
 H('w','r1',[[12,452],[40,490],[80,515],[110,530],[150,558],[110,552],[85,540],[60,528],[40,510],[20,480]]);
 H('w','r1',[[50,545],[70,547],[70,570],[85,590],[110,612],[142,640],[110,630],[80,617],[60,595],[48,570]]);
 H('w','g3',[[80,490],[103,520],[120,547],[95,533]]);
 H('w','g3',[[94,580],[108,585],[133,618],[110,605]]);
 // ── 2) 아래로 길게 뻗은 몸통(칼날)
 H('k2','g1',[[160,520],[173,567],[183,640],[203,713],[240,790],[240,520]],1);
 // ── 3) 어깨 뿔(바깥 금 띠)과 머리 뒤 암적색 판
 F('c','r1',[[143,268],[337,268],[333,300],[318,345],[300,377],[270,412],[240,432],[210,412],[180,377],[162,345],[147,300]]);
 H('c','r2',[[143,268],[182,263],[162,296]]);
 H('b','g2',[[122,225],[143,262],[147,300],[162,346],[190,352],[180,377],[207,415],[228,428],[228,452],[200,443],[163,410],[147,372],[128,345],[136,332],[121,324],[140,318],[131,290],[126,255]],1);
 H('b','g0',[[158,353],[190,350],[178,372]]);
 // ── 4) 앞판(V자 방패면) + 가슴 V자 붉은 띠 + 가운데 창끝
 H('k','g2',[[85,350],[147,372],[163,410],[200,443],[227,452],[240,497],[240,640],[190,555],[167,513],[143,477],[123,450],[110,407]],1);
 H('k','g3',[[88,352],[122,362],[140,372],[112,410],[96,372]]);
 H('k','g1',[[150,479],[200,489],[240,521],[240,528],[198,497],[152,488]]);
 H('k','g0',[[166,513],[190,552],[240,636],[240,643],[186,558],[162,516]]);
 H('k','r2',[[148,370],[152,371],[177,393],[207,417],[227,428],[228,452],[200,443],[163,410]]);
 H('k','r1',[[105,387],[125,395],[150,418],[148,428],[125,412]]);
 F('k','g4',[[238,500],[242,500],[242,782],[240,788],[238,782]]);
 H('k','r2',[[200,498],[219,498],[223,540],[230,575],[228,602],[214,598],[203,560],[193,532],[183,522],[194,517]]);
 H('k','r1',[[188,580],[197,585],[205,605],[214,650],[212,668],[200,650],[192,615]]);
 F('k2','r2',[[228,628],[252,628],[250,700],[255,718],[240,704],[226,718],[230,700]]);
 F('k2','r3',[[238,632],[242,632],[242,704],[238,704]]);
 F('k','r2',[[240,412],[251,436],[252,462],[240,497],[228,462],[229,436]]);
 F('k','r3',[[238,418],[242,418],[242,488],[238,488]]);
 // ── 5) 왕관: 뿔 두 개 + 가운데 봉우리 + 문장
 H('c','g2',[[195,163],[203,200],[206,236],[214,252],[200,262],[184,262],[183,215],[190,180]],1);
 H('c','r0',[[190,208],[196,208],[197,258],[190,258]]);
 F('c','r2',[[213,250],[240,200],[267,250]]);
 H('c','g2',[[184,258],[213,250],[226,232],[240,218],[240,300],[222,311],[192,298],[183,288]],1);
 F('c','g4',[[238,222],[242,222],[242,290],[238,290]]);
 F('c','g3',[[240,300],[252,318],[264,330],[240,341],[216,330],[228,318]]);
 return L;})();
const shieldPro=(x,y,s,rot,K,asm,mono,al)=>{asm=asm==null?1:asm;
 if(asm>=.999&&!mono){let sp=window.__zShieldCv;
  if(!sp){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const it of ZP)for(const[a,b]of it.g){if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b;}
   const S0=48,pad=4,W=Math.ceil((x1-x0)*S0)+pad*2,H=Math.ceil((y1-y0)*S0)+pad*2,ox=-x0*S0+pad,oy=-y0*S0+pad;
   sp=window.__zShieldCv={S0,ox,oy,cv:bake(W,H,B=>{const T=(it,px,py)=>it.g.map(([a,b])=>[ox+a*S0+px,oy+b*S0+py]);
    for(const it of ZP){if(!it.o)continue;for(const[px,py]of[[1,0],[-1,0],[0,1],[0,-1]])B.poly(T(it,px,py),ZC.o);}
    for(const it of ZP)B.poly(T(it,0,0),ZC[it.c]);})};}
  P.blit(sp.cv,x,y,{rot,sc:s/sp.S0,a:al==null?1:al,ox:sp.ox,oy:sp.oy});return;}
 const cs=Math.cos(rot),sn=Math.sin(rot),u=1-asm;
 const off=it=>it.p==='w'?[it.sd*u*1.1,0]:it.p==='b'?[it.sd*u*.6,-u*.3]:it.p==='c'?[0,-u*.9]:it.p==='k2'?[0,u*.9]:[0,0];
 const tr=(it,px,py)=>{const[dx,dy]=off(it);return it.g.map(([a,b])=>{const X=(a+dx)*s,Y=(b+dy)*s;return[x+X*cs-Y*sn+px,y+X*sn+Y*cs+py];});};
 if(al!=null)P.ga(al);
 if(!mono){for(const it of ZP){if(!it.o)continue;for(const[px,py]of[[1,0],[-1,0],[0,1],[0,-1]])P.poly(tr(it,px,py),ZC.o);}}
 for(const it of ZP)P.poly(tr(it,0,0),mono||ZC[it.c]);};
Object.assign(FX,{
// 자마젠타 · 거수탄: 금빛 조각이 모여 왕관 방패가 완성되고, 불꽃 날개를 펼친 채 날아가 들이받으며 방패 문양을 새겨요
shieldbash:trio({K:Z2,dark:'#1a0a08',
 charge:g=>{const{K}=g,e=g.e,as=ez.out(Math.min(1,g.k*1.35));
  orbitN(g.x,g.y,g.R*(2.2-1.1*e),8,g.t,.005,(px,py,i,an)=>{P.ga(.3+.7*e);shard(px,py,g.R*.42*(1-.3*e),g.R*.15,an+PI/2,i%2?K.c:K.b);});
  P.ga(.35+.65*e);glow(g.x,g.y,g.R*(1.1+.9*e),K.b,.5*e);
  shieldPro(g.x,g.y,g.R*(.55+.6*e),0,K,as,0,.35+.65*e);
  if(g.k>.8){P.ga((g.k-.8)/.2*.55);shieldPro(g.x,g.y,g.R*(.55+.6*e),0,K,1,ZC.g4);}P.ga(1);},
 proj:g=>{const{K}=g,fx=cos(g.ang),fy=sin(g.ang),nx=-fy,ny=fx,sw=sin(g.t*.03)*.06;
  for(let i=0;i<7;i++){const d=g.Rb*(1.5+i*.35),w=(i-3)*g.Rb*.42,px=g.x-fx*d+nx*w,py=g.y-fy*d+ny*w,L=g.Rb*(1.5-Math.abs(i-3)*.2);P.ga(.85-Math.abs(i-3)*.12);shard(px,py,L,g.Rb*.2,g.ang+PI,i%2?K.b:K.c);shard(px+fx*L*.2,py+fy*L*.2,L*.55,g.Rb*.1,g.ang+PI,K.e);}
  for(let i=0;i<4;i++){const d=g.Rb*(2.2+i*.7),w=(i-1.5)*g.Rb*.8;P.ga(.5-i*.1);P.line(g.x-fx*d+nx*w,g.y-fy*d+ny*w,g.x-fx*(d+g.Rb*1.2)+nx*w,g.y-fy*(d+g.Rb*1.2)+ny*w,i%2?K.c:K.e,Math.max(1,Math.round(g.Rb*.1)));}
  P.ga(1);glow(g.x,g.y,g.Rb*2,K.b,.5);shieldPro(g.x,g.y,g.Rb*1.15,sw,K);},
 hit:g=>{const{K}=g,e=g.e,s=g.Rb*(.75+.85*Math.min(1,e*2.2));
  P.ga(g.a*.45);shieldPro(g.x,g.y,s*(1.15+.4*e),0,K,1,K.b);
  P.ga(g.a);for(let i=0;i<10;i++){const an=i/10*TAU+.15,L=g.Rb*(1.3+3.8*e);P.line(g.x,g.y,g.x+cos(an)*L,g.y+sin(an)*L,K.a,2);P.line(g.x,g.y,g.x+cos(an)*L*.9,g.y+sin(an)*L*.9,i%2?K.c:K.b,1);}
  spikes(g,2.5,.8,2.2,[['#a3152f','#ee4a58','#ffc9b0'],['#bb8226','#f6cf68','#fff6d0']]);
  shieldPro(g.x,g.y,s,0,K,1,0,g.a);
  raysN(g.x,g.y,12,g.Rb*(1.4+4*e),g.Rb*.1,[K.w,K.c,K.b],.9*g.a);
  burstN(g.x,g.y,12,g.Rb*3.4,(px,py,i,an)=>{shard(px,py,g.Rb*.5,g.Rb*.17,an+g.k*3,i%2?K.c:K.b);},e,37);}}),
});
// ===== 토네로스 · 폭풍(태풍): 땅에서 회오리가 일어나 → 흙먼지를 끌며 달려가 → 상대를 통째로 집어삼키는 진짜 토네이도 =====
const TW={a:'#1f5a6a',a2:'#123f4a',b:'#5fc8c0',c:'#b6efe6',e:'#effffa',w:'#ffffff',d:'#7a5a3a',d2:'#a88a5a',l:'#7ac85a',s:'#d9c9a0',s2:'#b9a98a'};
// 토네이도 한 개. 가는 밑동 → 넓은 윗구름, 로프처럼 휘고 흔들려요. 뒤쪽 파편 → 몸통(입체 음영) → 앞쪽 파편 순서로 그려 빙글빙글 도는 입체감을 내요.
// (x,yB)=밑동 · H=높이 · W=맨 위 반폭 · t=시간(ms) · a=투명도 · spd=회전 속도 · o.lean=기울기 · o.deb=파편 수 · o.dust=밑동 먼지 크기
const PUFF=new Map();const puff=(r,col)=>{r=Math.max(2,Math.round(r/2)*2);const key=r+col;let s=PUFF.get(key);if(s)return s;if(PUFF.size>40)PUFF.clear();
 const h=Math.ceil(r*1.25);s={c:h,cv:bake(h*2+1,h*2+1,B=>cotton(B.g,h+.5,h+.5,h,col,.8))};PUFF.set(key,s);return s;};
const twist=(x,yB,H,W,t,a,spd,seed,o)=>{o=o||{};if(a<=.02||H<4||W<1)return;const thin=P.thin,N=thin?9:14,nd=thin?Math.ceil((o.deb==null?16:o.deb)*.55):(o.deb==null?16:o.deb),ph=t*.0105*spd+seed,lean=o.lean||0,jt=Math.floor(t/90);
 const cxs=[],ws=[];
 for(let i=0;i<=N;i++){const q=i/N,w=W*(.06+.94*Math.pow(q,2))*(1+.07*(hz(i*3.1+jt*1.7+seed)-.5));
  cxs.push(x+lean*q*q*H+sin(ph*.42+q*2.7)*W*.32*q+sin(ph*.95+q*6.3)*W*.06*q);ws.push(w);}
 const at=q=>{const f=Math.min(N-.001,Math.max(0,q*N)),i=f|0,u=f-i;return[lerp(cxs[i],cxs[i+1],u),lerp(ws[i],ws[i+1],u)];};
 // 파편: 밑동에서 휘말려 올라가 위로 갈수록 크게 돌아요 (hz로 위치를 정하니 매번 같은 모양이라 끊김 없이 이어져요)
 const deb=(front)=>{for(let i=0;i<nd;i++){const q=(t*.00026*(.6+hz(i*1.7+seed))+hz(i*5.3+seed))%1,an=ph*(1.5+.5*hz(i))+i*2.4,dp=sin(an);if((dp>0)!==front)continue;
   const[cx0,w]=at(q),rr=w*(1.12+.4*hz(i*2.9)),xx=cx0+cos(an)*rr,yy=yB-q*H+dp*rr*.27,big=front&&i%3===0,col=i%4===0?TW.l:i%4===1?TW.d:i%4===2?TW.e:TW.d2;
   P.ga(a*(front?.95:.55));if(i%4===3)P.rect(xx-(cos(an+1.57)*2),yy,3,1,TW.e);else P.rect(xx,yy,big?3:2,big?2:1,col);}P.ga(1);};
 // 밑동 흙먼지: 납작하게 퍼지며 도는 먼지구름
 const dust=o.dust==null?1:o.dust;
 if(dust>0){const nb=thin?7:12;for(let i=0;i<nb;i++){const an=i/nb*TAU+ph*.6,rr=W*(.55+.6*hz(i+seed)+.1*sin(ph+i))*dust;const pf=puff(W*(.15+.08*hz(i+3))*dust,i%2?TW.s:TW.s2);P.blit(pf.cv,x+cos(an)*rr,yB+sin(an)*rr*.24+1,{ox:pf.c,oy:pf.c,a:a*.85});}}
 deb(false);
 // 몸통: 바깥 어두운 층 → 밝은 층 → 왼쪽 하이라이트 / 오른쪽 그늘 (원통처럼 보이게)
 const Lp=[],Rp=[];for(let i=0;i<=N;i++){Lp.push([cxs[i]-ws[i],yB-i/N*H]);Rp.push([cxs[i]+ws[i],yB-i/N*H]);}
 const strip=(u0,u1,col,al)=>{const A=[],B=[];for(let i=0;i<=N;i++){const w2=ws[i]*2;A.push([Lp[i][0]+w2*u0,Lp[i][1]]);B.push([Lp[i][0]+w2*u1,Lp[i][1]]);}P.ga(al*a);P.fpoly(A.concat(B.reverse()),col);};
 strip(0,1,TW.a,.66);strip(.06,.94,TW.b,.55);strip(.14,.5,TW.c,.4);strip(.72,1,TW.a2,.45);strip(.22,.34,TW.e,.3);P.ga(1);
 // 윗구름: 납작한 타원 세 겹 + 가장자리 구름 덩어리
 {const[cx0,w]=[cxs[N],ws[N]],rx=w*1.32,ry=rx*.3,yc=yB-H,el=(k2,col,al,dy)=>{const pts=[];for(let j=0;j<14;j++){const an=j/14*TAU;pts.push([cx0+cos(an)*rx*k2,yc+dy+sin(an)*ry*k2]);}P.ga(al*a);P.fpoly(pts,col);};
  el(1,TW.a,.6,0);el(.8,TW.b,.55,-1);el(.52,TW.c,.45,-1);P.ga(1);
  if(!thin)for(let i=0;i<6;i++){const an=i/6*TAU+ph*.35,fr=sin(an)>0;const pf=puff(Math.max(2,w*.34),i%2?TW.b:TW.c);P.blit(pf.cv,cx0+cos(an)*rx*.92,yc+sin(an)*ry*.92,{ox:pf.c,oy:pf.c,a:a*(fr?.8:.5)});}P.ga(1);}
 // 돌아가는 바람띠: 층마다 앞쪽 반원에 밝은 줄이 스쳐 지나가요 (회전하는 느낌의 핵심)
 for(let i=1;i<=N;i++){const q=i/N,w=ws[i],ry=Math.max(1,w*.27),cx0=cxs[i],yy=yB-q*H,base=ph*(1+q*.35)*1.1+i*1.35;
  if(i%2===0){P.ga(a*.4);let px=0,py=0;for(let s=0;s<=2;s++){const an=s/2*PI,xx=cx0+cos(an)*w,yb2=yy+sin(an)*ry;if(s)P.line(px,py,xx,yb2,TW.a2,1);px=xx;py=yb2;}}
  for(let d=0;d<(i%2?1:2);d++){const a0=((base+d*PI)%TAU+TAU)%TAU;if(a0>PI-.5)continue;P.ga(a*(.55+.45*q));let px=0,py=0;for(let s=0;s<=2;s++){const an=a0+s*.26,xx=cx0+cos(an)*w,yb2=yy+sin(an)*ry;if(s)P.line(px,py,xx,yb2,i%3===0?TW.e:i%3===1?TW.c:TW.b,i%2?2:1);px=xx;py=yb2;}}}
 P.ga(1);deb(true);};
// 땅을 훑는 바람 줄기(밑동 주변에서 안쪽/바깥쪽으로 흐르는 짧은 선)
const gwind=(x,y,R0,t,a,inward)=>{const n=P.thin?5:9;for(let i=0;i<n;i++){const u=(t*.0016+i/n)%1,an=i/n*TAU+hz(i)*.6,d=R0*(inward?(1.9-1.5*u):(.5+1.4*u)),x0=x+cos(an)*d,y0=y+sin(an)*d*.3,x1=x+cos(an+(inward?.28:-.28))*(d+(inward?-1:1)*R0*.2),y1=y+sin(an+(inward?.28:-.28))*(d+(inward?-1:1)*R0*.2)*.3;P.ga(a*Math.sin(u*PI)*.9);P.line(x0,y0,x1,y1,i%2?TW.e:TW.c,1);}P.ga(1);};
Object.assign(FX,{
tornadus(c){const m=mk(c),{ax,ay,bx,by,R,sc}=m,S=m.S,tC=520,tF=560,tH=tC+tF,ya=ay+R*.9;
 let yb=by+R*.9,Hs=R*3.2,Ws=R*1.2;try{if(c.toEl){const r=spriteRect(c.toEl);yb=(r.top+r.height)/S;Hs=Math.max(R*3.6,r.height/S*1.3);Ws=Math.max(R*1.5,r.width/S*.75);}}catch(e){}
 const H0=R*(2.6+.8*sc),W0=R*(.9+.3*sc),dir=bx>=ax?1:-1;
 dimH('#0c2a30',.34,tH+900);
 // ① 모으기: 바닥 바람이 안쪽으로 휘말리며 작은 회오리가 일어나 점점 커져요
 add(0,tC,(k,p)=>{const e=ez.in(k),t=p.age;glow(ax,ya,R*(1.2+.8*e),TW.b,.35*e);gwind(ax,ya,R*1.7,t,.9*Math.min(1,k*3),true);
  twist(ax,ya,H0*(.25+.75*e),W0*(.25+.75*e),t,.35+.65*Math.min(1,k*2.2),1+1.3*e,1,{deb:10,dust:.8+.5*e});
  for(let i=0;i<2;i++){const q=(k*1.5+i/2)%1;rgA(fq(q),ax,ya,R*(.4+q*1.4),Math.max(2,R*.14),TW.c,.6,.32);}P.ga(1);});
 setTimeout(()=>F.hold(60),tC);
 // ② 날아가기: 기울어진 채 땅을 훑으며 달려가요. 흙먼지 꼬리와 날리는 잎이 뒤에 남아요
 add(tC,tF+60,(k,p)=>{const f=Math.min(1,k*1.05),pw=Math.pow(f,1.35),x=lerp(ax,bx,pw),y=lerp(ya,yb,pw),t=p.age+tC;
  const NT=P.thin?5:9;for(let i=NT;i>=1;i--){const ff=Math.max(0,f-i*.04),pp=Math.pow(ff,1.35),al=1-i/(NT+1),rr=R*(.3+.4*al)*(1+.5*(1-al));P.ga(al*.5);P.disc(lerp(ax,bx,pp)+(hz(i)-.5)*R*.7,lerp(ya,yb,pp)-R*(.05+.2*hz(i+3)*(1-al*.3)),Math.max(1,rr),i%2?TW.s:TW.s2);}P.ga(1);
  glow(x,y-H0*.45,R*1.4,TW.b,.28);twist(x,y,lerp(H0,Hs*.85,f),lerp(W0,Ws*.85,f),t,1,2+f,2,{lean:dir*.2,deb:14,dust:1.1});
  for(let i=0;i<6;i++){const t2=(k*2+hz(i))%1;P.ga(1-t2);P.rect(x-dir*(t2*R*3)-(hz(i+4)-.5)*R*1.5,y-t2*R*1.8-R*.2,2,1,i%2?TW.l:TW.e);}P.ga(1);});
 // ③ 명중: 상대를 통째로 집어삼키는 거대 토네이도. 바람 칼날이 둘러치고, 끝에는 가늘어지며 하늘로 걷혀 올라가요
 add(tH,1100,(k,p)=>{const e=ez.out(Math.min(1,k*2.2)),a=k>.7?(1-k)/.3:1,t=p.age+tH,out=k>.62?(k-.62)/.38:0,W=Ws*(.9+.35*e)*(1-.55*out),H=Hs*(.9+.3*e),yy=yb-out*Hs*.35;
  glow(bx,yb-Hs*.45,Ws*(1.6+.8*e),TW.b,.34*a);
  twist(bx,yy,H,W,t,a,3.4,3,{deb:16,dust:1.5*(1-out*.7),lean:sin(t*.006)*.05});
  // 바람 칼날: 몸통을 감아 도는 길쭉한 띠 (앞쪽에서만 선명해요)
  for(let j=0;j<(P.thin?2:3);j++){const rx=Ws*(1.25+.28*j),ry=rx*.27,hy=yy-H*(.22+.19*j),a0=t*.011*(1+j*.18)+j*1.9,pts=[];for(let s=0;s<=9;s++){const an=a0+s*.19;pts.push([bx+cos(an)*rx,hy+sin(an)*ry]);}
   if(sin(a0+.9)>-.2){rib(pts,u=>Math.max(.4,R*.09*Math.sin(u*PI)*(sin(a0+u*1.8)>0?1:.4)),j%2?TW.e:TW.c,.7*a*Math.min(1,k*6));}}
  for(let j=0;j<3;j++){const q=cl(k*2-j*.25,0,1);rgA(fq(q)*a,bx,yb,Ws*(.6+q*2.6),Math.max(2,R*.2),j%2?TW.e:TW.c,.8,.34);}P.ga(1);});
 setTimeout(()=>{F.hold(110);F.flash('#e6fffa');shk();setTimeout(shk,160);setTimeout(shk,340);sparks(bx,yb-Hs*.4,P.thin?5:9,[TW.e,TW.c,TW.b,TW.l],280,800,true);
  F.debris(bx*S,(yb-R*.3)*S,{n:P.thin?4:7,cols:[TW.d,TW.l,TW.d2,TW.s],sp:230,g:380,dur:760,sz:2,up:true});},tH);
 try{lift(c.toEl,10,700);}catch(e){}
  // 회오리 둘레로 나뭇잎이 휘몰아치고, 속에서 번개가 번쩍여요
 add(tH+40,1000,(k,p)=>{const t=p.age,o=Math.min(1,t/120)*Math.min(1,(1-k)*2.6),n=P.thin?8:15;for(let i=0;i<n;i++){const h=hz(i*2.3+1),an=i*2.4+t*(.0085+.004*hz(i)),w=Ws*(.75+1.15*h)*(1+.25*k);lf(bx+cos(an)*w,yb-Hs*(.1+.95*h)-k*Hs*.2+sin(an)*w*.26,R*(.44+.2*hz(i+5)),an*1.7+t*.01,i%3?['#3f9a4a','#8fdc6a','#2f7a3a']:['#c99a4a','#f0cf7a','#8a6228'],o*(sin(an)<0?.65:1));}});
 for(let i=0;i<4;i++)add(tH+130+i*190,140,(k,p)=>bolt3(bx+(hz(i+2)-.5)*Ws,yb-Hs*.98,bx+(hz(i+6)-.5)*Ws*.7,yb-Hs*.12,R*.1,fn(p)+i*7,1-k*.6,['#7fe0d8','#e6fffb','#ffffff'],2));
 dustRing(bx,yb,R*3.1,tH+30,780);
return waitS(tH+800);},
});
}
/*NEWFX2-END*/
/* 기술마다 제 빠르기로 시작해요 (앞 기술의 빠르기가 남아서 덩달아 빨라지지 않게, 모든 기술을 다 등록한 뒤에 감싸요) */
for(const k of Object.keys(FX)){const o=FX[k];if(typeof o==='function')FX[k]=function(c){SPD=SPEED[k]||1;return o.apply(this,arguments);};}
return FX;})();
/* 솔가레오 · 루나아라 · 네크로즈마의 고유 기술 이펙트는 크기를 절반으로 줄여요 (위치·거리·타이밍은 그대로, 이펙트 크기만 작아져요) */
['sunsteel','moongeist','prismlaser'].forEach(n=>{const f=SIGFX[n];if(typeof f==='function')SIGFX[n]=function(c){return f.call(this,Object.assign({},c,{rs:.5}));};});
