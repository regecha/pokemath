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
const fish=window.TownModules.fish({
 TW:view,gmYo:()=>35,gmFishLoad:noop,gmPetLoad:noop,gmTone:noop,gmHype:noop,
 gmPop:noop,gmRing:noop,gmFxSpr:noop,gmBurst:noop
});
assert.equal(fish.FS_T.length,pack.filter(row=>row[2].includes(2)).length);
assert(fish.FS_T.every(f=>MON[f.id].types.includes(2)&&Number.isFinite(f.pts+f.cm[0]+f.spd)));
function cast(bait=0,roll=.5,recent=[],tierRoll=roll){
 const game={st:'run',kind:'fish',rng:()=>.5,score:0,rt:15000};
 fish.townFishInit(game);
 game.recent=recent;
 let first=true;
 game.rng=()=>{if(first){first=false;return tierRoll;}return roll;};
 game.bait=bait;
 game.castP=game.target;
 fish.townFishPress(game);
 assert.equal(game.castQ,2);
 fish.townFishUpdate(game,220);
 assert.equal(game.phase,'wait');
 return game;
}

// Exercise every species without bait, with independent tier and species rolls.
for(const [tier,tierRoll] of [.07,.28,.60,.89].entries()){
 const pool=fish.FS_T.filter(f=>f.r===tier);
 assert(pool.length>4);
 for(const [i,f] of pool.entries()){
  const roll=(i+.5)/pool.length;
  assert.equal(cast(0,roll,[],tierRoll).fish.id,f.id);
  assert.notEqual(cast(0,roll,[f.id],tierRoll).fish.id,f.id);
 }
}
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
 assert.equal(g.caught,1);
 fish.townFishUpdate(g,901);
 assert.equal(g.phase,'cast');
 assert.equal(g.hold,0);
 console.log(hz,'Hz',Math.round(g.reelTime),'ms',g.score,'points');
 view.vw=460;view.vh=222;
}
