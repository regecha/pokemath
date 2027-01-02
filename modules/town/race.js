'use strict';
window.TownModules.race = function(api){
const {
 gmTone, gmCompact, gmCacheCv, gmBurst, gmPop, gmHype, gmPetDraw, gmMul, gmGain, gmMiss,
 townGmRng, townGmOver, gmImg, gmImgOk, gmDraw, gmTileY, gmSpr, gmBox, gmMix
} = api;

// =====================================================================
// 🏎️ 레이싱 — 3차선 · 길을 달리며 코인 · 부스터 · 장애물 피하기
// =====================================================================
const RC={rw:150};
const RH={st:3,at:1000,hp:1}; // 하트 3개로 시작하고 1,000 · 3,000 · 6,000 · 10,000점에서 하나씩 돌려줘요 (사이가 점점 벌어져서 끝없이 이어지지 않아요)
function townRaceGeo(){const vw=api.TW.vw,vh=api.TW.vh,rw=Math.min(vw-26,150),lw=rw/3,rx=Math.round((vw-rw)/2),bh=30,by=vh-54,bw=vw<240?38:46,lx=Math.max(5,rx-bw-8),rxB=Math.min(vw-bw-5,rx+rw+8),nbw=Math.min(84,vw-bw*2-24),nbh=30,nbx=Math.round((vw-nbw)/2),nby=by;return{vw,vh,rw,lw,rx,py:vh-62,bw,bh,by,lx,rxB,nbx,nby,nbw,nbh};}
function townRaceInit(g){g.lane=1;g.lx=1;g.dist=0;g.speed=95;g.boost=0;g.inv=0;g.slow=0;g.obs=[];g.items=[];g.nextD=170;g.bonus=0;g.coins=0;g.spin=0;g.ch=0;g.crash=0;g.pads=0;g.nextCp=600;g.cps=0;g.puff=0;g.near=0;g.nitro=0;g.shield=0;g.shBlockT=0;g.hp=RH.st;g.maxHp=RH.st;g.hn=0;g.nextH=RH.at;g._btnL=0;g._btnR=0;g._px0=null;}
function townRaceBoost(g){if(!g||g.spec||g.st!=='run'||(g.nitro||0)<3||g.boost>0)return false;g.nitro=0;g.boost=2400;g.inv=Math.max(g.inv,2400);g.flash=240;g.fc='#38bdf8';g.shake=140;gmHype(g,'부스트!','rainbow',{sz:19,d:650,p:3});gmTone(240,.14,'sawtooth',.07,0,880);gmTone(520,.24,'square',.06,.06,1280);gmTone(1046,.2,'triangle',.065,.12,1568);const G=townRaceGeo();gmBurst(g,G.rx+(g.lx+.5)*G.lw,G.py,['#38bdf8','#ffd23f','#fff'],22,115);return true;}
function townRaceMove(g,d){if(g.spec||g.st!=='run')return;if(d<0)g._btnL=140;else if(d>0)g._btnR=140;if(g.spin>0)return;const n=Math.max(0,Math.min(2,g.lane+d));if(n!==g.lane){g.lane=n;gmTone(300+n*60,.05,'square',.04,0,520);}}
function townRaceSpawn(g){const r=g.rng,at=g.nextD;let free=[0,1,2];const k=r();
 const nobs=g.dist<450?1:(r()<.28?2:1);
 for(let i=0;i<nobs;i++){const li=Math.floor(r()*free.length),lane=free.splice(li,1)[0],t=r(),kind=t<.4?'cone':(t<.7?'oil':'car');g.obs.push({lane,d0:at,d:at,k:kind,col:Math.floor(r()*3),v:kind==='car'?26+Math.floor(r()*22):0,nm:0,hit:0});}
 const rest=free.slice();
 if(rest.length){const lane=rest[Math.floor(r()*rest.length)];
  if(k<.13)g.items.push({lane,d:at+12,k:'pad'});
  else if(k<.15&&!g.shield)g.items.push({lane,d:at+8,k:'shield'});
  else if(k<.175&&(g.hp<g.maxHp||k<.158))g.items.push({lane,d:at+8,k:'heal'});
  else if(k<.72){const n=3+Math.floor(r()*2);for(let i=0;i<n;i++)g.items.push({lane,d:at-30+i*16,k:'coin'});}}
 g.nextD+=Math.max(76,115-Math.min(35,g.score*.22))+r()*55;}
function townRaceSpecStart(g){const v=api.TW.vs;if(!g.vs||!v||v.kind!=='race'||v.st==='over'||v.gone||!v.gs||v.gs[5])return false;
 const sp=Object.create(g);sp.rng=townGmRng(g.seed);sp.fx={parts:[],pops:[]};sp.spec=1;sp.hide=1;sp.flash=0;sp.shake=0;townRaceInit(sp);sp.inv=1e9;sp.hp=2;g.sp=sp;g.spec=1;
 const tgt=v.gs[0];let n=0;while(sp.dist<tgt-4&&n++<6000){townRaceUpdate(sp,25);sp.fx.parts.length=0;sp.fx.pops.length=0;}
 return true;}
function townRaceSpectate(g,dt){const v=api.TW.vs,sp=g.sp;
 if(!sp||!v||v.st==='over'||v.gone||!v.gs||v.gs[5]||(v.ghAt&&performance.now()-v.ghAt>10000)){townRaceSpecEnd(g);return;}
 sp.inv=1e9;sp.hp=2;sp.lane=Math.max(0,Math.min(2,Math.round(v.gs[1])));sp.lx=v.gs[1];
 sp.boost=v.gs[3]?Math.max(sp.boost||0,600):0;
 townRaceUpdate(sp,dt);sp.speed=v.gs[4]||sp.speed;sp.fx.parts.length=0;sp.fx.pops.length=0;
 const d=(v.gs[0]-sp.dist)*Math.min(1,dt/200);sp.dist+=d;while(sp.nextD<sp.dist+Math.max(560,(api.TW.vh||320)+180))townRaceSpawn(sp);}
function townRaceSpecEnd(g){if(!g||!g.spec)return;g.spec=0;g.sp=null;townGmOver(g);}
function townRaceUpdate(g,dt){const s=dt/1000,G=townRaceGeo();
 if(g.spin>0){g.spin-=dt;}if(g._btnL>0)g._btnL=Math.max(0,g._btnL-dt);if(g._btnR>0)g._btnR=Math.max(0,g._btnR-dt);
 g.lx+=(g.lane-g.lx)*Math.min(1,dt/42);if(Math.abs(g.lane-g.lx)<.01)g.lx=g.lane;
 if(g.inv>0)g.inv-=dt;if(g.slow>0)g.slow-=dt;if(g.boost>0)g.boost-=dt;else g._bm=0;
 const base=90+Math.min(45,g.rt/1000*1.5)+Math.min(80,g.score*.65);let sp=base;if(g.boost>0)sp*=1.55;if(g.slow>0)sp*=.45;
 g.speed+=(sp-g.speed)*Math.min(1,dt/180);
 g.dist+=g.speed*s;g.score=Math.floor(g.dist/25)+g.bonus;
 const spawnAhead=Math.max(560,(api.TW.vh||320)+180);while(g.nextD<g.dist+spawnAhead)townRaceSpawn(g);
 g.obs.forEach(o=>{if(o.v)o.d=o.d0+o.v*g.rt/1000;});gmCompact(g.obs,o=>o.d>g.dist-40);gmCompact(g.items,o=>o.d>g.dist-40&&!o.x);
 while(g.dist>=g.nextCp){g.nextCp+=600;g.cps++;g.bonus+=3;g.flash=200;g.fc='#7dffb0';gmHype(g,'체크! +3','green',{sz:14,d:650});gmTone(660,.08,'square',.05);gmTone(990,.12,'square',.05,.08);}
 if(!g.spec&&g.score>=g.nextH&&g.hp<g.maxHp){g.hn++;g.nextH=RH.at*(g.hn+1)*(g.hn+2)/2;g.hp=Math.min(g.maxHp,g.hp+RH.hp);gmHype(g,'하트 하나 회복!','pink',{sz:16,d:900,p:2});gmBurst(g,G.rx+(g.lx+.5)*G.lw,G.py-8,['#ff7ad9','#ff4d6d','#fff'],18,95);gmTone(700,.08,'triangle',.06);gmTone(1050,.12,'triangle',.06,.08);gmTone(1400,.16,'triangle',.06,.16);}
 const px=g.lx;
 for(const o of g.items){if(o.x)continue;const dy=o.d-g.dist;if(Math.abs(dy)<12&&Math.abs(o.lane-px)<.60){o.x=1;
  if(o.k==='coin'){g.coins++;gmMul(g,6);{const b0=g.score;gmGain(g,1,G.rx+(o.lane+.5)*G.lw,G.py-18,'#ffd23f');g.bonus+=g.score-b0;}gmTone(900+Math.min(g.combo,10)*45,.06,'square',.05);}
  else if(o.k==='shield'){g.shield=1;gmPop(g,G.rx+(o.lane+.5)*G.lw,G.py-18,'🛡️ 배리어!','#9bd0ff',10);gmBurst(g,G.rx+(o.lane+.5)*G.lw,G.py,['#9bd0ff','#fff'],10,70);gmTone(660,.08,'triangle',.06);gmTone(990,.12,'triangle',.06,.08);}
  else if(o.k==='heal'){if(g.hp<g.maxHp){g.hp++;gmPop(g,G.rx+(o.lane+.5)*G.lw,G.py-18,'💖 체력 회복!','#ff8ab8',10);}else{g.bonus+=3;gmPop(g,G.rx+(o.lane+.5)*G.lw,G.py-18,'💖 +3','#ffd23f',10);}gmBurst(g,G.rx+(o.lane+.5)*G.lw,G.py,['#ff7ad9','#ff4d6d','#fff'],12,80);gmTone(700,.08,'triangle',.06);gmTone(1050,.12,'triangle',.06,.08);}
  else{g.boost=g._bm?Math.max(g.boost,2000):2000;g.inv=Math.max(g.inv,2000);g.flash=200;g.fc='#ffd23f';gmHype(g,'부스터!','gold',{sz:17,d:650,p:2});gmTone(300,.2,'sawtooth',.06,0,900);gmBurst(g,G.rx+(o.lane+.5)*G.lw,G.py,['#ffd23f','#ff9a3c','#fff'],14,90);}}}
 for(const o of g.obs){if(o.hit)continue;const dy=o.d-g.dist;if(Math.abs(dy)<(o.k==='car'?14:10)&&Math.abs(o.lane-px)<.52){
  if(g.boost>0&&o.k!=='oil'){o.hit=1;g.bonus+=3;g.shake=100;gmPop(g,G.rx+(o.lane+.5)*G.lw,G.py-24,'💥 스매시! +3','#ffd23f',10);gmBurst(g,G.rx+(o.lane+.5)*G.lw,G.py-6,['#ffd23f','#ff7a3c','#fff'],14,95);gmTone(580,.08,'square',.05);continue;}
  if(g.inv<=0&&g.spin<=0){o.hit=1;
   if(g.shield&&o.k!=='oil'){g.shield=0;g.shBlockT=360;g.inv=900;g.bonus+=2;g.shake=120;g.flash=180;g.fc='#9bd0ff';gmPop(g,G.rx+(o.lane+.5)*G.lw,G.py-24,'🛡️ 방어! +2','#9bd0ff',10);gmBurst(g,G.rx+(o.lane+.5)*G.lw,G.py-6,['#9bd0ff','#fff'],12,80);gmTone(360,.15,'triangle',.06,0,720);break;}
   window.gameHaptic?.('hit');g.inv=1100;g.crash=o.k;gmMiss(g);g.shake=260;g.flash=220;g.fc='#ff7a8a';g.slow=o.k==='oil'?380:850;g.spin=o.k==='oil'?280:0;
   if(o.k==='oil'){gmPop(g,G.rx+(o.lane+.5)*G.lw,G.py-24,'미끌!','#9bd0ff',9);}
   else{g.hp=Math.max(0,(g.hp||0)-1);gmPop(g,G.rx+(o.lane+.5)*G.lw,G.py-24,'💔 충돌! ('+g.hp+'/'+g.maxHp+')','#ff7a8a',10);}
   gmBurst(g,G.rx+(g.lx+.5)*G.lw,G.py-6,o.k==='oil'?['#222','#7a6a3a']:['#ff7a8a','#ffd23f','#fff'],12,85);gmTone(150,.3,'sawtooth',.07,0,70);
   if(o.k!=='oil'&&g.hp<=0){if(!townRaceSpecStart(g))townGmOver(g);return;}
   break;}}}
 for(const o of g.obs){if(!o.hit&&o.k!=='oil'){const dy=o.d-g.dist,dx=Math.abs(o.lane-px);if(dy>-10&&dy<32&&dx<.72)o.wasSame=1;if(Math.abs(dy)<18&&dx>=.58&&(dx<=.96||(o.wasSame&&dx<1.25)||(Math.abs(g.lane-g.lx)>.04&&dx<=1.08)))o.close=1;}if(!o.nm&&o.d<g.dist-8){o.nm=1;if(!o.hit&&o.k!=='oil'&&o.close){g.bonus+=1;g.near++;const pn=g.nitro||0;g.nitro=Math.min(3,pn+1);
  const cxm=G.rx+(g.lx+.5)*G.lw,oxm=G.rx+(o.lane+.5)*G.lw;g.nmFx=260;g.nmX=(cxm+oxm)/2;
  if(pn<3&&g.nitro>=3){g.flash=220;g.fc='#38bdf8';g.shake=120;g.nitroPopT=650;gmHype(g,'부스트 가득!','aqua',{sz:15,d:750,p:2});gmBurst(g,cxm,G.py-4,['#38bdf8','#ffd23f','#fff'],20,105);gmTone(587,.07,'square',.05);gmTone(880,.07,'square',.055,.07);gmTone(1175,.09,'triangle',.07,.14);gmTone(1568,.16,'triangle',.075,.22);}
  else{g.flash=90;g.fc='#ffd23f';gmPop(g,oxm,G.py-12,'스쳤다! +1','#ffd23f',11);gmBurst(g,cxm,G.py-4,['#ff9aa8','#ffd23f','#fff'],10,72);gmTone(680,.05,'sawtooth',.045,0,1320);gmTone(1320,.08,'triangle',.06,.04,1580);}}}}
 if(g.nmFx>0)g.nmFx=Math.max(0,g.nmFx-dt);if(g.nitroPopT>0)g.nitroPopT=Math.max(0,g.nitroPopT-dt);if(g.shBlockT>0)g.shBlockT=Math.max(0,g.shBlockT-dt);g.puff-=dt;if(g.puff<=0){g.puff=g.boost>0?40:110;gmBurst(g,G.rx+(g.lx+.5)*G.lw,G.py+14,g.boost>0?['#ffd23f','#ff7a3c']:'#cfd4e8',1,g.boost>0?45:18);}}
function townRaceCar(g,x,y,col,dark,pet,pid,flip,spr){ // 위에서 본 자동차 (앞이 위쪽)
 const key=spr||(pet?(col==='#ffd23f'?'r_me_b':'r_me_n'):(col==='#3f93e0'?'r_en_b':(col==='#7bd36a'?'r_en_g':'r_en_o')));
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-8,y-9,17,26);
 if(!gmDraw(g,key,x,y,20,26,{center:true})){
  g.fillStyle='#1b1430';g.fillRect(x-8,y-12,16,26);g.fillStyle=dark;g.fillRect(x-7,y-11,14,24);g.fillStyle=col;g.fillRect(x-6,y-11,12,22);
  g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x-6,y-11,12,2);
  g.fillStyle='#bfe9ff';g.fillRect(x-5,y-5,10,6);g.fillStyle='#6fb6e8';g.fillRect(x-5,y-1,10,2);
  g.fillStyle='#1b1430';g.fillRect(x-10,y-8,3,6);g.fillRect(x+7,y-8,3,6);g.fillRect(x-10,y+5,3,6);g.fillRect(x+7,y+5,3,6);
  g.fillStyle='#fff6b0';g.fillRect(x-5,y-12,3,2);g.fillRect(x+2,y-12,3,2);g.fillStyle='#ff4d6d';g.fillRect(x-6,y+11,3,2);g.fillRect(x+3,y+11,3,2);}
 if(pet)gmPetDraw(g,pid,x,y+2,16,false,1);}
