/* ===== 선생님 실시간 복습 모드 (수학 · 영어 · 국어 범위 지정 + 4자리 접속 + 실시간 모니터링 + 종료 전 잠금) ===== */
(function(){
 const REV_VER=1,revPeerId=r=>'monrev-'+REV_VER+'-'+r;
 const REV_STYLE=`
  #revLockBar{position:fixed;top:0;left:0;right:0;z-index:999;background:linear-gradient(90deg,#1d2d50,#2b4c7e);color:#fff;padding:7px 12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;box-shadow:0 3px 10px rgba(0,0,0,.28);border-bottom:2px solid #ffd23f}
  #revLockBar .rvBadge{background:#ffd23f;color:#2b1d00;font-weight:800;padding:2px 8px;border-radius:7px;font-size:12px;white-space:nowrap}
  #revLockBar .rvBadge.deep{background:linear-gradient(90deg,#ff7a18,#ffb300);color:#2b1200}
  #revLockBar .rvScope{flex:1;min-width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  body.revLocked #view,body.revLocked #battle,body.revLocked .townWrap,body.revLocked .modal{top:calc(var(--vt,0px) + var(--revH,44px))!important;height:calc(var(--vh,100vh) - var(--revH,44px))!important}
  .rvTopBar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  .rvTopInfo{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
  .rvScopeChip{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:700;color:#4a3b1e;background:#f7f0dc;border:1px solid #e0d1ab;border-radius:999px;padding:3px 10px}
  .rvScopeChip.deep{background:#fff1d6;border-color:#f0a52b;color:#8a4300}
  .rvLiveBar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:linear-gradient(100deg,#1d2d50,#2b4c7e);color:#fff;padding:10px 14px;border-radius:14px;border:2px solid #ffd23f;box-shadow:0 4px 14px rgba(29,45,80,.2)}
  .rvLiveLeft{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
  .rvLivePill{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:800;background:rgba(34,197,94,.2);border:1px solid rgba(74,222,128,.65);color:#bbf7d0;padding:3px 8px;border-radius:999px;white-space:nowrap}
  .rvLivePill i{width:7px;height:7px;border-radius:50%;background:#4ade80;display:inline-block;animation:tcPulse 1.5s infinite}
  .rvCodeBtn{font-family:'Jua',monospace;font-size:28px;line-height:1;letter-spacing:3px;padding:5px 12px;border-radius:10px;border:2px solid #ffd23f;background:#fff8dc;color:#1d2d50;cursor:pointer;font-weight:900}
  .rvCodeBtn:hover{background:#ffefad}
  .rvLiveScope{font-size:13px;font-weight:700;color:#eef4ff;background:rgba(255,255,255,.13);padding:4px 10px;border-radius:999px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .rvDirtyBadge{font-size:11px;font-weight:800;background:#ff7a18;color:#fff;padding:2px 7px;border-radius:999px}
  .rvLiveBtns{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  html body #rvLiveHead #rvToggleCfgBtn{background:#2d4a7c!important;background-image:none!important;color:#fff!important;border:1.5px solid #9ec2f2!important;box-shadow:none!important;text-shadow:none!important}
  html body #rvLiveHead #rvToggleCfgBtn::before,html body #rvLiveHead #rvToggleCfgBtn::after{display:none!important}
  html body #rvLiveHead #rvToggleCfgBtn:hover{background:#3a5e9c!important}
  html body #rvLiveHead #rvToggleCfgBtn.on{background:#fff8dc!important;color:#1d2d50!important;border-color:#ffd23f!important}
  .rvStatusLine{font-size:12.5px;color:#6c5c3e;margin-top:6px}
  .rvStatusLine:empty{display:none}
  #rvCfgWrap{margin-top:8px}
  #rvCfgWrap[hidden]{display:none!important}
  .rvCfgHead{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between;padding-bottom:8px;border-bottom:1px dashed #e2d7bc}
  .rvDeepTog{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:2px solid #d9cbb0;background:#fff;color:#5a4628;font-size:13px;font-weight:800;cursor:pointer;transition:background .12s,border-color .12s,color .12s;white-space:nowrap}
  .rvDeepTog input{margin:0;accent-color:#e65c00}
  .rvDeepTog.on{background:linear-gradient(90deg,#ffeed1,#ffd580);border-color:#e67700;color:#7a2e00;box-shadow:0 2px 6px rgba(230,119,0,.2)}
  .rvCfgFoot{display:flex;align-items:center;gap:8px;margin-top:8px;padding:8px 12px;border-radius:10px;background:#eef6ff;border:1.5px solid #bdd7f2}
  .rvSubTabs{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0 6px}
  .rvUnitGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:4px;align-items:start}
  .rvSumStrip{margin-top:10px;display:grid;grid-template-columns:repeat(4,minmax(84px,118px)) minmax(0,1fr);gap:8px;align-items:stretch}
  .rvSumCard{background:#f8fbff;border:1.5px solid #c9d9ee;border-radius:11px;padding:7px 10px;display:flex;flex-direction:column;justify-content:center;gap:2px}
  .rvSumCard span.lbl{font-size:11.5px;color:#536b88;font-weight:700}
  .rvSumCard b.val{font-size:18px;line-height:1.15;color:#1d2d50;font-variant-numeric:tabular-nums}
  .rvSumWeak{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
  .rvWeak{font:inherit;font-size:12.5px;font-weight:700;line-height:1.35;background:#fff5f5;border:1.5px solid #feb2b2;color:#9b2c2c;border-radius:9px;padding:3px 9px;text-align:left}
  button.rvWeak{cursor:pointer}button.rvWeak:hover{background:#ffe4e4}
  .rvTools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:9px}
  .rvMonSplit{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(280px,1fr);gap:10px;margin-top:8px;align-items:start}
  .rvMonSplit.empty{grid-template-columns:1fr}.rvMonSplit.empty>.rvStuCol{display:none}
  .rvStuCol{display:grid;grid-template-columns:repeat(auto-fill,minmax(146px,1fr));gap:6px;align-content:start}
  .rvDetCol{min-width:0;position:sticky;top:8px}
  .rvStuCard{width:100%;min-width:0;box-sizing:border-box;display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:6px;row-gap:5px;align-items:center;border:1.5px solid #dfd4b8;border-radius:10px;padding:7px 8px;background:#fffdf6;cursor:pointer;text-align:left;font:inherit;color:#221b10}
  .rvStuDot{width:9px;height:9px;border-radius:50%;background:#c5ccd6;border:1.5px solid #8f9aa8;flex:0 0 auto}
  .rvStuDot.on{background:#22c55e;border-color:#15803d}
  .rvStuName{font-size:14px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.25}
  .rvStuRow2{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:5px;min-height:17px;min-width:0}
  .rvStrip{display:inline-flex;gap:2px;flex:0 0 auto}
  .rvStrip i{width:5px;height:13px;background:#5fb487}
  .rvStrip i.x{background:#e2645c;height:7px;align-self:flex-end}
  .rvFlag{font-size:11px;font-weight:700;color:#7a6a49;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.3}
  .rvStuCard.f-bad{border-color:#e08a83;background:#fff3f1}.f-bad .rvFlag,.f-low .rvFlag{color:#b3261e}
  .rvStuCard.f-low{border-color:#e08a83}
  .rvStuCard.f-stall{border-color:#e6b64c;background:#fff9e8}.f-stall .rvFlag,.f-fast .rvFlag{color:#8a5a00}
  .rvStuCard.f-fast{border-color:#e6b64c}
  .rvStuCard .rvAccPill{font-variant-numeric:tabular-nums}
  .rvStuCard:hover{border-color:#7aa6d6}
  .rvStuCard.on{border-color:#2b6cb0;box-shadow:0 0 0 1.5px #2b6cb0}
  .rvStuCard.off{opacity:.6}
  .rvAccPill{font-size:11.5px;font-weight:800;padding:1px 7px;border-radius:999px;background:#efe8d6;color:#4a3b1e;white-space:nowrap}
  .rvAccPill.g{background:#cfeeda;color:#1b6e4a}
  .rvAccPill.y{background:#fff0b8;color:#7a5a00}
  .rvAccPill.r{background:#ffd6d3;color:#a01f1f}
  .rvMonBox{border:1.5px solid #c9d9ee;border-radius:14px;padding:11px;background:#f8fbff}
  .rvLogs{max-height:44vh;overflow-y:auto;background:#fff;border:1px solid #dfd4b8;border-radius:10px;padding:4px 10px}
  .rvMonEmpty{border:1.5px dashed #c9d9ee;border-radius:14px;padding:24px 14px;text-align:center;color:#5e728c;background:#f8fbff;font-size:13.5px}
  html body #view #rvStuList .rvStrip i{border-radius:2px!important}
  @media (max-width:860px){.rvUnitGrid{grid-template-columns:1fr}.rvSumStrip{grid-template-columns:repeat(4,minmax(0,1fr))}.rvSumCard.wide{grid-column:1/-1}.rvMonSplit{grid-template-columns:1fr}.rvDetCol{position:static}}
  @media (max-width:600px){.rvStuCol{grid-template-columns:repeat(2,minmax(0,1fr))}.rvSumCard{padding:6px 7px}.rvSumCard b.val{font-size:16px}.rvStuName{font-size:13.5px}}
  .rvSm h3{margin:12px 0 5px;font-size:15px}
  .rvSm{text-align:left}
  .rvSmL{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:3px 9px;align-items:start;padding:8px 0;border-top:1px solid #eadfc8}
  .rvSmL>b{width:23px;height:23px;border-radius:7px;background:#3a4691;color:#fff;display:grid;place-items:center;font-size:13px}
  .rvSmL .tcrSub{display:block}
  @media (max-width:600px){.rvSmL{grid-template-columns:24px minmax(0,1fr)}.rvSmL>.tcrBtns{grid-column:2}}
  .rvSmP{display:flex;flex-wrap:wrap;gap:5px}
  .rvSmP>span{font-size:13px;line-height:1.4;background:#fff;border:1.5px solid #e0d3b5;border-radius:9px;padding:3px 9px}
  .rvSmP small{color:#6a5a3a}
  .rvCurBox{background:#fff;border:1.5px solid #d7e3f4;border-radius:10px;padding:10px;margin:8px 0}
  .rvLogRow{border-bottom:1px solid #e7e1d1;padding:7px 4px;font-size:13px;display:flex;flex-direction:column;gap:3px}
  .rvLogRow:last-child{border-bottom:none}
  .chasiChip{text-align:left;font-size:13px;line-height:1.4;padding:6px 9px;border-radius:9px;border:1.5px solid #d8cdb2;background:#fff;color:#4a3b2a;cursor:pointer;max-width:100%;word-break:keep-all;transition:background .12s,border-color .12s}
  .chasiChip small{font-size:11px;color:#8a7d63}
  .chasiChip.on{background:#e4e7fa;border-color:#3a4691;font-weight:700;color:#262d66;box-shadow:inset 0 0 0 1px #3a4691}
  .chasiChip.on small{color:#4a5596}
  .chasiChip.soon{opacity:.62}
  .chasiChip.all{font-weight:700;background:#fff8e1}
  .chasiChip.all.on{background:#ffeaa7;border-color:#d49b1a;color:#5c4200}
  .chasiChip:disabled{opacity:.55;cursor:not-allowed}
  .rvLiveQBox{margin-top:12px;border:2px solid #f0b429;border-radius:14px;padding:12px;background:#fffaf0}
  .rvPickCard{border:1.5px solid #dfd4b8;border-radius:12px;padding:10px;background:#fff;margin-bottom:8px}
  #revPopOverlay{position:fixed;inset:0;z-index:10050;background:rgba(12,18,32,.72);display:flex;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(3px)}
  .revPopCard{background:#fffdf6;border:3px solid #ffd23f;border-radius:7px;max-width:500px;width:100%;max-height:90vh;overflow-y:auto;padding:18px;box-shadow:0 12px 36px rgba(0,0,0,.45);color:#2c2214}
  .revPopBanner{background:linear-gradient(90deg,#1d2d50,#2b4c7e);color:#fff;padding:8px 12px;border-radius:7px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;font-size:13.5px;margin-bottom:12px}
  .revPopCh{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
  .revPopCh button{padding:11px 10px;border-radius:7px;border:2px solid #d5c8a8;background:#fff;font-size:15px;font-weight:700;cursor:pointer;color:#2c2214;text-align:center}
  .revPopCh button.ok{background:#dff2dc;border-color:#2f9e6e;color:#1b6e4a}
  .revPopCh button.bad{background:#ffe5e5;border-color:#d33;color:#a00}
 `;
 try{const st=document.createElement('style');st.id='revModeCss';st.textContent=REV_STYLE;document.head.appendChild(st);}catch(e){}

 const REV={
  t:{
   room:'',peer:null,conns:{},students:{},selUid:'',filterWrong:false,sort:'name',sid:0,activeTab:'math',cfgOpen:false,cfgDirty:false,
   cfg:{
    subs:['math'],
    deep:false,
    math:{sem:'3-1',units:[],chasi:[]},
    en:{lv:1,modes:['word','grammar','sentence','reading']},
    ko:{lv:3,modes:['pick','dict','space','fix','vocab','proverb','idiom','hanja','read','deep']}
   }
  }
 };
 REV.pickQ=(...a)=>revPickQ(...a);
 REV.cfgSummary=(...a)=>revCfgSummary(...a);
 REV.studentSend=(...a)=>revSend(...a);
 REV.refreshBar=()=>revUpdateBanner();
 REV.sendToAll=obj=>{let n=0;Object.values(REV.t.conns).forEach(c=>{try{if(c.open){c.send(obj);n++;}}catch(e){}});return n;};
 REV.sendToStudent=(uid,obj)=>{try{const c=REV.t.conns[uid];if(c&&c.open){c.send(obj);return true;}}catch(e){}return false;};
 window.REV=REV;

 function revCfgSummary(cfg){
  if(!cfg||!Array.isArray(cfg.subs))return '복습';
  const parts=[];
  if(cfg.subs.includes('math')){
   const m=cfg.math||{};
   let s=(typeof semName==='function'?semName(m.sem):m.sem)||'수학';
   if(m.units&&m.units.length&&m.chasi&&m.chasi.length)s+=` ${m.units.length}개 단원 · 차시 ${m.chasi.length}개`;
   else if(m.chasi&&m.chasi.length)s+=` 차시 ${m.chasi.length}개`;
   else if(m.units&&m.units.length)s+=` ${m.units.length}개 단원`;
   else s+=' 전체';
   parts.push('➗ '+s);
  }
  if(cfg.subs.includes('english')){
   const e=cfg.en||{},lv=(typeof EN_LEVELS!=='undefined'&&EN_LEVELS[(e.lv||1)-1])?EN_LEVELS[(e.lv||1)-1].n:'영어';
   parts.push('🔡 '+lv);
  }
  if(cfg.subs.includes('korean')){
   const k=cfg.ko||{};
   parts.push(`📕 국어 ${k.lv||3}학년`);
  }
  return (parts.join(' · ')||'복습')+(cfg.deep?' · 🔥 심화':'');
 }

 // ---- 선생님 범위 기반 문제 출제 (선행 제한·일일 제한·사다리·기초쌓기·IQ 모두 우회) ----
 function revPickQ(cfg,opt={}){
  if(!cfg||!Array.isArray(cfg.subs)||!cfg.subs.length)return null;
  const sub=cfg.subs[Math.floor(rnd()*cfg.subs.length)];
  const isDeep=!!cfg.deep;
  const rec=(S.rev&&S.rev.recent)||(S.rev&&(S.rev.recent=[]))||[];
  if(sub==='math'){
   const mc=cfg.math||{},sem=mc.sem||(S.meta&&S.meta.gs)||'3-1';
   const hasChasi=typeof chasiMapKeys==='function'||typeof CHASI_G1_MAP!=='undefined';
   const chSet=new Set(Array.isArray(mc.chasi)?mc.chasi:[]);
   const unSet=new Set(Array.isArray(mc.units)?mc.units:[]);
   let pool=SK.filter(s=>s.s===sem);
   // 차시가 골라진 단원은 그 차시만, 차시 없는 단원은 단원 전체 (합집합).
   // 차시 판정은 스킬 id 기준이라 등록 단원·학기가 다른 배정 스킬도 포함해요 (단원 키로 먼저 거르면 빠짐).
   const chUnits=new Set(),effCh=new Set();
   if(chSet.size&&hasChasi){
    chSet.forEach(k=>{
     const mt=typeof chasiMetaFor==='function'?chasiMetaFor(k):(typeof CHASI_G1_META!=='undefined'&&CHASI_G1_META[k]);
     if(!mt){if(!unSet.size)effCh.add(k);return;}
     const uk=unitKey(mt.sem,mt.u);
     if(!unSet.size||unSet.has(uk)){effCh.add(k);chUnits.add(uk);}
    });
   }
   const chMatch=s=>{
    const ks=typeof chasiMapKeys==='function'?chasiMapKeys(s.id):(CHASI_G1_MAP[s.id]||[]);
    if(ks.some(k=>effCh.has(k)))return true;
    for(const k of effCh){
     const mt=typeof chasiMetaFor==='function'?chasiMetaFor(k):(typeof CHASI_G1_META!=='undefined'&&CHASI_G1_META[k]);
     if(mt&&mt.kind==='review'&&typeof chasiReviewSkills==='function'&&chasiReviewSkills(k).includes(s.id))return true;
    }
    return false;
   };
   if(unSet.size||effCh.size){
    pool=SK.filter(s=>{
     const uk=unitKey(s.s,s.u);
     if(unSet.has(uk)&&!chUnits.has(uk))return true;
     return effCh.size?chMatch(s):false;
    });
   }
   const topScopeHasPool=pool.length>0; // 범위가 비었을 때 기존 문제의 폴백은 유지하되 새 심화 문제를 섞지 않는다.
   if(!pool.length)pool=SK.filter(s=>s.s===sem);
   if(!pool.length)pool=SK.slice(0,10);
   if(isDeep){
    // 심화 도전과 같은 걸음: 맞히면 최상위로, 두 번 이어서 틀리면 선생님이 고른 범위의 기본 문제로
    const roll=rnd(),d=deepWalk(),free=topScopeHasPool&&!opt.pop&&typeof TopMath!=='undefined'&&!TopMath.timed();
    if(free&&d.lv===1){const q=deepBase(pool,rec);if(q){q.deep=1;q.revMode=1;return q;}}
    const hasDeep=typeof DEEP_SK!=='undefined';
    const dp=hasDeep?pool.filter(s=>DEEP_SK.has(s.id)):[];
    let sd=dp;
    if(sd.length<3&&hasDeep&&!effCh.size){
     const ok=s=>unSet.size?unSet.has(unitKey(s.s,s.u)):s.s===sem;
     sd=dp.concat(SK.filter(s=>DEEP_SK.has(s.id)&&!dp.includes(s)&&ok(s)));
    }
    const topPool=pool.filter(s=>s.s===sem&&(!unSet.size||unSet.has(unitKey(s.s,s.u))));
    const last=String(rec[rec.length-1]||'').split('|')[0],etc=sd.filter(s=>s.id!==last);if(etc.length||(free&&topPool.length))sd=etc;
    if(free&&TopMath.share&&roll<TopMath.share(topPool,sd.length,d.lv)){
     const q=TopMath.pick(topPool,rnd,rec,d.lv,d.miss>0);
     if(q){rec.push(q.key);if(rec.length>20)rec.shift();balanceAns(q);q.revMode=1;return q;}
    }
    const up=typeof tierPool==='function'?tierPool(pool,'H'):[];
    if(sd.length&&(free||roll<.7))pool=sd;
    else if(up.length)pool=up;
   }
   for(let k=0;k<16;k++){
    const s=pool[Math.floor(rnd()*pool.length)];
    const q=makeQ(s,rnd);if(!q)continue;
    if(rec.includes(q.key)&&k<12)continue;
    rec.push(q.key);if(rec.length>20)rec.shift();
    balanceAns(q);
    if(isDeep){q.deep=1;q.tier='H';}else q.tier=null;
    q.revMode=1;
    return q;
   }
  }
  if(sub==='english'&&typeof makeEnglishQ==='function'){
   const ec=cfg.en||{},prevLv=S.meta.enLevel,prevForce=S.enForce,prevGrad=S.meta.enGrad,prevDeep=S.meta.enDeep;
   const tMap={word:'vocabulary',grammar:'grammar',sentence:'translation',reading:'reading'};
   const ts=(ec.modes||['word']).map(x=>tMap[x]||x).filter(Boolean);
   if(ts.includes('reading'))ts.push('dialogue');if(ts.includes('translation'))ts.push('listen');
   S.meta.enLevel=ec.lv||1;
   S.meta.enGrad={};
   S.meta.enDeep=isDeep?1:0;
   S.enForce={lv:ec.lv||1,types:ts.length?ts:['vocabulary','grammar','translation','reading']};
   try{const q=makeEnglishQ();if(q){if(isDeep){q.deep=1;q.tier='H';}q.revMode=1;}return q;}finally{S.meta.enLevel=prevLv;S.enForce=prevForce;S.meta.enGrad=prevGrad;S.meta.enDeep=prevDeep;}
  }
  if(sub==='korean'&&typeof makeKoreanQ==='function'){
   const kc=cfg.ko||{},prevLv=S.meta.koLevel,prevTypeLv=S.meta.koTypeLv,prevForce=S.koForce,prevGs=S.meta.gs,prevGrad=S.meta.koGrad,prevDeep=S.meta.koDeep;
   S.meta.koLevel=kc.lv||3;S.meta.koTypeLv={};
   S.meta.koGrad={};
   S.meta.koDeep=isDeep?1:0;
   if(kc.lv&&parseInt(String(S.meta.gs||'3-1')[0],10)>kc.lv)S.meta.gs=kc.lv+'-1';
   S.koForce=(kc.modes&&kc.modes.length)?kc.modes.slice():null;
   try{const q=makeKoreanQ(null,kc.lv||3);if(q){if(isDeep){q.deep=1;q.tier='H';}q.revMode=1;}return q;}finally{S.meta.koLevel=prevLv;S.meta.koTypeLv=prevTypeLv;S.koForce=prevForce;S.meta.gs=prevGs;S.meta.koGrad=prevGrad;S.meta.koDeep=prevDeep;}
  }
  return null;
 }

 // pickQ 전역 래핑: 복습 모드 활성 시 무조건 선생님 범위 출제
 const __pickQBeforeRev=pickQ;
 pickQ=function(opt={}){
  if(S.rev&&S.rev.active&&S.rev.cfg){
   const rq=revPickQ(S.rev.cfg);
   if(rq||(S.rev.cfg.subs||[]).includes('korean'))return rq;
  }
  return __pickQBeforeRev.apply(this,arguments);
 };

 // ---- 학생 측 전송 및 잠금 UI ----
 function revSend(obj){
  try{if(S.rev&&S.rev.conn&&S.rev.conn.open){S.rev.conn.send(obj);return true;}}catch(e){}
  return false;
 }
 function revScreenLabel(){
  try{
   if(window.CLASS_RAID&&CLASS_RAID.isStudentActive())return '👹 학급 보스 레이드 전투 중';
   const sc=(S&&S.screen)||'';
   if(sc==='town'||sc==='townGo'||(typeof TW!=='undefined'&&TW&&TW.w)){
    if(typeof TW!=='undefined'&&TW){
     if(TW.gm)return '🕹️ 마을 오락실 미니게임 중';
     if(TW.scene==='home')return '🏠 몬스터디 마을 · 내 집';
     if(TW.scene==='fhome')return '🏡 몬스터디 마을 · 친구 집 방문 중';
     if(TW.scene==='hall')return '🕹️ 몬스터디 마을 오락실 탐색 중';
    }
    return '🏘️ 몬스터디 마을 탐색 중';
   }
   if(sc==='battle'&&typeof B!=='undefined'&&B){
    if(B.t2&&B.t2.boss){const n=(B.coop&&B.coop.players&&B.coop.players.length)||4;return `👹 ${n}인 보스전 플레이 중`;}
    if(B.coop&&B.rl2)return `♾️ 끝없는 모험 2인 플레이 중${B.rl2.floor?' ('+B.rl2.floor+'층)':''}`;
    if(B.coop){const n=(B.coop.players&&B.coop.players.length)||2;return `👹 ${n}인 보스전 플레이 중`;}
    if(B.t2)return '⚔️ 2:2 팀 배틀 플레이 중';
    if(B.pvp)return '⚡ 1:1 친구 대전 중';
    if(B.rl)return '♾️ 끝없는 모험 전투 중';
    if(B.hb)return '🏟️ 하트배틀 아레나 플레이 중';
    if(B.hard!=null)return '🔥 전설·하드 관장 도전 중';
    if(B.gi>=0)return '🏆 배틀리그 관장전 중';
    if(B.wildMode)return '🌿 야생 포켓몬 포획·전투 중';
    return '⚔️ 배틀 진행 중';
   }
   if(sc==='bosscoop')return '👹 협동 보스전 대기실';
   if(sc==='scenarioRLNode'||sc==='scenarioRLEntry'||sc==='scenarioRLBattle'||sc==='scenarioRLEnd'){
    const co=(typeof rl2Co==='function'&&rl2Co());
    return co?'♾️ 끝없는 모험 2인 플레이 중':'♾️ 끝없는 모험 플레이 중';
   }
   if(sc==='scenarioBattle')return '📖 스토리 모드 전투 중';
   if(sc==='scenarioStory'||sc==='scenarioEpilogue')return '📖 스토리 모드 감상 중';
   if(sc==='scenarioYi')return '🐢 불멸의 이순신 스토리 중';
   if(sc==='scenarioSide')return '✧ 사이드 스토리 중';
   if(sc==='scenarioMap'||sc==='scenarioSelect'||sc==='scenarioDeck'||sc==='scenarioDex')return '📖 스토리 모드 준비 중';
   const mp={train:'📝 오늘의 훈련 문제 풀이 중',result:'📊 학습 결과 확인 중',hub:'🏠 메인 로비',league:'🏆 배틀리그 선택 중',pvp:'⚡ 대전 대기실',dex:'📖 도감 구경 중',deck:'🃏 덱 편성 중',grow:'✨ 포켓몬 성장·진화 중',map:'🗺️ 월드맵 보는 중',ach:'🏅 업적 메달 보는 중',card:'🎴 트레이너 카드 보는 중',season:'🎪 시즌 이벤트 화면',trainerSkills:'🎓 트레이너 스킬 화면'};
   return mp[sc]||(sc||'대기 중');
  }catch(e){return (S&&S.screen)||'대기 중';}
 }
 setInterval(()=>{
  try{
   if(!S.rev||!S.rev.active||!S.rev.conn||!S.rev.conn.open)return;
   const lbl=revScreenLabel();
   if(lbl!==S.rev.lastScr){S.rev.lastScr=lbl;revSend({t:'scr',uid:S.rev.uid,screen:lbl,ts:Date.now()});}
  }catch(e){}
 },5000);
 const revTxt=(h,n)=>stripTags(String(h==null?'':h).replace(/<br\s*\/?>|<\/(?:div|p|li|tr|td|th)>/gi,' ')).replace(/\s+/g,' ').trim().slice(0,n); // 줄바꿈이 사라져 글이 붙지 않게
 window.revSendCur=function(q){
  if(!S.rev||!S.rev.active||!q)return;
  const skName=(SKM[q.sk]&&SKM[q.sk].n)||q.iqType||q.type||'문제';
  const lbl=revScreenLabel();S.rev.lastScr=lbl;
  revSend({t:'cur',uid:S.rev.uid,q:revTxt(q.q,220),ch:(q.ch||[]).map(c=>revTxt(c,80)),skName,screen:lbl,ts:Date.now()});
 };

 const __raBeforeRev=recordAnswer;
 recordAnswer=function(q,ok,ms,opt={}){
  const r=__raBeforeRev.apply(this,arguments);
  try{
   if(S.rev&&S.rev.active&&q&&!opt.retry){
    S.rev.solved=(S.rev.solved||0)+1;
    if(ok)S.rev.ok=(S.rev.ok||0)+1;
    const skName=(SKM[q.sk]&&SKM[q.sk].n)||q.iqType||q.type||'문제';
    revSend({
     t:'ans',uid:S.rev.uid,
     q:revTxt(q.q,220),
     ch:(q.ch||[]).map(c=>revTxt(c,80)),
     a:revTxt(q.a,80),
     choice:opt.choice!=null?revTxt(opt.choice,80):'',
     ok:!!ok,ms:Math.round(ms||0),skName,sk:SKM[q.sk]?q.sk:'',screen:revScreenLabel(),ts:Date.now()
    });
    revUpdateBanner();
   }
  }catch(e){}
  return r;
 };

 function revUpdateBanner(){
  let bar=document.getElementById('revLockBar');
  if(!S.rev||!S.rev.active){if(bar)bar.remove();document.body.classList.remove('revLocked');document.documentElement.style.removeProperty('--revH');document.body.style.paddingTop='';try{if(typeof window.townRevSync==='function')window.townRevSync();}catch(e){}return;}
  if(!bar){
   bar=document.createElement('div');bar.id='revLockBar';
   document.body.appendChild(bar);
  }
  document.body.classList.add('revLocked');
  const inSolve=(S.screen==='train'||S.screen==='battle');
  const deepTag=(S.rev.cfg&&S.rev.cfg.deep)?'<span class="rvBadge deep">🔥 심화</span>':'';
  const raid=!!(window.CLASS_RAID&&CLASS_RAID.pending&&CLASS_RAID.pending()); // 나중에 들어가거나 나왔던 레이드 (아래 메뉴가 없는 화면에서만 보여요)
  bar.classList.toggle('hasRaid',raid);
  bar.innerHTML=`<span class=rvBadge>🔒 복습</span>${deepTag}<span class=rvScope>${esc(revCfgSummary(S.rev.cfg))}</span><span><b>${S.rev.solved||0}</b>문제 · 정답 ${S.rev.ok||0}</span>${raid?`<button class="btn gold sm" id=rvRaidGo style="min-height:28px;padding:3px 10px;font-size:12px">👹 레이드</button>`:''}${inSolve?'':`<button class="btn gold sm" id=rvGoBtn style="min-height:28px;padding:3px 10px;font-size:12px">▶ 바로 풀기</button>`}`;
  try{document.documentElement.style.setProperty('--revH',(bar.offsetHeight||44)+'px');}catch(e){}
  const rb=bar.querySelector('#rvRaidGo');if(rb)rb.onclick=()=>CLASS_RAID.enterPending();
  const gb=bar.querySelector('#rvGoBtn');
  if(gb)gb.onclick=()=>{try{sfx('tap');}catch(e){}revStartSolve();};
  try{if(typeof window.townRevSync==='function')window.townRevSync();}catch(e){}
 }

 const rvF=s=>typeof fmtMath==='function'?fmtMath(esc(String(s==null?'':s))):esc(String(s==null?'':s)); // 분수를 세로 분수로
 function revNormAns(v){return String(v==null?'':v).replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().toLowerCase();}
 function revClosePopOverlay(){const el=document.getElementById('revPopOverlay');if(el)el.remove();}
 function revShowPopQ(q){
  if(!S.rev||!S.rev.active||!q)return;
  revClosePopOverlay();
  const pop={id:q.id,answered:false,rewarded:false,closed:false,t0:performance.now(),q};
  S.rev.pop=pop;
  const ov=document.createElement('div');ov.id='revPopOverlay';
  const qHtml=(q.fmt==='math'&&typeof fmtMath==='function')?fmtMath(String(q.q||'')):esc(String(q.q||''));
  const picHtml=q.pic?`<div style="margin:8px 0;text-align:center">${q.pic}</div>`:'';
  const hasCh=Array.isArray(q.ch)&&q.ch.length>0;
  const chHtml=hasCh?`<div class=revPopCh>${q.ch.map((c,i)=>{const chTxt=(q.fmt==='math'&&typeof fmtMath==='function')?fmtMath(String(c)):esc(String(c));return `<button type=button data-rpi="${i}">${chTxt}</button>`;}).join('')}</div>`:`<div style="display:flex;gap:8px;margin-top:12px"><input class=inp id=revPopInp placeholder="정답을 입력하세요" style="flex:1"><button type=button class="btn blue" id=revPopSub>제출</button></div>`;
  ov.innerHTML=`<div class=revPopCard>
   <div class=revPopBanner><span>⚡ 선생님 돌발 문제!</span><span style="background:#ffd23f;color:#2b1d00;padding:2px 8px;border-radius:9px;font-size:12px">🥇 1등 +100 · 정답 +10 코인</span></div>
   ${q.skName?`<div class=mut style="font-size:12px;margin-bottom:4px">${esc(q.skName)}</div>`:''}
   <div style="font-size:18px;font-weight:700;line-height:1.5">${qHtml}</div>
   ${picHtml}
   ${chHtml}
   <div id=revPopMsg style="margin-top:12px;font-size:14px;font-weight:700;min-height:20px"></div>
   <div id=revPopWinner style="margin-top:4px;font-size:13px;color:#b45309;font-weight:700"></div>
   <div style="margin-top:10px;text-align:right"><button type=button class="btn ghost sm" id=revPopCloseBtn style="display:none">닫기</button></div>
  </div>`;
  document.body.appendChild(ov);
  try{sfx('tap');}catch(e){}
  const submit=pick=>{
   if(pop.answered||pop.closed)return;
   pop.answered=true;
   const ms=Math.max(50,Math.round(performance.now()-pop.t0));
   const ok=revNormAns(pick)===revNormAns(q.a);
   pop.ok=ok;
   ov.querySelectorAll('[data-rpi],#revPopInp,#revPopSub').forEach(el=>{el.disabled=true;});
   if(hasCh){
    ov.querySelectorAll('[data-rpi]').forEach(btn=>{
     const val=q.ch[+btn.dataset.rpi];
     if(revNormAns(val)===revNormAns(q.a))btn.classList.add('ok');
     else if(revNormAns(val)===revNormAns(pick))btn.classList.add('bad');
    });
   }
   const msgEl=ov.querySelector('#revPopMsg'),cBtn=ov.querySelector('#revPopCloseBtn');
   if(msgEl){
    const ansDisp=(q.fmt==='math'&&typeof fmtMath==='function')?fmtMath(String(q.a||'')):esc(String(q.a||''));
    msgEl.innerHTML=ok?'<span style="color:#1b6e4a">✅ 정답이에요! 1등 여부를 확인하는 중…</span>':`<span style="color:#d33">❌ 아쉬워요! 정답: ${ansDisp}</span>`;
   }
   if(cBtn)cBtn.style.display='';
   revSend({t:'popans',uid:S.rev.uid,id:q.id,ok,choice:stripTags(String(pick)).slice(0,80),ms});
  };
  if(hasCh){ov.querySelectorAll('[data-rpi]').forEach(b=>b.onclick=()=>submit(q.ch[+b.dataset.rpi]));}
  else{
   const inp=ov.querySelector('#revPopInp'),sb=ov.querySelector('#revPopSub');
   if(sb)sb.onclick=()=>inp&&inp.value.trim()&&submit(inp.value.trim());
   if(inp){inp.focus();inp.onkeydown=e=>{if(e.key==='Enter'&&inp.value.trim())submit(inp.value.trim());};}
  }
  const cBtn=ov.querySelector('#revPopCloseBtn');if(cBtn)cBtn.onclick=()=>revClosePopOverlay();
 }

 function revStopStudent(msg){
  try{window.CLASS_RAID&&CLASS_RAID.studentLeave(true);}catch(e){}
  revClosePopOverlay();
  if(!S.rev)return;
  if(S.rev.reconn){clearTimeout(S.rev.reconn);S.rev.reconn=0;}
  try{S.rev.conn&&S.rev.conn.close();}catch(e){}
  try{S.rev.peer&&S.rev.peer.destroy();}catch(e){}
  S.rev=null;
  revUpdateBanner();
  if(msg){try{toast(msg);sfx('ok');}catch(e){}}
  if(S.screen==='hub'){try{renderHub();}catch(e){}}
 }

 function revStartSolve(){
  if(!S.rev||!S.rev.active)return;
  if(typeof startTraining==='function'){
   if(S.screen==='town'&&typeof window.townLeave==='function'){
    window.townLeave(()=>startTraining({endless:true,rev:true}));
   }else startTraining({endless:true,rev:true});
  }
 }

 // 훈련 화면에서도 복습 모드 중에는 그만두기 시 복습 모드 해제 안 됨을 안내
 const __stBeforeRev=startTraining;
 startTraining=async function(opt={}){
  const r=__stBeforeRev.apply(this,arguments);
  return r;
 };

 // 문제를 풀고 로비로 돌아오면 위쪽 줄의 '바로 풀기' 단추가 다시 보이게
 const __rhBeforeRev=renderHub;
 renderHub=function(){
  const r=__rhBeforeRev.apply(this,arguments);
  try{if(S.screen==='hub'&&S.rev&&S.rev.active&&!document.querySelector('#revLockBar #rvGoBtn'))revUpdateBanner();}catch(e){}
  return r;
 };

 function revConnectStudent(room){
  return new Promise(async res=>{
   let peer=null,done=false,to=0;
   const fin=(ok,why)=>{if(done)return;done=true;clearTimeout(to);if(!ok){try{peer&&peer.destroy();}catch(e){}}res({ok,why});};
   try{
    if(!/^\d{4}$/.test(String(room||''))){fin(false,'숫자 4자리를 넣어 주세요');return;}
    await loadPeer();
    const uid=(typeof gfMeta==='function'?gfMeta().uid:null)||('s'+Math.random().toString(36).slice(2,9));
    peer=new Peer(PO());
    to=setTimeout(()=>fin(false,'선생님 복습 방을 찾지 못했어요. 번호와 선생님 화면을 확인해 주세요'),15000);
    peer.on('disconnected',()=>{try{if(S.rev&&S.rev.active&&!peer.destroyed)peer.reconnect();}catch(e){}});
    peer.on('error',e=>{
     const tp=String(e&&e.type||'');
     if(!done){fin(false,tp==='peer-unavailable'?'그 번호의 복습 방이 없어요. 번호를 다시 확인해 주세요':'연결하지 못했어요');}
     else if(tp==='peer-unavailable'&&S.rev&&S.rev.active){revStopStudent('📚 선생님 복습 방이 닫혀 복습 모드를 마쳤어요.');}
    });
    peer.on('open',()=>{
     const c=peer.connect(revPeerId(room),{reliable:true});
     const bind=conn=>{
      conn.on('open',()=>{
       try{conn.send({t:'join',uid,name:S.meta.name||'(이름 없음)',gs:S.meta.gs||'',lv:typeof lvOf==='function'?lvOf(S.meta.xp||0).lv:1,screen:revScreenLabel()});}catch(e){}
      });
      conn.on('data',d=>{
       if(!d)return;
       if(d.t==='cfg'){
        if(!S.rev){
         S.rev={active:true,room,uid,cfg:d.cfg,solved:0,ok:0,recent:[],peer,conn,reconn:0};
         revUpdateBanner();
         fin(true,'');
        }else{
         const chg=JSON.stringify(S.rev.cfg)!==JSON.stringify(d.cfg);
         S.rev.cfg=d.cfg;S.rev.conn=conn;S.rev.peer=peer;
         revUpdateBanner();
         if(chg){try{toast('📚 선생님이 복습 범위를 바꿨어요: '+revCfgSummary(d.cfg));sfx('tap');}catch(e){}}
        }
       }else if(d.t==='popq'&&d.q){
        revShowPopQ(d.q);
       }else if(d.t==='popwin'){
        const ov=document.getElementById('revPopOverlay');
        if(S.rev&&S.rev.pop&&S.rev.pop.id===d.id){
         if(d.winnerUid===S.rev.uid&&!S.rev.pop.rewarded){
          S.rev.pop.rewarded=true;
          const rw=d.reward||100;
          S.meta.coins=(S.meta.coins||0)+rw;
          try{autoSave();}catch(e){}
          try{sfx('coin');confetti(60);}catch(e){}
          try{if(typeof townCoinSync==='function')townCoinSync();}catch(e){}
          if(ov){
           const m=ov.querySelector('#revPopMsg'),w=ov.querySelector('#revPopWinner'),cb=ov.querySelector('#revPopCloseBtn');
           if(m)m.innerHTML=`<span style="color:#1b6e4a">🏆 1등 정답!! 코인 +${rw}개를 받았어요! (보유 ${S.meta.coins}개)</span>`;
           if(w)w.textContent='';
           if(cb)cb.style.display='';
          }
         }else{
          const srw=d.subReward||10;
          if(S.rev.pop.answered&&S.rev.pop.ok&&!S.rev.pop.rewarded){
           S.rev.pop.rewarded=true;
           S.meta.coins=(S.meta.coins||0)+srw;
           try{autoSave();}catch(e){}
           try{sfx('coin');}catch(e){}
           try{if(typeof townCoinSync==='function')townCoinSync();}catch(e){}
           if(ov){const m=ov.querySelector('#revPopMsg');if(m)m.innerHTML=`<span style="color:#1b6e4a">✅ 정답 보상! 코인 +${srw}개를 받았어요! (보유 ${S.meta.coins}개)</span>`;}
          }
          if(ov){
           const w=ov.querySelector('#revPopWinner');
           if(w)w.textContent=`🥇 1등: ${d.winnerName||'친구'}님이 먼저 맞혔어요! (정답자 전원 +${srw}코인)`;
          }
         }
        }
       }else if(d.t==='popres'){
        const ov=document.getElementById('revPopOverlay');
        if(S.rev&&S.rev.pop&&S.rev.pop.id===d.id){
         const srw=d.subReward||10;
         if(d.ok&&!S.rev.pop.rewarded){
          S.rev.pop.rewarded=true;
          S.meta.coins=(S.meta.coins||0)+srw;
          try{autoSave();}catch(e){}
          try{sfx('coin');}catch(e){}
          try{if(typeof townCoinSync==='function')townCoinSync();}catch(e){}
          if(ov){const m=ov.querySelector('#revPopMsg');if(m)m.innerHTML=`<span style="color:#1b6e4a">✅ 정답 보상! 코인 +${srw}개를 받았어요! (보유 ${S.meta.coins}개)</span>`;}
         }
         if(ov){
          const w=ov.querySelector('#revPopWinner');
          if(w)w.textContent=`🥇 1등: ${d.winnerName||'친구'}님이 먼저 맞혔어요!`;
         }
        }
       }else if(d.t==='popclose'){
        const ov=document.getElementById('revPopOverlay');
        if(S.rev&&S.rev.pop&&S.rev.pop.id===d.id){
         S.rev.pop.closed=true;
         if(ov){
          ov.querySelectorAll('[data-rpi],#revPopInp,#revPopSub').forEach(el=>{el.disabled=true;});
          const w=ov.querySelector('#revPopWinner'),cb=ov.querySelector('#revPopCloseBtn');
          if(w&&!w.textContent)w.textContent='선생님이 이 문제를 마감했어요.';
          if(cb)cb.style.display='';
         }
        }
       }else if(d.t==='end'){
        revStopStudent('📚 선생님이 복습 모드를 종료했어요!');
       }else if(typeof d.t==='string'&&d.t.indexOf('raid_')===0){
        try{window.CLASS_RAID&&CLASS_RAID.onStudentPeerMsg(d);}catch(e){}
       }
      });
      conn.on('close',()=>{
       if(!S.rev||!S.rev.active)return;
       S.rev.reconn=setTimeout(()=>{
        if(!S.rev||!S.rev.active||!S.rev.peer||S.rev.peer.destroyed)return;
        try{const nc=S.rev.peer.connect(revPeerId(room),{reliable:true});bind(nc);}catch(e){}
       },2500);
      });
     };
     bind(c);
    });
   }catch(e){fin(false,'연결하지 못했어요 ('+((e&&e.message)||'오류')+')');}
  });
 }

 window.showReviewJoin=function(){
  if(S.rev&&S.rev.active){
   M(`<h2>📚 복습 모드 진행 중</h2><p style="font-size:14px;line-height:1.6">🔒 선생님이 복습 모드를 종료할 때까지 나갈 수 없어요.<br><b>범위:</b> ${esc(revCfgSummary(S.rev.cfg))}<br><b>푼 문제:</b> ${S.rev.solved||0}개 (정답 ${S.rev.ok||0}개)</p><div class=mbtns><button class="btn gold" data-a=go>▶ 복습 문제 풀기</button><button class="btn ghost" data-a=x>닫기</button></div>`,{
    go:()=>{closeM();revStartSolve();},x:()=>closeM(),_close:()=>closeM()
   });
   return;
  }
  M(`<h2>📚 선생님 복습하기</h2><p class=mut style="font-size:14px;line-height:1.6;text-align:left">선생님 화면에 뜬 <b>숫자 4자리</b>를 넣으면 복습 모드가 시작돼요.<br>선생님이 복습 모드를 종료하기 전까지는 나갈 수 없어요.</p>
   <input class="inp codeIn" id=rvRoom inputmode=numeric maxlength=4 style="width:150px;font-size:26px;text-align:center" placeholder="0000">
   <div id=rvJoinMsg class=mut style="font-size:13px;min-height:20px;margin-top:6px"></div>
   <div class=mbtns><button class="btn blue" data-a=go>📚 입장하기</button><button class="btn ghost" data-a=x>닫기</button></div>`,
   {go:async b=>{
     const r=(($('#rvRoom')||{}).value||'').replace(/\D/g,''),msg=$('#rvJoinMsg');
     if(r.length!==4){if(msg)msg.textContent='숫자 4자리를 넣어 주세요';return;}
     if(b)b.disabled=true;if(msg)msg.textContent='선생님 방에 연결하는 중…';
     const o=await revConnectStudent(r);
     if(o.ok){closeM();try{sfx('ok');}catch(e){}toast('📚 복습 모드 시작! 이제 보스전·모험·스토리·훈련 어디서든 선생님 범위 문제만 나와요!');
      const inTown=(S.screen==='town');
      M(`<h2>📚 복습 모드가 시작됐어요!</h2><p style="font-size:14px;line-height:1.6">이제 <b>보스전 · 끝없는 모험 · 스토리 모드 · 오늘의 훈련</b> 중 무엇을 하든 선생님이 정한 범위의 문제만 나와요.<br><b>범위:</b> ${esc(revCfgSummary(S.rev.cfg))}</p><div class=mbtns><button class="btn gold" data-a=go>▶ 바로 문제 풀기</button>${inTown?'<button class="btn blue" data-a=stay>🏘️ 마을에서 고르기</button><button class="btn ghost" data-a=hub>🔁 로비로</button>':'<button class="btn blue" data-a=hub>🎮 모드 고르기</button>'}</div>`,{
       go:()=>{closeM();revStartSolve();},
       stay:()=>{closeM();},
       hub:()=>{closeM();if(inTown&&typeof window.townSetMode==='function')window.townSetMode('hub');else if(typeof renderHub==='function')renderHub();},
       _close:()=>{closeM();}
      });}
     else{if(b)b.disabled=false;if(msg)msg.textContent=o.why||'연결하지 못했어요';}
    },
    x:()=>closeM(),_close:()=>closeM()});
  setTimeout(()=>{const i=$('#rvRoom');if(i){i.focus();i.onkeydown=e=>{if(e.key==='Enter'){const b=$('#mbox [data-a=go]');b&&b.click();}};}},100);
 };

 // ---- 선생님 화면: 복습 모드 탭 ----
 window.revHostStop=function(){
  try{window.CLASS_RAID&&CLASS_RAID.hostStop(true);}catch(e){}
  const T=REV.t;rvSave();
  Object.values(T.conns).forEach(c=>{try{c.open&&c.send({t:'end'});}catch(e){}});
  const _p=T.peer;setTimeout(()=>{try{_p&&_p.destroy();}catch(e){}},200);
  T.peer=null;T.room='';T.conns={};T.liveQ=null;T.cfgOpen=false;T.cfgDirty=false;
  const tb=document.querySelector('#tcTabs [data-tt=rev]');if(tb)tb.classList.remove('rvLiveTab');
 };

 // ---- 실시간 보기: 반 전체가 한 화면에 ----
 const RV_WAIT=120000,RV_LOG='zsm_tcRevLog'; // 이만큼 새 문제가 없으면 '멈춤' · 이 기기에만 남기는 학습 정리(최근 10번)
 const rvPc=(c,n)=>n?Math.round(c/n*100):null,rvCls=p=>p==null?'':p>=85?' g':p>=65?' y':' r';
 const rvNm=n=>`<span class=tcrNm>${esc(n)}</span>`;
 // 지금 살펴볼 까닭 (급한 것 하나만)
 function rvFlag(st,now){
  if(!REV.t.peer)return null;
  if(!st.online)return{k:'off',w:0,t:'연결 끊김'};
  const L=st.logs||[];let r=0;while(r<L.length&&!L[L.length-1-r].ok)r++;
  if(r>=3)return{k:'bad',w:4,t:`❗ ${r}번 연속 틀림`};
  const wait=now-(st.actAt||now);if(wait>=RV_WAIT)return{k:'stall',w:3,t:`⏸ ${Math.floor(wait/60000)}분째 멈춤`};
  if(L.slice(-6).filter(l=>!l.ok&&l.ms>0&&l.ms<3000).length>=3)return{k:'fast',w:2,t:'🎲 빨리 고름'};
  if(st.solved>=6&&st.ok/st.solved<.5)return{k:'low',w:2,t:`정답률 ${Math.round(st.ok/st.solved*100)}%`};
  return null;
 }
 const RV_PLACE=[[/오락실/,'🕹 오락실'],[/마을/,'🏘 마을'],[/레이드/,'👹 레이드'],[/보스/,'👹 보스전'],[/모험/,'♾ 모험'],[/스토리|이순신/,'📖 스토리'],[/훈련/,'📝 훈련'],[/결과/,'📊 결과'],[/로비/,'🏠 로비'],[/대전|배틀|관장|포획|아레나/,'⚔ 배틀']];
 function rvPlace(x){const t=String(x||'');const m=RV_PLACE.find(p=>p[0].test(t));return m?m[1]:t.slice(0,10)||'대기 중';}
 // 여럿이 틀린 개념 (학생 수가 먼저)
 function rvWeak(stus){const G={};stus.forEach(s=>(s.logs||[]).forEach(l=>{const k=l.sk||l.skName||'기타',g=G[k]||(G[k]={k,name:l.skName||'기타',sk:l.sk||'',n:0,w:0,who:new Set(),ex:[]});g.n++;if(l.ok)return;g.w++;g.who.add(s.uid);if(g.ex.length<3&&l.choice&&!g.ex.some(e=>e.q===l.q))g.ex.push({q:l.q,c:l.choice,a:l.a});}));
  return Object.values(G).filter(g=>g.w).sort((a,b)=>b.who.size-a.who.size||b.w-a.w);}
 const rvIsM=id=>!!id&&SK.includes(SKM[id]),rvSub=x=>`${semName(x.s)} ${x.u}단원`; // 같이 풀기·학습지는 수학 유형만 만들 수 있어요
 function rvSkId(g){if(g.sk)return rvIsM(g.sk)?g.sk:'';const sem=REV.t.cfg.math.sem,L=SK.filter(x=>x.n===g.name),x=L.find(x=>x.s===sem)||L[0];return x?x.id:'';}
 let rvTm=0;
 // 답이 몰려와도 한 번에 모아 그려요. 레이드가 켜져 있거나 다른 탭을 보는 동안에는 그리지 않아요.
 function schedStu(ms){if(rvTm)return;rvTm=setTimeout(()=>{rvTm=0;const box=$('#tcRev');if(!box||!box.getClientRects().length)return;if(document.getElementById('raidOverlay'))return schedStu(1500);renderStuArea();},ms||350);}
 setInterval(()=>{if(REV.t.peer){rvSave();schedStu();}},10000);
 function renderStuArea(){
  const T=REV.t,listEl=$('#rvStuList'),detEl=$('#rvStuDetail'),wrap=$('#rvMonWrap'),sumBar=$('#rvSummaryBar'),tools=$('#rvTools');
  if(!listEl||!detEl)return;
  const now=Date.now(),stus=Object.values(T.students),put=(el,h)=>{if(el&&el._h!==h){el._h=h;el.innerHTML=h;return true;}return false;};
  if(wrap)wrap.style.display=(T.peer||stus.length)?'':'none';
  listEl.closest('.rvMonSplit').classList.toggle('empty',!stus.length);
  if(!stus.length){
   put(sumBar,'');put(tools,'');listEl.innerHTML='';listEl._t=null;detEl._k='';
   detEl.innerHTML=T.peer?'<div class=rvMonEmpty><b>학생 대기 중…</b><div style="margin-top:4px;font-size:12.5px">학생: 홈 → <b>📚 복습 모드</b> → 번호 4자리 입력</div></div>':'';
   return;
  }
  const F=new Map(stus.map(s=>[s.uid,rvFlag(s,now)])),fw=s=>{const f=F.get(s.uid);return f?f.w:s.online?1:0;};
  const nm=(a,b)=>a.name.localeCompare(b.name,'ko')||(a.uid<b.uid?-1:1),ac=s=>s.solved?s.ok/s.solved:1;
  stus.sort(T.sort==='help'?(a,b)=>fw(b)-fw(a)||ac(a)-ac(b)||nm(a,b):nm);
  // 위쪽 요약
  const totQ=stus.reduce((a,s)=>a+(s.solved||0),0),avg=rvPc(stus.reduce((a,s)=>a+(s.ok||0),0),totQ),helpN=stus.filter(s=>fw(s)>=2).length,W=rvWeak(stus).slice(0,3);
  const col=avg==null?'#1d2d50':avg>=85?'#1b6e4a':avg>=65?'#9a5b00':'#b3261e';
  if(put(sumBar,`<div class=rvSumStrip>
    <div class=rvSumCard><span class=lbl>접속</span><b class=val>${stus.filter(s=>s.online).length}/${stus.length}명</b></div>
    <div class=rvSumCard><span class=lbl>푼 문제</span><b class=val>${totQ}</b></div>
    <div class=rvSumCard><span class=lbl>정답률</span><b class=val style="color:${col}">${avg==null?'-':avg+'%'}</b></div>
    <div class=rvSumCard><span class=lbl>살펴볼 학생</span><b class=val style="color:${helpN?'#b3261e':'#1d2d50'}">${helpN}명</b></div>
    <div class="rvSumCard wide"><span class=lbl>여럿이 틀린 개념${W.some(rvSkId)?' · 누르면 같이 풀기':''}</span><div class=rvSumWeak>${W.length?W.map(g=>{const id=rvSkId(g),t=`${esc(g.name)} <b>${g.who.size}명</b>`;return id?`<button type=button class=rvWeak data-rvtv="${esc(id)}">📺 ${t}</button>`:`<span class=rvWeak>${t}</span>`;}).join(''):'<span class=mut style="font-size:12.5px">아직 없어요</span>'}</div></div>
   </div>`))sumBar.querySelectorAll('[data-rvtv]').forEach(b=>b.onclick=()=>{const x=SKM[b.dataset.rvtv];sfx('tap');if(x&&window.TCR)TCR.tv([x.id],x.n,rvSub(x));});
  const hid=document.body.classList.contains('tcHideNm');
  if(put(tools,`<div class=tcSeg><button type=button class="btn sm ${T.sort==='help'?'ghost':'blue sel'}" data-rvsort=name>이름 순</button><button type=button class="btn sm ${T.sort==='help'?'blue sel':'ghost'}" data-rvsort=help>도움 먼저</button></div><span class=hudSp></span><button type=button class="btn ghost sm" id=rvHideNm>🙈 ${hid?'이름 보이기':'이름 가리기'}</button><button type=button class="btn blue sm" id=rvSumBtn>📋 학습 정리</button>`)){
   tools.querySelectorAll('[data-rvsort]').forEach(b=>b.onclick=()=>{sfx('tap');T.sort=b.dataset.rvsort;renderStuArea();});
   $('#rvHideNm').onclick=()=>{const h=$('#tcrHide');if(h)h.click();renderStuArea();};
   $('#rvSumBtn').onclick=()=>{sfx('tap');const d=rvSumData();if(d)rvSumOpen(d);else toast('아직 푼 문제가 없어요');};
  }
  // 학생 칸: 바뀐 칸만 고쳐 그려요 (자리와 스크롤이 그대로예요)
  const tiles=listEl._t||(listEl._t=new Map()),seen=new Set();
  if(!T.students[T.selUid])T.selUid=stus[0].uid;
  stus.forEach((st,i)=>{
   seen.add(st.uid);let el=tiles.get(st.uid);if(!el){el=document.createElement('button');el.type='button';el.dataset.uid=st.uid;tiles.set(st.uid,el);}
   const f=F.get(st.uid),p=rvPc(st.ok,st.solved),cls=`rvStuCard${st.uid===T.selUid?' on':''}${f?' f-'+f.k:''}${f&&f.k==='off'?' off':''}`;if(el.className!==cls)el.className=cls;
   put(el,`<span class="rvStuDot${st.online&&T.peer?' on':''}" aria-hidden=true></span><b class=rvStuName>${rvNm(st.name)}</b><span class="rvAccPill${rvCls(p)}">${st.solved?`${st.ok}/${st.solved}`:'대기'}</span><span class=rvStuRow2><span class=rvStrip aria-hidden=true>${(st.logs||[]).slice(-9).map(l=>l.ok?'<i></i>':'<i class=x></i>').join('')}</span><span class=rvFlag>${f?f.t:T.peer?esc(rvPlace(st.screen)):p==null?'':p+'%'}</span></span>`);
   if(listEl.children[i]!==el)listEl.insertBefore(el,listEl.children[i]||null);
  });
  tiles.forEach((el,uid)=>{if(!seen.has(uid)){el.remove();tiles.delete(uid);}});
  listEl.onclick=e=>{const b=e.target.closest('.rvStuCard');if(!b)return;sfx('tap');T.selUid=b.dataset.uid;renderStuArea();if(window.innerWidth<=860)detEl.scrollIntoView({behavior:'smooth',block:'nearest'});};
  // 고른 학생
  const sel=T.students[T.selUid],cur=T.peer?sel.curQ:null,all=sel.logs||[],key=[sel.uid,sel.online,!!T.peer,all.length,cur?cur.ts:0,sel.screen,T.filterWrong].join('|');
  if(detEl._k===key)return;
  const ob=detEl.querySelector('.rvLogs'),fromB=ob&&detEl._u===sel.uid&&ob.scrollTop>4?ob.scrollHeight-ob.scrollTop:0;detEl._k=key;detEl._u=sel.uid;
  const p=rvPc(sel.ok,sel.solved),mw=rvWeak([sel]).slice(0,2);
  const curHTML=cur?`<div class=rvCurBox><div style="font-size:11.5px;color:#2b6cb0;font-weight:800;margin-bottom:3px">📺 푸는 중 · ${esc(cur.skName||'')}</div><div style="font-size:14.5px;font-weight:700;line-height:1.45;margin-bottom:${cur.ch&&cur.ch.length?6:0}px">${rvF(cur.q)}</div>${cur.ch&&cur.ch.length?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:12px">${cur.ch.map((c,i)=>`<div style="background:#f4f7fb;border:1px solid #dbe4f0;border-radius:6px;padding:4px 7px">${i+1}. ${rvF(c)}</div>`).join('')}</div>`:''}</div>`:'';
  const logs=all.filter(l=>!T.filterWrong||!l.ok);
  const logsHTML=logs.length?logs.slice(-60).reverse().map(l=>`<div class=rvLogRow>
   <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
    <span class=pill style="font-size:11px;padding:1px 7px;${l.ok?'border-color:#2f9e6e;color:#1b6e4a;background:#eefaf2':'border-color:#e08a8a;color:#b3261e;background:#fff2f2'}">${l.ok?'✅ 정답':'❌ 오답'}</span>
    <span class=mut style="font-size:11.5px">#${l.no} · ${esc(l.skName||'')} · ${(l.ms/1000).toFixed(1)}초</span>
   </div>
   <div style="font-size:13.5px;font-weight:700">${rvF(l.q)}</div>
   <div style="font-size:12px">답: <b style="color:${l.ok?'#1b6e4a':'#b3261e'}">${rvF(l.choice||'-')}</b>${!l.ok?` · 정답 <b style="color:#1b6e4a">${rvF(l.a)}</b>`:''}</div>
  </div>`).join(''):`<p class=mut style="font-size:12.5px;margin:8px 2px">${T.filterWrong&&all.length?'틀린 문제가 없어요 👏':'아직 푼 문제가 없어요'}</p>`;
  detEl.innerHTML=`<div class=rvMonBox>
   <div class=row style="align-items:center;gap:6px;flex-wrap:wrap">
    <h3 style="margin:0">${rvNm(sel.name)}</h3><span class="rvAccPill${rvCls(p)}">${sel.solved}문제 · ${p==null?'-':p+'%'}</span>
    <span class=hudSp></span>
    <div class=tcSeg>
     <button type=button class="btn sm ${T.filterWrong?'ghost':'blue sel'}" id=rvLogAll>전체 ${all.length}</button>
     <button type=button class="btn sm ${T.filterWrong?'blue sel':'ghost'}" id=rvLogWrong>오답 ${all.filter(x=>!x.ok).length}</button>
    </div>
   </div>
   ${T.peer?`<div class=mut style="font-size:12.5px;margin-top:4px">${sel.online?esc(sel.screen||'대기 중'):'연결 끊김'}</div>`:''}
   ${mw.length?`<div style="font-size:12.5px;margin-top:3px;color:#9b2c2c">자주 틀림: ${mw.map(g=>`<b>${esc(g.name)}</b> ${g.w}번`).join(' · ')}</div>`:''}
   ${curHTML}
   <div class=rvLogs style="margin-top:8px">${logsHTML}</div>
  </div>`;
  if(fromB){const nb=detEl.querySelector('.rvLogs');nb.scrollTop=nb.scrollHeight-fromB;}
  $('#rvLogAll').onclick=()=>{T.filterWrong=false;renderStuArea();};
  $('#rvLogWrong').onclick=()=>{T.filterWrong=true;renderStuArea();};
 }

 // ---- 📋 학습 정리: 수업이 끝난 뒤 (또는 도중에) 무엇을 다시 볼지 ----
 function rvPast(){try{const a=JSON.parse(localStorage.getItem(RV_LOG)||'[]');return Array.isArray(a)?a.filter(x=>x&&x.sid&&Array.isArray(x.all)):[];}catch(e){return[];}}
 function rvSumData(){const T=REV.t,L=Object.values(T.students),q=L.reduce((a,s)=>a+(s.solved||0),0);if(!q)return null;
  return{sid:T.sid||1,t:Date.now(),scope:revCfgSummary(T.cfg),q,c:L.reduce((a,s)=>a+(s.ok||0),0),
   weak:rvWeak(L).slice(0,5).map(g=>({name:g.name,sk:rvSkId(g),who:g.who.size,n:g.n,w:g.w,ex:g.ex})),
   all:L.map(s=>({n:s.name,q:s.solved||0,c:s.ok||0,w:rvWeak([s]).slice(0,2).map(g=>g.name)}))};}
 let rvSaved='';
 function rvSave(){try{const d=rvSumData();if(!d)return;const k=d.sid+'|'+d.q+'|'+d.all.length;if(k===rvSaved)return;rvSaved=k;localStorage.setItem(RV_LOG,JSON.stringify([d].concat(rvPast().filter(x=>x.sid!==d.sid)).slice(0,10)));}catch(e){}}
 const rvWhen=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;};
 function rvGroups(d){const A=d.all.slice(),qs=A.map(x=>x.q).sort((a,b)=>a-b),med=qs.length?qs[qs.length>>1]:0;
  const few=A.filter(x=>x.q===0||x.q<med*.4).sort((a,b)=>a.q-b.q),help=A.filter(x=>x.q>=5&&x.c/x.q<.6).sort((a,b)=>a.c/a.q-b.c/b.q),good=A.filter(x=>x.q>=Math.max(8,med*.8)&&x.c/x.q>=.9).sort((a,b)=>b.c-a.c).slice(0,8);return{few,help,good};}
 function rvSumBody(d,prn){const g=rvGroups(d),P=(L,f)=>`<div class=rvSmP>${L.map(x=>`<span><b>${prn?esc(x.n):rvNm(x.n)}</b> <small>${f(x)}</small></span>`).join('')}</div>`,sc=x=>`${x.q}문제 ${rvPc(x.c,x.q)}%`;
  return `<div class=${prn?'cards':'tcKpiGrid'}>${[['학생',d.all.length+'명'],['푼 문제',d.q+'개'],['정답률',rvPc(d.c,d.q)+'%'],['한 명당',Math.round(d.q/Math.max(1,d.all.filter(x=>x.q).length))+'문제']].map(([l,v])=>prn?`<div><b>${v}</b><span>${l}</span></div>`:`<div class=tcKpi><span>${l}</span><b>${v}</b></div>`).join('')}</div>
  <h3>🎯 다시 보면 좋은 개념</h3>${d.weak.length?d.weak.slice(0,3).map((w,i)=>`<div class=rvSmL><b>${i+1}</b><div><b>${esc(w.name)}</b><span class=tcrSub>틀린 학생 <b>${w.who}명</b> · 정답률 ${rvPc(w.n-w.w,w.n)}% (${w.n}문제)</span>${w.ex.slice(0,2).map(e=>`<span class=tcrSub>✏️ ${rvF(e.q)} → <b class=tcDown>${rvF(e.c)}</b> (정답 ${rvF(e.a)})</span>`).join('')}</div>${!prn&&rvIsM(w.sk)?`<span class=tcrBtns><button type=button class="btn blue sm" data-rvtv="${esc(w.sk)}">📺 같이 풀기</button><button type=button class="btn ghost sm" data-rvsh="${esc(w.sk)}">🖨 학습지</button></span>`:'<span></span>'}</div>`).join(''):'<p class=tcrNone>틀린 문제가 없어요 👏</p>'}
  ${g.help.length?`<h3>👀 도움이 필요한 학생</h3>${P(g.help,x=>sc(x)+(x.w.length?' · '+esc(x.w[0]):''))}`:''}${g.good.length?`<h3>👏 잘한 학생</h3>${P(g.good,sc)}`:''}${g.few.length?`<h3>💤 적게 푼 학생</h3>${P(g.few,x=>x.q+'문제')}`:''}`;}
 function rvSumOpen(d,back){const rows=d.all.slice().sort((a,b)=>a.n.localeCompare(b.n,'ko'));
  M(`<div class=rvSm><h2>📋 학습 정리</h2><p class=tcHint>${rvWhen(d.t)} · ${esc(d.scope)}</p>${rvSumBody(d)}
   <details class=tcrAll style="margin-top:12px"><summary>학생별 보기 (${rows.length}명)</summary><div class=tcrScroll><table class=tcrSt><thead><tr><th>닉네임</th><th>푼 문제</th><th>정답률</th><th class=l>자주 틀린 개념</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${rvNm(x.n)}</td><td>${x.q}</td><td>${x.q?rvPc(x.c,x.q)+'%':'-'}</td><td class=l>${esc(x.w.join(', '))}</td></tr>`).join('')}</tbody></table></div></details>
   <div class=mbtns><button class="btn blue" data-a=p>🖨 인쇄</button><button class="btn ghost" data-a=x>닫기</button></div></div>`,{
   p:()=>window.TCR&&TCR.printDoc('학습 정리',`<div class="pg one"><h1>복습 학습 정리</h1><div class=sub>${rvWhen(d.t)} · ${esc(d.scope)}</div>${rvSumBody(d,1)}<h2>학생별</h2><div class=an style="grid-template-columns:repeat(3,1fr)">${rows.map(x=>`<span><b>${esc(x.n)}</b> ${x.q}문제 ${x.q?rvPc(x.c,x.q)+'%':''}</span>`).join('')}</div></div>`),
   x:()=>back?back():closeM(),_close:()=>back?back():closeM()},{wide:true});
  const bx=$('#mbox');bx.querySelectorAll('[data-rvtv]').forEach(b=>b.onclick=()=>{const x=SKM[b.dataset.rvtv];sfx('tap');TCR.tv([x.id],x.n,rvSub(x));});bx.querySelectorAll('[data-rvsh]').forEach(b=>b.onclick=()=>{const x=SKM[b.dataset.rvsh];sfx('tap');TCR.sheet([x.id],x.n,rvSub(x));});}
 function rvPastList(){const P=rvPast();if(!P.length)return toast('아직 남은 학습 정리가 없어요');
  M(`<h2>📋 지난 학습 정리</h2><p class=tcHint>최근 10번까지 이 기기에만 남아요</p><div style="display:grid;gap:6px">${P.map((d,i)=>`<button type=button class=rvStuCard style="grid-template-columns:minmax(0,1fr) auto;padding:10px 12px" data-rvp="${i}"><span><b>${rvWhen(d.t)}</b> <small class=mut>${esc(d.scope)}</small></span><span class="rvAccPill${rvCls(rvPc(d.c,d.q))}">${d.all.length}명 · ${rvPc(d.c,d.q)}%</span></button>`).join('')}</div>
   <div class=mbtns><button class="btn ghost" data-a=c>모두 지우기</button><button class="btn ghost" data-a=x>닫기</button></div>`,{c:()=>{if(!confirm('이 기기에 남은 학습 정리를 모두 지울까요?'))return;try{localStorage.removeItem(RV_LOG);}catch(e){}rvSaved='';closeM();const b=$('#rvPastBtn');if(b)b.style.display='none';},x:()=>closeM(),_close:()=>closeM()});
  $('#mbox').querySelectorAll('[data-rvp]').forEach(b=>b.onclick=()=>{sfx('tap');rvSumOpen(P[+b.dataset.rvp],rvPastList);});}

 window.tcRevInit=function(){
  const box=$('#tcRev');if(!box)return;
  const T=REV.t,cfg=T.cfg,running=!!T.peer;
  const hasChasi=typeof chasiMetaFor==='function'||typeof CHASI_G1_META!=='undefined';
  const semList=typeof SEMS!=='undefined'?SEMS:['1-1','1-2','2-1','2-2','3-1','3-2','4-1','4-2','5-1','5-2','6-1','6-2'];
  const enModes=[['word','단어'],['grammar','문법'],['sentence','문장 해석'],['reading','독해']];
  const koModes=[['pick','알맞은 표현'],['dict','받아쓰기'],['space','띄어쓰기'],['fix','틀린 곳 고치기'],['grammar','문장 호응·높임'],['vocab','낱말 뜻'],['proverb','속담'],['idiom','관용 표현'],['hanja','한자어'],['read','글 읽기'],['deep','심화']];

  const renderCfgPanel=()=>{
   const liveRun=!!T.peer;
   const subChecks=[['math','➗ 수학'],['english','🔡 영어'],['korean','📕 국어']].map(([k,n])=>`<label class="btn sm ${cfg.subs.includes(k)?'green sel':'ghost'}" style="cursor:pointer"><input type=checkbox data-rvsub="${k}" ${cfg.subs.includes(k)?'checked':''} style="margin-right:4px">${n}</label>`).join('');
   const subTabs=[['math','➗ 수학 설정'],['english','🔡 영어 설정'],['korean','📕 국어 설정']].map(([k,n])=>`<button type=button class="btn sm ${T.activeTab===k?'blue sel':'ghost'}" data-rvtab="${k}">${n}</button>`).join('');

   let body='';
   if(T.activeTab==='math'){
    const sem=cfg.math.sem||'3-1';
    const map={};SK.forEach(s=>{map[unitKey(s.s,s.u)]=1;}); // 선생님 화면은 선행 제한 없이 전 학기 단원을 보여줘요
    const ulist=((typeof UNITS!=='undefined'&&UNITS[sem])||[]).map((n,i)=>({n,u:i+1,k:unitKey(sem,i+1)})).filter(x=>map[x.k]);
    const semBtns=semList.map(s=>`<button type=button class="btn sm ${sem===s?'blue sel':'ghost'}" data-rvsem="${s}">${s}</button>`).join('');
    const uHTML=ulist.map(x=>{
     const on=cfg.math.units.includes(x.k);
     const ks=hasChasi?chasiUnitKeys(sem,x.u):[];
     const unitHasCh=ks.some(ck=>cfg.math.chasi.includes(ck));
     const chHTML=ks.length?`<div class=rvChBox data-rvub="${x.k}" style="display:${on?'grid':'none'};grid-template-columns:1fr 1fr;gap:5px;padding:7px 8px;background:#f7f3ea;border:1px solid #e3d9c2;border-top:none;border-radius:0 0 8px 8px"><button type=button class="chasiChip all${!unitHasCh?' on':''}" data-rvall="${x.k}">전체 (단원 전체)</button>${ks.map(ck=>{
      const mt=typeof chasiMetaFor==='function'?chasiMetaFor(ck):CHASI_G1_META[ck];
      if(!mt)return '';
      const n=typeof chasiCount==='function'?chasiCount(ck):0;
      const lab=mt.kind==='review'?'📘 단원 복습':mt.c+'차시 · '+esc(mt.title);
      const sub=n?(mt.kind==='review'?'단원 전체 · 유형 '+n+'개':'유형 '+n+'개'):'';
      return `<button type=button class="chasiChip${cfg.math.chasi.includes(ck)?' on':''}" data-rvck="${ck}" data-rvcu="${x.k}">${lab}${sub?'<br><small>'+sub+'</small>':''}</button>`;
     }).join('')}</div>`:'';
     return `<div><label class="btn sm ${on?'green sel':'ghost'}" style="display:flex;align-items:center;gap:8px;justify-content:flex-start;text-align:left;cursor:pointer"><input type=checkbox data-rvu="${x.k}" ${on?'checked':''}><span><b>${x.u}. ${esc(x.n)}</b></span></label>${chHTML}</div>`;
    }).join('');
    const chCnt=cfg.math.chasi.length;
    body=`<div style="margin:4px 0"><b class=mut style="font-size:12px">학년·학기</b><div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${semBtns}</div></div>
     <div style="margin-top:8px"><b class=mut style="font-size:12px">단원 · 차시 <span style="font-weight:400">(미선택 시 학기 전체)</span><span id=rvChCnt${chCnt?' style="color:#2f7a4a"':''}>${chCnt?` · 차시 ${chCnt}개`:''}</span></b><div class=rvUnitGrid>${uHTML}</div></div>`;
   }else if(T.activeTab==='english'){
    const lvBtns=(typeof enOrder==='function'?enOrder():[]).map(i=>`<button type=button class="btn sm ${cfg.en.lv===i+1?'blue sel':'ghost'}" data-rvelv="${i+1}">${esc(EN_LEVELS[i].n)}</button>`).join('');
    const mBtns=enModes.map(([k,n])=>`<label class="btn sm ${cfg.en.modes.includes(k)?'green sel':'ghost'}" style="cursor:pointer"><input type=checkbox data-rvem="${k}" ${cfg.en.modes.includes(k)?'checked':''} style="margin-right:4px">${n}</label>`).join('');
    body=`<div style="margin:6px 0"><b class=mut style="font-size:12px">영어 난이도</b><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">${lvBtns}</div></div>
     <div style="margin-top:8px"><b class=mut style="font-size:12px">영어 영역</b><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">${mBtns}</div></div>`;
   }else{
    const lvBtns=[1,2,3,4,5,6].map(g=>`<button type=button class="btn sm ${cfg.ko.lv===g?'blue sel':'ghost'}" data-rvklv="${g}">${g}학년</button>`).join('');
    const mBtns=koModes.map(([k,n])=>{const ok=(KO_BANK[k]||[]).some(it=>it[0]===cfg.ko.lv),on=ok&&cfg.ko.modes.includes(k);return `<label class="btn sm ${on?'green sel':'ghost'}" style="cursor:${ok?'pointer':'default'}"><input type=checkbox data-rvkm="${k}" ${on?'checked':''} ${ok?'':'disabled'} style="margin-right:4px">${n}${ok?'':' (이 학년 문항 없음)'}</label>`;}).join('');
    body=`<div style="margin:6px 0"><b class=mut style="font-size:12px">국어 학년</b><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">${lvBtns}</div></div>
     <div style="margin-top:8px"><b class=mut style="font-size:12px">국어 영역</b><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">${mBtns}</div></div>`;
   }

   const syncScope=()=>{
    const txt=revCfgSummary(cfg);
    const sc1=$('#rvScopeChip');if(sc1){sc1.textContent=txt;sc1.classList.toggle('deep',!!cfg.deep);}
    const sc2=$('#rvLiveScope');if(sc2)sc2.textContent=txt;
    const db=$('#rvDirtyBadge');if(db)db.style.display=(T.peer&&T.cfgDirty)?'':'none';
   };
   const markDirty=()=>{if(T.peer)T.cfgDirty=true;syncScope();};
   const cfgEl=$('#rvCfgArea');if(!cfgEl)return;
   const deepOn=!!cfg.deep;
   cfgEl.innerHTML=`<div class=gfBox style="margin-top:0;background:#fffdf8">
    <div class=rvCfgHead>
     <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b style="font-size:13.5px;color:#4a3b1e">과목</b>${subChecks}</div>
     <label class="rvDeepTog${deepOn?' on':''}" title="상위 심화 문제 우선 출제 + 정답 보너스"><input type=checkbox id=rvDeepChk ${deepOn?'checked':''}>🔥 심화 도전${deepOn?' ON':''}</label>
    </div>
    <div class=rvSubTabs>${subTabs}</div>
    ${body}
   </div>`;
   syncScope();
   const dc=cfgEl.querySelector('#rvDeepChk');if(dc)dc.onchange=()=>{sfx('tap');cfg.deep=!!dc.checked;markDirty();renderCfgPanel();};

   cfgEl.querySelectorAll('[data-rvsub]').forEach(i=>i.onchange=()=>{
    if(i.checked){if(!cfg.subs.includes(i.dataset.rvsub))cfg.subs.push(i.dataset.rvsub);T.activeTab=i.dataset.rvsub;}
    else{if(cfg.subs.length<=1){i.checked=true;toast('최소 1개 과목은 켜야 해요');return;}cfg.subs=cfg.subs.filter(x=>x!==i.dataset.rvsub);}
    markDirty();renderCfgPanel();
   });
   cfgEl.querySelectorAll('[data-rvtab]').forEach(b=>b.onclick=()=>{T.activeTab=b.dataset.rvtab;renderCfgPanel();});
   cfgEl.querySelectorAll('[data-rvsem]').forEach(b=>b.onclick=()=>{cfg.math.sem=b.dataset.rvsem;cfg.math.units=[];cfg.math.chasi=[];markDirty();renderCfgPanel();});
   cfgEl.querySelectorAll('[data-rvu]').forEach(i=>i.onchange=()=>{
    const k=i.dataset.rvu;
    if(i.checked){if(!cfg.math.units.includes(k))cfg.math.units.push(k);}
    else{cfg.math.units=cfg.math.units.filter(x=>x!==k);cfg.math.chasi=cfg.math.chasi.filter(ck=>{const mt=typeof chasiMetaFor==='function'?chasiMetaFor(ck):CHASI_G1_META[ck];return mt&&unitKey(mt.sem,mt.u)!==k;});}
    markDirty();renderCfgPanel();
   });
   const syncChUI=uk=>{
    const box=cfgEl.querySelector(`.rvChBox[data-rvub="${uk}"]`);
    if(box){
     let any=false;
     box.querySelectorAll('[data-rvck]').forEach(btn=>{
      const on=cfg.math.chasi.includes(btn.dataset.rvck);
      btn.classList.toggle('on',on);if(on)any=true;
     });
     const allBtn=box.querySelector('[data-rvall]');
     if(allBtn)allBtn.classList.toggle('on',!any);
    }
    const cntEl=cfgEl.querySelector('#rvChCnt');
    if(cntEl){const n=cfg.math.chasi.length;cntEl.textContent=n?` · 차시 ${n}개 선택됨`:'';cntEl.style.color=n?'#2f7a4a':'';}
   };
   cfgEl.querySelectorAll('[data-rvall]').forEach(b=>b.onclick=()=>{
    const uk=b.dataset.rvall;
    const box=cfgEl.querySelector(`.rvChBox[data-rvub="${uk}"]`);
    if(box){const ks=[...box.querySelectorAll('[data-rvck]')].map(x=>x.dataset.rvck);cfg.math.chasi=cfg.math.chasi.filter(x=>!ks.includes(x));}
    markDirty();syncChUI(uk);
   });
   cfgEl.querySelectorAll('[data-rvck]').forEach(b=>b.onclick=()=>{
    const ck=b.dataset.rvck,uk=b.dataset.rvcu;
    if(cfg.math.chasi.includes(ck))cfg.math.chasi=cfg.math.chasi.filter(x=>x!==ck);else cfg.math.chasi.push(ck);
    markDirty();syncChUI(uk);
   });
   cfgEl.querySelectorAll('[data-rvelv]').forEach(b=>b.onclick=()=>{cfg.en.lv=+b.dataset.rvelv;markDirty();renderCfgPanel();});
   cfgEl.querySelectorAll('[data-rvem]').forEach(i=>i.onchange=()=>{
    const k=i.dataset.rvem;
    if(i.checked){if(!cfg.en.modes.includes(k))cfg.en.modes.push(k);}
    else{if(cfg.en.modes.length<=1){i.checked=true;toast('최소 1개 영역은 골라야 해요');return;}cfg.en.modes=cfg.en.modes.filter(x=>x!==k);}
    markDirty();renderCfgPanel();
   });
   cfgEl.querySelectorAll('[data-rvklv]').forEach(b=>b.onclick=()=>{const g=+b.dataset.rvklv,available=cfg.ko.modes.filter(t=>(KO_BANK[t]||[]).some(it=>it[0]===g));if(!available.length){toast('그 학년에는 고른 영역 문제가 없어요. 다른 영역을 먼저 함께 골라 주세요.');return;}cfg.ko.lv=g;cfg.ko.modes=available;markDirty();renderCfgPanel();});
   cfgEl.querySelectorAll('[data-rvkm]').forEach(i=>i.onchange=()=>{
    const k=i.dataset.rvkm;
    if(i.checked){if(!cfg.ko.modes.includes(k))cfg.ko.modes.push(k);}
    else{if(cfg.ko.modes.length<=1){i.checked=true;toast('최소 1개 영역은 골라야 해요');return;}cfg.ko.modes=cfg.ko.modes.filter(x=>x!==k);}
    markDirty();renderCfgPanel();
   });
  };

  box.innerHTML=`<div id=rvIdleHead class=rvTopBar style="display:${running?'none':''}">
    <div class=rvTopInfo>
     <h2 style="margin:0">📚 복습 모드</h2>
     <span id=rvScopeChip class="rvScopeChip${cfg.deep?' deep':''}">${esc(revCfgSummary(cfg))}</span>
    </div>
    <div class=row style="gap:6px;flex-wrap:wrap">
     <button type=button class="btn ghost" id=rvPastBtn style="display:${rvPast().length?'':'none'}">📋 지난 학습 정리</button>
     <button type=button class="btn purple" id=rvIdleRaidBtn>👹 학급 레이드</button>
     <button type=button class="btn gold" id=rvStartBtn>▶ 복습 시작</button>
    </div>
   </div>
   <div id=rvLiveHead class=rvLiveBar style="display:${running?'':'none'}">
    <div class=rvLiveLeft>
     <span class=rvLivePill><i></i>진행 중</span>
     <button type=button id=rvCode class=rvCodeBtn title="눌러서 방 번호 복사">${running?esc(T.room):''}</button>
     <span id=rvLiveScope class=rvLiveScope>${esc(revCfgSummary(cfg))}</span>
     <span id=rvDirtyBadge class=rvDirtyBadge style="display:${running&&T.cfgDirty?'':'none'}">변경됨</span>
    </div>
    <div class=rvLiveBtns>
     <button type=button class="btn purple sm" id=rvRaidBtn>👹 학급 레이드</button>
     <button type=button class="btn gold sm" id=rvPopBtn>⚡ 돌발 문제</button>
     <button type=button class="btn blue sm rvBarGhost${T.cfgOpen?' on':''}" id=rvToggleCfgBtn>⚙ 범위 수정</button>
     <button type=button class="btn red sm" id=rvEndBtn>⏹ 종료</button>
    </div>
   </div>
   <div id=rvSt class=rvStatusLine></div>
   <div id=rvCfgWrap ${running&&!T.cfgOpen?'hidden':''}>
    <div id=rvCfgArea></div>
    <div id=rvCfgLiveFoot class=rvCfgFoot style="display:${running?'':'none'}">
     <span class=mut style="font-size:12.5px">적용하면 학생 범위에 바로 반영돼요</span>
     <span class=hudSp></span>
     <button type=button class="btn ghost sm" id=rvCfgCloseBtn>접기</button>
     <button type=button class="btn green sm" id=rvApplyCfgBtn>🔄 범위 적용</button>
    </div>
   </div>
   <div id=rvLiveQBox></div>
   <div id=rvMonWrap style="display:${running||Object.keys(T.students).length?'':'none'}">
    <div id=rvSummaryBar></div>
    <div class=rvTools id=rvTools></div>
    <div class=rvMonSplit>
     <div id=rvStuList class=rvStuCol></div>
     <div id=rvStuDetail class=rvDetCol></div>
    </div>
   </div>`;

  const renderLiveQBox=()=>{
   const el=$('#rvLiveQBox');if(!el)return;
   const lq=T.liveQ;
   if(!lq){el.innerHTML='';return;}
   const ansList=Object.values(lq.answers||{}).sort((a,b)=>(b.ok?1:0)-(a.ok?1:0)||(a.ms-b.ms));
   const qHtml=(lq.fmt==='math'&&typeof fmtMath==='function')?fmtMath(String(lq.q||'')):esc(String(lq.q||''));
   const winHtml=lq.winner?`<span class=pill style="background:#fef3c7;border-color:#f59e0b;color:#92400e">🥇 1등: <b>${esc(lq.winner.name)}</b> (${(lq.winner.ms/1000).toFixed(2)}초 · +100코인 / 그 외 정답 +10코인)</span>`:`<span class=pill style="border-color:#2b6cb0;color:#2b6cb0">${lq.closed?'마감됨':'⏳ 1등 기다리는 중…'}</span>`;
   const rowsHtml=ansList.length?ansList.map(a=>`<div style="display:flex;align-items:center;gap:6px;padding:3px 0;border-bottom:1px dashed #eadec2;font-size:12.5px"><span>${a.ok?'✅':'❌'}</span><b>${esc(a.name)}</b><span class=mut>${rvF(a.choice||'-')} · ${(a.ms/1000).toFixed(2)}초</span>${lq.winner&&lq.winner.uid===a.uid?'<span style="margin-left:auto;color:#b45309;font-weight:700">🏆 1등 +100코인</span>':''}</div>`).join(''):'<span class=mut style="font-size:12.5px">아직 제출한 학생이 없어요.</span>';
   el.innerHTML=`<div class=rvLiveQBox>
    <div class=row style="align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
     <b>⚡ 방금 출제한 돌발 문제</b>${winHtml}<span class=hudSp></span>
     ${lq.closed?'':`<button type=button class="btn ghost sm" id=rvPopCloseBtn>🔒 문제 마감</button>`}
     <button type=button class="btn ghost sm" id=rvPopHideBtn>닫기</button>
    </div>
    <div style="font-size:14px;font-weight:700;margin-bottom:6px">${qHtml} <span class=mut style="font-size:12px">(정답: ${rvF(lq.a||'')})</span></div>
    <div style="max-height:150px;overflow-y:auto;background:#fff;border:1px solid #eadec2;border-radius:8px;padding:6px 10px">${rowsHtml}</div>
   </div>`;
   const cb=el.querySelector('#rvPopCloseBtn'),hb=el.querySelector('#rvPopHideBtn');
   if(cb)cb.onclick=()=>{lq.closed=true;Object.values(T.conns).forEach(c=>{try{c.open&&c.send({t:'popclose',id:lq.id});}catch(e){}});renderLiveQBox();};
   if(hb)hb.onclick=()=>{T.liveQ=null;renderLiveQBox();};
  };

  const broadcastPopQ=pq=>{
   const id='pq_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,5);
   const payload={id,q:pq.q,pic:pq.pic||'',ch:pq.ch||[],a:pq.a,skName:pq.skName||'',fmt:pq.fmt||'raw',sentAt:Date.now()};
   T.liveQ=Object.assign({},payload,{winner:null,closed:false,answers:{}});
   let sent=0;
   Object.values(T.conns).forEach(c=>{try{if(c.open){c.send({t:'popq',q:payload});sent++;}}catch(e){}});
   renderLiveQBox();
   toast(`⚡ ${sent}명에게 돌발 문제를 보냈어요!`);
  };

  const openRevPopPicker=(tab='pick')=>{
   const cands=[];
   for(let i=0;i<4;i++){
    const q=revPickQ(T.cfg,{pop:true});
    if(q){
     const skName=(typeof SKM!=='undefined'&&SKM[q.sk]&&SKM[q.sk].n)||q.iqType||q.type||'복습 문제';
     const fmt=(q.iqType||q.type)?'raw':'math';
     cands.push({q:String(q.q||''),pic:q.pic||'',ch:(q.ch||[]).map(x=>String(x)),a:String(q.a||''),skName,fmt});
    }
   }
   const pickCards=cands.length?cands.map((c,i)=>{
    const qHtml=(c.fmt==='math'&&typeof fmtMath==='function')?fmtMath(c.q):esc(c.q);
    return `<div class=rvPickCard>
     <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap"><span class=pill style="font-size:11px">${esc(c.skName)}</span><span class=hudSp></span><button type=button class="btn blue sm" style="flex-shrink:0;white-space:nowrap" data-pksend="${i}">⚡ 이 문제 출제</button></div>
     <div style="font-size:14px;font-weight:700;margin-bottom:4px">${qHtml}</div>
     ${c.pic?`<div style="margin:4px 0">${c.pic}</div>`:''}
     <div class=mut style="font-size:12px">${c.ch.length?('보기: '+c.ch.map(x=>rvF(stripTags(x))).join(' / ')+' · '):''}정답: <b style="color:#1b6e4a">${rvF(stripTags(c.a))}</b></div>
    </div>`;
   }).join(''):'<p class=mut>현재 범위에서 문제를 뽑지 못했어요.</p>';
   const customHTML=`<div style="display:grid;gap:7px">
    <input class=inp id=rvCstQ placeholder="문제를 입력하세요 (예: 24 × 5 = ?)">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
     <input class=inp id=rvCst1 placeholder="보기 1 (비우면 주관식)">
     <input class=inp id=rvCst2 placeholder="보기 2">
     <input class=inp id=rvCst3 placeholder="보기 3">
     <input class=inp id=rvCst4 placeholder="보기 4">
    </div>
    <input class=inp id=rvCstA placeholder="정답을 정확히 입력하세요 (예: 120)">
    <button type=button class="btn blue" id=rvCstSend>⚡ 입력한 문제 전체 출제</button>
   </div>`;
   M(`<h2>⚡ 돌발 문제 출제${T.cfg&&T.cfg.deep?' <span class=pill style="font-size:12px;background:#fff1d6;border-color:#e67700;color:#7a2e00;vertical-align:2px">🔥 심화</span>':''}</h2>
    <p class=tcHint>1등 +100 · 정답 +10 코인</p>
    <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap">
     <button type=button class="btn sm ${tab==='pick'?'blue sel':'ghost'}" id=rvPkTabPick>🎲 범위에서 고르기</button>
     <button type=button class="btn sm ${tab==='custom'?'blue sel':'ghost'}" id=rvPkTabCst>✏️ 직접 입력해서 출제</button>
     ${tab==='pick'?`<button type=button class="btn sm ghost" id=rvPkReroll style="margin-left:auto">🔄 다른 문제 뽑기</button>`:''}
    </div>
    <div style="max-height:52vh;overflow-y:auto">${tab==='pick'?pickCards:customHTML}</div>
    <div class=mbtns><button class="btn ghost" data-a=x>닫기</button></div>`,{x:()=>closeM(),_close:()=>closeM()});
   const bx=$('#mbox');if(!bx)return;
   const tp=bx.querySelector('#rvPkTabPick'),tc=bx.querySelector('#rvPkTabCst'),rr=bx.querySelector('#rvPkReroll');
   if(tp)tp.onclick=()=>openRevPopPicker('pick');
   if(tc)tc.onclick=()=>openRevPopPicker('custom');
   if(rr)rr.onclick=()=>openRevPopPicker('pick');
   bx.querySelectorAll('[data-pksend]').forEach(b=>b.onclick=()=>{const c=cands[+b.dataset.pksend];if(!c)return;closeM();broadcastPopQ(c);});
   const cs=bx.querySelector('#rvCstSend');
   if(cs)cs.onclick=()=>{
    const qv=(bx.querySelector('#rvCstQ').value||'').trim();
    const av=(bx.querySelector('#rvCstA').value||'').trim();
    const ch=[1,2,3,4].map(n=>(bx.querySelector('#rvCst'+n).value||'').trim()).filter(Boolean);
    if(!qv||!av){toast('문제와 정답을 입력해 주세요');return;}
    closeM();broadcastPopQ({q:qv,pic:'',ch,a:av,skName:'선생님 돌발 문제',fmt:'raw'});
   };
  };

  renderCfgPanel();
  renderLiveQBox();
  renderStuArea();
  const pastBtn=$('#rvPastBtn');if(pastBtn)pastBtn.onclick=()=>{sfx('tap');rvPastList();};
  const syncRunUI=()=>{
   const on=!!T.peer;
   const ih2=$('#rvIdleHead'),lh=$('#rvLiveHead'),cw=$('#rvCfgWrap'),cf=$('#rvCfgLiveFoot'),tb=$('#rvToggleCfgBtn'),db=$('#rvDirtyBadge'),sc1=$('#rvScopeChip'),sc2=$('#rvLiveScope'),tabB=document.querySelector('#tcTabs [data-tt=rev]');
   if(ih2)ih2.style.display=on?'none':'';
   if(lh)lh.style.display=on?'':'none';
   if(cf)cf.style.display=on?'':'none';
   if(cw){if(on&&!T.cfgOpen)cw.setAttribute('hidden','');else cw.removeAttribute('hidden');}
   if(tb)tb.classList.toggle('on',on&&T.cfgOpen);
   if(db)db.style.display=(on&&T.cfgDirty)?'':'none';
   const txt=revCfgSummary(T.cfg);
   if(sc1){sc1.textContent=txt;sc1.classList.toggle('deep',!!T.cfg.deep);}
   if(sc2)sc2.textContent=txt;
   if(tabB)tabB.classList.toggle('rvLiveTab',on);
  };
  syncRunUI();
  const codeBtn=$('#rvCode');if(codeBtn)codeBtn.onclick=async()=>{if(!T.room)return;sfx('tap');try{await navigator.clipboard.writeText(T.room);toast('방 번호 '+T.room+'을 복사했어요');}catch(e){toast('방 번호: '+T.room);}};
  const togCfgBtn=$('#rvToggleCfgBtn');if(togCfgBtn)togCfgBtn.onclick=()=>{sfx('tap');T.cfgOpen=!T.cfgOpen;syncRunUI();};
  const clsCfgBtn=$('#rvCfgCloseBtn');if(clsCfgBtn)clsCfgBtn.onclick=()=>{sfx('tap');T.cfgOpen=false;syncRunUI();};
  const raidBtn=$('#rvRaidBtn');if(raidBtn)raidBtn.onclick=()=>{sfx('tap');if(window.CLASS_RAID)window.CLASS_RAID.openSetup();else toast('학급 레이드 모듈을 불러오지 못했어요');};
  const idleRaidBtn=$('#rvIdleRaidBtn');if(idleRaidBtn)idleRaidBtn.onclick=()=>{sfx('tap');if(T.peer){if(window.CLASS_RAID)window.CLASS_RAID.openSetup();return;}T.openRaidAfterStart=true;const sb=$('#rvStartBtn');if(sb)sb.click();else if(window.CLASS_RAID)window.CLASS_RAID.openSetup();};
  const popBtn=$('#rvPopBtn');if(popBtn)popBtn.onclick=()=>{sfx('tap');openRevPopPicker('pick');};
  const applyCfgBtn=$('#rvApplyCfgBtn');if(applyCfgBtn)applyCfgBtn.onclick=()=>{
   sfx('tap');let sent=0;
   Object.values(T.conns).forEach(cc=>{try{if(cc.open){cc.send({t:'cfg',cfg:T.cfg});sent++;}}catch(e){}});
   T.cfgDirty=false;T.cfgOpen=false;syncRunUI();
   toast(`🔄 ${sent}명에게 범위를 적용했어요`);
  };

  $('#rvStartBtn').onclick=async e=>{
   if(e&&e.isTrusted)T.openRaidAfterStart=false;
   sfx('tap');
   revHostStop();
   T.students={};T.selUid='';T.sid=Date.now();
   $('#rvSt').textContent='복습 방을 여는 중…';
   try{await loadPeer();}catch(e){$('#rvSt').textContent=e.message||'연결하지 못했어요';return;}
   let tries=0;
   const openPeer=()=>{
    T.room=String(1000+Math.floor(Math.random()*9000));
    const p=new Peer(revPeerId(T.room),PO());T.peer=p;
    p.on('open',()=>{
     if(T.peer!==p)return;
     T.cfgOpen=false;T.cfgDirty=false;
     $('#rvCode').textContent=T.room;
     $('#rvSt').textContent='';
     syncRunUI();renderCfgPanel();renderStuArea();
     if(T.openRaidAfterStart){T.openRaidAfterStart=false;try{window.CLASS_RAID&&CLASS_RAID.openSetup();}catch(e){}}
    });
    p.on('connection',c=>{
     let myUid='';
     c.on('data',d=>{
      if(!d||T.peer!==p)return;
      const uid=String(d.uid||'').slice(0,40);if(!uid)return;
      myUid=uid;T.conns[uid]=c;
      const st=T.students[uid]||(T.students[uid]={uid,name:'(이름 없음)',gs:'',lv:1,online:true,solved:0,ok:0,logs:[],curQ:null,screen:'',lastAt:Date.now()});
      st.online=true;st.lastAt=Date.now();
      if(d.t==='join'){
       st.name=String(d.name||'').trim().slice(0,20)||'(이름 없음)';st.actAt=Date.now();
       st.gs=d.gs||'';st.lv=d.lv||1;st.screen=d.screen||'';
       try{c.send({t:'cfg',cfg:T.cfg});}catch(e){}
       try{window.CLASS_RAID&&CLASS_RAID.greetPeer(c,uid);}catch(e){}
       if(!T.selUid)T.selUid=uid;
       sfx('ok');
      }else if(d.t==='scr'){
       st.screen=d.screen||st.screen;
      }else if(d.t==='cur'){
       st.actAt=Date.now();st.curQ={q:d.q,ch:d.ch,skName:d.skName,ts:d.ts};st.screen=d.screen||st.screen;
      }else if(d.t==='ans'){
       if(d.screen)st.screen=d.screen;
       st.actAt=Date.now();st.solved++;if(d.ok)st.ok++;
       st.logs.push({no:st.solved,q:d.q,ch:d.ch,a:d.a,choice:d.choice,ok:!!d.ok,ms:d.ms||0,skName:d.skName,sk:typeof d.sk==='string'&&SKM[d.sk]?d.sk:'',ts:d.ts});
      }else if(d.t==='popans'){
       const lq=T.liveQ;
       if(lq&&lq.id===d.id&&!lq.closed&&!lq.answers[uid]){
        lq.answers[uid]={uid,name:st.name,ok:!!d.ok,choice:d.choice||'',ms:d.ms|0};
        if(d.ok&&!lq.winner){
         lq.winner={uid,name:st.name,ms:d.ms|0};
         try{sfx('coin');}catch(e){}
         Object.values(T.conns).forEach(cc=>{try{cc.open&&cc.send({t:'popwin',id:lq.id,winnerUid:uid,winnerName:st.name,reward:100,subReward:10});}catch(e){}});
        }else if(lq.winner){
         try{c.open&&c.send({t:'popres',id:lq.id,winnerUid:lq.winner.uid,winnerName:lq.winner.name,ok:!!d.ok,subReward:10});}catch(e){}
        }
        renderLiveQBox();
       }
      }else if((typeof d.t==='string'&&d.t.indexOf('raid_')===0)||(typeof d.t==='number'&&d.raidId)){ /* 예전 판 학생의 레이드 공격은 t가 숫자예요 */
       try{window.CLASS_RAID&&CLASS_RAID.onHostPeerMsg(uid,d,st,c);}catch(e){}
      }
      schedStu();
     });
     c.on('close',()=>{if(myUid&&T.students[myUid]&&T.conns[myUid]===c){ /* 이미 새 연결로 다시 들어온 학생은 그대로 둬요 */T.students[myUid].online=false;schedStu();}});
    });
    p.on('error',e=>{
     if(T.peer!==p)return;
     const tp=String(e&&e.type||'');
     if(tp==='unavailable-id'&&tries++<6){try{p.destroy();}catch(_){}openPeer();return;}
     $('#rvSt').textContent='연결 오류('+tp+'). 다시 시도해 주세요.';
    });
   };
   openPeer();
  };

  $('#rvEndBtn').onclick=()=>{
   sfx('tap');
   revHostStop();
   $('#rvCode').textContent='';
   $('#rvSt').textContent='복습 모드를 종료했어요.';
   syncRunUI();
   renderCfgPanel();
   renderLiveQBox();
   renderStuArea();
   const pb=$('#rvPastBtn'),P=rvPast();if(pb)pb.style.display=P.length?'':'none';
   if(P[0]&&P[0].sid===T.sid)rvSumOpen(P[0]);
  };
 };
})();
