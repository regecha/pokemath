/* ===== 오락실 미니게임: 포켓몬 한방 승부 (1:1로 마주 보고 싸우는 대전) =====
   한 대만 맞으면 그 판이 끝나요. 빠른 공격(짧지만 빨라요) · 강한 공격(길지만 느려요) · 방어 · 앞대시 · 뒤대시.
   강한 공격은 그 포켓몬이 전투에서 쓰는 기술 이름과 색으로, 빠른 공격은 같은 타입의 짧은 기술로 나가요.
   town-mode.js가 ARCDUEL.link({...})로 그리기·소리 도구를 넘겨줘요. 이 파일은 저장에 손대지 않아요. */
(function(){'use strict';
let D=null;
/* ---- 1. 규칙 숫자 (거리 단위: 경기장 폭 150) ---- */
const W=150,BODY=26,WALK=50,BACK=42;
const Q={su:140,ac:80,rc:300,r:43,lunge:6},S={su:360,ac:110,rc:520,r:70,lunge:3};
const DF={t:150,d:38},DB={t:170,d:36},DCD=460;
const GP=4,JUST=150,ROUND_SHRINK=12000,SHRINK=34;
const A={idle:0,fwd:1,back:2,quick:3,strong:4,guard:5,dashF:6,dashB:7,stun:8,dizzy:9,ko:10,win:11};
const QN=['할퀴기','불꽃엄니','아쿠아테일','덩굴채찍','스파크','얼음엄니','태권당수','독찌르기','진흙뿌리기','쪼기','사념의박치기','벌레먹기','록블라스트','핥기','드래곤크루','물기','메탈크로우','요정의바람'];
/* 혼자 할 때 만나는 상대: 뒤로 갈수록 강한 포켓몬 */
const FOES=[[25,133,1,4,7,39,52,54,152,155,158,252,255,258],[2,5,8,66,92,104,123,127,131,134,135,136,196,197],[3,6,9,59,65,68,76,94,115,130,143,214,212,448],[149,248,373,376,445,658,635,612,706,230],[144,145,146,150,249,250,382,383,384,483,484]];
const other=(me,g)=>me===g.me?g.foe:g.me;
const mkF=(pid,x,side)=>({pid,x,side,act:0,t:0,seq:0,gp:GP,gt:0,dcd:0,hit:0,stT:0,vx:0,k:null,ghost:[],hop:0});
const face=f=>f.side; // 1 오른쪽을 봐요 · -1 왼쪽을 봐요
function skill(f){if(f.k)return f.k;let k=null;try{k=D.skill(f.pid);}catch(e){}k=k||{t:0,n:'몸통 박치기',c:'#ffffff',c2:'#a8a77a'};return f.k={t:k.t|0,n:k.n,c:k.c,c2:k.c2,raw:k};}
function set(f,a,ms){f.act=a;f.t=0;f.seq=(f.seq+1)%100000;f.hit=0;f.stT=ms||0;}
const busy=f=>f.act>=A.quick&&f.act!==A.guard;
const phase=(f,M)=>f.t<M.su?0:f.t<M.su+M.ac?1:2;
const mv=f=>f.act===A.quick?Q:f.act===A.strong?S:null;
/* ---- 2. 판 준비 ---- */
function pickFoe(g){const n=g.lv,ti=Math.min(4,Math.floor(n/3)),L=FOES[ti].filter(i=>i!==g.pid&&i!==g._lp&&D.mon(i));const r=g.rng||Math.random;return g._lp=L[Math.floor(r()*L.length)]||25;}
function init(g){g.lives=3;g.lv=0;g.wins=0;g.fw=0;g.rn=0;g.just=0;g.in={l:0,r:0,g:0};g._tap={d:0,t:0};g._bt={};g._ptr=new Map();g.sfx=[];g.me=null;g.foe=null;g.ph='wait';g.pt=0;g.slow=0;g.net={st:0,pr:0,ps:0,bl:0,bt:0,pb:-1,ka:0};newRound(g);}
function newRound(g){g.rn++;const vs=g.vs;g.me=mkF(g.pid,W/2-54,1);g.foe=mkF(vs?(g.foe?g.foe.pid:0)||D.foePid()||0:pickFoe(g),W/2+54,-1);g.ph='intro';g.pt=0;g.ft=0;g.wall=0;g.res=0;g.slow=0;g.sfx.length=0;g.just0=0;
 g.ai={n:500,rx:0,seen:-1,plan:0,pt:0};g.net.st=0;g.net.bl=0;g.net.bt=0;g.net.ka=0;g._go=0;}
/* ---- 3. 내 조작 ---- */
function canAct(g){return g.st==='run'&&g.ph==='fight'&&g.me;}
function act(g,k){const f=g.me;if(!canAct(g)){return false;}
 if(busy(f)){if(k!=='g'){g._buf=k;g._bufT=170;}return false;} // 조금 일찍 눌러도 이어서 나가요
 return doAct(g,f,k);}
function doAct(g,f,k){
 if(k==='q'){set(f,A.quick);snd(f,0);}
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
 const o=other(f,g);f.t+=s*1000;if(f.dcd>0)f.dcd-=s*1000;
 const gd=f.act===A.guard;
 if(gd){f.gt+=s*1000;if(f.gt>1150){f.gt=0;f.gp--;if(f.gp<=0)brk(g,f);}}else if(f.gp<GP&&f.act!==A.dizzy){f.gt+=s*1000;if(f.gt>1200){f.gt=0;f.gp++;}}
 let dx=0;
 if(f.act===A.fwd)dx=WALK*s;else if(f.act===A.back)dx=-BACK*s;
 else if(f.act===A.dashF||f.act===A.dashB){const M=f.act===A.dashF?DF:DB,p0=Math.min(1,(f.t-s*1000)/M.t),p1=Math.min(1,f.t/M.t),e=p=>1-(1-p)*(1-p);dx=(e(p1)-e(Math.max(0,p0)))*M.d*(f.act===A.dashF?1:-1);if(f.t>=M.t)set(f,0);}
 else if(f.act===A.quick||f.act===A.strong){const M=mv(f);if(f.t<M.su+M.ac&&f.t>M.su*.5)dx=M.lunge*s*1000/(M.su*.5+M.ac);if(f.t>=M.su+M.ac+M.rc)set(f,0);}
 else if(f.act===A.stun||f.act===A.dizzy){if(f.t>=f.stT)set(f,0);}
 if(f.vx){dx+=f.vx*s;f.vx*=Math.max(0,1-9*s);if(Math.abs(f.vx)<2)f.vx=0;}
 f.x+=dx*f.side;bound(g,f,o);}
function bound(g,f,o){const lo=8+g.wall,hi=W-8-g.wall;f.x=Math.max(lo,Math.min(hi,f.x));if(!o)return;
 if(f.side>0&&f.x>o.x-BODY)f.x=Math.max(lo,o.x-BODY);if(f.side<0&&f.x<o.x+BODY)f.x=Math.min(hi,o.x+BODY);}
function brk(g,f){f.gp=0;set(f,A.dizzy,1100);const P=pos(g,f);D.pop(g,P.x,P.y-P.sz-4,'방어가 깨졌어요!','#ffb0a0',9);D.burst(g,P.x+f.side*10,P.y-P.sz*.5,['#9bd8ff','#ffffff'],14,80);D.tone(300,.24,'sawtooth',.045,0,90);if(f===g.me)D.sendNow(g);}
const dist=g=>Math.abs(g.foe.x-g.me.x);
/* 공격이 닿았는지: a가 때리고 b가 맞아요. 돌려주는 값 — 0 안 닿음 · 1 맞음 · 2 막음 · 3 딱 막음 · 4 서로 부딪힘 */
function test(g,a,b){const M=mv(a);if(!M||a.hit||phase(a,M)!==1||dist(g)>M.r)return 0;
 const N=mv(b);if(N&&!b.hit&&phase(b,N)===1&&dist(g)<=N.r)return 4;
 if(b.act===A.guard)return b.t<JUST?3:2;return 1;}
function blocked(g,a,b,just,remote){const M=mv(a)||Q,st=a.act===A.strong,P=pos(g,b),fx=P.x+b.side*P.sz*.42,fy=P.y-P.sz*.5;a.hit=1;
 set(a,A.stun,just?820:st?680:440);a.vx=just?-30:-14;
 if(!remote){if(!just){b.gp-=st?2:1;b.vx=st?-90:-26;if(b.gp<=0)brk(g,b);}else b.gp=Math.min(GP,b.gp+1);}
 g.sfx.push({k:'guard',f:b,t:0,d:240,just});D.ring(g,fx,fy,just?30:20,just?'#ffe27a':'#9bd8ff',260);D.burst(g,fx,fy,just?['#ffe27a','#ffffff']:['#9bd8ff','#ffffff'],just?12:7,70);
 D.pop(g,P.x,P.y-P.sz-4,just?'딱 막았어요!':'막기!',just?'#ffe27a':'#bfe6ff',just?10.5:8.5);
 if(just){D.tone(988,.07,'square',.045);D.tone(1480,.14,'triangle',.05,.05);}else D.tone(520,.08,'square',.04,0,360);
 if(b===g.me&&just&&!g.vs){g.just++;g.just0++;}}
function clash(g){const x=(pos(g,g.me).x+pos(g,g.foe).x)/2,P=pos(g,g.me),y=P.y-P.sz*.5;[g.me,g.foe].forEach(f=>{set(f,A.stun,330);f.vx=-150;});D.ring(g,x,y,26,'#fff3b0',260);D.burst(g,x,y,['#fff3b0','#ffffff'],14,95);D.pop(g,x,y-P.sz*.7,'챙!','#fff3b0',12);D.tone(1240,.08,'square',.05);D.tone(1760,.16,'triangle',.045,.04);g.shake=130;}
/* ---- 5. 판이 끝나는 순간 ---- */
function ko(g,w,l,draw){ // w 이긴 쪽 · l 쓰러진 쪽
 g.ph='ko';g.pt=0;g.res=draw?0:w===g.me?1:-1;g.slow=260;g.shake=220;g._buf='';
 const strong=w.act===A.strong,hitBy=(f,a)=>{set(f,A.ko);f.vx=0;f.hold=0;f.kv=a?125:85;f.kh=0;f.kvh=a?150:110;};
 hitBy(l,strong);if(draw)hitBy(w,strong);g._last=strong?'s':'q';
 const P=pos(g,l),y=P.y-P.sz*.5,k=skill(w);D.ring(g,P.x,y,34,k.c,300);D.burst(g,P.x,y,[k.c,k.c2,'#ffffff'],strong?20:14,strong?125:95);D.hitSnd(k.t,strong);
 g.sfx.push({k:'imp',x:P.x,y,t:0,d:240,c:k.c});
 g.fin=!draw&&strong&&D.finish(g,k.raw,w.pid,pos(g,w),{x:P.x,y,sz:P.sz},w.side)?1:0;if(g.fin){l.hold=k.raw.sig?1050:620;g.slow=140;}
 if(!g.vs){if(draw)return;if(g.res>0){g.wins++;const fast=g.ft<6000,pt=100+10*Math.min(20,g.lv)+(fast?30:0)+20*g.just0;g.score+=pt;g._pt=pt;g._fast=fast;g.lv++;g.combo=g.wins;}else{g.lives--;}}
 else if(!draw){if(g.res>0){g.wins++;g.score=g.wins;}else g.fw++;}}
/* ---- 6. 매 프레임 ---- */
function update(g,dt){for(let left=dt;left>0;){const d=Math.min(16,left);left-=d;step(g,d);if(g.st!=='run')return;}
 for(let i=g.sfx.length-1;i>=0;i--)if((g.sfx[i].t+=dt)>g.sfx[i].d)g.sfx.splice(i,1);
 for(const f of [g.me,g.foe]){for(let i=f.ghost.length-1;i>=0;i--)if((f.ghost[i].t+=dt)>170)f.ghost.splice(i,1);}}
function step(g,d){const v=g.vs?D.vs():null;g.pt+=d;if(g.slow>0){g.slow-=d;d*=.22;}
 if(g.vs)netIn(g,v);
 if(g.st!=='run')return;const s=d/1000;
 if(g.ph==='intro'){const T=g.rn===1?1500:1050;if(g.vs&&!(g.net.pr>=g.rn)&&g.pt<9000){if(g.pt>T-520)g.pt=T-520;}
  if(g.pt>T-420&&!g._go){g._go=1;D.tone(880,.12,'square',.05);}
  if(g.pt>=T){g.ph='fight';g.pt=0;g.ft=0;}return;}
 if(g.ph==='ko'){for(const f of [g.me,g.foe])if(f.act===A.ko&&f.hold>0){f.hold-=d;}else if(f.act===A.ko){f.kvh-=430*s;f.kh=Math.max(0,f.kh+f.kvh*s);if(f.kh<=0&&f.kvh<0){f.kvh=f.kvh<-60?-f.kvh*.35:0;f.kv*=.4;}f.x-=f.side*f.kv*s;f.x=Math.max(2,Math.min(W-2,f.x));f.t+=d;}else{f.t+=d;const M=mv(f);if(M&&f.t>M.su+M.ac+160)set(f,A.win);else if(!M&&f.act!==A.win)set(f,A.win);}
  const wait=g.vs&&g.net.ka===1&&g.pt<2600; // 진 쪽은 친구 화면도 끝났는지 확인하고 넘어가요
  if(g.pt>(g.fin?2700:1650)&&!wait){if(!g.vs&&g.lives<=0||g.vs&&(g.wins>=3||g.fw>=3)){D.over(g);return;}newRound(g);}return;}
 g.ft+=d;if(g.ft>ROUND_SHRINK){if(!g.wall)D.note('경기장이 좁아져요!','#ffd23f');g.wall=Math.min(SHRINK,.01+(g.ft-ROUND_SHRINK)/10000*SHRINK);}
 const m=g.me,f=g.foe;
 if(g._bufT>0){g._bufT-=d;if(!busy(m)&&g._buf){const b=g._buf;g._buf='';doAct(g,m,b);}}else g._buf='';
 if(!busy(m)){const H=D.held(),l=g.in.l||H.l,r=g.in.r||H.r,want=g.in.g?A.guard:r&&!l?A.fwd:l&&!r?A.back:0;if(want!==m.act){if(want===A.guard&&m.gp<=0){}else{set(m,want);if(want===A.guard){m.gt=0;D.tone(440,.05,'triangle',.035);}D.sendNow(g);}}}
 if(!g.vs)ai(g,d);
 trail(m);trail(f);moveF(g,m,s);moveF(g,f,s);
 if(g.vs){judgeNet(g);return;}
 const a=test(g,m,f),b=test(g,f,m);
 if(a===4||b===4){clash(g);return;}
 if(a===1&&b===1){clash(g);return;}
 if(a===1){m.hit=1;ko(g,m,f);return;}if(b===1){f.hit=1;ko(g,f,m);return;}
 if(a>1)blocked(g,m,f,a===3);if(b>1)blocked(g,f,m,b===3);}
function trail(f){if((f.act===A.dashF||f.act===A.dashB)&&f.t-(f._gt||0)>34||f.act!==f._ga){f._ga=f.act;f._gt=f.t;if(f.act===A.dashF||f.act===A.dashB)f.ghost.push({x:f.x,t:0});}}
/* ---- 7. 컴퓨터 상대: 판이 갈수록 빨라지고 잘 막아요 ---- */
function ai(g,d){const f=g.foe,m=g.me,L=g.lv,B=g.ai,R=Math.random,dd=dist(g);
 const pBlock=Math.min(.92,.26+L*.045+(B.hab||0)*.13),react=Math.max(130,330-L*16),think=Math.max(150,640-L*38),aggr=Math.min(.9,.06+L*.065);
 B.hab=Math.max(0,(B.hab||0)-d/1500);const M=mv(m);if(M&&B.seen!==m.seq){B.seen=m.seq;B.rx=0;B.hab=Math.min(5,(B.hab||0)+(dd>M.r+10?1.2:.7));B.will=R()<pBlock?(R()<.3?2:1):0;} // 내 공격을 보고 반응해요
 if(M&&!busy(f)&&B.will&&m.t>=react*(M===Q?.29:1)&&phase(m,M)<2&&dd<M.r+16){if(B.will===2&&f.dcd<=0&&dd>M.r-28){doAct(g,f,'db');B.will=0;}else{if(f.act!==A.guard){set(f,A.guard);f.gt=0;}B.plan=3;B.pt=M.su+M.ac-m.t+60;}return;}
 if(busy(f))return;
 if(B.plan===3){B.pt-=d;if(m.act===A.stun&&dd<=Q.r+2){B.plan=0;if(R()<.45+L*.05){set(f,0);doAct(g,f,'q');return;}}if(B.pt>0)return;B.plan=0;set(f,0);B.n=60+R()*think*.4;}
 // 빈틈 노리기: 공격이 끝나고 굳어 있거나 어지러울 때
 if((m.act===A.dizzy||m.act===A.stun||M&&phase(m,M)===2)&&!B.pn&&R()<d/1000*(1.6+L*.9+(B.hab||0))){B.pn=1;if(dd<=Q.r)return void doAct(g,f,'q');if(dd<=S.r&&m.act===A.dizzy)return void doAct(g,f,'s');if(f.dcd<=0&&dd<=Q.r+DF.d&&L>2)return void doAct(g,f,'df');}
 if(!busy(m))B.pn=0;
 B.n-=d;if(B.n>0){const w=f.act;if(w===A.fwd&&dd<Q.r-6)set(f,0);return;}
 B.n=think*(.55+R()*.8);const r=R();let w=0;
 if(dd<Q.r+18&&f.gp>1&&R()<Math.min(.8,B.hab*.2+L*.025)){set(f,A.guard);f.gt=0;B.plan=3;B.pt=320+R()*300;return;} // 가까이서 마구 누르는 버릇이 보이면 미리 막아요
 if(dd>S.r+4)w=r<.72?1:r<.72+.14*aggr?'df':r<.93?0:2;
 else if(dd>Q.r)w=r<.3*aggr?'s':r<.3*aggr+.3?1:r<.3*aggr+.44&&L>1?'df':r<.86?2:0;
 else w=r<.62*aggr+.06?'q':r<.74*aggr+.09?'s':r<.8?2:r<.9?'db':3;
 if(typeof w==='string'){if(!doAct(g,f,w))set(f,A.back);}else if(w===3){set(f,A.guard);f.gt=0;B.plan=3;B.pt=300+R()*260;}else if(f.act!==w)set(f,w);}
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
 const top=yo+30,gy=wide?Math.round(Math.min(vh*.74,vh-46)):Math.round(y1-Math.max(16,(y1-top)*.17)),rw=wide?Math.min(vw-m*2-bw*4-gap*2-14,vw*.8):vw-14,Z=Math.max(.7,Math.min(2.1,rw/W,(gy-top)/68)),sz=Math.round(50*Z);
 return _L={K,vw,vh,yo,wide,B,gy,Z,sz,ox:Math.round((vw-W*Z)/2),top};}
function pos(g,f){const L=geo();return{x:L.ox+f.x*L.Z,y:L.gy,sz:f.sz||L.sz};}
/* ---- 10. 누르기 ---- */
function hitBtn(x,y){const B=geo().B;let best='',bd=1e9;for(const k in B){const b=B[k],dx=Math.max(b.x-x,0,x-b.x-b.w),dy=Math.max(b.y-y,0,y-b.y-b.h),d=Math.hypot(dx,dy);if(d<6&&d<bd){bd=d;best=k;}}return best;}
function sync(g){const s={};g._ptr.forEach(k=>s[k]=1);const K=g._kb||{};g.in.l=s.l||K.l?1:0;g.in.r=s.r||K.r?1:0;g.in.g=s.g||K.g?1:0;}
function tapDash(g,k){const n=performance.now();if(k==='l'||k==='r'){if(g._tap.d===k&&n-g._tap.t<260){g._tap.d='';act(g,k==='r'?'df':'db');}else{g._tap.d=k;g._tap.t=n;}}}
function press(g,k){g._bt[k]=performance.now();if(k==='l'||k==='r')tapDash(g,k);else if(k!=='g')act(g,k);}
function down(g,x,y,id){const k=hitBtn(x,y);if(!k)return false;g._ptr.set(id,k);press(g,k);sync(g);return true;}
function move(g,x,y,id){if(!g._ptr.has(id))return;const o=g._ptr.get(id),k=hitBtn(x,y);if(k===o||!k)return;if((o==='l'||o==='r')&&(k==='l'||k==='r')){g._ptr.set(id,k);sync(g);}} // 엄지를 뗴지 않고 밀어서 방향을 바꿔요
function up(g,id){g._ptr.delete(id);sync(g);}
function letgo(g){if(!g._ptr)return;g._ptr.clear();g._kb={};sync(g);}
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
/* ---- 13. 경기장: 저녁 하늘 + 산 + 나무 판자 무대 (한 번만 그려 두고 써요) ---- */
function stage(g,G,L,ts){const {vw,vh,gy,ox,Z}=L,rw=W*Z;
 const bg=D.cache('du_bg_'+L.K+(D.ok('j_mtn')?1:0)+(D.ok('j_hill')?1:0)+(D.ok('j_tree1')?1:0),vw,vh,x=>{const s=x.createLinearGradient(0,0,0,gy);s.addColorStop(0,'#5b6fc4');s.addColorStop(.5,'#f0a58c');s.addColorStop(1,'#ffdf9e');x.fillStyle=s;x.fillRect(0,0,vw,gy);
  {const sx=Math.round(vw*.76),sy=Math.round(gy*.42),r=Math.round(Math.min(13,gy*.09));x.globalAlpha=.22;blob(x,sx,sy,r+6,'#fff0c0');x.globalAlpha=.35;blob(x,sx,sy,r+3,'#fff0c0');x.globalAlpha=1;blob(x,sx,sy,r,'#fff3c4');blob(x,sx-r*.2,sy-r*.2,r*.62,'#fffbe6');}
  [[.12,.26,34],[.46,.2,26],[.86,.32,30]].forEach(([a,b,w])=>{x.fillStyle='rgba(255,240,225,.55)';for(let i=0;i<3;i++)x.fillRect(Math.round(vw*a-w/2+i*5),Math.round(gy*b+i*2.5),w-i*10+6,2.5);});
  D.tile(x,'j_mtn',0,gy-52,vw,48,30,.55);D.tile(x,'j_hill',0,gy-28,vw,26,12,.75);
  for(let i=0;i<vw/38+1;i++)D.art(x,'j_tree1',i*38-14+(i%2)*7,gy-30-(i%3)*4,22,30+(i%3)*4,.92);
  // 풀밭과 무대
  const q=x.createLinearGradient(0,gy-2,0,vh);q.addColorStop(0,'#7fae5c');q.addColorStop(.3,'#5d8c4a');q.addColorStop(1,'#33563a');x.fillStyle=q;x.fillRect(0,gy-3,vw,vh-gy+3);
  const x0=Math.max(1,ox-4),w=Math.min(vw-2,rw+8),dp=L.wide?Math.min(26,vh-gy-6):15;R(x,x0-1.5,gy-5,w+3,dp+9,'#3d2415');R(x,x0,gy-4,w,dp,'#d99a5a');R(x,x0,gy-4,w,2,'#f6c98a');for(let i=1;i<dp/6;i++)R(x,x0,gy-4+i*6,w,1,'#b87a42');for(let j=0;j<dp/6;j++)for(let i=0;i<w/30;i++)R(x,x0+((i*30+(j%2?15:4))%w),gy-3+j*6,1,5,'#b87a42');R(x,x0,gy-4+dp,w,6,'#8a5328');R(x,x0,gy-4+dp,w,1,'#a76a38');
  const cx=vw/2,cy=gy-4+dp/2,ry=dp*.36,rx=ry*3;x.globalAlpha=.5;x.strokeStyle='#fff3dc';x.lineWidth=1.4;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.283);x.stroke();x.beginPath();x.moveTo(cx-rx,cy);x.lineTo(cx-rx*.3,cy);x.moveTo(cx+rx*.3,cy);x.lineTo(cx+rx,cy);x.stroke();x.beginPath();x.ellipse(cx,cy,rx*.28,ry*.28,0,0,6.283);x.stroke();x.globalAlpha=1;});
 g.drawImage(bg,0,0,vw,vh);
 // 양 끝 기둥 (시간이 지나면 안쪽으로 좁아져요)
 for(const s of [0,1]){const wx=ox+(s?W-G.wall-1:G.wall+1)*Z-0,h=26*Z;R(g,wx-2.5,gy-h,5,h,'#3d2415');R(g,wx-1.5,gy-h+1,3,h-1,G.wall?'#ff9a5c':'#f2d9a8');R(g,wx-3.5,gy-h-4,7,5,'#3d2415');R(g,wx-2.5,gy-h-3,5,3,G.wall?((ts/160|0)%2?'#ffe27a':'#ff7a5c'):'#ff7a5c');
  if(G.wall>0){g.globalAlpha=.35;g.fillStyle='#ffb36b';if(s)g.fillRect(wx+2,gy-h,Math.max(0,ox+rw-wx),h);else g.fillRect(ox,gy-h,Math.max(0,wx-ox-2),h);g.globalAlpha=1;}}}
