// 덧셈·뺄셈 엔진 검사:  node cra/test-add-sub.js [엔진.html]
//   1) 예시 지킴이: 손으로 만든 예시 7개의 모든 화면이 처음 받은 원본(V9.1)과 글자까지 같은가
//   2) 자동 단계: 게임에 나오는 식(add-sub-cases.json)과 예시 100문제로 단계를 만들어 그림 속 모형을 센다.
//      모형의 값이 식과 같은가, 한 번 누를 때 한 가지만 바뀌는가, 받아올림·받아내림 장면이 필요한 만큼 있는가, 앞 장면의 끝과 다음 장면의 처음이 같은가
// 예시의 화면은 add-sub-examples.json에 적어 둔 것과 견준다. (다시 적기: node cra/test-add-sub.js 원본.html --save)
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const args=process.argv.slice(2),file=args.find(a=>!a.startsWith('--')),SAVE=args.includes('--save');
const U=require('./load-add-sub.js')(file),S=U.state;
const fails={},note=(k,m)=>{(fails[k]??={n:0,ex:[]}).n++;if(fails[k].ex.length<8)fails[k].ex.push(m)};
const hash=x=>crypto.createHash('sha1').update(String(x)).digest('hex').slice(0,12);

// ───────── 1) 예시 지킴이 ─────────
const EXAMPLES=['add','sub','fmix','fsub','funlike','dadd','dsub'],BASE=path.join(__dirname,'add-sub-examples.json');
const clear=()=>Object.assign(S,{acted:false,actLocked:false,typed:'',wrongShow:'',wrongChoice:-1,wrongCnt:0,okLock:false,okChoice:-1,misIntroOpen:false,msg:'',msgKind:'',over:false,showDoneLog:false,dragPlaced:new Set(),selectedPid:null,subRemainUnits:null,showVertHint:false,pureMis:null,fracShape:'pie',decMode:'grid',customError:'',animKey:0,maxSolved:0,misWrongRaw:'',activeMisDiag:null,misConfrontSolved:true});
// 한 물음에서 나올 수 있는 화면을 모두 만든다: 누르기 전후, 모형을 하나씩 놓기, 힌트, 풀이 보기, 틀린 답, 끝난 화면
function* screens(step){
  const looks=['pie','bar'].flatMap(f=>['grid','line'].map(d=>[f,d]));
  const all=function*(name,over={}){for(const [f,d] of looks){Object.assign(S,{fracShape:f,decMode:d},over);yield [`${name} ${f} ${d}`,U.screen()]}};
  yield* all('처음');
  S.showVertHint=true;yield* all('힌트');S.showVertHint=false;
  S.showDoneLog=true;yield* all('풀이 보기');S.showDoneLog=false;
  if(step.action){S.acted=true;S.actLocked=true;yield* all('누른 뒤');S.actLocked=false;yield* all('누르고 멈춘 뒤')}
  if(step.drag){const c=U.getDragConfig(step.drag),left={...(c.quota||{})};
    for(const p of c.pieces){if(c.quota&&!(left[p.subKind]-->0))continue;S.dragPlaced=new Set([...S.dragPlaced,p.id]);yield* all('놓기 '+p.id)}
    yield ['끝났는가',String(U.isDragStepDone(step.drag))]}
  if(step.choice)for(let i=0;i<step.choice.length;i++)yield* all('틀린 보기 '+i,{wrongChoice:i,wrongCnt:3});
  S.wrongChoice=-1;S.typed='1';yield* all('쓰는 중');S.typed='';S.wrongShow='9';yield* all('틀린 답');S.wrongShow='';S.wrongCnt=0;
  yield ['안내 말',U.defaultMsg(step)];
}
function readExamples(){
  const out={};
  for(const k of EXAMPLES){const X=U.SCENARIOS[k];out[k]={식:X.qSym,이야기:X.qConcrete,답:X.ans,단계:{}};
    for(const s of U.ALL_STAGES){const sc=X[s];if(!sc)continue;const st=out[k].단계[s]={이름:sc.badge,물음:[]};
      sc.steps.forEach((t,i)=>{clear();S.prob=k;S.stage=s;S.cur=i;
        const words=['text','eq','ans','bridge','action','doneLabel','drag','short','slot'].filter(f=>t[f]!==undefined).map(f=>`${f}: ${t[f]}`);if(t.choice)words.push('choice: '+t.choice.join(' / '));
        const seen={};for(const [name,html] of screens(t))seen[name]=hash(html);
        if(i===sc.steps.length-1){clear();S.over=true;for(const f of ['pie','bar'])for(const d of ['grid','line']){Object.assign(S,{fracShape:f,decMode:d});seen[`끝난 화면 ${f} ${d}`]=hash(U.screen())}}
        st.물음.push({글:words,화면수:Object.keys(seen).length,화면:hash(JSON.stringify(seen)),seen})})}}
  return out;
}
const now=readExamples();
if(SAVE){const o=JSON.parse(JSON.stringify(now));let n=0;for(const k in o)for(const s in o[k].단계)for(const q of o[k].단계[s].물음){n+=q.화면수;delete q.seen}fs.writeFileSync(BASE,JSON.stringify(o,null,1)+'\n');console.log(`예시 7개의 화면 ${n}장을 적어 두었습니다: ${BASE}`);process.exit()}
const base=JSON.parse(fs.readFileSync(BASE,'utf8'));let exScreens=0,exSteps=0;
for(const k of EXAMPLES){for(const f of ['식','이야기','답'])if(base[k][f]!==now[k][f])note('예시가 바뀜',`${k} ${f}`);
  for(const s in base[k].단계){const a=base[k].단계[s],b=now[k].단계[s];if(!b||a.이름!==b.이름||a.물음.length!==b.물음.length){note('예시가 바뀜',`${k} ${s} 단계`);continue}
    a.물음.forEach((q,i)=>{const r=b.물음[i];exSteps++;exScreens+=r.화면수;
      if(q.글.join('\n')!==r.글.join('\n'))note('예시의 글이 바뀜',`${k} ${s}-${i+1}: ${r.글.filter((x,j)=>x!==q.글[j]).join(' | ')}`);
      else if(q.화면!==r.화면||q.화면수!==r.화면수)note('예시의 화면이 바뀜',`${k} ${s}-${i+1} ${r.글[0]}`)})}}
