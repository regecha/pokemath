/* ===== 선생님 화면: 가르치는 데 쓰는 학습 진단 =====
 * index.html renderTeacher()의 show()가 TCR.render(metas,infos)를 부르면
 * 학급 현황 · 단원별 · 학생별 · 틀린 문제 · 상담 인쇄 칸을 채워요.
 * 받은 기록은 읽기만 하고 고치지 않아요. 이 기기에 적어 두는 것은 '이름 가리기'를 켰는지뿐이에요(zsm_tcHide).
 * 판단 기준은 R 한 곳에 모아 두었어요. */
(function(){
'use strict';
const R={
 last:10,     // 유형마다 최근 몇 문제를 볼까
 lesN:3,      // 차시: 이만큼은 풀어야 판단해요
 lesLow:.6,   // 차시: 최근 정답률이 이보다 낮으면 '어려워해요'
 unitN:5,     // 단원: 이만큼은 풀어야 숫자를 보여 줘요
 old:7,       // 기록을 받은 지 이만큼 지나면 '오래된 기록' (안 한 학생으로 세지 않아요)
 gap:7,       // 이만큼 안 풀었으면 챙길 학생
 cmpN:15,     // 지난주와 견주려면 두 주 모두 이만큼은 풀어야 해요
 needMax:6,praiseMax:6
};
const SEM=/^[1-6]-[12]$/;
const KO_COL=[['pick','빈칸'],['dict','소리·표기'],['space','띄어쓰기'],['fix','고치기'],['grammar','호응·높임'],['vocab','낱말'],['proverb','속담'],['idiom','관용구'],['hanja','한자어'],['read','글 읽기'],['deep','심화']];
const EN_COL=[['vocabulary','단어'],['grammar','문법'],['translation','문장 해석'],['reading','독해'],['dialogue','대화'],['listen','듣기']];
const EN_MODE={vocabulary:'word',grammar:'grammar',translation:'sentence',reading:'reading',dialogue:'reading',listen:'sentence'};
const pc=(c,n)=>n>0?Math.round(c/n*100):null;
const ones=r=>{let n=0;for(let i=0;i<r.length;i++)if(r[i]==='1')n++;return n;};
const addDay=(ds,k)=>{const a=ds.split('-').map(Number),x=new Date(a[0],a[1]-1,a[2]+k);return `${x.getFullYear()}-${pad2(x.getMonth()+1)}-${pad2(x.getDate())}`;};
const md=ds=>{const a=String(ds).split('-');return a.length>2?`${+a[1]}/${+a[2]}`:'';};
const NM=n=>`<span class=tcrNm>${esc(n)}</span>`;
const heat=p=>p==null?'hN':p>=85?'hG':p>=65?'hY':'hR';
const bar=p=>`<span class=tcrBar aria-hidden=true><i style="width:${p==null?0:Math.max(2,p)}%"></i></span>`;
const byName=(a,b)=>a.name.localeCompare(b.name,'ko');
const J=(w,p)=>{const t=String(w).replace(/[)\]'"?\s]+$/,'')||w;return josa(t,p).slice(t.length);}; // 따옴표 밖에 붙이는 조사: '덧셈' + 을

// ---- 차시 이름을 짧게: '소수 두 자리 수의 뺄셈을 알아볼까요' → '소수 두 자리 수의 뺄셈' ----
const CUT=[[/\s*(을|를)?\s*알아볼까요$/,''],[/(을|를)?\s*비교해 볼까요$/,' 비교하기'],[/(을|를)?\s*구해 볼까요$/,' 구하기'],[/나타내(어)? 볼까요$/,'나타내기'],[/(을|를)\s*찾아볼까요$/,' 찾기'],
 [/세어 볼까요$/,'세기'],[/재어 볼까요$/,'재기'],[/만들어 볼까요$/,'만들기'],[/나누어 볼까요$/,'나누기'],[/뒤집어 볼까요$/,'뒤집기'],[/그려 볼까요$/,'그리기'],[/돌려 볼까요$/,'돌리기'],[/밀어 볼까요$/,'밀기'],[/읽어 볼까요$/,'읽기'],[/써 볼까요$/,'쓰기'],[/채워 볼까요$/,'채우기'],[/쌓아 볼까요$/,'쌓기'],
 [/(활용|계산|해결|말|분류|어림|곱|확인|조사|이용|설명|정리|표현|더|빼)해 볼까요$/,'$1하기'],[/(을|를)?\s*해 볼까요$/,'하기'],[/는 어떻게 할까요$/,'하는 방법']];
function short(t){const m=String(t||'').trim().match(/^(.*?(?:까요|해요))\s*(\(\d\)|[⑴⑵⑶⑷])?\s*(.*)$/);
 let s=m?m[1]:String(t||''),no=(m&&m[2])||'',tail=((m&&m[3])||'').replace(/\(\d\)$/,'').trim();
 for(const [re,to] of CUT)if(re.test(s)){s=s.replace(re,to);break;}
 s=s.trim();return tail?s+' · '+tail:no?s+' '+no:s;}

// ---- 차시 묶음. 차시가 없는 유형은 유형 하나를 한 묶음으로 봐요('sk:유형') ----
const LM=new Map();
function les(k){let o=LM.get(k);if(o)return o;
 if(k.slice(0,3)==='sk:'){const s=SKM[k.slice(3)];o={k,sem:s.s,u:s.u,c:'',name:s.n,ids:[s.id]};}
 else{const mt=chasiMetaFor(k)||{};o={k,sem:mt.sem,u:mt.u,c:String(mt.c||'').replace(/^0/,'').replace(/-0?/,'~'),name:short(mt.title),ids:chasiSkillsOf(k).filter(id=>SKM[id])};}
 LM.set(k,o);return o;}
function keysOf(id){const a=(chasiMapKeys(id)||[]).filter(k=>chasiMetaFor(k));return a.length?a:['sk:'+id];}
const unitNm=(sem,u)=>((UNITS[sem]||[])[u-1])||'';
const where=o=>`${o.sem} ${o.u}단원${o.c?' · '+o.c+'차시':''}`;

// ===== 학생 한 명 =====
const AN=new WeakMap();
function weakBase(m,id){const out=[];preOf(id).forEach(p=>{const r=recentOf(m.sk[p]).slice(-R.last);if(r.length>=R.lesN&&ones(r)/r.length<.7)out.push({id:p,v:ones(r)/r.length});});return out.sort((a,b)=>a.v-b.v).map(x=>x.id);}
function an(m,t){
 const td=today(),asOf=t&&today(gameNow(new Date(t)))<td?today(gameNow(new Date(t))):td;
 const hit=AN.get(m);if(hit&&hit.asOf===asOf&&hit.td===td)return hit;
 const keep=S.meta,st=m.stats||{},D=m.days||{};
 const a={m,name:m.name||'(이름 없음)',sem:SEM.test(m.gs)?m.gs:'',asOf,td,age:Math.max(0,dayDiff(asOf,td)),q:st.q|0,c:st.c|0,units:{},les:{},low:[],good:[]};
 try{
  S.meta=m;
  const day=ds=>{const e=D[ds];return e&&e.n>0?{ds,n:+e.n||0,c:+e.c||0}:{ds,n:0,c:0};};
  a.d7=[6,5,4,3,2,1,0].map(i=>day(addDay(asOf,-i)));
  a.w=[0,1,2,3].map(b=>{const o={n:0,c:0,days:0};for(let i=b*7;i<b*7+7;i++){const e=day(addDay(asOf,-i));if(e.n){o.n+=e.n;o.c+=e.c;o.days++;}}o.p=pc(o.c,o.n);return o;});
  a.last=Object.keys(D).filter(k=>D[k]&&D[k].n>0&&k<=asOf).sort().pop()||'';a.gap=a.last?dayDiff(a.last,asOf):null;a.dayN=Object.keys(D).length;
  // 지난 3주와 견준 이번 주
  const pn=a.w[1].n+a.w[2].n+a.w[3].n,pcn=a.w[1].c+a.w[2].c+a.w[3].c;a.p0=a.w[0].p;a.pPrev=pn>=R.cmpN?pc(pcn,pn):null;
  a.dW=a.w[0].n>=R.cmpN&&a.w[1].n>=R.cmpN?a.w[0].p-a.w[1].p:null;a.dM=a.w[0].n>=R.cmpN&&a.pPrev!=null?a.w[0].p-a.pPrev:null;
  // 요즘 실력: 최근 50문제
  const h=Array.isArray(m.hist)?m.hist:[],h50=h.slice(-50);a.rn=h50.length;a.rp=h50.length>=20?pc(h50.reduce((x,y)=>x+(y?1:0),0),h50.length):null;
  // 빨리 고르고 틀리기: 최근 60문제 가운데 3초 안에 고르고 틀린 것
  const th=Array.isArray(m.thist)?m.thist:[],n6=Math.min(60,h.length,th.length),H=h.slice(-n6),T=th.slice(-n6);a.fn=n6;a.ff=n6?H.reduce((x,y,i)=>x+(!y&&T[i]>0&&T[i]<3?1:0),0):0;
  // 수학 단원 · 차시
  for(const id in m.sk||{}){const s=SKM[id];if(!s||!SEM.test(s.s))continue;const r=recentOf(m.sk[id]).slice(-R.last);if(!r)continue;const n=r.length,c=ones(r);
   const uk=unitKey(s.s,s.u),U=a.units[uk]||(a.units[uk]={n:0,c:0});U.n+=n;U.c+=c;
   keysOf(id).forEach(k=>{const e=a.les[k]||(a.les[k]={k,n:0,c:0,ids:[],solid:true});e.n+=n;e.c+=c;e.ids.push(id);if(r.slice(-3)!=='111')e.solid=false;});}
  for(const k in a.les){const e=a.les[k];e.p=pc(e.c,e.n);if(e.n<R.lesN)continue;
   if(e.c/e.n<R.lesLow&&!e.solid){const base=[];e.ids.forEach(id=>weakBase(m,id).forEach(b=>{if(!base.includes(b))base.push(b);}));e.base=base;a.low.push(e);}
   else if(e.n>=R.unitN&&e.p>=85)a.good.push(e);}
  const sevOf=e=>(1-e.c/e.n)*Math.min(1,e.n/6)*(les(e.k).sem===a.sem?1:.85);a.low.sort((x,y)=>sevOf(y)-sevOf(x));
  a.good.sort((x,y)=>(les(y.k).sem===a.sem)-(les(x.k).sem===a.sem)||y.p-x.p||y.n-x.n);
  // 국어 · 영어
  const ko=m.ko||{},es=m.enStats||{},iq=m.iq||{};a.ko={n:ko.n|0,c:ko.c|0,t:{}};for(const k in ko.t||{})a.ko.t[k]={n:ko.t[k].n|0,c:ko.t[k].c|0};
  a.en={n:es.q|0,c:es.c|0,t:{}};for(const id in m.enSk||{}){const p=id.split(':'),v=m.enSk[id],e=a.en.t[p[2]]||(a.en.t[p[2]]={n:0,c:0});e.n+=(v.c|0)+(v.x|0);e.c+=v.c|0;}
  a.ma={n:Math.max(0,a.q-a.ko.n-a.en.n-(iq.n|0)),c:Math.max(0,a.c-a.ko.c-a.en.c-(iq.c|0))};
  // 오답 노트
  const wb=wbList(m);a.open=wb.filter(e=>!e.d);a.fix=wb.filter(e=>e.d&&/^\d{4}-/.test(e.d)&&dayDiff(e.d,asOf)<7).length;
  a.warn=recSanity(m);
 }catch(e){console.warn('TCR',e);}
 finally{S.meta=keep;}
 a.d7=a.d7||[];a.w=a.w||[0,1,2,3].map(()=>({n:0,c:0,days:0,p:null}));a.open=a.open||[];a.ko=a.ko||{n:0,c:0,t:{}};a.en=a.en||{n:0,c:0,t:{}};a.ma=a.ma||{n:a.q,c:a.c};a.warn=a.warn||[];
 AN.set(m,a);return a;}

// ===== 우리 반 =====
function cls(A){
 const cnt={};A.forEach(a=>{if(a.sem&&a.q)cnt[a.sem]=(cnt[a.sem]||0)+1;});
 const main=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x]||semIdx(y)-semIdx(x))[0]||(A[0]&&A[0].sem)||'3-1';
 const L={},U={};
 A.forEach(a=>{const low=new Set(a.low.map(e=>e.k));
  for(const k in a.les){const e=a.les[k],x=L[k]||(L[k]={k,n:0,c:0,meas:0,low:[]});x.n+=e.n;x.c+=e.c;if(e.n>=R.lesN)x.meas++;if(low.has(k))x.low.push(a);}
  for(const k in a.units){const e=a.units[k];if(e.n<R.unitN)continue;const x=U[k]||(U[k]={k,ps:[]});x.ps.push(e.c/e.n*100);}});
 for(const k in L)L[k].p=pc(L[k].c,L[k].n);
 for(const k in U)U[k].p=Math.round(U[k].ps.reduce((x,y)=>x+y,0)/U[k].ps.length);
 // 다시 가르치면 좋은 차례: 어려워하는 학생이 많고(2명 이상), 지금 배우는 학기에 가까울수록 먼저
 const mi=semIdx(main),W=s=>{const d=mi-semIdx(s);return d===0?1:d<0?.6:d===1?.9:.75;};
 const all=Object.values(L).filter(x=>x.low.length>=2&&x.low.length>=x.meas*.15).map(x=>({...x,o:les(x.k),s:x.low.length*(.6+.4*x.low.length/x.meas)*W(les(x.k).sem)})).sort((x,y)=>y.s-x.s||x.p-y.p);
 const top=[],per={},used=new Set();for(const x of all){const uk=x.o.sem+'|'+x.o.u;if((per[uk]||0)>=2||x.o.ids.some(id=>used.has(id)))continue;per[uk]=(per[uk]||0)+1;x.o.ids.forEach(id=>used.add(id));top.push(x);if(top.length>=3)break;}
 top.forEach(x=>{const t={};x.low.forEach(a=>{const e=a.les[x.k];(e.base||[]).filter(b=>!x.o.ids.includes(b)).slice(0,2).forEach(b=>t[b]=(t[b]||0)+1);});const b=Object.keys(t).sort((p,q)=>t[q]-t[p])[0];if(b&&t[b]>=2)x.base={id:b,n:t[b]};});
 const live=A.filter(a=>a.age<R.old),rps=A.map(a=>a.rp).filter(x=>x!=null).sort((x,y)=>x-y);
 return{A,main,L,U,top,live,oldA:A.filter(a=>a.age>=R.old),med:rps.length?rps[rps.length>>1]:null};}

// 챙길 까닭: 무게가 큰 것부터. 짧은 까닭 + 바로 해 볼 일
function needs(a,C){const o=[];
 if(!a.q)return[{k:'zero',w:3,ic:'💤',tag:'시작 전',t:'아직 푼 문제가 없어요',s:'함께 들어가서 5문제만 같이 시작해 보세요.'}];
 const L=a.low[0],lo=L&&les(L.k),b=L&&L.base&&L.base[0];
 const help=lo?(b?`바탕인 '${SKM[b].n}'(${SKM[b].s})부터 다시 보면 좋아요.`:`'${lo.name}'부터 같이 풀어 보세요.`):'문제를 소리 내어 읽고 풀게 해 보세요.';
 if(a.age<R.old&&a.gap!=null&&a.gap>=R.gap)o.push({k:'gap',w:2.4+Math.min(1,a.gap/20),ic:'💤',tag:a.gap+'일째 쉼',t:`${a.gap}일째 안 했어요 (마지막 ${md(a.last)})`,s:'오늘 5문제만 함께 풀게 해 주세요.'});
 if(a.fn>=30&&a.ff/a.fn>=.12)o.push({k:'guess',w:2.6+a.ff/a.fn*3,ic:'🎲',tag:'빨리 고르기',t:`3초 안에 고르고 틀린 문제가 ${a.ff}개예요 (최근 ${a.fn}문제)`,s:'답을 고른 까닭을 말로 설명하게 해 보세요.'});
 if(a.rp!=null&&(a.rp<65||(a.rp<75&&C.med!=null&&a.rp<=C.med-12)))o.push({k:'low',w:2.5+Math.max(0,70-a.rp)/12,ic:'📉',tag:'정답률 '+a.rp+'%',t:`요즘 정답률이 ${a.rp}%예요`,s:help});
 if(a.dW!=null&&a.dW<=-10)o.push({k:'drop',w:2+(-a.dW)/14,ic:'⬇️',tag:'지난주보다 '+a.dW+'%p',t:`정답률이 지난주 ${a.w[1].p}%에서 ${a.w[0].p}%로 내려갔어요`,s:lo?`'${lo.name}'${J(lo.name,'을를')} 확인해 보세요.`:'요즘 어떤지 이야기 나눠 보세요.'});
 return o.sort((x,y)=>y.w-x.w);}
const needScore=n=>n.length?n[0].w+n.slice(1).reduce((s,x)=>s+x.w*.35,0):0;
function praise(a,C){
 if(a.dM!=null&&a.dM>=8)return{w:5+a.dM/10,ic:'📈',tag:'올랐어요',t:`정답률 ${a.pPrev}% → ${a.p0}%`};
 if(a.fix>=8)return{w:3+a.fix/20,ic:'✏️',tag:'오답 해결',t:`틀린 문제 ${a.fix}개를 다시 풀어 해결했어요`};
 if(a.age<R.old&&a.w[0].days>=6&&a.w[0].n>=20)return{w:2.5+a.w[0].days/10,ic:'🔥',tag:'꾸준해요',t:`최근 7일 가운데 ${a.w[0].days}일 공부했어요`};
 if(a.p0!=null&&a.p0>=93&&a.w[0].n>=30)return{w:2,ic:'🌟',tag:'튼튼해요',t:`최근 7일 ${a.w[0].n}문제 가운데 ${a.p0}% 맞혔어요`};
 return null;}

// ===== 문제 만들기 =====
let REC=[];
function pick(ids){let q=null;for(let i=0;i<14;i++){const id=ids[Math.floor(Math.random()*ids.length)];let t=null;try{t=makeQ(SKM[id],Math.random);}catch(e){}if(!t||!t.q||!Array.isArray(t.ch))continue;q=t;if(!REC.includes(t.key))break;}
 if(q){REC.push(q.key);if(REC.length>30)REC.shift();
  if(/^[^가-힣]+$/.test(q.ch.join(''))||q.ch.length>2)try{balanceAns(q);}catch(e){}}
 return q;}

// ---- 📺 같이 풀기: TV에 크게 띄우는 문제 (학생 이름은 나오지 않아요) ----
function tv(ids,title,sub){
 const old=document.getElementById('tcrTv');if(old)old.remove();
 ids=ids.filter(id=>SKM[id]);if(!ids.length)return toast('이 내용은 만들 수 있는 문제가 없어요');
 const el=document.createElement('div');el.id='tcrTv';el.innerHTML=`<div class=tcrTvTop><b>${esc(title)}</b><span>${esc(sub||'')}</span><button type=button class="btn ghost sm" data-t=x>닫기</button></div><div class=tcrTvBody></div><div class=tcrTvBtns><button type=button class="btn gold" data-t=a>정답 보기</button><button type=button class="btn blue" data-t=s>풀이 보기</button><button type=button class="btn ghost" data-t=n>다음 문제</button></div>`;
 document.body.appendChild(el);const box=el.querySelector('.tcrTvBody');let q=null;
 const draw=()=>{q=pick(ids);if(!q){box.innerHTML='<p>문제를 만들지 못했어요.</p>';return;}
  box.innerHTML=`<div class=tcrTvQ>${qHTML(q)}</div><div class=tcrTvSol hidden></div>`;box.querySelectorAll('.newQTag,.qAfter,.qSk').forEach(e=>e.remove());box.scrollTop=0;
  box.querySelectorAll('.ch').forEach(b=>b.onclick=()=>{const ok=q.ch[+b.dataset.i]===q.a;if(ok)ans();else{b.classList.add('no');sfx('tap');}});fit();};
 // TV든 태블릿이든 한눈에 들어오게: 문제만 있을 때는 키우고, 풀이까지 띄우면 풀이와 문제를 조금씩 함께 줄여요
 const fit=()=>{const Q=box.querySelector('.tcrTvQ'),so=box.querySelector('.tcrTvSol');if(!Q)return;const pic=Q.querySelector('.qPic');const H=box.clientHeight,open=so&&!so.hidden;let w0=0,h0=0;if(pic){pic.style.zoom=1;let l=1e9,r=0;for(const c of pic.children){const b=c.getBoundingClientRect();if(b.width){l=Math.min(l,b.left);r=Math.max(r,b.right);}}h0=pic.getBoundingClientRect().height;w0=r>l?r-l:pic.clientWidth;}
  const go=(k,min,ok)=>{for(;k>=min;k-=.09){el.style.setProperty('--k',k.toFixed(2));if(pic&&h0)pic.style.zoom=Math.max(open?.6:.8,Math.min(2.6,innerHeight*.38/h0,Q.clientWidth*.88/w0)*Math.min(1,k)).toFixed(2);if(ok(k))return true;}return false;};
  if(!open)return go(1.45,.5,k=>Q.scrollHeight<=H*(k>1?.8:1)+2);
  const z=Math.max(1,Math.min(2.3,innerWidth/780));for(const f of [1,.86,.74,.64,.56]){const y=Math.max(.9,z*f);so.style.zoom=y.toFixed(2);so.style.setProperty('--ph',((so.querySelectorAll('.mdlBox svg').length>1?21:38)*f/y).toFixed(1)+'vh');if(go(f>.8?1:.91,.6,()=>box.scrollHeight<=H+2))return;}};
 const ans=()=>{if(!q)return;box.querySelectorAll('.ch').forEach(b=>{const ok=q.ch[+b.dataset.i]===q.a;b.classList.toggle('ok',ok);b.classList.toggle('tcrDim',!ok);});sfx('ok');};
 const sol=()=>{if(!q)return;ans();const s=box.querySelector('.tcrTvSol');if(!s||!s.hidden)return;let h='';try{h=solHTML(q,q.a,true);}catch(e){h=`<div class=explain>정답은 <b>${esc(q.a)}</b></div>`;}s.innerHTML=h;s.classList.toggle('two',!!s.querySelector('.sol>.mdlBox'));s.hidden=false;fit();s.scrollIntoView({behavior:'smooth',block:'nearest'});};
 const close=()=>{el.remove();document.removeEventListener('keydown',key,true);removeEventListener('resize',fit);};
 const key=e=>{if(!document.body.contains(el))return document.removeEventListener('keydown',key,true);const k=e.key;if(k==='Escape')close();else if(k==='ArrowRight')draw();else if(k===' '||k==='Enter')ans();else return;e.preventDefault();e.stopPropagation();};
 document.addEventListener('keydown',key,true);addEventListener('resize',fit);
 el.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;b.blur();if(t==='x'){sfx('tap');close();}else if(t==='a')ans();else if(t==='s')sol();else{sfx('tap');draw();}};
 draw();}

