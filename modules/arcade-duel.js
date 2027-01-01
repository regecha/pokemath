/* ===== 오락실 미니게임: 포켓몬 한방 승부 (1:1로 마주 보고 싸우는 대전) =====
   한 대만 맞으면 그 판이 끝나요. 빠른 공격(짧지만 빨라요) · 강한 공격(길지만 느려요) · 방어 · 앞대시 · 뒤대시.
   강한 공격은 그 포켓몬이 전투에서 쓰는 기술 이름과 색으로, 빠른 공격은 같은 타입의 짧은 기술로 나가요.
   modules/town/arcade.js가 ARCDUEL.link({...})로 그리기·소리 도구를 넘겨줘요. 이 파일은 저장에 손대지 않아요. */
(function(){'use strict';
let D=null;
/* ---- 1. 규칙 숫자 (거리 단위: 경기장 폭 248) ---- */
const W=248,BODY=24,WALK=78,BACK=63;
// 준비 · 유효 판정 · 회수(ms). 사거리는 전진한 몸 중심부터 계산합니다.
const Q={su:145,ac:72,rc:225,r:37,lunge:11},S={su:420,ac:108,rc:490,r:62,lunge:18};
const DF={t:165,d:44},DB={t:185,d:42},DCD=560;
const GP=4,JUST=95,GUARD=320,REARM=380,ROUND_SHRINK=16000,SHRINK=68;
const A={idle:0,fwd:1,back:2,quick:3,strong:4,guard:5,dashF:6,dashB:7,stun:8,dizzy:9,ko:10,win:11};
const QN=['할퀴기','불꽃엄니','아쿠아테일','덩굴채찍','스파크','얼음엄니','태권당수','독찌르기','진흙뿌리기','쪼기','사념의박치기','벌레먹기','록블라스트','핥기','드래곤크루','물기','메탈크로우','요정의바람'];
/* 혼자 할 때 만나는 상대: 뒤로 갈수록 강한 포켓몬 */
const FOES=[[25,133,1,4,7,39,52,54,152,155,158,252,255,258],[2,5,8,66,92,104,123,127,131,134,135,136,196,197],[3,6,9,59,65,68,76,94,115,130,143,214,212,448],[149,248,373,376,445,658,635,612,706,230],[144,145,146,150,249,250,382,383,384,483,484]];
const other=(me,g)=>me===g.me?g.foe:g.me;
const mkF=(pid,x,side)=>({pid,x,side,act:0,t:0,seq:0,gp:GP,gt:0,gcd:0,dcd:0,hit:0,stT:0,vx:0,k:null,ghost:[],hop:0});
function skill(f){if(f.k)return f.k;let k=null;try{k=D.skill(f.pid);}catch(e){}k=k||{t:0,n:'몸통 박치기',c:'#ffffff',c2:'#a8a77a'};return f.k={t:k.t|0,n:k.n,c:k.c,c2:k.c2,raw:k};}
function set(f,a,ms){f.act=a;f.t=0;f.seq=(f.seq+1)%100000;f.hit=0;f.stT=ms||0;}
const busy=f=>f.act>=A.quick;
const phase=(f,M)=>f.t<M.su?0:f.t<M.su+M.ac?1:2;
const mv=f=>f.act===A.quick?Q:f.act===A.strong?S:null;
/* ---- 2. 판 준비 ---- */
function pickFoe(g){const n=g.lv,ti=Math.min(4,Math.floor(n/3)),L=FOES[ti].filter(i=>i!==g.pid&&i!==g._lp&&D.mon(i));const r=g.rng||Math.random;return g._lp=L[Math.floor(r()*L.length)]||25;}
function init(g){g.lives=3;g.lv=0;g.wins=0;g.fw=0;g.rn=0;g.just=0;g.in={l:0,r:0,g:0};g._tap={d:0,t:0};g._bt={};g._ptr=new Map();g.sfx=[];g.me=null;g.foe=null;g.ph='wait';g.pt=0;g.slow=0;g.net={st:0,pr:0,ps:0,bl:0,bt:0,pb:-1,ka:0};newRound(g);}
function newRound(g){g.rn++;const vs=g.vs;g.me=mkF(g.pid,W/2-54,1);g.foe=mkF(vs?(g.foe?g.foe.pid:0)||D.foePid()||0:pickFoe(g),W/2+54,-1);g.stop=0;g._buf="";g.ph='intro';g.pt=0;g.ft=0;g.wall=0;g.res=0;g.slow=0;g.sfx.length=0;g.just0=0;
 g.ai={n:500,rx:0,seen:-1,plan:0,pt:0};g.net.st=0;g.net.bl=0;g.net.bt=0;g.net.ka=0;g._go=0;}
/* ---- 3. 내 조작 ---- */
/* 혼자 할 때는 단추를 하나씩 열어요: 첫 두 상대는 빠른 공격과 방어만, 그다음 강한 공격 → 뒤로 쏙 → 앞으로 휙 (친구와 할 때는 처음부터 모두) */
const OPEN={s:2,db:3,df:4},NEWB={s:['강한 공격','느리지만 멀리 닿아요'],db:['뒤로 쏙','상대 공격을 피해요'],df:['앞으로 휙','재빨리 다가가요']};
const opened=(g,k)=>!!g.vs||!(k in OPEN)||g.lv>=OPEN[k];
const newBtn=g=>{if(g.vs||g._opL===g.lv&&g._opR!==g.rn)return'';for(const k in OPEN)if(OPEN[k]===g.lv)return k;return'';};
function canAct(g){return g.st==='run'&&g.ph==='fight'&&g.me;}
function act(g,k){const f=g.me;if(!canAct(g)||!opened(g,k)){return false;}
 if(busy(f)){if(k!=='g'){g._buf=k;g._bufT=115;}return false;}
 return doAct(g,f,k);}
function doAct(g,f,k){
 if(k==='g'){
  if(f.gcd>0||f.gp<=0)return false;
  set(f,A.guard);f.gt=0;f.gcd=GUARD+REARM;
  D.tone(470,.055,'triangle',.035,0,810);
 }
 else if(k==='q'){set(f,A.quick);snd(f,0);}
 else if(k==='s'){set(f,A.strong);snd(f,1);name(g,f,skill(f).n);}
 else if(k==='df'||k==='db'){if(f.dcd>0)return false;set(f,k==='df'?A.dashF:A.dashB);f.x0=f.x;f.dcd=DCD;D.tone(k==='df'?330:300,.09,'triangle',.05,0,k==='df'?620:190);dust(g,f);}
 else return false;
 if(f===g.me){D.sendNow(g);}return true;}
function snd(f,s){const t=skill(f).t,b=[330,300,420,380,700,900,240,340,180,520,620,560,200,280,260,240,760,820][t]||330;
 if(s){D.tone(b*.6,.3,'triangle',.05,0,b*1.5);}else D.tone(b*1.5,.07,'triangle',.05,0,b*.9);}
function name(g,f,n){const P=pos(g,f);D.pop(g,Math.max(30,Math.min(D.vw()-30,P.x)),P.y-P.sz-6,n+'!',skill(f).c,8.5);}
function dust(g,f){const P=pos(g,f);D.burst(g,P.x,P.y-1,['#fff6df','#d9c39a'],5,34);}
/* ---- 4. 한 걸음 계산 ---- */
function moveF(g,f,s,w){ // w: -1 뒤로 · 1 앞으로 · 0 멈춤 · 방어
 const dt=s*1000;f.gcd=Math.max(0,f.gcd-dt);const o=other(f,g);f.t+=s*1000;if(f.dcd>0)f.dcd-=s*1000;
 const gd=f.act===A.guard;
 if(gd){
  if(f.t>=GUARD){set(f,0);if(f===g.me)D.sendNow(g);}
 }else if(f.gp<GP&&f.act!==A.dizzy){f.gt+=dt;if(f.gt>=1350){f.gt=0;f.gp++;}}
 let dx=0;
 if(f.act===A.fwd)dx=WALK*s;else if(f.act===A.back)dx=-BACK*s;
 else if(f.act===A.dashF||f.act===A.dashB){const M=f.act===A.dashF?DF:DB,p0=Math.min(1,(f.t-s*1000)/M.t),p1=Math.min(1,f.t/M.t),e=p=>1-(1-p)*(1-p);dx=(e(p1)-e(Math.max(0,p0)))*M.d*(f.act===A.dashF?1:-1);if(f.t>=M.t)set(f,0);}
 else if(mv(f)){
  const M=mv(f),start=M.su*.72;
  const travel=t=>smooth((t-start)/(M.su-start));
  dx=M.lunge*(travel(f.t)-travel(f.t-dt));
  if(f.t>=M.su&&f.t-dt<M.su){
   const heavy=M===S;
   D.tone(heavy?250:950,heavy?.15:.075,'triangle',.055,0,heavy?48:180);
   if(heavy)dust(g,f);
  }
  if(f.t>=M.su+M.ac+M.rc)set(f,0);
 }
 else if(f.act===A.stun||f.act===A.dizzy){if(f.t>=f.stT)set(f,0);}
 if(f.vx){dx+=f.vx*s;f.vx*=Math.max(0,1-9*s);if(Math.abs(f.vx)<2)f.vx=0;}
 f.x+=dx*f.side;bound(g,f,o);}
function bound(g,f,o){const lo=17+g.wall,hi=W-17-g.wall;f.x=Math.max(lo,Math.min(hi,f.x));if(!o)return;
 if(f.side>0&&f.x>o.x-BODY)f.x=Math.max(lo,o.x-BODY);if(f.side<0&&f.x<o.x+BODY)f.x=Math.min(hi,o.x+BODY);}
function brk(g,f){f.gp=0;set(f,A.dizzy,1100);const P=pos(g,f);D.pop(g,P.x,P.y-P.sz-4,'방어가 깨졌어요!','#ffb0a0',9);D.burst(g,P.x+f.side*10,P.y-P.sz*.5,['#9bd8ff','#ffffff'],14,80);D.tone(300,.24,'sawtooth',.045,0,90);if(f===g.me)D.sendNow(g);}
const introT=(g,nb)=>g.rn===1?1500:nb?2100:1050;
const dist=g=>Math.abs(g.foe.x-g.me.x);
/* 공격이 닿았는지: a가 때리고 b가 맞아요. 돌려주는 값 — 0 안 닿음 · 1 맞음 · 2 막음 · 3 딱 막음 · 4 서로 부딪힘 */
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{const u=clamp(t);return u*u*(3-2*u);};
function test(g,a,b){const M=mv(a);if(!M||a.hit||phase(a,M)!==1||dist(g)>M.r)return 0;
 // 뒤대시의 중간 구간에서만 피할 수 있어요. 끝나는 순간에는 다시 맞아요.
 if(b.act===A.dashB&&b.t>=30&&b.t<125)return 0;
 const N=mv(b);if(N&&!b.hit&&phase(b,N)===1&&dist(g)<=N.r)return 4;
 if(b.act===A.guard)return b.t<JUST?3:2;return 1;}
function blocked(g,a,b,just,remote){const M=mv(a)||Q,st=a.act===A.strong,P=pos(g,b),fx=P.x+b.side*P.sz*.42,fy=P.y-P.sz*.5;a.hit=1;
 set(a,A.stun,just?670:st?395:255);a.vx=just?-48:-25;
 if(!g.vs)g.stop=just?72:38;
 if(just&&!remote){if(b===g.me)g._buf='';set(b,0);b.gcd=REARM;g.shake=85;}
 if(!remote){if(!just){b.gt=0;b.gp-=st?2:1;b.vx=st?-90:-26;if(b.gp<=0)brk(g,b);}else b.gp=Math.min(GP,b.gp+1);}
 D.haptic?.(just?'parry':b.gp<=0?'guardBreak':'block');
 g.sfx.push({k:'guard',f:b,t:0,d:240,just});D.ring(g,fx,fy,just?30:20,just?'#ffe27a':'#9bd8ff',260);D.burst(g,fx,fy,just?['#ffe27a','#ffffff']:['#9bd8ff','#ffffff'],just?12:7,70);
 D.pop(g,P.x,P.y-P.sz-4,just?'딱 막았어요!':'막기!',just?'#ffe27a':'#bfe6ff',just?10.5:8.5);
 if(just){D.tone(988,.07,'square',.045);D.tone(1480,.14,'triangle',.05,.05);}else D.tone(520,.08,'square',.04,0,360);
 if(b===g.me&&just&&!g.vs){g.just++;g.just0++;}}
function clash(g){D.haptic?.('clash');const x=(pos(g,g.me).x+pos(g,g.foe).x)/2,P=pos(g,g.me),y=P.y-P.sz*.5;[g.me,g.foe].forEach(f=>{set(f,A.stun,330);f.vx=-150;});D.ring(g,x,y,26,'#fff3b0',260);D.burst(g,x,y,['#fff3b0','#ffffff'],14,95);D.pop(g,x,y-P.sz*.7,'챙!','#fff3b0',12);D.tone(1240,.08,'square',.05);D.tone(1760,.16,'triangle',.045,.04);g.shake=130;if(!g.vs)g.stop=65;}
/* ---- 5. 판이 끝나는 순간 ---- */
function ko(g,w,l,draw){ // w 이긴 쪽 · l 쓰러진 쪽
 g.ph='ko';g.pt=0;g.res=draw?0:w===g.me?1:-1;g.slow=260;g.shake=220;g._buf='';
 const strong=w.act===A.strong,hitBy=(f,a)=>{set(f,A.ko);f.vx=0;f.hold=0;f.kv=a?125:85;f.kh=0;f.kvh=a?150:110;};
 hitBy(l,strong);if(draw)hitBy(w,strong);g._last=strong?'s':'q';
 D.haptic?.(strong?'knockout':'hit');
 g.stop=strong?108:62;
 D.tone(strong?155:230,strong?.19:.11,'sine',.105,0,38);
 const P=pos(g,l),y=P.y-P.sz*.5,k=skill(w);D.ring(g,P.x,y,34,k.c,300);D.burst(g,P.x,y,[k.c,k.c2,'#ffffff'],strong?20:14,strong?125:95);D.hitSnd(k.t,strong);
 g.sfx.push({k:'imp',x:P.x,y,t:0,d:strong?340:230,strong,dir:w.side,c:k.c});
 g.fin=!draw&&strong&&D.finish(g,k.raw,w.pid,pos(g,w),{x:P.x,y,sz:P.sz},w.side)?1:0;if(g.fin){l.hold=k.raw.sig?1050:620;g.slow=140;}
 if(!g.vs){if(draw)return;if(g.res>0){g.wins++;const fast=g.ft<6000,pt=100+10*Math.min(20,g.lv)+(fast?30:0)+20*g.just0;g.score+=pt;g._pt=pt;g._fast=fast;g.lv++;g.combo=g.wins;}else{g.lives--;}}
 else if(!draw){if(g.res>0){g.wins++;g.score=g.wins;}else g.fw++;}}
/* ---- 6. 매 프레임 ---- */
function update(g,dt){if(g.stop>0||g.stop>0){
  const frozen=Math.min(dt,g.stop);g.stop-=frozen;dt-=frozen;
  if(!dt)return;
 }
 for(let left=dt;left>0;){const d=Math.min(16,left);left-=d;step(g,d);if(g.st!=='run')return;if(g.stop>0){g.stop=Math.max(0,g.stop-left);return;}}
 for(let i=g.sfx.length-1;i>=0;i--)if((g.sfx[i].t+=dt)>g.sfx[i].d)g.sfx.splice(i,1);
 for(const f of [g.me,g.foe]){for(let i=f.ghost.length-1;i>=0;i--)if((f.ghost[i].t+=dt)>170)f.ghost.splice(i,1);}}
function step(g,d){const v=g.vs?D.vs():null;g.pt+=d;if(g.slow>0){g.slow-=d;d*=.22;}
 if(g.vs)netIn(g,v);
 if(g.st!=='run')return;const s=d/1000;
 if(g.ph==='intro'){const nb=newBtn(g),T=introT(g,nb);if(nb){g._opL=g.lv;g._opR=g.rn;}if(g.vs&&!(g.net.pr>=g.rn)&&g.pt<9000){if(g.pt>T-520)g.pt=T-520;}
  if(g.pt>T-420&&!g._go){g._go=1;D.tone(880,.12,'square',.05);}
  if(g.pt>=T){g.ph='fight';g.pt=0;g.ft=0;}return;}
 if(g.ph==='ko'){for(const f of [g.me,g.foe])if(f.act===A.ko&&f.hold>0){f.hold-=d;}else if(f.act===A.ko){f.kvh-=430*s;f.kh=Math.max(0,f.kh+f.kvh*s);if(f.kh<=0&&f.kvh<0){f.kvh=f.kvh<-60?-f.kvh*.35:0;f.kv*=.4;}f.x-=f.side*f.kv*s;f.x=Math.max(2,Math.min(W-2,f.x));f.t+=d;}else{f.t+=d;const M=mv(f);if(M&&f.t>M.su+M.ac+160)set(f,A.win);else if(!M&&f.act!==A.win)set(f,A.win);}
  const wait=g.vs&&g.net.ka===1&&g.pt<2600; // 진 쪽은 친구 화면도 끝났는지 확인하고 넘어가요
  if(g.pt>(g.fin?2700:1650)&&!wait){if(!g.vs&&g.lives<=0||g.vs&&(g.wins>=3||g.fw>=3)){D.over(g);return;}newRound(g);}return;}
 g.ft+=d;if(g.ft>ROUND_SHRINK){if(!g.wall)D.note('경기장이 좁아져요!','#ffd23f');g.wall=Math.min(SHRINK,.01+(g.ft-ROUND_SHRINK)/10000*SHRINK);}
 const m=g.me,f=g.foe;
 if(g._bufT>0){g._bufT-=d;if(!busy(m)&&g._buf){const b=g._buf;g._buf='';doAct(g,m,b);}}else g._buf='';
 if(!busy(m)){const H=D.held(),l=g.in.l||H.l,r=g.in.r||H.r,want=r&&!l?A.fwd:l&&!r?A.back:0;
  if(want!==m.act){set(m,want);D.sendNow(g);}
 }
 if(!g.vs)ai(g,d);
 trail(m);trail(f);moveF(g,m,s);// 상대의 동작 번호는 수신한 값만 사용합니다.
 const seq=f.seq;moveF(g,f,s);if(g.vs)f.seq=seq;
 if(g.vs){judgeNet(g);return;}
 const a=test(g,m,f),b=test(g,f,m);
 if(a===4||b===4){clash(g);return;}
 if(a===1&&b===1){clash(g);return;}
 if(a===1){m.hit=1;ko(g,m,f);return;}if(b===1){f.hit=1;ko(g,f,m);return;}
 if(a>1)blocked(g,m,f,a===3);if(b>1)blocked(g,f,m,b===3);}
function trail(f){if((f.act===A.dashF||f.act===A.dashB)&&f.t-(f._gt||0)>34||f.act!==f._ga){f._ga=f.act;f._gt=f.t;if(f.act===A.dashF||f.act===A.dashB)f.ghost.push({x:f.x,t:0});}}
/* ---- 7. 컴퓨터 상대: 판이 갈수록 빨라지고 잘 막아요 ---- */
/* 같은 공격을 세 번 이어서 하면 상대가 알아채고, 딱 막은 다음 되받아쳐요. 방어나 쏙·휙을 섞거나 다른 공격을 쓰면 풀려요 */
const RD={n:3,gap:2600,p:.9,lv:2};
function readHabit(g,d,m,M){const H=g.hb||(g.hb={k:0,n:0,t:0,q:-1}),B=g.ai;H.t+=d;if(m.seq===H.q)return;
 if(m.act===A.guard||m.act===A.dashF||m.act===A.dashB){H.q=m.seq;H.n=0;return;}
 if(!M)return;H.q=m.seq;H.n=H.k===m.act&&H.t<RD.gap?H.n+1:1;H.k=m.act;H.t=0;
 B.read=g.lv>=RD.lv&&H.n>=RD.n&&Math.random()<RD.p?1:0;
 if(B.read){const P=pos(g,g.foe);D.pop(g,P.x,P.y-P.sz-6,'또 그 공격이지?','#ffe27a',9.5);}}
function counter(g,f,m,M,dd){const B=g.ai;
 if(M&&phase(m,M)<2){if(busy(f))return true; // 내 공격이 닿기 바로 앞에 막아요
  if(dd>M.r+M.lunge+4){if(f.act!==0)set(f,0);return true;}
  if(m.t>=M.su-55)doAct(g,f,'g');else if(f.act!==0)set(f,0);return true;}
 if(M||m.act===A.stun||m.act===A.dizzy){if(busy(f))return true; // 굳은 틈에 다가가서 되받아쳐요
  if(dd<=Q.r+Q.lunge-3){doAct(g,f,'q');B.read=0;}else if(f.dcd<=0)doAct(g,f,'df');else if(f.act!==A.fwd)set(f,A.fwd);return true;}
 B.read=0;return false;}
function ai(g,d){const f=g.foe,m=g.me,L=g.lv,B=g.ai,R=Math.random,dd=dist(g);
 const pBlock=Math.min(.92,.26+L*.045+(B.hab||0)*(L<2?.04+L*.04:.13)),react=Math.max(130,330-L*16),think=Math.max(150,640-L*38),aggr=Math.min(.9,.06+L*.065);
 B.hab=Math.max(0,(B.hab||0)-d/1500);const M=mv(m);
 readHabit(g,d,m,M);if(B.read&&counter(g,f,m,M,dd))return;
 if(M&&B.seen!==m.seq){B.seen=m.seq;B.rx=0;B.hab=Math.min(5,(B.hab||0)+(dd>M.r+10?1.2:.7));B.will=R()<pBlock?(R()<.3?2:1):0;} // 내 공격을 보고 반응해요
 if(M&&!busy(f)&&B.will&&m.t>=Math.max(M.su-GUARD+60,react*(M===Q?.34:1))&&phase(m,M)<2&&dd<M.r+M.lunge+6){
  const evade=B.will===2&&f.dcd<=0&&dd>M.r-24;
  if(evade&&m.t<M.su-90)return;
  B.will=0;
  if(doAct(g,f,evade?'db':'g')){B.plan=evade?0:3;return;}
 }
 if(busy(f))return;
 if(B.plan===3){B.plan=0;B.n=60+R()*think*.4;
  if(m.act===A.stun&&dd<Q.r+Q.lunge&&R()<.48+L*.05){doAct(g,f,'q');return;}
 }
 // 빈틈 노리기: 공격이 끝나고 굳어 있거나 어지러울 때
 if((m.act===A.dizzy||m.act===A.stun||M&&phase(m,M)===2)&&!B.pn&&R()<d/1000*(1.6+L*.9+(B.hab||0))){B.pn=1;if(dd<=Q.r)return void doAct(g,f,'q');if(dd<=S.r&&m.act===A.dizzy)return void doAct(g,f,'s');if(f.dcd<=0&&dd<=Q.r+DF.d&&L>2)return void doAct(g,f,'df');}
 if(!busy(m))B.pn=0;
 B.n-=d;if(B.n>0){const w=f.act;if(w===A.fwd&&dd<Q.r-6)set(f,0);return;}
 B.n=think*(.55+R()*.8);const r=R();let w=0;
 if(dd<Q.r+18&&f.gp>1&&R()<Math.min(.8,B.hab*.2+L*.025)&&doAct(g,f,'g')){B.plan=3;return;}
 if(dd>S.r+S.lunge-3)w=r<.72?1:r<.72+.14*aggr?'df':r<.93?0:2;
 else if(dd>Q.r+Q.lunge-3)w=r<.3*aggr?'s':r<.3*aggr+.3?1:r<.3*aggr+.44&&L>1?'df':r<.86?2:0;
 else w=r<.62*aggr+.06?'q':r<.74*aggr+.09?'s':r<.8?2:r<.9?'db':3;
 if(typeof w==='string'){if(!doAct(g,f,w))set(f,A.back);}else if(w===3){if(doAct(g,f,'g'))B.plan=3;else set(f,A.back);}else if(f.act!==w)set(f,w);}
/* ---- 8. 친구와 1:1: 내 캐릭터는 내 화면이 정하고, '맞았는지'도 맞은 쪽 화면이 정해요 (막은 게 억울하지 않게) ----
   보내는 숫자 8개: [내 자리×10, 동작, 동작 시간, 판 번호×10+결과(0 진행 1 내가 짐 2 내가 이김), 동작 번호, 막은 공격 번호×4+(1 막음 2 딱 3 부딪힘), 방어 게이지, 내 포켓몬] */
function pack(g){const f=g.me;if(!f)return[0,0,0,0,0,0,GP,g.pid];return[Math.round(f.x*10),f.act,Math.min(9999,Math.round(f.t)),g.rn*10+g.net.st,f.seq,g.net.bl*4+g.net.bt,Math.max(0,f.gp),g.pid|0];}
function netIn(g,v){if(!v)return;const a=v.gh,N=g.net;
 // 친구가 나갔거나(2초) 소식이 끊기면(8초) 멈춘 상대와 계속 싸우지 않게 여기서 끝내요. 남은 사람이 이겨요
 N.gt=v.gone||D.foeOut()||v.st==='over'&&g.ph!=='ko'?(N.gt||0)+16:0;N.qt=a&&a===N.last?(N.qt||0)+16:0;
 if(N.gt>(v.gone?300:2000)||N.qt>8000){if(v.st!=='over'){D.note('친구가 나갔어요','#ffd23f');v.gone=true;g.wins=Math.max(g.wins,(v.s|0)+1);g.score=g.wins;}D.over(g);return;}
 if(!a||a===N.last)return;N.last=a;const f=g.foe,rn=Math.floor(a[3]/10),st=a[3]%10;if(a[7]&&f.pid!==(a[7]|0)&&D.mon(a[7]|0)){f.pid=a[7]|0;f.k=null;}
 N.pr=rn;N.ps=st;if(rn<g.rn)return;
 if(rn>g.rn){if(g.ph==='fight'&&!N.st){N.st=2;ko(g,g.me,f);}N.ka=0;return;}
 if(st===1){if(N.st===0){N.st=2;ko(g,g.me,f);D.sendNow(g);}else if(N.st===1&&N.ka===1){N.ka=0;g.fw=Math.max(0,g.fw-1);g.res=0;set(f,A.ko);f.kv=85;f.kh=0;f.kvh=110;}return;}
 if(st===2){if(N.st===1)N.ka=0;return;}
 if(g.ph!=='fight'&&g.ph!=='intro')return;
 const px=W-a[0]/10,s=a[4]|0;f.gp=a[6];
 if(s!==f.seq){const was=mv(f);f.act=Math.max(0,Math.min(11,a[1]|0));f.seq=s;f.hit=0;f.t=mv(f)?Math.min(50,a[2]):a[2];f.stT=1200;if(mv(f)){snd(f,f.act===A.strong?1:0);if(f.act===A.strong)name(g,f,skill(f).n);}if(f.act===A.dizzy&&!was){const P=pos(g,f);D.pop(g,P.x,P.y-P.sz-4,'방어가 깨졌어요!','#ffb0a0',9);}if(f.act===A.dashF||f.act===A.dashB){f.x0=f.x;}}
 f.tx=px;const b=a[5],bs=Math.floor(b/4),bt=b%4;
 if(b!==N.pb){N.pb=b;if(bt&&bs===g.me.seq&&mv(g.me)){if(bt===3)clash(g);else blocked(g,g.me,f,bt===2,true);D.sendNow(g);}}}
function judgeNet(g){const m=g.me,f=g.foe,N=g.net;if(f.tx!==undefined){const k=.18;f.x+=(f.tx-f.x)*k;bound(g,f,null);}
 // 친구의 공격이 나에게 닿았는지
 const b=test(g,f,m);if(!b)return;f.hit=1;const s=f.seq;
 if(b===4){N.bl=s;N.bt=3;clash(g);f.seq=s;D.sendNow(g);return;}
 if(b===1){N.st=1;N.ka=1;ko(g,f,m);D.sendNow(g);return;}
 N.bl=s;N.bt=b===3?2:1;blocked(g,f,m,b===3);f.seq=s;D.sendNow(g);}
/* ---- 9. 화면 자리 ---- */
let _L=null;
function geo(){const vw=D.vw(),vh=D.vh(),yo=D.yo(),tch=D.touch(),K=vw+'|'+vh+'|'+yo+'|'+tch;if(_L&&_L.K===K)return _L;const wide=vw>vh*1.15,cs=D.s();
 // 단추: 왼쪽 두 줄(뒤대시·앞대시 / ◀·▶), 오른쪽 두 줄(방어·강한 / 빠른)
 const gap=3,m=wide?8:5,bw=wide?Math.min(52,Math.max(40,vw*.095)):Math.floor((vw-m*2-gap*2-7)/4),bh=wide?Math.min(38,Math.max(29,vh*.145)):Math.min(44,Math.max(34,vh*.12)),dh=wide?bh:Math.round(bh*.86);
 const y2=vh-m-bh-(wide?0:Math.min(14,vh*.03)),y1=y2-gap-dh,rx=vw-m-bw*2-gap;
 const B={db:{x:m,y:y1,w:bw,h:dh},df:{x:m+bw+gap,y:y1,w:bw,h:dh},l:{x:m,y:y2,w:bw,h:bh},r:{x:m+bw+gap,y:y2,w:bw,h:bh},g:{x:rx,y:y1,w:Math.round(bw*.82),h:dh},s:{x:rx+Math.round(bw*.82)+gap,y:y1,w:bw*2-Math.round(bw*.82),h:dh},q:{x:rx,y:y2,w:bw*2+gap,h:bh}};
 const top=yo+30,gy=Math.round(y1-Math.max(10,(y1-top)*.13));
 const rw=vw-14,Z=Math.min(2.25,rw/W),sz=Math.round(Math.min(39*Z,Math.max(22,gy-top-6)));
 return _L={K,vw,vh,yo,wide,B,gy,Z,sz,ox:Math.round((vw-W*Z)/2),top};}
function pos(g,f){const L=geo();return{x:L.ox+f.x*L.Z,y:L.gy,sz:f.sz||L.sz};}
/* ---- 10. 누르기 ---- */
const box=(g,k)=>{const B=geo().B;return k==='g'&&!opened(g,'s')?{x:B.g.x,y:B.g.y,w:B.q.w,h:B.g.h}:B[k];}; // 강한 공격이 열리기 전에는 방어 단추가 그 자리까지 넓어요
function hitBtn(g,x,y){const B=geo().B;let best='',bd=1e9;for(const k in B){if(!opened(g,k))continue;const b=box(g,k),dx=Math.max(b.x-x,0,x-b.x-b.w),dy=Math.max(b.y-y,0,y-b.y-b.h),d=Math.hypot(dx,dy);if(d<6&&d<bd){bd=d;best=k;}}return best;}
function sync(g){const s={};g._ptr.forEach(k=>s[k]=1);const K=g._kb||{};g.in.l=s.l||K.l?1:0;g.in.r=s.r||K.r?1:0;g.in.g=s.g||K.g?1:0;}
function tapDash(g,k){const n=performance.now();if(k==='l'||k==='r'){if(g._tap.d===k&&n-g._tap.t<260){g._tap.d='';act(g,k==='r'?'df':'db');}else{g._tap.d=k;g._tap.t=n;}}}
function press(g,k){g._bt[k]=performance.now();if(k==='l'||k==='r')tapDash(g,k);else if(k!=='g'||!g.in.g)act(g,k);}
function down(g,x,y,id){const k=hitBtn(g,x,y);if(!k)return false;g._ptr.set(id,k);press(g,k);sync(g);return true;}
function move(g,x,y,id){if(!g._ptr.has(id))return;const o=g._ptr.get(id),k=hitBtn(g,x,y);if(k===o||!k)return;if((o==='l'||o==='r')&&(k==='l'||k==='r')){g._ptr.set(id,k);sync(g);}} // 엄지를 뗴지 않고 밀어서 방향을 바꿔요
function up(g,id){g._ptr.delete(id);sync(g);}
function letgo(g){if(!g._ptr)return;g._buf='';g._ptr.clear();g._kb={};sync(g);}
const KEY={ArrowLeft:'l',ArrowRight:'r',ArrowDown:'g',KeyA:'q',KeyS:'s',KeyD:'g',KeyQ:'db',KeyE:'df',KeyJ:'q',KeyK:'s',KeyL:'g',Space:'q'};
function key(g,e){const k=KEY[e.code]||KEY[e.key];if(!k||g.st!=='run')return false;if(!e.repeat){g._kb=g._kb||{};g._kb[k]=1;press(g,k);sync(g);}return true;}
function keyup(g,e){const k=KEY[e.code]||KEY[e.key];if(k&&g._kb&&g._kb[k]){g._kb[k]=0;if(k==='g'){g._kb.g=0;}sync(g);}}
/* ---- 11. 도트 그리기 도구 ---- */
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h);};
function blob(g,x,y,r,c){if(r<.5)return;g.fillStyle=c;const u=r>7?1:.5;for(let j=-r;j<r;j+=u){const h=Math.sqrt(Math.max(0,r*r-(j+u/2)*(j+u/2))),w=Math.round(h*2)/2;if(w>0)g.fillRect(Math.round((x-w)*2)/2,Math.round((y+j)*2)/2,w*2,u);}}
function poly(g,P,c){g.fillStyle=c;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();}
function cres(g,x,y,r,dir,c,w,sq){g.fillStyle=c;const n=Math.ceil(r*1.7);for(let i=-n/2;i<=n/2;i+=.5){const t=i/(n/2),b=Math.sqrt(Math.max(0,1-t*t)),x1=b*r*.62,w1=w*b;if(w1>.2)g.fillRect(x+(dir>0?x1-w1:-x1),y+i*(sq||1),w1,.6*(sq||1)+.1);}}
function star(g,x,y,r,c){R(g,x-r,y-.75,r*2,1.5,c);R(g,x-.75,y-r,1.5,r*2,c);R(g,x-r*.45,y-r*.45,r*.9,r*.9,c);}
function leaf(g,x,y,rot,c,c2,s){g.save();g.translate(x,y);g.rotate(rot);poly(g,[[-4.6*s,0],[-1*s,-2.7*s],[4.6*s,0],[-1*s,2.7*s]],c2);poly(g,[[-3.4*s,0],[-1*s,-1.7*s],[3.2*s,0],[-1*s,1.7*s]],c);R(g,-3*s,-.25*s,6*s,.5*s,c2);g.restore();}
const FI=['.1111.','122221','122221','133331','133331','.1111.'];
function fist(g,x,y,dir,c,c2,s){FI.forEach((r,j)=>{for(let i=0;i<6;i++)if(r[i]!=='.'){g.fillStyle=r[i]==='1'?'#4a1c12':r[i]==='2'?c:c2;g.fillRect(x+(dir>0?i-3:2-i)*s,y+(j-3)*s,s,s);}});}
const HT=['.11.11.','1111111','1111111','.11111.','..111..','...1...'];
function heart(g,x,y,c,s){HT.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='1'){g.fillStyle=c;g.fillRect(x+(i-3.5)*s,y+(j-3)*s,s,s);}});}
/* ---- 12. 타입마다 다른 기술 그림: x0에서 dir 쪽으로 len만큼 딱 닿는 곳까지 · p 0→1 뻗어 나가요 · a 옅어짐 · z 크기 ---- */
function fx(g,t,x0,y,gy,dir,len,z,p,a,c,c2,ts,low){const X=u=>x0+dir*len*u,e=1-(1-p)*(1-p),n=low?.6:1,ga=g.globalAlpha;g.globalAlpha=ga*a;const sd=(i)=>{const v=Math.sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v);};
 switch(t){
 case 1:{const N=Math.round(9*n);for(let q=0;q<3;q++)for(let i=0;i<N;i++){const u=(i+.6)/N*e,r=(2+u*5.5)*z*(1-q*.3),w=Math.sin(ts/50+i*1.9)*u*4*z;blob(g,X(u)-dir*q*1.2,y+w-q*.6-u*2*z,r,[c2,c,'#fffbe0'][q]);}for(let i=0;i<5*n;i++)R(g,X(sd(i)*e),y-(6+sd(i+9)*9*(.4+p))*z,1.5,1.5,i%2?c:c2);break;}
 case 2:{const h=7*z;for(let q=0;q<3;q++){const w=h*(1-q*.33);g.fillStyle=[c2,c,'#ffffff'][q];for(let i=0;i<len*e;i+=1.5){const u=i/len,k=(.55+u*.55)*w;g.fillRect(Math.round((x0+dir*i-(dir<0?1.5:0))*2)/2,Math.round((y-k+Math.sin(i/5-ts/38)*1.4*z)*2)/2,1.5,k*2);}}for(let i=0;i<9*n;i++){const an=sd(i)*3.1-1.55;blob(g,X(e)+dir*(-2+Math.cos(an)*4*z),y+Math.sin(an)*(6+7*sd(i+3))*z,(1+sd(i+5)*1.3)*z,i%2?c:'#ffffff');}break;}
 case 3:{for(let i=0;i<11*n;i++){const u=(i+.5)/(11*n)*e,w=Math.sin(ts/90+i*2.1)*6*z;leaf(g,X(u),y+w,ts/70+i,c,c2,1.12*z);}for(let i=0;i<3;i++)cres(g,X(e*(.55+i*.2)),y,8*z,dir,i%2?c:'#ffffff',1.3*z);break;}
 case 4:{const s=(ts/45)|0;for(let b=0;b<(low?2:3);b++){const P=[];const N=7;for(let i=0;i<=N;i++)P.push([X(i/N*e),y+(i&&i<N?(sd(i*7+b*31+s*3)-.5)*17*z:(i?(b-1)*5*z:0))]);[[4.5,c2],[2.6,c],[1.1,'#ffffff']].forEach(([w,k])=>{g.strokeStyle=k;g.lineWidth=w*z*(b?.7:1);g.lineJoin='miter';g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();});}star(g,X(e),y,5*z,'#ffffff');break;}
 case 5:{const N=5;for(let i=0;i<N;i++){const u=(i+.7)/N,k=Math.max(0,Math.min(1,(e*1.25-u)*4));if(!k)continue;const h=(9+u*15)*z*k,w=(3+u*2)*z,x=X(u);poly(g,[[x-w,gy],[x+dir*w*.8,gy-h],[x+w,gy]],c2);poly(g,[[x-w*.55,gy],[x+dir*w*.75,gy-h*.93],[x+w*.35,gy]],c);poly(g,[[x-w*.25,gy],[x+dir*w*.7,gy-h*.8],[x,gy]],'#ffffff');}for(let i=0;i<6*n;i++)star(g,X(sd(i)*e),y-sd(i+4)*14*z+4,1.6*z,'#ffffff');break;}
 case 6:{for(let i=0;i<4;i++){const u=Math.min(1,e*(.62+i*.13)),yy=y+(i-1.5)*5.5*z;R(g,X(u)-(dir>0?16*z:0),yy-.7,16*z,1.4,c);fist(g,X(u)-dir*3*z,yy,dir,c,c2,(i===2?1.75:1.35)*z);}break;}
 case 7:{for(let i=0;i<10*n;i++){const u=(i+.6)/(10*n)*e,r=(2+sd(i)*3.4)*z,yy=y+Math.sin(ts/80+i*2.3)*6*z*u;blob(g,X(u),yy,r+.8,c2);blob(g,X(u),yy,r,c);R(g,X(u)-r*.5,yy-r*.55,Math.max(1,r*.4),Math.max(1,r*.4),'#ffffff');}break;}
 case 8:{const N=6;for(let i=0;i<N;i++){const u=(i+.6)/N,k=Math.max(0,Math.min(1,(e*1.3-u)*3.4));if(!k)continue;const h=(5+u*13)*z*k,x=X(u),w=(3.6+u*2)*z;R(g,x-w,gy-h,w*2,h,c2);R(g,x-w+1,gy-h,w*2-2,h*.55,c);R(g,x-w*.5,gy-h-(4+sd(i)*9)*z*k,2.4*z,2.4*z,i%2?c:c2);R(g,x+w*.3,gy-h-(2+sd(i+4)*13)*z*k,1.7*z,1.7*z,c2);}break;}
 case 9:{for(let i=0;i<4;i++){const u=e*(.34+i*.22);cres(g,X(u)+dir,y+(i%2?2:-2)*z,(8+i*2.3)*z,dir,c2,3*z);cres(g,X(u),y+(i%2?2:-2)*z,(8+i*2.3)*z,dir,'#ffffff',1.7*z);}for(let i=0;i<4;i++)R(g,X(e*sd(i))-6,y+(sd(i+6)-.5)*20*z,12*z,1,c);break;}
 case 10:{for(let i=0;i<5;i++){const u=e*(i+1)/5,r=(4+u*8)*z;for(let q=0;q<2;q++){g.strokeStyle=q?'#ffffff':i%2?c:c2;g.lineWidth=(q?.8:2.4)*z;g.beginPath();g.ellipse(X(u),y,r*.42,r*(1+.08*Math.sin(ts/50+i)),0,0,6.283);g.stroke();}}blob(g,X(e),y,4*z,c);blob(g,X(e),y,2.2*z,'#ffffff');break;}
 case 11:{for(let i=0;i<14*n;i++){const u=e*(.15+.85*((i*.618)%1)),yy=y+Math.sin(ts/60+i*1.7)*8*z*(.4+u);const x=X(u);const w=(((ts/40)|0)+i)%2;R(g,x-2.6*z,yy-(w?4:2.6)*z,2.4*z,(w?3.2:1.8)*z,'#ffffff');R(g,x+.4*z,yy-(w?4:2.6)*z,2.4*z,(w?3.2:1.8)*z,'#ffffff');blob(g,x,yy,2.4*z,'#3a4208');blob(g,x,yy,1.7*z,i%2?c:c2);}break;}
 case 12:{for(let i=0;i<5;i++){const u=.2+i*.2,k=Math.max(0,Math.min(1,(e*1.5-u*.55)*1.7)),r=(3.6+sd(i+2)*2.6)*z,yy=gy-r-(1-k)*46*z;if(k<=0)continue;const x=X(u);poly(g,[[x-r,yy],[x-r*.5,yy-r],[x+r*.7,yy-r*.8],[x+r,yy+r*.3],[x+r*.4,yy+r],[x-r*.7,yy+r*.8]],c2);poly(g,[[x-r*.6,yy-.4],[x-r*.3,yy-r*.7],[x+r*.45,yy-r*.55],[x+r*.3,yy]],c);if(k>=1){R(g,x-r-3,gy-1.5,2,1.5,c);R(g,x+r+1,gy-2.5,2,2,c);}}break;}
 case 13:{for(let i=0;i<7*n;i++){const u=e*(1-(i+1)*.11);if(u>0)blob(g,X(u),y+Math.sin(ts/60+i)*2.5*z,(6.6-i*.75)*z,i%2?c2:c);}const r=7.6*z;blob(g,X(e)-dir*3*z,y,r+1.5,c);blob(g,X(e)-dir*3*z,y,r,c2);blob(g,X(e)-dir*3*z-r*.25,y-r*.25,r*.45,c);R(g,X(e)-dir*3*z-r*.45,y-r*.5,2*z,2*z,'#ffffff');break;}
 case 14:{for(let q=0;q<2;q++)for(let i=0;i<len*e;i+=2.4){const u=i/len,w=Math.sin(i/7-ts/55+q*3.14)*(2+u*7)*z;blob(g,x0+dir*i,y+w,(1.7+u*2)*z,q?c2:c);}for(let i=0;i<len*e;i+=2)R(g,x0+dir*i-1,y-1.2*z,2,2.4*z,'#ffffff');blob(g,X(e),y,5*z,c);blob(g,X(e),y,2.8*z,'#ffffff');break;}
 case 15:{for(let i=0;i<3;i++){const yy=y+(i-1)*7*z,x1=X(.25+e*.05),x2=X(.3+.7*e),h=2.6*z;poly(g,[[x1,yy-6*z],[(x1+x2)/2,yy-h-1],[x2,yy+5*z],[(x1+x2)/2,yy+h]],c2);poly(g,[[x1,yy-6*z],[(x1+x2)/2,yy-h*.35-1],[x2,yy+5*z],[(x1+x2)/2,yy+h*.35-1]],c);}break;}
 case 16:{cres(g,X(e)-dir*8*z,y,18*z,dir,c2,8*z);cres(g,X(e)-dir*8*z,y,17*z,dir,c,4.4*z);cres(g,X(e)-dir*8*z,y,16.5*z,dir,'#ffffff',1.6*z);R(g,Math.min(x0,X(e*.8)),y-.8,len*e*.8,1.6,'#ffffff');star(g,X(e)-dir*2,y-8*z,4*z,'#ffffff');break;}
 case 17:{for(let i=0;i<10*n;i++){const u=(i+.6)/(10*n)*e,yy=y+Math.sin(ts/100+i*1.8)*8*z*(.3+u);if(i%3===0)heart(g,X(u),yy,i%2?c2:c,1.15*z);else star(g,X(u),yy,(2.4+sd(i)*2)*z,i%2?c:'#ffffff');}blob(g,X(e),y,5.5*z,c);blob(g,X(e),y,3*z,'#ffffff');break;}
 default:{for(let i=0;i<4;i++)R(g,Math.min(x0,X(e*.8)),y+(i-1.5)*6*z,len*e*.75,1.2,i%2?c:c2);star(g,X(e)-dir*3,y,10*z,c2);star(g,X(e)-dir*3,y,7*z,c);blob(g,X(e)-dir*3,y,3*z,'#ffffff');}}
 g.globalAlpha=ga;}
