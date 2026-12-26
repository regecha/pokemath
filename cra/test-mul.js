// 곱셈 엔진 전수 검사:  node cra/test-mul.js [엔진.html]
const E=require('./extract-engine.js')(process.argv[2]),P=(q,o)=>E.parseMultiplyProblem(q,o);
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
// 교과서와 다르게 쓰던 말, 겹말, 괄호 뒤 조사
const OLD=/이상|이하|초과|미만|번째 자리에 오도록|배'으로|만큼'로|\d모형|등분|기준점|구구단|영역|단위 조각|나누세요|묶음 묶음|보태|배열의 방향|기준이 되는 양의 몇 배/;
const bat=c=>{const k=c.charCodeAt(0)-44032;return k>=0&&k<11172?k%28:-1},fit=(v,j)=>{const b=bat(v.slice(-1));return b<0||(j==='으로'?b>0&&b!==8:j==='로'?!b||b===8:['은','을','과','이','이에요'].includes(j)===b>0)};
const words=(x,w,code)=>{x=String(x??'');const o=x.match(OLD);if(o)note('바꾸기로 한 말',w+' » '+x);
  if(/받아올림/.test(x)&&code!=='SUM-CARRY')note('곱셈에는 올림이라고 쓴다',w+' » '+x);
  for(const m of x.matchAll(/([가-힣]+)\([^()]*\)(은|는|을|를|과|와|이|가)(?![가-힣])/g))if(!fit(m[1],m[2]))note('괄호 뒤 조사',w+' » '+m[0])};
// 3) 단계의 식이 참인가 (단순한 a∘b=c 꼴만)
const val=x=>{x=x.trim();const m=x.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);return m?(+(m[1]||0))+m[2]/m[3]:+x};
const truth=(t,w)=>{if(t.answer==='O'||t.answer==='X')return;const e=t.eq.replace('□',t.answer);const m=e.match(/^([\d./ ]+?) ([×÷+]) ([\d./ ]+?) = ([\d./ ]+)$/);if(!m)return;const [x,y,z]=[m[1],m[3],m[4]].map(val),r=m[2]==='×'?x*y:m[2]==='÷'?x/y:x+y;if(Math.abs(r-z)>1e-9)note('거짓 등식',w+' » '+e)};

// 보기의 값: 곱셈·덧셈식과 수만 계산하고, 말로 된 보기는 null
const worth=x=>{const m=String(x).replace(/\s*배$/,'').split(/\s*([×+])\s*/).map((v,i)=>i%2?v:val(v));if(m.some((v,i)=>i%2?0:!Number.isFinite(v)))return null;let sum=0,prod=m[0];for(let i=1;i<m.length;i+=2){if(m[i]==='×')prod*=m[i+1];else{sum+=prod;prod=m[i+1]}}return sum+prod};

let steps=0;
function check(q,w,opts={}){
  const p=P(q,opts);if(!p.ok){note('해석 실패',q);return}
  const d=E.diagnoseMultiplyError(p,w),tag=q+(w?'→'+w:'');josa(d.message,tag);words(d.message,tag,d.code);
  const c=E.buildReasonablenessConfrontation(p,w,d);
  if(c){for(const x of [c.text,c.why,...c.choices]){josa(x,tag);words(x,tag,d.code)}if(!c.choices.includes(c.answer)||new Set(c.choices).size!==c.choices.length)note('생각 열기 보기 오류',tag)}
  // 세로셈은 묶은 상태와 한 칸씩 펼친 상태를 모두 본다.
  for(const [s,unfold] of [...STAGES.map(s=>[s]),...(p.work||p.domain==='decimal'?[['s3b',['row0']],['s3b',['sum']],['s3b',['row0','row1','sum']]]:[])]){
    const list=E.buildStageSteps(p,s,{diag:d,wrong:w,unfold});
    if(s==='s3b'&&!unfold&&p.work&&list.length>8)note('세로셈 8단계 초과',tag+' '+list.length);
    if(!list.length||!list.at(-1).final&&!(p.result?.N===0)&&s!=='s1'){note('최종 단계 없음',tag+' '+s)}
    if(s==='quick'&&list.length>5)note('짧은 풀이 5단계 초과',tag+' '+list.length);
    for(const t of list){steps++;const at=tag+' ['+s+'/'+t.kind+']';
      josa(t.text,at);josa(t.hint,at);josa(t.okMsg,at);leak(t,at);truth(t,at);
      for(const x of [t.text,t.hint,t.okMsg,...(t.choices||[])])words(x,at,d.code);
      if(t.choices?.some(x=>/^[-−]\s*\d/.test(x)))note('0보다 작은 보기',at+' '+t.choices.join(' / '));
      if(!E.isStepAnswerCorrect(t,t.answer))note('정답이 거부됨',at+' '+t.answer);
      if(t.choices&&new Set(t.choices).size!==t.choices.length)note('보기 중복',at);
      if(/undefined|NaN|null/.test([t.text,t.eq,t.hint,t.answer,t.okMsg].join('|')))note('깨진 문구',at+' '+t.text);
      if(/(^|[^\d.])1의 자리|(^|[^\d.])10의 자리/.test([t.text,t.hint,t.okMsg].join('|')))note('자리 이름',at+' '+t.text);
      // 값이 같은 보기: 알맞은 식을 고르는데 다른 보기도 맞는 식이면 안 된다
      if(t.choices&&/□/.test(t.eq)){const v=t.choices.map(worth),a=worth(t.answer);if(a!==null&&v.filter(x=>x!==null&&Math.abs(x-a)<1e-9).length>1)note('값이 같은 보기',at+' '+t.choices.join(' / '))}
      // 스스로 풀기에서는 0을 곱한 줄을 따로 묻지 않는다
      if(s==='s4'&&p.work&&!t.final&&/× 0 = □/.test(t.eq))note('0을 곱한 줄을 물음',at+' '+t.eq);
    }
    for(let i=1;i<list.length;i++)if(p.a?.s!==p.b?.s&&list[i].eq===list[i-1].eq&&list[i].answer===list[i-1].answer&&!list[i].choices&&!list[i].action&&!list[i-1].choices&&!list[i].final&&!['times','cellmul','carry','sumcol','sumcarry','cut-base','cut-top','simplify-den','numerator','denominator','dp'].includes(list[i].kind))note('같은 질문 반복',tag+' '+s+' '+list[i].eq);
  }
}
const all=[];for(let a=0;a<10;a++)for(let b=0;b<10;b++)all.push(`${a}×${b}`);E.presets.forEach(g=>all.push(...g.items));
for(const q of new Set(all)){const p=P(q);check(q,'');for(const m of E.generateMisconceptions(p))check(q,m.wrong);if(p.domain==='fact')for(let w=1;w<=81;w+=3)check(q,''+w)}
// 0이 든 곱셈: 모든 단계가 열리고 스스로 풀기는 한 번에 묻는다
for(const q of ['27×0','0×27','40×0','0×40','100×0','0×100','205×0','24×30','30×24','40×50','205×4','250×4','500×3','308×6','110×9']){check(q,'');const p=P(q);for(const m of E.generateMisconceptions(p))check(q,m.wrong);const n=E.buildStageSteps(p,'s4',{}).length;if(/(^|×)0(×|$)/.test(q)&&n!==1)note('0을 곱하는 스스로 풀기',q+' '+n+'단계')}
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
 '올림 누락':[two((t,u,b)=>u*b>9&&[`${t}${u}×${b}`,`${t*b*10+u*b%10}`]),['CARRY-MISS']],
 '같은 자리끼리만':[()=>{const [a,b,c,d]=[ri(1,9),ri(1,9),ri(1,9),ri(1,9)];return [`${a}${b}×${c}${d}`,`${a*c*100+b*d}`]},['SAME-PLACE']],
 '두 줄 올림 누락':[()=>{const A=ri(12,99),B=ri(12,99),n=d=>{const u=A%10,t=Math.floor(A/10);return t*d*10+u*d%10};if((A%10)*(B%10)<10||(A%10)*Math.floor(B/10)<10)return;return [`${A}×${B}`,`${n(B%10)+10*n(Math.floor(B/10))}`]},['CARRY-MISS']],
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
// 5) 이야기 문제: 곱셈 한 번으로 풀리는 것만 읽고, 나머지는 까닭을 말하며 거절하는가
const YES=[['6상자에 연필이 27자루씩 들어 있어요. 연필은 모두 몇 자루인가요?','27 × 6'],
 ['귤을 한 봉지에 5개씩 네 봉지에 담았습니다. 귤은 모두 몇 개입니까?','5 × 4'],
 ['빨간 끈은 6 cm이고, 파란 끈의 길이는 빨간 끈의 3배예요. 파란 끈은 몇 cm일까요?','6 × 3'],
 ['사과가 8개 있어요. 배는 사과의 3배만큼 있어요. 배는 모두 몇 개인가요?','8 × 3'],
 ['12 cm의 5배는 몇 cm인가요?','12 × 5'],
 ['길이가 2.5 m인 끈의 0.6배는 몇 m인가요?','2.5 × 0.6'],
 ['색종이 36장의 3/4은 몇 장인가요?','36 × 3/4'],
 ['리본 12 m 중에서 2/6만큼 사용했어요. 사용한 리본은 몇 m인가요?','12 × 2/6'],
 ['어린이 4명이 구슬을 6개씩 가지고 있어요. 구슬은 모두 몇 개인가요?','6 × 4'],
 ['250원짜리 과자를 3봉지 샀어요. 모두 얼마인가요?','250 × 3'],
 ['한 시간에 80 km를 가는 자동차가 3시간 동안 가면 모두 몇 km를 갈까요?','80 × 3'],
 ['색종이를 한 명에게 4장씩 6명에게 나누어 주려고 해요. 색종이는 모두 몇 장 필요한가요?','4 × 6'],
 ['자전거 5대가 있어요. 자전거 한 대에는 바퀴가 2개 있어요. 바퀴는 모두 몇 개인가요?','2 × 5'],
 ['세로 3 cm, 가로 5 cm인 직사각형의 넓이는 몇 cm²인가요?','3 × 5'],
 ['우유가 한 컵에 1/4 L씩 들어 있어요. 3컵에는 모두 몇 L가 들어 있나요?','1/4 × 3'],
 ['한 모둠에 4명씩 7모둠이 있습니다. 학생은 모두 몇 명입니까?','4 × 7'],
 ['한 화분에 꽃이 3송이씩 5화분 있어요. 꽃은 모두 몇 송이인가요?','3 × 5'],
 ['민지는 하루에 줄넘기를 45번씩 12일 동안 했어요. 모두 몇 번 했을까요?','45 × 12'],
 ['형은 구슬을 9개 가지고 있어요. 누나는 형의 2배를 가지고 있어요. 누나의 구슬은 몇 개인가요?','9 × 2'],
 ['책장에 동화책이 14권 있고 위인전은 동화책의 3배만큼 있어요. 위인전은 몇 권인가요?','14 × 3'],
 ['고양이의 무게는 4 kg이고 강아지의 무게는 고양이의 무게의 3배입니다. 강아지의 무게는 몇 kg입니까?','4 × 3'],
 ['파란 구슬은 빨간 구슬의 4배입니다. 빨간 구슬이 6개일 때 파란 구슬은 몇 개입니까?','6 × 4'],
 ['물 5/6 L의 2/5를 마셨습니다. 마신 물은 몇 L입니까?','5/6 × 2/5'],
 ['한 명이 피자를 1/8판씩 먹었습니다. 5명이 먹은 피자는 모두 몇 판입니까?','1/8 × 5'],
 ['쌀이 4/5 kg 있습니다. 그중에서 3/4을 밥을 짓는 데 썼습니다. 밥을 짓는 데 쓴 쌀은 몇 kg입니까?','4/5 × 3/4'],
 ['한 통에 물이 3.25 L씩 들어 있습니다. 8통에 들어 있는 물은 모두 몇 L입니까?','3.25 × 8'],
 ['운동장에 학생들이 한 줄에 15명씩 8줄로 서 있습니다. 운동장에 서 있는 학생은 모두 몇 명입니까?','15 × 8'],
 ['지우개 한 개의 값은 350원입니다. 지우개 4개의 값은 얼마입니까?','350 × 4'],
 ['민수는 매일 우유를 200 mL씩 마십니다. 7일 동안 마신 우유는 몇 mL입니까?','200 × 7'],
 ['굴비 한 두름은 20마리입니다. 굴비 12두름은 모두 몇 마리입니까?','20 × 12'],
 ['철사 한 도막의 길이는 3/8 m입니다. 철사 5도막의 길이는 모두 몇 m입니까?','3/8 × 5'],
 ['현우의 몸무게는 32 kg이고, 아버지의 몸무게는 현우 몸무게의 2.5배입니다. 아버지의 몸무게는 몇 kg입니까?','32 × 2.5'],
 ['한 상자에 도넛이 12개 들어 있습니다. 5상자에는 도넛이 모두 몇 개 들어 있습니까?','12 × 5'],
 ['감자를 하루에 1.5 kg씩 캤습니다. 6일 동안 캔 감자는 모두 몇 kg입니까?','1.5 × 6'],
 ['길이가 5/6 m인 색 테이프의 2/5를 사용했습니다. 사용한 색 테이프는 몇 m입니까?','5/6 × 2/5'],
 ['학생 24명의 3/8이 안경을 썼습니다. 안경을 쓴 학생은 몇 명입니까?','24 × 3/8'],
 ['버스 한 대에 45명이 탈 수 있습니다. 버스 6대에는 모두 몇 명이 탈 수 있습니까?','45 × 6'],
 ['영희는 7살이고 이모의 나이는 영희 나이의 4배입니다. 이모는 몇 살입니까?','7 × 4']];
