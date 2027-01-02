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

// ---- 나머지 20가지: 게임의 수학 부분을 그대로 불러와 그림 속 호를 재요 ----
// 알려 준 각은 파란 호(90°는 직각 표시), 구하는 각은 분홍 호. 호의 크기 = 적힌 각·정답, 호의 양 끝은 그림의 변 위
const html=read('index.html'),main=[...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(b=>b.includes("sk('14g'"));
const game={console,document:{getElementById:()=>null,addEventListener(){},querySelector:()=>null,createElement:()=>({style:{}}),head:{appendChild(){}}},S:{meta:{gs:'6-2'}},localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0};game.window=game;vm.createContext(game);vm.runInContext('globalThis.__M=Math',game);vm.runInContext('const Math=globalThis.__M;',game); // vm 안에서 Math를 빨리 찾게 (시험 시간이 몇 분에서 몇십 초로)
for(const m of html.slice(0,html.indexOf(main)).matchAll(/<script[^>]*src="((?:data\/math|modules\/(?:g\d-math|top-)|modules\/choice-mix)[^"?]*)/g))vm.runInContext(read(m[1]),game,{filename:m[1]});
vm.runInContext(html.match(/^function hasJong\(.*$/m)[0]+'\n'+html.match(/^function josa\(.*$/m)[0],game); // 조사 붙이기
vm.runInContext(main+'\n;globalThis.__game={SK,makeQ,TopMath};',game,{filename:'index.html'});
const G=game.__game,make=id=>/^top/.test(id)?G.TopMath.make(id,Math.random):G.makeQ(G.SK.find(s=>s.id===id),Math.random);
const attr=(t,k)=>(t.match(new RegExp(' '+k+'="([^"]*)"'))||[])[1],hyp=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const off=(p,[a,b])=>{const l=hyp(a,b)**2,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/l)):0;return hyp(p,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);};
function parse(pic){const arcs=[],segs=[],chain=p=>{for(let i=1;i<p.length;i++)segs.push([p[i-1],p[i]]);};
 for(const [t,tag] of pic.matchAll(/<(line|polygon|polyline|path)\b[^>]*>/g)){const c=attr(t,'stroke'),d=attr(t,'d')||'';if(attr(t,'fill')==='#fbcfdf')continue;
  const pts=()=>{const n=num(attr(t,'points'));return n.filter((_,i)=>i%2===0).map((x,i)=>[x,n[2*i+1]]);};
  if(tag==='line')segs.push([[+attr(t,'x1'),+attr(t,'y1')],[+attr(t,'x2'),+attr(t,'y2')]]);
  else if(tag==='polygon'){const p=pts();chain([...p,p[0]]);}
  else if(tag==='polyline'){if(c==='#1c6fb8'){const p=pts();arcs.push({c:'given',a:deg(p[0],p[1],p[2]),O:[p[0][0]+p[2][0]-p[1][0],p[0][1]+p[2][1]-p[1][1]],e:[p[0],p[2]]});}}
  else if(/^M[^LHVZ]*A/.test(d)&&!/Z/.test(d)){const [x0,y0,r,,,,sw,x1,y1]=num(d),p=[x0,y0],q=[x1,y1],l=hyp(p,q),h=Math.sqrt(Math.max(0,r*r-l*l/4)),k=sw?1:-1;
   arcs.push({c:{'#1c6fb8':'given','#1c5f9e':'given','#d6336c':'ask'}[c],a:2*Math.asin(Math.min(1,l/2/r))*180/Math.PI,O:[(x0+x1)/2-k*(y1-y0)/l*h,(y0+y1)/2+k*(x1-x0)/l*h],r,e:[p,q]});}
  else if(!/A/.test(d)){let x=0,y=0,s0;for(const [,k,v] of d.matchAll(/([MLHVhlZz])([^MLHVhlZz]*)/g)){const n=(v.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number),to=(a,b)=>{segs.push([[x,y],[a,b]]);x=a;y=b;};if(k==='M')[x,y]=s0=n;else if(k==='L')to(n[0],n[1]);else if(k==='l')to(x+n[0],y+n[1]);else if(k==='H')to(n[0],y);else if(k==='h')to(x+n[0],y);else if(k==='V')to(x,n[0]);else to(...s0);}}}
 return {arcs,segs,texts:[...pic.matchAll(/<text x="([^"]+)" y="([^"]+)"[^>]*>([^<]*)<\/text>/g)].map(m=>({x:+m[1],y:+m[2],t:m[3]}))};}
