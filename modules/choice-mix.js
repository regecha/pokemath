// 보통 문제의 보기 섞기.
// 네 보기를 크기순으로 놓았을 때 정답이 늘 '둘째로 작은 수'처럼 같은 자리에 오면, 계산하지 않고 찍어서 맞힐 수 있다.
// 답이 계산으로 하나뿐인 유형(IDS)만 틀린 보기 한두 개를 다른 수로 바꾸어 정답의 크기 자리를 고르게 한다.
// 손대지 않는 것: 문제 글·정답·해설·보기 개수·정답 단추의 자리, 그리고 보기에서 골라야 하는 유형(약수·짝수·크기 비교·숫자 카드·자릿값·식·말 고르기).
const ChoiceMix=(()=>{
 const set=s=>new Set(s.trim().split(/\s+/));
 const IDS=set(`1a 1b 1c 1d 1e 1f 2b 2c 2d 2e 2f 2g 3b 3c 3d 4b2 4b3 4b4 4b5 4b6 4b7 4b8 4b9 4d 4e 5a 5b 5c 5d 5e 5f 5g 5i 6a 6b 6d 6g 6h 7a 7b 7c 7d 7e 7f 8a 8b 8c 8e 8f es:6수01-01-01 es:6수01-01-02 es:6수01-01-03
  es:6수01-01-04 es:6수01-01-05 es:6수01-01-06 es:6수01-02-01 es:6수01-02-02 es:6수01-02-05 es:6수01-03-01 es:6수01-03-02 es:6수01-03-03 es:6수01-03-04 es:6수01-03-05 es:6수01-04-01 es:6수01-04-03 es:6수01-04-04
  es:6수01-04-05 es:6수01-05-01 es:6수01-05-02 es:6수01-05-03 es:6수01-05-04 es:6수01-05-05 es:6수01-06-01 es:6수01-06-02 es:6수01-06-06 es:6수01-08-01 es:6수01-08-02 es:6수01-08-03 es:6수01-08-04 es:6수01-08-05
  es:6수01-08-06 es:6수01-08-07 es:6수01-09-01 es:6수01-09-02 es:6수01-09-03 es:6수01-09-04 es:6수01-09-05 es:6수01-09-06 es:6수01-09-07 es:6수01-09-08 es:6수01-09-09 es:6수01-10-01 es:6수01-10-02 es:6수01-10-03
  es:6수01-10-04 es:6수01-11-01 es:6수01-11-02 es:6수01-11-03 es:6수01-11-04 es:6수01-11-05 es:6수01-11-06 es:6수01-11-07 es:6수01-11-08 es:6수01-11-10 es:6수01-12-01 es:6수01-12-02 es:6수01-12-03 es:6수01-13-01
  es:6수01-13-02 es:6수01-13-03 es:6수01-13-04 es:6수01-13-05 es:6수01-13-06 es:6수01-14-01 es:6수01-14-02 es:6수01-14-03 es:6수01-14-04 es:6수01-15-01 es:6수01-15-02 es:6수01-15-03 es:6수01-15-04 es:6수01-15-05
  es:6수01-15-06 es:6수01-15-07 es:6수01-15-09 1h 1i 1j 1k 1l 1m 2j 2k 2l 2m 2n 2o 2p 2q 2s 2t 1y202 1y205 1y206 1y208 1y209 1y212 1y213 1y214 1y215 1y221 1y222 1y226 1y227 1y228 1y229 1y230 1y231 1y232
  1y233 1y234 1y235 3e 3g 3h 3i 3j 3k 3l 3m 3p 3q 4g 4h 4i 4j 4k 4l 4m 4n 5j 5k 5l 5m 5n 5o 5p 6i 6j 6k 6l 6o 7i 7j 7l 7n 7o 7q 7r 7s 7t 7w 7y 7z 7za 8g 8h 8j 8k 8n 8o 8p 8ab 8r 8s 8t 8u 8v 8w 9a 9c 9d
  9e 9f 9g 9h 9i 9k 9l 9m 10a 10b 10c 10f 10g 10i 10j 11a 11b 11f 11g 11h 11j 11k 11l 11m 11o 11p 11q 11r 11t 11u 12a 12b 12c 12f 12g 12h 12i 12j 12m 12n 13e 13f 13i 13j 13k 13l 13m 13n 13o 13p 13q 13r
  13s 14b 14c 14d 14f 14g 14j 14k 14n 14r 14u 14w 15a 15b 15c 15d 15e 15f 15h 15i 15l 15m 15n 15p 15t 15v 15w 15x 15y 15z 16a 16b 16c 16d 16e 16f 16i 16k 17b 17c 17g 17j 18a 18e 18h 1x02 1x04 1x12 1x15
  1x16 1x21 1x22 1x24 1x25 1x26 19d 19e 19g 19j 19m 20f 20g 20i 20k 20l 20n 2x01 2x02 2x04 2x05 2x13 2x14 2x17 2x19 2x20 2x21 2x24 2x25 2x30 2x31 2x34 2x35 2x37 2x38 2x39 2x41 2x42 2x43 2x44 2y201 2y202
  2y204 2y205 2y206 2y207 2y209 2y210 2y213 2y214 2y217 2y218 2y220 2y221 2y226 2y228 2y233 2y235 2y236 2y238 2y239 2y240 21a 21c 21d 21g 21h 21i 21k 21l 21q 21r 21s 21v 21w 22a 22c 22d 22f 22i 22l 22n
  22s 22x 22y 22aa 3x01 3x02 3x03 3x04 3x06 3x07 3x08 3x11 3x12 3x14 3x15 3x16 3x21 3x22 3y201 3y202 3y203 3y204 3y205 3y206 3y207 3y208 3y209 3y210 3y211 3y212 3y213 3y214 3y215 3y216 3y219 3y222 3y223
  3y224 3y225 3y226 3y227 3y228 23d 23e 23h 23l 23m 23p 24b 24c 24f 24h 24i 24l 5x01 5x02 5x03 5x04 5x05 5x07 5x08 5x09 5x10 5x11 5x12 5x13 5x14 5x15 5x16 5y202 5y203 5y204 5y205 5y206 5y207 5y208 5y209
  5y210 5y211 5y212 5y217 25b 25c 25d 25f 25i 25j 25m 25o 25p 25r 25w 25x 25aa 25ab 25ad 25ae 25ah 25ai 25aj 26b 26d 26f 26g 26k 26m 26n 26p 26q 26r 26u 26v 26w 26x 26y 26aa 26ab 26ac 26ad 26af 26ag
  26ah 26ai 26al 6x04 6x05 6x06 6x07 6x10 6x11 6x12 6y201 6y204 6y209 6y210 6y211 dp11b dp12a dp12b dp21a dp21b dp22a dp22b dp31a dp31b dp32a dp32b dp41a dp41b dp42a dp42b dp42c dp51a dp51b dp51c dp52a
  dp52b dp52c dp61a dp61b dp61c dp62a dp62b dp62c dp11c dp12c dp22c dp51e dp62d 27b 27c 27e 27g 27i 27k 27l 27o 27p 27s 27t 27u 27v 28a 28b 28e 28g 28h 28j 28l 28m 28n 28p 28r 4x02 4x03 4x26 4x07 4x08
  4x09 4x10 4x11 4x13 4x15 4x16 4x17 4x19 4x21 4x22 4x23 4x25 4y201 4y202 4y203 4y206 4y208 4y209 4y210 4y211 4y212 4y213 4y214 4y225 4y216 4y217 4y218 4y219 4y220 4y221 4y222 4y224 1zEqual 1zFamily
  2zCarry 2zEqual 2zSort 2zTime 3zCarry 3zEstimate 3zProduct 3zTon 3zSurvey 4zStrip 5zOrder 5zHeight 6zShare 6zNet 6zPoint 6zLayers 6zPortion 6zLeft 6zShareRatio 6zSpin`);
 // 10배, 100배로 틀리는 문제: 새 보기도 정답의 10배, 1/10 꼴로
 const TENS=set('7a 7i 7j 8k 24h 25m 26k 26q 26x 27c 4x26 5x11 25ah');
 // 문제에서 나올 수 있는 가장 큰 값(빈칸의 숫자는 9, 시계의 숫자는 12처럼)
 const CAP={'1y212':9,'1y227':9,'4i':9,'5c':9,'19e':9,'21a':9,'21l':9,'22a':9,'22d':9,'27b':9,'27g':9,'28h':9,'2x19':9,'2x38':9,'3y202':9,'2y218':12,'2y238':11,'2y236':28,dp22c:28,'3y216':60,'8k':70};
 // 보기 사이의 간격을 맞출 문제: 시계의 두 바늘은 30°, 삼각자는 15°, 시각은 30분, 비커와 저울은 눈금 한 칸
 const STEP={'14j':30,'27e':15,'2c':30,dp12b:30,'22y':50,'3y222':100};
 // 계산 결과가 1처럼 딱 떨어져도 보기는 1 1/9, 8/9처럼 분수로 바꿀 문제
 const FR=set('8a 8c 28e 5y202 5y203 5y204 5y205');
 // 어림한 자리만 바꾸어 틀리는 문제(올림·버림·반올림): 백의 자리, 천의 자리
 const ROUND={'es:6수01-03-01':100,'es:6수01-03-02':100,'es:6수01-03-03':100,'es:6수01-03-05':1000};
 // 배운 수의 범위(1만은 4학년에서 처음 배운다)
 const LEARNED={'1-2':100,'2-1':999,'2-2':9999,'3-1':9999,'3-2':9999};
 const BIG={km:1000,m:100,cm:10,L:1000,kg:1000,t:1000,시간:60,분:60,시:60};
 const EPS=1e-9,num=s=>+String(s).replace(/,/g,'');
 // 문제 글에 나온 수(원주율·단위 설명 괄호는 뺌)
 function given(q){
  const t=String(q).replace(/<[^>]+>/g,' ').replace(/(\d),(?=\d{3})/g,'$1').replace(/\([^()]*(?:=|율|:)[^()]*\)/g,' ');
  return (t.match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?/g)||[]).map(x=>{const m=x.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);return m?(+m[1]||0)+m[2]/m[3]:+x;});
 }
 function read(c){
  let m;
  if((m=c.match(/^((?:오전|오후|낮|밤|새벽) )?(\d+) ?(시간|시|분|km|m|cm|L|kg|t) (\d+) ?(분|초|m|cm|mm|mL|g|kg)$/))||(m=c.match(/^((?:오전|오후|낮|밤|새벽) )?(\d+)(시)$/)))return {k:'c',pre:m[1]||'',b:m[3],s:m[5]||'',F:BIG[m[3]],v:m[2]*BIG[m[3]]+(+m[4]||0),c};
  if(m=c.match(/^(?:(\d+) )?(\d+)\/(\d+)(\D*)$/))return +m[3]?{k:'f',D:+m[3],mx:!!m[1],suf:m[4],v:(+m[1]||0)+m[2]/m[3],n:+m[2],c}:null;
  if(m=c.match(/^(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(\D*)$/))return {k:'n',suf:m[3],dec:(m[2]||'.').length-1,v:num(m[1]+(m[2]||'')),co:m[1].includes(','),big:num(m[1])>=1000,c};
  return null;
 }
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const unit=v=>{let u=1;while(v>0&&v%10===0){v/=10;u*=10;}return u;};
 function mix(q,skill,order){
  const id=skill.id,n=q.ch.length;
  if(!IDS.has(id)||q.cmp||n<3||n>4)return;
  const A=read(q.a);if(!A)return;
  let W=order.filter(c=>c!==q.a).map(read);
  if(W.length!==n-1||W.some(w=>!w||(A.k==='c')!==(w.k==='c')||(A.k==='c'?w.b!==A.b||w.pre!==A.pre:w.suf!==A.suf)))return;
  const R=mkRng(hashStr(id+'|'+q.q+'|'+q.ch.join('|')+'|'+String(q.pic||'').length)),first=W[0];
  const G=given(q.q),N=Math.max(0,...G);
  const m=W.length,t=Math.floor(R()*(m+1)),r=W.filter(w=>w.v<A.v).length,up=t<r;
  const [most,hi,lo]=top(id,skill,q,A,N);
  for(let k=Math.min(m>2?2:1,Math.abs(t-r));k>0;k--){
   const can=W.filter(w=>!w.nw&&(up?w.v<A.v:w.v>A.v));
   // 나올 수 없는 값(전체보다 큰 값, 반 개)부터 바꾸고, 그다음은 뒤에 적힌 보기부터. 맨 앞의 보기는 가장 흔한 실수라서 되도록 남긴다
   const out=can.find(w=>w.v>most+EPS||(id==='12f'&&w.dec))||can[can.length-1];
   if(!out||(out===first&&!(Math.abs(out.v-A.v)<=1+EPS&&A.k==='n')&&R()<.5))break;
   const rest=W.filter(w=>w!==out),c=make(id,skill,q,A,rest,W,up,hi,lo,G,R);
   if(!c)break;
   q.ch[q.ch.indexOf(out.c)]=c.c;if(q.mis)delete q.mis[out.c];
   W=rest.concat({...read(c.c),nw:1});
  }
  // 백분율 정답이 100% 미만일 때 100%를 넘는 오답 보기가 남지 않도록 보정
  if(A.suf.includes('%')&&A.v<100){
   for(const out of W.filter(w=>w.v>100+EPS)){
    const rest=W.filter(w=>w!==out);
    const c=make(id,skill,q,A,rest,W,true,hi,lo,G,R)||make(id,skill,q,A,rest,W,false,hi,lo,G,R);
    if(!c)continue;
    q.ch[q.ch.indexOf(out.c)]=c.c;if(q.mis)delete q.mis[out.c];
    W=rest.concat({...read(c.c),nw:1});
   }
  }
 }
 // [나올 수 있는 가장 큰 값, 새 보기로 어색하지 않은 가장 큰 값, 가장 작은 값]
 function top(id,skill,q,A,N){
  const t=String(q.q).replace(/<[^>]+>/g,' ');let hi=CAP[id]>=A.v?CAP[id]:Infinity,lo=0;
  if(A.k==='c')return [Infinity,A.b==='시'?(A.pre==='오전 '?11*60+59:12*60+59):Infinity,0]; // 오전은 11시 59분까지
  if(A.v<100&&/%|퍼센트|백분율/.test(A.suf+t)&&(A.suf.includes('%')||/몇 %|백분율로/.test(t)))hi=Math.min(hi,99);
  if(/점수|몇 점/.test(t)&&A.v<=100)hi=Math.min(hi,100);
  if(A.suf.includes('°')||/몇 도/.test(t))hi=Math.min(hi,A.v<180?179:359);
  if(A.k==='n'&&skill.s==='1-1')hi=Math.min(hi,skill.u===5?50:9);
  if(A.k==='f'&&A.v<1)hi=Math.min(hi,1-EPS);
  if(id==='1y205')hi=(t.split('중')[0].match(/\d+/g)||[]).length; // 늘어놓은 수의 개수까지만
  if(id==='1y209')hi=(t.match(/[🔺🔵🟥]/gu)||[]).length;
  if(/변은|꼭짓점|곧은 선|뾰족한/.test(t)&&/^[12]/.test(skill.s))lo=2;
  if(id==='8k')lo=.001;
  if(A.v>12&&!TENS.has(id))lo=A.v*.25;
  if(A.v>1&&/(?:대분수|가분수\))로/.test(t)&&!/또는 대분수/.test(t))lo=1+EPS;
  const most=hi;
  if(A.k==='n'&&LEARNED[skill.s]>=A.v)hi=Math.min(hi,LEARNED[skill.s]);
  if(id==='7a')return [most,A.v*100,lo];
  if(TENS.has(id)||CAP[id]>=A.v)return [most,hi,lo];
  if(N>A.v+EPS&&!/%/.test(A.suf))return [most,Math.min(hi,N*(1-1e-7)-EPS),lo]; // 답보다 큰 수가 문제에 있으면 그 수를 넘지 않게
  return [most,Math.min(hi,Math.max(A.v*1.6,A.v<12&&A.k==='n'?A.v+5:0)),lo];
 }
 function make(id,skill,q,A,rest,W,up,hi,lo,G,R){
  const used=v=>Math.abs(v-A.v)<EPS||W.some(w=>Math.abs(w.v-v)<EPS),L=[];
  const near=v=>1/(1+Math.abs(v-A.v)/(A.v*.25+(A.k==='n'?2*10**-A.dec:A.k==='f'?.3:5)));
  const add=(v,c,w)=>{if(v>EPS&&v>=lo-EPS&&v<=hi+EPS&&(up?v>A.v+EPS:v<A.v-EPS)&&!used(v)&&!L.some(x=>x.c===c))L.push({v,c,w:w*near(v)});else{const o=L.find(x=>x.c===c);if(o)o.w+=w*near(v)*.5;}};
  if(A.k==='c')times(id,A,rest,W,add);
  else if(A.k==='f')fracs(id,q,A,rest,W,add);
  else if(FR.has(id)&&W.some(w=>w.k==='f'))whole(q,A,rest,add);
  else nums(id,skill,q,A,rest,W,G,add);
  if(!L.length)return null;
  let x=R()*L.reduce((s,o)=>s+o.w,0);for(const o of L)if((x-=o.w)<=0)return o;return L[L.length-1];
 }
 function nums(id,skill,q,A,rest,W,G,add){
  const ds=id==='12f'?0:Math.max(A.dec,...W.map(w=>w.k==='n'&&Math.abs(w.v-A.v)<=A.v*.6?w.dec:0)),Q=10**ds,a=Math.round(A.v*Q);
  const comma=[A,...W].some(w=>w.co)||![A,...W].some(w=>w.k==='n'&&w.big);
  const say=v=>{const [i,d]=String(+v.toFixed(6)).split('.');return (comma?i.replace(/\B(?=(\d{3})+$)/g,','):i)+(d?'.'+d:'')+A.suf;};
  if(ROUND[id]){ // 버림한 값, 올림한 값, 한 자리 아래나 위까지 나타낸 값
   const x=G[0],p=ROUND[id];[[p,3],[p/10,1.6],[p*10,.8]].forEach(([k,w])=>{const d=Math.floor(x/k)*k;add(d,say(d),w);add(d+k,say(d+k),w);if(k===p){add(d-k,say(d-k),1);add(d+2*k,say(d+2*k),1);}});return;
  }
  if(TENS.has(id)&&!(id==='5x11'&&A.v<=12)){for(let k=1;k<=3;k++){add(A.v*10**k,say(A.v*10**k),1/k);const v=+(A.v/10**k).toFixed(6);if(Number.isInteger(v)||W.some(w=>w.dec)||id==='25ah')add(v,say(v),1/k);}return;}
  const S=new Map(),st=(s,w)=>{s=Math.round(s);if(s>0)S.set(s,(S.get(s)||0)+w);},gap=STEP[id]?STEP[id]*Q:0,u=unit(a);
  if(gap){st(gap,3);st(2*gap,2);st(3*gap,1);}
  else if(id==='7b'){st(G[1],4);st(2*G[1],2);} // 한 번 더 뛰거나 덜 뛴 값
  else if(/3\.14/.test(q.q)&&Math.abs(A.v/3.14-Math.round(A.v/3.14))<1e-6){for(let k=1;k<=4;k++)st(3.14*Q*k,4-k*.6);}
  else if(/3\.14/.test(q.q)&&A.v>=5){[[1,2],[2,2],[3,1],[4,1],[10,2]].forEach(([k,w])=>{if(k<=A.v*.5)st(k*Q,w);});}
  else{
   const mul=!A.dec&&G.length===2&&G.every(Number.isInteger)&&Math.abs(G[0]*G[1]-A.v)<EPS&&G[0]>1&&G[1]>1;
   if(mul){const [x,y]=G;st(x*unit(y),5);st(y*unit(x),5);st(2*x*unit(y),1.5);st(2*y*unit(x),1.5);} // 한 묶음 더 세거나 덜 센 값
   const fine=W.filter(w=>w.k==='n'&&Math.round(w.v*Q)%u).length>1; // 정답보다 더 작은 자리까지 있는 보기가 하나뿐이면 그 간격은 드물게만 쓴다
   W.forEach(w=>{const d=Math.abs(w.v-A.v)*Q;if(w.k==='n'&&d<=Math.max(a*.5,a<=12?3:0)+EPS&&Math.abs(d-Math.round(d))<1e-6){if(fine||Math.round(d)%u===0)st(d,mul?1:3);}});
   if(a<=12&&Q===1&&!mul){st(1,3);st(2,2);st(3,1);}
   else{[[1,1.5],[2,1],[3,.3],[10,1],[20,.5],[100,.6]].forEach(([k,w])=>{if(k*u<=a*.5)st(k*u,mul?w*.4:w);});}
  }
  [A,...rest.filter(w=>w.k==='n'&&Math.abs(w.v-A.v)<=Math.max(A.v*.6,3)&&!(w.dec>ds))].forEach(b=>S.forEach((w,s)=>[1,-1].forEach(g=>{
   const v=Math.round(b.v*Q)+g*s;if(v<=0||(gap&&v%gap))return;
   if(/[두세네] 자리 수/.test(q.q)&&String(v).length!==String(a).length)return;
   add(v/Q,say(v/Q),w*(b===A?1:1.5));
  })));
 }
 function fracs(id,q,A,rest,W,add){
  const D=A.D,a=Math.round(A.v*D),all=[A,...W].filter(w=>w.k==='f'),mixed=all.some(w=>w.mx),raw=W.some(w=>w.k==='f'&&gcd(w.n,w.D)>1)&&!/기약|약분/.test(q.q)||gcd(A.n,D)>1;
  const say=v=>v<D||!mixed?v+'/'+D+A.suf:Math.floor(v/D)+' '+v%D+'/'+D+A.suf,ok=v=>v>0&&v%D&&(raw||gcd(v,D)===1);
  const S=[[1,3],[2,2],[3,1],[4,.6],[5,.4]];if(A.v>1)S.push([D,3],[2*D,.8]);
  [A,...rest.filter(w=>w.k==='f'&&w.D===D)].forEach(b=>S.forEach(([s,w])=>[1,-1].forEach(g=>{const v=Math.round(b.v*D)+g*s;if(ok(v))add(v/D,say(v),w*(b===A?1:1.3));})));
  // 정답이 1/9 같은 단위분수이거나 같은 분모로는 새 보기를 만들기 어려울 때: 분모가 다른 분수
  if(A.v<1)for(let d=Math.max(2,D-3);d<=D+4;d++)if(d!==D&&A.n<d&&gcd(A.n,d)===1)add(A.n/d,A.n+'/'+d+A.suf,(A.n===1?2.4:.35)/Math.abs(d-D));
 }
 // 딱 떨어지는 답(1, 3 …) 둘레의 분수
 function whole(q,A,rest,add){
  const D=Math.max(...(String(q.q).match(/\d+\/\d+/g)||['0/0']).map(x=>+x.split('/')[1]));if(D<2)return;
  const say=v=>v<D?v+'/'+D+A.suf:Math.floor(v/D)+' '+v%D+'/'+D+A.suf;
  [A,...rest.filter(w=>w.k==='f'&&w.D===D)].forEach(b=>[[1,3],[2,2],[3,1]].forEach(([k,w])=>[1,-1].forEach(g=>{const v=Math.round(b.v*D)+g*k;if(v>0&&v%D&&gcd(v,D)===1||v>0&&v%D&&A.v===1)add(v/D,say(v),w);})));
 }
 function times(id,A,rest,W,add){
  const F=A.F,clock=A.b==='시',one=[A,...W].some(w=>w.v%F===0),S=new Map(),st=(s,w)=>S.set(s,(S.get(s)||0)+w);
  const g=[A,...W].reduce((x,w)=>gcd(x,w.v),F),u=Math.max(g,F===60?(A.v%5?1:5):unit(A.v%F||F));
  if(STEP[id]){st(30,3);st(60,3);}
  else{W.forEach(w=>{const d=Math.abs(w.v-A.v);if(d<=Math.max(A.v*.5,F))st(d,3);});st(F,2);[[1,1],[2,1],[10,1]].forEach(([k,w])=>{if(u*k<F)st(u*k,w);});}
  const say=v=>A.pre+(clock?`${Math.floor(v/F)}시${v%F?' '+v%F+'분':''}`:A.c.replace(/^\d+/,Math.floor(v/F)).replace(/ \d+/,' '+v%F));
  [A,...rest].forEach(b=>S.forEach((w,s)=>[1,-1].forEach(d=>{const v=b.v+d*s;if(v<F||(v%F===0&&!(one&&clock)))return;add(v,say(v),w*(b===A?1:1.5));})));
 }
 return {mix,IDS};
})();
