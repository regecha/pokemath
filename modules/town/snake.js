'use strict';
window.TownModules.snake = function(api){
const {
 townArcPauseUi, gmTone, gmCompact, gmGrad, gmCacheCv, gmBurst, gmYo, gmPop, gmSt, gmRowCombo,
 gmHype, gmFever, gmShard, gmRing, gmFxSpr, gmConf, gmBulbs, gmCombo, gmPetLoad, gmPetDraw,
 townGmOver, gmDraw, gmRRect, gmStar, gmCard, gmBar, gmPic, gmFrame
} = api;

// =====================================================================
// 🐍 포켓몬 꼬리물기 — 6단계 스피드업 · 터보 부스트 · 포켓몬 행렬 · 🔥무적 피버 · 🛡️방어막
// =====================================================================
const SN_C=14,SN_R=11;
const SN_DIRS=[[0,-1],[1,0],[0,1],[-1,0]]; // 0:상 1:우 2:하 3:좌
const SN_LV=[
 {n:1,need:0,ms:205,c:'#52f091',bg:'#0b2420',lb:'Lv.1 출발!'},
 {n:2,need:4,ms:172,c:'#5ce1e6',bg:'#0a2036',lb:'Lv.2 질주!'},
 {n:3,need:9,ms:144,c:'#b48aff',bg:'#1b143b',lb:'Lv.3 스피드!'},
 {n:4,need:15,ms:120,c:'#ff9a3c',bg:'#2c1714',lb:'Lv.4 하이퍼!'},
 {n:5,need:22,ms:102,c:'#ff5c93',bg:'#301028',lb:'Lv.5 초음속!'},
 {n:6,need:30,ms:88,c:'#ffd23f',bg:'#2b200c',lb:'MAX TURBO!'}
];
const SN_T=[
 {id:25,n:'피카츄',c:'#ffe359'},{id:133,n:'이브이',c:'#f7cfa2'},
 {id:4,n:'파이리',c:'#ff9260'},{id:7,n:'꼬부기',c:'#74e3ff'},
 {id:1,n:'이상해씨',c:'#7ef09a'},{id:39,n:'푸린',c:'#ffa2d2'},
 {id:175,n:'토게피',c:'#ffe2ef'},{id:54,n:'고라파덕',c:'#ffdf78'},
 {id:94,n:'팬텀',c:'#c59aff'},{id:131,n:'라프라스',c:'#7ad7ff'},
 {id:143,n:'잠만보',c:'#6de2da'},{id:149,n:'망나뇽',c:'#ffba5e'},
 {id:130,n:'갸라도스',c:'#69b8ff'},{id:150,n:'뮤츠',c:'#f5b5ff'},
 {id:151,n:'뮤',c:'#ffb8e6'},{id:172,n:'피츄',c:'#fff5a8'}
];
const SN_NOTES=[523,587,659,784,880,1046,1175,1318,1568];
function townSnakeGeo(){
 const vw=api.TW.vw,vh=api.TW.vh,yo=gmYo(),top=yo+7,tch=!!api.TW.touch,vs=api.TW.vs?46:0,gap=3;
 const pad4=(cx,cy,b)=>[[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]].map(([d,ax,ay])=>({d,x:Math.round(cx+ax*(b+gap)-b/2),y:Math.round(cy+ay*(b+gap)-b/2),w:b,h:b}));
 if(vw>vh*1.15){
  // 옆이 넓은 화면: 가운데 게임판, 왼쪽 방향 단추(터치), 오른쪽 부스트
  const minB=Math.max(12,Math.ceil((vh*api.TW.s>600?66:50)/api.TW.s)),side=tch?minB*3+gap*2+9:62,cs=Math.max(7,Math.floor(Math.min((vh-top-22)/SN_R,(vw-side*2)/SN_C)));
  const bw=cs*SN_C,bh=cs*SN_R,bx=Math.round((vw-bw)/2),by=Math.round(top+Math.max(0,(vh-top-22-bh)/2)),b=Math.min(34,Math.floor((bx-9-gap*2)/3)),cy=Math.round(by+bh*.6),rw=vw-bx-bw;
  return{vw,vh,yo,wide:true,cs,bx,by,bw,bh,fevBar:{x:bx-1,y:by+bh+6,w:bw+2,h:11},dpad:tch?pad4(Math.round((bx-3)/2),cy,b):null,
   boostBtn:tch?{x:Math.round(bx+bw+(rw-Math.min(70,rw-12))/2+1),y:cy-Math.min(34,b*1.3),w:Math.min(70,rw-12),h:Math.min(68,b*2.6)}:{x:bx+bw+12,y:by+bh-40,w:Math.min(66,rw-18),h:38}};
 }
 // 휴대폰·세운 태블릿: 위에 게임판, 아래에 큰 방향 단추와 부스트
 const avail=vh-top-6,cs=Math.max(7,Math.floor(Math.min((vw-10)/SN_C,(avail-14-72)/SN_R))),bw=cs*SN_C,bh=cs*SN_R,bx=Math.round((vw-bw)/2);
 const rest=avail-bh-17,deckH=Math.max(60,Math.min(112,rest)),sp=Math.max(0,rest-deckH),cbH=sp>=36?36:0,by=Math.round(top+cbH+(sp-cbH)*.22);
 const fevBar={x:bx-1,y:by+bh+5,w:bw+2-vs,h:11},deckY=Math.round(by+bh+17+(sp-cbH)*.45);
 const b=Math.min(35,Math.floor((deckH-gap*2)/3),Math.floor(vw*.58/3)),cy=Math.round(deckY+deckH/2),bsX=Math.round(8+b*3+gap*2+9),bs=Math.min(deckH,82);
 return{vw,vh,yo,wide:false,cs,bx,by,bw,bh,fevBar,cbH,dpad:pad4(Math.round(8+b*1.5+gap),cy,b),boostBtn:{x:bsX,y:Math.round(cy-bs/2),w:Math.min(92,vw-bsX-8),h:bs}};
}
function townSnakeStepMs(g){
 const base=(SN_LV[Math.min(SN_LV.length-1,Math.max(0,(g.lv||1)-1))]||SN_LV[0]).ms;
 const sp=g.fever>0?Math.round(base*.86):base;
 return g.boost?Math.max(60,Math.round(sp/1.58)):sp;
}
function townSnakeFreeCell(g,avoidNose){
 const occ=new Set();
 for(const s of (g.seg||[]))occ.add(s.x+','+s.y);
 for(const f of (g.foods||[]))occ.add(f.x+','+f.y);
 if(g.berry)occ.add(g.berry.x+','+g.berry.y);
 if(g.orb)occ.add(g.orb.x+','+g.orb.y);
 if(avoidNose&&g.seg&&g.seg[0]){
  const d=SN_DIRS[g.dir||1];
  occ.add((g.seg[0].x+d[0])+','+(g.seg[0].y+d[1]));
 }
 const list=[];
 for(let y=0;y<SN_R;y++)for(let x=0;x<SN_C;x++){if(!occ.has(x+','+y))list.push([x,y]);}
 if(!list.length&&avoidNose)return townSnakeFreeCell(g,false);
 if(!list.length)return null;
 const r=g.rng||Math.random;
 return list[Math.floor(r()*list.length)];
}
function townSnakeSpawnFood(g,kind){
 const pos=townSnakeFreeCell(g,true);if(!pos)return null;
 const r=g.rng||Math.random;
 if(kind==='star'){
  const f={x:pos[0],y:pos[1],kind:'star',id:151,n:'피버 별',c:'#ffd23f',born:g.rt||0};
  g.foods.push(f);return f;
 }
 const sp=SN_T[Math.floor(r()*SN_T.length)]||SN_T[0];
 const f={x:pos[0],y:pos[1],kind:'poke',id:sp.id,n:sp.n,c:sp.c,born:g.rt||0};
 g.foods.push(f);return f;
}
function townSnakeInit(g){
 SN_T.forEach(t=>{try{gmPetLoad(t.id);}catch(e){}});
 const r=g.rng||Math.random,f1=SN_T[Math.floor(r()*6)]||SN_T[0],f2=SN_T[(Math.floor(r()*6)+2)%SN_T.length]||SN_T[1];
 const cy=Math.floor(SN_R/2);
 g.seg=[
  {x:5,y:cy,px:4,py:cy,id:g.pid||25,c:'#ffd23f'},
  {x:4,y:cy,px:3,py:cy,id:f1.id,c:f1.c},
  {x:3,y:cy,px:2,py:cy,id:f2.id,c:f2.c}
 ];
 g.dir=1;g.dirQ=[];g.stepT=0;g.lv=1;g.eaten=0;g.maxLen=3;
 g.boost=0;g.fever=0;g.fevP=0;g.fevStars=0;g.shield=1;g.inv=0; // 방어막 하나를 들고 시작해요 (첫 실수로 바로 끝나지 않게)
 g.graceT=0;g.graceUsed=0;g.dead=0;g.deadT=0;
 g.combo=0;g.maxc=0;g.mul=1;g.comboT=0;g.cp=0;
 g.foods=[];g.berry=null;g.berryCd=5200;g.orb=null;g.orbCd=11500;
 g.trails=[];g.rings=[];g.lines=[];g.recent=[f1.id,f2.id];
 g.lvBanner=null;g._sw=null;g._padDir=-1;g._padT=0;
 townSnakeSpawnFood(g,'poke');townSnakeSpawnFood(g,'poke');
}
function townSnakeSafeDir(g,d){
 if(!g.seg||!g.seg[0])return false;
 const h=g.seg[0],nx=h.x+SN_DIRS[d][0],ny=h.y+SN_DIRS[d][1];
 if(nx<0||nx>=SN_C||ny<0||ny>=SN_R)return false;
 for(let i=0;i<g.seg.length-1;i++){if(g.seg[i].x===nx&&g.seg[i].y===ny)return false;}
 return true;
}
function townSnakeTurn(g,d){
 if(!g||g.kind!=='snake'||g.spec||g.st!=='run'||g.dead)return false;
 if(d<0||d>3)return false;
 const ref=g.dirQ.length?g.dirQ[g.dirQ.length-1]:g.dir;
 if(d===ref||(d^2)===ref)return false;
 // 아슬아슬 충돌 유예 중 안전한 방향으로 꺾으면 즉시 회피 보너스!
 if(g.graceT>0&&((d^2)!==g.dir)&&townSnakeSafeDir(g,d)){
  g.dirQ=[d];g.graceT=0;g.graceUsed=0;
  const Q=townSnakeGeo(),h=g.seg[0],hx=Q.bx+(h.x+.5)*Q.cs,hy=Q.by+(h.y+.5)*Q.cs;
  g.score+=15;g.sp=180;
  townSnakeSay(g,Q,hx,Math.max(Q.by+12,hy-10),'아슬아슬! +15','#7dffb0',10,'green');
  gmBurst(g,hx,hy,['#7dffb0','#fff','#5ce1e6'],10,75);
  gmTone(988,.06,'triangle',.05,0,1318);
  townSnakeStep(g);
  return true;
 }
 if(g.dirQ.length<2)g.dirQ.push(d);else g.dirQ[1]=d;
 g._padDir=d;g._padT=180;
 return true;
}
function townSnakeBoost(g,on){
 if(!g||g.kind!=='snake')return;
 const v=on&&g.st==='run'&&!g.dead&&!g.spec?1:0;
 if(v&&!g.boost)gmTone(440+(g.lv||1)*65,.045,'triangle',.03,0,740+(g.lv||1)*80);
 g.boost=v;
}
function townSnakePointer(g,x,y,kind){
 const Q=townSnakeGeo();
 if(kind===0||kind===3){
  if(kind===0&&Q.boostBtn&&x>=Q.boostBtn.x-4&&x<=Q.boostBtn.x+Q.boostBtn.w+4&&y>=Q.boostBtn.y-4&&y<=Q.boostBtn.y+Q.boostBtn.h+4){
   townSnakeBoost(g,1);g._sw={x,y,used:1,boost:1};return true;
  }
  if(Q.dpad){
   for(const b of Q.dpad){
    if(x>=b.x-3&&x<=b.x+b.w+3&&y>=b.y-3&&y<=b.y+b.h+3){
     townSnakeTurn(g,b.d);if(kind===0)g._sw={x,y,used:1};return true;
    }
   }
  }
  if(kind===3)return true;
  g._sw={x,y,used:0};return true;
 }
 if(kind===1&&g._sw){
  if(g._sw.boost)return true;
  const dx=x-g._sw.x,dy=y-g._sw.y;
  if(Math.hypot(dx,dy)>=10){
   const d=Math.abs(dx)>=Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);
   townSnakeTurn(g,d);
   g._sw.x=x;g._sw.y=y;g._sw.used=1;
  }
  return true;
 }
 if(kind===2){
  if(g._sw&&g._sw.boost)townSnakeBoost(g,0);
  g._sw=null;return true;
 }
 return false;
}
function townSnakeTriggerFever(g){
 const Q=townSnakeGeo(),h=g.seg[0],hx=Q.bx+(h.x+.5)*Q.cs,hy=Q.by+(h.y+.5)*Q.cs;
 g.fever=6500;g.fevP=0;g.fevStars=0;
 g.flash=280;g.fc='#ffd23f';g.shake=150;
 gmFever(g,'점수 2배 · 무적!','무적!');gmConf(g,Q.bx+Q.bw/2,Q.by+Q.bh*.2,34,{up:150,w:Q.bw*.9});gmFxSpr(g,'t_hit_perf',hx,hy,Q.cs*2,Q.cs*6.4,{d:460});
 g.rings.push({x:hx,y:hy,r:6,m:Math.max(Q.bw,Q.bh)*.36,t:0,d:480,c:'#ffd23f'});
 gmBurst(g,hx,hy,['#ffd23f','#ff6b9d','#5ce1e6','#7dffb0','#fff'],24,115);
 gmTone(523,.07,'square',.055);gmTone(659,.07,'square',.055,.06);gmTone(784,.08,'square',.055,.12);gmTone(1046,.16,'square',.06,.18,1318);
 // 피버용 황금 별 3개 배치
 let stars=g.foods.filter(f=>f.kind==='star').length;
 while(stars<3){if(!townSnakeSpawnFood(g,'star'))break;stars++;}
}
function townSnakeCheckLv(g){
 let nlv=1;
 for(const L of SN_LV)if(g.eaten>=L.need)nlv=L.n;
 if(nlv>(g.lv||1)){
  g.lv=nlv;
  const L=SN_LV[nlv-1]||SN_LV[SN_LV.length-1],Q=townSnakeGeo(),h=g.seg[0];
  const hx=Q.bx+(h.x+.5)*Q.cs,hy=Q.by+(h.y+.5)*Q.cs;
  g.flash=210;g.fc=L.c;g.shake=115;
  gmHype(g,nlv>=6?'최고 속도!':'빨라져요!',nlv>=6?'rainbow':gmSt(L.c),{sz:16,d:850,wave:.8,p:2});gmFxSpr(g,'t_hit_star',hx,hy,Q.cs*1.6,Q.cs*5,{d:440});
  g.rings.push({x:hx,y:hy,r:5,m:Q.cs*4,t:0,d:420,c:L.c});
  gmBurst(g,hx,hy,[L.c,'#fff','#ffd23f'],18,95);
  gmTone(659,.07,'triangle',.055);gmTone(880,.08,'triangle',.055,.06);gmTone(1175,.14,'triangle',.06,.12);
 }
}
/* 알림 글은 게임판 위쪽 빈 줄에 띄워요. 좁은 화면에서 판 위에 뜨면 가는 길을 가려요 (옆이 넓은 화면은 그대로 머리 옆) */
function townSnakeSay(g,Q,x,y,txt,col,sz,st){if(Q.wide)gmPop(g,x,y,txt,col,sz);else gmHype(g,txt,st,{sz:15,d:900,p:2});}
function townSnakeStep(g){
 const Q=townSnakeGeo(),seg=g.seg,head=seg[0];
 if(g.dirQ.length){
  const nd=g.dirQ.shift();
  if(nd!==g.dir&&(nd^2)!==g.dir)g.dir=nd;
 }
 const dv=SN_DIRS[g.dir];
 let nx=head.x+dv[0],ny=head.y+dv[1],warped=false;
 const out=nx<0||nx>=SN_C||ny<0||ny>=SN_R;
 if(out&&(g.fever>0||g.inv>0)){
  nx=(nx+SN_C)%SN_C;ny=(ny+SN_R)%SN_R;warped=true;
 }
 // 이번 칸에서 성장하는지 미리 확인 (안 자라면 맨 끝 꼬리는 동시에 비워짐)
 const fIdx=g.foods.findIndex(f=>f.x===nx&&f.y===ny);
 const hitFood=fIdx>=0?g.foods[fIdx]:null;
 const willGrow=!!(hitFood&&(hitFood.kind==='poke'||(hitFood.kind==='star'&&((g.fevStars|0)%2===0))));
 let selfHit=false;
 if(!out&&g.fever<=0&&g.inv<=0){
  const lim=willGrow?seg.length:seg.length-1;
  for(let i=0;i<lim;i++){if(seg[i].x===nx&&seg[i].y===ny){selfHit=true;break;}}
 }
 if((out&&!warped)||selfHit){
  const hx=Q.bx+(head.x+.5)*Q.cs,hy=Q.by+(head.y+.5)*Q.cs;
  if(g.shield>0){
   g.shield=0;g.inv=1750;g.graceT=0;g.graceUsed=0;
   g.flash=250;g.fc='#7ad7ff';g.shake=170;
   g.rings.push({x:hx,y:hy,r:4,m:Q.cs*3.4,t:0,d:360,c:'#7ad7ff'});
   gmBurst(g,hx,hy,['#7ad7ff','#fff','#5ce1e6'],18,105);
   townSnakeSay(g,Q,Math.max(Q.bx+38,Math.min(Q.bx+Q.bw-38,hx)),Math.max(Q.by+12,hy-10),'막았어요!','#7ad7ff',14,'blue');gmFxSpr(g,'j_shield_break',hx,hy,Q.cs*1.8,Q.cs*5,{d:520});
   gmTone(320,.16,'triangle',.065,0,760);
   if(out){nx=(nx+SN_C)%SN_C;ny=(ny+SN_R)%SN_R;warped=true;}
  }else if(!g.graceUsed){
   g.graceT=95;g.graceUsed=1;
   gmTone(240,.03,'square',.025);
   return;
  }else{
   window.gameHaptic?.('hit');g.dead=1;g.deadT=0;g.boost=0;g.shake=320;g.flash=260;g.fc='#ff5c93';
   gmBurst(g,hx,hy,['#ff5c93','#ffd23f','#fff'],24,115);
   gmTone(220,.32,'sawtooth',.065,0,75);
   townArcPauseUi();
   return;
  }
 }
 g.graceT=0;g.graceUsed=0;
 // 잔상 & 포털 효과
 const ohx=Q.bx+(head.x+.5)*Q.cs,ohy=Q.by+(head.y+.5)*Q.cs;
 const lvCol=(SN_LV[Math.min(SN_LV.length-1,(g.lv||1)-1)]||SN_LV[0]).c;
 if(g.boost||g.fever>0||g.lv>=4){
  g.trails.push({x:ohx,y:ohy,t:0,m:g.boost?260:200,c:g.fever>0?'#ffd23f':(g.boost?'#5ce1e6':lvCol)});
  if(g.trails.length>14)g.trails.shift();
 }
 if(warped){
  const nhx=Q.bx+(nx+.5)*Q.cs,nhy=Q.by+(ny+.5)*Q.cs;
  g.rings.push({x:ohx,y:ohy,r:3,m:Q.cs*1.6,t:0,d:260,c:'#5ce1e6'});
  g.rings.push({x:nhx,y:nhy,r:3,m:Q.cs*1.8,t:0,d:280,c:'#ffd23f'});
  gmTone(740,.045,'sine',.035,0,1046);
 }
 // 행렬 전진 (각 세그먼트가 이전 좌표 기억 → 부드러운 60fps 보간!)
 const tail=seg[seg.length-1],tailPrev={x:tail.x,y:tail.y};
 for(let i=seg.length-1;i>=1;i--){
  seg[i].px=seg[i].x;seg[i].py=seg[i].y;
  seg[i].x=seg[i-1].x;seg[i].y=seg[i-1].y;
 }
 head.px=head.x;head.py=head.y;head.x=nx;head.y=ny;
 const px=Q.bx+(nx+.5)*Q.cs,py=Q.by+(ny+.5)*Q.cs;
 const popX=Math.max(Q.bx+36,Math.min(Q.bx+Q.bw-36,px)),popY=Math.max(Q.by+12,py-10);
 // 1. 야생 포켓몬 / 피버 별 수집
 if(hitFood){
  g.foods.splice(fIdx,1);
  g.combo++;if(g.combo>g.maxc)g.maxc=g.combo;g.comboT=4600;g.cp=220;
  g.mul=Math.round(Math.min(3,1+(g.combo-1)*.2)*10)/10;
  const bMul=g.boost?1.5:1,fMul=g.fever>0?2:1;
  if(hitFood.kind==='star'){
   g.fevStars=(g.fevStars|0)+1;
   if(willGrow){const sp=SN_T[(g.eaten+g.fevStars)%SN_T.length]||SN_T[0];seg.push({x:tailPrev.x,y:tailPrev.y,px:tailPrev.x,py:tailPrev.y,id:sp.id,c:sp.c});}
   const pts=Math.round(35*g.mul*bMul*fMul);
   g.score+=pts;g.sp=220;g.maxLen=Math.max(g.maxLen,seg.length);
   g.rings.push({x:px,y:py,r:4,m:Q.cs*2.5,t:0,d:320,c:'#ffd23f'});
   gmBurst(g,px,py,['#ffd23f','#ff7ad9','#5ce1e6','#fff'],14,90);
   gmPop(g,popX,popY,'+'+pts,'#ffd23f',Q.wide?14:9);gmShard(g,px,py,['#ffd23f','#ffffff','#ff7ad9'],12,100);gmRing(g,px,py,Q.cs*2.6,'#ffd23f',380);gmFxSpr(g,'t_hit_star',px,py,Q.cs*1.2,Q.cs*3.4,{d:360});
   gmTone(SN_NOTES[Math.min(SN_NOTES.length-1,g.combo%SN_NOTES.length)],.08,'square',.05,0,1568);
   if(g.fever>0)townSnakeSpawnFood(g,'star');
  }else{
   seg.push({x:tailPrev.x,y:tailPrev.y,px:tailPrev.x,py:tailPrev.y,id:hitFood.id,c:hitFood.c});
   g.eaten++;g.maxLen=Math.max(g.maxLen,seg.length);
   g.recent.unshift(hitFood.id);if(g.recent.length>6)g.recent.length=6;
   const pts=Math.round(25*g.mul*bMul*fMul);
   g.score+=pts;g.sp=210;
   g.rings.push({x:px,y:py,r:3,m:Q.cs*2.2,t:0,d:300,c:hitFood.c});
   gmBurst(g,px,py,[hitFood.c,'#fff','#ffd23f'],12,82);
   gmPop(g,popX,popY,'+'+pts,g.boost?'#5ce1e6':hitFood.c,Q.wide?(g.combo>=5?14:12):9);gmShard(g,px,py,[hitFood.c,'#ffffff','#ffd23f'],11,92);gmRing(g,px,py,Q.cs*2.4,hitFood.c,360);gmFxSpr(g,'t_hit_star',px,py,Q.cs*1.1,Q.cs*3.1,{d:340});
   gmTone(SN_NOTES[Math.min(SN_NOTES.length-1,(g.combo-1)%SN_NOTES.length)],.075,'triangle',.055);
   if(g.fever<=0){g.fevP=Math.min(100,(g.fevP||0)+20);if(g.fevP>=100)townSnakeTriggerFever(g);}
   townSnakeCheckLv(g);
   if(g.foods.filter(f=>f.kind==='poke').length<2)townSnakeSpawnFood(g,'poke');
  }
 }
 // 2. 황금 베리 수집
 if(g.berry&&g.berry.x===nx&&g.berry.y===ny){
  g.berry=null;g.berryCd=7200;
  g.combo++;if(g.combo>g.maxc)g.maxc=g.combo;g.comboT=4600;g.cp=220;
  g.mul=Math.round(Math.min(3,1+(g.combo-1)*.2)*10)/10;
  const pts=Math.round(45*g.mul*(g.boost?1.5:1)*(g.fever>0?2:1));
  g.score+=pts;g.sp=250;
  g.rings.push({x:px,y:py,r:4,m:Q.cs*3,t:0,d:360,c:'#ffd23f'});
  gmBurst(g,px,py,['#ffd23f','#ff7a3c','#fff'],18,100);
  townSnakeSay(g,Q,popX,popY,'황금 열매! +'+pts,'#ffd23f',13,'gold');gmShard(g,px,py,['#ffd23f','#ff7a3c','#ffffff'],15,115);gmFxSpr(g,'k_fx_gold',px,py,Q.cs*1.6,Q.cs*5.4,{d:560});
  gmTone(784,.07,'square',.05);gmTone(1046,.1,'square',.05,.06);
  if(g.fever<=0){g.fevP=Math.min(100,(g.fevP||0)+35);if(g.fevP>=100)townSnakeTriggerFever(g);}
 }
 // 3. 방어막 오브 수집
 if(g.orb&&g.orb.x===nx&&g.orb.y===ny){
  g.orb=null;g.orbCd=14000;g.shield=1;g.score+=20;g.sp=200;
  g.rings.push({x:px,y:py,r:4,m:Q.cs*2.6,t:0,d:340,c:'#7ad7ff'});
  gmBurst(g,px,py,['#7ad7ff','#fff','#5ce1e6'],16,90);
  townSnakeSay(g,Q,popX,popY,'방어막! +20','#7ad7ff',13,'blue');gmFxSpr(g,'j_shield_aura',px,py,Q.cs*1.4,Q.cs*4,{d:460});
  gmTone(660,.07,'triangle',.055);gmTone(990,.12,'triangle',.06,.07);
 }
}
function townSnakeUpdate(g,dt){
 const lo=!!S.meta.settings.lowfx;
 if(g.cp>0)g.cp=Math.max(0,g.cp-dt);
 if(g._padT>0)g._padT=Math.max(0,g._padT-dt);
 if(g.lvBanner){g.lvBanner.t-=dt;if(g.lvBanner.t<=0)g.lvBanner=null;}
 // 이펙트 링 / 잔상 업데이트
 for(let i=g.rings.length-1;i>=0;i--){g.rings[i].t+=dt;if(g.rings[i].t>=g.rings[i].d)g.rings.splice(i,1);}
 for(let i=g.trails.length-1;i>=0;i--){g.trails[i].t+=dt;if(g.trails[i].t>=g.trails[i].m)g.trails.splice(i,1);}
 if(g.dead){g.deadT+=dt;if(g.deadT>=620)townGmOver(g);return;}
 if(g.inv>0)g.inv=Math.max(0,g.inv-dt);
 if(g.comboT>0){g.comboT-=dt;if(g.comboT<=0){g.combo=0;g.mul=1;}}
 if(g.fever>0){
  g.fever=Math.max(0,g.fever-dt);
  if(g.fever<=0){
   gmCompact(g.foods,f=>f.kind!=='star');
   let pkCnt=0;for(let i=0;i<g.foods.length;i++)if(g.foods[i].kind==='poke')pkCnt++;
   while(pkCnt<2){if(!townSnakeSpawnFood(g,'poke'))break;pkCnt++;}
   g.inv=Math.max(g.inv,900); // 피버 종료 직후 0.9초 안전 보호막
  }
 }
 // 황금 베리 & 방어막 오브 스폰/수명
 if(g.berry){g.berry.t-=dt;if(g.berry.t<=0)g.berry=null;}
 else{g.berryCd-=dt;if(g.berryCd<=0){const pos=townSnakeFreeCell(g,true);if(pos){g.berry={x:pos[0],y:pos[1],t:8500,m:8500};g.berryCd=7500;}else g.berryCd=2000;}}
 if(g.orb){g.orb.t-=dt;if(g.orb.t<=0)g.orb=null;}
 else if(!g.shield&&g.eaten>=3){g.orbCd-=dt;if(g.orbCd<=0){const pos=townSnakeFreeCell(g,true);if(pos){g.orb={x:pos[0],y:pos[1],t:9500,m:9500};g.orbCd=14500;}else g.orbCd=3000;}}
 // 충돌 유예 중이면 타이머 소진 후 스텝 진행
 if(g.graceT>0){
  g.graceT-=dt;
  if(g.graceT<=0)townSnakeStep(g);
  return;
 }
 const ms=townSnakeStepMs(g);
 g.stepT+=dt;
 let guard=0;
 while(g.stepT>=ms&&!g.dead&&g.graceT<=0&&guard++<3){
  g.stepT-=ms;
  townSnakeStep(g);
 }
}
function townSnakeDraw(g,G,tx,vw,vh,yo,ts){
 const Q=townSnakeGeo(),{cs,bx,by,bw,bh,boostBtn,dpad,fevBar}=Q,low=!!S.meta.settings.lowfx;
 const lvI=Math.min(SN_LV.length-1,Math.max(0,(G.lv||1)-1)),L=SN_LV[lvI]||SN_LV[0];
 const fev=G.fever>0,rb=['#ff6b9d','#ffd23f','#7dffb0','#5ce1e6','#b48aff'][((ts/105)|0)%5];
 const accent=fev?rb:(G.boost?'#5ce1e6':L.c);
 // 1. 속도 반응형 네온 스타디움 배경 (캐시 그라디언트)
 const bg=gmGrad(g,'sn_bg_'+vh+'_'+(fev?99:lvI),c=>{const b=c.createLinearGradient(0,0,0,vh);b.addColorStop(0,fev?'#2c104f':L.bg);b.addColorStop(.55,'#0b112c');b.addColorStop(1,'#060918');return b;});
 g.fillStyle=bg;g.fillRect(0,0,vw,vh);
 // 2. 경기장 외곽 글로우 & 격자 (14x11 체커보드 오프스크린 캐시)
 if(!low&&(fev||G.boost||G.lv>=3)){
  g.globalAlpha=.2;g.fillStyle=accent;
  gmRRect(g,bx-4,by-4,bw+8,bh+8,4);g.fill();g.globalAlpha=1;
 }
 const bdCv=gmCacheCv('sn_bd_'+bw+'_'+bh+'_'+cs+'_'+(fev?1:0),bw+4,bh+4,c=>{
  c.fillStyle='#0a1228';gmRRect(c,0,0,bw+4,bh+4,6);c.fill();
  for(let r=0;r<SN_R;r++)for(let col=0;col<SN_C;col++){
   c.fillStyle=(r+col)%2===0?(fev?'rgba(44,24,78,.92)':'#10263b'):(fev?'rgba(32,18,62,.92)':'#0c1e31');
   c.fillRect(2+col*cs,2+r*cs,cs,cs);
  }
 });
 g.drawImage(bdCv,bx-2,by-2);
 // 경기장 내부 방향성 스피드 스트릭 (부스트 · 피버 · Lv.4+, clip 없이 좌표 절단)
 if(!low&&(fev||G.boost||G.lv>=4)){
  const dv=SN_DIRS[G.dir||1],nStr=fev||G.boost?8:5,sp=(fev?180:(G.boost?210:115)),len=fev||G.boost?20:13;
  g.lineCap='round';g.lineWidth=fev||G.boost?1.4:1;g.globalAlpha=fev||G.boost?.22:.13;
  for(let i=0;i<nStr;i++){
   const off=((ts*sp/1000)+i*53)%(Math.max(bw,bh)+40)-20;
   const lane=((i*37+19)%100)/100;
   const sx0=dv[0]!==0?(dv[0]>0?bx+bw-off:bx+off):(bx+lane*bw);
   const sy0=dv[1]!==0?(dv[1]>0?by+bh-off:by+off):(by+lane*bh);
   const ex0=sx0-dv[0]*len,ey0=sy0-dv[1]*len;
   const x1=Math.max(bx,Math.min(bx+bw,sx0)),y1=Math.max(by,Math.min(by+bh,sy0));
   const x2=Math.max(bx,Math.min(bx+bw,ex0)),y2=Math.max(by,Math.min(by+bh,ey0));
   if(x1===x2&&y1===y2)continue;
   g.strokeStyle=fev?['#ffd23f','#ff6b9d','#5ce1e6','#7dffb0'][i%4]:accent;
   g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  }
  g.globalAlpha=1;g.lineCap='butt';
 }
 gmFrame(g,bx-1.5,by-1.5,bw+3,bh+3,fev?'#ffe9a8':(G.boost?'#a9f0f2':''));
 // 3. 잔상 트레일 & 충격파 링 (save/restore 제거)
 const trs=G.trails||[],rps=G.rings||[];
 if(trs.length){
  for(let i=0;i<trs.length;i++){
   const tr=trs[i],k=1-tr.t/tr.m;
   g.globalAlpha=k*.36;g.fillStyle=tr.c;
   g.beginPath();g.arc(tr.x,tr.y,cs*.42*k+1.5,0,6.283);g.fill();
  }
  g.globalAlpha=1;
 }
 if(rps.length){
  g.lineWidth=1.8;
  for(let i=0;i<rps.length;i++){
   const rp=rps[i],k=rp.t/rp.d,rr=rp.r+(rp.m-rp.r)*k;
   g.globalAlpha=Math.max(0,1-k)*.8;g.strokeStyle=rp.c;
   g.beginPath();g.arc(rp.x,rp.y,rr,0,6.283);g.stroke();
  }
  g.globalAlpha=1;
 }
 // 4. 야생 포켓몬 / 피버 별 / 황금 베리 / 방어막 오브
 const fds=G.foods||[];
 for(let i=0;i<fds.length;i++){
  const f=fds[i],fx=bx+(f.x+.5)*cs,fy=by+(f.y+.5)*cs,bob=f.kind==='star'?Math.sin(ts/170+f.x+f.y)*1.5:-Math.abs(Math.sin(ts/190+f.x))*cs*.16;
  if(f.kind==='star'){
   const pu=1+.15*Math.sin(ts/90+f.x);
   g.fillStyle='rgba(255,210,63,.28)';g.beginPath();g.arc(fx,fy,cs*.48*pu,0,6.283);g.fill();
   gmStar(g,fx,fy+bob,Math.max(4.5,Math.round(cs*.38*pu)),true);
  }else{
   // 먹을 포켓몬: 하얗게 빛나는 칸 위에서 통통 뛰어요. 따라오는 꼬리는 바탕이 어두워서 한눈에 달라요
   const pu=.5+.5*Math.sin(ts/190+f.x);
   g.globalAlpha=.3+.2*pu;g.fillStyle='#ffffff';g.beginPath();g.arc(fx,fy,cs*(.58+.08*pu),0,6.283);g.fill();
   g.globalAlpha=1;g.fillStyle='#fffbe8';g.beginPath();g.arc(fx,fy,cs*.48,0,6.283);g.fill();
   g.strokeStyle='#ffb52e';g.lineWidth=Math.max(1.2,cs*.11);g.beginPath();g.arc(fx,fy,cs*.47,0,6.283);g.stroke();
   gmPetDraw(g,f.id,fx,fy+cs*.46+bob,Math.round(cs*1.16),true,1);
   if(!low)for(let j=0;j<3;j++){const an=ts/420+j*2.094,r=cs*.66;g.fillStyle='#fff6b0';g.fillRect(Math.round((fx+Math.cos(an)*r)*2)/2-.75,Math.round((fy+Math.sin(an)*r)*2)/2-.75,1.5,1.5);}
  }
 }
 if(G.berry){
  const b=G.berry,fx=bx+(b.x+.5)*cs,fy=by+(b.y+.5)*cs,k=Math.max(0,b.t/b.m),bob=Math.sin(ts/110)*1.6;
  g.strokeStyle='#ffd23f';g.lineWidth=1.6;
  g.beginPath();g.arc(fx,fy,cs*.48,-Math.PI/2,-Math.PI/2+6.283*k);g.stroke();
  g.fillStyle='rgba(255,210,63,.25)';g.beginPath();g.arc(fx,fy,cs*.42,0,6.283);g.fill();
  if(!gmPic(g,'🍓',fx,fy+bob,Math.max(9,cs*.86)))gmStar(g,fx,fy+bob,Math.max(4,cs*.34),true);
 }
 if(G.orb){
  const o=G.orb,fx=bx+(o.x+.5)*cs,fy=by+(o.y+.5)*cs,k=Math.max(0,o.t/o.m),bob=Math.sin(ts/130)*1.4;
  g.strokeStyle='#7ad7ff';g.lineWidth=1.5;
  g.beginPath();g.arc(fx,fy,cs*.48,-Math.PI/2,-Math.PI/2+6.283*k);g.stroke();
  g.fillStyle='rgba(122,215,255,.28)';g.beginPath();g.arc(fx,fy,cs*.4,0,6.283);g.fill();
  gmPic(g,'shield',fx,fy+bob,Math.max(9,cs*.82));
 }
 // 5. 포켓몬 행렬 (60fps 부드러운 보간 + 에너지 리본 + 선두 아우라)
 const seg=G.seg||[],ms=townSnakeStepMs(G),frac=G.st==='run'&&!G.dead&&G.graceT<=0?Math.min(1,G.stepT/ms):1;
 const pts=[];
 for(let i=0;i<seg.length;i++){
  const s=seg[i],warp=Math.abs(s.x-s.px)>1||Math.abs(s.y-s.py)>1;
  const ix=warp?s.x:(s.px+(s.x-s.px)*frac),iy=warp?s.y:(s.py+(s.y-s.py)*frac);
  pts.push({x:bx+(ix+.5)*cs,y:by+(iy+.5)*cs,id:s.id,c:s.c,dx:s.x-s.px});
 }
 // 연결 에너지 리본 (일반 모드는 단일 패스 배치 스트로크)
 if(pts.length>=2){
  g.lineCap='round';g.lineJoin='round';
  const maxD2=(cs*2.2)*(cs*2.2);
  if(!fev){
   g.strokeStyle=accent;g.globalAlpha=.42;g.lineWidth=Math.max(3,cs*.44);
   g.beginPath();
   for(let i=0;i<pts.length-1;i++){
    const dx=pts[i].x-pts[i+1].x,dy=pts[i].y-pts[i+1].y;
    if(dx*dx+dy*dy>maxD2)continue;
    g.moveTo(pts[i].x,pts[i].y);g.lineTo(pts[i+1].x,pts[i+1].y);
   }
   g.stroke();
   g.strokeStyle='#fff';g.globalAlpha=.35;g.lineWidth=Math.max(1.2,cs*.14);
   g.stroke();
  }else{
   const fcols=['#ff6b9d','#ffd23f','#7dffb0','#5ce1e6','#b48aff'],sh0=(ts/90)|0;
   for(let i=0;i<pts.length-1;i++){
    const dx=pts[i].x-pts[i+1].x,dy=pts[i].y-pts[i+1].y;
    if(dx*dx+dy*dy>maxD2)continue;
    g.strokeStyle=fcols[(i+sh0)%5];g.globalAlpha=.42;g.lineWidth=Math.max(3,cs*.44);
    g.beginPath();g.moveTo(pts[i].x,pts[i].y);g.lineTo(pts[i+1].x,pts[i+1].y);g.stroke();
    g.strokeStyle='#fff';g.globalAlpha=.35;g.lineWidth=Math.max(1.2,cs*.14);
    g.beginPath();g.moveTo(pts[i].x,pts[i].y);g.lineTo(pts[i+1].x,pts[i+1].y);g.stroke();
   }
  }
  g.globalAlpha=1;g.lineCap='butt';g.lineJoin='miter';
 }
 // 꼬리 → 머리 순으로 포켓몬 그리기 (per-segment save/restore 제거!)
 const invBlink=G.inv>0&&((ts/70)|0)%2===0,baseAl=invBlink?.55:1;
 for(let i=pts.length-1;i>=0;i--){
  const p=pts[i],isH=i===0,bob=Math.sin(ts/105-i*.7)*(isH?1.2:1.4);
  const flip=isH?(G.dir===1):(p.dx>=0);
  // 터보 부스트 제트 불꽃 (선두 뒤쪽)
  if(isH&&G.boost&&!low){
   const dv=SN_DIRS[G.dir||1],ang=Math.atan2(-dv[1],-dv[0]),fl=cs*(.72+.22*Math.sin(ts/45));
   g.save();if(invBlink)g.globalAlpha=.55;g.translate(p.x-dv[0]*cs*.36,p.y-dv[1]*cs*.36);g.rotate(ang);
   g.fillStyle='rgba(92,225,230,.85)';g.beginPath();g.moveTo(0,-cs*.24);g.lineTo(fl,0);g.lineTo(0,cs*.24);g.closePath();g.fill();
   g.fillStyle='#ffd23f';g.beginPath();g.moveTo(0,-cs*.13);g.lineTo(fl*.68,0);g.lineTo(0,cs*.13);g.closePath();g.fill();
   g.restore();
  }
  // 바닥 원형 배지
  const rad=cs*(isH?.49:.4);
  g.fillStyle=isH?(fev?rb:(G.boost?'#5ce1e6':'#ffd23f')):'#0a1730';
  g.globalAlpha=isH?.35:.5;g.beginPath();g.arc(p.x,p.y,rad,0,6.283);g.fill();
  g.globalAlpha=baseAl;
  if(isH){g.strokeStyle=G.graceT>0?'#ff4d6d':accent;g.lineWidth=1.6;g.beginPath();g.arc(p.x,p.y,rad-.5,0,6.283);g.stroke();}
  gmPetDraw(g,p.id,p.x,p.y+cs*(isH?.5:.42)+bob,Math.round(cs*(isH?1.24:1.0)),flip,1);
  // 선두 방향 화살표 + 방어막 돔 + 충돌 유예 경고
  if(isH){
   const dv=SN_DIRS[G.dir||1],ax=p.x+dv[0]*(cs*.62),ay=p.y+dv[1]*(cs*.62);
   g.fillStyle=G.graceT>0?'#ff4d6d':accent;
   g.beginPath();g.arc(ax,ay,Math.max(1.8,cs*.13),0,6.283);g.fill();
   if(G.shield>0){
    g.strokeStyle='#7ad7ff';g.fillStyle='rgba(122,215,255,.22)';g.lineWidth=1.5;
    g.beginPath();g.arc(p.x,p.y,cs*.6,0,6.283);g.fill();g.stroke();
   }
   if(G.graceT>0){tx('!',p.x,p.y-cs*.72,9,'#ff4d6d');}
  }
 }
 if(invBlink)g.globalAlpha=1;
 // 6. 피버 막대 · 방향 단추 · 부스트
 const fp=fev?Math.max(0,G.fever/6500):Math.min(1,(G.fevP||0)/100),fc=fev?'#ff8f5a':'#f2b02e',F=fevBar;
 const FX=window.ARCFX;
 if(FX){if(fev&&!low&&G.st==='run')gmBulbs(g,bx-1.5,by-1.5,bw+3,bh+3,ts);if(Q.wide){if(Q.bx>=70)gmCombo(g,G,Math.max(3,Math.min(bx-82,bx*.12)),by+20,ts,{z:.9});else gmRowCombo(g,G,by-2,ts,'',bx+2);}else if(Q.cbH)gmCombo(g,G,vw/2,by-20,ts,{al:'center',z:.86});else gmRowCombo(g,G,by-2,ts);
  FX.txt(g,'피버',F.x+12,F.y+F.h/2,13,fev?'rainbow':'orange',{t:ts,sc:fev&&!low?1+.06*Math.sin(ts/90):1});FX.gauge(g,F.x+28,F.y,F.w-28,F.h,fp,{n:12,c:fev?['#ff6b9d','#ffd23f','#7dffb0','#5ce1e6','#b48aff']:['#ff9a3c','#ffb52e','#ffd23f','#fff07a']});
  if(G.st==='over')return;
  if(dpad)for(const b of dpad)FX.btn(g,b.x,b.y,b.w,b.h,{c:G._padT>0&&G._padDir===b.d?'gold':'violet',dn:G._padT>0&&G._padDir===b.d,dir:b.d});
  {const B=boostBtn,on=!!G.boost,big=B.h>=50;FX.btn(g,B.x,B.y,B.w,B.h,{c:on?'gold':'orange',dn:on});const y0=B.y+(on?2:0);gmDraw(g,'rocket',big?B.x+B.w/2:B.x+B.w*.2,big?y0+B.h*.32:y0+B.h*.42,big?Math.min(46,B.w*.66):20,big?Math.min(46,B.w*.66):20,{center:true});
   FX.lab(g,'부스트',big?B.x+B.w/2:B.x+B.w*.6,big?y0+B.h*.68:(api.TW.touch?y0+B.h*.42:y0+B.h*.32),Math.min(big?18:12,B.w*.23),'#a8440f');if(!api.TW.touch)FX.lab(g,'스페이스',big?B.x+B.w/2:B.x+B.w*.6,big?y0+B.h*.84:y0+B.h*.62,7,'#a8440f');}
  return;}
 tx('피버',F.x+11,F.y+4.5,8.5,fev?'#ffd23f':api.GT.la);gmBar(g,F.x+24,F.y,F.w-24,F.h,fp,fc);
 if(G.st==='over')return; // 끝나면 단추를 치워요 (결과 창과 겹치지 않게)
 if(dpad)for(const b of dpad){const act=G._padT>0&&G._padDir===b.d,dn=gmCard(g,b.x,b.y,b.w,b.h,act?'gold':'btn',{e:4,r:9,dn:act}),cx=b.x+b.w/2,cy=b.y+dn+(b.h-1.5)/2,dv=SN_DIRS[b.d],k=b.w*.24;
  g.fillStyle=act?'#5a3200':api.GT.bi;g.beginPath();g.moveTo(cx+dv[0]*k,cy+dv[1]*k);g.lineTo(cx-dv[0]*k*.8+dv[1]*k,cy-dv[1]*k*.8+dv[0]*k);g.lineTo(cx-dv[0]*k*.8-dv[1]*k,cy-dv[1]*k*.8-dv[0]*k);g.closePath();g.fill();}
 {const B=boostBtn,on=!!G.boost,dn=gmCard(g,B.x,B.y,B.w,B.h,on?'gold':'btn',{e:4,r:9,dn:on}),cx=B.x+B.w/2,cy=B.y+dn+(B.h-1.5)/2,big=B.h>=54;
  if(big)gmDraw(g,'rocket',cx,cy-B.h*.14,Math.min(22,B.w*.42),Math.min(22,B.w*.42),{center:true});
  tx('부스트',cx,big?cy+B.h*.22:(api.TW.touch?cy:cy-5),Math.min(big?11:10,B.w*.19),on?'#5a3200':api.GT.bi,'center',1);if(!api.TW.touch)tx('스페이스',cx,cy+8,7,on?'#7a5410':api.GT.bi,'center',1);}
}

return {
 SN_C, SN_R, SN_LV, SN_T, townSnakeGeo, townSnakeInit, townSnakeTurn, townSnakeBoost,
 townSnakePointer, townSnakeTriggerFever, townSnakeUpdate, townSnakeDraw
};
};
