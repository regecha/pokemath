/* ── 전용 기술 소리 · 로그라이크 짧은 장면 소리 ── (소리 묶음: snd/x-sg.js)
   대표 포켓몬의 전용 기술(85가지)은 '모으기 → 뻗어 나가기 → 명중' 장면마다 그 순간에 맞는 소리가 나요.
   · 한 줄 = '가장 크게 맞는 순간(ms)|시각 소리 크기 높이 자리; …'   자리: a 쏘는 쪽 · b 맞는 쪽 · s 쏘는 쪽에서 맞는 쪽으로 움직이며
   · 시각은 modules/sigfx.js 연출을 재서 맞춘 거예요. 연출 길이를 바꾸면 여기 시각도 같이 바꿔 주세요.
     (휘두르는 소리는 '맞는 순간'이 소리 안에 0.1초쯤 뒤에 있어서, 그만큼 먼저 시작해요: sl1·sl2·slX·sword·pnB·stab·rise·kick)
   · 오답(약한 공격)은 작게, 3연속 콤보와 5성급은 명중 순간에 한 겹 더 (modules/skill-sfx.js와 같은 규칙)
   · 소리를 아직 못 받았으면 타입 소리(skill-sfx.js)가 대신 나요.
   · q_ 로 시작하는 소리(snd/x-od.js)는 선생님이 '고치기 전'으로 고르신 기술의 그때 소리예요. stoneedgeL = 전설이 쓰는 스톤에지 */