YES.push(['어머니의 나이는 9살인 민수 나이의 4배예요. 어머니는 몇 살인가요?','9 × 4'],
 ['형은 우표를 13장 모았고 누나는 형의 24배를 모았어요. 누나는 우표를 몇 장 모았나요?','13 × 24'],
 ['사과 8개의 3배는 몇 개인가요?','8 × 3'],
 ['25 cm의 12배는 몇 cm인가요?','25 × 12'],
 ['개미가 간 거리는 6 m이고 달팽이가 간 거리는 개미가 간 거리의 3배예요. 달팽이가 간 거리는 몇 m인가요?','6 × 3'],
 ['학교에서 집까지의 거리는 3 km이고 도서관까지의 거리는 학교에서 집까지 거리의 2배예요. 도서관까지의 거리는 몇 km인가요?','3 × 2'],
 ['기차표를 한 명에게 2장씩 8명에게 나누어 주려고 해요. 기차표는 모두 몇 장 필요한가요?','2 × 8'],
 ['한 명에게 공책을 3권씩 나누어 줍니다. 27명에게 나누어 주려면 공책은 모두 몇 권 필요한가요?','3 × 27'],
 ['한 묶음에 색종이가 24장씩 있어요. 13묶음이면 모두 몇 장인가요?','24 × 13'],
 ['구슬을 6개씩 8번 꺼냈어요. 꺼낸 구슬은 모두 몇 개인가요?','6 × 8'],
 ['공책 한 권에 900원이에요. 공책 7권은 모두 얼마인가요?','900 × 7'],
 ['하루에 책을 24쪽씩 읽어요. 15일 동안 모두 몇 쪽을 읽을까요?','24 × 15']);
const NO=[
 '형이 가진 구슬은 12개예요. 형이 가진 구슬은 누나가 가진 구슬의 3배예요. 누나가 가진 구슬은 몇 개인가요?',
 '개미가 간 거리는 6 m이고 개미가 간 거리는 달팽이가 간 거리의 3배예요. 달팽이가 간 거리는 몇 m인가요?','형의 나이는 12살이고 동생 나이의 3배예요. 동생은 몇 살인가요?',
 '빨간 끈은 파란 끈의 3배예요. 빨간 끈이 12 cm일 때 파란 끈은 몇 cm인가요?',
 '사과 5개와 배 3개가 있어요. 모두 몇 개인가요?',
 '구슬 20개를 4개씩 묶으면 모두 몇 묶음인가요?',
 '사탕 30개를 한 봉지에 5개씩 담았어요. 봉지는 모두 몇 개인가요?',
 '사탕 30개를 한 봉지에 5개씩 담으면 몇 봉지가 되나요?',
 '40쪽인 책을 하루에 5쪽씩 읽으면 며칠이 걸리나요?',
 '한 상자에 6개씩 4상자가 있는데 3개를 먹었어요. 모두 몇 개인가요?',
 '전체의 2/3가 12명일 때 전체는 몇 명인가요?',
 '12명은 전체의 2/3예요. 전체는 몇 명인가요?',
 '가로 5 cm, 세로 3 cm인 직사각형의 둘레는 몇 cm인가요?',
 '사탕이 5개 있었는데 3개를 더 받았어요. 모두 몇 개인가요?',
 '24장을 6명에게 똑같이 나누어 주면 한 명은 몇 장을 받나요?',
 '학생 24명이 한 줄에 6명씩 섰어요. 모두 몇 줄인가요?',
 '사과 7개의 2/3는 몇 개인가요?',
 '안녕하세요','버스에 12명이 타고 있었는데 5명이 내렸어요. 모두 몇 명인가요?',
 '3일 동안 책을 45쪽 읽었어요. 하루에 몇 쪽을 읽었나요?',
 '한 상자에 사과가 6개, 배가 4개 있어요. 과일은 모두 몇 개인가요?',
 '사탕 12개를 봉지 3개에 나누어 담았어요. 모두 몇 개인가요?',
 '물 3 L를 5명이 마셨어요. 한 명이 마신 양은 몇 L인가요?',
 '연필 5자루는 1000원이에요. 한 자루는 얼마인가요?',
 '우유 5병이 있어요. 한 병은 200원 싸요. 모두 얼마인가요?',
 '형은 구슬을 24개 가지고 있는데 동생의 3배예요. 동생은 구슬을 몇 개 가지고 있나요?',
 '강아지의 무게는 고양이의 무게의 3배이고 강아지의 무게는 12 kg입니다. 고양이의 무게는 몇 kg입니까?',
 '이모는 28살이고 이모의 나이는 영희 나이의 4배입니다. 영희는 몇 살입니까?',
 '파란 끈은 12 cm이고 파란 끈은 빨간 끈의 3배예요. 빨간 끈은 몇 cm인가요?',
 '언니는 사탕을 8개 가지고 있습니다. 동생은 언니의 3배를 가지고 있습니다. 두 사람이 가진 사탕은 모두 몇 개입니까?',
 '빨간 구슬이 6개 있습니다. 파란 구슬은 빨간 구슬의 4배입니다. 구슬은 모두 몇 개입니까?',
 '물 5/6 L의 2/5를 마셨습니다. 마시고 남은 물은 몇 L입니까?',
 '빵을 만드는 데 밀가루 3/4 kg이 필요한데 1/2 kg이 있습니다. 부족한 밀가루는 몇 kg입니까?',
 '사과 3 kg과 배 2 kg이 있습니다. 모두 몇 kg입니까?',
 '한 개에 500원인 빵 3개를 사고 2000원을 냈습니다. 얼마를 받아야 합니까?',
 '1분에 5 L씩 나오는 수도로 40 L를 받으려면 몇 분이 걸립니까?',
 '사탕 3봉지와 초콜릿 5봉지가 있습니다. 모두 몇 봉지입니까?',
 '연필 3자루와 지우개 4개를 샀습니다. 모두 몇 개를 샀습니까?',
 '세발자전거가 9대 있습니다. 바퀴는 모두 몇 개입니까?',
 '길이가 20 cm인 끈을 4 cm씩 자르면 몇 도막이 됩니까?',
 '한 상자에 12개씩 들어 있는 귤을 60개 샀습니다. 산 상자는 모두 몇 상자입니까?',
 '학생 24명 중에서 3/8이 안경을 썼습니다. 안경을 쓰지 않은 학생은 몇 명입니까?',
 '사탕을 한 명에게 5개씩 6명에게 주었더니 2개가 남았습니다. 사탕은 모두 몇 개입니까?',
 '형은 구슬을 24개 가지고 있고, 이것은 동생의 3배입니다. 동생은 몇 개를 가지고 있습니까?',
 '형은 구슬을 동생보다 3개 더 많이 가지고 있습니다. 동생이 12개이면 형은 몇 개입니까?',
 '빵 5개의 값은 4500원입니다. 빵 한 개의 값은 얼마입니까?',
 '한 변이 5 cm인 정사각형의 둘레는 몇 cm입니까?',
 '밑변이 6 cm, 높이가 4 cm인 삼각형의 넓이는 몇 cm²입니까?',
 '넓이가 24 cm²이고 가로가 6 cm인 직사각형의 세로는 몇 cm입니까?',
 '한 봉지에 과자가 8개씩 들어 있습니다. 5봉지를 사고 1000원을 냈습니다. 과자는 모두 몇 개입니까?',
 '연필 한 타는 12자루입니다. 연필 36자루는 몇 타입니까?',
 '물 2 L가 들어 있는 병에 0.5 L를 더 부었습니다. 물은 모두 몇 L입니까?',
 '하루에 3시간씩 공부하면 21시간을 공부하는 데 며칠이 걸립니까?',
 '리본 6 m를 한 사람에게 2 m씩 나누어 주면 몇 명에게 줄 수 있습니까?',
 '동생의 키는 120 cm이고 형의 키의 0.8배입니다. 형의 키는 몇 cm입니까?',
 '어떤 수에 5를 곱했더니 40이 되었습니다. 어떤 수는 얼마입니까?',
 '한 상자에 사과가 24개 있습니다. 6명이 나누어 먹으면 모두 몇 개씩 먹습니까?',
 '가로 3 m, 세로 50 cm인 직사각형의 넓이는 몇 m²입니까?',
 '한 병에 2 L씩 들어 있는 물이 5병 있습니다. 물은 모두 몇 mL입니까?',
 '귤 30개를 3상자에 똑같이 담았습니다. 한 상자에 담은 귤은 몇 개입니까?',
 '사과가 3개, 배가 사과보다 2배 더 많이 있습니다. 과일은 모두 몇 개입니까?',
 '한 모둠에 4명씩 6모둠이 있습니다. 한 명에게 색종이를 주려면 색종이는 모두 몇 장 필요합니까?'];
