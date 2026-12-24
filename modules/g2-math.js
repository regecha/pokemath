// 2학년. 그림, 정답, 풀이의 수는 같은 생성값을 사용한다.
const G2Math=(()=>{
 const {step:S,pick:P,mix}=G1Math;
 const num=(n,...wrong)=>choicesNum(n,wrong,null,String);
 const svg=(w,h,s,max=300)=>'<svg class="mdl" viewBox="0 0 '+w+' '+h+'" style="width:100%;max-width:'+max+'px">'+s+'</svg>';
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const table=(rows)=>'<table class="ptab g2table">'+rows.map((r,i)=>'<tr>'+r.map((x,j)=>i&&j?'<td>'+x+'</td>':'<th>'+x+'</th>').join('')+'</tr>').join('')+'</table>';
 const solve=q=>({steps:q.g2.map(s=>s.pick?{text:s.text,eq:s.eq,choice:q.ch.slice(),ans:q.a}:{...s}),pic:!!q.pic,model:!!q.m&&(!q.pic||!!q.stepM),final:q.a});
 // 100판과 10막대, 낱개의 각 칸은 같은 크기다.
 function blocks(h,t,o,change=0){
   const w=Math.max(116,Math.min(3,h)*56,t*8+54);
   const top=Math.ceil(h/3)*57;
   let parts=seq(h,i=>'<g transform="translate('+(2+i%3*56)+' '+(2+Math.floor(i/3)*57)+')"><rect width="50" height="50" fill="#bfdeff"/><path stroke="#386d98" stroke-width=".6" d="'+seq(11,k=>'M0 '+k*5+'h50M'+k*5+' 0v50')+'"/></g>');
   parts+=seq(t,i=>'<g transform="translate('+(2+i*8)+' '+(top+2)+')"><rect width="5" height="50" fill="#95dda2" stroke="#236641" stroke-width=".6"/><path stroke="#236641" stroke-width=".6" d="'+seq(9,k=>'M0 '+(k+1)*5+'h5')+'"/></g>');
   parts+=seq(o+Math.max(change,0),i=>{
     const x=8+t*8+i%5*9,y=top+43-10*Math.floor(i/5);
     return '<rect x="'+x+'" y="'+y+'" width="5" height="5" fill="'+(i>=o?'#346adc':'#ffce57')+'" stroke="#67430e" stroke-width=".7"/>'+(change<0&&i>=o+change?'<path stroke="#931d28" stroke-width="1.6" d="M'+(x-1)+' '+(y+6)+'l7 -7"/>':'');
   });
   return svg(w,top+(o||t?55:1),parts,h?285:250);
 }
 function place(R,len){
   const ds=Array.from({length:len},(_,i)=>R.i(i?0:1,9)),i=R.i(0,len-1);
   if(i&&R.r()<.24)ds[i]=0;
   const unit=10**(len-i-1),name=['일','십','백','천'][len-1-i],n=+ds.join(''),d=ds[i],v=d*unit;
   return {q:n+'에서 '+name+'의 자리 숫자가 나타내는 값은?',...num(v,d,(d||1)*unit,unit,d*(unit===1?10:unit/10),v+1),
     m:MODEL.place(ds,['천','백','십','일'].slice(-len)),
     e:name+'의 자리에는 '+J(d,'이가')+' 있어요. '+unit+'이 '+d+'개이므로 '+v+'을 나타내요.',
     g2:[S('오른쪽 일의 자리부터 차례로 살펴봐요.',name+'의 자리 숫자는 □',d),S('그 자리의 단위가 몇 개인지 생각해요.',unit+'이 '+d+'개이면 □',v)]};
 }
 function readBlocks(R){
   const h=R.i(1,5),t=R.i(0,9),o=R.i(0,9),n=h*100+t*10+o;
   return {q:'수 모형이 나타내는 수는?',pic:blocks(h,t,o),...num(n,h*100+o*10+t,n+10,n-10,n+100),
     e:'큰 판은 100, 막대는 10, 작은 칸은 1이에요. '+h*100+' + '+t*10+' + '+o+' = '+n,
     g2:[S('큰 판은 한 장에 100이에요.','큰 판은 □장',h),S('막대는 한 개에 10이에요.','막대는 □개',t),S('작은 칸도 세어요.','낱개는 □개',o),S('세 부분을 모아 수로 써요.',h*100+' + '+t*10+' + '+o+' = □',n)]};
 }
 function modelOp(R,add){
   const t=R.i(1,8),o=add?R.i(1,7):R.i(2,9),b=R.i(1,add?9-o:o),a=10*t+o;
   const sign=add?' + ':' − ',fmt=(x,y)=>x+sign+y+' = '+(add?x+y:x-y),ans=fmt(a,b);
   return {q:add?'막대와 노란 낱개에 파란 낱개를 더했어요. 알맞은 덧셈식은?':'빗금 친 낱개를 뺐어요. 알맞은 뺄셈식은?',
     pic:blocks(0,t,o,add?b:-b),a:ans,ch:[ans,fmt(a,b-1),fmt(a-10,b),fmt(a+1,b)],
     e:'처음 수는 '+a+'예요. '+b+'개를 '+(add?'더해요. ':'빼요. ')+ans,
     g2:[S(add?'막대와 노란 낱개만 세어요.':'빗금 친 낱개도 처음에는 있었어요.','처음 수는 □',a),S(add?'파란 낱개를 세어요.':'빗금 친 낱개를 세어요.',add?'더한 수는 □':'뺀 수는 □',b),S('낱개부터 계산해요.',a+sign+b+' = □',add?a+b:a-b)]};
 }
 function addition(R,large){
   const x=R.i(2,9),y=R.i(10-x,9),t=large?R.i(2,8):R.i(1,7),u=large?R.i(9-t,9):R.i(1,8-t);
   const a=t*10+x,b=u*10+y,n=a+b,ten=t+u+1;
   const g2=[S('낱개를 모아요.',x+' + '+y+' = □',x+y),S('낱개 10개를 한 묶음으로 바꿔요. 십의 자리에 1을 더해요.',t+' + '+u+' + 1 = □',ten)];
   if(large)g2.push(S('10개짜리 묶음 10개는 100이에요.','십 묶음 '+ten+'개 중 100을 만들고 남은 묶음은 □개',ten-10));
   g2.push(S('묶음과 낱개를 합쳐요.',a+' + '+b+' = □',n));
   return {q:a+' + '+b+' = ?',...num(n,n-10,n+1,n-1),g2,e:'낱개 '+(x+y)+'개에서 한 묶음을 만들어요. '+t+' + '+u+' + 1 = '+ten+'. '+ten*10+' + '+(x+y-10)+' = '+n};
 }
 function stack(R,layers){
   const a=R.i(3,5),b=R.i(1,a-1),c=layers===3?1:0,n=a+b+c;
   const pic=svg(166,102,[a,b,c].map((v,j)=>seq(v,i=>'<g transform="translate('+(3+i*30)+' '+(71-j*30)+')" stroke="#68411a"><path fill="#ffc35c" d="M0 0h30v30H0Z"/><path fill="#fff2ad" d="M0 0l8 -7h30l-8 7Z"/><path fill="#d77f2c" d="M30 0l8 -7v30l-8 7Z"/></g>')).join(''),215);
   if(layers===2){
     const fmt=(x,y)=>'1층 '+x+'개, 2층 '+y+'개';
     return {q:'앞에서 본 모습이에요. 뒤에 숨은 나무는 없어요. 바르게 설명한 것은?',pic,a:fmt(a,b),ch:[fmt(a,b),fmt(b,a),fmt(a+1,b),fmt(a,b+1)],
       e:'아래에서부터 세면 '+fmt(a,b)+'예요.',g2:[S('바닥에 닿은 나무를 세어요.','1층은 □개',a),S('그 위에 있는 나무를 세어요.','2층은 □개',b),P('층과 개수를 맞춰요.','바른 설명은 □')]};
   }
   return {q:'앞에서 본 모습이에요. 뒤에 숨은 나무는 없어요. 모두 몇 개일까요?',pic,...num(n,a,n-1,n+1,n+2),
     e:'아래층부터 더해요. '+a+' + '+b+(c?' + 1':'')+' = '+n,
     g2:[S('바닥에 닿는 나무를 세어요.','1층은 □개',a),S('그 바로 위의 나무를 세어요.','2층은 □개',b),S('각 층의 개수를 더해요.',a+' + '+b+(c?' + 1':'')+' = □',n)]};
 }
 function grouping(R,mode){
   const each=R.i(2,5),g=R.i(2,5),n=each*g,fmt=(x,y)=>x+' × '+y+(mode==='full'?' = '+x*y:'');
   const repeated=Array(g).fill(each).join(' + ');
   const g2=[S('한 묶음에 들어 있는 수를 찾아요.','한 묶음은 □개',each),S('같은 수가 몇 번 있는지 세어요.','묶음은 □개',g),P('한 묶음의 수를 먼저 쓰고 묶음 수를 뒤에 써요.','알맞은 곱셈식은 □')];
   return {q:mode==='sum'?repeated+'을 곱셈식으로 나타내면?':mode==='full'?each+'개씩 '+g+'묶음이에요. 알맞은 곱셈식은?':'그림에 알맞은 곱셈식은? 한 묶음의 수를 먼저 써요.',
     pic:mode==='sum'?'':MODEL.groups(g,each),a:fmt(each,g),ch:[fmt(each,g),fmt(each,g+1),fmt(each-1,g),fmt(each,g-1)],
     g2,e:each+'개씩 '+g+'묶음이에요. '+repeated+' = '+each+' × '+g+' = '+n};
 }
 // 분 눈금 60개를 두 경로로 그려 오답노트의 그림 크기 한도 안에 둔다.
 function clock(h,m){
   const xy=(a,r)=>[Math.round(100+Math.sin(a*Math.PI/30)*r),Math.round(100-Math.cos(a*Math.PI/30)*r)];
   const ticks=(major)=>'<path stroke="#3a3442" stroke-width="'+(major?2.5:1.2)+'" d="'+seq(60,i=>(i%5===0)===major?'M'+xy(i,major?84:89)+'L'+xy(i,94):'')+'"/>';
   return svg(200,200,'<circle cx="100" cy="100" r="97" fill="#fffefa" stroke="#433445" stroke-width="4"/>'+ticks(false)+ticks(true)+
    seq(12,i=>{const [x,y]=xy(i*5,71);return '<text x="'+x+'" y="'+(y+6)+'" fill="#312747" text-anchor="middle" font-size="18" font-weight="bold">'+(i||12)+'</text>';})+
    '<path d="M100 100L'+xy(h*5+m/12,50)+'" stroke="#28204c" stroke-width="8" stroke-linecap="round"/><path d="M100 100L'+xy(m,88)+'" stroke="#d32646" stroke-width="4"/><circle cx="100" cy="100" r="5" fill="#27213b"/>',185);
 }
 const time=(h,m)=>(h%12||12)+'시'+(m?' '+m+'분':'');
 function readClock(R,one){
   const h=R.i(1,12),base=R.i(0,11)*5,extra=one?R.i(1,4):0,m=base+extra,a=time(h,m);
   const g2=[S('짧은바늘이 가리키거나 막 지난 숫자를 읽어요.','지금은 □시',h),
     S('12에서 출발해 긴바늘까지 큰 눈금마다 5분씩 세어요.','지나온 큰 눈금까지 □분',base)];
   if(one)g2.push(S('작은 눈금은 한 칸이 1분이에요.',base+' + '+extra+' = □',m));
   g2.push(P('시와 분을 연결해요.','지금 시각은 □'));
   return {q:'시계가 나타내는 시각은?',pic:clock(h,m),a,ch:[a,time(h+1,m),time(h,(m+(one?59:55))%60),time(h,(m+(one?1:5))%60)],g2,
     e:'짧은바늘로 시를 읽어요. 긴바늘은 큰 눈금 '+base/5+'칸'+(extra?'과 작은 눈금 '+extra+'칸':'')+'만큼 갔어요. '+a+'입니다.'};
 }
 function before(R,inverse){
   const h=R.i(1,12),H=h%12+1,k=R.p([5,10]),m=60-k,back=(x,y)=>x+'시 '+y+'분 전';
   return {q:inverse?back(H,k)+'은 몇 시 몇 분일까요?':'시계를 보고 다음 정각까지 몇 분 남았는지 생각해요. 바르게 읽은 것은?',
     pic:inverse?'':clock(h,m),a:inverse?time(h,m):back(H,k),ch:inverse?[time(h,m),time(H,m),time(h,k),time(H,k)]:[back(H,5),back(H,10),back(h,5),back(h,10)],
     e:time(h,m)+'부터 '+H+'시까지 '+k+'분이 남아요. 그래서 '+back(H,k)+'이에요.',
     g2:[S(inverse?'바로 앞 정각의 시를 찾아요.':'짧은바늘이 다가가는 다음 숫자를 찾아요.',inverse?'바로 앞 정각은 □시':'다음 정각은 □시',inverse?h:H),
     S('한 시간은 60분이에요.','60 − '+(inverse?k:m)+' = □',inverse?m:k),P('시와 분을 함께 확인해요.','바르게 읽은 시각은 □')]};
 }
 function elapsed(R){
   const h=R.i(1,10),m=R.i(7,11)*5,end=R.i(1,5)*5,d=60-m+end;
   return {q:'오후 '+time(h,m)+'에 책을 읽기 시작해 오후 '+time(h+1,end)+'에 마쳤어요. 몇 분 동안 읽었나요?',
    ...num(d,60-m,m-end,d+5,d-5),e:'다음 정각까지 '+(60-m)+'분, 정각부터 '+end+'분이에요. 모두 '+d+'분이에요.',
    g2:[S('다음 정각까지 남은 시간을 구해요.','60 − '+m+' = □',60-m),S('정각을 지나서 읽은 시간도 합쳐요.',(60-m)+' + '+end+' = □',d)]};
 }
 function calendar(R,pattern){
   const days=['일','월','화','수','목','금','토'],first=R.i(0,6),d=R.i(1,7),i=(first+d-1)%7,target=d+(pattern?21:7),a=days[i]+'요일';
   const pic=table([days,...Array.from({length:5},(_,r)=>days.map((_,j)=>{
     const n=r*7+j-first+1;
     return n<1||n>30?'':n===target&&pattern?'□':n===d||n===target?'<b style="color:#962758;text-decoration:underline">'+n+'</b>':n;
   }))]);
   const g2=[S('달력의 같은 세로줄에서 바로 다음 주로 내려가요.',(d+7)+' − '+d+' = □',7)];
   if(pattern)g2.push(S('한 주가 지나면 7일이 늘어요.',(d+14)+' + 7 = □',target));
   else g2.push(P('같은 세로줄의 맨 위에서 요일을 읽어요.',target+'일은 □'));
   return {q:pattern?'달력의 □는 며칠인가요?':'달력에서 '+d+'일과 같은 요일인 '+target+'일은 무슨 요일일까요?',pic,
     ...(pattern?num(target,target-7,target+1,target-1):{a,ch:[a,...mix(R,days.filter(x=>x!==days[i])).slice(0,3).map(x=>x+'요일')]}),g2,
     e:'같은 세로줄은 요일이 같고 날짜가 7씩 커져요. '+d+'일, '+(d+7)+'일, '+(d+14)+'일, '+(d+21)+'일은 모두 '+a+'이에요.'};
 }
 function survey(R,id){
   const [a,b,c]=mix(R,[2,3,4,5,6]),third=id===225,counts=third?[a,b,c]:[a,b],total=counts.reduce((v,x)=>v+x,0);
   const names=third?['사과','배','귤']:id===224?['강아지','고양이']:['사과','배'];
   const icons=third?['🍎','🍐','🍊']:id===224?['🐶','🐱']:['🍎','🍐'];
   const items=mix(R,counts.flatMap((n,j)=>Array(n).fill(icons[j]))).join(' ');
   const nums=counts.join(', '),graph=n=>'○'.repeat(n);
   const normal=table([['종류',...names],['수(개)',a,b]]);
   const chart=table([['종류','개수 (○ 한 개가 1개)'],[names[0],graph(a)],[names[1],graph(b)]]);
   const raw='<div style="font-size:22px;line-height:1.6">'+items+'</div>';
   const e=names.map((x,i)=>x+' '+counts[i]+(id===224?'마리':third?'명':'개')).join(', ')+'. 모두 '+total+(id===224?'마리':third?'명':'개')+'예요.';
   if(id===226||id===228){
     const pic=id===226?table([['과일','사과','배','합계'],['개수',a,'□',total]]):table([['과일','개수 (○ 한 개가 1개)'],['사과',graph(a)],['배','?']]);
     return {q:id===226?'표의 □에 들어갈 수는?':'과일이 모두 '+total+'개예요. 배를 나타내려면 ○를 몇 개 그려야 할까요?',pic,...num(b,a,total,b+1,b-1),e,
       g2:[S('사과의 수를 읽어요.','사과는 □개',a),S('전체에서 사과 수를 빼요.',total+' − '+a+' = □',b)]};
   }
   const draw=id===227||id===229;
   const pic=id===229?normal:id===230?chart:raw+(!draw?table([['종류',...names],[third?'학생 수':id===224?'마릿수':'개수',...names.map((_,i)=>'㉠㉡㉢'[i])]]):'');
   const fmt=(x,y,z)=>draw?'사과 '+graph(x)+' / 배 '+graph(y):[x,y,...third?[z]:[]].join(', ');
   const ch=[fmt(a,b,c),fmt(b,a,c),fmt(a+1,b,c),third?fmt(a,c,b):fmt(a,b+1,c)];
   const q=(third?'학생 한 명이 좋아하는 과일을 하나씩 골랐어요. ':'')+(draw?'같은 자료를 ○ 그래프로 나타낸 것은? ○ 하나는 과일 한 개예요.':id===230?'그래프를 보고 표에 사과, 배 순서로 쓸 수를 골라요.':'표의 '+(third?'㉠, ㉡, ㉢':'㉠, ㉡')+'에 들어갈 수를 순서대로 골라요.');
   return {q,pic:id===230?pic+table([['과일','사과','배'],['개수','㉠','㉡']]):pic,a:ch[0],ch,e,
     g2:[...names.map((x,i)=>S('같은 종류끼리 한 번씩만 세어요.',x+'의 수는 □',counts[i])),P('항목의 순서와 수를 맞춰요.',draw?'알맞은 그래프는 □':'순서대로 쓰면 □')]};
 }
 function missing(R){
   const a=R.i(12,39),b=R.i(11,38),n=a+b,c=R.i(1,9),x=n-c;
   return {q:a+' + '+b+' = □ + '+c+' 에서 □에 알맞은 수는?',...num(x,n,n+c,x-1),
    e:'왼쪽의 합은 '+n+'이에요. '+x+' + '+c+' = '+n+'이므로 양쪽이 같아요.',
    g2:[S('= 왼쪽을 먼저 계산해요.',a+' + '+b+' = □',n),S('양쪽이 같도록 빈칸을 채워요.','□ + '+c+' = '+n,x)]};
 }
 function classify(R){
   const x=R.i(1,3),y=R.i(1,3),z=R.i(1,3),w=R.i(1,3),red=R.i(0,1),n=red?x+y:x+z;
   const marks=mix(R,[[x,'#b62333','●'],[y,'#b62333','▲'],[z,'#194dad','●'],[w,'#194dad','▲']].flatMap(([k,color,m])=>Array(k).fill('<span style="color:'+color+'">'+m+'</span>')));
   return {q:red?'모양과 관계없이 빨간색은 모두 몇 개인가요?':'색깔과 관계없이 동그라미는 모두 몇 개인가요?',pic:'<div style="font-size:26px">'+marks.join(' ')+'</div>',...num(n,x,x+y+z+w,n-1,n+1),
    e:'빨간 동그라미 '+x+'개와 '+(red?'빨간 세모 '+y:'파란 동그라미 '+z)+'개를 합하면 '+n+'개예요.',
    g2:[S('빨간 동그라미부터 세어요.','빨간 동그라미는 □개',x),S('기준에 맞는 나머지 모양을 찾아요.',red?'빨간 세모는 □개':'파란 동그라미는 □개',red?y:z),S('두 무리를 모아요.',x+' + '+(red?y:z)+' = □',n)]};
 }
 function useData(R){
   const graph=R.r()<.5,vs=mix(R,[2,3,4,5,6]).slice(0,3);
   const pic=table([['놀이',graph?'학생 수 (○ 하나는 1명)':'학생 수(명)'],...['줄넘기','축구','달리기'].map((x,i)=>[x,graph?'○'.repeat(vs[i]):vs[i]])]);
   const a=graph?'기호의 수를 한눈에 비교해요':'각 놀이의 인원수를 숫자로 바로 읽어요';
   return {q:'좋아하는 놀이를 조사했어요. 이 '+(graph?'그래프':'표')+'의 편리한 점은 무엇인가요?',pic,a,
    ch:[a,'친구 이름을 알 수 있어요','놀이 시간을 알 수 있어요','좋아하는 이유를 알 수 있어요'],e:'놀이별 학생 수를 나타냈어요. '+a+'.',
    g2:[S('줄넘기를 좋아하는 학생 수를 찾아요.','줄넘기는 □명',vs[0]),P('자료에 실제로 나타난 정보를 생각해요.','편리한 점은 □')]};
 }
 function align(R){
   const start=R.i(1,4),end=R.i(7,11),n=end-start;
   const pic=svg(256,72,'<rect x="7" y="32" width="242" height="38" fill="#fff0b5" stroke="#886327"/>'+seq(12,i=>'<path stroke="#594023" d="M'+(18+20*i)+' 32v15"/><text x="'+(18+20*i)+'" y="63" text-anchor="middle" font-size="13">'+i+'</text>')+'<rect x="'+(18+20*start)+'" y="10" width="'+n*20+'" height="19" fill="#4598d7"/>');
   return {q:'한 칸은 1 cm예요. 파란 막대의 길이를 구하는 식은?',pic,a:end+' − '+start,ch:[end+' − '+start,end+' + '+start,end+' − 0',end+' − '+(start+1)],
     e:'끝 눈금에서 시작 눈금을 빼요. '+end+' − '+start+' = '+n+' (cm)',
     g2:[S('왼쪽 끝의 눈금을 읽어요.','시작 눈금은 □',start),S('오른쪽 끝의 눈금을 읽어요.','끝 눈금은 □',end),P('두 눈금 사이의 칸 수를 구해요.','알맞은 식은 □')]};
 }
 // 클립이나 지우개로 잰 횟수 세기, 잰 횟수로 어느 막대가 더 긴지 알기. cm를 배우기 전이라 횟수만 쓴다.
 function unitLength(R){
   if(R.r()<.5){
     const n=R.i(3,8),w=28,L=n*w,name=R.p(['클립','지우개']),by=name==='클립'?'클립으로':'지우개로';
     const one=name==='클립'
       ?i=>'<path d="M'+(27+i*w)+' 43h-12a6.4 6.4 0 0 0 0 12.8h14.6a5 5 0 0 0 0 -10h-13a3.2 3.2 0 0 0 0 6.4h9.4" fill="none" stroke="#3a78b5" stroke-width="1.9" stroke-linecap="round"/>'
       :i=>'<rect x="'+(8.8+i*w)+'" y="42" width="'+(w-1.6)+'" height="16" rx="2.5" fill="#fff" stroke="#46586b" stroke-width="1.6"/><rect x="'+(8+i*w+w*.32)+'" y="42" width="'+w*.36+'" height="16" fill="#7fb8ea" stroke="#46586b" stroke-width="1.6"/>';
     const pic=svg(L+16,62,'<path d="M8 12h'+(L-18)+'l18 9l-18 9H8Z" fill="#ffc83d" stroke="#6b4b12" stroke-width="1.8" stroke-linejoin="round"/><path d="M'+(L-10)+' 12l18 9l-18 9Z" fill="#f6dcb4" stroke="#6b4b12" stroke-width="1.8" stroke-linejoin="round"/><path d="M'+(L+1.5)+' 17.8l6.5 3.2l-6.5 3.2Z" fill="#3b2f2a"/><path d="M8 21h'+(L-18)+'" stroke="#e09f1f" stroke-width="1.6"/>'+seq(n,one),Math.round((L+16)*1.25));
     return {q:'연필의 길이는 '+by+' 몇 번일까요?',pic,...choicesNum(n,R.p([[n-1,n+1,n+2],[n-2,n-1,n+1],[n+1,n+2,n+3],[n-1,n-2,n+2]]),null,v=>v+'번'),
       e:'연필의 한쪽 끝에서 다른 쪽 끝까지 '+J(name,'이가')+' '+n+'개 놓여 있어요. '+by+' '+n+'번이에요.',
       g2:[S('연필의 한쪽 끝에서 다른 쪽 끝까지 놓인 '+J(name,'을를')+' 세어요.',J(name,'은는')+' □개',n),P('놓은 개수가 잰 횟수예요.','연필의 길이는 '+by+' □')]};
   }
   const cs=mix(R,[['빨간','#ea6a62'],['파란','#5b9be0'],['노란','#f5c544']]),ns=mix(R,[3,4,5,6,7,8,9]).slice(0,3),long=R.r()<.5;
   const v=long?Math.min(...ns):Math.max(...ns),a=cs[ns.indexOf(v)][0]+' 막대';
   const m=svg(256,92,cs.map((c,k)=>'<text x="17" y="'+(21+k*30)+'" font-size="13" text-anchor="middle" fill="#2b241c">'+c[0]+'</text>'+seq(ns[k],i=>'<rect x="'+(37+i*184/ns[k])+'" y="'+(6+k*30)+'" width="'+184/ns[k]+'" height="20" fill="'+c[1]+'" stroke="#4a3b2a" stroke-width="1.4"/>')+'<text x="239" y="'+(21+k*30)+'" font-size="13" text-anchor="middle" fill="#2b241c">'+ns[k]+'번</text>').join(''));
   return {q:'책상의 긴 쪽을 세 가지 막대로 재었어요. 가장 '+(long?'긴':'짧은')+' 막대는 어느 것일까요?',pic:table([['막대',...cs.map(c=>c[0])],['잰 횟수',...ns.map(x=>x+'번')]]),m,stepM:true,a,ch:cs.map(c=>c[0]+' 막대'),
     e:'같은 책상을 잴 때 막대가 '+(long?'길수록 잰 횟수가 적어요. ':'짧을수록 잰 횟수가 많아요. ')+J(a,'이가')+' '+v+'번으로 가장 '+(long?'적으니까 가장 긴':'많으니까 가장 짧은')+' 막대예요.',
     g2:[S('잰 횟수를 비교해요.',ns.join(', ')+' 중 가장 '+(long?'작은':'큰')+' 수는 □',v),P(long?'막대가 길면 몇 번만 재어도 끝나요.':'막대가 짧으면 여러 번 재어야 해요.','가장 '+(long?'긴':'짧은')+' 막대는 □')]};
 }
 // 종이띠로 본뜬 길이 비교: 왼쪽 끝을 맞춘 띠 3개 가운데 가장 긴 것·짧은 것 찾기
 function strips(R){
   const set=mix(R,[['지우개',24],['크레파스',40],['풀',57],['가위',76],['색연필',94],['필통',112],['공책',136],['리코더',176]]).slice(0,3),names=set.map(x=>x[0]),ws=set.map(x=>x[1]),long=R.r()<.5; // 띠의 길이는 물건의 실제 길이 순서와 같게
   const a=names[ws.indexOf(long?Math.max(...ws):Math.min(...ws))],col=mix(R,['#8ecdf2','#f7c873','#a9dba0']);
   const pic=svg(256,102,'<path d="M66 4v94" stroke="#2b241c" stroke-width="1.6" stroke-dasharray="4 3"/>'+names.map((x,k)=>'<text x="33" y="'+(24+k*32)+'" font-size="13" text-anchor="middle" fill="#2b241c">'+x+'</text><rect x="66" y="'+(10+k*32)+'" width="'+ws[k]+'" height="18" fill="'+col[k]+'" stroke="#4a3b2a" stroke-width="1.4"/>').join(''));
   return {q:'세 물건의 길이만큼 종이띠를 잘라 왼쪽 끝을 맞추었어요. 가장 '+(long?'긴':'짧은')+' 물건은 어느 것일까요?',pic,a,ch:names.slice(),
     e:'왼쪽 끝을 맞추었으니 오른쪽 끝만 보면 돼요. '+a+' 띠가 오른쪽으로 가장 '+(long?'많이 나왔으니까 가장 길어요.':'조금 나왔으니까 가장 짧아요.'),
     g2:[{text:'종이띠의 왼쪽 끝은 모두 맞추어져 있어요.',eq:'길이를 비교할 때 볼 곳은 □',choice:mix(R,['오른쪽 끝','왼쪽 끝','가운데']),ans:'오른쪽 끝'},P('오른쪽으로 가장 '+(long?'많이':'조금')+' 나온 종이띠를 찾아요.','가장 '+(long?'긴':'짧은')+' 물건은 □')]};
 }
 function bundles(R,unit,askCount,picture){
   const h=R.i(1,9),n=h*unit;
   const pic='<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center">'+('<b style="border:1px solid #50819d;background:#e1f2ff;color:#193757;padding:5px;border-radius:6px">'+unit+'</b>').repeat(h)+'</div>';
   const g2=[S('같은 묶음이 몇 개인지 세어 보세요.',unit+'이 □묶음',h)];
   if(!askCount)g2.push(S('묶음의 수에 맞게 자릿값을 나타내요.',unit+'이 '+h+'묶음이면 □',n));
   return {q:askCount?n+'은 '+unit+'이 몇 묶음인가요?':picture?'그림의 수를 모두 모으면 얼마인가요?':unit+'씩 '+h+'묶음은 얼마인가요?',pic,...(askCount?num(h,h+1,h-1,h+2):num(n,n>unit?n-unit:0,h<9?n+unit:n-2*unit,h,n+10)),g2,
      e:unit+'이 '+h+'묶음이면 '+n+'이에요.'};
 }
 function estimate(R){
   const n=R.i(2,5),a=R.p([10,15,20]);
   return {q:'한 뼘은 약 '+a+' cm예요. 끈을 재니 '+n+'뼘이었어요. 끈은 약 몇 cm인가요?',...num(n*a,a+n,(n-1)*a,(n+1)*a),
    e:Array(n).fill(a).join(' + ')+' = '+n*a+'. 약 '+n*a+' cm예요.',g2:[S('한 뼘의 길이를 뼘 수만큼 더해요.',Array(n).fill(a).join(' + ')+' = □',n*a)]};
 }
 function length(R,add){
   const a=R.i(2,6),b=R.i(1,a-1),n=add?a+b:a-b,sign=add?' + ':' − ';
   return {q:'약 '+a+' m인 끈'+(add?'에 약 '+b+' m인 끈을 이어 붙였어요.':'에서 약 '+b+' m를 잘라 냈어요.')+' 지금 끈은 약 몇 m인가요?',...num(n,a,b,n+1,n-1),
    g2:[S(add?'이어 붙이면 길이가 늘어요.':'잘라 내면 길이가 줄어요.',a+sign+b+' = □',n)],e:a+sign+b+' = '+n+'. 약 '+n+' m예요.'};
 }
 function breakTen(R,sub,two){
   const z=!sub&&!two?1:0,u=R.i(1+z,8),v=sub?R.i(u+1,9):R.i(10+z-u,9),x=R.i(3,6),y=two?R.i(1,2):0,a=x*10+u,b=10*y+v;
   const rem=sub?10-v:b-(10-u),sign=sub?' − ':' + ',ans=sub?a-b:a+b;
   const q=sub?a+' − '+b+'에서 십의 자리 한 묶음을 풀었어요. 10 − '+v+' = □ 에서 □는?':a+' + '+b+'에서 '+(x+1)*10+'을 먼저 만들어요. '+b+' = '+(10-u)+' + □ 에서 □는?';
   const g2=sub?[S('풀어 놓은 10에서 먼저 빼요.','10 − '+v+' = □',rem),S('처음 낱개를 다시 합쳐요.',rem+' + '+u+' = □',rem+u)]:[S('다음 10개 묶음을 채워요.',a+' + □ = '+(x+1)*10,10-u),S('남은 수를 구해요.',b+' − '+(10-u)+' = □',rem)];
   g2.push(S('처음 식을 계산해 확인해요.',a+sign+b+' = □',ans));
   return {q,...num(rem,rem+1,rem-1,b,10-u),g2,e:sub?'10 − '+v+' = '+rem+'. 낱개는 '+rem+' + '+u+' = '+(rem+u)+'. '+a+' − '+b+' = '+ans:b+' = '+(10-u)+' + '+rem+'. '+(x+1)*10+' + '+rem+' = '+ans};
 }
 // 기존 문항 중 선택한 보기나 모형이 단계에서 사라지는 유형을 보완한다.
 function prepare(q,skill){
   if(q.g2)return;
   const id=skill.id;
   const ns=(stripTags(q.q).match(/\d+/g)||[]).map(Number);
   if(id==='2x32'){
     q.pic=MODEL.groups(3,parseInt(q.a,10));
     q.g2=[S('한 칸 안의 점만 세어요.','한 묶음은 □개',parseInt(q.a,10)),P('한 묶음의 수만큼씩 세어요.','세는 방법은 □')];
   }
   if(id==='2y210'){
     const n=Number(q.a);
     q.pic=table([['×',1,2,3,4],[n,n,2*n,3*n,4*n]]);
     q.g2=[S('이웃한 두 곱의 차를 구해요.',2*n+' − '+n+' = □',n),S('다음 두 곱도 비교해요.',3*n+' − '+2*n+' = □',n)];
   }
   if(id==='3f'||id==='4f'){
     const [a,b]=ns.map(String),i=Array.from(a).findIndex((x,j)=>x!==b[j]);
     if(i<0||!b)return;
     const name=['일','십','백','천'][a.length-i-1];
     q.g2=[S('가장 큰 자리부터 비교해요. 처음 다른 자리를 찾아요.',name+'의 자리에서 더 큰 숫자는 □',Math.max(+a[i],+b[i])),P('문제에서 더 큰 수와 더 작은 수 중 무엇을 묻는지 확인해요.','알맞은 수는 □')];
   }
   if(id==='3h'||id==='4h'){
     const n=Number(q.a.replaceAll(',','')),ds=String(n).split('').map(Number);
     q.g2=[S('가장 큰 자리부터 써요.',(id==='3h'?'백':'천')+'의 자리 숫자는 □',ds[0]),S('묶음이 없는 자리는 0으로 표시해요.',ds.map((d,i)=>d*10**(ds.length-1-i)).join(' + ')+' = □',n)];
   }
   if(id==='2x25'){
     const n=Number(q.a);
     if(ns.length===2&&ns[0]*ns[1]===n)q.g2=[S('한 마디의 길이를 여러 번 더해요.',Array(ns[1]).fill(ns[0]).join(' + ')+' = □',n)];
   }
   if(id==='3m'){
     const [m,cm]=ns;
     if(q.a.includes(' m'))q.g2=[S('100 cm가 몇 묶음인지 찾아요.','100 cm씩 □묶음',Math.floor(m/100)),S('묶은 만큼 빼요.',m+' − '+Math.floor(m/100)*100+' = □',m%100),P('m와 cm를 차례대로 써요.','길이는 □')];
     else q.g2=[S('1 m는 100 cm예요.',m+' m = □ cm',m*100),S('나머지 cm도 합쳐요.',m*100+' + '+cm+' = □',m*100+cm)];
   }
 }
 function measure(R,approx){
   const n=R.i(3,10),len=20*n+(approx?R.p([-4,4]):0);
   const pic=svg(256,72,'<rect x="7" y="32" width="242" height="38" fill="#fff0b5" stroke="#886327"/>'+seq(12,i=>'<path stroke="#594023" d="M'+(18+20*i)+' 32v15"/><text x="'+(18+20*i)+'" y="63" text-anchor="middle" font-size="13">'+i+'</text>')+'<rect x="18" y="10" width="'+len+'" height="19" fill="#ec8336"/>');
   return {q:'한 칸은 1 cm예요. 주황색 막대는 '+(approx?'약 ':'')+'몇 cm인가요?',pic,...num(n,n-1,n+1,n-2),
     e:'0에서 시작해서 '+(approx?n+'에 가장 가까운 곳까지 왔어요. 약 ':n+'까지 왔어요. ')+n+' cm예요.',
     g2:[S('막대의 왼쪽 끝을 살펴봐요.','시작 눈금은 □',0),S(approx?'오른쪽 끝에서 가장 가까운 눈금을 찾아요.':'눈금 사이의 칸을 세어요.',(approx?'약 ':'')+'□ cm',n)]};
 }
 function colors(R,mode){
   const [r,b]=mix(R,[2,3,4,5,6]),marks=mix(R,[...Array(r).fill('🔴'),...Array(b).fill('🔵')]);
   const g2=[S('빨간색을 먼저 세어요.','빨간색은 □개',r),S('파란색을 세어요.','파란색은 □개',b)];
   const e='빨간색은 '+r+'개, 파란색은 '+b+'개예요. 모두 '+(r+b)+'개예요.';
   if(mode===30)return {q:'표에서 빨간색과 파란색 공은 모두 몇 개인가요?',pic:table([['색깔','빨간색','파란색'],['공의 수',r,b]]),...num(r+b,r,b,r+b+1),e,g2:[...g2,S('두 가지 색의 공을 합해요.',r+' + '+b+' = □',r+b)]};
   const fmt=(x,y)=>'빨강 '+x+'개, 파랑 '+y+'개';
   return {q:'공을 색깔별로 분류한 결과는?',pic:'<div style="font-size:22px">'+marks.join(' ')+'</div>',a:fmt(r,b),ch:[fmt(r,b),fmt(b,r),fmt(r+1,b),fmt(r,b+1)],e,g2:[...g2,P('두 수를 순서대로 확인해요.','분류한 결과는 □')]};
 }
 function shirts(R){
   const colors=mix(R,['빨간색','파란색','노란색','초록색']),k=R.i(0,3),labels=['가','나','다','라'];
   const pic=svg(244,80,seq(4,i=>'<g transform="translate('+(i*61+4)+' 3)"><path stroke="#433a40" fill="'+({'빨간색':'#e53232','파란색':'#295bdf','노란색':'#ffde32','초록색':'#23aa51'})[colors[i]]+'" d="M0 11L17 1Q26 13 35 1L52 11L46 24L40 21V48H12V21L6 24Z"/><text x="26" y="70" text-anchor="middle">'+labels[i]+'</text></g>'));
   return {q:'티셔츠를 색깔별로 나눠요. '+colors[k]+' 티셔츠는 어느 것일까요?',pic,a:labels[k],ch:labels,e:labels[k]+' 티셔츠가 '+colors[k]+'이에요.',g2:[P('티셔츠의 색을 보고 아래 글자를 골라요.',colors[k]+' 티셔츠는 □')]};
 }
 function repeatCount(R){
   const r=R.i(2,5),k=R.i(2,5),b=r*k;
   const pic=svg(260,64,seq(r,i=>'<circle cx="'+(9+i*9)+'" cy="14" r="4" fill="#cd2d47"/>')+seq(k,j=>'<rect x="'+(3+51*j)+'" y="34" width="48" height="24" rx="4" fill="#f9faff" stroke="#7994c2"/>'+seq(r,i=>'<circle cx="'+(9+51*j+i*9)+'" cy="46" r="4" fill="#2460cd"/>')));
   return {q:'파란 공은 빨간 공의 몇 배인가요?',pic,...num(k,k-1,k+1,1),e:'빨간 공 '+r+'개만큼씩 '+k+'묶음이면 파란 공 '+b+'개예요.',
     g2:[S('빨간 공부터 세어요.','빨간 공은 □개',r),S('그만큼씩 묶은 파란 공의 묶음 수를 세어요.','파란 공은 빨간 공의 □배',k)]};
 }
 function grid(R,mul){
   const a=R.i(2,8),b=R.i(2,8),op=mul?'×':'+',n=mul?a*b:a+b;
   const rows=[[op,b-1,b,b+1],...[a-1,a,a+1].map(x=>[x,...[b-1,b,b+1].map(y=>x===a&&y===b?'□':mul?x*y:x+y)])];
   return {q:(mul?'곱셈표':'덧셈표')+'에서 □에 들어갈 수는?',pic:table(rows),...num(n,n+1,n-1,n+(mul?a:2)),e:a+' '+op+' '+b+' = '+n,
     g2:[S('빈칸이 있는 가로줄의 맨 왼쪽을 봐요.','왼쪽의 수는 □',a),S('빈칸이 있는 세로줄의 맨 위를 봐요.','위쪽의 수는 □',b),S('표의 왼쪽 위 기호를 확인해요.',a+' '+op+' '+b+' = □',n)]};
 }
 return {unitLength,strips,measure,shirts,colors,repeatCount,grid,prepare,solve,blocks,place,readBlocks,modelOp,addition,stack,grouping,clock,readClock,before,elapsed,calendar,survey,missing,classify,useData,align,bundles,estimate,length,breakTen};
})();
