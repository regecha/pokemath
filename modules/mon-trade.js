/* ===== 포켓몬 교환 (PeerJS · 기기끼리 바로 전달) =====
   보내는 쪽(방장): 포켓몬을 골라 전송 → 숫자 4자리 방이 열려요.
   받는 쪽: 번호를 넣으면 방장의 포켓몬이 보이고, 내 포켓몬 하나를 골라 교환을 신청해요.
   방장이 교환하기를 누르면 서로 1마리씩 바뀌어요. 운영자 모드는 모든 포켓몬을 가진 것으로 보고 (도감은 그대로) 학생과 교환해요. */
(function(){
 const TV=1,trId=r=>'pktrade-'+TV+'-'+r;
 let T=null;                // 지금 진행 중인 교환
 const TLOG=[];             // 운영자 화면: 이번에 한 교환 기록
 const okId=id=>Number.isInteger(id)&&!!MON[id];
 const nm=id=>MON[id]?MON[id].name:'?';
 const hhmm=t=>{const d=new Date(t);return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');};
 const refreshHub=()=>{try{if(S.screen==='hub')renderHub();}catch(e){}};

 // 교환 기록(같은 교환이 두 번 적용되지 않게)
 function trMeta(){const m=S.meta;if(!m.trade||typeof m.trade!=='object')m.trade={};if(!m.trade.done||typeof m.trade.done!=='object')m.trade.done={};if(!Number.isFinite(m.trade.n))m.trade.n=0;return m.trade;}
 function markDone(tid,gave,got){const t=trMeta();t.done[tid]=Date.now();t.n++;const k=Object.keys(t.done);if(k.length>400)k.sort((a,b)=>t.done[a]-t.done[b]).slice(0,k.length-300).forEach(x=>delete t.done[x]);
  ledAdd({tid,pid:S.meta.created||0,gave,got,t:Date.now()});try{autoSave();}catch(e){}}
 /* 교환 원장: 저장 칸·저장 코드·.md 와 따로 이 기기에 남겨요. 옛 기록을 불러와도 이미 한 교환은 다시 적용해서, 보낸 포켓몬이 되살아나 복제되는 걸 막아요.
    (같은 프로필(created)의 교환만 적용해요. 이 기기의 localStorage 를 지우거나 다른 기기·브라우저로 옮긴 기록에는 적용되지 않아요) */
 const LEDK=()=>GAME.id+'-tradeLedger',CAPN=300;
 function ledGet(){try{const a=JSON.parse(localStorage.getItem(LEDK())||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
 function ledAdd(e){try{const a=ledGet();a.push(e);localStorage.setItem(LEDK(),JSON.stringify(a.slice(-500)));}catch(x){}}
 function tradeReconcile(){try{const mt=S.meta;if(!mt||!mt.created)return 0;const led=ledGet();if(!led.length)return 0;
  const t=trMeta(),dk=Object.keys(t.done),minT=dk.length?Math.min.apply(null,dk.map(k=>t.done[k])):0,capped=dk.length>=CAPN;let n=0;
  for(const e of led){if(!e||!e.tid||e.pid!==mt.created||t.done[e.tid])continue;if(capped&&e.t<=minT)continue;
   if(!okId(e.gave)||!okId(e.got))continue;
   if((mt.col[e.gave]||0)>0){mkActor(false).take(e.gave);addCard(e.got,1);}
   t.done[e.tid]=e.t||Date.now();t.n++;n++;}
  if(n){try{autoSave();}catch(x){}try{setTimeout(()=>toast('이미 한 교환 '+n+'건을 다시 적용했어요'),600);}catch(x){}}
  return n;}catch(e){console.warn('tradeReconcile',e);return 0;}}
 window.tradeReconcile=tradeReconcile;
 /* 저장 코드·.md·기기 옮기기에 내 교환 기록을 같이 담고, 받는 기기에서 합쳐요 */
 window.tradeLedgerOut=function(){try{const c=S.meta&&S.meta.created;if(!c)return undefined;const a=ledGet().filter(e=>e&&e.pid===c).slice(-300);return a.length?a:undefined;}catch(e){return undefined;}};
 window.tradeLedgerMerge=function(tl){try{if(!Array.isArray(tl)||!tl.length)return;const cur=ledGet(),seen=new Set(cur.map(e=>e&&e.tid));let add=0;
  tl.slice(-300).forEach(e=>{if(!e||typeof e.tid!=='string'||e.tid.length>40||seen.has(e.tid))return;if(!Number.isFinite(e.pid)||!okId(e.gave)||!okId(e.got))return;
   cur.push({tid:e.tid,pid:e.pid,gave:e.gave,got:e.got,t:Number.isFinite(e.t)?e.t:Date.now()});seen.add(e.tid);add++;});
  if(add){cur.sort((a,b)=>(a.t||0)-(b.t||0));localStorage.setItem(LEDK(),JSON.stringify(cur.slice(-500)));}}catch(e){}};

 // 나(학생) 또는 운영자(모든 포켓몬 보유)
 function mkActor(teacher){
  if(teacher)return{teacher:true,name:'선생님',ids:()=>MON_IDS.slice(),cnt:()=>0,has:id=>okId(id),take:()=>{},give:()=>{}};
  const m=S.meta;
  return{teacher:false,name:(String(m.name||'트레이너')).slice(0,20),
   ids:()=>Object.keys(m.col).map(Number).filter(id=>MON[id]&&m.col[id]>0).sort((a,b)=>MON[a].cost-MON[b].cost||a-b),
   cnt:id=>m.col[id]||0,
   has:id=>okId(id)&&(m.col[id]||0)>0,
   take:id=>{const left=(m.col[id]||0)-1;if(left>0)m.col[id]=left;else delete m.col[id];
    if(Array.isArray(m.deck)){let c=m.deck.reduce((s,x)=>s+(x===id?1:0),0);const keep=Math.max(left,0);while(c>keep){const i=m.deck.lastIndexOf(id);if(i<0)break;m.deck.splice(i,1);c--;}}},
   give:id=>{addCard(id,1);}};
 }

 // ---------- 내 도감에서 고르는 창 ----------
 function trPick(o){
  const lock=o.rarOnly||0;let sel=0,q='',rar=lock;const ids=(o.ids||[]).filter(id=>!lock||(MON[id]&&MON[id].rar===lock));
  let partner=0;try{partner=partnerId();}catch(e){}
  const cell=id=>{const c=o.cnt?o.cnt(id):0;return `<div class="dexCell${sel===id?' trSel':''}" data-id="${id}"><span class=no>${id}</span>${c>1?`<span class=n2 style="color:#2f7fd6">×${c}</span>`:''}${o.partner&&id===partner?'<span class=tg>파트너</span>':''}${monImg(id)}<span class=nm>${esc(MON[id].name)}</span></div>`;};
  const list=()=>{const t=q.trim();return ids.filter(id=>(!rar||MON[id].rar===rar)&&(!t||MON[id].name.includes(t)||String(id)===t));};
  const prev=()=>sel?`${monImg(sel)}<div><b>${esc(MON[sel].name)}</b> <span class=mut>No.${sel} · ${'★'.repeat(MON[sel].rar)}</span>${o.partner&&sel===partner?'<br><span style="color:#b8860b">⭐ 지금 함께 공부하는 파트너예요</span>':''}</div>`:`<span class=mut>${o.hint||'포켓몬을 눌러 골라요'}</span>`;
  const paint=()=>{const g=$('#trGrid');if(!g)return;const L=list();
   g.innerHTML=L.map(cell).join('')||'<p class=mut style="grid-column:1/-1;text-align:center">해당하는 포켓몬이 없어요</p>';
   g.querySelectorAll('.dexCell').forEach(c=>c.onclick=()=>{sfx('tap');sel=+c.dataset.id;paint();});
   const pv=$('#trPrev');if(pv)pv.innerHTML=prev();
   const go=$('#mbox [data-a=go]');if(go)go.disabled=!sel;
   const cn=$('#trCnt');if(cn)cn.textContent=L.length+' / '+ids.length;};
  const rb=[0,1,2,3,4,5].map(k=>`<button class="fbtn${k===0?' on':''}" data-rr="${k}">${k?'★'+k:'전체'}</button>`).join('');
  const rbL=lock?`<span class=pill style="background:#fff6d6;border:2px solid #ffb703;padding:2px 10px;border-radius:12px;font-size:13px">${'★'.repeat(lock)} 같은 성급끼리만 교환할 수 있어요</span>`:'';const btns=(o.btns||[]).map(b=>`<button class="btn ${b.c}" data-a="${b.a}"${b.a==='go'?' disabled':''}>${b.t}</button>`).join('');
  M(`<h2 style="margin:0 0 4px">${o.title}</h2><div class=mut style="font-size:13.5px;line-height:1.6;text-align:left">${o.sub||''}</div>
   <div class=trBar><input class=inp id=trQ placeholder="이름이나 번호로 찾기" autocomplete=off><span id=trCnt class=mut style="font-size:12px"></span></div>
   <div class=trBar style="margin-top:0">${lock?rbL:rb}</div>
   <div class=trPrev id=trPrev></div>
   <div class="dexGrid trGrid" id=trGrid></div>
   <div class=mbtns>${btns}</div>`,
   Object.assign({_close:()=>closeM(),go:()=>{if(sel)o.onConfirm(sel);}},o.acts||{}),{wide:true});
  const qi=$('#trQ');if(qi)qi.oninput=e=>{q=e.target.value;paint();};
  document.querySelectorAll('#mbox [data-rr]').forEach(b=>b.onclick=()=>{sfx('tap');rar=+b.dataset.rr;document.querySelectorAll('#mbox [data-rr]').forEach(x=>x.classList.toggle('on',x===b));paint();});
  paint();
 }

 // ---------- 마무리 ----------
 function trStop(){const t=T;T=null;if(!t)return;try{clearTimeout(t.to);}catch(e){}
  try{if(t.conn&&t.conn.open)t.conn.send({t:'bye'});}catch(e){}
  setTimeout(()=>{try{t.peer&&t.peer.destroy();}catch(e){}},250);}
 function trClose(){trStop();closeM();refreshHub();}
 const swap=(a,b,la,lb)=>`<div class=trSwap><div class=trBox>${monImg(a)}<div style="font-size:13px"><b>${esc(nm(a))}</b></div><div class=mut style="font-size:11px">${la}</div></div><div class=trArrow>⇄</div><div class=trBox>${b?monImg(b):'<div style="font-size:40px;height:84px;line-height:84px">❓</div>'}<div style="font-size:13px"><b>${b?esc(nm(b)):'고르는 중…'}</b></div><div class=mut style="font-size:11px">${lb}</div></div></div>`;
 const one=a=>`<div class=trOne style="display:inline-block">${monImg(a)}<div style="font-size:13px"><b>${esc(nm(a))}</b></div></div>`;
 function trLogHTML(){if(!TLOG.length)return '<div class="trLogBox mut">아직 교환한 학생이 없어요.</div>';
  return '<div class=trLogBox><b>교환한 학생 '+TLOG.length+'명</b><div style="margin-top:4px">'+TLOG.slice(-30).reverse().map(l=>`<span class=pill>${esc(l.who)} <span class=mut>${esc(nm(l.gave))}→${esc(nm(l.got))} · ${hhmm(l.t)}</span></span>`).join('')+'</div></div>';}
 const finishFx=()=>{try{sfx('win');confetti(46);}catch(e){}refreshHub();};

 // ---------- 보내는 쪽 (방장) ----------
 function trHost(actor,offer){
  trStop();
  const H={role:'host',actor,offer,peer:null,conn:null,room:'',tid:'',st:'conn',who:'',pick:0,note:'',got:0,isNew:false};T=H;
  const alive=()=>T===H;
  const send=m=>{try{if(H.conn&&H.conn.open)H.conn.send(m);}catch(e){}};
  const doAccept=()=>{if(!alive()||H.st!=='confirm'||!H.conn)return;
   if(!actor.has(H.offer)){H.st='err';H.note='보낼 포켓몬이 없어졌어요.';draw();return;}
   if(!(actor.teacher||H.whoT)&&MON[H.offer].rar!==MON[H.pick].rar){H.st='err';H.note='같은 성급끼리만 교환할 수 있어요.';draw();return;}
   try{H.isNew=!actor.teacher&&!(S.meta.col[H.pick]>0);
    send({t:'accept',tid:H.tid,offer:H.offer,pick:H.pick});
    actor.take(H.offer);actor.give(H.pick);
    if(!actor.teacher)markDone(H.tid,H.offer,H.pick);else TLOG.push({who:H.who,gave:H.offer,got:H.pick,t:Date.now()});
    H.st='done';H.got=H.pick;draw();finishFx();
   }catch(e){H.st='err';H.note='교환하지 못했어요 ('+((e&&e.message)||'오류')+')';draw();}};
  const doDecline=()=>{if(!alive()||H.st!=='confirm')return;send({t:'decline',tid:H.tid});H.st='offered';H.pick=0;draw();};
  const more=()=>{if(!alive())return;try{H.conn&&H.conn.close();}catch(e){}H.conn=null;H.tid='';H.pick=0;H.who='';H.note='';H.st='wait';draw();};
  function draw(){if(!alive())return;let b='',bt='';const A=actor;
   const xb=t=>`<button class="btn ghost" data-a=x>${t}</button>`;
   switch(H.st){
    case 'conn':b='<p class=mut>교환 방을 여는 중…</p>';bt=xb('취소');break;
    case 'wait':b=`<div style="text-align:center">${one(H.offer)}<div class=mut style="font-size:13px;margin-top:2px">이 포켓몬을 보내요</div></div><div class=trCode>${esc(H.room)}</div><p class=mut style="font-size:13.5px;line-height:1.6;text-align:left">친구에게 이 <b>숫자 4자리</b>를 알려 주세요. 친구가 <b>포켓몬 교환 → 번호로 받기</b>에 넣고 바꿀 포켓몬을 고르면, 여기에 나타나요. <b>이 창을 닫지 마세요.</b></p>${H.note?`<p style="color:#b3261e;font-size:13px">${esc(H.note)}</p>`:''}${A.teacher?trLogHTML():''}`;bt=xb('방 닫기');break;
    case 'offered':b=`<p style="text-align:center;font-size:15px"><b>${esc(H.who)}</b>님이 연결됐어요!<br><span class=mut style="font-size:13px">바꿀 포켓몬을 고르는 중이에요…</span></p><div style="text-align:center">${one(H.offer)}</div>`;bt=xb('방 닫기');break;
    case 'confirm':b=`<p style="text-align:center;font-size:15px"><b>${esc(H.who)}</b>님이 바꾸자고 해요!</p>${swap(H.offer,H.pick,'내가 보내는 포켓몬',esc(H.who)+'님이 보내는 포켓몬')}<p class=mut style="font-size:13px;text-align:center">누르면 두 포켓몬이 바로 바뀌어요.</p>`;bt=`<button class="btn blue" data-a=go>🔄 교환하기</button><button class="btn ghost" data-a=no>거절</button>`;break;
    case 'done':b=`<p style="text-align:center;font-size:17px"><b class=jua>🎉 교환 완료!</b></p>${swap(H.offer,H.got,'내가 보낸 포켓몬','받은 포켓몬')}${H.isNew?'<p style="text-align:center;color:#b8860b">✨ 새 포켓몬이 도감에 등록됐어요!</p>':''}${A.teacher?trLogHTML():''}`;bt=A.teacher?`<button class="btn blue" data-a=more>👥 다음 학생 기다리기</button>${xb('방 닫기')}`:xb('확인');break;
    default:b=`<p style="text-align:center;color:#b3261e">${esc(H.note||'문제가 생겼어요.')}</p>`;bt=xb('닫기');}
   M(`<h2 style="margin:0 0 6px">🔄 포켓몬 교환</h2>${b}<div class=mbtns>${bt}</div>`,
    {x:()=>trClose(),go:doAccept,no:doDecline,more,_close:()=>{if(H.st==='offered'||H.st==='confirm')return;trClose();}});}
  const bind=c=>{
   c.on('data',d=>{if(!alive()||!d||c!==H.conn)return;
    if(d.t==='hello'&&H.st==='wait'){H.whoT=!!d.teacher;H.who=String(d.name||'').trim().slice(0,20)||'친구';H.tid=Date.now().toString(36)+Math.random().toString(36).slice(2,6);H.st='offered';send({t:'offer',tid:H.tid,id:H.offer,name:actor.name,teacher:actor.teacher});sfx('ok');draw();}
    else if(d.t==='pick'&&H.st==='offered'&&d.tid===H.tid){const id=+d.id;if(!okId(id)){send({t:'bad'});return;}if(!(actor.teacher||H.whoT)&&MON[id].rar!==MON[H.offer].rar){send({t:'decline',tid:H.tid});return;}H.pick=id;H.st='confirm';sfx('ok');draw();}
    else if(d.t==='bye'&&(H.st==='offered'||H.st==='confirm')){H.conn=null;H.st=actor.teacher?'wait':'err';H.note='친구가 교환을 그만뒀어요.';draw();}});
   c.on('close',()=>{if(!alive()||c!==H.conn)return;H.conn=null;if(H.st==='done'||H.st==='err'||H.st==='wait')return;H.st=actor.teacher?'wait':'err';H.note='친구가 연결을 끊었어요.';draw();});
   c.on('error',()=>{});};
  draw();
  loadPeer().then(()=>{if(!alive())return;let tries=0;
   const openPeer=()=>{if(!alive())return;H.room=String(1000+Math.floor(Math.random()*9000));
    const p=new Peer(trId(H.room),PO());H.peer=p;
    p.on('disconnected',()=>{try{if(T.peer===p&&!p.destroyed)p.reconnect();}catch(e){}});
    p.on('open',()=>{if(!alive())return;H.st='wait';draw();});
    p.on('connection',c=>{if(!alive())return;
     if(H.conn&&H.conn.open){c.on('open',()=>{try{c.send({t:'busy'});}catch(e){}setTimeout(()=>{try{c.close();}catch(e){}},400);});return;}
     H.conn=c;bind(c);});
    p.on('error',e=>{if(!alive())return;const t=String(e&&e.type||'');
     if(t==='unavailable-id'&&tries++<6){try{p.destroy();}catch(_){}openPeer();return;}
     H.st='err';H.note='연결에 문제가 있어요('+t+'). 인터넷을 확인하고 다시 해 주세요.';draw();});};
   openPeer();
  }).catch(e=>{if(!alive())return;H.st='err';H.note=(e&&e.message)||'연결하지 못했어요';draw();});
 }

 // ---------- 받는 쪽 (번호를 넣은 쪽) ----------
 function trJoin(actor,room){
  trStop();
  const G={role:'guest',actor,peer:null,conn:null,st:'conn',offer:0,tid:'',from:'',fromT:false,pick:0,note:'',isNew:false,to:0};T=G;
  const alive=()=>T===G;
  const send=m=>{try{if(G.conn&&G.conn.open)G.conn.send(m);}catch(e){}};
  const fail=msg=>{if(!alive())return;clearTimeout(G.to);G.st='err';G.note=msg;try{G.conn&&G.conn.close();}catch(e){}try{G.peer&&G.peer.destroy();}catch(e){}draw();};
  function showPick(note){if(!alive())return;G.st='pick';
   const who=G.fromT?'선생님':esc(G.from);
   trPick({title:'🔄 '+who+'님의 포켓몬',
    sub:`<div style="display:flex;align-items:center;gap:10px;background:#eef6ff;border:2px solid #bcd9ff;border-radius:14px;padding:6px 10px;margin:4px 0">${monImg(G.offer)}<div style="font-size:14px"><b>${who}</b>님이 <b>${esc(nm(G.offer))}</b>${josa(nm(G.offer),'을를').slice(nm(G.offer).length)} 보냈어요!<br>${(actor.teacher||G.fromT)?'바꿀':'같은 성급('+'★'.repeat(MON[G.offer].rar)+')의'} <b>내 포켓몬</b>을 골라 주세요.${note?`<br><span style="color:#b3261e">${esc(note)}</span>`:''}</div></div>`,
    ids:actor.ids(),rarOnly:(actor.teacher||G.fromT)?0:MON[G.offer].rar,cnt:actor.cnt,partner:!actor.teacher,hint:(actor.teacher||G.fromT)?'바꿀 내 포켓몬을 눌러 골라요':'같은 성급의 내 포켓몬을 눌러 골라요',
    btns:[{a:'go',c:'blue',t:'🔄 교환 신청'},{a:'x',c:'ghost',t:'그만두기'}],
    acts:{x:()=>trClose(),_close:()=>trClose()},
    onConfirm:id=>{if(!alive())return;if(!actor.has(id)){toast('그 포켓몬이 없어요');return;}if(!(actor.teacher||G.fromT)&&MON[id].rar!==MON[G.offer].rar){toast('같은 성급끼리만 교환할 수 있어요');return;}G.pick=id;G.st='wait';send({t:'pick',tid:G.tid,id});draw();}});}
  function draw(){if(!alive())return;let b='',bt='';
   const xb=t=>`<button class="btn ghost" data-a=x>${t}</button>`;
   switch(G.st){
    case 'conn':b='<p class=mut style="text-align:center">연결하는 중…</p>';bt=xb('취소');break;
    case 'wait':b=`${swap(G.offer,G.pick,esc(G.fromT?'선생님':G.from)+'님이 보내는 포켓몬','내가 보내는 포켓몬')}<p class=mut style="text-align:center;font-size:13.5px">친구가 <b>교환하기</b>를 누르길 기다리는 중이에요…</p>`;bt=xb('그만두기');break;
    case 'done':b=`<p style="text-align:center;font-size:17px"><b class=jua>🎉 교환 완료!</b></p>${swap(G.pick,G.offer,'내가 보낸 포켓몬','받은 포켓몬')}${G.isNew?'<p style="text-align:center;color:#b8860b">✨ 새 포켓몬이 도감에 등록됐어요!</p>':''}`;bt=xb('확인');break;
    default:b=`<p style="text-align:center;color:#b3261e;line-height:1.6">${esc(G.note||'문제가 생겼어요.')}</p>`;bt=`<button class="btn blue" data-a=again>다시 입력</button>${xb('닫기')}`;}
   M(`<h2 style="margin:0 0 6px">🔄 포켓몬 교환</h2>${b}<div class=mbtns>${bt}</div>`,
    {x:()=>trClose(),again:()=>trCode(actor),_close:()=>{if(G.st==='wait')return;trClose();}});}
  draw();
  loadPeer().then(()=>{if(!alive())return;
   G.to=setTimeout(()=>{if(alive()&&G.st==='conn')fail('교환 방을 찾지 못했어요. 번호와 친구 화면이 열려 있는지 확인해 주세요.');},15000);
   const peer=new Peer(PO());G.peer=peer;
   peer.on('error',e=>{const t=String(e&&e.type||'');fail(t==='peer-unavailable'?'그 번호의 교환 방이 없어요. 번호를 다시 확인해 주세요.':'연결하지 못했어요. 인터넷이나 학교 네트워크를 확인해 주세요.');});
   peer.on('open',()=>{if(!alive())return;const c=peer.connect(trId(room),{reliable:true});G.conn=c;
    c.on('open',()=>{try{c.send({t:'hello',name:actor.name,teacher:!!actor.teacher});}catch(e){fail('보내지 못했어요');}});
    c.on('data',d=>{if(!alive()||!d)return;
     if(d.t==='busy'){fail('지금 다른 친구와 교환 중이에요. 잠시 뒤에 다시 해 보세요.');}
     else if(d.t==='offer'&&G.st==='conn'){const id=+d.id;if(!okId(id)||!d.tid){fail('받은 정보가 이상해요');return;}clearTimeout(G.to);G.offer=id;G.tid=String(d.tid).slice(0,40);G.from=String(d.name||'친구').slice(0,20);G.fromT=!!d.teacher;sfx('ok');showPick();}
     else if(d.t==='accept'&&G.st==='wait'&&d.tid===G.tid&&+d.offer===G.offer&&+d.pick===G.pick){
      if(trMeta().done[G.tid]){fail('이미 끝난 교환이에요.');return;}
      if(!(actor.teacher||G.fromT)&&MON[G.pick].rar!==MON[G.offer].rar){send({t:'bad'});fail('같은 성급끼리만 교환할 수 있어요.');return;}
       if(!actor.has(G.pick)){send({t:'bad'});fail('보낼 포켓몬이 없어졌어요.');return;}
      try{G.isNew=!actor.teacher&&!(S.meta.col[G.offer]>0);
       actor.take(G.pick);actor.give(G.offer);
       if(!actor.teacher)markDone(G.tid,G.pick,G.offer);else TLOG.push({who:G.from,gave:G.pick,got:G.offer,t:Date.now()});
       send({t:'done',tid:G.tid});G.st='done';draw();finishFx();
      }catch(e){fail('교환하지 못했어요 ('+((e&&e.message)||'오류')+')');}}
     else if(d.t==='decline'&&G.st==='wait'){G.pick=0;showPick('친구가 거절했어요. 다른 포켓몬을 골라 볼까요?');}
     else if(d.t==='bad'||d.t==='bye'){if(G.st!=='done')fail(d.t==='bye'?'친구가 교환을 그만뒀어요.':'교환하지 못했어요. 다시 시도해 주세요.');}});
    c.on('close',()=>{if(alive()&&G.st!=='done'&&G.st!=='err')fail('친구가 연결을 끊었어요.');});
    c.on('error',()=>fail('연결하지 못했어요'));});
  }).catch(e=>fail((e&&e.message)||'연결하지 못했어요'));
 }

 // ---------- 입구 화면 ----------
 function trCode(actor){
  trStop();
  M(`<h2 style="margin:0 0 6px">📥 번호로 받기</h2><p class=mut style="font-size:14px;line-height:1.6;text-align:left">친구 화면에 나온 <b>숫자 4자리</b>를 넣으면 친구가 보낸 포켓몬이 보여요. 그 포켓몬과 바꿀 <b>${actor.teacher?'포켓몬':'내 포켓몬'} 하나</b>를 고르면 돼요.${actor.teacher?'':' (보낸 포켓몬과 <b>같은 성급</b>만 고를 수 있어요.)'} 두 기기 모두 인터넷이 필요하고, <b>학교 와이파이는 작동하지 않을 수 있어요.</b></p>
   <input class="inp codeIn" id=trRoom inputmode=numeric maxlength=4 style="width:150px;font-size:26px;text-align:center" placeholder="0000">
   <div id=trMsg class=mut style="font-size:13px;min-height:20px;margin-top:6px"></div>
   <div class=mbtns><button class="btn blue" data-a=go>📥 연결하기</button><button class="btn ghost" data-a=back>← ${actor.teacher?'포켓몬':'내 포켓몬'} 보기</button><button class="btn ghost" data-a=x>닫기</button></div>`,
   {go:()=>{const r=(($('#trRoom')||{}).value||'').replace(/\D/g,''),msg=$('#trMsg');if(r.length!==4){if(msg)msg.textContent='숫자 4자리를 넣어 주세요';return;}trJoin(actor,r);},
    back:()=>trHome(actor.teacher),x:()=>closeM(),_close:()=>closeM()});
  setTimeout(()=>{const i=$('#trRoom');if(i){i.focus();i.onkeydown=e=>{if(e.key==='Enter'){const b=$('#mbox [data-a=go]');b&&b.click();}};}},100);
 }
 function trHome(teacher){
  trStop();
  const actor=mkActor(!!teacher);
  trPick({title:'🔄 포켓몬 교환',
   sub:teacher
    ?'<b>운영자 모드</b>는 <b>모든 포켓몬</b>을 가지고 있어요(선생님 도감은 바뀌지 않아요). 보낼 포켓몬을 고르고 <b>전송</b>을 누르면 방 번호가 나와요. 학생이 번호를 넣고 자기 포켓몬을 고르면 <b>교환하기</b>로 바꿔 줘요. 한 명이 끝나면 방은 열린 채로 다음 학생을 기다려요.'
    :'보낼 포켓몬을 고르고 <b>전송</b>을 누르면 <b>숫자 4자리</b>가 나와요. 친구에게 알려 주면, 친구는 <b>포켓몬 교환 → 번호로 받기</b>에서 바꿀 포켓몬을 골라요. 내가 <b>교환하기</b>를 누르면 서로 <b>1마리씩</b> 바뀌어요. <b>같은 성급(★)끼리만</b> 바꿀 수 있어요. 친구가 알려 준 번호가 있다면 <b>번호로 받기</b>를 눌러요.',
   ids:actor.ids(),cnt:actor.cnt,partner:!teacher,hint:'친구에게 보낼 포켓몬을 눌러 골라요',
   btns:[{a:'go',c:'blue',t:'📤 전송'},{a:'rcv',c:'gold',t:'📥 번호로 받기'},{a:'x',c:'ghost',t:'닫기'}],
   acts:{rcv:()=>trCode(actor),x:()=>closeM(),_close:()=>closeM()},
   onConfirm:id=>{if(!actor.has(id)){toast('그 포켓몬이 없어요');return;}trHost(actor,id);}});
 }

 // ---------- 홈 화면: 트레이너 스킬 · 학습 모드 선택 바로 아래 ----------
 (function(){const __rh=renderHub;renderHub=function(){const r=__rh.apply(this,arguments);
  try{const wrap=document.querySelector('#view .wrap');
   if(wrap&&!document.getElementById('tradePanel')){
    const p=document.createElement('div');p.className='panel';p.id='tradePanel';p.style.cssText='display:flex;align-items:center;gap:12px;margin-bottom:12px';
    p.innerHTML=`<div style="font-size:30px">🔄</div><div style="flex:1"><b class=jua style="font-size:19px">포켓몬 교환</b><div class=mut style="font-size:13px">친구와 같은 성급(★)끼리 1마리씩 바꿔요 · 지금 ${ownCount()}마리</div></div><button class="btn blue" id="hTrade">교환하기</button>`;
    const hc=document.getElementById('hCode'),gn=hc&&hc.closest('.nextFeat'),ref=gn&&gn.parentNode===wrap?gn:null;
    wrap.insertBefore(p,ref);
    document.getElementById('hTrade').onclick=()=>{sfx('tap');trHome(false);};}
  }catch(e){console.warn('trade hub',e);}return r;};})();

 // ---------- 선생님 화면 · 운영자 모드 탭 ----------
 (function(){const __rt=renderTeacher;renderTeacher=function(){const r=__rt.apply(this,arguments);
  try{const op=document.getElementById('tcOp');
   if(op&&!document.getElementById('trBoxT')){
    const box=document.createElement('div');box.className='gfBox';box.id='trBoxT';
    box.innerHTML=`<h3>🔄 포켓몬 교환</h3>
     <div class=explain>전체 포켓몬 교환 · 학생: 홈 → <b>포켓몬 교환</b> (내 도감 유지)</div>
     <div class=row style="align-items:center;gap:8px;flex-wrap:wrap"><button class="btn gold sm" id=trTSend>📤 보내기</button><button class="btn blue sm" id=trTRecv>📥 번호로 받기</button></div>
     <div id=trTLog>${trLogHTML()}</div>`;
    op.appendChild(box);
    document.getElementById('trTSend').onclick=()=>{sfx('tap');trHome(true);};
    document.getElementById('trTRecv').onclick=()=>{sfx('tap');trCode(mkActor(true));};
    const bk=document.getElementById('tcBack');if(bk){const o=bk.onclick;bk.onclick=function(){trStop();try{closeM();}catch(e){}return o&&o.apply(this,arguments);};}
   }
  }catch(e){console.warn('trade teacher',e);}return r;};})();

 window.MONTRADE={home:trHome,code:trCode,stop:trStop,log:TLOG};
})();
