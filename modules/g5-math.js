// 5학년 전용 생성기. 선택지는 섞인 뒤 풀이와 연결하고, 수와 그림은 생성값을 공유한다.
const G5Math=(()=>{
 const {step:S,pick:P,mix}=G1Math;
 const ask=(q,a,wrong,e,g5,pic)=>({q,a,ch:[...new Set([a,...wrong].map(String))].slice(0,4),e,g5,pic});
 const num=(q,a,wrong,e,g5,pic)=>ask(q,a,[...wrong,a+1,a+2,a+3].filter(x=>x>=0),e,g5,pic);
 const pick=(text='조건에 맞는 보기를 골라요.')=>P(text,'답은 □');
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const svg=(h,b)=>`<svg viewBox="0 0 300 ${h}" class="mdl" style="display:block;margin:auto;width:100%;max-width:320px;background:#f7fbff;border-radius:10px" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
 const path=(d,c='#226ab0',w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
 const label=(x,y,t)=>`<text x="${x}" y="${y}" fill="#14365a" font-size="14" text-anchor="middle" font-weight="600">${t}</text>`;
 const table=(...rows)=>'<table class="ptab">'+rows.map(row=>'<tr>'+row.map((v,i)=>i?'<td>'+fmtMath(String(v))+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</table>';
 const range=n=>Array.from({length:n},(_,i)=>i+1);
 const factors=n=>range(n).filter(x=>n%x===0);
 const pairs=[[4,6],[6,8],[8,12],[9,12],[6,15],[10,15],[12,18],[8,10]];
 function common(R,multiple,story){
  let [a,b]=R.p(pairs);if(!multiple){const f=R.i(1,3);a*=f;b*=f}
  const answer=multiple?lcm(a,b):gcd(a,b);
  const list=x=>multiple?range(answer/x+1).map(i=>i*x):factors(x);
  const first=list(a),second=list(b),word=multiple?'배수':'약수';
  const q=story?(multiple?`두 버스가 지금 함께 출발했어요. 가 버스는 ${a}분마다, 나 버스는 ${b}분마다 출발해요. 다음에 함께 출발하는 때는 몇 분 뒤일까요?`:
    `연필 ${a}자루와 지우개 ${b}개를 남김없이 최대한 많은 학생에게 나누어 주려고 해요. 학생마다 받는 연필 수가 같고 지우개 수도 같다면 몇 명에게 줄 수 있을까요?`):
   `${a}와 ${b}의 ${multiple?'최소공배수':'최대공약수'}를 구하세요.`;
  const shared=first.filter(x=>second.includes(x));
  const steps=[S('첫째 줄의 수를 작은 순서대로 읽어요.',`${a}의 두 번째 ${word}는 □`,first[1]),S('두 줄에 함께 있는 수를 찾으세요.',multiple?'처음으로 함께 나오는 수는 □':'공약수는 모두 □개',multiple?answer:shared.length)];
  if(!multiple)steps.push(S('공약수 중 가장 큰 수를 골라요.','최대공약수는 □',answer));
  if(story)steps.push(pick(multiple?'두 버스가 다시 만나는 첫 시간을 골라요.':'두 종류를 모두 남김없이 나눌 수 있는 가장 많은 인원이에요.'));
  return num(q,answer,[a,b,multiple?2*answer:1],`두 줄에 함께 있는 수 중 가장 ${multiple?'작은':'큰'} 수는 ${answer}이에요. ${multiple?'두 버스의 출발 간격처럼 같은 때를 찾을 때 최소공배수를 이용해요.':'두 수를 모두 나누어떨어지게 하는 가장 큰 수예요.'}`,steps,
   `<div style="text-align:left;line-height:1.8">${a}의 ${word}　${first.join(', ')}${multiple?', …':''}<br>${b}의 ${word}　${second.join(', ')}${multiple?', …':''}</div>`);
 }
 function relation(R,mode){
  const d=mode===0?4:mode===1?3:R.i(2,6),n=R.i(5,11);
  const noun=mode===0?'정사각형':'정삼각형';
  const pic=mode<2?svg(80,seq(3,i=>path(mode===0?`M${27+95*i} 14h50v50h-50Z`:`M${20+95*i} 64l30 -52l30 52Z`,'#98571c',4))):table(['상자 수',1,2,3,4],['연필 수',d,2*d,3*d,4*d]);
  if(mode===3)return num(`표와 같은 규칙으로 연필을 담았어요. 연필이 ${d*n}자루라면 상자는 몇 개일까요?`,n,[d,d*n,n+1],
   `한 상자에 ${d}자루씩 들어가므로 ${d*n} ÷ ${d} = ${n}이에요.`,[S('상자 한 개에 담긴 수를 찾아요.','한 상자에 □자루',d),S('전체를 한 상자에 든 수로 나눠요.',`${d*n} ÷ ${d} = □`,n)],pic);
  if(mode===2)return ask('상자 수를 □, 연필 수를 △라고 할 때 표에 맞는 식은?',`△ = □ × ${d}`,[`△ = □ + ${d}`,`△ = □ × ${d+1}`,`△ = □ − ${d}`],
   `한 상자에 ${d}자루씩 담아요. 상자가 2개이면 ${2*d}자루, 3개이면 ${3*d}자루이므로 △ = □ × ${d}예요.`,
   [S('첫 번째 열을 보세요.','한 상자에 □자루',d),S('다른 열에서도 확인해요.',`${d} × 3 = □`,3*d),pick()],pic);
  return num(`그림처럼 성냥개비를 서로 겹치지 않게 놓아요. ${noun} ${n}개를 만드는 데 몇 개가 필요할까요?`,d*n,[d+n,d*(n-1),d*(n+1)],
   `${noun} 한 개에 성냥개비 ${d}개가 필요해요. ${n} × ${d} = ${d*n}이에요.`,
   [S('도형 하나를 따라 세어요.','한 도형에 □개',d),S('변을 함께 쓰지 않아요.',`${n} × ${d} = □`,d*n)],pic);
 }
 function rangePic(R){
  const a=R.i(3,30),b=a+R.i(3,7),left=R.i(0,1),right=R.i(0,1);
  const fmt=(l,r)=>`${a} ${l?'이상':'초과'} ${b} ${r?'이하':'미만'}`;
  const pic=svg(100,path('M10 48H290','#839bb3')+path('M50 48H250','#246ac4',5)+[left,right].map((z,i)=>`<circle cx="${50+i*200}" cy="48" r="7" stroke="#246ac4" stroke-width="3" fill="${z?'#246ac4':'white'}"/>`+label(50+i*200,80,i?b:a)).join(''));
  return ask('수직선의 굵은 선이 나타내는 수의 범위는?',fmt(left,right),[fmt(1-left,right),fmt(left,1-right),fmt(1-left,1-right)],
   `색칠한 점의 수는 포함하고 빈 점의 수는 포함하지 않아요. 왼쪽부터 읽으면 ${fmt(left,right)}예요.`,
   [S('왼쪽 끝의 점을 살펴요.','포함되는 가장 작은 자연수는 □',a+1-left),S('오른쪽 끝의 점을 살펴요.','포함되는 가장 큰 자연수는 □',b-1+right),pick('끝값을 포함하는지 확인해요.')],pic);
 }
 function rounding(R){
  const t=R.i(0,2),a=R.i(12,42),b=R.i(1,9),n=10*a+b;
  const vals=[a+1,a,a+Number(b>=5)],names=['올림','버림','반올림'];
  const q=[`공 ${n}개를 한 상자에 10개씩 모두 담으려고 해요. 마지막 상자는 덜 차도 돼요. 필요한 최소 상자 수를 구하는 방법은?`,
   `공 ${n}개를 10개씩 묶어 팔아요. 완성한 묶음만 팔 때 최대 몇 묶음인지 구하는 방법은?`,
   `관람객 ${n}명을 가장 가까운 몇십 명으로 나타내려고 해요. 어떤 어림 방법을 써야 할까요?`][t];
  return ask(q,names[t],names,[`${b}개도 담으려면 한 상자가 더 필요해요. 모두 ${a+1}상자예요.`,`${b}개는 한 묶음을 채우지 못하므로 ${a}묶음만 팔아요.`,`일의 자리 숫자가 ${b}이므로 약 ${vals[t]*10}명이에요.`][t],
   [S('10개씩 묶고 남는 수를 찾아요.',`${n} − ${10*a} = □`,b),pick(['남는 공도 모두 담아야 해요.','완성한 묶음만 세어요.','일의 자리 숫자를 5와 비교해요.'][t])]);
 }
 function denom(R,open){
  const [a,b]=R.p(pairs),m=lcm(a,b),p=a*b;
  const fmt=d=>`${d/a}/${d}, ${d/b}/${d}`;
  const correct=R.r()<.5;
  const why=`두 분모의 최소공배수 ${m}을 쓰면 ${fmt(m)}이고, 분모의 곱 ${p}을 쓰면 ${fmt(p)}이에요. 둘 다 크기는 그대로예요.`;
  if(open)return ask(`1/${a}과 1/${b}을 통분했어요. 가와 나 중 바르게 통분한 것은?`,correct?'둘 다 맞아요':'가만 맞아요',['둘 다 맞아요','가만 맞아요','나만 맞아요','둘 다 틀려요'],why+(correct?'':' 나의 둘째 분수는 분자가 1만큼 커서 틀렸어요.'),
   [S('가의 분모를 확인해요.',`두 분모 ${a}, ${b}의 최소공배수는 □`,m),S('나의 분모도 두 수의 공배수예요.',`${a} × ${b} = □`,p),pick('분자와 분모를 같은 수로 곱했는지 확인해요.')],table(['풀이','첫째 분수','둘째 분수'],['가',...fmt(m).split(', ')],['나',fmt(p).split(', ')[0],`${p/b+Number(!correct)}/${p}`]));
  const small=R.r()<.5,d=small?m:p,x=d/a,y=d/b;
  return ask(`1/${a}과 1/${b}을 ${small?'가장 작은 공통분모로':'두 분모의 곱을 공통분모로 하여'} 통분하면?`,fmt(d),[`${y}/${d}, ${x}/${d}`,`1/${d}, 1/${d}`,`${x}/${d}, ${y+1}/${d}`],why,
   [S('문제에 제시된 방법으로 분모를 정해요.',small?'가장 작은 공통분모는 □':`${a} × ${b} = □`,d),S('분모가 몇 배가 되었나요?',`1/${a} = □/${d}`,x),S('두 번째 분수도 바꿔요.',`1/${b} = □/${d}`,y),pick()]);
 }
 function product(R){
  const a=R.i(2,5),b=R.i(2,5);
  const pic=svg(150,seq(a*b,i=>`<rect x="${25+i%a*250/a}" y="${10+Math.floor(i/a)*130/b}" width="${250/a}" height="${130/b}" fill="${!i?'#174e99':i%a===0?'#a4d4ff':'white'}" stroke="#567993"/>`));
  return ask(`전체의 1/${a}인 파란 세로줄에서 1/${b}만큼을 진하게 칠했어요. 진한 한 칸은 전체의 얼마일까요?`,`1/${a*b}`,[`1/${a}`,a===b?`1/${a*b-1}`:`1/${b}`,`1/${a*b+1}`],`똑같이 나눈 ${a*b}칸에서 한 칸이에요. 1/${a} × 1/${b} = 1/${a*b}이에요.`,
   [S('가로와 세로의 칸 수를 곱해요.',`${a} × ${b} = □`,a*b),S('진한 부분만 세어요.','진한 칸은 □개',1),pick()],pic);
 }
 function fractionPair(R){
  const d=R.i(3,7),n=R.i(1,d-2),a=2*d;
  const v=2*n+2;
  if(v>=a)return null;
  const right=R.r()<.5,g=gcd(v,a),raw=`${v}/${a}`,simple=`${v/g}/${a/g}`;
  return ask(`${n}/${d} + 2/${a}의 답을 가는 ${raw}, 나는 ${right?simple:(v/g+1)+"/"+(a/g)}로 썼어요. 약분하라는 조건이 없을 때 누구의 답이 맞을까요?`,right?'둘 다 맞아요':'가만 맞아요',['둘 다 맞아요','가만 맞아요','나만 맞아요','둘 다 틀려요'],
   `통분하면 ${2*n}/${a} + 2/${a} = ${raw}이에요. 분자와 분모를 ${g}로 나눈 ${simple}도 같은 수예요.`+(right?"":" 나의 분자는 바른 값보다 1만큼 커요."),
   [S('첫째 분수의 분모를 맞춰요.',`${n}/${d} = □/${a}`,2*n),S('분자를 더해요.',`${2*n} + 2 = □`,v),S('분자와 분모를 같은 수로 나눠요.',`${raw} = □/${a/g}`,v/g),pick()]);
 }

 function altitude(R){
  const b=R.i(5,10),h=R.p([4,6,8]),x=102+16*b,y=161-16*h;
  const pic=lenPic(svg(204,`<path d="M54 ${y} L102 161 H${x}Z" fill="#cce7ff" stroke="#2359a0" stroke-width="2"/><path d="M102 161H54V${y}" fill="none" stroke="#c14821" stroke-width="2" stroke-dasharray="5 3"/>`+path('M54 151H64V161','#c14821')+label(26,(161+y)/2,h+' cm').replace('#14365a','#1c5a94')+label(54,y-10,'ㄱ')+label(97,181,'ㄴ')+label(x+12,166,'ㄷ')),[102,120],[[[102,161],[x,161],b+' cm',0,{s:14}]]);
  return num('선분 ㄴㄷ을 밑변으로 할 때 삼각형 ㄱㄴㄷ의 넓이는 몇 cm²일까요?',b*h/2,[b*h,b+h,(b+3)*h/2],
   `ㄴㄷ을 연장한 직선과 꼭짓점 ㄱ 사이의 수직 거리가 높이예요. 점선은 밑변 길이에 넣지 않아요. ${b} × ${h} ÷ 2 = ${b*h/2} (cm²)`,
   [S('점선은 밑변의 연장선이에요.','밑변 ㄴㄷ은 □ cm',b),S('직각 표시를 찾아요.','높이는 □ cm',h),S('같은 삼각형 두 개로 만든 평행사변형의 넓이를 구해요.',`${b} × ${h} = □`,b*h),S('삼각형 한 개의 넓이를 구해요.',`${b*h} ÷ 2 = □`,b*h/2)],pic);
 }
 function symmetry(R,center){
  const x=R.i(1,3),y=R.i(1,3),xs=[x,8-x],ys=[y,8-y],names=mix(R,['가','나','다','라']);
  const pic=svg(226,path(seq(9,i=>`M${54+i*24} 16v192M54 ${16+i*24}h192`),'#c0d1e0',1)+
   (center?`<circle cx="150" cy="112" r="5" fill="#ce522e"/>`+label(162,106,'ㅇ'):path('M150 6V219','#ce522e',3))+
   seq(4,i=>{const px=54+24*xs[i%2],py=16+24*ys[i>>1];return `<circle cx="${px}" cy="${py}" r="4" fill="#1262b0"/>`+label(px+(i%2?12:-12),py-5,names[i])}));
  return ask(`${center?'점 ㅇ을 대칭의 중심으로':'빨간 직선을 대칭축으로'} 할 때 점 ${names[0]}의 대응점은?`,names[center?3:1],names,
   center?`점 ㅇ의 오른쪽으로 ${4-x}칸, 아래로 ${4-y}칸 간 점이에요. 두 점의 한가운데에 점 ㅇ이 있어요.`:`대칭축에서 양쪽으로 ${4-x}칸씩 떨어져 있고 높이가 같아요.`,
   [S('기준까지 가로로 몇 칸인지 세어요.','가로로 □칸',4-x),S(center?'중심까지의 세로 칸 수를 두 배 해요.':'대칭축이 세로로 놓여 있어요.','처음 점과 대응점의 세로 간격은 □칸',center?2*(4-y):0),pick(center?'중심을 기준으로 반 바퀴 돌려 보세요.':'대칭축을 따라 접어 보세요.')],pic);
 }
 function spinner(R,kind){
  const n=R.p([4,6,8]),k=kind===2?R.p([1,n/2-1,n/2+1,n-1]):R.p([0,n/2,n]),blue=mix(R,range(n)).slice(0,k);
  const xy=i=>[150+74*Math.sin(2*Math.PI*i/n),83-74*Math.cos(2*Math.PI*i/n)].map(x=>x.toFixed(2)).join(' ');
  const pic=svg(184,seq(n,i=>`<path d="M150 83L${xy(i)}A74 74 0 0 1 ${xy(i+1)}Z" stroke="#fff" stroke-width="2" fill="${blue.includes(i+1)?'#196cc4':'#df4a35'}"/>`)+label(150,179,'모든 칸의 크기는 같아요'));
  const words=['불가능하다','반반이다','확실하다'],values=['0','1/2','1'],idx=2*k/n;
  const q=kind===2?'회전판을 돌릴 때 더 자주 나올 것으로 예상되는 색은?':`회전판을 돌려 파란색이 나올 가능성을 ${kind?'말':'수'}로 나타내면?`;
  const choices=kind===2?['파란색','빨간색','두 색이 반반이다']:kind?words:values;
  return ask(q,kind===2?choices[k>n/2?0:1]:choices[idx],choices,
   `전체 ${n}칸 중 파란색은 ${k}칸이에요. `+(kind===2?'칸 수가 많은 색이 나올 가능성이 더 커요.':`말로는 ‘${words[idx]}’, 수로는 ${values[idx]}입니다.`),
   [S('전체 칸 수를 확인해요.','전체는 □칸',n),S('파란 칸만 세어요.','파란색은 □칸',k),pick('파란 칸이 전체의 절반과 어떻게 다른지 살펴요.')],pic);
 }
 function chance(R,mode){
  const n=R.i(2,8),t=R.i(0,2),red=t*n,blue=2*n-red,v=['0','1/2','1'],words=['불가능하다','반반이다','확실하다'];
  if(mode===1){
   const ch=['7이 나온다',R.p(['홀수가 나온다','짝수가 나온다','3 이하가 나온다']),'6 이하가 나온다'];
   return ask(`1부터 6까지 적힌 각 눈이 나올 가능성이 같은 주사위를 한 번 굴려요. 가능성이 ${v[t]}인 사건은?`,ch[t],ch,
    `눈은 1부터 6까지예요. 해당하는 눈이 ${3*t}개이므로 ‘${ch[t]}’가 맞아요.`,
    [S('눈의 종류를 세어요.','모두 □가지',6),S('없음, 절반, 전부 중 어디일까요?',`가능성이 ${v[t]}이면 해당하는 눈은 □가지`,t*3),pick()]);
  }
  return ask(`주머니에 크기와 모양이 같은 공이 있어요. ${red===0?'파란 공만 '+blue+'개예요.':blue===0?'빨간 공만 '+red+'개예요.':'빨간 공 '+red+'개와 파란 공 '+blue+'개예요.'} 보지 않고 한 개를 꺼낼 때 빨간 공이 나올 가능성을 수로 나타내면?`,v[t],v,
   `전체 ${2*n}개 중 빨간 공은 ${red}개예요. ‘${words[t]}’에 해당하므로 ${v[t]}이에요.`,
   [S('두 색 공을 모두 세어요.',`${red} + ${blue} = □`,2*n),S('전체의 절반과 비교해요.',`${2*n} ÷ 2 = □`,n),pick()]);
 }
 function experiment(R,compare){
  const n=R.p([20,30,40]),hi=n/2+R.i(3,n/2-2),lo=n-hi,flip=R.r()<.5,a=flip?lo:hi,b=n-a;
  const names=compare?['가 주머니','나 주머니']:['빨간 공','파란 공'];
  const pic=compare?table(['주머니','빨강','파랑'],['가',a,b],['나',b,a]):table(['색','빨강','파랑'],['횟수',a,b]);
  return ask(compare?`두 주머니에서 각각 ${n}번씩 공을 꺼내고 매번 다시 넣었어요. 기록을 보면 빨간 공을 뽑기에 더 유리해 보이는 주머니는?`:
   '공을 하나 꺼내 색을 기록한 뒤 다시 넣는 실험을 반복했어요. 이 기록을 근거로 다음에 어느 색이 나올 가능성이 더 커 보이나요?',names[flip?1:0],[...names,'두 기록의 횟수가 같아요'],
   `같은 횟수만큼 실험했을 때 ${hi}번과 ${lo}번이 관찰됐어요. ${names[flip?1:0]} 쪽이 더 유리해 보이지만 다음 결과가 정해진 것은 아니에요.`,
   [S('표의 첫째 줄을 읽어요.',compare?'가에서 빨강은 □번':'빨강은 □번',a),S('비교할 기록을 찾아요.',compare?'나에서 빨강은 □번':'파랑은 □번',b),pick('더 자주 나타난 쪽을 골라요.')],pic);
 }
 function error(R){
  const a=R.i(2,9),b=R.i(3,8),c=R.i(2,6),w=(a+b)*c;
  return num(`지우가 ${a} + ${b} × ${c}에서 덧셈을 먼저 해서 ${w}를 얻었어요. 바르게 계산한 값은?`,a+b*c,[w,b*c,a+b+c],
   `곱셈을 먼저 해요. ${b} × ${c} = ${b*c}이므로 ${a} + ${b*c} = ${a+b*c}이에요. ${w}는 (${a} + ${b}) × ${c}의 값이에요.`,
   [S('괄호가 없으므로 곱셈부터 해요.',`${b} × ${c} = □`,b*c),S('이제 더해요.',`${a} + ${b*c} = □`,a+b*c)]);
 }
 // 식의 두 수를 분자와 분모로 보관해 약분 전 답도 정확히 비교한다.
 function rational(v){
  const m=String(v).trim().match(/^(?:(\d+) )?(\d+)(?:\/(\d+))?$/);
  if(!m||+m[3]===0)return null;
  const d=Number(m[3]||1);return [Number(m[1]||0)*d+Number(m[2]),d];
 }
 function equivalent(a,b){
  const x=rational(a),y=rational(b);return !!(x&&y&&x[0]*y[1]===x[1]*y[0]);
 }
 // 분수의 덧셈·뺄셈·곱셈 단계: 대분수의 덧셈·뺄셈은 힌트와 같이 자연수끼리, 분수끼리 계산해 수가 커지지 않게 한다.
 const TODO=['약분해 봐요.','대분수로 바꿔 봐요.','약분하고 대분수로 바꿔 봐요.'],DONE=['약분하면','대분수로 바꾸면','약분하고 대분수로 바꾸면'];
 const tidy=(p,k)=>p<k||p%k===0?0:gcd(p,k)>1?2:1;
 function fractionSteps(q,R){
  const m=q.q.match(/^(.*?) ([+−×-]) (.*?) = \?/);
  if(!m)return;
  const x=rational(m[1]),y=rational(m[3]);if(!x||!y)return;
  const [a,b]=x,[c,d]=y,op=m[2],original=q.a;
  const part=op==='×'?productSteps(m[1],m[3],a,b,c,d):b===1||d===1?null:sumSteps(m[1],m[3],a,b,c,d,op);
  if(!part)return;
  const {n,den}=part,raw=`${n}/${den}`;
  if(!equivalent(raw,q.a))return;
  const fixed=/기약분수|대분수로|간단한/.test(q.q);
  if(!fixed&&n>0&&n<den&&gcd(n,den)>1&&R.r()<.5){
   q.ch=[...new Set(q.ch.map(v=>v===original?raw:v))];q.a=raw;if(q.mis)delete q.mis[raw];
  }
  q.e=part.explain(q.a);
  q.g5=[...part.steps,pick(part.last(q.a))];
 }
 function productSteps(s1,s2,a,b,c,d){
  const steps=[],n=a*c,den=b*d,nat=b===1||d===1,mixed=/ /.test(s1)||/ /.test(s2),f=(p,k)=>k===1?String(p):p+'/'+k;
  for(const [str,p,k] of [[s1,a,b],[s2,c,d]])if(str.includes(' '))
   steps.push(S(`대분수를 가분수로 바꿔요. ${str}의 분자는 얼마가 될까요?`,`${Math.floor(p/k)} × ${k} + ${p%k} = □`,p));
  steps.push(S(nat?'자연수는 분자에만 곱해요. 분모는 그대로예요.':'분자끼리 곱해요.',`${a} × ${c} = □`,n));
  if(!nat)steps.push(S('분모끼리 곱해요.',`${b} × ${d} = □`,den));
  const raw=`${n}/${den}`,how=tidy(n,den);
  return {n,den,steps,
   last:ans=>ans===raw?`분자 ${n}, 분모 ${den}을 모아 분수로 나타내요.`:`계산 결과는 ${raw}이에요. ${TODO[how]}`,
   explain:ans=>`${mixed?'대분수를 가분수로 바꿔 계산해요.':nat?'자연수는 분자에만 곱해요.':'분자끼리, 분모끼리 곱해요.'} ${f(a,b)} × ${f(c,d)} = ${raw}`+(ans===raw?'이에요.':`이고, ${DONE[how]} ${ans}이에요.`)};
 }
 function sumSteps(s1,s2,a,b,c,d,op){
  const W1=s1.includes(' ')?Math.floor(a/b):0,W2=s2.includes(' ')?Math.floor(c/d):0,f1=a-W1*b,f2=c-W2*d,mix=W1+W2>0,plus=op==='+',verb=plus?'더해':'빼';
  const den=lcm(b,d),p=f1*den/b,t=f2*den/d,borrow=!plus&&p<t,top=borrow?p+den:p,s=plus?p+t:top-t,W=plus?W1+W2:W1-W2-(borrow?1:0);
  if(W<0||borrow&&!W1)return null;
  const show=(w,u)=>(w?w+' ':'')+u+'/'+den,part=`${s}/${den}`,how=tidy(s,den),steps=[];
  steps.push(S(den<b*d?'분모를 같게 해요. 두 분모의 곱도 되지만, 최소공배수를 쓰면 수가 작아요.':'분모를 같게 해요. 두 분모의 최소공배수를 찾아요.',`두 분모 ${b}, ${d}의 최소공배수는 □`,den));
  if(b!==den)steps.push(S('첫째 분수를 통분해요.',`${f1}/${b} = □/${den}`,p));
  if(d!==den)steps.push(S('둘째 분수를 통분해요.',`${f2}/${d} = □/${den}`,t));
  if(borrow)steps.push(S(`${p}/${den}에서 ${t}/${den}을 뺄 수 없어요. 자연수에서 1을 받아내려 ${den}/${den}으로 바꿔 더해요.`,`${p} + ${den} = □`,top));
  steps.push(S(`${mix?'분수 부분의 ':''}분자끼리 ${verb}요. 분모는 그대로예요.`,`${top} ${op} ${t} = □`,s));
  if(borrow)steps.push(S(W2?'자연수끼리 빼요. 받아내린 1도 함께 빼요.':'자연수에서 받아내린 1을 빼요.',W2?`${W1} − 1 − ${W2} = □`:`${W1} − 1 = □`,W));
  else if(W1&&W2)steps.push(S(`자연수끼리 ${verb}요.`,`${W1} ${op} ${W2} = □`,W));
  const g=s%den>0&&gcd(s,den)>1,sum=s?show(W,s):String(W);
  return {n:W*den+s,den,steps,
   last:ans=>!mix?(ans===part?`분자 ${s}, 분모 ${den}을 모아 분수로 나타내요.`:`계산 결과는 ${part}이에요. ${TODO[how]}`):
    !s?'분수 부분은 0이니 자연수만 남아요.':s===den?`${part}은 1이에요. 자연수 ${W}에 더해요.`:
    s>den?`${part}은 1보다 커요. 대분수로 바꿔 자연수 ${W}에 더해요.${g?' 약분도 해요.':''}`:
    (W?`자연수 ${W}에 ${part}을 붙여 대분수로 나타내요.`:`자연수 부분은 0이니 ${part}만 남아요.`)+(g&&ans!==sum?' 약분도 해요.':''),
   explain:ans=>{
    const L=`분모를 ${den}으로 통분해요. `,A=show(W1,p),B=show(W2,t);
    if(mix&&s>=den)return `${L}${A} ${op} ${B}에서 ${W1&&W2?`자연수끼리 더하면 ${W}, `:''}분수끼리 더하면 ${part}이에요. ${part}은 ${mixedText(s,den)}이니까 모두 ${ans}이에요.`;
    const left=borrow?`${A} ${op} ${B}에서 분수끼리 뺄 수 없으니 자연수에서 1을 받아내려요. ${show(W1-1,top)}`:A;
    return `${L}${left} ${op} ${B} = ${sum}`+(ans===sum?'이에요.':`이고, ${mix?DONE[0]:DONE[how]} ${ans}이에요.`);
   }};
 }
 // 가분수를 약분한 대분수(또는 자연수)로 쓴 글
 const mixedText=(p,k)=>{const g=gcd(p,k),u=p/g,v=k/g,w=Math.floor(u/v),r=u%v;return !r?String(w):(w?w+' ':'')+r+'/'+v;};
 function prepare(q,k,R){
  if(/^es:6수01-0[89]-/.test(k.id)&&!q.g5)fractionSteps(q,R);
  if(k.s==='5-1'&&k.u===5||k.s==='5-2'&&k.u===2){
   // 단일 선택 화면에는 같은 값을 가진 오답을 넣지 않는다.
   const value=numVal(q.a);
   if(value!=null)q.ch=q.ch.filter(x=>x===q.a||!equivalent(x,q.a));
  }
 }
 const replacements={
  'es:6수01-04-03':R=>common(R,false,false),'es:6수01-05-03':R=>common(R,true,false),
  'es:6수01-06-05':R=>denom(R,false),'es:6수01-09-01':product,'es:6수01-02-03':rangePic
 };
 function perimeter(R,reverse){
  const n=R.i(3,19);
  const pic=svg(136,path('M95 10h110v110H95Z')+(reverse?label(150,74,'네 변의 합')+label(150,94,4*n+' cm'):label(150,83,'한 변 '+n+' cm')));
  return num(reverse?'정사각형 한 변의 길이는 몇 cm일까요?':'정사각형의 네 변의 길이의 합은 몇 cm일까요?',reverse?n:4*n,[2*n,3*n,n+4],
   '정사각형은 네 변의 길이가 모두 같아요. '+(reverse?4*n+' ÷ 4 = '+n:n+' × 4 = '+4*n)+'(cm)',
   [S('같은 길이의 변을 세어요.','변은 □개',4),reverse?S('네 변의 길이의 합을 4로 나누어요.',4*n+' ÷ 4 = □',n):S('한 변의 길이에 4를 곱해요.',n+' × 4 = □',4*n)],pic);
 }
 return {equivalent,perimeter,replacements,prepare,common,relation,rounding,denom,fractionPair,altitude,symmetry,spinner,chance,experiment,error};
})();