console.log(`예시 7개: 물음 ${exSteps}개, 화면 ${exScreens}장을 원본과 견줌`);

// ───────── 2) 자동 단계 ─────────
// 게임에 나오는 덧셈·뺄셈 식과 예시 100문제로 자동 단계를 만들어, 그림의 모형을 세고 글을 읽는다.
const CASES=[...new Map([...JSON.parse(fs.readFileSync(path.join(__dirname,'add-sub-cases.json'),'utf8')).식.map(s=>s.split(' → ')),...U.ALL_ELEM_CASES.map(c=>[c.q,c.w||''])]).entries()];
const LOOKS={fmatch:[['pie','grid'],['bar','grid']],funlike:[['pie','grid'],['bar','grid']],decimal:[['pie','grid']],whole:[['pie','grid']]};
// 그림 속 모형: data-v는 있는 것, data-out은 덜어낸 것, data-ghost는 움직이기만 하는 것
const tally=svg=>{const L=[];let out=0;for(const m of String(svg).matchAll(/<g( data-ghost="1")?(?: data-(v|out)="([\d.]+)")?[^>]*>/g)){if(m[1])continue;if(m[2]==='v')L.push(+m[3]);else if(m[2]==='out')out+=+m[3]}return{L,sum:L.reduce((a,b)=>a+b,0),out,any:/data-(v|out)=/.test(svg)}};
const bag=L=>{const c={};L.forEach(v=>{if(v)c[v]=(c[v]||0)+1});return c},same=(a,b)=>{const k=new Set([...Object.keys(a),...Object.keys(b)]);return[...k].every(x=>(a[x]||0)===(b[x]||0))},near=(a,b)=>Math.abs(a-b)<1e-6;
// 모형의 놓인 자리: 앞 장면의 끝과 다음 장면의 처음을 견줄 때 쓴다. 색과 움직임은 보지 않는다
const spots=svg=>{const t=String(svg),R=[];for(const m of t.matchAll(/<g data-v="([\d.]+)"[^>]*>(<(?:rect|circle|path)[^>]*>)/g)){const g=m[2].match(/(?: (?:x|y|cx|cy|r|width|height|d)="[^"]*")/g);R.push(m[1]+(g||[]).join(''))}return R.sort().join('\n')};
// 문제의 수만 보고 센다: 받아올림·받아내림을 몇 번 해야 하는가 (엔진이 정한 차례를 빌리지 않는다)
const PLACES=p=>p.domain==='whole'?[1000,100,10,1]:p.domain==='decimal'?(p.dp===2?[100,10,1]:[10,1]):[p.commonDen,1];
const regroups=(A,B,add,V)=>{let n=0,c=0;for(let i=V.length-1;i>0;i--){const size=V[i-1]/V[i],x=Math.floor(A/V[i])%size,y=Math.floor(B/V[i])%size;c=add?(x+y+c>=size?1:0):(x-c<y?1:0);n+=c}return n};
const exp10=(n,vals)=>{const c={};vals.forEach((v,i)=>{const k=i?Math.floor(n/v)%Math.round(vals[i-1]/v):Math.floor(n/v);if(k)c[v]=k});return c};
const seenKinds={};let cases=0,scenes=0,noModel=0;
for(const [q,w] of CASES){
  let r;clear();try{r=U.build(q,w)}catch(e){note('단계를 만들지 못함',`${q}: ${e.message}`);continue}
  const p=r.p;if(!p||!r.sc){note('단계를 만들지 못함',q);continue}
  cases++;seenKinds[p.domain]=(seenKinds[p.domain]||0)+1;
  if(!LOOKS[p.domain])continue;
  const add=p.op==='+',frac=/^f/.test(p.domain),V=PLACES(p),unit=V[0],A=frac?p.a.w*unit+p.a.n*unit/p.a.d:p.ai,B=frac?p.b.w*unit+p.b.n*unit/p.b.d:p.bi,END=add?A+B:A-B,need=regroups(A,B,add,V),goal=exp10(END,V);
  const twoDigit=r.sc.s1b&&r.sc.s1b.steps.some(t=>/^dyn(Add|Sub)/.test(t.drag||'')); // 예시(25 + 26, 51 − 28)의 두 자리 그림을 그대로 쓰는 식
  for(const [shape,dec] of LOOKS[p.domain]){
    const draw=(step,acted,placed)=>{Object.assign(S,{fracShape:shape,decMode:dec,acted});scenes++;let x;try{x=String(step.model(acted,placed||new Set()))}catch(e){note('그림에서 오류',`${q} ${step.text}: ${e.message}`);return''}if(/undefined|NaN|\[object/.test(x))note('그림에 알 수 없는 값',`${q} ${step.text}`);return x};
    // 살펴보기: 값이 그대로인가, 한 번에 하나만 바뀌는가, 장면이 이어지는가
    if(r.allowed.includes('s1')&&!twoDigit){clear();S.prob='dyn';S.stage='s1';let last=null,swaps=0,took=0,cards=false;
      r.sc.s1.steps.forEach((t,i)=>{S.cur=i;if(t.drag)return;const x=draw(t,false),a=tally(x);if(!a.any){if(END&&!/변환|바꾸기|→분수/.test(t.short+(t.action||'')))note('모형을 셀 수 없는 그림',`${q} s1-${i+1} ${t.text}`);return}
        const isCard=/통분$|^공통분모/.test(t.short);if(!near(a.sum,isCard?A+B:took?END:add?END:A))note('모형의 값이 식과 다름',`${q} s1-${i+1}: ${a.sum} (식 ${isCard?A+B:took?END:add?END:A})`);
        if(last!==null&&!cards&&last!==spots(x))note('앞 장면과 다음 장면의 모형이 다름',`${q} s1-${i+1} ${t.text}`);
        cards=isCard;last=spots(x);
        if(t.action){const y=draw(t,true),b=tally(y),da=bag(a.L),db=bag(b.L);last=spots(y);
          if(isCard){if(!near(b.sum,a.sum))note('모형의 값이 식과 다름',`${q} s1-${i+1} 누른 뒤: ${b.sum}`)}
          else if(same(da,db)){if(!/모으기/.test(t.action))note('눌러도 바뀌지 않음',`${q} s1-${i+1} ${t.action}`)}
          else if(near(a.sum,b.sum)){swaps++;const D=Object.keys({...da,...db}).map(k=>[+k,(db[k]||0)-(da[k]||0)]).filter(z=>z[1]);if(D.length!==2||Math.min(Math.abs(D[0][1]),Math.abs(D[1][1]))!==1&&!(frac&&p.a.imp))note('한 번에 여러 가지가 바뀜',`${q} s1-${i+1} ${JSON.stringify(D)}`);if(!/바꾸기|풀기/.test(t.action))note('단추의 말과 다르게 바뀜',`${q} s1-${i+1} ${t.action}`)}
          else if(!add&&near(a.sum-b.sum,B)){took++;if(!/덜어내기/.test(t.action))note('단추의 말과 다르게 바뀜',`${q} s1-${i+1} ${t.action}`)}
          else note('모형의 값이 식과 다름',`${q} s1-${i+1} 누른 뒤: ${b.sum}`)}
        else if(i===r.sc.s1.steps.length-1&&!same(bag(a.L),goal))note('끝 그림의 모형이 답과 다름',`${q}: ${JSON.stringify(bag(a.L))} (답 ${JSON.stringify(goal)})`)});
      if(swaps!==need)note('받아올림·받아내림 장면 수가 다름',`${q}: ${swaps}번 (필요 ${need}번)`);
      if(!add&&took!==(B?1:0))note('덜어내기 장면 수가 다름',`${q}: ${took}번`)}
    // 직접 조작: 하나씩 놓을 때마다 값이 그대로인가
    if(r.allowed.includes('s1b')){clear();S.prob='dyn';S.stage='s1b';S.mbTaken=null;let swaps=0;
      r.sc.s1b.steps.forEach((t,i)=>{S.cur=i;
        if(twoDigit){if(!t.drag)return;const c=U.getDragConfig(t.drag),val=L=>L.reduce((s,x)=>s+(x.count||1)*((x.subKind||x.kind)==='unit'||(x.subKind||x.kind)==='ones'?1:10),0);if(/Carry|Unbundle/.test(t.drag))swaps++;if(/Sort$/.test(t.drag)&&!near(val(c.pieces),add?A+B:A))note('놓을 모형이 식과 다름',`${q} ${t.drag}: ${val(c.pieces)}`);if(/Take$/.test(t.drag)&&!near(val(c.pieces),A))note('놓을 모형이 식과 다름',`${q} ${t.drag}: ${val(c.pieces)}`);return}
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
    // 표·식 전개·세로셈의 그림
    for(const s of ['s2','s3a','s3b'])if(r.allowed.includes(s)&&!twoDigit){clear();S.prob='dyn';S.stage=s;r.sc[s].steps.forEach((t,i)=>{S.cur=i;const x=draw(t,false),a=tally(x);if(!x)return;if(!a.any){if(!/기약분수|소수로|분수로 바꾸/.test(t.text))noModel++;return}
      const ok=add?[A+B]:[A,END,A+B];if(frac&&S.stage)ok.push(A+B);const part=!add&&a.sum<A&&a.sum>=END;if(!ok.some(v=>near(v,a.sum))&&!part)note('힌트 그림의 값이 식과 다름',`${q} ${s}-${i+1} ${t.text}: ${a.sum}`)})}
  }
}
console.log(`자동 단계: 식 ${cases}개 (${Object.entries(seenKinds).map(([k,n])=>`${k} ${n}`).join(', ')}), 그림 ${scenes}장${noModel?`, 모형을 세지 않은 힌트 ${noModel}장`:''}`);

// ───────── 결과 ─────────
const K=Object.keys(fails);
if(!K.length)console.log('문제 없음');
for(const k of K){console.log(`\n■ ${k}: ${fails[k].n}`);fails[k].ex.forEach(x=>console.log('   '+x))}
process.exitCode=K.length?1:0;
