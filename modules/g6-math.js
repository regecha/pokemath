const G6Math=(()=>{
 const {step:S,pick:P,mix}=G1Math;
 const ask=(q,a,wrong,e,g6,pic)=>({q,a,ch:[...new Set([a,...wrong].map(String))].slice(0,4),e,g6,pic});
 const num=(q,a,wrong,e,g6,pic)=>ask(q,a,[...wrong,a+1,a+2,a+3].filter(x=>x>=0),e,g6,pic);
 const pick=(text='조건에 맞는 보기를 골라요.')=>P(text,'답은 □');
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const svg=(h,b)=>`<svg viewBox="0 0 300 ${h}" class="mdl" style="display:block;margin:auto;width:100%;max-width:320px;background:#f7fbff;border-radius:10px" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
 const path=(d,c='#226ab0',w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
 const label=(x,y,t)=>`<text x="${x}" y="${y}" fill="#14365a" font-size="14" text-anchor="middle" font-weight="600">${t}</text>`;
 function strip(d,n,k){
  const w=252/d;
  return svg(90,label(150,17,'전체 1 m')+seq(d,i=>`<rect x="${24+w*i}" y="26" width="${w}" height="26" fill="${i<n?(Math.floor(i/k)%2?'#85d7be':'#8ec9ff'):'#fff'}" stroke="#225888"/>`)+svgFracText(150,76,`한 칸은 1/${d} m`,14,'#14365a',600));
 }
 function bars(R,groups=false){
  const k=R.i(2,3),m=R.i(2,4),n=m*k,d=n+1;
  const a=groups?m:k+'/'+d;
  return ask(groups?`색칠한 리본 ${n}/${d} m를 ${k}/${d} m씩 자르면 몇 도막일까요?`:`색칠한 리본 ${n}/${d} m를 ${m}명이 똑같이 나누면 한 명이 받는 길이는 몇 m일까요?`,
   a,groups?[n,d,m+1]:[m+'/'+d,n+'/'+d,k+'/'+n,'1/'+d],
   groups?`한 도막은 ${k}칸이에요. 색칠한 ${n}칸을 ${k}칸씩 묶으면 ${m}도막이에요.`:`${n}칸을 ${m}명이 나누면 한 명이 ${k}칸씩 받아요. 한 칸의 길이는 그대로 1/${d} m예요.`,
   [S('색칠한 칸을 세어요.','모두 □칸',n),S(groups?'한 도막의 칸 수로 나누어요.':'사람 수로 나누어요.',`${n} ÷ ${groups?k:m} = □`,groups?m:k),...groups?[]:[pick('한 칸의 길이에 받은 칸 수를 곱해요.')]],strip(d,n,k));
 }
 function net(R){
  const n=R.i(3,6),a=n+2;
  return num(`${['삼','사','오','육'][n-3]}각기둥의 전개도에 있는 두 밑면 중 한 면이 지워졌어요. 남아 있는 면은 몇 개일까요?`,a-1,[n,a,2*n],
   `옆면 ${n}개와 밑면 1개가 남아요.`,[S('밑면의 변마다 옆면이 하나씩 있어요.','옆면은 □개',n),S('남은 밑면도 세어요.',`${n} + 1 = □`,n+1)]);
 }
 function point(R){
  const n=R.i(2,8),k=R.i(11,19),x=n*k/10;
  return num(`${x} ÷ ${n}의 몫을 ${k}${'13678'.includes(k%10)?'이':''}라고 썼어요. 곱셈으로 확인하고 바른 몫을 소수로 쓰세요.`,k/10,[k,k/100,n*k],
   `${k} × ${n} = ${n*k}이므로 처음 수의 10배가 돼요. 몫도 그에 맞게 10으로 나누어요.`,
   [S('쓴 몫에 나누는 수를 곱해요.',`${k} × ${n} = □`,n*k),S('처음 수의 몇 배인가요?',`${n*k} ÷ ${x} = □`,10),S('쓴 몫을 고쳐요.',`${k} ÷ 10 = □`,k/10)]);
 }
 function rate(R){
  const n=R.i(2,5),m=R.i(2,5),a=n*m,flip=R.i(0,1),base=flip?n:a,v=flip?a:n;
  return ask(`빨간 구슬 ${a}개와 흰 구슬 ${n}개가 있어요. ${flip?'흰 구슬 수에 대한 빨간':'빨간 구슬 수에 대한 흰'} 구슬 수의 비율은 얼마일까요?`,flip?m:'1/'+m,[flip?'1/'+m:m,'1/'+(m+1),m+'/'+(m+1)],
   `‘${flip?'흰':'빨간'} 구슬 수에 대한’이라고 했으므로 기준량은 ${base}예요. 비교하는 양 ${v}을 ${base}로 나누어요.`,
   [S('기준이 되는 구슬을 찾아요.','기준량은 □개',base),S('비교할 구슬을 찾아요.','비교하는 양은 □개',v),pick(`${v} ÷ ${base}의 값을 골라요.`)]);
 }
 function survey(R){
  const t=R.p(['운동','과일','놀이','계절']);
  return ask(`우리 반이 가장 좋아하는 ${t}별 학생 수를 원그래프로 그리려고 해요. 한 명이 한 항목에만 들어가도록 하려면 어떻게 조사해야 할까요?`,'모두에게 하나씩만 고르게 해요.',
   ['좋아하는 것을 모두 고르게 해요.','친한 친구에게만 물어봐요.','두 가지씩 고르게 해요.'],
   '한 명이 여러 번 집계되거나 빠지면 전체 학생 수와 응답 수가 달라질 수 있어요.',
   [S('한 명이 몇 항목에 들어가야 할까요?','한 명당 □개',1),pick('반 전체의 응답을 빠짐없이 모아요.')]);
 }
 function layers(R){
  const a=R.i(3,7),b=R.i(2,5),h=R.i(2,5),v=a*b*h;
  return num(`1 cm³짜리 쌓기나무를 가로 ${a}개, 세로 ${b}개씩 빈틈없이 쌓은 직육면체의 부피가 ${v} cm³예요. 몇 층으로 쌓았을까요?`,h,[a*b,a+b,v],
   `한 층의 부피가 ${a*b} cm³이므로 ${v} ÷ ${a*b} = ${h}층이에요.`,[S('한 층의 개수를 구해요.',`${a} × ${b} = □`,a*b),S('전체 개수를 한 층의 개수로 나누어요.',`${v} ÷ ${a*b} = □`,h)]);
 }
 function left(R){
  const d=R.i(3,9),m=R.i(2,8),r=R.i(1,d-1),a=(m*d+r)/10;
  return num(`주스 ${a} L를 한 병에 ${d/10} L씩 가득 담았어요. 한 병을 더 채우려면 주스가 몇 L 더 필요할까요?`,(d-r)/10,[r/10,d/10,d-r,m],
   `${m}병을 채우면 ${r/10} L가 남아요. 한 병의 양에서 남은 양을 빼요.`,
   [S('0.1 L를 단위로 세어 가득 찬 병 수를 찾아요.',`${m*d+r} ÷ ${d}의 자연수 몫은 □`,m),S('남은 양을 구해요.',`${a} − ${m*d/10} = □`,r/10),S('한 병에 더 필요한 양이에요.',`${d/10} − ${r/10} = □`,(d-r)/10)]);
 }
 function view(R,side){
  const a=R.i(2,4),b=a===4?2:a+1,c=R.i(1,3),g=[[a,1,c],[1,b,1]],h=Math.max(a,c),right=b+', '+h,front=[a,b,c].join(', ');
  const pic=svg(128,label(83,16,'위에서 본 모양')+seq(6,i=>{const x=32+34*(i%3),y=24+34*Math.floor(i/3);return `<rect x="${x}" y="${y}" width="34" height="34" fill="white" stroke="#226ab0"/>`+label(x+17,y+22,g[Math.floor(i/3)][i%3])})+label(83,114,'앞')+label(206,63,'← 오른쪽에서 봄'));
  if(side)return ask('각 칸의 수는 쌓은 층수예요. 오른쪽에서 볼 때 앞쪽부터 뒤쪽 순서로 보이는 두 기둥의 높이는 몇 층씩일까요?',right,[h+', '+b,'1, 1',b+', 1', '1, '+h],
   `각 줄에서 가장 높은 기둥이 보여요. 앞줄은 ${b}층, 뒷줄은 ${h}층이에요.`,[S('아래 줄이 앞줄이에요.','앞줄 최고 □층',b),S('윗줄이 뒷줄이에요.','뒷줄 최고 □층',h),pick('앞줄부터 차례로 읽어요.')],pic);
  const f=R.i(0,1);
  return ask(`각 칸의 수는 쌓은 층수예요. 왼쪽부터 높이가 ${f?front:right}층인 모양은 어느 쪽에서 보았을까요?`,f?'앞에서':'오른쪽에서',['앞에서','오른쪽에서','위에서'],
   '앞에서는 세 열이, 오른쪽에서는 두 줄이 보여요. 같은 방향으로 겹치는 기둥 중 가장 높은 것까지 보여요.',
   [S('앞에서 볼 때 가로로 몇 칸인가요?','앞에서 □칸',3),S('오른쪽에서 볼 때 가로로 몇 칸인가요?','오른쪽에서 □칸',2),pick('주어진 높이의 개수와 비교해요.')],pic);
 }
 function distribute(R){
  const a=R.i(2,4),b=a+1,m=R.i(3,9),n=(a+b)*m;
  return num(`딸기 ${n}개를 두 모둠에 ${a} : ${b}로 나누려고 해요. 두 모둠이 받을 딸기 수의 차는 몇 개일까요?`,m,[a,b,a+b,a*b],
   `두 모둠의 몫 수를 합하면 ${a+b}예요. ${n} ÷ ${a+b} = ${m}이므로 각각 ${a*m}개, ${b*m}개를 받아요. 차는 ${m}개예요.`,
   [S('두 모둠이 받을 몫 수를 더해요.',`${a} + ${b} = □`,a+b),S('전체를 같은 크기의 몫으로 나누어요. 두 모둠의 차는 한 몫이에요.',`${n} ÷ ${a+b} = □`,m)]);
 }
 function circle(R){
  const r=R.i(2,9),d=2*r;
  return ask(`지름이 ${d} cm인 원의 넓이를 ${d} × ${d} × 3.14로 구했어요. 바르게 고친 식은 무엇일까요? (원주율: 3.14)`,`${r} × ${r} × 3.14`,[`${d} × 3.14`,`${r} × 3.14`,`${r} × ${d} × 3.14`],
   `지름 대신 반지름을 두 번 곱해요. 넓이는 ${r} × ${r} × 3.14 = ${314*r*r/100} cm²예요.`,[S('지름의 절반을 구해요.',`${d} ÷ 2 = □`,r),pick('반지름을 두 번 곱한 뒤 원주율을 곱해요.')]);
 }
 function spin(R){
  const a=R.i(2,5),b=R.i(6,10),h=R.i(0,1)?a:b,r=a+b-h;
  return num(`가로 ${a} cm, 세로 ${b} cm인 직사각형을 길이가 ${h} cm인 한 변을 기준으로 한 바퀴 돌렸어요. 생긴 원기둥의 밑면의 지름은 몇 cm일까요?`,2*r,[h,r,2*h,h+r],
   `기준으로 삼은 변은 원기둥의 높이가 되고, 이웃한 변의 길이 ${r} cm는 밑면의 반지름이 돼요. 지름은 그 2배예요.`,
   [S('기준으로 삼은 변에서 맞은편 변까지의 거리를 찾아요.','반지름은 □ cm',r),S('지름으로 바꾸어요.',`${r} × 2 = □`,2*r)]);
 }
 function pie(R,survey){
  const total=R.p([20,40,60]),p=R.i(2,17)*5,n=p*total/100,k=p/5;
  const pt=(i,r)=>[100+r*Math.sin(i*Math.PI/10),92-r*Math.cos(i*Math.PI/10)].join(' ');
  const pic=svg(184,'<circle cx="100" cy="92" r="72" fill="#fff" stroke="#195483"/>'+
   (survey?'':`<path d="M100 92 L100 20 A72 72 0 ${k>10?1:0} 1 ${pt(k,72)}Z" fill="#92d5fa" stroke="#195483"/>`)+
   seq(20,i=>path(`M${pt(i,72)} L${pt(i,i%5?65:58)}`))+label(100,15,'0')+label(234,78,'시계 방향 ↻')+label(234,103,'한 칸은 5%'));
  if(!survey)return num('원그래프에서 색칠한 부분은 전체의 몇 %일까요?',p,[k,100-p,p+5,p-5],`전체 20칸 중 ${k}칸이므로 ${k} × 5 = ${p}(%)예요.`,
   [S('0에서 시계 방향으로 색칠한 칸을 세어요.','색칠한 부분은 □칸',k),S('한 칸은 5%예요.',`${k} × 5 = □`,p)],pic);
  return num(`${total}명 중 ${n}명이 축구를 골랐어요. 원그래프에 축구를 나타내려면 0에서 시계 방향으로 몇 칸을 칠해야 할까요?`,k,[p,20-k,n,k+1],
   `전체에 대한 비율은 ${n} ÷ ${total} × 100 = ${p}(%)예요. 5%씩 ${k}칸을 칠해요.`,
   [S('전체에 대한 백분율을 구해요.',`${n} ÷ ${total} × 100 = □`,p),S('한 칸의 비율로 나누어요.',`${p} ÷ 5 = □`,k)],pic);
 }
 function bounds(R){
  const r=R.i(3,10),a=2*r*r,b=4*r*r;
  const pic=svg(166,'<rect x="80" y="12" width="140" height="140" fill="white" stroke="#154d83"/><circle cx="150" cy="82" r="70" fill="#beecff" stroke="#154d83"/><path d="M150 12L220 82L150 152L80 82Z" fill="#ffe296" stroke="#154d83"/>');
  return ask(`작은 정사각형의 두 대각선과 큰 정사각형의 한 변은 모두 ${2*r} cm예요. 원의 넓이는 어느 범위에 있을까요? (단위 cm²)`,`${a}보다 크고 ${b}보다 작아요.`,[`${a}보다 작아요.`,`${b}보다 커요.`,`${a}와 같아요.`],
   '원은 작은 정사각형 전체를 포함하고 큰 정사각형 안에 들어가요.',
   [S('큰 정사각형의 넓이를 구해요.',`${2*r} × ${2*r} = □`,b),S('작은 정사각형의 넓이는 두 대각선의 길이의 곱의 절반이에요.',`${b} ÷ 2 = □`,a),pick('두 정사각형과 원의 넓이를 비교해요.')],pic);
 }
 function grid(R){
  const r=R.i(3,6),w=Math.floor(72/r),l=150-w*r,t=80-w*r;
  let full=0,edge=0;
  const cells=['',''];
  seq(4*r*r,i=>{
   const x=i%(2*r),y=Math.floor(i/(2*r)),a=Math.abs(x+.5-r)-.5,b=Math.abs(y+.5-r)-.5;
   let type;
   if((a+1)**2+(b+1)**2<=r*r){full++;type=0}
   else if(a*a+b*b<r*r){edge++;type=1}
   if(type!=null)cells[type]+=`M${l+x*w} ${t+y*w}h${w}v${w}h-${w}Z`;
   return '';
  });
  const lines=seq(2*r+1,i=>`M${l+i*w} ${t}v${2*r*w}M${l} ${t+i*w}h${2*r*w}`);
  const pic=svg(182,`<path fill="#80c9ff" d="${cells[0]}"/><path fill="#ffe2a2" d="${cells[1]}"/>`+
   path(lines,'#607d99',.7)+`<circle cx="150" cy="80" r="${w*r}" fill="none" stroke="#134c79" stroke-width="2"/>`+label(150,174,`파란색 ${full}칸 · 노란색 ${edge}칸`));
  return num('모눈 한 칸은 1 cm²예요. 원 안의 파란 칸은 한 칸씩, 원에 걸친 노란 칸은 반 칸씩 세면 원의 넓이는 약 몇 cm²일까요?',full+edge/2,[full,full+edge,edge/2],
   `노란 칸 ${edge}개를 ${edge/2}칸으로 어림해요. 파란 칸과 합하면 약 ${full+edge/2} cm²예요.`,
   [S('걸친 칸을 반씩 세어요.',`${edge} ÷ 2 = □`,edge/2),S('파란 칸을 더해요.',`${full} + ${edge/2} = □`,full+edge/2)],pic);
 }
 function times(R){
  const b=R.p([5,7,11]),c=R.i(2,b-1),a=R.i(1,c-1),g=gcd(a,c),ans=a/g+'/'+(c/g);
  return ask(`빨간 리본은 ${a}/${b} m, 파란 리본은 ${c}/${b} m예요. 빨간 리본의 길이는 파란 리본 길이의 몇 배일까요?`,ans,[c+'/'+a,a+'/'+b,c+'/'+b,'1'],
   `1/${b} m가 각각 ${a}칸, ${c}칸이므로 ${a} ÷ ${c} = ${ans}(배)예요.`,[S('빨간 리본은 몇 칸인가요?',`${a}/${b} = □ × 1/${b}`,a),S('파란 리본은 몇 칸인가요?',`${c}/${b} = □ × 1/${b}`,c),pick('빨간 리본의 칸 수를 파란 리본의 칸 수로 나누어요.')]);
 }
 function prepare(q,k){
  const id=k.id;
  if(k.u===1)q.ch=q.ch.filter(x=>x===q.a||!G5Math.equivalent(x,q.a));
  if(q.g6)return;
  const nums=t=>(t.replaceAll(',','').match(/\d+(?:\.\d+)?/g)||[]).map(Number);
  const [x,y,z,w]=nums(q.q),a=nums(q.a)[0];
  if(id==='es:6수01-11-04'){
   q.q=`${x}/${y} m는 1/${w} m의 몇 배일까요?`;
   q.e=`1 m는 1/${w} m의 ${w}배예요. 따라서 ${x}/${y} × ${w} = ${q.a}(배)예요.`;
   q.g6=[S('1 m에 단위 길이가 몇 번 들어가나요?',`1 ÷ 1/${w} = □`,w),S('분자에 그 수를 곱해요.',`${x} × ${w} = □`,x*w),pick('앞에서 구한 분자와 원래 분모로 분수를 만들고, 같은 크기의 보기를 찾아요.')];
  }
  if(id==='11s')q.g6=[S('한 모서리가 1 m인 정육면체를 생각해요.','1 m = □ cm',100),S('한 층의 개수를 구해요.','100 × 100 = □',10000),S('100층의 부피를 구해요.','10000 × 100 = □',1000000),pick('1 m³와 같은 부피를 이용해 단위를 바꾸어요.')];
  if(id==='25m'){
   const f=Math.round(x/w);
   q.g6=[S('나누어지는 수가 어떻게 바뀌었나요?',`${x} ÷ □ = ${w}`,f),S('몫도 똑같이 바뀌어요.',`${z} ÷ ${f} = □`,a)];
  }
  if(id==='25r'||id==='25o'){
   const f=10**((q.a.split('.')[1]||'').length),n=Math.round(x*f);
   q.g6=[S('작은 단위가 몇 개인지 구해요.',`${x} × ${f} = □`,n),S('똑같이 나누어요.',`${n} ÷ ${y} = □`,n/y),S('처음 단위로 바꾸어요.',`${n/y} ÷ ${f} = □`,a)];
  }
  if(id==='25p'||id==='26p')q.g6=[q.q.startsWith('□')?S('몫에 나누는 수를 곱해요.',`${y} × ${x} = □`,a):S('나누어지는 수를 몫으로 나누어요.',`${x} ÷ ${y} = □`,a)];
  if(id==='25p'&&!q.q.startsWith('□')){
   const m=Math.round(x*10),n=Math.round(y*10);
   q.g6=[S('0.1이 몇 개인지 세어요.',`${x} × 10 = □`,m),S('몫도 0.1을 단위로 나타내요.',`${y} × 10 = □`,n),S('몇 묶음인지 구해요.',`${m} ÷ ${n} = □`,a)];
  }
  if(id==='12h'||id==='16f'){
   const d=Math.round(a/3.14);
   q.g6=q.q.startsWith('원주가')?[S('원주를 원주율로 나누어요.',`${x} ÷ 3.14 = □`,a)]:
    [...(q.q.startsWith('반지름')||q.e.startsWith('지름은')?[S('반지름을 두 배 해요.',`${d/2} × 2 = □`,d)]:[]),S('지름에 원주율을 곱해요.',`${d} × 3.14 = □`,a)];
  }
  if(id==='12i')q.g6=[S('반지름끼리 곱해요.',`${x} × ${x} = □`,x*x),S('원주율을 곱해요.',`${x*x} × 3.14 = □`,a)];
  if(id==='6y208'){
   q.q=`원주를 약 ${x} cm, 지름을 ${y} cm로 측정했어요. 이 자료로 구한 원주율의 어림값은 얼마일까요?`;
   q.g6=[S('원주를 지름으로 나누어요.',`${x} ÷ ${y} = □`,a)];
  }
 }
 return {bars,net,point,rate,survey,layers,left,view,distribute,circle,spin,pie,bounds,grid,times,prepare};
})();
