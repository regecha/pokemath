const assert=require('node:assert/strict');
global.window={TownModules:{}};
global.S={meta:{settings:{lowfx:true}}};
const pack=require('node:vm').runInNewContext(
 require('node:fs').readFileSync(require.resolve('../data/pokemon-pack.js'),'utf8')+';PACK_RAW'
);
global.MON_IDS=pack.map(row=>row[0]);
global.MON=Object.fromEntries(pack.map(([id,name,types,,,rar,,atk,hp,,,ht])=>[id,{id,name,types,rar,atk,hp,ht}]));
require('../modules/town/fish.js');

const noop=()=>{};
const view={vw:460,vh:222};
const notes=[];let noteResult=1;
const fish=window.TownModules.fish({
 TW:view,gmYo:()=>35,gmFishLoad:noop,gmPetLoad:noop,gmTone:noop,gmHype:noop,
 gmPop:noop,gmRing:noop,gmFxSpr:noop,gmBurst:noop,
 gmFishNote:(id,cm)=>{notes.push([id,cm]);return noteResult;}
});
assert.equal(fish.FS_T.length,pack.filter(row=>row[2].includes(2)).length);
assert(fish.FS_T.every(f=>MON[f.id].types.includes(2)&&Number.isFinite(f.pts+f.cm[0]+f.spd)));
function cast(bait=0,roll=.5,recent=[],tierRoll=roll,caught=2){
 const game={st:'run',kind:'fish',rng:()=>.5,score:0,rt:15000};
 fish.townFishInit(game);
 game.recent=recent;
 game.caught=caught;
 let first=true;
 game.rng=()=>{if(first){first=false;return tierRoll;}return roll;};
 game.bait=bait;
 game.castP=game.target;
 fish.townFishPress(game);
 assert.equal(game.castQ,2);
 assert.equal(game.score,0); // 황금 던지기 점수는 낚았을 때만
 fish.townFishUpdate(game,220);
 assert.equal(game.phase,'wait');
 return game;
}

// Exercise every species without bait, with independent tier and species rolls.
for(const [tier,tierRoll] of [.1,.37,.72,.95].entries()){
 const pool=fish.FS_T.filter(f=>f.r===tier);
 assert(pool.length>4);
 for(const [i,f] of pool.entries()){
  const roll=(i+.5)/pool.length;
  assert.equal(cast(0,roll,[],tierRoll).fish.id,f.id);
  assert.notEqual(cast(0,roll,[f.id],tierRoll).fish.id,f.id);
 }
}
// 첫 마리는 일반, 둘째 마리는 고급까지만 나와요. 떡밥을 쓰면 첫 마리도 전설이에요.
for(const tierRoll of [.1,.37,.72,.95]){
 assert.equal(cast(0,.5,[],tierRoll,0).fish.r,0);
 assert(cast(0,.5,[],tierRoll,1).fish.r<=1);
}
assert.equal(cast(1,.5,[],.1,0).fish.r,3);
const legends=fish.FS_T.filter(f=>f.r===3);
for(const [i,f] of legends.entries()){
 const roll=(i+.5)/legends.length;
 assert.equal(cast(1,roll).fish.id,f.id);
 assert.notEqual(cast(1,roll,[f.id]).fish.id,f.id);
}
for(const id of [382,490])assert(legends.some(f=>f.id===id));
console.log(fish.FS_T.length,legends.map(f=>f.n));
const early=cast();
fish.townFishPress(early);
assert.equal(early.phase,'cast');
assert.notEqual(early.target,.82);
assert(!early.msg.tip);
// 두 번 잇달아 너무 빨리 누르면 언제 누르는지 알려 줘요.
early.castP=early.target;fish.townFishPress(early);fish.townFishUpdate(early,220);fish.townFishPress(early);
assert.equal(early.msg.txt,'공이 쏙 들어가면 눌러요');
// 5초 동안 안 누르면 손가락이 나오고, 누르면 사라져요.
const idle=cast();fish.townFishPress(idle);assert.equal(idle.phase,'cast');
for(let t=0;t<4900;t+=20)fish.townFishUpdate(idle,20);assert.equal(fish.townFishHelp(idle),'');
for(let t=0;t<200;t+=20)fish.townFishUpdate(idle,20);assert.equal(fish.townFishHelp(idle),'cast');
fish.townFishPress(idle);assert.equal(fish.townFishHelp(idle),'');
const late=cast(1);
fish.townFishUpdate(late,late.waitT);
fish.townFishUpdate(late,1151);
assert.equal(late.phase,'cast');
assert.equal(late.bait,1);
const buffered=cast();
fish.townFishUpdate(buffered,buffered.waitT-50);
fish.townFishPress(buffered);
assert.equal(buffered.phase,'reel');
assert.equal(buffered.prog,28);