const none=['7v','14m','top4_acutecount'],count={};
for(const id of ['14g','dp41a','top4_foldangle','top4_acutecount','14j','top4_clockangle','4x05','7c','14k','7l','4x07','dp42a','top4_isoext','14r','7u','14n','7v','14m','15h','top5_foldrect'])for(let i=0;i<600;i++){
 const q=make(id);if(!q||id==='14r'&&/cm/.test(q.a))continue;count[id]=(count[id]||0)+1;
 const g=parse(q.pic),msg=id+' '+q.q+' '+q.a,ask=g.arcs.filter(a=>a.c==='ask'),given=g.arcs.filter(a=>a.c==='given').map(a=>a.a).sort((a,b)=>a-b),nums=g.texts.filter(t=>/^\d+°$/.test(t.t)).map(t=>parseInt(t.t)).sort((a,b)=>a-b);
 assert(g.arcs.every(a=>a.c),'모르는 색의 호 '+msg);assert.equal(given.length,nums.length,msg);given.forEach((v,k)=>assert(Math.abs(v-nums[k])<3,'파란 호와 적힌 각 '+msg));
 if(none.includes(id)){assert(!ask.length&&!/>\?</.test(q.pic),'묻는 각이 하나가 아닌 문제 '+msg);}
 else{assert(ask.length>=1,'구하는 각의 호 '+msg);ask.forEach(a=>assert(Math.abs(a.a-parseInt(q.a))<3,'분홍 호와 정답 '+msg));}
 if(id==='14g'){const [b,r]=g.segs.slice(-2);assert(off(ask[0].e[0],b)<1&&off(ask[0].e[1],r)<1||off(ask[0].e[0],r)<1&&off(ask[0].e[1],b)<1,'검은 변에서 빨간 변까지 '+msg);}
 else if(!/^(14j|top4_clockangle)$/.test(id))for(const a of g.arcs)for(const e of a.e)assert(Math.min(...g.segs.map(s=>off(e,s)))<1.3,'호의 끝이 변 위에 '+msg);
 if(/^7[uc]$|^14[kn]$|^7l$|^4x07$|^4x05$/.test(id))assert.equal(g.texts.filter(t=>t.t==='?').length,ask.length,msg);
 if(id==='4x05')assert(!/polyline/.test(q.pic)&&!/°<\/text>/.test(q.pic),'90°여도 답이 드러나지 않게 '+msg);
 if(id==='top5_foldrect'){const s=g.texts.find(t=>t.t==='ㅅ');if(s)assert(Math.min(...g.segs.map(z=>off([s.x,s.y-5],z)))>8,'ㅅ이 종이의 변과 떨어져 있음 '+msg);}
 if(!/^14[gj]$/.test(id))assert(q.pic.length<=6000,'오답 노트에 그림이 남는 길이 '+msg);
}
// 수선 긋기(4y204): 세 직선의 색·굵기·길이가 같고, 정답 직선만 기준선에 수직
for(let i=0;i<300;i++){const q=make('4y204'),L=[...q.pic.matchAll(/<line\b[^>]*>/g)].map(m=>m[0]).slice(1),w=t=>['x1','y1','x2','y2'].map(k=>+attr(t,k));
 assert.equal(L.length,3);assert.equal(new Set(L.map(t=>attr(t,'stroke')+'|'+attr(t,'stroke-width')+'|'+attr(t,'stroke-dasharray'))).size,1,'색이나 굵기로 답이 드러남 '+q.pic);
 const len=L.map(t=>{const [a,b,c,d]=w(t);return Math.hypot(c-a,d-b);});assert(Math.max(...len)-Math.min(...len)<.2);
 L.forEach((t,k)=>{const [a,,c]=w(t);assert.equal(Math.abs(a-c)<.2,'가나다'[k]+' 직선'===q.a,q.a);});}
