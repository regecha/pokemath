// 수학 '직접 쓰기': 보기를 봐야 답이 하나로 정해지는 문제에서는 직접 쓰기가 나오지 않고, 나머지 문제에서는 그대로 나오는지 봐요 (node tests/typed-answer.cjs)
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const from=html.indexOf('const MATH_TYPE_UNIT_LIST='),to=html.indexOf('function mathSayText(',from);assert(from>0&&to>from);
const box={stripTags:s=>String(s).replace(/<[^>]+>/g,'')};vm.createContext(box);vm.runInContext(html.slice(from,to)+'\nglobalThis.can=mathCanType;',box);
const can=(q,a,ch)=>box.can({q,a,ch});
// 맞는 답이 여럿이라 보기가 꼭 있어야 하는 문제
for(const [q,a,ch] of [
 ['다음 중 18과 30의 공약수인 것은?','6',['90','7','6','540']],
 ['어떤 수를 4로 나누었을 때 나머지가 될 수 <b>없는</b> 수는?','6',['1','6','3','2']],
 ['36의 약수가 <b>아닌</b> 것은?','13',['4','13','2','3']],
 ['2/9와 7/8을 통분할 때 공통분모가 될 수 없는 수는?','73',['144','216','72','73']],
 ['<b>41</b> 초과 <b>48</b> 미만인 수는?','45',['41','45','40','49']],
 ['25 이상 34 이하인 수는?','26',['24','35','26','36']],
 ['32.1 ÷ 3.9의 몫에 가장 가까운 수는?','8',['0.8','8','800','80']],
 ['그림의 각을 직각과 비교해 보세요. 보기에 있는 각도 중 가장 가까운 것은?','150°',['60°','30°','90°','150°']],
 ['길이가 6 cm, 7 cm, 8 cm인 막대가 하나씩 있어요. 막대를 이어 붙이거나 겹쳐 대어 길이를 재요. 잴 수 없는 길이는 어느 것일까요?','3 cm',['21 cm','3 cm','2 cm','15 cm']]
])assert.equal(can(q,a,ch),null,'보기가 필요한 문제: '+q);
// 답이 하나뿐이라 직접 써도 되는 문제
for(const [q,a,ch] of [
 ['어떤 수를 7로 나누었을 때 나머지가 될 수 있는 가장 큰 수는?','6',['8','5','6','7']],
 ['55 이상 75 미만인 자연수 중에서 가장 작은 수와 가장 큰 수의 합은?','129',['130','129','139','128']],
 ['7, 10, 4, 8 중 홀수는 어느 것일까요?','7',['10','8','4','7']],
 ['12와 18의 최대공약수를 구하세요.','6',['1','12','4','6']],
 ['막대의 길이는 몇 cm일까요?','4 cm',['8 cm','6 cm','5 cm','4 cm']]
])assert(can(q,a,ch),'직접 쓸 수 있는 문제: '+q);
// 틀린 뒤 나오는 빈칸 풀이: 보기를 봐야 정해지는 답은 숫자판이 아니라 보기에서 골라야 해요
const line=re=>{const m=html.match(re);assert(m,String(re));return m[0];};
Object.assign(box,{SKM:{},wbKind:()=>'math',console,document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}},documentElement:{appendChild(){}}}});box.window=box;
vm.runInContext(['g13','g46'].flatMap(f=>[...fs.readFileSync(path.join(__dirname,'..',`modules/step-sol-${f}.js`),'utf8').matchAll(/^function (stepSolG\w+)\(/gm)].map(m=>`function ${m[1]}(){return null;}`)).join('\n'),box); // 다른 학년 풀이는 여기서 쓰지 않아요
vm.runInContext([line(/^function hasJong[^\n]+/m),line(/^function josa[^\n]+|^const josa[^\n]+/m),line(/^const J=[^\n]+/m),line(/^(?:const|function) gcd[^\n]+/m),line(/^(?:const|function) lcm[^\n]+/m),fs.readFileSync(path.join(__dirname,'..','modules/step-sol-core.js'),'utf8'),'globalThis.solve=stepSolBase;'].join('\n'),box);
for(const q of [
 {sk:'23f',q:'36의 약수가 아닌 것은?',a:'13',ch:['4','13','2','3'],e:''},
 {sk:'23i',q:'다음 중 기약분수는?',a:'2/17',ch:['2/8','2/17','4/12','4/10'],e:''},
 {sk:'23j',q:'2/9와 7/8을 통분할 때 공통분모가 될 수 없는 수는?',a:'73',ch:['144','216','72','73'],e:'공통분모는 9와 8의 공배수여야 해요. 73은 두 수의 공배수가 아니에요.'},
 {sk:'23k',q:'세 수 0.71, 10/20, 1/10 중 가장 작은 수는?',a:'1/10',ch:['10/20','0.71','1/10'],e:'모두 소수로 바꾸면 0.71, 0.5, 0.1이에요. 가장 작은 수는 1/10.'},
 {sk:'23k',q:'세 수 2/5, 1/2, 0.65 중 가장 큰 수는?',a:'0.65',ch:['2/5','0.65','1/2'],e:'모두 소수로 바꾸면 0.4, 0.5, 0.65이에요. 가장 큰 수는 0.65.'},
 {sk:'25a',q:'다음 중 몫이 1보다 작은 나눗셈식은?',a:'4 ÷ 5',ch:['4 ÷ 5','9 ÷ 7','5 ÷ 3','9 ÷ 6'],e:''},
 {sk:'25g',q:'다음 중 몫이 가장 큰 식은?',a:'5/9 ÷ 2',ch:['5/9 ÷ 2','5/9 ÷ 3','5/9 ÷ 6','5/9 ÷ 4'],e:''},
 {sk:'25y',q:'다음 세 수 중 가장 큰 수는?',a:'0.6',ch:['11/20','25%','0.6'],e:'모두 백분율로 바꾸어 비교해요. 11/20 = 55%, 25% = 25%, 0.6 = 60%이므로 0.6이 가장 커요.'},
 {sk:'26h',q:'다음 중 몫이 가장 큰 식은?',a:'7 ÷ 2/3',ch:['7 ÷ 3/4','7 ÷ 7/4','7 ÷ 3/2','7 ÷ 2/3'],e:''}
]){const st=box.solve(q);assert(st,'풀이 없음 '+q.sk);const z=st.steps[st.steps.length-1];assert(z.choice&&z.choice.length===q.ch.length&&z.ans===q.a,'보기에서 고르기 '+q.sk+' '+JSON.stringify(z));}
console.log('직접 쓰기 판별, 보기 고르기 풀이 시험 통과');
