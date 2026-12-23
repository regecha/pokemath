// 덧셈·뺄셈 엔진 검사:  node cra/test-add-sub.js [엔진.html]
//   1) 예시 지킴이: 손으로 만든 예시 7개의 모든 화면이 처음 받은 원본(V9.1)과 글자까지 같은가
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

// ───────── 결과 ─────────
const K=Object.keys(fails);
if(!K.length)console.log('문제 없음');
for(const k of K){console.log(`\n■ ${k}: ${fails[k].n}`);fails[k].ex.forEach(x=>console.log('   '+x))}
process.exitCode=K.length?1:0;