function townRaceDraw(g,G,tx,vw,vh,yo,ts){const Q=townRaceGeo(),{rx,rw,lw,py}=Q,off=G.dist,low=!!S.meta.settings.lowfx,dn=Math.min(1,G.dist/5200);
 const gcol=gmMix('#5fc468','#2a5a58',dn),road=gmMix('#4a4f66','#262840',dn),dash=gmMix('#e8e8f0','#9aa0c8',dn);
 g.fillStyle=gcol;g.fillRect(0,0,vw,vh);
 if(gmImgOk('r_grass_d')){
  const gd=gmCacheCv('rc_gd_'+vw+'_'+rx+'_'+rw,vw,48,c=>{const im=gmImg('r_grass_d');c.imageSmoothingEnabled=true;for(let x=0;x<vw;x+=24){if(x+24<=rx-4||x>=rx+rw+4)c.drawImage(im,x,0,24,48);}});
  const gn=dn>.05&&gmImgOk('r_grass_n')?gmCacheCv('rc_gn_'+vw+'_'+rx+'_'+rw,vw,48,c=>{const im=gmImg('r_grass_n');c.imageSmoothingEnabled=true;for(let x=0;x<vw;x+=24){if(x+24<=rx-4||x>=rx+rw+4)c.drawImage(im,x,0,24,48);}}):null;
  const o48=Math.round(off%48);
  for(let y=-48+o48;y<vh+48;y+=48)g.drawImage(gd,0,y);
  if(gn){g.globalAlpha=dn;for(let y=-48+o48;y<vh+48;y+=48)g.drawImage(gn,0,y);g.globalAlpha=1;}
 }
 else{const o48=off%48;g.fillStyle='rgba(20,90,40,.16)';for(let i=-1;i<vh/24+2;i++){if(((i%2)+2)%2)g.fillRect(0,Math.round(i*24+o48),vw,24);}}
 // 길가 풍경: 나무 · 수풀 · 가로등
 for(let i=0;i<vh/22+2;i++){const y=((i*22+off)%(vh+44))-22,yy=Math.round(y);for(let j=0;j<2;j++){const x=j?rx+rw+10+((i*5)%9):rx-14-((i*7)%9),s=j,t=(i+j)%4;if(t===0)gmSpr(g,'bush',x,yy,.72);else if(t===1){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-5,yy+6,11,3);if(!gmDraw(g,dn>.5?'r_tree_n':'r_tree_d',x,yy,12,18,{center:true})){g.fillStyle='#1b1430';g.fillRect(x-6,yy-8,12,15);g.fillStyle=gmMix('#2f9e4f','#1e5a4a',dn);g.fillRect(x-5,yy-7,10,13);g.fillStyle=gmMix('#4fd070','#2f7a64',dn);g.fillRect(x-4,yy-7,5,4);g.fillStyle='#8a5a2a';g.fillRect(x-1,yy+6,2,3);}}
  else if(t===2){gmSpr(g,'flower',x,yy,1.2);}else if(i%3===0){const lx=s?rx+rw+4:rx-4;if(dn>.35){if(!gmDraw(g,'r_lamp_on',lx,yy-2,12,18,{center:true})){g.fillStyle='#1b1430';g.fillRect(lx-1,yy-9,3,14);g.fillStyle='#ffe27a';g.fillRect(lx-2,yy-11,5,3);}if(!low){g.fillStyle='rgba(255,226,122,.2)';g.beginPath();g.arc(lx,yy-9,9,0,6.283);g.fill();}}else{if(!gmDraw(g,'r_lamp_off',lx,yy-2,7,16,{center:true})){g.fillStyle='#1b1430';g.fillRect(lx-1,yy-9,3,14);g.fillStyle='#c9ccf0';g.fillRect(lx-2,yy-11,5,3);}}}}}
 // 길
 g.fillStyle='#1b1430';g.fillRect(rx-5,0,rw+10,vh);
 if(!gmTileY(g,'r_road',rx,0,rw,vh,off,false,undefined,false)){g.fillStyle=road;g.fillRect(rx,0,rw,vh);g.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<vh/6;i++)if(i%3===0)g.fillRect(rx,i*6,rw,2);}
 else if(dn>.1){g.fillStyle='rgba(12,14,36,'+(dn*.35).toFixed(2)+')';g.fillRect(rx,0,rw,vh);}
 if(!gmTileY(g,'r_curb',rx-5,0,5,vh,off,false,.78,false)){const cs=14;for(let i=-1;i<vh/cs+2;i++){const y=Math.round(i*cs+(off%(cs*2)));g.fillStyle=((i%2)+2)%2?'#ff4d6d':'#fff';g.fillRect(rx-5,y,5,cs);}}
 if(!gmTileY(g,'r_curb',rx+rw,0,5,vh,off,true,.78,false)){const cs=14;for(let i=-1;i<vh/cs+2;i++){const y=Math.round(i*cs+(off%(cs*2)));g.fillStyle=((i%2)+2)%2?'#ff4d6d':'#fff';g.fillRect(rx+rw,y,5,cs);}}
 g.fillStyle='rgba(255,255,255,.06)';g.fillRect(Math.round(rx+G.lane*lw+1),0,Math.round(lw-2),vh);
 for(let L=1;L<3;L++){const dx=Math.round(rx+L*lw)-1;if(!gmTileY(g,'r_dash',dx,0,2,vh,off,false,.68,false)){for(let i=-1;i<vh/20+2;i++){const y=Math.round(i*20+(off%20));g.fillStyle=dash;g.fillRect(dx,y,2,10);}}}
 // 체크포인트 현수막
 {const gy=Math.round(py-(G.nextCp-G.dist));if(gy>-30&&gy<vh+26){if(!gmDraw(g,'r_arch',rx-8,gy-22,rw+16,26)){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(rx-6,gy+4,rw+12,4);g.fillStyle='#1b1430';g.fillRect(rx-8,gy-22,5,26);g.fillRect(rx+rw+3,gy-22,5,26);g.fillRect(rx-8,gy-22,rw+16,12);g.fillStyle='#e8e8f0';g.fillRect(rx-7,gy-21,rw+14,10);for(let x=0;x<rw+14;x+=6)for(let yy=0;yy<2;yy++){g.fillStyle=((x/6+yy)|0)%2?'#1b1430':'#fff';g.fillRect(rx-7+x,gy-21+yy*5,6,5);}}tx('CHECK',vw/2,gy-15,7,'#ff4d6d');}}
 // 장애물
 G.obs.forEach(o=>{const y=Math.round(py-(o.d-G.dist)),x=Math.round(rx+(o.lane+.5)*lw);if(y<-28||y>vh+28)return;
  if(o.k==='cone'){if(!gmDraw(g,'r_cone',x,y,14,16,{center:true})){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x-6,y+6,13,3);g.fillStyle='#1b1430';g.fillRect(x-6,y-8,12,16);g.fillStyle='#ff7a2a';g.fillRect(x-5,y-7,10,14);g.fillStyle='#fff';g.fillRect(x-4,y-3,8,3);g.fillStyle='#1b1430';g.fillRect(x-7,y+5,14,3);}}
  else if(o.k==='oil'){if(!gmDraw(g,'r_oil',x,y,Math.round(lw*.74),18,{center:true})){g.fillStyle='#14101e';g.beginPath();g.ellipse(x,y,lw*.36,9,0,0,6.283);g.fill();g.fillStyle='#2a2145';g.beginPath();g.ellipse(x-2,y-1,lw*.26,6,0,0,6.283);g.fill();}g.save();g.strokeStyle=dn>.25?'rgba(140,220,255,.72)':'rgba(170,130,255,.55)';g.lineWidth=1.1;g.beginPath();g.ellipse(x,y,lw*.33,8,0,0,6.283);g.stroke();g.fillStyle='rgba(120,235,255,.35)';g.beginPath();g.ellipse(x-3,y-2,lw*.14,2.4,-.2,0,6.283);g.fill();g.restore();}
  else{const c=[['#3f93e0','#1f5aa0'],['#7bd36a','#3f8f3a'],['#e8a63a','#a06a12']][o.col%3];townRaceCar(g,x,y,c[0],c[1],false,0);}});
 // 밤 조명
 if(dn>.28){g.fillStyle='rgba(8,6,40,'+((dn-.28)*.5).toFixed(2)+')';g.fillRect(0,0,vw,vh);}
 // 밤에는 기름 웅덩이가 길에 묻혀서, 어두워진 다음에 밝은 테두리와 반짝이를 한 번 더 그려요
 if(dn>.18)for(const o of G.obs){if(o.k!=='oil'||o.hit)continue;const y=Math.round(py-(o.d-G.dist)),x=Math.round(rx+(o.lane+.5)*lw);if(y<-28||y>vh+28)continue;const q=.5+.5*Math.sin(ts/190+o.d0),a=Math.min(1,(dn-.18)*3);
  g.save();g.globalAlpha=a*(.75+.25*q);g.strokeStyle='#8ff0ff';g.lineWidth=2;g.beginPath();g.ellipse(x,y,lw*.37,9.5,0,0,6.283);g.stroke();g.globalAlpha=a*.28;g.fillStyle='#b48aff';g.beginPath();g.ellipse(x,y,lw*.33,8,0,0,6.283);g.fill();
  g.globalAlpha=a;g.fillStyle='#fff';for(let i=0;i<3;i++){const r=((ts/260+i*1.7+o.d0*.1)%3)<1.2?2:1,sx=Math.round(x+[-.2,.06,.22][i]*lw),sy=Math.round(y+[-3,4,-1][i]);g.fillRect(sx-r,sy,r*2+1,1);g.fillRect(sx,sy-r,1,r*2+1);}g.restore();}
 const cxp=Math.round(rx+(G.lx+.5)*lw);
 if(dn>.28&&!low){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,(dn-.28)*1.8);if(!gmDraw(g,'r_beam',cxp-44,py-118,88,110)){const bg=g.createLinearGradient(0,py-10,0,py-120);bg.addColorStop(0,'rgba(255,240,170,.3)');bg.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=bg;g.beginPath();g.moveTo(cxp-6,py-10);g.lineTo(cxp+6,py-10);g.lineTo(cxp+44,py-120);g.lineTo(cxp-44,py-120);g.fill();}g.restore();}
 // 아이템
 G.items.forEach(o=>{if(o.x)return;const y=py-(o.d-G.dist),x=rx+(o.lane+.5)*lw;if(y<-24||y>vh+20)return;
  if(o.k==='coin'){const w=Math.abs(Math.cos(ts/170+o.d*.05));g.save();g.translate(Math.round(x),Math.round(y));g.scale(Math.max(.3,w),1);gmSpr(g,'coin',0,0,1);g.restore();}else if(o.k==='shield'){gmDraw(g,'j_shield',x,y,15,15,{center:true});}else if(o.k==='heal'){g.fillStyle='rgba(255,122,180,.35)';g.beginPath();g.arc(x,y,9,0,6.283);g.fill();gmSpr(g,'heart',x,y,1.4);}
  else{const a=((ts/120)|0)%3;if(!gmDraw(g,'r_pad'+(a+1),x,y,Math.round(lw*.82),21,{center:true})){const pl=.5+.5*Math.sin(ts/120);g.fillStyle='rgba(255,210,63,'+(.25+.2*pl).toFixed(2)+')';g.fillRect(Math.round(x-lw*.42),Math.round(y-11),Math.round(lw*.84),22);g.fillStyle='#1b1430';g.fillRect(Math.round(x-lw*.34),Math.round(y-8),Math.round(lw*.68),16);}}});
 // 속도선
 if((G.speed>130||G.boost>0)&&!low){g.fillStyle='rgba(255,255,255,'+(G.boost>0?.22:.12)+')';for(let i=0;i<(G.boost>0?6:3);i++){const xx=rx+4+((i*37)%(rw-8)),yy=((ts*(G.boost>0?2.2:1.4)+i*53)%vh);g.fillRect(Math.round(xx),Math.round(yy),1,G.boost>0?18:12);}}
 // 내 차
 if(!G.hide){
 if(G.nmFx>0&&!low){const ni=G.nmFx>175?1:(G.nmFx>85?2:3);if(!gmDraw(g,'r_nm'+ni,G.nmX,py,ni===1?22:30,30,{center:true,alpha:Math.min(1,G.nmFx/85)})){const a=G.nmFx/260;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.strokeStyle='#ffd23f';g.lineWidth=2.5;g.beginPath();g.moveTo(G.nmX,py-16);g.lineTo(G.nmX,py+18);g.stroke();g.restore();}}
  if(G.nitroPopT>0&&!low){const pi=G.nitroPopT>430?1:(G.nitroPopT>210?2:3),sz=pi===1?34:(pi===2?46:54);if(!gmDraw(g,'r_npop'+pi,cxp,py,sz,sz,{center:true,alpha:Math.min(.9,G.nitroPopT/160)})){const k=1-G.nitroPopT/650;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=(1-k)*.9;g.strokeStyle='#38bdf8';g.lineWidth=2.4;g.beginPath();g.arc(cxp,py,12+k*26,0,6.283);g.stroke();g.restore();}}
  {const blink=G.inv>0&&G.boost<=0&&((ts/90)|0)%2,sp=G.spin>0?G.spin/280*6.283:0,tilt=(G.lane-G.lx)*.38;
  if(G.boost>0){const af=((ts/90)|0)%2;if(!gmDraw(g,'r_nitro_aura'+(af+1),cxp,py+4,36,42,{center:true})){g.save();g.globalCompositeOperation='lighter';const pulse=.55+.25*Math.sin(ts/55);const gr=g.createRadialGradient(cxp,py,2,cxp,py,26);gr.addColorStop(0,'rgba(255,255,210,'+(pulse*.95).toFixed(2)+')');gr.addColorStop(.45,'rgba(255,210,63,'+(pulse*.65).toFixed(2)+')');gr.addColorStop(1,'rgba(255,154,60,0)');g.fillStyle=gr;g.beginPath();g.arc(cxp,py,26,0,6.283);g.fill();g.restore();}}
  if(G.boost>0&&!low){const f=((ts/60)|0)%3;if(!gmDraw(g,'r_flame'+(f+1),cxp,py+20,16,20,{center:true})){g.fillStyle='#ff7a3c';g.fillRect(cxp-4,py+13,3,8+f*2);g.fillRect(cxp+1,py+13,3,8+f*2);g.fillStyle='#ffd23f';g.fillRect(cxp-3,py+13,1,6);g.fillRect(cxp+2,py+13,1,6);}}
  if(!blink){g.save();g.translate(cxp,py);g.rotate(sp+tilt);townRaceCar(g,0,0,G.boost>0?'#ffd23f':'#ff4d6d',G.boost>0?'#c9a01c':'#b02a4a',true,G.pid);g.restore();}if(G.shield){const pu=.5+.5*Math.sin(ts/150);if(!gmDraw(g,'j_shield_fx',cxp,py,32,32,{center:true,alpha:.62+.14*pu})){g.save();g.fillStyle='rgba(155,208,255,.22)';g.beginPath();g.arc(cxp,py,15,0,6.283);g.fill();g.strokeStyle='rgba(200,235,255,.85)';g.lineWidth=1;g.beginPath();g.arc(cxp,py,15,0,6.283);g.stroke();g.restore();}}if(G.shBlockT>0){const sk=G.shBlockT>180?'j_shield_block':'j_shield_break';gmDraw(g,sk,cxp,py,36,36,{center:true,alpha:Math.min(1,G.shBlockT/150)});}}
 }
  // 아래 계기판(달린 거리 · 부스트 세 칸 · 시속)과 ◀ ▶ · 부스트 단추 — 단추 그림은 r_nbtn_*
  if(!G.hide){const F=window.ARCFX,on=G.boost>0,full=(G.nitro||0)>=3&&!on,kmh=Math.round(G.speed*1.2),py2=vh-20;
   const pw=Math.min(vw-8,270),p0=Math.round((vw-pw)/2);if(F)F.plate(g,p0,py2,pw,17,on?'#ffd23f':'#7a68c8',{bg:'#160f32'});else gmBox(g,p0,py2,pw,17,'rgba(14,10,36,.88)','#4c408a',true);
   tx(Math.floor(G.dist/10)+'m',p0+7,py2+9,G.dist>=10000?9.5:11,'#fff','left',1);
   for(let ni=0;ni<3;ni++){const lit=on||ni<(G.nitro||0),nx=Math.round(vw/2-35+ni*15);g.fillStyle='#0d0822';g.fillRect(nx-1,py2+4,14,9);g.fillStyle=lit?(on||full)&&((ts/120|0)+ni)%2?'#fff6b0':'#ffd23f':'#2f2660';g.fillRect(nx,py2+5,12,7);if(lit){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(nx,py2+5,12,2);}}
   if(F){const nw=F.width(String(kmh),14),kx=p0+pw-8;tx('km/h',kx,py2+10,8,on?'#ffe27a':'#a9d6ff','right',1);F.txt(g,String(kmh),kx-24-nw/2,py2+8.5,14,on?'gold':'white',on&&!low?{rot:Math.sin(ts/60)*.03}:null);}else tx(kmh+' km/h',p0+pw-8,py2+9,10,on?'#ffd23f':'#bfe3ff','right',1);
   if(!G.spec&&(G.st==='ready'||G.st==='count'||G.st==='run')){const al=G._btnL>0,ar=G._btnR>0;
    if(F){F.btn(g,Q.lx,Q.by,Q.bw,Q.bh,{c:al?'gold':'blue',dir:3,dn:al});F.btn(g,Q.rxB,Q.by,Q.bw,Q.bh,{c:ar?'gold':'blue',dir:1,dn:ar});}
    else{gmBox(g,Q.lx,Q.by+(al?1:0),Q.bw,Q.bh,al?'rgba(255,210,63,.88)':'rgba(14,10,36,.74)',al?'#fff6b0':'#7ad7ff',true);tx('◀',Q.lx+Q.bw/2,Q.by+Q.bh/2,13,al?'#2b2140':'#fff');gmBox(g,Q.rxB,Q.by+(ar?1:0),Q.bw,Q.bh,ar?'rgba(255,210,63,.88)':'rgba(14,10,36,.74)',ar?'#fff6b0':'#7ad7ff',true);tx('▶',Q.rxB+Q.bw/2,Q.by+Q.bh/2,13,ar?'#2b2140':'#fff');}}
   const bx=Q.nbx+Q.nbw/2,by=Q.nby+Q.nbh/2,z=Math.min(1.36,(Q.nbw+6)/64);
   if(full){const gl=((ts/180)|0)%2,q=1+.035*Math.sin(ts/90);if(gl)gmDraw(g,'r_nbtn_glow',bx,by,64*z*q,25*z*q,{center:true});else gmDraw(g,'r_nbtn_ready',bx,by,58*z*q,20.7*z*q,{center:true});if(F)F.txt(g,'부스트!',bx+(gl?0:7),by-.5,13,'white');else tx('부스트!',bx+4,by,11,'#fff');}
   else if(on){gmDraw(g,'r_nbtn_active',bx+3,by,62*z,20.7*z,{center:true});if(F)F.txt(g,'돌진!',bx+4,by-.5,13,'gold');else tx('돌진!',bx+4,by,11,'#fff');
    const w=Math.min(1,G.boost/(G._bm||2400));g.fillStyle='#0d0822';g.fillRect(bx-26,by+13,54,5);g.fillStyle=w<.3?'#ff7a3c':'#5ce1e6';g.fillRect(bx-25,by+14,Math.round(52*w),3);}}
  if(window.ARCFX&&!G.spec)ARCFX.combo(g,G,8,yo+16,ts,{z:.9});}

return {
 townRaceGeo, townRaceInit, townRaceBoost, townRaceMove, townRaceSpectate, townRaceSpecEnd,
 townRaceUpdate, townRaceCar, townRaceDraw
};
};
