'use strict';
window.TownModules.cards = function(api){
const {
 gmTone, gmGrad, gmBurst, gmClean, gmYo, gmPop, gmRowCombo, gmHype, gmShard, gmRing,
 gmFxSpr, gmConf, gmCombo, gmTimeFx, gmPetLoad, gmPetSnap, gmRRect, gmCard, gmBar, gmPic,
 gmFrame
} = api;

// =====================================================================
// 🃏 포켓몬 짝맞추기 — 3D 카드 뒤집기 · 황금 짝 ×2 · 엿보기 스킬 · 스테이지 보너스
// =====================================================================
const MM_T=[
 {id:25,n:'피카츄',bg:'#ffe359',ed:'#d48200',gl:'#fff6b8'},
 {id:4,n:'파이리',bg:'#ff9260',ed:'#cc3a14',gl:'#ffc8ad'},
 {id:7,n:'꼬부기',bg:'#74e3ff',ed:'#1978d4',gl:'#c7f4ff'},
 {id:1,n:'이상해씨',bg:'#7ef09a',ed:'#1b8c42',gl:'#c6fad2'},
 {id:133,n:'이브이',bg:'#f7cfa2',ed:'#b86b24',gl:'#ffebd1'},
 {id:39,n:'푸린',bg:'#ffa2d2',ed:'#cf3a8a',gl:'#ffd6eb'},
 {id:94,n:'팬텀',bg:'#c59aff',ed:'#672fd6',gl:'#e4d0ff'},
 {id:175,n:'토게피',bg:'#ffe2ef',ed:'#df669a',gl:'#fff5fa'},
 {id:143,n:'잠만보',bg:'#6de2da',ed:'#187b8a',gl:'#c4faf6'},
 {id:149,n:'망나뇽',bg:'#ffba5e',ed:'#c85610',gl:'#ffe2b8'},
 {id:54,n:'고라파덕',bg:'#ffdf78',ed:'#c78d14',gl:'#fff4c7'},
 {id:150,n:'뮤츠',bg:'#f5b5ff',ed:'#ad28df',gl:'#fce2ff'}
];
const MM_NOTES=[523,587,659,784,880,1046,1175,1318,1568,1760];
function townMemStageSpec(stage,wide){
 if(stage<=1)return wide?{cols:4,rows:3,pairs:6}:{cols:3,rows:4,pairs:6};
 if(stage===2)return{cols:4,rows:4,pairs:8};
 return wide?{cols:5,rows:4,pairs:10}:{cols:4,rows:5,pairs:10};
}
function townMemGeo(g){
 const vw=api.TW.vw,vh=api.TW.vh,yo=gmYo();
 const wide=vw>=vh*1.25&&vw>=300;
 const st=(g&&g.stage)|0||1,sp=townMemStageSpec(st,wide),{cols,rows}=sp;
 if(wide){
  const gap=5,top=yo+10,bot=9,maxW=vw-188,maxH=vh-top-bot;
  let cw=Math.floor((maxW-gap*(cols-1))/cols),ch=Math.floor((maxH-gap*(rows-1))/rows);
  cw=Math.max(24,Math.min(cw,Math.floor(ch*1.04)));ch=Math.max(26,Math.min(ch,Math.floor(cw*1.26)));
  const bw=cols*cw+(cols-1)*gap,bh=rows*ch+(rows-1)*gap;
  const bx=Math.round((vw-bw)/2),by=Math.round(top+Math.max(0,(maxH-bh)/2));
  const lw2=66,lx=Math.max(6,bx-lw2-15);
  return{vw,vh,yo,wide:true,cols,rows,cw,ch,gap,bw,bh,bx,by,peekBtn:{x:lx,y:Math.round(by+bh/2-26),w:lw2,h:52}};
 }
 const gap=4,bot=46;let top=yo+10;const maxW=vw-16;let maxH=vh-top-bot;
 let cw=Math.floor((maxW-gap*(cols-1))/cols),ch=Math.floor((maxH-gap*(rows-1))/rows);
 cw=Math.max(24,Math.min(cw,Math.floor(ch*1.12)));ch=Math.max(26,Math.min(ch,Math.floor(cw*1.25)));
 const bw=cols*cw+(cols-1)*gap,bh=rows*ch+(rows-1)*gap;
 const cbH=maxH-bh>=36?36:0;top+=cbH;maxH-=cbH; // 카드 위쪽에 연속 콤보 자리
 const bx=Math.round((vw-bw)/2),by=Math.round(top+Math.max(0,(maxH-bh)/2));
 return{vw,vh,yo,wide:false,cbH,cols,rows,cw,ch,gap,bw,bh,bx,by,peekBtn:{x:bx-4,y:Math.min(vh-38,by+bh+11),w:bw+8-(api.TW.vs?48:0),h:31}};
}
function townMemDeal(g,withPeek){
 const rng=g.rng||Math.random,Q=townMemGeo(g),pairs=(Q.cols*Q.rows)>>1;
 const pool=[];for(let i=0;i<MM_T.length;i++)pool.push(i);
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const t=pool[i];pool[i]=pool[j];pool[j]=t;}
 const chosen=pool.slice(0,pairs),goldPick=Math.floor(rng()*pairs);
 const deck=[];
 chosen.forEach((tid,pi)=>{
  const gd=pi===goldPick?1:0;
  deck.push({tid,gold:gd,flip:withPeek?1:0,target:0,matched:0,matchT:0,errT:0,dealT:0});
  deck.push({tid,gold:gd,flip:withPeek?1:0,target:0,matched:0,matchT:0,errT:0,dealT:0});
 });
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const t=deck[i];deck[i]=deck[j];deck[j]=t;}
 deck.forEach((c,i)=>{c.idx=i;c.dealT=i*22;});
 g.cards=deck;g.stagePairs=pairs;g.stageLeft=pairs;g.open=[];g.missT=0;g.missPair=null;g.clearT=0;
 g.cur=Math.min(g.cur||0,deck.length-1);
 if(withPeek){
  g.peekT=g.stage<=1?1600:(g.stage===2?1850:2100);
  g.peekKind='start';
 }else{g.peekT=0;g.peekKind='';}
}
function townMemInit(g){
 MM_T.forEach(t=>{try{gmPetLoad(t.id);}catch(e){}});
 g.stage=1;g.pairs=0;g.peeks=1;g.peekP=0;g.peekT=0;g.peekKind='';g.cur=0;g._kbOn=0;
 g.banner=null;g.rings=[];g.combo=0;g.maxc=0;g.mul=1;g.goldCnt=0;
 townMemDeal(g,false);
}
function townMemUsePeek(g){
 if(!g||g.spec||g.st!=='run'||g.clearT>0||g.peekT>0||g.peeks<=0||g.stageLeft<=0)return false;
 if(g.missT>0&&g.missPair){
  for(const idx of g.missPair){const c=g.cards[idx];if(c&&!c.matched){c.target=0;c.errT=0;}}
  g.missT=0;g.missPair=null;g.open=[];
 }
 g.peeks--;g.peekT=1150;g.peekKind='skill';g.flash=180;g.fc='#7ad7ff';
 gmTone(659,.08,'sine',.05);gmTone(988,.12,'sine',.055,.06);gmTone(1318,.16,'triangle',.05,.12);
 return true;
}
function townMemCardCenter(Q,idx){
 const r=Math.floor(idx/Q.cols),c=idx%Q.cols;
 return[Q.bx+c*(Q.cw+Q.gap)+Q.cw/2,Q.by+r*(Q.ch+Q.gap)+Q.ch/2];
}
function townMemPick(g,idx){
 if(!g||g.spec||g.st!=='run'||g.clearT>0)return false;
 const c=g.cards&&g.cards[idx];if(!c||c.matched)return false;
 if(g.peekT>0){
  g.peekT=0;g.peekKind='';
  for(const k of g.cards)if(!k.matched)k.target=0;
 }
 // 오매치 대기 중 다른 카드를 누르면 즉시 이전 오매치를 닫고 바로 뒤집어요 (무지연 조작감)
 if(g.missT>0&&g.missPair){
  for(const mi of g.missPair){const mc=g.cards[mi];if(mc&&!mc.matched){mc.target=0;mc.errT=0;}}
  g.missT=0;g.missPair=null;g.open=[];
 }
 if(g.open.indexOf(idx)>=0)return false;
 c.target=1;g.open.push(idx);
 gmTone(460+g.open.length*95,.045,'triangle',.045,0,630);
 if(g.open.length<2)return true;
 const i1=g.open[0],i2=g.open[1],a=g.cards[i1],b=g.cards[i2],Q=townMemGeo(g);
 if(a.tid===b.tid){
  g.missN=0;a.matched=b.matched=1;a.target=b.target=1;a.matchT=320;b.matchT=320;g.open=[];
  g.combo++;if(g.combo>g.maxc)g.maxc=g.combo;
  const cmul=Math.min(3,1+(g.combo-1)*.25);g.mul=Math.round(cmul*10)/10;
  const base=30+(g.stage-1)*8,gmul=a.gold?2:1,pts=Math.round(base*cmul*gmul);
  g.score+=pts;g.pairs++;g.stageLeft--;g.sp=220;g.cp=220;
  if(a.gold){g.goldCnt++;g.flash=200;g.fc='#ffd23f';}
  if(g.peeks<3){
   g.peekP++;
   if(g.peekP>=3){
    g.peekP=0;g.peeks++;
    gmPop(g,Q.peekBtn.x+Q.peekBtn.w/2,Q.peekBtn.y-4,'엿보기 +1!','#7ad7ff',9);
    gmTone(880,.07,'sine',.05,.08,1318);
   }
  }
  const [x1,y1]=townMemCardCenter(Q,i1),[x2,y2]=townMemCardCenter(Q,i2),T=MM_T[a.tid]||MM_T[0];
  const pcol=a.gold?['#ffd23f','#fff','#ff9aff']:[T.bg,T.gl,'#fff'];
  gmBurst(g,x1,y1,pcol,a.gold?16:10,a.gold?90:65);gmBurst(g,x2,y2,pcol,a.gold?16:10,a.gold?90:65);
  g.rings.push({x:x1,y:y1,r:Q.cw*.65,c:a.gold?'#ffd23f':T.bg,t:280,m:280});
  g.rings.push({x:x2,y:y2,r:Q.cw*.65,c:a.gold?'#ffd23f':T.bg,t:280,m:280});
  const fq=MM_NOTES[Math.min(MM_NOTES.length-1,g.combo-1)];
  gmTone(fq,.09,'triangle',.055,0,fq*1.18);
  const last=g.stageLeft<=0;for(const [x,y] of [[x1,y1],[x2,y2]]){gmFxSpr(g,a.gold?'t_hit_perf':'t_hit_star',x,y,Q.cw*.9,Q.cw*(a.gold?2.6:2.1),{d:a.gold?620:460});gmRing(g,x,y,Q.cw*(a.gold?1.5:1.15),a.gold?'#ffd23f':T.bg,a.gold?520:400);gmShard(g,x,y,pcol,a.gold?16:11,a.gold?120:92,['star','spk','heart']);}
  if(a.gold){gmTone(fq*1.5,.14,'sine',.055,.05,fq*2);gmPop(g,(x1+x2)/2,(y1+y2)/2-4,'+'+pts,'#ffd23f',14);if(!last)gmHype(g,'황금 짝!','gold',{sz:16,d:800,wave:.8,p:2});}
  else gmPop(g,(x1+x2)/2,(y1+y2)/2-4,'+'+pts,g.combo>=3?'#ffd23f':'#7dffb0',g.combo>=3?14:12);
  if(g.stageLeft<=0){
   const stPts=100+g.stage*20;g.score+=stPts;g.rt=Math.max(0,g.rt-5000);
   g.clearT=800;if(window.ARCFX&&!g.spec){gmHype(g,g.stage+'단계 성공!','rainbow',{at:{x:Q.bx+Q.bw/2,y:Q.by+Q.bh*.44,w:Q.bw-8},sz:23,d:g.clearT,sub:'+'+stPts+'점  시간 +5초',sst:'gold',wave:1,p:3});gmConf(g,api.TW.vw/2,Q.by+Q.bh*.55,54,{up:210,w:Q.bw,d:950});gmFxSpr(g,'k_fx_gold',Q.bx+Q.bw*.25,Q.by+Q.bh*.3,30,110,{d:700});gmFxSpr(g,'k_fx_gold',Q.bx+Q.bw*.78,Q.by+Q.bh*.62,30,110,{d:700,wait:180});gmTimeFx('+5초',1);}else g.banner={t:1350,txt:g.stage+'단계 성공! +'+stPts+'점, +5초'};
   g.flash=260;g.fc='#7dffb0';g.shake=120;
   gmBurst(g,Q.bx+Q.bw*.3,Q.by+Q.bh*.4,['#ffd23f','#7dffb0','#7ad7ff','#ff9aff'],20,105);
   gmBurst(g,Q.bx+Q.bw*.7,Q.by+Q.bh*.4,['#ffd23f','#7dffb0','#7ad7ff','#ff9aff'],20,105);
   gmTone(587,.08,'triangle',.06);gmTone(784,.09,'triangle',.06,.07);gmTone(1046,.11,'triangle',.065,.14);gmTone(1568,.2,'triangle',.07,.22);
  }
 }else{
  g.combo=0;g.mul=1;g.missT=520;g.missPair=[i1,i2];a.errT=320;b.errT=320;
  gmTone(240,.06,'triangle',.04,0,175);
  g.missN=(g.missN|0)+1;if(g.missN===2&&g.peeks>0){g.glow=1800;gmPop(g,Q.peekBtn.x+Q.peekBtn.w/2,Q.peekBtn.y-4,'엿보기를 써 봐요!','#ffe37a',10);gmTone(660,.07,'sine',.04,.12);gmTone(880,.09,'sine',.04,.2);} // 두 번 연달아 틀리면 엿보기 단추가 한 번 반짝여요
 }
 return true;
}
function townMemUpdate(g,dt){
 const s=Math.min(dt,45)/1000;
 if(g.cp>0)g.cp=Math.max(0,g.cp-dt);if(g.glow>0)g.glow=Math.max(0,g.glow-dt);
 if(g.banner){g.banner.t-=dt;if(g.banner.t<=0)g.banner=null;}
 for(let i=g.rings.length-1;i>=0;i--){g.rings[i].t-=dt;if(g.rings[i].t<=0)g.rings.splice(i,1);}
 if(g._mp){const p=g.peeks;g.peeks=p+1;if(townMemUsePeek(g)){g._mp=0;g._mk=1;g.peekT=3000;}else g.peeks=p;} // 돋보기: 엿보기 번수는 그대로 두고 3초 보여 줘요
 if(g.peekT>0){
  if(g._mk)g.rt=Math.max(0,g.rt-dt); // 돋보기로 보는 동안은 시간이 안 가요
  g.peekT-=dt;
  if(g.peekT<=0){g.peekT=0;g.peekKind='';}
 }else g._mk=0;
 if(g.missT>0){
  g.missT-=dt;
  if(g.missT<=0&&g.missPair){
   for(const mi of g.missPair){const mc=g.cards[mi];if(mc&&!mc.matched)mc.target=0;}
   g.missPair=null;g.open=[];
  }
 }
 if(g.clearT>0){
  g.clearT-=dt;
  if(g.clearT<=0){
   g.stage++;
   if(g.peeks<=0)g.peeks=1;
   townMemDeal(g,true);
   return;
  }
 }
 const peekOn=g.peekT>0;
 for(let i=0;i<g.cards.length;i++){
  const c=g.cards[i];
  if(c.dealT>0)c.dealT=Math.max(0,c.dealT-dt);
  if(c.matchT>0)c.matchT=Math.max(0,c.matchT-dt);
  if(c.errT>0)c.errT=Math.max(0,c.errT-dt);
  const tgt=(c.matched||peekOn||c.target)?1:0;
  if(c.flip<tgt)c.flip=Math.min(tgt,c.flip+7.8*s);
  else if(c.flip>tgt)c.flip=Math.max(tgt,c.flip-7.8*s);
 }
}
const _MM_BK=Object.create(null),_MM_FR=Object.create(null);
function townMemBackStamp(w,h){
 const S=api.TW.k||2,wk=Math.max(12,Math.round(w)),hk=Math.max(12,Math.round(h)),key=wk+'_'+hk+'_'+S;
 let cv=_MM_BK[key];if(cv)return cv;
 const W=wk+4,H=hk+4;
 cv=document.createElement('canvas');cv.width=Math.round(W*S);cv.height=Math.round(H*S);
 const c=cv.getContext('2d'),rad=Math.max(4,Math.min(wk,hk)*.16),rx=-wk/2,ry=-hk/2;
 c.setTransform(S,0,0,S,0,0);c.translate(W/2,H/2);
 c.fillStyle='rgba(8,5,24,.65)';gmRRect(c,rx+1,ry+1.6,wk,hk,rad);c.fill();
 const bg=c.createLinearGradient(0,ry,0,ry+hk);
 bg.addColorStop(0,'#36287d');bg.addColorStop(.5,'#24195c');bg.addColorStop(1,'#181042');
 c.fillStyle=bg;gmRRect(c,rx,ry,wk,hk,rad);c.fill();
 c.strokeStyle='rgba(255,214,98,.65)';c.lineWidth=1.2;gmRRect(c,rx+.8,ry+.8,wk-1.6,hk-1.6,rad-.5);c.stroke();
 c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=.8;gmRRect(c,rx+3,ry+3,wk-6,hk-6,Math.max(2,rad-2));c.stroke();
 const br=Math.min(wk,hk)*.24;
 c.fillStyle='#ff5f7e';c.beginPath();c.arc(0,0,br,Math.PI,0);c.closePath();c.fill();
 c.fillStyle='#eef4ff';c.beginPath();c.arc(0,0,br,0,Math.PI);c.closePath();c.fill();
 c.fillStyle='#19113d';c.fillRect(-br,-1.1,br*2,2.2);
 c.beginPath();c.arc(0,0,br*.34,0,6.283);c.fill();
 c.fillStyle='#ffd23f';c.beginPath();c.arc(0,0,br*.2,0,6.283);c.fill();
 cv._W=W;cv._H=H;_MM_BK[key]=cv;return cv;
}
function townMemFrontStamp(tid,w,h,gold){
 const T=MM_T[tid|0]||MM_T[0],S=api.TW.k||2,wk=Math.max(12,Math.round(w)),hk=Math.max(12,Math.round(h)),key=(tid|0)+'_'+wk+'_'+hk+'_'+(gold?1:0)+'_'+S;
 const snap=gmPetSnap(T.id),src=snap?snap._src:'';
 let cv=_MM_FR[key];if(cv&&cv._src===src)return cv;
 const W=wk+4,H=hk+4;
 if(!cv)cv=document.createElement('canvas');
 cv.width=Math.round(W*S);cv.height=Math.round(H*S);
 const c=cv.getContext('2d'),rad=Math.max(4,Math.min(wk,hk)*.16),rx=-wk/2,ry=-hk/2;
 c.setTransform(S,0,0,S,0,0);c.translate(W/2,H/2);
 c.fillStyle='rgba(8,5,24,.6)';gmRRect(c,rx+1,ry+1.6,wk,hk,rad);c.fill();
 const gr=c.createLinearGradient(0,ry,0,ry+hk);
 gr.addColorStop(0,T.gl);gr.addColorStop(.32,T.bg);gr.addColorStop(1,T.ed);
 c.fillStyle=gr;gmRRect(c,rx,ry,wk,hk,rad);c.fill();
 c.fillStyle='rgba(255,255,255,.32)';gmRRect(c,rx+2,ry+1.6,wk-4,hk*.28,rad*.5);c.fill();
 c.strokeStyle='rgba(255,255,255,.72)';c.lineWidth=1.2;gmRRect(c,rx+.6,ry+.6,wk-1.2,hk-1.2,rad);c.stroke();
 const showName=hk>=42,ps=Math.min(wk*.84,hk*(showName?.68:.82)),py=showName?-hk*.08:0;
 if(snap){
  c.imageSmoothingEnabled=true;try{c.imageSmoothingQuality='high';}catch(e){}
  c.drawImage(snap,-ps/2,py-ps/2,ps,ps);
  c.imageSmoothingEnabled=false;
 }else{
  c.fillStyle='#1d1236';c.font=Math.max(7,Math.round(ps*.5))+'px Jua, "Noto Sans KR", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(T.n[0],0,py);
 }
 if(showName){
  const nh=9,ny=ry+hk-nh-2;
  c.fillStyle='rgba(16,10,40,.72)';gmRRect(c,rx+3,ny,wk-6,nh,3);c.fill();
  c.fillStyle=gold?'#ffd23f':'#fff';c.font=Math.max(6.5,Math.min(9,wk*.17))+'px Jua, "Noto Sans KR", sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillText(T.n,0,ny+nh/2+.5);
 }
 if(gold){
  c.fillStyle='rgba(48,24,6,.9)';gmRRect(c,rx+wk-19,ry+2,17,9,3);c.fill();
  c.fillStyle='#ffd23f';c.font='7px Jua, "Noto Sans KR", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('×2',rx+wk-10.5,ry+6.8);
 }
 cv._src=src;cv._W=W;cv._H=H;_MM_FR[key]=cv;return cv;
}
function townMemCardDraw(g,card,x,y,w,h,ts,low,isCur,peekSkill){
 const cx=x+w/2,cy=y+h/2,rad=Math.max(4,Math.min(w,h)*.16);
 const sx=Math.max(.04,Math.abs(Math.cos(card.flip*Math.PI)));
 const pop=card.matchT>0?1+Math.sin((1-card.matchT/320)*Math.PI)*.18:1;
 const dealSc=card.dealT>0?Math.max(.2,1-card.dealT/180):1;
 const shk=card.errT>0&&!low?Math.sin(card.errT/24)*2.4:0;
 const dimmed=card.matched&&card.matchT<=0;
 const isBack=card.flip<.5,st=isBack?townMemBackStamp(w,h):townMemFrontStamp(card.tid,w,h,!!(card.gold&&!dimmed));
 const W=st._W,H=st._H,flat=(sx>.999&&pop===1&&dealSc===1&&shk===0);
 if(flat){
  if(dimmed)g.globalAlpha=.26;
  g.drawImage(st,Math.round(cx-W/2),Math.round(cy-H/2),W,H);
  if(isBack){
   if(isCur){g.strokeStyle='#7ad7ff';g.lineWidth=1.8;gmRRect(g,x+.8,y+.8,w-1.6,h-1.6,rad-.5);g.stroke();}
  }else{
   if(card.gold&&!dimmed){const pu=.55+.45*Math.sin(ts/130);g.strokeStyle='rgba(255,232,96,'+pu+')';g.lineWidth=2.2;gmRRect(g,x+.5,y+.5,w-1,h-1,rad);g.stroke();}
   else if(card.errT>0){g.strokeStyle='#ff4d6d';g.lineWidth=2.2;gmRRect(g,x+.5,y+.5,w-1,h-1,rad);g.stroke();}
   else if(peekSkill&&!card.matched){g.strokeStyle='#7ad7ff';g.lineWidth=1.8;gmRRect(g,x+.5,y+.5,w-1,h-1,rad);g.stroke();}
   if(dimmed){
    g.globalAlpha=.88;const ck=Math.min(w,h)*.16;
    g.strokeStyle='#7dffb0';g.lineWidth=Math.max(2,ck*.38);g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(cx-ck,cy);g.lineTo(cx-ck*.22,cy+ck*.78);g.lineTo(cx+ck*1.05,cy-ck*.75);g.stroke();
    g.lineCap='butt';g.lineJoin='miter';
   }
  }
  if(dimmed)g.globalAlpha=1;
  return;
 }
 g.save();
 g.translate(cx+shk,cy);
 g.scale(sx*pop*dealSc,pop*dealSc);
 if(dimmed)g.globalAlpha=.26;
 g.imageSmoothingEnabled=true;g.drawImage(st,-W/2,-H/2,W,H);g.imageSmoothingEnabled=false;
 const rx=-w/2,ry=-h/2;
 if(isBack){
  if(isCur){g.strokeStyle='#7ad7ff';g.lineWidth=1.8;gmRRect(g,rx+.8,ry+.8,w-1.6,h-1.6,rad-.5);g.stroke();}
 }else{
  if(card.gold&&!dimmed){const pu=.55+.45*Math.sin(ts/130);g.strokeStyle='rgba(255,232,96,'+pu+')';g.lineWidth=2.2;gmRRect(g,rx+.5,ry+.5,w-1,h-1,rad);g.stroke();}
  else if(card.errT>0){g.strokeStyle='#ff4d6d';g.lineWidth=2.2;gmRRect(g,rx+.5,ry+.5,w-1,h-1,rad);g.stroke();}
  else if(peekSkill&&!card.matched){g.strokeStyle='#7ad7ff';g.lineWidth=1.8;gmRRect(g,rx+.5,ry+.5,w-1,h-1,rad);g.stroke();}
  if(dimmed){
   g.globalAlpha=.88;const ck=Math.min(w,h)*.16;
   g.strokeStyle='#7dffb0';g.lineWidth=Math.max(2,ck*.38);g.lineCap='round';g.lineJoin='round';
   g.beginPath();g.moveTo(-ck,0);g.lineTo(-ck*.22,ck*.78);g.lineTo(ck*1.05,-ck*.75);g.stroke();
  }
 }
 g.restore();
}
function townMemDraw(g,G,tx,vw,vh,yo,ts){
 const Q=townMemGeo(G),{wide,cols,rows,cw,ch,gap,bw,bh,bx,by,peekBtn}=Q,low=!!S.meta.settings.lowfx;
 const peekSkill=G.peekT>0&&G.peekKind==='skill';
 const bg=gmGrad(g,'mm_bg_'+vh+'_'+(peekSkill?1:0),c=>{const b=c.createLinearGradient(0,0,0,vh);b.addColorStop(0,peekSkill?'#0e2848':'#140f36');b.addColorStop(.55,peekSkill?'#1b3d6e':'#261954');b.addColorStop(1,'#0e0a26');return b;});
 g.fillStyle=bg;g.fillRect(0,0,vw,vh);
 if(!low){
  for(let i=0;i<14;i++){
   const sx=(i*47+13)%vw,sy=(i*31+19)%vh,tw=.25+.75*Math.abs(Math.sin(ts/(460+i*55)+i));
   g.fillStyle=peekSkill?'#7ad7ff':(i%3===0?'#ffd23f':'#c8d6ff');g.globalAlpha=tw*.34;
   g.fillRect(sx,sy,1.5,1.5);
  }
  g.globalAlpha=1;
 }
 // 보드 트레이 배경
 const pad=5;
 g.fillStyle='rgba(10,7,30,.72)';gmRRect(g,bx-pad,by-pad,bw+pad*2,bh+pad*2,9);g.fill();
 gmFrame(g,bx-pad,by-pad,bw+pad*2,bh+pad*2,peekSkill?'#a9e2ff':'');
 // 카드들 렌더링
 for(let i=0;i<G.cards.length;i++){
  const r=Math.floor(i/cols),c=i%cols,x=bx+c*(cw+gap),y=by+r*(ch+gap);
  townMemCardDraw(g,G.cards[i],x,y,cw,ch,ts,low,!!(G._kbOn&&G.cur===i&&G.st==='run'),peekSkill);
 }
 // 매치 성공 파동 링
 for(const rg of G.rings){
  const k=1-rg.t/rg.m;g.save();g.globalAlpha=(1-k)*.9;g.strokeStyle=rg.c;g.lineWidth=2.4;
  g.beginPath();g.arc(rg.x,rg.y,6+k*rg.r,0,6.283);g.stroke();g.restore();
 }
 // 스테이지 클리어 축하 배너
 if(G.banner&&G.st==='run'){
  const al=Math.min(1,G.banner.t/300),pw=Math.min(bw+8,154),px=Math.round(bx+bw/2-pw/2),py=Math.round(by+bh*.42);
  g.save();g.globalAlpha=al;gmCard(g,px,py,pw,22,'gold');
  tx(gmClean(G.banner.txt),bx+bw/2,py+10.5,9.5,'#5a3200','center',1);g.restore();
 }
 if(wide)gmCombo(g,G,peekBtn.x-2,Math.max(yo+26,peekBtn.y-30),ts,{z:.92});else if(Q.cbH)gmCombo(g,G,vw/2,by-25,ts,{al:'center',z:1.04});else gmRowCombo(g,G,by-3,ts);
 // 사이드 / 모바일 HUD & 엿보기 버튼
 const pk=G.peekT>0&&G.st==='run',B=peekBtn;if(G.glow>0&&!pk&&G.peeks>0&&G.st==='run'){const k=G.glow/1800,w=.5+.5*Math.sin((1-k)*Math.PI*6-Math.PI/2),o=2+w*3;g.save();g.globalAlpha=Math.min(1,k*4)*(.35+.65*w);g.strokeStyle='#ffe37a';g.lineWidth=3;gmRRect(g,B.x-o,B.y-o,B.w+o*2,B.h+o*2,11);g.stroke();g.globalAlpha*=.4;g.lineWidth=7;g.stroke();g.restore();}G._pkM=pk?Math.max(G._pkM||0,G.peekT):0; // 엿보기 단추 하나로: 남은 시간·남은 번수·충전 칸을 같은 자리에서 보여 줘요
 const FX=window.ARCFX;if(!FX){{const dn=gmCard(g,B.x,B.y,B.w,B.h,pk?(peekSkill?'blue':'gold'):(G.peeks>0?'btn':'off'),{e:4,r:9}),cx=B.x+B.w/2,cy=B.y+dn+(B.h-1)/2,tall=B.h>36;
  if(pk){tx(peekSkill?'기억해요!':'잘 외워요!',cx,cy-5,tall?10:9.5,'#3d2e1a','center',1);gmBar(g,B.x+9,cy+3,B.w-18,6,G.peekT/G._pkM,peekSkill?'#3f7fc4':'#d9851a');}
  else if(G.peeks>0){const t2='엿보기 ×'+G.peeks;if(tall){gmPic(g,'eye',cx,cy-10,20);tx(t2,cx,cy+8,9.5,api.GT.bi,'center',1);if(!api.TW.touch)tx('E 키',cx,cy+18,6.5,api.GT.bi,'center',1);}else{gmPic(g,'eye',cx-34,cy,17);tx(t2,cx+7,cy,10.5,api.GT.bi,'center',1);}}
  else{const pw=9,g0=3,tw=pw*3+g0*2,px0=tall?cx-tw/2:cx+6,py0=tall?cy+5:cy-3;tx('엿보기',tall?cx:cx-20,tall?cy-7:cy,9.5,api.GT.oi,'center',1);for(let i=0;i<3;i++)gmBar(g,px0+i*(pw+g0),py0,pw,6,i<G.peekP?1:0,'#f2b02e');}}return;}
 {const cx=B.x+B.w/2,tall=B.h>36,cap=Math.min(18,B.w*.1);
  if(pk){FX.btn(g,B.x,B.y,B.w,B.h,{c:peekSkill?'blue':'gold',dn:1});FX.lab(g,peekSkill?'기억해요!':'잘 외워요!',cx,B.y+B.h*.4,tall?13:12.5,peekSkill?'#1c4c8c':'#8a4a08');FX.gauge(g,B.x+10,B.y+B.h*.66,B.w-20,6.5,G.peekT/G._pkM,{n:10,c:peekSkill?'#d6f0ff':'#fff3b0',bg:'rgba(0,0,0,.28)',ln:'rgba(0,0,0,.35)'});}
  else if(G.peeks>0){if(tall){FX.btn(g,B.x,B.y,B.w,B.h,{c:'violet'});gmPic(g,'eye',cx,B.y+B.h*.29,23);FX.lab(g,'엿보기 ×'+G.peeks,cx,B.y+B.h*(api.TW.touch?.64:.58),12,'#4a3fae');if(!api.TW.touch)FX.lab(g,'E 키',cx,B.y+B.h*.77,8,'#4a3fae');}else{FX.btn(g,B.x,B.y,B.w,B.h,{c:'violet'});gmPic(g,'eye',cx-41,B.y+B.h*.43,21);FX.lab(g,'엿보기 ×'+G.peeks,cx+9,B.y+B.h*.43,15,'#4a3fae');}}
  else{FX.btn(g,B.x,B.y,B.w,B.h,{c:'off'});if(tall){FX.lab(g,'엿보기',cx,B.y+B.h*.34,12,'#5c6278');FX.gauge(g,cx-20,B.y+B.h*.55,40,8,G.peekP/3,{n:3,c:'#ffd23f',bg:'#5c6278',ln:'#3c4258'});}else{FX.lab(g,'엿보기',cx-27,B.y+B.h*.43,14,'#5c6278');FX.gauge(g,cx+4,B.y+B.h*.3,46,8.5,G.peekP/3,{n:3,c:'#ffd23f',bg:'#5c6278',ln:'#3c4258'});}}}
}

return {
 MM_T, townMemGeo, townMemInit, townMemUsePeek, townMemPick, townMemUpdate, _MM_BK, _MM_FR,
 townMemDraw
};
};
