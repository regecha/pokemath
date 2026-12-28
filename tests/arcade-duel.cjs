const assert=require('node:assert/strict');
global.window={};require('../modules/arcade-duel.js');
const d=window.ARCDUEL,{A}=d;
const noop=()=>{};
let vs=null;
d.link({vw:()=>390,vh:()=>300,yo:()=>20,touch:()=>false,s:()=>1,held:()=>({}),mon:()=>true,foePid:()=>7,foeOut:()=>false,vs:()=>vs,sendNow:noop,hitSnd:noop,finish:noop,tone:noop,pop:noop,burst:noop,ring:noop,note:noop,over:g=>g.st='over'});
const init=()=>{const g={st:'run',pid:1,score:0};d.init(g);g.ph='fight';g.ai.n=1e6;g.ai.seen=1;return g};
let g=init();const step=t=>d.update(g,t),key=code=>d.key(g,{code}),up=code=>d.keyup(g,{code});
key('KeyD');step(319);assert.equal(g.me.act,A.guard);step(1);assert.equal(g.me.act,0);
step(1500);assert.equal(g.me.act,0);up('KeyD');key('KeyD');assert.equal(g.me.act,A.guard);
up('KeyD');step(699);key('KeyD');assert.equal(g.me.act,0);up('KeyD');step(2);key('KeyD');assert.equal(g.me.act,A.guard);
g=init();const btn=d.geo().B.g;d.down(g,btn.x+3,btn.y+3,1);step(1100);assert.equal(g.me.act,0);d.up(g,1);d.down(g,btn.x+3,btn.y+3,2);assert.equal(g.me.act,A.guard);
function incoming(ms,code='KeyD'){
 g=init();g.foe.x=g.me.x+32;g.foe.act=A.quick;g.foe.t=ms;key(code);step(160-ms)
}
incoming(85);assert.equal(g.just,1);assert.equal(g.me.act,0);assert.equal(g.foe.act,A.stun);assert(d.act(g,'q'));step(75);step(150);assert.equal(g.res,1);
incoming(0);assert.equal(g.me.gp,3);assert.equal(g.me.act,A.guard);
g=init();g.me.x=17;g.foe.x=46;g.foe.act=A.quick;g.foe.t=136;key('KeyQ');step(16);assert.equal(g.res,-1);
g=init();g.me.x=17;g.foe.x=46;g.foe.act=A.quick;g.foe.t=86;key('KeyQ');step(100);assert.equal(g.ph,'fight');
for(let [code,m] of [['KeyA',d.Q],['KeyS',d.S]])for(let miss of [0,1]){
 g=init();g.foe.x=g.me.x+m.r+m.lunge+(miss?1:-1);key(code);step(m.su-1);assert.equal(g.ph,'fight');step(3);assert.equal(g.ph,miss?'fight':'ko');
}
g=init();g.vs=true;vs={gh:[(d.W-g.me.x-32)*10,A.quick,0,10,7,0,4,7]};step(90);key('KeyD');step(60);assert.equal(g.net.bt,2);assert.equal(g.net.bl,7);assert.equal(d.pack(g).length,8);
console.log('PASS guard, cooldown, hold, touch, parry, counter, guard loss, dodge, early hit, quick/strong reach, vs packet');
