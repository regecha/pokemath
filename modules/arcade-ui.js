/* ===== 오락실 미니게임 화면 틀 =====
   위쪽 정보 줄 · 알림 글씨 · 시작 창 · 결과 창 · 아이템 단추를 보여 줘요.
   게임 규칙은 모두 town-mode.js에 있고, 여기서는 받은 값을 보여 주기만 해요.
   홈 화면과 같은 재료만 써요: 크림색 카드 · 7px 모서리 · Jua 글꼴 · I() 도트 아이콘 · .btn 단추 */
(function(){
const CSS=`
#arcUi{position:absolute;inset:0;z-index:29;pointer-events:none;font-family:'Jua','Noto Sans KR',sans-serif;color:#453a2a;overflow:hidden;-webkit-user-select:none;user-select:none}
#arcUi .ic{width:1em;height:1em;flex:none;image-rendering:pixelated;vertical-align:-.12em}
/* 위쪽 한 줄: 점수 · 시간(또는 게임 정보) — 오른쪽 끝은 일시정지·나가기 단추 자리예요 */
.auBar{position:absolute;left:8px;right:110px;top:6px;height:44px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:0 10px 2px;border-radius:7px;border:1.5px solid #c59b50;background:linear-gradient(180deg,#fdfbf6,#f4eddd);box-shadow:inset 0 0 0 1.5px #fffdf8,0 3px 0 #b98d43,0 5px 10px rgba(20,12,4,.22);visibility:hidden}
.auBar.on{visibility:visible}
.auSc{display:flex;align-items:center;gap:5px;flex:none;font-size:23px;line-height:1;min-width:58px}
.auSc .ic{font-size:21px}
.auSc b{font-weight:400;display:inline-block;transform-origin:0 50%}
.auX{flex:none;font-size:14px;line-height:20px;padding:0 6px;border-radius:5px;background:#ffd77a;border:1px solid #d39a2c;color:#7a4300;margin-left:-2px}
.auT{flex:1 1 auto;min-width:30px;height:12px;border-radius:5px;background:#e3d9c0;border:1px solid #bfa66f;overflow:hidden;box-sizing:border-box}
.auT i{display:block;height:100%;width:100%;transform-origin:0 50%;background:linear-gradient(180deg,#7ed39a,#46ab6e);will-change:transform}
.auBar.t10 .auT i{background:linear-gradient(180deg,#ffc266,#ea922a)}
.auBar.t5 .auT i{background:linear-gradient(180deg,#ff9a92,#d94b45)}
.auS{flex:none;min-width:26px;text-align:right;font-size:19px;line-height:1}
.auBar.t5 .auS{color:#c2362f}
.auIn{flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:flex-end;gap:7px;font-size:16px;line-height:1;white-space:nowrap;color:#6a532c}
.auIn .ic{font-size:18px}
.auIn .off{opacity:.24;filter:grayscale(1)}
.auTk{position:absolute;right:46px;top:50%;margin-top:-12px;padding:0 7px;border-radius:5px;background:#3c9a60;color:#fff;font-style:normal;font-size:14px;line-height:22px;white-space:nowrap}
.auTk.bad{background:#c8453e}
/* 둘째 줄: 왼쪽 연속 · 가운데 알림 · 오른쪽 상태표 */
.auSub{position:absolute;left:8px;right:8px;top:54px;height:24px;display:flex;align-items:center;gap:6px}
.auSub>div{flex:none;display:flex;gap:5px;align-items:center}
.auTag{display:flex;align-items:center;gap:4px;height:22px;padding:0 7px;border-radius:6px;border:1px solid #c9b27a;background:rgba(253,250,243,.95);font-size:13.5px;line-height:1;white-space:nowrap;color:#5a4320;box-shadow:0 1.5px 0 rgba(90,60,10,.32)}
.auTag .ic,.auTag img{width:15px;height:15px;object-fit:contain;image-rendering:pixelated}
.auTag.hot{background:#ffe6ad;border-color:#d9a13c;color:#8a4300}
.auTag.vs{background:#e7ecff;border-color:#8d9bd8;color:#29306b}
.auSub>.auN{flex:1 1 0;min-width:0;justify-content:center;font-size:18px;line-height:24px;white-space:nowrap;color:#fff}
.auN span,.auBig b,.auBig i{text-shadow:-2px 0 #4a3517,2px 0 #4a3517,0 -2px #4a3517,0 2px #4a3517,-1.5px -1.5px #4a3517,1.5px -1.5px #4a3517,-1.5px 1.5px #4a3517,1.5px 1.5px #4a3517,0 3px #4a3517}
.auN span{display:inline-block;opacity:0}
/* 가운데 큰 글씨 (3·2·1, 시간 끝) */
.auBig{position:absolute;left:0;right:0;top:36%;display:none;flex-direction:column;align-items:center;gap:8px;text-align:center}
.auBig.on{display:flex}
.auBig b{font-weight:400;font-size:64px;line-height:1;color:#ffd95a}
.auBig i{font-style:normal;font-size:18px;color:#fff}
/* 시작 · 결과 창 */
.auWrap{position:absolute;inset:56px 0 0;display:none;align-items:center;justify-content:center;padding:8px 14px 14px;box-sizing:border-box}
.auWrap.on{display:flex}
.auCard{width:min(318px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:16px 16px 15px;border-radius:7px;border:1.5px solid #c59b50;background:#fbf6ee;box-shadow:inset 0 0 0 2px #f8f7ef,inset 0 -4px 0 rgba(217,154,43,.16),0 3px 0 #dbb878,0 12px 26px rgba(12,8,30,.42);text-align:center;pointer-events:auto;animation:auIn .22s cubic-bezier(.2,1.3,.4,1)}
@keyframes auIn{from{transform:translateY(14px);opacity:0}}
.auHd{display:flex;align-items:center;justify-content:center;gap:9px;font-size:24px;line-height:1.15;color:#3d2e1a}
.auHd img{width:32px;height:32px;object-fit:contain;image-rendering:pixelated;flex:none}
.auLn{height:1px;background:#e2d3ad;margin:11px 0 10px}
.auTx{font-family:'Noto Sans KR',sans-serif;font-size:15px;line-height:1.62;font-weight:500;color:#5a4a33;word-break:keep-all}
.auTx p{margin:0}
.auBest{margin-top:8px;font-size:14px;color:#8c7550}
.auBest .ic{font-size:16px;margin-right:4px}
#arcUi .btn{border-radius:7px!important;clip-path:none!important;pointer-events:auto;touch-action:manipulation}
.auBt{display:flex;gap:8px;margin-top:14px}
.auBt .btn{flex:1 1 0;min-width:0;min-height:48px;font-size:18px;padding:8px 6px;white-space:nowrap}
.auBt .btn.s{flex:0 0 36%}
.auSeg{display:flex;gap:7px;margin:0 0 9px}
.auSeg button{flex:1;height:38px;border-radius:7px;font:400 16px/1 'Jua','Noto Sans KR',sans-serif;border:1.2px solid #cebfa2;background:#fefdfc;color:#453a2a;box-shadow:inset 0 2px 0 #fff,inset 0 -3px 0 rgba(190,150,70,.14);cursor:pointer;pointer-events:auto;touch-action:manipulation}
.auSeg button.on{background:#3a4691;border-color:#262d66;color:#fff;box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -3px 0 rgba(0,0,0,.16)}
.auScB{font-size:52px;line-height:1.05;color:#3d2e1a;margin-top:2px}
.auSt{display:flex;justify-content:center;gap:8px;margin:7px 0 9px}
.auSt img{width:34px;height:34px;image-rendering:pixelated}
.auSt img.p{animation:auPop .34s cubic-bezier(.2,1.8,.4,1) both}
@keyframes auPop{from{transform:scale(.2);opacity:0}}
.auNew{display:inline-block;font-size:15px;line-height:24px;padding:0 12px;border-radius:6px;background:#ffd77a;border:1px solid #d39a2c;color:#7a4300;margin-bottom:5px}
.auRk{font-size:15px;line-height:1.5;color:#6a532c}
.auRk.top{color:#b45309}
.auVs{margin-top:9px;padding:8px 6px;border-radius:7px;background:#f1ead9;border:1px solid #dccca6;font-size:15px;line-height:1.5;color:#5a4320}
.auVs b{display:block;font-weight:400;font-size:19px;color:#3d2e1a}
.auVs small{font-size:13px;color:#8c7550}
/* 문제를 풀면 쓰는 아이템 단추 */
.auItem{position:absolute;display:none;align-items:center;gap:8px;height:50px;box-sizing:border-box;padding:0 12px 3px 9px;border:1.5px solid #9a6410;border-radius:7px;background:linear-gradient(180deg,#ffe089,#f3b83a);box-shadow:inset 0 2px 0 rgba(255,255,255,.65),0 3px 0 #9a6410,0 6px 14px rgba(20,12,4,.28);font:400 16px/1.1 'Jua','Noto Sans KR',sans-serif;color:#5a3b00;text-align:left;cursor:pointer;pointer-events:auto;touch-action:manipulation}
.auItem.on{display:flex;animation:auIt .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes auIt{from{transform:scale(.6);opacity:0}}
.auItem img{width:28px;height:28px;object-fit:contain;image-rendering:pixelated}
.auItem small{display:block;font:500 11.5px/1.25 'Noto Sans KR',sans-serif;color:#7a5410}
.auItem:active{transform:translateY(2px)}
/* 일시정지·나가기 단추와 일시정지 창도 같은 카드로 */
.townBox.gmOn .tDock{top:6px!important;right:8px!important}
.townBox.gmOn .tDockBar{width:auto;padding:0;gap:6px;border:0;border-radius:0;background:none;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}
.townBox.gmOn .tDockBar .tBtn{width:44px;min-width:44px!important;height:44px!important;box-sizing:border-box;flex:none;gap:2px;padding:4px 0 5px!important;border-radius:7px;border:1.5px solid #c59b50;background:linear-gradient(180deg,#fdfbf6,#f4eddd);box-shadow:inset 0 0 0 1.5px #fffdf8,0 3px 0 #b98d43,0 5px 10px rgba(20,12,4,.22);color:#5a4320}
.townBox.gmOn .tDockBar .tBtn svg{width:18px;height:18px;stroke:#6b4a17;stroke-width:2.1}
.townBox.gmOn .tDockBar .tBtn .tl{font:400 11px/1 'Jua','Noto Sans KR',sans-serif}
.townBox.gmOn #townPauseOv{background:rgba(24,16,8,.5);backdrop-filter:none;-webkit-backdrop-filter:none}
.townBox.gmOn .tPauseCard{width:min(300px,90%);border-radius:7px;border:1.5px solid #c59b50;background:#fbf6ee;box-shadow:inset 0 0 0 2px #f8f7ef,0 3px 0 #dbb878,0 12px 26px rgba(12,8,30,.42);color:#453a2a}
.townBox.gmOn .tPauseBadge{padding:0;border:0;background:none;color:#8c7550;font-size:14px;margin-bottom:3px}
.townBox.gmOn .tPauseTitle{font-size:24px;color:#3d2e1a}
.townBox.gmOn .tPauseMeta{font-size:15px;color:#6a532c;gap:6px}
.townBox.gmOn .tPauseMeta span{padding:3px 9px;border-radius:6px;background:#f1ead9;border:1px solid #dccca6}
.townBox.gmOn .tPauseBtn{height:48px;border-radius:7px;font-size:18px;font-weight:400}
.townBox.gmOn .tPauseBtn.pri{background:linear-gradient(180deg,#ffd45a,#e8a21c);color:#5a3b00;border:1.5px solid #9a6410;box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 3px 0 #9a6410}
.townBox.gmOn .tPauseBtn.sec{background:linear-gradient(180deg,#fefdfc,#e3ddc9);color:#554632;border:1.5px solid #b8a47c;box-shadow:inset 0 2px 0 #fff,0 3px 0 #b8a47c}
.townBox.gmOn .tPauseHint{color:#8c7550}
.townBox.gmOn #townPauseCd{background:rgba(24,16,8,.34)}
.townBox.gmOn .tPauseCdNum{text-shadow:-3px 0 #4a3517,3px 0 #4a3517,0 -3px #4a3517,0 3px #4a3517,-2px -2px #4a3517,2px -2px #4a3517,-2px 2px #4a3517,2px 2px #4a3517,0 5px #4a3517}
.townBox.gmOn .tPauseCdSub{background:#fbf6ee;border:1px solid #c9b27a;border-radius:6px;color:#5a4320}
@media (min-width:721px){
 .auBar{left:50%;right:auto;width:min(600px,calc(100% - 240px));margin-left:max(-300px,calc(120px - 50%));padding:0 14px 2px;gap:12px}
 .auSub{left:50%;right:auto;width:min(600px,calc(100% - 240px));margin-left:max(-300px,calc(120px - 50%))}
 .auTag{font-size:14.5px}.auSub>.auN{font-size:20px}
 .auCard{width:352px;padding:20px 20px 19px}
 .auHd{font-size:27px}.auTx{font-size:16px}.auScB{font-size:60px}.auSt img{width:40px;height:40px}
}
/* 교실 TV·큰 컴퓨터 화면: 멀리서도 보이게 전체를 키워요 */
@media (min-width:1400px) and (min-height:800px){#arcUi,.townBox.gmOn .tDock,.townBox.gmOn .tPauseCard,.townBox.gmOn #townClawPanel{zoom:1.35}}
/* 옆으로 눕힌 휴대폰: 한 줄에 모두 놓아요 */
@media (max-height:480px) and (min-width:560px){
 .auBar{left:8px;margin:0;width:min(340px,48%);height:40px;top:5px}
 .auSub{left:calc(min(340px,48%) + 18px);right:112px;width:auto;margin:0;top:13px}
 .townBox.gmOn .tDockBar .tBtn{height:40px!important}
 .auWrap{inset:0 0 0}
 .auCard{width:330px;padding:12px 16px}
 .auLn{margin:7px 0 6px}.auScB{font-size:40px}.auSt{margin:3px 0 5px}.auSt img{width:28px;height:28px}
 .auBt{margin-top:9px}.auBt .btn{min-height:42px}
}
@media (prefers-reduced-motion:reduce){.auCard,.auSt img.p,.auItem.on{animation:none}}
`;
let R=null,CB={},L={};
const el=(c,h)=>{const d=document.createElement('div');d.className=c;if(h)d.innerHTML=h;return d;};
const ic=n=>{try{return I(n);}catch(e){return'';}};
/* 상태표 하나: {i:아이콘 이름 또는 그림 주소, t:글, c:'hot'|'vs'|''} */
const tag=o=>'<span class="auTag'+(o.c?' '+o.c:'')+'">'+(o.i?(o.i.slice(0,5)==='data:'?'<img src="'+o.i+'" alt="">':ic(o.i)):'')+(o.t||'')+'</span>';
const pop=(e,k,d)=>{try{e.animate(k,d);}catch(x){}};
function mount(stage,cb){unmount();CB=cb||{};L={};
 if(!document.getElementById('arcui-css')){const s=document.createElement('style');s.id='arcui-css';s.textContent=CSS;document.head.appendChild(s);}
 const w=el('','<div class=auBar><span class=auSc>'+ic('coin')+'<b>0</b></span><span class=auX hidden></span><span class=auT><i></i></span><span class=auS></span><span class=auIn hidden></span></div>'
  +'<div class=auSub><div class=auL></div><div class=auN></div><div class=auR></div></div><div class=auBig><b></b><i></i></div><div class=auWrap></div><button type=button class=auItem tabindex=-1></button>');
 w.id='arcUi';stage.appendChild(w);const q=s=>w.querySelector(s);
 R={w,bar:q('.auBar'),sc:q('.auSc b'),x:q('.auX'),t:q('.auT'),ti:q('.auT i'),s:q('.auS'),inf:q('.auIn'),l:q('.auL'),n:q('.auN'),r:q('.auR'),big:q('.auBig'),wrap:q('.auWrap'),item:q('.auItem')};
 const act=ev=>{const b=ev.target.closest&&ev.target.closest('[data-u]');if(!b)return;ev.preventDefault();ev.stopPropagation();const f=CB[b.dataset.u];if(f)f(b.dataset.v);};
 w.addEventListener('click',act);
 w.addEventListener('pointerdown',ev=>{if(ev.target.closest&&ev.target.closest('.auCard,.auItem'))ev.stopPropagation();}); // 창 안을 누른 것이 게임으로 새지 않게
 return w;}
function unmount(){if(R&&R.w.parentNode)R.w.parentNode.removeChild(R.w);R=null;L={};}
/* 위쪽 줄이 차지하는 높이(px): 게임판은 이 아래부터 그려요 */
function top(){return matchMedia('(max-height:480px) and (min-width:560px)').matches?52:matchMedia('(min-width:1400px) and (min-height:800px)').matches?108:80;}
const set=(k,v,f)=>{if(L[k]!==v){L[k]=v;f(v);return true;}return false;};
/* o={on,score,mul,left,lim,info:html|null,left tags:l[],right tags:r[]} */
function hud(o){if(!R)return;
 set('on',!!o.on,v=>{R.bar.classList.toggle('on',v);if(!v){R.l.innerHTML=R.r.innerHTML='';L.l=L.r='';}});
 if(!o.on)return;
 const p=L.sc;if(set('sc',o.score|0,v=>{R.sc.textContent=v;})&&p!==undefined&&(o.score|0)>p)pop(R.sc,[{transform:'scale(1.22)'},{transform:'scale(1)'}],170);
 set('mul',o.mul>1?'×'+o.mul:'',v=>{R.x.hidden=!v;R.x.textContent=v;});
 const tm=o.lim>0;
 set('tm',tm,v=>{R.t.style.display=R.s.style.display=v?'':'none';});
 if(tm){const f=Math.max(0,Math.min(1,o.left/o.lim));set('f',Math.round(f*400)/400,v=>{R.ti.style.transform='scaleX('+v+')';});set('sec',Math.ceil(o.left/1000),v=>{R.s.textContent=v;});set('tc',o.left<=5000?2:o.left<=10000?1:0,v=>{R.bar.classList.toggle('t5',v===2);R.bar.classList.toggle('t10',v===1);});}
 set('inf',o.info||'',v=>{R.inf.hidden=!v;R.inf.innerHTML=v;});
 set('l',(o.l||[]).map(tag).join(''),v=>{R.l.innerHTML=v;});
 set('r',(o.r||[]).map(tag).join(''),v=>{R.r.innerHTML=v;});}
/* 위쪽 가운데에 잠깐 뜨는 알림 한 줄 (새 알림이 오면 바로 바뀌어요) */
function note(t,c){if(!R||!t)return;const s=document.createElement('span');s.textContent=t;s.style.color=c||'#fff';R.n.textContent='';R.n.appendChild(s);
 const w=R.n.clientWidth,z=s.offsetWidth,k=z>w&&w>0?Math.max(.62,w/z):1;
 try{s.animate([{opacity:0,transform:'translateY(6px) scale('+k*.8+')'},{opacity:1,transform:'scale('+k*1.06+')',offset:.12},{opacity:1,transform:'scale('+k+')',offset:.2},{opacity:1,transform:'scale('+k+')',offset:.8},{opacity:0,transform:'translateY(-5px) scale('+k+')'}],{duration:1300,easing:'ease-out'});}catch(e){s.style.opacity=1;setTimeout(()=>{if(s.parentNode)s.remove();},1200);}}
/* 시간이 늘거나 줄었을 때: 시간 막대 끝에 잠깐 (+2초 / −1.5초) */
function tick(t,good){if(!R)return;const e=document.createElement('i');e.className='auTk'+(good?'':' bad');e.textContent=t;R.bar.appendChild(e);const end=()=>e.remove();try{e.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none',offset:.15},{opacity:1,transform:'none',offset:.75},{opacity:0,transform:'translateY(-5px)'}],{duration:1000}).onfinish=end;}catch(x){setTimeout(end,900);}}
function big(t,sub){if(!R)return;set('big',(t||'')+'|'+(sub||''),()=>{R.big.classList.toggle('on',!!t);const b=R.big.firstChild,i=R.big.lastChild;b.textContent=t||'';i.textContent=sub||'';if(t)pop(b,[{transform:'scale(1.5)',opacity:.2},{transform:'scale(1)',opacity:1}],{duration:220,easing:'ease-out'});});}
function show(k,h){if(!R)return false;if(L.pn===k)return false;L.pn=k;R.wrap.innerHTML=h;R.wrap.classList.toggle('on',!!h);return true;}
function close(){show('','');}
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 시작 창: {k,name,img,lines[],best,seg:{on,opts[]}|null,key} */
function ready(o){show('r|'+o.k+'|'+(o.seg?o.seg.on:'')+'|'+o.lines.join('|'),'<div class=auCard><div class=auHd>'+(o.img?'<img src="'+o.img+'" alt="">':'')+E(o.name)+'</div><div class=auLn></div>'
 +(o.seg?'<div class=auSeg>'+o.seg.opts.map((t,i)=>'<button type=button tabindex=-1 data-u=seg data-v='+i+(o.seg.on===i?' class=on':'')+'>'+E(t)+'</button>').join('')+'</div>':'')
 +'<div class=auTx>'+o.lines.map(t=>'<p>'+E(t)+'</p>').join('')+'</div>'+(o.best>0?'<div class=auBest>'+ic('crown')+'내 최고 '+o.best+'점</div>':'')
 +'<div class=auBt><button type=button tabindex=-1 class="btn gold" data-u=start>시작하기</button></div></div>');}
/* 결과 창: {id,title,score,stars,isNew,sum,rank:[글,top],vs:[l1,l2,l3]|null,on,off,again} — 순위·대결 줄은 값이 오면 그 줄만 바꿔요 */
function over(o){
 if(show('o|'+o.id,'<div class=auCard><div class=auHd>'+E(o.title)+'</div><div class=auScB>'+(o.score|0)+'</div><div class=auSt>'
  +[0,1,2].map(i=>'<img alt="" src="'+(i<o.stars?o.sOn:o.sOff)+'"'+(i<o.stars?' class=p style="animation-delay:'+(.25+i*.28)+'s"':'')+'>').join('')+'</div>'
  +(o.isNew?'<div class=auNew>신기록!</div>':'')+(o.sum?'<div class=auRk>'+E(o.sum)+'</div>':'')+'<div class="auRk auRkL"></div><div class=auVs hidden></div>'
  +'<div class=auBt><button type=button tabindex=-1 class="btn ghost s" data-u=rank>순위표</button><button type=button tabindex=-1 class="btn gold" data-u=again>'+E(o.again)+'</button></div></div>')){L.rk=L.vs=undefined;}
 if(!R)return;const rk=o.rank||['',false],v=o.vs;
 set('rk',rk.join('|'),()=>{const e=R.wrap.querySelector('.auRkL');if(e){e.textContent=rk[0];e.classList.toggle('top',!!rk[1]);}});
 set('vs',v?v.join('|'):'',()=>{const e=R.wrap.querySelector('.auVs');if(e){e.hidden=!v;e.innerHTML=v?'<b>'+E(v[0])+'</b>'+(v[1]?E(v[1])+'<br>':'')+(v[2]?'<small>'+E(v[2])+'</small>':''):'';}});}
/* 아이템 단추: {img,name,sub,css} 또는 null */
function item(o){if(!R)return;set('it',o?o.name+'|'+o.css:'',()=>{R.item.classList.toggle('on',!!o);if(o){R.item.style.cssText=o.css||'right:8px;top:86px';R.item.dataset.u='item';R.item.innerHTML=(o.img?(o.img.slice(0,5)==='data:'?'<img src="'+o.img+'" alt="">':ic(o.img)):'')+'<span>'+E(o.name)+'<small>'+E(o.sub||'문제 풀고 쓰기')+'</small></span>';}});}
window.ARCUI={mount,unmount,top,hud,note,tick,big,ready,over,close,item,on:()=>!!R};
})();
