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
g=init();g.me.x=17;g.foe.x=46;g.foe.act=A.quick;g.foe.t=136;g.lv=3;key('KeyQ');step(16);assert.equal(g.res,-1);
g=init();g.me.x=17;g.foe.x=46;g.foe.act=A.quick;g.foe.t=86;g.lv=3;key('KeyQ');step(100);assert.equal(g.ph,'fight');
for(let [code,m] of [['KeyA',d.Q],['KeyS',d.S]])for(let miss of [0,1]){
 g=init();g.lv=2;g.foe.x=g.me.x+m.r+m.lunge+(miss?1:-1);key(code);step(m.su-1);assert.equal(g.ph,'fight');step(3);assert.equal(g.ph,miss?'fight':'ko');
}
g=init();g.vs=true;vs={gh:[(d.W-g.me.x-32)*10,A.quick,0,10,7,0,4,7]};step(90);key('KeyD');step(60);assert.equal(g.net.bt,2);assert.equal(g.net.bl,7);assert.equal(d.pack(g).length,8);
// 단추는 하나씩 열리고, 친구와 할 때는 처음부터 모두 열려 있어요
for(const [lv,open] of [[0,''],[1,''],[2,'s'],[3,'s,db'],[4,'s,db,df']]){const got=[];for(const k of ['s','db','df']){g=init();g.lv=lv;if(d.act(g,k))got.push(k);}assert.equal(got.join(),open);}
for(const k of ['s','db','df']){g=init();g.vs=true;vs=null;assert.equal(d.act(g,k),true);}
{g=init();const b=d.geo().B.s;d.down(g,b.x+b.w/2,b.y+b.h/2,1);assert.equal(g.me.act,A.guard);g=init();g.lv=2;d.down(g,b.x+b.w/2,b.y+b.h/2,1);assert.equal(g.me.act,A.strong);}
// 강한 공격을 세 번 이어서 하면 상대가 딱 막고 되받아쳐요. 사이에 방어를 섞으면 알아채지 못해요
const rnd=Math.random;Math.random=()=>.5;
function thrice(mix){g=init();g.lv=5;g.ai.n=1e6;g.foe.x=W2(g,90);for(let i=0;i<3&&g.ph==='fight';i++){g.foe.x=W2(g,i===2?70:90);if(mix&&i===2){d.act(g,'g');step(760);}d.act(g,'s');if(i<2)step(1100);}for(let i=0;i<120&&g.ph==='fight';i++)step(16);return g;}
function W2(g,n){return g.me.x+n;}
g=thrice(0);assert.equal(g.res,-1);assert.equal(g._last,'q');
g=thrice(1);assert.notEqual(g.ai.read,1);
Math.random=rnd;
console.log('PASS buttons open one by one, habit counter, guard, cooldown, hold, touch, parry, counter, guard loss, dodge, early hit, quick/strong reach, vs packet');