assert(!/두 변이 만드는 두 각/.test(read('modules/top-more-g4.js')));
// 평행사변형의 이웃한 두 각(top4_paraangle): ㉠과 ㉡ 가운데 구하는 각만 분홍, 다른 각은 파랑
const two={};for(let i=0;i<600;i++){const q=make('top4_paraangle'),g=parse(q.pic),want=q.q.match(/([㉠㉡])은 몇 도일까요/)[1],other=want==='㉠'?'㉡':'㉠',col=t=>q.pic.match(new RegExp('fill="(#[0-9a-f]{6})"[^>]*>'+t+'</text>'))[1],msg=q.q+' '+q.a;two[want]=(two[want]||0)+1;
 assert.equal(g.arcs.length,2);const ask=g.arcs.find(a=>a.c==='ask'),giv=g.arcs.find(a=>a.c==='given');assert(ask&&giv,msg);assert(Math.abs(ask.a-parseInt(q.a))<2&&Math.abs(giv.a-180+parseInt(q.a))<2,'분홍 호와 정답 '+msg);assert.equal(col(want),'#b0204c',msg);assert.equal(col(other),'#1c5f9e',msg);}
assert(two['㉠']>150&&two['㉡']>150);
// 평행사변형의 변의 길이(14r): 그림의 변은 쓰인 길이대로, 길이를 쓴 두 변과 구하는 변에만 점선
let cm=0;for(let i=0;i<2400;i++){const q=make('14r');if(!/cm/.test(q.a))continue;cm++;const P=q.pic.match(/points="([^"]+)"/)[1].split(' ').map(p=>p.split(',').map(Number)),d=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]),T=[...q.pic.matchAll(/<text x="([^"]+)" y="([^"]+)"[^>]*>([^<]*)<\/text>/g)].map(m=>({x:+m[1],y:+m[2]-5,t:m[3]})),msg=q.q+' '+q.a;
 const near=(t,a,b)=>Math.hypot(t.x-(P[a][0]+P[b][0])/2,t.y-(P[a][1]+P[b][1])/2),side=t=>[[0,1],[1,2],[2,3],[3,0]].sort((a,b)=>near(t,...a)-near(t,...b))[0].join(''),L=Object.fromEntries(T.filter(t=>/ cm$/.test(t.t)).map(t=>[side(t),parseInt(t.t)])),ask=T.filter(t=>t.t==='?');
 assert.deepEqual(Object.keys(L).sort(),['01','30'],msg);assert.equal(ask.length,1,msg);assert.equal(side(ask[0]),/변 ㄹㄷ/.test(q.q)?'23':'12',msg);assert.equal(parseInt(q.a),/변 ㄹㄷ/.test(q.q)?L['01']:L['30'],msg);
 assert(Math.abs(d(0,1)/L['01']/(d(0,3)/L['30'])-1)<.01,'변의 길이와 쓰인 길이의 비 '+msg);assert(Math.min(d(0,1),d(0,3))>35,msg);assert(new Set(q.pic.match(/stroke="#4a8cc9"|stroke="#e05a88"/g)).size===2,msg);}
assert(cm>500);
// 길이가 나오는 그림: 쓰인 길이마다 양 끝을 잇는 점선이 있고, 실제 비율로 그린 그림은 점선의 길이가 쓰인 수와 맞음
// [점선의 수, 비율을 맞춰 보는 점선(all=모두, 숫자=앞에서 몇 개)]
const LEN={'21g':[[2,3],'all'],'14l':[[3],'all'],'7t':[[3],0],'dp42b':[[2],'all'],'9d':[[2],0],'9e':[[2],0],'9f':[[1,2],'all'],'9g':[[1,2],'all'],'9i':[[2,3],'all'],'9m':[[1,2],'all'],'15d':[[5],'all'],'15e':[[5],'all'],'dp51c':[[3],'all'],'5zHeight':[[1],0],'15g':[[3],'all'],'15n':[[3],2],'5y213':[[3],2],'5y214':[[3],2],'15z':[[3],2],'16a':[[3],'all'],'dp61c':[[2],'all'],'16i':[[2],'all'],'26ab':[[1],0],'dp62a':[[1],0],
 top3_rectcut:[[2],'all'],top4_overlaprect:[[3,4],'all'],top4_stairs:[[5],'all'],top5_roadfield:[[2],'all'],top5_heightchange:[[2],'all'],top5_trapdiag:[[2],'all'],top5_pointsym:[[2,3],'all'],top5_halfshape:[[4],'all'],top5_ribbonbox:[[3],2],top6_levelwater:[[4],0],top6_prismnet:[[1],0],top6_cornercut:[[3],2],top6_stonewater:[[2],'all'],top6_glueface:[[3],2],top6_proprect:[[2],'all'],top6_semicircle:[[0,1],0],top6_track:[[1],0],top6_spinfront:[[0,2],'all']};