/* ---- 14. 포켓몬 한 마리 ---- */
function fighter(g,G,f,L,ts){const P=pos(G,f),z=P.sz,M=mv(f),dir=f.side;let x=P.x,y=P.y,rot=0,sy=1,al=1;
 for(const h of f.ghost){g.globalAlpha=.38*(1-h.t/170);D.pet(g,f.pid,L.ox+h.x*L.Z,y,z,dir>0,1);}g.globalAlpha=1;
 if(f.act===A.fwd||f.act===A.back){y-=Math.abs(Math.sin(f.t/95))*3*L.Z;rot=dir*(f.act===A.fwd?.05:-.05);}
 else if(f.act===A.dashF||f.act===A.dashB){rot=dir*(f.act===A.dashF?.2:-.16);sy=.94;}
 else if(M){const ph=phase(f,M),p=ph===0?f.t/M.su:1;if(ph===0){x-=dir*p*5*L.Z*(M===S?1.3:.7);rot=-dir*.13*p;sy=1-.06*p;if(M===S&&!D.low())x+=Math.sin(ts/16)*p*.9;}else{const q=ph===1?1:1-Math.min(1,(f.t-M.su-M.ac)/M.rc);x+=dir*q*9*L.Z*(M===S?.6:1);rot=dir*.16*q;}}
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
 if(f.act===A.guard){const u=f.t<JUST,cx=P.x+dir*z*.4,cy=P.y-z*.45;g.globalAlpha=.32;g.fillStyle=u?'#ffe9a0':'#7fd0ff';g.beginPath();g.ellipse(cx,cy,z*.17,z*.5,0,0,6.283);g.fill();g.globalAlpha=1;cres(g,cx-dir*z*.1,cy,z*.56,dir,u?'#ffc83a':'#3f9be8',2.8*L.Z,1);cres(g,cx-dir*z*.1,cy,z*.55,dir,'#ffffff',1.1*L.Z,1);}
 if(M===S&&phase(f,M)===0){const k=skill(f),p=f.t/M.su,cx=P.x+dir*z*.34,cy=P.y-z*.45;for(let i=0;i<(D.low()?4:7);i++){const an=i*.9+ts/160,r=(1-((p*1.6+i*.14)%1))*15*L.Z;R(g,cx+Math.cos(an)*r-1,cy+Math.sin(an)*r-1,2,2,i%2?k.c:k.c2);}blob(g,cx,cy,(1+p*3.4)*L.Z,k.c2);blob(g,cx,cy,(.5+p*2.1)*L.Z,k.c);} // 기를 모으는 게 보여서 막거나 피할 수 있어요
}
function attackFx(g,G,f,L,ts){const M=mv(f)||(f.act===A.win&&f._m?f._m:null);if(!mv(f))return;const ph=phase(f,M);if(ph===0)return;const k=skill(f),P=pos(G,f),dir=f.side,front=10*L.Z,z=L.Z*(M===S?1:.78),len=Math.max(12,(M.r-BODY/2)*L.Z-front+4),el=f.t-M.su,life=M.ac+(M===S?200:130);if(el>life)return;
 const p=Math.min(1,el/(M.ac*.8)),a=el<M.ac?1:Math.max(0,1-(el-M.ac)/(life-M.ac));fx(g,k.t,P.x+dir*front,P.y-P.sz*.42,P.y,dir,len,z,.25+p*.75,a,k.c,k.c2,ts,D.low());}