/* 달빛 연무장. 고정 풍경은 해상도별로 한 번만 그립니다. */
function dojo(x,L){
 const {vw:w,vh:h,gy:y,Z}=L,H=y*.72;
 let seed=271;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 function wash(top,end,...colors){
  const a=x.createLinearGradient(0,top,0,end);
  colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));
  x.fillStyle=a;x.fillRect(0,top,w,end-top);
 }
 function glow(cx,cy,r,c){
  const k=x.createRadialGradient(cx,cy,0,cx,cy,r);
  k.addColorStop(0,c);k.addColorStop(1,'rgba(255,172,80,0)');
  x.fillStyle=k;x.fillRect(cx-r,cy-r,r*2,r*2);
 }
 wash(0,H,'#101632','#2c3970','#795787','#fa9980');
 const mx=w*.65,my=H*.61,r=Math.min(w*.065,H*.155);
 for(let i=0;i<90;i++)R(x,rnd()*w,rnd()*H,.7,.7,'#f6e4d9aa');
 glow(mx,my,4*r,'#f8a28280');blob(x,mx,my,r,'#fff5cc');
 for(let i=0;i<28;i++)R(x,rnd()*w,H*(.4+.48*rnd()),w*(.02+.13*rnd()),.5+rnd(),'#ffc3aa44');
 for(let j=0;j<3;j++){
  const ridge=[[0,H+1]];
  for(let i=0;i<=90;i++){
   const u=i/90,v=Math.sin(15*u+2*j)*.07+Math.sin(43*u+2*j)*.025;
   ridge.push([u*w,H*(.80+j*.08+v+rnd()*.045-.25*Math.pow(2*u-1,2))]);
  }
  ridge.push([w,H+1]);poly(x,ridge,['#84567b','#50406b','#282c50'][j]);
 }
 const px=w*.26;
 for(let j=0;j<4;j++){
  const v=H*(.96-j*.078),a=H*(.105-.014*j);
  R(x,px-a*.48,v-.08*H,a*.96,.11*H,'#1b2343');
  for(let i=-1;i<=1;i++)R(x,px+i*a*.27,v-H*.04,1.3,H*.025,'#ffb276');
  poly(x,[[px-a,v-.08*H],[px-a*.66,v-.066*H],[px,v-.129*H],[px+a*.66,v-.066*H],[px+a,v-.08*H],[px+a*.65,v-.044*H],[px-a*.65,v-.044*H]],'#151c39');
 }
 R(x,px-.6,H*.52,1.2,H*.17,'#141a37');
 wash(H,y,'#ac6378','#454470','#172743');
 glow(mx,H+3,r*2,'#ffc08055');
 for(let i=0;i<170;i++){
  const t=rnd(),lit=i%3===0;
  R(x,lit?mx+(rnd()-.5)*r*(1+t*3):rnd()*w,H+(y-H)*t,rnd()*r+.5,.65,lit?'#ffcc9766':'#ffbdb42b');
 }
 for(const s of [-1,1]){
  x.save();x.translate(s<0?w:0,0);x.scale(s,1);
  const a=Math.min(H*.25,w*.10);
  poly(x,[[0,H],[0,H*.24],[a*1.8,H*.15],[a*1.9,H*.21],[a*.47,H*.34],[a*.22,H]],'#171830');
  for(let i=0;i<68;i++){
   const u=rnd()*a*2.6,v=H*.18+rnd()*a*.7-u*.14;
   blob(x,u,v,a*(.08+rnd()*.21),['#211937','#511f48','#913655','#bd4659'][i%4]);
  }
  // 가지 아래의 꽃잎과 등불 술
  for(let i=0;i<190;i++){
   const u=rnd()*a*2.65,v=H*.21+a*(.22+rnd()*.48)-u*.14+Math.sin(u/a*6)*a*.08;
   R(x,u,v,1+rnd()*1.6,1+rnd(),['#ec7376','#fca587','#b13154','#762147'][i%4]);
  }
  for(let i=0;i<2;i++){
   const u=a*(.65+i*.9),v=H*(.54-i*.14),b=a*.17;
   R(x,u-.4,H*.24,.8,v-H*.24,'#361f38');glow(u,v,b*3.5,'#ff8a3f99');
   R(x,u-b,v-b*1.35,b*2,b*2.7,'#461c31');
   R(x,u-b,v-b,b*2,b*2,'#ff6336');R(x,u-b*.63,v-b,b*1.26,b*2,'#ffd087');
   R(x,u-.6,v+b,1.2,b*1.9,'#dd5136');
   for(let j=-1;j<=1;j++)R(x,u-b,v+j*b*.58,b*2,.5,'#c94a3477');
   R(x,u-1,v+b*2.5,2,b*.9,'#ff7746');
  }
  x.restore();
 }
 const lip=y+Math.max(9,12*Z);
 wash(y-5,h,'#583446','#221e36','#101429');
 wash(y-5,lip,'#ffb367','#a95c4c','#73374a');
 for(let i=0;i<4;i++){
  const v=y-5+(lip-y+5)*i/4;
  R(x,0,v,w,.8,'#552437');R(x,0,v+.9,w,.6,'#ffc58099');
  for(let j=-7;j<8;j++)R(x,w/2+(j+(i%2)*.5)*28*Z,v,.8,(lip-y+5)/4,'#5c2b39');
 }
 R(x,0,lip,w,2,'#ffac60');R(x,0,lip+2,w,3,'#3b1e34');
 for(let j=-6;j<=6;j++){
  const u=w/2+j*W*Z/12;
  R(x,u-.6,y+3,1.2,j%3?2:4,'#ffda93');
  R(x,u-2,lip+5,4,8,'#26192a');R(x,u-1,lip+6,2,2,'#e78d57');
 }
}
function stage(g,G,L,ts){
 const {vw,vh,gy,ox,Z}=L;
 g.drawImage(D.cache('du_moon_'+L.K,vw,vh,x=>dojo(x,L)),0,0,vw,vh);
 if(!D.low())for(let i=0;i<16;i++){
  const u=(i*73+ts*.013)%vw,v=(i*51+ts*(.007+i%4*.002))%gy;
  leaf(g,u+Math.sin(v*.11)*4,v,ts*.003+i,'#ffb6a3','#ce5365',.33*Z);
 }
 for(const s of [-1,1]){
  const u=ox+(s===1?G.wall:W-G.wall)*Z;
  if(G.wall)R(g,s===1?0:u,gy-34*Z,s===1?u:vw-u,45*Z,'#fc474132');
  R(g,u-1,gy-20*Z,2,25*Z,'#422039');
  R(g,u-.5,gy-19*Z,1,23*Z,G.wall?'#ff6445':'#f6b36d');
  blob(g,u,gy-20*Z,2.4,G.wall?'#ff6b49':'#ffdb89');
 }
}
/* ---- 14. 포켓몬 한 마리 ---- */
function fighter(g,G,f,L,ts){const P=pos(G,f),z=P.sz,M=mv(f),dir=f.side;let x=P.x,y=P.y,rot=0,sy=1,al=1;
 for(const h of f.ghost){g.globalAlpha=.38*(1-h.t/170);D.pet(g,f.pid,L.ox+h.x*L.Z,y,z,dir>0,1);}g.globalAlpha=1;
 if(f.act===A.fwd||f.act===A.back){y-=Math.abs(Math.sin(f.t/95))*3*L.Z;rot=dir*(f.act===A.fwd?.05:-.05);}
 else if(f.act===A.dashF||f.act===A.dashB){rot=dir*(f.act===A.dashF?.2:-.16);sy=.94;}
else if(M){
  const heavy=M===S,t=f.t,wind=smooth(t/(M.su*.72)),drive=smooth((t-M.su*.72)/(M.su*.28)),
   recoil=smooth((t-M.su-M.ac*.47)/(M.rc*.66)),load=wind-drive,push=drive-recoil;
  x+=dir*((heavy?4:3)*push-(heavy?6:3)*load)*L.Z;
  y-=L.Z*(heavy?6:2)*Math.sin(Math.PI*drive);
  rot=dir*((heavy?.34:.23)*push-(heavy?.23:.12)*load);
  sy=1-(heavy?.19:.10)*load+.055*push;
  if(drive>0&&push>.1&&!D.low()){
   for(let j=3;j>0;j--){
    g.save();g.translate(x-dir*j*L.Z*(heavy?5:3)*drive,y+j*L.Z*.5);
    g.rotate(rot*.8);g.globalAlpha=(4-j)*.07*push;
    D.pet(g,f.pid,0,0,z,dir>0,sy);g.restore();
   }
  }
 }
 else if(f.act===A.guard){sy=.93;x-=dir*2*L.Z;}
 else if(f.act===A.stun){rot=-dir*.15;x+=Math.sin(f.t/22)*1.2;}
 else if(f.act===A.dizzy){rot=Math.sin(ts/130)*.09;}
 else if(f.act===A.ko&&f.hold>0){rot=-dir*.12;x+=Math.sin(ts/18)*1.6;al=(ts/45|0)%2?.7:1;}
 else if(f.act===A.ko){y-=f.kh*L.Z*.5;rot=-dir*Math.min(1.45,f.t/200);al=f.t<120&&((ts/30|0)%2)?.45:1;}
 else if(f.act===A.win){y-=Math.abs(Math.sin(f.t/150))*8*L.Z;}
 else sy=1+Math.sin(ts/260+(dir>0?0:2))*.018;
 g.fillStyle='rgba(50,24,10,.28)';g.beginPath();g.ellipse(P.x,P.y+1,z*.32,3*L.Z,0,0,6.283);g.fill();
 g.globalAlpha=al;g.save();if(f.act===A.ko&&!(f.hold>0)){g.translate(x,y-z*.32);g.rotate(rot);D.pet(g,f.pid,0,z*.36,z,dir>0,1);}else{g.translate(x,y);g.rotate(rot);D.pet(g,f.pid,0,0,z,dir>0,sy);}g.restore();g.globalAlpha=1;
 if(f.act===A.dizzy)for(let i=0;i<3;i++){const an=ts/210+i*2.09;star(g,P.x+Math.cos(an)*z*.3,P.y-z*.92+Math.sin(an)*3,2.2*L.Z,i%2?'#ffe27a':'#ffffff');}
 if(f.act===A.dashB&&f.t>=30&&f.t<125){
  for(let j=0;j<4;j++){
   const h=P.y-z*(.2+j*.18),u=P.x+dir*z*(.45+j%2*.16);
   poly(g,[[u,h],[u+dir*z*.6,h-1],[u,h-1.6]],'#92f8ff');
  }
 }
 if(f.act===A.guard){const u=f.t<JUST,cx=P.x+dir*z*.4,cy=P.y-z*.45;g.globalAlpha=.32;g.fillStyle=u?'#ffe9a0':'#7fd0ff';g.beginPath();g.ellipse(cx,cy,z*.17,z*.5,0,0,6.283);g.fill();g.globalAlpha=1;cres(g,cx-dir*z*.1,cy,z*.56,dir,u?'#ffc83a':'#3f9be8',2.8*L.Z,1);cres(g,cx-dir*z*.1,cy,z*.55,dir,'#ffffff',1.1*L.Z,1);}
 if(M===S&&phase(f,M)===0){const k=skill(f),p=f.t/M.su,cx=P.x+dir*z*.34,cy=P.y-z*.45;for(let i=0;i<(D.low()?4:7);i++){const an=i*.9+ts/160,r=(1-((p*1.6+i*.14)%1))*15*L.Z;R(g,cx+Math.cos(an)*r-1,cy+Math.sin(an)*r-1,2,2,i%2?k.c:k.c2);}blob(g,cx,cy,(1+p*3.4)*L.Z,k.c2);blob(g,cx,cy,(.5+p*2.1)*L.Z,k.c);} // 기를 모으는 게 보여서 막거나 피할 수 있어요
}
function attackFx(g,G,f,L,ts){
 const M=mv(f);if(!M)return;
 const heavy=M===S,el=f.t-M.su,pre=heavy?108:46,life=M.ac+(heavy?155:90);
 if(el< -pre||el>life)return;
 const k=skill(f),P=pos(G,f),z=L.Z,dir=f.side;
 const launch=smooth(1+el/pre),fade=1-smooth((el-M.ac*.5)/(life-M.ac*.5));
 const len=(M.r-BODY*.38)*z,y=P.y-P.sz*.43;
 g.save();g.translate(P.x,y);g.scale(dir,1);
 // 흰 날과 타입 색 궤적의 끝을 실제 타격 거리와 맞춥니다.
 function blade(h,thick,offset,color){
  const r=len*launch,b=offset*z,v=h*z;
  g.fillStyle=color;g.beginPath();g.moveTo(-3*z,b-v);
  g.bezierCurveTo(r*.6,b-v*.88,r,b-v*.44,r,b);
  g.quadraticCurveTo(r,b+v*.55,6*z,b+v*.72);
  g.quadraticCurveTo(r-thick*z,b+v*.32,r-thick*z,b);
  g.quadraticCurveTo(r-thick*z,b-v*.48,-3*z,b-v);g.fill();
 }
 g.globalAlpha=fade*launch;
 if(heavy){
  g.rotate((launch-1)*1.1+clamp(el/life)*.24);
  blade(33,9,0,k.c2);blade(32,6,0,k.c);blade(30,2.4,0,'#fffbea');
 }else{
  g.rotate(-.24+(1-launch)*.65);
  for(let i=-1;i<=1;i++){
   blade(10,3,i*5,k.c2);blade(9,1.5,i*5,'#fff9e6');
  }
 }
 g.restore();
 if(el>=0){
  if(heavy)fx(g,k.t,P.x+dir*8*z,y,P.y,dir,len-8*z,z*.85,1,fade*.82,k.c,k.c2,ts,D.low());
  const t=clamp(el/life);
  for(let j=0;j<(D.low()?3:9);j++){
   const u=(j*.618)%1,h=(u-.5)*z*(heavy?40:20),dx=len*(.32+.64*u);
   g.globalAlpha=fade*(1-t);
   const x=P.x+dir*dx;
   poly(g,[[x,y+h],[x-dir*(8+14*t)*z,y+h-h*.23],[x,y+h+1.2*z]],j%2?k.c:'#fff5d8');
  }
  g.globalAlpha=1;
 }
}
function impact(g,e,L){
 const p=clamp(e.t/e.d),z=L.Z*(e.strong?1.32:1);
 g.save();g.translate(e.x,e.y);g.scale(e.dir*z,z);g.globalAlpha=1-p;
 const n=D.low()?6:16;
 for(let j=0;j<n;j++){
  const a=6.283*j/n+.23,d=(j%3===0?36:19)*(1+p*.75),b=p*p*d*.9;
  g.save();g.rotate(a);
  poly(g,[[b,0],[b+3,-1.6],[d,0],[b+3,1.6]],j%2?e.c:'#fff1a3');g.restore();
 }
 star(g,0,0,16*(1-p),'#fff');blob(g,0,0,7*(1-p),'#fffce2');g.restore();
}
/* ---- 15. 전체 그리기 ---- */
function guardShield(g,x,y,filled,last){
 const rim=filled?(last?'#ffe3ac':'#d4f6ff'):'#9d8580';
 const face=filled?(last?'#ff8154':'#56bbff'):'#352934';
 const shade=filled?(last?'#c84632':'#216cc4'):'#352934';
 g.save();
 g.translate(x,y);
 poly(g,[[0,1],[4,0],[8,1],[8,4],[7,6],[4,8],[1,6],[0,4]],rim);
 poly(g,[[1,2],[4,1],[7,2],[7,4],[6,5.5],[4,7],[2,5.5],[1,4]],face);
 if(filled){
  poly(g,[[4,1],[7,2],[7,4],[6,5.5],[4,7]],shade);
  R(g,2,2,1,2,'#ffffff');
 }
 g.restore();
}
function plate(g,G,f,x,y,w,right,L,tx){const F=D.F(),own=f===G.me,nm=G.vs?own?D.me():D.foe():D.mon(f.pid)||'상대',c=own?'#6fc3ff':'#ff9a7a';if(F)F.plate(g,x,y,w,21,c,{bg:'#33201c'});else R(g,x,y,w,21,'#33201c');
 tx(nm,right?x+w-5:x+5,y+7.2,8,'#ffffff',right?'right':'left',1);
 for(let i=0;i<GP;i++){
  const px=right?x+w-13-i*10:x+5+i*10;
  guardShield(g,px,y+11,i<f.gp,f.gp===1);
 }
 if(G.vs){const n=own?G.wins:G.fw;for(let i=0;i<3;i++){const px=right?x+5+i*8:x+w-5-(i+1)*8+1;blob(g,px+3,y+7,3.2,'#1a0f0d');blob(g,px+3,y+7,2.4,i<n?'#ffd23f':'#5a4640');}}}
