// 덧셈·뺄셈 엔진 검사:  node cra/test-add-sub.js [엔진.html]
//   1) 예시 지킴이: 손으로 만든 예시 7개의 모든 화면이 처음 받은 원본(V9.1)과 글자까지 같은가
//   2) 자동 단계: 게임에 나오는 식(add-sub-cases.json)과 예시 100문제로 단계를 만들어 그림 속 모형을 센다.
//      모형의 값이 식과 같은가, 한 번 누를 때 한 가지만 바뀌는가, 받아올림·받아내림 장면이 필요한 만큼 있는가, 앞 장면의 끝과 다음 장면의 처음이 같은가
//   3) 글: 자동 단계의 모든 화면에 쓰인 글을 읽는다.
//      초등에서 배우지 않은 말·교사 말이 없는가, 조사가 맞는가, 답을 쓴 식의 양쪽이 같은가, 물음의 답이 화면에 벌써 쓰여 있지 않은가, 같은 물음을 두 번 묻지 않는가
//      힌트: 첫 번째(움직이는 그림)는 모형의 값이 식과 같고 세는 수의 끝이 '?'인가, 두 번째(글)는 모든 물음에 있고 짧으며 답을 말하지 않는가
//      자릿값표의 칸에 값을 괄호로 되풀이하거나 글을 적지 않는가, 답이 다른 식이나 말인 물음은 보기를 모두 셈해 맞는 것이 하나뿐인가
//      등식은 저울의 접시마다 모형을 세고 차이만큼 기우는지 보며 끝까지 옮겨 본다. 첫 안내 창은 물음의 답을 진짜 답과 견준다
//   4) 같은 유형 다시 체험하기: 새 문제가 같은 자리에서 받아올리고 받아내리는가
// 예시의 화면은 add-sub-examples.json에 적어 둔 것과 견준다. (다시 적기: node cra/test-add-sub.js 원본.html --save)
// 식을 몇 몫으로 나누어 한꺼번에 돌린다. (한 몫만: --part=0/4)
const fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const args=process.argv.slice(2),file=args.find(a=>!a.startsWith('--')),SAVE=args.includes('--save'),[PART,PARTS]=(args.find(a=>a.startsWith('--part='))||'--part=0/1').slice(7).split('/').map(Number);
const fails={},note=(k,m)=>{(fails[k]??={n:0,ex:[]}).n++;if(fails[k].ex.length<8)fails[k].ex.push(m)};
const counts={},add개=(k,n=1)=>{counts[k]=(counts[k]||0)+n};
const report=(c,f)=>{
  const kinds=Object.keys(c).filter(k=>k.startsWith('식 ')).map(k=>`${k.slice(2)} ${c[k]}`).join(', ');
  console.log(`예시 7개: 물음 ${c.예시물음}개, 화면 ${c.예시화면}장을 원본과 견줌`);
  console.log(`자동 단계: 식 ${c.식}개 (${kinds}), 그림 ${c.그림}장(자릿값판을 쓰는 예시 ${c.예시판||0}개도 함께), 자릿값표 ${c.표}개, 1 약속하기 ${c.약속}번, 식 → 그림 고르기 ${c.고른그림}번(${Object.keys(c).filter(k=>k.startsWith('고르기 ')).map(k=>`${k.slice(4)} ${c[k]}${c['고르기없음 '+k.slice(4)]?`/${c[k]+c['고르기없음 '+k.slice(4)]}`:''}`).join(', ')})${c.안센힌트?`, 모형을 세지 않은 힌트 ${c.안센힌트}장`:''}`);
  console.log(`힌트: 그림 ${c.힌트그림}장(이어 세는 것 ${c.세는힌트}장, 식과 견준 자리의 셈 ${c.자리힌트}장), 글 ${c.힌트글}개(그림과 방법을 견준 것 ${c.같은방법}개)`);
  console.log(`글: 화면 ${c.글화면}장, 물음 ${c.물음}개 가운데 ${c.셈한식}개의 식을 양쪽 모두 셈해 봄. 다른 식이나 말로 답하는 물음 ${c.말답}개. 자릿값표의 칸 ${c.표칸}개. 그림 속 분수가 든 글 ${c.분수줄}줄. 쓸 자리가 한 곳인 물음 ${c.쓸곳}개, '못 빼요'가 붉게 보이는 물음 ${c.못뺌}개`);
  console.log(`세 수의 계산: 그림 ${c.세수그림}장. 6단계의 마지막 답 ${c.마지막답}개`);
  console.log(`양팔저울: 그림 ${c.저울}장, 원리 찾기의 띠 ${c.띠}장. 첫 안내 창: 물음 ${c.첫안내}개`);
  console.log(`같은 유형: 새 문제 ${c.새문제}개`);
  const K=Object.keys(f);if(!K.length)console.log('문제 없음');
  for(const k of K){console.log(`\n■ ${k}: ${f[k].n}`);f[k].ex.forEach(x=>console.log('   '+x))}
  process.exitCode=K.length?1:0};
if(!SAVE&&!args.some(a=>a.startsWith('--part='))){
  const n=Math.max(1,Math.min(4,os.cpus().length)),{execFile}=require('child_process');
  Promise.all(Array.from({length:n},(_,i)=>new Promise((ok,no)=>execFile(process.execPath,[__filename,...args,`--part=${i}/${n}`],{maxBuffer:1<<26,timeout:9e4,killSignal:'SIGKILL'},(e,out,err)=>{const m=out.match(/^@@(.*)$/m);m?ok(JSON.parse(m[1])):no(new Error(`${i}번째 몫이 끝나지 못함${e&&e.killed?' (90초가 지나 멈춤)':''}. 마지막에 본 식과 오류: ${String(err||out).trim().split('\n').slice(-6).join('\n')}`))})))).then(all=>{
    const c={},f={};for(const {counts:x,fails:y} of all){for(const k in x)c[k]=(c[k]||0)+x[k];for(const k in y){f[k]??={n:0,ex:[]};f[k].n+=y[k].n;f[k].ex=[...f[k].ex,...y[k].ex].slice(0,8)}}report(c,f)}).catch(e=>{console.error(e.message);process.exitCode=2});
  return;
}
const U=require('./load-add-sub.js')(file),S=U.state;
const hash=x=>crypto.createHash('sha1').update(String(x)).digest('hex').slice(0,12);

