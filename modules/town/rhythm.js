'use strict';
window.TownModules.rhythm = function(api){
const {
 GM_LIMIT, gmTone, gmGrad, gmCacheCv, gmBurst, gmYo, gmPop, gmHype, gmShard, gmRing,
 gmFxSpr, gmConf, gmBulbs, gmPetDraw, gmMul, gmGain, gmMiss, townGmRng, gmDraw, gmRRect,
 gmFrame
} = api;

// =====================================================================
// 🎵 리듬 — 위에서 내려오는 화살표를 선에 맞춰 누르면 내가 멜로디를 연주해요
// =====================================================================
const BT={TT:1450,BEAT:500,START:1600,W:[90,155,220]};
const PEN=[0,2,4,7,9,12,14,16,19,21],ROOTS=[0,-3,-7,-5],BT_SONGS=[{n:'모험',r:[0,-3,-7,-5]},{n:'축제',r:[0,5,7,5]},{n:'스타',r:[0,-2,-5,-7]}];
function townBeatLayout(){const vw=api.TW.vw,vh=api.TW.vh,yo=gmYo(),lw=Math.min(api.TW.touch?62:48,Math.floor((vw-14)/4)),x0=Math.round((vw-lw*4)/2);return{vw,vh,yo,lw,x0,top:yo+8,line:Math.max(yo+8+80,vh-66)};}
function townBeatBuild(g){
 g.notes=[];const hard=!!g.hard,beatMs=hard?380:500;
 g.song=((g.seed>>>0)%BT_SONGS.length);
 g.tt=hard?1050:1450;g.beatMs=beatMs;g.win=hard?[75,130,190]:[90,155,220];
 const r=townGmRng((g.seed^0)+(hard?777:0));let idx=3;const total=Math.floor((GM_LIMIT-BT.START-1000)/beatMs);
 const laneBusyUntil=[0,0,0,0];
 const walk=()=>{const st=[-2,-1,-1,0,1,1,2][Math.floor(r()*7)];idx=Math.max(0,Math.min(9,idx+st));return idx;};
 for(let i=0;i<total;i++){const tb=BT.START+i*beatMs,roll=r();let nn=0;
  if(i<4)nn=roll<.75?1:0;else nn=hard?(roll<.1?0:(roll<.72?1:2)):(roll<.22?0:(roll<.93?1:2));
  let used=[];for(let k=0;k<nn;k++){let ix=k?Math.max(0,Math.min(9,idx+2+(r()<.5?0:1))):walk(),ln=ix%4,t=0;while((used.indexOf(ln)>=0||tb<laneBusyUntil[ln])&&t++<6){ix=Math.max(0,Math.min(9,ix+1));ln=ix%4;}if(used.indexOf(ln)>=0||tb<laneBusyUntil[ln])continue;used.push(ln);
   const isLong=i>=4&&k===0&&nn===1&&r()<(hard?.28:.18);
   const dur=isLong?Math.round(beatMs*(r()<.5?1.15:1.55)):0;
   if(dur>0)laneBusyUntil[ln]=tb+dur+Math.round(beatMs*.7);
   g.notes.push({lane:ln,hit:tb,dur,done:0,hold:0,holdTick:0,pit:PEN[ix],gold:(hard&&!dur&&i%4===0&&k===0)?1:0});}
  if(i>=6&&r()<(hard?.56:.25)){const ix=walk(),ln=ix%4,t2=tb+Math.round(beatMs/2);if(t2>=laneBusyUntil[ln])g.notes.push({lane:ln,hit:t2,dur:0,done:0,hold:0,holdTick:0,pit:PEN[ix],gold:(hard&&i%8===5)?1:0});}}
 g.notes.sort((a,b)=>a.hit-b.hit);g.total=g.notes.length;
}
function townBeatInit(g){g.notes=[];g.beatI=-1;g.press=[0,0,0,0];g.hitPop=[0,0,0,0];g.heldLanes=[0,0,0,0];g.beam=[0,0,0,0];g.rings=[];g.jt=0;g.jtx='';g.jtc='#fff';g.jdir='';g.cnt={p:0,g:0,o:0,m:0};g.pulse=0;g.lineFlash=0;g.fever=false;g.lastLane=1;g.leanT=0;g.sec=0;
 townBeatBuild(g);}
function townBeatRelease(g,lane){if(!g||g.kind!=='beat'||!g.heldLanes)return;if(lane>=0&&lane<4)g.heldLanes[lane]=0;}
function townBeatReleaseAll(g){if(!g||g.kind!=='beat'||!g.heldLanes)return;for(let i=0;i<4;i++)g.heldLanes[i]=0;}
/* 음표가 없는 줄을 누르면 1점(하드는 2점)이 깎이고 콤보가 끊겨요 (아무 줄이나 막 두드리면 손해). 조금 이르게 누른 것, 길게 누르는 음표를 다시 누른 것, 첫 음표 전과 마지막 음표 뒤는 봐줘요 */
function townBeatEmpty(g,lane,near,px,L){
 if(near||g.rt<BT.START-g.win[2]||g.notes.some(o=>o.lane===lane&&o.hold&&!o.done)||!g.notes.some(o=>!o.done))return;
 g.cnt.e=(g.cnt.e|0)+1;const p=Math.min(g.score,g.hard?2:1);if(p>0){g.score-=p;gmPop(g,px,L.line-26,'-'+p,'#ff9aa8',10);}
 if(!(g.cheer>0)){g.fever=false;gmMiss(g);}
 g.jt=300;g.jtx='MISS';g.jtc='#ff7a8a';g.jdir='';}
/* ---- 배경 곡: 노래마다 코드 네 마디에 맞춰 직접 지은 반주예요. 음표와 같은 박자표로, 반 박자가 오기 바로 전에 미리 잡아 둬서 밀리지 않아요 ----
   arp: 펼친 화음(0 으뜸음 · 1 셋째 음 · 2 다섯째 음 · 3 한 옥타브 위) · lead: 네 마디 선율(반음 수) · null은 쉼 */
const _=null,BT_TUNE=[
 {arp:[0,2,1,2,3,2,1,2],lead:[7,_,_,4,7,_,9,_, 9,_,7,_,4,_,_,_, 5,_,_,9,12,_,9,_, 11,_,9,_,7,_,_,_]},
 {arp:[0,1,2,3,2,3,1,2],lead:[0,4,7,_,4,7,_,12, 9,_,5,9,_,12,_,_, 11,7,_,11,14,_,12,_, 9,_,12,_,9,5,_,_]},
 {arp:[0,_,2,1,3,_,2,1],lead:[12,_,_,7,_,_,10,_, 10,_,_,5,_,_,7,_, 7,_,11,_,14,_,11,_, 9,_,_,5,_,9,_,_]}];
function townBeatTune(g,half8,at){ // half8: 네 마디(반 박자 32칸) 가운데 몇 번째 · at: 몇 초 뒤에 낼지
 let v=1;try{if(!S.meta.settings.bgm)return;v=typeof bgmVol==='function'?bgmVol():1;}catch(e){}if(!v)return; // 배경음악을 꺼 두면 박자 소리만 나요
 const T=BT_TUNE[g.song|0]||BT_TUNE[0],rt=(BT_SONGS[g.song|0]||BT_SONGS[0]).r[half8>>3],st=half8%8,q=(g.beatMs||BT.BEAT)/1000,low=!!S.meta.settings.lowfx;
 const ch=[0,rt===-3?3:4,7,12],f=n=>261.6*Math.pow(2,n/12),a=T.arp[st];
 if(a!==null)gmTone(f(rt+ch[a]),q*.55,'triangle',(.026+g.sec*.004)*v,at);
 if(st===0&&!low)for(let i=0;i<3;i++)gmTone(f(rt+ch[i]),q*3.4,'sine',.014*v,at+i*.012);
 if(g.sec>=1&&!low){const n=T.lead[half8];if(n!==null)gmTone(f(n)*(g.sec>1?2:1),q*.8,'square',.017*v,at);}}
function townBeatHit(g,lane){if(g.st!=='run')return;g.press[lane]=160;if(g.heldLanes)g.heldLanes[lane]=1;
 let best=null,bd=1e9;g.notes.forEach(o=>{if(o.done||o.hold||o.lane!==lane)return;const d=Math.abs(o.hit-g.rt);if(d<bd){bd=d;best=o;}});
 const L=townBeatLayout(),px=L.x0+lane*L.lw+L.lw/2,cols=['#ff6b9d','#5ce1e6','#ffd23f','#7dffb0'],W=g.win||BT.W;
 if(!best||bd>W[2]){gmTone(150+lane*20,.04,'triangle',.022);townBeatEmpty(g,lane,best&&bd<=W[2]*1.5,px,L);return;}
 if(best.dur>0){best.hold=1;best.holdTick=0;}else{best.done=1;}
 const q=bd<=W[0]?0:(bd<=W[1]?1:2);g.evn=(g.evn|0)+1;g.evq=q;gmMul(g,12);
 const basePts=[3,2,1][q]+(best.gold?4:0)+(g.hard?1:0);
 gmGain(g,basePts,px,L.line-26,best.gold?'#ffe27a':['#ffd23f','#7dffb0','#7ad7ff'][q]);
 if(best.gold){gmPop(g,px,L.line-40,'골든!','#ffd23f',13);gmShard(g,px,L.line,['#ffd23f','#fff6b0','#ff9a3c'],16,130);}
 if(g.fever)g.score+=(best.gold?2:1);
 if(g.combo>0&&g.combo%16===0){g.score+=5;gmHype(g,'리듬 폭발! +5','gold',{sz:14,d:750,wave:.8});gmConf(g,api.TW.vw/2,L.line-30,30,{up:200,w:L.lw*4});for(let i=0;i<4;i++)gmRing(g,L.x0+(i+.5)*L.lw,L.line,34,cols[i],420);}
 g.cnt[['p','g','o'][q]]++;g.jt=460;g.jtx=['PERFECT!','GREAT!','GOOD'][q];g.jtc=['#ffd23f','#7dffb0','#7ad7ff'][q];g.jdir=q===0?'':(g.rt<best.hit?'FAST':'SLOW');
 g.beam[lane]=q===0?360:260;g.hitPop[lane]=q===0?180:130;g.lineFlash=q===0?180:100;g.lastLane=lane;g.leanT=220;
 if(g.rings)g.rings.push({x:px,y:L.line,c:best.gold?'#ffd23f':cols[lane],t:q===0?300:240,m:q===0?300:240,big:q===0||!!best.gold});
 if(q===0||best.gold){g.shake=Math.max(g.shake||0,best.gold?90:50);}
 gmBurst(g,px,L.line,[['#ffd23f','#fff','#ff6b9d'],['#7dffb0','#fff'],['#7ad7ff','#fff']][q],q===0?18:10,q===0?120:75);
 const f=261.6*Math.pow(2,best.pit/12)*(g.fever?2:1);gmTone(f,best.dur>0?.28:.16,'triangle',.065);gmTone(f,.1,'square',.025);
 if(q===0){gmTone(f*2,.09,'sine',.035,.015);gmTone(110,.05,'triangle',.055,0,55);}
 if(!g.fever&&g.combo>=24){g.fever=true;g.flash=300;g.fc='#ff7ad9';gmHype(g,'피버!','rainbow',{sz:18,d:850,wave:1,p:3});gmConf(g,api.TW.vw/2,L.line-30,44,{up:220,w:L.lw*4});gmFxSpr(g,'t_fever',api.TW.vw/2,L.top+(L.line-L.top)*.62,36,74,{d:480});gmTone(784,.1,'square',.05);gmTone(1175,.14,'square',.05,.1);gmTone(1568,.2,'square',.05,.2);}
 if(q===0){gmRing(g,px,L.line,30,cols[lane],300);if(g.fever)gmShard(g,px,L.line-4,[cols[lane],'#fff','#ffd23f'],8,110);}}
function townBeatUpdate(g,dt){
 const W=g.win||BT.W,beatMs=g.beatMs||BT.BEAT,L=townBeatLayout(),cols=['#ff6b9d','#5ce1e6','#ffd23f','#7dffb0'],sRoots=(BT_SONGS[g.song|0]||BT_SONGS[0]).r;
 for(let i=0;i<4;i++){if(g.press[i]>0)g.press[i]=Math.max(0,g.press[i]-dt);if(g.hitPop&&g.hitPop[i]>0)g.hitPop[i]=Math.max(0,g.hitPop[i]-dt);if(g.beam[i]>0)g.beam[i]=Math.max(0,g.beam[i]-dt);}
 if(g.rings){for(let i=g.rings.length-1;i>=0;i--){g.rings[i].t-=dt;if(g.rings[i].t<=0)g.rings.splice(i,1);}}
 if(g.jt>0)g.jt-=dt;if(g.pulse>0)g.pulse-=dt;if(g.lineFlash>0)g.lineFlash=Math.max(0,g.lineFlash-dt);if(g.leanT>0)g.leanT-=dt;
 g.sec=g.rt<15000?0:(g.rt<30000?1:2);
 if(g.cheer>0){g.cheer-=dt;g.fever=true;if(g.cheer<=0){g.cheer=0;if(g.combo<24)g.fever=false;}} // 응원봉: 피버가 이어지고 놓쳐도 콤보가 안 끊겨요
 g.notes.forEach(o=>{
  if(o.hold&&!o.done){
   const px=L.x0+o.lane*L.lw+L.lw/2;
   if(g.heldLanes&&g.heldLanes[o.lane]){
    g.beam[o.lane]=Math.max(g.beam[o.lane],120);g.lineFlash=Math.max(g.lineFlash,60);
    o.holdTick+=dt;
    while(o.holdTick>=120){o.holdTick-=120;g.score+=1;gmPop(g,px,L.line-22,'+1','#7dffb0',8);gmBurst(g,px,L.line,[cols[o.lane],'#fff'],4,55);}
    if(g.rt>=o.hit+o.dur-40){o.done=1;o.hold=0;gmGain(g,2,px,L.line-28,'#ffd23f');gmPop(g,px,L.line-38,'HOLD! +2','#ffd23f',9);gmBurst(g,px,L.line,['#ffd23f','#fff'],12,95);gmTone(523.2*Math.pow(2,o.pit/12),.12,'triangle',.05);}
   }else{
    if(g.rt>=o.hit+o.dur-140){o.done=1;o.hold=0;gmGain(g,2,px,L.line-28,'#ffd23f');gmPop(g,px,L.line-38,'HOLD! +2','#ffd23f',9);}
    else{o.done=2;o.hold=0;gmPop(g,px,L.line-24,'놓침!','#ff7a8a',8);}
   }
  }
  if(!o.done&&!o.hold&&g.rt-o.hit>W[2]){o.done=2;g.evn=(g.evn|0)+1;g.evq=3;g.cnt.m++;if(!(g.cheer>0)){g.fever=false;if(g.combo>=3)gmMiss(g);else{g.combo=0;g.mul=1;}}g.jt=420;g.jtx='MISS';g.jtc='#ff7a8a';g.jdir='';g.shake=110;gmTone(150,.12,'sawtooth',.04,0,90);}
 });
 const h2=beatMs/2,t0=BT.START-beatMs*8,bi=Math.floor((g.rt+45-t0)/h2); // 반 박자마다 · 소리는 0.045초 앞에서 미리 잡아 둬요
 if(bi!==g.beatI&&g.rt>0){g.beatI=bi;const at=Math.max(0,t0+bi*h2-g.rt)/1000,half=bi%2,beat=Math.floor(bi/2),bar=Math.floor(beat/4)%4,rt=sRoots[bar],sc=g.sec;
  if(!half){g.pulse=160;gmTone(95,.12,'sine',.07,at,42);gmTone(65.4*2*Math.pow(2,rt/12),.28,'triangle',.05,at);
   if(sc>=1&&(beat%4===1||beat%4===3)){gmTone(210,.07,'sawtooth',.028,at,120);gmTone(2400,.04,'square',.012,at);}}
  else{gmTone(6200,.022,'square',.01,at);if(sc>=1)gmTone(65.4*4*Math.pow(2,rt/12),.1,'triangle',.03,at);}
  townBeatTune(g,bi%32,at);}
}
function townBeatDraw(g,G,tx,vw,vh,yo,ts){const L=townBeatLayout(),{lw,x0,top,line}=L,pu=G.pulse>0?G.pulse/160:0,lf=G.lineFlash>0?G.lineFlash/180:0,low=!!S.meta.settings.lowfx,fev=G.fever,tt=G.tt||BT.TT,beatMs=G.beatMs||BT.BEAT;
 const bg=gmGrad(g,'bt_bg_'+vh+'_'+(fev?2:(G.hard?1:0)),c=>{const b=c.createLinearGradient(0,0,0,vh);b.addColorStop(0,fev?'#290d4a':(G.hard?'#1c0c33':'#0e0b26'));b.addColorStop(.55,fev?'#421361':(G.hard?'#29124a':'#191442'));b.addColorStop(1,'#09071a');return b;});g.fillStyle=bg;g.fillRect(0,0,vw,vh);
 const cols=['#ff6b9d','#5ce1e6','#ffd23f','#7dffb0'];
 if(!low){
  for(let i=0;i<14;i++){const x=Math.round(i*(vw/14)+2),bw=Math.round(vw/14-3);if(x+bw>x0-2&&x<x0+lw*4+2)continue;const hh=8+Math.abs(Math.sin(ts/(210+i*27)+i))*16+pu*12;g.fillStyle=cols[i%4];g.globalAlpha=.18;g.fillRect(x,Math.round(vh-hh),bw,Math.round(hh));g.globalAlpha=.5;g.fillRect(x,Math.round(vh-hh)-1,bw,1.5);}
  g.globalAlpha=1;
 }
 const trackH=vh-top+2;
 g.fillStyle='rgba(8,6,22,.88)';gmRRect(g,x0-3,top-4,lw*4+6,trackH,6);g.fill();
 const ar=['◀','▼','▲','▶'];
 for(let i=0;i<4;i++){
  const x=x0+i*lw,pr=G.press[i]/160,bm=G.beam[i]/360;
  if(pr>0||fev||(G.heldLanes&&G.heldLanes[i])){g.fillStyle=cols[i];g.globalAlpha=Math.min(.32,pr*.26+(G.heldLanes&&G.heldLanes[i]?.14:0)+(fev?.05+.03*Math.sin(ts/100+i):0));g.fillRect(x+1,top-2,lw-2,line-top+2);g.globalAlpha=1;}
  if(bm>0&&!low){const gr=gmGrad(g,'bt_bm_'+i+'_'+top+'_'+line,c=>{const r=c.createLinearGradient(0,line,0,top);r.addColorStop(0,cols[i]);r.addColorStop(.6,cols[i]);r.addColorStop(1,'rgba(255,255,255,0)');return r;});g.globalAlpha=bm*.62;g.fillStyle=gr;g.fillRect(x+2,top,lw-4,line-top);g.globalAlpha=1;}
  if(i>0){g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x,top-2,1,trackH-4);}
 }
 // 판정선
 g.fillStyle='rgba(255,255,255,'+(.24+pu*.25+lf*.45)+')';g.fillRect(x0-2,line-1,lw*4+4,2+Math.round(lf*2));
 g.fillStyle=fev?'#ff9aff':(G.hard?'#ff6b9d':'#7ad7ff');g.fillRect(x0-4,line-2,4,4);g.fillRect(x0+lw*4,line-2,4,4);
 if(window.ARCFX&&!G.spec){g.globalAlpha=.8;ARCFX.combo(g,G,vw/2,Math.round(top+(line-top)*.38),ts,{al:'center',z:1.3,lb:'콤보'});g.globalAlpha=1;}
 // 노트 (롱노트 꼬리 포함)
 const span=line-top,nw=Math.min(34,lw-4),nh=27,nks=['t_n_l','t_n_d','t_n_u','t_n_r'];
 for(let ni=0;ni<G.notes.length;ni++){const o=G.notes[ni];if(o.done===1)continue;const dt=o.hit-G.rt,endDt=(o.hit+(o.dur||0))-G.rt;if(dt>tt||endDt<-280)continue;
  const rawY=Math.round(line-dt/tt*span),y=o.hold?line:rawY,x=Math.round(x0+o.lane*lw+lw/2),c=cols[o.lane],a=o.done===2?.28:1;
  g.globalAlpha=a;
  if(o.dur>0){
   const tailY=Math.round(line-endDt/tt*span),yTop=Math.max(top,tailY),yBot=Math.min(line,y);
   if(yBot>yTop){
    const bw=Math.round(nw*.46);
    g.fillStyle='#120d26';gmRRect(g,x-bw/2-1,yTop-2,bw+2,yBot-yTop+4,bw/2);g.fill();
    g.fillStyle=o.hold?'#fff':c;g.globalAlpha=a*(o.hold?.92:.78);gmRRect(g,x-bw/2,yTop,bw,yBot-yTop,bw/2);g.fill();
    g.fillStyle='rgba(255,255,255,.55)';gmRRect(g,x-bw/4,yTop+1,Math.max(2,bw/2),Math.max(2,yBot-yTop-2),bw/4);g.fill();
    if(tailY>=top){g.globalAlpha=a;g.fillStyle='#120d26';g.beginPath();g.arc(x,tailY,bw/2+2,0,6.283);g.fill();g.fillStyle=o.hold?'#ffd23f':c;g.beginPath();g.arc(x,tailY,bw/2,0,6.283);g.fill();}
    g.globalAlpha=a;
   }
  }
  if(!low&&o.done===0&&!o.hold){const trC=gmCacheCv('bt_tr_'+(o.gold?4:o.lane),1,24,cx=>{const tr=cx.createLinearGradient(0,0,0,24);tr.addColorStop(0,'rgba(255,255,255,0)');tr.addColorStop(1,o.gold?'rgba(255,210,63,.42)':c);cx.fillStyle=tr;cx.fillRect(0,0,1,24);});g.globalAlpha=a*.38;g.drawImage(trC,x-nw*.34,y-24,nw*.68,24);g.globalAlpha=a;}
  if(o.gold){if(!gmDraw(g,'t_n_gold',x,y,nw+2,nh+5,{center:true})){g.fillStyle='rgba(255,218,80,.35)';gmRRect(g,x-nw/2-3,y-nh/2-3,nw+6,nh+6,7);g.fill();g.fillStyle='#ffd23f';gmRRect(g,x-nw/2,y-nh/2,nw,nh,5);g.fill();tx('★',x,y+1,11,'#2a1804');}}
  else if(!gmDraw(g,nks[o.lane],x,y,nw,nh,{center:true})){g.fillStyle='#120d26';gmRRect(g,x-nw/2-1,y-nh/2-1,nw+2,nh+2,6);g.fill();g.fillStyle=c;gmRRect(g,x-nw/2,y-nh/2,nw,nh,5);g.fill();tx(ar[o.lane],x,y+1,11,'#130d29');}
 }
 g.globalAlpha=1;
 // 터치 패드(판정 버튼)
 const pw=Math.min(Math.max(38,lw-4),lw-2),ph=28,pks=['t_p_l','t_p_d','t_p_u','t_p_r'],ppks=['t_pp_l','t_pp_d','t_pp_u','t_pp_r'],keys2=['A','S','W·K','D·L'];
 for(let i=0;i<4;i++){
  const x=Math.round(x0+i*lw+lw/2),p=G.press[i]/160,hp=G.hitPop?G.hitPop[i]/180:0,hl=G.heldLanes&&G.heldLanes[i]?1:0,act=p>0||hp>0||hl,c=cols[i];
  if(!act){
   if(!gmDraw(g,pks[i],x,line,pw,ph,{center:true})){g.fillStyle='#100b22';gmRRect(g,x-pw/2-1,line-ph/2-1,pw+2,ph+2,7);g.fill();g.fillStyle='rgba(34,26,68,.92)';gmRRect(g,x-pw/2,line-ph/2,pw,ph,6);g.fill();g.strokeStyle=c;g.lineWidth=1.2;gmRRect(g,x-pw/2,line-ph/2,pw,ph,6);g.stroke();tx(ar[i],x,line+1,12,'#fff');}
  }else{
   const sc=1+Math.max(p*.08,hl*.06)+hp*.22;
   g.save();g.translate(x,line+Math.round(p*1.5-hp*2));g.scale(sc,sc);
   if((hp>0||hl)&&!low){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=Math.max(hp*.55,hl*.28);g.fillStyle=c;gmRRect(g,-pw/2-3,-ph/2-3,pw+6,ph+6,9);g.fill();g.restore();}
   if(!gmDraw(g,ppks[i],0,0,pw,ph,{center:true})){g.fillStyle='#100b22';gmRRect(g,-pw/2-1,-ph/2-1,pw+2,ph+2,7);g.fill();g.fillStyle=c;gmRRect(g,-pw/2,-ph/2,pw,ph,6);g.fill();g.strokeStyle='#fff';g.lineWidth=1.8;gmRRect(g,-pw/2,-ph/2,pw,ph,6);g.stroke();tx(ar[i],0,1,12,'#130d29');}
   g.restore();
  }
  if(!api.TW.touch)tx(keys2[i],x,line+ph/2+7,6,'rgba(255,255,255,.52)');
 }
 // 히트 링 효과
 if(G.rings){G.rings.forEach(r=>{const k=1-r.t/r.m;g.save();if(!low)g.globalCompositeOperation='lighter';if(r.big){const sz=36+k*26;if(!gmDraw(g,'t_hit_perf',r.x,r.y,sz,sz,{center:true,alpha:(1-k)*.8})){g.globalAlpha=(1-k)*.9;g.strokeStyle=r.c;g.lineWidth=2.5;g.beginPath();g.arc(r.x,r.y,10+k*24,0,6.283);g.stroke();}}else{const sz=30+k*20;if(!gmDraw(g,'t_hit_star',r.x,r.y,sz,sz,{center:true,alpha:(1-k)*.78})){g.globalAlpha=(1-k)*.9;g.strokeStyle=r.c;g.lineWidth=1.8;g.beginPath();g.arc(r.x,r.y,10+k*16,0,6.283);g.stroke();}}g.restore();});}
 gmFrame(g,x0-3,top-4,lw*4+6,trackH,fev?'#ffe9a8':'');if(fev&&!low&&G.st==='run')gmBulbs(g,x0-3,top-4,lw*4+6,trackH-2,ts);
 if(G.jt>0&&window.ARCFX){const k=G.jt/460,q=Math.max(0,(k-.66)/.34),st=G.jtx==='PERFECT!'?(fev?'rainbow':'gold'):G.jtx==='GREAT!'?'green':G.jtx==='GOOD'?'blue':'red';ARCFX.txt(g,G.jtx,vw/2+(G.jtx==='MISS'&&!low?Math.sin(ts/20)*q*3:0),line-43-(1-k)*4,G.jtx==='PERFECT!'?16:15,st,{a:Math.min(.92,G.jt/150),sc:1+q*.22,t:ts});if(G.jdir)ARCFX.txt(g,G.jdir,vw/2,line-30,10,G.jdir==='FAST'?'aqua':'pink',{a:Math.min(1,G.jt/150)});}
 else if(G.jt>0){const k=G.jt/460,sz=Math.round(12+(k>.72?(k-.72)*32:0));g.globalAlpha=Math.min(1,G.jt/150);tx(G.jtx,vw/2,line-42,sz,G.jtc);if(G.jdir)tx(G.jdir,vw/2,line-29,6.5,G.jdir==='FAST'?'#7ad7ff':'#ff9aa8');g.globalAlpha=1;}
 {const lean=G.leanT>0?(G.lastLane-1.5)*lw*.38*Math.min(1,G.leanT/160):0,by=Math.abs(Math.sin(ts/(beatMs/2)*Math.PI/2))*(G.st==='run'?(fev?6:4):1)+(G.leanT>140?3:0),px=vw/2+lean,py=vh-4-by;gmPetDraw(g,G.pid,px,py,24,G.lastLane<2,1);
  if(G.st==='run'&&(G.combo>=5||fev)&&!low){for(let m=0;m<(fev?3:2);m++){const ph=((ts/420)+m*.38)%1,mx=px+(m%2?1:-1)*(13+ph*8),my=py-12-ph*14;g.globalAlpha=1-ph;tx(m%2?'♫':'♪',mx,my,7,cols[(m+((ts/300)|0))%4]);}g.globalAlpha=1;}}
}

return {
 townBeatLayout, townBeatBuild, townBeatInit, townBeatRelease, townBeatReleaseAll, townBeatHit,
 townBeatUpdate, townBeatDraw
};
};
