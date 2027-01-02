// 4학년. 한 생성값에서 문제, 시각 자료, 선택지와 단계별 풀이를 만든다.
const G4Math=(()=>{
 const {step:S,pick:P,mix}=G1Math;
 const ask=(q,a,others,e,g4,pic)=>({q,a,ch:[...new Set([a,...others].map(String))].slice(0,4),e,g4,pic});
 const num=(q,a,others,e,steps,pic)=>ask(q,a,[...others,a+1,a+2,a+3].filter(x=>x>=0),e,steps,pic);
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const svg=(h,b)=>`<svg viewBox="0 0 300 ${h}" class="mdl" style="display:block;margin:auto;width:100%;max-width:310px;background:#f6faff;border-radius:10px" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
 const path=(d,c='#3375ac',w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
 const dot=(x,y,c='#da5629')=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`;
 const text=(x,y,v)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#173653" font-size="13" font-weight="600">${v}</text>`;
 const table=(a,b)=>'<table class="ptab">'+[a,b].map(row=>'<tr>'+row.map((x,i)=>i?'<td>'+x+'</td>':'<th>'+x+'</th>').join('')+'</tr>').join('')+'</table>';
 const last=(t='알맞은 보기를 골라요.')=>P(t,'답은 □');
 function big(R){
  const a=R.i(1300,7800),b=a+R.i(1,9),v=R.i(1,8)*1000;
  const low=a*10000+v+700,high=b*10000+v,flip=R.r()<.5,first=flip?b:a,second=flip?a:b;
  return ask('두 도서관에서 지난해에 빌려준 책의 수예요. 더 많이 빌려준 도서관과 그 까닭을 고르세요.',
    (flip?'가':'나')+'의 만 단위 수가 더 커요',['가의 만 단위 수가 더 커요','나의 만 단위 수가 더 커요','두 도서관의 대출 권수가 같아요'],
    `네 자리씩 끊으면 가는 ${nf(first)}만 ${nf(flip?v:v+700)}, 나는 ${nf(second)}만 ${nf(flip?v+700:v)}이에요. 먼저 만 단위의 수를 비교해요.`,
    [S('오른쪽에서 네 자리씩 끊어요.','가에서 1만이 □개',first),S('나도 같은 방법으로 읽어요.','나에서 1만이 □개',second),last('큰 단위부터 비교해요.')],
    table(['도서관','가','나'],['권수',nf(flip?high:low),nf(flip?low:high)]));
 }
 function skip(R){
  const unit=R.p([1,10,100]),start=R.i(2,80)*unit,values=[0,1,2,3].map(i=>(start+i*unit)*10000);
  return ask(`${nf(values[0])}에서 ${nf(unit*10000)}씩 3번 뛰어 세면 얼마일까요?`,nf(values[3]),values.slice(0,3).map(nf),
   values.map(nf).join(' → '),[S('만 단위로 바꾸어요.',`${nf(unit*10000)}은 □만`,unit),S('세 번 늘어난 양을 구해요.',`${unit} × 3 = □`,3*unit),S('처음 수와 더해요.',`${start} + ${3*unit} = □`,start+3*unit),last('만 단위의 수를 숫자로 나타내요.')]);
 }
 function cards(R){
  const [a,b,c,d,e]=mix(R,[2,3,4,5,6,7,8,9]).slice(0,5);
  const m=100*a+10*b+c,n=10*d+e,x=100*a+10*d+c,y=10*b+e;
  const u=m*n,v=x*y;if(u===v)return null;
  return ask(`숫자 카드 ${[a,b,c,d,e].join(', ')}로 만든 두 곱 ${m} × ${n}과 ${x} × ${y} 중 더 큰 값은 얼마일까요?`,nf(Math.max(u,v)),[nf(Math.min(u,v)),nf(u+10),nf(v+100)],
   `${m} × ${n} = ${nf(u)}, ${x} × ${y} = ${nf(v)}. 두 곱의 높은 자리부터 비교해요.`,
   [S('십의 자리와 일의 자리로 나누어 곱해요.',`${m} × ${n} = □`,u),S('두 번째 곱도 구해요.',`${x} × ${y} = □`,v),last('두 곱을 비교해요.')]);
 }
 function estimate(R){
  const d=R.i(12,39),q=R.i(3,Math.min(24,Math.floor(970/d))),n=d*q+R.p([-3,-2,-1,1,2,3]);
  return num(`${n} ÷ ${d}에서 ${n} 대신 가까운 수를 써서 어림하려고 해요. ${d}로 나누어떨어지는 수 중 ${n}에 가장 가까운 수를 쓰면 몫은 약 얼마일까요?`,q,[q-1,q+1,q+2],
   `${d} × ${q} = ${q*d}이고 ${n}과의 차는 ${Math.abs(n-q*d)}예요. ${q*d} ÷ ${d} = ${q}이므로 약 ${q}이에요.`,
   [S('나누는 수에 1, 2, 3, …을 곱해 보세요.',`${d}로 나누어떨어지는 수 중 ${n}과 가장 가까운 수는 □`,q*d),S('바꾼 수로 계산해요.',`${q*d} ÷ ${d} = □`,q)]);
 }
 function angle(R){
  const v=R.p([30,45,60,90,120,135,150]),r=v*Math.PI/180;
  // 재는 각은 분홍 부채꼴과 물음표로 (90°여도 직각 표시를 하지 않아요)
  const at=(t,l)=>(150+l*Math.cos(t)).toFixed(1)+' '+(108-l*Math.sin(t)).toFixed(1),k=Math.max(39,11/Math.sin(r/2)),sec=`M${at(0,26)}A26 26 0 0 0 ${at(r,26)}`;
  const pic=svg(130,`<path d="M150 108L${sec.slice(1)}Z" fill="#fbcfdf"/>`+path(`M248 108H150l${(95*Math.cos(r)).toFixed(1)} ${(-95*Math.sin(r)).toFixed(1)}`,'#235aa2',3)+path(sec,'#d6336c',2.4)+dot(150,108)+`<text x="${(150+k*Math.cos(r/2)).toFixed(1)}" y="${(113-k*Math.sin(r/2)).toFixed(1)}" text-anchor="middle" fill="#b0204c" font-size="16" font-weight="800">?</text>`);
  const ref=v===90?'직각과 같아요':v<90?'직각보다 작아요':'직각보다 커요';
  return ask('그림의 각을 직각과 비교해 보세요. 보기에 있는 각도 중 가장 가까운 것은?',v+'°',v<90?['90°','135°','170°']:v===90?['30°','45°','150°']:['30°','60°','90°'],
   `이 각은 ${ref}. 직각은 90°이므로 보기에서 ${v}°를 골라요.`,
   [S('직각을 기준으로 삼아요.','직각은 □°',90),last('직각보다 더 벌어졌는지 살펴보세요.')],pic);
 }
 function point(R,mode){
  const dx=R.p([-1,1])*R.i(2,4),dy=mode===2?R.p([-1,1])*R.i(2,3):0;
  const vert=mode!==2&&R.r()<.5,h=vert?0:dx,v=vert?dx:dy;
  const x=h>0?1:h<0?5:3,y=v>0?1:v<0?5:3,scale=mode===1?R.i(2,4):1;
  const dir=(a,b)=>a?(a>0?'오른쪽':'왼쪽'):(b>0?'아래쪽':'위쪽'),unit=mode===1?' cm':'칸';
  const move=(a,b)=>dir(a,b)+'으로 '+Math.abs(a||b)*scale+unit;
  const route=(a,b)=>mode===2?move(a,0)+', '+move(0,b):move(a,b);
  const grid=seq(7,i=>`M${60+i*30} 20v180M60 ${20+i*30}h180`);
  const mark=(a,b,l,c)=>dot(60+a*30,20+b*30,c)+text(60+a*30,10+b*30,l);
  const pic=svg(218,path(grid,'#aec5d9',1)+mark(x,y,'출발','#125cc4')+mark(x+h,y+v,'도착','#cc461d'));
  const steps=[S('점을 세지 말고 두 점 사이의 칸을 세어요.',mode===2?'가로로 □칸':'이동한 거리는 □칸',Math.abs(dx))];
  if(mode===1)steps.push(S('한 칸의 길이를 곱해요.',`${Math.abs(dx)} × ${scale} = □`,Math.abs(dx)*scale));
  if(mode===2)steps.push(S('가로로 이동한 자리에서 위아래를 살펴요.','세로로 □칸',Math.abs(v)));
  steps.push(last('출발점에서 도착점 쪽으로 읽어요.'));
  return ask((mode===1?`한 칸은 ${scale} cm예요. `:'')+'출발점에서 도착점까지 '+(mode===2?'가로로 먼저, 다음에 세로로 ':'')+'어떻게 움직일까요?',route(h,v),
   mode===2?[route(-h,v),route(h,-v),route(-h,-v)]:[route(-h,-v),route(v,h),route(h*2,v*2)],
   `출발점에서 ${route(h,v)} 이동하면 도착점이에요.`,steps,pic);
 }
 function equality(R,mode){
  const a=R.i(32,48),b=R.i(14,30),d=R.i(1,5),minus=mode===1,op=minus?'−':'+';
  const y=minus?b+d:b-d,n=minus?a-b:a+b,x=a+d;
  const left=`${a} ${op} ${b}`,right=`${x} ${op} ${y}`;
  const rule=minus?`두 수를 똑같이 ${d}씩 늘리면 차는 같아요.`:`한 수를 ${d}만큼 늘리고 다른 수를 ${d}만큼 줄이면 합은 같아요.`;
  const steps=[S('먼저 첫 번째 수가 얼마나 늘었는지 봐요.',`${x} − ${a} = □`,d),S(rule,`${b} ${minus?'+':'−'} ${d} = □`,y)];
  const why=rule+` 계산해 보면 ${left} = ${n}, ${right} = ${n}이에요.`;
  if(mode===2){
   const same=R.r()<.5,t=same?y:b+d;
   return ask(`${left} = ${x} + ${t}은 옳은 식일까요? 두 수가 어떻게 바뀌었는지 살펴보세요.`,same?'맞아요':'아니에요',['맞아요','아니에요'],why+(same?'':` 오른쪽의 실제 합은 ${x+t}이므로 달라요.`),[...steps,last('둘째 수가 예상한 값과 같은지 확인해요.')]);
  }
  if(mode===0)return ask(`${left}와 값이 같은 식을 고르세요.`,right,[`${x} + ${b}`,`${x} + ${b+d}`,`${a-d} + ${b}`],why,[...steps,last()]);
  return num(`${left} = ${x} − □에서 양쪽의 값이 같도록 □에 알맞은 수를 넣으세요.`,y,[b,b-d,y+1],why,steps);
 }
 function pattern(R,m){
  const shape=m>=2,d=shape?R.p([2,3]):R.i(2,8),a=shape?d+1:R.i(6,20),v=[a,a+d,a+2*d,a+3*d];
  const panel=(cnt,x)=>d===2?path(seq(cnt,i=>i%2===0?`M${x+12*i} 42l12 -21l12 21Z`:`M${x+12*i} 21l12 21l12 -21Z`),'#9e531f',3):path(seq(cnt,i=>`M${x+18*i} 22h18v18h-18z`),'#9e531f',3);
  const pic=shape?svg(68,seq(3,i=>panel(i+1,18+i*98)+text(36+98*i,60,(i+1)+'번째'))):undefined;
  const lead=shape?'그림처럼 성냥개비를 놓았어요. ':'';const q=lead+v.slice(0,3).join(', ')+', … 에서 매번 같은 수만큼 늘어요. ';
  const steps=[S('앞의 두 수를 비교해요.',`${v[1]} − ${a} = □`,d),S('다음 두 수도 확인해요.',`${v[2]} − ${v[1]} = □`,d)];
  const why=`${d}씩 늘어나요. 따라서 ${v[2]} + ${d} = ${v[3]}이에요.`;
  if(m%2===0)return ask(q+'네 번째 수를 구하는 식은?',`${v[2]} + ${d}`,[`${v[2]} − ${d}`,`${v[2]} + ${d+1}`,`${v[2]} × ${d}`],why,[...steps,last('세 번째 수에서 한 번 더 늘려요.')],pic);
  return num(q+'네 번째 수는 얼마일까요?',v[3],[v[2],v[3]-1,v[3]+d],why,[...steps,S('같은 규칙을 이어 가요.',`${v[2]} + ${d} = □`,v[3])],pic);
 }
 function calc(R,m){
  const mul=m===1,div=m===2,a=div?R.i(12,19):R.i(11,21),b=R.i(3,7);
  const op=mul?'×':div?'÷':R.p(['+','−']);
  const rows=[0,1,2,3].map(i=>{
   const x=div?a*(b+i):a+i,y=div?a:b;
   return [x,y,mul?x*y:div?b+i:op==='+'?x+y:x-y];
  });
  const [x,y,z]=rows[3],d=z-rows[2][2];
  return num('계산 결과가 같은 수만큼 늘어요. □에 알맞은 수는?',z,[z-d,z+d,z-1],
   `계산 결과가 ${d}씩 늘어요. 직접 계산해도 ${x} ${op} ${y} = ${z}이에요.`,
   [S('결과가 얼마나 늘었는지 알아봐요.',`${rows[1][2]} − ${rows[0][2]} = □`,d),S('마지막 결과를 예상해요.',`${rows[2][2]} + ${d} = □`,z)],
   '<div style="text-align:center">'+rows.map(([x,y,z],i)=>`${x} ${op} ${y} = ${i===3?'□':z}`).join('<br>')+'</div>');
 }

 // 그래프의 높이는 눈금 칸 수로 저장한다. 다른 축척을 비교할 때만 기준값을 바꾼다.
 function plot(labels,cells,step,line,unit,base=0,alt=null){
  const x=i=>70+61*i,y=c=>158-16*c;
  const series=(arr,color)=>path('M'+arr.map((v,i)=>x(i)+' '+y(v)).join('L'),color,3)+arr.map((v,i)=>dot(x(i),y(v),color)).join('');
  return svg(188,text(31,16,'('+unit+')')+seq(9,i=>path(`M42 ${y(i)}H281`,'#cedce9',1)+text(23,y(i)+4,base+i*step))+
   (line?series(cells,'#1963b4')+(alt?series(alt,'#d55225'):''):cells.map((v,i)=>`<rect x="${x(i)-16}" y="${y(v)}" width="32" height="${16*v}" rx="2" fill="#3584bf"/>`).join(''))+
   labels.map((v,i)=>text(x(i),180,v)).join(''));
 }
 function chart(R,k){
  const line=k>=219,labels=line?['3월','4월','5월','6월']:['사과','귤','딸기','포도'];
  const unit=line?'℃':'명',un=line?' ℃':'명',step=R.p(line?[2,3]:[1,2,3]);
  const c=mix(R,[2,3,4,5,6,7,8]).slice(0,4),v=c.map(x=>x*step),t=R.i(0,3);
  const hi=Math.max(...v),lo=Math.min(...v),idx=v.indexOf(hi);
  const pic=plot(labels,c,step,line,unit);
  const tab=table([line?'월':'과일',...labels],[unit,...v]);
  const intro=line?'월별 낮 기온을 나타냈어요. ':'좋아하는 과일을 조사했어요. ';
  const read=i=>S('가로에서 항목을 먼저 찾아요.',`${labels[i]}의 ${line?'점':'막대 끝'}은 0에서 □칸`,c[i]);
  if(k===13||k===219)return num(intro+(line?labels[t]+'의 기온은 몇 ℃일까요?':labels[t]+' 항목은 몇 명일까요?'),v[t],[v[t]-step,v[t]+step,v[t]*2],
   `눈금 한 칸은 ${step}${un}이고 ${c[t]}칸이므로 ${v[t]}${un}예요.`,[S('0에서 바로 위의 눈금을 읽어요.',`한 칸은 □${un}`,step),read(t),S('한 칸의 값에 칸 수를 곱해요.',`${step} × ${c[t]} = □`,v[t])],pic);
  if(k===14)return ask(intro+'막대그래프로 나타내면 가장 긴 막대는 어느 항목일까요?',labels[idx],labels,`${labels[idx]} 항목이 ${hi}명으로 가장 많아요.`,[S('표에서 가장 큰 수를 찾아요.','가장 많은 인원은 □명',hi),last('인원이 많을수록 막대가 길어요.')],tab);
  if(k===16)return num(intro+'가장 많은 항목과 가장 적은 항목의 차는 몇 명일까요?',hi-lo,[hi,lo,hi+lo],
   `${labels[idx]} ${hi}명과 ${labels[v.indexOf(lo)]} ${lo}명의 차는 ${hi-lo}명이에요.`,[S('가장 긴 막대를 읽어요.','가장 많은 인원은 □명',hi),S('가장 짧은 막대를 읽어요.','가장 적은 인원은 □명',lo),S('두 수의 차를 구해요.',`${hi} − ${lo} = □`,hi-lo)],pic);
  if(k===17||k===224){
   const a=R.i(2,4),b=R.i(5,8);
   const f=k===17?plot(['1반','2반'],[a,b],step,false,'명'):plot(labels,[1,2,3,a],step,true,'cm',0,[2,3,4,b]);
   return num(k===17?'두 반에서 줄넘기를 고른 학생 수예요. 2반은 1반보다 몇 명 더 많을까요?':'두 식물의 키예요. 6월에 더 큰 식물과 더 작은 식물의 키 차이는 몇 cm일까요?',(b-a)*step,[a*step,b*step,(a+b)*step],
    `같은 눈금으로 두 값을 읽은 뒤 ${b*step}에서 ${a*step}을 빼요.`,
    [S('더 큰 값을 읽어요.','큰 값은 □',b*step),S('더 작은 값을 읽어요.','작은 값은 □',a*step),S('차를 구해요.',`${b*step} − ${a*step} = □`,(b-a)*step)],f);
  }
  if(k===221||k===228){
   const a=R.i(1,3),b=R.i(1,2),cells=[a,a+b,a+2*b,a+3*b];if(cells[3]>8)return null;
   const arr=cells.map(x=>x*step);
   return num(k===221?'한 식물의 키를 매달 조사했어요. 매달 몇 cm씩 자랐나요?':'식물의 키가 매달 똑같이 늘었어요. 4월에 기록을 빠뜨렸다면 4월의 키는 몇 cm였을까요?',
    k===221?b*step:arr[1],[arr[0],arr[2],arr[3],b*step],
    `5월에서 6월까지 ${arr[3]} − ${arr[2]} = ${b*step} (cm)만큼 자랐어요. 4월에도 3월보다 ${b*step} cm 더 컸어요.`,
    [S('5월과 6월의 차를 구해요.',`${arr[3]} − ${arr[2]} = □`,b*step),k===221?S('다른 달도 확인해요.',`${arr[2]} − ${arr[1]} = □`,b*step):S('3월의 키에 한 달 동안 자란 키를 더해요.',`${arr[0]} + ${b*step} = □`,arr[1])],
    k===221?plot(labels,cells,step,true,'cm'):table(['월',...labels],['키(cm)',arr[0],'?',arr[2],arr[3]]));
  }
  if(k===223){
   const delta=mix(R,[1,2,3]),a=R.i(1,2),arr=[a,a+delta[0],a+delta[0]+delta[1],a+6],names=delta.map((_,i)=>labels[i]+'→'+labels[i+1]);
   return ask(intro+'전달보다 기온이 가장 많이 오른 때는 언제일까요?',names[delta.indexOf(3)],names,
    `차례대로 ${delta.map(d=>d*step).join(' ℃, ')} ℃ 올랐어요. 가장 큰 차는 ${3*step} ℃예요.`,
    [...delta.map((d,i)=>S(names[i]+'의 기온 차를 구해요.',`${arr[i+1]*step} − ${arr[i]*step} = □`,d*step)),last('가장 큰 차가 난 때를 골라요.')],plot(labels,arr,step,true,'℃'));
  }
  return num(intro+`눈금 한 칸이 ${step}${un}일 때 ${labels[t]}의 ${line?'점':'막대 끝'}은 0에서 몇 칸 위에 표시할까요?`,c[t],[c[t]-1,c[t]+1,v[t]],
   `${v[t]}${un}${line?'를':'을'} 한 칸의 값으로 나누면 ${c[t]}칸이에요.`,[S('해당 항목의 값을 읽어요.',`${labels[t]}의 값은 □${un}`,v[t]),S('한 칸의 값으로 나누어요.',`${v[t]} ÷ ${step} = □`,c[t])],k===220?table(['관측일','기온'],[labels[t]+' 1일',v[t]+' ℃']):tab);
 }
 function graphChoice(R){
  const line=R.r()<.5,topic=R.p(line?['한 주 동안 매일 잰 낮 기온','네 달 동안 매달 잰 강낭콩의 키']:['반별로 축구를 좋아하는 학생 수','종류별로 수확한 과일 수']);
  return ask(topic+(topic.endsWith('기온')?'을':'를')+' 조사했어요. '+(line?'시간에 따른 변화':'항목별 크기 차이')+'를 한눈에 보기 좋은 그래프는?',line?'꺾은선그래프':'막대그래프',['막대그래프','꺾은선그래프'],
   line?'시간 순서대로 점을 이으면 늘고 줄어드는 모습이 잘 보여요.':'항목마다 막대의 길이를 비교하면 많고 적음이 잘 보여요.',[last('시간에 따른 변화와 항목별 비교 중 조사 목적을 생각해요.')]);
 }
 function scale(R){
  const d=R.i(1,3),a=R.i(7,16),b=a+2*d,flip=R.r()<.5,small=flip?"나":"가",large=flip?"가":"나";
  const pic=svg(156,seq(2,i=>{
   const x0=48+144*i,s=d*((flip?1-i:i)+1);
   return text(x0+40,16,i?'나 (℃)':'가 (℃)')+seq(5,j=>text(x0-22,124-j*22,a+j*s)+path(`M${x0-7} ${120-j*22}h94`,'#bfd4e7',1))+
    path(`M${x0} 120l80 ${-44*d/s}`)+dot(x0,120)+dot(x0+80,120-44*d/s)+text(x0,144,'3월')+text(x0+80,144,'4월');
  }));
  return ask('같은 기온 자료로 꺾은선그래프 두 개를 그렸어요. 가로 간격은 같고 세로 눈금 한 칸이 나타내는 값이 달라요. 어느 그래프에서 더 가파르게 보일까요?',small,['가','나','기울기가 같아요'],
   `실제로는 모두 ${2*d} ℃ 올랐어요. ${small}에서는 두 칸, ${large}에서는 한 칸 올라가므로 ${small}의 선이 더 가파르게 보여요.`,
   [S('두 달의 기온 차를 구해요.',`${b} − ${a} = □`,2*d),S(small+'의 눈금을 확인해요.',`${2*d} ÷ ${d} = □`,2),S(large+'의 눈금을 확인해요.',`${2*d} ÷ ${2*d} = □`,1),last('같은 가로 거리에서 더 많이 올라간 쪽을 찾아요.')],pic);
 }

 function quad(R,k){
  const trap=k===2,shape=trap?'사다리꼴':R.p(['직사각형','마름모','평행사변형']);
  const [s,par,same,rt]={
   '사다리꼴':['M90 22H210L265 120H35Z',1,0,0],
   '직사각형':['M48 22H252V120H48Z',2,0,4],
   '마름모':['M150 10L265 71L150 132L35 71Z',2,4,0],
   '평행사변형':['M96 22H270L204 120H30Z',2,0,0]
  }[shape];
  const pic=svg(142,path(s,'#2868ad',3));
  const why=trap?'위쪽과 아래쪽 변이 서로 평행해요.':same?'네 변의 길이가 모두 같고 직각이 없어요.':rt?'네 각이 모두 직각이고 가로와 세로의 길이가 달라요.':'마주 보는 두 쌍의 변이 각각 평행하고 이웃한 변의 길이가 다르며 직각이 없어요.';
  if(k===0||k===2)return ask('그림의 사각형을 살펴보세요. '+why+' 보기 중 이 특징을 가장 자세히 나타내는 이름은?',shape,['사다리꼴','마름모','직사각형','평행사변형'].filter(x=>x!==shape),why+' 그래서 보기 중 가장 자세한 이름은 '+shape+(shape==='마름모'?'예요.':'이에요.')+(!trap?(shape==='평행사변형'?' 평행한 변이 있으므로 사다리꼴이라고도 할 수 있어요.':' 평행사변형이나 사다리꼴이라고 해도 틀린 이름은 아니에요.'):' 평행한 변이 적어도 한 쌍이면 사다리꼴이에요.'),
   [S('마주 보는 변을 살펴보세요.','평행한 변은 □쌍',par),S('직각을 찾아보세요.','직각은 □개',rt),last()],pic);
  if(k===1)return ask(`그림의 ${shape}에 알맞은 설명은?`,why,['평행한 변이 없어요.','꼭짓점이 3개예요.',rt?'네 변의 길이가 모두 같아요.':'네 각이 모두 직각이에요.'],why,
   [S('마주 보는 두 변을 살펴요.','평행한 변은 □쌍',par),last('각과 변의 성질을 살펴요.')],pic);
  const a=R.i(3,9);
  return num(`그림의 ${shape}에서 한 변의 길이가 ${a} cm예요. 이 변과 마주 보는 변의 길이는 몇 cm일까요?`,a,[a*2,a+1,a-1],
   `${shape}에서 마주 보는 두 변의 길이는 같으므로 ${a} cm예요.`,[S('마주 보는 변을 찾아요.','마주 보는 변은 모두 □쌍',2),S('길이가 같다는 성질을 이용해요.','마주 보는 변의 길이는 □ cm',a)],pic);
 }
 function triangle(R){
  const top=R.p([40,60,80,90,100,120]),b=(180-top)/2,n=top===60?'정삼각형':'이등변삼각형',a=top<90?'예각삼각형':top===90?'직각삼각형':'둔각삼각형';
  const options=['이등변삼각형, 예각삼각형','이등변삼각형, 직각삼각형','이등변삼각형, 둔각삼각형','정삼각형, 예각삼각형'];
  return ask('세 각을 잰 결과예요. '+(top===60?'세 변의 길이가 모두 같아요. 세 변이 모두 같다는 특징이 드러나는 이름을 써서 ':'두 변의 길이만 같아요. ')+'변의 길이와 각의 크기에 따라 차례대로 분류하면?',n+', '+a,options,
   `가장 큰 각은 ${Math.max(top,b)}°예요. 변의 길이로는 ${n}, 각의 크기로는 ${a}이에요.`,
   [S('변의 길이를 비교해요.','길이가 같은 변은 □개',top===60?3:2),S('직각과 비교할 각을 찾아요.','가장 큰 각은 □°',Math.max(top,b)),last()],table(['각','가','나','다'],['크기',top+'°',b+'°',b+'°']));
 }
 function tiles(R,mode){
  const wide=R.r()<.5;
  if(!mode){
   const x=wide?70:95,w=300-2*x;
   const pic=svg(142,`<path d="M${x} 16h${w}l-${w} 110Z" fill="#bce1ff"/><path d="M${x} 126h${w}V16Z" fill="#ffe0ab"/>`+path(`M${x} 16h${w}v110h-${w}ZM${x} 126L${x+w} 16`));
   return ask('직각삼각형 두 개를 그림처럼 붙였어요. 바깥쪽 네 각은 모두 직각이에요. '+(wide?'가로가 세로보다 길어요.':'가로와 세로가 같아요.')+' 바깥 모양은?',wide?'직사각형':'정사각형',[wide?'정사각형':'오각형','삼각형','육각형'],
    '가운데 선은 바깥 변에 포함하지 않아요. '+(wide?'가로와 세로의 길이가 다른 직사각형이에요.':'네 변의 길이가 같은 정사각형이에요.'),
    [S('가운데 선을 빼고 바깥쪽을 따라가요.','바깥 변은 □개',4),last('네 변의 길이와 각을 확인해요.')],pic);
  }
  const w=mode===1?2:R.i(3,6),h=mode===1?2:R.i(2,4),x=150-w*16;
  const pic=svg(150,path(seq(w+1,i=>`M${x+32*i} 10v${32*h}`)+seq(h+1,i=>`M${x} ${10+32*i}h${32*w}`)));
  if(mode===1)return num('크기에 관계없이 그림에서 정사각형은 모두 몇 개일까요?',5,[4,6,8],'작은 정사각형 4개와 큰 정사각형 1개를 합하면 5개예요.',[S('작은 칸부터 세어요.','작은 정사각형은 □개',4),S('바깥 테두리도 세어요.','4 + 1 = □',5)],pic);
  return num(mode===2?'같은 크기의 정사각형 타일로 채웠어요. 작은 타일은 모두 몇 개일까요?':`작은 타일 ${w*h}개를 가로 한 줄에 ${w}개씩 놓았어요. 세로로 몇 줄일까요?`,mode===2?w*h:h,[w*h+w,h+1,h-1,w],
   `한 줄에 ${w}개씩 ${h}줄이므로 ${w} × ${h} = ${w*h}이에요.`,[S('가로로 한 줄을 보세요.','한 줄은 □개',w),S('타일 수와 줄 수의 관계를 알아봐요.',mode===2?`${w} × ${h} = □`:`${w*h} ÷ ${w} = □`,mode===2?w*h:h)],pic);
 }
 function decimal(R,three){
  const d=R.i(1,8),e=R.i(0,9),f=three?R.i(1,9):0,n=d*100+e*10+f;
  const pic=three?table(['자리','0.1','0.01','0.001'],['개수',d,e,f]):
    svg(178,`<rect x="70" y="8" width="160" height="160" fill="#fff"/><path fill="#64b7f7" d="M70 8h160v${16*d}H70ZM70 ${8+16*d}h${16*e}v16H70Z"/>`+path(seq(11,i=>`M${70+i*16} 8v160M70 ${8+i*16}h160`),'#446686',1));
  const steps=[S(three?'0.1의 개수를 읽어요.':'색칠한 한 줄은 0.1이에요.','0.1이 □개',d),S(three?'0.01의 개수를 읽어요.':'나머지 칸을 세어요.','0.01이 □개',e)];
  if(three)steps.push(S('소수 셋째 자리를 보세요.','0.001이 □개',f));
  return ask(three?'표가 나타내는 소수는 얼마일까요?':'전체 모눈이 1일 때 색칠한 부분을 소수로 나타내면?',(n/1000).toFixed(three?3:2),[n-100,n+10,n-10].map(v=>(v/1000).toFixed(three?3:2)),`소수 첫째 자리는 ${d}, 둘째 자리는 ${e}${three?', 셋째 자리는 '+f:''}이에요.`,[...steps,last('자리에 맞게 써요.')],pic);
 }
 function fraction(R){
  const d=R.i(4,9),a=R.i(1,d-2),b=R.i(a+1,d-1),n=d+a-b;
  const pic=svg(96,seq(2,j=>seq(d,i=>`<rect x="${15+i*270/d}" y="${8+j*42}" width="${270/d}" height="32" stroke="#315381" fill="${!j||i<a?'#79c4ff':'white'}"/>`)));
  return ask(`한 줄 전체가 1이에요. 파란 부분 1 ${a}/${d}에서 ${b}/${d}만큼 덜어 내면 얼마가 남을까요?`,`${n}/${d}`,[`${b-a}/${d}`,`1 ${n}/${d}`,`${n+1}/${d}`,`${n+2}/${d}`],
   `한 줄은 ${d}/${d}이므로 파란 칸은 모두 ${d+a}칸이에요. ${b}칸을 덜어 내면 ${n}칸이 남아요.`,
   [S('한 줄을 같은 크기로 나누었어요.',`1 = □/${d}`,d),S('파란 칸을 모두 세어요.',`${d} + ${a} = □`,d+a),S('덜어 낸 칸을 빼요.',`${d+a} − ${b} = □`,n),last('한 칸의 크기는 그대로예요.')],pic);
 }
 function decimalSteps(a,b,add,digits){
  const factor=10**digits,unit=1/factor,n=add?a+b:a-b;
  return [S('소수점 자리를 맞추고 같은 단위로 세어요.',`${a/factor}에 ${unit}이 □개`,a),
   S('두 번째 수도 같은 단위로 바꾸어요.',`${b/factor}에 ${unit}이 □개`,b),
   S('같은 단위끼리 계산해요.',`${a} ${add?'+':'−'} ${b} = □`,n),
   last(`${unit}이 ${n}개인 수를 골라요.`)];
 }
 return {decimalSteps,big,skip,cards,estimate,angle,point,equality,pattern,calc,chart,graphChoice,scale,quad,triangle,tiles,decimal,fraction};
})();
