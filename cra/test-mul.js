// 곱셈 엔진 전수 검사:  node cra/test-mul.js
const E=require('./extract-engine.js')(),P=(q,o)=>E.parseMultiplyProblem(q,o);
const STAGES=[...E.stages,E.quickStage],fails={},note=(k,m)=>{(fails[k]??={n:0,ex:[]}).n++;if(fails[k].ex.length<6)fails[k].ex.push(m)};
// 난수는 고정 씨앗으로 만들어 언제 돌려도 같은 결과가 나온다.
let seed=20260;const rnd=()=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return seed/4294967296},ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));

// 1) 조사: 숫자 뒤 조사가 읽는 소리와 맞는가
const BAT={0:1,1:1,3:1,6:1,7:1,8:1,2:0,4:0,5:0,9:0};
const batchim=v=>{v=v.replace(/\/.*/,'').split(' ').pop();return /^[1-9]\d*0$/.test(v)?1:BAT[v.slice(-1)]};
const JO=/((?:\d+ )?\d+(?:\.\d+)?(?:\/\d+)?)(이에요|예요|은|는|을|를|과|와|이|가)(?=[ ,.!?]|$)/g;
const josa=(t,w)=>{for(const m of String(t??'').matchAll(JO)){const has=['은','을','과','이','이에요'].includes(m[2])?1:0;if(batchim(m[1])!==has)note('조사',w+' » '+m[0])}};
// 2) 힌트가 답을 그대로 말하는가 (식이나 질문에 이미 보이는 수는 제외)
const nums=t=>String(t??'').match(/(?:\d+ )?\d+\/\d+|\d+(?:\.\d+)?/g)||[];
const leak=(t,w)=>{if(t.choices||/÷/.test(t.hint)&&t.final||t.answer==='0'||t.answer==='1'||t.action)return;const seen=new Set([...nums(t.text),...nums(t.eq)]);if(nums(t.hint).includes(t.answer)&&!seen.has(t.answer))note('힌트에 답 노출',w+' » '+t.hint+' (답 '+t.answer+')');if(nums(t.text).includes(t.answer)&&t.final&&!t.text.includes('절반')&&!nums(t.eq).includes(t.answer))note('질문에 최종 답 노출',w+' » '+t.text)};
// 3) 단계의 식이 참인가 (단순한 a∘b=c 꼴만)
const val=x=>{x=x.trim();const m=x.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);return m?(+(m[1]||0))+m[2]/m[3]:+x};
const truth=(t,w)=>{if(t.answer==='O'||t.answer==='X')return;const e=t.eq.replace('□',t.answer);const m=e.match(/^([\d./ ]+?) ([×÷+]) ([\d./ ]+?) = ([\d./ ]+)$/);if(!m)return;const [x,y,z]=[m[1],m[3],m[4]].map(val),r=m[2]==='×'?x*y:m[2]==='÷'?x/y:x+y;if(Math.abs(r-z)>1e-9)note('거짓 등식',w+' » '+e)};

let steps=0;
function check(q,w,opts={}){
  const p=P(q,opts);if(!p.ok){note('해석 실패',q);return}
  const d=E.diagnoseMultiplyError(p,w),tag=q+(w?'→'+w:'');josa(d.message,tag);
  const c=E.buildReasonablenessConfrontation(p,w,d);
  if(c){josa(c.text,tag);josa(c.why,tag);c.choices.forEach(x=>josa(x,tag));if(!c.choices.includes(c.answer)||new Set(c.choices).size!==c.choices.length)note('생각 열기 보기 오류',tag)}
  // 세로셈은 묶은 상태와 한 칸씩 펼친 상태를 모두 본다.
  for(const [s,unfold] of [...STAGES.map(s=>[s]),...(p.work||p.domain==='decimal'?[['s3b',['row0']],['s3b',['sum']],['s3b',['row0','row1','sum']]]:[])]){
    const list=E.buildStageSteps(p,s,{diag:d,wrong:w,unfold});
    if(s==='s3b'&&!unfold&&p.work&&list.length>8)note('세로셈 8단계 초과',tag+' '+list.length);
    if(!list.length||!list.at(-1).final&&!(p.result?.N===0)&&s!=='s1'){note('최종 단계 없음',tag+' '+s)}
    if(s==='quick'&&list.length>5)note('짧은 풀이 5단계 초과',tag+' '+list.length);
    for(const t of list){steps++;const at=tag+' ['+s+'/'+t.kind+']';
      josa(t.text,at);josa(t.hint,at);josa(t.okMsg,at);leak(t,at);truth(t,at);
      if(!E.isStepAnswerCorrect(t,t.answer))note('정답이 거부됨',at+' '+t.answer);
      if(t.choices&&new Set(t.choices).size!==t.choices.length)note('보기 중복',at);
      if(/undefined|NaN|null/.test([t.text,t.eq,t.hint,t.answer,t.okMsg].join('|')))note('깨진 문구',at+' '+t.text);
    }
    for(let i=1;i<list.length;i++)if(p.a?.s!==p.b?.s&&list[i].eq===list[i-1].eq&&list[i].answer===list[i-1].answer&&!list[i].choices&&!list[i].action&&!list[i-1].choices&&!list[i].final&&!['times','carry','sumcol','sumcarry','cut-base','cut-top','simplify-den','numerator','denominator','dp'].includes(list[i].kind))note('같은 질문 반복',tag+' '+s+' '+list[i].eq);
  }
}
const all=[];for(let a=0;a<10;a++)for(let b=0;b<10;b++)all.push(`${a}×${b}`);E.presets.forEach(g=>all.push(...g.items));
for(const q of new Set(all)){const p=P(q);check(q,'');for(const m of E.generateMisconceptions(p))check(q,m.wrong);if(p.domain==='fact')for(let w=1;w<=81;w+=3)check(q,''+w)}
for(let k=0;k<1500;k++){const A=ri(10,999),B=A>99||rnd()<.5?ri(2,9):ri(10,99),q=`${A}×${B}`;check(q,'');for(const m of E.generateMisconceptions(P(q)))check(q,m.wrong)}
for(let k=0;k<500;k++){const f=()=>{const d=ri(2,9);return (rnd()<.35?ri(1,3)+' ':'')+ri(1,d-1)+'/'+d},q=rnd()<.3?`${f()}×${ri(2,9)}`:`${f()}×${f()}`;check(q,'');for(const m of E.generateMisconceptions(P(q)))check(q,m.wrong)}
for(let k=0;k<500;k++){const f=()=>(ri(1,99)/(rnd()<.5?10:100)).toString(),q=`${f()}×${f()}`,p=P(q);if(!p.ok)continue;check(q,'');for(const m of E.generateMisconceptions(p))check(q,m.wrong)}

