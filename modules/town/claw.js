'use strict';
window.TownModules.claw = function(api){
const {
 WK_PIDS, gmTone, gmCompact, gmGrad, gmCacheCv, gmBurst, gmYo, gmPop, gmShard, gmRing,
 gmConf, gmTimeFx, gmPetDraw, gmMul, gmGain, gmMiss, gmDraw, gmRRect
} = api;

// =====================================================================
// 🧸 인형뽑기 — 집게를 알맞은 때에 내려서 인형을 뽑아 출구로!
// =====================================================================
/* grip 잡히는 폭(인형 폭에 곱해요) · magGrip 자석 집게일 때 · mid 정중앙으로 치는 거리 · perf 정중앙 보너스 · empty 빈손일 때 깎이는 점수 · down·up 내려가고 올라오는 시간(ms): 화면 높이가 달라도 똑같아요 */
const CL={grip:.47,magGrip:.78,mid:4.5,perf:6,empty:2,down:620,up:760};
function townClawGeo(){const vw=api.TW.vw,vh=api.TW.vh,yo=gmYo(),mw0=Math.min(vw-24,300),x0=Math.round((vw-mw0)/2),x1=x0+mw0,top=yo+31,floor=Math.max(top+88,vh-(api.TW&&api.TW.clawMob?44:92)),chute=x0+26;return{vw,vh,yo,x0,x1,top,floor,chute,lo:x0+34,hi:x1-14};}
function townClawNewPrize(g,x,first){const r=g.rng,t=r();const k=first?'n':(t<.12?'g':(t<.22?'l':(t<.44?'r':'n')));return{x,id:WK_PIDS[Math.floor(r()*WK_PIDS.length)],k,w:k==='g'?10:(k==='r'||k==='l'?14:18),val:k==='g'?8:(k==='l'?6:(k==='r'?5:3)),dy:0,dv:0,alive:true};}
function townClawInit(g){const Q=townClawGeo();g.cx=(Q.lo+Q.hi)/2;g.dir=1;g.cy=Q.top+8;g.cs='sweep';g.cst=0;g.open=1;g.pz=[];g._lo=Q.lo;g._hi=Q.hi;g.held=null;g.sv=66;g.hits=0;g.miss=0;g.perf=0;g.fall=null;g.winPop=null;g.slip=null;g.cx0=0;g.swv=0;g.drops=0;g.bg=[];g._cpx=null;
 const n=6,span=Q.hi-Q.lo;for(let i=0;i<n;i++){const j=g.rng()-.5,x=span<150?Q.lo+8+(span-10)*i/(n-1)+j*3:Q.lo+14+(span-28)*(i+.5)/n+j*6;g.pz.push(townClawNewPrize(g,x,i<3));}
 for(let i=0;i<8;i++)g.bg.push({x:Q.lo-10+(span+20)*(i+.5)/8+(g.rng()-.5)*6,id:WK_PIDS[Math.floor(g.rng()*WK_PIDS.length)],c:Math.floor(g.rng()*4)});}
function townClawPress(g){if(g.st!=='run'||g.cs!=='sweep')return;g.cs='drop';g.cst=0;gmTone(460,.08,'square',.05,0,280);}
function townClawUpdate(g,dt){const Q=townClawGeo(),s=dt/1000;g.cst+=dt;
 if(g._lo!==Q.lo||g._hi!==Q.hi){if(g._lo!==undefined){const m=x=>Q.lo+(x-g._lo)*(Q.hi-Q.lo)/Math.max(1,g._hi-g._lo);g.pz.forEach(p=>{p.x=m(p.x);});g.bg.forEach(b=>{b.x=m(b.x);});if(g.cs==='sweep')g.cx=m(g.cx);}g._lo=Q.lo;g._hi=Q.hi;}
 const gx=Q.lo,hx=Q.hi,minY=Q.top+8,botY=Q.floor-24;
 g.swv+=((g.cs==='sweep'?-g.dir*2.6:0)-g.swv)*Math.min(1,dt/80);
 g.pz.forEach(p=>{if(p.dy<0){p.dv+=540*s;p.dy=Math.min(0,p.dy+p.dv*s);if(p.dy>=0){p.dy=0;p.dv=0;}}});
 if(g.winPop){g.winPop.t+=dt;if(g.winPop.t>=g.winPop.m)g.winPop=null;}
 if(g.cs==='sweep'){g.cx+=g.dir*g.sv*s;if(g.cx>hx){g.cx=hx;g.dir=-1;}if(g.cx<gx){g.cx=gx;g.dir=1;}g.open=1;g.cy=minY;}
 else if(g.cs==='drop'){g.cy+=(botY-minY)*dt/CL.down;g.open=1;if(g.cy>=botY){g.cy=botY;g.cs='grab';g.cst=0;
   let best=null,bd=1e9,near=1e9;const mulW=g.magClaw?CL.magGrip:CL.grip;g.pz.forEach(p=>{if(!p.alive)return;const d=Math.abs(p.x-g.cx);near=Math.min(near,d-p.w*mulW);if(d<p.w*mulW&&d<bd){bd=d;best=p;}});
   g.target=best;g.tdist=bd;g.nearGap=near;g.shake=Math.max(g.shake||0,75);}}
 else if(g.cs==='grab'){g.open=Math.max(0,1-g.cst/200);if(g.cst>=220){const p=g.target;
   if(p){p.alive=false;g.held=p;g.perf=g.tdist<CL.mid?1:0;const str=(g.magClaw||g.perf)?1:Math.min(1,(p.k==='g'?.7:(p.k==='r'||p.k==='l'?.86:1))+(g.combo>=2?.12:0));g.slip=g.rng()>str?.35+g.rng()*.4:null;g.magClaw=Math.max(0,(g.magClaw|0)-1);g.cx0=g.cx;gmTone(660,.08,'square',.05);if(g.perf){gmPop(g,g.cx,g.cy-10,'꽉 잡았다!','#ffd23f',11);gmRing(g,g.cx,g.cy+20,30,'#ffd23f');gmShard(g,g.cx,g.cy+18,['#ffd23f','#fff','#ff9aff'],12,95);}gmBurst(g,g.cx,g.cy+10,['#fff','#ffd23f'],8,55);}
   else{const lose=Math.min(g.score,CL.empty);g.score-=lose;if(lose)gmPop(g,g.cx,g.cy+8,'-'+lose,'#ff7a8a',13);g.miss++;gmMiss(g);g.flash=140;g.fc='#ff7a8a';gmPop(g,g.cx,g.cy-14,g.nearGap<9?'아깝다! 조금만 더':'앗, 빈손!',g.nearGap<9?'#ffd0a8':'#ff9aa8',9);gmTone(200,.22,'sawtooth',.05,0,120);}
   g.cs='rise';g.cst=0;}}
 else if(g.cs==='rise'){g.cy-=(botY-minY)*dt/CL.up;if(g.cy<=minY){g.cy=minY;g.cs=g.held?'carry':'sweep';g.cst=0;}}
 else if(g.cs==='carry'){const d=Q.chute-g.cx,st=230*s,tot=Math.max(1,Math.abs(Q.chute-g.cx0)),prog=Math.abs(g.cx-g.cx0)/tot;
   if(g.slip!==null&&prog>=g.slip){const p=g.held;g.held=null;g.slip=null;g.drops++;p.alive=true;p.x=Math.max(Q.lo,Math.min(Q.hi,g.cx));p.dy=-(Q.floor-8-(g.cy+30));p.dv=0;g.pz.forEach(q=>{if(q!==p&&q.alive&&Math.abs(q.x-p.x)<14)q.x=Math.max(Q.lo,Math.min(Q.hi,q.x+(q.x<p.x?-1:1)*8));});gmMiss(g);g.shake=180;g.flash=180;g.fc='#ff7a8a';gmPop(g,g.cx,g.cy+24,'앗! 미끄러졌다!','#ff9aa8',10);gmTone(220,.28,'sawtooth',.06,0,90);g.cs='sweep';g.cst=0;return;}
   if(Math.abs(d)<=st){g.cx=Q.chute;g.cs='release';g.cst=0;}else g.cx+=Math.sign(d)*st;}
 else if(g.cs==='release'){g.open=Math.min(1,g.cst/150);if(g.cst>=150&&g.held){const p=g.held,c2=g._c2>0?2:1;if(c2>1)g._c2--;g.held=null;g.fall={x:Q.chute,y:Q.cy+26,vy:30,rot:0,sc:1,id:p.id,k:p.k,t:0,hit:0};gmMul(g,2);g.hits++;gmGain(g,p.val*c2,Q.chute+16,Q.floor-30,p.k==='g'?'#ffe27a':(p.k==='r'?'#ff9aff':'#7dffb0'));
   if(g.perf){g.score+=CL.perf;}
   if(p.k==='g'){g.rt=Math.max(0,g.rt-2500);gmTimeFx('+2.5초',1);}
   if(p.k==='l'){g.magClaw=Math.max(1,g.magClaw|0);}
   const pnm=(typeof MON!=='undefined'&&MON[p.id]&&MON[p.id].name)||'포켓몬';
   const sub=c2>1?'자석 집게! 점수 2배':p.k==='g'?'시간 +2.5초!':(p.k==='l'?'다음엔 자석 집게!':(g.perf?'정중앙! +'+CL.perf:'뽑기 성공!'));
   g.winPop={id:p.id,name:pnm,val:p.val*c2+(g.perf?CL.perf:0),sub,k:p.k,t:0,m:950};
   gmConf(g,Q.chute+10,Q.floor-6,26,{up:150,w:20});gmRing(g,Q.chute+6,Q.floor+8,34,'#ffd23f');
   g.flash=160;g.fc=p.k==='g'?'#ffd23f':'#7dffb0';g.shake=Math.max(g.shake||0,70);
   gmBurst(g,Q.chute+10,Q.floor-8,['#ffd23f','#ff7ad9','#7dffb0','#fff'],18,105);
   gmTone(784,.08,'square',.05);gmTone(1046,.1,'square',.05,.07);gmTone(1318,.16,'square',.055,.14);
    const span=Q.hi-Q.lo;gmCompact(g.pz,q=>q.alive);const tries=[];for(let k=0;k<12;k++)tries.push(Q.lo+10+g.rng()*(span-20));let nx=tries.find(x=>g.pz.every(q=>Math.abs(q.x-x)>20));if(nx===undefined){let bg=-1;tries.forEach(x=>{let m=1e9;g.pz.forEach(q=>{m=Math.min(m,Math.abs(q.x-x));});if(m>bg){bg=m;nx=x;}});}const np=townClawNewPrize(g,nx,false);np.dy=-30;g.pz.push(np);
    g.sv=Math.min(115,g.sv+5);}
   if(g.cst>=340){g.cs='sweep';g.cst=0;g.perf=0;}}
 if(g.fall){const fl=g.fall;fl.t+=dt;fl.vy+=720*s;fl.y+=fl.vy*s;fl.rot=(fl.rot||0)+s*4.5;if(fl.y>=Q.floor+6){if(!fl.hit){fl.hit=1;gmBurst(g,Q.chute,Q.floor+10,['#ffd23f','#ff9aff','#fff'],10,75);gmTone(620,.07,'triangle',.04,0,920);}fl.sc=Math.max(0,1-(fl.y-(Q.floor+6))/18);if(fl.sc<=0||fl.t>800)g.fall=null;}}}
function townClawDraw(g,G,tx,vw,vh,yo,ts){const Q=townClawGeo();const low=!!S.meta.settings.lowfx,mobC=!!(api.TW&&api.TW.clawMob);
 const mx=Q.x0-7,my=Q.top-14,mw=Q.x1-Q.x0+14,mh=vh-my-(mobC?8:48);
 const gx=Q.x0,gy=Q.top-2,gw=Q.x1-Q.x0,gh=Q.floor+34-gy;
 const bgCv=gmCacheCv('cl_bg_'+vw+'_'+vh+'_'+(mobC?1:0)+'_'+gx+'_'+gy+'_'+Q.floor,vw,vh,c=>{
  const bg=c.createLinearGradient(0,0,0,vh);bg.addColorStop(0,'#1c1242');bg.addColorStop(1,'#0d0822');c.fillStyle=bg;c.fillRect(0,0,vw,vh);
  c.fillStyle='#120b24';gmRRect(c,mx-3,my-3,mw+6,mh+6,8);c.fill();
  const cg=c.createLinearGradient(mx,my,mx+mw,my);cg.addColorStop(0,'#4f349e');cg.addColorStop(.12,'#7d5ed8');cg.addColorStop(.88,'#6a4bc2');cg.addColorStop(1,'#442a8a');c.fillStyle=cg;gmRRect(c,mx,my,mw,mh,6);c.fill();
  c.strokeStyle='#a890ff';c.lineWidth=1.4;gmRRect(c,mx,my,mw,mh,6);c.stroke();
  const gl=c.createLinearGradient(0,gy,0,gy+gh);gl.addColorStop(0,'#bfe9ff');gl.addColorStop(.55,'#93d2f2');gl.addColorStop(1,'#f8d8f0');c.fillStyle=gl;gmRRect(c,gx,gy,gw,gh,4);c.fill();
  c.fillStyle='#f4b2dc';c.fillRect(gx,Q.floor+3,gw,gh-(Q.floor+3-gy));c.fillStyle='#e06fb8';c.fillRect(gx,Q.floor+3,gw,2);
  c.fillStyle='#1b1430';c.fillRect(gx,Q.top-4,gw,6);c.fillStyle='#8b93bd';c.fillRect(gx,Q.top-3,gw,4);c.fillStyle='#dce2ff';c.fillRect(gx,Q.top-3,gw,1.5);
 });
 g.drawImage(bgCv,0,0);
 if(!low){for(let i=0;i<16;i++){const sx=(i*47+9)%vw,sy=(i*31)%Math.max(40,vh*.55);if(sx>=mx-3&&sx<=mx+mw+3&&sy>=my-3)continue;const tw=((ts/(320+i*23))|0)%2;g.fillStyle=tw?'rgba(255,255,255,.35)':'rgba(255,122,217,.18)';g.fillRect(sx,sy,1,1);}}
 // 상단 LED 전구 & 캐비닛 간판
 if(!gmDraw(g,'c_marquee',Math.round(mx+mw/2),my-2,Math.min(mw-8,94),26,{center:true})){
  for(let x=mx+8,i=0;x<mx+mw-6;x+=10,i++){const on=((ts/220|0)+i)%2;g.fillStyle='#1b1430';g.beginPath();g.arc(x,my+4,2.6,0,6.283);g.fill();g.fillStyle=on?'#ffe27a':'#785c24';g.beginPath();g.arc(x,my+4,1.8,0,6.283);g.fill();}
 }
 // 스포트라이트 원뿔 빛 (캐시 그라디언트 + 클립 제거)
 if(!low&&G.st==='run'){const sg=gmGrad(g,'cl_sg_'+gy+'_'+Q.floor,c=>{const s=c.createLinearGradient(0,gy,0,Q.floor);s.addColorStop(0,'rgba(255,255,230,.28)');s.addColorStop(1,'rgba(255,255,230,0)');return s;});g.fillStyle=sg;g.beginPath();g.moveTo(Math.max(gx,G.cx-10),gy);g.lineTo(Math.min(gx+gw,G.cx+10),gy);g.lineTo(Math.min(gx+gw,G.cx+32),Q.floor);g.lineTo(Math.max(gx,G.cx-32),Q.floor);g.fill();}
 // 뒤쪽 장식 인형
 for(let i=0;i<G.bg.length;i++){const b=G.bg[i],x=Math.round(b.x),y=Q.floor-11;g.globalAlpha=.48;g.fillStyle=['#c8a8ff','#ffb8d8','#a8d8ff','#ffe0a0'][b.c];g.beginPath();g.arc(x,y,7.5,0,6.283);g.fill();gmPetDraw(g,b.id,x,y+6.5,14,false,1);}
 g.globalAlpha=1;
 // 유리 광택선 (clip 없이 좌표 절단)
 g.fillStyle='rgba(255,255,255,.18)';
 g.beginPath();g.moveTo(gx+14,gy);g.lineTo(gx+30,gy);g.lineTo(gx+2,gy+gh);g.lineTo(gx,gy+gh);g.lineTo(gx,gy+gh*.5);g.fill();
 g.beginPath();g.moveTo(gx+38,gy);g.lineTo(gx+44,gy);g.lineTo(gx+16,gy+gh);g.lineTo(gx+10,gy+gh);g.fill();
 // 출구
 const cw=Q.chute-gx+18,ch=gh-(Q.floor-2-gy),winGlow=!!G.winPop||!!(G.fall&&G.fall.hit),cxCh=Math.round(gx+cw/2),cyCh=Math.round(Q.floor+15);
 if(!gmDraw(g,'c_chute',cxCh,cyCh,32,32,{center:true})){
  g.fillStyle='#1b1430';gmRRect(g,gx+1,Q.floor-2,cw,ch,3);g.fill();
  g.fillStyle=winGlow?'#5a3f9e':'#2c2056';gmRRect(g,gx+3,Q.floor,cw-4,ch-4,2);g.fill();
  g.strokeStyle=winGlow?'#ffd23f':'#7a68b8';g.lineWidth=1.2;gmRRect(g,gx+3,Q.floor,cw-4,ch-4,2);g.stroke();
 }
 if(winGlow&&!low){g.strokeStyle='#ffd23f';g.lineWidth=1.5;gmRRect(g,cxCh-15,cyCh-15,30,30,4);g.stroke();}
 tx('출구',cxCh,Q.floor+ch-4,6.5,winGlow?'#ffd23f':'#dfe6ff');
 // 조준 판정 미리보기 (퍼펙트 록온!)
 let aimP=null,aimPerf=false;
 if(G.st==='run'&&G.cs==='sweep'){const mulW=G.magClaw?.78:.54;let bd=1e9;for(let i=0;i<G.pz.length;i++){const p=G.pz[i];if(!p.alive)continue;const d=Math.abs(p.x-G.cx);if(d<p.w*mulW&&d<bd){bd=d;aimP=p;aimPerf=d<4.5;}}
  g.fillStyle=aimPerf?'rgba(125,255,176,.85)':(aimP?'rgba(255,210,63,.65)':(G.magClaw?'rgba(255,122,217,.45)':'rgba(255,255,255,.3)'));
  const lw2=aimPerf?2:1;for(let y=Q.top+24;y<Q.floor-4;y+=6)g.fillRect(Math.round(G.cx)-(lw2>>1),y,lw2,aimPerf?4:3);
  g.fillStyle=aimPerf?'#7dffb0':(aimP?'#ffd23f':(G.magClaw?'#ff7ad9':'#ffd23f'));g.beginPath();g.ellipse(Math.round(G.cx),Q.floor+1.5,aimPerf?7.5:5,aimPerf?2.3:1.6,0,0,6.283);g.fill();}
 // 인형 캡슐 (투명 유리 + 위쪽에 랜덤 아이템 배지)
 for(let i=0;i<G.pz.length;i++){const p=G.pz[i];if(!p.alive)continue;const x=Math.round(p.x),r=p.k==='g'?10:(p.k==='r'||p.k==='l'?11:11.5),y=Q.floor-9+Math.round(p.dy);
  g.fillStyle='rgba(36,20,70,.32)';g.beginPath();g.ellipse(x,Q.floor+2.5,r*.9,2.2,0,0,6.283);g.fill();
  if(p.k!=='n'&&!low){g.fillStyle=p.k==='g'?'rgba(255,226,122,.28)':'rgba(255,154,255,.22)';g.beginPath();g.arc(x,y,r+3.5+Math.sin(ts/190+p.x),0,6.283);g.fill();}
  const ck=p.k==='g'?'c_cap_g':(p.k==='l'?'c_cap_l':(p.k==='r'?'c_cap_r':'c_cap_n'));
  if(!gmDraw(g,ck,x,y,Math.round(r*2.2),Math.round(r*2.2),{center:true,alpha:.95})){
   const topC=p.k==='g'?'#ffe27a':(p.k==='l'?'#e09aff':(p.k==='r'?'#ff98d2':'#9ad8ff'));
   g.fillStyle='#1b1430';g.beginPath();g.arc(x,y,r+1.2,0,6.283);g.fill();
   g.fillStyle=topC;g.beginPath();g.arc(x,y,r,Math.PI,0);g.fill();
  }
  gmPetDraw(g,p.id,x,y+r*.42,Math.round(r*1.48),false,1);
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.arc(x,y,r*.78,Math.PI*1.15,Math.PI*1.45);g.stroke();
  if(p===aimP){g.strokeStyle=aimPerf?'#7dffb0':'#ffd23f';g.lineWidth=aimPerf?1.8:1.2;g.beginPath();g.arc(x,y,r+3+(aimPerf?Math.sin(ts/75)*1.2:0),0,6.283);g.stroke();if(aimPerf)tx('★',x,y-r-4,7,'#7dffb0');}
  if(p.k!=='n'){
   const fy=y-r-9+Math.sin(ts/180+p.x)*1.8,ik=p.k==='l'?'c_it_mag':(p.k==='g'?'c_it_time':'c_it_star');
   if(!low){g.fillStyle=p.k==='g'?'rgba(122,215,255,.32)':'rgba(255,210,63,.28)';g.beginPath();g.arc(x,fy,7,0,6.283);g.fill();}
   if(!gmDraw(g,ik,x,fy,13,13,{center:true}))tx((p.k==='l'?'🧲':p.k==='g'?'⏱':'★'),x,fy,8,p.k==='g'?'#7ad7ff':'#ffe27a');
  }}
 g.lineCap='butt';
 // 뽑힌 포켓몬 네모 출구로 떨어지는 연출!
 if(G.fall){const fl=G.fall,sc=fl.sc==null?1:fl.sc,ck=fl.k==='g'?'c_cap_g':(fl.k==='l'?'c_cap_l':(fl.k==='r'?'c_cap_r':'c_cap_n'));
  g.save();g.beginPath();g.rect(gx,gy,gw,Q.floor+20-gy);g.clip();
  g.translate(Math.round(fl.x),Math.round(fl.y));g.rotate(fl.rot||0);g.scale(sc,sc);
  gmDraw(g,ck,0,0,22,22,{center:true,alpha:.95});
  gmPetDraw(g,fl.id,0,5,16,false,1);
  g.restore();}
 // 집게
 {const x=Math.round(G.cx),y=Math.round(G.cy),sw=G.swv,bx=x+Math.round(sw*Math.min(1,(y-Q.top)/60)),segs=8;
  for(let k=0;k<segs;k++){const t0=k/segs,t1=(k+1)/segs,xa=x+sw*t0*t0*(Math.min(1,(y-Q.top)/60)),xb=x+sw*t1*t1*(Math.min(1,(y-Q.top)/60)),ya=Q.top+(y-Q.top)*t0,yb=Q.top+(y-Q.top)*t1;g.fillStyle='#1b1430';g.fillRect(Math.round(Math.min(xa,xb))-1,Math.round(ya),3+Math.abs(Math.round(xb-xa)),Math.ceil(yb-ya)+1);g.fillStyle='#e0e4ff';g.fillRect(Math.round(Math.min(xa,xb)),Math.round(ya),1+Math.abs(Math.round(xb-xa)),Math.ceil(yb-ya)+1);}
  // 트롤리
  if(!gmDraw(g,'c_trolley',x,Q.top-2,24,18,{center:true})){
   g.fillStyle='#1b1430';gmRRect(g,x-10,Q.top-5,20,9,3);g.fill();
   g.fillStyle='#b8c0ea';gmRRect(g,x-9,Q.top-4,18,7,2);g.fill();
  }
  const cx=bx;
  if(G.magClaw&&!low){g.save();if(!low)g.globalCompositeOperation='lighter';gmDraw(g,'c_mag_fx',cx,y+12,34,34,{center:true,alpha:.65+.2*Math.sin(ts/110)});g.restore();}
  if(G.held){const tot=Math.max(1,Math.abs(Q.chute-G.cx0)),prog=G.cs==='carry'?Math.abs(G.cx-G.cx0)/tot:0,slipSoon=G.cs==='carry'&&G.slip!==null&&prog>=G.slip-.16,wob=slipSoon&&!low?Math.round(Math.sin(ts/22)*2):0,hk=G.held.k==='g'?'c_cap_g':(G.held.k==='l'?'c_cap_l':(G.held.k==='r'?'c_cap_r':'c_cap_n'));gmDraw(g,hk,cx+wob,y+23,23,23,{center:true,alpha:.95});gmPetDraw(g,G.held.id,cx+wob,y+28,16,false,1);if(slipSoon){if(!gmDraw(g,'sweat_drop',cx+13,y+15,6,8,{center:true}))tx('💦',cx+13,y+15,7,'#9bd0ff');}else if(G.slip!==null&&!low&&((ts/90)|0)%2){g.fillStyle='rgba(255,122,138,.7)';g.fillRect(cx-1,y+8,2,2);}}
  const clKey=G.magClaw?'c_claw_mag':(G.open>.45?'c_claw_open':'c_claw_close');
  if(!gmDraw(g,clKey,cx,y+10,22,24,{center:true})){
   const sp=Math.round(3+G.open*9);
   for(const sd of[-1,1]){g.strokeStyle='#1b1430';g.lineWidth=3.6;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(cx+sd*2,y+3);g.lineTo(cx+sd*sp,y+12);g.lineTo(cx+sd*(sp-(G.open>.5?1:4)),y+20);g.stroke();}
  }
 }
  // 인형 뽑기 성공: 집게와 인형 사이 빈 곳에 뽑은 포켓몬과 점수가 떠요 (집게가 다니는 위쪽은 안 가려요)
  if(G.winPop){const w=G.winPop,F=window.ARCFX,k=Math.min(1,w.t/170),fade=w.t>w.m-200?Math.max(0,(w.m-w.t)/200):1,m=Math.max(.72,Math.min(1.1,(Q.floor-Q.top)/180)),sc=(k<1?.5+.6*Math.sin(k*Math.PI*.6):1+.02*Math.sin(ts/110))*m;
   const px=Math.round(vw/2),py=Math.round(Q.top+(Q.floor-Q.top)*.38);
   g.save();g.globalAlpha=fade*.9;
   if(!low){g.save();g.translate(px,py-3);g.scale(sc,sc);g.rotate(Math.sin(ts/500)*.08);gmDraw(g,'c_win_fx',0,0,72,67,{center:true});g.restore();}
   g.globalAlpha=fade;g.translate(px,py);g.scale(sc,sc);g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(0,-4,18,0,6.283);g.fill();
   gmPetDraw(g,w.id,0,12,32,false,1);g.restore();
   if(F){const st=w.k==='g'?'gold':w.k==='l'?'purple':w.k==='r'?'pink':'green',nm=w.name+' +'+w.val;F.txt(g,nm,px,py+23*m,15*m,st,{a:fade,sc:sc/m});if(w.sub!=='뽑기 성공!')F.txt(g,w.sub,px,py+38*m,10,'white',{a:fade});}
   else{g.globalAlpha=fade;tx(w.name+' +'+w.val,px,py+23,11,'#ffe27a');tx(w.sub,px,py+36,8,'#fff');g.globalAlpha=1;}}
  if(window.ARCFX)ARCFX.combo(g,G,gx+5,Q.top+22,ts,{z:.88});
 // 하단 조작판 (모바일 clawMob은 하단 HTML #townClawPanel 사용 → 중복 캔버스 패널 생략!)
 if(!mobC){
  const py=vh-46;g.fillStyle='#160f32';g.fillRect(0,py-2,vw,48);g.fillStyle='#35246e';g.fillRect(0,py,vw,46);g.fillStyle='#7e63d6';g.fillRect(0,py,vw,2.5);
  const bx=Math.round(vw/2),pr=G.st==='run'&&G.cs==='sweep';
  if(pr&&!low){g.fillStyle='rgba(255,122,217,.22)';g.beginPath();g.arc(bx,py+22,21+Math.sin(ts/140)*1.5,0,6.283);g.fill();}
  if(!gmDraw(g,pr?'c_btn_up':'c_btn_dn',bx,py+22,30,28,{center:true})){
   const dp=pr?0:2;g.fillStyle='#1b1430';g.beginPath();g.arc(bx,py+23,18,0,6.283);g.fill();
   g.fillStyle=pr?'#e04886':'#6b3556';g.beginPath();g.arc(bx,py+22+dp,15.5,0,6.283);g.fill();
  }
  tx(pr?'뽑기!':'집게 중',bx,py+39,8,'#fff');
  const jdir=G.st==='run'&&G.cs==='sweep'?G.dir:0,jx=jdir*4;
  { // 도트 조이스틱: 금속 받침 · 고무 주름 · 빨간 손잡이 (가는 쪽으로 기울어요)
   const cx=bx-62,d=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(cx+x,py+y,w,h);},ds=(x,y,r,c)=>{g.fillStyle=c;for(let j=-r;j<r;j+=.5){const w=Math.round(Math.sqrt(Math.max(0,r*r-(j+.25)*(j+.25)))*2)/2;g.fillRect(cx+x-w,py+y+j,w*2,.5);}};
   d(-15,27,30,12,'#1b1430');d(-16,28,32,10,'#1b1430');d(-15,28,30,9,'#8b90b8');d(-15,28,30,2,'#c5cae6');d(-15,35,30,2,'#5b6088');for(const x of[-13,12]){d(x,30,1,1,'#3b3f60');d(x,33,1,1,'#3b3f60');}
   d(-8,25,16,6,'#1b1430');d(-7,26,14,4,'#3a3358');d(-7,26,14,1,'#5f5688');d(-5,23,10,4,'#1b1430');d(-4,24,8,2,'#4a4270');
   for(let i=0;i<13;i++){const x=jx*i/12;d(x-2,24-i,4,1.5,'#1b1430');}for(let i=0;i<13;i++){const x=jx*i/12;d(x-1,24-i,2,1.2,'#d5d9ee');d(x+.5,24-i,.5,1.2,'#8b90b8');}
   ds(jx,9,7.5,'#1b1430');ds(jx,9,6.5,'#d92f4f');ds(jx-.5,8.5,5.5,'#ff5a70');ds(jx-1.5,7,3.2,'#ff93a0');d(jx-4,5,2.5,2,'#ffffff');d(jx-1,4,1,1,'#ffffff');}
 }
}

return {
 townClawGeo, townClawInit, townClawPress, townClawUpdate, townClawDraw
};
};
