'use strict';
window.TownModules.match = function(api){
const {
 gmTone, gmGrad, gmCacheCv, gmBurst, gmYo, gmPop, gmRowCombo, gmHype, gmFever, gmRing,
 gmFxSpr, gmConf, gmBulbs, gmPraise, gmCombo, gmBolt, gmPetLoad, gmPetSnap, gmDraw, gmRRect,
 gmCard, gmBar, gmPic, gmFrame, gmItMaster
} = api;

// =====================================================================
// 💎 포켓몬 팡 — 7×7 매치3 퍼즐 (줄 번개 · 폭탄 · 마스터볼 · 피버 타임)
// =====================================================================
const PG_N=7;
const PG_T=[
 {id:25,n:'피카츄',bg:'#ffe359',ed:'#d48200',gl:'#fff6b8'},
 {id:4,n:'파이리',bg:'#ff9260',ed:'#cc3a14',gl:'#ffc8ad'},
 {id:7,n:'꼬부기',bg:'#74e3ff',ed:'#1978d4',gl:'#c7f4ff'},
 {id:1,n:'이상해씨',bg:'#7ef09a',ed:'#1b8c42',gl:'#c6fad2'},
 {id:39,n:'푸린',bg:'#ffa2d2',ed:'#cf3a8a',gl:'#ffd6eb'},
 {id:94,n:'팬텀',bg:'#c59aff',ed:'#672fd6',gl:'#e4d0ff'}
];
const PG={rest:600,lose:10}; // 짝이 안 맞는 자리를 바꿨을 때: 쉬는 시간(ms)과 깎이는 점수
const PG_NOTES=[523,587,659,784,880,1046,1175,1318,1568,1760];
function townPangGeo(){
 const vw=api.TW.vw,vh=api.TW.vh,yo=gmYo();
 const tryTop=yo+9,tryBot=9,tryCs=Math.floor(Math.min(vh-tryTop-tryBot,vw-196)/PG_N);
 const wide=tryCs>=22&&(vw-tryCs*PG_N)/2>=86;
 if(wide){
  const cs=Math.max(18,tryCs),bw=cs*PG_N,bh=bw;
  const bx=Math.round((vw-bw)/2),by=Math.round(tryTop+Math.max(0,(vh-tryTop-tryBot-bh)/2));
  return{vw,vh,yo,cs,bw,bh,bx,by,wide:true,fevY:0,legY:0};
 }
 const top=yo+28,bot=8,cs=Math.max(18,Math.floor(Math.min(vw-12,vh-top-bot)/PG_N)),bw=cs*PG_N,bh=bw,bx=Math.round((vw-bw)/2);
 let sp=Math.max(0,vh-top-bot-bh);const legH=sp>=64?56:sp>=27?21:0;sp-=legH?legH+8:0;const cbH=sp>=38?38:0,by=Math.round(top+cbH+Math.max(0,sp-cbH)*.42); // 위: 콤보 자리 · 아래: 특수 포켓몬 설명
 return{vw,vh,yo,cs,bw,bh,bx,by,wide:false,fevY:by-15,legY:legH?by+bh+11:0,legH,cbH};
}
function townPangTile(k,sp,dy){return{k,sp:sp||0,dy:dy||0,vy:0,land:0};}
function townPangCellMatches(gr,r,c){
 const t=gr[r]&&gr[r][c];if(!t||t.sp===4)return false;const k=t.k;
 let h=1;for(let j=c-1;j>=0&&gr[r][j]&&gr[r][j].sp!==4&&gr[r][j].k===k;j--)h++;for(let j=c+1;j<PG_N&&gr[r][j]&&gr[r][j].sp!==4&&gr[r][j].k===k;j++)h++;
 if(h>=3)return true;
 let v=1;for(let i=r-1;i>=0&&gr[i][c]&&gr[i][c].sp!==4&&gr[i][c].k===k;i--)v++;for(let i=r+1;i<PG_N&&gr[i][c]&&gr[i][c].sp!==4&&gr[i][c].k===k;i++)v++;
 return v>=3;
}
function townPangFindMatches(gr){
 const runs=[];
 for(let r=0;r<PG_N;r++){
  let c=0;
  while(c<PG_N){
   const t=gr[r][c];
   if(!t||t.sp===4){c++;continue;}
   let e=c+1;while(e<PG_N&&gr[r][e]&&gr[r][e].sp!==4&&gr[r][e].k===t.k)e++;
   if(e-c>=3){const cs=[];for(let j=c;j<e;j++)cs.push([r,j]);runs.push({k:t.k,dir:0,len:e-c,cells:cs});}
   c=e;
  }
 }
 for(let c=0;c<PG_N;c++){
  let r=0;
  while(r<PG_N){
   const t=gr[r][c];
   if(!t||t.sp===4){r++;continue;}
   let e=r+1;while(e<PG_N&&gr[e][c]&&gr[e][c].sp!==4&&gr[e][c].k===t.k)e++;
   if(e-r>=3){const cs=[];for(let i=r;i<e;i++)cs.push([i,c]);runs.push({k:t.k,dir:1,len:e-r,cells:cs});}
   r=e;
  }
 }
 if(!runs.length)return[];
 // 겹치는 같은 색 런을 연결 그룹으로 병합 (ㄱ·T자 폭탄 판정용)
 const used=new Array(runs.length).fill(0),groups=[];
 const cellRunMap=new Map();
 runs.forEach((rn,idx)=>rn.cells.forEach(([r,c])=>{const ky=r*PG_N+c;if(!cellRunMap.has(ky))cellRunMap.set(ky,[]);cellRunMap.get(ky).push(idx);}));
 for(let i=0;i<runs.length;i++){
  if(used[i])continue;
  used[i]=1;const q=[i],cmap=new Map(),hSet=new Set(),vSet=new Set();
  let maxH=0,maxV=0,k=runs[i].k;
  while(q.length){
   const cur=runs[q.shift()];
   if(cur.dir===0)maxH=Math.max(maxH,cur.len);else maxV=Math.max(maxV,cur.len);
   for(const [r,c] of cur.cells){
    const ky=r*PG_N+c;cmap.set(ky,[r,c]);
    if(cur.dir===0)hSet.add(ky);else vSet.add(ky);
    const adj=cellRunMap.get(ky)||[];
    for(const ni of adj){if(!used[ni]&&runs[ni].k===k){used[ni]=1;q.push(ni);}}
   }
  }
  let crossCell=null;
  hSet.forEach(ky=>{if(!crossCell&&vSet.has(ky))crossCell=cmap.get(ky);});
  groups.push({k,cells:Array.from(cmap.values()),maxH,maxV,crossCell});
 }
 return groups;
}
function townPangFindHint(g){
 const gr=g.grid;if(!gr)return null;
 // 1순위: 일반 스왑으로 3매치가 생기는 쌍
 for(let r=0;r<PG_N;r++){
  for(let c=0;c<PG_N;c++){
   const a=gr[r][c];if(!a)continue;
   if(c+1<PG_N&&gr[r][c+1]){
    const b=gr[r][c+1];
    if(a.k!==b.k||a.sp===4||b.sp===4){
     if(a.sp===4||b.sp===4||(a.sp>=1&&b.sp>=1))return{r1:r,c1:c,r2:r,c2:c+1};
     gr[r][c]=b;gr[r][c+1]=a;
     const ok=townPangCellMatches(gr,r,c)||townPangCellMatches(gr,r,c+1);
     gr[r][c]=a;gr[r][c+1]=b;
     if(ok)return{r1:r,c1:c,r2:r,c2:c+1};
    }
   }
   if(r+1<PG_N&&gr[r+1][c]){
    const b=gr[r+1][c];
    if(a.k!==b.k||a.sp===4||b.sp===4){
     if(a.sp===4||b.sp===4||(a.sp>=1&&b.sp>=1))return{r1:r,c1:c,r2:r+1,c2:c};
     gr[r][c]=b;gr[r+1][c]=a;
     const ok=townPangCellMatches(gr,r,c)||townPangCellMatches(gr,r+1,c);
     gr[r][c]=a;gr[r+1][c]=b;
     if(ok)return{r1:r,c1:c,r2:r+1,c2:c};
    }
   }
  }
 }
 // 2순위: 단독 탭으로 터뜨릴 수 있는 특수 블록
 for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++)if(gr[r][c]&&gr[r][c].sp>=1)return{r1:r,c1:c,r2:r,c2:c};
 return null;
}
/* 네 마리 이상 모이는 자리 찾기: 한 판에 한 번 이런 자리를 힌트로 보여 줘요 */
function townPangFindBig(g){
 const gr=g.grid;let best=null,bn=3;if(!gr)return null;
 for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++)for(let d=0;d<2;d++){
  const r2=r+d,c2=c+1-d;if(r2>=PG_N||c2>=PG_N)continue;
  const a=gr[r][c],b=gr[r2][c2];if(!a||!b||a.sp||b.sp||a.k===b.k)continue;
  gr[r][c]=b;gr[r2][c2]=a;
  if(townPangCellMatches(gr,r,c)||townPangCellMatches(gr,r2,c2))townPangFindMatches(gr).forEach(q=>{const n=Math.max(q.maxH,q.maxV,q.maxH>=3&&q.maxV>=3?4:0);if(n>bn){bn=n;best={r1:r,c1:c,r2,c2,big:n};}});
  gr[r][c]=a;gr[r2][c2]=b;
 }
 return best;
}
function townPangFillBoard(g){
 const rng=g.rng||Math.random;
 for(let att=0;att<24;att++){
  const gr=[];
  for(let r=0;r<PG_N;r++){
   const row=[];
   for(let c=0;c<PG_N;c++){
    const bad=[];
    if(c>=2&&row[c-1].k===row[c-2].k)bad.push(row[c-1].k);
    if(r>=2&&gr[r-1][c].k===gr[r-2][c].k)bad.push(gr[r-1][c].k);
    const pool=[];for(let k=0;k<PG_T.length;k++)if(bad.indexOf(k)<0)pool.push(k);
    const pk=pool[Math.floor(rng()*pool.length)]|0;
    row.push(townPangTile(pk,0,-(PG_N-r)*.35));
   }
   gr.push(row);
  }
  g.grid=gr;
  if(townPangFindHint(g))return;
 }
 // 극히 드문 경우 확실한 매치 가능 패턴 보장
 const gr=g.grid,k0=gr[3][2].k;gr[3][3].k=k0;gr[2][4].k=k0;
}
function townPangInit(g){
 PG_T.forEach(t=>{try{gmPetLoad(t.id);}catch(e){}});
 g.phase='idle';g.sel=null;g.cur={r:3,c:3,grab:0};g.sw=null;g.popList=[];g.spawns=[];g.popT=0;
 g.beams=[];g.rings=[];g.feverG=0;g.fever=0;g.fevCnt=0;
 g.combo=0;g.comboT=0;g.cascade=0;g.cleared=0;g.spMade=0;g.idleT=0;g.hint=null;g.shufPop=0;g._pDrag=null;g._kbOn=0;
 townPangFillBoard(g);
 for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++)g.grid[r][c].dy=0;
}
function townPangShuffle(g){
 const rng=g.rng||Math.random,gr=g.grid,norm=[];
 for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++)if(gr[r][c]&&gr[r][c].sp===0)norm.push([r,c,gr[r][c].k]);
 for(let att=0;att<30;att++){
  for(let i=norm.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const tmp=norm[i][2];norm[i][2]=norm[j][2];norm[j][2]=tmp;}
  for(const [r,c,k] of norm)gr[r][c].k=k;
  if(!townPangFindMatches(gr).length&&townPangFindHint(g))break;
 }
 if(townPangFindMatches(gr).length||!townPangFindHint(g)){
  townPangFillBoard(g);
  for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++)g.grid[r][c].dy=0;
 }
 for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++)if(g.grid[r][c])g.grid[r][c].land=200;
 g.shufPop=1250;g.idleT=0;g.hint=null;
 gmTone(440,.06,'triangle',.05);gmTone(554,.06,'triangle',.05,.05);gmTone(659,.09,'triangle',.05,.1);
}
function townPangMostColor(gr){
 const cnt=new Array(PG_T.length).fill(0);
 for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++){const t=gr[r][c];if(t&&t.sp!==4)cnt[t.k]++;}
 let best=0;for(let k=1;k<PG_T.length;k++)if(cnt[k]>cnt[best])best=k;
 return best;
}
function townPangTrigger(g,baseCells,spawns,opts){
 const gr=g.grid,Q=townPangGeo(),o=opts||{};
 const popSet=new Set(),q=[],spawnMap=new Map();
 (spawns||[]).forEach(s=>spawnMap.set(s.r*PG_N+s.c,s));
 const add=(r,c)=>{
  if(r<0||r>=PG_N||c<0||c>=PG_N||!gr[r][c])return;
  const ky=r*PG_N+c;
  if(popSet.has(ky))return;
  popSet.add(ky);q.push([r,c]);
 };
 baseCells.forEach(([r,c])=>add(r,c));
 const skipSet=new Set((o.skipChain||[]).map(([r,c])=>r*PG_N+c));
 const cellXY=(r,c)=>[Q.bx+(c+.5)*Q.cs,Q.by+(r+.5)*Q.cs];
 let bigFx=!!o.bigFx;
 while(q.length){
  const [r,c]=q.shift(),ky=r*PG_N+c,t=gr[r][c];
  if(!t||!t.sp||skipSet.has(ky))continue;
  bigFx=true;
  const [cx,cy]=cellXY(r,c);
  if(t.sp===1){
   g.beams.push({k:'h',r,c,t:240,m:240,col:'#7ad7ff'});
   for(let j=0;j<PG_N;j++)add(r,j);
  }else if(t.sp===2){
   g.beams.push({k:'v',r,c,t:240,m:240,col:'#7ad7ff'});
   for(let i=0;i<PG_N;i++)add(i,c);
  }else if(t.sp===3){
   g.rings.push({x:cx,y:cy,r:Q.cs*1.65,col:'#ff8a5b',t:280,m:280});gmFxSpr(g,'k_fx_boom',cx,cy,Q.cs*1.6,Q.cs*4.1,{d:430});
   for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)add(r+dr,c+dc);
  }else if(t.sp===4){
   const tk=o.rainColor!=null?o.rainColor:townPangMostColor(gr);
   for(let i=0;i<PG_N;i++)for(let j=0;j<PG_N;j++){
    if(gr[i][j]&&gr[i][j].k===tk&&gr[i][j].sp!==4){
     const [tx2,ty2]=cellXY(i,j);
     g.beams.push({k:'arc',x1:cx,y1:cy,x2:tx2,y2:ty2,t:260,m:260,col:PG_T[tk].bg});
     add(i,j);
    }
   }
  }
 }
 // 피버 보너스: 매치 옆 인접 칸 1~2개 추가 폭발
 if(g.fever>0&&!o.noFeverExtra&&popSet.size>0&&popSet.size<PG_N*PG_N){
  const adj=[];
  popSet.forEach(ky=>{
   const r=Math.floor(ky/PG_N),c=ky%PG_N;
   for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){
    const nr=r+dr,nc=c+dc,nk=nr*PG_N+nc;
    if(nr>=0&&nr<PG_N&&nc>=0&&nc<PG_N&&gr[nr][nc]&&gr[nr][nc].sp===0&&!popSet.has(nk)&&!spawnMap.has(nk))adj.push([nr,nc]);
   }
  });
  for(let n=0;n<Math.min(2,adj.length);n++){const [nr,nc]=adj[Math.floor(Math.random()*adj.length)];add(nr,nc);}
 }
 const list=[];let sx=0,sy=0;
 popSet.forEach(ky=>{
  const r=Math.floor(ky/PG_N),c=ky%PG_N;
  list.push([r,c]);sx+=Q.bx+(c+.5)*Q.cs;sy+=Q.by+(r+.5)*Q.cs;
 });
 if(!list.length){g.phase='idle';return;}
 sx/=list.length;sy/=list.length;
 g.combo=g.comboT>0?g.combo+1:1;g.comboT=2600;g.cascade++;
 const cmul=Math.min(3,1+(g.combo-1)*.25),fmul=g.fever>0?2:1;
 g.mul=Math.round(cmul*fmul*10)/10;
 if(g.combo>g.maxc)g.maxc=g.combo;
 const base=list.length*10+Math.max(0,list.length-3)*8+(spawns?spawns.length*25:0)+(o.bonus||0);
 const pts=Math.round(base*cmul*fmul);
 g.score+=pts;g.cleared+=list.length;g.sp=220;g.cp=220;
 if(spawns&&spawns.length)g.spMade+=spawns.length;
 // 피버 게이지 충전 & 발동
 if(g.fever<=0){
  g.feverG=Math.min(100,g.feverG+list.length*3.6+(g.combo>=3?6:0));
  if(g.feverG>=100){
   g.fever=7000;g.feverG=100;g.fevCnt++;g.flash=260;g.fc='#ffd23f';g.shake=170;
    gmFever(g,'점수 2배!');gmConf(g,Q.bx+Q.bw/2,Q.by+4,34,{up:120,w:Q.bw*.9});gmRing(g,Q.bx+Q.bw/2,Q.by+Q.bh/2,Q.bw*.75,'#ffd23f',460);
   gmTone(587,.08,'triangle',.065);gmTone(784,.09,'triangle',.065,.06);gmTone(1046,.12,'triangle',.07,.12);gmTone(1568,.2,'triangle',.075,.18);
  }
 }
 const fq=PG_NOTES[Math.min(PG_NOTES.length-1,g.combo-1)];
 gmTone(fq,.09,'triangle',.055,0,fq*1.16);
 if(bigFx){gmTone(fq*1.5,.14,'sawtooth',.04,.03,fq*.8);g.shake=Math.max(g.shake,135);}
 if(spawns&&spawns.length)gmTone(1318,.12,'sine',.055,.05,1760);
 const cols=list.slice(0,5).map(([r,c])=>PG_T[(gr[r][c]&&gr[r][c].k)|0].bg);
 gmBurst(g,sx,sy,cols.length?cols:['#ffd23f','#fff'],Math.min(26,7+list.length*2),bigFx?105:72);
 if(o.banner){gmHype(g,o.banner,'rainbow',{sz:16,d:850,wave:.9,p:2});gmConf(g,Q.bx+Q.bw/2,Q.by+Q.bh*.5,30,{up:170,w:Q.bw*.8});}
 else gmPraise(g,g.combo);
 if(window.ARCFX)ARCFX.cells(g,list.map(([r,c])=>[Q.bx+(c+.5)*Q.cs,Q.by+(r+.5)*Q.cs,PG_T[(gr[r][c]&&gr[r][c].k)|0].bg]),bigFx?120:86,list.length>14?2:4);
 if(spawns)spawns.forEach(p=>{const x=Q.bx+(p.c+.5)*Q.cs,y=Q.by+(p.r+.5)*Q.cs;gmFxSpr(g,p.sp===4?'c_win_fx':p.sp===3?'t_hit_perf':'t_hit_star',x,y,Q.cs*.9,Q.cs*(p.sp===4?4.2:2.9),{d:p.sp===4?760:480});gmRing(g,x,y,Q.cs*(p.sp===4?2.6:1.7),p.sp===4?'#d69bff':p.sp===3?'#ff9a5b':'#7ad7ff',420);if(p.sp===4)gmHype(g,'마스터볼 등장!','purple',{sz:15,d:850,wave:.8,p:2});});
 gmPop(g,sx,sy-6,'+'+pts,g.fever>0?'#ffd23f':(g.combo>=3?'#ff7ad9':'#7dffb0'),list.length>=6||bigFx?15:list.length>=4?12.5:11);
 g.popList=list;g.spawns=spawns||[];g.popT=165;g.phase='pop';g.idleT=0;g.hint=null;
}
function townPangGroupsToTrigger(g,groups,swInfo){
 const baseCells=[],spawns=[];
 for(const grp of groups){
  grp.cells.forEach(p=>baseCells.push(p));
  let sp=0;
  if(grp.maxH>=5||grp.maxV>=5)sp=4;
  else if(grp.maxH>=3&&grp.maxV>=3)sp=3;
  else if(grp.maxH===4)sp=1;
  else if(grp.maxV===4)sp=2;
  if(sp){
   let anchor=grp.crossCell||grp.cells[Math.floor(grp.cells.length/2)];
   if(swInfo){
    const hit=grp.cells.find(([r,c])=>(r===swInfo.r2&&c===swInfo.c2)||(r===swInfo.r1&&c===swInfo.c1));
    if(hit)anchor=hit;
   }
   spawns.push({r:anchor[0],c:anchor[1],k:grp.k,sp});
  }
 }
 townPangTrigger(g,baseCells,spawns,{});
}
function townPangDropAndFill(g){
 const gr=g.grid,rng=g.rng||Math.random;
 const spMap=new Map();(g.spawns||[]).forEach(s=>spMap.set(s.r*PG_N+s.c,s));
 for(const [r,c] of g.popList){
  const ky=r*PG_N+c;
  if(spMap.has(ky)){const s=spMap.get(ky);gr[r][c]=townPangTile(s.k,s.sp,0);gr[r][c].land=220;}
  else gr[r][c]=null;
 }
 g.popList=[];g.spawns=[];
 let anyFall=false;
 for(let c=0;c<PG_N;c++){
  let wr=PG_N-1;
  for(let r=PG_N-1;r>=0;r--){
   if(gr[r][c]){
    if(wr!==r){
     const t=gr[r][c];gr[wr][c]=t;gr[r][c]=null;
     t.dy-=(wr-r);t.vy=0;anyFall=true;
    }
    wr--;
   }
  }
  let topN=0;
  for(let r=wr;r>=0;r--){
   topN++;
   const k=Math.floor(rng()*PG_T.length)|0;
   const t=townPangTile(k,0,-(wr+1));t.vy=0;
   gr[r][c]=t;anyFall=true;
  }
 }
 g.phase=anyFall?'fall':'idle';
}
function townPangTapSpecial(g,r,c){
 if(!g||g.spec||g.st!=='run'||g.phase!=='idle')return false;
 const t=g.grid[r]&&g.grid[r][c];if(!t||!t.sp)return false;
 g.sel=null;g.cascade=0;
 if(t.sp===4){
  const tk=townPangMostColor(g.grid);
  townPangTrigger(g,[[r,c]],[],{rainColor:tk,bigFx:true,banner:'🌈 마스터볼 팡!'});
 }else{
  townPangTrigger(g,[[r,c]],[],{bigFx:true});
 }
 return true;
}
function townPangTrySwap(g,r1,c1,r2,c2){
 if(!g||g.spec||g.st!=='run'||g.phase!=='idle')return false;
 if(r1<0||r1>=PG_N||c1<0||c1>=PG_N||r2<0||r2>=PG_N||c2<0||c2>=PG_N)return false;
 if(Math.abs(r1-r2)+Math.abs(c1-c2)!==1)return false;
 if(!g.grid[r1][c1]||!g.grid[r2][c2])return false;
 g.sel=null;g.idleT=0;g.hint=null;g.cascade=0;
 g.sw={r1,c1,r2,c2,t:0,d:120,back:0};
 g.phase='swap';
 gmTone(420,.04,'triangle',.04,0,560);
 return true;
}
function townPangResolveSwap(g){
 const sw=g.sw,{r1,c1,r2,c2}=sw,gr=g.grid,Q=townPangGeo();
 const a=gr[r1][c1],b=gr[r2][c2];
 gr[r1][c1]=b;gr[r2][c2]=a; // 이제 (r1,c1)=b, (r2,c2)=a
 g.sw=null;
 const cellXY=(r,c)=>[Q.bx+(c+.5)*Q.cs,Q.by+(r+.5)*Q.cs];
 // 1. 무지개 마스터볼 조합 (sp===4)
 if(a.sp===4&&b.sp===4){
  const all=[];for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++)all.push([r,c]);
  g.flash=300;g.fc='#f5b5ff';
  townPangTrigger(g,all,[],{skipChain:[[r1,c1],[r2,c2]],bigFx:true,bonus:180,noFeverExtra:true,banner:'🌈 초대형 올클리어!'});
  return;
 }
 if(a.sp===4||b.sp===4){
  const rbR=a.sp===4?r2:r1,rbC=a.sp===4?c2:c1,ot=a.sp===4?b:a,tk=ot.k;
  const [rx,ry]=cellXY(rbR,rbC),cells=[[r1,c1],[r2,c2]];
  let alt=0;
  for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++){
   if(gr[r][c]&&gr[r][c].k===tk&&!(r===rbR&&c===rbC)){
    if(ot.sp>=1&&ot.sp<=3)gr[r][c].sp=(ot.sp===3?3:((alt++)%2?1:2));
    const [tx2,ty2]=cellXY(r,c);
    g.beams.push({k:'arc',x1:rx,y1:ry,x2:tx2,y2:ty2,t:280,m:280,col:PG_T[tk].bg});
    cells.push([r,c]);
   }
  }
  g.flash=240;g.fc=PG_T[tk].bg;
  townPangTrigger(g,cells,[],{skipChain:[[rbR,rbC]],bigFx:true,bonus:ot.sp?100:50,banner:ot.sp?'🌈⚡ 슈퍼 마스터 콤보!':'🌈 '+PG_T[tk].n+' 올클리어!'});
  return;
 }
 // 2. 특수 + 특수 조합 (줄 번개 / 폭탄)
 if(a.sp>=1&&b.sp>=1){
  const cells=[[r1,c1],[r2,c2]],[cx,cy]=cellXY(r2,c2);
  if(a.sp===3&&b.sp===3){
   g.rings.push({x:cx,y:cy,r:Q.cs*2.6,col:'#ff6b5b',t:320,m:320});
   for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++)if(r2+dr>=0&&r2+dr<PG_N&&c2+dc>=0&&c2+dc<PG_N)cells.push([r2+dr,c2+dc]);
   townPangTrigger(g,cells,[],{skipChain:[[r1,c1],[r2,c2]],bigFx:true,bonus:90,banner:'💣 초대형 5×5 폭발!'});
  }else if(a.sp===3||b.sp===3){
   for(let d=-1;d<=1;d++){
    if(r2+d>=0&&r2+d<PG_N){g.beams.push({k:'h',r:r2+d,c:c2,t:260,m:260,col:'#ffd23f'});for(let j=0;j<PG_N;j++)cells.push([r2+d,j]);}
    if(c2+d>=0&&c2+d<PG_N){g.beams.push({k:'v',r:r2,c:c2+d,t:260,m:260,col:'#ffd23f'});for(let i=0;i<PG_N;i++)cells.push([i,c2+d]);}
   }
   townPangTrigger(g,cells,[],{skipChain:[[r1,c1],[r2,c2]],bigFx:true,bonus:100,banner:'⚡💣 메가 십자 팡!'});
  }else{
   g.beams.push({k:'h',r:r2,c:c2,t:260,m:260,col:'#7ad7ff'});
   g.beams.push({k:'v',r:r2,c:c2,t:260,m:260,col:'#7ad7ff'});
   for(let j=0;j<PG_N;j++)cells.push([r2,j]);for(let i=0;i<PG_N;i++)cells.push([i,c2]);
   townPangTrigger(g,cells,[],{skipChain:[[r1,c1],[r2,c2]],bigFx:true,bonus:60,banner:'⚡ 크로스 번개 팡!'});
  }
  return;
 }
 // 3. 일반 3매치 확인
 const groups=townPangFindMatches(gr);
 if(groups.length){townPangGroupsToTrigger(g,groups,{r1,c1,r2,c2});return;}
 // 매치 없으면 원위치 튕김
 gr[r1][c1]=a;gr[r2][c2]=b;
 g.sw={r1,c1,r2,c2,t:0,d:PG.rest,back:1};g.phase='swap';
 const ls=Math.min(g.score,PG.lose),[wx,wy]=cellXY((r1+r2)/2,(c1+c2)/2);g.score-=ls;g.combo=0;g.comboT=0;g.mul=1;
 gmPop(g,wx,wy-8,ls?'짝이 안 맞아요 −'+ls:'짝이 안 맞아요','#ffb3b3',11);
 gmTone(210,.06,'triangle',.04,0,155);gmTone(165,.09,'triangle',.035,.1,130);
}
/* 포켓몬이 떨어지는 동안 미리 민 것: 다 떨어진 뒤 그 포켓몬을 찾아, 맞춰질 때만 바꿔요 */
function townPangQueued(g){const q=g._pq,G=g.grid;g._pq=null;
 for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++)if(G[r][c]===q.t){const r2=r+q.dr,c2=c+q.dc;if(r2<0||r2>=PG_N||c2<0||c2>=PG_N)return;const a=G[r][c],b=G[r2][c2];if(!a||!b)return;
  let ok=a.sp===4||b.sp===4||(a.sp>=1&&b.sp>=1);if(!ok){G[r][c]=b;G[r2][c2]=a;ok=townPangFindMatches(G).length>0;G[r][c]=a;G[r2][c2]=b;}
  if(ok)townPangTrySwap(g,r,c,r2,c2);return;}}