/* ---- 15. 전체 그리기 ---- */
function plate(g,G,f,x,y,w,right,L,tx){const F=D.F(),own=f===G.me,nm=G.vs?own?D.me():D.foe():D.mon(f.pid)||'상대',c=own?'#6fc3ff':'#ff9a7a';if(F)F.plate(g,x,y,w,21,c,{bg:'#33201c'});else R(g,x,y,w,21,'#33201c');
 tx(nm,right?x+w-5:x+5,y+7.2,8,'#ffffff',right?'right':'left',1);
 for(let i=0;i<GP;i++){const px=right?x+w-5-(i+1)*9:x+5+i*9,on=i<f.gp;R(g,px,y+13,8,4.5,'#1a0f0d');R(g,px+.5,y+13.5,7,3.5,on?(f.gp<=1?'#ff8a6a':'#7fd0ff'):'#5a4640');if(on)R(g,px+.5,y+13.5,7,1,'#d8f2ff');}
 if(G.vs){const n=own?G.wins:G.fw;for(let i=0;i<3;i++){const px=right?x+5+i*8:x+w-5-(i+1)*8+1;blob(g,px+3,y+7,3.2,'#1a0f0d');blob(g,px+3,y+7,2.4,i<n?'#ffd23f':'#5a4640');}}}
