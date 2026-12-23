/* ===== 🛠 운영자 모드 · ⚔️ 전투 테스트 =====
   모든 포켓몬의 스킬 이펙트를 확인하는 연습용 전투예요 (선생님 화면 → 운영자 모드 탭).
   · 상대 자리: 서로 다른 특성의 랜덤 포켓몬 5마리 (체력 99, 쓰러지면 새로 나와요)
   · 내 손: 카드 없이 「포켓몬 선택하기」 버튼만 있어요. 모든 포켓몬 중 최대 5마리를 골라 「출전하기」
   · 공격은 나만 해요 (문제 없음 · 차례 끝 없음). 내 포켓몬은 언제나 행동 가능, 메가진화·거다이맥스도 바로 가능
   · 기록·보상·도감·저장 데이터는 전혀 바뀌지 않아요 */
(function(){
 if(window.__btLoaded)return;window.__btLoaded=1;
 const MAXSEL=5,FHP=99,BIG=99999;
 let picked=[];                       // 내가 고른 포켓몬 (출전 중)
 const T=()=>!!(B&&B.test);
 /* 스킨·메가 폼(X/Y 등)·거다이맥스 폼: 전투 테스트 안에서만 쓰는 임시 설정이에요 (S.meta·저장 데이터에는 쓰지 않아요) */
 const TS={skin:{},mega:{},gmax:{}};
 const tsClear=()=>{TS.skin={};TS.mega={};TS.gmax={};};
 {const o=skinOf;skinOf=function(id){if(T()&&TS.skin[id]!==undefined)return TS.skin[id];return o.apply(this,arguments);};}
 {const o=megaPickGet;megaPickGet=function(id){if(T()&&TS.mega[id]!==undefined)return TS.mega[id];return o.apply(this,arguments);};}
 {const o=gmaxPickB;gmaxPickB=function(id){if(T()&&TS.gmax[id]!==undefined)return(TS.gmax[id]>0&&GMAXV[1000+id])?1000+id:id;return o.apply(this,arguments);};}

 /* ---------- 상대 5마리: 서로 다른 특성 ---------- */
 const kwKey=id=>{try{return kwOf(MON[id]).k;}catch(e){return 'x'+id;}};
 const BYKW=(()=>{const m={};MON_IDS.forEach(id=>{if(!MON[id])return;const k=kwKey(id);(m[k]=m[k]||[]).push(id);});return m;})();
 const rnd1=a=>a[Math.floor(Math.random()*a.length)];
 function mkFoe(id){const u=mkUnit(id);u.hp=u.max=FHP;u.att=0;u.fresh=0;return u;}
 function pickFoeId(used){const ks=Object.keys(BYKW).filter(k=>!used.has(k));const k=ks.length?rnd1(ks):rnd1(Object.keys(BYKW));return rnd1(BYKW[k]);}
 function fillFoes(){const f=B.foe;
  // 살아 있는 상대는 체력을 99로 되돌리고(상태 이상도 지워요), 쓰러진 자리는 특성이 겹치지 않게 새로 채워요
  for(let i=0;i<f.board.length;i++){const u=f.board[i];if(u&&u.hp>0)f.board[i]=mkFoe(u.id);else f.board[i]=null;}
  for(let i=0;i<f.board.length;i++){if(f.board[i])continue;const used=new Set(f.board.filter(Boolean).map(x=>x.kw));f.board[i]=mkFoe(pickFoeId(used));}
  f.hp=f.max=BIG;}

 /* ---------- 내 포켓몬: 늘 행동 가능 ---------- */
 const mkMine=id=>{const u=mkUnit(id);u.att=hk(u,'double')?2:1;u.fresh=0;return u;};
 function keepReady(){const me=B.me;me.hp=me.max=BIG;me.mana=me.maxMana=6;me.mgUsed=false;me.gmUsed=false;me.mgN=0;
  me.board.forEach(u=>{if(!u)return;u.frozen=0;u.moon=0;u.fresh=0;u.att=hk(u,'double')?2:1;});}
 function refillMine(){const me=B.me;if(me.gmx){try{gmaxEnd(me,'end');}catch(e){me.gmx=null;}}
  picked.forEach((id,i)=>{const u=me.board[i];if(!u||u.hp<=0)me.board[i]=mkMine(id);else u.hp=u.max;});
  for(let i=picked.length;i<me.board.length;i++)me.board[i]=null;
  keepReady();}

 /* ---------- 시작 · 종료 ---------- */
 function startTest(){
  let av=25;try{av=partnerId()||25;}catch(e){}
  const me=mkPlayer((S.meta&&S.meta.name)||'선생님',[],BIG,av,false,MON_IDS.slice(),false);
  const foe=mkPlayer('테스트 상대',[],BIG,rnd1(MON_IDS),false,[],false);
  B={gi:-1,hard:null,g:{n:'전투 테스트',ldr:'테스트 상대',types:[0,0],c:'#c9b8f5'},diff:1,turn:1,round:1,side:'me',test:1,
   me,foe,sel:-1,pick:-1,busy:false,combo:0,qn:0,qc:0,defUsed:false,over:false};
  picked=[];tsClear();me.maxMana=me.mana=6;fillFoes();
  S.screen='battle';$('#view').innerHTML='';$('#battle').classList.add('on');
  try{startBgm('battle');}catch(e){}
  renderBattle();
  try{toast('⚔️ 전투 테스트 · 아래 「포켓몬 선택하기」를 눌러 주세요');}catch(e){}}
 function exitTest(){
  try{closeInfo();closeM();}catch(e){}
  B=null;picked=[];tsClear();try{skinApplyTypes();}catch(e){}   // 테스트용 스킨 속성(오거폰·춤추새)도 원래대로
  const bt=$('#battle');bt.classList.remove('on');bt.innerHTML='';
  try{startBgm('adventure');}catch(e){}
  try{renderTeacher();const b=document.querySelector('#tcTabs [data-tt=op]');if(b)b.click();}catch(e){console.warn('bt exit',e);try{renderTitle();}catch(_){}}}

 /* ---------- 포켓몬 선택하기 (모든 포켓몬 중 5마리) ---------- */
 function openPicker(){
  if(!T()||B.busy)return;
  let chosen=[],q='',flt='all';
  const FLT=[['all','전체'],['1','★1'],['2','★2'],['3','★3'],['4','★4'],['5','★5'],['mega','특수진화'],['gmax','맥스'],['skin','🎨 스킨'],['form','🔄 진화 폼'],['fuse','🧬 합체']];
  const list=()=>{const t=q.trim();return MON_IDS.filter(id=>{const m=MON[id];if(!m)return false;
    if(flt==='mega'&&!MEGA[id])return false;if(flt==='gmax'&&!GMAX[id])return false;if(flt==='skin'&&!SKIN[id])return false;if(flt==='form'&&!((MEGA_ALT[id]&&!MEGA_BY_SKIN[id])||GMAX_ALT[id]))return false;if(flt==='fuse'&&!(FUSE[id]||FUSEP[id]))return false;if(/^[1-5]$/.test(flt)&&m.rar!==+flt)return false;
    return !t||m.name.includes(t)||String(id)===t;});};
  const cell=id=>`<div class="dexCell${chosen.includes(id)?' trSel':''}" data-id="${id}"><span class=no>${id}</span>${spBadges(id)}${monImg(id)}<span class=nm>${esc(MON[id].name)}</span></div>`;
  const prev=()=>chosen.length?chosen.map((id,i)=>`<span style="display:inline-flex;align-items:center;gap:2px;background:#fff;border:2px solid #f0cf7a;border-radius:12px;padding:2px 6px 2px 2px;font-size:12px">${monImg(id)}${esc(MON[id].name)}</span>`).join(' '):`<span class=mut>포켓몬을 눌러 최대 ${MAXSEL}마리까지 골라요</span>`;
  const paint=()=>{const g=$('#btGrid');if(!g)return;const L=list();
   g.innerHTML=L.map(cell).join('')||'<p class=mut style="grid-column:1/-1;text-align:center">해당하는 포켓몬이 없어요</p>';
   g.querySelectorAll('.dexCell').forEach(c=>c.onclick=()=>{sfx('tap');const id=+c.dataset.id,k=chosen.indexOf(id);
    if(k>=0)chosen.splice(k,1);else if(chosen.length>=MAXSEL){toast(`최대 ${MAXSEL}마리까지 고를 수 있어요`);return;}else chosen.push(id);
    c.classList.toggle('trSel',chosen.includes(id));upd();});
   upd();const cn=$('#btCnt');if(cn)cn.textContent=L.length+' / '+MON_IDS.length;};
  const upd=()=>{const pv=$('#btPrev');if(pv)pv.innerHTML=prev();const go=$('#mbox [data-a=go]');if(go){go.disabled=!chosen.length;go.textContent=`⚔️ 출전하기 (${chosen.length}/${MAXSEL})`;}};
  M(`<h2 style="margin:0 0 4px">🎴 포켓몬 선택하기</h2><div class=mut style="font-size:13.5px;line-height:1.6;text-align:left">모든 포켓몬 중에서 <b>최대 ${MAXSEL}마리</b>를 골라 <b>출전하기</b>를 눌러요. 다시 고르면 지금 나와 있는 포켓몬은 모두 바뀌어요.</div>
   <div class=trBar><input class=inp id=btQ placeholder="이름이나 번호로 찾기" autocomplete=off><span id=btCnt class=mut style="font-size:12px"></span></div>
   <div class=trBar style="margin-top:0">${FLT.map(([k,n])=>`<button class="fbtn${k==='all'?' on':''}" data-bf="${k}">${n}</button>`).join('')}</div>
   <div class=trPrev id=btPrev style="flex-wrap:wrap"></div>
   <div class="dexGrid trGrid" id=btGrid></div>
   <div class=mbtns><button class="btn gold" data-a=go disabled>⚔️ 출전하기</button><button class="btn ghost" data-a=x>닫기</button></div>`,
   {_close:()=>closeM(),x:()=>closeM(),go:()=>{if(!chosen.length)return;picked=chosen.slice();closeM();deploy();}},{wide:true});
  const qi=$('#btQ');if(qi)qi.oninput=e=>{q=e.target.value;paint();};
  document.querySelectorAll('#mbox [data-bf]').forEach(b=>b.onclick=()=>{sfx('tap');flt=b.dataset.bf;document.querySelectorAll('#mbox [data-bf]').forEach(x=>x.classList.toggle('on',x===b));paint();});
  paint();}

 /* ---------- 🎨 스킨·진화 폼 바꾸기 (도감처럼 고르는 창 · 테스트에서만 적용) ---------- */
 const FKIND=id=>{const k=[];if(SKIN[id])k.push('skin');if(MEGA_ALT[id]&&!MEGA_BY_SKIN[id])k.push('mega');return k;}; /* 냐오닉스·싸리용·마기아나·스트린더·우라오스는 스킨만 바꿀 수 있어요 (변신 모습은 스킨을 따라감) */
 const fChanged=id=>TS.skin[id]!==undefined||TS.mega[id]!==undefined||TS.gmax[id]!==undefined;
 function openForms(){
  if(!T()||B.busy)return;
  let sel=0,q='',flt='all';
  const FLT=[['all','전체'],['skin','🎨 스킨'],['mega','🔄 메가·특수진화 폼']];
  const ids=()=>{const t=q.trim();return MON_IDS.filter(id=>{if(!MON[id])return false;const k=FKIND(id);if(!k.length)return false;if(flt!=='all'&&!k.includes(flt))return false;return !t||MON[id].name.includes(t)||String(id)===t;});};
  const cell=id=>`<div class="dexCell${id===sel?' trSel':''}" data-id="${id}"><span class=no>${id}</span>${fChanged(id)?'<span class=tg style="font-size:10px">변경</span>':''}${monImg(id)}<span class=nm>${esc(MON[id].name)}</span></div>`;
  const detail=()=>{if(!sel)return '<p class=mut style="text-align:center;margin:8px 0">아래 도감에서 포켓몬을 눌러 주세요</p>';
   const id=sel,k=FKIND(id);let h=`<div style="font-weight:800;margin:4px 0">${esc(MON[id].name)} <span class=mut style="font-weight:400;font-size:12px">· 이 전투 테스트에서만 적용돼요</span></div>`;
   if(k.includes('skin')){const cur=skinOf(id);
    h+=`<div class=skBox><div class=skTtl>🎨 스킨</div><div class=skRow>${[[0,'기본']].concat(SKIN[id]).map(([f,n])=>`<button class="skChip${f===cur?' on':''}" data-fk=skin data-f="${f}"><span class=skImg>${monImg(f||id,'front','',true)}</span><span class=skNm>${f===cur?'✔ ':''}${esc(n)}</span></button>`).join('')}</div></div>`;}
   if(MEGA_BY_SKIN[id]||GMAX_BY_SKIN[id])h+=`<div class=mut style="font-size:12.5px;margin:4px 0">🎨 ${MEGA_BY_SKIN[id]?'메가진화':'거다이맥스'} 모습은 고른 스킨을 따라가요 (따로 고를 수 없어요)</div>`;
   if(k.includes('mega')){const cur=megaPickGet(id);
    h+=`<div class=altBox><div class=altTtl>🔄 메가·특수진화 모습</div><div class=altRow>${MEGA_ALT[id].map(x=>`<button class="altChip${x[0]===cur?' on':''}" data-fk=mega data-f="${x[0]}">${x[0]===cur?'✔ ':''}${esc(x[1])}</button>`).join('')}</div></div>`;}
   if(k.includes('gmax')){const cur=(TS.gmax[id]!==undefined)?TS.gmax[id]:((S.meta.gmaxPick||{})[id]||0);
    h+=`<div class=altBox><div class=altTtl>🔆 거다이맥스 모습</div><div class=altRow>${GMAX_ALT[id].map((x,n)=>`<button class="altChip${n===cur?' on':''}" data-fk=gmax data-f="${n}">${n===cur?'✔ ':''}${esc(x[1])}</button>`).join('')}</div></div>`;}
   return h;};
  const paintDetail=()=>{const d=$('#ftDetail');if(!d)return;d.innerHTML=detail();
   d.querySelectorAll('[data-fk]').forEach(b=>b.onclick=()=>{sfx('tap');applyForm(sel,b.dataset.fk,+b.dataset.f);paintDetail();paintGrid(true);});};
  const paintGrid=keep=>{const g=$('#ftGrid');if(!g)return;const L=ids();
   g.innerHTML=L.map(cell).join('')||'<p class=mut style="grid-column:1/-1;text-align:center">해당하는 포켓몬이 없어요</p>';
   g.querySelectorAll('.dexCell').forEach(c=>c.onclick=()=>{sfx('tap');sel=+c.dataset.id;g.querySelectorAll('.dexCell').forEach(x=>x.classList.toggle('trSel',x===c));paintDetail();});
   const cn=$('#ftCnt');if(cn)cn.textContent=L.length+'마리';};
  M(`<h2 style="margin:0 0 4px">🎨 스킨·진화 폼 바꾸기</h2><div class=mut style="font-size:13.5px;line-height:1.6;text-align:left">스킨, 메가진화 X/Y 같은 모습, 거다이맥스 모습을 마음대로 바꿔 볼 수 있어요. <b>전투 테스트 안에서만</b> 적용되고, 게임 데이터에는 저장되지 않아요.</div>
   <div id=ftDetail style="margin:6px 0"></div>
   <div class=trBar><input class=inp id=ftQ placeholder="이름이나 번호로 찾기" autocomplete=off><span id=ftCnt class=mut style="font-size:12px"></span></div>
   <div class=trBar style="margin-top:0">${FLT.map(([k,n])=>`<button class="fbtn${k==='all'?' on':''}" data-ff="${k}">${n}</button>`).join('')}</div>
   <div class="dexGrid trGrid" id=ftGrid></div>
   <div class=mbtns><button class="btn ghost" data-a=rs>↺ 모두 기본으로</button><button class="btn ghost" data-a=x>닫기</button></div>`,
   {_close:()=>closeM(),x:()=>closeM(),rs:()=>{tsClear();try{skinApplyTypes();}catch(e){}B.me.board.forEach(u=>{if(u&&u.mg&&MEGA[u.id])u.mg=megaPickGet(u.id);if(u&&u.gm)u.gb=gmaxPickB(u.id);});renderBattle();paintDetail();paintGrid();toast('모두 기본 모습으로 되돌렸어요');}},{wide:true});
  const qi=$('#ftQ');if(qi)qi.oninput=e=>{q=e.target.value;paintGrid();};
  document.querySelectorAll('#mbox [data-ff]').forEach(b=>b.onclick=()=>{sfx('tap');flt=b.dataset.ff;document.querySelectorAll('#mbox [data-ff]').forEach(x=>x.classList.toggle('on',x===b));paintGrid();});
  paintDetail();paintGrid();}
 function applyForm(id,kind,f){
  if(kind==='skin'){TS.skin[id]=f;try{skinApplyTypes();}catch(e){}B.me.board.forEach(u=>{if(!u||u.id!==id)return;if(u.mg&&MEGA_BY_SKIN[id])u.mg=megaPickGet(id);if(u.gm&&GMAX_BY_SKIN[id])u.gb=gmaxPickB(id);});}
  else if(kind==='mega'){TS.mega[id]=f;B.me.board.forEach(u=>{if(u&&u.id===id&&u.mg)u.mg=f;});}
  else if(kind==='gmax'){TS.gmax[id]=f;B.me.board.forEach(u=>{if(u&&u.id===id&&u.gm)u.gb=gmaxPickB(id);});}
  try{renderBattle();}catch(e){console.warn('bt form',e);}}

 // 고른 포켓몬을 배치해요 (이미 나와 있던 포켓몬·진화 상태는 모두 지워지고 새로 나와요)
 function deploy(){if(!T())return;const me=B.me;
  try{closeInfo();}catch(e){}
  me.gmx=null;me.board=Array(BOARD_N).fill(null);
  picked.forEach((id,i)=>{me.board[i]=mkMine(id);try{S.meta.dexSeen&&0;}catch(e){}});
  B.sel=-1;B.pick=-1;B.busy=false;B.over=false;keepReady();fillFoes();
  try{sfx('summon');}catch(e){}
  renderBattle();}

 /* ---------- 공격이 끝난 뒤: 상대 5마리 되돌리기 ---------- */
 async function afterAction(){
  if(!B||!B.test)return;B.busy=true;
  await wait(450);if(!B||!B.test)return;
  B.over=false;B.combo=0;
  try{fillFoes();refillMine();}catch(e){console.warn('bt after',e);}
  B.sel=-1;B.pick=-1;B.busy=false;renderBattle();}

 /* ---------- 기존 전투 코드에 끼워 넣기 (전투 테스트일 때만 달라져요) ---------- */
 {const o=pickQ;pickQ=function(){if(T())return null;return o.apply(this,arguments);};}   // 문제 없이 바로 공격
 {const o=targetsFor;targetsFor=function(si){const r=o.apply(this,arguments);if(!T()||si<0||!B.me.board[si])return r;
   r.hero=false;r.units=B.foe.board.map((u,i)=>u&&u.hp>0?i:-1).filter(i=>i>=0);return r;};}   // 도발·방벽 상관없이 아무나 공격
 {const o=megaCan;megaCan=function(P,i){if(!T()||P!==B.me)return o.apply(this,arguments);const u=P.board[i];return !!(u&&!u.mg&&!u.gm&&u.hp>0&&MEGA[u.id]);};}
 {const o=gmaxCan;gmaxCan=function(P,i,show){if(!T()||P!==B.me)return o.apply(this,arguments);const u=P.board[i];return !!(u&&!u.gm&&!u.mg&&u.hp>0&&!P.gmx&&GMAX[u.id]&&u.att>0&&!u.frozen);};}
 {const o=evoLeft;evoLeft=function(){if(T())return false;return o.apply(this,arguments);};}
 {const o=megaDo;megaDo=async function(P,i,r){const t=T()&&P===B.me;if(t)P.mgUsed=false;const ok=await o.apply(this,arguments);if(t&&B&&B.test){keepReady();renderBattle();}return ok;};}
 {const o=gmaxDo;gmaxDo=async function(P,i){const t=T()&&P===B.me;if(t){P.gmUsed=false;P.gmx=null;}const ok=await o.apply(this,arguments);if(t&&B&&B.test){B.me.board.forEach(u=>{if(u){u.att=hk(u,'double')?2:1;u.frozen=0;}});renderBattle();}return ok;};}
 {const o=playerAttack;playerAttack=async function(){const t=T();const r=await o.apply(this,arguments);if(t&&B&&B.test)await afterAction();return r;};}
 {const o=battleMenu;battleMenu=function(){if(!T())return o.apply(this,arguments);
   M(`<h2>⚔️ 전투 테스트</h2><div class=explain style="font-size:14px;line-height:1.7;text-align:left">· 상대는 서로 다른 특성의 포켓몬 5마리예요 (체력 99, 쓰러지면 새로 나와요)<br>· 공격은 나만 하고, 문제는 나오지 않아요<br>· 내 포켓몬은 언제나 행동할 수 있고 메가진화·거다이맥스도 바로 할 수 있어요<br>· 거다이맥스는 한 번 공격하면 풀려요<br>· 기록이나 보상은 바뀌지 않아요</div>
    <div class="mbtns bmBtns"><button class="btn gold" data-a=x>계속하기</button><button class="btn blue" data-a=set>${I('gear')} 설정</button><button class="btn ghost" data-a=q>🛠 운영자 화면으로 나가기</button></div>`,
    {x:()=>closeM(),_close:()=>closeM(),set:()=>showSettings(true),q:()=>{closeM();exitTest();}});};}
 {const o=endBattle;endBattle=function(){if(T()){B.over=false;return;}return o.apply(this,arguments);};}   // 혹시 끝나더라도 기록·보상 없이 계속해요
 {const o=checkEnd;checkEnd=function(){if(T())return false;return o.apply(this,arguments);};}
 {const o=startTurn;startTurn=function(){if(T())return Promise.resolve();return o.apply(this,arguments);};}   // 상대 차례는 오지 않아요

 /* 화면: 손에 카드 대신 「포켓몬 선택하기」, 차례 끝·공부 기술·자동전투는 숨겨요 */
 {const o=renderBattle;renderBattle=function(){const r=o.apply(this,arguments);
   try{if(!T())return r;const bt=document.getElementById('battle');if(!bt)return r;
    const hand=bt.querySelector('.hand');
    if(hand){hand.innerHTML=`<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;padding:6px 0"><button class="btn gold big" id=btPick style="font-size:18px;padding:12px 26px">🎴 포켓몬 선택하기</button><span class=mut style="font-size:12.5px">${picked.length?`지금 ${picked.length}마리 출전 중 · 다시 고르면 모두 바뀌어요`:'모든 포켓몬 중에서 최대 5마리를 골라요'}</span><button class="btn ghost sm" id=btForm style="font-size:12.5px;padding:5px 12px">🎨 스킨·진화 폼 바꾸기</button></div>`;
     const fb=hand.querySelector('#btForm');if(fb)fb.onclick=()=>{sfx('tap');openForms();};
     const b=hand.querySelector('#btPick');if(b)b.onclick=()=>{sfx('tap');openPicker();};}
    ['#bEnd','#bPower','#bAuto','#evoPill','#bEvoOut'].forEach(s=>{const e=bt.querySelector(s);if(e)e.style.display='none';});
    bt.querySelectorAll('.hhp').forEach(h=>{[...h.childNodes].forEach(n=>{if(n.nodeType===3)n.textContent='∞';});});
    bt.querySelectorAll('.bTop .pill, .bTop .mana').forEach(p=>{p.style.display='none';});
    const mid=bt.querySelector('.mid');if(mid&&!mid.querySelector('.btTag')){const t=document.createElement('span');t.className='pill btTag';t.style.cssText='color:#6b3fc2;border-color:#b79cf2;background:#f1eaff';t.textContent='⚔️ 전투 테스트 · 진화 상시 가능';mid.appendChild(t);}
    if(!picked.length&&!B.busy){const m=bt.querySelector('#bMsg');if(m)m.innerHTML='아래 <b>포켓몬 선택하기</b>를 눌러 출전할 포켓몬을 골라요';}
   }catch(e){console.warn('bt render',e);}return r;};}

 /* ---------- 운영자 모드 탭에 「전투 테스트」 메뉴 ---------- */
 {const o=renderTeacher;renderTeacher=function(){const r=o.apply(this,arguments);
   try{const op=document.getElementById('tcOp');
    if(op&&!document.getElementById('btBoxT')){
     const box=document.createElement('div');box.className='gfBox';box.id='btBoxT';
     box.innerHTML=`<h3>⚔️ 전투 테스트</h3>
      <div class=explain>스킬·메가진화·거다이맥스 연출 연습 (기록 미저장)</div>
      <div class=row><button class="btn gold sm" id=btGo>⚔️ 테스트 시작</button></div>`;
     op.appendChild(box);
     document.getElementById('btGo').onclick=()=>{sfx('tap');startTest();};
    }
   }catch(e){console.warn('bt teacher',e);}return r;};}

 window.BATTLETEST={start:startTest,exit:exitTest};
})();
