'use strict';
window.TownModules.merge = function(api){
const {
 gmTone, gmCompact, gmGrad, gmCacheHi, gmBurst, gmYo, gmPop, gmShard, gmRing, gmFxSpr,
 gmConf, gmPraise, gmCombo, gmBirth, gmPetLoad, gmPetSnap, townGmOver, gmDraw, gmRRect,
 gmCard
} = api;

// =====================================================================
// 🍉 포켓몬 합치기 — 수박 게임 스타일 11단계 진화 드롭 합체
// =====================================================================
const MG_W=200,MG_H=236,MG_LINE=36;
const MG_T=[
 {id:172,n:'피츄',r:10,bg:'#fff5a8',ed:'#d69a00',p:0},
 {id:175,n:'토게피',r:13,bg:'#ffe2ef',ed:'#df669a',p:2},
 {id:133,n:'이브이',r:16.5,bg:'#f7cfa2',ed:'#b86b24',p:5},
 {id:25,n:'피카츄',r:20,bg:'#ffd342',ed:'#cc7400',p:10},
 {id:7,n:'꼬부기',r:24,bg:'#8de6ff',ed:'#2082d4',p:18},
 {id:4,n:'파이리',r:28.5,bg:'#ffa168',ed:'#d8451a',p:28},
 {id:1,n:'이상해씨',r:33,bg:'#86eb9c',ed:'#229644',p:42},
 {id:94,n:'팬텀',r:38,bg:'#cba0ff',ed:'#6b38d9',p:60},
 {id:149,n:'망나뇽',r:43.5,bg:'#ffba5e',ed:'#c85610',p:85},
 {id:143,n:'잠만보',r:49,bg:'#6de2da',ed:'#187b8a',p:120},
 {id:150,n:'뮤츠',r:55,bg:'#f5b5ff',ed:'#ad28df',p:200}
];
const MG_B={8:400,9:900,10:2000,11:3000}; // 아홉 번째 포켓몬부터는 만들 때마다 큰 보너스 (11은 마지막 둘이 만나 터질 때)
const MG_NOTES=[523,587,659,784,880,1046,1175,1318,1568,1760,2093];
function townMergeGeo(){
 const vw=api.TW.vw,vh=api.TW.vh,yo=gmYo();
 const tryH=Math.max(110,vh-(yo+11)-8),trySc=Math.min(tryH/MG_H,(vw-20)/MG_W),wide=(vw-MG_W*trySc)/2>=86;
 if(wide){
  const top=yo+11,bot=8,sc=Math.min((vh-top-bot)/MG_H,(vw-184)/MG_W),bw=Math.round(MG_W*sc),bh=Math.round(MG_H*sc);
  const bx=Math.round((vw-bw)/2),by=Math.round(top+Math.max(0,(vh-top-bot-bh)/2));
  return{vw,vh,yo,sc,bx,by,bw,bh,wide:true,stripY:0};
 }
 const top=yo+38,bot=28,sc=Math.min((vh-top-bot)/MG_H,(vw-12)/MG_W),bw=Math.round(MG_W*sc),bh=Math.round(MG_H*sc);
 const bx=Math.round((vw-bw)/2),by=Math.round(top+Math.max(0,(vh-top-bot-bh)/2));
 return{vw,vh,yo,sc,bx,by,bw,bh,wide:false,stripY:Math.min(vh-12,by+bh+15)};
}
function townMergePickTier(g){
 const maxD=g.drops<3?2:(g.drops<8?3:4),w=[30,26,20,15,9];
 let tot=0;for(let i=0;i<=maxD;i++)tot+=w[i];
 let r=(g.rng?g.rng():Math.random())*tot;
 for(let i=0;i<=maxD;i++){r-=w[i];if(r<=0)return i;}
 return 0;
}
function townMergeInit(g){
 MG_T.forEach(t=>{try{gmPetLoad(t.id);}catch(e){}});
 g.balls=[];g.rings=[];g.drops=0;g.merges=0;g.maxT=0;g.chain=0;g.chainT=0;g.overT=0;g.overBeep=0;g.cd=0;g.birthPop=null;g._mAim=0;
 g.curT=townMergePickTier(g);g.nextT=townMergePickTier(g);g.ax=MG_W/2;
}
function townMergeDrop(g){
 if(!g||g.spec||g.st!=='run'||g.balls.length>=60)return false;
 if(g.cd>0){if(g.cd<=260)g._dq={x:g.ax};return false;} // 준비되기 직전에 놓은 것은 기억했다가 준비되자마자 그 자리에 떨어뜨려요
 const t=g.curT|0,T=MG_T[t]||MG_T[0],r=T.r;
 const x=Math.max(r+.5,Math.min(MG_W-r-.5,g.ax));
 g.balls.push({x,y:11,vx:0,vy:28,r,t,ang:0,av:0,age:0,popT:0,dead:0});
 g.drops++;g.curT=g.nextT;g.nextT=townMergePickTier(g);g.cd=380;
 const nr=(MG_T[g.curT|0]||MG_T[0]).r;
 g.ax=Math.max(nr+.5,Math.min(MG_W-nr-.5,g.ax));
 gmTone(360+t*28,.055,'triangle',.045,0,240);
 return true;
}
function townMergeUpdate(g,dt){
 const s=Math.min(dt,45)/1000;
 const mv=(api.TW.held.indexOf(3)>=0?1:0)-(api.TW.held.indexOf(2)>=0?1:0);
 const cr=(MG_T[g.curT|0]||MG_T[0]).r;
 if(mv)g.ax=Math.max(cr+.5,Math.min(MG_W-cr-.5,g.ax+mv*155*s));
 if(g.cd>0)g.cd=Math.max(0,g.cd-dt);
 if(g._dq&&g.cd<=0){const a=g.ax;g.ax=g._dq.x;g._dq=null;townMergeDrop(g);const r=(MG_T[g.curT|0]||MG_T[0]).r;g.ax=Math.max(r+.5,Math.min(MG_W-r-.5,a));}
 if(g.chainT>0){g.chainT-=dt;if(g.chainT<=0){g.chain=0;g.combo=0;g.mul=1;}}
 if(g.cp>0)g.cp=Math.max(0,g.cp-dt);
 if(g.birthPop){g.birthPop.t-=dt;if(g.birthPop.t<=0)g.birthPop=null;}
 if(g.catches){for(let i=g.catches.length-1;i>=0;i--){g.catches[i].t+=dt;if(g.catches[i].t>=700)g.catches.splice(i,1);}}
 for(let i=g.rings.length-1;i>=0;i--){g.rings[i].t-=dt;if(g.rings[i].t<=0)g.rings.splice(i,1);}
 const STEPS=3,sub=s/STEPS,merges=[];
 for(let stp=0;stp<STEPS;stp++){
  const bs=g.balls,n=bs.length,drag=Math.exp(-1.1*sub),ad=Math.exp(-3.6*sub);
  for(let i=0;i<n;i++){
   const b=bs[i];if(b.dead)continue;
   b.vy+=560*sub;b.vx*=drag;b.x+=b.vx*sub;b.y+=b.vy*sub;
   b.ang=Math.max(-.36,Math.min(.36,b.ang+b.av*sub));b.av*=ad;
  }
  for(let it=0;it<4;it++){
   for(let i=0;i<n;i++){
    const b=bs[i];if(b.dead)continue;
    if(b.x<b.r){b.x=b.r;if(b.vx<0)b.vx=-b.vx*.18;}
    else if(b.x>MG_W-b.r){b.x=MG_W-b.r;if(b.vx>0)b.vx=-b.vx*.18;}
    if(b.y>MG_H-b.r){b.y=MG_H-b.r;if(b.vy>0)b.vy=-b.vy*.16;b.vx*=.94;b.av+=(b.vx/Math.max(10,b.r))*.08;}
   }
   for(let i=0;i<n;i++){
    const a=bs[i];if(a.dead)continue;
    for(let j=i+1;j<n;j++){
     const b=bs[j];if(b.dead)continue;
     const dx=b.x-a.x,dy=b.y-a.y,minD=a.r+b.r,d2=dx*dx+dy*dy;
     if(a.t===b.t){
      const mD=minD+.6;
      if(d2<mD*mD){
       a.dead=b.dead=1;
       merges.push({t:a.t,x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:(a.vx+b.vx)*.35,vy:Math.min(-42,(a.vy+b.vy)*.35-52)});
       break;
      }
      continue;
     }
     if(d2<minD*minD){
      const d=Math.sqrt(d2)||.001,nx=dx/d,ny=dy/d,ov=minD-d;
      const ima=1/(a.r*a.r),imb=1/(b.r*b.r),ims=ima+imb,corr=ov*.84/ims;
      a.x-=nx*corr*ima;a.y-=ny*corr*ima;b.x+=nx*corr*imb;b.y+=ny*corr*imb;
      const rvn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
      if(rvn<0){
       const imp=-(1+.16)*rvn/ims;
       a.vx-=imp*nx*ima;a.vy-=imp*ny*ima;b.vx+=imp*nx*imb;b.vy+=imp*ny*imb;
       const tx2=-ny,ty2=nx,rvt=(b.vx-a.vx)*tx2+(b.vy-a.vy)*ty2;
       a.av-=rvt*.005;b.av+=rvt*.005;
      }
     }
    }
   }
  }
 }
 if(merges.length){
  gmCompact(g.balls,b=>!b.dead);
  const Q=townMergeGeo();
  for(const m of merges){
   g.merges++;g.chain=g.chainT>0?g.chain+1:1;g.chainT=1350;g.combo=g.chain;
   const cmul=1+Math.min(2,(g.chain-1)*.25);g.mul=Math.round(cmul*10)/10;
   if(g.combo>g.maxc)g.maxc=g.combo;
   const sx=Q.bx+m.x*Q.sc,sy=Q.by+m.y*Q.sc;
   if(m.t>=MG_T.length-1){
    const pts=Math.round(350*cmul)+MG_B[11];g.score+=pts;g.sp=260;g.cp=260;g.flash=280;g.fc='#f5b5ff';g.shake=220;
    gmBurst(g,sx,sy,['#f5b5ff','#ffd23f','#7ad7ff','#7dffb0','#fff'],26,115);
    g.rings.push({x:m.x,y:m.y,r:55,c:'#f5b5ff',t:420,m:420,big:1});
    gmBirth(g,MG_T[MG_T.length-1].id,'뮤츠 대폭발!',{sub:'+'+pts,at:{x:Q.bx+Q.bw/2,y:Q.by+Q.bh*.3,w:Q.bw-10},st:'rainbow',z:44,sz:20,d:1300});gmConf(g,Q.bx+Q.bw/2,Q.by+Q.bh*.4,50,{up:200,w:Q.bw*.8});gmFxSpr(g,'k_fx_boom',sx,sy,40,120,{d:520});for(let i=0;i<3;i++)gmRing(g,sx,sy,70+i*34,['#f5b5ff','#ffd23f','#7ad7ff'][i],460+i*150);
    for(const o of g.balls){const dx=o.x-m.x,dy=o.y-m.y,d=Math.hypot(dx,dy)||1;if(d<130){const f=(1-d/130)*180;o.vx+=dx/d*f;o.vy+=dy/d*f-40;}}
    gmTone(1046,.1,'triangle',.07);gmTone(1318,.12,'triangle',.07,.07);gmTone(1568,.16,'triangle',.075,.14);gmTone(2093,.24,'triangle',.08,.22);
   }else{
    const nt=m.t+1,NT=MG_T[nt],nr=NT.r;
    const nx=Math.max(nr,Math.min(MG_W-nr,m.x)),ny=Math.max(nr+4,Math.min(MG_H-nr,m.y));
    g.balls.push({x:nx,y:ny,vx:m.vx,vy:m.vy,r:nr,t:nt,ang:0,av:0,age:400,popT:260,dead:0});
    const bn=MG_B[nt]|0,pts=Math.round(NT.p*cmul)+bn;g.score+=pts;g.sp=220;g.cp=220;
    const fq=MG_NOTES[Math.min(MG_NOTES.length-1,nt)]*(1+Math.min(.22,(g.chain-1)*.04));
    gmTone(fq,.09+nt*.008,'triangle',.055,0,fq*1.18);
    if(nt>=6)gmTone(fq*1.5,.12,'sine',.045,.05);
    gmBurst(g,sx,sy,[NT.bg,NT.ed,'#fff','#ffd23f'],8+Math.min(14,nt*2),55+nt*5);
    {const R0=nr*Q.sc,big=nt>=6;gmShard(g,sx,sy,[NT.bg,'#ffffff',NT.ed,'#ffd23f'],7+nt*2,58+nt*9);gmRing(g,sx,sy,R0*(big?2.5:1.95),NT.bg,big?470:340);if(nt>=2)gmFxSpr(g,big?'t_hit_perf':'t_hit_star',sx,sy,R0*1.5,R0*(big?3.5:2.9),{d:big?460:340});}
    g.rings.push({x:nx,y:ny,r:nr,c:NT.bg,t:300,m:300,big:nt>=7?1:0});
    gmPop(g,sx,sy-nr*Q.sc*.4,'+'+pts,g.chain>=5?'#ff7ad9':g.chain>=2?'#ffd23f':NT.bg,Math.min(15,9+nt*.6));if(!bn)gmPraise(g,g.chain);else if(nt<=g.maxT)gmBirth(g,NT.id,NT.n+' 보너스!',{sub:'+'+pts,sz:15,d:1000,st:'gold'});
    if(nt>=7)g.shake=Math.max(g.shake,110);
    if(nt>g.maxT){
     g.maxT=nt;
     if(nt>=4)gmBirth(g,NT.id,NT.n+' 탄생!',{sub:bn?'큰 보너스 +'+pts:undefined,sz:nt>=7?16:14,d:nt>=7?1200:950,st:nt>=8?'rainbow':'gold'});
     if(nt>=5){gmConf(g,Q.bx+Q.bw/2,Q.by-6,14+nt*3,{up:95,w:Q.bw*.8});gmTone(784,.08,'triangle',.06);gmTone(1046,.1,'triangle',.06,.07);gmTone(1568,.18,'triangle',.065,.14);}
    }
   }
  }
 }
 let danger=false;
 for(let i=0;i<g.balls.length;i++){
  const b=g.balls[i];b.age+=dt;if(b.popT>0)b.popT=Math.max(0,b.popT-dt);
  if(b.age>=950&&b.y-b.r<MG_LINE)danger=true;
 }
 if(danger){
  g.overT+=dt;
  if(g.overT>=600){g.overBeep+=dt;if(g.overBeep>=450){g.overBeep=0;gmTone(g.overT>1500?880:620,.05,'square',.035);}}
  if(g.overT>=2200){townGmOver(g);return;}
 }else{g.overT=Math.max(0,g.overT-dt*2.5);g.overBeep=0;}
}
const _MG_ST=Object.create(null);
function townMergeBallStamp(tier,rad){
 const T=MG_T[tier]||MG_T[0],k=api.TW.k||2,R=Math.max(3,rad||T.r),rk=Math.round(R*2);
 const key=(tier|0)+'_'+rk+'_'+k,snap=gmPetSnap(T.id),src=snap?snap._src:'';
 let cv=_MG_ST[key];
 if(cv&&cv._src===src)return cv;
 const W=Math.ceil(R*2+4),pw=Math.max(8,Math.round(W*k));
 if(!cv)cv=document.createElement('canvas');
 cv.width=pw;cv.height=pw;
 const c=cv.getContext('2d'),cx=W/2,cy=W/2;
 c.setTransform(k,0,0,k,0,0);
 c.fillStyle='#180f2e';c.beginPath();c.arc(cx,cy,R+1.1,0,6.283);c.fill();
 const gr=c.createRadialGradient(cx-R*.3,cy-R*.35,R*.1,cx,cy,R);
 gr.addColorStop(0,'#ffffff');gr.addColorStop(.28,T.bg);gr.addColorStop(1,T.ed);
 c.fillStyle=gr;c.beginPath();c.arc(cx,cy,R,0,6.283);c.fill();
 if(snap){
  c.save();c.beginPath();c.arc(cx,cy,Math.max(2,R-.4),0,6.283);c.clip();
  c.imageSmoothingEnabled=true;try{c.imageSmoothingQuality='high';}catch(e){}
  const sz=R*1.86;c.drawImage(snap,cx-sz/2,cy-sz/2,sz,sz);
  c.restore();
 }else{
  c.fillStyle='#1d1236';c.font=Math.max(6,Math.round(R*.95))+'px Jua, "Noto Sans KR", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(T.n[0],cx,cy+1);
 }
 c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=Math.max(.8,R*.075);c.lineCap='round';
 c.beginPath();c.arc(cx,cy,R*.78,Math.PI*1.12,Math.PI*1.48);c.stroke();
 cv._src=src;cv._W=W;_MG_ST[key]=cv;return cv;
}
function townMergeBallDraw(g,tier,cx,cy,rad,ang,popT,ts,low,alpha){
 const pop=popT>0?1+Math.sin((1-popT/260)*Math.PI)*.24:1,R=Math.max(3,rad*pop);
 const al=alpha!=null?alpha:1,st=townMergeBallStamp(tier,rad),W=st._W*pop;
 if(tier>=8&&!low){
  const pu=.5+.5*Math.sin(ts/190+tier);
  g.globalAlpha=al*(.22+pu*.22);
  g.fillStyle=tier===10?'#f5b5ff':(tier===9?'#6de2da':'#ffd23f');
  g.beginPath();g.arc(cx,cy,R+2.6+pu*2,0,6.283);g.fill();
  if(tier===10){for(let k=0;k<4;k++){const a=ts/500+k*1.57;g.fillStyle=k%2?'#ffd23f':'#fff';g.beginPath();g.arc(cx+Math.cos(a)*(R+2.5),cy+Math.sin(a)*(R+2.5),1.5,0,6.283);g.fill();}}
  g.globalAlpha=1;
 }
 const useRot=Math.abs(ang||0)>=.015;
 if(!useRot){
  if(al!==1)g.globalAlpha=al;
  if(pop===1){
   g.drawImage(st,Math.round(cx-W/2),Math.round(cy-W/2),W,W);
  }else{
   g.imageSmoothingEnabled=true;
   g.drawImage(st,cx-W/2,cy-W/2,W,W);
   g.imageSmoothingEnabled=false;
  }
  if(al!==1)g.globalAlpha=1;
 }else{
  g.save();if(al!==1)g.globalAlpha=al;g.translate(cx,cy);g.rotate(ang);
  g.imageSmoothingEnabled=true;
  g.drawImage(st,-W/2,-W/2,W,W);
  g.imageSmoothingEnabled=false;g.restore();
 }
}
function townMergeDraw(g,G,tx,vw,vh,yo,ts){
 const Q=townMergeGeo(),{bx,by,bw,bh,sc,wide,stripY}=Q,low=!!S.meta.settings.lowfx;
 const bg=gmGrad(g,'mg_bg_'+vh,c=>{const b=c.createLinearGradient(0,0,0,vh);b.addColorStop(0,'#1b103a');b.addColorStop(.55,'#2c1957');b.addColorStop(1,'#130b2c');return b;});
 g.fillStyle=bg;g.fillRect(0,0,vw,vh);
 if(!low){
  for(let i=0;i<10;i++){
   const ox=(i*53+Math.sin(ts/(2600+i*240)+i)*16+vw)%vw,oy=(i*37+ts/(55+i*6))%vh,rr=5+(i%4)*3;
   g.fillStyle=i%2?'rgba(255,210,120,.05)':'rgba(170,130,255,.06)';g.beginPath();g.arc(ox,oy,rr,0,6.283);g.fill();
  }
 }
 // 유리병 외곽 & 배경
 const jr=Math.round(9*sc),ly=Math.round(by+MG_LINE*sc);
 g.fillStyle='rgba(12,8,34,.78)';gmRRect(g,bx,by,bw,bh,jr);g.fill();
 g.fillStyle='rgba(255,255,255,.045)';g.fillRect(bx+3,by+4,Math.max(3,Math.round(bw*.05)),bh-12);
 g.fillRect(bx+bw-Math.max(5,Math.round(bw*.07)),by+4,Math.max(2,Math.round(bw*.025)),bh-12);
 // 위험선 (넘침 카운트다운 시 빨간 경고)
 const dang=G.overT>0,dPulse=.5+.5*Math.sin(ts/110);
 if(dang){
  g.fillStyle='rgba(255,60,96,'+(.14+dPulse*.14)+')';g.fillRect(bx+1,by+1,bw-2,ly-by);
 }
 g.save();g.strokeStyle=dang?'rgba(255,77,109,'+(.72+dPulse*.28)+')':'rgba(255,150,185,.38)';g.lineWidth=dang?1.8:1;g.setLineDash([4,3]);
 g.beginPath();g.moveTo(bx+3,ly);g.lineTo(bx+bw-3,ly);g.stroke();g.restore();
 // 낙하 가이드 & 착지 위치 미리보기
 const curT=G.curT|0,CT=MG_T[curT]||MG_T[0],cr=CT.r;
 const dx=bx+G.ax*sc,dy=by+11*sc;
 if(G.st==='run'&&G.cd<=0){
  let landY=MG_H-cr;
  for(let i=0;i<G.balls.length;i++){
   const b=G.balls[i],ddx=Math.abs(b.x-G.ax),sum=b.r+cr;
   if(ddx<sum){const cy=b.y-Math.sqrt(sum*sum-ddx*ddx);if(cy<landY)landY=cy;}
  }
  const lx=Math.round(dx),ly1=Math.round(dy+cr*sc*.7),ly2=Math.round(by+landY*sc);
  if(ly2>ly1){
   g.save();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;g.setLineDash([3,3]);
   g.beginPath();g.moveTo(lx,ly1);g.lineTo(lx,ly2);g.stroke();g.restore();
  }
  if(landY>14){
   g.save();g.strokeStyle=CT.bg;g.globalAlpha=.34;g.lineWidth=1.2;g.setLineDash([2,2]);
   g.beginPath();g.arc(dx,by+landY*sc,cr*sc,0,6.283);g.stroke();g.restore();
  }
 }
 // 유리병 속 포켓몬 구슬들
 for(let i=0;i<G.balls.length;i++){
  const b=G.balls[i];
  townMergeBallDraw(g,b.t,bx+b.x*sc,by+b.y*sc,b.r*sc,b.ang,b.popT,ts,low,1);
 }
 // 합체 충격파 링
 for(let i=0;i<G.rings.length;i++){
  const r=G.rings[i],k=1-r.t/r.m;
  g.save();g.globalAlpha=(1-k)*.85;g.strokeStyle=r.c;g.lineWidth=r.big?2.4:1.6;
  g.beginPath();g.arc(bx+r.x*sc,by+r.y*sc,(r.r+k*(r.big?26:16))*sc,0,6.283);g.stroke();g.restore();
 }
 // 몬스터볼에 쏙 들어가 위로 올라가는 작은 포켓몬 (아이템)
 if(G.catches)for(const c of G.catches){
  const k=Math.max(0,c.t/700),x=bx+c.x*sc,r=c.r*sc,up=Math.max(0,(k-.42)/.58),y=by+c.y*sc-up*up*46*sc;
  if(k<.3)townMergeBallDraw(g,c.k,x,y,r*(1-k/.3*.8),0,0,ts,low,1);
  if(k>.14){const z=Math.max(9,r*1.5)*Math.min(1,(k-.14)/.14);gmDraw(g,'k_ball_n',x,y,z,z,{center:true,alpha:Math.min(1,(1-k)/.3)});}
 }
 // 유리병 테두리 (위쪽 입구는 트여 있고 좌·하·우 골드 프레임)
 g.save();g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.moveTo(bx,by);g.lineTo(bx,by+bh-jr);g.arcTo(bx,by+bh,bx+jr,by+bh,jr);g.lineTo(bx+bw-jr,by+bh);g.arcTo(bx+bw,by+bh,bx+bw,by+bh-jr,jr);g.lineTo(bx+bw,by);{const o=Math.min(3,7/api.TW.s+.8);g.strokeStyle=api.GT.f0;g.lineWidth=o;g.stroke();g.strokeStyle=api.GT.f1;g.lineWidth=o*.46;g.stroke();}
 g.fillStyle=api.GT.f0;gmRRect(g,bx-3.5,by-2.5,7,5,2);g.fill();gmRRect(g,bx+bw-3.5,by-2.5,7,5,2);g.fill();g.fillStyle=api.GT.f1;gmRRect(g,bx-2.5,by-1.5,5,3,1.2);g.fill();gmRRect(g,bx+bw-2.5,by-1.5,5,3,1.2);g.fill();
 g.restore();
 // 드롭퍼 (현재 손에 쥔 포켓몬)
 if(G.st==='run'||G.st==='ready'||G.st==='count'){
  const scIn=G.cd>0?Math.max(.25,1-G.cd/380):1,bob=Math.sin(ts/220)*1.2;
  g.fillStyle='#ffd23f';g.beginPath();g.moveTo(dx,by-1);g.lineTo(dx-4,by-6);g.lineTo(dx+4,by-6);g.closePath();g.fill();
  townMergeBallDraw(g,curT,dx,dy+bob,cr*sc*scIn,0,0,ts,low,G.cd>0?.78:1);
 }
 // 넘침 경고 카운트다운 배지
 if(dang&&G.st==='run'){
  const f=Math.max(0,1-G.overT/2200),lw2=(bw-6)*f;
  g.strokeStyle='#ff5a6e';g.lineWidth=2.2;g.beginPath();g.moveTo(bx+bw/2-lw2/2,ly);g.lineTo(bx+bw/2+lw2/2,ly);g.stroke(); // 남은 시간만큼 줄어드는 빨간 줄
  tx('넘쳐요! '+(f*2.2).toFixed(1)+'초',bx+bw/2,ly+9,10,'#ffd9dd');
 }
 if(wide)gmCombo(g,G,Math.max(4,bx-80),by+Math.min(84,bh*.42),ts,{lb:'연쇄!',z:.92});else gmCombo(g,G,bx+(G.vs&&by-21-(Math.min(by-9,yo+37)-8)<13?48:2),by-21,ts,{lb:'연쇄!',z:.95});
 // NEXT 미리보기 & 11단계 진화 도감 (데스크톱 사이드 패널 / 모바일 콤팩트 바)
 let msk=0;for(let i=0;i<MG_T.length;i++)if(gmPetSnap(MG_T[i].id))msk|=(1<<i);
 if(wide){
  // 왼쪽: 다음에 나올 포켓몬 · 오른쪽: 진화 순서 (작은 것부터 아래로)
  const lx=bx-64;
  gmCard(g,lx,by+2,52,50,'card');
  tx('다음',lx+26,by+11,8,api.GT.cm,'center',1);
  townMergeBallDraw(g,G.nextT|0,lx+26,by+31,13,0,0,ts,low,1);
  const rw2=24,rx=bx+bw+12,rh=Math.min(bh-4,MG_T.length*18+6);
  const dexCv=gmCacheHi('mg_dex2_'+rw2+'_'+rh+'_'+(G.maxT|0)+'_'+msk+'_'+api.TW.s,rw2+1,rh+3,c=>{
   gmCard(c,0,0,rw2,rh,'card');const rowH=(rh-6)/MG_T.length;
   for(let i=0;i<MG_T.length;i++)townMergeBallDraw(c,i,rw2/2,3+(i+.5)*rowH,Math.min(8,rowH*.42),0,0,0,true,i<=(G.maxT|0)?1:.34);
  });
  g.drawImage(dexCv,rx,by+2,rw2+1,rh+3);
 }else{
  // 휴대폰: 병 위 오른쪽에 '다음', 병 아래에 진화 순서
  const nw=58,nh=27,nx=bx+bw-nw,ny=by-nh-8;
  gmCard(g,nx,ny,nw,nh,'card');
  tx('다음',nx+17,ny+nh/2,10,api.GT.cm,'center',1);
  townMergeBallDraw(g,G.nextT|0,nx+nw-16,ny+nh/2,10,0,0,ts,true,1);
  const sh=20,sy=stripY-sh/2;
  const stCv=gmCacheHi('mg_stp2_'+bw+'_'+sh+'_'+(G.maxT|0)+'_'+msk+'_'+api.TW.s,bw,sh+2,c=>{
   gmCard(c,0,0,bw,sh,'card');const step=(bw-8)/MG_T.length;
   for(let i=0;i<MG_T.length;i++)townMergeBallDraw(c,i,4+(i+.5)*step,sh/2,Math.min(7,step*.42),0,0,0,true,i<=(G.maxT|0)?1:.34);
  });
  g.drawImage(stCv,bx,sy,bw,sh+2);
 }
}

return {
 MG_W, MG_T, townMergeGeo, townMergeInit, townMergeDrop, townMergeUpdate, _MG_ST, townMergeDraw
};
};