(function(){try{
if(typeof SND==='undefined'||!window.SKSND)return;
const T={
 solarbeam:'1042|0 gSun 1 1 a;850 light 1 1 s;1020 star .85 1 b;1042 blast .8 1 b;1345 blast .3 .85 b',
 daimonji:'1825|0 gFire .9 1 a;460 fl1 1.1 1 s;812 hi1 .85 1 b;840 burn .9 1 b;1825 boom 1.05 1 b;2060 burn .45 .9 b',
 hydrocannon:'1360|0 gWat 1 1 a;490 hydro 1 1 s;717 splash .5 1.1 b;1360 splash 1.1 .92 b;1360 slH .8 1 b',
 bugbuzz:'1205|40 bug .5 1.12 a;440 bug .8 1 s;795 hi11 .45 1 b;928 hi11 .5 1.06 b;1060 hi11 .55 1.12 b;1205 hi11 1 1 b;1205 slM .9 1 b',
 crosspoison:'628|0 ca7 1 .9 a;306 sl1 .9 .94 b;443 sl2 .95 .94 b;628 tox 1 1 b;628 slM .5 1 b',
 bravebird:'597|0 gWind .9 1.15 a;230 dive 1 1.3 s;597 gust 1 1 b;597 slH .9 1 b;640 feath .7 1 b',
 thunder100k:'872|0 gElec 1 1 a;330 arc .55 1.05 a;640 arc .5 1.15 s;872 thund 1 1 b;1080 arc .5 .95 b;1300 arc .4 1.1 b',
 earthquake:'800|392 slH 1 .9 a;400 quake .95 1 s;800 crash 1 1 b;1080 crash .45 .85 b;1410 crash .3 .8 b',
 moonblast:'825|0 q_gStar .9 .92 a;440 q_orb .8 1.25 s;825 q_moon 1 1 b;825 q_slM .9 1 b',
 surf:'1360|0 gWat .7 .85 a;30 wave 1.05 1 s;1360 splash 1.05 .9 b;1360 slH .85 .92 b',
 psycho:'1792|60 gPsy 1 1 a;440 orb .75 1.1 s;800 hold .8 1 b;1792 psy 1.05 1 b;1792 slM .8 1 b',
 closecombat:'1310|0 gKi 1 1 a;499 pn1 .75 1 b;598 pn2 .75 1.05 b;680 pn1 .8 .97 b;764 pn2 .75 1.08 b;847 pn1 .8 1.02 b;930 pn2 .85 .97 b;1014 pn1 .8 1.08 b;1097 pn2 .85 1 b;1182 pn1 .9 1.05 b;1240 pnB 1.1 1 b;1612 crash .4 .9 b',
 sludgebomb:'975|0 gTox 1 1 a;430 fl7 1.1 .92 s;975 tox 1.1 1 b;975 slM .8 .9 b',
 icebeam:'1692|0 gIce .9 1 a;415 ice 1 1 s;675 frz .75 1 b;1080 frz .5 1.12 b;1692 shat 1.1 1 b;1692 slM .75 1 b',
 shadowball:'1075|0 gDark 1 1 a;640 fl13 1.1 1 s;1075 dark 1 1 b;1075 slM .5 .9 b',
 stoneedge:'1842|0 gRock 1 1 a;913 rise .6 1.08 b;1057 rise .65 1 b;1193 rise .75 1.05 b;1273 rise .7 .95 b;1337 rise 1 .85 b;1842 crash 1.05 1 b;2128 crash .4 .85 b',
 stoneedgeL:'1812|0 q_gRock 1 1 a;1020 q_rise .75 1.05 b;1135 q_rise .75 .97 b;1180 q_rise .8 1.1 b;1260 q_rise .8 .95 b;1340 q_rise .85 1.04 b;1420 q_rise .85 .92 b;1500 q_rise 1 .85 b;1812 q_crash 1.05 1 b',
 hyperbeam:'1490|60 roar .55 1.12 a;80 gEng 1 1 a;532 beam 1.05 1 s;757 blast .5 1 b;1490 boom 1.1 1 b;1775 crash .35 .9 b',
 xscissor:'877|180 shing .75 1.1 a;380 sl1 1 1 b;587 sl2 1 1 b;752 slX 1 1 b;877 blast .7 1.1 b',
 swift:'1600|0 gStar 1 1 a;500 dash .35 1.5 s;922 twk .6 1 b;1012 twk .65 1.12 b;1083 twk .7 1.26 b;1152 twk .65 1.33 b;1200 twk .7 1.12 b;1265 twk .75 1.5 b;1317 twk .7 1.26 b;1383 twk .75 1.33 b;1450 twk .75 1.5 b;1517 twk .8 1.68 b;1578 star 1.1 1 b;1600 slM .5 1.1 b',
 stormbolt:'1010|40 rumb 1 1 b;612 thund .55 1.18 b;795 thund .6 1.1 b;1010 thund 1.05 .95 b;1310 arc .45 .9 b;1450 arc .4 1.05 b',
 overheat:'1775|0 gFire 1 1 a;690 jet 1 1 s;945 blast .75 1 b;980 burn .8 .95 b;1775 boom 1.1 1 b;2060 burn .4 .9 b',
 blueflare:'1775|0 gFire 1 1.08 a;0 gStar .35 .8 a;690 jet 1 1.12 s;945 blast .75 1.08 b;980 burn .8 1.08 b;1775 boom 1.1 1.05 b;2060 burn .4 1 b',
 triattack:'980|0 ca1 1 1 a;150 ca4 1 1 a;310 ca5 1 1 a;560 orb .8 1.1 s;980 hi1 .75 1.05 b;980 blast .7 1 b;995 hi4 .75 1 b;1015 hi5 .8 1 b',
 ancientpower:'1726|0 gRock .9 1 a;250 gPsy .5 .75 a;1262 crash .4 1.2 b;1378 crash .45 1.12 b;1492 crash .5 1.16 b;1610 crash .55 1.05 b;1726 crash 1.05 .95 b;1726 slM .6 .9 b',
 outrage:'1775|90 roar 1 1 a;380 fl14 1.2 1 s;720 jet .7 .9 b;975 sl2 1 .85 b;1351 sl1 1 .85 b;1775 bite 1.1 1 b;1775 boom .85 1.05 b',
 darkpulse:'1095|0 gDark 1 .95 a;640 orb .9 .72 s;830 orb .7 .65 s;1095 dark 1.1 .97 b;1095 slM .5 .9 b;1395 dark .35 .82 b',
 megahorn:'778|50 gKi .9 1.05 a;460 dash 1.1 .9 s;708 pnB 1.05 1 b;800 hi11 .5 .9 b;1095 crash .35 1.1 b',
 aeroblast:'975|0 gWind 1 1 a;460 storm 1 1.1 s;975 gust 1.1 .92 b;975 slH .9 1 b;1280 gust .4 1.1 b',
 sacredfire:'945|0 gFire 1 1.05 a;420 jet .95 1.05 s;945 boom .95 1.05 b;945 holy .7 1 b',
 leafblade:'1300|0 leaf .9 1.05 a;470 spin .75 1 s;871 sl1 .85 1.05 b;989 sl2 .9 1.05 b;1129 sl1 .7 1.12 b;1181 slX .9 1.05 b;1300 hi3 .75 1 b;1560 leaf .6 1.1 b',
 aurasphere:'975|0 gKi .8 1.15 a;40 gEng .6 1.2 a;585 pn1 .45 .85 a;600 orb 1 1 s;975 blast 1 1 b;975 slM .6 1 b;980 psy .5 .85 b',
 dracometeor:'1427|0 roar .55 1.12 a;300 dive .6 1.2 a;600 fall .7 1.1 b;710 fall .75 1.04 b;800 fall .8 1.08 b;960 blast .8 1.08 b;1030 fall 1 .85 b;1045 blast .85 1 b;1145 blast .9 .95 b;1427 boom 1.15 .95 b;1710 blast .5 .85 b',
 cometpunch:'1842|0 gEng .8 .95 a;590 dash .7 1.2 s;714 pn1 .9 .9 b;732 hi16 .3 1.2 b;780 dash .7 1.25 s;864 pn2 .95 .9 b;882 hi16 .3 1.3 b;1013 pn1 1 .85 b;1032 hi16 .35 1.1 b;1480 fall 1 1.1 s;1842 clang .8 1 b;1842 boom .65 1.05 b',
 icelance:'1126|0 gIce 1 .95 a;550 stab .75 1 b;655 stab .75 1.08 b;747 stab .8 .95 b;857 stab .8 1.12 b;951 stab .85 1.02 b;1057 stab 1 .9 b;1126 slH .8 1 b;1126 frz .5 1.1 b;1412 shat 1 1 b',
 mistball:'1092|0 gPsy .8 .95 a;480 orb .7 1.15 s;850 gWind .4 1.1 b;1092 moon .9 1.06 b;1092 gust .6 1.1 b;1092 slM .5 1 b',
 luster:'1342|0 gStar .9 1.06 a;480 laser .7 .85 s;520 light .6 1.1 s;1018 blast .7 1.05 b;1018 gem .6 1 b;1321 star .55 1.06 b;1342 holy .85 1 b;1342 slM .7 1 b',
 originpulse:'1042|0 gWat 1 .9 a;470 laser .7 .9 s;525 splash .35 1.25 b;600 laser .7 .97 s;700 laser .72 1.03 s;800 laser .74 1.1 s;895 laser .76 1.16 s;990 laser .8 1.22 s;1042 splash 1.1 .9 b;1042 slH .9 1 b;1345 splash .4 1.1 b',
 gmsteel:'1010|0 quake .6 1.1 a;0 slH .6 .85 a;430 slH .8 .8 s;480 rise .6 1.15 b;640 rise .7 1.08 b;800 rise .8 1 b;1010 clang .8 .85 b;1010 crash 1 .95 b;1400 crash .3 .85 b',
 gmcannon:'1328|0 gWat 1 1 a;480 hydro .85 1.1 s;600 splash .4 1.2 b;636 hydro .5 1.25 s;792 hydro .5 1.15 s;900 splash .45 1.1 b;948 hydro .5 1.05 s;1100 splash .5 1.05 b;1328 splash 1.15 .9 b;1328 slH .9 1 b;1600 splash .4 1.1 b',
 precipice:'1376|0 quake .7 1.05 a;0 slH .7 .85 a;829 rise .75 1.05 b;927 rise .8 1 b;1023 rise .85 .95 b;1139 rise .9 .9 b;1237 rise .95 .85 b;1376 crash 1.05 .92 b;1380 burn .55 .9 b;1675 crash .35 .8 b',
 dragonascent:'1310|0 roar .9 1.05 a;400 gWind .8 1.2 a;840 dive 1.1 1 b;1310 boom 1.05 1 b;1320 roar .5 1.15 b;1625 crash .35 .9 b',
 wishstar:'1175|0 gStar .9 1.12 a;520 twk .8 1 a;610 twk .7 1.26 a;700 twk .6 1.5 a;790 fall .8 1.25 b;1153 star 1.1 1 b;1175 blast .8 1.05 b',
 psychoboost:'1060|0 gPsy 1 1.06 a;560 orb .9 1.05 s;1060 psy 1.1 1.05 b;1060 blast .6 1.1 b',
 blizzard:'1575|0 gIce .9 1.08 a;470 snow 1.05 1 s;1010 frz .9 .95 b;1575 shat .85 1.06 b;1575 slM .6 1 b',
 psyorb:'1090|0 gPsy 1 .92 a;520 orb .9 .95 s;800 hold .45 1.4 b;1090 psy 1.1 .92 b;1090 storm .5 1 b',
 heartwave:'1078|0 beat 1 1 a;560 orb .65 1.3 s;700 beat .5 1.1 s;1078 heart 1.1 1 b;1078 slM .8 1 b',
 willstar:'945|0 gEng .6 1.25 a;120 shing .5 1.1 a;560 spin .9 1.05 s;826 slX .85 1.05 b;945 slM .6 1 b;1255 star .7 1.1 b',
 roartime:'880|0 time 1 1 a;440 roar .95 .92 a;880 boom 1 1 b;1165 ghost .45 1.2 b',
 spacialrend:'383|0 gEng .8 1.1 a;383 tear 1.1 1 s;556 slX .7 .8 b;860 blast .8 .9 b',
 moonlight:'925|0 gStar .9 .85 a;560 orb .6 1.35 s;925 moon 1.05 1.06 b;925 slM .8 1 b',
 bubblepulse:'862|0 q_gWat .8 1.12 a;480 q_orb .6 1.3 s;862 q_splash .85 1.12 b;980 q_bubs .9 1 b',
 aquaspiral:'742|0 gWat 1 1.05 a;490 hydro .9 1.08 s;742 splash 1 1.02 b;742 slM .8 1 b;1478 splash .6 .92 b',
 petalstorm:'1025|0 gWind .7 1.1 a;440 petal 1 1 s;1025 petal .8 1.12 b;1025 gust .8 1.05 b;1025 slM .5 1.1 b;1240 leaf .45 1.1 b',
 judgment:'992|0 gem .45 .8 a;300 gSun .6 1.35 a;640 light .85 1.05 s;992 holy 1.1 1 b;992 boom .8 1.05 b',
 vgenerate:'890|0 gFire .9 1.1 a;540 dash .9 1 s;540 jet .6 1.15 s;890 boom 1.05 1.05 b;960 burn .8 1.05 b;1190 blast .4 .9 b',
 sacredsword:'1112|0 shing .9 1 a;380 sl1 .9 1 b;532 sl2 .9 1.05 b;673 sl1 .95 .95 b;825 sl2 .95 1 b;935 sword 1.05 1.1 b',
 tornadus:'1095|0 gWind 1 .92 a;500 storm 1.1 1 s;1095 gust 1 .95 b;1095 storm .8 .9 b;1095 slH .75 1 b;1395 arc .45 1 b;1590 arc .4 1.1 b',
 relicsong:'912|0 song 1.05 1 s;890 star .7 1 b;912 slM .8 1 b',
 shuriken:'1425|0 gWat .7 1.25 a;470 spin .7 1.1 s;572 sl1 .6 1.1 b;693 stab .45 1.2 b;773 sl2 .65 1.15 b;879 stab .45 1.1 b;957 sl1 .7 1.1 b;1040 spin .8 .85 s;1078 stab .45 1.2 b;1300 slX 1 1 b;1425 splash .75 1.1 b',
 venomblast:'958|0 gTox .9 .85 a;80 gDark .6 1 a;520 ghost .8 1.12 s;958 tox 1.1 .92 b;958 blast .8 .95 b',
 nightclaw:'1017|60 q_gDark .9 1.06 a;460 q_sl1 .95 .82 b;622 q_sl2 1 .8 b;805 q_slX .9 .82 b;1017 q_dark 1.05 1.05 b',
 diamondstorm:'960|0 gem .5 1 a;0 gStar .5 1 a;540 gem .5 1.2 s;560 dash .5 1.2 s;960 gem 1.1 .95 b;960 blast .8 1.05 b',
 multiattack:'1458|0 gEng .9 1.05 a;430 dash .7 1.3 s;543 pn1 .8 1 b;647 pn2 .85 1.03 b;763 pn1 .85 .98 b;881 pn2 .9 1.05 b;997 pn1 .9 1 b;1113 pn2 .95 .97 b;1290 dash .8 1.1 s;1388 pnB 1.1 1 b;1508 star .75 1 b',
 terapagosrush:'1108|0 gem .5 1.1 a;0 gEng .8 1.1 a;430 dash .7 1.25 s;543 pn1 .8 1 b;560 gem .3 1.2 b;647 pn2 .85 1 b;763 pn1 .9 .97 b;940 dash .8 1.1 s;1038 pnB 1.1 1 b;1120 gem .9 1 b;1410 crash .35 1.1 b',
 tapukoko:'922|0 gElec 1 1.05 a;500 orb .6 1.3 s;520 arc .5 1.1 s;922 thund 1 1.03 b;1228 arc .5 1 b',
 tapulele:'925|0 gPsy .9 1.1 a;500 orb .7 1.2 s;925 psy 1 1.1 b;925 heart .5 1.12 b',
 tapubulu:'922|0 leaf .8 .85 a;60 gRock .7 1.1 a;540 spin .8 .85 s;922 wood 1.1 1 b;922 slH .6 1 b;960 leaf .6 .95 b',
 tapufini:'922|0 gWat .9 1.1 a;520 fl2 1.1 1 s;700 hydro .6 .9 b;922 splash 1.05 .95 b;922 slM .6 .9 b;960 bubs .5 1 b;1228 splash .4 1.2 b',
 stardust:'925|0 gStar 1 1 a;500 petal .5 1.35 s;904 star 1 1.06 b;925 psy .4 1.2 b;1330 twk .55 1 b;1400 twk .55 1.26 b;1453 star .45 1.26 b',
 sunsteel:'858|0 gFire .7 1.05 a;20 gEng .9 1 a;560 dash 1.1 1.08 s;590 jet .6 1.1 s;858 clang .8 .95 b;858 boom .8 1 b;1143 burn .4 1 b',
 sunsteelAlt:'1075|0 gFire .7 1.05 a;100 gEng .9 1 a;690 jet .6 1.1 s;700 dash 1.1 .9 s;1075 clang .8 .95 b;1075 boom .8 1 b;1360 burn .4 1 b',
 moongeist:'925|0 gDark .9 1.1 a;0 gStar .4 .8 a;690 ghost 1 1 s;925 dark 1 1 b;925 slM .5 .9 b;935 moon .5 .9 b;1228 dark .4 .85 b',
 prismlaser:'1028|0 gStar .8 1.1 a;150 gEng .7 1.2 a;660 light 1 1.06 s;1006 star .9 1 b;1028 boom .85 1.08 b;1040 gem .5 1 b',
 fleurcannon:'878|0 gStar .8 1 a;60 gSun .5 1.2 a;500 light .9 1.12 s;857 star .9 1.06 b;878 blast .7 1.1 b;900 petal .5 1.1 b',
 pyroball:'1125|0 gFire .8 1.1 a;540 kick 1 1 a;570 fl1 1.2 1 s;800 fall .6 1.1 b;1125 boom 1.05 1.03 b;1130 burn .6 1 b',
 zaciansword:'1410|0 shing 1 .95 a;470 spin .8 .85 s;648 sl1 1 .92 b;823 sl2 1 .92 b;1150 dive .6 1.2 b;1205 sword 1.15 .95 b;1560 holy .5 1 b',
 shieldbash:'922|0 gKi .9 .95 a;60 gStar .4 1 a;560 dash 1.1 .85 s;922 clang 1.15 1 b;922 slH .8 1 b;1215 crash .35 1.1 b',
 eternabeam:'1425|0 gDark .9 .85 a;120 gEng .9 .85 a;700 beam .95 .85 s;1040 roar .6 .85 b;1425 boom 1.15 .9 b;1425 dark .8 .85 b;1725 crash .5 .9 b;1890 crash .45 .85 b',
 voltdrive:'760|0 gElec 1 1.1 a;430 dash 1.1 1 s;440 arc .7 1.1 s;760 thund 1 1.03 b;760 slH .8 1 b;1062 arc .5 1 b',
 ruinwo:'925|0 gDark .8 1 a;520 leaf .7 .8 s;925 tox .8 .9 b;925 wood .8 .9 b;1191 rise .45 .9 b',
 ruinchien:'742|0 gIce .9 .9 a;380 spin .9 .9 s;556 sword 1 1.05 b;742 shat .7 1 b;1030 shat .45 1.15 b',
 ruinting:'925|0 gRock 1 .92 a;620 fall .7 .8 s;906 rise .5 .9 b;925 crash .8 .92 b;925 bell .7 .92 b;1230 crash .35 1.1 b',
 ruinchi:'1142|0 gFire .9 1 a;560 fl1 1.1 .95 s;700 fall .6 1.1 b;975 blast .85 1 b;1000 burn .7 1 b;1142 boom .85 1.05 b',
 collisioncourse:'692|0 gKi .8 .95 a;60 roar .5 1.15 a;440 dash 1.1 .85 s;618 pnB 1.1 .95 b;859 rise .45 .85 b;1145 boom .8 1 b;1180 burn .7 1 b',
 okidogi:'922|0 gTox .8 1.05 a;60 gKi .7 1 a;600 dash 1 .9 s;852 pnB .95 1 b;940 tox .9 1.05 b',
 munkidori:'925|0 gPsy .9 .85 a;560 orb .7 .85 s;925 psy .9 .9 b;925 tox .6 1.1 b',
 fezandipiti:'922|0 feath .7 1.1 a;520 feath .8 1 s;922 feath 1 .95 b;922 tox .55 1.15 b;922 slM .7 1 b',
 pecharunt:'925|0 gTox .8 .85 a;395 chain 1 1.05 s;925 tox .9 .95 b;925 slM .8 .9 b;1325 clang .4 1.15 b;1325 dark .6 1.05 b',
 bodyrush:'1177|0 gEng .9 1.05 a;400 dash .7 1.3 s;463 pn1 .8 1 b;581 pn2 .85 1.03 b;697 pn1 .85 .98 b;815 pn2 .9 1.05 b;931 pn1 .95 1 b;1040 dash .8 1.1 s;1107 pnB 1.1 1 b;1227 star .75 1 b'
};
const on=()=>{try{return !!S.meta.settings.sound&&!window.__sim;}catch(e){return false;}};
const panOf=x=>{try{return x==null?0:Math.max(-.7,Math.min(.7,(x/VW()-.5)*1.4));}catch(e){return 0;}};
const have=p=>{p=p||'x:sg';const e=SND.E[p];if(e&&e.buf)return true;if(on()&&(!e||(!e.r.length&&!e.dec)))SND.ready(p,()=>{});return false;};
const was=k=>/ q_/.test(T[k]);   // 그때 소리를 쓰는 기술인지
const read=s=>s.split(';').map(e=>{const p=e.trim().split(' ');return{t:+p[0],n:'v_'+p[1] in SND.NM?'v_'+p[1]:p[1],g:+p[2],r:+p[3],s:p[4]||'b'};}).sort((a,b)=>a.t-b.t);
/* 멀티어택·메테오 드라이브는 몬스터 그림이 직접 날아가는 장면과, 그림이 없을 때 쓰는 장면의 시각이 달라요 (오른쪽이 그림이 없을 때) */
const BODY={multiattack:'bodyrush',terapagosrush:'bodyrush',sunsteel:'sunsteelAlt'},own=(k,c)=>{if(k==='stoneedge'&&c.k&&c.k.was)return'stoneedgeL';if(!BODY[k])return k;try{if(document.body.animate)for(const n of c.fromEl.querySelectorAll('img')){const r=n.getBoundingClientRect();if(r.width>8&&r.height>8)return k;}}catch(e){}return BODY[k];};
/* 교실 레이드처럼 힘 모으기를 건너뛰면(nocharge) 그림이 이만큼(ms) 먼저 나와요 → 소리도 같이 당겨요 */
const CUT={daimonji:490,fleurcannon:490,collisioncourse:410,sunsteel:450,sunsteelAlt:660,moongeist:660,prismlaser:660};
const C={},plan=k=>C[k]||(C[k]=(a=>({hit:+a[0],ev:read(a[1])}))(T[k].split('|')));
/* 기술 k가 [날아가기 시작하는 · 처음 닿는 · 가장 크게 맞는] 시각(ms, 힘 모으기를 건너뛸 때 기준). 거다이맥스의 가운데 한 방(ultfx.js)이 박자를 맞출 때 써요 */
SKSND.beat=k=>{if(!T[k])return null;const q=CUT[k]||0,p=plan(k),s=p.ev.find(e=>e.s==='s'),b=p.ev.find(e=>e.s==='b'),c=Math.min(b?b.t:p.hit,p.hit);return[Math.max(0,(s&&s.t<c?s.t:c-60)-q),Math.max(0,c-q),p.hit-q];};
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
 if(!T[k]||!on())return false;const w=own(k,c),od=was(w);if(!have(od?'x:od':''))return false;
 const few=SND.lite(),ok=(c.pw||1)>=1;
 if(live>=(c.mini||few?1:2))return false;                         // 여럿이 한꺼번에 쏘면 나머지는 짧은 타입 소리로
 const p=plan(w),a=panOf(c.x0),b=panOf(c.x1),g=(ok?1:.5)*(c.mini?.6:1),q=c.nocharge&&CUT[w]||0;let ev=p.ev;
 if(q)ev=ev.filter(e=>e.t>=q-150).map(e=>Object.assign({},e,{t:Math.max(0,e.t-q)}));
 if(few)ev=ev.filter(e=>e.g>=.45);                                // 느린 기기: 작은 소리는 빼요
 ev=ev.concat({t:p.hit-q,f:()=>{SKSND.own(1);                        // 가장 크게 맞는 순간: 콤보 '탁!' · 5성급 울림
   if(ok&&c.cb)SND.fx('cmb',{g:c.mini?.6:1,pr:1,pan:b,delay:.12});if(ok&&c.epic){SND.fx(od?'q_epic':'epic',{g:.5,pr:1,vary:0,delay:.05});MUS.duck(1.2,.6);}}}).sort((x,y)=>x.t-y.t);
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
 rlAltarFx:()=>'120 gPsy .9 1;620 gPsy .8 1.2;1190 holy .65 1',
 rlThornFx:()=>'150 petal .4 .8;800 stab .9 .9;940 stab .7 1.1;1080 stab .6 1;1490 coins 1 1',
 rlRuinsFx:ok=>'120 rumb .9 1;'+(ok?'740 holy .75 1':'800 arc 1.4 1;800 slM .6 1'),
 rlLabFx:k=>'120 hum 1 1;'+(k==='clone'?'980 laser .55 1.2;1010 twk .9 1;1090 twk .9 1.26':'890 gem .6 1;1490 coins .9 1'),
 rlNoelFx:k=>({share:'1000 munch .9 1;1750 heart .35 1',map:'120 page 1 1;1600 coins .9 1',away:'150 page 1 .9;500 dash .35 .7',bandage:'420 poof .35 1.6;1200 heart .6 1',potion:'330 bubs .8 1.2;1200 twk .8 1;1290 twk .8 1.26;1380 twk .8 1.5',charm:'150 gStar .8 .9;1190 moon .6 1',hug:'320 poof .3 1.5;950 heart .6 1',gift:'220 creak .5 1.4;990 star .55 1',win:'790 coins .9 1;800 twk .8 1',lose:'800 bubs .5 1.3'}[k]),
 rlCoinFlip:()=>'20 twk .8 1.1;60 spin .35 1.3;700 spin .3 1.1;1740 twk .5 .95'};
const scene=()=>document.getElementById('rlFx')||document.getElementById('rlCoin');
Object.keys(RL).forEach(n=>{const f=window[n];if(typeof f!=='function')return;
 window[n]=function(...a){const was=scene(),p=f.apply(this,a);try{const s=RL[n](...a),el=scene();if(s&&el&&el!==was&&on()&&have())play(read(s),{g:1,a:0,b:0,live:()=>scene()===el});}catch(e){}return p;};});
}catch(e){console.warn('sig-sfx',e);}})();