function draw(g,G,tx,vw,vh,yo,ts){const L=geo(),F=D.F();
 stage(g,G,L,ts);const m=G.me,f=G.foe,pw=L.wide?Math.min(120,vw*.27):Math.floor((vw-16)/2),py=yo+3;
 const kf=G.ph==='ko'&&f.act===A.ko;
 if(!G.vs||f.pid){if(kf){fighter(g,G,f,L,ts);fighter(g,G,m,L,ts);}else{fighter(g,G,m,L,ts);fighter(g,G,f,L,ts);}}else fighter(g,G,m,L,ts);
 attackFx(g,G,m,L,ts);if(f.pid)attackFx(g,G,f,L,ts);
for(const e of G.sfx){
  if(e.k==='imp')impact(g,e,L);
  if(e.k==='guard'){
   const p=clamp(e.t/e.d),P=pos(G,e.f),x=P.x+e.f.side*P.sz*.42,y=P.y-P.sz*.48;
   g.save();g.globalAlpha=1-p;
   const r=(e.just?24:15)*L.Z*(.58+p);
   g.strokeStyle=e.just?'#ffe07b':'#8ff6ff';g.lineWidth=1.7*L.Z*(1-p);
   g.beginPath();
   for(let i=0;i<=6;i++){
    const a=i*Math.PI/3+p*.36;
    g.lineTo(x+Math.cos(a)*r*.62,y+Math.sin(a)*r);
   }
   g.stroke();star(g,x,y,(1-p)*r*.8,'#fffbe7');g.restore();
  }
 }
 plate(g,G,m,L.wide?Math.max(6,vw/2-pw-6):5,py,pw,false,L,tx);if(f.pid)plate(g,G,f,L.wide?Math.min(vw-pw-6,vw/2+6):vw-pw-5,py,pw,true,L,tx);
 // 판 시작·끝 글자 (놀 때는 아무것도 안 떠요)
 const cy=Math.round(L.gy-L.sz-(L.wide?14:26)),big=(t,s,sub)=>{if(F)F.txt(g,t,vw/2,cy,L.wide?21:19,s,{t:ts});else tx(t,vw/2,cy,16,'#fff');if(sub)tx(sub,vw/2,cy+(L.wide?17:16),9,'#ffffff','center',1);};
 if(G.st==='run'&&G.ph==='intro'){const nb=newBtn(G),T=introT(G,nb);if(G.pt>T-420)big('시작!','gold');else if(nb&&G.pt>760)big('새 단추: '+NEWB[nb][0],'orange',NEWB[nb][1]);else big(G.vs?(G.net.pr>=G.rn||G.pt<900?G.rn+'번째 판':'친구를 기다려요'):G.rn+'번째 상대','white',!G.vs&&f.pid?(D.mon(f.pid)||'')+' · '+skill(f).n:'');}
 if(G.ph==='ko'&&G.pt>(G.fin?1250:330))big(G.res>0?'한 방에 승리!':G.res<0?'쓰러졌어요…':'둘 다 쓰러졌어요!',G.res>0?'gold':G.res<0?'blue':'orange',!G.vs&&G.res>0?'+'+(G._pt||0)+(G._fast?' 빠른 승리!':''):G.res===0?'이 판은 다시 해요':'');
 buttons(g,G,L,tx,ts);}
