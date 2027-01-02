/* ===== 오락실 미니게임 화면 틀 =====
   위쪽 정보 줄 · 알림 글씨 · 시작 창 · 결과 창 · 아이템 단추를 보여 줘요.
   게임 규칙은 모두 town-mode.js에 있고, 여기서는 받은 값을 보여 주기만 해요.
   모양은 홈 화면과 같아요: 7px 모서리 · 얇은 두 줄 테두리 · Jua 글꼴 · I() 도트 아이콘 · .btn 단추(가장 중요한 단추는 금색)
   색은 게임마다 어울리는 한 가지 색으로 맞춰요 (아래 TH 표) */
(function(){
const TK='c0 c1 cl ce ch ci cm tb tl b0 b1 bl be bi p0 p1 pl pe pi pm ph px f0 f1 sh la o0 o1 ol oe oi'.split(' '),TH={
 calc:'48408b 3a307a 8e89df 20174e 5d55aa ffffff cdcdf4 251e51 6e69b7 7973cb 655db7 b7b5fd 32286c ffffff f9f9ff eaebff 736cc8 aaa8f0 2f2961 646297 d4d5ee e7e7fd 393075 a3a0f3 1d1547 d3d3fe 3d3b67 33305b 646391 1d183f adadcf',
 catch:'eef9ff cdebfe 348ab5 1d719a f8fcff 023a53 376a86 b4dcf5 6ea6c7 eef9ff bfe6fe 348ab5 1d719a 023a53 f5fbff dcf0fd 348ab5 87c0e1 003850 406f8a c2dcec d7edfb 095475 8dc6e8 032d41 ffffff d4e4ee bdd5e4 769fb7 5e869e 435f70',
 whack:'714428 613619 bc8868 391903 8d5939 ffffff e4cbbd 3d1f0a 98684b ac7655 98613f e0b398 51290e ffffff fff9f5 fde8dc a36b49 d3a68c 4b2914 82614d ebd2c3 fbe5d8 5a3116 d29e7f 331603 edd1c1 593e2e 4e3423 7e6251 301909 c1aca0',
 jump:'ecfde8 d1f1ca 5b904f 46773b f6fff4 1e3e17 4c6e44 c3dfbd 84ab7b ecfde8 c6ecbe 5b904f 46773b 1e3e17 f7fcf5 e3f2e0 5b904f 9dc494 1c3c14 53734c ccdec8 dfefdc 305927 a3cb9a 173012 ffffff dae5d7 c6d7c2 85a27f 6d8967 4e6149',
 race:'38455d 2a374e 8696b3 192334 4c5b77 ffffff cad1df 1f2838 66758f 687895 536481 b0bed7 29354c ffffff f8faff e4edff 6a7b9a a4b2ca 293345 5f697c cbd8ef dfeafe 313d54 9cacc8 161f2f cfd8e7 313948 272f3d 606979 181f2c abb1bd',
 claw:'fff3f8 ffdbea b75e8b 9b4873 fffafc 54203c 884e6a f5c7db ca87a6 fff3f8 fed1e5 b75e8b 9b4873 54203c fff8fb fde6ef b75e8b e59fc0 521d39 8c556f ebcfdb fae2ec 753255 eca6c6 41182e ffffff eedbe3 e5c8d4 ba879e a06f86 714f5f',
 beat:'552e79 461f69 a87fd6 2e1048 6d4297 ffffff d9c8ef 33184c 865faf 8a5fb8 7749a4 ceacf5 441f65 ffffff fbf9ff f1e9fc 8e61be c1a0e8 3f225b 755b91 ddd2eb eee5fa 4c286e bd96ea 2a0e42 e1cef9 432e59 38234e 735e8c 28133b b8aacb',
 merge:'5f386b 50295b af81bd 31143a 794c87 ffffff ddc9e4 361b3e 8c6299 9768a5 835391 d4aee0 482453 ffffff fdf8ff f5e7f9 9564a4 c7a1d3 43254c 795d82 e1d1e7 f2e4f7 502c5b c498d2 2d1235 e5ceec 4b3453 412a48 775f7e 2a1531 bcaac1',
 pang:'334889 263978 7792dd 111e4c 465ea8 ffffff c3d1f3 162450 5971b5 617cc8 4c66b5 a4bcfb 1f306a ffffff f8faff e5edff 5a75c5 97afed 202f5f 566796 cdd7ef e1e9fe 263873 8da8f1 0f1b46 c8d7fd 313f65 27355a 586890 121c3e a5b1ce',
 mem:'255079 144069 6a99ca 032442 366696 ffffff bfd4ea 0a2945 4c78a5 5384b6 3c6fa2 9bc2eb 0d375d ffffff f7fbff e0efff 4b7eb2 8eb5de 143554 4e6c8a c7daee dbecfd 163f66 81afdf 02203c c3daf3 2b435c 213851 536b86 0a2036 a1b3c6',
 fish:'e8fbff b9f1fd 288fa1 067687 f6fdff 023d46 326d78 b0e0ea 6aaab7 e8fbff aaedfa 288fa1 067687 023d46 f3fcfe d9f2f8 288fa1 83c3d1 003a43 3c727d bedee5 d4eff5 005764 89cad7 002f37 ffffff d3e5e9 bbd7dd 73a1ab 5c8992 416167',
 duel:'6f4634 5f3725 c2917d 3d1e11 8b5c48 ffffff e6d0c7 412418 9d715e aa7863 96644e e4bbaa 573120 ffffff fffaf8 faece6 a9755f d7ae9d 4f3022 85675a e9d7cf f8e9e3 5f3928 d6a894 381b0f eed6cc 553c32 4a3228 80675d 331d13 c3b0a8',
 snake:'1b594d 05493e 65a395 002a23 2d7163 ffffff bed8d1 022f28 478174 4d8e80 337a6c 98cabe 033f35 ffffff f3fcfa daf3ed 43897a 8bbdb1 0c3b33 4c7269 c0e0d7 d5f1e9 0a483d 7db9ab 00261f c2dfd7 284841 1d3e37 517169 05251f a0b7b1'};
/* c=정보 줄·카드(c0→c1, cl 테두리, ce 아래 모서리, ch 안쪽 선, ci 글자, cm 흐린 글자) · t=막대 홈 · b=게임 안 단추 · p=창 바탕 · f=게임판 테두리 · sh=글자 테두리 · la=바탕 위 글자 · o=꺼진 단추 */
const _TH={};
function theme(k){if(!TH[k])return null;if(!_TH[k]){const o=_TH[k]={k};TH[k].split(' ').forEach((v,i)=>o[TK[i]]='#'+v);}return _TH[k];}
const CSS=`
.townBox.gmOn{--gm-c0:#fdfbf6;--gm-c1:#f4eddd;--gm-cl:#c59b50;--gm-ce:#b98d43;--gm-ch:#fffdf8;--gm-ci:#453a2a;--gm-cm:#6a532c;--gm-tb:#e3d9c0;--gm-tl:#bfa66f;--gm-b0:#fdfbf6;--gm-b1:#f4eddd;--gm-bl:#c59b50;--gm-be:#b98d43;--gm-bi:#5a4320;--gm-p0:#fbf6ee;--gm-p1:#f4eddd;--gm-pl:#c59b50;--gm-pe:#dbb878;--gm-pi:#453a2a;--gm-pm:#8c7550;--gm-ph:#dccca6;--gm-px:#f1ead9;--gm-sh:#4a3517}
#arcUi{position:absolute;inset:0;z-index:29;pointer-events:none;font-family:'Jua','Noto Sans KR',sans-serif;color:#453a2a;overflow:hidden;-webkit-user-select:none;user-select:none}
#arcUi .ic{width:1em;height:1em;flex:none;image-rendering:pixelated;vertical-align:-.12em}
/* 위쪽 한 줄: 점수 · 시간(또는 게임 정보) — 오른쪽 끝은 일시정지·나가기 단추 자리예요 */
.auBar{position:absolute;left:8px;right:110px;top:6px;height:44px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:0 10px 2px;border-radius:7px;border:1.5px solid var(--gm-cl);background:linear-gradient(180deg,var(--gm-c0),var(--gm-c1));box-shadow:inset 0 0 0 1.5px var(--gm-ch),0 3px 0 var(--gm-ce),0 5px 10px rgba(12,8,20,.24);color:var(--gm-ci);visibility:hidden}
.auBar.on{visibility:visible}
.auSc{display:flex;align-items:center;gap:5px;flex:none;font-size:23px;line-height:1;min-width:58px}
.auSc .ic{font-size:21px}
.auSc b{font-weight:400;display:inline-block;transform-origin:0 50%}
.auX{flex:none;font-size:14px;line-height:20px;padding:0 6px;border-radius:5px;background:#ffd77a;border:1px solid #d39a2c;color:#7a4300;margin-left:-2px}
.auT{flex:1 1 auto;min-width:30px;height:12px;border-radius:5px;background:var(--gm-tb);border:1px solid var(--gm-tl);overflow:hidden;box-sizing:border-box}
.auT i{display:block;height:100%;width:100%;transform-origin:0 50%;background:linear-gradient(180deg,#7ed39a,#46ab6e);will-change:transform}
.auBar.t10 .auT i{background:linear-gradient(180deg,#ffc266,#ea922a)}
.auBar.t5 .auT i{background:linear-gradient(180deg,#ff9a92,#d94b45)}
.auS{flex:none;min-width:26px;text-align:right;font-size:19px;line-height:1}
.auBar.t5 .auS{animation:auBk .5s steps(1) infinite}
@keyframes auBk{50%{opacity:.35}}
.auIn{flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:flex-end;gap:7px;font-size:16px;line-height:1;white-space:nowrap;color:var(--gm-cm)}
.auIn .ic{font-size:18px}
.auIn .off{opacity:.24;filter:grayscale(1)}
.auTk{position:absolute;right:7px;top:50%;margin-top:-12px;padding:0 7px;border-radius:5px;background:#3c9a60;color:#fff;font-style:normal;font-size:14px;line-height:22px;white-space:nowrap}
.auTk.bad{background:#c8453e}
/* 둘째 줄: 왼쪽 연속 · 가운데 알림 · 오른쪽 상태표 */
.auSub{position:absolute;left:8px;right:8px;top:54px;height:24px;display:flex;align-items:center;gap:6px}
.auSub>div{flex:none;display:flex;gap:5px;align-items:center}
.auTag{display:flex;align-items:center;gap:4px;height:22px;padding:0 7px;border-radius:6px;border:1px solid var(--gm-cl);background:var(--gm-c0);font-size:13.5px;line-height:1;white-space:nowrap;color:var(--gm-ci);box-shadow:0 1.5px 0 var(--gm-ce)}
.auTag .ic,.auTag img{width:15px;height:15px;object-fit:contain;image-rendering:pixelated}
.auTag.hot{background:#ffdf8f;border-color:#c98d20;color:#6b3a00;box-shadow:0 1.5px 0 #9a6410}
.auTag.vs{background:#e7ecff;border-color:#8d9bd8;color:#29306b;box-shadow:0 1.5px 0 #6573b4}
.auSub>.auN{flex:1 1 0;min-width:0;justify-content:center;font-size:18px;line-height:24px;white-space:nowrap;color:#fff}
.auN span,.auBig b,.auBig i{text-shadow:-2px 0 var(--gm-sh),2px 0 var(--gm-sh),0 -2px var(--gm-sh),0 2px var(--gm-sh),-1.5px -1.5px var(--gm-sh),1.5px -1.5px var(--gm-sh),-1.5px 1.5px var(--gm-sh),1.5px 1.5px var(--gm-sh),0 3px var(--gm-sh)}
.auN span{display:inline-block;opacity:0}
/* 계산을 뺀 게임은 상태표와 시간을 크게 (멀리서도 한눈에) */
#arcUi:not([data-k=calc]) .auS{font-size:25px;min-width:32px}
#arcUi:not([data-k=calc]) .auT{height:14px}
#arcUi:not([data-k=calc]) .auSub{height:36px}
#arcUi:not([data-k=calc]) .auSub>.auN{font-size:21px;line-height:34px}
#arcUi:not([data-k=calc]) .auTag{height:33px;padding:0 10px 1px 7px;gap:6px;border-radius:7px;border-width:1.5px;font-size:20px;box-shadow:inset 0 0 0 1.5px var(--gm-ch),0 2.5px 0 var(--gm-ce),0 4px 8px rgba(12,8,20,.22)}
#arcUi:not([data-k=calc]) .auTag .ic,#arcUi:not([data-k=calc]) .auTag img{width:25px;height:25px}
#arcUi:not([data-k=calc]) .auTag.hot{background:linear-gradient(180deg,#fff0b8,#ffcf57);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.7),0 2.5px 0 #9a6410,0 4px 8px rgba(12,8,20,.22)}
.auTag.lo{animation:auBk .4s steps(1) infinite}
/* 가운데 큰 글씨 (3·2·1, 시간 끝) */
.auBig{position:absolute;left:0;right:0;top:36%;display:none;flex-direction:column;align-items:center;gap:8px;text-align:center}
.auBig.on{display:flex}
.auBig b{font-weight:400;font-size:64px;line-height:1;color:#ffd95a}
.auBig i{font-style:normal;font-size:18px;color:#fff}
/* 시작 · 결과 창 */
.auWrap{position:absolute;inset:56px 0 0;display:none;align-items:center;justify-content:center;padding:8px 14px 14px;box-sizing:border-box}
.auWrap.on{display:flex}
.auCard{width:min(318px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:0 16px 15px;border-radius:7px;border:1.5px solid var(--gm-cl);background:var(--gm-p0);color:var(--gm-pi);box-shadow:0 3px 0 var(--gm-ce),0 12px 26px rgba(12,8,30,.42);text-align:center;pointer-events:auto;animation:auIn .22s cubic-bezier(.2,1.3,.4,1)}
.auCard:has(.auPics){width:min(352px,100%)}
@keyframes auIn{from{transform:translateY(14px);opacity:0}}
.auHd{display:flex;align-items:center;justify-content:center;gap:9px;margin:0 -16px 13px;padding:10px 14px 11px;min-height:32px;font-size:23px;line-height:1.15;color:var(--gm-ci);background:linear-gradient(180deg,var(--gm-c0),var(--gm-c1));border-bottom:1.5px solid var(--gm-cl);box-shadow:inset 0 0 0 1.5px var(--gm-ch)}
.auHd img{width:32px;height:32px;object-fit:contain;image-rendering:pixelated;flex:none}
.auTx{font-family:'Noto Sans KR',sans-serif;font-size:15px;line-height:1.62;font-weight:500;color:var(--gm-pi);word-break:keep-all}
.auTx p{margin:0}
.auPics{display:flex;gap:7px;margin:0 0 9px}
.auPics figure{flex:1 1 0;min-width:0;margin:0}
.auPics img{display:block;width:100%;aspect-ratio:88/66;border-radius:6px;border:1.5px solid var(--gm-pl);box-sizing:border-box;image-rendering:pixelated}.auPics img.s{image-rendering:auto}
.auPics figcaption{margin-top:4px;font-size:14px;line-height:1.25;word-break:keep-all;color:var(--gm-pi)}
.auNx{display:inline-block;font-size:16px;line-height:26px;padding:0 12px;border-radius:6px;background:var(--gm-px);border:1px solid var(--gm-ph);color:var(--gm-pi);margin-bottom:6px}
.auNx b{font-weight:400;color:#b45309}
/* 낚시 수첩 (홈 화면 도감과 같은 칸) */
.fbH{display:flex;align-items:baseline;gap:6px;margin:12px 2px 6px;font:400 17px/1.2 'Jua','Noto Sans KR',sans-serif;color:#1f5f7a}
.fbH small{font-size:14px;color:#8c7550}
.fbH.r1{color:#1f7a4d}.fbH.r2{color:#7b3fb3}.fbH.r3{color:#9a5b00}
.fbGrid .dexCell{aspect-ratio:1/1.3;padding:3px 2px;cursor:default}
.fbGrid .fbCm{min-height:14px;font:400 12px/14px 'Jua','Noto Sans KR',sans-serif;color:#b45309}
.auBest{margin-top:8px;font-size:14px;color:var(--gm-pm)}
.auBest .ic{font-size:16px;margin-right:4px}
#arcUi .btn.ghost{--a:#fff;--b:var(--gm-px);--fr:var(--gm-ph);--fg:var(--gm-pi)}
#arcUi .btn{border-radius:7px!important;clip-path:none!important;pointer-events:auto;touch-action:manipulation}
.auBt{display:flex;gap:8px;margin-top:14px}
.auBt .btn{flex:1 1 0;min-width:0;min-height:48px;font-size:18px;padding:8px 6px;white-space:nowrap}
.auBt .btn.s{flex:0 0 36%}
.auBt+.auBt{margin-top:7px}
@media (max-height:380px) and (orientation:landscape){
 .auCard.auResult{padding-bottom:7px}
 .auResult .auHd{margin-bottom:3px;font-size:17px;padding-block:3px}
 .auResult .auScB{font-size:30px}
 .auResult .auSt{margin:2px 0}
 .auResult .auSt img{width:21px;height:21px}
 .auResult .auBt{margin-top:5px}
 .auResult .auRk,.auResult .auNew{margin:2px 0;font-size:13px}
 .auResult .auNx{margin:0 0 2px;font-size:13px;line-height:20px}
}
.auSeg{display:flex;gap:7px;margin:0 0 9px}
.auSeg button{flex:1;height:38px;border-radius:7px;font:400 16px/1 'Jua','Noto Sans KR',sans-serif;border:1.2px solid var(--gm-pe);background:#fff;color:var(--gm-pi);box-shadow:inset 0 -3px 0 var(--gm-px);cursor:pointer;pointer-events:auto;touch-action:manipulation}
.auSeg button.on{background:var(--gm-b1);border-color:var(--gm-be);color:var(--gm-bi);box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -3px 0 rgba(0,0,0,.16)}
.auScB{font-size:52px;line-height:1.05;color:var(--gm-pi);margin-top:2px}
.auSt{display:flex;justify-content:center;gap:8px;margin:7px 0 9px}
.auSt img{width:34px;height:34px;image-rendering:pixelated}
.auSt img.p{animation:auPop .34s cubic-bezier(.2,1.8,.4,1) both}
@keyframes auPop{from{transform:scale(.2);opacity:0}}
.auNew{display:inline-block;font-size:15px;line-height:24px;padding:0 12px;border-radius:6px;background:#ffd77a;border:1px solid #d39a2c;color:#7a4300;margin-bottom:5px}
.auRk{font-size:15px;line-height:1.5;word-break:keep-all;color:var(--gm-pi)}
.auRk.top{color:#b45309}
.auVs{margin-top:9px;padding:8px 6px;border-radius:7px;background:var(--gm-px);border:1px solid var(--gm-ph);font-size:15px;line-height:1.5;color:var(--gm-pi)}
.auVs b{display:block;font-weight:400;font-size:19px}
.auVs small{font-size:13px;color:var(--gm-pm)}
/* 문제를 풀면 쓰는 아이템 단추 */
.auItem{position:absolute;right:8px;top:91px;display:none;align-items:center;gap:8px;height:46px;box-sizing:border-box;padding:0 12px 3px 9px;border:1.5px solid #9a6410;border-radius:7px;background:linear-gradient(180deg,#ffe089,#f3b83a);box-shadow:inset 0 2px 0 rgba(255,255,255,.65),0 3px 0 #9a6410,0 6px 14px rgba(20,12,4,.28);font:400 16px/1.1 'Jua','Noto Sans KR',sans-serif;color:#5a3b00;text-align:left;cursor:pointer;pointer-events:auto;touch-action:manipulation}
.auItem.on{display:flex;animation:auIt .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes auIt{from{transform:scale(.6);opacity:0}}
.auItem img{width:28px;height:28px;object-fit:contain;image-rendering:pixelated}
.auItem small{display:block;font:500 11.5px/1.25 'Noto Sans KR',sans-serif;color:#7a5410}
.auItem:active{transform:translateY(2px)}
@media (hover:hover){.auItem:hover{filter:brightness(1.05)}}
/* 일시정지·나가기 단추와 일시정지 창도 같은 카드로 */
.townBox.gmOn .tDock{top:6px!important;right:8px!important}
.townBox.gmOn .tDockBar{width:auto;padding:0;gap:6px;border:0;border-radius:0;background:none;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}
.townBox.gmOn .tDockBar .tBtn{width:44px;min-width:44px!important;height:44px!important;box-sizing:border-box;flex:none;gap:2px;padding:4px 0 5px!important;border-radius:7px;border:1.5px solid var(--gm-cl);background:linear-gradient(180deg,var(--gm-c0),var(--gm-c1));box-shadow:inset 0 0 0 1.5px var(--gm-ch),0 3px 0 var(--gm-ce),0 5px 10px rgba(12,8,20,.24);color:var(--gm-ci)}
.townBox.gmOn .tDockBar .tBtn svg{width:18px;height:18px;stroke:var(--gm-ci);stroke-width:2.1}
.townBox.gmOn .tDockBar .tBtn .tl{font:400 11px/1 'Jua','Noto Sans KR',sans-serif}
.townBox.gmOn #townPauseOv{background:rgba(14,10,26,.5);backdrop-filter:none;-webkit-backdrop-filter:none}
.townBox.gmOn .tPauseCard{width:min(300px,90%);border-radius:7px;border:1.5px solid var(--gm-cl);background:var(--gm-p0);box-shadow:0 3px 0 var(--gm-ce),0 12px 26px rgba(12,8,30,.42);color:var(--gm-pi)}
.townBox.gmOn .tPauseBadge{padding:0;border:0;background:none;color:var(--gm-pm);font-size:14px;margin-bottom:3px}
.townBox.gmOn .tPauseTitle{font-size:24px;color:var(--gm-pi)}
.townBox.gmOn .tPauseMeta{font-size:15px;color:var(--gm-pi);gap:6px}
.townBox.gmOn .tPauseMeta span{padding:3px 9px;border-radius:6px;background:var(--gm-px);border:1px solid var(--gm-ph)}
.townBox.gmOn .tPauseBtn{height:48px;border-radius:7px;font-size:18px;font-weight:400}
.townBox.gmOn .tPauseBtn.pri{background:linear-gradient(180deg,#ffd45a,#e8a21c);color:#5a3b00;border:1.5px solid #9a6410;box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 3px 0 #9a6410}
.townBox.gmOn .tPauseBtn.sec{background:linear-gradient(180deg,#fff,var(--gm-px));color:var(--gm-pi);border:1.5px solid var(--gm-pe);box-shadow:inset 0 2px 0 #fff,0 3px 0 var(--gm-pe)}
.townBox.gmOn .tPauseHint{color:var(--gm-pm)}
.townBox.gmOn #townPauseCd{background:rgba(14,10,26,.34)}
.townBox.gmOn .tPauseCdNum{text-shadow:-3px 0 var(--gm-sh),3px 0 var(--gm-sh),0 -3px var(--gm-sh),0 3px var(--gm-sh),-2px -2px var(--gm-sh),2px -2px var(--gm-sh),-2px 2px var(--gm-sh),2px 2px var(--gm-sh),0 5px var(--gm-sh)}
.townBox.gmOn .tPauseCdSub{background:var(--gm-c0);border:1px solid var(--gm-cl);border-radius:6px;color:var(--gm-ci)}
@media (min-width:721px){
 .auBar{left:50%;right:auto;width:min(600px,calc(100% - 240px));margin-left:max(-300px,calc(120px - 50%));padding:0 14px 2px;gap:12px}
 .auSub{left:50%;right:auto;width:min(600px,calc(100% - 240px));margin-left:max(-300px,calc(120px - 50%))}
 .auTag{font-size:14.5px}.auSub>.auN{font-size:20px}#arcUi:not([data-k=calc]) .auSub>.auN{font-size:23px}
 .auCard{width:352px;padding:0 20px 19px}
 .auCard:has(.auPics){width:470px}.auPics{gap:12px}.auPics figcaption{font-size:16px}
 .auItem{right:16px;top:94px;height:50px}
 .auHd{font-size:26px;margin:0 -20px 16px;padding:12px 16px 13px}.auTx{font-size:16px}.auScB{font-size:60px}.auSt img{width:40px;height:40px}
}
/* 태블릿·노트북: 화면 크기에 맞게 조금 크게 */
@media (min-width:800px) and (min-height:700px){#arcUi,.townBox.gmOn .tDock,.townBox.gmOn .tPauseCard{zoom:1.18}}
/* 교실 TV·큰 컴퓨터 화면: 멀리서도 보이게 전체를 키워요 */
@media (min-width:1400px) and (min-height:800px){#arcUi,.townBox.gmOn .tDock,.townBox.gmOn .tPauseCard{zoom:1.35}}
/* 옆으로 눕힌 휴대폰: 한 줄에 모두 놓아요 */
@media (max-height:480px) and (min-width:560px){
 .auBar{left:8px;margin:0;width:min(340px,48%);height:40px;top:5px}
 .auSub{left:calc(min(340px,48%) + 18px);right:112px;width:auto;margin:0;top:13px}
 .townBox.gmOn .tDockBar .tBtn{height:40px!important}
 .auWrap{inset:0 0 0}
 .auItem{right:8px;top:55px;height:44px}
 .auCard{width:330px;padding:0 16px 12px}
 .auHd{font-size:20px;margin:0 -16px 8px;padding:6px 14px 7px;min-height:0}.auHd img{width:26px;height:26px}.auScB{font-size:40px}.auSt{margin:3px 0 5px}.auSt img{width:28px;height:28px}
 .auBt{margin-top:9px}.auBt .btn{min-height:42px}
 .auPics{gap:10px;margin-bottom:4px}.auPics img{width:auto;height:60px;margin:0 auto}.auPics figcaption{font-size:13px;margin-top:2px}
 .auCard:has(.auPics){width:400px}
}
@media (pointer:coarse) and (orientation:landscape) and (max-height:560px){
 .townBox.gmOn .tDockBar .tBtn{
  min-width:calc(44px / var(--z,1))!important;
  height:calc(44px / var(--z,1))!important;
 }
}
@media (prefers-reduced-motion:reduce){.auCard,.auSt img.p,.auItem.on{animation:none}}
`;
let R=null,CB={},L={};
const el=(c,h)=>{const d=document.createElement('div');d.className=c;if(h)d.innerHTML=h;return d;};
const ic=n=>{try{return I(n);}catch(e){return'';}};
/* 상태표 하나: {i:아이콘 이름 또는 그림 주소, t:글, c:'hot'|'vs'|''} */
const tag=o=>'<span class="auTag'+(o.c?' '+o.c:'')+'">'+(o.i?(o.i.slice(0,5)==='data:'?'<img src="'+o.i+'" alt="">':ic(o.i)):'')+(o.t||'')+'</span>';
const pop=(e,k,d)=>{try{e.animate(k,d);}catch(x){}};
function paint(k){if(!R||!R.bx)return;const t=theme(k)||{};TK.forEach(n=>{if(t[n])R.bx.style.setProperty('--gm-'+n,t[n]);else R.bx.style.removeProperty('--gm-'+n);});}
function mount(stage,cb,kind){unmount();CB=cb||{};L={};
 if(!document.getElementById('arcui-css')){const s=document.createElement('style');s.id='arcui-css';s.textContent=CSS;document.head.appendChild(s);}
 const w=el('','<div class=auBar><span class=auSc>'+ic('coin')+'<b>0</b></span><span class=auX hidden></span><span class=auT><i></i></span><span class=auS></span><span class=auIn hidden></span></div>'
  +'<div class=auSub><div class=auL></div><div class=auN></div><div class=auR></div></div><div class=auBig><b></b><i></i></div><div class=auWrap></div><button type=button class=auItem tabindex=-1></button>');
 w.id='arcUi';w.dataset.k=kind||'';stage.appendChild(w);const q=s=>w.querySelector(s);
 R={w,bx:stage.closest('.townBox'),bar:q('.auBar'),sc:q('.auSc b'),x:q('.auX'),t:q('.auT'),ti:q('.auT i'),s:q('.auS'),inf:q('.auIn'),l:q('.auL'),n:q('.auN'),r:q('.auR'),big:q('.auBig'),wrap:q('.auWrap'),item:q('.auItem')};
 paint(kind);
 const act=ev=>{const b=ev.target.closest&&ev.target.closest('[data-u]');if(!b)return;ev.preventDefault();ev.stopPropagation();const f=CB[b.dataset.u];if(f)f(b.dataset.v);};
 w.addEventListener('click',act);
 w.addEventListener('pointerdown',ev=>{if(ev.target.closest&&ev.target.closest('.auCard,.auItem'))ev.stopPropagation();}); // 창 안을 누른 것이 게임으로 새지 않게
 return w;}
function unmount(){paint('');if(R&&R.w.parentNode)R.w.parentNode.removeChild(R.w);R=null;L={};}
/* 위쪽 줄이 차지하는 높이(px): 게임판은 이 아래부터 그려요 */
function top(k){const q=t=>matchMedia(t).matches,b=k==='calc'?0:12;return q('(max-height:480px) and (min-width:560px)')?52:q('(min-width:1400px) and (min-height:800px)')?108+b*1.35:q('(min-width:800px) and (min-height:700px)')?94+b*1.18:80+b;}
const set=(k,v,f)=>{if(L[k]!==v){L[k]=v;f(v);return true;}return false;};
/* o={on,score,mul,left,lim,info:html|null,left tags:l[],right tags:r[]} */
function hud(o){if(!R)return;
 set('on',!!o.on,v=>{R.bar.classList.toggle('on',v);if(!v){R.l.innerHTML=R.r.innerHTML='';L.l=L.r='';}FR=null;});
 if(!o.on)return;
 const p=L.sc;if(set('sc',o.score|0,v=>{R.sc.textContent=v;})&&p!==undefined&&(o.score|0)>p)pop(R.sc,[{transform:'scale(1.22)'},{transform:'scale(1)'}],170);
 set('mul',o.mul>1?'×'+o.mul:'',v=>{R.x.hidden=!v;R.x.textContent=v;});
 const tm=o.lim>0;
 set('tm',tm,v=>{R.t.style.display=R.s.style.display=v?'':'none';});
 if(tm){const f=Math.max(0,Math.min(1,o.left/o.lim));set('f',Math.round(f*400)/400,v=>{R.ti.style.transform='scaleX('+v+')';});set('sec',Math.ceil(o.left/1000),v=>{R.s.textContent=v;});set('tc',o.left<=5000?2:o.left<=10000?1:0,v=>{R.bar.classList.toggle('t5',v===2);R.bar.classList.toggle('t10',v===1);});}
 set('inf',o.info||'',v=>{R.inf.hidden=!v;R.inf.innerHTML=v;});
 set('l',(o.l||[]).map(tag).join(''),v=>{R.l.innerHTML=v;});
 set('r',(o.r||[]).map(tag).join(''),v=>{R.r.innerHTML=v;FR=null;});}
/* 둘째 줄 왼쪽의 빈자리: w 비어 있는 폭(화면 폭의 몇 배) · y 정보판 아래 끝(화면 높이의 몇 배) · b 둘째 줄 아래 끝 — 상태표나 화면 크기가 바뀐 뒤 물어볼 때만 다시 재요 */
let FR=null,FK=0;function free(){if(!R)return{w:.55,y:.06};const k=innerWidth*1e4+innerHeight;if(!FR||FK!==k){FK=k;const a=R.w.getBoundingClientRect(),b=R.r.getBoundingClientRect(),c=R.bar.getBoundingClientRect();FR=a.width?{w:Math.max(.3,Math.min(.95,(b.left-a.left)/a.width)),y:(c.bottom-a.top)/a.height,b:(R.r.parentNode.getBoundingClientRect().bottom-a.top)/a.height}:{w:.55,y:.06};}return FR;}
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
/* 시작 창: {k,name,img,lines[],pics:[{img,t}]|null,best,book:수첩 단추 글|'',seg:{on,opts[]}|null,key} */
const bookBtn=(t,s)=>'<button type=button tabindex=-1 class="btn ghost'+(s||'')+'" data-u=book>'+E(t)+'</button>';
function ready(o){show('r|'+o.k+'|'+(o.seg?o.seg.on:'')+'|'+o.lines.join('|')+'|'+(o.book||'')+'|'+(o.pics?1:0),'<div class=auCard><div class=auHd>'+(o.img?'<img src="'+o.img+'" alt="">':'')+E(o.name)+'</div>'
 +(o.seg?'<div class=auSeg>'+o.seg.opts.map((t,i)=>'<button type=button tabindex=-1 data-u=seg data-v='+i+(o.seg.on===i?' class=on':'')+'>'+E(t)+'</button>').join('')+'</div>':'')
 +(o.pics?'<div class=auPics>'+o.pics.map(p=>'<figure><img'+(p.s?' class=s':'')+' src="'+p.img+'" alt=""><figcaption>'+E(p.t)+'</figcaption></figure>').join('')+'</div>':'')
 +'<div class=auTx>'+o.lines.map(t=>'<p>'+E(t)+'</p>').join('')+'</div>'+(o.best>0?'<div class=auBest>'+ic('crown')+'올해 내 최고 '+o.best+'점</div>':'')
 +'<div class=auBt><button type=button tabindex=-1 class="btn gold" data-u=start>시작하기</button></div>'+(o.book?'<div class=auBt>'+bookBtn(o.book)+'</div>':'')+'</div>');}
/* 결과 창: {id,title,score,stars,next:[다음 별, 남은 점수]|null,book,isNew,sum,rank:[글,top],vs:[l1,l2,l3]|null,on,off,again} — 순위·대결 줄은 값이 오면 그 줄만 바꿔요 */
function over(o){
 if(show('o|'+o.id,'<div class="auCard auResult"><div class=auHd>'+E(o.title)+'</div><div class=auScB>'+(o.score|0)+'</div><div class=auSt>'
  +[0,1,2].map(i=>'<img alt="" src="'+(i<o.stars?o.sOn:o.sOff)+'"'+(i<o.stars?' class=p style="animation-delay:'+(.25+i*.28)+'s"':'')+'>').join('')+'</div>'
  +(o.next?'<div><div class=auNx>별 '+o.next[0]+'개까지 <b>'+o.next[1]+'점</b></div></div>':'')
  +(o.isNew?'<div class=auNew>신기록!</div>':'')+(o.sum?'<div class=auRk>'+E(o.sum)+'</div>':'')+'<div class="auRk auRkL"></div><div class=auVs hidden></div>'
  +'<div class=auBt><button type=button tabindex=-1 class="btn ghost s" data-u=rank>순위표</button><button type=button tabindex=-1 class="btn gold" data-u=again>'+E(o.again)+'</button></div>'
  +(o.showExit?'<div class=auBt>'+(o.book?bookBtn(o.book):'')+'<button type=button tabindex=-1 class="btn ghost'+(o.book?' s':'')+'" data-u=exit>나가기</button></div>':'')
  +'</div>')){L.rk=L.vs=undefined;}
 if(!R)return;const rk=o.rank||['',false],v=o.vs;
 set('rk',rk.join('|'),()=>{const e=R.wrap.querySelector('.auRkL');if(e){e.textContent=rk[0];e.classList.toggle('top',!!rk[1]);}});
 set('vs',v?v.join('|'):'',()=>{const e=R.wrap.querySelector('.auVs');if(e){e.hidden=!v;e.innerHTML=v?'<b>'+E(v[0])+'</b>'+(v[1]?E(v[1])+'<br>':'')+(v[2]?'<small>'+E(v[2])+'</small>':''):'';}});}
/* 아이템 단추: {img,name,sub} 또는 null */
function item(o){if(!R)return;set('it',o?o.name:'',()=>{R.item.classList.toggle('on',!!o);if(o){R.item.dataset.u='item';R.item.innerHTML=(o.img?(o.img.slice(0,5)==='data:'?'<img src="'+o.img+'" alt="">':ic(o.img)):'')+'<span>'+E(o.name)+'<small>'+E(o.sub||'문제 풀고 쓰기')+'</small></span>';}});}
window.ARCUI={theme,mount,unmount,top,hud,free,note,tick,big,ready,over,close,item,on:()=>!!R};
})();
