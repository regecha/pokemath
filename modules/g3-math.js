// 3학년 문제와 빈칸 풀이. 숫자와 그림을 같은 값으로 생성하고 보기는 풀이 시점에 연결한다.
const G3Math=(()=>{
 const {step:S,pick:P,mix}=G1Math;
 const ask=(q,a,wrong,e,g3,pic)=>({q,a,ch:[...new Set([a,...wrong].map(String))].slice(0,4),e,g3,pic});
 const num=(q,n,wrong,e,steps,pic)=>ask(q,n,[...wrong,n+1,n+2,n+3].filter(x=>x>=0),e,steps,pic);
 const svg=(w,h,b)=>`<svg class="mdl" viewBox="0 0 ${w} ${h}" style="width:100%;max-width:310px" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
 const label=(x,y,v)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor" font-size="14">${v}</text>`;
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 function carry(R){
  const a=R.i(351,899),b=R.i(1000-a,999),n=a+b;
  let up=0;const steps=['일','십','백'].map((place,i)=>{
   const x=Math.floor(a/10**i)%10,y=Math.floor(b/10**i)%10,t=x+y+up;
   const step=S(place+'의 자리에서 계산해요.'+(up?' 받아올린 1도 더해요.':''),`${x} + ${y}${up?' + 1':''} = □`,t);
   up=+(t>=10);return step;
  });
  steps.push(S('백이 10개 모이면 천이 1개예요.',`${a} + ${b} = □`,n));
  return num(`${a} + ${b} = ?`,n,[n-1000,n-100,n-10],`백의 자리에서 천의 자리로 1을 받아올려요. 합은 ${n}이에요. ${n}에서 ${b}만큼 빼면 처음 수로 돌아가요.`,steps);
 }
 function estimate(R,mul,wide=false){
  const a=mul&&!wide?R.i(2,8)*10+R.p([1,2,3,7,8,9]):R.i(4,8)*100+R.p([12,24,79,92]);
  const b=mul?R.i(3,9):R.i(1,3)*100+R.p([13,22,78,91]),base=mul&&!wide?10:100;
  const x=Math.round(a/base)*base,y=mul?b:Math.round(b/base)*base;
  const add=R.r()<.5,op=mul?'×':add?'+':'−',calc=(l,r)=>mul?l*r:add?l+r:l-r;
  const n=calc(x,y),exact=calc(a,b),steps=[S('가까운 두 수까지의 거리를 비교해요.',`${a}에 가장 가까운 ${base===10?'몇십':'몇백'}은 □`,x)];
  if(!mul)steps.push(S('두 번째 수도 어림해요.',`${b}에 가장 가까운 몇백은 □`,y));
  steps.push(S('어림한 수로 계산해요.',`${x} ${op} ${y} = □`,n));
  return num(`${a} ${op} ${b}에서 ${mul?'첫 번째 수만 가장 가까운 '+(wide?'몇백':'몇십'):'두 수를 각각 가장 가까운 몇백'}으로 바꾸어 계산하면 얼마일까요?`,n,[n+base,n-base,n+2*base],
   `${x} ${op} ${y} = ${n}이므로 약 ${n}이에요. 실제 계산값 ${exact}와 비교해 보세요.`,steps);
 }
 function share(R,deep=false){
  const d=R.i(2,8),k=R.p([2,3,4,5,6,7,8,9].filter(x=>x!==d)),n=d*k,each=R.r()<.5;
  if(deep){ // 곱셈구구로 두 가지 이상 나눌 수 있는 수만 쓴다
   const N=R.p([12,16,18,24,36]),fs=[2,3,4,5,6,8,9].filter(x=>N%x===0&&N/x<=9),p=R.p(fs),m=R.p(fs.filter(x=>x!==p)),was=N/p,now=N/m;
   return num(`스티커를 ${p}명에게 똑같이 나누어 주면 한 명이 ${was}장씩 받아요. 이 스티커를 ${m}명에게 똑같이 나누어 주면 한 명이 몇 장씩 받을까요?`,now,[was,was+(p-m),N-m,now+1,now+2].filter(x=>x>0&&x!==now),
    `스티커는 모두 ${p} × ${was} = ${N}(장)이에요. ${N} ÷ ${m} = ${now}이므로 한 명이 ${now}장씩 받아요.`,
    [S('전체 장수를 구해요.',`${p} × ${was} = □`,N),S('새로운 사람 수로 똑같이 나누어요.',`${N} ÷ ${m} = □`,now)]);
  }
  const a=`${n} ÷ ${d} = ${k}`;
  return ask(`쿠키 ${n}개를 ${each?d+'명에게 똑같이 나눠 줄 때 한 명이 받는 개수':'한 봉지에 '+d+'개씩 담을 때 필요한 봉지 수'}를 구하는 나눗셈식은?`,a,[`${n} ÷ ${k} = ${d}`,`${n} − ${d} = ${n-d}`,`${d} × ${k} = ${n}`],
   `${each?'사람 수':'한 봉지에 담는 개수'}로 나누어요. ${a}이고 ${d} × ${k} = ${n}으로 확인해요.`,
   [S('무엇으로 나눌지 찾아요.',each?'사람 수는 □명':'한 봉지에 □개',d),S('곱셈구구를 떠올려요.',`${d} × □ = ${n}`,k),P('전체를 나누는 식을 골라요.','나눗셈식은 □')]);
 }
 function compareDiv(R){
  const n=R.p([12,18,24,36]),ds=mix(R,[2,3,4,5,6,7,8,9].filter(d=>n%d===0&&n/d<=9)).slice(0,3);
  const big=R.r()<.5,choice=big?Math.min(...ds):Math.max(...ds),fmt=d=>`${n} ÷ ${d}`;
  return ask(`몫이 가장 ${big?'큰':'작은'} 식은 무엇일까요?`,fmt(choice),ds.map(fmt),'같은 수를 나눌 때 나누는 수가 작을수록 몫이 커져요. '+ds.map(d=>fmt(d)+' = '+n/d).join(', '),
  [...ds.map(d=>S('곱셈구구로 몫을 구해요.',fmt(d)+' = □',n/d)),P('구한 몫을 비교해요.',`몫이 가장 ${big?'큰':'작은'} 식은 □`)]);
 }
 function parts(n,d){
  const t=Math.floor(n/d/10),u=n/d%10;
  const first=t*10*d,last=u*d,steps=[];
  if(t)steps.push(S(`${n}을 ${first}만큼과 나머지 부분으로 나눠 생각해요.`,`${first} ÷ ${d} = □`,10*t),S('아직 나누지 않은 수를 구해요.',`${n} − ${first} = □`,last));
  steps.push(S('곱셈구구에서 찾아요.',`${d} × □ = ${last}`,u));
  if(t)steps.push(S('두 몫을 합해요.',`${10*t} + ${u} = □`,10*t+u));
  else steps.push(S('곱셈과 나눗셈을 연결해요.',`${n} ÷ ${d} = □`,u));
  return steps;
 }
 // 십의 자리를 나누면 남아서 일의 자리로 내려 계산하는 나눗셈. [0] 몇십 ÷ 몇, [1] 몇십몇 ÷ 몇
 const DOWN=[[],[]];
 for(let d=2;d<10;d++)for(let n=d*10;n<100;n+=d)if(Math.floor(n/10)%d)DOWN[n%10?1:0].push([n,d]);
 function divide(R,mode){
  const big=mode===0;let d,n;
  if(big){d=R.i(2,9);const u=R.i(1,9);n=(10*R.i(Math.ceil(10/d),9)+u)*d;}
  else{const L=DOWN[mode===3?1:0];d=R.p([...new Set(L.map(x=>x[1]))]);n=R.p(L.filter(x=>x[1]===d))[0];}
  const t=Math.floor(n/d/10),u=n/d%10;
  const first=t*10*d,last=u*d,steps=parts(n,d);
  return num(mode<2?`${n} ÷ ${d} = ?`:`색종이 ${n}장을 ${d}명에게 똑같이 나누어 주면 한 명이 몇 장씩 받을까요?`,n/d,[n/d+10,n/d-1,n/d+1],
   (t?`${first} ÷ ${d} = ${10*t}, ${last} ÷ ${d} = ${u}이므로 몫은 ${n/d}이에요. `:'')+`${d} × ${n/d} = ${n}으로 확인해요.`,steps);
 }
 function remainder(R){
  const [a,b]=R.p([[3,4],[3,5],[4,5],[3,7],[4,7],[5,6]]),r=R.i(1,a-1),n=a*b+r;
  const list=d=>Array.from({length:n},(_,i)=>i+1).filter(x=>x>=10&&x%d===r).join(', ');
  return num(`${a}로 나누어도 ${r}이 남고 ${b}로 나누어도 ${r}이 남는 가장 작은 두 자리 수는 무엇일까요?`,n,[n-a,n+b,n+a*b].filter(x=>x>=10),
   `${a}로 나누면 ${r}이 남는 두 자리 수를 작은 것부터 써요. ${list(a)}. ${b}로 나누면 ${r}이 남는 수는 ${list(b)}. 두 줄에 처음 함께 나온 수는 ${n}이에요.`,
   [S('곱셈구구에서 두 줄에 처음으로 함께 나오는 수를 찾아요.',`${a}단과 ${b}단에 처음 함께 나오는 곱은 □`,a*b),S('두 경우 모두 같은 수만큼 남아요.',`${a*b} + ${r} = □`,n)]);
 }

 function angle(R){
  const angles=mix(R,[90,R.p([35,45,60]),R.p([115,135,150])]),names=['가','나','다'],a=names[angles.indexOf(90)];
  const pic=svg(300,110,seq(3,i=>{
   const x=42+100*i,t=angles[i]*Math.PI/180;
   return `<path d="M${x+46} 68 H${x} l${46*Math.cos(t)} ${-46*Math.sin(t)}" fill="none" stroke="#3282cb" stroke-width="3"/>`+label(x+8,96,names[i]);
  }));
  return ask('종이 모서리처럼 두 변이 직각을 이루는 것은 어느 것일까요?',a,names,`종이의 직각인 모서리를 꼭짓점에 맞춰 보면 ${a}의 두 변에 꼭 맞아요.`,
   [P('한 변을 가로로 놓고 다른 변이 곧게 위로 뻗은 것을 찾아요.','직각은 □')],pic);
 }
 function circle(R){
  const r=R.i(2,9),diam=R.r()<.5;
  const pic=svg(240,164,`<circle cx="120" cy="92" r="64" fill="none" stroke="#418ada" stroke-width="3"/><path d="M56 92H184 M120 92V28" stroke="#de8740" stroke-width="3"/><circle cx="120" cy="92" r="4" fill="#4385cb"/>`+label(42,97,'ㄱ')+label(120,110,'ㅇ')+label(198,97,'ㄴ')+label(120,21,'ㄷ'));
  return num(`점 ㅇ은 원의 중심이에요. 선분 ${diam?'ㅇㄷ':'ㄱㄴ'}의 길이가 ${diam?r:2*r} cm라면 선분 ${diam?'ㄱㄴ':'ㅇㄷ'}의 길이는 몇 cm일까요?`,diam?2*r:r,[diam?r:2*r,4*r,3*r],
  `선분 ㄱㄴ은 지름이고 선분 ㅇㄷ은 반지름이에요. 지름은 반지름의 2배이므로 ${r} × 2 = ${r*2}예요.`,
  [S('중심을 기준으로 지름을 나누어 보세요.','지름은 반지름의 □배',2),S('구할 선분이 지름인지 반지름인지 확인해요.',diam?`${r} × 2 = □`:`${2*r} ÷ 2 = □`,diam?2*r:r)],pic);
 }
 function measure(R,kind){
  const [unit,step,object]=[['cm',1,'색 테이프의 길이'],['km',1,'학교에서 공원까지의 거리'],['g',100,'사과 한 개의 무게']][kind];
  const k=kind===2?R.i(1,3):R.i(2,7),near=R.r()<.5,val=(k+Number(near))*step;
  const pic=svg(300,94,`<path d="M40 51H260M40 43V60M260 43V60" stroke="currentColor" stroke-width="2"/>`+label(40,82,k*step+' '+unit)+label(260,82,(k+1)*step+' '+unit)+`<path fill="#d86536" d="M${near?208:72} 25h20l-10 21z"/>`);
  return ask(`${object}를 재어 표시했어요. ▼에 더 가까운 양은 무엇일까요?`,val+' '+unit,[k*step,(k+1)*step,(k+2)*step].map(x=>x+' '+unit),
   `표시가 ${near?'오른쪽':'왼쪽'} 눈금에 더 가까워요. 약 ${val} ${unit}로 어림할 수 있어요.`,
   [S('양쪽 눈금의 수를 비교해요.',`두 눈금의 차는 □ ${unit}`,step),P('표시에서 더 가까운 눈금을 찾아요.','더 가까운 양은 □')],pic);
 }
 function seconds(R){
  const m=R.i(1,5),s=R.i(1,59),n=60*m+s,a=`${m}분 ${s}초`;
  return ask(`${n}초는 몇 분 몇 초일까요?`,a,[`${m+1}분 ${s}초`,`${m}분 ${60-s===s?31:60-s}초`,`${m}분 ${s>10?s-10:s+10}초`],
   `60초씩 ${m}번 세면 ${m*60}초이고 ${s}초가 남아요. 따라서 ${a}예요.`,
   [S('1분은 60초예요. 60씩 뛰어 세어 보세요.',`${n}초에는 60초가 □번 들어가요.`,m),S('남은 초를 구해요.',`${n} − ${m*60} = □`,s),P('분과 초를 함께 읽어요.','걸린 시간은 □')]);
 }
 function partition(R){
  const d=R.i(3,9),n=R.i(1,d-1);
  return num(`종이띠를 똑같이 ${d}칸으로 나누었어요. 전체의 ${n}/${d}만큼 색칠하려면 몇 칸을 칠해야 할까요?`,n,[d,d-n,n-1].filter(x=>x>0),
   `한 칸은 전체의 1/${d}이에요. ${n}/${d}은 1/${d}이 ${n}개인 만큼이에요.`,
   [S('분모는 똑같이 나눈 수예요.','전체는 □칸',d),S('분자만큼 칠해요.',`1/${d}이 □개`,n)],
   svg(280,62,seq(d,i=>`<rect x="${6+268*i/d}" y="9" width="${268/d}" height="40" fill="#edf7ff" stroke="#447daa"/>`)));
 }
 function tenths(R){
  const n=R.i(2,39),w=Math.floor(n/10),f=n%10,a=String(n/10);
  return ask(`0.1이 ${n}개이면 얼마일까요?`,a,[n,n/10+1,(n-1)/10],`0.1이 10개면 1이에요. 1이 ${w}개, 0.1이 ${f}개이므로 ${a}이에요.`,
   [S('0.1을 10개씩 묶어요.',`${n}개에서 10개씩 □묶음`,w),S('묶고 남은 개수를 알아봐요.',`${n} − ${10*w} = □`,f),P('1과 0.1의 개수를 합쳐 읽어요.','나타내는 수는 □')]);
 }
 function graph(R,draw){
  const per=R.p([2,3,4]),v=mix(R,[2,3,4,5]),i=R.i(0,2),names=['축구','수영','농구'],k=v[i],n=k*per;
  const pic=`<table class="ptab g2table"><caption>좋아하는 운동 조사</caption><tr><th>운동</th><th>${draw?'학생 수(명)':'학생 수'}</th></tr>`+seq(3,j=>`<tr><th>${names[j]}</th><td>${draw?v[j]*per:'● '.repeat(v[j])}</td></tr>`)+`</table><div style="text-align:center">● 한 개는 ${per}명</div>`;
  return num(`${names[i]}${i===1?"을":"를"} 좋아하는 학생${draw?' 수를 그림그래프로 나타내려면 ●를 몇 개 그려야 할까요?':'은 모두 몇 명일까요?'}`,draw?k:n,draw?[k+1,k-1,n]:[n-per,n+per,k],
   `● 한 개가 ${per}명을 나타내요. ${draw?n+' ÷ '+per+' = '+k+'이므로 '+k+'개를 그려요.':per+' × '+k+' = '+n+'이므로 '+n+'명이에요.'}`,
   [S('표시 하나의 뜻을 읽어요.','● 한 개는 □명',per),S('해당 운동의 줄을 찾아요.',draw?'학생 수는 □명':'●는 □개',draw?n:k),S('그림 수와 학생 수를 연결해요.',draw?`${n} ÷ ${per} = □`:`${per} × ${k} = □`,draw?k:n)],pic);
 }

 function verify(R){
  const d=R.i(3,9),k=R.i(9,30),r=R.i(1,d-1),n=k*d+r;
  return ask(`${n} ÷ ${d}의 몫이 ${k}, 나머지가 ${r}인지 확인하려고 해요. 나누기 전의 수를 다시 만드는 식은?`,`${d} × ${k} + ${r}`,[`${d} × ${k} − ${r}`,`${d} + ${k} + ${r}`,`${d} × ${r} + ${k}`].filter((_,i)=>i!==2||k!==r),
   `${d}개씩 ${k}묶음에 남은 ${r}개까지 더하면 처음 수 ${n}이 돼요. 나머지 ${r}도 나누는 수 ${d}보다 작아요.`,
   [S('묶음에 들어간 수를 구해요.',`${d} × ${k} = □`,d*k),S('남은 수를 더해요.',`${d*k} + ${r} = □`,n),P('나누기 전의 수와 같은지 확인해요.','확인하는 식은 □')]);
 }
 function tonnes(R){
  const t=R.i(1,8),kg=R.i(1,9)*100;
  return num(`트럭에 실은 짐의 무게가 ${t} t ${kg} kg이에요. 모두 몇 kg일까요?`,t*1000+kg,[t*100+kg,t*1000,t+kg],
   `1 t은 1000 kg이에요. ${t} t은 ${t*1000} kg이고 ${kg} kg을 더하면 ${t*1000+kg} kg이에요.`,
   [S('큰 단위를 kg으로 바꾸어요.',`${t} t = □ kg`,t*1000),S('무게를 더해요.',`${t*1000} + ${kg} = □`,t*1000+kg)]);
 }
 function survey(R){
  const data=mix(R,['가','나','다'].flatMap((x,i)=>Array(i+2+R.i(0,1)).fill(x))),v=R.p(data),n=data.filter(x=>x===v).length;
  return num(`친구들이 고른 책을 한 명당 한 글자로 기록했어요. 한 명을 ● 한 개로 나타낼 때 ‘${v}’ 줄에 ●를 몇 개 그릴까요?`,n,[n-1,n+1,data.length],
   `‘${v}’가 ${n}번 나왔어요. 한 명에 ● 한 개이므로 ${'●'.repeat(n)}로 나타내요.`,
   [S('모든 기록을 확인해요.','조사에 참여한 사람은 □명',data.length),S('같은 글자끼리 세어 보세요.',`‘${v}’를 고른 사람은 □명`,n),P('한 명에 한 개씩 표시해요.','필요한 그림 수는 □')],
   `<div style="text-align:center;line-height:1.8">${data.slice(0,6).join('　')}<br>${data.slice(6).join('　')}</div>`);
 }
 function compare(q){
  const decimal=q.ch.length===2,large=q.q.includes('큰'),value=x=>x.includes('/')?Number(x.split('/')[0]):Math.round(Number(x)*10);
  q.g3=q.ch.map(v=>S('1은 0.1이 10개이고 1/10은 0.1과 같아요.',`${v}에 들어 있는 0.1의 수는 □개`,value(v)));
  q.g3.push(P('0.1의 개수를 비교해요.',`${decimal?'더':'가장'} ${large?'큰':'작은'} 수는 □`));
  return q;
 }
 function solve(q){
  const steps=q.g3.map(s=>s.pick?{text:s.text,eq:s.eq,choice:q.ch.slice(),ans:q.a}:{...s});
  return {steps,pic:!!q.pic,model:!q.pic&&!!q.m,final:q.a};
 }
 return {parts,carry,estimate,share,compareDiv,divide,remainder,angle,circle,measure,seconds,partition,tenths,graph,verify,tonnes,survey,compare,solve};
})();