function draw(g,G,tx,vw,vh,yo,ts){const L=geo(),F=D.F();
 stage(g,G,L,ts);const m=G.me,f=G.foe,pw=L.wide?Math.min(120,vw*.27):Math.floor((vw-16)/2),py=yo+3;
 const kf=G.ph==='ko'&&f.act===A.ko;
 if(!G.vs||f.pid){if(kf){fighter(g,G,f,L,ts);fighter(g,G,m,L,ts);}else{fighter(g,G,m,L,ts);fighter(g,G,f,L,ts);}}else fighter(g,G,m,L,ts);
 attackFx(g,G,m,L,ts);if(f.pid)attackFx(g,G,f,L,ts);
 for(const e of G.sfx){const p=e.t/e.d;if(e.k==='imp'){g.globalAlpha=1-p;star(g,e.x,e.y,(8+p*18)*L.Z,'#ffffff');star(g,e.x,e.y,(5+p*11)*L.Z,e.c);g.globalAlpha=1;}}
 plate(g,G,m,L.wide?Math.max(6,vw/2-pw-6):5,py,pw,false,L,tx);if(f.pid)plate(g,G,f,L.wide?Math.min(vw-pw-6,vw/2+6):vw-pw-5,py,pw,true,L,tx);
 // 판 시작·끝 글자 (놀 때는 아무것도 안 떠요)
 const cy=Math.round(L.gy-L.sz-(L.wide?14:26)),big=(t,s,sub)=>{if(F)F.txt(g,t,vw/2,cy,L.wide?21:19,s,{t:ts});else tx(t,vw/2,cy,16,'#fff');if(sub)tx(sub,vw/2,cy+(L.wide?17:16),9,'#ffffff','center',1);};
 if(G.st==='run'&&G.ph==='intro'){const T=G.rn===1?1500:1050;if(G.pt>T-420)big('시작!','gold');else big(G.vs?(G.net.pr>=G.rn||G.pt<900?G.rn+'번째 판':'친구를 기다려요'):G.rn+'번째 상대','white',!G.vs&&f.pid?(D.mon(f.pid)||'')+' · '+skill(f).n:'');}
 if(G.ph==='ko'&&G.pt>(G.fin?1250:330))big(G.res>0?'한 방에 승리!':G.res<0?'쓰러졌어요…':'둘 다 쓰러졌어요!',G.res>0?'gold':G.res<0?'blue':'orange',!G.vs&&G.res>0?'+'+(G._pt||0)+(G._fast?' 빠른 승리!':''):G.res===0?'이 판은 다시 해요':'');
 buttons(g,G,L,tx,ts);}