const BASE=['상자','바구니','열매','연필','자루','끈','리본'];
// ×10 상자(함수 상자)는 이야기 속 상자가 아니다
const noBox=x=>x.replace(/(×[\d.]+ |어느 )상자/g,'$1□').replace(/상자(?=를 지나|의 순서| 두 개를|부터)/g,'□');
// 이야기 낱말 뒤의 조사가 맞는지, 나이·길이·값을 물건처럼 '몇 살씩 있어요'라고 하지 않는지
const tell=(p,x,at)=>{if(!x)return;const w=E.storyWords(p);
  for(const v of new Set([w.item,w.noun,w.cnt.trim(),w.one,w.unit]))if(/[가-힣]$/.test(v))for(const m of x.matchAll(new RegExp('(?:^|[^가-힣])'+v+'(이에요|예요|은|는|을|를|과|와|이|가)(?![가-힣])','g')))if(!fit(v,m[1]))note('이야기 낱말 뒤 조사',at+' '+x);
  if(w.plain&&['whole','fact'].includes(p.domain)&&new RegExp('(^|[^가-힣])'+w.item+'[이가은는을를의] ').test(x))note('셀 수 없는 양을 물건처럼 말함',at+' '+x);
  if(/몇 일(?=[인을이]|$)|들어 있어요/.test(x)&&!w.box)note('담는 그릇이 아닌 묶음',at+' '+x)};
const story=(q,ws)=>{const p=P(q);if(!p.story){note('이야기를 읽지 못함',q+' '+p.reason);return}
  for(const w of ws){check(q,w);const d=E.diagnoseMultiplyError(p,w);
    for(const s of STAGES){const list=E.buildStageSteps(p,s,{diag:d,wrong:w}),at=q+' ['+s+']',f=list.at(-1);
      if(!f?.final||!f.eq.endsWith(p.story.ansUnit))note('이야기 답에 단위 없음',at);
      if(['s1','s4'].includes(s)&&!list.some(t=>t.kind==='story-expr'))note('식 고르기 단계 없음',at);
      for(const t of list)for(const x of [t.text,t.hint,t.okMsg,t.eq,t.action?.label,...(t.choices||[])]){for(const k of BASE)if(x&&noBox(x).includes(k)&&!q.includes(k))note('이야기와 다른 낱말',at+' '+x);tell(p,x,at)}}}
  const r=E.generateRetryProblem(p),z=r&&P(r);if(!z?.story||z.story.kind!==p.story.kind||z.qText===p.qText)note('비슷한 이야기 이상',q+' → '+r)};
for(const [q,e] of YES){const p=P(q);if(p.qText!==e)note('이야기 식이 다름',q+' → '+(p.qText||p.reason));else story(q,['',p.a.s,p.b.s,'9999'])}
for(const q of NO){const p=P(q);if(p.ok||!/[가-힣]/.test(p.reason||''))note('거절해야 할 이야기',q+' → '+p.qText)}
for(let k=0;k<150;k++){const a=ri(2,99),b=ri(2,a>9?40:9),[one,u,c,i]=[['한 상자','개','상자','귤'],['한 줄','명','줄','학생'],['한 묶음','장','묶음','색종이'],['하루','쪽','일','동화책'],['한 병','mL','병','주스']][k%5];
  story(`${one}에 ${i+E.krJosa(i,'이/가')} ${a}${u==='mL'?' mL':u}씩 ${b}${c}${c==='일'?' 동안':''} 있어요. 모두 몇 ${u}인가요?`,['',String(a+b),String(a*b+a)])}
const T='한 상자에 27자루씩 6상자 있어요. 모두 몇 자루인가요?';
if(!P(T,{answer:'162자루'}).ok||!P(T,{answer:'162'}).ok||P(T,{answer:'33'}).ok)note('정답 대조 이상',T);
if(!P('27×6',{story:T}).story||P('28×6',{story:T}).story)note('식과 이야기 연결 이상',T);
if(E.diagnoseMultiplyError(P('색종이 36장의 3/4은 몇 장인가요?'),'9장').code!=='PART-ONE')note('한 부분만 구한 답을 찾지 못함','36의 3/4');
console.log(`  이야기 ${YES.length+150}개 읽음, ${NO.length}개 거절 확인`);

// 두 방법 견주기: 두 방법의 마지막 값이 모두 답과 같고, 이번에 푼 방법은 많아야 하나
{let n=0;const last=x=>x.split(' = ').at(-1);
 for(const q of [...new Set(E.presets.flatMap(g=>g.items))]){const p=P(q);if(!p.ok)continue;
  for(const s of STAGES){const ws=['',...E.generateMisconceptions(p).map(m=>m.wrong)];
   for(const w of ws){const kinds=E.buildStageSteps(p,s,{diag:E.diagnoseMultiplyError(p,w),wrong:w}).map(t=>t.kind),c=E.compareMethods(p,kinds,s==='s4');if(!c)continue;n++;
    if(c.length!==2||c.some(m=>last(m.lines.at(-1))!==p.answer))note('두 방법의 값이 다름',q+' ['+s+'] '+JSON.stringify(c));
    if(c.filter(m=>m.used).length>1)note('이번에 푼 방법이 둘',q+' ['+s+']');
    if(p.domain==='fraction'&&(p.a.w||p.b.w)&&kinds.includes('convert')&&!c[0].used)note('이번에 푼 방법이 다름',q+' ['+s+'] '+w)}}}
 console.log(`  두 방법 견주기 ${n}번 확인`)}
// 곱셈만 있는 세 수: 고른 차례로 바꾸어도 답은 같고, 물음은 고른 두 수부터
for(const q of ['2×3×4','5×2×7','25×4×7','125×8×9','6×0×5']){const p=P(q),r=E.reorderChain(p,true);
 if(r.z!==p.z||r.v!==p.b*p.c||E.reorderChain(r,false).v!==p.v)note('차례 바꾸기 이상',q);
 const l=E.buildStageSteps(r,'s2');if(l[0].answer!=='뒤의 두 수'||l[1].answer!==String(p.b*p.c)||l.at(-1).answer!==p.answer)note('차례 바꾼 단계 이상',q);
 const y=E.generateRetryProblem(r);if(!y||P(y).domain!=='chain')note('차례 바꾼 뒤 비슷한 문제 없음',q)
 if(p.b*p.c!==p.z&&p.b*p.c){const w=String(p.b*p.c),d=E.diagnoseMultiplyError(p,w),l=E.buildStageSteps(p,'quick',{diag:d,wrong:w});if(d.code!=='STOP'||!l[0].text.includes(`${p.b} × ${p.c}까지만`)||l[0].answer!==`${p.a} × ${w}`)note('뒤의 두 수에서 멈춘 답',q+' '+w+' '+d.code+' '+l[0].text)}}
for(const q of ['4×(5×2)','12+3×4','24÷4×3'])if(E.reorderChain(P(q),!P(q).right)!==P(q)&&E.reorderChain(P(q),!P(q).right).v!==P(q).v)note('차례를 바꾸면 안 되는 식',q);

// 세 수의 식: 그림의 수와 물음이 식과 맞는지, 단계마다 하는 일이 다른지, 다른 순서로 계산한 답을 그 뜻으로 견주는지
{let n=0,hand=0,pair=0;const OP={'+':(x,y)=>x+y,'-':(x,y)=>x-y,'×':(x,y)=>x*y,'÷':(x,y)=>x/y},seen=new Set();
 for(const o of '+-×÷')for(const u of '+-×÷')for(const f of ['','L','R'])for(let k=0;k<60;k++){
  const [a,b,c]=k%4===3?[ri(1,200),ri(1,20),ri(1,24)]:[ri(1,40),ri(1,9),ri(1,9)],q=f==='L'?`(${a} ${o} ${b}) ${u} ${c}`:f==='R'?`${a} ${o} (${b} ${u} ${c})`:`${a} ${o} ${b} ${u} ${c}`,p=P(q);if(!p.ok)continue;
  const sc=E.chainScene(p),mate=E.chainMate(p),tag=s=>q+' ['+s+']',L=Object.fromEntries(STAGES.map(s=>[s,E.buildStageSteps(p,s,{})]));n++;
  if(sc){seen.add(sc.key);if(sc.v!==p.v)note('그림의 첫 계산',q+' '+sc.v+' '+p.v);const m=q.match(/\d+/g);if(![a,b,c].every(x=>sc.set.includes(String(x))||sc.fin.includes(String(x))||sc.put.includes(String(x))))note('장면에 식의 수가 빠짐',q+' '+sc.set);
   for(const x of [sc.set,sc.mid,sc.fin,sc.put,sc.say,sc.why])if(x&&/undefined|NaN|null/.test(x))note('장면의 깨진 말',q+' '+x);for(const x of [sc.set,sc.mid,sc.fin,sc.put,sc.why])josa(x,q);
   const go=L.s1b.find(t=>t.action);hand++;if(!go||go.action.goal+(go.action.pre||0)!==sc.goal||go.answer!==String(go.action.goal))note('놓기 활동이 없음',tag('s1b'));else if(go.action.goal>10)note('너무 많이 놓게 함',tag('s1b'))}
  for(const [i,x] of STAGES.entries())for(const y of STAGES.slice(i+1)){if([x,y].includes('quick')||!sc)continue;const g=s=>L[s].map(t=>t.text+t.eq).join('|');if(g(x)===g(y))note('두 단계의 물음이 같음',q+' '+x+' '+y)}
  for(const s of STAGES)for(const t of L[s])if(!t.choices&&!t.action&&!t.final){const e=t.eq.replace('□','').match(/^(\d+) (.) (\d+) = $/);if(!e||OP[e[2]](+e[1],+e[3])!==+t.answer)note('중간 계산',tag(s)+' '+t.eq+' '+t.answer)}
  if(mate){pair++;if(mate.z===p.z||[mate.a,mate.b,mate.c].join()!==[a,b,c].join()||!!mate.right===!!p.right)note('견줄 식',q+' '+mate.qText);
   const w=String(mate.z),d=E.diagnoseMultiplyError(p,w);if(d.code==='ORDER'){const Q=E.buildReasonablenessConfrontation(p,w,d);if(!Q.choices.includes(sc.say)||Q.answer!==sc.say)note('식의 뜻을 묻지 않음',q+' '+Q.text);const l=E.buildStageSteps(p,'quick',{diag:d,wrong:w});if(l.length!==2||l[0].answer!==String(p.v))note('순서 고치기',q+' '+l.length)}
   const t=L.s3a.find(t=>t.kind==='pair');if(t&&(t.answer!==t.shown.qText||t.choices.slice().sort().join()!==[p.qText,mate.qText].sort().join()||t.mate.qText!==mate.qText))note('그림을 나타내는 식 고르기',q)}
  const why=L.s3a.find(t=>t.why);if(!p.all&&(!why||why.choices.length!==2||/괄호/.test(why.answer)!==!!p.par))note('먼저 계산하는 까닭',q+' '+why?.answer)}
 console.log(`  세 수의 식 ${n}개 확인(놓기 ${hand}, 견줄 식 ${pair}, 모양 ${seen.size}가지)`);if(seen.size!==14)note('그리지 못하는 모양',[...seen].join())}

