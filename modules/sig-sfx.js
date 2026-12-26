/* ── 전용 기술 소리 · 로그라이크 짧은 장면 소리 ── (소리 묶음: snd/x-sg.js)
   대표 포켓몬의 전용 기술(85가지)은 '모으기 → 뻗어 나가기 → 명중' 장면마다 그 순간에 맞는 소리가 나요.
   · 한 줄 = '가장 크게 맞는 순간(ms)|시각 소리 크기 높이 자리; …'   자리: a 쏘는 쪽 · b 맞는 쪽 · s 쏘는 쪽에서 맞는 쪽으로 움직이며
   · 시각은 modules/sigfx.js 연출을 재서 맞춘 거예요. 연출 길이를 바꾸면 여기 시각도 같이 바꿔 주세요.
   · 오답(약한 공격)은 작게, 3연속 콤보와 5성급은 명중 순간에 한 겹 더 (modules/skill-sfx.js와 같은 규칙)
   · 소리를 아직 못 받았으면 타입 소리(skill-sfx.js)가 대신 나요. */
(function(){try{
if(typeof SND==='undefined'||!window.SKSND)return;
const T={
 solarbeam:'1029|0 gSun 1 1 a;890 light 1 1 s;1029 star .9 1 b;1034 blast .7 1 b',
 daimonji:'1201|0 gFire .9 1 a;460 fl1 1.1 1 s;745 burn 1 1 b;1201 boom 1 1 b',
 hydrocannon:'1363|0 gWat 1 1 a;490 hydro 1 1 s;704 splash .45 1.1 b;1363 splash 1.1 .92 b;1363 slH .8 1 b',
 bugbuzz:'1198|40 bug .5 1.12 a;440 bug .8 1 s;783 hi11 .45 1 b;913 hi11 .5 1.06 b;1055 hi11 .55 1.12 b;1198 hi11 1 1 b;1198 slM .9 1 b',
 crosspoison:'642|0 ca7 1 .9 a;420 sl1 .9 .94 b;560 sl2 .95 .94 b;642 tox 1 1 b',
 bravebird:'590|0 gWind .9 1.15 a;230 dive 1 1.3 s;590 gust 1 1 b;590 slH .9 1 b;640 feath .7 1 b',
 thunder100k:'851|0 gElec 1 1 a;330 arc .55 1.05 a;640 arc .5 1.15 s;851 thund 1 1 b;1010 arc .5 .95 b',
 earthquake:'813|383 slH 1 .9 a;400 quake 1 1 s;813 crash .95 1 b;1118 crash .45 .85 b',
 moonblast:'825|0 gStar .9 .92 a;440 orb .8 1.25 s;825 moon 1 1 b;825 slM .9 1 b',
 surf:'1345|0 gWat .7 .85 a;30 wave 1.05 1 s;1345 splash 1.05 .9 b;1345 slH .85 .92 b',
 psycho:'1785|60 gPsy 1 1 a;440 orb .75 1.1 s;790 hold .8 1 b;1785 psy 1.05 1 b;1785 slM .8 1 b',
 closecombat:'1285|0 gKi 1 1 a;505 pn1 .75 1 b;592 pn2 .75 1.05 b;695 pn1 .8 .97 b;758 pn2 .75 1.08 b;864 pn1 .8 1.02 b;941 pn2 .85 .97 b;1012 pn1 .8 1.08 b;1096 pn2 .85 1 b;1181 pn1 .9 1.05 b;1285 pnB 1.1 1 b;1507 crash .4 .9 b',
 sludgebomb:'968|0 gTox 1 1 a;430 fl7 1.1 .92 s;968 tox 1.1 1 b;968 slM .8 .9 b',
 icebeam:'1672|0 gIce .9 1 a;415 ice 1 1 s;660 frz .8 1 b;1080 frz .55 1.15 b;1672 shat 1.1 1 b;1672 slM .7 1 b',
 shadowball:'1061|0 gDark 1 1 a;640 fl13 1.1 1 s;1061 dark 1 1 b',
 stoneedge:'1812|0 gRock 1 1 a;1020 rise .75 1.05 b;1135 rise .75 .97 b;1180 rise .8 1.1 b;1260 rise .8 .95 b;1340 rise .85 1.04 b;1420 rise .85 .92 b;1500 rise 1 .85 b;1812 crash 1.05 1 b',
 hyperbeam:'1482|60 roar .55 1.2 a;80 gEng 1 1 a;532 beam 1.05 1 s;1482 boom 1.1 1 b',
 xscissor:'874|180 shing .75 1.1 a;415 sl1 1 1 b;625 sl2 1 1 b;874 slX 1 1 b;880 blast .75 1.1 b',
 swift:'1600|0 gStar 1 1 a;500 dash .35 1.5 s;922 twk .6 1 b;971 twk .6 1.12 b;1012 twk .65 1.26 b;1057 twk .7 1.33 b;1152 twk .65 1.12 b;1200 twk .7 1.26 b;1242 twk .7 1.33 b;1287 twk .75 1.5 b;1385 twk .7 1.26 b;1434 twk .75 1.33 b;1473 twk .75 1.5 b;1517 twk .8 1.68 b;1600 star 1.1 1 b',
 stormbolt:'1037|40 rumb 1 1 b;630 thund .7 1.18 b;820 thund .75 1.1 b;1037 thund 1.1 .95 b',
 overheat:'1760|0 gFire 1 1 a;700 jet 1 1 s;1054 blast .75 1 b;1090 burn .8 .95 b;1760 boom 1.1 1 b',
 blueflare:'1760|0 gFire 1 1.08 a;0 gStar .35 .8 a;700 jet 1 1.12 s;1054 blast .75 1.08 b;1090 burn .8 1.08 b;1760 boom 1.1 1.05 b',
 triattack:'965|0 ca1 1 1 a;150 ca4 1 1 a;310 ca5 1 1 a;560 orb .8 1.1 s;965 hi1 .75 1.05 b;965 blast .7 1 b;985 hi4 .75 1 b;1010 hi5 .8 1 b',
 ancientpower:'1716|0 gRock .9 1 a;250 gPsy .5 .75 a;1258 crash .4 1.25 b;1381 crash .45 1.15 b;1486 crash .5 1.2 b;1601 crash .55 1.08 b;1716 crash 1.05 .95 b',
 outrage:'1763|90 roar 1 1 a;380 fl14 1.2 1 s;720 jet .7 .9 b;1090 sl2 1 .85 b;1465 sl1 1 .85 b;1675 slX 1 .88 b;1763 boom 1 1 b',
 darkpulse:'1093|0 gDark 1 .95 a;640 orb .9 .72 s;830 orb .7 .65 s;1093 dark 1.1 .97 b',
 megahorn:'690|50 gKi .9 1.05 a;440 dash 1.1 .9 s;690 pnB 1.05 1 b;761 hi11 .5 .9 b',
 aeroblast:'961|0 gWind 1 1 a;460 storm 1 1.1 s;961 gust 1.1 .92 b;961 slH .9 1 b',
 sacredfire:'939|0 gFire 1 1.05 a;420 jet .95 1.05 s;939 boom .95 1.05 b;939 holy .7 1 b',
 leafblade:'1155|0 ca3 1.1 .9 a;200 gWind .6 1.2 a;460 spin .9 1 s;970 sl1 .9 1.05 b;1043 sl2 .9 1.05 b;1155 slX .95 1.05 b;1272 petal .75 1.05 b;1272 hi3 .8 1 b',
 aurasphere:'961|0 gKi .8 1.15 a;40 gEng .6 1.2 a;600 orb 1 1 s;600 pn1 .45 .85 a;961 blast 1 1 b;965 psy .55 .85 b',
 dracometeor:'1529|0 roar .55 1.2 a;300 dive .6 1.2 a;600 fall .7 1.1 b;710 fall .75 1.04 b;800 fall .8 1.08 b;1020 blast .8 1.08 b;1110 fall 1 .85 b;1131 blast .85 1 b;1222 blast .9 .95 b;1529 boom 1.15 .95 b',
 cometpunch:'1835|0 gEng .8 .95 a;590 dash .7 1.2 s;726 pn1 .9 .9 b;730 hi16 .3 1.2 b;780 dash .7 1.25 s;913 pn2 .95 .9 b;917 hi16 .3 1.3 b;1026 pn1 1 .85 b;1030 hi16 .35 1.1 b;1480 fall 1 1.1 s;1835 clang .8 1 b;1835 boom .65 1.05 b',
 icelance:'1314|0 gIce 1 .95 a;652 stab .8 1 b;794 stab .8 1.08 b;907 stab .85 .95 b;1012 stab .85 1.12 b;1133 stab .95 .9 b;1314 shat 1.1 1 b;1314 slM .8 1 b',
 mistball:'1077|0 gPsy .8 .95 a;480 orb .7 1.15 s;850 gWind .4 1.1 b;1077 moon .9 1.06 b;1077 gust .6 1.1 b',
 luster:'1001|0 gStar .9 1.06 a;480 laser .8 .85 s;520 light .5 1.2 s;1001 holy .95 1 b;1001 gem .6 1 b;1001 slM .7 1 b',
 originpulse:'1035|0 gWat 1 .9 a;470 laser .7 .9 s;525 splash .35 1.25 b;600 laser .7 .97 s;700 laser .72 1.03 s;800 laser .74 1.1 s;895 laser .76 1.16 s;990 laser .8 1.22 s;1035 splash 1.1 .9 b;1035 slH .9 1 b',
 precipice:'1373|0 quake .7 1.05 a;0 slH .7 .85 a;850 rise .75 1.05 b;938 rise .8 1 b;1030 rise .85 .95 b;1130 rise .9 .9 b;1235 rise .95 .85 b;1373 crash 1.05 .92 b;1380 burn .55 .9 b',
 dragonascent:'1300|0 roar .9 1.05 a;400 gWind .8 1.2 a;830 dive 1.1 1 b;1300 boom 1.05 1 b;1310 roar .55 1.25 b',
 wishstar:'1161|0 gStar .9 1.12 a;520 twk .8 1 a;610 twk .7 1.26 a;700 twk .6 1.5 a;780 fall .8 1.25 b;1161 star 1.1 1 b;1161 blast .8 1.05 b',
 psychoboost:'1041|0 gPsy 1 1.06 a;560 orb .9 1.05 s;1041 psy 1.1 1.05 b;1041 blast .6 1.1 b',
 blizzard:'1564|0 gIce .9 1.08 a;470 snow 1.05 1 s;1010 frz .9 .95 b;1564 shat .8 1.12 b',
 psyorb:'1073|0 gPsy 1 .92 a;520 orb .9 .95 s;800 hold .45 1.4 b;1073 psy 1.1 .92 b;1073 storm .5 1 b',
 heartwave:'1061|0 beat 1 1 a;560 orb .65 1.3 s;700 beat .5 1.1 s;1061 heart 1.1 1 b;1061 slM .7 1 b',
 willstar:'925|0 gEng .6 1.25 a;120 shing .55 1.2 a;560 spin 1 1.05 s;925 slX 1 1.05 b;1120 star .5 1.1 b',
 roartime:'889|0 time 1 1 a;440 roar .95 .88 a;889 boom 1 1 b;1030 ghost .4 1.2 b',
 spacialrend:'365|0 gEng .8 1.1 a;365 tear 1.1 1 s;697 slX .7 .8 b;847 blast .7 .9 b',
 moonlight:'901|0 gStar .9 .85 a;560 orb .6 1.35 s;901 moon 1.05 1.06 b;901 slM .7 1 b',
 bubblepulse:'862|0 gWat .8 1.12 a;480 orb .6 1.3 s;862 splash .85 1.12 b;980 bubs .9 1 b',
 aquaspiral:'730|0 gWat 1 1.05 a;490 hydro .9 1.08 s;730 splash 1 1.02 b;730 slM .8 1 b',
 petalstorm:'1001|0 gWind .7 1.1 a;440 petal 1 1 s;1001 petal .8 1.12 b;1001 gust .8 1.05 b',
 judgment:'984|0 gem .45 .8 a;300 gSun .6 1.35 a;640 light .85 1.05 s;984 holy 1.1 1 b;984 boom .8 1.05 b',
 vgenerate:'875|0 gFire .9 1.1 a;540 dash .9 1 s;540 jet .6 1.15 s;875 boom 1.05 1.05 b;960 burn .8 1.05 b',
 sacredsword:'940|0 shing .9 1 a;430 sl1 .9 1 b;570 sl2 .9 1.05 b;725 sl1 .95 .95 b;870 sl2 .95 1 b;940 sword 1.05 1.1 b',
 tornadus:'1106|0 gWind 1 .92 a;500 storm 1.1 1 s;1106 gust 1 .95 b;1106 storm .8 .9 b;1110 slH .7 1 b',
 relicsong:'0|0 song 1.05 1 s;900 star .5 1 b;900 slL .8 1 b',
 shuriken:'1343|0 gWat .7 1.25 a;470 spin .7 1.1 s;680 spin .6 1.2 s;686 sl1 .6 1.1 b;727 stab .4 1.2 b;872 sl2 .65 1.15 b;927 stab .45 1.1 b;1040 spin .9 .85 s;1087 sl1 .7 1.1 b;1343 slX 1 1 b;1418 splash .75 1.1 b',
 venomblast:'947|0 gTox .9 .85 a;80 gDark .6 1 a;520 ghost .8 1.12 s;947 tox 1.1 .92 b;947 blast .8 .95 b;1000 gem .3 .8 b',
 nightclaw:'1017|60 gDark .9 1.06 a;460 sl1 .95 .82 b;622 sl2 1 .8 b;805 slX .9 .82 b;1017 dark 1.05 1.05 b',
 diamondstorm:'941|0 gem .5 1 a;0 gStar .5 1 a;540 gem .5 1.2 s;560 dash .5 1.2 s;941 gem 1.1 .95 b;941 blast .8 1.05 b',
 multiattack:'1175|0 gEng .9 1.05 a;430 dash .7 1.3 s;506 pn1 .8 1 b;628 pn2 .85 1.03 b;756 pn1 .85 .98 b;878 pn2 .9 1.05 b;1003 pn1 .95 1 b;1040 dash .8 1.1 s;1175 pnB 1.1 1 b;1249 star .75 1 b',
 terapagosrush:'1175|0 gem .5 1.1 a;0 gEng .8 1.1 a;430 dash .7 1.25 s;511 pn1 .8 1 b;520 gem .25 1.2 b;629 pn2 .85 1 b;809 pn1 .85 .97 b;890 pn2 .9 1 b;1017 pn1 .95 .95 b;1040 dash .8 1.1 s;1175 pnB 1.1 1 b;1249 gem .9 1 b',
 tapukoko:'900|0 gElec 1 1.05 a;500 orb .6 1.3 s;520 arc .5 1.1 s;900 thund 1 1.03 b',
 tapulele:'908|0 gPsy .9 1.1 a;500 orb .7 1.2 s;908 psy 1 1.1 b;908 heart .4 1.12 b',
 tapubulu:'904|0 ca3 1 .85 a;60 gRock .7 1.1 a;520 spin .8 .85 s;904 wood 1.1 1 b;904 hi3 .6 .9 b',
 tapufini:'903|0 gWat .9 1.1 a;520 fl2 1.1 1 s;903 splash 1 1 b;903 bubs .5 1 b',
 stardust:'901|0 gStar 1 1 a;500 petal .5 1.35 s;901 star 1 1.06 b;905 psy .4 1.2 b',
 sunsteel:'1076|0 gFire .7 1.05 a;100 gEng .9 1 a;690 dash 1.1 .9 s;690 jet .6 1.1 s;1076 clang .8 .95 b;1076 boom .8 1 b',
 moongeist:'914|0 gDark .9 1.1 a;0 gStar .4 .8 a;690 ghost 1 1 s;914 dark 1 1 b;930 moon .5 .9 b',
 prismlaser:'1026|0 gStar .8 1.1 a;150 gEng .7 1.2 a;690 light 1 1.06 s;1026 star .9 1 b;1026 boom .85 1.08 b;1040 gem .5 1 b',
 fleurcannon:'861|0 gStar .8 1 a;60 gSun .5 1.2 a;510 light .9 1.12 s;861 star .9 1.06 b;861 blast .7 1.1 b;900 petal .4 1.1 b',
 pyroball:'1103|0 gFire .8 1.1 a;542 kick 1 1 a;560 fl1 1.2 1 s;800 fall .6 1.1 b;1103 boom 1.05 1.03 b;1130 burn .6 1 b',
 zaciansword:'1240|0 shing 1 .95 a;470 spin .8 .85 s;703 sl1 1 .92 b;873 sl2 1 .92 b;1150 dive .6 1.2 b;1240 sword 1.15 .95 b;1401 holy .5 1 b',
 shieldbash:'907|0 gKi .9 .95 a;60 gStar .4 1 a;560 dash 1.1 .85 s;907 clang 1.15 1 b;907 slH .8 1 b',
 eternabeam:'1404|0 gDark .9 .85 a;120 gEng .9 .85 a;700 beam .95 .85 s;1040 roar .6 .8 b;1404 boom 1.15 .9 b;1410 dark .8 .85 b;1545 crash .5 .9 b;1705 crash .45 .85 b',
 voltdrive:'762|0 gElec 1 1.1 a;430 dash 1.1 1 s;440 arc .7 1.1 s;762 thund 1 1.03 b;765 slH .8 1 b',
 ruinwo:'910|0 gDark .8 1 a;560 fl3 1 .8 s;910 tox .9 .9 b;910 wood .7 .9 b',
 ruinchien:'560|0 gIce .9 .9 a;380 spin .9 .9 s;560 sword 1 1.05 b;740 shat .7 1 b',
 ruinting:'909|0 gRock 1 .92 a;560 orb .7 .7 s;880 rise .9 .85 b;909 crash 1.05 .92 b',
 ruinchi:'965|0 gFire .9 1 a;560 fl1 1.1 .95 s;700 fall .6 1.1 b;965 blast 1 1 b;1000 burn .7 1 b;1120 blast .5 1.1 b',
 collisioncourse:'675|0 gKi .8 .95 a;60 roar .5 1.25 a;440 dash 1.1 .85 s;675 pnB 1.1 .95 b;871 crash .6 .95 b;1011 crash .4 .85 b',
 okidogi:'825|0 gTox .8 1.05 a;60 gKi .7 1 a;560 dash 1 .9 s;825 pnB .95 1 b;900 tox .9 1.05 b',
 munkidori:'904|0 gPsy .9 .85 a;560 orb .7 .85 s;904 psy .9 .9 b;904 tox .6 1.1 b',
 fezandipiti:'900|0 feath .7 1.1 a;520 feath .8 1 s;900 feath 1 .95 b;900 tox .55 1.15 b;900 slM .7 1 b',
 pecharunt:'900|0 gTox .8 .85 a;540 chain 1 1.05 s;900 chain .7 .85 b;900 tox .9 .95 b;905 slM .8 .9 b'
};
const on=()=>{try{return !!S.meta.settings.sound&&!window.__sim;}catch(e){return false;}};
const panOf=x=>{try{return x==null?0:Math.max(-.7,Math.min(.7,(x/VW()-.5)*1.4));}catch(e){return 0;}};
const have=()=>{const e=SND.E['x:sg'];if(e&&e.buf)return true;if(on()&&(!e||(!e.r.length&&!e.dec)))SND.ready('x:sg',()=>{});return false;};
const read=s=>s.split(';').map(e=>{const p=e.trim().split(' ');return{t:+p[0],n:'v_'+p[1] in SND.NM?'v_'+p[1]:p[1],g:+p[2],r:+p[3],s:p[4]||'b'};}).sort((a,b)=>a.t-b.t);
T.daimonji2=T.daimonji; // 리자몽
const C={},plan=k=>C[k]||(C[k]=(a=>({hit:+a[0],ev:read(a[1])}))(T[k].split('|')));
/* 소리가 스피커까지 나가는 데 걸리는 시간만큼 살짝 먼저 내요 (블루투스는 너무 길어서 0.12초까지만) */
const lag=()=>{try{const c=AU.ctx;return Math.min(120,1000*(c.outputLatency||c.baseLatency||0));}catch(e){return 0;}};
/* 시간표대로 틀기: 소리를 한꺼번에 만들지 않고, 제 차례 바로 앞에서 하나씩 만들어요 */
function play(ev,o){const t0=performance.now(),L=lag(),mine=[];let i=0;
 (function step(){
  if(o.live&&!o.live()){mine.forEach(n=>SND.cut(n,.06));o.end&&o.end();return;}
  const now=performance.now()-t0;
  while(i<ev.length&&ev[i].t-L-now<70){const e=ev[i++];if(!on())continue;
   if(e.f){e.f();continue;}
   SND.fx(e.n,{g:e.g*o.g,rate:e.r*(o.rate||1),pr:1,vary:.03,delay:Math.max(0,(e.t-L-now)/1000),pan:e.s==='a'?o.a:o.b,sw:e.s==='s'?[o.a,o.b,.45]:null});if(o.live)mine.push(e.n);}
  if(i<ev.length||(o.live&&now<4000))setTimeout(step,Math.max(12,Math.min(o.live?160:1e9,(i<ev.length?ev[i].t:1e9)-L-(performance.now()-t0)-45)));else o.end&&o.end();})();}
/* ① 전용 기술 */
let live=0,nest=0;
function start(k,c){
 if(!T[k]||!on()||!have())return false;
 const few=SND.lite(),ok=(c.pw||1)>=1;
 if(live>=(c.mini||few?1:2))return false;                         // 여럿이 한꺼번에 쏘면 나머지는 짧은 타입 소리로
 const p=plan(k),a=panOf(c.x0),b=panOf(c.x1),g=(ok?1:.5)*(c.mini?.6:1);let ev=p.ev;
 if(few)ev=ev.filter(e=>e.g>=.45);                                // 느린 기기: 작은 소리는 빼요
 ev=ev.concat({t:p.hit,f:()=>{SKSND.own(1);                        // 가장 크게 맞는 순간: 콤보 '탁!' · 5성급 울림
   if(ok&&c.cb)SND.fx('cmb',{g:c.mini?.6:1,pr:1,pan:b,delay:.12});if(ok&&c.epic){SND.fx('epic',{g:.5,pr:1,vary:0,delay:.05});MUS.duck(1.2,.6);}}}).sort((x,y)=>x.t-y.t);
 live++;play(ev,{g,rate:ok?1:1.06,a,b,end:()=>{live--;}});return true;}
Object.keys(SIGFX).forEach(k=>{const f=SIGFX[k];if(typeof f!=='function'||!T[k])return;
 SIGFX[k]=function(c){if(nest)return f.apply(this,arguments);        // 다른 기술 연출을 빌려 쓰는 기술(테라클러스터 등)은 소리를 한 번만
  let y=false,p;try{y=start(k,c||{});if(y)SKSND.own(0);}catch(e){console.warn('sig-sfx',e);}
  nest=1;try{p=f.apply(this,arguments);}finally{nest=0;}
  if(y&&p&&p.then)p.then(()=>SKSND.own(2),()=>SKSND.own(2));return p;};});
/* ② 로그라이크 분기점 짧은 장면. 화면을 눌러 건너뛰면 소리도 같이 그쳐요 */
const RL={
 rlLunchFx:()=>'0 camp 1 1;230 poof .5 1.5;1000 munch 1 1;1900 heart .5 1',
 rlChestFx:k=>'60 creak 1 1;'+({gold:'880 coins 1.1 1;880 twk .8 1',relic:'880 star .55 1',trap:'890 blast 1 1'}[k]||'880 poof 1 1'),
 rlEggFx:h=>'250 shell .35 1.2;560 shell .4 1.15;990 shell 1 1;1690 shell 1 .85;1700 poof .8 1.2'+(h?';1720 star .45 1.1':';1720 twk .8 1'),
 rlGachaFx:()=>'470 thud .6 1.2;790 thud .3 1.35;880 hum .6 1.3;1700 star .55 1',
 rlSpringFx:()=>'100 bubs 1 1;600 bubs .7 1.15;1100 heart .7 1',
 rlTraderFx:()=>'150 gPsy .6 .9;560 gWind .9 1.1;1490 poof 1.2 .9',
 rlEvolveFx:()=>'80 light .45 1;950 gSun 1 1;1790 star .45 1',
 rlAltarFx:()=>'120 gPsy .9 1;620 gPsy .8 1.2;1240 holy .65 1',
 rlThornFx:()=>'150 petal .4 .8;800 stab .9 .9;940 stab .7 1.1;1080 stab .6 1;1490 coins 1 1',
 rlRuinsFx:ok=>'120 rumb .9 1;'+(ok?'790 holy .75 1':'800 arc 1.4 1;800 slM .6 1'),
 rlLabFx:k=>'120 hum 1 1;'+(k==='clone'?'980 laser .55 1.2;1010 twk .9 1;1090 twk .9 1.26':'890 gem .6 1;1490 coins .9 1'),
 rlNoelFx:k=>({share:'1000 munch .9 1;1750 heart .35 1',map:'120 page 1 1;1600 coins .9 1',away:'150 page 1 .9;500 dash .35 .7',bandage:'420 poof .35 1.6;1200 heart .6 1',potion:'330 bubs .8 1.2;1200 twk .8 1;1290 twk .8 1.26;1380 twk .8 1.5',charm:'150 gStar .8 .9;1190 moon .6 1',hug:'320 poof .3 1.5;950 heart .6 1',gift:'220 creak .5 1.4;990 star .55 1',win:'790 coins .9 1;800 twk .8 1',lose:'800 bubs .5 1.3'}[k]),
 rlCoinFlip:()=>'20 twk .8 1.1;60 spin .35 1.3;700 spin .3 1.1;1740 twk .5 .95'};
const scene=()=>document.getElementById('rlFx')||document.getElementById('rlCoin');
Object.keys(RL).forEach(n=>{const f=window[n];if(typeof f!=='function')return;
 window[n]=function(...a){const was=scene(),p=f.apply(this,a);try{const s=RL[n](...a),el=scene();if(s&&el&&el!==was&&on()&&have())play(read(s),{g:1,a:0,b:0,live:()=>scene()===el});}catch(e){}return p;};});
}catch(e){console.warn('sig-sfx',e);}})();