// ---- 📚 복습 모드 범위를 여기서 고른 내용으로 맞추기 (시작이나 적용은 선생님이 직접 눌러요) ----
function toReview(o){const T=window.REV&&REV.t;if(!T)return toast('복습 모드를 불러오지 못했어요');const cfg=T.cfg;
 if(o.math){cfg.subs=['math'];cfg.math={sem:o.math.sem,units:[unitKey(o.math.sem,o.math.u)],chasi:o.math.k&&o.math.k.slice(0,3)!=='sk:'?[o.math.k]:[]};T.activeTab='math';}
 else if(o.ko){cfg.subs=['korean'];const lv=o.ko.lv,ms=o.ko.modes.filter(k=>(KO_BANK[k]||[]).some(it=>it[0]===lv));if(!ms.length)return toast('그 학년에는 이 영역 문제가 없어요');cfg.ko={lv,modes:ms};T.activeTab='korean';}
 else if(o.en){cfg.subs=['english'];cfg.en={lv:o.en.lv,modes:o.en.modes};T.activeTab='english';}
 T.cfgOpen=true;if(T.peer)T.cfgDirty=true;
 closeM();const b=document.querySelector('#tcTabs [data-tt=rev]');if(b)b.click();const v=$('#view');if(v)v.scrollTop=0;
 const nm=`범위를 '${o.name}'${J(o.name,'이로')} 골랐어요. `;toast(nm+(T.peer?"'범위 적용'을 누르면 학생에게 가요.":"'복습 시작'을 눌러 주세요."));}

