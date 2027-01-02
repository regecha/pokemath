// 최상위 심화 전용 레지스트리. 기존 SK/SKM 및 저장 버전은 변경하지 않는다.
const TopMath=(()=>{
 const families=new Map();
 function register(f){
  if(!f||!/^top[1-6]_[a-z0-9_]+$/i.test(f.id)||families.has(f.id)||!/^([1-6])-[12]$/.test(f.sem)||!Number.isInteger(f.unit)||f.unit<1||typeof f.generate!=='function'||![2,3].includes(f.level)||typeof f.standard!=='string')throw Error('최상위 유형 등록 오류: '+(f&&f.id));
  families.set(f.id,Object.freeze({...f}));
  // 기존 오개념 통계에는 유형별 묶음만 저장하고, 실제 선택별 해설은 문항 자체에 둔다.
  if(typeof ES_MIS!=='undefined')ES_MIS['TOP:'+f.id]={l:'심화 · '+f.name,n:'문제의 조건, 중간 계산, 최종 질문을 차례로 확인해요.'};
 }
 const list=()=>Array.from(families.values());
 const get=id=>families.get(id);
 const clean=v=>typeof JOSAFIX==='function'?JOSAFIX(String(v)):String(v);
 const equivalent=(a,b)=>{
  if(a===b)return true;
  if(typeof numVal!=='function')return false;
  const x=numVal(a),y=numVal(b);return x!=null&&y!=null&&Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<1e-9;
 };
 const anchorValid=f=>typeof SKM!=='undefined'&&SKM[f.anchor]&&SKM[f.anchor].s===f.sem&&SKM[f.anchor].u===f.unit;
 // 보기를 크기순으로 놓았을 때 정답이 늘 가운데(또는 늘 가장 큰 수)이면 계산하지 않고 찍어서 맞힐 수 있다.
 // 수로 답하는 문제는 절반쯤 보기 하나를 다른 수로 바꾸어 정답의 크기 자리를 섞는다. 카드나 힌트에서 골라야 하는 유형은 그대로 둔다
 const KEEP_CH=/^top(1_(omitcard|pairten|repairpattern|secretnum|digitclue|tensclue|parityclue|cardtwo)|2_(fourcards|zerocard)|3_decorder|4_(cards|nearcard|tenscale|nearmultiple))$/;
 function mixRank(id,a,ch,fb,R,most){ // most: 이 문제에서 나올 수 있는 가장 큰 값(점수 100, 표의 끝 수 등)
  if(ch.length<4||KEEP_CH.test(id)||R.r()>.48)return;
  const gcd=(x,y)=>y?gcd(y,x%y):x,fr=a.includes('/'),ai=ch.indexOf(a),P=ch.map(c=>c.match(fr?/^(?:(\d+) )?(\d+)(?:\/(\d+))?$/:/^(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(원|°|%|일)?$/));
  if(P.some(m=>!m))return;
  const unit=fr?'':P[ai][3]||'';if(!fr&&P.some(m=>(m[3]||'')!==unit))return;
  const top=m=>fr?(+m[1]||0)*(m[3]||1)+ +m[2]:+(m[1].replace(/,/g,'')+(m[2]||'')),X=P.map(m=>top(m)/(fr&&m[3]||1));
  const up=X.filter(v=>v<X[ai]).length%2===1; // 정답보다 작은 보기가 1개나 3개면 더 큰 수를, 0개나 2개면 더 작은 수를 넣는다
  const out=ch.map((c,i)=>i).filter(i=>i!==ai&&(up?X[i]<X[ai]:X[i]>X[ai])).pop(),rest=P.filter((m,i)=>i!==out);
  // 남은 보기를 같은 크기의 조각 수로 바꾼다: 분수는 정답의 분모, 소수는 가장 긴 소수 자리
  const D=fr?+P[ai][3]:10**Math.max(...rest.map(m=>(m[2]||'.').length-1)),V=rest.map(m=>fr?top(m)*D/(m[3]||1):Math.round(top(m)*D)),A=V[rest.indexOf(P[ai])],side=v=>up?v>A:v<A;
  const imp=fr&&!ch.some(c=>c.includes(' '))&&P.some(m=>+m[2]>+m[3]); // 보기가 모두 가분수이면 새 보기도 가분수로
  const gap=fr?1:V.reduce((x,v)=>gcd(x,Math.abs(v-A)),0),step=!up&&gap>=A?[1000,500,100,50,10,5,2].find(x=>x<A&&A%x===0)||1:gap; // 보기끼리의 차에 맞춘 간격(혼자만 끝자리가 달라 보이지 않게)
  const near=[A,...V.filter(v=>side(v)&&Number.isInteger(v))],far=Math.max(2,Math.floor(A*.35/step)),max=(most?most+.01:({'°':180,'%':100,'일':32})[unit]||Infinity)*D;
  for(let k=0;k<24;k++){
   const b=R.p(near),v=b+step*R.i(1,far)*(b===A?(up?1:-1):R.p([1,-1]));
   if(v<=0||v>=max||(v===1&&D===1&&A>3)||!side(v)||V.some(x=>Math.abs(x-v)<1e-9)||(fr&&(v%D===0||gcd(v,D)!==gcd(A,D))))continue;
   const t=fr?imp?v+'/'+D:kit.mixed(v,D):String(+(v/D).toFixed(4)),c=(ch.some(x=>x.includes(','))?kit.co(t):t)+unit;
   delete fb[ch[out]];ch[out]=c;fb[c]='어디에서 달라졌는지 한 단계씩 다시 확인해요.';return;
  }
 }
 function make(id,rng){
  const f=get(id);if(!f||!anchorValid(f)||typeof rng!=='function')return null;
  const R={i:(a,b)=>a+Math.floor(rng()*(b-a+1)),p:a=>a[Math.floor(rng()*a.length)],r:rng};
  const stepKey='g'+f.sem[0];
  for(let k=0;k<60;k++){
   let raw;try{raw=f.generate(R);}catch(err){continue;}
   if(!raw||typeof raw.q!=='string'||typeof raw.e!=='string'||raw.a==null||!Array.isArray(raw.ch)||raw.ch.length<2||raw.ch.length>4||!Array.isArray(raw[stepKey])||raw[stepKey].length<2||!raw.feedback)continue;
   const a=clean(raw.a),ch=raw.ch.map(clean),feedback={};
   if(ch.filter(x=>x===a).length!==1||ch.some((x,i)=>!x||ch.slice(0,i).some(y=>equivalent(x,y))))continue;
   raw.ch.forEach((c,i)=>{if(ch[i]!==a&&Object.prototype.hasOwnProperty.call(raw.feedback,String(c)))feedback[ch[i]]=clean(raw.feedback[String(c)]);});
   if(ch.some(c=>c!==a&&(!feedback[c]||typeof feedback[c]!=='string')))continue;
   mixRank(f.id,a,ch,feedback,R,raw.most);
   const steps=raw[stepKey];
   if(steps.some(z=>!z||typeof z.text!=='string'||typeof z.eq!=='string'||(z.eq.match(/□/g)||[]).length!==1||(!z.pick&&!/^-?\d+(?:\.\d+)?$/.test(String(z.ans)))))continue;
   const q={q:clean(raw.q),a,ch,e:clean(raw.e),[stepKey]:steps.map(z=>({...z,text:clean(z.text),eq:clean(z.eq),...(z.pick?{}:{ans:String(z.ans)})})),topId:f.id,topFeedback:feedback,topHints:Array.isArray(raw.hints)?raw.hints.slice(0,3).map(clean):undefined,sk:f.anchor,deep:1,tier:'H'};
   if(typeof raw.pic==='string'&&raw.pic)q.pic=raw.pic;
   if(typeof raw.m==='string'&&raw.m)q.m=raw.m;
   if(q.pic&&q.pic.length>6000)continue; // 오답노트에도 그대로 남길 수 있는 범위
   q.mis=Object.fromEntries(ch.filter(c=>c!==a).map(c=>[c,'TOP:'+f.id]));
   const img=(q.pic||'')+(q.m||''),sig=typeof hashStr==='function'?hashStr(img).toString(36):String(img.length);
   q.key=f.anchor+'|top|'+f.id+'|'+stripTags(q.q)+'|'+sig+'|'+q.a;
   for(let i=ch.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[ch[i],ch[j]]=[ch[j],ch[i]];}
   if(ch.every(c=>/^[①-④]$/.test(c)))ch.sort(); // 그림 번호를 고르는 문제는 보기를 ①②③④ 차례로
   return q;
  }
  return null;
 }
 function eligible(pool){const ids=new Set((pool||[]).map(sk=>typeof sk==='string'?sk:sk.id));return list().filter(f=>!f.retired&&ids.has(f.anchor)&&anchorValid(f));} // retired: 새로 내지는 않고 예전 오답노트만 열어 준다
 // level: 지금 걸음(2 심화, 3 최상위). 그 단계 유형을 네 배 자주 뽑고, 방금 나온 유형은 되도록 피한다
 // only: 방금 틀렸을 때. 그 단계 유형만 내고, 없으면 null을 돌려주어 다른 심화 문제를 내게 한다
 function pick(pool,rng,recent=[],level=0,only=false){
  const fs=eligible(pool);if(!fs.length)return null;
  const last=recent.map(k=>String(k).split('|')).filter(k=>k[1]==='top').map(k=>k[2]).reverse();
  let p=fs;for(let n=Math.min(6,fs.length-1);n>0;n--){const used=new Set(last.slice(0,n)),rest=fs.filter(f=>!used.has(f.id));if(rest.length){p=rest;break;}}
  if(only){const prev=String(recent[recent.length-1]||'').split('|')[2];p=p.filter(f=>f.level===level);if(!p.length)p=fs.filter(f=>f.level===level&&f.id!==prev);if(!p.length)return null;}
  const w=f=>f.level===level?4:1,all=p.reduce((s,f)=>s+w(f),0);
  for(let i=0;i<12;i++){
   let r=rng()*all,f=p[p.length-1];for(const x of p){r-=w(x);if(r<0){f=x;break;}}
   const q=make(f.id,rng);
   if(q&&(!recent.includes(q.key)||i>=10))return q;
  }
  return null;
 }
 // 심화 도전에서 최상위 문제를 낼 비율. 함께 나올 심화 문제가 몇 종류 없는 단원에서는 같은 문제만 되풀이되지 않게 더 높인다
 function share(pool,others,level){const n=eligible(pool).length;return n?Math.max(level===3?.8:.6,n/(n+others)):0;}
 function name(q){const f=q&&get(q.topId);return f?f.name:'';}
 function label(q){const f=q&&get(q.topId);return f?(f.level===3?'최상위 도전':'심화 도전'):'';}
 function feedback(q,c){return q&&get(q.topId)&&c!==q.a&&q.topFeedback&&Object.prototype.hasOwnProperty.call(q.topFeedback,c)?q.topFeedback[c]:'';}
 function hints(q){
  if(!q||!get(q.topId))return null;
  if(Array.isArray(q.topHints)&&q.topHints.length===3&&q.topHints.every(v=>typeof v==='string'&&v.trim()))return q.topHints;
  const steps=q['g'+get(q.topId).sem[0]]||[];
  // 풀이 전에는 빈칸의 답과 선택지 해설이 아닌 첫 전략만 사용한다.
  const first=steps[0]&&!steps[0].pick?steps[0].text:'묻는 것에 밑줄을 긋고 조건을 하나씩 표시해요.';
  return [first,'첫 단계에서 구한 값을 다음 조건과 연결해 보세요. 마지막에 무엇을 구하는지 다시 읽어요.','고른 답을 처음 조건에 넣어 보고 모든 조건에 맞는지 확인해요.'];
 }
 function timed(){
  try{if(typeof B!=='undefined'&&B&&!B.over&&(B.coop||B.pvp||B.t2||B.rl||B.rl2))return true;}catch(e){}
  try{if(typeof window!=='undefined'&&window.CLASS_RAID&&window.CLASS_RAID.isActive&&window.CLASS_RAID.isActive())return true;}catch(e){}
  return false;
 }
 function snapshot(e){return !!(e&&e.x&&get(e.x.topId)&&e.sk===get(e.x.topId).anchor&&typeof e.k==='string'&&e.k.startsWith(e.sk+'|top|'+e.x.topId+'|'));}
 // ---- 새 유형 공용 도구: 보기·풀이 단계·그림을 같은 모양으로 만든다 ----
 const kit=(()=>{
  const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
  const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i),sum=a=>a.reduce((x,y)=>x+y,0);
  const perms=(a,k=a.length)=>k===0?[[]]:a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i),k-1).map(r=>[x,...r]));
  const combos=(a,k)=>k===0?[[]]:a.flatMap((x,i)=>combos(a.slice(i+1),k-1).map(r=>[x,...r]));
  const mix=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R.i(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
  const some=(R,a,n)=>mix(R,a).slice(0,n);
  const need=c=>{if(!c)throw Error('조건 다시 뽑기');};
  const frac=(n,d)=>{const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):n>d?Math.floor(n/d)+' '+n%d+'/'+d:n+'/'+d;};
  const mixed=(n,d)=>n%d===0?String(n/d):n>d?Math.floor(n/d)+' '+n%d+'/'+d:n+'/'+d; // 약분하지 않은 대분수
  const dec=n=>String(+(+n).toFixed(4));
  const co=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  const jo=(w,p)=>typeof J==='function'?J(w,p):w+p[0]; // '사과','이가' → 사과가
  const be=w=>typeof hasJong==='function'&&hasJong(String(w))?'이에요':'예요'; // 단위 뒤: 3(개)+be('개')
  // 틀린 보기는 [값, 까닭]을 앞에서부터 3개만 쓴다. 정답과 같은 값·음수·빈 값은 저절로 빠진다.
  const item=(q,a,bad,e,steps,pic,min=4)=>{
   a=String(a);const ch=[a],feedback={};
   for(const [v,why] of bad){const s=String(v);if(v==null||!s||/^-|NaN|undefined|Infinity/.test(s)||ch.some(c=>equivalent(c,s)))continue;ch.push(s);feedback[s]=why;if(ch.length===4)break;}
   need(ch.length>=min);
   return {q,a,ch,feedback,e,steps:steps.map(([text,eq,ans])=>ans===undefined?{text,eq,pick:true}:{text,eq,ans:String(ans)}),pic};
  };
  const reg=(id,sem,unit,anchor,level,name,code,hints,gen)=>register({id,sem,unit,anchor,level,name,standard:'['+code+']',generate(R){const o=gen(R);return {...o,['g'+sem[0]]:o.steps,hints};}});
  // 그림
  const INK='#33455e';
  const svg=(w,h,label,body,mw)=>`<svg class="mdl" role="img" aria-label="${label}" viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${Math.min(mw||Math.min(360,Math.round(w*1.2)),Math.round(176*w/h))}px">${body}</svg>`; // 그림이 너무 길어져 보기를 밀어내지 않게 높이 176px까지
  const tx=(x,y,t,s=13,c='#22324a',a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${s}" font-weight="700" fill="${c}">${t}</text>`;
  const rc=(x,y,w,h,f='#fff',c=INK,sw=1.6,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${c}" stroke-width="${sw}"${r?` rx="${r}"`:''}/>`;
  const ln=(a,b,c,d,s=INK,w=2,o='')=>`<path d="M${a} ${b}L${c} ${d}" stroke="${s}" stroke-width="${w}" fill="none"${o}/>`;
  const ci=(x,y,r,f='none',c=INK,w=1.8)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
  const pg=(p,f='none',c=INK,w=2)=>`<path d="M${p.map(q=>q.map(v=>+v.toFixed(1)).join(' ')).join('L')}Z" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const frT=(x,y,n,d,s=13,c='#22324a')=>tx(x,y-4,n,s,c)+ln(x-s*.55,y,x+s*.55,y,c,1.3)+tx(x,y+s*.95,d,s,c);
  const cards=(a,label)=>{const w=34,g=8,W=a.length*(w+g)+g;return svg(W,52,label||'수 카드 '+a.join(', '),a.map((v,i)=>rc(g+i*(w+g),6,w,40,'#fff8e1','#c98a1b',1.8,5)+tx(g+i*(w+g)+w/2,33,v,20)).join(''),Math.min(330,W*1.1));};
  // 시계(긴바늘·짧은바늘 자리까지 정확히). flip=true이면 거울에 비친 모습, nums=false이면 숫자 없이 눈금만
  const clock=(cx,cy,r,h,m,o={})=>{const s=o.flip?-1:1,fs=r>44?12:10,nr=r-(r>44?16:13.5),ml=o.nums===false?r*.72:nr-fs*.62,pt=(a,l)=>[+(cx+s*l*Math.sin(a*Math.PI/180)).toFixed(1),+(cy-l*Math.cos(a*Math.PI/180)).toFixed(1)];let b=ci(cx,cy,r,'#fffdf5','#4a3b2a',2.6);
   for(let i=0;i<12;i++){const [a,c]=pt(i*30,r-3),[d,e]=pt(i*30,r-(i%3?7:o.nums===false?11:9));b+=ln(a,c,d,e,'#4a3b2a',i%3?1.3:2.4);if(o.nums!==false){const [x,y]=pt((i||12)*30,nr);b+=tx(x,+(y+fs*.36).toFixed(1),i||12,fs);}}
   const [x1,y1]=pt((h%12)*30+m/2,o.nums===false?r*.48:ml*.68),[x2,y2]=pt(m*6,ml);return b+(o.under||'')+ln(cx,cy,x1,y1,'#d9480f',4.5,' stroke-linecap="round"')+ln(cx,cy,x2,y2,'#1c6fb8',2.8,' stroke-linecap="round"')+ci(cx,cy,2.6,'#4a3b2a','#4a3b2a',1);};
  // 표: rows[줄][칸], 첫 줄은 머리
  const table=(rows,cw=52,label='표')=>{const W=rows[0].length*cw+4,H=rows.length*26+4;return svg(W,H,label,rows.map((r,i)=>r.map((v,j)=>rc(2+j*cw,2+i*26,cw,26,i===0||j===0?'#eaf2fb':'#fff','#8aa0ba',1.1)+tx(2+j*cw+cw/2,20+i*26,v,12.5)).join('')).join(''),Math.min(350,W*1.15));};
  // 선분 p–q 옆에 글자를 놓을 때 다른 선·글자(others)와 가장 덜 겹치는 자리를 찾는다
  const spot=(p,q,others,d=11,ts=[.5,.42,.58,.34,.66,.26,.74])=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,n=[-(q[1]-p[1])/L,(q[0]-p[0])/L];
   const far=(z,[a,b])=>{const l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=l?Math.max(0,Math.min(1,((z[0]-a[0])*(b[0]-a[0])+(z[1]-a[1])*(b[1]-a[1]))/l)):0;return Math.hypot(z[0]-a[0]-t*(b[0]-a[0]),z[1]-a[1]-t*(b[1]-a[1]));};
   let best=null,score=-1;for(const t of ts)for(const k of [1,-1]){const z=[p[0]+(q[0]-p[0])*t+n[0]*d*k,p[1]+(q[1]-p[1])*t+n[1]*d*k],m=Math.min(d+4,...others.map(o=>far(z,o)));if(m>score+.5){score=m;best=z;}}
   return [+best[0].toFixed(1),+(best[1]+4.5).toFixed(1)];};
  return {gcd,lcm,range,sum,perms,combos,mix,some,need,frac,mixed,dec,co,jo,be,item,reg,svg,tx,rc,ln,ci,pg,frT,cards,clock,table,spot};
 })();
 return {register,list,get,make,pick,share,eligible,name,label,feedback,hints,snapshot,timed,kit};
})();
