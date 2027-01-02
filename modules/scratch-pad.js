(function(){
 const SVG={
  pen:'<path d="M3 21l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L7 20z"/><path d="M14.5 6.5l3 3"/>',
  eraser:'<path d="M7 21h13"/><path d="M5.2 14.2l8-8a2 2 0 0 1 2.8 0l3.3 3.3a2 2 0 0 1 0 2.8L12 19H8.2l-3-3a2 2 0 0 1 0-1.8z"/><path d="M9 11l6 6"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  trash:'<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>',
  big:'<path d="M4 9V4h5M20 15v5h-5"/><path d="M4 4l6 6M20 20l-6-6"/>',
  close:'<path d="M5 5l14 14M19 5L5 19"/>',
  drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.2 14.5a3 3 0 0 0 2.3 2.6"/>'};
 const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><g class=hl>${SVG[n]}</g>${SVG[n]}</svg>`; // hl: 도구 줄 아이콘의 흰 테두리(종이가 연해도 배경에 묻히지 않게)
 const COLORS=['#2b2b2b','#e53935','#1e66f5'];
 const SIZES=[{w:2.2,d:5},{w:3.6,d:9},{w:6,d:14}];
 const P={want:false,on:false,mode:'bottom',host:null,strokes:[],undone:null,cur:null,tool:'pen',color:0,size:1,big:false,penSeen:false,pid:null,hint:null};
 let el,cv,hcv,ctx,paper,dpr=1,rect=null,iv=0,ro=null,btn=null,hbtn=null,hbusy=false,nbT=0;

 function zm(){const z=parseFloat(document.documentElement.style.zoom);return z>0?z:1;}
 function vh(){const v=parseFloat(document.documentElement.style.getPropertyValue('--vh'));return v>0?v:window.innerHeight;}
 function vt(){const v=parseFloat(document.documentElement.style.getPropertyValue('--vt'));return v>0?v:0;}
 function isMob(){return window.innerWidth<=768&&!sideGate();} /* 좁은 화면(모바일)만 답안 기준 배치 */
 function isGate(){return !!(P.host&&P.host.id==='arcGateQ');} /* 오락실 문제 창 (시작할 때·아이템 쓸 때) */
 function sideGate(){return window.innerWidth>=640&&window.innerHeight<=500&&isGate();} /* 눕힌 휴대폰의 오락실 문제 창: 창은 왼쪽, 연습장은 오른쪽 */
 function isRaid(){return !!(P.host&&P.host.id==='raidQuizCard');} /* 학급 레이드의 공격 문제 */
 function raidLow(){return isRaid()&&vh()>580;} /* 태블릿 레이드: 답안 아래에 둘 자리가 있어요 (가로로 든 휴대폰은 낮아서 아래쪽 절반 배치 그대로) */
 function sbPx(){const v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb'));return v>0?v:0;}
 function topAnchor(){const b=document.querySelector('#battle .bTop');if(!b)return null;try{const r=b.getBoundingClientRect();if(r.height<2||r.width<2)return null;if(typeof zRect==='function'){const zr=zRect(b);return zr.top+zr.height;}return r.bottom/zm();}catch(e){return null;}} /* 전투: 상대편 헤더(.bTop) 바로 아래 */
 function ansAnchorEl(host){if(!host)return null;for(const sel of ['.choices','.mathTypeBox','.koDictBox']){const el=host.querySelector(sel);if(el&&!el.hidden){try{const r=el.getBoundingClientRect();if(r.height>2&&r.width>2)return el;}catch(e){}}}return null;}
 function ansBottom(host){const c=ansAnchorEl(host);if(!c)return null;try{const b=c.getBoundingClientRect().bottom/zm();return b>2?b:null;}catch(e){return null;}} /* 훈련: 보이는 선택지/입력창 실제 bottom edge */
 function gateRoom(){const b=isGate()&&P.host.closest('#mbox');if(!b)return null;try{const y=b.getBoundingClientRect().bottom/zm();return vh()-14-sbPx()-y>=150?y:null;}catch(e){return null;}} /* 창 아래에 자리가 넉넉하면 연습장을 창 전체의 바로 아래에 둬요 (돌아가기 버튼을 가로지르지 않게) */
 /* 훈련에서 답을 고르면 답안 아래에 '정답이에요! · 풀이 보기 · 다음으로'나 풀이가 나와요. 연습장과 힌트 종이가 그것을 덮지 않게 그 아래로 비켜요 */
 function aftBottom(){const a=(qFrame()||isGate())&&P.host.querySelector('.qAfter');if(!a||!a.firstElementChild)return null;try{const r=a.getBoundingClientRect();return r.height>2?r.bottom/zm():null;}catch(e){return null;}}
 const aftMo=window.MutationObserver?new MutationObserver(()=>{if(P.on)layout();}):null;
 function scrollHostFor(delta){if(!P.host||delta<=0)return false;let sc=P.host;while(sc&&sc!==document.body){if(sc.scrollHeight>sc.clientHeight+4)break;sc=sc.parentElement;}if(!sc||sc===document.body)sc=document.getElementById('view');if(!sc||!(sc.scrollHeight>sc.clientHeight+4))return false;const before=sc.scrollTop;sc.scrollTop=Math.min(sc.scrollHeight-sc.clientHeight,before+delta);return sc.scrollTop>before;}

 function build(){
  if(el)return;
  el=document.createElement('div');el.id='padPop';
  el.innerHTML=`   <div class=padPaper><div class=padOp hidden><span>연하게</span><input type=range data-opr min=5 max=100 step=5><span>진하게</span><span class=pv></span><button type=button class=gridB data-grid>▦ 모눈 끔</button></div><canvas class=hintCv></canvas><canvas class=mainCv></canvas><button type=button class=hintNext data-next hidden aria-label="다음 힌트"><span class=nt>다음 힌트</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13"/><path d="M13 6l6 6-6 6"/></svg></button></div>
   <div class=padBar><span class=padTtl>연습장</span>
   <button type=button data-hint class=hintB hidden><i>💡</i><span class=ht>힌트</span><span class=hc></span></button>
   <button type=button data-t=pen class=on title="펜" aria-label="펜">${ic('pen')}</button>
   <button type=button data-t=eraser title="지우개" aria-label="지우개">${ic('eraser')}</button><i class=sep></i>
   ${COLORS.map((c,i)=>`<button type=button class="col${i?'':' on'}" data-c=${i} style="--c:${c}" aria-label="색 ${i+1}"><i></i></button>`).join('')}<i class=sep></i>
   <button type=button class=szb data-sz title="굵기" aria-label="굵기"><i></i></button>
   <span class=sp></span>
   <button type=button data-zr class=zr title="원래 크기로" aria-label="원래 크기로">100%</button>
   <button type=button data-undo title="되돌리기" aria-label="되돌리기">${ic('undo')}</button>
   <button type=button data-clear title="모두 지우기" aria-label="모두 지우기">${ic('trash')}</button>
   <button type=button data-big title="크게/작게" aria-label="크게/작게">${ic('big')}</button>
   <button type=button data-x title="닫기" aria-label="닫기">${ic('close')}</button>
   <button type=button data-op title="투명도 조절" aria-label="투명도 조절">${ic('drop')}</button></div>`;
  document.body.appendChild(el);
  paper=el.querySelector('.padPaper');cv=el.querySelector('canvas.mainCv');hcv=el.querySelector('canvas.hintCv');
  /* desynchronized(저지연) 옵션은 일부 컴퓨터(Chrome)에서 캔버스 배경이 검정으로 나와서 쓰지 않아요 */
  if(!ctx)ctx=cv.getContext('2d');
  const $=s=>el.querySelector(s);
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{P.tool=b.dataset.t;sync();});
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{P.color=+b.dataset.c;P.tool='pen';sync();});
  $('[data-sz]').onclick=()=>{P.size=(P.size+1)%SIZES.length;sync();};
  $('[data-hint]').onclick=askHint;$('[data-next]').onclick=nextHint;
  $('[data-undo]').onclick=undo;$('[data-zr]').onclick=resetView;
  $('[data-clear]').onclick=clearAll;
  $('[data-big]').onclick=()=>{P.big=!P.big;layout();};
  $('[data-x]').onclick=()=>{P.want=false;keepOn(false);hide();};
  /* 투명도: 처음엔 5%(종이가 거의 안 보임), 바꾸면 그 값으로 계속 나와요. 슬라이더로 바꾸면 이 기기에 기억해요. 글씨(펜)는 항상 또렷해요 */
  {let a=.05;try{const v=parseFloat(localStorage.getItem('zsPadAlpha'));if(v>=.05&&v<=1)a=v;}catch(e){}
   const opP=$('.padOp'),opR=$('[data-opr]'),opB=$('[data-op]'),pv=$('.pv');
   const setA=v=>{a=Math.max(.05,Math.min(1,v));el.style.setProperty('--pa',a);opR.value=Math.round(a*100);pv.textContent=Math.round(a*100)+'%';};
   setA(a);
   const akey=()=>isRaid()?'zsPadAlphaRaid':'zsPadAlpha';
   P.applyAlpha=()=>{let v=.05;try{const x=parseFloat(localStorage.getItem(akey()));if(x>=.05&&x<=1)v=x;}catch(e){}setA(v);}; /* 학급 레이드에서 바꾼 값은 따로 기억해요 */
   P.applyAlpha();
   opR.oninput=()=>setA(opR.value/100);
   opR.onchange=()=>{try{localStorage.setItem(akey(),String(a));}catch(e){}};
   {const gb=$('[data-grid]');let g=false;try{g=localStorage.getItem('zsPadGrid')==='1';}catch(e){}
    const setG=v=>{g=v;el.classList.toggle('grid',g);gb.classList.toggle('on',g);gb.textContent=g?'▦ 모눈 켬':'▦ 모눈 끔';};
    setG(g);gb.onclick=()=>{setG(!g);try{localStorage.setItem('zsPadGrid',g?'1':'0');}catch(e){}};}
   opB.onclick=()=>{opP.hidden=!opP.hidden;opB.classList.toggle('on',!opP.hidden);};
   cv.addEventListener('pointerdown',()=>{if(!opP.hidden){opP.hidden=true;opB.classList.remove('on');}},true);}
  cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
  cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',wheel,{passive:false});
  ['touchstart','touchmove'].forEach(t=>el.addEventListener(t,e=>{if(e.target===cv&&e.cancelable)e.preventDefault();},{passive:false}));
  if(window.ResizeObserver){ro=new ResizeObserver(()=>fit());ro.observe(paper);}
  /* 문제를 푸는 중에 전체 화면을 끄거나 휴대폰을 돌려 자리가 줄면, 종이가 사라지지 않게 문제를 다시 올려 자리를 만들어요 (글자판이 떠 있을 때는 그대로) */
  let lw=innerWidth,lh=innerHeight;
  window.addEventListener('resize',()=>{const w=innerWidth,h=innerHeight;if(!window.__kb&&(w!==lw||h<lh))P._anchLast=null;if(!P.on&&w!==lw)moveQ(qFrame());lw=w;lh=h;if(P.on)layout();});
  sync();
 }
 function sync(){
  if(!el)return;
  const hb=el.querySelector('[data-hint]'),h=P.hint;
  if(hb){hb.hidden=!h;if(h){hb.classList.toggle('arm',!!h.armed&&!h.used);const more=!!(h.used&&h.levels&&h.lv<h.levels.length);const reStep=!!(h.used&&h.stepSol);hb.classList.toggle('used',!!h.used&&!more&&!reStep);hb.disabled=!!h.used&&!more&&!reStep;
   hb.querySelector('.hc').textContent=reStep?'다시 보기':more?`다음 ${h.lv}/${h.levels.length}`:h.used?'모두 봤어요':'';hb.title=reStep?'단계 풀이 다시 보기':more?'다음 단계 힌트 열기':h.used?'이 문제의 힌트를 모두 봤어요':'힌트 보기';hb.setAttribute('aria-label',hb.title);}}
  {const nb=el.querySelector('[data-next]'),h=P.hint,more=!!(h&&h.used&&h.levels&&h.lv<h.levels.length);clearTimeout(nbT);
   if(nb){nb.hidden=!more;if(more){const left=h.nextAt-Date.now();nb.classList.toggle('wait',left>0);nb.querySelector('.nt').textContent=`다음 힌트 ${h.lv}/${h.levels.length}`;if(left>0)nbT=setTimeout(()=>{if(P.hint===h)sync();},left+40);}}}
  el.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===P.tool));
  el.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',P.tool==='pen'&&+b.dataset.c===P.color));
  const s=el.querySelector('[data-sz]');s.style.setProperty('--d',SIZES[P.size].d+'px');
  if(btn)btn.classList.toggle('on',P.on);
  if(hbtn){const h=P.hint,more=!!(h&&h.used&&h.levels&&h.lv<h.levels.length),reStep=!!(h&&h.used&&h.stepSol);hbtn.classList.toggle('used',!!(h&&h.used)&&!more&&!reStep);hbtn.innerHTML=reStep?'💡 풀이 다시 보기':more?`💡 다음 힌트 ${h.lv}/${h.levels.length}`:h&&h.used?'💡 힌트 모두 봄':'💡 힌트';}
 }
 // ---- 위치·크기 ----
 function sheetTop(sh){const bq=sh.closest&&sh.closest('#hbP')||document.querySelector('#bq');const cs=bq?getComputedStyle(bq):null;const pb=cs?(parseFloat(cs.paddingBottom)||0)+(parseFloat(cs.bottom)||0):0;return vt()+vh()-pb-sh.offsetHeight;}
 function padTop(sh,T){const fb=topAnchor();let top=fb!=null?fb+4:T+8;if(sh&&sh.offsetHeight>0){try{const st=sheetTop(sh);if(st<top)top=Math.max(T+4,st);}catch(e){}}return top;}
 /* 전투 문제창에서 '정답 보기(.choices)'가 시작하는 높이: 연습장은 여기까지(문제 글 위까지) 크게 덮을 수 있어요 */
 function ansTop(sh){const base=sheetTop(sh),c=ansAnchorEl(sh);if(!c)return base;try{const r=sh.getBoundingClientRect(),cr=c.getBoundingClientRect(),k=sh.offsetHeight?r.height/sh.offsetHeight:1;return base+(cr.top-r.top)/(k||1);}catch(e){return base;}}
 function sheetEl(){return P.host&&P.host.id==='hbP'?document.querySelector('#hbP .pb'):document.querySelector('#bq .sheet');} // 해킹 배틀은 팝업(#hbP .pb)이 문제창
 function dockPad(H,T){ // PC: 문제 카드(훈련)/전투 시트 오른쪽 빈 공간에 도킹. 공간이 좁으면 false → 하단 오버레이로
  const col=P.mode==='top'?document.querySelector('#bq .sheet'):(P.host&&P.host.querySelector('.qCard'));
  if(!col)return false;
  let r;try{r=col.getBoundingClientRect();}catch(e){return false;}
  if(!r||r.width<2)return false;
  const z=zm(),vw=window.innerWidth/z;
  let anchorR=r.right/z; /* 도킹 기준선: 보통 문제 카드 오른쪽 끝 */
  const mb=col.closest?col.closest('#mbox,#mbox2'):null; /* 게이트 퀴즈처럼 문제 카드가 팝업(#mbox) 안에 있으면 팝업 오른쪽 끝을 기준으로 해요 — 팝업 테두리·답안 버튼이 연습장에 가려지지 않게 (팝업은 카드보다 좌우 18px씩 넓어요) */
  if(mb){try{const mr=mb.getBoundingClientRect();if(mr.width>2)anchorR=Math.max(anchorR,mr.right/z);}catch(e){}}
  const side=vw-anchorR-8;
  if(side<264)return false; /* 연습장 최소 너비 264px이 안 나오면 도킹하지 않아요 */
  const w=side; /* PC 넓은 화면: 고정 폭(360) 상한 없이 문제 카드 오른쪽 빈 공간을 가득 채워요 */
  let up=0;{const b=isRaid()?document.querySelector('#raidStuRoot .raidStuTop'):document.getElementById('revLockBar');if(b)up=Math.max(0,b.getBoundingClientRect().bottom/z-T);} /* 학급 레이드의 보스 체력·시간·나가기, 복습 모드의 위쪽 복습 줄을 가리지 않게 그 아래부터 */
  el.classList.remove('bottom');el.style.top=(T+up+8)+'px';el.style.bottom='auto';el.style.height=Math.max(200,H-up-16-sbPx())+'px';el.style.left=(anchorR+8)+'px';el.style.right='auto';el.style.width=w+'px';el.style.maxWidth='none';
  document.body.classList.remove('padBot');document.documentElement.style.removeProperty('--padH');
  el.classList.add('dock');P._docked=true;return true;
 }
 /* 태블릿의 훈련·오답 다시 풀기: 문제를 가운데 두면 옆에 연습장 자리(264px)가 안 나올 때, 문제를 왼쪽으로 옮겨 오른쪽에 자리를 만들어요(작은 태블릿을 눕혔을 때는 문제 폭도 조금 줄여요).
    세로로 든 태블릿은 옮기지 않고, 휴대폰처럼 연습장을 답안 바로 아래에 둬요.
    문제와 문제 사이나 팝업이 떠 있는 동안에는 옮긴 채로 두고(화면이 왔다 갔다 하지 않게), 연습장을 직접 끄면 가운데로 돌아와요 */
 /* 연습장이 옆에 있을 때 새 문제의 화면 위치 (문제마다 한 번): 문제를 왼쪽으로 옮긴 태블릿은 보기까지 보이게 조금 올리되 문제 카드가 가려지지 않는 만큼만 올려요.
    PC는 그대로 두고, 앞 문제의 풀이를 보느라 내려간 화면 때문에 문제 윗부분이 가려졌을 때만 되돌려요 */
 function seeQ(H,T){
  const v=document.getElementById('view'),b=ansBottom(P.host),c=P.host&&P.host.querySelector('.qCard');if(!v||b==null||!c)return;
  const top=c.getBoundingClientRect().top/zm()-T-10,low=b-(T+H-8-sbPx());
  if(movedQ||top<0)v.scrollTop=Math.max(0,v.scrollTop+Math.min(low,top));
 }
 let movedQ=null;
 function qFrame(){const h=P.host;return h&&h.closest?h.closest('.qWrap'):null;}
 function moveQ(w,x,wd){
  const on=!!w&&x!=null,put=(e,m,d)=>{if(e.style.marginLeft!==m)e.style.marginLeft=m;if(e.style.width!==d)e.style.width=d;};
  if(movedQ&&movedQ!==w)put(movedQ,'','');
  if(w)put(w,on?x+'px':'',on&&wd?wd+'px':'');
  const R=document.documentElement.style,by=on?Math.round(x+(w.offsetWidth-w.parentElement.clientWidth)/2)+'px':''; /* 아래에서 훈련하는 포켓몬(#trainBuddy)도 문제를 따라가요 */
  if(R.getPropertyValue('--qMove')!==by){if(by)R.setProperty('--qMove',by);else R.removeProperty('--qMove');}
  movedQ=on?w:null;
 }
 function sideSpot(){
  const w=qFrame(),c=w&&P.host.querySelector('.qCard');if(!c)return;
  const vw=window.innerWidth/zm(),a=w.getBoundingClientRect(),W=w.parentElement.clientWidth,full=Math.min(720,W); /* 720 = base.css의 .qWrap 폭 */
  const gap=(a.right-c.getBoundingClientRect().right)*(w.offsetWidth/a.width||1),end=full-gap; /* end: 문제 틀 왼쪽 끝에서 문제 카드 오른쪽 끝까지 */
  if(vw-(W-full)/2-end-8>=264)moveQ(w);                                             // 가운데 그대로 두어도 자리가 있어요 (PC)
  else if(vw-end-8>=264)moveQ(w,Math.max(0,Math.round(vw-end-376)));                // 왼쪽으로 옮기면 자리가 나와요 (연습장 폭은 368px까지)
  else if(vw>vh()&&vw-272-gap>=460)moveQ(w,0,Math.floor(vw-272+gap));               // 눕힌 작은 태블릿
  else moveQ(w);
 }
 /* 태블릿의 오락실 문제 창: 가운데 두면 옆에도 아래에도 연습장 자리가 안 나와, 연습장 윗선이 문제 글을 가로질러요. 그때만 창을 왼쪽에 붙여 연습장을 오른쪽에 나란히 놓아요 (모양은 scratch-pad.css의 body.padSide) */
 function gateSpot(){
  const B=document.body.classList,b=isGate()&&!isMob()&&!sideGate()&&P.host.closest('#mbox');
  if(!b){B.remove('padSide');return;}
  const vw=window.innerWidth/zm(),mid=(vw-Math.min(560,vw-28))/2-8>=264; // mid: 가운데 두어도 옆에 자리가 있어요 (PC)
  if(mid)B.remove('padSide');
  else if(aftBottom()==null)B.toggle('padSide',gateRoom()==null); // 답을 고른 뒤에는 창을 옮기지 않아요
 }
 function layout(){
  if(!el||!P.on)return;
  if(isMob())moveQ(qFrame());else if(P.mode!=='top')sideSpot();
  gateSpot();
  const H=vh(),T=vt();P._docked=false;el.style.visibility='';el.style.width='';el.style.maxWidth='';el.classList.remove('dock','rightBar');
  if(!isMob()&&P.big){
   /* PC 확대: 화면 전체가 연습장. 전투화면에서는 문제 팝업이 가려지지 않게 메뉴줄을 오른쪽 세로로 둬요 */
   if(P.mode==='top'){el.classList.remove('bottom');el.classList.add('rightBar');}
   else{el.classList.add('bottom');}
   el.style.top=T+'px';el.style.bottom='0px';el.style.height='';el.style.left='0px';el.style.right='0px';el.style.width='';el.style.maxWidth='none';
   document.body.classList.remove('padBot');document.documentElement.style.removeProperty('--padH');
  }else if(!isMob()&&dockPad(H,T)){
   /* PC 도킹: 문제 옆 빈 공간 (전투·훈련 공통) */
   if(P._anchLast==null&&P.mode!=='top'&&qFrame()){P._anchLast=0;seeQ(H,T);const h=P.host;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(P.on&&P._docked&&P.host===h)seeQ(vh(),vt());}));} /* 훈련을 시작할 때는 화면이 맨 위로 되돌아가서 두 장면 뒤에 한 번 더 맞춰요 */
  }else if(isMob()&&P.big){
   /* 모바일 확대: 화면 전체가 연습장. 메뉴줄은 하단(bottom 클래스 유지) */
   el.classList.add('bottom');el.style.top=T+'px';el.style.bottom='0px';el.style.height='';el.style.left='0px';el.style.right='0px';
   document.body.classList.remove('padBot');document.documentElement.style.removeProperty('--padH');
  }else if(isMob()&&P.mode==='top'){
   syncPadBarH(); /* #bq/#hbP의 하단 여백과 최대 높이를 먼저 반영한 뒤 윗선을 맞춰요 */
   const sheet=sheetEl(),top=padTop(sheet,T); /* 모바일 전투: 긴 문제가 상단까지 커지면 연습장 윗선도 함께 올려요 */
   el.classList.add('bottom');el.style.top=top+'px';el.style.bottom='';el.style.height='';el.style.left='';el.style.right='';
   document.body.classList.remove('padBot');document.documentElement.style.removeProperty('--padH');
   if(sheet&&ro&&ro._sh!==sheet){if(ro._sh)ro.unobserve(ro._sh);ro._sh=sheet;ro.observe(sheet);}
  }else if(P.mode==='top'){
   const sheet=sheetEl();
   const top=padTop(sheet,T); /* 위쪽 끝 = 상대편 헤더 바로 아래(문제가 더 올라오면 문제창 윗선에 맞춤) */
   const bottomLimit=sheet?ansTop(sheet)-8:T+H*.55; /* 아래쪽 끝 = 답안 바로 위 */
   let h=bottomLimit-top;
   h=Math.max(120,Math.min(h,H-8-sbPx()-top)); /* H*.8 상한 없음 (사진 3 원인: 상한이 문제 글자를 자름). 화면 하단까지만 */
   el.classList.remove('bottom');el.style.top=top+'px';el.style.bottom='auto';el.style.height=h+'px';el.style.left='';el.style.right='';
   document.body.classList.remove('padBot');document.documentElement.style.removeProperty('--padH');
   if(sheet&&ro&&ro._sh!==sheet){if(ro._sh)ro.unobserve(ro._sh);ro._sh=sheet;ro.observe(sheet);}
  }else if(isMob()||qFrame()||raidLow()||gateRoom()!=null){ /* 휴대폰, 그리고 태블릿의 훈련·오답 다시 풀기·학급 레이드: 답안 바로 아래 */
   const botEdge=H-8-sbPx(),MINH=120;
   const gate=gateRoom();let anchor=gate!=null?gate:ansBottom(P.host);const aft=aftBottom();
   if(anchor!=null){
    if(aft!=null)anchor=Math.max(anchor,aft);
    let top=anchor+6,h=botEdge-top; /* 위쪽 끝 = 답안 바로 아래 */
    if(aft!=null){ /* 답을 고른 뒤에는 화면을 밀지 않고 남는 자리만 써요 */
    }else if(h<MINH){
     document.documentElement.style.setProperty('--padH',(MINH+8)+'px');document.body.classList.add('padBot');
     const grew=P._anchLast==null||anchor>P._anchLast+8;
     if(grew&&scrollHostFor(top-(botEdge-MINH))){const a2=ansBottom(P.host);if(a2!=null){anchor=a2;top=a2+6;h=botEdge-top;}}
     P._anchLast=anchor;
    }else P._anchLast=anchor;
    if(h<MINH){h=Math.max(0,botEdge-top);top=anchor+6;} /* 더 올릴 수 없으면 답안을 가리지 않고 남는 만큼만 (⤢ 전체화면으로 쓸 수 있음) */
    if(top<T){top=T;h=botEdge-top;}
    el.classList.add('bottom');el.style.top=top+'px';el.style.bottom='auto';el.style.height=h+'px';el.style.left='';el.style.right='';
    if(aft!=null&&(h<64||isGate()&&gate==null)){el.style.visibility='hidden';document.body.classList.remove('padBot');document.documentElement.style.removeProperty('--padH');} /* 풀이가 길어 도구 줄 놓을 자리도 없으면 잠깐 숨겨요 (다음 문제에서 다시 나와요) */
    else{document.documentElement.style.setProperty('--padH',(h+8)+'px');document.body.classList.add('padBot');}
   }else{
    const h=Math.round(H*.5);
    el.classList.add('bottom');el.style.top='auto';el.style.bottom='';el.style.height=h+'px';el.style.left='';el.style.right='';
    document.documentElement.style.setProperty('--padH',(h+8)+'px');document.body.classList.add('padBot');
   }
  }else{
   const h=Math.round(H*.5); /* 데스크톱: 옆 공간이 좁으면 종전대로 하단 오버레이 (답안은 탭-스루로 누를 수 있어요) */
   el.classList.add('bottom');el.style.top='auto';el.style.bottom='';el.style.height=h+'px';el.style.left='';el.style.right='';
   document.documentElement.style.setProperty('--padH',(h+8)+'px');document.body.classList.add('padBot');
  }
  syncPadBarH();
  fit();
 }
 function syncPadBarH(){
  if(!el||!P.on||!isMob()||P.mode!=='top'){
   document.body.classList.remove('padBarBot');document.documentElement.style.removeProperty('--padBarH');return;
  }
  const bar=el.querySelector('.padBar');
  const bh=bar?bar.offsetHeight:48;
  const base=P.big?0:(8+sbPx());
  document.documentElement.style.setProperty('--padBarH',(base+bh+4)+'px');
  document.body.classList.add('padBarBot');
 }
 function fit(){
  if(!el||!P.on)return;
  syncPadBarH();
  const cw=paper.clientWidth,ch=paper.clientHeight;if(cw<2||ch<2)return;
  dpr=Math.min((window.devicePixelRatio||1)*zm(),window.__coolNow()?1.5:2);
  const w=Math.round(cw*dpr),h=Math.round(ch*dpr);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;redraw();if(P.memo&&V.s===1&&(V.ty===0||V.ty===P.autoTy))followHint(true);}
  if(isMob()&&P.mode==='top'&&!P.big){const s=sheetEl(),t=padTop(s,vt());if(Math.abs(t-(parseFloat(el.style.top)||0))>2)el.style.top=t+'px';}
  else if(!isMob()&&P.mode==='top'&&!P._docked&&!P.big)layoutFollow();
 }
 let lf=0;
 function layoutFollow(){ // 전투 문제창 높이가 바뀌면 연습장 높이·위쪽 끝도 따라가요
  const sheet=sheetEl();if(!sheet)return;
  const top=padTop(sheet,vt());
  const want=ansTop(sheet)-8-top;
  const cur=parseFloat(el.style.height)||0,curTop=parseFloat(el.style.top)||0;
  const H=vh(),max=H-8-sbPx()-top;
  const tgt=Math.max(120,Math.min(want,max));
  if((Math.abs(tgt-cur)>3||Math.abs(top-curTop)>3)&&!lf){lf=1;requestAnimationFrame(()=>{lf=0;if(P.on){el.style.height=tgt+'px';el.style.top=top+'px';}});}
 }
 // ---- 그리기 ----
 function styleFor(s){
  ctx.globalCompositeOperation=s.er?'destination-out':'source-over';
  ctx.strokeStyle=ctx.fillStyle=s.er?'#000':s.col;ctx.lineCap='round';ctx.lineJoin='round';
 }
 /* 종이가 연해도 글씨가 배경에 묻히지 않게, 방금 그린 선 밑에만 얇은 흰 테두리(s.e)를 깔아요(이미 쓴 글씨 위로는 올라오지 않아요). 지우개는 테두리까지 지워지게 그만큼 넓혀요 */
 const EDGE=2.6;let batch=false;
 function under(s,w){if(s.er||batch)return;ctx.globalCompositeOperation='destination-over';ctx.strokeStyle='#fff';ctx.lineWidth=w+s.e;ctx.stroke();}
 function dot(s,b){const r=Math.max(.6,b.w/2)+(s.er?s.e/2:0);ctx.beginPath();ctx.arc(b.x,b.y,r,0,6.2832);ctx.fill();
  if(!s.er){ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(b.x,b.y,r+s.e/2,0,6.2832);ctx.fill();}}
 function underAll(s){ // 전체를 다시 그릴 때(되돌리기·확대)는 한 획의 테두리를 한 번에 깔아서 가볍게 해요
  const p=s.p;if(s.er||p.length<2)return;ctx.globalCompositeOperation='destination-over';ctx.strokeStyle='#fff';
  let w=p[0].w;ctx.lineWidth=w+s.e;ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i],x=(a.x+b.x)/2,y=(a.y+b.y)/2;ctx.quadraticCurveTo(a.x,a.y,x,y);
   if(Math.abs(b.w-w)>.5){ctx.stroke();w=b.w;ctx.lineWidth=w+s.e;ctx.beginPath();ctx.moveTo(x,y);}
  }
  const l=p[p.length-1];ctx.lineTo(l.x,l.y);ctx.stroke();
 }
 function addPt(s,i){
  const p=s.p,b=p[i];styleFor(s);
  if(i===0){dot(s,b);s.lm=b;return;}
  const a=p[i-1],mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2,w:(a.w+b.w)/2},f=s.lm||a;
  ctx.lineWidth=mid.w+(s.er?s.e:0);ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.quadraticCurveTo(a.x,a.y,mid.x,mid.y);ctx.stroke();under(s,mid.w);s.lm=mid;
 }
 function endStroke(s){
  const p=s.p;if(p.length<2||!s.lm)return;const b=p[p.length-1];styleFor(s);
  ctx.lineWidth=b.w+(s.er?s.e:0);ctx.beginPath();ctx.moveTo(s.lm.x,s.lm.y);ctx.lineTo(b.x,b.y);ctx.stroke();under(s,b.w);
 }
 const V={s:1,tx:0,ty:0};let rq=0,gest=null,glock=false;const touches=new Map();
 function setT(){if(ctx)ctx.setTransform(dpr*V.s,0,0,dpr*V.s,dpr*V.tx,dpr*V.ty);}
 function redraw(){
  if(!ctx)return;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);setT();
  batch=true;for(const s of P.strokes){s.lm=null;for(let i=0;i<s.p.length;i++)addPt(s,i);endStroke(s);underAll(s);}batch=false;
  ctx.globalCompositeOperation='source-over';
  drawHint();
 }
 function applyView(){ // 모눈종이도 같이 움직이고, 그림은 다음 프레임에 한 번만 다시 그려요
  if(paper){const g=26*V.s;paper.style.backgroundSize=g+'px '+g+'px';paper.style.backgroundPosition=(V.tx-1)+'px '+(V.ty-1)+'px';}
  if(el){const z=el.querySelector('[data-zr]');if(z){z.textContent=Math.round(V.s*100)+'%';z.classList.toggle('on',Math.abs(V.s-1)>.01||V.tx!==0||V.ty!==0||!!(P.hy||P.hs));}}
  if(!rq){rq=requestAnimationFrame(()=>{rq=0;redraw();});}
 }
 function setView(sc,tx,ty){
  const cw=cv.clientWidth,ch=cv.clientHeight;sc=Math.max(.5,Math.min(6,sc));
  const m=P.hint&&P.hint.used?P.memo:null; // 힌트가 종이보다 길면 힌트 끝까지 올려 볼 수 있어요
  tx=Math.max(Math.min(tx,cw-40),40-cw*sc);ty=Math.max(Math.min(ty,ch-40),Math.min(40-ch*sc,m?ch-60-m.last*sc:0));
  if(sc===1&&Math.abs(tx)<1&&Math.abs(ty)<1){tx=0;ty=0;}
  V.s=sc;V.tx=tx;V.ty=ty;applyView();
 }
 function resetView(){ // 이미 제자리면: 힌트를 처음부터 보기 ↔ 새 힌트로 돌아가기
  if(V.s===1&&V.tx===0&&V.ty===0){if(P.hy||P.hs){P.hy=P.hs=0;applyView();}else followHint(true);return;}
  V.s=1;V.tx=0;V.ty=0;applyView();if(P.hy||P.hs)followHint(true);
 }
 // 화면 배율(zoom)·브라우저 차이와 상관없이 맞도록, 실제로 눌리는 캔버스 영역을 직접 재서 좌표를 환산해요.
 // 연습장 자리·크기가 그대로면 한 번 잰 값을 다시 써요(획마다 재면 느린 태블릿에서 무거워요).
 let mKey='',mVal=null;
 function measure(e){
  const W=innerWidth,H=innerHeight,q=cv.getBoundingClientRect(),key=[q.left,q.top,q.width,q.height,W,H].join();
  if(mVal&&mKey===key)return mVal;
  const cx=Math.min(W-1,Math.max(0,Math.round(e.clientX))),cy=Math.min(H-1,Math.max(0,Math.round(e.clientY)));
  /* 캔버스 위에 다른 것(다음 힌트 단추·투명도 막대·안내 풍선·전체화면 단추)이 떠 있어도 그 밑의 캔버스까지 봐요. 안 그러면 캔버스 크기를 짧게 재서 글씨가 손가락과 어긋난 자리에 써져요 */
  const hit=(x,y)=>{const t=document.elementFromPoint(x,y);return t===cv||!!(t&&document.elementsFromPoint&&document.elementsFromPoint(x,y).includes(cv));};
  const edge=(inX,fixed,horiz,lo,hi,dir)=>{ // inX: 캔버스 안쪽 점, lo~hi: 바깥쪽 한계. 경계에 가장 가까운 안쪽 좌표를 찾아요
   let a=inX,b=dir>0?hi:lo;const t=v=>horiz?hit(v,fixed):hit(fixed,v);
   if(t(b))return b;
   while(Math.abs(b-a)>1){const m=Math.round((a+b)/2);if(t(m))a=m;else b=m;}
   return a;};
  let x0=edge(cx,cy,true,0,W-1,-1),x1=edge(cx,cy,true,0,W-1,1),y0=edge(cy,cx,false,0,H-1,-1),y1=edge(cy,cx,false,0,H-1,1);
  if(!hit(cx,cy)||x1<=x0||y1<=y0){const r=cv.getBoundingClientRect();return{x0:r.left,y0:r.top,kx:cv.clientWidth/(r.width||1),ky:cv.clientHeight/(r.height||1)};}
  const v={x0,y0,kx:cv.clientWidth/(x1-x0+1),ky:cv.clientHeight/(y1-y0+1)};
  if(Math.min(cx-x0,x1-cx,cy-y0,y1-cy)>20){mKey=key;mVal=v;} /* 둥근 모서리 근처에서 잰 값은 조금 짧을 수 있어서 기억하지 않아요 */
  return v;
 }
 function pt(e,s){
  let w=s.base;
  if(!s.er&&e.pointerType==='pen'&&e.pressure>0)w=s.base*(.45+e.pressure*1.1);
  return{x:((e.clientX-rect.x0)*rect.kx-V.tx)/V.s,y:((e.clientY-rect.y0)*rect.ky-V.ty)/V.s,w};
 }
 function cancelStroke(){
  if(P.cur){const k=P.strokes.indexOf(P.cur);if(k>=0)P.strokes.splice(k,1);P.cur=null;P.pid=null;redraw();}
 }
 function cpos(e,r){return{x:(e.clientX-r.x0)*r.kx,y:(e.clientY-r.y0)*r.ky};}
 function gInfo(){
  const a=[...touches.values()].slice(0,2),A=cpos(a[0],gest.r),B=cpos(a[1],gest.r);
  return{d:Math.max(8,Math.hypot(A.x-B.x,A.y-B.y)),mx:(A.x+B.x)/2,my:(A.y+B.y)/2};
 }
 function startGesture(e){
  cancelStroke();gest={r:measure(e)};
  const i=gInfo();gest.d0=i.d;gest.s0=V.s;gest.m0=i;gest.tx0=V.tx;gest.ty0=V.ty;
 }
 function runGesture(){
  const i=gInfo(),sc=Math.max(.5,Math.min(6,gest.s0*i.d/gest.d0));
  const wx=(gest.m0.mx-gest.tx0)/gest.s0,wy=(gest.m0.my-gest.ty0)/gest.s0;
  setView(sc,i.mx-wx*sc,i.my-wy*sc);
 }
 function down(e){
  if(e.pointerType==='pen')P.penSeen=true;
  P._tap={t:Date.now(),x:e.clientX,y:e.clientY};
  if(e.pointerType==='touch'){
   touches.set(e.pointerId,{pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY});
   try{cv.setPointerCapture(e.pointerId);}catch(_){}
   if(touches.size>=2){e.preventDefault();if(!gest){glock=true;startGesture(e);}return;}
   if(P.penSeen||glock)return;   // 펜을 쓰면 손바닥 터치는 무시
  }
  if(P.pid!==null||gest||(e.pointerType==='mouse'&&e.button!==0))return;
  e.preventDefault();rect=measure(e);P.pid=e.pointerId;setT();
  try{cv.setPointerCapture(e.pointerId);}catch(_){}
  const er=P.tool==='eraser';
  const s={er,col:COLORS[P.color],base:(er?SIZES[P.size].w*4.5:SIZES[P.size].w)/V.s,e:EDGE/V.s,p:[],lm:null};
  P.strokes.push(s);P.cur=s;P.undone=null;
  s.p.push(pt(e,s));addPt(s,0);
 }
 function move(e){
  if(touches.has(e.pointerId)){const t=touches.get(e.pointerId);t.clientX=e.clientX;t.clientY=e.clientY;
   if(gest&&touches.size>=2){e.preventDefault();runGesture();return;}}
  const s=P.cur;if(!s||e.pointerId!==P.pid)return;e.preventDefault();
  const list=(e.getCoalescedEvents&&e.getCoalescedEvents())||[];const evs=list.length?list:[e];
  for(const ev of evs){
   const n=pt(ev,s),l=s.p[s.p.length-1];
   if((Math.abs(n.x-l.x)+Math.abs(n.y-l.y))*V.s<.6)continue;
   n.w=l.w*.6+n.w*.4;            // 굵기 변화를 부드럽게
   s.p.push(n);addPt(s,s.p.length-1);
  }
 }
 function up(e){
  if(e&&touches.has(e.pointerId)){touches.delete(e.pointerId);if(touches.size<2)gest=null;if(!touches.size)glock=false;}
  const s=P.cur;if(!s||(e&&e.pointerId!==undefined&&e.pointerId!==P.pid))return;
  endStroke(s);
  let fwd=false;
  if(P._tap&&e&&e.clientX!==undefined){ /* 탭-스루: 연습장이 답안을 가리고 있어도 답안 위를 가볍게 톡 누르면 답안이 눌려요 (그은 점은 지워요) */
   const dt=Date.now()-P._tap.t,mv=Math.hypot(e.clientX-P._tap.x,e.clientY-P._tap.y);
   if(dt<400&&mv<8&&s.p.length<=3){
    const pv=el.style.pointerEvents,pvP=paper.style.pointerEvents,bar=el.querySelector('.padBar'),pvB=bar?bar.style.pointerEvents:'';
    el.style.pointerEvents='none';paper.style.pointerEvents='none';if(bar)bar.style.pointerEvents='none'; /* 종이·메뉴줄도 auto라서, #padPop만 none으로 하면 elementFromPoint가 캔버스를 돌려줘요 */
    let below=null;try{below=document.elementFromPoint(e.clientX,e.clientY);}catch(_){}
    el.style.pointerEvents=pv;paper.style.pointerEvents=pvP;if(bar)bar.style.pointerEvents=pvB;
    const tgt=below&&below.closest?below.closest('button,input,select,textarea,a,[role="button"]'):null;
    if(tgt&&!el.contains(tgt)){cancelStroke();try{tgt.click();}catch(_){}fwd=true;}
   }
  }
  P._tap=null;
  if(!fwd){P.cur=null;P.pid=null;}
  rect=null;
  try{cv.releasePointerCapture(e.pointerId);}catch(_){}
 }
 function wheel(e){ // 마우스 휠·트랙패드 두 손가락 스크롤로 확대/축소
  e.preventDefault();
  const r=measure(e),c=cpos(e,r);
  let dy=e.deltaY;if(e.deltaMode===1)dy*=16;else if(e.deltaMode===2)dy*=300;
  const k=Math.exp(-dy*(e.ctrlKey?.012:.0022)),ns=Math.max(.5,Math.min(6,V.s*k));
  setView(ns,c.x-(c.x-V.tx)*ns/V.s,c.y-(c.y-V.ty)*ns/V.s);
 }
 function undo(){
  if(P.strokes.length){P.strokes.pop();redraw();}
  else if(P.undone){P.strokes=P.undone;P.undone=null;redraw();}
 }
 function clearAll(){
  if(!P.strokes.length)return;P.undone=P.strokes;P.strokes=[];redraw();
 }
 // ---- 열고 닫기 ----
 /* 처음 한 번만: 물방울 버튼 옆에 투명도 바꾸는 방법을 알려 줘요. 답 보기를 가리지 않게 도구 줄이 아래면 버튼 왼쪽(도구 줄 위), 위면 버튼 바로 아래에 둬요.
    튜토리얼 중이나 힌트 메모가 떠 있을 때는 띄우지 않고, 읽을 새 없이(2.5초 안에) 사라졌으면 다음 문제에서 다시 보여 줘요(많아야 세 번) */
 const TIPK='zsPadTip2';let tipSeen=false,tipOff=null,tipN=0;
 function tipDone(){tipSeen=true;try{localStorage.setItem(TIPK,'1');}catch(e){}}
 function placeTip(){
  const t=el&&el.querySelector('.padTip'),b=el&&el.querySelector('[data-op]');if(!t||!b)return;
  const up=!el.classList.contains('bottom')&&!el.classList.contains('rightBar'),W=el.clientWidth,H=el.clientHeight,cx=b.offsetLeft+b.offsetWidth/2,cy=b.offsetTop+b.offsetHeight/2;
  t.classList.toggle('u',up);t.classList.toggle('r',!up);t.style.maxWidth=(up?W-12:b.offsetLeft-15)+'px';
  const w=t.offsetWidth,h=t.offsetHeight,x=up?Math.max(6,Math.min(W-w-6,cx-w/2)):Math.max(6,b.offsetLeft-9-w),y=up?b.offsetTop+b.offsetHeight+12:Math.max(3,Math.min(H-h-3,cy-h/2));
  t.style.left=x+'px';t.style.top=y+'px';t.style.setProperty('--a',(up?cx-x:cy-y)+'px');
 }
 function tipOnce(){
  if(tipSeen||tipOff||(P.hint&&P.hint.used)||(window.TUT_A&&TUT_A.state))return;
  try{if(localStorage.getItem(TIPK)==='1'){tipSeen=true;return;}}catch(e){}
  const ob=el.querySelector('[data-op]');if(!ob)return;
  const t=document.createElement('div');t.className='padTip';t.style.cssText='right:auto;bottom:auto;width:max-content'; /* 업데이트 직후 예전 모양 파일(css)이 잠깐 남아 있어도 자리·그림이 어긋나지 않게 직접 적어 둬요 */
  t.innerHTML=`연습장을 <b>진하게·연하게</b> 바꿀 수 있어요<br><i>${ic('drop').replace('<svg','<svg width=13 height=13 fill=none stroke=currentColor stroke-width=2.6')}</i> 버튼을 누르고 막대를 밀어 보세요!`;
  el.appendChild(t);ob.classList.add('tipPulse');placeTip();if(++tipN>2)tipDone();
  const seen=setTimeout(tipDone,2500),bye=setTimeout(()=>{if(tipOff)tipOff();},9000);
  tipOff=read=>{tipOff=null;clearTimeout(seen);clearTimeout(bye);if(read)tipDone();t.remove();ob.classList.remove('tipPulse');};
  const close=read=>{if(tipOff)tipOff(read);};
  t.onclick=()=>close(true);ob.addEventListener('click',()=>close(true),{once:true});cv.addEventListener('pointerdown',()=>close(false),{once:true});
 }
 function show(){
  build();P._susp=false;P.on=true;el.classList.add('on');layout();sync();setTimeout(()=>{if(P.on)tipOnce();},350);
  clearInterval(iv);iv=setInterval(()=>{ // 문제 화면이 사라지면(그만두기 등) 연습장도 같이 닫아요
   if(!P.host||!P.host.isConnected||!P.host.querySelector('.qCard')){hide(true);if(movedQ&&!movedQ.isConnected)moveQ();}
   else if(!isMob()&&P.mode==='top'&&!P._docked&&!P.big)layoutFollow();
   else if(isMob()||P._docked||!P.big&&(qFrame()||raidLow()||isGate()))layout();
   placeTip();},400); // PC 도킹: 팝업이 열린 뒤 넓어져도(등장 애니메이션 등) 간격 8px을 따라가요 — 라이브 33d2dcf의 게이트 겹침 수정 복원
 }
 function hide(reset){
  P.on=false;clearInterval(iv);iv=0;
  if(!reset&&!P._susp)moveQ(qFrame()); // 직접 껐을 때만 문제를 가운데로
  if(tipOff)tipOff();
  if(el)el.classList.remove('on');
  document.body.classList.remove('padBot','padBarBot','padSide');document.documentElement.style.removeProperty('--padH');document.documentElement.style.removeProperty('--padBarH');
  if(reset){P.strokes=[];P.undone=null;P.cur=null;P.pid=null;if(ctx&&cv){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);}V.s=1;V.tx=0;V.ty=0;P.hy=P.hs=0;gest=null;glock=false;touches.clear();if(paper)applyView();}
  sync();
 }
 /* 연습장을 켜 두면 다음 문제에서도 켜진 채로 열려요 (X나 연습장 버튼으로 끄면 꺼진 채로 시작) */
 function keepOn(v){if(!P.math)return;try{localStorage.setItem('zsPadOn',v?'1':'0');}catch(e){}} /* 수학 문제에서 직접 끈 것만 기억해요 */
 function keptOn(){return !!P.math;} /* 수학은 끄고 나도 다음 문제에서 항상 켜진 채로 시작, 영어·국어·IQ는 기본 꺼짐 */
 function toggle(){if(P.on){P.want=false;keepOn(false);hide();}else{P.want=true;keepOn(true);show();}}
 // ================= 힌트: 풀이 과정의 "일부"만 보여 주고 정답은 가려요 =================
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),lcm=(a,b)=>a/gcd(a,b)*b;
 const divs=n=>{const r=[];for(let d=1;d<=n;d++)if(n%d===0)r.push(d);return r;};
 const NUM=s=>(String(s).match(/\d+(?:\.\d+)?/g)||[]).map(Number);
 const dec=s=>(String(s).split('.')[1]||'').length;
 const isD=c=>c>='0'&&c<='9';
 const TERM=/(\d+) (\d+)\/(\d+)|(\d+)\/(\d+)|(\d+(?:\.\d+)?)/g;
 function terms(s){const r=[];let m;TERM.lastIndex=0;while((m=TERM.exec(s))){if(m[1]!=null)r.push({k:'m',A:+m[1],a:+m[2],b:+m[3]});else if(m[4]!=null)r.push({k:'f',a:+m[4],b:+m[5]});else r.push({k:'n',v:+m[6]});}return r;}
 const imp=t=>t.k==='m'?{a:t.A*t.b+t.a,b:t.b}:{a:t.a,b:t.b};
 const tstr=t=>t.k==='m'?`${t.A} ${t.a}/${t.b}`:t.k==='f'?`${t.a}/${t.b}`:String(t.v);
 const CIR='①②③④⑤';
 const jp=(v,p)=>{v=String(v);return typeof josa==='function'?josa(v,p).slice(v.length):p[0];}; // 받침에 맞는 조사
 const fmtn=v=>String(+v.toFixed(8));
 // 정답 글자를 □로 가려요 (숫자 일부와 겹치는 경우는 건드리지 않아요)

 function mask(s,ans,onlyLast){
  const parts=String(s).split(/(<[^>]*>)/),hits=[];
  parts.forEach((part,pi)=>{
   if(part[0]==='<'&&part.slice(-1)==='>')return;
   let i=0;
   while(ans){
    const k=part.indexOf(ans,i);if(k<0)break;
    const pv=part[k-1]||'',pv2=part[k-2]||'',nx=part[k+ans.length]||'',nx2=part[k+ans.length+1]||'';
    const bad=(isD(ans[0])&&(isD(pv)||((pv==='.'||pv===','||pv==='/')&&isD(pv2))))||(isD(ans[ans.length-1])&&(isD(nx)||((nx==='.'||nx===','||nx==='/')&&isD(nx2))));
    if(!bad)hits.push([pi,k]);
    i=k+1;
   }
  });
  if(!hits.length)return{s:parts.join(''),found:false};
  // 정답이 문제에 이미 나온 수와 같으면(예: 2 × 1 = 2) 마지막 것(결과 자리)만 가려요
  (onlyLast?hits.slice(-1):hits).slice().reverse().forEach(([pi,k])=>{parts[pi]=parts[pi].slice(0,k)+'□'+parts[pi].slice(k+ans.length);});
  return{s:parts.join(''),found:true};
 }
 // 풀이(q.e)가 있는 문제: 정답이 나오는 문장까지만, 정답은 □로 가려서 보여 줘요
 function fromE(q){
  const S=String(q.e).replace(/<br\s*\/?>/gi,'\u0001').replace(/([.!?。])\s+/g,'$1\u0001').split('\u0001').map(x=>x.trim()).filter(Boolean);
  if(!S.length)return null;
  const ans=String(q.a),qt=String(q.q).replace(/<[^>]+>/g,''),last=mask(qt,ans).found;
  const parts=ans.indexOf('…')>=0?ans.split('…').map(x=>x.trim()).filter(Boolean):[ans];
  let idx=-1,line='';
  for(let i=0;i<S.length;i++){
   let m=mask(S[i],ans,last);
   if(!m.found&&parts.length>1){let t=S[i],f=false;parts.forEach(p=>{const r=mask(t,p,mask(qt,p).found);if(r.found){t=r.s;f=true;}});m={s:t,found:f};}
   if(m.found){idx=i;line=m.s;break;}
  }
  if(idx<0){if(S.length>1)return S.slice(0,-1);const t=S[0],k=Math.max(t.lastIndexOf('='),t.lastIndexOf('→'));return k>0?[t.slice(0,k+1)+' □']:[t];}
  return[...S.slice(0,idx),line];
 }
 // 힌트가 풀이를 다 알려 주지 않도록 줄여요: ① 두 단계 이상이면 첫 단계만 ② 공식은 보여 주되 숫자 대입은 학생 몫 ③ 식을 그대로 옮겨 쓴 줄은 방향 제시로
 function soften(L,q){
  if(!L||!L.length)return L;
  const plain=t=>String(t).replace(/<[^>]+>/g,'');
  let out=L.slice(),cut=false;
  if(out.length>=2){out=[out[0]];cut=true;}
  out=out.flatMap(line=>{
   // ② 「공식 = 문자식 = 숫자를 넣은 식 = □」 → 공식까지만
   let chain=0;const seg=line.split(' = '),ar0=line.split(' → ');
   if(seg.length>=3&&!/ → |,/.test(line)&&/[가-힣]/.test(plain(seg[1]))&&!/□/.test(seg[1])){cut=false;return[seg[0]+' = '+seg[1],'→ 문제의 수를 공식에 넣어 계산해 봐요.'];}
   // 단위 바꾸기: 단위 관계만 보여 주고 바꾸는 계산은 학생 몫
   if(ar0.length===2&&/^\s*\d+\s*[^=]*=\s*\d+/.test(ar0[0])&&/\d\s*\+\s*\d/.test(ar0[1])&&/□/.test(ar0[1])){cut=false;return[ar0[0],'→ 이 관계로 큰 단위부터 바꾸고, 남은 수를 더해요.'];}
   // 숫자만 이어진 식 「식 = 중간 계산 = □」 → 처음 식만
   if(seg.length>=3&&!/ → /.test(line)&&!/[가-힣]/.test(plain(seg[0]))&&/□/.test(seg[seg.length-1])){line=seg[0]+' = □';chain=1;}
   // 화살표로 길게 이어진 풀이는 앞부분만
   const ar=line.split(' → ');
   if(ar.length>=3){cut=true;return[ar.slice(0,Math.floor(ar.length/2)).join(' → ')];}
   // ③ 문제의 숫자를 식으로 옮겨 쓴 줄(+ − × ÷ = □ 숫자만) → 방향 제시
   const t=plain(line).replace(/\([^)]*\)/g,'').replace(/[\s.。]/g,'');
   if(t&&/^[\d+\-−×÷=□,\/]+[가-힣a-zA-Z²³]{0,3}$/.test(t)&&/[+\-−×÷]/.test(t)){
    const qt=plain(q.q||''),qn=new Set(qt.match(/\d+(?:\.\d+)?/g)||[]),fromQ=(plain(line).match(/\d+(?:\.\d+)?/g)||[]).every(n=>qn.has(n));
    if(chain&&!fromQ)return[line];
    if(/□/.test(qt)&&qt.length<40)return['□를 구하려면 아는 수들을 어떻게 계산해야 할까요? <b>덧셈의 반대는 뺄셈, 곱셈의 반대는 나눗셈</b>이에요.'];
    if(fromQ&&/(모두|남|주면|준|더|합|몇 [가-힣]+)/.test(qt)&&!/%/.test(qt))return['문제의 낱말에 <b>밑줄</b>을 그어 보세요. "모두·합해서"는 <b>합치기</b>, "남는·주면·덜어"는 <b>덜어 내기</b> 이야기예요. 어느 쪽일까요?'];
    if(/몫과 나머지/.test(qt)||(fromQ&&/÷/.test(qt)))return['나누는 수에 어떤 수를 곱하면 나누어지는 수에 <b>가장 가까우면서 넘지 않을까요</b>? 곱셈구구나 어림으로 찾아 봐요.'];
    return['<b>기준(전체)</b>이 무엇이고 <b>비교하는 것</b>이 무엇인지 문제에서 찾아 보세요. 어떤 계산을 해야 할지 생각해 봐요.'];
   }
   return[line];
  });
  if(cut)out.push('이어지는 단계는 직접 생각해 봐요.');
  const txt=plain(out.join('')),info=txt.replace(/[□\s.。,·→\d]/g,'').length;
  if(info<8&&!/\d/.test(txt))out.push('구하려는 것에 <b>밑줄</b>을 긋고, 문제에서 알 수 있는 것을 연습장에 써 봐요.'+(q.pic?' 그림에서 숫자·모양·방향이 나온 곳에 동그라미를 쳐 보세요.':''));
  return out;
 }
 // 혼합 계산: 계산 순서대로 한 단계씩 (마지막 계산은 남겨요)
 function arith(expr){
  const tk=expr.match(/\d+(?:\.\d+)?|[+−\-×÷()]/g);if(!tk)return null;
  let a=tk.map(x=>/\d/.test(x)?+x:x);const steps=[];
  const txt=v=>v.join(' ').replace(/\( /g,'(').replace(/ \)/g,')').replace(/\((\d+)\)/g,'$1');
  const once=v=>{
   const i=v.indexOf(')');
   if(i>=0){const o=v.lastIndexOf('(',i),inner=v.slice(o+1,i);
    if(inner.length===1)return{a:[...v.slice(0,o),inner[0],...v.slice(i+1)],silent:1};
    const r=once(inner);if(!r)return null;
    return{a:[...v.slice(0,o+1),...r.a,...v.slice(i)],d:r.d,silent:r.silent};}
   let k=v.findIndex(x=>x==='×'||x==='÷');
   if(k<0)k=v.findIndex(x=>x==='+'||x==='−'||x==='-');
   if(k<1)return null;
   const x=v[k-1],y=v[k+1],op=v[k],r=op==='+'?x+y:op==='×'?x*y:op==='÷'?x/y:x-y;
   if(!Number.isInteger(r)||r<0)return null;
   return{a:[...v.slice(0,k-1),r,...v.slice(k+2)],d:`${x} ${op==='-'?'−':op} ${y} = ${r}`};
  };
  for(let g=0;g<12&&a.length>1;g++){const r=once(a);if(!r)return null;a=r.a;if(!r.silent)steps.push({d:r.d,rest:txt(a)});}
  return steps;
 }
 const ES={};
 // ----- 01 혼합 계산 -----
 for(let i=1;i<=6;i++)ES['01-0'+i]=s=>{
  const ex=s.split('=')[0],st=arith(ex);if(!st||st.length<2)return null;
  const L=[/\(/.test(ex)?'<b>괄호 안</b>을 가장 먼저 계산해요.':/[×÷]/.test(ex)&&/[+−-]/.test(ex.replace(/^\s*\d+/,''))?'<b>곱셈·나눗셈</b>을 덧셈·뺄셈보다 먼저 계산해요.':'<b>앞에서부터</b> 차례로 계산해요.'];
  const show=st.slice(0,st.length-1);show.forEach((x,i)=>L.push(`${CIR[i]} ${x.d}`));
  L.push(`남은 식: ${show[show.length-1].rest} = □`);return L;};
 // ----- 02 수의 범위 -----
 ES['02-01']=s=>{const[a,b]=NUM(s);return[`<b>이상·이하</b>는 그 수도 <b>포함</b>해요. ${a}도 ${b}도 세어요.`,`${a}, ${a+1}, ${a+2}, … , ${b}`,`개수 = (${b} − ${a}) + 1 = □`];};
 ES['02-02']=s=>{const[a,b]=NUM(s);return[`<b>초과·미만</b>은 그 수를 <b>포함하지 않아요</b>.`,`${a} 초과 → ${a}${jp(a,'은는')} 빼고 <b>${a+1}</b>부터`,`${b} 미만 → ${b}${jp(b,'은는')} 빼고 <b>${b-1}</b>까지`,`${a+1}부터 ${b-1}까지 모두 몇 개일까요?`];};
 ES['02-03']=()=>['<b>○ (빈 점)</b>은 그 수를 <b>포함하지 않아요</b> → 초과 · 미만','<b>● (색칠한 점)</b>은 그 수를 <b>포함해요</b> → 이상 · 이하','작은 수 쪽 점과 큰 수 쪽 점이 각각 ○인지 ●인지 살펴봐요.'];
 ES['02-04']=s=>/정원/.test(s)?['<b>정원</b>은 한 번에 <b>가장 많이</b> 탈 수 있는 사람 수예요.','정원 수 자체도 탈 수 있는지(포함) 생각해 보세요.']:['문제에 쓰인 말(이상·이하·초과·미만)을 찾아 보세요.','<b>탈 수 있는</b> 쪽의 범위를 묻고 있어요. 그 키도 포함될까요?'];
 ES['02-05']=s=>{const[a,b]=NUM(s);return[`${a} <b>이상</b> → ${a}도 포함 → 가장 작은 수는 <b>${a}</b>`,`${b} <b>미만</b> → ${b}${jp(b,'은는')} 포함하지 않아요 → 가장 큰 수는 <b>${b-1}</b>`,`${a} + ${b-1} = □`];};
 // ----- 03 올림·버림·반올림 -----
 ES['03-01']=ES['03-02']=ES['03-03']=ES['03-05']=s=>{
  const n=NUM(s)[0],pl=/천의 자리/.test(s)?1000:100,nm=pl===1000?'천':'백',lo=pl/10,ln=lo===100?'백':'십',d=Math.floor(n/lo)%10;
  const kind=/반올림/.test(s)?'반올림':/올림/.test(s)?'올림':'버림';
  return[`${nm}의 자리까지 나타내려면 바로 아래 자리인 <b>${ln}의 자리</b>를 봐요.`,`${n}의 ${ln}의 자리 숫자는 <b>${d}</b>`,
   kind==='올림'?`<b>올림</b>: ${nm}의 자리 아래에 0이 아닌 수가 있으면 ${nm}의 자리를 1 올리고, 아래는 모두 0으로!`:kind==='버림'?`<b>버림</b>: ${nm}의 자리 아래를 모두 0으로 바꿔요.`:`<b>반올림</b>: ${ln}의 자리 숫자가 5 이상이면 올리고, 4 이하면 버려요.`];};
 ES['03-04']=s=>{const[n,c]=NUM(s);return[`${n} ÷ ${c} 를 계산해 <b>몫과 나머지</b>를 구해요.`,`나머지가 남으면 어떻게 해야 할까요? 문제를 다시 읽어 봐요.`,'· 남은 것도 <b>모두 옮겨야</b> 하면 한 번 더 필요해요 (올림)','· 남은 것으로 <b>한 묶음을 못 채우면</b> 세지 않아요 (버림)'];};
 // ----- 04 약수·공약수·최대공약수 -----
 ES['04-01']=s=>{const n=NUM(s)[0],pairs=[];for(let d=1;d*d<=n;d++)if(n%d===0)pairs.push([d,n/d]);
  const sh=pairs.slice(0,Math.max(1,Math.ceil(pairs.length/2)));
  return[`${n}의 약수는 <b>곱해서 ${n}이 되는 두 수</b>를 짝지어 찾아요.`,sh.map(p=>`${p[0]} × ${p[1]}`).join(',  ')+(sh.length<pairs.length?',  …':''),'짝을 모두 찾은 뒤 약수의 개수를 세어요. (같은 수끼리의 짝은 한 번만!)'];};
 ES['04-02']=(s,q)=>{const[x,y]=NUM(s),w=(q.ch||[]).map(Number).find(v=>v>1&&v<=Math.min(x,y)&&String(v)!==String(q.a)&&(x%v||y%v));
  const L=[`<b>공약수</b>는 두 수를 <b>모두</b> 나누어떨어지게 하는 수예요.`,`보기를 하나씩 ${x}${jp(x,'도')||'도'} ${y}도 나누어떨어지는지 확인해 봐요.`];
  if(w){const t=x%w?x:y;L.push(`예) ${w}: ${t} ÷ ${w} = ${Math.floor(t/w)} … ${t%w} → 나머지가 있으니 공약수가 아니에요`);}return L;};
 ES['04-03']=s=>{const[x,y]=NUM(s),sm=Math.min(x,y),lg=Math.max(x,y),d=divs(sm);
  return[`<b>최대공약수</b> = 두 수의 공약수 중 가장 큰 수`,`${sm}의 약수: ${d.slice(0,10).join(', ')}${d.length>10?', …':''}`,`이 중에서 ${lg}도 나누어떨어지는 수를 찾아 가장 큰 것을 골라요.`];};
 ES['04-04']=s=>{const g=NUM(s)[0];return[`두 수의 <b>공약수</b>는 <b>최대공약수 ${g}의 약수</b>와 같아요.`,`${g}의 약수를 모두 찾아 개수를 세어 보세요.`];};
 ES['04-05']=s=>{const[x,y]=NUM(s),g=gcd(x,y);return[`공약수는 <b>최대공약수의 약수</b>예요.`,`① ${x}${jp(x,'와과')} ${y}의 최대공약수 = <b>${g}</b>`,`② ${g}의 약수를 모두 찾아 더해요: □`];};
 // ----- 05 배수·공배수·최소공배수 -----
 ES['05-01']=s=>{const[n,k]=NUM(s);return[`${n}의 배수: ${n} × 1, ${n} × 2, ${n} × 3, …`,`${k}번째 수 = ${n} × ${k} = □`];};
 ES['05-02']=s=>{const[a,b,N]=NUM(s),L=lcm(a,b);return[`① ${a}${jp(a,'와과')} ${b}의 <b>최소공배수</b> = <b>${L}</b>`,`② 공배수는 ${L}의 배수예요: ${L}, ${L*2}, ${L*3}, …`,`③ 이 중 ${N}보다 작은 수가 몇 개인지 세어요.`];};
 ES['05-03']=s=>{const[a,b]=NUM(s),lg=Math.max(a,b),sm=Math.min(a,b),L=lcm(a,b),ms=[];for(let m=lg;m<L&&ms.length<4;m+=lg)ms.push(m);
  return[`<b>큰 수 ${lg}의 배수</b>를 차례로 쓰면서 ${sm}(으)로도 나누어떨어지는 첫 수를 찾아요.`,ms.length?ms.join(', ')+', …':`${lg}이(가) ${sm}(으)로 나누어떨어지는지 먼저 확인해 봐요.`];};
 ES['05-04']=s=>{const[l,k]=NUM(s);return[`두 수의 <b>공배수</b>는 <b>최소공배수 ${l}의 배수</b>예요.`,`${l} × 1, ${l} × 2, … → ${k}번째는 ${l} × ${k} = □`];};
 ES['05-05']=s=>{const[a,b]=NUM(s),L=lcm(a,b);return[`① ${a}${jp(a,'와과')} ${b}의 <b>최소공배수</b> = <b>${L}</b>`,`② ${L}의 배수를 차례로 쓰다가 처음 나오는 <b>세 자리 수</b>를 찾아요.`];};
 // ----- 06 크기가 같은 분수·약분·통분 -----
 const eqf=s=>{const m=s.match(/(\d+)\/(\d+)\s*=\s*□\/(\d+)/);if(!m)return null;const a=+m[1],b=+m[2],c=+m[3],up=c>b,k=up?c/b:b/c;
  return[up?`분모 ${b} → ${c}: 분모에 <b>${k}</b>${jp(k,'을를')} 곱했어요.`:`분모 ${b} → ${c}: 분모를 <b>${k}</b>${jp(k,'이로')} 나눴어요.`,`크기가 같으려면 분자에도 똑같이! ${a} ${up?'×':'÷'} ${k} = □`];};
 ES['06-01']=ES['06-02']=eqf;
 ES['06-03']=ES['06-04']=s=>{const[a,b]=NUM(s),g=gcd(a,b);if(g<2)return null;let p=2;while(g%p)p++;const a2=a/p,b2=b/p,more=gcd(a2,b2)>1;
  return[`분자 ${a}와 분모 ${b}를 <b>둘 다 나눌 수 있는 수</b>(공약수)로 나눠요.`,`둘 다 <b>${p}</b>${jp(p,'이로')} 나누어떨어져요.`,more?`${a}/${b} = ${a2}/${b2}  → 더 약분할 수 있는지 살펴봐요.`:`${p}${jp(p,'이로')} 나눈 뒤, 더 약분되는지 확인해 봐요.`];};
 ES['06-05']=s=>{const[a,b,c,d]=NUM(s),L=lcm(b,d);return[`① 두 분모 ${b}${jp(b,'와과')} ${d}의 <b>최소공배수</b>를 공통분모로 해요 → <b>${L}</b>`,`② ${a}/${b} = □/${L},  ${c}/${d} = □/${L}  (분자에도 똑같이 곱해요)`];};
 ES['06-06']=s=>{const[a,b,c,d]=NUM(s),g=gcd(a,b),r1=a/g,r2=b/g;return[`① ${a}/${b}${jp(a,'을를')} 기약분수로: 분자·분모를 ${g}${jp(g,'이로')} 나누면 <b>${r1}/${r2}</b>`,`② 공통분모는 ${r2}와 ${d}의 공배수 중 가장 작은 수(최소공배수)예요.`];};
 // ----- 07 분수의 크기 비교 -----
 ES['07-01']=ES['07-04']=s=>{const[a,b,c,d]=NUM(s);return b===d?['분모가 같으면 분자가 클수록 큰 수예요.']:[`분모가 달라요 → <b>통분</b>해서 비교해요. 공통분모: <b>${lcm(b,d)}</b>`,a===c?`분자가 ${a}${jp(a,'이로')} 같아요. 분자가 같으면 분모가 <b>작을수록</b> 큰 수예요.`:`통분한 뒤 분자끼리 비교해요.`];};
 ES['07-02']=s=>{const T=terms(s);return T.length<2?null:['<b>대분수</b>는 <b>자연수 부분</b>부터 비교해요.',`자연수 부분 ${T[0].A ?? ''}, ${T[1].A ?? ''} 중 어느 쪽이 큰가요?`,'자연수 부분이 같을 때만 분수 부분을 비교해요.'];};
 ES['07-03']=s=>{const T=terms(s).filter(t=>t.k==='f');if(T.length<3)return null;return T.every(t=>t.a===T[0].a)?[`분자가 모두 <b>${T[0].a}</b>${jp(T[0].a,'이로')} 같아요.`,'분자가 같을 땐 <b>분모가 작을수록 큰 수</b>예요.']:[`분모 ${T.map(t=>t.b).join(', ')}의 최소공배수로 통분해요: <b>${T.map(t=>t.b).reduce(lcm)}</b>`,'통분한 뒤 분자끼리 비교해요.'];};
 // ----- 08 분수의 덧셈·뺄셈 -----
 ES['08-01']=ES['08-02']=ES['08-03']=ES['08-04']=ES['08-05']=ES['08-06']=ES['08-07']=ES['08-08']=s=>{
  const T=terms(s);if(T.length<2)return null;const x=T[0],y=T[1],b=x.b,d=y.b,op=s.indexOf('−')>=0?'−':'+',L=lcm(b,d),A=x.a*L/b,C=y.a*L/d,R=[];
  if(b===d)R.push('분모가 같으니 분자끼리 계산해요.');
  else{R.push(`분모 ${b}${jp(b,'와과')} ${d}${jp(d,'이가')} 달라요 → <b>통분</b>! 최소공배수 <b>${L}</b>${jp(L,'을를')} 공통분모로 해요.`);R.push(`${x.k==='m'?'분수 부분 ':''}${x.a}/${b} = ${A}/${L},   ${y.k==='m'?'분수 부분 ':''}${y.a}/${d} = ${C}/${L}`);}
  if(x.k==='m'||y.k==='m')R.push(op==='−'&&A<C?`분수 부분끼리 뺄 수 없으면 자연수에서 <b>1을 받아내림</b>해요. (1 = ${L}/${L})`:'자연수끼리, 분수끼리 계산한 뒤 마지막에 정리해요.');
  return R;};
 // ----- 09 분수의 곱셈 -----
 ES['09-02']=ES['09-04']=s=>{const T=terms(s),f=T.find(t=>t.k==='f'),n=T.find(t=>t.k==='n');if(!f||!n)return null;return['분수에 자연수를 곱할 땐 <b>분자에</b> 곱해요.',`${f.a}/${f.b} × ${n.v} = (${f.a} × ${n.v})/${f.b}`,'계산한 뒤 약분하거나 대분수로 고쳐요.'];};
 ES['09-03']=s=>{const T=terms(s),m=T.find(t=>t.k==='m'),n=T.filter(t=>t.k==='n').pop();if(!m||!n)return null;const p=imp(m);return[`① 대분수를 가분수로: ${tstr(m)} = (${m.A} × ${m.b} + ${m.a})/${m.b} = <b>${p.a}/${p.b}</b>`,`② ${p.a}/${p.b} × ${n.v}: 분자에 ${n.v}${jp(n.v,'을를')} 곱한 뒤 약분·대분수로 정리해요.`];};
 ES['09-05']=ES['09-06']=ES['09-07']=ES['09-08']=ES['09-09']=s=>{
  if(/보다 (클|작)/.test(s)){const f=terms(s).find(t=>t.k==='f');return f?['곱하는 수가 <b>1보다 작으면</b> 곱은 원래 수보다 작아지고, <b>1보다 크면</b> 커져요.',`${f.a}/${f.b}은(는) 1보다 클까요, 작을까요?`]:null;}
  const T=terms(s);if(T.length<2)return null;const x=T[0],y=T[1],px=imp(x),py=imp(y),R=[];
  const cv=[x,y].filter(t=>t.k==='m');if(cv.length)R.push('① 대분수는 먼저 <b>가분수</b>로: '+cv.map(t=>`${tstr(t)} = ${imp(t).a}/${imp(t).b}`).join(',  '));
  R.push(`${cv.length?'② ':''}분자끼리, 분모끼리 곱해요: (${px.a} × ${py.a})/(${px.b} × ${py.b})`);R.push('곱하기 전에 약분할 수 있으면 먼저 약분하면 편해요.');return R;};
 // ----- 10 (자연수)÷(자연수) = 분수 -----
 ES['10-01']=ES['10-02']=ES['10-03']=ES['10-04']=s=>{const[a,b]=NUM(s);
  return/대분수/.test(s)?[`${a} ÷ ${b}의 <b>몫과 나머지</b>를 먼저 구해요.`,'몫 → 자연수 부분, 나머지 → 분자, 나누는 수 → 분모']:a===1?[`1을 똑같이 ${b}로 나눈 <b>한 조각</b>이 몫이에요.`,'한 조각을 분수로 나타내면 분자와 분모는 각각 얼마일까요?']:[`1 ÷ ${b} = 1/${b} 이에요.`,`그러면 ${a} ÷ ${b}는 1/${b}이 몇 개 모인 것일까요?`,/기약|가분수|대분수/.test(s)||gcd(a,b)>1?'마지막에 약분하거나 대분수로 고쳐야 하는지 확인해요.':'더 약분할 수 있는지도 확인해요.'];};
 // ----- 11 분수의 나눗셈 -----
 ES['11-01']=s=>{const m=s.match(/(\d+) 안에 (\d+)\/(\d+)/);if(!m)return null;const n=+m[1],b=+m[3];return[`1 안에는 1/${b}이 <b>${b}번</b> 들어가요.`,`${n} 안에는 1이 ${n}개 있으니까 → ${b} × ${n} = □`];};
 ES['11-02']=s=>{const T=terms(s),f=T[0],n=T.find((t,i)=>i>0&&t.k==='n');if(!f||!n)return null;return['분수를 자연수로 나누면 <b>분모에</b> 곱해요.',`${f.a}/${f.b} ÷ ${n.v} = ${f.a}/(${f.b} × ${n.v})`,'계산한 뒤 약분해요.'];};
 ES['11-03']=s=>{const T=terms(s),m=T[0],n=T.filter(t=>t.k==='n').pop();if(!m||m.k!=='m'||!n)return null;const p=imp(m);return[`① 대분수를 가분수로: ${tstr(m)} = <b>${p.a}/${p.b}</b>`,`② ${p.a}/${p.b} ÷ ${n.v} = ${p.a}/(${p.b} × ${n.v}) → 약분`];};
 ES['11-04']=s=>{const m=s.match(/(\d+)\/(\d+) 안에 (\d+)\/(\d+)/);if(!m)return null;const a=+m[1],b=+m[2],c=+m[3],d=+m[4],L=lcm(b,d);return[`띠를 <b>${L}칸</b>으로 똑같이 나눠요. (분모 ${b}${jp(b,'와과')} ${d}의 최소공배수)`,`${a}/${b}은(는) 몇 칸, ${c}/${d}은(는) 몇 칸일까요? 그 칸 수끼리 비교해 봐요.`];};
 ES['11-05']=s=>{const[a,b,c,d]=NUM(s);return b===d?['<b>분모가 같으면</b> 분자끼리 나누면 돼요.',`${a} ÷ ${c} = □`]:null;};
 ES['11-06']=ES['11-10']=ES['11-07']=s=>{const T=terms(s);if(T.length<2)return null;const x=imp(T[0].k==='n'?{k:'f',a:T[0].v,b:1}:T[0]),y=T[1].k==='f'?T[1]:null;if(!y)return null;return['나누기 분수는 <b>나누는 분수의 분자와 분모를 바꿔서 곱해요</b>.',`${T[0].k==='n'?T[0].v:x.a+'/'+x.b} ÷ ${y.a}/${y.b} = ${T[0].k==='n'?T[0].v:x.a+'/'+x.b} × ${y.b}/${y.a}`,'곱하기 전에 약분되는지 살펴봐요.'];};
 ES['11-08']=s=>{const T=terms(s);if(T.length<2||T[0].k!=='m')return null;const p=imp(T[0]),y=T[1];return[`① 대분수를 가분수로: ${tstr(T[0])} = <b>${p.a}/${p.b}</b>`,`② ${p.a}/${p.b} ÷ ${y.a}/${y.b} = ${p.a}/${p.b} × ${y.b}/${y.a}`];};
 ES['11-09']=()=>['나눗셈을 곱셈으로 바꿀 땐 <b>나누는 분수의 분자와 분모의 자리를 바꿔요</b>.','나누어지는 분수는 그대로 두고, ÷를 ×로 바꿔요.'];
 // ----- 12 분수와 소수 -----
 ES['12-01']=s=>{const[n,m]=NUM(s),k=String(m).length-1;return[`분모가 ${m}이니까 소수 <b>${k}자리</b> 수예요.`,`분자 ${n}${jp(n,'을를')} 소수점 아래 ${k}자리에 맞춰 써요. (자리가 모자라면 0을 채워요)`];};
 ES['12-02']=ES['12-05']=s=>{const m=s.match(/\d+\.\d+/);if(!m)return null;const k=dec(m[0]);return[`${m[0]}${jp(m[0],'은는')} 소수 <b>${k}자리</b> 수 → 분모는 <b>${10**k}</b>, 분자는 소수점을 뺀 수`,'기약분수로 나타내려면 분자와 분모를 공약수로 약분해요.'];};
 ES['12-03']=s=>{const[a,b]=NUM(s);let m=10;while(m<1e6&&m%b)m*=10;if(m%b)return null;const k=m/b;return[`분모 ${b}에 <b>${k}</b>${jp(k,'을를')} 곱하면 ${m}${jp(m,'이가')} 돼요.`,`분자에도 똑같이 ${k}${jp(k,'을를')} 곱해서 분모가 ${m}인 분수로 만든 뒤 소수로 나타내요.`];};
 ES['12-04']=()=>['분수와 소수는 <b>한쪽을 다른 쪽 꼴로 바꿔서</b> 비교해요.','분모가 10, 100인 분수는 소수로 쉽게 바꿀 수 있어요.'];
 // ----- 13 소수의 곱셈 -----
 ES['13-01']=ES['13-02']=ES['13-03']=ES['13-04']=ES['13-06']=s=>{const m=s.match(/(\d+(?:\.\d+)?) × (\d+(?:\.\d+)?)/);if(!m)return null;const dx=dec(m[1]),dy=dec(m[2]),X=Math.round(m[1]*10**dx),Y=Math.round(m[2]*10**dy);
  return[`① 소수점을 없애고 자연수처럼 곱해요: ${m[1]} → ${X},  ${m[2]} → ${Y}`,`② ${X} × ${Y} = □`,`③ 곱의 소수점 아래 숫자가 (${dx} + ${dy}) = <b>${dx+dy}개</b>가 되도록 소수점을 찍어요.`];};
 ES['13-05']=s=>{const m=s.match(/(\d+) × (\d+) = (\d+)\D+?(\d+(?:\.\d+)?) × (\d+(?:\.\d+)?)/);if(!m)return null;const dx=dec(m[4]),dy=dec(m[5]);return[`${m[4]}${jp(m[4],'은는')} ${m[1]}의 <b>${10**dx}분의 1</b>, ${m[5]}${jp(m[5],'은는')} ${m[2]}의 <b>${10**dy}분의 1</b>이에요.`,`그러면 곱은 ${m[3]}의 몇 분의 1이 될까요?`];};
 // ----- 14·15 소수의 나눗셈 -----
 ES['14-01']=ES['14-02']=ES['14-04']=s=>{const[a,b]=NUM(s);return[`${a} ÷ ${b} = ${Math.floor(a/b)} … ${a%b}`,'나머지가 있으면 <b>소수점을 찍고 0을 내려</b> 계속 나눠요.'];};
 ES['14-03']=ES['15-07']=s=>{const[a,b]=NUM(s);return[`몫을 <b>소수 둘째 자리까지</b> 구해요. (나머지에 0을 내려 계속 나누기)`,'둘째 자리 숫자가 5 이상이면 첫째 자리를 올리고, 4 이하면 버려요. (반올림)'];};
 ES['15-01']=ES['15-02']=ES['15-03']=ES['15-09']=s=>{const m=s.match(/(\d+(?:\.\d+)?) ÷ (\d+)/);if(!m)return null;const X=Math.round(m[1]*10**dec(m[1]));return[`① 소수점이 없는 것처럼 ${X} ÷ ${m[2]}을(를) 계산해요.`,'② 몫의 소수점은 <b>나누어지는 수의 소수점 위치</b>에 맞춰 찍어요.','나누어떨어지지 않으면 0을 내려 계속 나눠요.'];};
 ES['15-04']=ES['15-05']=ES['15-06']=s=>{const m=s.match(/(\d+(?:\.\d+)?) ÷ (\d+(?:\.\d+)?)/);if(!m)return null;const k=10**dec(m[2]);return[`나누는 수 ${m[2]}${jp(m[2],'을를')} 자연수로 만들려고 <b>${k}배</b> 해요. 나누어지는 수 ${m[1]}도 똑같이 ${k}배!`,`→ ${fmtn(m[1]*k)} ÷ ${fmtn(m[2]*k)} = □`];};
 ES['15-08']=s=>{const m=s.match(/(\d+(?:\.\d+)?) m를 (\d+) m씩/);if(!m)return null;return['도막 수는 <b>자연수</b>예요.',`${m[1]} ÷ ${m[2]}에서 몫(자연수 부분)이 도막 수, 남는 끈 = ${m[1]} − (도막 수 × ${m[2]})`];};
 function esHint(q){
  const code=String(q.sk).replace(/^es:6수01-/,''),con=(typeof ES_CON!=='undefined'&&ES_CON['6수01-'+code])||null;
  const s=String(q.q).replace(/<small>.*?<\/small>/g,'').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ');
  let L=null;try{L=ES[code]?ES[code](s,q):null;}catch(e){L=null;}
  if(!L||!L.length)L=[`「${con?con.t:'이 문제'}」 문제예요.`,'구하려는 것에 밑줄을 긋고, 주어진 수를 연습장에 옮겨 적어 봐요.'];
  try{const mi=q.mis&&(q.ch||[]).map(c=>q.mis[c]).find(id=>id&&typeof ES_MIS!=='undefined'&&ES_MIS[id]);if(mi)L=[...L,`⚠ 조심! 이런 실수가 많아요 → <b>${ES_MIS[mi].l}</b>`];}catch(e){}
  return L;
 }

 // ================= 힌트 사다리: ① 먼저 생각해 봐요 → ② 이렇게 해 봐요 → ③ 거의 다 왔어요 (정답과 마지막 계산은 끝까지 가려요) =================
 const HT=['먼저 생각해 봐요','이렇게 해 봐요','거의 다 왔어요'];
 const ptx=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ');
 const VALRE='\\d[\\d,]*(?:\\.\\d+)?(?:\\s\\d+\\/\\d+|\\/\\d+)?';
 // 계산식(왼쪽에 연산이 있는 등식)의 결과값을 □로 가려요. keep개의 결과는 그대로 보여 줘요.
 function maskCalc(line,keep){
  const s=String(line),re=new RegExp('=\\s*(?:<\\/?b>)*('+VALRE+')','g'),hits=[];let m;
  while((m=re.exec(s))){
   const vs=m.index+m[0].length-m[1].length;
   const before=s.slice(0,m.index).split(/[,·;→。\n]|\.\s/).pop();
   if(/\d\s*[+−\-×÷]\s*[\d(]/.test(ptx(before)))hits.push([vs,vs+m[1].length]);
  }
  let out=s;hits.slice(keep||0).reverse().forEach(([a,b])=>{out=out.slice(0,a)+'□'+out.slice(b);});
  return out;
 }
 const isCalc=l=>{const p=ptx(l);return /\d\s*[+−\-×÷]\s*[\d(]/.test(p)&&/=/.test(p);};
 const isCon=l=>{const p=ptx(l);return !/□/.test(p)&&!isCalc(l)&&/[가-힣]{3,}/.test(p);};
 // 힌트에는 그 학기까지 배운 말만 쓴다 (2-1 → 21, 3-1 → 31 …)
 const semOf=q=>{const m=/^([1-6])-([12])/.exec(String(((typeof SKM!=='undefined'&&SKM[q.sk])||{}).s||''));return m?+m[1]*10+ +m[2]:62;};
 // 크기 비교: 무엇을 맞추어야 하는지 문제에 나온 수를 보고 알려 준다
 function cmpCue(q,s){
  const t=s+' '+(q.ch||[]).map(ptx).join(' ');
  if(/\d\s*[+−×÷]\s*[\d(]/.test(t))return '식마다 먼저 계산해서 값을 적고, 그 값을 견주어 봐요.';
  if(new Set([...t.matchAll(/\d ?(km²|cm²|m²|cm³|m³|km|cm|mm|mL|kg|m|L|g|t)(?![a-zA-Z²³])/g)].map(m=>m[1])).size>1)return '단위를 같게 맞춘 뒤 크기를 견주어 봐요.';
  if(/\d\/\d/.test(t))return '분모와 분자를 살펴 같은 모양의 분수로 맞춘 뒤 크기를 견주어 봐요.';
  if(/\d\.\d/.test(t))return '소수점 앞의 수부터 차례로 견주어 봐요.';
  return '무엇의 크기를 견주는지 찾고, 수는 높은 자리부터 차례로 견주어 봐요.';
 }
 // 문제 유형별 "생각 열기" 질문 (정답 정보 없이 풀이 습관만 알려 줘요)
 function typeCue(q){
  const s=ptx(q.q),nm=((typeof SKM!=='undefined'&&SKM[q.sk])||{}).n||'',sem=semOf(q);
  if(q.pic)return sem<30?'그림을 천천히 살펴보고, 문제에서 묻는 것을 찾아 하나씩 짚어 봐요.':'그림에서 문제에 필요한 숫자·모양·눈금이 어디 있는지 찾아 연습장에 옮겨 적어 봐요.';
  if(/틀린|알맞지 않|옳지 않|바르지 못/.test(s))return '찾는 것은 <b>틀린 것</b>이에요. 보기를 하나씩 직접 확인해서 맞는 것을 지워 가요.';
  // '기준량'의 '준', '남김없이'의 '남', '옆면이 모두'의 '모두'만으로 연산을 단정하지 않는다.
  if(/원기둥|각기둥|각뿔|직육면체|정육면체|입체도형/.test(s))return sem<61?'무엇을 묻는지 먼저 확인해요. 면, 모서리, 꼭짓점을 그림에 표시해요.':/부피|넓이|들이/.test(s)?'무엇을 묻는지 먼저 확인해요. 밑면과 옆면, 길이와 넓이·부피를 구분하고 주어진 조건을 표시해요.':'무엇을 묻는지 먼저 확인해요. 밑면과 옆면, 모서리와 꼭짓점을 구분하고 주어진 조건을 표시해요.';
  if(/기준량|비교하는 양|몇 배|비율/.test(s))return '무엇을 기준으로 삼고 무엇을 비교하는지 찾아요. 두 양의 단위가 같은지 확인해요.';
  if(/이야기/.test(nm)&&s.length>20)return '구하려는 것에 밑줄을 긋고, 주어진 양이 무엇을 나타내는지 표시해요. 전체와 부분, 한 묶음과 묶음 수 중 어떤 관계인지 보고 식을 정해요.';
  if(/더 (큰|작은|긴|짧은|많은|적은|높은|낮은|무거운|가벼운)|가장 (큰|작은|긴|짧은)/.test(s))return cmpCue(q,s);
  // 답이 수인 문제('□에 알맞은 수')에는 뜻·성질을 따지라는 말이 맞지 않는다.
  if(/알맞은|옳은|바른|맞는/.test(s)&&(q.ch||[]).length&&(q.ch||[]).every(c=>/^[\d,./ ]+\D{0,4}$/.test(ptx(c))))return /표/.test(s)?'표에서 짝이 되는 두 수를 하나씩 견주어 봐요.':'이웃한 두 수가 얼마나 다른지 하나씩 써 봐요.';
  if(/알맞은|옳은|바른|맞는/.test(s)&&!/\d\s*[+−\-×÷]/.test(s))return '보기를 하나씩 읽으며 뜻이나 성질과 맞는지 확인하고, 틀린 보기를 먼저 지워 봐요.';
  return '구하려는 것에 <b>밑줄</b>을 긋고, 문제에서 알려 준 것을 연습장에 옮겨 적어 봐요.';
 }
 // 풀이를 마친 뒤 스스로 확인하는 습관 (연산·유형별)
 function checkTip(q){
  const s=ptx(q.q),nm=((typeof SKM!=='undefined'&&SKM[q.sk])||{}).n||'',t=s+' '+nm;
  if(/올림|버림|반올림|어림/.test(t))return '어느 자리까지 나타냈는지와 어림한 값의 크기가 상황에 맞는지 다시 봐요.';
  if(/나머지/.test(s)&&/나누|÷|몫/.test(s))return '몫 × 나누는 수 + 나머지가 처음 수인지, 나머지가 나누는 수보다 작은지 확인해요.';
  if(!/□/.test(s)&&/^[\d, .()/]+[+−×÷-][\d, .()/]+\s*=\s*\?/.test(s)){
   if(/÷/.test(s))return '구한 몫에 나누는 수를 곱하면 처음 수가 되는지 확인해요.';
   if(/×/.test(s))return '구한 곱이 두 수의 크기에 비추어 자연스러운지 확인해요.';
   if(/[−-]/.test(s))return '구한 차에 빼는 수를 더하면 처음 수가 되는지 확인해요.';
   return '구한 합에서 한 수를 빼면 다른 수가 되는지 확인해요.';
  }
  if(/\d\s*(cm|mL|L|kg|g|m|원|개|명|°|시간|분|초)/.test(s))return '답에 <b>단위</b>까지 알맞게 썼는지 문제를 다시 읽고 확인해요.';
  if(/더 (큰|작은|긴|짧은|많은|적은)|가장/.test(s))return '고른 뒤에 다른 보기와도 한 번 더 비교해서 정말 맞는지 확인해요.';
  return '답을 정하기 전에 문제를 다시 읽고, 묻는 것에 맞는 답인지 확인해요.';
 }
 const nums_=q=>NUM(ptx(q.q));
 const OV=[
  [/^\d단 곱셈구구$/,q=>{const[n,m]=nums_(q);if(n&&m===1)return[[`${n}단은 ${n}씩 뛰어 세는 거예요. ${n} × 1은 ${n}씩 1번이에요.`],[`한 접시에 과자가 ${n}개씩 있다고 생각해요. 접시는 1개예요.`],['과자가 모두 몇 개인지 떠올려 확인해요.']];if(!n||!m||m<2)return null;return[[`${n}단은 ${n}씩 뛰어 세는 거예요. ${n} × ${m}은 ${n}씩 ${m}번 더한 수예요.`],[`바로 앞 단계를 이용해요: ${n} × ${m} = ${n} × ${m-1} + ${n}`],[`${n} × ${m-1}을 먼저 떠올리고, 거기에 ${n}을 더해요 → □ + ${n}`]];}],
  [/설명.*고르기/,q=>{const neg=/알맞지 않|틀린|옳지 않/.test(ptx(q.q));return[[neg?'찾는 것은 <b>틀린 설명</b> 하나예요. 나머지 보기는 모두 맞는 설명이에요.':'맞는 설명을 하나 찾아요. 보기를 하나씩 읽어요.'],['보기마다 배운 뜻·성질과 맞는지 <b>맞다 / 틀리다</b>를 표시해 봐요. 헷갈리면 그림을 그려 확인해요.'],['확실히 아닌 보기부터 지워 가며 남은 것에서 골라요. 고른 뒤 "왜 그런지"를 한 문장으로 말해 봐요.']];}],
  [/계산 결과 비교|곱의 크기 비교|식의 값 비교|결과가 같은 식|곱이 가장/,q=>[['식끼리 비교할 때는 <b>먼저 식마다 값을 구해요</b>. 식 모양만 보고 짐작하지 않아요.'],['연습장에 식마다 값을 따로 적어 봐요. 큰 계산은 어림해서 비교해도 돼요.'],['적어 둔 값을 견주어 요구한 쪽(큰·작은·같은)을 골라요. 고르는 것이 값이 아니라 <b>식</b>인지 보기를 다시 확인해요.']]],
  [/규칙.*(모양|n번째)|모양 반복/,q=>{const nth=/번째/.test(ptx(q.q));return[['모양이 <b>되풀이되는 한 묶음</b>이 어디까지인지 먼저 찾아요.'],['같은 모양이 다시 나오기 바로 전까지가 한 묶음이에요. 묶음 안에 모양이 몇 개인지 세어 봐요.'],[nth?'구하려는 번째 수를 묶음 개수로 나눈 <b>나머지</b>가 묶음의 몇 번째 모양인지 알려 줘요. 나머지가 0이면 묶음의 마지막 모양이에요.':'빈칸 앞의 모양들이 묶음의 몇 번째인지 맞춰 보면 빈칸에 올 모양이 보여요.']];}],
  [/원그래프 해석/,q=>[['원그래프는 전체를 <b>100%</b>로 보고 항목마다 차지하는 비율(%)을 나타내요.'],['(항목의 양) = (전체) × (항목의 %) ÷ 100 이에요. 전체와 구하려는 항목의 %를 먼저 찾아요.'],['찾은 수를 식에 넣어 계산해요. 모든 항목의 %를 더하면 100이 되는지도 확인해 봐요.']]],
  [/띠그래프 해석/,q=>[['띠그래프도 전체가 <b>100%</b>예요. 모든 칸의 %를 더하면 100이에요.'],['?가 아닌 칸의 %를 모두 더해요.'],['100에서 그 합을 빼면 ?칸의 %예요 → 100 − (더한 값) = □']]],
  [/표의 합계/,q=>[['표에서 항목별 수를 하나도 빠짐없이 찾아요.'],['찾은 수를 모두 더하면 조사한 전체예요.'],['더한 수의 개수가 표의 칸 수와 같은지 세어 확인해요.']]],
  [/^표를 보고 알아보기/,q=>[['표에서 비교할 칸의 수를 모두 찾아 연습장에 적어요.'],['가장 많은(적은) 것은 수를 하나씩 견주어 찾아요.'],['고른 수가 정말 가장 큰(작은) 수인지 다른 칸과 한 번 더 비교해요.']]],
  [/그림그래프의 그림으로/,q=>[['그림 하나가 얼마를 나타내는지(큰 그림·작은 그림) 먼저 확인해요.'],['큰 그림이 몇 개 들어가는지 나눠 보고, 남은 수는 작은 그림으로 나타내요.'],['(큰 그림 수 × 큰 그림 값) + (작은 그림 수 × 작은 그림 값)이 처음 수가 되는지 확인해요.']]],
  [/선대칭도형과 점대칭도형 구분/,q=>[['선대칭은 한 직선으로 접었을 때 겹쳐요. 점대칭은 한 점을 중심으로 180° 돌렸을 때 겹쳐요.'],['보기 도형마다 두 가지를 모두 따져 봐요.'],['두 가지가 모두 되는 도형만 남겨요.']]],
  [/수를 둘로 가르기/,q=>[['가른 두 수를 <b>합치면 처음 수</b>가 되어야 해요.'],['보기의 두 수를 더해서 처음 수와 같은지 하나씩 확인해요.'],['합이 같은 보기가 하나뿐인지 확인한 뒤 골라요.']]],
  [/사건의 가능성을 수로/,q=>[['보기마다 모든 경우가 몇 가지인지, 그중 해당하는 것이 몇 가지인지 세어 봐요.'],['하나도 없으면 0, 꼭 절반이면 1/2, 모두 해당하면 1이에요.'],['문제에 나온 수와 같은 것을 골라요.']]],
  [/원기둥 · 원뿔 · 구/,q=>[['평평한 면(밑면)이 있는지, 굽은 면만 있는지 살펴봐요.'],['원기둥은 평평한 면이 2개, 원뿔은 1개, 구는 없어요.'],['문제의 조건과 맞는 입체도형을 골라요.']]],
  [/자릿값|구성과 읽기/,q=>[['수는 자리마다 <b>값</b>이 달라요. 먼저 물어본 숫자가 <b>몇 번째 자리</b>에 있는지 찾아요.'],['일의 자리부터 왼쪽으로 일·십·백·천 자리 이름을 붙여 봐요. 소수는 점 뒤로 첫째·둘째·셋째 자리예요.'],['그 자리의 숫자에 자리의 값(1, 10, 100… 소수는 0.1, 0.01…)을 곱한 수가 답이에요. 숫자 뒤에 0이 몇 개 붙는지 세어 봐요.']]],
  [/큰 수와 작은 수/,q=>[['10 큰 수는 <b>십의 자리</b>, 100 큰 수는 <b>백의 자리</b>, 1000 큰 수는 <b>천의 자리</b>가 바뀌어요.'],['얼마를 더하거나 빼는지 보고 바뀌는 자리를 찾아 표시해 봐요.'],['그 자리 숫자만 1 크게(작게) 바꾸고 나머지는 그대로 써요. 9에서 올라가거나 0에서 내려가면 윗자리도 바뀌니 살펴봐요.']]],
  [/10배 · 100배/,q=>[['10배는 오른쪽에 0을 한 개, 100배는 두 개 붙이는 것과 같아요. 1/10은 10으로 나누는 거예요.'],['곱하는 건지 나누는 건지, 0이 몇 개 늘거나 줄어야 하는지 정해요.'],['정한 만큼 0을 붙이거나 떼어 써요. 처음 수보다 커져야 하는지 작아져야 하는지 확인해요.']]],
  [/단위분수가 몇 개/,q=>[['단위분수는 분자가 1인 분수예요. 큰 분수는 단위분수가 여러 개 모인 거예요.'],['대분수나 자연수는 먼저 <b>가분수</b>로 고쳐요.'],['가분수의 <b>분자</b>가 단위분수의 개수예요. 가분수로 고친 식을 연습장에 써 봐요.']]],
  [/몇 개인지 알아보기|만 · 억 단위/,q=>[['"□이 N개"는 □을 N번 더한 것, 곧 <b>□ × N</b>이에요.'],['단위가 되는 수(0.1, 0.01, 10000 등)와 개수가 각각 무엇인지 찾아요.'],['단위 수를 개수만큼 모아요. 10개가 모이면 한 자리 위로 올라가는 점에 주의해요.']]],
  [/직육면체의 면 · 모서리|직육면체의 겨냥도/,q=>[['직육면체는 위와 아래 면이 직사각형이에요. 면·모서리·꼭짓점을 직접 세어 봐요.'],['위쪽 면, 아래쪽 면, 위아래를 잇는 부분으로 나눠서 세면 빠지지 않아요.'],['세면서 표시를 해서 겹치거나 빠지지 않게 해요. 센 수가 짝(마주 보는 것끼리) 맞는지 확인해요.']]],
  [/변과 꼭짓점|다각형의 이름과 변의 수/,q=>[['다각형은 변의 수와 꼭짓점의 수가 <b>같아요</b>.'],['도형 이름 속의 수(삼·사·오·육…)가 변의 수예요.'],['변의 수와 꼭짓점의 수를 같은 수로 답하면 돼요. 그림이 있으면 직접 세어 확인해요.']]],
  [/다각형의 대각선/,q=>[['대각선은 이웃하지 않은 두 꼭짓점을 이은 선분이에요.'],['한 꼭짓점에서는 자기 자신과 이웃한 두 꼭짓점을 제외해요. 이웃한 점과 이은 것은 대각선이 아니라 변이에요.'],['(전체 꼭짓점 수) − 3 이 한 꼭짓점에서 그을 수 있는 대각선의 수예요.']]],
  [/각기둥의 면|각뿔의 면/,q=>[['밑면이 몇 각형인지 먼저 찾아요. 그 수를 n이라 해요.'],['각기둥은 밑면 2개와 옆면 n개, 각뿔은 밑면 1개와 옆면 n개예요.'],['각기둥: 꼭짓점 n×2, 모서리 n×3 / 각뿔: 꼭짓점 n+1, 모서리 n×2예요. 묻는 것에 n을 넣어 계산해요.']]],
  [/단위 바꾸기|^길이 단위|^들이·무게 단위$|mm와 cm를|넓이의 단위/,q=>[['먼저 두 단위 사이의 관계(1 cm = 10 mm, 1 kg = 1000 g, 1 m = 100 cm, 1 m² = 10000 cm² …)를 떠올려요.'],['큰 단위를 작은 단위로 바꿀 땐 <b>곱하고</b>, 작은 단위를 큰 단위로 바꿀 땐 <b>나눠요</b>. 이 문제는 어느 쪽일까요?'],['바꾼 뒤에 남은 작은 단위가 있으면 더해요. 단위가 바뀌면 수의 크기도 달라지는지 어림해 확인해요.']]],
  [/몇십\)\s*[×x]/,q=>[['0을 잠깐 빼고 나머지 수끼리 먼저 곱해요.'],['뺀 0이 모두 몇 개인지 세어 두어요.'],['곱한 값 뒤에 센 만큼 0을 붙여요. 처음보다 얼마나 커져야 하는지 어림해 확인해요.']]],
  [/(한|두|세) 자리\)\s*[×x]/,q=>[['곱하는 수를 <b>쪼개서</b> 쉬운 곱셈 여러 개로 나눠요. (예: 십의 자리와 일의 자리로 나누기)'],['곱해지는 수(또는 곱하는 수)를 몇십과 몇으로 가르고, 각각 곱한 값을 연습장에 적어요.'],['쪼개서 구한 곱들을 <b>모두 더하면</b> 답이에요. 자리를 맞춰 더하고, 어림으로 크기를 확인해요.']]],
  [/□ 구하기|검산|나눗셈식에서 □|소수의 나눗셈에서 □/,q=>[['□가 어디에 있는지 보고 <b>거꾸로 계산</b>을 생각해요. 덧셈↔뺄셈, 곱셈↔나눗셈은 서로 반대예요.'],['(전체) = (부분) + (부분), (나누어지는 수) = (나누는 수) × (몫) + (나머지) 같은 <b>관계식</b>을 써 봐요.'],['아는 수를 관계식에 넣어 □만 남기고 계산해요. 구한 □를 처음 식에 넣어 맞는지 확인해요.']]],
  [/분모가 같은 분수의 (덧|뺄)셈|세 분수의 덧셈|분수 계산 빈칸/,q=>[['분모가 같으면 <b>분모는 그대로</b> 두고 분자끼리만 계산해요.'],['분자끼리 더하거나 빼요. 세 분수면 앞에서부터 차례로 해요.'],['결과의 분자가 분모와 같거나 크면 가분수예요. 분자를 분모로 나누어 자연수 부분과 남은 분수 부분을 구해요. 나머지가 없으면 자연수로 써요.']]],
  [/대분수의 덧셈/,q=>[['자연수는 자연수끼리, 분수는 분수끼리 더해요.'],['분모가 같으면 분자끼리만 더하고 분모는 그대로 써요.'],['분수끼리 더한 값이 가분수이면 1만큼을 자연수 부분으로 옮겨 써요.']]],
  [/대분수의 뺄셈/,q=>[['자연수는 자연수끼리, 분수는 분수끼리 빼요.'],['분수끼리 뺄 수 없으면 자연수 부분에서 1을 분수로 바꿔 와요. 1은 (분모)/(분모)예요.'],['1을 바꿔 왔으면 자연수 부분이 1 작아진 것을 잊지 않아요.']]],
  [/\(자연수\) − \(분수\)/,q=>[['자연수에서 1을 분수로 바꿔 와야 분수를 뺄 수 있어요.'],['1은 (분모)/(분모)예요. 빼는 분수와 분모를 같게 바꿔요.'],['1을 바꿔 왔으면 자연수 부분이 1 작아진 것을 잊지 않아요.']]],
  [/소수의 (덧|뺄)셈|이야기로 소수/,q=>[['소수점끼리 맞추어 <b>같은 자리끼리</b> 계산해요.'],['자릿수가 다르면 빈 자리에 0을 써서 맞춰요 (4.5 → 4.50).'],['오른쪽 끝 자리부터 계산하고 받아올림·받아내림에 주의해요. 답의 소수점은 위아래 소수점과 같은 줄에 찍어요.']]],
  [/받아올림 있는 \(몇\)/,q=>[['더해서 <b>10</b>을 먼저 만들면 쉬워요.'],['한 수를 둘로 가르기 해서, 다른 수와 합이 10이 되게 해 봐요.'],['10에 남은 수를 더해요. 10과 몇을 합치면 십몇이에요.']]],
  [/받아내림 있는 \(십몇\)|받아내림 계산 방법/,q=>[['<b>10에서 빼면</b> 쉬워요. 십몇을 10과 몇으로 갈라 봐요.'],['먼저 10에서 빼는 수를 빼요.'],['10에서 빼고 남은 수에 갈라 둔 몇을 더해요.']]],
  [/평균 구하기/,q=>[['평균은 모든 값을 <b>똑같이 나눈 값</b>이에요.'],['먼저 자료의 값을 빠짐없이 모두 더해요.'],['더한 값을 자료의 <b>개수</b>로 나눠요. 개수를 빠뜨리지 않았는지 세어 봐요.']]],
  [/비율을 (분수|소수)/,q=>[['비율 = (비교하는 양) ÷ (기준량)이에요. 기준량이 무엇인지 먼저 찾아요.'],['p : q에서 앞의 수가 비교하는 양, 뒤의 수가 기준량이에요.'],['비교하는 양을 분자, 기준량을 분모로 쓰고 약분하거나 소수로 바꿔요.']]],
  [/백분율/,q=>[['백분율은 기준량을 100으로 볼 때의 비율이에요. 25%는 100분의 25예요.'],['비율에 100을 곱하면 %가 되고, %를 100으로 나누면 비율이 돼요.'],['"80의 25%"는 80 × 25/100처럼 계산해요. 분수나 소수 중 편한 쪽으로 바꿔 써요.']]],
  [/가능성을 말로/,q=>[['가능성은 불가능하다 → 낮다 → 반반이다 → 높다 → 확실하다 순서로 커져요.'],['전체 경우가 몇 가지인지, 조건에 맞는 경우가 몇 가지인지 세어 봐요.'],['조건에 맞는 경우가 하나도 없으면 불가능, 전부면 확실, 절반이면 반반이에요.']]],
  [/몫을 어림/,q=>[['나누어지는 수와 나누는 수를 가까운 쉬운 수로 바꿔요.'],['바꾼 수로 나눗셈을 해 봐요.'],['보기 중 어림한 값에 가장 가까운 것을 골라요.']]],
  [/몫이 1보다/,q=>[['나누어지는 수와 나누는 수 중 <b>어느 쪽이 큰지</b> 견주어 봐요.'],['나누어지는 수가 더 작으면 몫은 1보다 작고, 더 크면 1보다 커요. 같으면 1이에요.'],['소수·분수는 같은 모양(소수점 위치나 분모)으로 맞춘 뒤 견주어요.']]],
  [/곱해서 1이 되는 수/,q=>[['분자와 분모의 자리를 서로 바꾼 수를 곱하면 1이 돼요.'],['자연수는 분모가 1인 분수로 보고 바꿔요 (3 = 3/1).'],['고른 수를 곱해서 1이 되는지 확인해요.']]],
  [/시간의 덧셈|몇 시간 몇 분 후|시작과 끝 사이/,q=>[['시는 시끼리, 분은 분끼리 계산해요.'],['분이 60이 되면 1시간으로 바꿔요. 빼기에서 분이 모자라면 1시간을 60분으로 바꿔 와요.'],['시계를 그려 짧은바늘과 긴바늘이 움직이는 모습을 따라가며 확인해요.']]],
  [/m·cm 길이의 합과 차|들이·무게의 덧셈|같은 양이 여러 개/,q=>[['단위가 같은 것끼리 모아서 계산해요 (m는 m끼리, cm는 cm끼리).'],['100 cm는 1 m, 1000 g은 1 kg, 1000 mL는 1 L예요. 작은 단위가 큰 단위 하나 이상 모이면 바꾸어요. 빼기에서 모자라면 큰 단위 하나를 작은 단위로 바꿔 와요.'],['마지막에 큰 단위, 작은 단위 순서로 정리해서 써요.']]],
  [/^모으기와 가르기|^9까지의 뺄셈|덧셈, 9까지|0이 있는/,q=>[['그림이나 손가락, 바둑돌로 직접 나타내 봐요.'],['전체와 부분이 무엇인지 찾아요. 전체 = 부분 + 부분이에요.'],['모르는 부분은 전체에서 아는 부분을 덜어 내면 남아요. 구한 뒤 두 부분을 합쳐 전체가 맞는지 확인해요.']]],
  [/곱셈을 덧셈|곱셈에서 순서|^몇 배$/,q=>[['곱셈은 같은 수를 여러 번 더한 것이에요. 어떤 수를 몇 번 더하는지 찾아요.'],['곱해지는 수와 곱하는 수를 구분해서 써 봐요.'],['곱하는 두 수의 순서를 바꿔도 곱은 같아요 (3 × 4 = 4 × 3). 이를 이용해 확인해요.']]]
 ];
 const fixJosaH=t=>String(t).replace(/([0-9□가-힣])((?:<\/[a-z]+>)*)(을\(를\)|은\(는\)|이\(가\)|와\(과\)|\(으\)로)/g,(m,c,tg,j)=>{
   let jong,rieul=false;
   if(c==='□')jong=false;
   else if(c>='0'&&c<='9'){jong='013678'.includes(c);rieul='178'.includes(c);}
   else{const d=c.charCodeAt(0)-0xAC00;jong=d%28>0;rieul=d%28===8;}
   const r=j==='을(를)'?(jong?'을':'를'):j==='은(는)'?(jong?'은':'는'):j==='이(가)'?(jong?'이':'가'):j==='와(과)'?(jong?'과':'와'):(jong&&!rieul?'으로':'로');
   return c+tg+r;});
 function finishLevels(lv,q,auth){
  const stem=ptx(q.q),ans=ptx(q.a).trim(),guard=ans.length&&!/…/.test(ans)&&(ans.length>=2||!/\d/.test(ans))&&!mask(stem,ans,false).found&&!auth;
  const out=[];
  lv.forEach(L=>{const nm_=guard&&/^\d+$/.test(ans)?new RegExp('(^|[^\\d.,/])'+ans+'(?=/\\d)','g'):null;
   const ls=(L||[]).map(x=>(window.JOSAFIX||fixJosaH)(nm_?(guard?mask(x,ans,false).s:x).replace(nm_,'$1□'):(guard?mask(x,ans,false).s:x))).filter(x=>ptx(x).trim().length);if(ls.length)out.push(ls);});
  return out.slice(0,3).map((ls,i)=>({t:HT[i],lines:ls}));
 }
 // 국어 힌트는 정답과 완성 해설을 노출하지 않고, 문항 메타데이터를 바탕으로 탐색 단서를 제시해요.
 function koHintLines(q){
  const CHO=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const escRe=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const firstCho=s=>{for(const ch of String(s||'')){const c=ch.charCodeAt(0);if(c>=0xAC00&&c<=0xD7A3)return CHO[Math.floor((c-0xAC00)/588)];}return '';};
  const stemVars=w=>{
   const out=[];
   let base=w;
   if(w.length>=3&&(w.endsWith('하다')||w.endsWith('한다'))){
    const h=w.slice(0,-2);out.push(escRe(h)+'[하해했한할함][가-힣]*');return out;
   }
   if(w.length>=3&&w.endsWith('는다')){base=w.slice(0,-2);}
   else if(w.length>=2&&w.endsWith('다')){
    base=w.slice(0,-1);
    const lc=base.charCodeAt(base.length-1);
    if(lc>=0xAC00&&lc<=0xD7A3&&((lc-0xAC00)%28)===4&&base.length>=2){
     // 고친다/간다/준다/보인다 등 현재형 ㄴ 받침 원형 복원
     const noN=base.slice(0,-1)+String.fromCharCode(lc-4);
     out.push(escRe(noN)+'[가-힣]*');
    }
   }else if(w.length>=2&&w.endsWith('라')){base=w.slice(0,-1);}
   if(!base)return out;
   out.push(escRe(base)+'[가-힣]*');
   const lc=base.charCodeAt(base.length-1);
   if(lc>=0xAC00&&lc<=0xD7A3){
    const code=lc-0xAC00,cho=Math.floor(code/588),jung=Math.floor((code%588)/28),jong=code%28,hd=base.slice(0,-1);
    const mk=(c,v,j)=>String.fromCharCode(0xAC00+c*588+v*28+j);
    if(jong===17)out.push(escRe(hd+mk(cho,jung,0))+'[우워웠운울와왔][가-힣]*'); // ㅂ 불규칙
    if(jung===18&&jong===0){ // ㅡ 탈락
     out.push(escRe(hd)+'(?:'+mk(cho,4,0)+'|'+mk(cho,4,20)+'|'+mk(cho,0,0)+'|'+mk(cho,0,20)+')[가-힣]*');
    }
    if(base.endsWith('르')&&base.length>=2){ // 르 불규칙
     const pc=base.charCodeAt(base.length-2);
     if(pc>=0xAC00&&pc<=0xD7A3&&((pc-0xAC00)%28)===0){
      out.push(escRe(base.slice(0,-2)+String.fromCharCode(pc+8))+'[라러랐렀][가-힣]*');
     }
    }
    if(jong===8&&base.length>=2)out.push(escRe(hd+mk(cho,jung,0))+'[가-힣]*'); // ㄹ 탈락
    if(jong===7)out.push(escRe(hd+mk(cho,jung,8))+'[가-힣]*'); // ㄷ 불규칙
    if(jong===19)out.push(escRe(hd+mk(cho,jung,0))+'[아어았었은을][가-힣]*'); // ㅅ 불규칙
    if(jong===27)out.push(escRe(hd)+'(?:'+mk(cho,1,0)+'|'+mk(cho,2,0)+'|'+mk(cho,5,0)+'|'+mk(cho,7,0)+')[가-힣]*'); // ㅎ 불규칙
    if(jung===20&&jong===0)out.push(escRe(hd)+'(?:'+mk(cho,6,0)+'|'+mk(cho,6,20)+'|'+mk(cho,20,4)+')[가-힣]*'); // 이->여/였/인
    if(jung===8&&jong===0)out.push(escRe(hd)+'(?:'+mk(cho,9,0)+'|'+mk(cho,9,20)+')[가-힣]*'); // 오->와/왔
    if(jung===13&&jong===0)out.push(escRe(hd)+'(?:'+mk(cho,14,0)+'|'+mk(cho,14,20)+')[가-힣]*'); // 우->워/웠
    if(jong===0)out.push(escRe(hd)+'(?:'+mk(cho,jung,20)+'|'+mk(cho,jung,4)+'|'+mk(cho,jung,8)+')[가-힣]*'); // ㅆ/ㄴ/ㄹ 축약
   }
   return out;
  };
  const maskKoEx=(ex,ans,type)=>{
   const raw=ptx(ex||'').trim(),a=ptx(ans||'').trim();
   if(!raw||!a)return '';
   const aNoSp=a.replace(/\s+/g,'');
   let m=raw;
   // 1) 완전 일치 & 공백 무시 일치
   const spRe=new RegExp(Array.from(aNoSp).map(escRe).join('\\s*'),'g');
   m=m.replace(spRe,'□');
   // 2) 활용형/다어절 매칭
   if(!m.includes('□')){
    const toks=a.split(/\s+/).filter(Boolean);
    if(toks.length===1){
     const vs=stemVars(toks[0]);
     for(const p of vs){
      const re=new RegExp(p,'g');
      if(re.test(m)){m=m.replace(re,'□');break;}
     }
    }else{
     const head=toks.slice(0,-1).map(tk=>{
      const s=tk.replace(/(?:이|가|을|를|은|는|도|에|에서|의|로|으로|와|과|고)$/, '');
      return s.length>=1?escRe(s)+'[가-힣]{0,3}':escRe(tk);
     });
     const lastVs=stemVars(toks[toks.length-1]);
     for(const lv of lastVs){
      const pat=head.join('\\s+(?:[가-힣]{1,3}\\s+)?')+'\\s+(?:[가-힣]{1,3}\\s+)?'+lv;
      const re=new RegExp(pat,'g');
      if(re.test(m)){m=m.replace(re,'□');break;}
     }
    }
   }
   // 누출 안전 검사: 정답·공백제거 정답·핵심 어간이 남아 있으면 폐기
   const mNoSp=m.replace(/\s+/g,'');
   if(mNoSp.includes(aNoSp))return '';
   const coreToks=a.split(/\s+/).map(x=>x.endsWith('다')&&x.length>=2?x.slice(0,-1):x).filter(x=>x.length>=2);
   const stop=new Set(['있다','없다','하다','되다','가다','오다','보다','주다','않다','크다','작다','많다','사람','마음','이야기','생각']);
   const leakTok=coreToks.some(tk=>!stop.has(tk)&&!stop.has(tk+'다')&&m.includes(tk));
   if(leakTok)return '';
   // 단음절 어간(예: 춥다->추워, 읽다->읽어) 잔존 검사
   if(!m.includes('□')){
    // 속담의 순수 상황 예문(정답 낱말이 전혀 없고 설명형 문장이 아닌 경우)만 제한 허용
    if(type==='proverb'&&!/뜻이에요|뜻입니다|말이에요/.test(m)){
     const anyOverlap=a.split(/\s+/).some(tk=>{const s=tk.replace(/(?:이|가|을|를|은|는|도|에|에서|의|로|으로|와|과|다|는다|ㄴ다)$/,'');return s.length>=2&&m.includes(s);});
     if(!anyOverlap&&m.replace(/[^가-힣]/g,'').length>=8)return '상황 단서: “'+m+'”';
    }
    return '';
   }
   // □가 너무 많거나 본문이 거의 남지 않으면 제외
   const restKo=m.replace(/□/g,'').replace(/[^가-힣]/g,'');
   if(restKo.length<4)return '';
   return '예문 단서: “'+m+'”';
  };
  const im=String(q.iid||'').match(/^([a-z]+)(\d+)$/);
  const it=im&&im[1]===q.type&&typeof KO_BANK!=='undefined'&&KO_BANK[q.type]?KO_BANK[q.type][+im[2]]:null;
  const ans=ptx(q.a||'').trim(),stem=ptx(q.q||'').trim(),ch=(q.ch||[]).map(x=>ptx(x).trim()),opts=ch.join(' ');
  const rawE=it?String(it[it.length-1]||''):'';

  const guardLines=lines=>{
   const safeFallback=['문장의 앞뒤 뜻과 보기를 차근차근 비교해 보세요.','각 보기를 넣었을 때 말의 뜻과 쓰임이 자연스러운지 살펴보세요.'];
   const out=[];
   for(let l of (lines||[])){
    if(!l)continue;
    let s=String(l);
    const plain=ptx(s);
    if(ans.length>=2&&plain.includes(ans)){
     if(s.includes('예문 단서:')||s.includes('상황 단서:'))continue;
     // 일반 어미/부사 우연 일치(예: '함께', '해요') 시 자연스럽게 치환, 남으면 제외
     s=s.replace(new RegExp(escRe(ans),'g'),'□');
     if(s.includes('□')&&!s.includes('예문 단서:'))continue;
    }
    if(ptx(s).trim().length>=4)out.push(s);
   }
   if(!out.length){
    for(const fb of safeFallback){if(!(ans.length>=2&&ptx(fb).includes(ans)))out.push(fb);}
   }
   return out.length?out:['천천히 다시 읽고 보기를 하나씩 비교해 보세요.'];
  };

  // 1) 어휘 · 속담 · 관용 표현 · 한자어
  if(['vocab','proverb','idiom','hanja'].includes(q.type)){
   const ex=it?it[4]:'';
   const aNoSp=ans.replace(/\s+/g,'');
   const len=aNoSp.length;
   const exHint=maskKoEx(ex,ans,q.type);
   const res=[];
   if(q.type==='hanja'){
    if(exHint)res.push(exHint);
    else res.push('한자어 낱말을 이루는 각 글자의 뜻을 나누어 생각해 보세요.');
    if(len>=1)res.push(`정답은 총 <b>${len}글자</b> 한자어예요. 제시된 뜻의 핵심 낱말과 각 글자의 뜻을 연결해 보세요.`);
    res.push('보기를 실제 문장에 넣어 제시된 뜻과 정확히 어울리는지 비교해 보세요.');
    return guardLines(res);
   }
   const label={vocab:'낱말',proverb:'속담',idiom:'관용 표현'}[q.type];
   if(exHint)res.push(exHint);
   else res.push(q.type==='vocab'?'제시된 뜻풀이의 중심이 되는 행동·상태·대상을 먼저 짚어 보세요.':q.type==='proverb'?'이 속담이 쓰일 만한 장면을 머릿속에 그려 보세요.':'글자 그대로의 뜻이 아니라 실제 상황에서 전하려는 뜻을 떠올려 보세요.');
   if(len>=2){
    const cho=firstCho(aNoSp);
    const lenTxt=ans.includes(' ')?`띄어쓰기를 빼면 <b>${len}글자</b>`:`<b>${len}글자</b> ${label}`;
    res.push(cho?`${lenTxt}이고, 첫 글자 초성은 <b>‘${cho}’</b>이에요.`:`${lenTxt}이에요.`);
   }else if(len===1){
    res.push(`<b>1글자</b> ${label}이에요. 제시된 뜻풀이의 핵심 말을 다시 살펴보세요.`);
   }
   res.push(q.type==='vocab'?'보기를 문장에 넣어 같은 뜻이 되는지 확인해 보세요.':q.type==='proverb'?'보기의 겉뜻보다 그 속에 담긴 교훈이나 비유를 비교해 보세요.':'표현 전체가 뜻풀이의 상황과 가장 잘 맞는지 살펴보세요.');
   return guardLines(res);
  }

  // 2) 띄어쓰기 (space)
  if(q.type==='space'){
   const spCnt=(ans.match(/ /g)||[]).length;
   const ruleLine=/의존\s*명사|의존명사/.test(rawE)?'‘것·수·뿐·만큼·대로·지·채’ 같은 의존 명사는 앞말과 띄어 쓰고, 그 뒤 조사는 붙여 써요.'
    :/단위|세는|수\s*명사/.test(rawE)?'수를 세는 단위 명사(개·명·마리·권·번·살 등)는 앞의 수와 띄어 써요.'
    :/보조\s*용언|보조용언|본용언/.test(rawE)?'앞말을 도와주는 보조 용언은 앞말과 띄어 쓰는 것이 원칙이에요.'
    :/조사/.test(rawE)?'은/는·이/가·을/를·에·에서·도·만 같은 조사는 반드시 앞말에 붙여 써요.'
    :'조사는 앞말에 붙이고, 서로 다른 낱말 사이는 띄어 쓰는 원칙을 떠올려 보세요.';
   const res=[];
   if(spCnt>0)res.push(`이 문장에서 바른 띄어쓰기(∨)는 <b>${spCnt}곳</b>이에요.`);
   res.push(ruleLine);
   if(spCnt>0)res.push(`보기마다 ∨ 표시가 ${spCnt}곳인지 먼저 세어 보고, 조사와 의존 명사 자리를 살펴보세요.`);
   return guardLines(res);
  }

  // 3) 문법 (grammar)
  if(q.type==='grammar'){
   const sub=q.koSub||'';
   const findWrong=/어색한|틀린|잘못된|바르지 않은/.test(stem);
   const subMap=[
    [/높임법/,['누가 행동하는지(주체)와 누구에게 하는 일인지(객체)를 나누어 살펴보세요.','사람을 높이는 말과 사물(물건)에 쓰는 말을 구분하고, 사물은 높이지 않는지 확인해 보세요.']],
    [/높임말/,['이야기하는 상대나 문장의 주인공 중 높여야 할 어른이 누구인지 찾으세요.','상황과 대상에 어울리는 높임 낱말·끝맺음 표현을 골라 보세요.']],
    [/피동|사동/,['누가 직접 하는 일인지, 당하거나 시키는 일인지 구분해 보세요.','이미 피동·사동 뜻이 담긴 말에 ‘-어지다’ 같은 표현을 두 번 겹치지 않았는지 살펴보세요.']],
    [/문장\s*부호|부호/,['설명하는 문장인지, 묻는 문장인지, 감정을 나타내는지, 따옴표가 필요한 말인지 살펴보세요.','문장의 끝맺음과 문장 부호의 쓰임이 서로 어울리는지 비교해 보세요.']],
    [/시제|때를\s*나타내는/,['어제·지금·내일처럼 때를 나타내는 말을 먼저 찾아 표시해 보세요.','그때에 어울리는 서술어 모양(과거·현재·미래)이 쓰였는지 살펴보세요.']],
    [/문장\s*성분/,['문장에서 누가(주어)·무엇을(목적어)·어찌한다(서술어)를 나누어 살펴보세요.','빠진 성분이나 서로 짝이 맞지 않는 성분이 없는지 확인해 보세요.']],
    [/접속|이어\s*주는|조건/,['앞 문장과 뒤 문장이 조건·까닭·반대·덧붙임 중 어떤 관계인지 먼저 짚어 보세요.','앞말과 뒷말의 관계가 자연스럽게 이어지는 연결 표현을 골라 보세요.']],
    [/인용/,['남의 말을 그대로 옮기는 직접 인용인지, 내 말로 바꾸어 전하는 간접 인용인지 구분해 보세요.','큰따옴표와 조사(‘라고’ / ‘고’)의 짝이 바르게 쓰였는지 확인해 보세요.']],
    [/중의/,['문장이 두 가지 뜻으로 읽히지 않는지 꾸미는 말의 범위를 살펴보세요.','누가 무엇을 꾸미는지 뜻이 하나로 또렷하게 드러나는 표현을 골라 보세요.']],
    [/관용\s*호응|문장\s*호응|호응/,['문장의 앞부분과 뒷부분을 나누어 소리 내어 읽어 보세요.','주어·서술어의 짝이나 부정·조건·까닭·짐작·양보 표현이 서로 어울리는지 확인해 보세요.']]
   ];
   let lines=null;
   for(const [re,arr] of subMap){if(re.test(sub)){lines=arr.slice();break;}}
   if(!lines)lines=['문장 안에서 낱말이 하는 일과 앞뒤 말의 짝을 살펴보세요.','보기를 넣어 뜻과 문법 기준이 모두 자연스러운지 비교해 보세요.'];
   if(findWrong)lines.push('주의! 문제에서 찾는 것은 바른 문장이 아니라 <b>어색한 문장</b>이에요.');
   return guardLines(lines);
  }

  // 4) 글 읽기 · 낱말/문장 심화 (read / deep)
  if(q.type==='read'||q.type==='deep'){
   const kind=q.koKind||'';
   const kindMap={
    '글의 내용':['질문이 누구의 무엇을 묻는지 핵심 낱말에 먼저 표시해 보세요.','보기마다 글에 그대로 나온 내용인지, 글에 없는 말인지 대조해 보세요.'],
    '인물 마음':['인물에게 무슨 일이 일어났는지 먼저 찾아보세요.','그때 인물이 한 말과 행동을 보고 어떤 기분일지 짐작해 보세요.'],
    '중심 생각':['여러 문장이 되풀이해 강조하는 핵심 내용을 찾으세요.','한 문장의 작은 예시만 말하는 보기와 글 전체를 아우르는 보기를 가려 보세요.'],
    '중심 문장':['문단 전체를 대표하는 문장과 그것을 뒷받침하는 설명 문장을 나누어 보세요.','다른 문장들이 어느 한 문장을 자세히 풀어 주고 있는지 살펴보세요.'],
    '주제와 요약':['글의 처음과 끝을 견주어 무엇에 관한 이야기인지 짚어 보세요.','중요한 뼈대는 남기고 작은 예시는 덜어 내며 보기를 비교해 보세요.'],
    '사실과 의견':['누구나 같은 자료로 참·거짓을 확인할 수 있는 내용인지 살펴보세요.','글쓴이의 생각·느낌·판단이 들어간 말과 사실 그대로의 말을 구분해 보세요.'],
    '주장과 근거':['글쓴이가 독자에게 어떤 생각을 받아들이길 바라는지 먼저 찾으세요.','그 생각을 뒷받침하는 까닭이나 사례가 글 속에 실제로 있는지 살펴보세요.'],
    '접속 표현':['빈칸 앞 문장과 뒤 문장을 각각 따로 읽어 보세요.','앞뒤가 반대인지, 덧붙임인지, 까닭과 결과인지 말로 이어 보며 고르세요.'],
    '이어 주는 말':['빈칸 앞뒤에서 어떤 일이 일어났는지 나누어 보세요.','앞뒤 생각의 관계가 자연스럽게 이어지는 보기를 찾아보세요.'],
    '비유 표현':['무엇을 무엇에 빗대어 표현했는지 두 대상을 먼저 찾으세요.','두 대상의 어떤 모습·성질·느낌이 비슷한지 떠올려 보세요.'],
    '지시어':['가리키는 말 바로 앞 문장에 나온 사람·물건·장면을 찾아보세요.','가리키는 말 자리에 보기를 넣어 읽어도 뜻이 자연스러운지 살펴보세요.'],
    '반대말':['두 낱말이 어떤 성질이나 행동에서 서로 반대 방향을 가리키는지 살펴보세요.','비슷한말이나 관련 있는 말과 헷갈리지 않도록 문장에 넣어 비교해 보세요.'],
    '비슷한말':['제시된 낱말을 짧은 문장에 넣어 뜻을 떠올려 보세요.','그 자리에 보기를 대신 넣었을 때 뜻이 거의 같아지는지 살펴보세요.'],
    '문단 순서':['시간의 흐름(먼저·다음·마지막)이나 앞 문장을 가리키는 지시어를 찾으세요.','사건이 일어난 차례대로 문장을 이어 읽으며 어색한 곳이 없는지 확인해 보세요.'],
    '순서 말하기':['처음에 일어난 일과 나중에 일어난 일을 나누어 표시해 보세요.','순서를 나타내는 말과 사건의 이어짐을 따라가며 비교해 보세요.'],
    '문장 넣기':['주어진 문장 속 지시어나 이어 주는 말이 앞뒤 어떤 내용과 연결되는지 찾으세요.','각 자리에 문장을 넣어 앞 문장과 뒤 문장이 매끄럽게 이어지는지 읽어 보세요.'],
    '높임법':['누가 행동하고 누구에게 하는 일인지 구분해 보세요.','사람을 높인 말과 사물을 가리키는 말을 나누어 살펴보세요.'],
    '높임말':['누가 행동하고 누구와 이야기하는지 살펴보세요.','상황에서 높여야 할 어른이 누구인지 먼저 확인해 보세요.'],
    '품사':['낱말이 문장에서 이름(명사), 움직임(동사), 성질(형용사), 꾸밈 중 어떤 일을 하는지 살펴보세요.','‘-다’로 끝나는지, 모양이 바뀌는지 등 품사의 특징을 비교해 보세요.'],
    '문장 성분':['누가(주어)·무엇을(목적어)·어찌한다(서술어)로 문장을 나누어 보세요.','질문이 가리키는 부분이 문장에서 어떤 구실을 하는지 살펴보세요.'],
    '문장 호응':['문장의 앞부분과 뒷부분을 나누어 소리 내어 읽어 보세요.','때·부정·조건·까닭·주어와 서술어 짝이 서로 어울리는지 확인해 보세요.'],
    '낱말 분류':['보기 낱말들이 어떤 공통된 기준(종류·쓰임·성질)으로 묶이는지 찾아보세요.','하나만 성격이나 갈래가 다른 낱말이 무엇인지 비교해 보세요.'],
    '낱말의 종류':['고유어·한자어·외래어 또는 낱말의 갈래 기준을 떠올려 보세요.','보기마다 낱말의 뿌리나 쓰임이 어떻게 다른지 나누어 살펴보세요.'],
    '낱말의 쓰임':['같은 낱말이라도 문맥에 따라 뜻이 조금씩 달라질 수 있어요.','보기 문장마다 밑줄 친 낱말을 쉬운 다른 말로 바꾸어 뜻을 비교해 보세요.'],
    '흉내 내는 말':['소리를 흉내 내는 말(의성어)인지, 모양·움직임을 흉내 내는 말(의태어)인지 구분해 보세요.','문장의 장면을 머릿속에 그리며 가장 어울리는 느낌의 말을 골라 보세요.'],
    '속담 상황':['글 속 인물이 겪은 일의 핵심 교훈이나 문제를 한 줄로 떠올려 보세요.','속담의 겉뜻이 아니라 상황에 담긴 뜻과 가장 맞는 보기를 골라 보세요.'],
    '관용 표현 상황':['인물의 행동이나 상황이 어떤 느낌·태도를 보여 주는지 먼저 찾으세요.','관용 표현의 실제 속뜻이 그 장면과 잘 맞는지 비교해 보세요.'],
    '문장 완성':['빈칸 앞뒤의 낱말과 뜻이 자연스럽게 이어져야 해요.','보기를 하나씩 넣어 문장 전체를 소리 내어 읽어 보세요.']
   };
   const base=(kindMap[kind]||[q.type==='read'?'먼저 질문이 무엇을 묻는지 확인하고 글을 다시 읽어 보세요.':'글이나 문장에 나온 핵심 단서를 먼저 찾아보세요.','보기마다 글 속 근거와 맞는지 하나씩 비교해 보세요.']).slice();
   const clueQ=ptx(q.koClueQ||'').trim(),clue=ptx(q.koClue||'').trim();
   // q.koClue / q.a 절대 미노출 조건 하에 q.koClueQ 결합
   if(clueQ&&(!ans||ans.length<2||!clueQ.includes(ans))&&(!clue||clue.length<2||!clueQ.includes(clue))){
    base.splice(1,0,'먼저 떠올려 봐요: '+clueQ);
   }
   return guardLines(base);
  }

  // 5) 맞춤법 · 받아쓰기 · 틀린 곳 고치기 (pick / fix / dict) — 30여 종 규칙 매칭
  if(q.type==='pick'||q.type==='fix'||q.type==='dict'){
   const ruleHints=[
    [()=>(/^(?:안|않)/.test(ans)||(ch.some(c=>/^안/.test(c))&&ch.some(c=>/^않/.test(c))))&&/서술어|지 않다|아니/.test(rawE),
     ['‘아니’의 준말로 움직임 앞에 띄어 쓰는 말인지, ‘-지’ 뒤에 이어 쓰는 말인지 구분해 보세요.','빈칸 앞에 ‘-지’가 있는지, 바로 뒤에 동사·형용사가 오는지 살펴보세요.']],
    [()=>!/돼지/.test(opts)&&((/[되돼됬됐]/.test(opts)&&/되어|‘하’|‘해’|'하'|'해'|준말/.test(rawE))||(ch.some(c=>/^(?:안\s*)?되(?:$|요|고|면|서|니|다|어|었|는|자)/.test(c))&&ch.some(c=>/^(?:안\s*)?(?:돼|됬|됐)/.test(c)))),
     ['그 자리에 ‘하’와 ‘해’를 차례로 넣어 소리 내어 읽어 보세요.','‘하’가 자연스러우면 줄이지 않은 꼴, ‘해’가 자연스러우면 줄인 꼴을 써요.']],
    [()=>/로서/.test(opts)&&/로써/.test(opts),
     ['앞말이 사람의 자격·신분인지, 일을 하는 수단·도구인지 살펴보세요.','‘~의 자격으로’와 ‘~을 가지고’ 중 어느 쪽으로 바꾸었을 때 자연스러운지 비교해 보세요.']],
    [()=>/어떻게/.test(opts)&&/어떡해/.test(opts),
     ['‘어떤 방법으로’라는 뜻으로 뒷말을 꾸미는지, ‘어떻게 해’의 준말로 문장을 끝맺는지 구분해 보세요.','빈칸 뒤에 행동을 나타내는 말이 이어지는지 살펴보세요.']],
    [()=>/왠/.test(opts)&&/웬/.test(opts),
     ['‘왜 그런지(왜인지)’의 줄임말인지, ‘어찌 된·어떠한’이라는 뜻으로 뒷말을 꾸미는지 살펴보세요.','바로 뒤에 ‘지’가 와서 ‘왜인지’로 바꿀 수 있는지 확인해 보세요.']],
    [()=>ch.some(c=>/^(?:데|대)$/.test(c))||/남에게 들은 말|직접 겪은/.test(rawE),
     ['남에게 들은 말을 전하는 상황인지, 내가 직접 보고 겪은 일을 떠올리는 상황인지 살펴보세요.','‘~다고 해’로 바꿀 수 있는지, ‘~더라’로 바꿀 수 있는지 견주어 보세요.']],
    [()=>ch.some(c=>/^(?:든|던|든지|던지)$/.test(c))||/던지.*든지|든지.*던지|‘-던’.*‘-든’/.test(rawE),
     ['지난 일을 회상하는 뜻인지, 여러 가지 중에서 고르는(선택) 뜻인지 구분해 보세요.','‘~거나’로 바꾸어 말이 되면 선택, 지난 기억을 떠올리는 말이면 회상이에요.']],
    [()=>ch.some(c=>/이$/.test(c))&&ch.some(c=>/히$/.test(c))&&/-하다|‘이’.*‘히’|‘히’.*‘이’|겹친 말/.test(rawE),
     ['‘-하다’가 붙는 말인지, ‘ㅅ’ 받침이나 같은 말이 겹친 낱말인지 살펴보세요.','‘ㅅ’ 받침 뒤와 ‘-하다’가 붙지 않는 겹말 뒤에는 주로 ‘이’, ‘-하다’가 붙는 말은 대체로 ‘히’를 써요.']],
    [()=>(/율/.test(opts)&&/률/.test(opts))||/‘율’.*‘률’/.test(rawE),
     ['바로 앞 글자에 받침이 있는지, 있다면 ‘ㄴ’ 받침인지 먼저 확인해 보세요.','모음이나 ‘ㄴ’ 받침 뒤에는 ‘율’, ‘ㄴ’ 이외의 받침 뒤에는 ‘률’을 써요.']],
    [()=>/사이시옷|사이에\s*‘ㅅ’|‘ㅅ’을\s*받쳐/.test(rawE),
     ['두 낱말이 합쳐질 때 뒷말 첫소리가 된소리로 나거나 ‘ㄴ’ 소리가 덧나는지 살펴보세요.','순우리말이 섞인 합성어인지, 한자어끼리 합쳐진 말(예외 6개 외에는 안 씀)인지 구분해 보세요.']],
    [()=>(/맞히|맞혀/.test(opts)&&/맞추|맞춰|마치|마쳐/.test(opts))||/맞히다.*맞추다|맞추다.*맞히다|마치다.*맞히다/.test(rawE),
     ['정답·과녁에 닿게 하는 뜻인지, 둘 이상을 서로 대어 보거나 일을 끝낸다는 뜻인지 구분해 보세요.','문장에서 ‘적중’, ‘짝지어 대어 봄’, ‘끝냄’ 중 어떤 장면인지 떠올려 보세요.']],
    [()=>(/부치|부쳐/.test(opts)&&/붙이|붙여/.test(opts))||/부치다.*붙이다|붙이다.*부치다/.test(rawE),
     ['편지·물건을 보내거나 전을 굽는 뜻인지, 떨어지지 않게 맞닿게 하는 뜻인지 살펴보세요.','‘떨어지지 않게 찰싹’이라는 뜻이 들어가는지 문장 앞뒤를 읽어 보세요.']],
    [()=>(/가르치|가르쳐/.test(opts)&&/가리키|가리켜/.test(opts))||/가르치다.*가리키다/.test(rawE),
     ['지식이나 방법을 알려 주는 뜻인지, 손가락·바늘로 방향이나 대상을 짚어 보이는 뜻인지 살펴보세요.','문장에서 ‘알려 주다’와 ‘방향을 보이다’ 중 어느 뜻과 맞는지 비교해 보세요.']],
    [()=>(/다르|달라|달랐/.test(opts)&&/틀리|틀려|틀렸/.test(opts))||/다르다.*틀리다/.test(rawE),
     ['서로 같지 않다는 뜻인지, 셈이나 사실이 잘못되어 어긋났다는 뜻인지 구분해 보세요.','생각·취향의 차이인지, 정답이 있는 문제의 오류인지 문장을 다시 읽어 보세요.']],
    [()=>/며칠/.test(opts)&&/몇\s*일/.test(opts),
     ['날짜나 날수를 물을 때 쓰는 표준 표기를 떠올려 보세요.','‘몇’과 ‘일’을 따로 적지 않고 한 낱말로 굳어진 표준 표기를 골라 보세요.']],
    [()=>(/바치|바쳐/.test(opts)&&/받치|받쳐/.test(opts))||/바치다.*받치다/.test(rawE),
     ['윗사람이나 나라를 위해 드린다는 뜻인지, 아래에서 괴거나 대어 준다는 뜻인지 살펴보세요.','물건의 밑을 받쳐 주는 장면인지, 정성이나 물건을 올리는 장면인지 구분해 보세요.']],
    [()=>(/이따가/.test(opts)&&/있다가/.test(opts))||/이따가.*있다가/.test(rawE),
     ['‘조금 지난 뒤에’라는 시간을 나타내는지, ‘어느 곳에 머무르다가’라는 뜻인지 살펴보세요.','‘머물러 있다가’로 바꾸어 보아 말이 되는지 확인해 보세요.']],
    [()=>(/반드시/.test(opts)&&/반듯이/.test(opts))||/반드시.*반듯이/.test(rawE),
     ['‘꼭, 틀림없이’라는 뜻인지, ‘비뚤어지지 않고 바르게’라는 모양을 나타내는지 살펴보세요.','자세·놓인 모양을 말하는지, 약속이나 다짐을 강조하는지 비교해 보세요.']],
    [()=>(/너머/.test(opts)&&/넘어/.test(opts))||/너머.*넘어/.test(rawE),
     ['높은 곳의 저쪽 공간을 가리키는지, 장애물을 건너가는 움직임을 나타내는지 살펴보세요.','문장에서 ‘저쪽 편’인지, ‘넘다’의 움직임인지 구분해 보세요.']],
    [()=>ch.some(c=>/^(?:채|체)$/.test(c))||/‘채’.*‘체’|‘체’.*‘채’|인 척.*상태/.test(rawE),
     ['‘이미 있는 상태 그대로’를 뜻하는지, ‘그럴듯하게 꾸미는 태도(척)’를 뜻하는지 살펴보세요.','‘~한 상태 그대로’와 ‘~하는 척’ 중 어느 쪽이 문장에 어울리는지 비교해 보세요.']],
    [()=>(/어름/.test(opts)&&/얼음/.test(opts))||/어름.*얼음/.test(rawE),
     ['물이 얼어 굳은 것인지, 두 물건이나 시간의 ‘사이·무렵’을 뜻하는지 살펴보세요.','‘얼다’에서 온 낱말인지, ‘언저리·사이’를 가리키는 낱말인지 문장을 읽어 보세요.']],
    [()=>(/거름/.test(opts)&&/걸음/.test(opts))||/거름.*걸음/.test(rawE),
     ['식물이 잘 자라도록 땅에 주는 것인지, 발을 떼어 걷는 동작을 나타내는지 살펴보세요.','‘걷다’의 받침이 살아 있는 낱말인지, 농사·화분에 쓰는 낱말인지 구분해 보세요.']],
    [()=>(/메다|멨|메고|메어/.test(opts)&&/매다|맸|매고|매어/.test(opts))||/‘메다’.*‘매다’/.test(rawE),
     ['어깨에 걸치거나 올려놓는 동작인지, 끈이나 줄을 묶는 동작인지 살펴보세요.','가방·짐을 어깨에 올리는 장면인지, 신발 끈·띠를 묶는 장면인지 구분해 보세요.']],
    [()=>(/건너|건넜/.test(opts)&&/건네|건넸/.test(opts))||/건너다.*건네다/.test(rawE),
     ['길이나 강을 직접 지나가는 뜻인지, 물건이나 인사를 남에게 넘겨주는 뜻인지 살펴보세요.','내가 이동하는지, 무언가를 상대방에게 전해 주는지 문장을 읽어 보세요.']],
    [()=>(/낫|나아|나았/.test(opts)&&/낳|낳아|낳았/.test(opts))||/‘낫다’.*‘낳다’/.test(rawE),
     ['병·상처가 아물거나 더 좋다는 뜻인지, 아이·새끼·알을 세상에 내보낸다는 뜻인지 살펴보세요.','건강 회복이나 비교를 말하는지, 탄생을 말하는지 문맥을 살펴보세요.']],
    [()=>(/썩이/.test(opts)&&/썩히/.test(opts))||/썩이다.*썩히다/.test(rawE),
     ['마음이나 속을 괴롭히는지, 음식·물건·재능을 쓰지 않고 묵혀 두는지 구분해 보세요.','‘속을 썩이다’와 ‘음식·재능을 썩히다’의 쓰임 차이를 떠올려 보세요.']],
    [()=>ch.filter(c=>/느리|늘이|늘리|늘여|늘려|느려/.test(c)).length>=2,
     ['속도가 더딘지, 길이를 길게 빼는지, 수나 양·실력을 더 많게 하는지 구분해 보세요.','문장이 ‘속도’, ‘길이’, ‘수·양’ 중 무엇을 말하는지 찾아보세요.']],
    [()=>/겹받침/.test(rawE),
     ['발음할 때 한 소리만 나거나 뒤로 이어져 들려도, 원래 낱말은 두 자음이 나란히 쓰이는 겹받침이에요.','기본형 낱말의 원래 받침 모양을 떠올리며 보기를 비교해 보세요.']],
    [()=>/구개음/.test(rawE),
     ['‘ㄷ·ㅌ’ 받침이 ‘이’와 만나 [ㅈ·ㅊ] 소리로 들려도, 적을 때는 원래 받침을 살려 써요.','소리 나는 대로 쓰지 말고, 바탕이 되는 낱말의 끝 받침을 떠올려 보세요.']],
    [()=>/비음/.test(rawE),
     ['뒤의 ‘ㄴ·ㅁ’ 소리에 이끌려 앞 받침이 콧소리([ㅇ·ㄴ·ㅁ])로 바뀌어 들리는 경우예요.','소리대로 적지 말고, 각 글자의 본래 받침이 무엇인지 나누어 생각해 보세요.']],
    [()=>/유음/.test(rawE),
     ['‘ㄴ’과 ‘ㄹ’이 만나 둘 다 [ㄹ] 소리로 이어져 들리는 경우예요.','두 글자를 따로 떼어 읽었을 때 원래 어떤 자음이었는지 떠올려 보세요.']],
    [()=>/연음|이어져|모음 앞/.test(rawE),
     ['앞 글자의 받침이 뒤의 모음으로 이어져 소리 나는 경우예요.','소리를 그대로 적지 말고, 낱말의 원래 받침과 어미(조사)를 나누어 적어 보세요.']],
    [()=>/경음|된소리/.test(rawE),
     ['뒤 글자가 된소리(ㄲ·ㄸ·ㅃ·ㅆ·ㅉ)로 세게 들려도, 적을 때는 예사소리로 쓰는 경우가 많아요.','소리만 따라가지 말고 원래 낱말의 표준 표기를 떠올려 보세요.']],
    [()=>/두음/.test(rawE),
     ['낱말의 맨 첫머리에 올 때와 둘째 글자 이하에 올 때 첫소리가 달라지는 규칙을 떠올려 보세요.','한자어 첫머리의 ‘ㄴ·ㄹ’이 어떻게 바뀌어 적히는지 살펴보세요.']],
    [()=>/‘ㅐ’|‘ㅔ’|ㅐ와 ㅔ/.test(rawE),
     ['비슷하게 들리는 모음 ‘ㅐ’와 ‘ㅔ’의 표기를 뜻과 짝지어 구분해 보세요.','문장 속 뜻에 맞는 낱말이 어떤 모음을 쓰는지 차근차근 비교해 보세요.']]
   ];
   for(const [cond,lines] of ruleHints){if(cond())return guardLines(lines);}
   const fallback={
    pick:['빈칸 앞말과 뒷말을 이어서 소리 내어 읽어 보세요.','보기를 하나씩 넣어 뜻과 앞뒤 문맥에 자연스럽게 어울리는지 살펴보세요.'],
    fix:['밑줄 친 낱말을 소리 나는 대로 적은 부분과 본래 표기로 나누어 살펴보세요.','고친 표현이 문장 전체의 뜻과 자연스럽게 이어지는지 비교해 보세요.'],
    dict:['소리와 실제 글자 모양이 꼭 같지는 않아요.','각 보기를 문장에 넣고, 낱말의 기본 형태와 받침 표기를 비교해 보세요.']
   };
   return guardLines(fallback[q.type]);
  }

  return guardLines(['문제를 천천히 다시 읽고 핵심 단서를 찾아보세요.','보기마다 왜 맞거나 아닌지 하나씩 비교해 보세요.']);
 }
 function languageHintLevels(lines){
  if(!Array.isArray(lines)||!lines.length)return null;
  const ts=['생각할 단서','한 번 더','확인하기'];const chunks=lines.length<=2?lines.map(x=>[x]):[[lines[0]],[lines[1]],lines.slice(2)];
  return chunks.filter(x=>x.length).map((ls,i)=>({t:ts[i],lines:ls}));
 }
 function makeLevels(q){
  try{
   if(q.iq&&window.IQ_HINT){const L=window.IQ_HINT(q);return L&&L.length?L.map((ls,i)=>({t:HT[i],lines:ls})):null;}
   if(q.ko)return languageHintLevels(koHintLines(q));
   if(q.en&&window.EN_HINT)return languageHintLevels(window.EN_HINT(q));
   if(q.topId&&typeof TopMath!=='undefined'){const hs=TopMath.hints(q);if(hs)return finishLevels(hs.map(v=>[v]),q,true);}
   {const h=typeof SK_HINT!=='undefined'&&SK_HINT[q.sk],v=typeof h==='function'?h(ptx(q.q)):h;if(v)return finishLevels(v.map(x=>[x]),q,true);} // 유형에 꼭 맞춘 힌트 (modules/skill-hints.js)
   const sk=(typeof SKM!=='undefined'&&SKM[q.sk])||{},nm=sk.n||'';
   // 같은 단원 안에서도 '학생 수 / 빠진 비율 / 가장 큰 항목'처럼 묻는 대상이 다르다.
   // 이 안내에는 학생이 골라야 할 정답 데이터·사후 해설을 넣지 않는다.
   const stem=ptx(q.q);
   const ctx=(...a)=>finishLevels(a.map(x=>[x]),q,true);
   if(/틀린 식|바르게 바꾸지 못한 식/.test(stem))return ctx('보기의 식을 하나씩 직접 계산해 봐요.','계산한 값과 = 뒤의 수가 같으면 맞는 식이에요.','찾는 것은 틀린 식이에요. 맞는 식은 지워 가요.');
   if(q.sk==='24c')return ctx('빵 한 개의 값과 쓸 수 있는 돈을 찾아요.','돈을 한 개의 값으로 나누어 온전히 살 수 있는 개수를 구해요.','한 개 더 사면 가진 돈을 넘는지 확인해요.');
   if(q.sk==='11m'||q.sk==='11l'){
    if(stem.includes('가장'))return ctx('먼저 가장 많은지, 가장 적은지를 확인해요.','그래프 각 부분의 크기나 백분율을 비교해요.','고른 부분의 이름을 읽고, 다른 모든 부분과 비교해 확인해요.');
    if(stem.includes('몇 명'))return ctx('전체 학생 수와 물어본 과목의 백분율을 찾아요.','전체 학생 수에 그 과목의 백분율을 분수로 바꾸어 곱해요.','구한 학생 수는 전체를 넘지 않아야 해요.');
    return ctx('그래프 전체는 100%예요.','알려 준 부분들의 백분율을 더해요.','100%에서 그 합을 빼고, 모든 부분의 합이 100%가 되는지 확인해요.');
   }
   if(q.sk==='10d')return ctx('접어서 포개지는지와 한 점을 중심으로 반 바퀴 돌려 포개지는지를 따로 살펴봐요.','각 보기에서 접기와 돌리기가 되는지 각각 표시해요.',stem.includes('아닌')?'문제에서 하나는 되고 다른 하나는 안 된다고 했어요. 표시가 그 순서와 맞나요?':'두 방법이 모두 되는지 확인해요.');
   if(q.sk==='1y224')return ctx('각 보기의 첫 묶음과 다음 묶음에 점이 몇 개인지 세어요.','첫째→둘째, 둘째→셋째에서 점이 몇 개씩 늘어나는지 비교해요.','처음 개수 조건이 있다면 그것도 맞는지 확인해요.');
   if(q.sk==='12c')return ctx('두 비의 앞 항끼리, 뒤 항끼리 연결해요.','한 비의 두 항에 같은 수를 곱하거나 나누어도 비율은 같아요.','□에 구한 수를 넣어 두 비가 같은지 확인해요.');
   if(q.sk==='21u'||q.sk==='4y210'){
    if(/바르게 읽/.test(stem))return ctx('소수점 앞과 뒤를 나누어 봐요.','소수점은 ‘점’이라고, 뒤의 숫자는 하나씩 읽어요.');
    if(/0\.1이 몇 개/.test(stem))return ctx('1을 0.1 여러 개로 바꾸어 보세요.','소수점 앞의 수에 들어 있는 0.1의 개수에, 소수점 뒤에 있는 0.1의 개수를 더해요.');
    if(/자리 숫자는/.test(stem))return ctx('소수점을 기준으로 물어본 자리를 찾아요.','그 자리에 적혀 있는 숫자 하나를 읽어요. 숫자가 나타내는 값과는 달라요.');
    return ctx('표나 문장에서 자리마다 들어갈 숫자를 따로 확인해요.',semOf(q)<42?'일의 자리는 소수점 바로 앞, 소수 첫째 자리는 소수점 바로 뒤예요.':'일의 자리는 소수점 바로 앞, 그 뒤는 소수 첫째·둘째·셋째 자리 순서예요.','앞뒤 자리를 바꾸거나 빈 자리를 빠뜨리지 않았는지 확인해요.');
   }
   if(q.sk==='7i')return ctx('큰 단위 하나에 작은 단위가 몇 개 들어가는지 확인해요.','그 개수와 큰 단위가 몇 개인지를 이어서 생각해요.');
   if(q.sk==='2r'||q.sk==='2y231'||q.sk==='20m')return ctx('처음부터 같은 순서로 되풀이되는 가장 짧은 묶음을 찾아요.','그 묶음을 차례로 놓고 빈칸이나 물어본 위치까지 짚어 봐요.');
   if(q.sk==='26x')return ctx('축척은 같은 단위로 나타낸 지도 거리와 실제 거리의 비예요.','지도 거리와 축척으로 실제 거리를 먼저 cm로 구해요.','답에서 요구한 단위와 같도록 바꾸어요.');
   if(/^es:6수01-10-0[12]$/.test(q.sk))return ctx('나누어지는 수와 나누는 수를 표시해요.','나눗셈을 분수로 나타낼 때 나누어지는 수는 분자, 나누는 수는 분모가 돼요.','공통으로 나눌 수 있는 수가 있으면 약분해요.');
   if(/^es:6수01-03-0[12]$/.test(q.sk))return ctx('어느 자리까지 나타내는지 확인해요.',stem.includes('버림')?'버림에서는 그 자리 아래의 수를 모두 0으로 바꾸어요.':'그 자리 아래에 0이 아닌 숫자가 한 개라도 있는지 끝까지 확인해요. 있으면 그 자리에 1을 더한 뒤 아래 자리를 0으로 바꾸어요.','처음 수와 크기를 비교해 요구한 방향으로 어림했는지 확인해요.');
   if(/소수/.test(nm)&&/곱셈|×/.test(nm))return ctx('몇 개의 0.1이나 0.01이 모였는지 생각해요.','자연수처럼 곱한 뒤 두 수의 소수 자릿수의 합만큼 소수점을 놓아요.','어림한 곱과 크기를 비교하고 끝자리의 불필요한 0을 지워도 값은 같은지 살펴봐요.');
   if(/소수/.test(nm)&&/나누|나눗셈/.test(nm)&&/이야기로/.test(nm))return ctx('전체 양과 나누는 수를 찾아요.','나누는 수가 소수면 두 수에 같은 수를 곱해 나누는 수를 자연수로 만들어요.','구한 몫에 나누는 수를 곱해 처음 양이 되는지 확인해요.');
   for(const [re,fn] of OV){if(re.test(nm)){const r=fn(q,nm);if(r)return finishLevels(r,q,true);}}
   let Ls=null,mis=null;
   if(q.es||/^es:/.test(String(q.sk))){ // 오답 노트에서 다시 풀 때는 q.es가 없으므로 유형 이름으로도 알아본다
    const code=String(q.sk).replace(/^es:6수01-/,''),s=ptx(String(q.q).replace(/<small>.*?<\/small>/g,''));
    try{Ls=ES[code]?ES[code](s,q):null;}catch(e){Ls=null;}
    try{const mi=q.mis&&(q.ch||[]).map(c=>q.mis[c]).find(id=>id&&typeof ES_MIS!=='undefined'&&ES_MIS[id]);if(mi)mis=`⚠ 조심! 이런 실수가 많아요 → <b>${ES_MIS[mi].l}</b>`;}catch(e){}
   }
   if((!Ls||!Ls.length)&&!q.en&&!q.ko&&!q.iq){
    const topic=nm+' '+stem,g=+String(sk.s||'')[0]||6;
    let approach,verify;
    if(/시각|시계|긴바늘|짧은바늘|시간/.test(topic)){
      approach='시계에서는 시와 분을 따로 보고, 걸린 시간은 시작부터 끝까지 차례로 따라가요.';verify='시각을 묻는지, 걸린 시간을 묻는지 다시 확인해요.';
    }else if(/그래프|조사|자료|표에서|눈금|수직선/.test(topic)){
      approach='이름과 눈금 한 칸 또는 그림 하나가 나타내는 양을 확인해요.';verify='찾은 위치나 항목을 처음 자료에서 다시 짚어 보세요.';
    }else if(/규칙|뛰어 세|배열/.test(topic)){
      approach='바로 이웃한 두 부분을 비교해 달라지거나 되풀이되는 점을 찾아요.';verify='구한 규칙이 다른 두 부분에도 맞는지 확인해요.';
    }else if(/도형|삼각형|사각형|다면체|구의|직선|각도|대칭|모양|원주|부피|넓이|둘레/.test(topic)){
      approach=g<3?'곧은 선과 뾰족한 곳, 둥근 부분을 살펴보며 하나씩 표시해요.':/합동|대칭/.test(topic)?'포개었을 때 서로 겹치는 점, 변, 각끼리 짝 지어 표시해요.':/직육면체|정육면체|각기둥|각뿔|원기둥|원뿔|입체|쌓기나무/.test(topic)?'문제에서 말한 모양을 그리거나 주어진 그림에 아는 길이와 면을 표시해요.':'문제에서 말한 모양을 그리거나 주어진 그림에 아는 길이와 각을 표시해요.';const sem=semOf(q);verify=g<3?'고른 모양이나 센 수가 문제에서 말한 것과 맞는지 다시 확인해요.':g<4?'길이를 묻는지, 개수를 묻는지, 도형의 이름을 묻는지 다시 확인해요.':g<5?'길이, 각의 크기, 개수 중에서 무엇을 묻는지 다시 확인해요.':sem===51?'길이와 넓이 중 무엇을 구했는지 다시 확인해요.':sem===52?'변의 길이, 각의 크기, 개수 중에서 무엇을 묻는지 다시 확인해요.':/부피|겉넓이/.test(topic)?'길이, 넓이, 부피 중 무엇을 구했는지 다시 확인해요.':/넓이|원주/.test(topic)?'길이와 넓이 중 무엇을 구했는지 다시 확인해요.':/각기둥|각뿔|원기둥|원뿔|입체|구의/.test(topic)?'면, 모서리, 꼭짓점 중에서 무엇을 묻는지 다시 확인해요.':'무엇의 개수나 길이를 묻는지 다시 읽어요.';
    }else if(/비율|비례|기준량|몇 배|백분율/.test(topic)){
      approach=g<3?'몇 배는 똑같은 것을 몇 번 모은 거예요. 그림으로 그려 봐요.':'비교하는 양과 기준이 되는 양을 구분해요. 비교하기 전에 단위도 맞춰요.';verify=g<3?'어느 쪽이 몇 배인지 다시 읽어요.':'구한 비율이 두 양의 크기 관계와 맞는지 살펴봐요.';
    }else if(/분수|분모|분자|통분|약분/.test(topic)){
      approach='전체 1을 같은 크기의 조각으로 나누어 봐요. 분모는 나눈 수, 분자는 취한 조각 수예요.';verify='필요하면 그림에 표시해 크기를 비교하고, 문제에서 요구한 분수 모양도 확인해요.';
    }else if(/자리|몇십|소수점/.test(topic)){
      approach=/\d\.\d|소수/.test(topic)?'소수점의 자리를 맞추어 같은 자리끼리 써 봐요.':'일의 자리부터 같은 자리끼리 맞추어 써 봐요.';verify='자리의 숫자와 그 숫자가 나타내는 값은 다를 수 있어요. 무엇을 묻는지 다시 읽어요.';
    }else if(/몇 개|몇 명|몇 장|세기|수 세/.test(topic)&&q.pic){
      approach='세어야 할 것만 하나씩 짚어요. 이미 센 것은 표시해요.';verify='같은 것을 두 번 세거나 빠뜨리지 않았는지 확인해요.';
    }else if(/나눗셈|나누기|÷/.test(topic)){
      approach='전체에서 같은 크기씩 몇 묶음인지, 또는 한 묶음에 얼마씩인지 구분해요.';verify=semOf(q)<32?'몫에 나누는 수를 곱해 처음 수가 되는지 확인해요.':'몫을 구했으면 곱해서 처음 수와 비교해요. 나머지가 있으면 따로 생각해요.';
    }else if(/곱셈|곱하기|×/.test(topic)){
      approach='각 수가 나타내는 양을 확인하고, 계산하기 편하게 한 수를 나누어 곱해 보세요.';verify='나누어 곱한 결과를 모두 더했는지 확인해요.';
    }else if(/덧셈|뺄셈|더하기|빼기|[+−]/.test(topic)){
      approach='전체와 부분이 무엇인지 살펴요. 여러 자리 수라면 같은 자리끼리 맞추어요.';verify='구한 수를 원래 식이나 이야기에 넣어 확인해요.';
    }else if(g<3){approach='보기를 하나씩 넣어 보며 문제에 맞는지 살펴요.';verify='고른 답을 넣어 문제를 처음부터 다시 읽어 봐요.';
    }else{approach='연습장에 주어진 조건을 하나씩 옮기고 보기마다 조건이 맞는지 살펴요.';verify='고른 보기가 모든 조건과 질문에 맞는지 다시 확인해요.';}
    return ctx(typeCue(q),approach,verify);
   }
   if(!Ls||!Ls.length)Ls=q.e?fromE(q):null;
   Ls=(Ls||[]).filter(x=>ptx(x).trim().length>=4);
   {const mg=[];Ls.forEach(x=>{if(mg.length&&ptx(x).replace(/[□\s]/g,'').length<8)mg[mg.length-1]+=' '+x;else mg.push(x);});Ls=mg;}
   // 문제를 그대로 옮겨 쓴 줄은 뒤로, 개념·규칙 줄은 앞으로
   const qw=new Set(ptx(q.q).match(/[가-힣]{2,}/g)||[]);
   const restate=l=>{const w=ptx(l).match(/[가-힣]{2,}/g)||[];return w.length>0&&w.filter(x=>qw.has(x)).length/w.length>.85&&!isCalc(l)&&ptx(l).length<46;};
   Ls=[...Ls.filter(l=>isCon(l)&&!restate(l)),...Ls.filter(l=>!(isCon(l)&&!restate(l)))];
   const M=l=>maskCalc(l,0),V=l=>maskCalc(l,99),k=Ls.length,cue=typeCue(q),tip=checkTip(q);
   let a,b,c;
   if(k===0){a=[cue];b=[`「${nm||'이 문제'}」에서 배운 규칙을 떠올려 연습장에 식을 써 봐요.`];c=[];}
   else if(k===1){a=[cue];b=[M(Ls[0])];c=[];}
   else if(k===2){a=[M(Ls[0])];b=[M(Ls[1])];c=isCalc(Ls[0])?[V(Ls[0])]:[];}
   else{a=[M(Ls[0])];b=Ls.slice(1,k-1).map(M);c=[V(Ls[k-2]),M(Ls[k-1])];const pb=new Set(b.map(ptx));c=c.filter(x=>!pb.has(ptx(x)));}
   c=[...c,tip];if(mis)c.push(mis);
   return finishLevels([a,b,c],q);
  }catch(e){return null;}
 }
 function makeHint(q){
  let lv=makeLevels(q);
  if(!lv||!lv.length){const k=(typeof SKM!=='undefined'&&SKM[q.sk])||{};return[`「${k.n||'이 문제'}」 문제예요.`,'구하려는 것에 밑줄을 긋고, 주어진 수를 연습장에 옮겨 적어 봐요.'];}
  return lv.flatMap(x=>x.lines);
 }
 function hintLines(h){
  return h.levels.slice(0,h.lv).flatMap((L,i)=>L.lines.map((x,j)=>j===0&&h.levels.length>1?`<b>${CIR[i]} ${L.t}</b> ${x}`:x));
 }
 const fm=s=>typeof fmtMath==='function'?fmtMath(s):s;
 const hintCost=h=>h.mode==='def'?'받는 피해 +1':h.mode==='train'?'감점 없음':h.mode==='hack'?'다음 문제 +3초':'내 공격 −1';
 // 힌트는 연습장 종이에 쓰인 글씨처럼 그려요 (아래층 캔버스 → 지우개로 지워지지 않고, 확대·이동에도 같이 움직여요)
 // 처음 디자인 그대로: 노란 메모 바탕 · Noto Sans KR · 굵은 강조 · 세로 분수/대분수 · 도트 아이콘
 const HIMG={};
 function hIcon(ch){
  if(ch in HIMG)return HIMG[ch];
  HIMG[ch]=null;
  try{const u=(typeof PXI!=='undefined'&&PXI.gen)?PXI.gen(ch):null;if(u){const im=new Image();im.onload=()=>{HIMG[ch]=im;drawHint();};im.src=u;}}catch(e){}
  return null;
 }
 const HEMO=/\p{Extended_Pictographic}/u;
 function hTokens(html){
  const out=[];let bold=false,i=0;
  const re=/<span class="mx">(\d+)<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span><\/span>|<span class="fr"><i>([^<]+)<\/i><i>([^<]+)<\/i><\/span>|<(\/?)b>|<[^>]+>|([^<]+)/g;let m;
  const dec=t=>t.replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
  while((m=re.exec(html))){
   if(m[1]!=null)out.push({k:'mx',A:m[1],n:m[2],d:m[3],b:bold});
   else if(m[4]!=null)out.push({k:'fr',n:m[4],d:m[5],b:bold});
   else if(m[7]!=null){for(const ch of dec(m[7]).replace(/️/g,''))out.push(HEMO.test(ch)&&ch.charCodeAt(0)>255?{k:'emo',c:ch}:{k:'t',c:ch,b:bold});}
   else if(m[0].slice(0,2)==='<b')bold=true;else if(m[0]==='</b>')bold=false;
  }
  return out;
 }
 function drawHint(){
  if(!hcv||!cv)return;P.memo=null;
  if(hcv.width!==cv.width||hcv.height!==cv.height){hcv.width=cv.width;hcv.height=cv.height;}
  const g=hcv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,hcv.width,hcv.height);
  const h=P.hint;if(!h||!h.used||!h.lines)return;
  g.setTransform(dpr*V.s,0,0,dpr*V.s,dpr*V.tx,dpr*(V.ty+V.s*(P.hy||0)));
  const FS=15,FF="'Noto Sans KR',sans-serif",PAD=10,BX=6,BY=6,W=Math.max(140,cv.clientWidth-BX*2-PAD*2-4);
  const font=(b,sz)=>`${b?700:500} ${sz}px ${FF}`;
  const tw=(t,b,sz)=>{g.font=font(b,sz||FS);return g.measureText(t).width;};
  // 1) 줄 배치: 띄어 쓴 낱말 단위로 줄을 바꿔요 ('찾아 / 요.'처럼 낱말 가운데에서 끊기지 않게). 한 줄보다 긴 낱말만 글자 사이에서 나눠요
  const rows=[],isSp=t=>t.k==='t'&&t.c===' ';
  h.lines.forEach((l,li)=>{
   let row={x:0,items:[],fr:false,li},word=null;const words=[];rows.push(row);
   const nl=()=>{row={x:0,items:[],fr:false,ind:1,li};rows.push(row);},full=w=>row.items.length&&row.x+w>W-(row.ind?6:0);
   hTokens(fm(l)).forEach(t=>{
    if(t.k==='t')t.w=tw(t.c,t.b);
    else if(t.k==='emo')t.w=FS+3;
    else{const fs=FS*.84;const fw=Math.max(tw(t.n,t.b,fs),tw(t.d,t.b,fs))+8;t.w=fw+(t.k==='mx'?tw(t.A,t.b)+2:0)+4;t.fw=fw;t.fs=fs;}
    if(isSp(t)){words.push([t]);word=null;}else{if(!word)words.push(word=[]);word.push(t);}
   });
   words.forEach(a=>{
    if(isSp(a[0])){if(!row.items.length&&row.ind)return;}
    else if(full(a.reduce((v,t)=>v+t.w,0)))nl();
    a.forEach(t=>{if(!isSp(t)&&full(t.w))nl();t.x=row.x+(row.ind?10:0);row.x+=t.w;row.items.push(t);if(t.k!=='t'&&t.k!=='emo')row.fr=true;});
   });
  });
  const HEAD=30,heads=[];{let n=0;(h.levels||[]).slice(0,h.lv).forEach(L=>{heads.push(n);n+=L.lines.length;});}
  rows.forEach(r=>r.h=r.fr?42:25);
  const hgt=(heads.length?heads:[0]).map((a,i)=>rows.reduce((v,r)=>v+(r.li>=a&&!(r.li>=heads[i+1])?r.h:0),0)); // 단계마다 높이
  const hs=Math.max(0,Math.min(P.hs||0,heads.length-1));if(hs)rows.splice(0,rows.findIndex(r=>r.li>=heads[hs])); // 자리가 좁은 대전에서 접은 앞 힌트 (foldHint)
  let H=HEAD+PAD;rows.forEach(r=>{H+=r.h;});H+=PAD-2;
  {const m={starts:[],rows:[],top:BY+HEAD+PAD-2,last:BY+HEAD+PAD-2,hgt};let pl=-1,k=hs; // 단계마다 첫 줄 높이와 줄마다 글 끝 위치 (종이를 저절로 올릴 때 써요)
   for(const r of rows){if(r.li!==pl){pl=r.li;if(heads[k]===r.li){m.starts.push(m.last);k++;}}m.rows.push({y:m.last,h:r.h,end:BX+PAD+2+(r.ind?10:0)+r.x});m.last+=r.h;}
   if(!m.starts.length)m.starts.push(m.top);P.memo=m;}
  // 2) 메모 바탕
  const bw=W+PAD*2+4;
  g.save();g.fillStyle='rgba(255,250,234,.94)'; /* 종이가 연해도 힌트 글이 또렷하게 읽히게 메모지는 진하게 */g.strokeStyle='#e0b93b';g.lineWidth=2;
  g.beginPath();if(g.roundRect)g.roundRect(BX,BY,bw,H,12);else g.rect(BX,BY,bw,H);g.fill();g.stroke();g.restore();
  // 3) 제목
  g.textBaseline='middle';let hx=BX+PAD,hy=BY+HEAD/2+3;
  const ic=hIcon('💡');if(ic)g.drawImage(ic,hx,hy-9,18,18);hx+=22;
  g.font="700 15px 'Jua',"+FF;g.fillStyle='#7a5a00';g.fillText('힌트',hx,hy);hx+=g.measureText('힌트').width+8;
  const cost=hintCost(h);g.font="700 11px "+FF;const cw=g.measureText(cost).width+12;
  g.fillStyle='#fff';g.beginPath();if(g.roundRect)g.roundRect(hx,hy-9,cw,18,9);else g.rect(hx,hy-9,cw,18);g.fill();
  g.fillStyle='#c2255c';g.fillText(cost,hx+6,hy+.5);
  // 4) 본문
  let y=BY+HEAD+PAD-2;const x0=BX+PAD+2;
  rows.forEach(r=>{
   const cy=y+r.h/2;
   r.items.forEach(t=>{
    const x=x0+t.x;g.fillStyle='#4a3a00';g.textBaseline='middle';
    if(t.k==='t'){g.font=font(t.b,FS);g.fillText(t.c,x,cy+1);}
    else if(t.k==='emo'){const im=hIcon(t.c);if(im)g.drawImage(im,x,cy-9,FS+1,FS+1);}
    else{
     let fx=x;
     if(t.k==='mx'){g.font=font(t.b,FS+2);g.fillText(t.A,fx,cy+1);fx+=tw(t.A,t.b,FS+2)+2;}
     g.font=font(t.b,t.fs);g.textAlign='center';
     g.fillText(t.n,fx+t.fw/2,cy-9);g.fillText(t.d,fx+t.fw/2,cy+10);
     g.fillRect(fx+1,cy-1,t.fw-2,1.8);g.textAlign='left';
    }
   });
   y+=r.h;
  });
  placeNext();
 }
 /* '다음 힌트' 단추 자리. 종이가 문제 위에 겹치는 화면(대전·해킹 배틀·크게 보기)에서는 답을 가리지 않게 힌트 제목 줄 오른쪽에 둬요.
    나머지(훈련·PC 도킹)는 종이 오른쪽 아래 그대로예요 */
 function overQ(){return P.big||P.mode==='top'&&!P._docked;}
 function placeNext(){
  const nb=el&&el.querySelector('[data-next]'),m=P.memo;if(!nb||!m)return;
  const on=overQ(),st=nb.style;
  if(!on){if(nb.classList.contains('onMemo')){nb.classList.remove('onMemo','cover');st.top=st.right=st.bottom='';}return;}
  nb.classList.add('onMemo');nb.classList.remove('cover');
  const s=V.s,cw=cv.clientWidth,y=v=>V.ty+s*((P.hy||0)+v),r=Math.max(14,cw-V.tx-s*(cw-6)+8);let c=y(24);
  if(c<14&&m.rows.length){const l=m.rows[m.rows.length-1];c=y(l.y+l.h/2);if(l.end*s+V.tx>cw-r-nb.offsetWidth-6)nb.classList.add('cover');} // 제목 줄이 안 보이면 마지막 줄 오른쪽 빈자리. 거기도 글이 있으면 접어요 (도구 줄 💡로 열 수 있어요)
  st.top=Math.round(c-15)+'px';st.right=Math.round(r)+'px';st.bottom='auto';
 }
 /* 글꼴은 조각조각 나눠 받아서, 아직 안 온 글자는 다른 글꼴(가는 글씨)로 그려져요 → 다 오면 힌트를 한 번 더 그려요 */
 function hintFonts(){
  const h=P.hint,F=document.fonts;if(!h||!h.used||!h.lines||!F||!F.check)return;
  try{const s=h.lines.join(' '),B=/<b>[\s\S]*?<\/b>/g,bare=x=>x.replace(/<[^>]*>/g,'');
   const need=[["500 15px 'Noto Sans KR'",bare(s.replace(B,''))],["700 15px 'Noto Sans KR'",bare((s.match(B)||[]).join(''))+hintCost(h)]].filter(([f,t])=>!F.check(f,t));
   if(need.length)Promise.all(need.map(([f,t])=>F.load(f,t))).then(()=>{if(P.hint===h){drawHint();if(P.on)followHint();}},()=>{});
  }catch(e){}
 }
 function renderHint(){
  drawHint();hintFonts();const live=P.host&&P.host.querySelector('.koPadHintLive');if(!live)return;
  const h=P.hint,text=h&&h.q&&(h.q.ko||!h.q.en&&!h.q.iq)&&h.used&&Array.isArray(h.lines)?h.lines.map(x=>String(x).replace(/<[^>]*>/g,'')).join(' '):'';
  if(live.textContent!==text)live.textContent=text;
 }
 /* 대전 문제창: 힌트가 문제 글을 덮지 않도록, 힌트를 보여 줄 수 있는 높이(문제 글 바로 위까지)를 재요. 자리가 너무 좁으면 종이 전체를 써요 */
 function hintRoom(){
  const ch=cv.clientHeight,t=!P.big&&P.host&&P.host.querySelector('.qText');if(!t)return ch;
  const c=cv.getBoundingClientRect(),room=(t.getBoundingClientRect().top-c.top)/(c.height/ch||1)-4;return room>=60&&room<ch?room:ch;
 }
 /* 종이가 짧은 화면(휴대폰의 긴 문제·그림 문제)에서는 새로 열린 힌트가 종이 아래에 숨지 않게 종이를 저절로 올려요. 다 보이면 그대로 둬요
    대전 문제창은 종이가 문제 위에 겹쳐 있어서, 힌트만 움직이고(P.hy) 문제나 그림에 표시한 필기는 제자리에 둬요 */
 function followHint(again){
  const h=P.hint;if(!h||!h.used||!P.memo||!P.on||!cv||!el)return;
  const s=V.s,ch=cv.clientHeight,nb=el.querySelector('[data-next]');if(ch<40)return;
  if(P.mode==='top'&&!P._docked)return foldHint(again);
  if(P.hy||P.hs){P.hy=P.hs=0;drawHint();applyView();}
  const m=P.memo,fresh=m.starts[m.starts.length-1],from=m.starts.find(y=>(m.last-y)*s<=ch-8)??fresh,now=V.ty; // 앞 힌트부터 다 들어가면 앞 힌트부터, 아니면 새 힌트를 맨 위에
  let ty=again?0:now;if(m.last*s+ty>ch-4||fresh*s+ty<4)ty=m.last*s<=ch-4?0:5-from*s;
  if(nb&&!overQ()){nb.classList.remove('cover');
   if(!nb.hidden){const bx=cv.clientWidth-nb.offsetWidth-14,over=v=>m.rows.some(r=>r.y*s+v<ch-8&&(r.y+r.h)*s+v>ch-48&&r.end*s+V.tx>bx); // '다음 힌트' 단추가 글을 덮는지
    if(over(ty)){const up=ch-50-m.last*s;if(up+from*s>=4)ty=up;else nb.classList.add('cover');}}} // 자리가 없으면 종이 위 단추는 접어요 (문제 위의 '다음 힌트' 단추로 열 수 있어요)
  if(Math.abs(ty-now)<1)return;
  setView(s,V.tx,ty);P.autoTy=V.ty;
 }
 /* 대전 문제창: 다음 힌트가 남아 있으면 단추가 있는 제목 줄이 꼭 보이게, 자리가 모자라면 이미 읽은 앞 힌트부터 접어요(P.hs). 마지막 힌트는 단추가 없으니 제목 줄보다 앞 힌트를 하나라도 더 보여 줘요 */
 function foldHint(again){
  const h=P.hint,m=P.memo,s=V.s,ch=hintRoom(),more=!!(h.levels&&h.lv<h.levels.length),now=V.ty+s*(P.hy||0),n=m.hgt.length;
  if(!again&&m.last*s+now<=ch-4&&(more?24*s+now>=14:m.starts[m.starts.length-1]*s+now>=4))return;
  const sum=j=>m.hgt.slice(j).reduce((a,b)=>a+b,0)*s,lim=more?ch-4-m.top*s:ch-8;
  let j=0;while(j<n-1&&sum(j)>lim)j++;
  const miss=m.top*s+sum(j)-(ch-4); // 제목 줄까지 넣으면 모자라는 높이. 조금(9px) 모자라면 그만큼만 올려요
  P.hs=j;P.hy=((miss<=0?0:miss<=9?-miss:5-m.top*s)-V.ty)/s;drawHint();applyView();
 }
 // 힌트 버튼: 누르면 주의 팝업 → 확인하면 연습장을 열고 힌트를 바로 보여 줘요
 function doHint(){
  const h=P.hint;if(!h||h.used)return;
  clearTimeout(h.t);h.used=true;h.armed=false;if(tipOff)tipOff();
  h.levels=makeLevels(h.q)||[{t:'힌트',lines:makeHint(h.q)}];h.lv=1;h.nextAt=Date.now()+5000;h.lines=hintLines(h);
  try{h.cb&&h.cb();}catch(e){}
  try{sfx('tap');}catch(e){}
  renderHint();sync();followHint();
 }
 // 다음 단계 힌트: 감점은 그대로, 다만 먼저 직접 써 보도록 5초 뒤에 열려요
 function nextHint(){
  const h=P.hint;if(!h||!h.used||!h.levels||h.lv>=h.levels.length)return;
  const wait=Math.ceil((h.nextAt-Date.now())/1000);
  if(wait>0){try{toast(`✏️ 먼저 연습장에 직접 써 보세요! ${wait}초 뒤에 다음 힌트가 열려요`);}catch(e){}return;}
  h.lv++;h.nextAt=Date.now()+5000;h.lines=hintLines(h);
  try{sfx('tap');}catch(e){}
  renderHint();sync();followHint();
 }
 async function askHint(){
  const h=P.hint;if(!h||hbusy)return;
  const st=(h.q.iq&&!h.q.en&&!h.q.ko&&typeof stepSol==='function'&&typeof showStepSol==='function')?stepSol(h.q):null;
  if(h.used){
   if(st&&h.stepSol){hbusy=true;try{await showStepSol(h.q,st);}finally{hbusy=false;}return;}
   nextHint();return;
  }
  hbusy=true;
  let ok=false;
  try{
   const warn=h.mode==='train'?(!h.q.en&&!h.q.ko&&!h.q.iq?'(연습이라 감점은 없어요. 단서를 보고 직접 풀어 보세요.)':'(연습이라 감점은 없어요. 빈칸 풀이로 배운 뒤 다음엔 스스로 풀어 봐요!)'):h.mode==='def'?'(주의! 힌트를 보면 받는 피해가 1 늘어납니다.)':h.mode==='hack'?'(주의! 힌트를 보면 정답 뒤 다음 문제가 3초 늦게 나와요.)':'(주의! 힌트를 보면 데미지가 1 줄어듭니다.)';
   const sub=st?'단계별 빈칸을 채우며 풀이 방법을 확인할 수 있어요.':(h.q.en||h.q.ko)?'정답을 먼저 보여 주지 않고 스스로 찾을 단서가 단계별로 열려요. 한 번 열면 감점은 그대로예요.':'힌트는 최대 3단계로 천천히 열려요. 한 번 열면 단계를 더 열어도 감점은 그대로예요.';
   ok=await confirmBox(`💡 힌트를 볼까요?<br><b style="color:#c2255c;font-size:.92em">${warn}</b><br><span style="font-size:.8em;color:#6b4e12">${sub}</span>`,'확인','취소');
  }catch(e){ok=false;}
  hbusy=false;
  if(!ok||P.hint!==h||h.used)return;
  if(st){
   h.used=true;h.armed=false;h.stepSol=true;
   try{h.cb&&h.cb();}catch(e){}
   try{sfx('tap');}catch(e){}
   sync();
   hbusy=true;
   try{await showStepSol(h.q,st);}finally{hbusy=false;}
   return;
  }
  if(!P.on){P.want=true;show();}
  doHint();
 }
 const SVGBTN=ic('pen');
 window.PADX={
  suspendForModal(){if(P.on&&!P._susp){P._susp=true;hide();}},
  resumeAfterModal(){if(!P._susp)return;P._susp=false;if(P.host&&P.host.isConnected&&P.host.querySelector('.qCard'))show();},
  start(host,q,o){
   if(P.hint)clearTimeout(P.hint.t);P.hint=null;hbtn=null;
   if(!host)return; // 영어·국어·IQ 등 모든 문제에서 연습장을 쓸 수 있어요 (힌트는 수학 문제만)
   if(o&&o.mode&&q&&q.sk&&(!q.iq||window.IQ_HINT)&&(!q.en||window.EN_HINT))P.hint={mode:o.mode==='def'?'def':o.mode==='train'?'train':o.mode==='hack'?'hack':'atk',q,cb:o.onUse,used:false,armed:false,min:false,lines:null,t:0}; // 힌트: 수학 문제의 공격·방어 전투 문제에서만
   if(q&&(q.ko||!q.en&&!q.iq)&&P.hint&&!host.querySelector('.koPadHintLive')){
    const live=document.createElement('div');live.className='koPadHintLive';live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';host.appendChild(live);
   }
   P.math=!!(q&&!q.ko&&!q.en&&!q.iq);
   P.host=host;P.mode=host.id==='bqHost'||host.id==='hbP'?'top':'bottom';P._anchLast=null;
   P.strokes=[];P.undone=null;P.cur=null;P.pid=null;
   if(ctx&&cv){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);}
   V.s=1;V.tx=0;V.ty=0;P.hy=P.hs=0;gest=null;glock=false;touches.clear();if(paper)applyView();
   const card=host.querySelector('.qCard');
   if(card){
    card.classList.add('hasPad');
    btn=document.createElement('button');btn.type='button';btn.className='padBtn';btn.innerHTML=SVGBTN+'연습장';
    btn.onclick=e=>{e.stopPropagation();toggle();};
    const wrap=document.createElement('div');wrap.className='padBtns';
    if(P.hint){card.classList.add('hasHint');hbtn=document.createElement('button');hbtn.type='button';hbtn.className='hintBtn';hbtn.innerHTML='💡 힌트';hbtn.onclick=e=>{e.stopPropagation();askHint();};wrap.appendChild(hbtn);}
    wrap.appendChild(btn);card.insertBefore(wrap,card.firstChild);
   }
   if(aftMo){aftMo.disconnect();const a=(qFrame()||isGate())&&host.querySelector('.qAfter');if(a)aftMo.observe(a,{childList:true});host.querySelectorAll('.choices,.mathTypeBox,.koDictBox').forEach(x=>aftMo.observe(x,{attributes:true,attributeFilter:['hidden','style']}));}
   try{if(P.applyAlpha)P.applyAlpha();}catch(e){}
   P.want=false;hide(true);   // 새 문제: 지난번에 켜 두었으면 켜진 채로, 아니면 닫힌 채로 시작해요
   if(keptOn()){P.want=true;show();}else moveQ(qFrame());
   renderHint();sync();
   if(btn)btn.classList.toggle('on',P.on);
  },
  end(host){
   if(P.host!==host)return;
   hide(true);P._susp=false;P.host=null;btn=null;hbtn=null;setTimeout(()=>{if(movedQ&&!movedQ.isConnected)moveQ();},60);
   if(P.hint)clearTimeout(P.hint.t);P.hint=null;renderHint();sync();
  },
  closeAll(){ // 미니게임 시작·오락실 복귀·게이트 그만두기: 어떤 문제(host)와도 무관하게 연습장을 완전히 닫아요 (모달 뒤에서 다시 살아나지 않게 _susp도 지워요)
   P._susp=false;P.want=false;hide(true);moveQ();P.host=null;btn=null;hbtn=null;
   if(P.hint)clearTimeout(P.hint.t);P.hint=null;renderHint();sync();
  },
  hintFor:makeHint,
  levelsFor:makeLevels
 };
})();