// 등호·빈칸: 구구단 범위의 모든 식에서 '수가 어떻게 바뀌었는지'의 셈이 맞는지
// 답이 다른 식이나 말인 물음(24 ÷ 4 = □, 3의 2배, 3과 같은 수): 보기를 하나씩 셈해서 맞는 것이 하나뿐이고 그것이 답인지 본다. 식 칸에는 주어진 식이 □인 채로 남는다
const recOf=require('./load-mul.js')(E,process.argv[2]).record;let picked=0;const say2num=c=>{let m;if((m=c.match(/^(\d+) ([÷×−+]) (\d+) = □$/)))return m[2]==='÷'?m[1]/m[3]:m[2]==='×'?m[1]*m[3]:m[2]==='−'?m[1]-m[3]:+m[1]+ +m[3];if((m=c.match(/^(\d+)의 (?:(\d+)배|(절반))$/)))return m[3]?m[1]/2:m[1]*m[2];if((m=c.match(/^(\d+)[을를] (\d+)(?:으로|로) 나눈 수$/)))return m[1]/m[2];if((m=c.match(/^(\d+)[과와] 같은 수$/)))return +m[1];if((m=c.match(/^(\d+)보다 (\d+)만큼 더 큰 수$/)))return +m[1]+ +m[2];return NaN};
const pickOne=(q,t,N)=>{picked++;const v=t.choices.map(say2num),right=t.choices.filter((c,i)=>v[i]===N);if(v.some(x=>!(x>=0)))note('셈할 수 없거나 0보다 작은 보기',q+' '+t.choices);else if(right.length!==1||right[0]!==t.answer||new Set(t.choices).size!==t.choices.length||t.choices.length<2)note('맞는 보기가 하나가 아님',q+' □='+N+': '+t.choices);
 if(recOf(t)!==`${q.replace(/([×=])/g,' $1 ')}  →  ${t.answer}`)note('고른 뒤의 식 칸',q+' '+recOf(t))};
{let n=0;const kinds={},op={'×':(x,k)=>x*k,'÷':(x,k)=>x/k,'+':(x,k)=>x+k,'-':(x,k)=>x-k,'':x=>x};
 const look=(q,p)=>{const l=E.buildStageSteps(p,'s3a'),c=l.find(t=>t.chg)?.chg,last=l.at(-1);if(last.answer!==p.answer)note('원리 찾기의 마지막 답',q);if(!c)return;n++;kinds[p.domain+' '+c.type]=(kinds[p.domain+' '+c.type]||0)+1;
  const N=p.domain==='box'?+p.answer:0,rd=a=>a.map(v=>v==='□'?N:+v),u=rd(p.sides[c.top]),d=rd(p.sides[1-c.top]);
  if(c.links.length!==2||c.links.some(([i,j,o,k])=>op[o](u[i],k)!==d[j])||c.links[0][0]===c.links[1][0]||c.links[0][1]===c.links[1][1])note('수의 변화가 맞지 않음',q+' '+JSON.stringify(c));
  if((c.type==='shift')!==(u[0]*u[1]!==d[0]*d[1]))note('같다·다르다와 변화의 종류가 어긋남',q+' '+c.type);
  if(p.domain==='box'&&p.sides[1-c.top][c.links[1][1]]!=='□')note('□로 이어지는 줄이 뒤에 있지 않음',q);
  if(p.domain==='box')for(const s of ['s2','quick'])for(const t of E.buildStageSteps(p,s))if(t.asIs)pickOne(q,t,N);
  for(const t of l){if(t.rec&&/□ =/.test(t.rec)){const [x,o,k]=t.rec.replace('□ = ','').split(' ');if(op[o](+x,+k)!==N)note('식으로 옮긴 말이 틀림',q+' '+t.rec)}
   if(t.kind==='times'&&(c.links[t.ask][3]!==+t.answer||c.links[t.ask][2]!=='×'))note('몇 배인지 묻는 줄이 어긋남',q);
   if(t.asIs)pickOne(q,t,N)}};
 for(let a=1;a<=9;a++)for(let b=1;b<=9;b++)for(let c=1;c<=9;c++)for(let d=1;d<=9;d++){look(`${a}×${b}=${c}×${d}`,P(`${a}×${b}=${c}×${d}`));if(a*b===c*d)for(const q of [`□×${b}=${c}×${d}`,`${a}×□=${c}×${d}`,`${a}×${b}=□×${d}`,`${a}×${b}=${c}×□`])look(q,P(q))}
 for(let a=0;a<=12;a++)for(let b=1;b<=12;b++)for(const q of [`□×${b}=${a*b}`,...(a?[`${a}×□=${a*b}`]:[])]){const p=P(q);for(const s of ['s2','s3a','quick'])for(const t of E.buildStageSteps(p,s))if(t.asIs)pickOne(q,t,+p.answer)}
 console.log(`  수의 변화 ${n}번 확인 ${JSON.stringify(kinds)}, 말이나 식을 고르는 물음 ${picked}번`)}
// 빈칸이 있는 식의 첫 화면: 내가 쓴 수를 넣은 값과 기울기의 방향
for(const [q,w,s] of [['□×4=24','20',1],['□×4=24','5',-1],['7×□=42','294',1],['3×4=2×□','24',1],['24=□×6','3',-1],['□×8=0','8',1]]){const p=P(q),c=E.buildReasonablenessConfrontation(p,w);
 if(!c?.pic||c.pic.v!==w*p.known||Math.sign(c.pic.d)!==(p.idx?s:-s)||!c.why.includes(s>0?'커요':'작아요'))note('첫 화면의 저울',q+' '+w+' '+JSON.stringify(c?.pic))}

// 구구단에서 묶음 수나 한 묶음의 수를 잘못 센 답: 그림에 넘기는 수와 글의 더하기·빼기가 맞고, 고치면 바른 답이 된다
{let n=0;for(let a=1;a<=9;a++)for(let b=1;b<=9;b++){const p=P(`${a}×${b}`);for(let w=1;w<=90;w++){if(w===a*b)continue;for(const s of ['s1','quick']){
 const S=E.buildStageSteps(p,s,{diag:E.diagnoseMultiplyError(p,String(w)),wrong:String(w)});for(const t of S){if(!t.fix)continue;n++;const {g,have,need,w:v}=t.fix,q=`${a}×${b}(${w}) ${s} ${t.text}`,d=Math.abs(need-have)*(g?a:b),more=need>have,half=have===need*2;
  if(v!==w||need!==(g?b:a)||(g?a*have:have*b)!==w)note('고치기 그림의 묶음 수',q+' '+JSON.stringify(t.fix));
  if(w+(more?d:-d)!==a*b||+t.answer!==(t.final?a*b:d))note('고친 값',q+' '+t.answer);
  if(half?!/절반/.test(t.text):/더(해|할)/.test(t.text)!==more||/[빼뺄]/.test(t.text)===more)note('더하기와 빼기가 어긋난 말',q)}}}}
 console.log(`  구구단 고치기 그림 ${n}번 확인`);if(n<1000)note('고치기 그림이 나오지 않음',String(n))}
// 똑같은 묶음 찾기: 다른 묶음은 하나 많고 하나 적으며, 자리가 문제마다 바뀐다
{const at=new Set();for(let a=2;a<=9;a++)for(let b=2;b<=9;b++){const t=E.buildStageSteps(P(`한 봉지에 사탕이 ${a}개씩 ${b}봉지 있어요. 모두 몇 개인가요?`),'s1',{enableWarmup:true}).find(t=>t.wmode==='sameGroup'),c=t?.wrongCounts||[];
 if(c.length!==b||c.reduce((x,y)=>x+y,0)!==a*b||c.filter(x=>x===a-1).length!==1||c.filter(x=>x===a+1).length!==1)note('똑같지 않은 묶음',`${a}×${b} ${c}`);if(b===6)at.add(c.indexOf(a-1))}
 if(at.size<3)note('다른 묶음의 자리가 늘 같음',[...at].join())}
// 식 → 그림: a × b는 a개씩 b묶음. 맞는 그림은 하나뿐이고, 묶음의 크기와 수를 바꾼 그림이나 두 수를 더한 그림이 함께 나온다
{let n=0;for(let a=2;a<=9;a++)for(let b=2;b<=9;b++){const at=`${a}×${b}`,l=E.buildStageSteps(P(at),'s1',{enableWarmup:true}),t=l[0];if(t.kind!=='pick'){note('그림 고르기가 첫 물음이 아님',at);continue}n++;
  const g=t.pics[t.answer],bad=t.choices.filter(c=>c!==t.answer);
  if(t.choices.length!==3||t.choices.some(c=>!t.pics[c])||g.type!=='groups'||g.a!==a||g.b!==b)note('맞는 그림이 식과 다름',at+' '+JSON.stringify(t.pics));
  if(bad.some(c=>!t.why[c]||t.why[c].includes(t.answer)||t.pics[c].type==='groups'&&t.pics[c].a===a&&t.pics[c].b===b))note('틀린 그림의 설명',at+' '+JSON.stringify(t.why));
  if(a!==b&&!t.choices.includes(`${b}개씩 ${a}묶음`))note('묶음의 크기와 수를 바꾼 그림이 없음',at);
  if(at!=='2×2'&&!bad.some(c=>t.pics[c].type==='plus'))note('두 수를 더한 그림이 없음',at);
  for(const x of [t.text,t.eq,t.hint])if(x.includes(t.answer))note('물음에 고를 그림을 말함',at+' '+x)}
 if(n!==64)note('그림 고르기 수',String(n))}