// ───────── 1) 예시 지킴이 ─────────
const EXAMPLES=['add','sub','fmix','fsub','funlike','dadd','dsub'],BASE=path.join(__dirname,'add-sub-examples.json');
const clear=()=>Object.assign(S,{acted:false,actLocked:false,typed:'',wrongShow:'',wrongChoice:-1,wrongCnt:0,okLock:false,okChoice:-1,misIntroOpen:false,msg:'',msgKind:'',over:false,showDoneLog:false,dragPlaced:new Set(),selectedPid:null,tried:[],showVertHint:false,pureMis:null,fracShape:'pie',decMode:'grid',customError:'',animKey:0,maxSolved:0,misWrongRaw:'',activeMisDiag:null,misConfrontSolved:true,hintLv:0});
// 1 약속하기에서 고르는 차례: 하나만 고른 것, 틀린 것을 모두 고른 뒤 맞힌 것
const pactPicks=t=>{const ok=t.choice.indexOf(t.ans),bad=t.choice.map((_,i)=>i).filter(i=>i!==ok);return[...t.choice.map((_,i)=>[String(i),[i]]),['모두',[...bad,ok]]]};
// 한 물음에서 나올 수 있는 화면을 모두 만든다: 누르기 전후, 모형을 하나씩 놓기, 힌트, 풀이 보기, 틀린 답, 끝난 화면
function* screens(step){
  const looks=['pie','bar'].flatMap(f=>['grid','line'].map(d=>[f,d]));
  const all=function*(name,over={}){for(const [f,d] of looks){Object.assign(S,{fracShape:f,decMode:d},over);yield [`${name} ${f} ${d}`,U.screen()]}};
  yield* all('처음');
  S.showVertHint=true;S.hintLv=1;yield* all('힌트');S.hintLv=2;yield* all('글 힌트');S.showVertHint=false;S.hintLv=0;
  S.showDoneLog=true;yield* all('풀이 보기');S.showDoneLog=false;
  if(step.action){S.acted=true;S.actLocked=true;yield* all('누른 뒤');S.actLocked=false;yield* all('누르고 멈춘 뒤')}
  if(step.drag){const c=U.getDragConfig(step.drag),left={...(c.quota||{})};
    for(const p of c.pieces){if(c.quota&&!(left[p.subKind]-->0))continue;S.dragPlaced=new Set([...S.dragPlaced,p.id]);yield* all('놓기 '+p.id)}
    yield ['끝났는가',String(U.isDragStepDone(step.drag))]}
  if(step.pact){const ok=step.choice.indexOf(step.ans);for(const [name,L] of pactPicks(step)){S.tried=L;S.acted=L.includes(ok);yield* all('약속 '+name);yield ['약속 말 '+name,step.yes()+step.no(L[0])]}S.tried=[];S.acted=false;return}
  if(step.choice)for(let i=0;i<step.choice.length;i++)yield* all('틀린 보기 '+i,{wrongChoice:i,wrongCnt:3});
  S.wrongChoice=-1;S.typed='1';yield* all('쓰는 중');S.typed='';S.wrongShow='9';yield* all('틀린 답');S.wrongShow='';S.wrongCnt=0;
  yield ['안내 말',U.defaultMsg(step)];
}
// 자릿값표의 칸에는 숫자와 개수, 모형만 있다: 3 (300)처럼 값을 괄호에 넣어 되풀이하지 않고, 받아올림·받아내림 칸에는 붉은 네모의 수와 모형 말고 글이 없다
let cellsN=0;const checkTable=(q,where,html)=>{if(/class="pv-banner/.test(html))note('표에 글 띠가 있음',`${q} ${where}`);
  for(const m of String(html).matchAll(/<table class="pv-table"[\s\S]*?<\/table>/g))for(const r of m[0].matchAll(/<tr(?: class="([^"]*)")?>([\s\S]*?)<\/tr>/g))for(const c of r[2].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)){cellsN++;
    const x=c[1].replace(/<svg[\s\S]*?<\/svg>/g,' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    if(/\([^)]*[\d?][^)]*\)/.test(x))note('표 칸에 괄호 값이 있음',`${q} ${where}: ${x}`);
    if(/pv-aux-row/.test(r[1]||'')&&!/^[\d?+개 ]*$/.test(x))note('받아올림·받아내림 칸에 글이 있음',`${q} ${where}: ${x}`)}};
function readExamples(){
  const out={};
  for(const k of EXAMPLES){const X=U.SCENARIOS[k];out[k]={식:X.qSym,이야기:X.qConcrete,답:X.ans,단계:{}};
    for(const s of U.ALL_STAGES){const sc=X[s];if(!sc)continue;const st=out[k].단계[s]={이름:sc.badge,물음:[]};
      sc.steps.forEach((t,i)=>{clear();S.prob=k;S.stage=s;S.cur=i;
        const words=['text','eq','ans','bridge','action','doneLabel','drag','short','slot'].filter(f=>t[f]!==undefined).map(f=>`${f}: ${t[f]}`);if(t.choice)words.push('choice: '+t.choice.join(' / '));
        const seen={};for(const [name,html] of screens(t)){seen[name]=hash(html);checkTable(k,`${s}-${i+1} ${name}`,html)}
        if(i===sc.steps.length-1){clear();S.over=true;for(const f of ['pie','bar'])for(const d of ['grid','line']){Object.assign(S,{fracShape:f,decMode:d});seen[`끝난 화면 ${f} ${d}`]=hash(U.screen())}}
        st.물음.push({글:words,화면수:Object.keys(seen).length,화면:hash(JSON.stringify(seen)),seen})})}}
  return out;
}
const now=PART?null:readExamples();
if(SAVE){const o=JSON.parse(JSON.stringify(now));let n=0;for(const k in o)for(const s in o[k].단계)for(const q of o[k].단계[s].물음){n+=q.화면수;delete q.seen}fs.writeFileSync(BASE,JSON.stringify(o,null,1)+'\n');console.log(`예시 7개의 화면 ${n}장을 적어 두었습니다: ${BASE}`);process.exit()}
const base=JSON.parse(fs.readFileSync(BASE,'utf8'));let exScreens=0,exSteps=0;
if(!PART)for(const k of EXAMPLES){for(const f of ['식','이야기','답'])if(base[k][f]!==now[k][f])note('예시가 바뀜',`${k} ${f}`);
  for(const s in base[k].단계){const a=base[k].단계[s],b=now[k].단계[s];if(!b||a.이름!==b.이름||a.물음.length!==b.물음.length){note('예시가 바뀜',`${k} ${s} 단계`);continue}
    a.물음.forEach((q,i)=>{const r=b.물음[i];exSteps++;exScreens+=r.화면수;
      if(q.글.join('\n')!==r.글.join('\n'))note('예시의 글이 바뀜',`${k} ${s}-${i+1}: ${r.글.filter((x,j)=>x!==q.글[j]).join(' | ')}`);
      else if(q.화면!==r.화면||q.화면수!==r.화면수)note('예시의 화면이 바뀜',`${k} ${s}-${i+1} ${r.글[0]}`)})}}
add개('예시물음',exSteps);add개('예시화면',exScreens);

// ───────── 2) 자동 단계 ─────────
// 게임에 나오는 덧셈·뺄셈 식과 예시 100문제로 자동 단계를 만들어, 그림의 모형을 세고 글을 읽는다.
// 11보다 큰 소수는 게임에 없지만 직접 넣을 수 있으므로 따로 더한다: 십의 자리에 10(큰 상자)을 놓는 판을 쓴다
const BIG=['12.6 + 7.8','38.4 + 27.9','45.35 + 28.7','14.5 + 3.2','27.08 + 12.9','33.3 + 16.7','20.4 − 3.8','60 − 23.4','90.1 − 45.6','31.2 − 12.75','50.02 − 17.3','11 − 0.3'];
const CASES=[...new Map([...BIG.map(q=>[q,'']),...JSON.parse(fs.readFileSync(path.join(__dirname,'add-sub-cases.json'),'utf8')).식.map(s=>s.split(' → ')),...U.ALL_ELEM_CASES.map(c=>[c.q,c.w||''])]).entries()].filter((_,i)=>i%PARTS===PART);
const LOOKS={fmatch:[['pie','grid'],['bar','grid']],funlike:[['pie','grid'],['bar','grid']],decimal:[['pie','grid']],whole:[['pie','grid']]};
// 그림 속 모형: data-v는 있는 것, data-out은 덜어낸 것, data-ghost는 움직이기만 하는 것
const tally=svg=>{const L=[];let out=0;for(const m of String(svg).matchAll(/<g( data-ghost="1")?(?: data-(v|out)="([\d.]+)")?[^>]*>/g)){if(m[1])continue;if(m[2]==='v')L.push(+m[3]);else if(m[2]==='out')out+=+m[3]}return{L,sum:L.reduce((a,b)=>a+b,0),out,any:/data-(v|out)=/.test(svg)}};
const bag=L=>{const c={};L.forEach(v=>{if(v)c[v]=(c[v]||0)+1});return c},same=(a,b)=>{const k=new Set([...Object.keys(a),...Object.keys(b)]);return[...k].every(x=>(a[x]||0)===(b[x]||0))},near=(a,b)=>Math.abs(a-b)<1e-6;
// 모형의 놓인 자리: 앞 장면의 끝과 다음 장면의 처음을 견줄 때 쓴다. 색과 움직임은 보지 않는다
const spots=svg=>{const t=String(svg),R=[];for(const m of t.matchAll(/<g data-v="([\d.]+)"[^>]*>(<(?:rect|circle|path)[^>]*>)/g)){const g=m[2].match(/(?: (?:x|y|cx|cy|r|width|height|d)="[^"]*")/g);R.push(m[1]+(g||[]).join(''))}return R.sort().join('\n')};
// '새 십 모형' 이름표가 가린 모형의 수: 막대와 낱개는 하나도 가리지 않고, 판은 새 판 안에 이름표가 들어가야 한다
const covered=svg=>{const t=String(svg),R=[...t.matchAll(/<g data-v="[\d.]+"[^>]*><rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(m=>m.slice(1).map(Number));let n=0;for(const m of t.matchAll(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="14" rx="7" fill="#e03131"\/><text[^>]*>새 /g)){const [x,y,w]=m.slice(1).map(Number);if(R.some(([a,b,c,d])=>a<=x&&a+c>=x+w&&b<=y&&b+d>=y+14))continue;n+=R.filter(([a,b,c,d])=>Math.min(a+c,x+w)-Math.max(a,x)>1&&Math.min(b+d,y+14)-Math.max(b,y)>1).length}return n};
// 문제의 수만 보고 센다: 받아올림·받아내림을 몇 번 해야 하는가 (엔진이 정한 차례를 빌리지 않는다)
const PLACES=p=>p.domain==='whole'?[1000,100,10,1]:p.domain==='decimal'?(p.dp===2?[100,10,1]:[10,1]):[p.commonDen,1];
const regroups=(A,B,add,V)=>{let n=0,c=0;for(let i=V.length-1;i>0;i--){const size=V[i-1]/V[i],x=Math.floor(A/V[i])%size,y=Math.floor(B/V[i])%size;c=add?(x+y+c>=size?1:0):(x-c<y?1:0);n+=c}return n};
const exp10=(n,vals)=>{const c={};vals.forEach((v,i)=>{const k=i?Math.floor(n/v)%Math.round(vals[i-1]/v):Math.floor(n/v);if(k)c[v]=k});return c};
// 자릿값표(3단계)를 칸마다의 수로 읽는다: unit 자리의 크기, aux 위에 작게 적은 수, a·b 두 수, res 답, struck 줄을 그은 칸
const tableOf=html=>{const T=(String(html).match(/<table class="pv-table"[\s\S]*?<\/table>/)||[''])[0];if(!/pv-same/.test(html)||!T)return null;
  const cells=x=>[...x.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].slice(1).map(m=>m[1]),num=c=>{const d=c.replace(/<[^>]*>/g,'').replace(/[^\d]/g,'');return d===''?null:+d};
  const rows=[...T.matchAll(/<tr(?: class="([^"]*)")?>([\s\S]*?)<\/tr>/g)].filter(m=>/<td/.test(m[2])&&!/pv-model-row|pv-note-row/.test(m[1]||'')).map(m=>[m[1]||'',cells(m[2])]),of=k=>(rows.find(r=>r[0]===k)||[0,[]])[1],body=rows.filter(r=>!r[0]).map(r=>r[1]);
  return{unit:[...T.matchAll(/pv-th-unit">\(([\d.]+)\)/g)].map(m=>+m[1]),aux:of('pv-aux-row').map(num),a:body[0].map(num),b:body[1].map(num),res:of('pv-res-row').map(num),struck:body[0].map(c=>/pv-strike/.test(c))}};
// 표와 세로셈의 힌트가 식대로인가. 더하는 물음은 답까지 이어 세고, 빼는 물음은 빼는 수만큼 그 자리에서 덜어낸다. 답 칸을 이미 채운 자리에는 그만큼의 모형이 남아 있다
let columns=0;
function checkColumn(q,s,i,t,html,N,p){
  const say=(k,m)=>note(k,`${q} ${s}-${i+1} ${t.eq}: ${m}`),E=String(t.eq).replace(/0\.\d+이 /,'').replace(/개/g,''),ans=parseInt(t.ans,10),m=E.match(/^(?:1 \+ )?(\d+) ([+−]) (\d+) = □$/);columns++;
  if(m&&m[2]==='+'&&ans>1&&+m[1]<=10&&+m[3]&&+m[3]<10&&!/합쳐 읽으면/.test(t.text)&&(!N.length||N.at(-1)!=='?'||+N[0]+N.length-1!==ans))say('더하는 물음의 힌트가 답까지 세지 않음',N.join(' ')||'세지 않음');
  if(m&&m[2]==='−'&&+m[3]&&!/받아내림/.test(t.text)&&+m[1]<20){const out=(html.match(/class="[^"]*anim-mb-(?:out|late)/g)||[]).length;if(out!==+m[3])say('빼는 물음의 힌트가 덜어내지 않음',`${out}개를 덜어냄`)}
  if(s!=='s2')return;
  for(const [name,x] of [['힌트',html],['처음',(S.hintLv=0,S.showVertHint=false,U.screen())]]){const T=tableOf(x),svg=(x.match(/<tr class="pv-model-row">[\s\S]*?<\/tr>/)||[''])[0];if(!T||!svg)continue;
    const c=bag(tally(svg).L),k=p.scale||1;T.res.forEach((r,j)=>{if(r===null||r>9)return;const have=c[Math.round(T.unit[j]*k)]||0;if(have!==r)say('답을 채운 자리의 모형 수가 다름',`${name} ${T.unit[j]}의 자리 답 ${r}, 모형 ${have}개`)})}
}
// 두 번째 힌트의 글이 첫 번째 힌트의 그림과 같은 방법을 말하는가: 같은 수에서 이어 세고(5 + 6의 그림이 5를 채워 10을 만들면 글도 5부터),
// 빼는 글에서 먼저 빼는 수는 그림에서 먼저 빠지는 낱개의 수다. 푼 10개에서 빠지는 것은 남은 것과 색이 같고 뒤이어 빠진다
let ways=0;
function sameWay(at,t,html,N){
  const h=U.stepHint(t)||'',say=m=>note('글 힌트와 그림의 방법이 다름',`${at} ${t.eq}: "${h}" ${m}`),from=(h.match(/^(\d+)(?:이|가) \d+(?:이|가) 되려면/)||h.match(/^(\d+)에서 \d+만큼 이어서/)||[])[1];
  if(from&&N.length){ways++;if(N[0]!==from&&!(+N[0]<+from&&from===(String(t.eq).match(/^(\d+) \+/)||[])[1]))say(`그림은 ${N.join(' ')}`)}
  const cut=h.match(/^(\d+)에서 (\d+)(?:을|를) 먼저 빼(?:면 10이에요\. (\d+))?/);if(!cut)return;ways++;
  const left=new Set([...html.matchAll(/<g data-v="[^"]*"[^>]*><\w+[^>]* fill="([^"]+)"/g)].map(m=>m[1])),out=[...html.matchAll(/<g data-ghost="1" class="[^"]*anim-mb-(?:out|late)"([^>]*)><\w+[^>]* fill="([^"]+)"/g)].map(m=>({ten:left.has(m[2]),late:/animation-delay|--mb-late/.test(m[1])})),ten=out.filter(x=>x.ten),own=out.length-ten.length;
  if(own!==(cut[3]?+cut[2]:0)||ten.length!==(cut[3]?+cut[3]:+cut[2]))say(`그림은 낱개 ${own}개와 푼 10개에서 ${ten.length}개`);
  else if(own&&ten.some(x=>!x.late))say('그림이 한꺼번에 빠짐');
}
// 1 약속하기의 표: 고른 모양이 1일 때 다른 모양과 그림이 얼마인지를 모양의 크기만 보고 다시 셈해 견준다
const blockOf=(t,from)=>{let d=0;for(const m of t.slice(from).matchAll(/<(\/?)g\b[^>]*>/g)){d+=m[1]?-1:1;if(!d)return t.slice(from,from+m.index+m[0].length)}return t.slice(from)};
const textsIn=x=>[...x.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map(m=>m[1].replace(/<[^>]*>/g,'').trim()),valOf=L=>L.length===1?+L[0]:L.length===2?L[0]/L[1]:+L[0]+L[1]/L[2];
const pactCells=svg=>Object.fromEntries([...svg.matchAll(/<g data-pact="(\d),(\d|sum)">/g)].map(m=>[m[1]+m[2],textsIn(blockOf(svg,m.index))]));
function checkPact(q,t,p,look){
  const ok=t.choice.indexOf(t.ans),unit=/조각$/.test(t.ans),nums=[p.a,p.b],say=m=>note('1 약속하기가 식과 다름',`${q} ${look}: ${m}`);
  for(const [name,L] of pactPicks(t)){Object.assign(S,{tried:L,acted:L.includes(ok)});scenes++;const svg=String(t.model(S.acted)),C=pactCells(svg);if(/undefined|NaN|\[object/.test(svg))return say('알 수 없는 값');
    const rows=S.acted?t.choice.map((_,i)=>i):L;if(Object.keys(C).some(k=>!rows.includes(+k[0])))say(`${name}: 고르지 않은 줄이 적힘`);
    if(unit){const F=nums.map(v=>({n:v.n%v.d,d:v.d}));let both=0;t.choice.forEach((c,i)=>{const m=+c.match(/\|(\d+)/)[1],fits=F.filter(f=>f.n*m%f.d===0).length;if(fits===2){both++;if(i!==ok)say('맞는 조각이 둘')}if(rows.includes(i))F.forEach((f,c)=>{const x=f.n*m/f.d,want=Number.isInteger(x)?x+'개':x<1?'넘쳐요':'남아요';if(C[''+i+c]?.[0]!==want)say(`${c+1}째 분수를 1/${m}로 재면 ${want} (표 ${C[''+i+c]})`)})});if(both!==1)say('둘 다 맞는 조각이 없음');continue}
    const cap=textsIn(svg).slice(0,4).join('|').match(/^이 (?:그림|점)이 ?(\d+(?:\.\d+)?)?(?:\|(\d+)\|(\d+)\|)?/),value=(+cap[1]||0)+(cap[2]?cap[2]/cap[3]:0),frac=/^f/.test(p.domain),size=j=>frac?j?1/p.commonDen:1:10**-j,own=nums.map((v,k)=>frac?v.w+v.n/v.d:(k?p.bi:p.ai)/p.scale);
    if(!own.some(v=>near(v,value)||near(v%1,value)))say(`${value}은 식에 없는 수`);
    if(cap[2]){const low=+svg.match(/<line x1[^>]*\/><text[^>]* y="([\d.]+)"/)[1],top=Math.min(...[...svg.matchAll(/<g data-pact-shape="0">/g)].flatMap(m=>[...blockOf(svg,m.index).matchAll(/<circle cx="[\d.]+" cy="([\d.]+)" r="([\d.]+)"|<rect x="[\d.]+" y="([\d.]+)"/g)].map(c=>c[3]?+c[3]:c[1]-c[2])));if(low>top-1)say(`글의 분모(${low})가 그림(${top})에 닿음`)}
    if(S.decMode!=='line'||frac){const c=t.choice.map((_,j)=>(svg.match(new RegExp(`data-pact-shape="${j}"`,'g'))||[]).length),sum=c.reduce((s,n,j)=>s+n*size(j),0);if(!near(sum,value))say(`그림은 ${sum}, 글은 ${value}`)}
    for(const i of rows){t.choice.forEach((_,j)=>{const v=valOf(C[''+i+j]||[]);if(!near(v,size(j)/size(i)))say(`${i+1}째 줄 ${j+1}째 칸 ${v}`)});const s=valOf(C[i+'sum']||[]);if(!near(s,value/size(i)))say(`${i+1}째 줄 모두 ${s}`);if(i!==ok&&near(s,value))say('틀린 약속인데 값이 같음')}}
  Object.assign(S,{tried:[],acted:false});pacts++}
let pacts=0,picks=0;
// 식 → 그림: 카드마다 그림의 모형을 세어 카드의 식과 견준다. 맞는 카드는 문제의 식 하나뿐이고, 세 그림이 서로 달라야 한다
const rat=x=>{const [n,d]=String(x).split('/');return d?n/d:+n},termsOf=name=>({v:name.split(/ [+−] /).map(x=>{const m=x.match(/^\{\{(?:(\d+)\|)?(\d+)\|(\d+)\}\}$/);return m?(+m[1]||0)+m[2]/m[3]:+x}),op:[...name.matchAll(/ ([+−]) /g)].map(m=>m[1])});
function checkPick(q,t,p,look){
  const say=m=>note('그림 고르기의 그림이 식과 다름',`${q} ${look}: ${m}`),pics=t.choice.map((_,i)=>String(t.pic(i))),ok=t.choice.indexOf(t.ans);picks++;
  const many=p.domain==='unknownBox'&&new Set([p.a,p.b,p.c]).size<3?2:3;if(t.choice.length!==many||new Set(t.choice).size!==many||new Set(pics).size!==many)say(`카드가 ${many}장이 아니거나 같은 그림이 있음`);
  if(pics.some(x=>/undefined|NaN|\[object/.test(x+t.model(true)))||t.model(false)!=='')say('알 수 없는 값');
  if(p.domain==='unknownBox'){const [a,b,c]=p.qText.replace(/[+−=]/g,'').split(/\s+/),want=p.op==='+'?[c,a,b]:[a,b,c];pics.forEach((x,i)=>{const L=x.match(/data-pk-bars="([^"]*)"/)[1].split('|'),same=L[0]===want[0]&&[L[1],L[2]].sort().join()===want.slice(1).sort().join();if(same!==(i===ok))say(`${i+1}째 카드 ${L.join(' ')}`)});return}
  const f=v=>v.w+v.n/v.d,own=p.domain==='whole3term'?{v:[p.ai,p.bi,p.ci],op:[p.op1,p.op2]}:/^f/.test(p.domain)?{v:[f(p.a),f(p.b)],op:[p.op]}:{v:[p.ai/(p.scale||1),p.bi/(p.scale||1)],op:[p.op]},eqs=(x,y)=>x.v.length===y.v.length&&x.v.every((v,i)=>near(v,y.v[i]))&&x.op.every((o,i)=>(o==='+')===(y.op[i]==='+'));
  t.choice.forEach((name,i)=>{const c=termsOf(name),x=pics[i];if(eqs(c,own)!==(i===ok))say(`${name}: 맞는 카드가 하나가 아님`);
    let run=c.v[0];c.op.forEach((o,k)=>{run+=o==='+'?c.v[k+1]:-c.v[k+1];if(run<-1e-9)say(`${name}: 0보다 작아짐`)});
    if(/data-pk-hop/.test(x)){const H=[...x.matchAll(/data-pk-hop="([^,]+),([^"]+)"/g)].map(m=>[+m[1],+m[2]]);if(!near(H[0][0],0)||!near(H[0][1],c.v[0])||!near(H[1][0],c.v[0])||!near(H[1][1],run))say(`${name}: 뛴 곳 ${JSON.stringify(H)}`);return}
    let out=0;const G=[...x.matchAll(/<g data-pk-group="(\d)">/g)].map(m=>{const g=blockOf(x,m.index),L=[...g.matchAll(/data-(v|out)="([\d./]+)"/g)].map(z=>[z[1],rat(z[2])]),v=L.filter(z=>z[0]==='v').map(z=>z[1]);out+=L.filter(z=>z[0]==='out').reduce((s,z)=>s+z[1],0);return{k:+m[1],all:L.reduce((s,z)=>s+z[1],0),v}});
    const plus=c.v.map((v,k)=>[v,k]).filter(([,k])=>!k||c.op[k-1]==='+');if(G.length!==plus.length)say(`${name}: 무리 ${G.length}개`);plus.forEach(([v,k])=>{const g=G.find(z=>z.k===k);if(!g||!near(g.all,v))say(`${name}: ${k+1}째 수의 모형 ${g&&g.all}`);
      // 더하기만 있는 그림은 자리마다의 숫자와 모형의 수가 같다
      else if(!c.op.includes('−')&&!/^f/.test(p.domain)&&!same(bag(g.v.map(z=>Math.round(z*100))),exp10(Math.round(v*100),[10000,1000,100,10,1])))say(`${name}: ${k+1}째 수의 모형이 숫자와 다름`)});
    const minus=c.v.filter((_,k)=>k&&c.op[k-1]==='−').reduce((s,v)=>s+v,0);if(!near(out,minus))say(`${name}: 덜어낸 모형 ${out}`)})}
// 세 수의 계산: 두 수의 자릿값판을 두 번 쓴다. 10개를 묶거나 풀어도 값은 그대로이고, 먼저 한 셈의 끝이 이어서 할 셈의 처음이다
let threes=0;
function checkThree(q,r){
  const p=r.p,LEGS=[[p.ai,p.op1,p.bi,p.mid],[p.mid,p.op2,p.ci,p.ansI]],say=(at,m)=>note('세 수의 그림이 식과 다름',`${q} ${at}: ${m}`),V=[1000,100,10,1];
  const see=(x,at)=>{threes++;if(/undefined|NaN|\[object/.test(x))note('그림에 알 수 없는 값',`${q} ${at}`);const a=tally(x);if(!a.any)say(at,'모형이 없음');return a};
  const want=(a,at,sum)=>{if(!near(a.sum,sum))say(at,`모형 ${a.sum} (식 ${sum})`)};
  clear();Object.assign(S,{prob:'dyn',stage:'s1'});let k=-1,swaps=0,asked=0,need=0,end=null;
  r.sc.s1.steps.forEach((t,i)=>{if(t.pick)return;S.cur=i;const at=`s1-${i+1}`,x=String(t.model(false)),a=see(x,at),go=/모으기$|덜어내기$/.test(t.action||''),turned=/1개가 됐어요!|1개를 풀었어요!/.test(x)?1:0;if(go){k++;need+=regroups(LEGS[k][0],LEGS[k][2],LEGS[k][1]==='+',V)}
    const [A,op,B,Z]=LEGS[Math.max(0,k)],add=op==='+';swaps+=turned;
    if(!t.action){want(a,at,Z);if(t.ans!==String(Z))say(at,`답 ${t.ans} (식 ${Z})`);asked++;end=a;return}
    want(a,at,add?A+B:A);const b=see(String(t.model(true)),at+' 누른 뒤');if(go)want(b,at+' 누른 뒤',Z);else{swaps++;want(b,at+' 누른 뒤',add?Z:A)}});
  if(k!==1||asked!==2)say('s1',`모으거나 덜어내기 ${k+1}번, 세기 ${asked}번`);if(swaps!==need)say('s1',`묶거나 푼 장면 ${swaps}번 (필요 ${need}번)`);
  if(!end||!same(bag(end.L),exp10(p.ansI,V)))say('s1',`끝 그림의 모형 ${end&&JSON.stringify(bag(end.L))} (답 ${p.ansI})`);
  // 표·두 줄 쓰기·세로셈의 그림: 첫 물음은 앞의 두 수, 둘째 물음은 이어서 할 셈. 힌트를 누르면 모으거나 덜어내고, 몇인지는 말하지 않는다
  for(const s of ['s2','s3a','s3b'])if(r.allowed.includes(s)){if(r.sc[s].steps.length!==2)say(s,`물음이 ${r.sc[s].steps.length}개`);
    // 10이 되는 두 수가 있으면 원리 찾기는 수를 묶는 그림이다: 세 수가 식의 차례대로 있고, 묶은 수는 답한 뒤에만 보인다
    if(s==='s3a'&&p.make10Pair){r.sc[s].steps.forEach((t,i)=>{clear();Object.assign(S,{prob:'dyn',stage:s,cur:i});const T=textsIn(String(t.model(false))),pair=i?String(t.stair.rows[0][3]):'?';if(T.slice(0,3).join()!==[p.ai,p.bi,p.ci].join()||T[5]!==pair)say(`${s}-${i+1}`,T.join(' '))});clear();continue}
    r.sc[s].steps.forEach((t,i)=>{const [A,op,B,Z]=LEGS[i],at=`${s}-${i+1}`;for(const h of [0,1]){clear();Object.assign(S,{prob:'dyn',stage:s,cur:i,hintLv:h,showVertHint:!!h});const x=h?U.screen():String(t.model(false)),a=see(x,at+(h?' 힌트':''));if(h)sameWay(`${q} ${at}`,t,x,[]);want(a,at+(h?' 힌트':''),h||op==='+'?Z:A);if(h&&textsIn(x).includes(t.ans)&&![p.ai,p.bi,p.ci,p.mid].map(String).includes(t.ans))say(at,`그림에 답 ${t.ans}`)}
      clear()});
    clear();Object.assign(S,{prob:'dyn',stage:s,cur:2,over:true});const a=see(String(r.sc[s].steps[1].model(true)),s+' 끝');want(a,s+' 끝',p.ansI);if(!same(bag(a.L),exp10(p.ansI,V)))say(s+' 끝',JSON.stringify(bag(a.L)));clear()}}
const seenKinds={};let cases=0,scenes=0,noModel=0,tables=0,exBoard=0,moved=0,counted=0;
// 자릿값판을 쓰는 예시 네 개도 자동 단계와 똑같이 센다 (첫째 몫에서만)
const EX_BOARD=PART?[]:['add','sub','dadd','dsub'].map(k=>['예시 '+U.SCENARIOS[k].qSym,'',k]);
// 예시마다 식 → 그림 고르기가 하나씩 있다. 자리는 자동 단계와 같다: 1을 약속하는 분수·소수에서는 그다음, 나머지는 맨 앞
if(!PART)for(const [k,q] of Object.entries({add:'25 + 26',sub:'51 - 28',fmix:'1 2/3 + 1 2/3',fsub:'2 1/3 - 1 2/3',funlike:'1/2 + 1/3',dadd:'1.7 + 1.5',dsub:'2.3 - 1.7'})){const L=U.SCENARIOS[k].s1.steps,i=L.findIndex(t=>t.pick),p=U.E.parseAddSubProblem(q);
  if(L.filter(t=>t.pick).length!==1||i!==(L.some(t=>/1로 약속/.test(t.text))?1:0)){note('예시의 그림 고르기 자리가 다름',`${k}: ${i+1}째`);continue}
  for(const [f,d] of [['pie','grid'],['bar','grid'],['pie','line']]){clear();Object.assign(S,{prob:k,stage:'s1',cur:i,fracShape:f,decMode:d});checkPick('예시 '+q,L[i],p,`${f} ${d}`)}clear()}
for(const [q,w,ex] of [...EX_BOARD,...CASES]){
  if(PARTS>1)process.stderr.write(q+'\n'); // 끝나지 않는 식이 있으면 어느 식인지 알려 준다
  let r;clear();const PROB=typeof ex==='string'&&U.SCENARIOS[ex]?ex:'dyn';try{r=PROB==='dyn'?U.build(q,w):{sc:U.SCENARIOS[PROB],p:U.mbEx(PROB).p,allowed:U.ALL_STAGES}}catch(e){note('단계를 만들지 못함',`${q}: ${e.message}`);continue}
  const p=r.p;if(!p||!r.sc){note('단계를 만들지 못함',q);continue}
  if(PROB==='dyn'){cases++;seenKinds[p.domain]=(seenKinds[p.domain]||0)+1}else exBoard++;
  if(PROB==='dyn'&&r.allowed.includes('s1')){const i=r.sc.s1.steps.findIndex(t=>t.pick);clear();S.prob=PROB;S.stage='s1';S.cur=i;add개((i<0?'고르기없음 ':'고르기 ')+p.domain);
    if(i>=0)for(const [f,d] of p.domain==='decimal'?[['pie','grid'],['pie','line']]:/^f/.test(p.domain)?[['pie','grid'],['bar','grid']]:[['pie','grid']]){S.fracShape=f;S.decMode=d;checkPick(q,r.sc.s1.steps[i],p,`${f} ${d}`)}}
  if(p.domain==='whole3term'){checkThree(q,r);continue}
  if(!LOOKS[p.domain])continue;
  const add=p.op==='+',frac=/^f/.test(p.domain),V=PLACES(p),unit=V[0],A=frac?p.a.w*unit+p.a.n*unit/p.a.d:p.ai,B=frac?p.b.w*unit+p.b.n*unit/p.b.d:p.bi,END=add?A+B:A-B,need=regroups(A,B,add,V),goal=exp10(END,V);
  for(const [shape,dec] of LOOKS[p.domain]){
    const draw=(step,acted,placed)=>{Object.assign(S,{fracShape:shape,decMode:dec,acted});scenes++;let x;try{x=String(step.model(acted,placed||new Set()))}catch(e){note('그림에서 오류',`${q} ${step.text}: ${e.message}`);return''}if(/undefined|NaN|\[object/.test(x))note('그림에 알 수 없는 값',`${q} ${step.text}`);const hid=covered(x);if(hid)note('이름표가 모형을 가림',`${q} ${step.text}: ${hid}개`);return x};
    // 살펴보기: 값이 그대로인가, 한 번에 하나만 바뀌는가, 장면이 이어지는가
    if(r.allowed.includes('s1')){clear();S.prob=PROB;S.stage='s1';let last=null,swaps=0,took=0,cards=false;
      if(!r.sc.s1.steps.some(t=>t.pact&&!t.pick)&&p.domain!=='whole')note('1 약속하기가 없음',q);
      r.sc.s1.steps.forEach((t,i)=>{S.cur=i;if(t.drag||t.pick)return;if(t.pact){S.fracShape=shape;for(const d of p.domain==='decimal'?['grid','line']:[dec]){S.decMode=d;checkPact(q,t,p,`${shape} ${d}`)}S.decMode=dec;return}const x=draw(t,false),a=tally(x);if(!a.any){if(END&&!/변환|바꾸기|→분수/.test(t.short+(t.action||'')))note('모형을 셀 수 없는 그림',`${q} s1-${i+1} ${t.text}`);return}
        const isCard=/통분$|^공통분모/.test(t.short);if(!near(a.sum,isCard?A+B:took?END:add?END:A))note('모형의 값이 식과 다름',`${q} s1-${i+1}: ${a.sum} (식 ${isCard?A+B:took?END:add?END:A})`);
        if(last!==null&&!cards&&last!==spots(x))note('앞 장면과 다음 장면의 모형이 다름',`${q} s1-${i+1} ${t.text}`);
        cards=isCard;last=spots(x);
        if(t.action){const y=draw(t,true),b=tally(y),da=bag(a.L),db=bag(b.L);last=spots(y);
          if(isCard){if(!near(b.sum,a.sum))note('모형의 값이 식과 다름',`${q} s1-${i+1} 누른 뒤: ${b.sum}`)}
          else if(same(da,db)){if(!/모으기/.test(t.action))note('눌러도 바뀌지 않음',`${q} s1-${i+1} ${t.action}`)}
          else if(near(a.sum,b.sum)){swaps++;const D=Object.keys({...da,...db}).map(k=>[+k,(db[k]||0)-(da[k]||0)]).filter(z=>z[1]);if(D.length!==2||Math.min(Math.abs(D[0][1]),Math.abs(D[1][1]))!==1&&!(frac&&p.a.imp))note('한 번에 여러 가지가 바뀜',`${q} s1-${i+1} ${JSON.stringify(D)}`);if(!/바꾸기|풀기|붙이기|쌓기/.test(t.action))note('단추의 말과 다르게 바뀜',`${q} s1-${i+1} ${t.action}`)}
          else if(!add&&near(a.sum-b.sum,B)){took++;if(!/덜어내기/.test(t.action))note('단추의 말과 다르게 바뀜',`${q} s1-${i+1} ${t.action}`)}
          else note('모형의 값이 식과 다름',`${q} s1-${i+1} 누른 뒤: ${b.sum}`)}
        else if(i===r.sc.s1.steps.length-1&&!same(bag(a.L),goal))note('끝 그림의 모형이 답과 다름',`${q}: ${JSON.stringify(bag(a.L))} (답 ${JSON.stringify(goal)})`)});
      if(swaps!==need)note('받아올림·받아내림 장면 수가 다름',`${q}: ${swaps}번 (필요 ${need}번)`);
      if(!add&&took!==(B?1:0))note('덜어내기 장면 수가 다름',`${q}: ${took}번`)}
    // 직접 조작: 하나씩 놓을 때마다 값이 그대로인가
    if(r.allowed.includes('s1b')){clear();S.prob=PROB;S.stage='s1b';S.mbTaken=null;let swaps=0;
      r.sc.s1b.steps.forEach((t,i)=>{S.cur=i;
        if(!t.drag){const a=tally(draw(t,false));if(!a.any)return;const isCard=/쪼개기$|^공통분모/.test(t.short);if(!near(a.sum,isCard?A+B:END))note('모형의 값이 식과 다름',`${q} s1b-${i+1}: ${a.sum}`);if(i===r.sc.s1b.steps.length-1&&!same(bag(a.L),goal))note('끝 그림의 모형이 답과 다름',`${q} s1b: ${JSON.stringify(bag(a.L))} (답 ${JSON.stringify(goal)})`);if(t.action&&!near(tally(draw(t,true)).sum,A+B))note('모형의 값이 식과 다름',`${q} s1b-${i+1} 누른 뒤`);return}
        if(t.drag==='dynMixConvert')return;
        if(!/^mb/.test(t.drag)){note('옛 끌기를 씀',`${q} ${t.drag}`);return}
        const c=U.getDragConfig(t.drag),left={...(c.quota||{})},total=add?END:A;let put=new Set();S.dragPlaced=put;
        const look=k=>{const a=tally(draw(t,false,put));if(!near(a.sum+a.out,total))note('놓는 동안 모형의 값이 달라짐',`${q} s1b-${i+1} ${k}: ${a.sum}+${a.out} (${total})`);return a};
        const before=look('처음');if(/^mbMove/.test(t.drag))swaps++;
        // 덜어낼 모형은 학생이 아무것이나 고를 수 있다: 뒤에서부터, 섞어서 두 가지로 해 본다
        const pick=[c.pieces.slice().reverse(),c.pieces.map((x,j)=>[(j*7919)%c.pieces.length,x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])][q.length%2];let n=0,a=before;
        for(const x of pick){if(c.quota&&!(left[x.subKind]-->0))continue;put=new Set([...put,x.id]);S.dragPlaced=put;if(++n<4||U.isDragStepDone(t.drag))a=look(`${n}개`)}
        if(!U.isDragStepDone(t.drag))note('다 놓아도 끝나지 않음',`${q} ${t.drag}`);
        if(t.drag==='mbTake'){if(!near(a.sum,END)||!near(a.out,B))note('덜어낸 모형이 식과 다름',`${q}: 남은 것 ${a.sum}, 덜어낸 것 ${a.out}`);S.mbTaken={p,ids:new Set(put)}}});
      if(swaps!==need)note('받아올림·받아내림 조작 수가 다름',`${q}: ${swaps}번 (필요 ${need}번)`);S.mbTaken=null}
    // 자릿값표: 두 수가 제 자리 칸에 있고, 위에 작게 적은 수(받아올림한 1, 받아내리고 남은 수)까지 셈하면 자리마다 답이 되는가
    if(r.allowed.includes('s2')&&!frac){clear();S.prob=PROB;S.stage='s2';S.cur=r.sc.s2.steps.length;S.over=true;const t=tableOf(U.screen());tables++;const k=p.scale||1,sum=L=>L.reduce((s,x,j)=>s+(x||0)*t.unit[j]*k,0);
      if(!t)note('자릿값표가 없음',q);
      else{const top=t.a.map((x,j)=>t.struck[j]?t.aux[j]||0:x);
        if(!near(sum(top),A)||!near(sum(t.b),B)||!near(sum(t.res),END))note('자릿값표의 수가 식과 다름',`${q}: ${JSON.stringify(t)}`);
        else if(t.unit.some((_,j)=>add?t.a[j]===null&&t.b[j]===null?false:((t.aux[j]||0)+(t.a[j]||0)+(t.b[j]||0)-(t.res[j]||0))%10:(top[j]||0)-(t.b[j]||0)!==(t.res[j]||0)))note('자릿값표의 자리 셈이 맞지 않음',`${q}: ${JSON.stringify(t)}`)}}
    // 표·식 전개·세로셈의 그림
    for(const s of ['s2','s3a','s3b'])if(r.allowed.includes(s)){clear();S.prob=PROB;S.stage=s;r.sc[s].steps.forEach((t,i)=>{S.cur=i;const x=draw(t,false),a=tally(x);if(!x)return;if(!a.any){if(!/기약분수|소수로|분수로 바꾸/.test(t.text))noModel++;return}
      const ok=add?[A+B]:[A,END,A+B];if(frac&&S.stage)ok.push(A+B);const part=!add&&a.sum<A&&a.sum>=END;if(!ok.some(v=>near(v,a.sum))&&!part)note('힌트 그림의 값이 식과 다름',`${q} ${s}-${i+1} ${t.text}: ${a.sum}`);
      // 첫 번째 힌트를 누르면: 덜어내거나 바꾼 뒤에도 모형의 값이 식과 맞고, 이어 세는 수는 하나씩 커지다가 '?'로 끝난다 (자리마다 앞에서 구한 수를 다시 셀 때는 끝까지 쓴다)
      if(t.action||t.drag||t.choice&&!t.ans)return;S.hintLv=1;S.showVertHint=true;const y=U.screen(),b=tally(y);S.hintLv=0;S.showVertHint=false;moved++;if(/undefined|NaN|\[object/.test(y))note('그림에 알 수 없는 값',`${q} ${s}-${i+1} 힌트`);
      // 분수의 낮은 띠: 조각을 세는 물음에서는 묻는 수 하나만, 크기를 견주는 물음에서는 두 수의 분수 부분만 그린다
      const E=t.engPart,only=!/mf-thin/.test(y)?null:E==='commonDen'?A-p.a.w*unit+B-p.b.w*unit:E==='scale1'?A:E==='scale2'?B:E==='count'&&add?(p.a.n?A:B):null;
      if(only!==null?!near(only,b.sum):!ok.some(v=>near(v,b.sum))&&!(!add&&b.sum<A&&b.sum>=END))note('힌트 그림의 값이 식과 다름',`${q} ${s}-${i+1} 움직인 뒤 ${t.text}: ${b.sum}${only===null?'':` (묻는 수 ${only})`}`);
      const N=[...y.matchAll(/<g class="anim-mb-n"[^>]*>(?:<(?:circle|rect)[^>]*>)?<text[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]);S.hintLv=1;S.showVertHint=true;sameWay(`${q} ${s}-${i+1}`,t,y,N);S.hintLv=0;S.showVertHint=false;if(!frac&&dec==='grid'&&s!=='s3a')checkColumn(q,s,i,t,y,N,p);if(!N.length)return;counted++;
      const runs=[];N.forEach((x,j)=>{if(j&&N[j-1]!=='?'&&(x==='?'||+x===+N[j-1]+1))runs.at(-1).push(x);else runs.push([x])});
      if(runs.some(R=>R.at(-1)==='?'?R.length<2:R[0]!=='1'||R.at(-1)===String(t.ans)))note('세는 수가 이어지지 않거나 답을 말함',`${q} ${s}-${i+1} 답 ${t.ans}: ${N.join(' ')}`)})}
  }
}
add개('식',cases);add개('예시판',exBoard);for(const k in seenKinds)add개('식 '+k,seenKinds[k]);add개('그림',scenes);add개('약속',pacts);add개('고른그림',picks);add개('안센힌트',noModel);add개('표',tables);add개('힌트그림',moved);add개('세는힌트',counted);add개('자리힌트',columns);add개('같은방법',ways);

let lasts=0;const valueIn2=x=>{const m=String(x).match(/^(?:(\d+) )?(\d+)\/(\d+)$/);return m?(+m[1]||0)+m[2]/m[3]:+x};
// 열리는 단계: 5 + 2와 6 − 3은 나누어 계산하기·세로셈 없이, 한 자리 수 세 수는 표·세로셈 없이, 9 + 8과 17 − 9는 여섯 단계 모두
for(const [q] of CASES){const r=U.build(q,''),p=r.p;if(!p)continue;const at=r.allowed.join(' '),want=p.domain==='whole3term'?(Math.max(p.ai,p.bi,p.ci)<10?'s1 s3a s4':'s1 s2 s3a s3b s4'):p.domain==='whole'&&p.ai&&p.bi&&p.ansI&&Math.max(p.ai,p.bi)<20&&p.bi<10&&(p.op==='-'||p.ai<10)?((p.op==='+'?p.ansI<=10:p.ai<=10)?'s1 s1b s2 s4':'s1 s1b s2 s3a s3b s4'):at;
  if(at!==want)note('열리는 단계가 다름',`${q}: ${at} (${want})`);
  // 스스로 풀기(6단계)의 마지막 물음은 답 전체를 쓰고(분수는 쓴 분자를 답에 넣어 읽는다), 그 앞에서 0을 더하거나 빼는 뜻 없는 셈을 묻지 않는다
  if(!r.allowed.includes('s4')||p.domain==='equivalence')continue;const L=r.sc.s4.steps,z=L.at(-1),v=U.wholeAnswer(z,z.ans),got=valueIn2(v),T=/^f/.test(p.domain)?p.ansImp/p.ansDen:p.ansI/(p.scale||1);lasts++;
  if(!near(got,T))note('6단계의 마지막 답이 답 전체가 아님',`${q}: ${z.text} ${v} (답 ${T})`);
  L.slice(0,-1).forEach(t=>{if(/(?:^|[ (])0 [+−]|[+−] 0(?![\d.])/.test(t.eq||''))note('0을 더하거나 빼는 물음',`${q}: ${t.text} ${t.eq}`)})}
add개('세수그림',threes);add개('마지막답',lasts);

// ───────── 3) 글 ─────────
// 자동 단계의 모든 화면(물음, 표, 세로셈, 그림 속 글, 힌트, 풀이 보기, 끝난 화면)을 만들어 거기 쓰인 말을 읽는다.
// 화면을 글 토막으로 나눈다. 쌓은 분수는 {{자연수|분자|분모}}로 되돌리고, 표와 세로셈의 칸·단추·그림 속 글은 따로 떼어 읽는다
const UNFRAC=/<span class="mf">(?:<span class="mf-w">([^<]*)<\/span>)?<span class="mf-f"><span class="mf-n">((?:<[^>]*>|[^<])*?)<\/span><span class="mf-d">((?:<[^>]*>|[^<])*?)<\/span><\/span><\/span>/g;
const plain=x=>String(x).replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const chunks=html=>{const svg=[],rest=String(html).replace(/<span class="spk-prog-cnt">[^<]*<\/span>/g,'').replace(/<svg[\s\S]*?<\/svg>/g,x=>{for(const m of x.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g))svg.push(plain(m[1]));return ' '});
  return[...rest.replace(UNFRAC,(_,w,n,d)=>`{{${w?plain(w)+'|':''}${plain(n)}|${plain(d)}}}`).replace(/<\/(?:div|td|th|tr|button|li|p|h\d)>|<br\s*\/?>|(?=<span class="(?:v-(?:box|dig|op)\b|v-need-l2|t3-line))/g,'\n').split('\n').map(plain),...svg].filter(Boolean)};
// 초등에서 아직 배우지 않았거나 학생에게 하는 말이 아닌 것
const BAD=[[/\d(?:개|조각)?\s*이상/,'이상(5학년에서 배움)'],[/윗자리|아랫자리/,'윗자리·아랫자리'],[/전략|방법 선택/,'전략'],[/최종 (?:결과|자연수|분수의|모형)/,'최종 …'],[/등호가 (?:같|성립)/,'등호가 같다'],[/차이(?:가)? 같/,'차이 같'],[/판별|추론|수 감각/,'판별·추론'],[/유지(?:해|하)/,'유지'],[/한 판|1판/,'한 판'],[/\[?\d수\d\d-\d\d/,'교육과정 번호'],[/구체물|알고리즘|드래그|대기 중|\(대기\)/,'교사·개발의 말'],[/변환/,'변환'],[/null|undefined|NaN|\[object/,'알 수 없는 값']];
// 조사: 앞말의 끝소리에 맞는가. 수는 읽는 소리로, 분수는 분자로, 괄호 뒤는 괄호 앞말로 본다
const DIGIT_END=[1,8,0,1,0,0,1,8,8,0]; // 0 영, 1 일(ㄹ), 2 이, 3 삼, 4 사, 5 오, 6 육, 7 칠(ㄹ), 8 팔(ㄹ), 9 구
const endOf=w=>{const f=w.match(/\{\{([^}]*)\}\}$/);if(f){const q=f[1].split('|'),n=q[q.length-2];return /\d$/.test(n)?DIGIT_END[+n.slice(-1)]:null}const c=w.slice(-1);if(/\d/.test(c))return DIGIT_END[+c];if(/[가-힣]/.test(c))return(c.charCodeAt(0)-0xac00)%28;return null};
const JOSA={은:1,는:0,이:1,가:0,을:1,를:0,과:1,와:0,으로:2,로:3};
const josaBad=t=>{const R=[];for(const m of t.matchAll(/(\{\{[^}]*\}\}|\d+(?:\.\d+)?|[가-힣]*(?:자리|낱개|분모|분자|막대|조각|모형|부분|자연수|가분수|대분수|소수|올림|내림))(\([^()]*\))?(은|는|이|가|을|를|과|와|으로|로)(?=[\s,.!?]|$)/g)){const e=endOf(m[1]),j=JOSA[m[3]];if(e===null)continue;const ok=j===2?e&&e!==8:j===3?!e||e===8:j===1?!!e:!e;if(!ok)R.push(m[0])}return R};
// 식의 양쪽을 셈한다. 셈할 수 없는 꼴이면 null
const numOf=x=>{let t=String(x).replace(/\{\{([^}]*)\}\}/g,(_,q)=>{const a=q.split('|').map(v=>`(${v})`);return a.length===3?`(${a[0]}+${a[1]}/${a[2]})`:`(${a[0]}/${a[1]})`}).replace(/(\([^가-힣=→]*\)|\d+(?:\.\d+)?)이 ([^가-힣]*?)개/g,'$1*($2)').replace(/개|조각/g,'').replace(/−/g,'-').replace(/×/g,'*');if(!/^[\d\s().+\-*/]+$/.test(t))return null;try{return Function(`return(${t})`)()}catch{return null}};
const unit개=x=>x.replace(/(\{\{[^}]*\}\}|\b\d+(?:\.\d+)?)이 (\d+)개 ([+−]) (\d+)개 = (\d+)개/,(_,u,a,o,b,c)=>`${a}개 ${o} ${b}개 = ${c}개`);
// 식이 글 안에 통째로 있는가. '일의 자리 1'이 '일의 자리 10 − 9'에 걸리지 않게 뒤에 숫자가 이어지면 뺀다
const hasEq=(t,e)=>{for(let k=t.indexOf(e);k>=0;k=t.indexOf(e,k+1))if(!/[\d.]/.test(t[k+e.length]||''))return true;return false};
// 글에 나오는 자연수들
const numsIn=x=>String(x??'').match(/\d+/g)||[];
// 그림 속 한 줄 글에서 분수의 가로줄이 옆 글자를 덮지 않는가. 덮으면 2⅓이 2−처럼 보인다 (글자의 폭은 어림한 값)
const wideOf=(t,z)=>[...t].reduce((s,c)=>s+(/[가-힣]/.test(c)?.92:c===' '?.26:/[()!,.·]/.test(c)?.4:.61),0)*z,seenLine=new Set();let lines=0;
const checkLine=(q,where,html)=>{for(const m of html.matchAll(/<g(?: class="[^"]*")?>((?:<text[^>]*>[^<]*<\/text>|<g><text[^>]*>[^<]*<\/text><line[^>]*\/><text[^>]*>[^<]*<\/text><\/g>){2,})<\/g>/g)){if(seenLine.has(m[1])||!m[1].includes('<line'))continue;seenLine.add(m[1]);lines++;let end=-1e9;
  for(const x of m[1].matchAll(/<g>[\s\S]*?<line x1="([-\d.]+)"[^>]*x2="([-\d.]+)"[\s\S]*?<\/g>|<text x="([-\d.]+)"[^>]*font-size="([\d.]+)"[^>]*text-anchor="(\w+)"[^>]*>([^<]*)<\/text>/g)){const w=x[1]?x[2]-x[1]:wideOf(x[6],+x[4]),a=x[1]?+x[1]:x[3]-(x[5]==='end'?w:x[5]==='middle'?w/2:0);if(a<end+.4){note('분수의 가로줄이 옆 글자에 닿음',`${q} ${where}: ${textsIn(m[1]).join(' ')} (${(a-end).toFixed(1)})`);break}end=a+w}}};
let askedN=0,solved=0,screensN=0,hinted=0;const seenText=new Map();
// 답이 다른 식이나 말인 물음(□를 구하는 식 고르기, 양쪽이 같으려면 □는 어떤 수일까요): 보기를 하나씩 셈해 맞는 것이 하나뿐이고 그것이 답인지 본다.
// 지난 풀이에는 '식 → 답'으로 적힌다. 말로 된 답을 식의 □에 넣으면 18 − 3 = 20 − 2만큼 더 큰 수처럼 읽을 수 없는 식이 된다
let wordy=0;const plainOf=x=>x.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim(),fits=(c,N,same)=>{let m;
  if((m=c.match(/^(\d+) ([+−]) (\d+) = □$/)))return(m[2]==='+'?+m[1]+ +m[3]:m[1]-m[3])===N;if((m=c.match(/^(\d+)보다 (\d+)만큼 더 (큰|작은) 수$/)))return(m[3]==='큰'?+m[1]+ +m[2]:m[1]-m[2])===N;
  if((m=c.match(/^(\d+)[과와] 같은 수$/)))return+m[1]===N;if((m=c.match(/^(\d+)보다 (큰|작은) 수$/)))return m[2]==='큰'?N>m[1]:N<m[1];if(/^(같아요|달라요) \(/.test(c))return same===/^같/.test(c);return c==='항상 같아요'?true:/때만 같아요$|^항상 달라요$/.test(c)?false:null};
const checkWordy=(q,at,t,p,open,last)=>{const say=(k,m)=>note(k,`${q} ${at}: ${m}`),word=/[가-힣]{2}| [+−] /.test(t.ans);
  if(new Set(t.choice).size!==t.choice.length||word&&t.choice.some(c=>/^[\d.]+$/.test(c)))say('뜻 없는 보기',t.choice.join(' / '));
  if(!t.asIs){if(word&&/[가-힣]{2}|[□=]/.test(t.ans)&&/□/.test(t.eq)&&/=/.test(t.eq))say('말이나 다른 식으로 된 답을 □에 넣음',`${t.eq} ← ${t.ans}`);return}wordy++;
  // □에 들어갈 수는 엔진에 묻지 않고 식의 양쪽이 같아질 때까지 넣어 보아 찾는다
  const sides=(e,x)=>e.replace(/-/g,'−').replace('□',x).split('=').map(numOf),even=e=>{const [a,b]=sides(e,0);return near(a,b)};let box=null;if(t.eq.includes('□'))for(let x=0;x<=2000&&box===null;x++){const [a,b]=sides(t.eq,x);if(near(a,b))box=x}
  const R=t.choice.map(c=>fits(c,box,even(q)));if(R.includes(null)||R.filter(Boolean).length!==1||t.choice[R.indexOf(true)]!==t.ans)say('맞는 보기가 하나가 아님',`□=${box} ${t.choice.map((c,i)=>`${c}(${R[i]})`).join(' / ')}`);
  const eq=plainOf(U.formatMath(t.eq));
  const was=S.cur;if(last)S.over=true;else S.cur++;S.showDoneLog=true;const log=plainOf(U.screen());if(!log.includes(`${eq} → ${t.ans.replace(/^.*\((.+)\)$/,'$1')}`))say('지난 풀이에 식과 답이 없음',log.slice(0,160));Object.assign(S,{cur:was,over:false,showDoneLog:false})};
// 쓸 자리는 한 물음에 딱 한 곳이다: 표나 그림, 세로셈 안에 쓸 칸이 있으면 식 칸을 두지 않는다. 고르거나 움직이는 물음에는 식 칸이 없다(6단계의 풀이 줄에는 고른 답이 들어갈 자리가 있다).
// 자릿값판에는 원래 수나 '개수' 같은 이름표를 두지 않는다. '못 빼요'라고 묻는 표와 모형 판에는 그 자리만 붉다
let penN=0,warned=0;const countOf=(x,re)=>(x.match(re)||[]).length;
const checkSpot=(at,t,open)=>{const x=open.replace(/<button[\s\S]*?<\/button>/g,''),say=(k,m)=>note(k,`${at}: ${m}`),n={'식 칸':countOf(x,/class="step-blank (?!twin|pick)/g),'표':countOf(x,/class="pv-cell-q\b/g),'그림':countOf(x,/class="mb-q"/g),'세로셈':new Set([...x.matchAll(/data-vslot="([^"]+)"/g)].map(m=>m[1])).size};
  if(t.choice||t.drag||t.action){if(/class="eq-focus-card"|class="step-blank (?!pick)/.test(x))say('고르거나 움직이는 물음에 식 칸이 있음',t.text)}
  else{penN++;const on=Object.keys(n).filter(k=>n[k]);if(on.length!==1||n[on[0]]!==1&&!(on[0]==='그림'&&n[on[0]]===String(t.ans).length))say('쓸 자리가 한 곳이 아님',`${JSON.stringify(n)} ${t.text}`)}
  for(const s of x.match(/<svg[^>]*class="(?:drag-svg )?mb-svg[\s\S]*?<\/svg>/g)||[])if(/>개수</.test(s))say('자릿값판에 이름표가 있음','개수');
  const no=/못 빼요/.test(t.text),table=S.stage==='s2',board=S.stage==='s1'&&t.action&&S.decMode!=='line';if(no&&(table||board)){warned++;const a=countOf(x,/class="[^"]*\bno-a\b/g),b=countOf(x,/class="[^"]*\bno-b\b/g),m=countOf(x,/class="mb-no"/g);if(table?a!==1||b!==1:m!==1)say("'못 빼요'인데 그 자리가 붉지 않음",`${a} ${b} ${m} ${t.text}`)}};
const readWords=(q,where,html)=>{screensN++;checkLine(q,where,html);checkTable(q,where,html);for(const t of chunks(html)){if(seenText.has(t))continue;seenText.set(t,1);
  for(const [re,name] of BAD)if(re.test(t))note(`쓰지 않는 말: ${name}`,`${q} ${where}: ${t.slice(0,90)}`);
  if(/(^|[^\d{|×.])\d+\/\d+/.test(t.replace(/\{\{[^}]*\}\}/g,'')))note('빗금으로 쓴 분수',`${q} ${where}: ${t.slice(0,90)}`);
  for(const x of josaBad(t))note('조사가 틀림',`${q} ${where}: ${x} ← ${t.slice(0,80)}`);
  // 3 + 4 = 7 + 6 = 13처럼 등호를 이어 쓰면 7과 13이 같다는 말이 된다. 등호로 이은 것은 모두 같은 수여야 한다
  if((t.match(/=/g)||[]).length>1&&!/\|(?![^{}]*\}\})/.test(t)){const v=unit개(t.replace(/^[^\d{(]*/,'')).split(/ ?= ?/).map(numOf);if(v.some(x=>x!==null&&v.some(y=>y!==null&&!near(x,y))))note('등호로 이은 식의 값이 다름',`${q} ${where}: ${t.slice(0,90)}`)}}};
if(!PART)for(const k of EXAMPLES)for(const s of U.ALL_STAGES)((U.SCENARIOS[k][s]||{}).steps||[]).forEach((t,i)=>{clear();Object.assign(S,{prob:k,stage:s,cur:i,maxSolved:i});checkSpot(`${k} ${s}-${i+1}`,t,U.screen())});
for(const [q,w] of CASES){
  let r;clear();try{r=U.build(q,w)}catch{continue}const p=r.p;if(!p||!r.sc)continue;
  const decimal=p.domain==='decimal',frac=/^f/.test(p.domain);
  for(const s of U.ALL_STAGES){if(!r.allowed.includes(s))continue;const sc=r.sc[s],asked=new Map(),told=new Set(),got=new Set([...numsIn(q),...numsIn(q).flatMap(x=>[...x])]);
    sc.steps.forEach((t,i)=>{clear();S.prob='dyn';S.stage=s;S.cur=i;S.maxSolved=i;
      const at=`${s}-${i+1}`,open=U.screen();let hint='';readWords(q,at,open);
      if(!t.action&&!t.drag&&!t.pact){S.showVertHint=true;S.hintLv=1;hint=U.screen();readWords(q,at+' 힌트',hint);S.showVertHint=false;S.hintLv=0}
      if(frac&&p.commonDen>36&&/(?:조각|모형|쪼갰는지)[^.!?<]{0,12}세어/.test(open+hint+(t.doneLabel||'')))note('셀 수 없게 잔 조각을 세라고 함',`${q} ${at}`);
      if(!t.action&&!t.drag){const h=U.stepHint(t)||'',say=String(t.ans),sayRe=new RegExp(`(^|[^\\d.])${say} ?(?:개|조각)?(?:이에요|예요|이 돼요|가 돼요|이 남|가 남)|= ?${say}(?![\\d.])`);hinted++;readWords(q,at+' 글 힌트',U.formatMath(h));
        if(!h)note('글 힌트가 없음',`${q} ${at} ${t.text}`);if(h.replace(/\{\{(?:(\d+)\|)?(\d+)\|(\d+)\}\}/g,'$1$2$3').length>36)note('글 힌트가 긺',`${q} ${at}: ${h}`);
        if(/^[\d.]+$/.test(say)&&!numsIn(t.text+' '+t.eq).includes(say)&&!/^두 수 모두/.test(h)&&sayRe.test(h)||/^\{\{/.test(say)&&!(t.text+' '+t.eq).includes(say)&&h.includes(say))note('글 힌트가 답을 말함',`${q} ${at} 답 ${say}: ${h}`)}
      if(t.action){S.acted=true;readWords(q,at+' 누른 뒤',U.screen());S.acted=false}
      if(decimal){S.decMode='line';readWords(q,at+' 수직선',U.screen());S.decMode='grid'}
      if(t.pact)for(const [f,d] of [['pie','grid'],['bar','grid'],['pie','line']])for(const [name,L] of pactPicks(t)){const i=L[L.length-1],ok=t.choice[i]===t.ans;Object.assign(S,{fracShape:f,decMode:d,tried:L,acted:ok,msg:U.formatMath(ok?t.yes():t.no(i))});readWords(q,`${at} 약속 ${name}`,U.screen());Object.assign(S,{fracShape:'pie',decMode:'grid',tried:[],acted:false,msg:''})}
      readWords(q,at+' 안내',[t.doneLabel,t.lineDoneLabel,U.defaultMsg(t)].filter(Boolean).map(x=>U.formatMath(x)).join('<br>'));
      checkSpot(`${q} ${at}`,t,open);if(t.choice&&!t.pact)checkWordy(q,at,t,p,open,i===sc.steps.length-1);
      if(t.ans===undefined||!t.eq)return;askedN++;
      // 답을 쓴 식이 맞는가, 그 식이 답하기 전의 화면에 벌써 쓰여 있지는 않은가
      const full=t.eq.includes('□')?t.eq.replace(/□/g,t.ans):t.eq.replace('?',t.ans),nospace=x=>x.replace(/\s/g,''),sides=unit개(full).split(/ = | → /);
      if(!t.pact&&sides.length===2&&!/알맞은|모두|남은/.test(full)){const [a,b]=sides.map(numOf);if(a!==null&&b!==null){solved++;const floor=/→ (?:자연수|1이) /.test(full);if(floor?Math.floor(a+1e-9)!==b:!near(a,b))note('답을 쓴 식의 양쪽이 다름',`${q} ${at}: ${full}`)}}
      // 그림 고르기: 고르기 전에는 카드가 어떤 그림인지 글로 말하지 않는다 (소리로 읽어 주는 이름에만 있다)
      if(t.pick){if(chunks(open).some(x=>/(?:모은|덜어낸|인) 그림/.test(x)))note('답을 먼저 말함',`${q} ${at}: 카드의 그림을 글로 말함`)}
      else if(/\d/.test(t.ans)){const before=chunks(open.replace(/<div class="done-log">[\s\S]*?<\/div>\s*<\/div>/g,'').replace(/<button[^>]*class="step-(?:choice|key)[\s\S]*?<\/button>/g,''));if(full.length>5&&!told.has(full)&&before.some(x=>hasEq(nospace(x),nospace(full))))note('답을 먼저 말함',`${q} ${at}: ${full}`)}
      // 문제·물음·앞에서 구한 답에 없던 수를 그림 글이 'N개'처럼 먼저 말하지 않는가
      const say=String(t.ans).replace(/등분$/,'');
      if(/^\d+$/.test(say)&&!got.has(say)&&![t.text,t.eq,t.bridge].some(x=>numsIn(x).includes(say))){const re=new RegExp(`(^|[^\\d.])${say} ?(개|조각|배|칸)`),x=chunks((open+hint).replace(/<div class="done-log">[\s\S]*?<\/div>\s*<\/div>/g,'').replace(/<button[\s\S]*?<\/button>/g,'')).find(c=>re.test(c));if(x)note('그림 글이 답을 먼저 말함',`${q} ${at} 답 ${say}: ${x.slice(0,80)} ← ${t.text}`)}
      numsIn(t.ans).forEach(x=>got.add(x));
      const key=t.text+'|'+t.eq;if(asked.has(key))note('같은 물음을 두 번 물음',`${q} ${s}-${asked.get(key)+1}, ${i+1}: ${t.text} ${t.eq}`);asked.set(key,i);told.add(full)});
    // 세 수의 계산: 원리 찾기에서는 두 줄로 나누어 쓰고, 첫째 줄의 답이 둘째 줄의 첫 수다
    if(p.domain==='whole3term'&&s==='s3a')sc.steps.forEach((t,i)=>{const R=t.stair&&t.stair.rows;if(!R||R.length!==2||R[0][3]!==R[1][0]||R[1][3]!==p.ansI||String(R[t.stair.at][3])!==t.ans)note('두 줄 쓰기가 식과 다름',`${q} ${JSON.stringify(R)}`)});
    clear();S.prob='dyn';S.stage=s;S.cur=sc.steps.length;S.over=true;S.showDoneLog=true;S.showVertHint=true;readWords(q,s+' 끝',U.screen());S.showVertHint=false}
}
add개('글화면',screensN);add개('분수줄',lines);add개('물음',askedN);add개('셈한식',solved);add개('힌트글',hinted);add개('말답',wordy);add개('쓸곳',penN);add개('못뺌',warned);add개('표칸',cellsN);

// ───────── 3-1) 양팔저울과 띠 그림 ─────────
// 접시마다 모형을 세어 식과 견준다. 저울은 양쪽의 차이가 클수록 더 기울고 같을 때만 기울지 않아야 한다(받침을 괴어 둔 동안은 빼고).
// 끄는 물음은 그림이 내주는 모형만 옮겨 끝까지 해 본다
const plate=(svg,k)=>{const i=svg.indexOf(`data-side="${k}"`);if(i<0)return null;const g=blockOf(svg,svg.lastIndexOf('<g',i)),w=g.match(/data-w="([^"]*)"/);return w?numOf(w[1]):[...g.matchAll(/<g data-v="([\d.]+)"/g)].reduce((s,m)=>s+ +m[1],0)};
const scaleOf=svg=>{const eq=svg.match(/data-eq="(\d+)\|(\d+)"/);return eq&&{val:[+eq[1],+eq[2]],L:plate(svg,'L'),R:plate(svg,'R'),out:[...svg.matchAll(/<g data-out="(\d+)"/g)].reduce((s,m)=>s+ +m[1],0),to:+svg.match(/--to:(-?[\d.]+)/)[1],from:+svg.match(/--from:(-?[\d.]+)/)[1],name:svg.match(/aria-label="양팔저울\. ([^"]*)"/)[1],mark:(svg.match(/>(=|\?|달라요)<\/text><\/g>/)||[])[1]}};
let balances=0,strips=0,intros=0;
function checkBalance(q,r){
  const p=r.p,fill=p.mode==='fill',say=m=>note('양팔저울이 식과 다름',`${q}: ${m}`),C=p.boxC?p.ansI:p.c,D=p.boxD?p.ansI:p.d,RV=p.op2==='+'?C+D:C-D,tilts=[],names=[];let left=null,was=null;
  // 접시마다 막대와 낱개가 몇 개씩인가. 수는 그대로인데 막대가 줄었으면 막대가 낱개 10개로 풀리는 것이 보여야 한다
  const parts=svg=>['L','R'].map(k=>{const i=svg.indexOf(`data-side="${k}"`),g=blockOf(svg,svg.lastIndexOf('<g',i)),n=v=>countOf(g,new RegExp(`<g data-v="${v}"`,'g'));return{r:n(10),k:n(1),open:/anim-rod-dissolve/.test(g)}});
  const look=(t,acted,where,held)=>{const x=String(t.model(acted,S.dragPlaced)),z=scaleOf(x);balances++;if(!z){say(`${where}: 저울이 없음`);return null}if(/undefined|NaN|\[object/.test(x))say(`${where}: 알 수 없는 값`);
    if(z.L!==z.val[0]||z.R!==z.val[1])say(`${where}: 접시의 모형 ${z.L}, ${z.R} (셈한 값 ${z.val})`);
    const d=z.val[1]-z.val[0];if(held){if(z.to!==0)say(`${where}: 받침을 괴었는데 기욺`)}else{if(Math.sign(z.to)!==Math.sign(d))say(`${where}: 차이 ${d}인데 기울기 ${z.to}`);tilts.push([Math.abs(d),Math.abs(z.to)])}return z};
  r.sc.s1.steps.forEach((t,i)=>{clear();Object.assign(S,{prob:'dyn',stage:'s1',cur:i,eqFrom:null,eqLast:null});const at=`s1-${i+1}`,last=i===r.sc.s1.steps.length-1,held=!fill;let z=look(t,false,at,held);if(!z)return;names.push(z.name);
    S.eqFrom=null;S.dragPlaced=new Set();const now=parts(String(t.model(false,S.dragPlaced)));if(was)now.forEach((x,j)=>{const y=was[j];if(10*x.r+x.k===10*y.r+y.k&&x.r<y.r&&!x.open)say(`${at}: 막대 ${y.r}개가 ${x.r}개로 갑자기 바뀜`)});
    // 왼쪽 접시는 앞 장면에서 이어진다. 8 → 8 + 5처럼 더 놓으며 시작하는 장면만 다르다
    if(left!==null&&z.val[0]!==left&&!(p.op1==='+'&&left===p.a&&z.val[0]===p.leftVal))say(`${at}: 왼쪽이 ${left}에서 ${z.val[0]}(으)로 갑자기 바뀜`);
    if(t.drag){
      const all=z.val[0]+z.val[1]+z.out,grows=/^(?:put|group)$/.test(U.getDragConfig(t.drag).q.t);let n=0;
      while(!U.isDragStepDone(t.drag)&&n++<60){const c=U.getDragConfig(t.drag),d=z.val[1]-z.val[0],k=c.q.side?1:-1,size=x=>x.g!==undefined?c.q.R.g.map(g=>10*g.r+g.k)[x.g]:x.v,able=c.pieces.filter(x=>!x.no);
        const best=able.map(x=>{const m=k*(x.kind==='in'?1:-1)*size(x);return[c.q.quota||c.q.t==='group'?(x.kind===(c.q.quota?'out':'in')?0:1):m*d<0?(Math.abs(m)<=Math.abs(d)?-size(x):50):100,x]}).sort((x,y)=>x[0]-y[0])[0];if(!best){say(`${at}: 옮길 모형이 없음`);break}
        const was=z,x=best[1],v=size(x);c.drop(x);readWords(q,`${at} 말`,U.formatMath(S.msg));z=look(t,false,`${at} ${n}번째`,held);if(!z)return;
        const side=c.q.side?1:0,want=was.val[side]+(x.kind==='in'?v:-v);if(z.val[side]!==want||z.val[1-side]!==was.val[1-side])say(`${at} ${n}번째: ${was.val} → ${z.val} (${x.kind} ${v})`);if(!grows&&z.val[0]+z.val[1]+z.out!==all)say(`${at} ${n}번째: 덜어낸 모형까지 세면 ${z.val[0]+z.val[1]+z.out} (처음 ${all})`)}
      if(!U.isDragStepDone(t.drag))say(`${at}: 끝까지 할 수 없음`);
      if(!U.getDragConfig(t.drag).q.quota&&!held&&z.val[0]!==z.val[1])say(`${at}: 끝났는데 ${z.val}`);
      const board=scaleOf(String(t.model(true,new Set())));if(!board||board.val.join()!==z.val.join())say(`${at}: 전체 보기의 그림이 ${board&&board.val} (끝난 모습 ${z.val})`)}
    else z=look(t,true,at+' 다음',held&&!last)||z;
    was=parts(String(t.model(true,t.drag?S.dragPlaced:new Set())));left=z.val[0];
    if(last){if(z.val[0]!==p.leftVal||z.val[1]!==RV)say(`${at}: 마지막 저울 ${z.val} (식 ${p.leftVal}, ${RV})`);if(z.mark!==(p.leftVal===RV?'=':'달라요'))say(`${at}: 가운데 표시 ${z.mark}`)}});
  // 자문의 차례: 18 = 모형 → 18 − 3 = 모형 → 18 − 3 = 20 − □
  const right=`${p.boxC?'□':p.c} ${p.op2==='-'?'−':'+'} ${p.boxD?'□':p.d}`,want=fill?[...(p.a&&(p.b||p.single)?[`왼쪽은 ${p.a}, 오른쪽은 ?`]:[]),...(p.single?[]:[`왼쪽은 ${p.left}, 오른쪽은 ?`]),`왼쪽은 ${p.left}, 오른쪽은 ${right}`]:[`왼쪽은 ${p.left}, 오른쪽은 ${right}`];let k=0;for(const x of names)if(x===want[k])k++;if(k<want.length)say(`장면의 차례가 다름: ${names.join(' → ')}`);
  tilts.sort((x,y)=>x[0]-y[0]);for(let i=1;i<tilts.length;i++){const [a,b]=[tilts[i-1],tilts[i]];if(a[0]===b[0]?a[1]!==b[1]:a[1]>b[1]||a[1]===b[1]&&a[1]<9)say(`차이 ${a[0]}일 때 ${a[1]}도, ${b[0]}일 때 ${b[1]}도`)}
  // 원리 찾기의 띠: 띠는 빈틈없이 이어지고, 다 푼 그림에서는 두 식의 값이 띠의 길이로 보인다
  if(r.allowed.includes('s3a'))r.sc.s3a.steps.forEach((t,i)=>{for(const done of [false,true]){clear();Object.assign(S,{prob:'dyn',stage:'s3a',cur:i,over:done&&i===r.sc.s3a.steps.length-1});const x=String(t.model(done)),at=`s3a-${i+1}${done?' 다음':''}`,R=[0,1].map(k=>[...x.matchAll(/data-bar="(\d)\|([\d.]+)\|([\d.]+)"/g)].filter(m=>+m[1]===k).map(m=>[+m[2],+m[3]]));strips++;
    if(/undefined|NaN|\[object/.test(x))say(`${at}: 알 수 없는 값`);
    R.forEach((B,k)=>{let e=0;for(const [s,f] of B){if(!near(s,e))say(`${at}: ${k?'아래':'위'} 띠가 ${e}에서 끊김`);e=f}});
    const cut=[p.op1==='-',p.op2==='-'];if(R[0].length&&!near(R[0].at(-1)[1],cut[0]?p.a:p.leftVal))say(`${at}: 위 띠의 끝 ${R[0].at(-1)[1]}`);
    if(done&&i===r.sc.s3a.steps.length-1&&!near(R[1].at(-1)?.[1]||0,cut[1]?C:RV))say(`${at}: 아래 띠의 끝 ${R[1].at(-1)?.[1]} (식 ${cut[1]?C:RV})`)}});
}
// ───────── 3-2) 첫 안내 창 ─────────
// 내가 쓴 답의 크기를 묻는 물음: 진짜 답과 견주어 물음의 답이 맞는가, 그림의 크기가 맞는가, 보기의 차례가 늘 같은가, 그림이 답을 글로 말하지 않는가
const wrongsOf=(p,w)=>{const L=new Set([w]),T=p.ansI,put=(...x)=>x.forEach(v=>{if(v!==null&&v!==undefined&&(typeof v!=='number'||Number.isFinite(v)&&v>=0))L.add(typeof v==='number'?String(Math.round(v*1000)/1000):v)});
  if(/^f/.test(p.domain)){const f=v=>`${v.w?v.w+' ':''}${v.n%v.d?`${v.n%v.d}/${v.d}`:''}`.trim()||'0',t=p.ansImp/p.ansDen,k=p.op==='+'?1:-1;put(f(p.a),f(p.b),0,1,Math.floor(t),Math.ceil(t),Math.ceil(t)+1,Math.ceil(t)+2,Math.floor(t)-1,`${p.a.imp+p.b.imp}/${p.a.d+p.b.d}`,`${Math.abs(p.a.imp+k*p.b.imp)}/${p.a.d+p.b.d}`,`${p.a.w+p.b.w} ${p.a.n%p.a.d+p.b.n%p.b.d}/${p.a.d+p.b.d}`,`${p.ansImp+p.ansDen}/${p.ansDen}`);if(p.ansImp>1)put(`${p.ansImp-1}/${p.ansDen}`);return[...L]}
  if(p.domain==='decimal'){const t=T/p.scale;put(t*10,t*100,t/10,t+1,t-1,t+0.1,t-0.1,p.ai/p.scale,p.bi/p.scale,(p.ai+p.bi)/p.scale,Math.abs(p.ai-p.bi)/p.scale,0,Math.ceil(t)+1);return[...L]}
  put(0,1,T+1,T-1,T+2,T-2,T+10,T-10,T*10,T*10+1,T*2,Math.floor(T/10),p.ai,p.bi,p.ci,p.a,p.b,p.c,p.d,p.leftVal,p.wholeVal,p.knownPart);
  if(p.domain==='whole')put(p.ai+p.bi,Math.abs(p.ai-p.bi),+`${Math.floor(p.ai/10)+Math.floor(p.bi/10)}${p.ai%10+p.bi%10}`);if(p.domain==='equivalence')put(p.leftVal+(p.c||0),p.leftVal+(p.d||0));if(p.domain==='unknownBox')put((p.a||0)+(p.b||0)+(p.c||0),(p.b||0)+(p.c||0));return[...L]};
const valueIn=x=>{const m=String(x).match(/^\{\{(?:(\d+)\|)?(\d+)\|(\d+)\}\}$/);return m?(+m[1]||0)+m[2]/m[3]:+x};
function checkIntro(q,p,w){
  const g=U.E.diagnoseAddSubError(p,w),c=g&&!g.isCorrect&&g.confrontation;if(!g||g.isCorrect)return;
  const say=m=>note('첫 안내 창이 식과 다름',`${q} ← ${w}: ${m}`);clear();Object.assign(S,{prob:'dyn',misIntroOpen:true,misWrongRaw:w,misConfrontMsg:'',misConfrontSolved:false});const T=p.ansStr!==undefined&&/^f/.test(p.domain)?p.ansImp/p.ansDen:p.domain==='decimal'?p.ansI/p.scale:p.ansI;
  const Q={qSym:p.qText.replace(/(?:(\d+) )?(\d+)\/(\d+)/g,(_,a,n,d)=>`{{${a?a+'|':''}${n}|${d}}}`)},open=U.renderMisIntroModal(Q,g);readWords(q,`첫 안내 ← ${w}`,open);if(!c)return;intros++;
  if(c.choices.join()!=='더 커야 해요,더 작아야 해요')say(`보기 ${c.choices}`);
  const m=c.question.match(/^(.*?)(\{\{[^}]*\}\}|\d+(?:\.\d+)?)보다 커야 할까요, 작아야 할까요\?$/);if(!m)return say(`물음을 읽을 수 없음: ${c.question}`);
  const than=valueIn(m[2]),want=T>than+1e-9?'더 커야 해요':T<than-1e-9?'더 작아야 해요':'같음',mine=(m=>m?(+m[1]||0)+m[2]/m[3]:+w)(String(w).match(/^(?:(\d+) )?(\d+)\/(\d+)$/)),V=c.visual;
  if(c.ans!==want)say(`${c.question} → ${c.ans} (진짜 답 ${T})`);
  // 내가 쓴 답이 바로 그 물음에서 걸리는가
  if(want==='더 커야 해요'?mine>than+1e-9:mine<than-1e-9)say(`내가 쓴 답은 벌써 ${c.ans}`);
  const words=textsIn(svgOf(V)).filter(x=>x&&!/^[\d./]+$/.test(x));
  if(V.kind==='bars'){if(!near(V.mineVal,mine)||!near(valueIn(V.tok),V.val))say(`막대 ${V.tok} ${V.val}, 내가 쓴 답 ${V.mineVal}`);if(!near(than,mine)&&!near(than,V.val))say('물음의 수가 그림에 없음');
    // 내 답과 견주는 물음이면 초록 막대가 진짜 답이 있는 쪽에 있어야 한다
    if(near(than,mine)&&!near(V.val,mine)&&Math.sign(V.val-mine)!==Math.sign(T-mine))say(`막대가 반대쪽을 가리킴: ${V.val}`);
    const W=[...svgOf(V).matchAll(/<rect x="140"[^>]* width="([\d.]+)"/g)].map(z=>+z[1]),most=Math.max(V.val,V.mineVal);if(W.length!==2||[V.val,V.mineVal].some((v,i)=>Math.abs(W[i]-Math.max(3,190*v/most))>0.2))say(`막대의 길이 ${W}`);
    if(words.join()!==`${V.name},내가 쓴 답`)say(`그림 속 글: ${words}`)}
  else{const z=svgOf(V),to=+z.match(/--to:(-?[\d.]+)/)[1],R=numOf(V.right);if(V.leftVal!==p.leftVal||numOf(V.left)!==p.leftVal||R!==V.rightVal||Math.sign(to)!==Math.sign(R-p.leftVal))say(`저울 ${V.left}(${V.leftVal}) ${V.right}(${V.rightVal}) 기울기 ${to}`);if(words.some(x=>![V.left,V.right,'?'].includes(x)))say(`그림 속 글: ${words}`)}
  if(V.kind!=='scale'&&c.lead===''&&near(than,mine)&&!near(than,V.val)&&!/^eq-|^t3-mag/.test(c.kind))say('견줄 수를 알려 주지 않음');
  Object.assign(S,{misConfrontSolved:true,misConfrontMsg:'✅ '+c.okMsg});readWords(q,`첫 안내 맞음 ← ${w}`,U.renderMisIntroModal(Q,g));Object.assign(S,{misConfrontSolved:false,misConfrontMsg:'🤔 '+c.wrongHint});readWords(q,`첫 안내 틀림 ← ${w}`,U.renderMisIntroModal(Q,g));clear();Object.assign(S,{misConfrontMsg:'',misWrongRaw:''});
}
const svgOf=V=>String(U.svgConfrontVisual(V,true));
// 0이 든 식과 큰 수처럼 게임 문제에는 없지만 직접 넣어 볼 수 있는 꼴
const EDGE_EQ=['0 = 3 - □','0 = 0 + □','5 = 5 + □','5 = 5 - □','8 = □ - 3','99 = 60 + □','28 = 13 + □','40 = 60 - □','8 = 5 + 3','8 = 6 + 3','5 = 9 - 4','43 = 60 - 17','8 + 0 = 6 + □','8 - 0 = 10 - □','18 - 3 = 20 - □','18 - 3 = □ - 5','18 - 0 = □ - 5','3 + 5 = 10 - □','20 - 3 = 10 + □','35 - 18 = 37 - □','35 - 18 = □ - 20','60 - 25 = 62 - 27','60 - 25 = 62 - 26','28 + 15 = □ + 13','28 + 15 = 30 + 13','28 + 15 = 30 + 14','99 - 0 = 99 - □','50 + 49 = □ + 0','3 + 5 = 10 + 2','7 - 7 = 4 - □','0 + 5 = 3 + □','5 + 0 = □ + 2'].filter((_,i)=>i%PARTS===PART);
// 풀려 사라진 막대는 보이지 않을 뿐 낱개 위에 남아 있다. 낱개가 눌리려면 막대가 손짓을 받지 않아야 한다
if(!/\.anim-rod-dissolve \{ pointer-events: none; \}/.test(fs.readFileSync(file||path.join(__dirname,'add-sub-cra.html'),'utf8')))note('보이지 않는 막대가 낱개를 덮음','.anim-rod-dissolve에 pointer-events: none이 없음');
for(const q of [...CASES.map(c=>c[0]),...EDGE_EQ]){const r=U.build(q,'');if(r.p&&r.p.domain==='equivalence'&&r.p.ok)checkBalance(q,r);else if(EDGE_EQ.includes(q))note('단계를 만들지 못함',q)}
for(const [q,w] of [...CASES,...EDGE_EQ.map(x=>[x,''])]){const p=U.E.parseAddSubProblem(q);if(p&&p.ok)for(const x of wrongsOf(p,w))if(x!=='')checkIntro(q,p,x)}
add개('저울',balances);add개('띠',strips);add개('첫안내',intros);

// ───────── 4) 같은 유형 다시 체험하기 ─────────
// 올리고 내리는 자리는 엔진의 말을 빌리지 않고 수만 보고 센다. 일의 자리에서 한 번 올리던 문제 다음에 두 번 올리는 문제가 나오면 안 된다
const places=(A,B,add)=>{let c=0,s='';for(let i=0;i<6;i++){const x=Math.floor(A/10**i)%10,y=Math.floor(B/10**i)%10;c=add?(x+y+c>9?1:0):(x-c<y?1:0);s+=c}return s};
const kindOf=p=>{const f=(x,y,add)=>add?(x+y>1+1e-9?'1보다 큼':x+y>1-1e-9?'1':'1보다 작음'):x<y-1e-9?'받아내림':'',part=x=>x.n/x.d%1;
  if(p.domain==='whole'||p.domain==='decimal')return p.op+places(p.ai,p.bi,p.op==='+');
  if(p.domain==='fmatch'||p.domain==='funlike')return p.op+f(part(p.a),part(p.b),p.op==='+');
  if(p.domain==='whole3term')return p.op1+places(p.ai,p.bi,p.op1==='+')+p.op2+places(p.mid,p.ci,p.op2==='+');
  if(p.domain==='unknownBox')return p.pattern+(p.pattern==='box-b=c'?places(p.c,p.b,true):places(p.wholeVal,p.knownPart,false));
  return [p.mode,p.op1,places(p.a,p.b,p.op1==='+'),p.op2,p.mode==='judge'?p.isTrue:p.ansI?'':'답이 0'].join(' ')};
let again=0;
for(const [q] of CASES){const p=U.E.parseAddSubProblem(q);if(!p||!p.ok)continue;for(let k=0;k<4;k++){again++;const r=U.E.generateRetryProblem(p),z=U.E.parseAddSubProblem(r);
  if(!z||!z.ok){note('새 문제를 읽지 못함',`${q} → ${r}`);continue}
  if(z.domain!==p.domain||kindOf(z)!==kindOf(p))note('새 문제가 다른 유형',`${q} → ${r}`);
  if(z.qText===p.qText)note('같은 문제를 다시 냄',q)}}
add개('새문제',again);

// ───────── 결과 ─────────
console.log(args.some(a=>a.startsWith('--part='))?'@@'+JSON.stringify({counts,fails}):'');