// 4) 의도한 오류를 제대로 진단하는가
const two=(f)=>()=>f(ri(1,9),ri(1,9),ri(2,9));
const kinds={
 '이어쓰기':[two((t,u,b)=>u*b>9&&[`${t}${u}×${b}`,`${t*b}${u*b}`]),['CONCAT']],
 '일의 자리만 곱함':[two((t,u,b)=>u*b>9&&[`${t}${u}×${b}`,`${t}${u*b}`]),['ONES-ONLY']],
 '낱개처럼 곱해 더함':[two((t,u,b)=>[`${t}${u}×${b}`,`${t*b+u*b}`]),['TENS-AS-ONES']],
 '올린 수 먼저 더함':[two((t,u,b)=>{const c=Math.floor(u*b/10);return c&&[`${t}${u}×${b}`,`${(t+c)*b*10+u*b%10}`]}),['CARRY-FIRST']],
 '받아올림 누락':[two((t,u,b)=>u*b>9&&[`${t}${u}×${b}`,`${t*b*10+u*b%10}`]),['CARRY-MISS']],
 '같은 자리끼리만':[()=>{const [a,b,c,d]=[ri(1,9),ri(1,9),ri(1,9),ri(1,9)];return [`${a}${b}×${c}${d}`,`${a*c*100+b*d}`]},['SAME-PLACE']],
 '두 줄 받아올림 누락':[()=>{const A=ri(12,99),B=ri(12,99),n=d=>{const u=A%10,t=Math.floor(A/10);return t*d*10+u*d%10};if((A%10)*(B%10)<10||(A%10)*Math.floor(B/10)<10)return;return [`${A}×${B}`,`${n(B%10)+10*n(Math.floor(B/10))}`]},['CARRY-MISS']],
 '십의 자리 안 밀기':[()=>{const A=ri(12,99),B=ri(12,99);return B%10&&[`${A}×${B}`,`${A*(B%10)+A*Math.floor(B/10)}`]},['SHIFT']],
 '한 줄만 계산':[()=>{const A=ri(12,99),B=ri(12,99);return B%10&&[`${A}×${B}`,`${A*(B%10)}`]},['ROW-MISSING']],
 '빈칸에 더하기':[()=>{const k=ri(2,9),r=ri(2,9);return [`□×${k}=${k*r}`,`${k*r+k}`]},['BOX-ADD']],
};
console.log('검사한 단계',steps.toLocaleString());
console.log('\n진단 일치율(첫 진단 기준, 유형별 400개)');
for(const [name,[mk,codes]] of Object.entries(kinds)){let n=0,ok=0,other={};while(n<400){const c=mk();if(!c)continue;const p=P(c[0]);if(!p.ok||E.checkAnswer(p,c[1]))continue;n++;const code=E.diagnoseMultiplyError(p,c[1]).code;if(codes.includes(code))ok++;else other[code]=(other[code]||0)+1}
 const rate=ok/n;console.log(' ',name.padEnd(14,'　'),(rate*100).toFixed(1)+'%',JSON.stringify(other));if(rate<.8)note('진단 일치율 80% 미만',name)}
let near=0,tot=0,re=0;for(let a=2;a<10;a++)for(let b=2;b<10;b++)for(let w=1;w<=81;w++){if(w===a*b)continue;tot++;const c=E.diagnoseMultiplyError(P(`${a}×${b}`),''+w).code;if(c==='FACT-NEAR')near++;if(c==='RECHECK')re++}
console.log(`  구구단 오답 ${tot}개 중 '비슷한 구구단' ${near}개(${(near/tot*100).toFixed(0)}%), 원인 모름 ${re}개(${(re/tot*100).toFixed(0)}%)`);
let miss={},mt=0;for(const q of new Set(all)){const p=P(q);for(const m of E.generateMisconceptions(p)){mt++;const d=E.diagnoseMultiplyError(p,m.wrong);if(E.buildStageSteps(p,'quick',{diag:d,wrong:m.wrong})[0].kind!=='mis-repair')miss[d.code]=(miss[d.code]||0)+1}}
console.log(`  대표 오답 ${mt}건 중 교정 첫 단계가 없는 경우`,JSON.stringify(miss));
console.log('\n문제 목록');const ks=Object.keys(fails);if(!ks.length)console.log('  없음');for(const k of ks)console.log('  ✗',k,fails[k].n,'\n     '+fails[k].ex.join('\n     '));
process.exit(ks.length?1:0);