// 식 → 그림(살펴보기)과 그림 → 식(세 수의 원리 찾기): 그림이 나타내는 양을 따로 계산해, 맞는 그림만 식의 값과 같은지 보고 실제로 그린 모형도 센다
{const V=require('./load-mul.js')(E,process.argv[2]),near=(x,y)=>Math.abs(x-y)<1e-6,num=x=>x.split('/').map(Number).reduce((n,d)=>n/d),union=L=>L.reduce((s,[,,w,h])=>s+w*h,0)-(L[1]&&L[0][0]===L[1][0]?L[0][2]*L[1][3]:0);
 const amount={groups:q=>q.a*q.b,plus:q=>q.a+q.b,pile:q=>q.g.reduce((s,[v,n])=>s+v*n,0)/10**q.k,crates:q=>q.s.reduce((s,[v,t,o])=>s+v*(10*t+o),0),discs:q=>q.g.reduce((s,[c,n])=>s+(c.w+c.n/c.d)*n,0),share:q=>q.n*q.f/q.k+(q.add?q.add[0]/q.add[1]:0),area:q=>q.p.reduce((s,[,,L])=>s+union(L),0),box3:q=>q.rows.reduce((x,y)=>x+y,0)*q.n+q.loose,scene:q=>P(q.q).z};
 const seen={},drawn=(q,all,at)=>{const [v,h]=V.PICK[q.type](q,all);if(/NaN|undefined|Infinity|null/.test(v)||!(h>20&&h<175))note('그림이 깨짐',at+' '+h);
  for(const m of v.matchAll(/data-g="1"[^>]*?>?(?:<rect)? ?(?:data-g="1" )?x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"/g)){const [x,y,w,k]=m.slice(1).map(Number);if(x<0||y<0||x+w>500.5||y+k>h+.5)note('그림이 틀 밖으로 나감',at+' '+m.slice(1))}
  const n=[...v.matchAll(/data-q="([^"]+)"/g)].map(m=>num(m[1]));if(n.length&&!near(n.reduce((x,y)=>x+y,0),amount[q.type](q)))note('그린 모형의 양이 다름',at+' '+n.reduce((x,y)=>x+y,0)+' ≠ '+amount[q.type](q));return n.length};
 const made=[];for(let i=0;i<260;i++)made.push(`${ri(11,999)}×${ri(2,9)}`,`${ri(11,99)}×${ri(11,99)}`,`${ri(2,9)}×${ri(11,99)}`,`${ri(1,99)/10}×${ri(2,40)}`,`${ri(1,30)/10}×${ri(1,30)/10}`,`${ri(1,12)}×${ri(1,30)/10}`,(d=>`${ri(1,2*d)}/${d}×${ri(2,12)}`)(ri(2,9)),(d=>`${ri(2,24)}×${ri(1,d-1)}/${d}`)(ri(2,9)),((d,k)=>`${ri(1,d-1)}/${d}×${ri(1,k-1)}/${k}`)(ri(2,8),ri(2,8)),((d,k)=>`${ri(1,3)} ${ri(1,d-1)}/${d}×${ri(1,3)} ${ri(1,k-1)}/${k}`)(ri(2,6),ri(2,6)),(d=>`${ri(1,3)} ${ri(1,d-1)}/${d}×${ri(2,9)}`)(ri(2,8)),`□×${ri(2,12)}=${ri(2,12)*1}`,((a,b)=>i%2?`${a}×□=${a*b}`:`□×${a}=${a*b}`)(ri(2,12),ri(2,12)),((a,b,c)=>[`${a}+${b}×${c}`,`(${a}+${b})×${c}`,`${a*b+c}-${b}×${a}`,`(${a+b}-${b})×${c}`,`${a}×(${b}+${c})`,`${a}×${b}×${c}`,`${a*b}÷${b}×${c}`,`${a}×(${b+c}-${c})`,`${a}×${b}+${c}`][i%9])(ri(2,9),ri(2,9),ri(2,9)));
 for(const q of new Set([...all,...made])){const p=P(q);if(!p.ok)continue;const l=E.buildStageSteps(p,'s1',{enableWarmup:true}),L=l.filter(t=>t.pics),k=p.domain;(seen[k]??=[0,0,0])[0]++;
  if(!p.story&&l.length>6)note('살펴보기의 물음이 너무 많음',q+' '+l.length);if(L.length>1)note('그림 고르기를 두 번 물음',q);
  for(const t of L){seen[k][1]++;const cs=t.choices,all=Object.values(t.pics),z=k==='box'?null:p.result.N/p.result.D,right=t.pics[t.answer];
   if(cs.length!==3||new Set(cs).size!==3||cs.some(c=>!t.pics[c]))note('그림 고르기의 보기',q+' '+cs);
   for(const c of cs){const s=t.pics[c],good=c===t.answer,at=q+' '+c;
    if(s.type==='bar'){const v=V.PICK.bar(s,all)[0];if(!v.includes(`data-bar="${[s.whole,...s.parts].join('|')}"`))note('막대가 다름',at);const same=String(s.whole)===String(p.target)&&!(s.parts.length===2&&String(s.parts[0])!==String(s.parts[1]));if(same!==good)note('막대의 뜻이 식과 다름',at)}
    else{if(k!=='fact'&&near(amount[s.type](s),z)!==good)note(good?'맞는 그림의 양이 식의 값과 다름':'틀린 그림의 양이 식의 값과 같음',at+' '+amount[s.type](s)+' / '+z);seen[k][2]+=drawn(s,all,at)}
    if(!good&&(!t.why[c]||t.why[c].includes(t.answer)))note('틀린 그림의 설명',at+' '+t.why[c])}
   for(const x of [t.text,t.eq,t.hint])if(cs.some(c=>x.includes(c)))note('물음에 고를 그림을 말함',q+' '+x);
   if(V.record(t)!==t.eq||/NaN|undefined/.test(V.pickView(p,t,true)))note('고른 뒤의 화면',q);if(right.type==='scene'&&right.q!==p.qText)note('식과 다른 그림',q)}
  if(k==='chain')for(const t of E.buildStageSteps(p,'s3a',{suppressWarmup:true}))if(t.kind==='pair'){const pics=[p,t.mate].map(x=>({type:'scene',q:x.qText}));for(const x of pics)drawn(x,pics,q+' 원리');for(const ok of [false,true])if(/NaN|undefined/.test(V.mxPairView(p,t,ok)))note('견주는 그림',q);if(V.record(t)!=='그림 → '+t.answer)note('고른 식의 기록',q+' '+V.record(t))}}
 console.log('  식 → 그림 고르기: '+Object.entries(seen).map(([k,[n,m,g]])=>`${k} ${m}/${n}(모형 ${g})`).join(', '));
 for(const [k,min] of [['whole',.95],['decimal',.9],['fraction',.85],['mix',.8],['box',.85],['chain',.5]])if(!((seen[k]?.[1]||0)/(seen[k]?.[0]||1)>=min))note('그림 고르기가 적음',k+' '+seen[k])}
// (두 자리 수) × (몇십): ×10 상자를 지난 뒤 몇 번 모은다. 0을 곱한 줄이나 24 × 10 + 24 × 3(= 312) 같은 식이 없고, 두 상자의 순서는 어느 쪽이나 맞다
{let n=0;for(let A=11;A<=99;A++)for(let k=2;k<=9;k++){if(A%10===0&&k%3)continue;const q=`${A}×${k*10}`,p=P(q),Z=A*k*10;if(p.B%10)continue;n++;
  for(const s of STAGES)for(const t of E.buildStageSteps(p,s,{suppressWarmup:true})){if(/× 0(?!\d)/.test(t.eq))note('몇십을 곱하는데 0을 곱한 줄이 있음',q+' '+s+' '+t.eq);if(t.eq.includes(`${p.A} × 10 + ${p.A} × ${p.B/10}`))note('몇십을 10과 몇의 합으로 나눔',q+' '+t.eq)}
  const l=E.buildStageSteps(p,'s1',{suppressWarmup:true}).filter(t=>t.kind!=='pick');if(l[0].answer!==String(p.A*10)||l[0].view!=='fbox'||l.at(-1).answer!==String(Z)||!l.at(-1).eq.includes(`${p.A*10} × ${p.B/10}`))note('×10 상자를 먼저 지나지 않음',q+' '+l.map(t=>t.eq).join(' ¦ '));
  for(const first of ['x','n']){const l=E.buildStageSteps(p,'s3a',{suppressWarmup:true,boxFirst:first}),want=first==='x'?[p.A*10,Z]:[p.A*p.B/10,Z],got=l.filter(t=>/^box/.test(t.kind)).map(t=>+t.answer);
   if(!l.some(t=>t.boxes&&t.acceptAny)||want.some((v,i)=>got[i]!==v)||l.at(-1).answer!==String(Z))note('두 상자의 순서',q+' '+first+' '+l.map(t=>t.eq+'='+t.answer).join(' ¦ '))}}
 if(n<600)note('몇십을 곱하는 문제 수',String(n))}
// (두 자리 수) × (두 자리 수)의 넓이: 부분곱은 두 개
for(let i=0;i<200;i++){const A=ri(11,99),B=ri(11,99);if(!(A%10)||!(B%10))continue;const p=P(`${A}×${B}`),l=E.buildStageSteps(p,'s2',{suppressWarmup:true});if(l.length!==3||+l[0].answer+ +l[1].answer!==A*B||l[2].answer!==String(A*B)||l[0].eq!==`${p.A} × ${p.B%10} = □`)note('넓이의 부분곱이 두 개가 아님',`${A}×${B} `+l.map(t=>t.eq).join(' ¦ '))}
// 묶어 보기: 묶음의 수를 물음에서 미리 말하지 않는다
for(let a=2;a<=9;a++)for(let b=2;b<=9;b++){const t=E.buildStageSteps(P(`${a}×${b}`),'s1b',{})[0];if(t.action?.mode!=='bundle'||t.action.goal!==b||a!==b&&nums(t.text+t.eq).includes(String(b)))note('묶어 보기',`${a}×${b} ${t.text}`)}
// 2배에서는 같은 덧셈을 두 번 묻지 않는다
for(let a=2;a<=9;a++){const l=E.buildStageSteps(P(`${a}×2`),'s1',{suppressWarmup:true}).filter(t=>t.kind!=='pick');if(l.length!==1)note('2배에서 같은 덧셈을 두 번 물음',`${a}×2 `+l.map(t=>t.eq).join(' ¦ '))}
// 1 × B는 1을 B번 모은 양이라고 말한다
for(const [q,w,s] of [['1×7','0','1을 7번'],['1×12','1','1을 12번'],['7×1','0','7의 1배']]){const p=P(q),t=E.buildStageSteps(p,'s1',{diag:E.diagnoseMultiplyError(p,w),wrong:w})[0];if(!t.text.includes(s))note('1의 곱을 읽는 말',q+' '+t.text)}

// 두 자리 수를 곱하는 문제의 틀린 답: 몇 상자의 값인지 맞게 말하고, 내 답에서 이어 가며, 같은 것을 두 번 묻지 않는다
{let n=0;const add=(q,k,m)=>note(k,q+' '+m);
 for(let i=0;i<900;i++){const B=ri(10,99),A=i%3===0?ri(2,9):i%3===1?ri(10,99):ri(100,999),u=B%10,d=(B-u)/10,X=A*B,q=A<B&&i%2?`${A}×${B}`:`${B}×${A}`,p=P(q),big=p.A,small=p.B;if(small<10||small%10===0&&i%5)continue;
  const b1=Math.floor(small/10),b0=small%10;
  for(const w of new Set([big*b0,big*b1,big*b1*10,big*(b0+b1),X+100,X-10,X*10,''])){if(w===X||w===0)continue;const dg=E.diagnoseMultiplyError(p,String(w));for(const s of ['s1','s1b','quick']){
   const S=E.buildStageSteps(p,s,{diag:dg,wrong:String(w),enableWarmup:true}),tag=`${q}(${w}) ${s}`;n++;
   for(const t of S){const only=/내가 쓴 (\d+)[은는] (\d+)상자(?:만 모은 값|의 값)/.exec(t.text),part=/내가 더한 (\d+)[은는] (\d+)상자의 값/.exec(t.text),plus=/내가 쓴 (\d+)에 빠진 (\d+)[을를] 더해요/.exec(t.text),two=/(\d+)상자의 (\d+)자루와 (\d+)상자의 (\d+)자루/.exec(t.text);
    if(only&&+only[1]!==big*only[2])add(tag,'몇 상자의 값인지 틀림',t.text);if(part&&+part[1]!==big*part[2])add(tag,'더한 값이 몇 상자인지 틀림',t.text);
    if(plus&&(+plus[1]+ +plus[2]!==X||+t.answer!==X))add(tag,'빠진 것을 더한 값이 틀림',t.text);if(two&&(+two[2]!==big*two[1]||+two[4]!==big*two[3]||+two[2]+ +two[4]!==X))add(tag,'두 부분의 값이 틀림',t.text);
    if(b0!==1&&/× 1 = □$/.test(t.eq))add(tag,'1을 곱하는 뻔한 물음',t.eq);if(/× 1[을를] 구한/.test(t.hint))add(tag,'1을 곱하는 뻔한 도움말',t.hint)}
   const eqs=S.filter(t=>!t.action).map(t=>t.eq);if(new Set(eqs).size!==eqs.length)add(tag,'같은 식을 두 번 물음',eqs.join(' ¦ '));if(S.at(-1).answer!==String(X))add(tag,'마지막 답',S.at(-1).answer)}}}
 console.log(`  두 자리 곱셈의 틀린 답 ${n}번 확인`);if(n<3000)note('두 자리 틀린 답 검사가 모자람',String(n))}
// 똑같이 나누어 탄 이야기는 읽고, 타고 또 탄 이야기는 읽지 않는다
for(const [q,v] of [['버스 한 대에 45명씩 탔어요. 버스 12대에는 모두 몇 명이 탔나요?',540],['45명씩 버스 12대에 나누어 탔어요. 모두 몇 명인가요?',540],['배 한 척에 8명씩 탔어요. 12척에는 모두 몇 명이 탔나요?',96],['버스에 25명이 탔어요. 12명이 탔어요. 모두 몇 명이 탔나요?',null],['버스 3대에 8명씩 탔는데 다음 정류장에서 5명이 탔어요. 모두 몇 명인가요?',null],['45명이 버스 5대에 나누어 탔어요. 한 대에 몇 명씩 탔나요?',null]]){const p=P(q);if(p.ok!==(v!=null)||v!=null&&p.A*p.B!==v)note('탄 이야기',q+' '+(p.ok?p.A+'×'+p.B:p.reason))}

// 값은 맞고 꼴만 다른 분수 답: 틀렸다고 하지 않고, 쓴 답에서 이어 한 번만 묻는다. 약분하는 원리 찾기는 8단계를 넘지 않는다
{let n=0,most=0;const g=(a,b)=>b?g(b,a%b):a,bad=/undefined|NaN|null/;
 for(let k=0;k<900;k++){
  const f=()=>{const d=ri(2,9);return (rnd()<.3?ri(1,3)+' ':'')+ri(1,d-1)+'/'+d},q=k%4===0?`${f()}×${ri(2,9)}`:k%4===1?`${ri(2,12)}×${f()}`:k%4===2&&k%3===0?`0.${ri(1,9)}×${f()}`:`${f()}×${f()}`;
  for(const requireReduced of [true,false]){
   const p=P(q,{requireReduced});if(!p.ok||!p.num)continue;const {N,D}=p.result,V=Math.floor(N/D);
   for(const w of ['',...E.generateMisconceptions(p).map(m=>m.wrong)]){const l=E.buildStageSteps(p,'s3a',{diag:E.diagnoseMultiplyError(p,w),wrong:w});most=Math.max(most,l.length);if(l.length>8+(l[0].kind==='mis-repair'))note('원리 찾기 8단계 초과',q+' '+w+' '+l.length)}
   const ways=[];if(requireReduced&&p.den>1&&g(p.num,p.den)>1)ways.push([`${p.num}/${p.den}`,'reduce']);if(D>1&&V>=2)ways.push([`${V-1} ${N-(V-1)*D}/${D}`,requireReduced?'reduce':'over']);
   for(const [w,kind] of ways){n++;const at=q+' '+w,over=/ /.test(w),d=E.diagnoseMultiplyError(p,w),l=E.buildStageSteps(p,'quick',{diag:d,wrong:w}),s=l[0],tip=E.sameTip(w,over);
    if(d.code!=='REDUCE'||!['reduce','over'].includes(E.evaluate(p.result,w,requireReduced)))note('값이 같은 답을 틀렸다고 함',at+' '+d.code+' '+E.evaluate(p.result,w,requireReduced)+' '+kind);
    if(l.length!==1||s.wrote!==w||!s.final||!s.eq.endsWith(` = ${w} = □`)||!E.isStepAnswerCorrect(s,p.answer))note('쓴 답에서 이어 가지 않음',at+' '+JSON.stringify(l.map(t=>t.eq)));
    if(E.buildReasonablenessConfrontation(p,w,d))note('맞은 값에 시작 질문을 함',at);
    if(tip.length!==2||tip[0]===tip[1])note('이어 쓰기 안내가 두 번 같음',at+' '+tip);
    for(const x of [s.text,s.hint,d.message,...tip]){josa(x,at);if(!x||bad.test(x))note('이어 쓰기 안내의 깨진 말',at+' '+x);if(nums(x.replaceAll(w,'')).includes(p.answer)&&!w.split(/[ /]/).includes(p.answer))note('이어 쓰기 안내가 답을 말함',at+' '+x+' (답 '+p.answer+')')}}}}
 console.log(`  값이 같은 답 이어 쓰기 ${n}번 확인, 분수 원리 찾기 가장 긴 것 ${most}단계`);if(n<600)note('이어 쓰기 검사가 모자람',String(n))}
// 두 수를 이어 쓴 답(3 × 4 → 34): 뜻을 묻고, 이야기에서는 식을 고르기 전에 곱셈식을 보이지 않는다
for(let a=2;a<=9;a++)for(let b=2;b<=9;b++){const p=P(`${a}×${b}`),w=`${a}${b}`,d=E.diagnoseMultiplyError(p,w),l=E.buildStageSteps(p,'quick',{diag:d,wrong:w}),c=E.buildReasonablenessConfrontation(p,w,d);
 if(d.code!=='JOIN'||!l[0].text.includes('이어 쓴')||l[0].answer!==String(b)||c?.answer!==`${a}씩 ${b}번 모으기`)note('이어 쓴 답',`${a}×${b} ${d.code} ${l[0].text}`);josa(d.message,w);josa(l[0].text,w);josa(l[0].hint,w);c?.choices.forEach(x=>josa(x,w));
 const S=P(`한 상자에 공책이 ${a}권씩 ${b}상자 있어요. 모두 몇 권인가요?`),e=E.diagnoseMultiplyError(S,w);if(!S.ok||e.code!=='JOIN'||/×/.test(e.message)||E.buildReasonablenessConfrontation(S,w,e)||E.buildStageSteps(S,'quick',{diag:e,wrong:w})[0].kind!=='story-expr')note('이야기에서 이어 쓴 답',`${a} ${b} ${e.code} ${e.message}`)}
// 세 수의 식에서 정답과 1, 2만 다른 답: 순서를 묻지 않고 계산을 다시 보게 한다
for(const [q,w,near] of [['8+3×4','19',1],['24÷4×3','17',1],['5×(3+4)','36',1],['8+3×4','35',0],['8+3×4','44',0],['2+3×1','6',0],['2×3×4','25',1]]){const p=P(q),d=E.diagnoseMultiplyError(p,w);if(!!d.detail.near!==!!near||near&&(E.buildReasonablenessConfrontation(p,w,d)||!/거의/.test(d.message)))note('거의 맞은 세 수의 식',q+' '+w+' '+d.code+' '+d.message)}
// 말로 고른 답은 '읽기 어려운 답'이 아니라 크기를 어림하는 말로 받는다
for(const [q,w] of [['12×2/3','커져요'],['5×0.8','5보다 커요'],['3/4×1 1/2','3/4보다 작다'],['27×6','두 자리 수']]){const d=E.diagnoseMultiplyError(P(q),w);if(d.code!=='SIZE-WORD')note('말로 고른 답',q+' '+w+' '+d.code)}
// 화면: 움직임 이름은 다른 엔진·게임과 겹치지 않게 mul로 시작하고, dvh를 모르는 브라우저에는 vh를 먼저 준다
{const css=require('fs').readFileSync(process.argv[2]||require('path').join(__dirname,'mul-cra.html'),'utf8'),K=[...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(m=>m[1]);
 for(const k of K){if(!/^mul[A-Z]/.test(k))note('움직임 이름에 mul이 없음',k);if(css.match(new RegExp(`(?<![\\w-])${k}(?![\\w-])`,'g')).length<2)note('쓰지 않는 움직임',k)}
 for(const m of css.matchAll(/([a-z-]+): ([^;{}]*dvh[^;{}]*);/g))if(!css.slice(0,m.index).trimEnd().endsWith(`${m[1]}: ${m[2].replaceAll('dvh','vh')};`))note('dvh 앞에 vh가 없음',m[0]);
 for(const m of css.matchAll(/([a-z-]+): ([^;{}]*\b\d+vh[^;{}]*);/g))if(!css.slice(m.index+m[0].length).trimStart().startsWith(`${m[1]}: ${m[2].replaceAll('vh','dvh')};`))note('vh 뒤에 dvh가 없음',m[0]);
 // 뒤돌아보기 정규식은 사파리 16.4부터 읽는다. 하나라도 있으면 더 낮은 판에서는 엔진 전체가 열리지 않는다
 for(const m of css.matchAll(/\(\?<[=!]/g))note('뒤돌아보기 정규식',css.slice(m.index-30,m.index+30));
 // 화면에서 틀린 답을 수로 바꿀 때는 쉼표까지 읽는 wrNum만 쓴다 (Number('12,000')은 NaN)
 for(const m of css.matchAll(/\b(?:Number|parseFloat|parseInt)\((?:String\()?(?:wr|wrong|wrongStr|(?:t|st|ctx)\.wrong)\b/g))note('쉼표가 있는 틀린 답을 읽지 못함',css.slice(m.index-30,m.index+40));
 console.log(`  움직임 이름 ${K.length}개 확인`)}
// 틀린 답에 쉼표가 있어도(12,000) 없을 때와 같은 풀이가 나오고, 더할 낱개가 없으면 식에 + 0을 쓰지 않는다
{let n=0;const seq=(p,w,s)=>{const d=E.diagnoseMultiplyError(p,w),c=E.buildReasonablenessConfrontation(p,w,d);return JSON.stringify([d.code,d.message,c&&[c.answer,c.choices],E.buildStageSteps(p,s,{diag:d,wrong:w}).map(t=>[t.text,t.eq,t.hint,t.answer])]).replace(/(\d),(?=\d{3}\b)/g,'$1');};
 for(const [q,w] of [['120×10','12,000'],['300×4','12,000'],['40×30','12,000'],['274×6','16,440'],['600×20','1,200'],['25×48','12,000'],['0.3×4000','12,000'],['500×20','1,000']]){const p=P(q);if(!p.ok){note('쉼표 검사 식을 읽지 못함',q);continue;}
  for(const s of ['quick','s1','s2','s3a']){n++;if(seq(p,w,s)!==seq(p,w.replace(',',''),s))note('쉼표가 있는 틀린 답의 풀이가 다름',`${q} ${w} ${s}`);}}
 for(let a=10;a<=990;a+=a<100?1:10)for(const b of [3,7,20,40]){const p=P(`${a}×${b}`);for(const s of ['s1','s1b','s2','s3a','s3b'])for(const t of E.buildStageSteps(p,s,{})){n++;if(/□ \+ 0(?![.\d])/.test(t.eq))note('식에 군더더기 + 0',`${a}×${b} ${s}: ${t.eq}`);}}
 for(const q of ['1234×5','5×1234','1000×10','999×100'])if(!/세 자리 이하/.test(P(q).error||''))note('네 자리 수의 안내',q+' '+(P(q).error||P(q).answer));
 console.log(`  쉼표가 있는 틀린 답과 군더더기 + 0 ${n}번 확인`)}

// 완료 화면의 풀이 정리와 어림: 뜻 없는 식(40 × 0 = 0, 120 + 0 = 120, 3 = 3)이 없고, 식은 모두 참이며, 끝줄에 답이 있다
{const html=require('fs').readFileSync(process.argv[2]||require('path').join(__dirname,'mul-cra.html'),'utf8'),i=html.indexOf('function explain(p){'),j=html.indexOf('/* ====',i),pad=html.match(/^const padU ?=.*$/m)[0],st={stage:'s1'};let now=null,n=0,m=0,o=0;
 const explain=new Function('E','get','st',`${pad}\n${html.slice(i,j)};return explain`)(E,()=>({steps:now}),st);
 const calc=x=>{const t=x.trim().replace(/(\d+) (\d+)\/(\d+)/g,(k,w,a,b)=>+w+a/b).split(' ');let sum=0,prod=NaN,op='';for(const k of t){if(/^[×÷+-]$/.test(k)){op=k;continue}const v=val(k);if(!op)prod=v;else if(op==='×')prod*=v;else if(op==='÷')prod/=v;else{sum+=prod;prod=op==='-'?-v:v}}return sum+prod};
 const read=(p,at)=>{const x=explain(p);n++;josa(x,at);words(x,at);if(/undefined|NaN|null/.test(x))note('풀이 정리의 깨진 말',at+' » '+x);
  if(/(?:^|[^\d.])0 × |× 0 = |\+ 0(?![.\d])|(?:^|\/ )0 \+ (?!0)|(?:^|\/ |요\. )(\d+) = \1(?![\d./])/.test(x)&&p.num||['fact','whole','fraction'].includes(p.domain)&&/(?:^|[^\d.])1 × 1 = 1(?!\d)/.test(x))note('풀이 정리의 뜻 없는 식',at+' » '+x);
  for(const l of x.split(' / ')){const c=l.replace(/(\d) ?(?:mm|cm|km|m|mL|L|kg|g)(?![a-zA-Z가-힣])/g,'$1').match(/[\d./]+(?: [\d./]+| [×÷+-] [\d./]+)*(?: = [\d./]+(?: [\d./]+| [×÷+-] [\d./]+)*)+/g);for(const e of c||[]){const v=e.split(' = ').map(calc);if(v.some(k=>!(Math.abs(k-v[0])<1e-6)))note('풀이 정리의 거짓 등식',at+' » '+l)}}
  if(p.domain!=='equal'&&p.num&&!nums(x.split(' / ').at(-1).replace(/(\d) ?(?:cm|km|m|mL|L|kg|g)(?![a-zA-Z가-힣])/g,'$1')).includes(p.answer))note('풀이 정리의 끝줄에 답이 없음',at+' » '+x);return x};
 const go=q=>{const p=P(q);if(!p.ok){note('풀이 정리: 식을 읽지 못함',q);return}for(const s of STAGES){st.stage=s;now=E.buildStageSteps(p,s,{});const x=read(p,q+' ['+s+']');
   if(p.story){tell(p,x,q);for(const k of BASE)if(x.includes(k)&&!q.includes(k))note('풀이 정리에 이야기와 다른 낱말',q+' » '+x)}
   // 자연수 × 분수(7 × 3/5)는 어느 단계에서나 7의 1/5을 3번 모은다. '몇 개씩 몇 번'과 식의 차례도 같다
   if(p.domain==='fraction'&&p.a.type==='whole'&&!p.b.w&&p.a.n!==p.b.n)for(const w of ['',...(s==='quick'?E.generateMisconceptions(p).map(m=>m.wrong):[])])for(const t of E.buildStageSteps(p,s,w?{diag:E.diagnoseMultiplyError(p,w),wrong:w}:{})){m++;if(t.eq===`${p.b.n} × ${p.a.n} = □`)note('자연수 × 분수의 차례가 바뀜',`${q} ${w} [${s}] ${t.text} ${t.eq}`)}}
  const e=E.buildEstimateCheck(p);if(!e)return;o++;const at=q+' 어림';for(const x of [e.text,e.hint,e.range]){josa(x,at);words(x,at);if(/계산하기 전/.test(x))note('다 푼 뒤에 맞지 않는 말',at+' '+x)}
  const [x,y]=e.eq.replace(' = □','').split(' × ').map(Number),near=(v,u)=>{const k=10**Math.floor(Math.log10(v)+1e-9);return Math.abs(v-u)<=k/2+1e-9};if(Math.abs(x*y-e.answer)>1e-9||!near(p.a.N/p.a.D,x)||!near(p.b.N/p.b.D,y))note('어림한 식 이상',at+' '+e.eq+' '+e.answer);
  const v=p.result.N/p.result.D;if(!(e.lo<v&&v<e.hi))note('어림한 범위 밖의 답',at+' '+e.lo+' '+v+' '+e.hi);const h=e.hint.split(/(?<=요\.) /);if(new Set(h).size!==h.length)note('어림 힌트가 두 번 같음',at+' '+e.hint)};
 for(const q of new Set([...all,...YES.map(y=>y[0])]))go(q);
 for(const a of [1,2,3,10,11,20,27,40,90,99,100,101,110,120,205,300,480,999])for(const b of [1,2,9,10,11,20,34,50,99]){go(`${a}×${b}`);if(a<100)go(`${b}×${a}`)}
 for(let k=0;k<700;k++){const f=()=>{const d=ri(2,12),c=rnd();return (c<.2?ri(1,3)+' ':'')+ri(1,c>.85?d+5:d-1)+'/'+d},w=()=>rnd()<.15?1:ri(2,40),d=()=>k%3?(ri(1,99)/10).toFixed(1):(ri(1,399)/100).toFixed(2);go([`${w()}×${f()}`,`${f()}×${w()}`,`${f()}×${f()}`,`${w()}×${d()}`,`${d()}×${w()}`,`${d()}×${(ri(1,99)/10).toFixed(1)}`,`0.${ri(1,9)}×${f()}`][k%7])}
 console.log(`  풀이 정리 ${n}번, 자연수 × 분수의 차례 ${m}번, 어림 ${o}번 확인`);if(n<5000||m<1500||o<300)note('풀이 정리 검사가 모자람',[n,m,o].join(' '))}

// 힌트 두 단계: 첫 번째는 그림이 묶음마다 센 수를 켜고 마지막 수는 '?'로 남긴다(답은 켜지 않는다). 두 번째는 짧은 글이다
{const V=require('./load-mul.js')(E,process.argv[2]),L=new Set(all);let n=0,m=0,c=0,z=0;const seen={},T=h=>[...h.matchAll(/<text[^>]*>([^<>]+)<\/text>/g)].map(x=>x[1].trim());
 for(let i=0;i<60;i++)for(const q of [`${ri(11,999)}×${ri(2,9)}`,`${ri(11,99)}×${ri(11,99)}`,`${ri(2,9)}×${ri(11,99)}`,`${ri(1,99)/10}×${ri(2,40)}`,`${ri(1,30)/10}×${ri(1,30)/10}`,(d=>`${ri(1,2*d)}/${d}×${ri(2,12)}`)(ri(2,9)),(d=>`${ri(2,24)}×${ri(1,d-1)}/${d}`)(ri(2,9)),((d,k)=>`${ri(1,d-1)}/${d}×${ri(1,k-1)}/${k}`)(ri(2,8),ri(2,8)),`${ri(2,9)}×${ri(2,9)}×${ri(2,6)}`])L.add(q);
 for(const q of L){const p=P(q);if(!p.ok)continue;for(const s of STAGES){const l=E.buildStageSteps(p,s,{});l.forEach((t,i)=>{const at=`${q} [${s}-${i+1}/${t.kind}]`;m++;if(t.hint.length>54)note('긴 힌트',at+' '+t.hint);
  // 글은 지금 묻는 것을 말한다: 다 쓴 세로셈만 읽으라고 하고, 정리한 모형은 있는 자리만 세고, 약분한 다음에는 다시 곱하라고 하지 않는다
  const odd=(c,x)=>c&&note('힌트가 지금 묻는 것과 다름',at+' '+x+' » '+t.hint);
  odd(t.final&&/세로셈/.test(t.text)&&/완성되었어요/.test(t.text)!==/읽어요/.test(t.hint)&&!/의 10배예요/.test(t.hint),'다 쓴 답만 읽음');
  odd(/^두 줄을 더해/.test(t.text)&&!/더해요\.$/.test(t.hint),'두 줄을 더하는 물음');
  odd(t.final&&l.some(x=>x.kind==='simplify-den')&&!/^약분한|^분모가 1이면/.test(t.hint),'약분한 다음');
  if(p.domain==='decimal'&&t.sorted&&!/바꿀 수 없어요/.test(t.text)){const [w,f='']=t.answer.split('.'),u=[...w+f].map((d,j)=>+d?j<w.length?String(10**(w.length-1-j)):(10**(w.length-1-j)).toFixed(j-w.length+1):'').filter(Boolean),h=(t.hint.match(/^[\d., ]+/)||[''])[0].split(', ');c++;
   if(/^모형 1개가/.test(t.hint))odd(u.length>1||/\d\.\d/.test(t.hint),'여러 가지인데 한 가지라고 함');else{odd(u.some(x=>!h.includes(x)),'있는 자리를 빠뜨림');odd(Math.min(...h.map(Number))<Math.min(1,...u.map(Number)),'없는 자리를 셈')}}
  // 정리한 모형은 학생이 세어 읽는다: 물음과 그림이 개수를 먼저 말하지 않고, 첫 번째 힌트에서 켠다. 표의 마지막 물음은 자리의 값을 식으로 풀어 주지 않는다
  if(t.sorted){const N=h=>T(h).filter(x=>/^(\S+이 )?\d+개$/.test(x)).length,{can,was,now}=V.hintPair(p,t,l.slice(0,i),s);z++;if(/ \d+개예요/.test(t.text)&&!/10개가 안/.test(t.text)||N(was))note('정리한 모형의 개수를 먼저 말함',at+' '+t.text);if(!can||!N(now))note('정리한 모형을 세는 힌트가 없음',at)}
  if(t.view==='placeTable'&&t.final&&(/\+/.test(t.eq)||!/^표를 보고/.test(t.text)))note('표를 읽어 주는 식',at+' '+t.eq);
  if(t.sorted)return;const {can,was,now}=V.hintPair(p,t,l.slice(0,i),s);if(!can)return;n++;seen[t.view]=1;
  const had=T(was),has=T(now),add=has.filter(x=>{const j=had.indexOf(x);if(j<0)return true;had.splice(j,1);return false}).filter(x=>/^\d+(\.\d+)?$/.test(x)).map(Number).sort((x,y)=>x-y);
  if(/NaN|undefined|Infinity|null/.test(now))note('힌트 그림이 깨짐',at);if(!has.includes('?'))note('힌트의 마지막 수가 물음표가 아님',at+' '+add.join(' '));
  if(add.includes(+t.answer)&&!(t.eq+t.text).includes(t.answer))note('힌트 그림에 답이 켜짐',at+' '+add.join(' ')+' 답 '+t.answer);
  if(t.view!=='convert'&&add.some((x,j)=>Math.abs(x-add[0]*(j+1))>1e-9)&&add.some(x=>x!==add[0]))note('힌트가 같은 수만큼 이어 세지 않음',at+' '+add.join(' '))})}}
 console.log(`  힌트 글 ${m}개(정리한 소수 모형을 읽는 것 ${c}개), 정리한 모형 ${z}장, 묶음마다 세는 힌트 그림 ${n}장(${Object.keys(seen).length}가지) 확인`);if(c<60||z<150)note('정리한 모형을 읽는 물음이 모자람',c+' '+z);if(n<2000||Object.keys(seen).length<15)note('힌트 그림이 나오지 않음',n+' '+Object.keys(seen))}

// 답을 쓰는 곳은 한 물음에 한 곳: 그림에 제자리가 있으면 거기 한 곳뿐이고, 없으면 아래의 식에 □가 있다. 고르고 놓는 물음에는 쓸 칸이 없다.
// 맞힌 뒤의 말은 바로 다음에 쓸 답을 먼저 말하지 않는다 (물음에 이미 있는 수와 방금 스스로 쓴 수는 제외)
{const V=require('./load-mul.js')(E,process.argv[2]),L=new Set([...all,...YES.map(y=>y[0])]);let n=0,inside=0,act=0,m=0;const nums=s=>[...String(s).matchAll(/(?:\d+ )?\d+(?:\.\d+)?(?:\/\d+)?/g)].map(x=>x[0]);
 for(let i=0;i<14;i++)for(const q of [`${ri(11,999)}×${ri(2,9)}`,`${ri(11,99)}×${ri(11,99)}`,`${ri(11,99)}×${ri(2,9)*10}`,`${ri(1,99)/10}×${ri(2,40)}`,`${ri(1,30)/10}×${ri(1,30)/10}`,(d=>`${ri(1,2*d)}/${d}×${ri(2,12)}`)(ri(2,9)),(d=>`${ri(2,24)}×${ri(1,d-1)}/${d}`)(ri(2,9)),((d,k)=>`${ri(1,d-1)}/${d}×${ri(1,k-1)}/${k}`)(ri(2,8),ri(2,8)),(d=>`${ri(1,3)} ${ri(1,d-1)}/${d}×${ri(2,6)}`)(ri(2,8)),`${ri(2,9)}×${ri(2,9)}×${ri(2,6)}`,((a,b)=>`□×${a}=${a*b}`)(ri(2,9),ri(2,12)),((a,b)=>`${a*2}×${b}=${a}×□`)(ri(2,6),ri(2,6))])L.add(q);
 for(const q of L){const p=P(q);if(!p.ok)continue;for(const s of STAGES){const l=E.buildStageSteps(p,s,{});l.forEach((t,i)=>{const at=`${q} [${s}-${i+1}/${t.kind}]`,c=V.cells(p,l,i,s),type=!t.choices&&!t.action,x=l[i+1];n++;
  if(type){if(c.n>1)note('쓸 칸이 두 곳 이상',at+' '+c.n);if(!c.n&&!/□/.test(t.work||t.eq))note('쓸 칸이 없음',at+' '+t.eq);inside+=c.n===1}else act++;
  if(/undefined|NaN|\[object/.test(c.say))note('맞힌 말이 깨짐',at+' '+c.say);
  if(x&&!x.choices&&!x.action&&!t.pics&&t.kind!=='value'&&nums(c.say.replace(/10(?=이 \d+개|개[는씩])/g,'')).includes(x.answer)&&!nums(x.text+' '+t.text+' '+t.eq).includes(x.answer)&&!(type&&t.answer===x.answer)){m++;note('맞힌 말이 다음 답을 먼저 말함',at+' '+c.say+' → '+x.text+' '+x.answer)}})}}
 console.log(`  쓸 칸 ${n}번 확인(그림 안 한 곳 ${inside}, 고르기와 놓기 ${act})`);if(n<4000||inside<2000||act<800)note('쓸 칸 검사가 모자람',[n,inside,act].join(' '));
 // 저울에 직접 올리기: 모자라면 한쪽으로 기울고, 올릴수록 기울기가 줄고, 알맞으면 수평이고, 넘치면 반대로 기운다
 let w=0;for(let a=1;a<=12;a++)for(let k=1;k<=12;k++)for(const q of [`□×${k}=${a*k}`,`${k}×□=${a*k}`,`${a*k}=□×${k}`,`${a*k}=${k}×□`]){const p=P(q);if(!p.ok)continue;const l=E.buildStageSteps(p,'s1',{}),t=l.find(t=>t.kind==='weigh');if(!t){if(a<=10&&k<=9&&a*k<=81)note('직접 올리는 저울이 없음',q);continue}w++;
  if(t.action.goal!==a||a>10||l.at(-1).answer!==String(a)||!l.at(-1).built)note('저울에 올릴 수가 다름',q);const tilt=j=>+V.put(p,t,j,'s1').match(/--tilt:(-?[\d.]+)"/)[1],D=Array.from({length:t.action.limit+1},(_,j)=>tilt(j)),sg=p.idx?-1:1;
  if(D[a]!==0||D.some((d,j)=>j<a?d*sg<=0:j>a&&d*sg>=0)||D.some((d,j)=>j&&j<a&&Math.abs(d)>Math.abs(D[j-1])))note('저울의 기울기가 다름',q+' '+D.join(' '))}
 console.log(`  직접 올리는 저울 ${w}가지 확인`);if(w<300)note('저울 검사가 모자람',w)}

// 비슷한 문제: 몇째 자리에서 올리는지까지 같은가. 올리는 자리는 엔진의 말을 빌리지 않고 수만 보고 센다
{const up=(A,b)=>{let c=0,s='';for(let i=0;i<5;i++){c=Math.floor((Math.floor(A/10**i)%10*b+c)/10);s+=c?1:0}return s},ups=p=>{const [A,B]=p.domain==='decimal'?[p.a.n,p.b.n]:[p.A,p.B];return p.domain+' '+String(B).split('').reverse().map(d=>up(A,+d)).join('/')};let n=0;
 const L=E.presets.flatMap(g=>g.items);for(let k=0;k<250;k++){const A=ri(11,999),B=A>99||rnd()<.5?ri(2,9):ri(11,99);L.push(`${A}×${B}`)}for(let k=0;k<120;k++)L.push(`${(ri(11,99)/10).toFixed(1)}×${ri(2,9)}`);
 for(const q of L){const p=P(q);if(!p.ok||p.story||!['whole','decimal'].includes(p.domain)||p.domain==='decimal'&&!p.work)continue;for(let i=0;i<3;i++){const r=E.generateRetryProblem(p,rnd);if(!r)continue;n++;const z=P(r);if(!z.ok||z.domain!==p.domain||ups(z)!==ups(p))note('비슷한 문제가 다른 유형',q+' → '+r)}}
 console.log(`  비슷한 문제 ${n}개의 올리는 자리 확인`);if(n<1000)note('비슷한 문제 검사가 모자람',n);
 // 세 수·□·등식: 기호와 괄호, □의 자리가 같고, 처음에 없던 0과 1이 끼어들지 않고, 양쪽 두 식의 사이(자리 바꾸기, 몇 배와 나누기, 더한 값만 같음)도 같은가
 const nums=z=>z.sides.map(t=>t.map(u=>u==='□'?z.result.N:+u)),shape=z=>z.domain==='chain'?z.qText.replace(/\d+/g,'n'):z.sides.map(t=>t.map(u=>u==='□'?u:'n').join('×')).join('=')+z.answer.replace(/\d+/,''),easy=z=>(z.domain==='chain'?[z.a,z.b,z.c,z.v,z.z]:nums(z).flat()).filter(x=>x<2);
 const tie=z=>{if(z.domain==='chain')return '';const [l,r]=nums(z);if(l.length+r.length<4||[...l,...r].includes(0))return '한쪽';const [a,b]=l,[c,d]=r,by=(x,y)=>x!==y&&(x%y===0||y%x===0);return a===c&&b===d?'똑같음':a===d&&b===c?'자리':a*b===c*d?by(a,c)||by(a,d)?'몇 배':'같음':a+b===c+d&&Math.abs(a-c)<=3?'합만 같음':'다름'};
 const M=E.presets.flatMap(g=>g.items);for(let k=0;k<60;k++){const a=ri(2,9),b=ri(2,9),c=ri(2,9),d=ri(11,40);M.push(`${a}×${b}×${c}`,`${d}+${a}×${b}`,`(${d}-${a})×${b}`,`${a}×(${b}+${c})`,`${a*b}÷${b}×${c}`,`${d+a*b}-${a}×${b}`,`□×${a}=${a*b}`,`${d}×□=${d*a}`,`${a*b}=${a}×□`,`${a*b}×${c}=${a}×□`,`□×${a}=${a*b}×${c}`,`${a}×${b}=${b}×${a}`,`${a*b}×${c}=${a}×${b*c}`,`${a}×${b}=${a+1}×${b-1}`,`${a}×${b}=${c}×${ri(2,9)}`,`${a}×${b}=${a*b+ri(-3,3)}`)}
 let m=0,none=0;for(const q of M){const p=P(q);if(!p.ok||p.story||!['chain','box','equal'].includes(p.domain))continue;for(let i=0;i<3;i++){const r=E.generateRetryProblem(p,rnd),z=r&&P(r);if(!r){none++;continue}m++;if(!z.ok||z.qText===p.qText||shape(z)!==shape(p)||easy(z).some(x=>!easy(p).includes(x))||tie(z)!==tie(p))note('비슷한 문제가 다른 유형',q+' → '+r+(z.ok?` (${tie(p)} → ${tie(z)})`:''))}}
 console.log(`  세 수·□·등식의 비슷한 문제 ${m}개의 꼴 확인`);if(m<2000)note('비슷한 문제 검사가 모자람','세 수·□·등식 '+m);if(none)note('비슷한 문제가 없음','세 수·□·등식 '+none);
 // 분수: 진분수·가분수·대분수의 짝이 같고, 기약분수로 낸 문제 다음에 약분이 덜 된 분수나 12보다 큰 분모가 나오지 않는가
 const G=E.presets.flatMap(g=>g.items),cd=(a,b)=>b?cd(b,a%b):a,ft=x=>x.d>1&&!x.k?x.w?'대':x.n<x.d?'진':'가':x.type;let f=0;for(let k=0;k<60;k++){const d=ri(2,9),e=ri(2,9);G.push(`${ri(1,d-1)}/${d}×${ri(2,9)}`,`${ri(2,20)}×${ri(1,d-1)}/${d}`,`${ri(1,d-1)}/${d}×${ri(1,e-1)}/${e}`,`${ri(1,4)} ${ri(1,d-1)}/${d}×${ri(2,9)}`,`${ri(1,3)} ${ri(1,d-1)}/${d}×${ri(1,e-1)}/${e}`,`${ri(1,d-1)}/${d}×0.${ri(1,9)}`)}
 for(const q of G){const p=P(q);if(!p.ok||p.story||!['fraction','mix'].includes(p.domain))continue;for(let i=0;i<3;i++){const r=E.generateRetryProblem(p,rnd);if(!r)continue;f++;const z=P(r);for(const k of ['a','b']){const x=p[k],y=z[k];if(ft(x)!==ft(y)||y.d>1&&!y.k&&(y.d>Math.max(12,x.d)||y.n&&cd(x.n,x.d)===1&&cd(y.n,y.d)>1))note('비슷한 문제가 다른 유형',q+' → '+r)}}}
 console.log(`  분수의 비슷한 문제 ${f}개의 분모 확인`);if(f<1000)note('비슷한 문제 검사가 모자람','분수 '+f)}

console.log('\n문제 목록');const ks=Object.keys(fails);if(!ks.length)console.log('  없음');for(const k of ks)console.log('  ✗',k,fails[k].n,'\n     '+fails[k].ex.join('\n     '));
process.exit(ks.length?1:0);
