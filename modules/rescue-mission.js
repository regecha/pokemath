/* ===== 미션! 포켓몬 구출하기 (수학 · 영어 · 국어) =====
   포켓몬을 한 마리 고르고, 단원(유형)마다 (성급 × N)문제씩 맞히면 그 포켓몬을 얻어요.
   · 수학: 우리 학년 모든 단원 × (성급 × 10)문제  → ★5 = 약 600문제
   · 영어: 내 영어 난이도의 12가지 유형 × (성급 × 10)문제 → ★5 = 약 600문제
   · 국어: 내 학년 수준의 낱말·맞춤법 유형(6~8개)을 합쳐서 ★ 하나당 약 120문제 → ★5 = 약 600문제
   모든 모드(훈련·야생 포획·스토리·끝없는 모험·협동·오답노트 등)에서 맞힌 문제가 모두 세어져요. */
(function(){
 const SUBS=[['math','➗','수학'],['en','📘','영어'],['ko','📖','국어']];
 const SUBN={math:'수학',en:'영어',ko:'국어'};
 const TOTAL_PER_STAR=120; // 수학 12단원 × 10문제와 같은 규모 (★5 = 600문제)
 // 수학 기록(spray 포함)은 예전 그대로 m.rescue, 영어·국어는 m.rescueX 에 따로 보관해요
 function RM(){const m=S.meta;if(!m.rescue||typeof m.rescue!=='object')m.rescue={t:0,p:{},n:0};if(!m.rescue.p||typeof m.rescue.p!=='object')m.rescue.p={};if(!Number.isFinite(m.rescue.n))m.rescue.n=0;m.rescue.spray=!!m.rescue.spray;return m.rescue;}
 function RS(sub){if(!sub||sub==='math')return RM();const m=S.meta;if(!m.rescueX||typeof m.rescueX!=='object')m.rescueX={};let r=m.rescueX[sub];if(!r||typeof r!=='object')r=m.rescueX[sub]={t:0,p:{},n:0};if(!r.p||typeof r.p!=='object')r.p={};if(!Number.isFinite(r.n))r.n=0;return r;}
 function R(){return RM();} // 야생 포켓몬 차단(🧴)은 세 과목이 함께 써요
 const subFromMode=()=>{const q=S.meta.questionMode;return q==='english'?'en':q==='korean'?'ko':'math';};
 const curSub=()=>{const s=S.rescueSub;return(s==='en'||s==='ko'||s==='math')?s:subFromMode();};
 const unitWord=sub=>sub==='math'?'단원':'유형';

 // ---------- 단원(유형) 목록 ----------
 function gradeSems(){const g=String(S.meta.gs||'').split('-')[0];return [g+'-1',g+'-2'].filter(s=>UNITS[s]);}
 function mathUnits(){const out=[];gradeSems().forEach(s=>UNITS[s].forEach((n,i)=>{const u=i+1,pool=SK.filter(x=>x.s===s&&x.u===u);if(pool.length)out.push({sub:'math',s,u,n,k:unitKey(s,u),pool,b:10,idx:out.length+1});}));return out;}
 const EN_U=[
  {id:'v1',n:'단어 뜻 알기',t:'vocabulary',d:['ek']},
  {id:'v2',n:'영어 단어 찾기',t:'vocabulary',d:['ke']},
  {id:'v3',n:'철자 익히기',t:'vocabulary',d:['sp','ms']},
  {id:'v4',n:'반대말 · 종류 찾기',t:'vocabulary',d:['an','od']},
  {id:'g1',n:'문법 빈칸 채우기',t:'grammar',not:['ok','er']},
  {id:'g2',n:'올바른 · 틀린 문장 찾기',t:'grammar',d:['ok','er']},
  {id:'t1',n:'영어 문장 뜻 알기',t:'translation',d:['ek']},
  {id:'t2',n:'뜻에 맞는 영어 문장',t:'translation',d:['ke']},
  {id:'t3',n:'빈칸 · 어순 맞추기',t:'translation',d:['bl','wo']},
  {id:'r1',n:'글의 내용 이해',t:'reading',d:['ek','mt']},
  {id:'r2',n:'글 속 낱말 · 빈칸',t:'reading',d:['cz','ct']},
  {id:'r3',n:'글에 없는 낱말 찾기',t:'reading',d:['nw']},
  {id:'d1',n:'대화 내용 이해',t:'dialogue',d:['ek']},
  {id:'l1',n:'듣고 내용 이해',t:'listen',d:['ek']}];
 const enHas=(u,d)=>u.d?u.d.includes(d):!u.not.includes(d);
 const enLv=()=>Math.max(1,Math.min(EN_LEVELS.length,+S.meta.enLevel||1));
 const _enU={};
 function enUnits(){const L=enLv();if(_enU[L])return _enU[L];const cnt={};EN_U.forEach(u=>cnt[u.id]=0);
  ['vocabulary','grammar','translation','reading','dialogue','listen'].forEach(t=>{const n=enSize(L,t);for(let i=0;i<n;i++)enDirs(L,t,i).forEach(d=>{EN_U.forEach(u=>{if(u.t===t&&enHas(u,d))cnt[u.id]++;});});});
  const list=EN_U.filter(u=>cnt[u.id]>=10),base=Math.max(3,Math.round(TOTAL_PER_STAR/Math.max(1,list.length)));
  return _enU[L]=list.map((u,i)=>({sub:'en',s:'en',u:u.id,n:u.n,k:'en|'+L+'|'+u.id,b:Math.min(base,Math.ceil(cnt[u.id]*.8)),cnt:cnt[u.id],xs:{sub:'en',types:[u.t],d:u.d||null,not:u.not||null,lv:L},idx:i+1,t:u.t,uo:u}));}
 function enUnitOf(t,d){return enUnits().find(U=>U.t===t&&enHas(U.uo,d));}
 function koUnits(){const G=koGrade(),list=[];Object.keys(KO_TYPE).forEach(t=>{const c=KO_BANK[t].filter(it=>it[0]<=G).length;if(c>=3)list.push({t,c});});
  const base=Math.max(3,Math.round(TOTAL_PER_STAR/Math.max(1,list.length)));
  return list.map((x,i)=>({sub:'ko',s:'ko',u:x.t,n:KO_TYPE[x.t],k:'ko|'+G+'|'+x.t,b:Math.min(base,Math.ceil(x.c*.8)),cnt:x.c,xs:{sub:'ko',types:[x.t]},idx:i+1}));}
 function units(sub){return sub==='en'?enUnits():sub==='ko'?koUnits():mathUnits();}

 // ---------- 진행 계산 ----------
 const rarOf=sub=>{const r=RS(sub);return r.t&&MON[r.t]?MON[r.t].rar:0;};
 const needU=(sub,U)=>rarOf(sub)*U.b;
 const capU=U=>5*U.b;
 const gotU=(sub,U)=>Math.min(capU(U),RS(sub).p[U.k]||0);
 function total(sub){sub=sub||'math';let a=0,b=0;units(sub).forEach(U=>{const nd=needU(sub,U);a+=Math.min(nd,gotU(sub,U));b+=nd;});return{a,b};}
 function complete(sub){sub=sub||'math';const us=units(sub);return rarOf(sub)>0&&us.length>0&&us.every(U=>gotU(sub,U)>=needU(sub,U));}
 const perStar=sub=>units(sub).reduce((s,U)=>s+U.b,0); // ★ 하나당 총 문제 수
 function hubText(){try{const sub=subFromMode(),r=RS(sub),tag=sub==='math'?'':'['+SUBN[sub]+'] ';if(!r.t||!MON[r.t])return tag+'원하는 포켓몬을 골라 구출해요';const t=total(sub);return tag+esc(MON[r.t].name)+' 구출하는 중 · '+t.a+' / '+t.b+'문제';}catch(e){return '';}}

 async function award(sub){const r=RS(sub),m=S.meta,id=r.t;if(!id||!MON[id])return;
  const isNew=!m.col[id];addCard(id,1);if(m.shard)delete m.shard[id];
  r.n=(r.n||0)+1;r.t=0;r.p={};sfx('rare');confetti(40);autoSave();
  try{await cardRewardFx([{id,isNew}],{title:'✨ '+MON[id].name+' 구출 성공!',logo:'RESCUE!',direct:true});}catch(e){}}

 // 맞힌 문제를 세어요 (훈련 · 전투 · 스토리 · 끝없는 모험 · 협동 등 모든 모드 공통). 풀 때마다 1개씩, 같은 풀이만 두 번 세지 않아요
 let lastHit=null; // 방금 recordAnswer 가 센 한 번의 풀이 (같은 풀이를 훈련 쪽 코드가 또 세지 않게 한 번만 넘겨줘요)
 function hit(q){if(q&&lastHit&&lastHit.q===q){const p=lastHit.p;lastHit=null;return p;}return hit0(q);}
 async function hit0(q){try{if(!q||q.iq||!q.sk)return null;
  const sub=q.ko?'ko':q.en?'en':'math',r=RS(sub);if(!r.t||!MON[r.t])return null;
  let U=null;
  if(sub==='math'){const sk=SKM[q.sk];if(!sk)return null;const k=unitKey(sk.s,sk.u);U=mathUnits().find(u=>u.k===k);}
  else if(sub==='en'){
   const rf=q.ref,tp=(rf&&rf.t)||q.type;
   if(rf)U=enUnitOf(rf.t,rf.d);
   if(!U&&tp){const eu=enUnits();U=eu.find(u=>u.t===tp&&gotU('en',u)<needU('en',u))||eu.find(u=>u.t===tp);}
   if(!U&&(tp==='dialogue'||tp==='listen')){const eu=enUnits();U=eu.find(u=>u.t==='reading'&&gotU('en',u)<needU('en',u))||eu.find(u=>u.t==='reading');}
  }
  else{U=koUnits().find(u=>u.u===q.type);}
  if(!U)return null;
  const nd=needU(sub,U),before=gotU(sub,U);if(before>=capU(U))return null;
  r.p[U.k]=before+1;autoSave();
  const unitDone=before<nd&&before+1>=nd;let done=false;
  if(complete(sub)){done=true;await award(sub);}
  return{unitDone,done,sub};}catch(e){console.warn('rescue hit',e);return null;}}

 // ---------- 시작 ----------
 function findUnit(s,u){const sub=(s==='en'||s==='ko')?s:'math';return units(sub).find(U=>sub==='math'?(U.s===s&&U.u===+u):String(U.u)===String(u));}
 function mkEx(U){return{s:U.s,u:U.u,k:U.k,n:U.n,sub:U.sub,pool:U.sub==='math'?U.pool:Object.assign([{id:'xs'}],{xs:U.xs})};}
 function mk(s,u){const U=findUnit(s,u);return U?mkEx(U):{s,u,k:unitKey(s,u),n:(UNITS[s]||[])[u-1]||'',pool:SK.filter(x=>x.s===s&&x.u===u)};}
 function limitToast(sub){nkLimitPopup(sub);}
 function start(s,u){const U=findUnit(s,u),sub=U?U.sub:'math',r=RS(sub);if(!r.t||!MON[r.t]){toast('먼저 구할 포켓몬을 골라요!');return;}if(!U)return;
  if(gotU(sub,U)>=needU(sub,U)){toast('이 '+unitWord(sub)+'은 이미 다 풀었어요!');return;}
  if(sub!=='math'&&nkLeft(sub)<=0){limitToast(sub);return;}
  startTraining({endless:true,rescue:mkEx(U)});}

 function intro(rc){return new Promise(res=>{const sub=rc.sub||'math',r=RS(sub),U=findUnit(rc.s,rc.u),nd=U?needU(sub,U):0,g=U?gotU(sub,U):0;
  M('<div style="text-align:center"><h2>🆘 구출 미션!</h2><div style="display:flex;justify-content:center;height:100px">'+monImg(r.t,'front')+'</div>'+
   '<p style="font-size:17px;line-height:1.7;margin:8px 0 4px"><b>'+esc(MON[r.t].name)+'</b>을(를) 구출해요!<br><b>'+esc(rc.n)+'</b> '+unitWord(sub)+' 문제만 나와요.</p>'+
   '<p class=mut style="font-size:14px">이 '+unitWord(sub)+' '+g+' / '+nd+'문제 · '+(RM().spray?'🧴 야생 포켓몬 차단 중이라 문제만 풀어요!':'야생 포켓몬 포획에서 푼 문제도 세어져요.')+'</p>'+
   '<div class=mbtns><button class="btn gold big" data-a=go>구출 시작!</button></div></div>',
   {go:()=>{closeM();res();},_close:()=>{closeM();res();}});});}

 // ---------- 구할 포켓몬 고르기 (선생님 교환창처럼 모든 포켓몬 중에서) ----------
 function pick(sub){
  const r=RS(sub);let sel=r.t||0,qs='',rar=0;
  const ids=MON_IDS.filter(id=>MON[id]).slice().sort((a,b)=>a-b);
  const own=id=>S.meta.col[id]||0;
  const ps=perStar(sub);
  const cell=id=>'<div class="dexCell'+(sel===id?' trSel':'')+'" data-id="'+id+'"><span class=no>'+id+'</span>'+(own(id)?'<span class=n2 style="color:#2f7fd6">×'+own(id)+'</span>':'')+monImg(id)+'<span class=nm>'+esc(MON[id].name)+'</span></div>';
  const list=()=>{const t=qs.trim();return ids.filter(id=>(!rar||MON[id].rar===rar)&&(!t||MON[id].name.includes(t)||String(id)===t));};
  const need1=sub==='math'?'모든 단원 '+'__R__'+'문제씩 풀면 구출!':'모든 유형 합쳐서 '+'__T__'+'문제를 풀면 구출!';
  const prev=()=>sel?monImg(sel)+'<div><b>'+esc(MON[sel].name)+'</b> <span class=mut>No.'+sel+' · '+'★'.repeat(MON[sel].rar)+'</span><br><span class=mut>'+need1.replace('__R__',MON[sel].rar*10).replace('__T__',MON[sel].rar*ps)+'</span></div>':'<span class=mut>구출하고 싶은 포켓몬을 눌러 골라요</span>';
  const paint=()=>{const g=$('#rsGrid');if(!g)return;const L=list();
   g.innerHTML=L.map(cell).join('')||'<p class=mut style="grid-column:1/-1;text-align:center">해당하는 포켓몬이 없어요</p>';
   g.querySelectorAll('.dexCell').forEach(c=>c.onclick=()=>{sfx('tap');sel=+c.dataset.id;paint();});
   const pv=$('#rsPrev');if(pv)pv.innerHTML=prev();
   const go=$('#mbox [data-a=go]');if(go)go.disabled=!sel;
   const cn=$('#rsCnt');if(cn)cn.textContent=L.length+' / '+ids.length;};
  const rb=[0,1,2,3,4,5].map(k=>'<button class="fbtn'+(k===0?' on':'')+'" data-rr="'+k+'">'+(k?'★'+k:'전체')+'</button>').join('');
  const guide=sub==='math'?'<span>★ 하나당 <b>10문제</b>씩 · 모든 단원 (★3 = 30문제, ★5 = 50문제)</span>':'<span>★ 하나당 <b>약 '+ps+'문제</b> · '+SUBN[sub]+' 유형 '+units(sub).length+'가지에 나눠서 (★3 = '+3*ps+'문제, ★5 = '+5*ps+'문제)</span>';
  M('<h2 style="margin:0 0 4px">🆘 구할 포켓몬 고르기 <span class=mut style="font-size:14px">· '+SUBN[sub]+'</span></h2><div class=rsGuide style="margin:6px 0"><div><b>⭐</b>'+guide+'</div>'+(r.t&&Object.keys(r.p).length?'<div><b>↩️</b><span>이미 푼 문제는 그대로 이어져요</span></div>':'')+'</div>'+
   '<div class=trBar><input class=inp id=rsQ placeholder="이름이나 번호로 찾기" autocomplete=off><span id=rsCnt class=mut style="font-size:12px"></span></div>'+
   '<div class=trBar style="margin-top:0">'+rb+'</div><div class=trPrev id=rsPrev></div><div class="dexGrid trGrid" id=rsGrid></div>'+
   '<div class=mbtns><button class="btn gold" data-a=go disabled>이 포켓몬 구출하기</button><button class="btn ghost" data-a=x>닫기</button></div>',
   {_close:()=>closeM(),x:()=>closeM(),go:async()=>{if(!sel)return;const rr=RS(sub);rr.t=sel;autoSave();closeM();if(complete(sub))await award(sub);renderRescue();}},{wide:true});
  const qi=$('#rsQ');if(qi)qi.oninput=e=>{qs=e.target.value;paint();};
  document.querySelectorAll('#mbox [data-rr]').forEach(b=>b.onclick=()=>{sfx('tap');rar=+b.dataset.rr;document.querySelectorAll('#mbox [data-rr]').forEach(x=>x.classList.toggle('on',x===b));paint();});
  paint();}

 // ---------- 화면 ----------
 const bar=(a,b)=>{const p=b?Math.min(100,Math.round(a/b*100)):0;return '<div style="height:10px;background:#eadfc4;border-radius:6px;overflow:hidden"><div style="height:100%;width:'+p+'%;background:linear-gradient(90deg,#8be08b,#3cc47c)"></div></div>';};
 function levelRow(sub){
  if(sub==='en'){return '<div class=rsLvRow><span>📘 영어 난이도</span><select class=inp id=rsLv>'+enOrder().map(i=>'<option value="'+(i+1)+'"'+(enLv()===i+1?' selected':'')+'>'+esc(EN_LEVELS[i].n)+'</option>').join('')+'</select></div>';}
  if(sub==='ko'){const kmin=koMin(),kl=(+S.meta.koLevel>=kmin)?+S.meta.koLevel:0,auto=Math.max(1,Math.min(6,parseInt(String(S.meta.gs||'3-1')[0],10)||3));
   return '<div class=rsLvRow><span>📖 국어 수준</span><select class=inp id=rsLv><option value="0"'+(kl?'':' selected')+'>내 학년에 맞춰서 ('+auto+'학년)</option>'+[1,2,3,4,5,6].filter(g=>g>=kmin).map(g=>'<option value="'+g+'"'+(kl===g?' selected':'')+'>'+g+'학년 수준</option>').join('')+'</select></div>';}
  return '';}
 function renderRescue(){
  const sub=curSub();S.rescueSub=sub;
  S.screen='rescue';const m=S.meta,r=RS(sub),us=units(sub),tt=total(sub),has=!!(r.t&&MON[r.t]),spray=RM().spray,ps=perStar(sub);
  const sprayBtn='<button class="btn '+(spray?'green sel':'ghost')+'" id=rsSpray title="켜면 문제를 풀 때 야생 포켓몬이 나타나지 않아요">🧴 회피스프레이: '+(spray?'ON':'OFF')+'</button>';
  const head=has?
   '<div style="display:flex;gap:12px;align-items:center"><div style="width:96px;height:96px;flex:none;display:flex;align-items:center;justify-content:center">'+monImg(r.t,'front')+'</div><div style="flex:1;min-width:0"><div class=jua style="font-size:20px">'+esc(MON[r.t].name)+' <span class=mut style="font-size:14px">'+'★'.repeat(MON[r.t].rar)+'</span></div><div class=mut style="font-size:13px">'+(sub==='math'?'모든 단원 <b>'+rarOf(sub)*10+'문제</b>씩 풀면 구출해요':SUBN[sub]+' 문제 <b>'+tt.b+'문제</b>를 풀면 구출해요')+' · 지금까지 '+(r.n||0)+'마리 구출</div><div style="margin-top:6px">'+bar(tt.a,tt.b)+'<div class=mut style="font-size:12px;margin-top:2px">전체 '+tt.a+' / '+tt.b+'문제</div></div></div></div><div class=mbtns style="margin-top:8px"><button class="btn gold" id=rsPick>다른 포켓몬 고르기</button>'+sprayBtn+'</div>':
   '<div style="text-align:center;padding:8px 0"><div style="font-size:44px">🆘</div><p style="font-size:16px;line-height:1.6;margin:6px 0">구출하고 싶은 포켓몬을 한 마리 골라요!'+((r.n||0)?'<br><span class=mut style="font-size:13px">지금까지 '+r.n+'마리 구출</span>':'')+'</p><button class="btn gold big" id=rsPick>포켓몬 고르기</button><div class=mbtns style="margin-top:10px">'+sprayBtn+'</div></div>';
  const rows=sub==='math'?
   (()=>{const by={};us.forEach(u=>(by[u.s]=by[u.s]||[]).push(u));
    return Object.keys(by).map(s=>'<div class=panel><h3 style="margin-top:0">'+semName(s)+'</h3>'+by[s].map(u=>unitRow(sub,u,has)).join('')+'</div>').join('');})():
   '<div class=panel><h3 style="margin-top:0">'+(sub==='en'?'📘 영어 · '+esc(EN_LEVELS[enLv()-1].n):'📖 국어 · '+koGrade()+'학년 수준')+'</h3>'+(us.length?us.map(u=>unitRow(sub,u,has)).join(''):'<p class=mut>이 수준에는 아직 연습할 유형이 없어요.</p>')+'</div>';
  const tabs='<div class=rsTabs>'+SUBS.map(v=>'<button class="fbtn'+(v[0]===sub?' on':'')+'" data-rsub="'+v[0]+'">'+v[1]+' '+v[2]+'</button>').join('')+'</div>';
  const guide=sub==='math'?
   '<div class=rsGuide><div><b>🎯</b><span>구할 포켓몬을 골라요 · ★ 하나당 <b>10문제</b></span></div><div><b>📚</b><span>우리 학년 <b>모든 단원</b> 문제를 다 풀면 구출 성공!</span></div><div><b>🐾</b><span><b>훈련</b>·<b>야생 포획</b>·<b>스토리</b>·<b>끝없는 모험</b> 등 <b>모든 모드</b>에서 맞힌 문제가 세어져요</span></div><div><b>🧴</b><span><b>야생 포켓몬 차단</b>을 켜면 문제만 빠르게 풀어요</span></div></div>':
   '<div class=rsGuide><div><b>🎯</b><span>구할 포켓몬을 골라요 · ★ 하나당 <b>약 '+ps+'문제</b> (★5 = '+5*ps+'문제)</span></div><div><b>📚</b><span>내 '+(sub==='en'?'영어 난이도':'국어 수준')+'의 <b>모든 유형</b> 문제를 다 풀면 구출 성공!</span></div><div><b>🐾</b><span><b>훈련</b>·<b>야생 포획</b>·<b>스토리</b>·<b>전투</b> 등 <b>모든 모드</b>에서 맞힌 '+SUBN[sub]+' 문제가 세어져요</span></div><div><b>🧴</b><span><b>야생 포켓몬 차단</b>을 켜면 문제만 빠르게 풀어요</span></div></div><p class=rsNote>📅 '+SUBN[sub]+' 문제는 하루 '+NK_DAILY_MAX+'개까지 풀 수 있어요. 큰 포켓몬은 며칠에 걸쳐 구해 봐요!</p>';
  $('#view').innerHTML=hudHTML()+'<div class=wrap><div class=panel><h2 style="margin:0 0 4px">🆘 미션! 포켓몬 구출하기</h2>'+tabs+guide+levelRow(sub)+head+(spray?'<div class=rsGuide style="margin:8px 0 0"><div><b>🧴</b><span><b>야생 포켓몬 차단 중</b> · 오늘의 훈련처럼 문제만 이어서 풀어요</span></div></div>':'')+'</div>'+rows+
   '<div class=panel><div class=mbtns style="margin:0"><button class="btn ghost" id=rsHome>← 홈으로</button></div></div></div>';
  bindHud();
  const p=$('#rsPick');if(p)p.onclick=()=>{sfx('tap');pick(sub);};
  const sp=$('#rsSpray');if(sp)sp.onclick=()=>{sfx('tap');const rr=RM();rr.spray=!rr.spray;autoSave();toast(rr.spray?'🧴 야생 포켓몬이 나타나지 않아요! 문제만 풀어요.':'야생 포켓몬이 다시 나타나요.');renderRescue();};
  $('#rsHome').onclick=()=>{sfx('tap');renderHub();};
  $('#view').querySelectorAll('[data-rsub]').forEach(b=>b.onclick=()=>{sfx('tap');S.rescueSub=b.dataset.rsub;renderRescue();});
  const lv=$('#rsLv');if(lv)lv.onchange=()=>{sfx('tap');if(sub==='en')S.meta.enLevel=+lv.value||1;else{const v=+lv.value||0;S.meta.koLevel=(v&&v<koMin())?0:v;}autoSave();renderRescue();};
  $('#view').querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{sfx('tap');const a=b.dataset.rs.split('|');start(a[0],a[1]);});
 }
 function unitRow(sub,u,has){const nd=needU(sub,u),g=Math.min(nd,gotU(sub,u)),d=has&&g>=nd;
  return '<div class=skRow style="flex-wrap:wrap;gap:6px"><span class=sn style="flex:1;min-width:150px"><b>'+(sub==='math'?u.u:u.idx)+'. '+esc(u.n)+'</b><br><span class=mut style="font-size:12px">'+(has?'푼 문제 '+g+' / '+nd:'포켓몬을 고르면 시작해요')+'</span>'+(has?bar(g,nd):'')+'</span><button class="btn '+(d?'ghost':'blue')+' sm" data-rs="'+(sub==='math'?u.s+'|'+u.u:sub+'|'+u.u)+'"'+(d?' disabled':'')+'>'+(d?'✓ 완료':'구출하기')+'</button></div>';}

 // 홈 화면: 오늘의 훈련 | 미션! 포켓몬 구출하기, 스토리 모드 | 끝없는 모험 을 반반씩 한 줄에 놓아요
 function pairTiles(){
  const pair=(a,b)=>{if(!a||!b||(a.parentNode&&a.parentNode.classList.contains('tileRow')))return;
   const row=document.createElement('div');row.className='tileRow';a.parentNode.insertBefore(row,a);row.appendChild(a);row.appendChild(b);};
  pair($('#tTrain'),$('#view .tiles>[data-f=rescue]'));
  pair($('#scHubTile'),$('#rlHubTile'));
 }
 {const __rh=window.renderHub||renderHub;renderHub=function(){const r=__rh.apply(this,arguments);try{pairTiles();}catch(e){console.warn('pairTiles',e);}return r;};}
 window.renderRescue=renderRescue;
 function unitProg(rc){if(!rc)return null;const sub=rc.sub||'math',U=findUnit(rc.s,rc.u);if(!U)return null;const nd=needU(sub,U);if(!nd)return null;return{g:gotU(sub,U),nd,word:unitWord(sub)};}
 window.RESQ={hit,intro,start,mk,unitProg,hubText,units:()=>mathUnits(),need:()=>rarOf('math')*10,got:k=>Math.min(50,RM().p[k]||0),total:()=>total('math'),complete:()=>complete('math'),R};

 // 영어·국어 문제를 특정 유형으로 좁혀 내요 (구출 미션 · 이번 주 목표의 pool 에 xs 가 붙어 있어요)
 function xsQ(xs){const sub=xs.sub;if(nkLeft(sub)<=0){limitToast(sub);return null;}
  try{if(sub==='en'){S.enForce=xs;try{return makeEnglishQ();}finally{S.enForce=null;}}
   S.koForce=xs.types;try{return makeKoreanQ(null);}finally{S.koForce=null;}}catch(e){console.warn('xsQ',e);return null;}}
 try{const __px=pickQ;pickQ=function(opt){const pl=opt&&opt.pool;if(pl&&pl.xs)return xsQ(pl.xs);return __px.apply(this,arguments);};}catch(e){console.warn('rescue xs',e);}

 // 어떤 모드에서든 문제를 맞히면 구출 미션에도 세어요 (오답 재도전은 제외, 오답노트는 포함). 영어·국어는 이번 주 목표 영역도 함께 세요.
 {const __ra=recordAnswer;recordAnswer=function(q,ok,ms,opt){
  const prevEn=typeof enLv==='function'?enLv():0;
  const prevKo=typeof koGrade==='function'?koGrade():0;
  const r=__ra.apply(this,arguments);
  const tut=(typeof S!=='undefined'&&S&&S.screen==='battle'&&typeof B!=='undefined'&&B&&(B.tut||B.tutReal));
  try{
   const nowEn=typeof enLv==='function'?enLv():0;
   if(nowEn&&prevEn&&nowEn!==prevEn&&RS('en').t>0){const rp=RS('en').p;enUnits().forEach(u=>{const pk='en|'+prevEn+'|'+u.u;if(rp[pk])rp[u.k]=Math.min(capU(u),Math.max(rp[u.k]||0,rp[pk]));});autoSave();}
   const nowKo=typeof koGrade==='function'?koGrade():0;
   if(nowKo&&prevKo&&nowKo!==prevKo&&RS('ko').t>0){const rp=RS('ko').p;koUnits().forEach(u=>{const pk='ko|'+prevKo+'|'+u.u;if(rp[pk])rp[u.k]=Math.min(capU(u),Math.max(rp[u.k]||0,rp[pk]));});autoSave();}
  }catch(e){}
  try{if(q&&(q.en||q.ko)&&!(opt&&opt.retry)&&!tut)nkTick(q,ok);}catch(e){console.warn('nkTick',e);}
  try{if(ok&&q&&(!(opt&&opt.retry)||(opt&&opt.wb))&&!tut){
   const p=hit0(q);lastHit={q,p};p.then(hr=>{if(hr&&hr.unitDone&&!hr.done&&!(S&&S.rqQuiet))toast('✅ 구출 미션: 한 '+unitWord(hr.sub||'math')+'의 문제를 다 풀었어요!');}).catch(()=>{});}}catch(e){console.warn('rescue count',e);}
  return r;};}
 // 구출 미션 중 나타난 야생 포켓몬 포획 전투의 문제도 해당 단원 문제로만 나와요
 try{const __pq=pickQ;pickQ=function(opt){try{if(typeof B!=='undefined'&&B&&B.wildMode&&B.wildState&&B.wildState.rescuePool&&B.wildState.rescuePool.length&&(!opt||!opt.pool)){opt=Object.assign({},opt||{},{pool:B.wildState.rescuePool});delete opt.cyc;delete opt.tier;}}catch(e){}return __pq.call(this,opt);};}catch(e){console.warn('rescue pickQ',e);}
})();
