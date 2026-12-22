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
 function make(id,rng){
  const f=get(id);if(!f||!anchorValid(f)||typeof rng!=='function')return null;
  const R={i:(a,b)=>a+Math.floor(rng()*(b-a+1)),p:a=>a[Math.floor(rng()*a.length)],r:rng};
  const stepKey='g'+f.sem[0];
  for(let k=0;k<10;k++){
   let raw;try{raw=f.generate(R);}catch(err){continue;}
   if(!raw||typeof raw.q!=='string'||typeof raw.e!=='string'||raw.a==null||!Array.isArray(raw.ch)||raw.ch.length<2||raw.ch.length>4||!Array.isArray(raw[stepKey])||raw[stepKey].length<2||!raw.feedback)continue;
   const a=clean(raw.a),ch=raw.ch.map(clean),feedback={};
   if(ch.filter(x=>x===a).length!==1||ch.some((x,i)=>!x||ch.slice(0,i).some(y=>equivalent(x,y))))continue;
   raw.ch.forEach((c,i)=>{if(ch[i]!==a&&Object.prototype.hasOwnProperty.call(raw.feedback,String(c)))feedback[ch[i]]=clean(raw.feedback[String(c)]);});
   if(ch.some(c=>c!==a&&(!feedback[c]||typeof feedback[c]!=='string')))continue;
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
   return q;
  }
  return null;
 }
 function eligible(pool){const ids=new Set((pool||[]).map(sk=>typeof sk==='string'?sk:sk.id));return list().filter(f=>ids.has(f.anchor)&&anchorValid(f));}
 function pick(pool,rng,recent=[]){
  const fs=eligible(pool);if(!fs.length)return null;
  const used=new Set(recent.slice(-5).map(k=>String(k).split('|')[2]));
  const fresh=fs.filter(f=>!used.has(f.id)),p=fresh.length?fresh:fs;
  for(let i=0;i<12;i++){
   const f=p[Math.floor(rng()*p.length)],q=make(f.id,rng);
   if(q&&(!recent.includes(q.key)||i>=10))return q;
  }
  return null;
 }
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
 return {register,list,get,make,pick,eligible,name,label,feedback,hints,snapshot,timed};
})();
