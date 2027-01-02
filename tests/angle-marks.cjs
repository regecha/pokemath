// 각도 문제 그림의 각 표시: 그림 좌표로 잰 각과 숫자·정답이 맞는지, 알려 준 각과 구하는 각에 모두 호가 있는지 봐요 (node tests/angle-marks.cjs)
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const box={console,Math,Map,Set,JSON,SKM:{'14n':{s:'4-2',u:2},'14r':{s:'4-2',u:4}},stripTags:s=>String(s).replace(/<[^>]+>/g,''),hashStr:()=>1};
vm.createContext(box);vm.runInContext(read('modules/top-math.js')+'\n'+read('modules/top-more-g4.js')+'\nglobalThis.TopMath=TopMath;',box);
const {TopMath}=box,N='ㄱㄴㄷㄹㅁ',deg=(p,o,q)=>{const a=[p[0]-o[0],p[1]-o[1]],b=[q[0]-o[0],q[1]-o[1]];return Math.acos(Math.min(1,(a[0]*b[0]+a[1]*b[1])/Math.hypot(...a)/Math.hypot(...b)))*180/Math.PI;};
const num=s=>s.match(/-?\d+(?:\.\d+)?/g).map(Number),seen={};
function look(q){ // 그림에서 꼭짓점 좌표와 호를 읽기
 const poly=[...q.pic.matchAll(/<path d="M([^"A]+)Z" fill="#/g)].map(m=>m[1].split('L').map(num)),P={};
 if(q.topId==='top4_joinedtri'){const [t,u]=poly;[P.ㄱ,P.ㄴ,P.ㄷ]=t;P.ㄹ=u[2];}else{const [t,u]=poly;[P.ㄱ,P.ㄴ,P.ㄷ,P.ㄹ]=t;P.ㅁ=u[2];}
 const arcs=[...q.pic.matchAll(/<path d="M([^"LZ]+)" fill="none" stroke="(#1c6fb8|#d6336c)"/g)].map(m=>{const [x0,y0,r,,,,,x1,y1]=num(m[1]);return {c:m[2],r,p:[[x0,y0],[x1,y1]]};});
 const at=(name,c)=>{const [a,o,b]=[...name].map(n=>P[n]),want=deg(a,o,b);return arcs.filter(k=>k.c===c&&k.p.every(z=>Math.abs(Math.hypot(z[0]-o[0],z[1]-o[1])-k.r)<.4)&&Math.abs(deg(k.p[0],o,k.p[1])-want)<1.5&&[a,b].every(v=>k.p.some(z=>deg(v,o,z)<1.2))).length;};
 return {P,arcs,at,ang:name=>deg(...[...name].map(n=>P[n]))};}
for(const id of ['top4_joinedtri','top4_paraiso'])for(let i=0;i<4000;i++){
 const q=TopMath.make(id,Math.random);assert(q,id);const g=look(q),a=parseInt(q.a),ask=q.q.match(/각 ([ㄱ-ㅎ]{3})의 크기는 몇 도/)[1],msg=q.q+' '+q.a;
 seen[id+ask]=(seen[id+ask]||0)+1;
 assert(Math.abs(g.ang(ask)-a)<.6,'그림의 각과 정답 '+msg);assert.equal(g.at(ask,'#d6336c'),1,'구하는 각의 호 '+msg);assert.equal((q.pic.match(/>\?<\/text>/g)||[]).length,1,msg);assert(a>=20,'너무 좁은 각 '+msg);
 const given=[...q.pic.matchAll(/>(\d+)°<\/text>/g)].map(m=>+m[1]);
 if(id==='top4_joinedtri'){const one=/ㄱㄴㄷ은 정삼각형/.test(q.q);assert.equal(given.length,one?1:2);assert(Math.abs(g.ang('ㄷㄱㄹ')-given[given.length-1])<.6);assert.equal(g.at('ㄷㄱㄹ','#1c6fb8'),1,msg);
  if(one)assert(Math.abs(g.ang('ㄴㄱㄷ')-60)<.6);else{assert(Math.abs(g.ang('ㄴㄱㄷ')-given[0])<.6);assert.equal(g.at('ㄴㄱㄷ','#1c6fb8'),1,msg);}
  assert.equal(/점선/.test(q.q),/stroke-dasharray/.test(q.pic),'점선 그림과 글 '+msg);if(ask==='ㄱㄴㄹ')assert(/변 ㄱㄴ과 변 ㄱㄹ의 길이가 같으므로/.test(q.e),msg);}
 else{const [,nm,v]=q.q.match(/각 ([ㄱ-ㅎ]{3})의 크기가 (\d+)°일 때/);assert.deepEqual(given,[+v]);assert(Math.abs(g.ang(nm)-v)<.6);assert.equal(g.at(nm,'#1c6fb8'),1,msg);assert(/길이가 같으므로 삼각형 ㄱㄴㅁ은 이등변삼각형/.test(q.e),msg);}
 assert.equal(g.arcs.length,given.length+1,msg);
 for(const m of q.e.matchAll(/([\d°() −+÷]+) = (\d+)°/g)){const v=Function('return '+m[1].replace(/°/g,'').replace(/−/g,'-').replace(/÷/g,'/'))();assert.equal(v,+m[2],q.e);}
 assert(q.e.includes(a+'°')&&q.ch.filter(c=>c===q.a).length===1&&new Set(q.ch).size===4&&q.pic.length<=6000,msg);
}
assert.equal(Object.keys(seen).length,5); // 다섯 가지 물음이 모두 나옴
console.log('PASS angle-marks: measured angles, arcs on given and asked angles, wording, working',seen);
