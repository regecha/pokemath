// 1학년 전용. 생성 시점의 수와 그림으로 풀이를 구성한다. 보기 순서는 채점 시점에 가져온다.
const G1Math=(()=>{
  const step=(text,eq,n)=>({text,eq,ans:String(n)});
  const pick=(text,eq)=>({text,eq,pick:true});
  const mix=(R,a)=>{
    a=a.slice();
    for(let i=a.length-1;i>0;i--){const j=R.i(0,i);[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };
  const num=(R,n,max=100,other=[])=>{
    const near=[...other,n-1,n+1,n-2,n+2,n-3,n+3];
    const wrong=[...new Set(near)].filter(x=>x>=0&&x<=max&&x!==n);
    return {a:n,ch:[n,...wrong.slice(0,3)]};
  };
  function solve(q){
    let source=q.g1;
    // 저장된 오답노트의 모호한 첫 단계도 원래 문항과 정답을 유지하며 바로잡는다.
    if((q.sk==='2i'||q.sk==='1y205')&&source[0]?.eq==='짝이 없는 것은 □개'){
      const m=String(q.q).match(/^([\d, ]+) 중 (짝수|홀수)는 (모두 몇 개|어느 것)일까요\?$/);
      if(m){
        const xs=m[1].split(',').map(v=>Number(v.trim())),count=q.sk==='1y205';
        const right=xs.filter(v=>(v%2===0)===(m[2]==='짝수'));
        if(xs.length===4&&new Set(xs).size===4&&xs.every(v=>Number.isInteger(v)&&v>=1&&v<=20)&&
           (count?m[3]==='모두 몇 개'&&right.length>=1&&right.length<=3&&Number(q.a)===right.length:m[3]==='어느 것'&&right.length===1&&Number(q.a)===right[0]))
          source=paritySteps(xs,m[2],count);
      }
    }
    const steps=source.map(s=>s.pick?{text:s.text,eq:s.eq,choice:q.ch.slice(),ans:q.a}:{...s});
    return {steps,pic:!!q.pic,model:!q.pic&&!!q.m,final:q.a};
  }
  const svg=(w,h,body,max=290)=>'<svg class="mdl" viewBox="0 0 '+w+' '+h+'" style="width:100%;max-width:'+max+'px">'+body+'</svg>';
  // 10칸 한 묶음. 단위 정사각형과 막대의 눈금 크기를 같게 한다.
  function blocks(t,o){
    let s='';
    for(let i=0;i<t;i++){
      const x=2+14*i;
      s+='<path transform="translate('+x+' 2)" fill="#93e2aa" stroke="#226449" d="M0 0h10v100H0Z M0 10h10M0 20h10M0 30h10M0 40h10M0 50h10M0 60h10M0 70h10M0 80h10M0 90h10"/>';
    }
    for(let i=0;i<o;i++)s+='<rect x="'+(7+14*t+i%3*14)+'" y="'+(92-Math.floor(i/3)*14)+'" width="10" height="10" fill="#ffd56a" stroke="#855315"/>';
    const w=14*t+50;
    return svg(w,104,s,w*1.12);
  }
  function dots(n,cross=0){
    let s='';
    for(let i=0;i<Math.ceil(n/10);i++){
      const count=Math.min(10,n-10*i);
      s+='<g transform="translate('+(2+i%2*110)+' '+(2+Math.floor(i/2)*50)+')"><rect width="100" height="40" fill="#fffbef" stroke="#776855"/><path stroke="#b8ac90" d="M20 0v40M40 0v40M60 0v40M80 0v40M0 20h100"/>';
      for(let j=0;j<count;j++){
        const x=10+j%5*20,y=j<5?10:30;
        s+='<circle cx="'+x+'" cy="'+y+'" r="7" fill="#ee882b"/>';
        if(i*10+j>=n-cross)s+='<path stroke="#28213c" stroke-width="3" d="M'+(x-8)+' '+(y+8)+'l16 -16"/>';
      }
      s+='</g>';
    }
    return svg(n>10?214:104,Math.ceil(n/20)*50,s,n>10?255:145);
  }
  function place(R,id){
    const n=id==='1x22'?R.i(11,19):id==='1x24'?R.i(20,49):R.i(11,50);
    const t=Math.floor(n/10),o=n%10,only=id==='1x24',points=id==='1x25';
    const g1=[step(points?'점이 10개인 틀만 세어 봐요.':'긴 막대 하나가 10개짜리 한 묶음이에요.','10개씩 □묶음',t)];
    if(!only)g1.push(step('묶고 남은 것만 세어 봐요.','낱개 □개',o),step('묶음과 낱개를 합쳐요.',t*10+' + '+o+' = □',n));
    return {q:only?'10개씩 묶음은 모두 몇 개일까요?':points?'점은 모두 몇 개일까요?':'수 모형이 나타내는 수는 얼마일까요?',pic:points?dots(n):blocks(t,o),
      ...num(R,only?t:n,only?5:50,only?[o]:[n-10,n+10]),g1,
      e:'10개씩 '+t+'묶음과 낱개 '+o+'개예요. '+(only?'막대만 세면 '+t+'개예요.':t*10+' + '+o+' = '+n)};
  }
  function split(R){
    const t=R.i(1,4),o=R.i(1,9),n=t*10+o;
    const pair=(a,b)=>a+'묶음과 '+b+'개';
    return {q:n+'개를 10개씩 묶으면 몇 묶음과 낱개 몇 개가 될까요?',a:pair(t,o),ch:[pair(t,o),pair(t+1,o),pair(t,o-1),pair(t,o+1===10?7:o+1)],
      m:blocks(t,o),e:t*10+' + '+o+' = '+n,g1:[step('막대를 세어 봐요.','10개씩 □묶음',t),step('작은 칸을 세어 봐요.','낱개 □개',o)]};
  }
  function paritySteps(xs,name,count){
    const example=xs[0],even=name==='짝수',n=xs.filter(v=>(v%2===0)===even).length;
    const g1=[step('먼저 '+example+'개의 구슬을 둘씩 짝지어 보세요.','남는 구슬은 □개',example%2)];
    const rule='남는 것이 없으면 짝수, 하나 남으면 홀수예요. ';
    if(count)g1.push(step(rule+'네 수를 각각 살펴보고 '+name+'인 수만 세어요.',name+'인 수는 모두 □개',n));
    else g1.push(pick(rule+'네 수 중 '+name+'를 찾아요.',name+'는 □'));
    return g1;
  }
  function parity(R,count){
    const even=R.i(0,1)===0,name=even?'짝수':'홀수',n=count?R.i(1,3):1;
    const draw=(ev,k)=>mix(R,Array.from({length:10},(_,i)=>i*2+(ev?2:1))).slice(0,k);
    const right=draw(even,n),xs=mix(R,right.concat(draw(!even,4-n)));
    const rule='구슬을 둘씩 짝지어 남는 것이 없으면 짝수, 하나 남으면 홀수예요.';
    const text=xs.join(', ')+' 중 '+name;
    const matched=xs.filter(v=>(v%2===0)===even);
    return {q:text+(count?'는 모두 몇 개일까요?':'는 어느 것일까요?'),...(count?num(R,n,4):{a:right[0],ch:xs}),
      e:rule+' '+(count?(name+'인 수: '+matched.join(', ')+'. 모두 '+n+'개예요.'):J(matched[0],'이가')+' '+name+'예요.'),g1:paritySteps(xs,name,count)};
  }
  function pairs(R){
    const n=R.i(1,20),a=n%2?'홀수':'짝수';
    const pic='<div style="font-size:19px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center">'+'<span style="border:1px solid #958253;border-radius:7px">🧦🧦</span>'.repeat(Math.floor(n/2))+(n%2?'🧦':'')+'</div>';
    return {q:'양말 '+n+'개를 둘씩 짝지어요. '+J(n,'은는')+' 짝수일까요, 홀수일까요?',pic,a,ch:['짝수','홀수'],
      e:'둘씩 묶으면 '+(n%2?'1개가 남아서 홀수예요.':'남지 않아서 짝수예요.'),
      g1:[step('양말 '+n+'개를 둘씩 짝지어 보세요.','남는 양말은 □개',n%2),pick('하나가 남으면 홀수, 남지 않으면 짝수예요.',J(n,'은는')+' □')]};
  }
  function market(R){
    const cards=mix(R,[['장난감','가지'],['사과','개'],['옷','벌'],['버스','번'],['축제','회']]).slice(0,3);
    const ns=mix(R,[R.i(51,66),R.i(67,82),R.i(83,99)]),k=R.i(0,2),[item,u]=cards[k];
    const pic='<div style="display:flex;gap:5px;justify-content:center">'+cards.map(([x,v],i)=>'<div style="background:#fff2cf;border:1px solid #bb8230;border-radius:8px;padding:6px;color:#503214">'+x+'<br><b>'+ns[i]+v+'</b></div>').join('')+'</div>';
    return {q:'시장 표지판을 보세요. '+item+' 표지판에 적힌 수는 얼마일까요?',pic,...num(R,ns[k],100,ns),e:item+' 표지판을 읽어 봐요. '+ns[k]+u,
      g1:[step(item+' 표지판에서 숫자를 찾아요.',item+' 표지판의 수는 □',ns[k])]};
  }
  function playground(R){
    const k=R.i(0,2),ch=['상자 모양','둥근기둥 모양','공 모양'];
    const pic=svg(240,126,'<g stroke="#384454" stroke-width="2"><path fill="#ffca68" d="M18 87h191v22H18Z M18 87l12 -9h191l-12 9 M209 87l12 -9v22l-12 9"/><path fill="#83cefb" d="M52 23v51a19 6 0 0 0 38 0V23Z"/><ellipse cx="71" cy="23" rx="19" ry="6" fill="#bdeaef"/><circle cx="168" cy="55" r="25" fill="#ef9078"/><ellipse cx="160" cy="45" rx="6" ry="4" stroke="none" fill="white"/></g><rect '+['x="10" y="76" width="219" height="40"','x="44" y="9" width="54" height="76"','x="136" y="23" width="64" height="62"'][k]+' rx="6" stroke="#622cba" stroke-dasharray="5 3" stroke-width="3" fill="none"/>');
    const clue=['평평한 부분으로 둘러싸여 있어요.','위와 아래는 평평하고 옆은 둥글어요.','어느 쪽으로도 잘 굴러가요.'][k];
    return {q:'놀이터 모형에서 점선으로 둘러싼 부분은 어떤 모양일까요?',pic,a:ch[k],ch,e:clue+' '+ch[k]+'이에요.',g1:[pick(clue,'점선 안의 모양은 □')]};
  }
  function area(R){
    const a=R.p([4,6,8]),b=R.p([a,a-1,a+1]),ch=['가','나','넓이가 같아요'];
    const cells=(n,cols,x)=>Array.from({length:n},(_,i)=>'<rect x="'+(x+i%cols*14)+'" y="'+(12+Math.floor(i/cols)*14)+'" width="14" height="14" fill="'+(x===5?'#ffe2a4':'#abe3fa')+'" stroke="#534836"/>').join('');
    const pic=svg(245,68,cells(a,a,5)+cells(b,Math.ceil(b/2),145)+'<text x="32" y="60">가</text><text x="160" y="60">나</text>');
    return {q:'같은 크기의 칸으로 만든 두 종이 중 더 넓은 것은 무엇일까요? 넓이가 같으면 ‘넓이가 같아요’를 골라요.',pic,ch,a:ch[a===b?2:a>b?0:1],
      e:'가는 '+a+'칸, 나는 '+b+'칸이에요. '+(a===b?'모양이 달라도 넓이가 같아요.':'칸이 더 많은 종이가 더 넓어요.'),
      g1:[step('왼쪽 종이의 칸을 세어요.','가는 □칸',a),step('오른쪽은 두 줄을 모두 세어요.','나는 □칸',b),pick('칸 수를 비교해요.','비교한 결과는 □')]};
  }
  function capacity(R,three){
    const more=R.i(0,1),ch=three?['가','나','다']:['가','나'];
    if(!three){
      const [x,y]=mix(R,ch),space=R.i(0,1),big=space?y:x,small=space?x:y;
      const q=x+' 그릇에 가득 찬 물을 빈 '+y+' 그릇에 부었어요. '+(space?'모두 부어도 '+y+'에 빈자리가 남았어요.':'다 붓기 전에 '+y+'에서 물이 넘쳤어요.')+' 물을 더 '+(more?'많이':'적게')+' 담을 수 있는 그릇은?';
      const clue=space?'빈자리가 남은 그릇에 물을 더 많이 담을 수 있어요.':'물이 넘친 그릇에 물을 더 적게 담을 수 있어요.';
      return {q,a:more?big:small,ch,e:clue+' '+big+'에 더 많이 담을 수 있어요.',g1:[pick(clue,'더 '+(more?'많이':'적게')+' 담을 수 있는 그릇은 □')]};
    }
    const ns=mix(R,[R.i(1,2),R.i(3,4),R.i(5,6)]),v=more?Math.max(...ns):Math.min(...ns),a=ch[ns.indexOf(v)];
    const cup=(x,y)=>'<path d="M'+(x+1)+' '+(y+6)+'h14l-1.7 14h-10.6z" fill="#8ccbf5"/><path d="M'+x+' '+y+'h16l-2.3 20h-11.4z" fill="none" stroke="#33658f" stroke-width="1.8" stroke-linejoin="round"/>';
    const pic=svg(190,96,ns.map((n,i)=>'<text x="16" y="'+(22+i*31)+'" font-size="16" font-weight="800" text-anchor="middle" fill="#503214">'+ch[i]+'</text>'+Array.from({length:n},(_,k)=>cup(36+k*25,6+i*31)).join('')).join(''),260);
    return {q:'같은 컵으로 물을 부어 세 그릇을 가득 채웠어요. 물을 가장 '+(more?'많이':'적게')+' 담는 그릇은?',pic,a,ch,
      e:ch.map((v,i)=>v+'는 '+ns[i]+'컵').join(', ')+'이에요. '+a+'에 '+v+'컵이 들어가요.',
      g1:[step('그릇마다 컵을 세어 비교해요.','가장 '+(more?'큰':'작은')+' 수는 □',v),pick('그만큼 물이 들어가는 그릇을 찾아요.','그릇 □')]};
  }
  function hundred(R){
    const k=R.i(0,3),a=[100,100,100,99][k];
    const q=['99보다 1 큰 수는?','순서대로 세어요. 97, 98, 99, □','10개씩 10묶음은 모두 몇 개일까요?','100보다 1 작은 수는?'][k];
    return {q,...num(R,a,100,[90,10]),pic:k===2?blocks(10,0):'',e:'10개씩 10묶음은 100이에요. 99 다음 수는 100이에요.',
      g1:[step(k===2?'10씩 뛰어 세어 봐요.':'수의 순서대로 한 칸씩 세어요.',k===2?'70, 80, 90, □':k===3?'97, 98, □, 100':'98, 99, □',a)]};
  }
  function equal(R){
    const k=R.i(0,2),n=R.i(4,k===2?8:9),a=R.i(1,n-1),b=n-a,c=R.i(1,n-1),d=n-c;
    const left=[String(n),a+' + '+b,(n+1)+' − 1'][k],right=k===2?'□ + '+c:c+' + □';
    const g1=[];
    if(k)g1.push(step('= 왼쪽부터 계산해요.',left+' = □',n));
    g1.push(step('= 양쪽이 같아야 해요.',right+' = '+n,d));
    return {q:left+' = '+right+'에서 □에 알맞은 수는?',...num(R,d,9,[n,c]),m:dots(n),g1,e:left+' = '+right.replace('□',d)+'. 양쪽이 모두 '+n+'이에요.'};
  }
  function family(R){
    const t=R.i(4,9),x=R.i(1,t-1),y=t-x,sub=R.r()<.5;
    const pic=svg(210,36,Array.from({length:t},(_,i)=>i<x?'<circle cx="'+(12+i*21)+'" cy="18" r="9" fill="#c93941"/>':'<path d="M'+(22+i*21)+' 7l10 11 -10 11 -10 -11Z" fill="#2463c7"/>').join(''));
    const q=sub?x+' + '+y+' = '+t+'. 빨간 동그라미를 빼면 '+t+' − '+x+' = □':'모두 '+t+'개예요. '+t+' − '+x+' = '+y+'일 때 '+y+' + □ = '+t;
    return {q,pic,...num(R,sub?y:x,9,[t]),e:x+' + '+y+' = '+t+', '+y+' + '+x+' = '+t+', '+t+' − '+x+' = '+y+', '+t+' − '+y+' = '+x,
      g1:[step('두 가지 모양을 따로 세어 봐요.',sub?'파란 모양은 □개':'빨간 동그라미는 □개',sub?y:x),step('전체와 두 부분을 식으로 연결해요.',sub?t+' − '+x+' = □':y+' + □ = '+t,sub?y:x)]};
  }
  function strategy(R){
    const a=R.i(6,9),b=R.i(11-a,9),k=10-a,r=b-k,n=a+b;

    const alt=a===b?(a-1)+' + '+(b+1):b+' + '+a;
    const ch=['10 + '+r,'10 + '+b,'10 + '+(r-1),'10 + '+(r+1)];
    return {q:a+' + '+b+'에서 10을 먼저 만들었어요. 같은 값이 되는 식은?',a:ch[0],ch,
      m:MODEL.dots(a)+MODEL.dots(b,'#4494da'),
      e:a+' + '+b+' = 10 + '+r+' = '+n+'. '+(a===b?'하나를 옮겨도 합은 같아요. ':'두 수의 자리를 바꿔도 합은 같아요. ')+alt+' = '+n,
      g1:[step('먼저 10을 채워요.',a+' + □ = 10',k),step('옮기고 남은 수를 구해요.',b+' − '+k+' = □',r),pick('10과 남은 수를 더하는 식을 찾아요.','같은 값이 되는 식은 □')]};
  }
  function pattern(R){
    const pair=R.p([['🔵','🔺'],['🟩','🔵'],['⭐','🟩']]),[x,y]=mix(R,pair);
    const unit=mix(R,[x,x,y]).join(''),bad=[x+y+y,y+x+y,y+y+x];
    return {q:unit+' 순서로 세 칸씩 되풀이해요. 다음 세 칸은?',pic:'<div style="font-size:20px">'+unit+' ｜ '+unit+' ｜ ? ? ?</div>',
      ch:[unit,...bad],a:unit,e:'처음 세 칸 '+unit+'을 순서대로 반복해요.',
      g1:[step('세로줄 사이에 놓인 모양을 세어요.','한 묶음은 □개',3),pick('첫 묶음의 모양과 순서를 살펴봐요.','다음 세 칸은 □')]};
  }
  // 채점용 문항과 독립된 연습판. DOM을 새로 만들면 이전 연습 내용도 함께 사라진다.
  function practice(id){
    if(id==='1zPattern')return '<details class="g1lab"><summary>내 규칙 만들기 · 자유 연습</summary><div>두 모양을 모두 써서 세 칸을 만들고 두 번 더 이어 보세요.</div><div data-board></div><button type="button">🔵</button> <button type="button">🔺</button> <button type="button">한 칸 지우기</button> <button type="button">처음부터</button><div role="status"></div></details>';
    if(id==='2c')return '<details class="g1lab"><summary>시계 움직여 보기 · 자유 연습</summary><div data-board></div><button type="button">30분 전</button> <button type="button">30분 뒤</button><div role="status"></div></details>';
    if(id==='1zStrategy')return '<details class="g1lab"><summary>다른 방법으로 8 + 7 풀기</summary>8 + 2 + 5 = 15<br>5 + 3 + 7 = 15<br>7 + 7 + 1 = 15<br>어떤 방법이 편했나요?</details>';
    return '';
  }
  function bind(host,id){
    const card=host.querySelector('.qCard'),markup=practice(id);
    if(!card||!markup||card.querySelector('.g1lab'))return;
    card.insertAdjacentHTML('beforeend',markup);
    const box=card.querySelector('.g1lab'),board=box?.querySelector('[data-board]');
    if(!board)return;
    const msg=box.querySelector('[role=status]'),arr=[];
    let time=16;
    function draw(){
      if(id==='2c'){
        const h=Math.floor(time/2)||12,m=time%2*30;
        board.innerHTML=MODEL.clock(h,m);
        msg.textContent=h+'시'+(m?' 30분':'');
        return;
      }
      board.textContent=[0,3,6].map(i=>[0,1,2].map(j=>arr[i+j]||'□').join('')).join(' | ');
      msg.textContent=arr.length<3?'나만의 세 칸을 정해요.':new Set(arr.slice(0,3)).size<2?'처음 세 칸에 두 모양을 모두 넣어 보세요.':arr.some((v,i)=>v!==arr[i%3])?'처음 묶음과 순서를 비교해 봐요.':arr.length===9?'완성! 만든 규칙이 세 번 반복돼요.':'같은 순서로 이어 보세요.';
    }
    box.querySelectorAll('button').forEach((btn,i)=>{btn.onclick=()=>{
      if(id==='2c')time=(time+(i?1:23))%24;
      else if(i===3)arr.length=0;
      else if(i===2)arr.pop();
      else if(arr.length<9)arr.push(i===0?'🔵':'🔺');
      draw();
    };});
    draw();
  }
  function bridge(R,id){
    if(id<=27){
      const a=R.i(2,9),k=10-a,b=R.i(k+1,9),r=b-k,s=a+b;
      const g1=[step('10을 먼저 만들어요.',a+' + □ = 10',k),step('옮기고 남은 수는 얼마일까요?',b+' = '+k+' + □',r)];
      if(id===26)g1.push(step('남은 만큼 더해요.','10 + '+r+' = □',s));
      return {q:id===26?a+' + '+b+' = ?':a+' + '+b+' = 10 + □에서 □는 얼마일까요?',...num(R,id===26?s:r,id===26?18:9),
        pic:MODEL.dots(a)+MODEL.dots(b,'#4dabf7'),g1,e:a+' + '+k+' = 10. '+b+'개 중 '+r+'개가 남아요. 10 + '+r+' = '+s};
    }
    const k=R.i(1,9),d=10-k,hidden=id===29;
    return {q:hidden?'10 − □ = '+d+'에서 □는 얼마일까요?':'10 − '+k+' = ?',...num(R,hidden?k:d,10,[hidden?d:k]),
      m:dots(10,k),e:'10을 '+k+'과 '+d+'로 가를 수 있어요. 10 − '+k+' = '+d,
      g1:[step(hidden?'남은 점에 빼낸 점을 더하면 10개예요.':'빗금이 없는 점을 세어요.',hidden?d+' + □ = 10':'10 − '+k+' = □',hidden?k:d)]};
  }
  function hint(s,count){
    const eq=s.eq;
    if(count>1){
      if(s.choice)return '한 가지씩 확인해요. '+s.text;
      const a=Number(s.ans);
      if(a===0)return '하나도 남지 않으면 어떤 수로 나타낼까요?';
      if(Number.isInteger(a)&&a>0&&a<10)return '이만큼이에요. '+('●'.repeat(Math.min(5,a)))+(a>5?'  '+'●'.repeat(a-5):'');
      if(Number.isInteger(a)&&a>=10&&a<=100)return '10개씩 '+Math.floor(a/10)+'묶음과 낱개 '+a%10+'개를 수로 써 봐요.';
    }
    if(/바늘|시각|□시|□분/.test(eq))return '짧은바늘로 시를, 긴바늘로 분을 확인해요.';
    if(/묶음|낱개/.test(eq))return '10개씩 묶은 것과 남은 낱개를 따로 세어요.';
    if(/짝수|홀수|남는 구슬|남는 양말/.test(eq))return '둘씩 짝을 지어 하나가 남는지 살펴봐요.';
    if(/□\s*−/.test(eq))return '남은 수에 뺀 수를 더하면 처음 수예요.';
    if(/−\s*□/.test(eq))return '처음 수에서 남은 수를 빼 보세요.';
    if(/−/.test(eq))return '처음 수에서 빼는 수만큼 거꾸로 세어 봐요.';
    if(/\+\s*□|□\s*\+/.test(eq))return '아는 수부터 합까지 몇 번 더 세는지 살펴봐요.';
    if(/\+/.test(eq))return '한 수에서 다른 수만큼 이어 세어 봐요.';
    return s.choice?'보기를 하나씩 문제의 조건과 맞춰 보세요.':'무엇을 묻는지 살펴보고 한 번 더 해 봐요.';
  }
  // 숫자 보기만 단원 범위에 맞춘다. 식·단위·비교 대상은 그대로 둔다.
  function limitChoices(q,skill){
    if(q.ch.length!==4||!q.ch.every(x=>/^\d+$/.test(x)))return;
    const max=skill.s==='1-2'?100:skill.u===5?50:9;
    if(+q.a>max||!q.ch.some(x=>+x>max))return;
    const keep=q.ch.filter(x=>+x<=max);
    for(let d=1;keep.length<4&&d<=max;d++){
      for(const n of [+q.a-d,+q.a+d]){
        if(n>=0&&n<=max&&!keep.includes(String(n)))keep.push(String(n));
        if(keep.length===4)break;
      }
    }
    q.ch=keep;
  }
  return {limitChoices,hint,bridge,solve,step,pick,mix,num,blocks,dots,place,split,parity,pairs,market,playground,area,capacity,hundred,equal,family,strategy,pattern,practice,bind};
})();