const lens={};for(const [id,[want,scale]] of Object.entries(LEN))for(let i=0;i<250;i++){const q=make(id);if(!q)continue;lens[id]=(lens[id]||0)+1;const msg=id+' '+q.q+' '+q.a;
 const M=[...q.pic.matchAll(/((?:<path d="[^"]+" fill="none" stroke="#[0-9a-f]{6}" stroke-width="1.6" stroke-dasharray="3.5 2.5"\/>){1,2})<text [^>]*fill="(#[0-9a-f]{6})">([^<]*)<\/text>/g)].map(m=>{const n=num([...m[1].matchAll(/ d="([^"]+)"/g)].map(x=>x[1]).join(' '));return{l:Math.hypot(n[0]-n[n.length-2],n[1]-n[n.length-1]),c:m[2],t:m[3]};});
 assert(want.includes(M.length),'점선의 수 '+M.length+' '+msg);assert.equal((q.pic.match(/stroke-dasharray="3.5 2.5"/g)||[]).length>=M.length,true);assert(!/NaN|undefined/.test(q.pic),msg);assert(q.pic.length<=6000,msg);
 M.forEach(m=>{assert(m.l>8,msg);assert.equal(/[?□]/.test(m.t),m.c==='#b0204c','구하는 길이만 분홍 '+m.t+' '+msg);});
 const V=(scale==='all'?M:M.slice(0,scale)).map(m=>m.l/(/[?□]/.test(m.t)?+(q.a.match(/[\d.]+/)[0]):+m.t.match(/[\d.]+/)[0]));
 if(V.length>1)assert(Math.max(...V)/Math.min(...V)<1.02,'그림의 길이와 쓰인 길이의 비 '+V.map(v=>v.toFixed(2))+' '+msg);
 // 직육면체: 비스듬한 세로도 늘 같은 비율(약 0.7배)로 줄여 그림
 if(/^(15n|15z|top5_ribbonbox)$/.test(id)){const z=M[2].l/+M[2].t.match(/[\d.]+/)[0]/V[0];assert(Math.abs(z-.685)<.02,'세로의 비 '+z+' '+msg);}}
assert.equal(Object.keys(lens).length,42);assert(Object.values(lens).every(n=>n>40),JSON.stringify(lens));
// 평행사변형·삼각형·사다리꼴(9f 9g 9i 9m): 밑변·윗변·높이를 쓰인 수의 비 그대로 그림. 높이 선은 꼭짓점에서 밑변까지
const pts=d=>{const n=num(d);return n.filter((_,i)=>i%2===0).map((x,i)=>[x,n[2*i+1]]);},shape={};
for(const id of ['9f','9g','9i','9m'])for(let i=0;i<600;i++){const q=make(id);if(!q)continue;shape[id]=(shape[id]||0)+1;const msg=id+' '+q.q+' '+q.a,P=pts(q.pic.match(/<path d="(M[^"]+)Z" fill="#fff4d6"/)[1]),n=q.q.match(/\d+/g).map(Number),[b,h,t]=id==='9i'?[n[1],n[2],n[0]]:id==='9m'?[n[1],+q.a]:[n[0],n[1],/평행/.test(q.q)?n[0]:0];
 const y0=Math.max(...P.map(p=>p[1])),y1=Math.min(...P.map(p=>p[1])),low=P.filter(p=>p[1]===y0).map(p=>p[0]),top=P.filter(p=>p[1]===y1).map(p=>p[0]),k=(y0-y1)/h,near=(a,z)=>assert(Math.abs(a-z)<Math.max(.35,z*.006),'길이의 비 '+a+' '+z+' '+msg);
 near(Math.max(...low)-Math.min(...low),b*k);if(id!=='9m')near(Math.max(...top)-Math.min(...top),t*k);
 const [x,ya,yb]=num(q.pic.match(/<path d="(M[^"]+)" stroke="#e8434f"/)[1]);assert(top.includes(x)&&ya===y1&&yb===y0&&x>Math.min(...low)&&x<Math.max(...low),'높이 선 '+msg);assert.equal((q.pic.match(new RegExp('>'+(id==='9m'?'□':h)+' cm<','g'))||[]).length,h===b&&id!=='9m'?2:h===t&&id==='9i'?2:1,'높이를 한 번 씀 '+msg);}
// 합동인 두 삼각형(15g 15h): 대응변의 길이가 그림에서도 같음
for(const id of ['15g','15h'])for(let i=0;i<900;i++){const q=make(id);if(!q)continue;shape[id]=(shape[id]||0)+1;const T=[...q.pic.matchAll(/<polygon points="([^"]+)" fill="#/g)].map(m=>pts(m[1]));assert.equal(T.length,2,q.q);const e=T.map(t=>t.map((p,j)=>hyp(p,t[(j+1)%3])));e[0].forEach((v,j)=>assert(Math.abs(v-e[1][j])<.3,'두 삼각형의 크기 '+e+' '+q.q));assert(Math.min(...e[0])>18,q.q);}
// 선대칭·점대칭도형 고르기(15j 15k): 그린 모양으로도 정답이 하나뿐이고, 대칭이 아닌 도형은 접거나 반 바퀴 돌렸을 때 눈에 띄게 어긋남(연 모양이 마름모로, 세 변이 다른 삼각형이 정삼각형으로 보이지 않음)
const fit=(P,turn)=>{let A=0,x=0,y=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length],c=p[0]*q[1]-q[0]*p[1];A+=c;x+=(p[0]+q[0])*c;y+=(p[1]+q[1])*c;});const D=P.flatMap((p,i)=>{const q=P[(i+1)%P.length];return Array.from({length:16},(_,k)=>[p[0]+(q[0]-p[0])*k/16-x/3/A,p[1]+(q[1]-p[1])*k/16-y/3/A]);}),far=(a,b)=>Math.max(...a.map(u=>Math.min(...b.map(v=>hyp(u,v)))));
 const off=f=>{const E=D.map(f);return Math.max(far(D,E),far(E,D));},R=2*Math.max(...D.map(p=>Math.hypot(...p)));if(turn)return off(p=>[-p[0],-p[1]])/R;let m=9;for(let t=0;t<180;t+=3){const c=Math.cos(t*Math.PI/90),s=Math.sin(t*Math.PI/90);m=Math.min(m,off(p=>[p[0]*c+p[1]*s,p[0]*s-p[1]*c])/R);}return m;};
const memo={};for(const id of ['15j','15k'])for(let i=0;i<400;i++){const q=make(id);if(!q)continue;shape[id]=(shape[id]||0)+1;const F=[...q.pic.matchAll(/<polygon points="([^"]+)"/g)].map(m=>{const P=pts(m[1]),key=id+P.map(p=>[p[0]-P[0][0],p[1]-P[0][1]].map(v=>v.toFixed(0))).join();return memo[key]??(memo[key]=fit(P,id==='15k'));}),at='가나다'.indexOf(q.a),yes=!/아닌/.test(q.q);
 assert.equal(F.length,3);F.forEach((f,j)=>assert((j===at)===yes?f<.02:f>.08,'대칭으로 보이는 정도 '+F.map(v=>v.toFixed(3))+' '+q.q+' '+q.a));}
assert.equal(Object.keys(shape).length,8);assert(Object.values(shape).every(n=>n>100),JSON.stringify(shape));
console.log('PASS angle-marks: shapes drawn to their lengths, congruent triangles equal',shape);
console.log('PASS angle-marks: 20 more figures',count);
console.log('PASS angle-marks: parallelogram colours and side lengths',two,cm);

console.log('PASS angle-marks: dotted length marks on',Object.keys(lens).length,'figures');