// ===== 인쇄 =====
function gameCss(){return [...document.querySelectorAll('link[rel=stylesheet],style')].filter(e=>e.id!=='revModeCss').map(e=>e.outerHTML).join('\n');}
const PCSS=`@page{size:A4;margin:10mm}
html,body{position:static!important;height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important;background-image:none!important;touch-action:auto!important}
body{font-family:'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif!important;color:#222;font-size:13px;line-height:1.5;margin:0 auto!important;padding:0!important;width:718px;max-width:100%;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body::before,body::after{display:none!important}
.pg{break-after:page;padding:2px}.pg:last-child{break-after:auto}
.pg h1{font-size:21px;font-weight:700;margin:0;font-family:inherit}.pg h2{font-weight:700;font-size:14.5px;margin:12px 0 5px;border-bottom:2px solid #333;padding-bottom:2px;font-family:inherit}
.pg .sub{color:#555;font-size:12px}.pg small{color:#666;font-weight:400}
.pg .cards{display:flex;gap:7px;margin:8px 0}.pg .cards div{flex:1;border:1.4px solid #bbb;border-radius:8px;padding:6px;text-align:center}.pg .cards b{display:block;font-size:18px;line-height:1.3}.pg .cards span{font-size:11.5px;color:#555}
.pg .two{display:grid;grid-template-columns:1fr 1fr;gap:6px 16px}.pg ul{margin:0;padding-left:17px}.pg li{margin:2px 0}
.pg .b{display:grid;grid-template-columns:1fr 92px 36px;gap:7px;align-items:center;font-size:12.5px;padding:1.5px 0}.pg .b i{display:block;height:8px;background:#e6e6e6;border-radius:4px;overflow:hidden}.pg .b i u{display:block;height:100%;background:#4a72b8}.pg .b b{text-align:right}
.pg .qs{column-count:2;column-gap:12px}.pg .qs .q{margin-bottom:7px}
.pg .q{border:1px solid #ccc;border-radius:7px;padding:6px 9px;break-inside:avoid;font-size:12.5px}.pg .q p{margin:0}.pg .bad{color:#b3261e}.pg .good{color:#1b6e4a}
.pg .memo{height:70px;border:1.4px dashed #aaa;border-radius:8px}.pg .foot{margin-top:9px;font-size:10.5px;color:#777}
.qPic{margin:5px 0 2px!important;display:flex;justify-content:center;flex-wrap:wrap;gap:6px}.pg .qPic svg,.pg .qPic img{max-width:100%!important;max-height:104px!important;width:auto!important}
.wsTop{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;border-bottom:2px solid #333;padding-bottom:6px;margin-bottom:10px}.wsTop .ln{font-size:13px;white-space:nowrap}
.ws{display:grid;grid-template-columns:1fr 1fr;gap:12px 18px}.ws>div{break-inside:avoid;border-bottom:1px dotted #bbb;padding-bottom:9px;font-size:14px;line-height:1.55}
.ws .no{font-weight:900;font-size:15px;margin-right:4px}.ws .c{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;margin-top:6px;font-size:13.5px}.ws .c.one{grid-template-columns:1fr}
.an{display:grid;grid-template-columns:repeat(5,1fr);gap:5px 12px;font-size:13px}
.pg h3{font-family:inherit;font-weight:700;font-size:14.5px;margin:13px 0 5px;border-bottom:2px solid #333;padding-bottom:2px}
.rvSmL{display:grid;grid-template-columns:20px 1fr;gap:0 8px;padding:6px 0;border-bottom:1px solid #ddd;break-inside:avoid}.rvSmL .tcrSub{display:block;font-size:12.5px;color:#444}
.rvSmP{display:flex;flex-wrap:wrap;gap:5px}.rvSmP>span{border:1px solid #bbb;border-radius:7px;padding:2px 8px;font-size:12.5px}`;
function printDoc(title,body){tcPrintDoc(docHTML(title,body));}
function docHTML(title,body){return `<!doctype html><html lang=ko><head><meta charset=utf-8><base href="${esc(document.baseURI)}"><meta name=viewport content="width=device-width,initial-scale=1"><title>${esc(title)}</title>${gameCss()}<style>${PCSS}</style></head><body>${body}<script>addEventListener('load',function(){document.querySelectorAll('.pg.one,.pg.fit').forEach(function(p){var h=p.scrollHeight,z=1036/h;if(z<1&&(z>.8||p.classList.contains('one')))p.style.zoom=Math.max(.75,z);});});<\/script></body></html>`;} // 한 명이 꼭 A4 한 장에 들어가게
const CIRC='①②③④⑤⑥';
function sheet(ids,title,sub){ids=ids.filter(id=>SKM[id]);const qs=[],seen=new Set();for(let i=0;i<60&&qs.length<10;i++){const q=pick(ids);if(!q||seen.has(q.key))continue;seen.add(q.key);qs.push(q);}
 if(!qs.length)return toast('이 내용은 만들 수 있는 문제가 없어요');
 const H=`<div class="pg fit"><div class=wsTop><div><h1>${esc(title)}</h1><span class=sub>${esc(sub||'')}</span></div><span class=ln>이름 ______________ &nbsp; 맞은 개수 ____ / ${qs.length}</span></div>
  <div class=ws>${qs.map((q,i)=>`<div><span class=no>${i+1}.</span>${fmtMath(q.q)}${q.pic?`<div class=qPic>${q.pic}</div>`:''}<div class="c${q.ch.some(c=>stripTags(c).length>15)?' one':''}">${q.ch.map((c,j)=>`<span>${CIRC[j]||j+1} ${chMath(c)}</span>`).join('')}</div></div>`).join('')}</div></div>
  <div class="pg fit"><h1>정답 <small>${esc(title)}</small></h1><h2>한눈에 보기</h2><div class=an>${qs.map((q,i)=>`<span><b>${i+1}.</b> ${CIRC[q.ch.indexOf(q.a)]||''} ${chMath(q.a)}</span>`).join('')}</div>
  <h2>풀이</h2>${qs.map((q,i)=>`<div class=q style="margin-bottom:5px"><p><b>${i+1}.</b> ${fmtMath(q.e||'정답: '+esc(q.a))}</p></div>`).join('')}</div>`;
 printDoc(title+' 학습지',H);toast('인쇄 창을 열어요. 정답은 뒷장에 있어요.');}