function buttons(g,G,L,tx,ts){if(G.st!=='run'&&G.st!=='count')return;const F=D.F(),B=L.B,n=performance.now(),tch=D.touch(),on=k=>{if(G._kb&&G._kb[k])return true;let h=false;G._ptr.forEach(v=>{if(v===k)h=true;});return h||n-(G._bt[k]||-999)<110;},m=G.me,cd=m&&m.dcd>0;
 const key=k=>tch?'':({l:'←',r:'→',db:'Q',df:'E',g:'D',s:'S',q:'A'})[k];
 const nw=G.vs||G.ph==='ko'?'':newBtn(G),b=(k,o)=>{if(!opened(G,k))return;const q=box(G,k);o.dn=k==='g'?m.act===A.guard:on(k);const kk=key(k);if(!F){R(g,q.x,q.y,q.w,q.h,'#7a4a30');tx(o.t||'',q.x+q.w/2,q.y+q.h/2,9,'#fff');return;}if(kk&&k!=='l'&&k!=='r')o.sub=kk;F.btn(g,q.x,q.y,q.w,q.h,o);
  if(k===nw&&(G.ph==='intro'||G.ft<4000)){const u=.5+.5*Math.sin(ts/130);g.save();g.globalAlpha=.45+.55*u;g.strokeStyle='#fff3a0';g.lineWidth=2.4;g.strokeRect(q.x-2-u*1.5,q.y-2-u*1.5,q.w+4+u*3,q.h+4+u*3);g.restore();}};
 const s=L.wide?10.5:9.5;b('db',{c:cd?'off':'aqua',t:'뒤로 쏙',sz:s});b('df',{c:cd?'off':'aqua',t:'앞으로 휙',sz:s-(L.wide?0:1.5)});b('l',{c:'navy',dir:3});b('r',{c:'navy',dir:1});b('g',{c:m.gcd>0&&m.act!==A.guard?'off':'blue',t:'방어',sz:s+1});b('s',{c:'orange',t:'강한 공격',sz:s-(L.wide?0:.7)});b('q',{c:'pink',t:'빠른 공격',sz:s+2});
 for(const k of ['g','db','df']){
  if(!opened(G,k))continue;
  const btn=box(G,k),block=k==='g',active=block&&m.act===A.guard;
  const p=active?1-m.t/GUARD:block?1-m.gcd/REARM:1-m.dcd/DCD;
  if(p>=1)continue;
  const x=btn.x+3,y=btn.y+btn.h-4,w=btn.w-6;
  R(g,x,y,w,2,'#14243a');R(g,x,y,w*clamp(p),2,active?'#ffdc71':'#74e7ff');
 }
}
/* 사진·시험용으로 계산 부분도 꺼내 둬요 */
window.ARCDUEL={link:d=>{D=d;_L=null;},init,update,draw,down,move,up,letgo,key,keyup,pack,geo,act,A,Q,S,W,GUARD,JUST,REARM,QN,fx,info:g=>g.lives};
})();