function buttons(g,G,L,tx,ts){if(G.st!=='run'&&G.st!=='count')return;const F=D.F(),B=L.B,n=performance.now(),tch=D.touch(),on=k=>{if(G._kb&&G._kb[k])return true;let h=false;G._ptr.forEach(v=>{if(v===k)h=true;});return h||n-(G._bt[k]||-999)<110;},m=G.me,cd=m&&m.dcd>0;
 const key=k=>tch?'':({l:'←',r:'→',db:'Q',df:'E',g:'D',s:'S',q:'A'})[k];
 const b=(k,o)=>{const q=B[k];o.dn=on(k);const kk=key(k);if(!F){R(g,q.x,q.y,q.w,q.h,'#7a4a30');tx(o.t||'',q.x+q.w/2,q.y+q.h/2,9,'#fff');return;}if(kk&&k!=='l'&&k!=='r')o.sub=kk;F.btn(g,q.x,q.y,q.w,q.h,o);};
 const s=L.wide?10.5:9.5;b('db',{c:cd?'off':'aqua',t:'뒤대시',sz:s});b('df',{c:cd?'off':'aqua',t:'앞대시',sz:s});b('l',{c:'navy',dir:3});b('r',{c:'navy',dir:1});b('g',{c:m&&m.gp<=0?'off':'blue',t:'방어',sz:s+1});b('s',{c:'orange',t:'강한 공격',sz:s-(L.wide?0:.7)});b('q',{c:'pink',t:'빠른 공격',sz:s+2});}
/* 사진·시험용으로 계산 부분도 꺼내 둬요 */
window.ARCDUEL={link:d=>{D=d;_L=null;},init,update,draw,down,move,up,letgo,key,keyup,pack,geo,act,A,Q,S,W,QN,fx,info:g=>g.lives};
})();