// 상담 요약 한 장 (A4)
function pcRow(n,p,sub){return `<div class=b><span>${esc(n)}${sub?` <small>${esc(sub)}</small>`:''}</span><i><u style="width:${p||0}%"></u></i><b>${p==null?'-':p+'%'}</b></div>`;}
function page(a,C){const m=a.m,nd=needs(a,C),pr=praise(a,C),us=(UNITS[a.sem]||[]).map((n,i)=>({n:(i+1)+'. '+n,e:a.units[unitKey(a.sem,i+1)]}));
 const good=[];if(pr)good.push(pr.t);if(a.good.length)good.push(`'${les(a.good[0].k).name}'${J(les(a.good[0].k).name,'이가')} 튼튼해요 (${a.good[0].p}%)`);if(a.fix&&!(pr&&pr.tag==='오답 해결'))good.push(`최근 7일 동안 틀린 문제 ${a.fix}개를 다시 풀어 해결했어요`);if(a.w[0].days>=4&&!(pr&&pr.tag==='꾸준해요'))good.push(`최근 7일 가운데 ${a.w[0].days}일 공부했어요`);
 const n4=a.w.reduce((t,x)=>t+x.n,0),bu=us.filter(x=>x.e&&x.e.n>=R.unitN).sort((x,y)=>y.e.c/y.e.n-x.e.c/x.e.n)[0];
 if(good.length<2&&bu&&pc(bu.e.c,bu.e.n)>=70)good.push(`이번 학기에서 '${bu.n.replace(/^\d+\. /,'')}' 단원을 가장 잘해요 (${pc(bu.e.c,bu.e.n)}%)`);if(good.length<2&&n4>=20)good.push(`4주 동안 ${n4}문제를 풀었어요`);
 const help=helpLines(a,nd).map(x=>x.replace(/<[^>]+>/g,''));
 const open=a.open.slice().sort((x,y)=>(wbKindOf(x)==='math'?0:1)-(wbKindOf(y)==='math'?0:1)||(y.n||1)-(x.n||1)||String(y.t).localeCompare(String(x.t)))
  .reduce((L,e)=>L.length<6&&(!e.pic||L.filter(x=>x.pic).length<4)?L.concat(e):L,[]).sort((x,y)=>(x.pic?1:0)-(y.pic?1:0));
 return `<div class="pg one"><h1>${esc(a.name)} 학습 요약</h1><div class=sub>${esc(semName(a.sem||m.gs))} · ${esc(a.asOf)} 기록</div>
 <div class=cards><div><b>${a.w[0].n}문제</b><span>최근 7일</span></div><div><b>${a.w[0].p==null?'-':a.w[0].p+'%'}</b><span>최근 7일 정답률</span></div><div><b>${a.rp==null?'-':a.rp+'%'}</b><span>최근 50문제 정답률</span></div><div><b>${a.w.reduce((s,x)=>s+x.days,0)}일</b><span>4주 동안 공부한 날</span></div></div>
 <div class=two><div><h2>잘하고 있어요</h2>${good.length?`<ul>${good.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<div class=sub>기록이 더 모이면 알려 드려요.</div>'}</div>
 <div><h2>이렇게 도와주면 좋아요</h2>${help.length?`<ul>${help.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<div class=sub>지금처럼 하면 충분해요.</div>'}</div></div>
 <div class=two><div><h2>${esc(a.sem)} 단원별 최근 정답률</h2>${us.map(x=>pcRow(x.n,x.e&&x.e.n>=R.unitN?pc(x.e.c,x.e.n):null)).join('')}</div>
 <div><h2>4주 흐름</h2>${[3,2,1,0].map(i=>pcRow(['최근 7일','1주 전','2주 전','3주 전'][i],a.w[i].p,a.w[i].n+'문제')).join('')}${a.ko.n||a.en.n?`<h2>다른 과목</h2>${a.ko.n?pcRow('국어',pc(a.ko.c,a.ko.n),a.ko.n+'문제'):''}${a.en.n?pcRow('영어',pc(a.en.c,a.en.n),a.en.n+'문제'):''}`:''}</div></div>
 <h2>다시 풀어 볼 문제 <small>(남은 틀린 문제 ${a.open.length}개)</small></h2>${open.length?`<div class=qs>${open.map(e=>{const kd=wbKindOf(e),F=kd==='math'?fmtMath:x=>x,mi=kd==='math'&&e.mi&&ES_MIS[e.mi];return `<div class=q><p><small>${esc(wbNm(e))}</small></p><p>${F(wbSafe(e.q))}</p>${e.pic?`<div class=qPic>${wbSafe(e.pic)}</div>`:''}<p>${e.c?`고른 답 <b class=bad>${F(esc(e.c))}</b> · `:''}정답 <b class=good>${F(esc(e.a))}</b>${mi?`<br><small>${esc(mi.l)}</small>`:''}</p></div>`;}).join('')}</div>`:'<div class=sub>남은 틀린 문제가 없어요.</div>'}
 <h2>상담 메모</h2><div class=memo></div><div class=foot>몬스터디 기록으로 만든 참고 자료예요. 성적이 아니에요.</div></div>`;}

// ===== 화면 조각 =====
const V={sub:'math',sem:'',unit:0,col:'',sort:'name',wsub:'math',wstu:-1,openL:'',C:null,A:[],cmp:{}};
const idx=a=>V.A.indexOf(a);
const LB=(k,cls)=>{const o=les(k);return `<span class="tcrBtns ${cls||''}"><button type=button class="btn blue sm" data-act=tv data-k="${esc(k)}">📺 같이 풀기</button><button type=button class="btn ghost sm" data-act=rev data-k="${esc(k)}">📚 복습 모드</button><button type=button class="btn ghost sm" data-act=sheet data-k="${esc(k)}">🖨 학습지</button></span>`;};
const stuChip=(a,x)=>`<button type=button class=tcrStu data-act=stu data-i="${idx(a)}">${NM(a.name)}${x?` <small>${x}</small>`:''}</button>`;
const who=(L,max)=>{max=max||6;return `<span class=tcrWho>${L.slice(0,max).map(a=>NM(a.name)).join(' · ')}${L.length>max?` 외 ${L.length-max}명`:''}</span>`;};
// 고른 답으로 알 수 있는 흔한 실수 (지금은 5·6학년 문제에만 들어 있어요)
function mis(A,ids){const set=new Set(ids),t={};A.forEach(a=>wbList(a.m).forEach(e=>{if(e.mi&&set.has(e.sk)&&ES_MIS[e.mi]&&!/^TOP:/.test(e.mi))(t[e.mi]=t[e.mi]||new Set()).add(a);}));
 return Object.keys(t).map(k=>({l:ES_MIS[k].l,n:t[k].size})).filter(x=>x.n>=2||A.length===1).sort((x,y)=>y.n-x.n).slice(0,2);}
// 실제로 틀린 문제와 고른 답 (같은 문제는 한 번만)
function wrongs(A,ids,max,brief){const set=new Set(ids),seen=new Set(),out=[];A.forEach(a=>a.open.forEach(e=>{if(!set.has(e.sk)||!e.c||wbKindOf(e)!=='math'||(e.x&&e.x.topId))return;const t=stripTags(e.q).trim();if(brief&&(e.pic||t.length>24||stripTags(e.c).length>12))return;if(seen.has(e.k))return;seen.add(e.k);out.push({e,a,t});}));
 return out.sort((x,y)=>x.t.length-y.t.length).slice(0,max);}
const deltaTx=(d,u,min)=>d==null?'':Math.abs(d)<min?`<small class=tcFlat>지난주와 비슷해요</small>`:`<small class="${d>0?'tcUp':'tcDown'}">${d>0?'▲':'▼'} ${Math.abs(d)}${u} <span class=mut>지난주보다</span></small>`;

// ---- 학급 현황 ----
function home(){const C=V.C,A=V.A,lv=C.live,act=lv.filter(a=>a.w[0].n>0),s=(i,k)=>lv.reduce((x,a)=>x+a.w[i][k],0);
 const n0=s(0,'n'),n1=s(1,'n'),p0=pc(s(0,'c'),n0),p1=pc(s(1,'c'),n1),per=act.length?Math.round(n0/act.length):0,act1=lv.filter(a=>a.w[1].n>0).length,per1=act1?Math.round(n1/act1):0;
 let h=`<div class=tcKpiGrid><div class=tcKpi><span>받은 학생</span><b>${A.length}명</b></div>
  <div class=tcKpi><span>최근 7일 동안 푼 학생</span><b>${act.length}<small>/${lv.length}명</small></b></div>
  <div class=tcKpi><span>최근 7일 정답률</span><b>${p0==null?'-':p0+'%'}</b>${n0>=30&&n1>=30?deltaTx(p0-p1,'%p',3):''}</div>
  <div class=tcKpi><span>한 명이 푼 문제</span><b>${per}<small>문제</small></b>${per&&per1?deltaTx(per-per1,'문제',5):''}</div></div>`;
 if(C.oldA.length)h+=`<p class=tcrOld>⏳ 받은 지 ${R.old}일이 넘은 기록이 있어요: ${C.oldA.slice(0,6).map(a=>`${NM(a.name)} ${a.age}일 전`).join(', ')}${C.oldA.length>6?` 외 ${C.oldA.length-6}명`:''} <button type=button class="btn ghost sm" data-act=in>다시 받기</button></p>`;
 const teach=C.top.length?C.top.map((x,i)=>{const ex=wrongs(x.low,x.o.ids,2,1);return `<div class=tcrLes><b class=tcrNo>${i+1}</b><div class=tcrLesT><button type=button class=tcrLink data-act=les data-k="${esc(x.k)}">${esc(x.o.name)}</button><span class=tcrSub>${esc(where(x.o))}</span><span class=tcrSub>🙋 어려워하는 학생 <b>${x.low.length}명</b> ${who(x.low.slice().sort((p,q)=>p.les[x.k].p-q.les[x.k].p))}</span>
   ${mis(x.low,x.o.ids).slice(0,1).map(z=>`<span class=tcrSub>💭 자주 하는 실수: <b>${esc(z.l)}</b></span>`).join('')}${x.base?`<span class=tcrSub>🧱 ${x.base.n}명은 바탕인 <b>${esc(SKM[x.base.id].n)}</b>(${SKM[x.base.id].s})도 흔들려요</span>`:''}${ex.length?`<span class=tcrSub>✏️ 이렇게 틀려요: ${ex.map(({e,t})=>`${fmtMath(esc(t.replace(/\s*=\s*\??\s*$/,'')))} → <b class=tcDown>${fmtMath(esc(e.c))}</b>`).join(' <i class=tcrDot>·</i> ')}</span>`:''}</div>
   <div class=tcrPc><b>${x.p}%</b>${bar(x.p)}</div>${LB(x.k)}</div>`;}).join(''):`<p class=tcrNone>${A.some(a=>a.q)?'👏 여러 학생이 함께 어려워하는 내용이 지금은 없어요.':'아직 푼 문제가 없어요.'}</p>`;
 const ns=A.map(a=>({a,n:needs(a,C)})).map(x=>({...x,s:needScore(x.n)})).filter(x=>x.s>=2).sort((x,y)=>y.s-x.s),show=ns.slice(0,R.needMax);
 const need=show.length?show.map(({a,n})=>`<button type=button class=tcrNeed data-act=stu data-i="${idx(a)}"><b class=tcrNeedN>${NM(a.name)}</b><span><b>${n[0].ic} ${esc(n[0].t)}</b>${n[1]?` <small class=tcrTag>${n[1].ic} ${esc(n[1].tag)}</small>`:''}<small>${esc(n[0].s)}</small></span></button>`).join('')+(ns.length>show.length?`<button type=button class="tcrLink tcrMore" data-act=stuNeed>${ns.length-show.length}명 더 보기</button>`:''):'<p class=tcrNone>🎉 특별히 챙길 학생이 없어요.</p>';
 const ps=A.filter(a=>!show.some(x=>x.a===a)).map(a=>({a,p:praise(a,C)})).filter(x=>x.p).sort((x,y)=>y.p.w-x.p.w).slice(0,R.praiseMax);
 h+=`<div class=tcrHome><div class=panel><div class=tcTitleRow><h2>🎯 다시 가르치면 좋은 내용</h2></div>${teach}</div>
  <div class="panel tcrPriv"><div class=tcTitleRow><h2>👀 먼저 챙길 학생</h2></div>${need}</div></div>
  <p class="tcrOld tcrHid">🙈 이름을 가리는 동안에는 챙길 학생과 칭찬할 학생이 보이지 않아요.</p>
  ${ps.length?`<div class="panel tcrPriv"><div class=tcTitleRow><h2>👏 칭찬할 학생</h2></div><div class=tcrPrs>${ps.map(({a,p})=>`<button type=button class=tcrPr data-act=stu data-i="${idx(a)}">${p.ic} <b>${NM(a.name)}</b> <span>${esc(p.t)}</span></button>`).join('')}</div></div>`:''}`;
 return h;}

// ---- 단원별 ----
function semsOf(){const C=V.C,c={};V.A.forEach(a=>{for(const k in a.units)if(a.units[k].n>=R.unitN){const s=k.split('|')[0];c[s]=(c[s]||0)+1;}});const o=Object.keys(c).filter(s=>c[s]>=1||s===C.main).sort((x,y)=>semIdx(x)-semIdx(y));if(!o.includes(C.main))o.push(C.main);return o.sort((x,y)=>semIdx(x)-semIdx(y));}
function chips(act,list,cur){return `<div class=tcSeg>${list.map(([v,n])=>`<button type=button class="btn sm ${v===cur?'blue sel':'ghost'}" data-act="${act}" data-v="${esc(v)}">${n}</button>`).join('')}</div>`;}
function cell(p,n,i,t){return `<td class="${heat(p)}" ${i>=0?`data-act=stu data-i="${i}"`:''} title="${esc(t||'')}${n?` · ${n}문제`:''}">${p==null?'<span class=mut>-</span>':p}</td>`;}
function unit(){const C=V.C,A=V.A.slice().sort(byName);
 const subs=[['math','➗ 수학'],['ko','📖 국어'],['en','🔤 영어']].filter(([k])=>k==='math'||V.A.some(a=>a[k].n>=R.unitN));if(!subs.some(x=>x[0]===V.sub))V.sub='math';
 let head=`<div class=tcrFil>${chips('sub',subs,V.sub)}`,cols=[],side='';
 if(V.sub==='math'){
  const sems=semsOf();if(!sems.includes(V.sem)){V.sem=C.main;V.unit=0;}
  head+=chips('sem',sems.map(s=>[s,s]),V.sem);
  cols=(UNITS[V.sem]||[]).map((n,i)=>{const uk=unitKey(V.sem,i+1),x=C.U[uk];return{v:String(i+1),h:`${i+1}. ${n}`,p:x&&x.ps.length>=2?x.p:null,cnt:x?x.ps.length:0,get:a=>{const e=a.units[uk];return e&&e.n>=R.unitN?{p:pc(e.c,e.n),n:e.n}:{p:null,n:e?e.n:0};}};});
  if(!V.unit){const t=C.top.find(x=>x.o.sem===V.sem);V.unit=t?t.o.u:(cols.slice().filter(c=>c.p!=null).sort((x,y)=>x.p-y.p)[0]||cols[0]||{v:1}).v|0;if(t&&!V.openL)V.openL=t.k;}
  side=lesList(V.sem,V.unit);
 }else{const src=V.sub==='ko'?KO_COL:EN_COL,sk=V.sub;
  cols=src.map(([k,n])=>{const ps=V.A.map(a=>a[sk].t[k]).filter(e=>e&&e.n>=R.unitN).map(e=>e.c/e.n*100);return{v:k,h:n,cnt:ps.length,p:ps.length?Math.round(ps.reduce((x,y)=>x+y,0)/ps.length):null,get:a=>{const e=a[sk].t[k];return e&&e.n>=R.unitN?{p:pc(e.c,e.n),n:e.n}:{p:null,n:e?e.n:0};}};}).filter(c=>c.cnt);
  if(!cols.some(c=>c.v===V.col))V.col=(cols.slice().sort((x,y)=>(x.p==null?101:x.p)-(y.p==null?101:y.p))[0]||{}).v||'';
  side=langSide(sk,cols);}
 head+='</div>';const cur=V.sub==='math'?String(V.unit):V.col;
 const rows=A.filter(a=>cols.some(c=>c.get(a).n>0)),none=A.filter(a=>!rows.includes(a));
 const tb=`<div class=tcrScroll><table class=tcrMx><thead><tr><th>닉네임</th>${cols.map(c=>`<th class="${c.v===cur?'on':''}"><button type=button data-act=col data-v="${c.v}">${esc(c.h)}</button></th>`).join('')}</tr>
  <tr class=avg><td>반 평균</td>${cols.map(c=>`<td class="${heat(c.p)}">${c.p==null?'<span class=mut>-</span>':c.p}<small>${c.cnt}명</small></td>`).join('')}</tr></thead>
  <tbody>${rows.map(a=>`<tr><td><button type=button class=tcrLink data-act=stu data-i="${idx(a)}">${NM(a.name)}</button></td>${cols.map(c=>{const g=c.get(a);return cell(g.p,g.n,idx(a),c.h);}).join('')}</tr>`).join('')}</tbody></table></div>
  <p class=tcrKey><span class=hG>85~ 튼튼</span><span class=hY>65~84 보통</span><span class=hR>~64 보충</span><span class=hN>- 아직 적음</span> <span class=mut>${V.sub==='math'?'유형마다 최근 10문제':'지금까지 푼 문제'} 정답률(%)</span></p>${none.length?`<p class=tcrKey><span class=mut>기록 없음: </span>${none.map(a=>NM(a.name)).join(', ')}</p>`:''}`;
 return `<div class=panel>${head}<div class="tcrUnit${V.sub==='math'?'':' lang'}"><div class=tcrUnitL>${side}</div><div class=tcrUnitR>${tb}</div></div></div>`;}
function lesRow(k,open){const x=V.C.L[k]||{k,n:0,c:0,p:null,meas:0,low:[]},o=les(k),low=x.low.slice().sort((a,b)=>a.les[k].p-b.les[k].p),ex=open?wrongs(low.length?low:V.A,o.ids,3):[];
 return `<div class="tcrLR${open?' on':''}${x.n?'':' none'}"><button type=button class=tcrLH data-act=openL data-k="${esc(k)}" aria-expanded=${open?'true':'false'}><small>${esc(o.c)}</small><b>${esc(o.name)}</b>${x.n?`<span class=tcrLHp>${bar(x.p)}<b>${x.p}%</b></span><em class="${low.length>=2?'hot':''}">${low.length?low.length+'명':''}</em>`:'<span class="tcrLHp mut">기록 없음</span><em></em>'}</button>
  ${open?`<div class=tcrLB>${low.length?`<p><small>어려워하는 학생</small> ${low.map(a=>stuChip(a,a.les[k].p+'%')).join('')}</p>`:x.n?`<p><small>${x.meas>=3?'👏 어려워하는 학생이 없어요':'아직 푼 학생이 적어요'}</small></p>`:''}${mis(V.A,o.ids).map(z=>`<p class=tcrSub>💭 자주 하는 실수: <b>${esc(z.l)}</b> (${z.n}명)</p>`).join('')}${ex.length?`<div class=tcrEx>${ex.map(({e})=>`<div><span>${fmtMath(wbSafe(e.q))}</span>${e.pic?`<div class=qPic>${wbSafe(e.pic)}</div>`:''}<small>고른 답 <b class=tcDown>${fmtMath(esc(e.c))}</b> · 정답 <b class=tcUp>${fmtMath(esc(e.a))}</b></small></div>`).join('')}</div>`:''}${LB(k)}</div>`:''}</div>`;}
function lesList(sem,u){const ks=chasiUnitKeys(sem,u).filter(k=>(chasiMetaFor(k)||{}).kind==='lesson'&&chasiSkillsOf(k).length),ex=Object.keys(V.C.L).filter(k=>k.slice(0,3)==='sk:'&&les(k).sem===sem&&les(k).u===u),all=ks.concat(ex);
 const reg=ks.filter(k=>V.C.L[k]).concat(ex),no=ks.filter(k=>!V.C.L[k]);
 if(V.openL&&V.openL!=='-'&&!all.includes(V.openL))V.openL='';
 if(!V.openL){const t=reg.map(k=>V.C.L[k]).filter(x=>x.low.length).sort((x,y)=>y.low.length-x.low.length||x.p-y.p)[0];if(t)V.openL=t.k;}
 return `<div class=tcTitleRow><h3>${u}. ${esc(unitNm(sem,u))}</h3></div><div class="tcrLH tcrLHd" aria-hidden=true><small>차시</small><b>배우는 내용</b><span>정답률</span><em>어려움</em></div>${reg.map(k=>lesRow(k,V.openL===k)).join('')||'<p class=tcrNone>이 단원은 아직 푼 학생이 없어요.</p>'}
  ${no.length?`<details class=tcrMoreL ${no.includes(V.openL)?'open':''}><summary>아직 안 푼 차시 ${no.length}개</summary>${no.map(k=>lesRow(k,V.openL===k)).join('')}</details>`:''}`;}
function langSide(sk,cols){const c=cols.find(x=>x.v===V.col),low=V.A.map(a=>({a,g:c?c.get(a):{p:null}})).filter(x=>x.g.p!=null&&x.g.p<70).sort((x,y)=>x.g.p-y.g.p);
 const rl={};V.A.forEach(a=>{((sk==='ko'?koWeakRules(a.m):enWeakRules(a.m))||[]).filter(r=>r.acc<.7).forEach(r=>{const e=rl[r.k]||(rl[r.k]={name:r.name,n:0,c:0,who:[]});e.n+=r.n;e.c+=r.c;e.who.push(a);});});
 const rs=Object.values(rl).sort((x,y)=>y.who.length-x.who.length||x.c/x.n-y.c/y.n).slice(0,5);
 return `<div class=tcTitleRow><h3>${esc(c?c.h:'')}</h3><button type=button class="btn ghost sm" data-act=langRev data-v="${esc(V.col)}">📚 복습 모드</button></div>${low.length?`<p><small class=mut>어려워하는 학생</small> ${low.map(x=>stuChip(x.a,x.g.p+'%')).join('')}</p>`:'<p class=tcrNone>👏 어려워하는 학생이 없어요.</p>'}
  <h3 class=tcrH3>자주 틀리는 규칙</h3>${rs.length?rs.map(r=>`<div class=tcrRule><b>${esc(r.name)}</b><span class=tcrLHp>${bar(pc(r.c,r.n))}<b>${pc(r.c,r.n)}%</b></span><span>${r.who.map(a=>stuChip(a)).join('')}</span></div>`).join(''):'<p class=tcrNone>아직 뚜렷한 규칙이 없어요.</p>'}`;}

// ---- 학생별 ----
const SORTS=[['name','이름 순'],['need','도움 먼저'],['acc','정답률 낮은 순'],['n','많이 푼 순']];
function stu(){const C=V.C,X=V.A.map(a=>{const n=needs(a,C);return{a,n,s:needScore(n),p:praise(a,C)};});
 const by={name:(x,y)=>byName(x.a,y.a),need:(x,y)=>y.s-x.s||byName(x.a,y.a),acc:(x,y)=>(x.a.rp==null?101:x.a.rp)-(y.a.rp==null?101:y.a.rp),n:(x,y)=>y.a.w[0].n-x.a.w[0].n}[V.sort]||(()=>0);X.sort(by);
 const lvl=n=>!n?0:n<10?1:n<25?2:3;
 return `<div class=panel><div class=tcrFil>${chips('sort',SORTS,V.sort)}<span class=tcHint style="margin:0">이름을 누르면 자세히 볼 수 있어요</span></div>
  <div class=tcrScroll><table class=tcrSt><thead><tr><th>닉네임</th><th>최근 7일</th><th>푼 문제</th><th>정답률</th><th>요즘 실력</th><th class=l>먼저 볼 내용</th><th class=l>살필 점</th></tr></thead><tbody>${X.map(({a,n,p})=>{const L=a.low[0],o=L&&les(L.k),w=a.w[0],old=a.age>=R.old;
   return `<tr data-act=stu data-i="${idx(a)}"><td><button type=button class=tcrLink>${NM(a.name)}</button>${a.sem!==C.main?`<small class=mut> ${esc(a.sem)}</small>`:''}</td>
    <td><span class=tcrD7 role=img aria-label="최근 7일 가운데 ${w.days}일 공부">${a.d7.map(d=>`<i class=l${lvl(d.n)} title="${md(d.ds)} · ${d.n}문제"></i>`).join('')}</span></td>
    <td>${w.n||'<span class=mut>0</span>'}</td><td>${w.p==null?'<span class=mut>-</span>':w.p+'%'}${a.dW!=null&&Math.abs(a.dW)>=5?` <small class="${a.dW>0?'tcUp':'tcDown'}">${a.dW>0?'▲':'▼'}${Math.abs(a.dW)}</small>`:''}</td>
    <td><span class="tcrPill ${heat(a.rp)}">${a.rp==null?'-':a.rp+'%'}</span></td><td class=l>${o?`<span class=tcrEl title="${esc(where(o))}">${esc(o.name)}</span>`:'<span class=mut>-</span>'}</td>
    <td class=l>${a.warn.length?'<small class="tcrTag red">⚠ 기록 확인</small>':''}${old?`<small class=tcrTag>⏳ ${a.age}일 전 기록</small>`:''}${n.slice(0,2).map(x=>`<small class="tcrTag warn">${x.ic} ${esc(x.tag)}</small>`).join('')}${!n.length&&p?`<small class="tcrTag good">${p.ic} ${esc(p.tag)}</small>`:''}</td></tr>`;}).join('')}</tbody></table></div>
  <p class=tcrKey><span class=mut>최근 7일 칸: 진할수록 많이 풀었어요 · 요즘 실력: 최근 50문제 정답률</span></p></div>`;}

// ---- 틀린 문제 ----
function wbGroup(e){const kd=wbKindOf(e),x=e.x||{};if(kd==='math'&&!(x.topId&&typeof TopMath!=='undefined'&&TopMath.name(x)))return{k:'sk:'+e.sk,n:(SKM[e.sk]||{}).n||'',sub:SKM[e.sk]?`${SKM[e.sk].s} ${SKM[e.sk].u}단원`:'',id:e.sk};return{k:kd+':'+wbNm(e),n:wbNm(e).replace(/^(국어|영어|IQ) · /,''),sub:''};}
function wb(){const A=V.A,kinds=[['math','➗ 수학'],['ko','📖 국어'],['en','🔤 영어']].filter(([k])=>k==='math'||A.some(a=>a.open.some(e=>wbKindOf(e)===k)));if(!kinds.some(x=>x[0]===V.wsub))V.wsub='math';
 const G={};A.forEach(a=>a.open.forEach(e=>{if(wbKindOf(e)!==V.wsub)return;const g=wbGroup(e),x=G[g.k]||(G[g.k]={...g,who:new Set(),qs:{},t:0});x.who.add(a);x.t++;const q=x.qs[e.k]||(x.qs[e.k]={e,p:[]});q.p.push(a);q.last=e;(q.ch=q.ch||{})[e.c||'-']=(q.ch[e.c||'-']||[]).concat(a);}));
 const L=Object.values(G).sort((x,y)=>y.who.size-x.who.size||y.t-x.t).slice(0,12),F=V.wsub==='math'?fmtMath:x=>x;
 const st=A.slice().sort(byName).filter(a=>a.open.length||wbList(a.m).length),cur=V.A[V.wstu];
 return `<div class=panel><div class=tcTitleRow><h2>📝 여럿이 틀린 내용</h2>${chips('wsub',kinds,V.wsub)}</div>${L.length?L.map((g,i)=>`<details class=tcrWG ${i===0?'open':''}><summary><b>${esc(g.n)}</b>${g.sub?` <small class=mut>${esc(g.sub)}</small>`:''}<span class=tcrCnt>${g.who.size}명 · ${g.t}문제</span></summary>
   <div class=tcrWQs>${Object.values(g.qs).sort((x,y)=>y.p.length-x.p.length||(x.e.pic?1:0)-(y.e.pic?1:0)||x.e.q.length-y.e.q.length).slice(0,6).map(q=>`<div class=tcrWQ><div>${F(wbSafe(q.e.q))}</div>${q.e.pic?`<div class=qPic>${wbSafe(q.e.pic)}</div>`:''}<p>정답 <b class=tcUp>${F(esc(q.e.a))}</b></p>${Object.keys(q.ch).map(c=>`<p>고른 답 <b class=tcDown>${F(esc(c))}</b> ${q.ch[c].map(a=>NM(a.name)).join(', ')}</p>`).join('')}</div>`).join('')}</div>
   ${g.id?`<span class=tcrBtns><button type=button class="btn blue sm" data-act=tvsk data-v="${esc(g.id)}">📺 비슷한 문제 같이 풀기</button><button type=button class="btn ghost sm" data-act=sheetsk data-v="${esc(g.id)}">🖨 학습지</button></span>`:''}</details>`).join(''):'<p class=tcrNone>남아 있는 틀린 문제가 없어요.</p>'}</div>
  <div class="panel tcrPriv"><div class=tcTitleRow><h2>🧒 학생별 오답 노트</h2><span class=tcHint style="margin:0">숫자는 다시 풀 문제</span></div><div class=tcrPick>${st.map(a=>`<button type=button class="tcrStu${cur===a?' on':''}" data-act=wstu data-i="${idx(a)}">${NM(a.name)} <small>${a.open.length}</small></button>`).join('')||'<span class=mut>오답 기록이 아직 없어요.</span>'}</div>${cur?wbOf(cur):''}</div>`;}
function wbOf(a){const L=wbList(a.m),op=L.filter(e=>!e.d).sort((x,y)=>String(y.t).localeCompare(String(x.t))||(y.n||1)-(x.n||1)),dn=L.filter(e=>e.d);
 return `<div class=tcrWbOne><p class=tcrSub><b>${NM(a.name)}</b> · 다시 풀 문제 ${op.length}개${dn.length?` · 해결 ${dn.length}개`:''}</p><div class=wbList>${op.map(tcWbItem).join('')||'<p class=mut>남은 틀린 문제가 없어요 👏</p>'}</div>${dn.length?`<details class=wbDone><summary>해결한 문제 ${dn.length}개 보기</summary><div class=wbList>${dn.map(tcWbItem).join('')}</div></details>`:''}</div>`;}

// ---- 상담 · 인쇄 ----
function rpt(){const A=V.A.slice().sort(byName);return `<div class=panel><div class=tcTitleRow><h2>🧾 상담 요약</h2><span class=tcHint style="margin:0">한 명에 A4 한 장</span><span class=hudSp></span><button type=button class="btn blue sm" data-act=pall>🖨 모두 인쇄 (${A.length}명)</button></div>
 <div class=tcrRpt>${A.map(a=>`<div>${NM(a.name)}<button type=button class="btn ghost sm" data-act=p1 data-i="${idx(a)}">🖨 인쇄</button><button type=button class="btn ghost sm" data-act=s1 data-i="${idx(a)}" title="파일로 저장">💾</button></div>`).join('')}</div></div>`;}

// ===== 학생 한 명 자세히 =====
function helpLines(a,nd){const o=[],L=a.low.slice(0,2),pre=nd.filter(x=>x.k==='guess'||x.k==='gap'||x.k==='zero')[0];
 L.forEach((e,i)=>{const l=les(e.k),b=e.base&&e.base[0];o.push(`<b>${esc(l.name)}</b> (${l.sem}) · 최근 ${e.n}문제 중 ${e.c}개 맞힘${b?` → 바탕인 <b>${esc(SKM[b].n)}</b> (${SKM[b].s})부터 보면 좋아요`:''}`);});
 if(pre)o.push(`${esc(pre.t)} → ${esc(pre.s)}`);
 const ko=koWeakRules(a.m).filter(r=>r.acc<.7)[0],en=enWeakRules(a.m).filter(r=>r.acc<.7)[0];if(ko)o.push(`국어 <b>${esc(ko.name)}</b> ${Math.round(ko.acc*100)}% (${ko.n}문제)`);if(en)o.push(`영어 <b>${esc(en.name)}</b> ${Math.round(en.acc*100)}% (${en.n}문제)`);
 return o.slice(0,4);}
function detail(a,all){const C=V.C,nd=needs(a,C),pr=praise(a,C),hl=helpLines(a,nd),L=a.low[0],mx=100;
 const us=(UNITS[a.sem]||[]).map((n,i)=>({u:i+1,n,e:a.units[unitKey(a.sem,i+1)]})),qs=a.open.slice().sort((x,y)=>(y.n||1)-(x.n||1)||String(y.t).localeCompare(String(x.t))).slice(0,3);
 const flow=[3,2,1,0].map(i=>{const w=a.w[i];return `<div><span>${w.p==null?'':w.p+'%'}</span><i><u style="height:${w.p==null?0:w.p}%"></u></i><b>${['최근 7일','1주 전','2주 전','3주 전'][i]}</b><small>${w.n}문제</small></div>`;}).join('');
 M(`<div class=tcrDt><div class=tcrDtH><h2>${NM(a.name)}</h2><span class=mut>${esc(semName(a.sem||a.m.gs))} · Lv.${lvOf(Math.max(0,+a.m.xp||0)).lv} · ${md(a.asOf)} 기록${a.age?` (${a.age}일 전)`:''}</span>${nd.map(x=>`<small class="tcrTag warn">${x.ic} ${esc(x.tag)}</small>`).join('')}${pr?`<small class="tcrTag good">${pr.ic} ${esc(pr.tag)}</small>`:''}</div>
  ${a.warn.length?`<p class=tcrWarn>⚠ 기록 확인: ${a.warn.map(esc).join(' · ')}</p>`:''}
  <div class=tcrHelp><h3>💡 이렇게 도와주면 좋아요</h3>${hl.length?`<ul>${hl.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p>지금처럼 하면 충분해요. 다음 단원이나 심화 문제에 도전해 보게 해 주세요.</p>'}${pr||a.good.length?`<p class=tcrGood>👏 ${esc(pr?pr.t:`'${les(a.good[0].k).name}' ${a.good[0].p}%`)}</p>`:''}${L?LB(L.k):''}</div>
  <div class=tcrDt2><div class=rvCurBox><h3>4주 흐름 <small class=mut>정답률</small></h3><div class=tcrFlow>${flow}</div></div>
  <div class=rvCurBox><h3>${esc(a.sem)} 단원별 <small class=mut>최근 정답률</small></h3>${us.map(x=>{const p=x.e&&x.e.n>=R.unitN?pc(x.e.c,x.e.n):null;return `<div class=tcrUR><span>${x.u}. ${esc(x.n)}</span>${bar(p)}<b>${p==null?'<span class=mut>-</span>':p+'%'}</b></div>`;}).join('')}
   ${a.ko.n?`<div class=tcrUR><span>📖 국어 <small class=mut>${a.ko.n}문제</small></span>${bar(pc(a.ko.c,a.ko.n))}<b>${pc(a.ko.c,a.ko.n)}%</b></div>`:''}${a.en.n?`<div class=tcrUR><span>🔤 영어 <small class=mut>${a.en.n}문제</small></span>${bar(pc(a.en.c,a.en.n))}<b>${pc(a.en.c,a.en.n)}%</b></div>`:''}</div></div>
  ${qs.length?`<div class=rvCurBox><h3>다시 풀 문제 <small class=mut>모두 ${a.open.length}개</small></h3>${qs.map(tcWbItem).join('')}</div>`:''}
  <details class=tcrAll><summary>전체 기록 보기</summary>${all||''}</details>
  <div class=mbtns><button class="btn blue" data-a=p>🖨 상담 요약 인쇄</button><button class="btn ghost" data-a=x>닫기</button></div></div>`,{p:()=>printDoc(a.name+' 학습 요약',page(a,C)),x:()=>closeM(),_close:()=>closeM()},{wide:true});
 const bx=$('#mbox');if(bx)bx.onclick=onAct;}

// ===== 그리기 · 누르기 =====
// 지금 보이는 탭만 그리고, 나머지는 그 탭을 열 때 그려요 (여러 학생이 한꺼번에 보낼 때 버벅이지 않게)
const DRAW={stat:['#tcrHome',home],unit:['#tcrUnit',unit],stu:['#tcrStu',stu],wb:['#tcrWb',wb],prt:['#tcRpt',rpt]};
const old=new Set();
function draw(k){const d=DRAW[k];if(!d)return;old.delete(k);const el=$(d[0]);if(!el)return;try{el.innerHTML=V.A.length?d[1]():'';}catch(e){console.warn('TCR '+k,e);el.innerHTML='<div class=panel><p class=mut>이 화면을 그리지 못했어요. 새로고침해 주세요.</p></div>';}}
function saveFile(nm,html){const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),x=document.createElement('a');x.href=u;x.download=nm;x.click();setTimeout(()=>URL.revokeObjectURL(u),2000);}
function onAct(ev){const b=ev.target.closest('[data-act]');if(!b)return;const t=b.dataset.act,v=b.dataset.v,k=b.dataset.k,a=b.dataset.i!=null?V.A[+b.dataset.i]:null;sfx('tap');
 const go=s=>{const x=document.querySelector(`#tcSubTabs [data-st=${s}]`);if(x)x.click();const w=$('#view');if(w)w.scrollTop=0;};
 if(t==='stu'){if(a)detail(a,V.old?V.old(a.m):'');}
 else if(t==='tv'){const o=les(k);tv(o.ids,o.name,where(o));}
 else if(t==='sheet'){const o=les(k);sheet(o.ids,o.name,where(o));}
 else if(t==='rev'){const o=les(k);toReview({math:o,name:o.name});}
 else if(t==='tvsk'){const s=SKM[v];if(s)tv([v],s.n,`${s.s} ${s.u}단원`);}
 else if(t==='sheetsk'){const s=SKM[v];if(s)sheet([v],s.n,`${s.s} ${s.u}단원`);}
 else if(t==='langRev'){const g={};V.A.forEach(x=>{const n=parseInt(x.sem,10);if(n)g[n]=(g[n]||0)+1;});const lv=+Object.keys(g).sort((x,y)=>g[y]-g[x])[0]||3;
  if(V.sub==='ko')toReview({ko:{lv,modes:[v]},name:'국어 '+(KO_COL.find(x=>x[0]===v)||[])[1]});
  else{const e={};V.A.forEach(x=>{const n=+x.m.enLevel||0;if(n)e[n]=(e[n]||0)+x.en.n;});toReview({en:{lv:+Object.keys(e).sort((x,y)=>e[y]-e[x])[0]||1,modes:[EN_MODE[v]||'word']},name:'영어 '+(EN_COL.find(x=>x[0]===v)||[])[1]});}}
 else if(t==='les'){const o=les(k);V.sub='math';V.sem=o.sem;V.unit=o.u;V.openL=k;old.add('unit');go('unit');}
 else if(t==='openL'){V.openL=V.openL===k?'-':k;draw('unit');}
 else if(t==='sub'){V.sub=v;V.openL='';draw('unit');}
 else if(t==='sem'){V.sem=v;V.unit=0;V.openL='';draw('unit');}
 else if(t==='col'){if(V.sub==='math'){V.unit=+v;V.openL='';}else V.col=v;draw('unit');}
 else if(t==='sort'){V.sort=v;draw('stu');}
 else if(t==='stuNeed'){V.sort='need';old.add('stu');go('stu');}
 else if(t==='wsub'){V.wsub=v;draw('wb');}
 else if(t==='wstu'){V.wstu=V.wstu===+b.dataset.i?-1:+b.dataset.i;draw('wb');}
 else if(t==='in')go('in');
 else if(t==='p1'&&a)printDoc(a.name+' 학습 요약',page(a,V.C));
 else if(t==='s1'&&a)saveFile(`학습요약_${a.name}_${a.asOf}.html`,docHTML(a.name+' 학습 요약',page(a,V.C)));
 else if(t==='pall'){const A=V.A.slice().sort(byName);toast(`${A.length}명 요약을 준비하고 있어요…`);setTimeout(()=>printDoc('학습 요약',A.map(x=>page(x,V.C)).join('')),60);}
}
const HK='zsm_tcHide';
function hide(on){document.body.classList.toggle('tcHideNm',on);const b=$('#tcrHide');if(b){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?'🙈 이름 가림':'🙈 이름 가리기';}}
const TCR={
 // metas: 학생 기록들, infos: 같은 순서의 {t:받은 시각}, o:{old:m=>'전체 기록' HTML}
 render(metas,infos,o={}){const sel=V.A[V.wstu];V.A=metas.map((m,i)=>an(m,infos&&infos[i]&&infos[i].t));V.C=cls(V.A);V.old=o.old;V.wstu=sel?V.A.findIndex(a=>a.name===sel.name):-1;Object.keys(DRAW).forEach(k=>old.add(k));},
 show(k){if(old.has(k))draw(k);const t=document.querySelector('#tcSubTabs [data-st].on'),b=t&&t.parentElement;if(b&&b.scrollWidth>b.clientWidth)b.scrollLeft=t.offsetLeft-(b.clientWidth-t.offsetWidth)/2;}, // 좁은 화면: 고른 탭이 가려지지 않게
 bind(){['#tcrHome','#tcrUnit','#tcrStu','#tcrWb','#tcRpt'].forEach(s=>{const e=$(s);if(e)e.onclick=onAct;});
  let on=false;try{on=localStorage.getItem(HK)==='1';}catch(e){}hide(on);const b=$('#tcrHide');if(b)b.onclick=()=>{sfx('tap');const n=!document.body.classList.contains('tcHideNm');hide(n);try{localStorage.setItem(HK,n?'1':'0');}catch(e){}};},
 asOf:t=>{const td=today(),d=t?today(gameNow(new Date(t))):td;return d<td?d:td;},
 an,cls,needs,praise,les,short,wrongs,tv,sheet,toReview,printDoc,docHTML,page,R,V
};
window.TCR=TCR;
})();
