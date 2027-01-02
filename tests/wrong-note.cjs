// 수학 오답 다시 내기: index.html의 오답 노트 함수만 떼어 작은 가짜 유형으로 돌려 봐요 (node tests/wrong-note.cjs)
const assert=require('node:assert/strict'),vm=require('node:vm');
const src=require('node:fs').readFileSync(require.resolve('../index.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>0&&j>i,a);return src.slice(i,j);};
let day='2027-01-04';
const rnd=Math.random,J=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const q=(sk,t,a,ch,x)=>({sk,q:t,a:String(a),ch:[...new Set([a,...ch].map(String))],e:t.replace('?',a),key:sk+'|'+t+'|0|'+a,...x});
const KINDS={
 add:()=>{const a=J(100,400),b=J(100,400);return q('add',`${a} + ${b} = ?`,a+b,[a+b+10,a+b-10,a+b+100],{g3:[{eq:`${a} + ${b} = □`,ans:a+b}]});},
 two:()=>{const a=J(2,9),b=J(2,9);return rnd()<.1?q('two',`사과 ${a}개와 귤 ${b}개는 모두 몇 개일까요?`,a+b,[a+b+1,a+b-1]):q('two',`${a}보다 ${b} 큰 수는?`,a+b,[a+b+1,a+b-1]);},
 one:()=>q('one','칠교판의 조각은 모두 몇 개일까요?',7,[5,6,8]),
 ang:()=>{const a=J(20,70)*2,k=rnd()<.7,w=k?'ㄴㄷㄹ':'ㄱㄴㄹ';return q('ang',`세 변의 길이${k?'가 모두 같고 한 각이':'는 모두 같아요. 점 ㄴ과 점 ㄹ을 이었고 한 각이'} ${a}°일 때 각 ${w}의 크기는 몇 도일까요?`,(k?180-a:a/2)+'°',['7°','8°','9°']);},
 paren:()=>{const a=J(2,9),b=J(2,9),c=J(2,9);return q('paren',`${c} × (${a} + ${b}) = ?`,c*(a+b),[c*a+b,c*(a+b)+c]);}
};
const box={console,performance,Math,Map,S:{meta:{wb:[]}},SKM:Object.fromEntries(Object.keys(KINDS).map(id=>[id,{id,s:'3-1'}])),SK_REST:new Set(),KO_BANK:{},
 rnd,rint:J,shuffle:a=>a.sort(()=>rnd()-.5),today:d=>d?d.toISOString().slice(0,10):day,dayDiff:(a,b)=>Math.round((new Date(b)-new Date(a))/864e5),
 stripTags:s=>String(s).replace(/<[^>]+>/g,''),makeQ:sk=>KINDS[sk.id](),mkRng:()=>rnd,hashStr:()=>1,domOf:()=>'num'};
vm.createContext(box);
vm.runInContext(cut('const WB_MAX=60;','function wbRevKinds(')+cut('function wbList(','const WB_EX=')+"const WB_EX=['ko','iq','en'];"+cut('function wbFill(','// 이 표는 제보')+'function wbRevisedView(){return null;}'+cut('// ---- 수학 오답은 답을 외워서',"let WBF='all'"),box);
const {wbAdd,wbMakeQ,wbCalcNew,S}=box,save=k=>{S.meta.wb=[];const o=KINDS[k]();wbAdd(o,false,{choice:o.ch.find(c=>c!==o.a)});return [o,S.meta.wb[0]];};

for(let i=0;i<300;i++){ // 새 숫자, 같은 꼴, 답·보기·풀이가 서로 맞음
 const [o,e]=save('add'),v=wbMakeQ(e,true),[a,b]=v.q.match(/\d+/g).map(Number);
 assert(v.q!==o.q&&v.a!==o.a);assert.equal(+v.a,a+b);assert.equal(v.ch.filter(c=>c===v.a).length,1);assert(v.e.endsWith('= '+v.a));assert.equal(v.g3[0].ans,a+b);
 assert.equal(v.wbId,e.k);assert.equal(v.key,e.k);assert.equal(v.wbNew,'새 숫자로');
 const [t,f]=save('two'),w=wbMakeQ(f,false);assert.equal(/사과/.test(w.q),/사과/.test(t.q));assert.notEqual(w.q,t.q);
}
for(let i=0;i<100;i++){ // 글이 바뀌기 전에 저장된 문제도 같은 각을 묻는 문제로 다시 나옴
 const a=J(20,70)*2,o=q('ang',`세 변의 길이가 모두 같고 한 각이 ${a}°일 때 각 ㄱㄴㄹ의 크기는 몇 도일까요?`,a/2+'°',['7°','8°','9°']);S.meta.wb=[];wbAdd(o,false,{choice:'7°'});
 assert.match(wbMakeQ(S.meta.wb[0],true).q,/각 ㄱㄴㄹ의 크기/);
}
{ // 바꿀 것이 없는 유형은 그대로
 const [o,e]=save('one'),v=wbMakeQ(e,true);assert.equal(v.q,o.q);assert.equal(v.a,o.a);assert(!v.wbVar&&!v.wbNew);
}
{ // 해결까지 횟수가 이어지고, 복습 날짜 전에는 세지 않음
 const [,e]=save('add');wbAdd(wbMakeQ(e,true),true,{});assert.equal(e.ok,0);
 day='2027-01-05';wbAdd(wbMakeQ(e,false),true,{});assert.equal(e.ok,1);assert(!e.d);assert.equal(e.nx,'2027-01-08');
 const v=wbMakeQ(e,false),c=v.ch.find(x=>x!==v.a);wbAdd(v,false,{choice:c}); // 또 틀리면 방금 문제가 남음
 assert.deepEqual([e.q,e.a,e.c,e.n,e.ok,S.meta.wb.length],[v.q,v.a,c,2,0,1]);assert(e.ch.includes(e.c));assert.equal(e.x.g3[0].ans,+v.a);
 day='2027-01-06';wbAdd(wbMakeQ(e,false),true,{});day='2027-01-09';wbAdd(wbMakeQ(e,false),true,{});assert(e.d);
}
for(const [t,a,ch,hint] of [['15 − 7','8',['7','9'],'윗자리에서 10을 빌려 와요. → '],['(31 + 23) ÷ 6','9',['10','15'],'괄호 안을 먼저 계산해요. → '],['30 − 4 × 7','2',['182','6'],'곱셈을 먼저 해요. → ']]){ // 번개 계산의 식: 모양은 그대로, 숫자만
 const e={k:'paren|'+t,sk:'paren',q:t+' = ?',a,ch:[a,...ch],e:hint+t+' = '+a,pic:''},shape=s=>s.replace(/\d+/g,'0');
 for(let i=0;i<200;i++){const v=wbMakeQ(e,true);assert.equal(shape(v.q),shape(e.q));assert.notEqual(v.q,e.q);
  const r=eval(v.q.replace(' = ?','').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/'));assert.equal(+v.a,r);assert(v.e===hint+v.q.replace('?',v.a));assert.equal(new Set(v.ch).size,3);assert(v.ch.includes(v.a)&&v.ch.every(c=>/^\d+$/.test(c)));
  if(t==='15 − 7'){const [x,y]=v.q.match(/\d+/g).map(Number);assert(x%10<y&&r<10);}}
}
assert.equal(wbCalcNew({sk:'paren',q:'7 × 3 = ?',a:'21',ch:['21','24'],e:'7씩 3번 더한 수예요. → 7 × 3 = 21',pic:''}),null); // 풀이 글에 숫자가 섞이면 안 바꿈
console.log('PASS wrong-note: new numbers, same shape, answers, progress, re-wrong, lightning sums');