function townPangUpdate(g,dt){
 const s=Math.min(dt,45)/1000;
 if(g._pq){g._pq.w-=dt;if(g._pq.w<=0)g._pq=null;else if(g.phase==='idle')townPangQueued(g);}
 if(g.comboT>0){g.comboT-=dt;if(g.comboT<=0){g.combo=0;g.mul=1;}}
 if(g.cp>0)g.cp=Math.max(0,g.cp-dt);
 if(g.shufPop>0)g.shufPop=Math.max(0,g.shufPop-dt);
 if(g.fever>0){g.fever=Math.max(0,g.fever-dt);g.feverG=Math.round(g.fever/7000*100);if(g.fever<=0)g.feverG=0;}
 for(let i=g.beams.length-1;i>=0;i--){g.beams[i].t-=dt;if(g.beams[i].t<=0)g.beams.splice(i,1);}
 for(let i=g.rings.length-1;i>=0;i--){g.rings[i].t-=dt;if(g.rings[i].t<=0)g.rings.splice(i,1);}
 for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++){const t=g.grid[r][c];if(t&&t.land>0)t.land=Math.max(0,t.land-dt);}
 if(g.phase==='swap'&&g.sw){
  g.sw.t+=dt;
  if(g.sw.t>=g.sw.d){
   if(g.sw.back){g.sw=null;g.phase='idle';}
   else townPangResolveSwap(g);
  }
 }else if(g.phase==='pop'){
  g.popT-=dt;
  if(g.popT<=0)townPangDropAndFill(g);
 }else if(g.phase==='fall'){
  let moving=false;
  for(let r=0;r<PG_N;r++)for(let c=0;c<PG_N;c++){
   const t=g.grid[r][c];
   if(t&&t.dy<0){
    t.vy+=38*s;t.dy+=t.vy*s;
    if(t.dy>=0){t.dy=0;t.vy=0;t.land=115;}else moving=true;
   }
  }
  if(!moving){
   const groups=townPangFindMatches(g.grid);
   if(groups.length)townPangGroupsToTrigger(g,groups,null);
   else{
    g.phase='idle';g.cascade=0;
    if(!townPangFindHint(g))townPangShuffle(g);
   }
  }
 }else if(g.phase==='idle'){
  if(g._mb)gmItMaster(g);
  g.idleT+=dt;
  if(g.idleT>=3600&&!g.hint){const big=g._bigH?null:townPangFindBig(g);if(big){g._bigH=1;const Q=townPangGeo();gmPop(g,Q.bx+((big.c1+big.c2)/2+.5)*Q.cs,Q.by+(Math.min(big.r1,big.r2)+.5)*Q.cs-6,big.big>=5?'여기서 5마리!':'여기서 4마리!','#ffe37a',12);}g.hint=big||townPangFindHint(g);}
 }
}
const _PG_ST=Object.create(null);
function townPangTileStamp(k,sz){
 const T=PG_T[k|0]||PG_T[0],S=api.TW.k||2,sk=Math.max(12,Math.round(sz)),key=(k|0)+'_'+sk+'_'+S;
 const snap=gmPetSnap(T.id),src=snap?snap._src:'';
 let cv=_PG_ST[key];
 if(cv&&cv._src===src)return cv;
 const W=sk+4;
 if(!cv){cv=document.createElement('canvas');}
 cv.width=Math.round(W*S);cv.height=Math.round(W*S);
 const c=cv.getContext('2d');
 c.setTransform(S,0,0,S,0,0);c.translate(W/2,W/2);
 const x=-sk/2,y=-sk/2,rad=Math.max(4,sk*.24);
 c.fillStyle='rgba(10,6,28,.65)';gmRRect(c,x,y+1.2,sk,sk,rad);c.fill();
 const gr=c.createLinearGradient(0,y,0,y+sk);
 gr.addColorStop(0,T.gl);gr.addColorStop(.32,T.bg);gr.addColorStop(1,T.ed);
 c.fillStyle=gr;gmRRect(c,x,y,sk,sk,rad);c.fill();
 c.fillStyle='rgba(255,255,255,.32)';gmRRect(c,x+2,y+1.2,sk-4,sk*.32,rad*.5);c.fill();
 if(snap){
  c.imageSmoothingEnabled=true;try{c.imageSmoothingQuality='high';}catch(e){}
  const ps=sk*.88;c.drawImage(snap,-ps/2,-ps/2,ps,ps);
  c.imageSmoothingEnabled=false;
 }else{
  c.fillStyle='#1d1236';c.font=Math.max(7,Math.round(sk*.45))+'px Jua, "Noto Sans KR", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(T.n[0],0,1);
 }
 cv._src=src;cv._W=W;_PG_ST[key]=cv;return cv;
}
function townPangTileDraw(g,t,cx,cy,cs,ts,low,popK){
 const pad=1.6,sz=cs-pad*2;
 let scx=1,scy=1,al=1;
 if(popK>0){const u=1-popK;scx=scy=1+Math.sin(u*Math.PI)*.32-u*.55;al=Math.max(0,popK*1.15);}
 else if(t.land>0){const u=t.land/120;scx=1+Math.sin(u*Math.PI)*.1;scy=1-Math.sin(u*Math.PI)*.1;}
 if(t.sp===0&&scx===1&&scy===1&&al===1){
  const st=townPangTileStamp(t.k,sz),W=st._W;
  g.drawImage(st,Math.round(cx-W/2),Math.round(cy-W/2),W,W);
  return;
 }
 g.save();g.globalAlpha=al;g.translate(cx,cy);if(scx!==1||scy!==1)g.scale(scx,scy);
 const x=-sz/2,y=-sz/2,rad=Math.max(4,sz*.24);
 if(t.sp===4){
  // 🌈 마스터볼 무지개 블록
  const hue=(ts/8)%360;
  g.fillStyle='#140b2c';gmRRect(g,x-1,y-1,sz+2,sz+2,rad+1);g.fill();
  const rg=g.createLinearGradient(x,y,x+sz,y+sz);
  rg.addColorStop(0,'hsl('+hue+',95%,70%)');rg.addColorStop(.5,'hsl('+((hue+120)%360)+',95%,68%)');rg.addColorStop(1,'hsl('+((hue+240)%360)+',95%,68%)');
  g.fillStyle=rg;gmRRect(g,x,y,sz,sz,rad);g.fill();
  g.fillStyle='rgba(255,255,255,.32)';gmRRect(g,x+2,y+1.5,sz-4,sz*.36,rad*.6);g.fill();
  if(!gmPic(g,'ball:master',0,0,sz*.76*(low?1:1+.05*Math.sin(ts/140)))){g.fillStyle='#1d103c';g.beginPath();g.arc(0,0,sz*.3,0,6.283);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(0,0,sz*.21,0,6.283);g.fill();
  g.fillStyle='#b84dff';g.font='bold '+Math.max(7,Math.round(sz*.32))+'px Jua, "Noto Sans KR", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('M',0,.5);}
  if(!low){for(let i=0;i<3;i++){const a=ts/360+i*2.094;g.fillStyle='#fff';g.beginPath();g.arc(Math.cos(a)*sz*.42,Math.sin(a)*sz*.42,1.2,0,6.283);g.fill();}}
  g.restore();return;
 }
 // 캐시된 보석 타일 스탬프
 const st=townPangTileStamp(t.k,sz),W=st._W;
 if(scx!==1||scy!==1){g.imageSmoothingEnabled=true;g.drawImage(st,-W/2,-W/2,W,W);g.imageSmoothingEnabled=false;}
 else g.drawImage(st,Math.round(-W/2),Math.round(-W/2),W,W);
 // 특수 블록 바탕 빛 효과 & 아이콘 배지
 if(t.sp===1||t.sp===2){
  const pu=.55+.45*Math.sin(ts/120);
  g.strokeStyle='rgba(255,255,255,'+pu+')';g.lineWidth=1.8;gmRRect(g,x+.5,y+.5,sz-1,sz-1,rad);g.stroke();
  g.fillStyle='rgba(122,215,255,'+(.38+pu*.3)+')';
  if(t.sp===1)g.fillRect(x+1,-2.2,sz-2,4.4);else g.fillRect(-2.2,y+1,4.4,sz-2);
  {const q=Math.round(sz*.13),e=sz*.5+Math.sin(ts/130)*.9,ar=(d)=>{g.save();g.rotate(d*Math.PI/2+(t.sp===1?0:Math.PI/2));for(let l=0;l<2;l++){g.fillStyle=l?'#fff6a8':'#142a5c';const v=l?0:1;for(let i=-v;i<q+v;i++){const hh=(q-i)+v;g.fillRect(e-q+i-(v&&i===q?0:0),-hh,1.05,hh*2);}}g.restore();};ar(0);ar(2);}
  gmDraw(g,'lightning',sz*.31,-sz*.31,sz*.46,sz*.46,{center:true});
 }else if(t.sp===3){
  const pu=.5+.5*Math.sin(ts/110);
  g.strokeStyle='rgba(255,95,70,'+(.7+pu*.3)+')';g.lineWidth=2.1;gmRRect(g,x+.3,y+.3,sz-.6,sz-.6,rad);g.stroke();
  gmDraw(g,'w_bomb',sz*.27,-sz*.27,sz*.62*(1+.06*pu),sz*.62*(1+.06*pu),{center:true});
 }
 g.restore();
}
const PG_GUIDE=[['4칸 맞추기','한 줄 번개!','#8fdcff','4칸 번개'],['ㄱ·T 모양','주변 폭발!','#ffb07a','ㄱ·T 폭탄'],['5칸 맞추기','한 종류 다 팡!','#e2b0ff','5칸 볼'],['특수+특수','초대형 폭발!','#ffe27a','']];
const _PG_GT=[{k:0,sp:1,dy:0,vy:0,land:0},{k:1,sp:3,dy:0,vy:0,land:0},{k:2,sp:4,dy:0,vy:0,land:0}];
function townPangGuideIcon(g,i,x,y,z,ts,low){if(i<3)townPangTileDraw(g,_PG_GT[i],x,y,z+3,ts,low,0);else gmDraw(g,'k_fx_boom',x,y,z*1.15,z*1.15,{center:true});}
function townPangDraw(g,G,tx,vw,vh,yo,ts){
 const Q=townPangGeo(),{cs,bw,bh,bx,by,wide,fevY,legY}=Q,low=!!S.meta.settings.lowfx,fev=G.fever>0;
 const bg=gmGrad(g,'pg_bg_'+vh+'_'+(fev?1:0),c=>{const b=c.createLinearGradient(0,0,0,vh);b.addColorStop(0,fev?'#2c1048':'#140f36');b.addColorStop(.55,fev?'#461868':'#231954');b.addColorStop(1,'#0e0a26');return b;});
 g.fillStyle=bg;g.fillRect(0,0,vw,vh);
 if(!low){
  for(let i=0;i<14;i++){
   const sx=(i*41+17)%vw,sy=(i*29+13)%vh,tw=.25+.75*Math.abs(Math.sin(ts/(420+i*60)+i));
   g.fillStyle=fev?(i%2?'#ffd23f':'#ff9aff'):'#c4d4ff';g.globalAlpha=tw*(fev?.5:.28);
   g.fillRect(sx,sy,1.5,1.5);
  }
  g.globalAlpha=1;
 }
 // 보드 프레임 & 체커보드 바탕 (오프스크린 캐시)
 const pad=4;
 const bdCv=gmCacheCv('pg_bd_'+bw+'_'+bh+'_'+cs,bw+pad*2,bh+pad*2,c=>{
  c.fillStyle='rgba(8,6,26,.88)';gmRRect(c,0,0,bw+pad*2,bh+pad*2,8);c.fill();
  for(let r=0;r<PG_N;r++)for(let col=0;col<PG_N;col++){
   c.fillStyle=(r+col)%2?'rgba(255,255,255,.045)':'rgba(255,255,255,.018)';
   c.fillRect(pad+col*cs,pad+r*cs,cs,cs);
  }
 });
 g.drawImage(bdCv,bx-pad,by-pad);
 // 힌트 하이라이트
 if(G.phase==='idle'&&G.hint&&G.st==='run'){
  const pu=.45+.55*Math.sin(ts/170),h=G.hint;
  g.strokeStyle='rgba(255,218,80,'+pu+')';g.lineWidth=2;
  gmRRect(g,bx+h.c1*cs+1.5,by+h.r1*cs+1.5,cs-3,cs-3,5);g.stroke();
  if(h.r1!==h.r2||h.c1!==h.c2){gmRRect(g,bx+h.c2*cs+1.5,by+h.r2*cs+1.5,cs-3,cs-3,5);g.stroke();}
 }
 // 타일 렌더링 (보드 내부로 클리핑하여 위에서 떨어질 때 자연스럽게 등장)
 const hasPop=G.phase==='pop'&&G.popList&&G.popList.length>0;
 let popMap=null;
 if(hasPop){popMap=new Set();for(let i=0;i<G.popList.length;i++)popMap.add(G.popList[i][0]*PG_N+G.popList[i][1]);}
 const popK=hasPop?Math.max(0,G.popT/165):0;
 g.save();gmRRect(g,bx-1,by-1,bw+2,bh+2,5);g.clip();
 for(let r=0;r<PG_N;r++){
  for(let c=0;c<PG_N;c++){
   const t=G.grid&&G.grid[r][c];if(!t)continue;
   let cx=bx+(c+.5)*cs,cy=by+(r+.5+t.dy)*cs;
   if(G.phase==='swap'&&G.sw){
    const sw=G.sw,k=Math.min(1,sw.t/(sw.back?115:sw.d)),e=sw.back?(1-k):k;
    if(r===sw.r1&&c===sw.c1){cx=bx+(sw.c1+(sw.c2-sw.c1)*e+.5)*cs;cy=by+(sw.r1+(sw.r2-sw.r1)*e+.5)*cs;}
    else if(r===sw.r2&&c===sw.c2){cx=bx+(sw.c2+(sw.c1-sw.c2)*e+.5)*cs;cy=by+(sw.r2+(sw.r1-sw.r2)*e+.5)*cs;}
   }
   townPangTileDraw(g,t,cx,cy,cs,ts,low,popMap&&popMap.has(r*PG_N+c)?popK:0);
  }
 }
 // 번개 빔 & 마스터볼 무지개 아크 & 폭탄 링
 for(const bm of G.beams){
  const k=bm.t/bm.m;g.save();g.globalAlpha=k;
  if(bm.k==='h'){
   const y=by+(bm.r+.5)*cs;g.globalAlpha=k*.3;g.fillStyle=bm.col;g.fillRect(bx,y-cs*.46,bw,cs*.92);g.globalAlpha=Math.min(1,k*1.5);
   gmBolt(g,bx,y,bx+bw,y,3.2,bm.col,ts,cs*.34);if(!low)gmBolt(g,bx,y,bx+bw,y,1.5,'#ffe37a',ts+400,cs*.44);
  }else if(bm.k==='v'){
   const x=bx+(bm.c+.5)*cs;g.globalAlpha=k*.3;g.fillStyle=bm.col;g.fillRect(x-cs*.46,by,cs*.92,bh);g.globalAlpha=Math.min(1,k*1.5);
   gmBolt(g,x,by,x,by+bh,3.2,bm.col,ts,cs*.34);if(!low)gmBolt(g,x,by,x,by+bh,1.5,'#ffe37a',ts+400,cs*.44);
  }else if(bm.k==='arc'){
   gmBolt(g,bm.x1,bm.y1,bm.x2,bm.y2,2.2,bm.col,ts+bm.x2*3+bm.y2,4);
  }
  g.restore();
 }
 for(const rg of G.rings){
  const k=1-rg.t/rg.m;g.save();g.globalAlpha=(1-k)*.9;g.strokeStyle=rg.col;g.lineWidth=2.8;
  g.beginPath();g.arc(rg.x,rg.y,6+k*rg.r,0,6.283);g.stroke();g.restore();
 }
 g.restore();
 // 보드 외곽 골드/피버 테두리
 gmFrame(g,bx-pad,by-pad,bw+pad*2,bh+pad*2,fev?'#ffe9a8':'');
 // 선택 프레임 & 키보드 커서
 if(G.sel&&G.st==='run'){
  const sx=bx+G.sel.c*cs,sy=by+G.sel.r*cs,pu=1+.5*Math.sin(ts/120);
  g.strokeStyle='#ffd23f';g.lineWidth=2+pu*.4;gmRRect(g,sx+1,sy+1,cs-2,cs-2,5);g.stroke();
 }
 if(G._kbOn&&G.cur&&G.st==='run'){
  const sx=bx+G.cur.c*cs,sy=by+G.cur.r*cs;
  g.strokeStyle=G.cur.grab?'#ff7ad9':'#7ad7ff';g.lineWidth=1.8;gmRRect(g,sx+.5,sy+.5,cs-1,cs-1,5);g.stroke();
 }
 // 자동 셔플 알림
 if(G.shufPop>0&&G.st==='run'){
  const al=Math.min(1,G.shufPop/260),pw=132,px=Math.round(bx+bw/2-pw/2),py=Math.round(by+bh/2-14);
  g.save();g.globalAlpha=al;gmCard(g,px,py,pw,28,'panel');
  tx('포켓몬을 섞어요!',bx+bw/2,py+13,13,api.GT.pi,'center',1);g.restore();
 }
 // FEVER 게이지 & 특수 블록 가이드 (데스크톱 좌·우 사이드 / 모바일 상·하 콤팩트 바)
 const fFrac=fev?Math.min(1,G.fever/7000):Math.max(0,Math.min(1,(G.feverG||0)/100)),fCol=fev?'#ff8f5a':'#f2b02e';
 const FX=window.ARCFX,GC=fev?['#ff6b9d','#ffd23f','#7dffb0','#5ce1e6','#b48aff']:['#ff9a3c','#ffb52e','#ffd23f','#fff07a'];
 if(fev&&!low&&G.st==='run')gmBulbs(g,bx-pad,by-pad,bw+pad*2,bh+pad*2,ts);
 if(!FX){tx('피버',wide?bx-30:bx+10,wide?by+6:fevY+.5,9,fev?'#ffd23f':api.GT.la);if(wide)gmBar(g,bx-70,by+16,58,8,fFrac,fCol);else gmBar(g,bx+24,fevY-4,bw-24,8,fFrac,fCol);return;}
 if(wide){
  // 왼쪽: 피버 · 기록 / 오른쪽: 특수 포켓몬 설명
  const lw=Math.min(88,bx-14),lx=bx-pad-lw-6,h1=54,vs=!!api.TW.vs;
  FX.plate(g,lx,by,lw,h1,fev?'#ffd23f':'#ff9a3c');
  FX.txt(g,'피버',lx+lw/2,by+14,17,fev?'rainbow':'orange',{t:ts,sc:fev&&!low?1+.05*Math.sin(ts/90):1});
  FX.gauge(g,lx+7,by+26,lw-14,10,fFrac,{n:10,c:GC});
  tx(fev?'점수 2배! '+Math.ceil(G.fever/1000)+'초':'터뜨리면 차올라요',lx+lw/2,by+h1-9,8,fev?'#ffe27a':'#cfd6ff','center',1);
  const h2=58,rec=!vs&&bh>=170;
  if(rec){const ry=by+bh-h2;FX.plate(g,lx,ry,lw,h2,'#7ad7ff');const rw=[['터뜨린 수',G.cleared|0,'#ffffff'],['최고 콤보',G.maxc|0,'#ffd23f'],['특수 만들기',G.spMade|0,'#a9e2ff']];for(let i=0;i<3;i++){const y=ry+12+i*17;tx(rw[i][0],lx+8,y,8.5,'#cfd6ff','left',1);tx(''+rw[i][1],lx+lw-8,y,11,rw[i][2],'right',1);}}
  const ch=rec?h2:vs?62:0;gmCombo(g,G,lx+2,Math.round(Math.max(by+h1+(bh-h1-ch)/2+4,Math.min(by+119,by+bh-ch-18))),ts,{z:.95,lb:'콤보!'}); // 알림 글자(두 줄) 아래에 오게
  const gw=Math.min(94,vw-bx-bw-14),gx=bx+bw+pad+6,gh=Math.min(bh,164),rh=(gh-22)/4;FX.plate(g,gx,by,gw,gh,'#ff9aff');tx('특수 포켓몬',gx+gw/2,by+12,10,'#ffc2ff','center',1);
  for(let i=0;i<4;i++){const q=PG_GUIDE[i],y=by+21+(i+.5)*rh;townPangGuideIcon(g,i,gx+16,y,Math.min(20,rh*.76),ts,low);tx(q[0],gx+30,y-rh*.18,9,q[2],'left',1);tx(q[1],gx+30,y+rh*.2,7.5,'#dfe6ff','left',1);}
 }else{
  // 휴대폰: 게임판 위에 피버 막대, 아래에 특수 포켓몬 설명
  if(Q.cbH)gmCombo(g,G,vw/2,fevY-25,ts,{al:'center',lb:'콤보!',z:1.04});else gmRowCombo(g,G,fevY-7,ts,'콤보!',G.vs?56:6);
  FX.txt(g,'피버',bx+13,fevY,14,fev?'rainbow':'orange',{t:ts,sc:fev&&!low?1+.06*Math.sin(ts/90):1});
  FX.gauge(g,bx+30,fevY-5.5,bw-30,11,fFrac,{n:14,c:GC});
  if(legY&&Q.legH>30){FX.plate(g,bx-pad+.5,legY,bw+pad*2-1,Q.legH,'#ff9aff');const hw=(bw+pad*2)/2;for(let i=0;i<4;i++){const q=PG_GUIDE[i],x=bx-pad+(i%2)*hw,y=legY+15+(i>>1)*26;townPangGuideIcon(g,i,x+17,y,20,ts,low);tx(q[0],x+32,y-5,9.5,q[2],'left',1);tx(q[1],x+32,y+6,8,'#dfe6ff','left',1);}}
  else if(legY){FX.plate(g,bx-pad+.5,legY,bw+pad*2-1,Q.legH,'#ff9aff');const hw=(bw+pad*2)/3;for(let i=0;i<3;i++){const x=bx-pad+i*hw;townPangGuideIcon(g,i,x+13,legY+Q.legH/2,14,ts,low);tx(PG_GUIDE[i][3],x+23,legY+Q.legH/2+.5,8,PG_GUIDE[i][2],'left',1);}}
 }
}

return {
 PG_N, PG_T, townPangGeo, townPangInit, townPangTapSpecial, townPangTrySwap, townPangUpdate,
 _PG_ST, townPangDraw
};
};