// 초록 칸을 벗어나도 0.25초는 봐주고, 그 뒤로 1초에 18+등급×3씩 줄어요.
function reeling(tierRoll=.1,bait=0){
 const g=cast(bait,.5,[],tierRoll);
 fish.townFishUpdate(g,g.waitT);g.biteT=700;fish.townFishPress(g);assert.equal(g.phase,'reel');return g;
}
const hold=(g,ms,inside)=>{for(let t=0;t<ms;t+=10){g.fPos=g.fTgt=inside?g.zPos+g.zw/2:g.zPos+g.zw+.2;g.fWait=1e6;g.pull=g.fVel=g.warning=0;g.zVel=0;g.hold=0;g.zPos=.3;fish.townFishUpdate(g,10);}};
for(const [tier,tierRoll] of [.1,.37,.72,.95].entries()){
 const g=reeling(tierRoll);assert.equal(g.fish.r,tier);g.prog=60;
 hold(g,250);assert.equal(g.prog,60);
 hold(g,1000);assert(Math.abs(60-g.prog-(18+tier*3))<.5,`tier ${tier}: ${60-g.prog}`);
}
// 5초가 지나면 지치고, 아무리 오래 끌어도 45%까지만 느려져요.
const pull=reelTime=>{const g=reeling(.95);g.prog=50;g.reelTime=reelTime;g.fPos=.1;g.fTgt=.9;g.pull=g.fVel=.5;g.fWait=1e6;g.warning=0;fish.townFishUpdate(g,20);return g.fPos-.1;};
const fresh=pull(1000);
assert(Math.abs(pull(7000)/fresh-.7)<.02);
assert(Math.abs(pull(30000)/fresh-.45)<.02);
// 떡밥으로 부른 전설은 60%에서 시작하고 초록 칸이 0.10 넓어요.
const lured=reeling(.5,1);
assert.equal(lured.fish.r,3);assert.equal(lured.prog,60);assert(Math.abs(lured.zw-lured.fish.zw-.1)<1e-9);
assert.equal(reeling(.95).zw,reeling(.95).fish.zw);
// 시간이 끝나면 당기던 한 마리까지만 끝낼 수 있고, 덤 시간은 없어요.
const last=reeling(.95);last.prog=97;last.rt=60000;
assert.equal(fish.townFishLast(last,60000),true);
hold(last,800,true);assert.equal(last.phase,'catch');assert.equal(last.catchInfo.tBon,0);assert(last.rt>=60000);
assert.equal(fish.townFishLast(last,60000),true);
fish.townFishUpdate(last,901);assert.equal(last.phase,'cast');assert.equal(fish.townFishLast(last,60000),false);
assert.equal(fish.townFishLast(cast(),60000),false);
const endless=reeling(.95);endless.rt=60000;fish.townFishLast(endless,60000);endless.rt=80000;
assert.equal(fish.townFishLast(endless,60000),false);
// 처음 낚으면 수첩에 새로 적히고, 이미 낚은 것은 새로 세지 않아요.
notes.length=0;const noted=reeling();noted.prog=99;hold(noted,300,true);
assert.deepEqual(notes,[[noted.fish.id,noted.catchInfo.cm]]);assert.equal(noted.catchInfo.note,1);assert.equal(noted.fresh,1);
noteResult=0;const again=reeling();again.prog=99;hold(again,300,true);assert.equal(again.fresh,0);noteResult=1;

for(const hz of [30,60,120]){
 const g=cast(1);
 assert.equal(g.fish.r,3);
 fish.townFishUpdate(g,g.waitT);
 fish.townFishPress(g);
 let warned=false;
 for(let frame=0;frame<8*hz&&g.phase==='reel';frame++){
  if(frame===hz/2){view.vw=165;view.vh=330;}
  if(g.fPos>g.zPos+g.zw/2+g.zVel*.04)fish.townFishPress(g);
  else fish.townFishRelease(g);
  fish.townFishUpdate(g,1000/hz);
  warned||=g.warning>0;
  assert(g.lineX>0&&g.lineX<view.vw);
  assert(g.zPos>=0&&g.zPos<=1-g.zw);
 }
 assert(warned);
 assert.equal(g.phase,'catch');
 assert(g.catchInfo.precise);
 assert.equal(g.score,30+Math.round(g.fish.pts*1.15));
 assert.equal(g.rt,11000);
 assert.equal(g.bait,0);
 assert.equal(g.caught,3);
 assert.equal(g.catchInfo.gold,15);
 fish.townFishUpdate(g,901);
 assert.equal(g.phase,'cast');
 assert.equal(g.hold,0);
 console.log(hz,'Hz',Math.round(g.reelTime),'ms',g.score,'points');
 view.vw=460;view.vh=222;
}
