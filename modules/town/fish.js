'use strict';
window.TownModules.fish = function(api){
const {
 gmTone, gmCacheCv, gmBurst, gmClean, gmYo, gmPop, gmSpot, gmHype, gmRing, gmFxSpr, gmConf,
 gmPetLoad, gmPetSnap, gmPetDraw, gmRRect, gmCard, gmBar, gmFishLoad, gmPickLegend
} = api;

// =====================================================================
// 🎣 포켓몬 낚시왕 — 캐스팅 파워 · 입질 챔질 · 릴링 대결 · 물/전설 포켓몬 12종
// =====================================================================
const FS_R=[
 {n:'일반',c:'#7ad7ff'},
 {n:'고급',c:'#7dffb0'},
 {n:'희귀',c:'#d4a8ff'},
 {n:'전설',c:'#ffd23f'}
];
const FS_T=[
 {id:129,n:'잉어킹',r:0,pts:35,cm:[55,115],spd:.40,zw:.35,fill:48},
 {id:54,n:'고라파덕',r:0,pts:45,cm:[65,105],spd:.46,zw:.34,fill:46},
 {id:60,n:'발챙이',r:0,pts:45,cm:[45,85],spd:.48,zw:.34,fill:46},
 {id:79,n:'야돈',r:0,pts:55,cm:[95,150],spd:.38,zw:.35,fill:44},
 {id:7,n:'꼬부기',r:1,pts:75,cm:[45,75],spd:.56,zw:.31,fill:42},
 {id:116,n:'쏘드라',r:1,pts:80,cm:[35,65],spd:.60,zw:.31,fill:41},
 {id:120,n:'별가사리',r:1,pts:85,cm:[65,105],spd:.62,zw:.30,fill:40},
 {id:134,n:'샤미드',r:2,pts:140,cm:[85,135],spd:.74,zw:.28,fill:37},
 {id:131,n:'라프라스',r:2,pts:165,cm:[210,295],spd:.70,zw:.29,fill:36},
 {id:9,n:'거북왕',r:2,pts:175,cm:[145,195],spd:.76,zw:.28,fill:36},
 {id:130,n:'갸라도스',r:3,pts:260,cm:[550,740],spd:.86,zw:.26,fill:33},
 {id:151,n:'뮤',r:3,pts:340,cm:[35,65],spd:.92,zw:.25,fill:32}
];
function townFishGeo(){
 const vw=api.TW.vw,vh=api.TW.vh,yo=gmYo();
 const wide=vw>=vh*1.25&&vw>=300;
 if(wide){
 const waterY=Math.round(yo+(vh-yo)*.36),pierW=Math.round(Math.max(66,vw*.2)),pierY=waterY-7;
  const bw=Math.min(264,vw-24),bh=46,bx=Math.round((vw-bw)/2),by=vh-bh-7;
  return{vw,vh,yo,wide:true,waterY,pierW,pierY,rodX:pierW-15,rodY:pierY-6,tipX:pierW+30,tipY:pierY-Math.min(44,(waterY-yo)*.72),
   castMinX:pierW+44,castMaxX:vw-28,castY:waterY+4,bar:{x:bx,y:by,w:bw,h:bh},btn:null};
 }
 const waterY=Math.round(yo+Math.max(70,Math.min(104,(vh-yo-96)*.31))),pierW=Math.round(Math.min(72,vw*.31)),pierY=waterY-6;
 const bw=vw-14,bh=42,bx=7,by=vh-94;
 return{vw,vh,yo,wide:false,waterY,pierW,pierY,rodX:pierW-10,rodY:pierY-5,tipX:pierW+22,tipY:pierY-Math.min(46,(waterY-yo)*.55),
  castMinX:pierW+30,castMaxX:vw-16,castY:waterY+4,bar:{x:bx,y:by,w:bw,h:bh},btn:{x:7,y:vh-47,w:vw-14,h:41}};
}
function townFishInit(g){
 gmFishLoad();
 FS_T.forEach(t=>{try{gmPetLoad(t.id);}catch(e){}});
 g.phase='cast';g.castPh=0;g.castP=0;g.castQ=0;g.hold=0;
 g.flyT=0;g.bx=0;g.by=0;g.bobDip=0;g.waitT=0;g.nibT=0;g.biteT=0;
 g.fish=null;g.fPos=.5;g.fTgt=.5;g.fWait=0;g.zPos=.35;g.zVel=0;g.zw=.32;g.prog=0;g.reelTick=0;
 g.catchT=0;g.catchInfo=null;g.caught=0;g.bestFish=null;g.recent=[];g.ripples=[];g.splashes=[];g.msg=null;
 g.combo=0;g.maxc=0;g.mul=1;
 // 물속을 헤엄치는 물고기 그림자들
 const r=g.rng||Math.random;
 g.shadows=[];
 for(let i=0;i<6;i++){
  g.shadows.push({nx:.25+r()*.7,ny:.15+r()*.72,vx:(r()<.5?-1:1)*(.04+r()*.05),sz:7+r()*8,gold:i===5?1:0,ph:r()*6.28});
 }
}
function townFishPickSpecies(g,castQ){
 const rng=g.rng||Math.random;
 const w=castQ===2?[14,28,36,22]:(castQ===1?[34,34,24,8]:[58,28,12,2]);
 let tot=0;for(const v of w)tot+=v;
 let roll=rng()*tot,tier=0;
 for(let i=0;i<w.length;i++){roll-=w[i];if(roll<=0){tier=i;break;}}
 const pool=FS_T.filter(f=>f.r===tier);
 return pool[Math.floor(rng()*pool.length)]||FS_T[0];
}
function townFishSplash(g,x,y,n,col){
 const lo=!!S.meta.settings.lowfx,cnt=Math.ceil(n*(lo?.4:1)),sLim=lo?16:40;
 if(g.splashes.length+cnt>sLim){const rm=g.splashes.length+cnt-sLim;if(rm>=g.splashes.length)g.splashes.length=0;else g.splashes.splice(0,rm);}
 for(let i=0;i<cnt;i++){
  const a=-Math.PI*(.15+Math.random()*.7),sp=35+Math.random()*65;
  g.splashes.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,m:360+Math.random()*240,c:col||'#d4f4ff'});
 }
 if(g.ripples.length>=14)g.ripples.shift();
 g.ripples.push({x,y,r:4,m:26+n*1.2,t:0,d:520,c:col||'rgba(210,245,255,.75)'});
}
function townFishCast(g){
 const Q=townFishGeo(),p=g.castP;
 const castQ=(p>=.74&&p<=.96)?2:(p>=.42?1:0);
 g.castQ=castQ;
 g.bx=Q.castMinX+(Q.castMaxX-Q.castMinX)*Math.max(.08,Math.min(.98,p));
 g.by=Q.castY+(castQ===2?1:(castQ===1?0:-1));
 g.flyT=220;g.phase='fly';g.bobDip=0;
 gmTone(340+p*220,.09,'triangle',.05,0,580+p*220);
 if(castQ===2){
  g.score+=15;g.sp=180;
  const px=Math.max(60,Math.min(Q.vw-(Q.wide?82:58),g.bx)),py=Math.max(Q.waterY+14,g.by-18);
  gmHype(g,'황금 던지기! +15','gold',{sz:15,d:750,wave:.7});gmRing(g,g.bx,g.by,34,'#ffd23f',460);gmFxSpr(g,'k_fx_gold',g.bx,g.by-10,24,72,{d:520,wait:200});
  gmTone(784,.08,'sine',.055,.04,1175);
 }
}
function townFishHook(g){
 const Q=townFishGeo(),fast=g.biteT>=760;
 g.phase='reel';g.hold=1;
 g.fPos=.45+(g.rng?g.rng()-.5:Math.random()-.5)*.3;g.fTgt=g.fPos;g.fWait=260;
 g.zw=g.fish.zw;g.zPos=Math.max(0,Math.min(1-g.zw,g.fPos-g.zw/2));g.zVel=0;
 g.prog=fast?44:28;g.reelTick=0;
 townFishSplash(g,g.bx,g.by,14,g.fish.r>=3?'#ffd23f':'#d4f4ff');
 const px=Math.max(58,Math.min(Q.vw-(Q.wide?78:56),g.bx)),py=Math.max(Q.waterY+14,g.by-18);
 if(fast){
  g.score+=15;g.sp=180;
  gmHype(g,'번개 챔질! +15','rainbow',{sz:16,d:750,wave:.8});gmFxSpr(g,'r_npop2',g.bx,g.by,26,86,{d:480});
  gmTone(880,.08,'triangle',.06,0,1318);
 }else{
  gmHype(g,'걸렸다!','aqua',{sz:16,d:650});gmFxSpr(g,'r_npop1',g.bx,g.by,22,64,{d:420});
  gmTone(659,.08,'triangle',.055,0,988);
 }
}
function townFishCompleteCatch(g){
 const f=g.fish,rng=g.rng||Math.random,Q=townFishGeo();
 const cm=Math.round(f.cm[0]+rng()*(f.cm[1]-f.cm[0]));
 const big=cm>=f.cm[0]+(f.cm[1]-f.cm[0])*.78;
 g.combo++;if(g.combo>g.maxc)g.maxc=g.combo;
 const cmul=Math.min(3,1+(g.combo-1)*.25);g.mul=Math.round(cmul*10)/10;
 const pts=Math.round(f.pts*(big?1.25:1)*cmul);
 g.score+=pts;g.caught++;g.sp=240;g.cp=220;if(g._fb)g.bait=g._fb=0; // 떡밥은 전설을 낚으면 없어져요 (놓치면 그대로 남아요)
 const tBon=f.r>=3?4000:(f.r===2?2000:0);
 if(tBon)g.rt=Math.max(0,g.rt-tBon);
 const info={f,cm,big,pts,tBon};
 g.catchInfo=info;g.catchT=900;g.phase='catch';g.hold=0;
 if(!g.bestFish||f.r>g.bestFish.f.r||(f.r===g.bestFish.f.r&&cm>g.bestFish.cm))g.bestFish=info;
 g.recent.unshift(f.id);if(g.recent.length>4)g.recent.length=4;
 townFishSplash(g,g.bx,g.by,f.r>=2?22:14,FS_R[f.r].c);
 gmBurst(g,g.bx,g.by-16,[FS_R[f.r].c,'#fff','#ffd23f'],f.r>=2?22:12,f.r>=2?105:75);
 if(f.r>=2){g.flash=240;g.fc=FS_R[f.r].c;g.shake=130;}
 const px=Math.max(60,Math.min(Q.vw-(Q.wide?82:58),g.bx)),py=Math.max(Q.waterY+14,g.by-20);
 if(window.ARCFISH&&window.ARCFX){gmHype(g,f.r>=3?'전설의 포켓몬!':f.r===2?'희귀한 포켓몬!':'+'+pts,['aqua','green','purple','rainbow'][f.r],{at:gmSpot(g,'sky'),sz:f.r>=2?17:19,d:900,sub:f.r>=2?'+'+pts+(tBon?'  시간 +'+(tBon/1000)+'초':''):'',sst:'gold',wave:f.r>=2?.9:0,p:2});gmConf(g,api.TW.vw/2,Q.waterY+20,f.r>=3?64:f.r===2?36:14,{up:f.r>=2?210:150,w:api.TW.vw*.6});gmRing(g,g.bx,g.by,f.r>=2?80:50,FS_R[f.r].c,520);}
 else gmPop(g,px,py,(big?'👑 대어! ':'')+'+'+pts+(tBon?' · +'+(tBon/1000)+'초':''),FS_R[f.r].c,f.r>=2?11.5:10);
 gmTone(523,.07,'triangle',.06);gmTone(659,.08,'triangle',.06,.06);gmTone(784,.1,'triangle',.06,.12);
 if(f.r>=2)gmTone(1046,.18,'triangle',.07,.18,1318);
}
function townFishPress(g){
 if(!g||g.spec||g.st!=='run')return false;
 if(g.phase==='cast'){townFishCast(g);return true;}
 if(g.phase==='wait'){
  g.combo=0;g.mul=1;g.phase='cast';g.msg={t:750,txt:'너무 빨라요! 💦',c:'#ff9aa8'};
  townFishSplash(g,g.bx,g.by,6,'#bfe8ff');gmTone(230,.06,'triangle',.04,0,165);return true;
 }
 if(g.phase==='bite'){townFishHook(g);return true;}
 if(g.phase==='reel'){g.hold=1;return true;}
 if(g.phase==='catch'&&g.catchT<640){g.phase='cast';g.catchT=0;g.catchInfo=null;return true;}
 return false;
}
function townFishRelease(g){if(g&&g.kind==='fish')g.hold=0;}
function townFishUpdate(g,dt){
 const s=Math.min(dt,45)/1000,rng=g.rng||Math.random;
 if(g.cp>0)g.cp=Math.max(0,g.cp-dt);
 if(g.bobDip>0)g.bobDip=Math.max(0,g.bobDip-dt);
 if(g.msg){g.msg.t-=dt;if(g.msg.t<=0)g.msg=null;}
 // 물결 & 물보라 파티클 업데이트
 for(let i=g.ripples.length-1;i>=0;i--){const rp=g.ripples[i];rp.t+=dt;if(rp.t>=rp.d)g.ripples.splice(i,1);}
 for(let i=g.splashes.length-1;i>=0;i--){const sp=g.splashes[i];sp.t+=dt;sp.x+=sp.vx*s;sp.y+=sp.vy*s;sp.vy+=210*s;if(sp.t>=sp.m)g.splashes.splice(i,1);}
 // 물속 그림자 이동
 for(let i=0;i<g.shadows.length;i++){
  const sh=g.shadows[i];
  if((g.phase==='wait'||g.phase==='bite')&&i===0){
   const Q=townFishGeo(),tx2=(g.bx-Q.pierW)/(Q.vw-Q.pierW+.1),ty2=.26;
   sh.nx+=(tx2-sh.nx)*Math.min(1,s*2.6);sh.ny+=(ty2-sh.ny)*Math.min(1,s*2.6);
  }else{
   sh.nx+=sh.vx*s;
   if(sh.nx<.16){sh.nx=.16;sh.vx=Math.abs(sh.vx);}
   if(sh.nx>.94){sh.nx=.94;sh.vx=-Math.abs(sh.vx);}
  }
 }
 if(g.phase==='cast'){
  g.castPh+=s*3.4;g.castP=.5-.5*Math.cos(g.castPh);
 }else if(g.phase==='fly'){
  g.flyT-=dt;
  if(g.flyT<=0){
   g.phase='wait';
   g.fish=g.bait?gmPickLegend(g):townFishPickSpecies(g,g.castQ);g._fb=g.bait?1:0; // 최고급 떡밥이면 전설이 물어요
   g.waitT=650+rng()*800;
   g.nibT=g.waitT>950?g.waitT*.48:0;
   townFishSplash(g,g.bx,g.by,8,'#d4f4ff');
   gmTone(280,.06,'sine',.045,0,180);
  }
 }else if(g.phase==='wait'){
  g.waitT-=dt;
  if(g.nibT>0&&g.waitT<=g.nibT){
   g.nibT=0;g.bobDip=190;
   townFishSplash(g,g.bx,g.by,4,'#d4f4ff');
   gmTone(390,.04,'sine',.035,0,310);
  }
  if(g.waitT<=0){
   g.phase='bite';g.biteT=1150;g.bobDip=420;
   townFishSplash(g,g.bx,g.by,12,g.fish.r>=2?'#ffd23f':'#fff');
   gmTone(880,.06,'square',.055);gmTone(1175,.09,'square',.055,.06);
  }
 }else if(g.phase==='bite'){
  g.biteT-=dt;
  if(g.biteT<=0){
   g.combo=0;g.mul=1;g.phase='cast';g.msg={t:850,txt:'놓쳤어요… 💦',c:'#ff9aa8'};
   gmTone(240,.1,'triangle',.045,0,140);
  }
 }else if(g.phase==='reel'){
  const f=g.fish;
  // 포켓몬 마커 AI
  g.fWait-=dt;
  if(g.fWait<=0){
   g.fWait=(f.r>=3?360:(f.r===2?450:580))+rng()*420;
   const span=f.r>=2?.48:.34;
   g.fTgt=Math.max(.05,Math.min(.95,g.fPos+(rng()-.5)*2*span));
   if(Math.abs(g.fTgt-g.fPos)<.12)g.fTgt=g.fPos<.5?Math.min(.92,g.fPos+.28):Math.max(.08,g.fPos-.28);
  }
  const df=g.fTgt-g.fPos,step=f.spd*s;
  if(Math.abs(df)<=step)g.fPos=g.fTgt;else g.fPos+=Math.sign(df)*step;
  // 포획 존 1버튼 물리 (누르면 ▶, 떼면 ◀)
  const acc=g.hold?2.65:-2.35;
  g.zVel=Math.max(-1.4,Math.min(1.4,g.zVel+acc*s));
  g.zPos+=g.zVel*s;
  if(g.zPos<0){g.zPos=0;if(g.zVel<0)g.zVel=-g.zVel*.18;}
  if(g.zPos>1-g.zw){g.zPos=1-g.zw;if(g.zVel>0)g.zVel=-g.zVel*.18;}
  // 포획 게이지 증감
  const inZ=g.fPos>=g.zPos-.025&&g.fPos<=g.zPos+g.zw+.025;
  if(inZ){
   g.prog=Math.min(100,g.prog+f.fill*s);
   g.reelTick+=dt;
   if(g.reelTick>=145){g.reelTick=0;gmTone(520+g.prog*4.5,.025,'triangle',.03);townFishSplash(g,g.bx,g.by,2,'#d4f4ff');}
  }else{
   g.prog=Math.max(0,g.prog-22*s);
  }
  if(g.prog>=100){townFishCompleteCatch(g);return;}
  if(g.prog<=0){
   g.combo=0;g.mul=1;g.phase='cast';g.hold=0;g.msg={t:900,txt:'줄이 풀렸어요… 💦',c:'#ff9aa8'};
   gmTone(210,.14,'sawtooth',.04,0,120);
  }
 }else if(g.phase==='catch'){
  g.catchT-=dt;
  if(g.catchT<=0){g.phase='cast';g.catchInfo=null;}
 }
}
function townFishDraw(g,G,tx,vw,vh,yo,ts){
 if(window.ARCFISH&&ARCFISH.ready()){ARCFISH.draw(g,G,tx,vw,vh,yo,ts,townFishGeo());return;}
 const Q=townFishGeo(),{waterY,pierW,pierY,rodX,rodY,tipX,tipY,bar,btn,wide}=Q,low=!!S.meta.settings.lowfx;
 const sunX=Math.round(vw*.72),sunY=Math.round(waterY-22);
 // 1~3 정적 배경 (하늘 + 태양 + 먼 숲 + 호수 + 부두 + 낚싯대 거치대) 오프스크린 캐시
 const bgCv=gmCacheCv('fs_bg_'+vw+'_'+vh+'_'+waterY+'_'+pierW+'_'+pierY,vw,vh,c=>{
  const sky=c.createLinearGradient(0,0,0,waterY);
  sky.addColorStop(0,'#1d3878');sky.addColorStop(.52,'#467ec9');sky.addColorStop(.86,'#92cdf5');sky.addColorStop(1,'#ffe0a6');
  c.fillStyle=sky;c.fillRect(0,0,vw,waterY);
  c.fillStyle='rgba(255,232,158,.24)';c.beginPath();c.arc(sunX,sunY,22,0,6.283);c.fill();
  c.fillStyle='#fff3c4';c.beginPath();c.arc(sunX,sunY,11,0,6.283);c.fill();
  c.fillStyle='#2a6a68';c.beginPath();c.moveTo(0,waterY);
  for(let x=0;x<=vw+20;x+=24)c.lineTo(x,waterY-6-Math.abs(Math.sin(x*.025))*10);
  c.lineTo(vw,waterY);c.closePath();c.fill();
  const wat=c.createLinearGradient(0,waterY,0,vh);
  wat.addColorStop(0,'#2492dc');wat.addColorStop(.32,'#145ca8');wat.addColorStop(1,'#092556');
  c.fillStyle=wat;c.fillRect(0,waterY,vw,vh-waterY);
  c.fillStyle='rgba(255,244,200,.26)';c.fillRect(0,waterY,vw,2);
  c.fillStyle='#59341a';
  c.fillRect(10,pierY+6,5,24);c.fillRect(pierW-12,pierY+6,5,26);
  c.fillStyle='#a66836';c.fillRect(0,pierY,pierW,8);
  c.fillStyle='#d19054';c.fillRect(0,pierY,pierW,3);
  c.fillStyle='#6e4120';for(let px=8;px<pierW;px+=10)c.fillRect(px,pierY,1,8);
  c.fillStyle='#4a2a14';c.fillRect(Math.round(rodX-1.5),Math.round(rodY-1),3.5,Math.max(4,pierY-rodY+3));
  c.fillStyle='#8c562c';c.fillRect(Math.round(rodX-.5),Math.round(rodY),1.5,Math.max(3,pierY-rodY+2));
 });
 g.drawImage(bgCv,0,0);
 // 부드러운 구름 & 햇살 수면 반사
 if(!low){
  g.fillStyle='rgba(255,250,240,.45)';
  for(let i=0;i<3;i++){const cx=((i*130+ts/80)%(vw+60))-30,cy=yo+20+(i%2)*14;gmRRect(g,cx,cy,32,8,4);g.fill();gmRRect(g,cx+7,cy-4,18,7,3.5);g.fill();}
  for(let i=0;i<10;i++){
   const wy=waterY+8+i*((vh-waterY-16)/10),wx=sunX-24+Math.sin(ts/420+i*1.3)*10,ww=38-i*2.4;
   g.fillStyle='rgba(255,240,185,'+(.22-i*.015)+')';g.fillRect(Math.round(wx),Math.round(wy),Math.max(8,Math.round(ww)),1.5);
  }
 }
 // 물속 포켓몬 그림자 (save/restore 제거)
 const shList=G.shadows||[],shSpan=Math.min(vh-58,bar.y-8)-waterY-16;
 for(let i=0;i<shList.length;i++){
  const sh=shList[i],sx=pierW+sh.nx*(vw-pierW),sy=waterY+14+sh.ny*shSpan;
  if(sy<=waterY+6||sy>=bar.y-4)continue;
  const dir=sh.vx<0?-1:1;
  const lg=i===0&&G._fb&&(G.phase==='wait'||G.phase==='bite'),sz=sh.sz*(lg?2.1:1); // 떡밥을 보고 다가오는 전설 그림자
  g.fillStyle=lg?'rgba(255,214,80,.5)':sh.gold?'rgba(255,220,90,.28)':'rgba(6,20,52,.36)';
  g.beginPath();g.ellipse(sx,sy,sz,sz*.46,0,0,6.283);g.fill();
  g.beginPath();g.moveTo(sx-dir*sz*.75,sy);g.lineTo(sx-dir*sz*1.32,sy-sz*.38);g.lineTo(sx-dir*sz*1.32,sy+sz*.38);g.closePath();g.fill();
 }
 // 파트너 포켓몬 응원
 const petBob=(G.phase==='reel'||G.phase==='bite')?Math.abs(Math.sin(ts/95))*4:Math.sin(ts/320)*1;
 gmPetDraw(g,G.pid,Math.round(pierW*.48),pierY+1-petBob,wide?26:22,true,1);
 // 릴링 시 탄성 있게 휘어지는 낚싯대
 const bend=G.phase==='reel'?(6+Math.sin(ts/55)*3+(G.hold?5:0)):(G.phase==='bite'?5:0);
 const curTipX=tipX+bend*.4,curTipY=tipY+bend;
 g.save();g.strokeStyle='#3d2312';g.lineWidth=3;g.lineCap='round';
 g.beginPath();g.moveTo(rodX,rodY);g.quadraticCurveTo(rodX+16,rodY-22,curTipX,curTipY);g.stroke();
 g.strokeStyle='#f5c25b';g.lineWidth=1.4;
 g.beginPath();g.moveTo(rodX,rodY);g.quadraticCurveTo(rodX+16,rodY-22,curTipX,curTipY);g.stroke();
 g.strokeStyle='#24130a';g.lineWidth=3.2;
 g.beginPath();g.moveTo(rodX-1,rodY+1);g.lineTo(rodX+5,rodY-5);g.stroke();
 g.fillStyle='#2b180e';g.beginPath();g.arc(rodX+5.5,rodY-4,2.8,0,6.283);g.fill();
 g.fillStyle='#ffd23f';g.beginPath();g.arc(rodX+5.5,rodY-4,1.6,0,6.283);g.fill();
 g.restore();
 // 4. 낚싯줄 & 포켓볼 찌
 let bx=curTipX,by=curTipY+12,showBob=false;
 if(G.phase==='fly'){
  const k=1-Math.max(0,G.flyT)/220;
  bx=curTipX+(G.bx-curTipX)*k;by=curTipY+(G.by-curTipY)*k-Math.sin(k*Math.PI)*34;showBob=true;
 }else if(G.phase==='wait'||G.phase==='bite'||G.phase==='reel'){
  const bobW=G.phase==='reel'?Math.sin(ts/50)*3:(G.phase==='bite'?4:Math.sin(ts/260)*1.4);
  const dip=G.bobDip>0?(G.bobDip/420)*5:0;
  bx=G.bx+(G.phase==='reel'?Math.sin(ts/75)*5:0);by=G.by+bobW+dip;showBob=true;
 }
 if(showBob){
  g.strokeStyle=G.phase==='reel'?'#fff':'rgba(235,248,255,.78)';g.lineWidth=G.phase==='reel'?1.2:.9;
  g.beginPath();g.moveTo(curTipX,curTipY);
  g.quadraticCurveTo((curTipX+bx)/2,Math.max(curTipY,by)+(G.phase==='reel'?0:12),bx,by);
  g.stroke();
  // 포켓볼 찌
  g.fillStyle=G.bait?'#ffb52e':'#ff4d6d';g.beginPath();g.arc(bx,by,4.5,Math.PI,0);g.closePath();g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(bx,by,4.5,0,Math.PI);g.closePath();g.fill();
  g.fillStyle='#1d1236';g.fillRect(bx-4.5,by-.7,9,1.4);g.beginPath();g.arc(bx,by,1.5,0,6.283);g.fill();
  g.fillStyle='#ffd23f';g.beginPath();g.arc(bx,by,.8,0,6.283);g.fill();
 }
 // 물결 링 & 물보라 (save/restore 제거)
 const rps=G.ripples||[],sps=G.splashes||[];
 if(rps.length){
  g.lineWidth=1.4;
  for(let i=0;i<rps.length;i++){
   const rp=rps[i],k=rp.t/rp.d,rr=rp.r+(rp.m-rp.r)*k;
   g.globalAlpha=Math.max(0,1-k);g.strokeStyle=rp.c;
   g.beginPath();g.ellipse(rp.x,rp.y,rr,rr*.38,0,0,6.283);g.stroke();
  }
  g.globalAlpha=1;
 }
 if(sps.length){
  for(let i=0;i<sps.length;i++){
   const sp=sps[i],k=sp.t/sp.m;
   g.globalAlpha=Math.max(0,1-k);g.fillStyle=sp.c;
   g.beginPath();g.arc(sp.x,sp.y,1.6*(1-k*.5),0,6.283);g.fill();
  }
  g.globalAlpha=1;
 }
 // 5. 입질 '❗' 경보 / 낚시 성공 포켓몬 점프 연출
 if(G.phase==='bite'&&G.st==='run'){
  const pu=1+.18*Math.sin(ts/60),ex=Math.max(48,Math.min(vw-48,bx)),ey=Math.max(yo+34,by-26);
  g.strokeStyle='#ffd23f';g.lineWidth=2;g.beginPath();g.arc(bx,by,8+((ts/14)%14),0,6.283);g.stroke();
  gmCard(g,Math.round(ex-38),ey-10-pu*2,76,20,'gold');
  tx('지금 눌러요!',ex,ey-pu*2-.5,10.5,'#7a2f00','center',1);
 }
 if(G.phase==='catch'&&G.catchInfo){
  const ci=G.catchInfo,k=1-Math.max(0,G.catchT)/900,arc=Math.sin(Math.min(1,k*1.6)*Math.PI);
  const fx=G.bx+(vw*.48-G.bx)*Math.min(1,k*2);
  const fy=Math.max(yo+64,Math.min(bar.y-46,G.by-arc*(wide?38:32)-8));
  const rc=FS_R[ci.f.r].c;
  if(!low){g.globalAlpha=.34;g.fillStyle=rc;g.beginPath();g.arc(fx,fy-14,20+arc*5,0,6.283);g.fill();g.globalAlpha=1;}
  gmPetDraw(g,ci.f.id,fx,fy+4,wide?36:32,true,1);
  const bw2=Math.min(vw-16,144),bx2=Math.round(vw/2-bw2/2),by2=Math.min(bar.y-28,Math.round(waterY+(wide?36:42)));
  gmCard(g,bx2,by2,bw2,22,ci.f.r>=3?'gold':'panel');
  tx((ci.f.r?FS_R[ci.f.r].n+' ':'')+ci.f.n+' '+ci.cm+'cm!',vw/2,by2+10.5,10,[api.GT.pi,'#1f6b42','#7b3fb3','#7a3a00'][ci.f.r]||api.GT.pi,'center',1);
 }
 if(G.msg&&G.st==='run'){
  g.globalAlpha=Math.min(1,G.msg.t/260);
  tx(gmClean(G.msg.txt),vw/2,waterY-12,10,G.msg.c||'#fff');
  g.globalAlpha=1;
 }
 // 6. 아래 게이지 카드 (던지기 · 당기기)와 휴대폰 큰 단추
 const isReel=G.phase==='reel',isCast=G.phase==='cast',isBite=G.phase==='bite';
 gmCard(g,bar.x,bar.y,bar.w,bar.h,'card');
 const pad=8,tw=bar.w-pad*2,tx0=bar.x+pad;
 if(isReel&&G.fish){
  const ty0=bar.y+5,th=15,inZ=G.fPos>=G.zPos-.025&&G.fPos<=G.zPos+G.zw+.025;
  g.fillStyle='#7f9fc4';gmRRect(g,tx0,ty0,tw,th,2.5);g.fill();g.fillStyle='#bcd6ee';gmRRect(g,tx0+.6,ty0+.6,tw-1.2,th-1.2,2);g.fill();
  // 초록 칸: 포켓몬이 안에 있으면 진하게, 밖이면 옅게 (색은 늘 초록)
  const zx=tx0+G.zPos*tw,zw2=G.zw*tw;
  g.fillStyle=inZ?'#2f9a5c':'#7fae8d';gmRRect(g,zx,ty0+.6,zw2,th-1.2,2.5);g.fill();g.fillStyle=inZ?'#5fd48e':'#bfe0c8';gmRRect(g,zx+1,ty0+1.6,zw2-2,th-3.2,2);g.fill();
  const fx=tx0+G.fPos*tw,fy=ty0+th/2;
  g.fillStyle='#3d2e1a';g.beginPath();g.arc(fx,fy,7,0,6.283);g.fill();
  g.fillStyle=G.fish.r===3?'#ffd23f':(FS_R[G.fish.r].c);g.beginPath();g.arc(fx,fy,6,0,6.283);g.fill();
  const snap=gmPetSnap(G.fish.id);
  if(snap){g.imageSmoothingEnabled=true;g.drawImage(snap,fx-6.5,fy-6.5,13,13);g.imageSmoothingEnabled=false;}
  gmBar(g,tx0,ty0+th+4,tw,6.5,G.prog/100,G.prog>70?'#f2b02e':'#4fb87a');
  if(wide)tx(api.TW.touch?'누르면 오른쪽, 떼면 왼쪽! 초록 칸 안에 맞춰요':'스페이스를 누르면 오른쪽, 떼면 왼쪽! 초록 칸 안에 맞춰요',bar.x+bar.w/2,ty0+th+17,7.5,api.GT.cm,'center',1);
 }else if(isCast){
  const th=13,ty0=Math.round(bar.y+(wide?8:(bar.h-3-th)/2));
  g.fillStyle=api.GT.tl;gmRRect(g,tx0,ty0,tw,th,2.5);g.fill();
  g.fillStyle='#8fc1f2';g.fillRect(tx0+1,ty0+1,Math.round(tw*.41),th-2);
  g.fillStyle='#7fcf9d';g.fillRect(tx0+Math.round(tw*.42),ty0+1,Math.round(tw*.32),th-2);
  g.fillStyle='#ffcf4a';g.fillRect(tx0+Math.round(tw*.74),ty0+1,Math.round(tw*.22),th-2);
  g.fillStyle=api.GT.tb;g.fillRect(tx0+Math.round(tw*.96),ty0+1,Math.max(1,tw-Math.round(tw*.96)-1),th-2);
  tx('황금',tx0+Math.round(tw*.85),ty0+th/2+.5,8.5,'#7a4300','center',1);
  const px=tx0+G.castP*tw;
  g.fillStyle='#5a3b00';gmRRect(g,px-3,ty0-3,6,th+6,2);g.fill();g.fillStyle='#fff';gmRRect(g,px-2,ty0-2,4,th+4,1.4);g.fill();
  if(wide)tx(api.TW.touch?'황금 칸에 왔을 때 화면을 눌러 던져요':'황금 칸에 왔을 때 스페이스로 던져요',bar.x+bar.w/2,ty0+th+11,8,api.GT.cm,'center',1);
 }else tx(isBite?'입질이 왔어요!':(G.phase==='catch'?'잡았다!':'찌가 움직일 때까지 기다려요'),bar.x+bar.w/2,bar.y+(bar.h-2)/2,10.5,isBite?'#b02a1a':api.GT.ci,'center',1);
 if(btn){const kd=isBite||isCast||isReel?'gold':(G.phase==='catch'?'btn':'off'),dn=gmCard(g,btn.x,btn.y,btn.w,btn.h,kd,{e:5,r:9,dn:isReel&&!!G.hold});
  tx(isCast?'던지기!':isBite?'지금!':isReel?(G.hold?'당기는 중!':'꾹 눌러 당겨요'):(G.phase==='catch'?'바로 던지기':'기다려요'),btn.x+btn.w/2,btn.y+dn+(btn.h-2)/2,14.5,kd==='gold'?'#5a3200':kd==='btn'?api.GT.bi:api.GT.oi,'center',1);}
}

return {
 FS_T, townFishGeo, townFishInit, townFishPress, townFishRelease, townFishUpdate, townFishDraw
};
};
