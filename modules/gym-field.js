// ================= 체육관 필드맵 팝업 (끝없는 모험 필드맵 스타일) =================
// 리그 화면에서 체육관을 누르면 → 입구(덱·트레이너 스킬 오브젝트 + 문) → 체육관 내부 → 관장에게 말 걸기 → 전투
// 새 체육관은 GP_THEMES[체육관번호] 에 맵·오브젝트·대사만 추가하면 같은 흐름으로 열려요.
let GP_C=13,GP_R=11;const GP_T=32;
const GP_THEMES={
 1:{key:'wave',wave:1,noSign:1,emoji:'🌊',
  out:{title:'물결 체육관 입구',sub:'물결치는 수족관 궁전 앞에서 덱과 트레이너 스킬을 점검해요',start:[6,9],
   map:[
    "ttXXXXXXXXXtt",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXDXXXX,t",
    "t...........t",
    "t.F.......F.t",
    "to.ff...ff.ot",
    "twww.....wwwt",
    "twww.....wwwt",
    "ttttttttttttt"]},
  in:{title:'물결 체육관',sub:'수문을 돌려 물길을 열어요',start:[6,9],
   puz2:{valves:[{id:'R',x:3,y:8,col:'#ff5a5a',name:'빨강'},{id:'Y',x:6,y:8,col:'#ffd23f',name:'노랑'},{id:'B',x:9,y:8,col:'#4aa8ff',name:'파랑'}],
    ch:[{y:7,by:['R','Y']},{y:6,by:['Y','B']},{y:4,by:['B']}]},
   map:[
    "WWWWWWWWWWWWW",
    "MMNMMMMMMMNMM",
    "Pc....r....cP",
    "ww....r....ww",
    "wvvvvvvvvvvvw",
    "ww.........ww",
    "wvvvvvvvvvvvw",
    "wvvvvvvvvvvvw",
    "ww.........ww",
    "wwc.......cww",
    "WWWWWWDWWWWWW"]},
  objs:[
   {id:'deck',x:4,y:6,ic:'🃏',label:'덱 짜기',col:'#ffd66b'},
   {id:'skill',x:8,y:6,ic:'🛡️',label:'트레이너 스킬',col:'#9fe3ff'}],
  swimOut:[[183,2,8],[54,10,9]],
  swimIn:[[131,1,3],[54,11,3],[118,0,5],[116,12,7],[129,1,7],[118,11,9],[131,12,5]],
  leader:{x:6,y:2,partner:121,px:7,py:2,look:{hair:'#3aa0e8',skin:'#ffdcc0',top:'#25b4cc',pants:'#2c5ea3',shoe:'#ffffff',cap:'#3aa0e8',brim:'#3aa0e8',long:1,band:'#ffffff'}},
  talk:{
   first:['어서 와요, 도전자! 나는 물결 체육관 관장 {n}이에요. 🌊','물결처럼 서로를 돌봐 주는 포켓몬들이 기다리고 있었어요.','덱이랑 트레이너 스킬은 챙겨 왔나요? 준비됐다면 바로 시작해요!'],
   again:['어머, 또 왔네요! 이번에도 물결을 일으켜 볼까요? 🌊','배지가 있어도 봐주지 않을 거예요!']}
 }
};
GP_THEMES[0]={key:'rock',cls:'rock',rock:1,noSign:1,emoji:'🪨',
  out:{title:'바위 체육관 입구',sub:'암벽 요새 앞에서 덱과 트레이너 스킬을 단단히 다져 가요',start:[6,9],
   map:[
    "ttXXXXXXXXXtt",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXDXXXX,t",
    "to..,rrr,..ot",
    "t,.,.,r,.,.,t",
    "t,f...r...f,t",
    "to,...r...,ot",
    "t,,...r...,,t",
    "ttttttttttttt"]},
  in:{title:'바위 체육관',sub:'바위를 밀어 구덩이를 메우면 관장에게 가는 길이 열려요',start:[6,9],
   puz:{boulders:[[3,6],[9,6]]},
   map:[
    "WWWWWWWWWWWWW",
    "MMNMMMMMMMNMM",
    "Pk....r....kP",
    "RR....r....RR",
    "RRRRRRhRRRRRR",
    "RRRRRRhRRRRRR",
    "R...........R",
    "R...........R",
    "R...........R",
    "Rk.........kR",
    "WWWWWWDWWWWWW"]},
  objs:[
   {id:'deck',x:4,y:6,ic:'🃏',label:'덱 짜기',col:'#ffd66b'},
   {id:'skill',x:8,y:6,ic:'🛡️',label:'트레이너 스킬',col:'#ffb066'}],
  monsOut:[[74,2,5],[111,10,5],[75,2,8],[185,10,8]],
  monsIn:[[74,3,2],[75,9,2],[111,10,3],[185,4,2]],
  leader:{x:6,y:2,partner:76,px:7,py:2,look:{hair:'#7a4a2b',skin:'#f2c8a0',top:'#b08050',pants:'#5c4a38',shoe:'#3a2a22',cap:'#f0b43a',brim:'#c98a1c',long:0,band:'#8a5a1c'}},
  talk:{
   first:['흥! 잘 왔다, 도전자! 나는 바위 체육관 관장 {n}이다. 🪨','내 포켓몬들은 바위처럼 단단하다. 웬만한 공격은 끄떡도 안 해!','덱이랑 트레이너 스킬은 챙겼나? 준비가 됐다면 바로 붙어 보자!'],
   again:['오, 또 왔군! 이번에도 이 단단한 벽을 넘을 수 있겠나? 🪨','배지가 있어도 봐주지 않는다!']}
 };
GP_THEMES[3]={key:'forest',cls:'forest',forest:1,noSign:1,emoji:'🌳',
  out:{title:'숲 체육관 입구',sub:'거목 나무집 앞에서 덱과 트레이너 스킬을 점검하고 들어가요',start:[6,9],
   map:[
    "ttXXXXXXXXXtt",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXDXXXX,t",
    "t,f.......f,t",
    "t,,.......,,t",
    "to,,.....,,ot",
    "tww,.....,wwt",
    "tww,.....,wwt",
    "ttttttttttttt"]},
  in:{title:'숲 체육관',sub:'반딧불이의 빛 순서를 기억해요',start:[6,9],
   puz4:{shrooms:[[3,8,'#ff5a6a'],[5,8,'#ffd23f'],[7,8,'#5ab4ff'],[9,8,'#c37aff']],stump:[5,9],gate:[6,5]},
   map:[
    "WWWWWWWWWWWWW",
    "MMNMMMMMMMNMM",
    "Pk....r....kP",
    "RR....r....RR",
    "R,....r....,R",
    "wwwwwwTwwwwww",
    "R,....r....,R",
    "RR.t..r..t.RR",
    "RR....r....RR",
    "R,.t..r..t.,R",
    "WWWWWWDWWWWWW"]},
  objs:[
   {id:'deck',x:4,y:6,ic:'🃏',label:'덱 짜기',col:'#ffe066'},
   {id:'skill',x:8,y:6,ic:'🛡️',label:'트레이너 스킬',col:'#9df0a0'}],
  monsOut:[[69,2,5],[46,10,6],[102,3,9],[12,9,7]],
  monsIn:[[69,3,2],[46,9,2],[114,2,4],[12,10,6],[102,10,8]],
  leader:{x:6,y:2,partner:45,px:7,py:2,look:{hair:'#3fae5a',skin:'#f6d3b0',top:'#4ea04a',pants:'#8a5a2a',shoe:'#6b4a2a',cap:'#2f8f4e',brim:'#1f6a38',long:1,band:'#ffe066'}},
  talk:{
   first:['어서 와, 도전자! 나는 숲 체육관 관장 {n}이야. 🌳','여기선 모든 게 천천히 자란단다. 포켓몬도, 트레이너도 말이야.','광합성으로 힘을 모으고 쑥쑥 자라나는 포켓몬들, 쉽게 쓰러지지 않을걸?','덱이랑 트레이너 스킬은 점검했니? 준비됐다면 승부해 보자!'],
   again:['어머, 또 왔구나! 숲은 언제나 활짝 열려 있어. 🌳','배지가 있어도 봐주지 않을 거야!']}
};
GP_THEMES[2]={key:'elec',cls:'elec',elec:1,noSign:1,emoji:'⚡',
  out:{title:'번개 체육관 입구',sub:'테슬라 코일이 솟은 발전소 앞에서 덱과 트레이너 스킬을 충전해요',start:[6,9],
   map:[
    "ttXXXXXXXXXtt",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXDXXXX,t",
    "t,f.......f,t",
    "t,,.......,,t",
    "to,f.....f,ot",
    "t,,,.....,,,t",
    "to,,.....,,ot",
    "ttttttttttttt"]},
  in:{title:'번개 체육관',sub:'전류를 이어 문을 열어요',start:[6,9],
   puz3:{plates:[[4,9],[7,9],[10,9]],gate1:[10,8],gate2:[2,4],panels:[[4,5,2],[6,5,3],[8,5,1]]},
   map:[
    "WWWWWWWWWWWWW",
    "MMNMMMMMMMNMM",
    "Pk....r....kP",
    "RR....r....RR",
    "RRGRRRRRRRRRR",
    "RR.........RR",
    "RR.........RR",
    "RRRRRRRRRRrRR",
    "RRRRRRRRRRGRR",
    "RRkkp..p..pRR",
    "WWWWWWDWWWWWW"]},
  objs:[
   {id:'deck',x:4,y:6,ic:'🃏',label:'덱 짜기',col:'#ffe066'},
   {id:'skill',x:8,y:6,ic:'🛡️',label:'트레이너 스킬',col:'#9fe8ff'}],
  monsOut:[[81,2,5],[100,10,6],[179,3,7],[25,9,7]],
  monsIn:[[81,3,2],[100,9,2],[25,5,2],[179,8,3]],
  leader:{x:6,y:2,partner:135,px:7,py:2,look:{hair:'#ffd23f',skin:'#ffdcc0',top:'#f5c518',pants:'#3a3f52',shoe:'#ffffff',cap:'#ffd23f',brim:'#e0a000',long:0,band:'#2b2140'}},
  talk:{
   first:['찌릿찌릿! 잘 왔어, 도전자! 나는 번개 체육관 관장 {n}야! ⚡','우리 포켓몬들은 나오자마자 번개처럼 먼저 공격해!','덱이랑 트레이너 스킬은 충전 완료? 준비됐다면 바로 승부다!'],
   again:['오, 또 왔네! 이번엔 감전 안 당하게 조심해! ⚡','배지가 있어도 봐주지 않아!']}
};
GP_THEMES[4]={key:'mist',cls:'mist',mist:1,fog:1,noSign:1,emoji:'🌫️',
  out:{title:'안개 체육관 입구',sub:'안개 낀 유령의 저택 앞에서 덱과 트레이너 스킬을 점검해요',start:[6,9],
   map:[
    "ttXXXXXXXXXtt",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXDXXXX,t",
    "to,f.....f,ot",
    "tt,,.....,,tt",
    "t,o,.....,o,t",
    "twww.....wwwt",
    "tww,.....,wwt",
    "ttttttttttttt"]},
  in:{title:'안개 체육관',sub:'짙은 안개 속에서 길을 잃지 말아요',start:[6,9],puz5:1,
   map:[
    "WWWWWWWWWWWWW",
    "MMNMMMMMMMNMM",
    "Pk....r....kP",
    "RR..x......RR",
    "RRRRRRRRRR.RR",
    "RR.......R.RR",
    "RR.RRRRR.R.RR",
    "RR.R..x....RR",
    "RR.RRRRRRR.RR",
    "RR.....R..xRR",
    "WWWWWWDWWWWWW"]},
  objs:[
   {id:'deck',x:4,y:6,ic:'🃏',label:'덱 짜기',col:'#e0c2ff'},
   {id:'skill',x:8,y:6,ic:'🛡️',label:'트레이너 스킬',col:'#a8f0d6'}],
  swimOut:[[109,2,8],[200,10,8]],
  monsOut:[[92,3,6],[41,9,6]],
  monsIn:[[41,3,2],[200,9,2],[88,4,2],[109,8,2]],
  leader:{x:6,y:2,partner:94,px:7,py:2,look:{hair:'#b07cff',skin:'#f6dcc8',top:'#5a3a8a',pants:'#2a2040',shoe:'#1a1428',cap:'#6b3fa0',brim:'#4a2a78',long:1,band:'#ffd1ff'}},
  talk:{
   first:['후후… 안개 속에서 길을 잃지 않고 잘도 왔네. 나는 안개 체육관 관장 {n}이야. 🌫️','독과 유령은 보이지 않는 곳에서 슬금슬금 다가오지… 조심하는 게 좋을 거야.','덱이랑 트레이너 스킬은 점검했어? 준비됐다면… 안개 속에서 승부하자!'],
   again:['어머, 또 왔네? 안개는 언제나 널 기다리고 있었어. 🌫️','배지가 있어도… 방심하면 홀리는 건 순식간이야!']}
};
GP_THEMES[5]={key:'dream',cls:'dream',dream:1,noSign:1,emoji:'🔮',
  out:{title:'환상 체육관 입구',sub:'꿈의 성에서 덱과 트레이너 스킬을 점검하고 들어가요',start:[6,9],
   map:[
    "ttttttttttttt",
    "t,,XXXXXXX,,t",
    "t,,XXXXXXX,,t",
    "t,,XXXDXXX,,t",
    "t,f.......f,t",
    "t,,.......,,t",
    "to,,.....,,ot",
    "t,,,.....,,,t",
    "tww,.....,wwt",
    "tww,.....,wwt",
    "ttttttttttttt"]},
  in:{title:'환상 체육관',sub:'거울 너머로 이어지는 꿈의 발판을 찾아요',start:[6,9],puz6:1,
   map:[
    "WWWWWWWWWWWWW",
    "MMNMMMNMMMNMM",
    "Pk....r....kP",
    "Y..z..r....%Y",
    "YYYYYYYYYYYYY",
    "Y.#...r.&...Y",
    "Y...%z.....@Y",
    "YYYYYYYYYYYYY",
    "Y..@..r..#..Y",
    "Y$....r...&$Y",
    "WWWWWWDWWWWWW"]},
  objs:[
   {id:'deck',x:4,y:4,ic:'🃏',label:'덱 짜기',col:'#ffb3e6'},
   {id:'skill',x:8,y:4,ic:'🛡️',label:'트레이너 스킬',col:'#b3e6ff'}],
  swimOut:[[196,2,8],[63,10,9]],
  monsOut:[[35,3,6],[39,9,6]],
  monsIn:[[35,3,2],[39,9,2],[64,4,2],[122,8,2]],
  leader:{x:6,y:2,partner:65,px:7,py:2,look:{hair:'#ff9ad5',skin:'#ffe4d4',top:'#c9a6ff',pants:'#6a4aa8',shoe:'#ffffff',cap:'#ffb3e6',brim:'#ff8ad0',long:1,band:'#ffffff'}},
  talk:{
   first:['어서 와요, 꿈꾸는 도전자님. 나는 환상 체육관 관장 {n}예요. 🔮','여기선 카드가 춤추고, 상처는 반짝이는 빛 속에서 스르르 사라져요.','덱이랑 트레이너 스킬은 챙겼나요? 환상이 깨지기 전에… 승부해요!'],
   again:['어머, 또 꿈을 꾸러 왔군요? 🔮','배지가 있어도 환상은 호락호락하지 않아요!']}
};
GP_THEMES[6]={key:'fire',cls:'fire',fire:1,noSign:1,emoji:'🔥',
  out:{title:'불꽃 체육관 입구',sub:'용암 대장간 앞에서 덱과 트레이너 스킬을 달궈 가요',start:[6,9],
   map:[
    "ttXXXXXXXXXtt",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXDXXXX,t",
    "t,f.......f,t",
    "t,,.......,,t",
    "to,,.....,,ot",
    "tww,.....,wwt",
    "tww,.....,wwt",
    "ttttttttttttt"]},
  in:{title:'불꽃 체육관',sub:'가라앉는 돌 발판으로 용암을 건너요',start:[6,9],puz7:{gate:'G',gy:3,need:3},
   map:[
    "WWWWWWWWWWWWW",
    "MMNMMMNMMMNMM",
    "Pk....r....kP",
    "wGGGGGGGGGGGw",
    "w^~~^^^^~~~^w",
    "w~!^~^^^^~!^w",
    "w~^^^^^~^^^^w",
    "w~^^^^^~~~!^w",
    "w.....r.....w",
    "w.k...r...k.w",
    "WWWWWWDWWWWWW"]},
  objs:[
   {id:'deck',x:4,y:6,ic:'🃏',label:'덱 짜기',col:'#ffd66b'},
   {id:'skill',x:8,y:6,ic:'🛡️',label:'트레이너 스킬',col:'#ffb37a'}],
  swimOut:[[219,2,8],[218,10,9]],
  monsOut:[[77,3,7],[58,9,7]],
  swimIn:[[219,0,5],[218,12,7]],
  monsIn:[[77,3,2],[58,9,2],[126,2,8],[240,10,8]],
  leader:{x:6,y:2,partner:59,px:7,py:2,look:{hair:'#ff5a2a',skin:'#ffdcc0',top:'#c4301c',pants:'#3a2a30',shoe:'#ffd23f',cap:'#c4301c',brim:'#8a1a10',long:1,band:'#ffd23f'}},
  talk:{
   first:['으하하! 잘 왔다, 도전자! 나는 불꽃 체육관 관장 {n}이다! 🔥','여긴 용암이 끓는 대장간이야. 불씨와 주먹으로 승부한다!','덱이랑 트레이너 스킬은 달궈 왔나? 준비됐다면 활활 붙어 보자!'],
   again:['오, 또 왔군! 이번에도 뜨겁게 붙어 보자! 🔥','배지가 있어도 불꽃은 봐주지 않는다!']}
};
GP_THEMES[7]={key:'dragon',cls:'dragon',dragon:1,noSign:1,emoji:'🐲',
  out:{title:'용의 체육관 입구',sub:'용의 신전 앞에서 덱과 트레이너 스킬을 단단히 다져 가요',start:[6,9],
   map:[
    "ttXXXXXXXXXtt",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXXXXXX,t",
    "t,XXXXDXXXX,t",
    "t,f.......f,t",
    "t,,.......,,t",
    "to,,.....,,ot",
    "tww,.....,wwt",
    "tww,.....,wwt",
    "ttttttttttttt"]},
  in:{title:'용의 체육관',sub:'용의 비늘 문양을 맞춰 봉인을 풀어요',start:[6,9],
   puz8:{gy:3,dials:[[3,6],[5,6],[7,6],[9,6]],plaque:[5,4],rules:[[1,0,2,0],[2,1,0,0],[0,0,1,2],[0,2,0,1]],init:[3,2,1,1],target:[0,1,0,3]},
   map:[
    "WWWWWWWWWWWWW",
    "MMNMMMNMMMNMM",
    "PA....r....AP",
    "wGGGGGGGGGGGw",
    "w.....r.....w",
    "w..A..r..A..w",
    "w.....r.....w",
    "w.k...r...k.w",
    "w.....r.....w",
    "w..A..r..A..w",
    "WWWWWWDWWWWWW"]},
  objs:[
   {id:'deck',x:4,y:6,ic:'🃏',label:'덱 짜기',col:'#ffd66b'},
   {id:'skill',x:8,y:6,ic:'🛡️',label:'트레이너 스킬',col:'#b9a6ff'}],
  swimOut:[[230,2,8],[147,10,9]],
  monsOut:[[148,3,7],[330,9,7]],
  swimIn:[[230,0,5],[130,12,7]],
  monsIn:[[148,2,4],[445,10,4],[373,2,8],[887,10,8]],
  leader:{x:6,y:2,partner:149,px:7,py:2,look:{hair:'#a58bff',skin:'#ffdcc0',top:'#33357a',pants:'#1f2147',shoe:'#ffd23f',cap:'#5a45c8',brim:'#ffd23f',long:1,band:'#ffd23f'}},
  talk:{
   first:['크르릉… 잘 왔다, 도전자여! 나는 용의 체육관 관장 {n}이다! 🐲','용은 쉽게 고개를 숙이지 않는다. 드래곤의 기세와 강철 같은 비늘로 너를 시험하겠다!','덱이랑 트레이너 스킬은 단단히 챙겼나? 준비됐다면 용의 숨결 속으로 들어와라!'],
   again:['오, 다시 왔구나! 용의 기세는 한 번 졌다고 꺾이지 않는다! 🐲','배지가 있어도 용은 봐주지 않는다!']}
};
GP_THEMES[8]={key:'champion',cls:'champion',champion:1,noSign:1,emoji:'🏆',
  out:{title:'챔피언 리그 입구',sub:'8개의 배지를 모은 자만이 서는 황금빛 무대 앞이에요',start:[6,9],
   map:[
    "ttXXXXXXXXXtt",
    "tgXXXXXXXXXgt",
    "tgXXXXXXXXXgt",
    "tgXXXXXXXXXgt",
    "tgXXXXDXXXXgt",
    "tgk,..r..,kgt",
    "tg,...r...,gt",
    "tw,...r...,wt",
    "tww,..r..,wwt",
    "tww,..r..,wwt",
    "ttttttttttttt"]},
  in:{title:'챔피언의 전당',sub:'붉은 카펫 끝, 황금 무대 위에서 챔피언이 기다려요',start:[6,9],
   map:[
    "WWWWWWWWWWWWW",
    "MMNMMMNMMMNMM",
    "P....ddd....P",
    "0GGGGGGGGGGG4",
    ".P.*..*..*.P.",
    "1...k.r.k...5",
    ".P..*.r.*..P.",
    "2*..k.*.k...6",
    ".P.*..r....P.",
    "3.....r.....7",
    "WWWWWWDWWWWWW"],puz14:{plates:[[8,6],[1,7],[6,4],[9,4],[3,8],[3,4],[6,7],[4,6]],gy:3}},
  objs:[
   {id:'deck',x:4,y:8,ic:'🃏',label:'덱 짜기',col:'#ffd66b'},
   {id:'skill',x:8,y:8,ic:'🛡️',label:'트레이너 스킬',col:'#ff9aa8'}],
  swimOut:[[131,1,8],[130,11,9]],
  monsOut:[[6,3,6],[9,9,6]],
  swimIn:[],
  monsIn:[[3,2,5],[65,10,5],[248,2,8],[94,10,8]],
  leader:{x:6,y:2,partner:149,px:7,py:2,look:{hair:'#ffb02e',skin:'#ffdcc0',top:'#c8102e',pants:'#16224f',shoe:'#ffd23f',cap:'#16224f',brim:'#ffd23f',long:1,band:'#ffd23f'}},
  talk:{
   first:['잘 왔다, 도전자여. 8개의 배지를 모아 이 챔피언의 전당까지 오다니… 대단하구나! 🏆','나는 이 리그의 {n}이다! 배지 {b}/8개… 여기가 모든 도전의 끝이다.','덱과 트레이너 스킬은 마지막으로 점검했나? 모든 타입을 다루는 나에게는 한순간의 방심도 통하지 않는다!'],
   again:['또 왔구나! 챔피언의 자리는 한 번 이겼다고 끝나지 않는다. 🏆','영광은 지켜 내는 자의 것이다. 이번에도 전력으로 간다!']}
};
let GP=null;
const gpRnd=(x,y,k)=>{let h=(x*374761393+y*668265263+k*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);return(((h^(h>>>16))>>>0)%100000)/100000;};
const GP_WALK=new Set(['.',',','f','r','b','g','d','p','q','x','@','#','$','%','&','~','^','!','=',';','*','+']);
function gpCss(){if(document.getElementById('gp-css'))return;const st=document.createElement('style');st.id='gp-css';st.textContent=`
.gpWrap{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:0;background:radial-gradient(ellipse at 50% 30%,rgba(30,80,140,.94),rgba(8,18,42,.9));animation:gpIn .25s ease-out;font-family:'Jua','Galmuri11',sans-serif;color:#fff}
@keyframes gpIn{from{opacity:0}to{opacity:1}}
.gpBox{width:min(100%,calc((var(--vh,100vh) - 230px)*13/11));height:100%;display:flex;flex-direction:column;gap:6px}
.gpHead{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.gpHead h3{flex:1;min-width:0;margin:0;font-size:20px;text-shadow:0 2px 0 rgba(0,0,0,.35);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gpChip{background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.35);border-radius:999px;padding:2px 9px;font-size:13px;white-space:nowrap;transition:.2s}
.gpChip.ok{background:#2fb673;border-color:#c4f7dc}
.gpX{width:34px;height:34px;border-radius:50%;background:#ff5a5f;border:2px solid #fff;color:#fff;font-size:18px;line-height:1;box-shadow:0 3px 0 rgba(0,0,0,.3);flex:none}
.gpStage{--tw:28px;position:relative;width:100%;aspect-ratio:13/11;border:4px solid #2b2140;border-radius:10px;overflow:hidden;box-shadow:0 0 0 3px #2a5a96,0 14px 34px rgba(0,0,0,.5);background:#123;touch-action:none;cursor:pointer}
.gpStage canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:block}
.gpStage::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:900;background:radial-gradient(ellipse at 50% 50%,transparent 58%,rgba(0,10,40,.38) 100%)}
.gpEnt{position:absolute;inset:0;pointer-events:none}
.gpE{position:absolute;transition:left .15s linear,top .15s linear,transform .13s ease-out}.gpE.jump{transform:translateY(-34%)}
.gpShade{background-size:100% 100%;background-repeat:no-repeat;image-rendering:pixelated;pointer-events:none;opacity:.88;filter:drop-shadow(0 0 6px #b79bff);animation:gpShF 1.6s ease-in-out infinite alternate}@keyframes gpShF{0%{translate:0 0}100%{translate:0 -2px}}.gpValve.zap{animation:gpZap .35s steps(2) 2}@keyframes gpZap{0%{filter:brightness(3) hue-rotate(40deg)}100%{filter:none}}.gpValve{background-size:100% 100%;background-repeat:no-repeat;image-rendering:pixelated;filter:drop-shadow(0 2px 0 rgba(0,0,0,.3));cursor:pointer}.gpValve.on{filter:drop-shadow(0 0 5px #fff) drop-shadow(0 2px 0 rgba(0,0,0,.3))}.gpLamp{display:flex;align-items:center;justify-content:center;gap:2px;pointer-events:none}.gpLamp i{display:block;width:30%;aspect-ratio:1;border-radius:50%;border:1px solid #0008;box-shadow:0 0 3px #fff8}.gpLamp.open i{box-shadow:0 0 5px #7dffa8}.gpBoulder{background-size:100% 100%;background-repeat:no-repeat;image-rendering:pixelated;filter:drop-shadow(0 2px 0 rgba(0,0,0,.3))}.gpBoulder.fall{transition:left .15s linear,top .15s linear,transform .35s ease-in,opacity .35s;transform:scale(.3);opacity:0}
.gpToast{position:absolute;left:50%;bottom:9%;transform:translateX(-50%);z-index:900;background:rgba(40,24,10,.92);color:#ffe9b8;border:2px solid #d9a24a;border-radius:10px;padding:4px 10px;font-size:clamp(11px,calc(var(--gs,1)*2.4px + 6px),15px);line-height:1.35;text-align:center;white-space:normal;word-break:keep-all;max-width:88%;box-sizing:border-box;pointer-events:none;animation:gpToastA 1.9s ease forwards}@keyframes gpToastA{0%{opacity:0;transform:translate(-50%,6px)}12%{opacity:1;transform:translate(-50%,0)}80%{opacity:1}100%{opacity:0}}
#gpRst{background:#8a5a1c!important;color:#fff!important}
.gpE img.gpSpr{position:absolute;left:-12%;bottom:-6%;width:124%;image-rendering:pixelated;filter:drop-shadow(1px 0 0 #2d2236) drop-shadow(-1px 0 0 #2d2236) drop-shadow(0 1px 0 #2d2236) drop-shadow(0 -1px 0 #2d2236)}
.gpE img.gpSpr.fl{transform:scaleX(-1)}
.gpE img.gpSpr.gpAtl{filter:drop-shadow(0 1px 0 rgba(20,10,40,.35));width:120%;left:-10%}
.gpE.walk img.gpSpr.gpAtl,.gpE.walk img.gpSpr.gpAtl.fl{animation:none}
.gpE .gpMon{position:absolute;left:-8%;bottom:0;width:116%;height:116%;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 2px 0 rgba(0,0,0,.25))}
.gpE::before{content:'';position:absolute;left:14%;right:14%;bottom:2%;height:16%;border-radius:50%;background:rgba(0,20,50,.28)}
.gpE.gpSwim::before{display:none}
.gpE.gpSwim{animation:gpBobW 2.4s ease-in-out infinite}
@keyframes gpBobW{0%,100%{transform:translateY(0)}50%{transform:translateY(-8%)}}
.gpE.walk .gpSpr,.gpE.walk .gpMon{animation:gpStep .15s steps(2) infinite}
@keyframes gpStep{0%{transform:translateY(0)}50%{transform:translateY(-8%)}}
.gpE img.gpSpr.fl.walk,.gpE.walk img.gpSpr.fl{animation:gpStepF .15s steps(2) infinite}
@keyframes gpStepF{0%{transform:scaleX(-1) translateY(0)}50%{transform:scaleX(-1) translateY(-8%)}}
.gpE .gpIdle{animation:gpIdle 1.4s ease-in-out infinite}
.gpE.gpHop .gpMF{animation:gpHop .6s ease-out}@keyframes gpHop{0%{transform:translateY(0)}25%{transform:translateY(-22%)}50%{transform:translateY(0)}70%{transform:translateY(-10%)}100%{transform:translateY(0)}}
.gpMF{position:relative;display:block;width:100%;height:100%;opacity:0;transition:opacity .28s ease-out}.gpMF.on{opacity:1}.gpE .gpMonC{position:absolute;left:0;right:0;bottom:6.25%;margin:0 auto;height:auto;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated;filter:drop-shadow(0 2px 0 rgba(0,0,0,.25))}.gpE.walk .gpMonC{animation:gpStep .15s steps(2) infinite}
@keyframes gpIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-4%)}}
.gpObj .gpPed{position:absolute;left:8%;right:8%;bottom:2%;height:46%;border-radius:20% 20% 12% 12%;background:linear-gradient(#f4ecd8,#cdbf9c);border:2px solid #7a6a48;box-shadow:0 2px 0 rgba(0,0,0,.3)}
.gpObj .gpIc{position:absolute;left:0;right:0;bottom:36%;text-align:center;font-size:calc(var(--tw)*.78);line-height:1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.3));animation:gpFloat 1.6s ease-in-out infinite}
.gpObj::after{content:'';position:absolute;left:-6%;right:-6%;bottom:-4%;height:70%;border-radius:50%;background:radial-gradient(circle,var(--c) 0,transparent 68%);opacity:.55;animation:gpGlow 1.6s ease-in-out infinite;z-index:-1}
@keyframes gpFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10%)}}
@keyframes gpGlow{0%,100%{opacity:.35}50%{opacity:.75}}
.gpObj .gpLb,.gpDoorLb{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:1px;background:rgba(20,40,80,.88);border:1.5px solid #fff;border-radius:999px;padding:1px 7px;font-size:max(9px,calc(var(--tw)*.34));white-space:nowrap;font-style:normal;color:#fff;text-shadow:none}
.gpDoorGlow{position:absolute;pointer-events:none;border-radius:50%;background:radial-gradient(circle,rgba(255,240,170,.85),transparent 68%);animation:gpGlow 1.4s ease-in-out infinite;z-index:2}
.gpSign{position:absolute;pointer-events:none;z-index:3;display:flex;align-items:center;justify-content:center;background:linear-gradient(#fff7dc,#f1dfa6);border:2px solid #7a5a2a;border-radius:6px;box-shadow:0 2px 0 rgba(0,0,0,.35);color:#1d5fae;font-size:max(10px,calc(var(--tw)*.5));white-space:nowrap}
.gpTitle{position:absolute;left:0;right:0;top:12%;z-index:950;text-align:center;pointer-events:none;animation:gpTit 2.2s ease forwards;text-shadow:0 3px 0 rgba(0,0,0,.45)}
.gpTitle b{display:block;font-size:max(18px,calc(var(--tw)*.95));font-weight:400}
.gpTitle small{display:block;font-size:max(11px,calc(var(--tw)*.4));opacity:.92;margin-top:3px}
@keyframes gpTit{0%{opacity:0;transform:translateY(-10px)}14%{opacity:1;transform:none}78%{opacity:1}100%{opacity:0}}
.gpFade{position:absolute;inset:0;background:#06102a;opacity:0;pointer-events:none;z-index:960;transition:opacity .26s}
.gpFade.on{opacity:1;pointer-events:auto}
.gpDlg{position:absolute;left:2.5%;right:2.5%;bottom:3%;z-index:940;background:rgba(255,252,244,.97);color:#3a2e3f;border:3px solid #3a78c4;border-radius:14px;box-shadow:0 5px 0 rgba(0,0,0,.28);padding:8px 12px 10px;cursor:pointer;animation:gpPop .18s ease-out}
@keyframes gpPop{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}
.gpNm{position:absolute;left:10px;top:-13px;background:#3a78c4;color:#fff;border-radius:999px;padding:1px 11px;font-size:max(12px,calc(var(--tw)*.4));border:2px solid #fff}
.gpTx{font-size:max(13px,calc(var(--tw)*.42));line-height:1.45;min-height:2.9em;margin-top:13px;font-family:'Jua','Galmuri11',sans-serif;word-break:keep-all}
.gpNx{position:absolute;right:12px;bottom:5px;color:#3a78c4;font-style:normal;animation:gpFloat .8s ease-in-out infinite;font-size:12px}
.gpCh{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.gpCh .gpB{flex:1;min-width:100px;font-family:'Jua',sans-serif;font-size:max(13px,calc(var(--tw)*.4));padding:7px 10px;border-radius:11px;color:#fff;background:#3cc47c;box-shadow:0 3px 0 rgba(0,0,0,.22);line-height:1.15}
.gpCh .gpB.red{background:#ff5a5f}.gpCh .gpB.gold{background:#ffc93c;color:#5a3b00}.gpCh .gpB.ghost{background:#fff;color:#3a2e3f;border:2px solid #e2ddd6;box-shadow:0 3px 0 #e2ddd6}
.gpCh .gpB:active{transform:translateY(2px)}
.gpInfo{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 2px;font-size:max(11px,calc(var(--tw)*.38));color:#6a5f70}
.gpTy{color:#fff;border-radius:999px;padding:0 7px}
.gpHint{font-size:12px;text-align:center;opacity:.85;text-shadow:0 1px 0 rgba(0,0,0,.4)}
.gpPad{display:none;align-self:center;grid-template-columns:repeat(3,52px);grid-template-rows:repeat(2,46px);gap:5px}
.gpPad button{background:rgba(255,255,255,.2);border:2px solid rgba(255,255,255,.7);border-radius:13px;color:#fff;font-size:22px;box-shadow:0 3px 0 rgba(0,0,0,.3);touch-action:manipulation}
.gpPad button:active{background:rgba(255,255,255,.45);transform:translateY(2px)}
.gpPad .u{grid-column:2;grid-row:1}.gpPad .l{grid-column:1;grid-row:2}.gpPad .d{grid-column:2;grid-row:2}.gpPad .r{grid-column:3;grid-row:2}.gpPad .a{grid-column:3;grid-row:1;background:rgba(255,201,60,.9);color:#5a3b00;font-family:'Jua';font-size:17px}
@media (pointer:coarse),(max-width:720px){.gpPad{display:grid}.gpHint .pc{display:none}}
.gpWrap.rock{background:radial-gradient(ellipse at 50% 30%,rgba(140,96,40,.94),rgba(30,18,8,.93))}
.gpWrap.rock .gpStage{box-shadow:0 0 0 3px #8a6a3a,0 14px 34px rgba(0,0,0,.55);background:#2a1c10}
.gpWrap.rock .gpStage::after{background:radial-gradient(ellipse at 50% 50%,transparent 56%,rgba(30,14,0,.42) 100%)}
.gpWrap.rock .gpDlg{border-color:#b5803a}.gpWrap.rock .gpNm{background:#b5803a}.gpWrap.rock .gpNx{color:#b5803a}
.gpWrap.rock .gpSign{color:#6b3f12;border-color:#6b4a22}
.gpWrap.rock .gpObj .gpLb,.gpWrap.rock .gpDoorLb{background:rgba(60,36,14,.9)}
.gpWrap.rock .gpPed{background:linear-gradient(#e2d6b8,#b9a77c);border-color:#6b5530}
.gpWrap.rock .gpE.gpMonE::before{display:block}
.gpWrap.forest{background:radial-gradient(ellipse at 50% 30%,rgba(40,130,70,.94),rgba(6,26,12,.93))}
.gpWrap.forest .gpStage{box-shadow:0 0 0 3px #3a8a4a,0 14px 34px rgba(0,0,0,.55);background:#0e2a14}
.gpWrap.forest .gpStage::after{background:radial-gradient(ellipse at 50% 50%,transparent 56%,rgba(0,24,6,.42) 100%)}
.gpWrap.forest .gpDlg{border-color:#3fa05a}.gpWrap.forest .gpNm{background:#3fa05a}.gpWrap.forest .gpNx{color:#3fa05a}
.gpWrap.forest .gpSign{color:#1f6a38;border-color:#5e3a1f}
.gpWrap.forest .gpObj .gpLb,.gpWrap.forest .gpDoorLb{background:rgba(14,50,24,.9)}
.gpWrap.forest .gpPed{background:linear-gradient(#c8955a,#8a5e32);border-color:#4a2e16}
.gpWrap.forest .gpE.gpMonE::before{display:block}
.gpLeaf{position:absolute;inset:0;z-index:870;pointer-events:none;overflow:hidden}
.gpLeaf b{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,250,180,.17),transparent 38%,rgba(255,250,180,.1) 62%,transparent)}
.gpLeaf i{position:absolute;top:-4%;width:calc(var(--tw)*.14);height:calc(var(--tw)*.09);background:#7fd08a;border-radius:0 100% 0 100%;opacity:0;animation:gpLf 6s linear infinite}
.gpLeaf i:nth-child(3n){background:#4fb866}.gpLeaf i:nth-child(5n){background:#ffe066}
@keyframes gpLf{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:.95}50%{transform:translate(var(--dx,10px),55vh) rotate(160deg)}100%{transform:translate(calc(var(--dx,10px)*-1),110vh) rotate(340deg);opacity:0}}
.gpRock{position:absolute;inset:0;z-index:870;pointer-events:none;overflow:hidden}
.gpRock b{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 100%,rgba(190,150,80,.2),transparent 60%),radial-gradient(ellipse at 50% 22%,rgba(255,200,110,.1),transparent 55%);animation:gpRkGlow 3.2s ease-in-out infinite}
@keyframes gpRkGlow{0%,100%{opacity:.6}50%{opacity:1}}
.gpRock i{position:absolute;top:-4%;width:calc(var(--tw)*.07);height:calc(var(--tw)*.07);background:#cdbb92;box-shadow:inset -1px -1px 0 #7a6648;opacity:0;animation:gpPeb 4s linear infinite}
@keyframes gpPeb{0%{transform:translate(0,0);opacity:0}10%{opacity:.95}85%{opacity:.9}100%{transform:translate(var(--dx,4px),calc(var(--tw)*11.5)) rotate(160deg);opacity:0}}
.gpRock u{position:absolute;left:-6%;width:calc(var(--tw)*.16);height:calc(var(--tw)*.05);border-radius:50%;background:rgba(214,196,150,.22);text-decoration:none;opacity:0;animation:gpDst 9s linear infinite}
@keyframes gpDst{0%{transform:translateX(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateX(calc(var(--tw)*14));opacity:0}}
.gpWrap.elec{background:radial-gradient(ellipse at 50% 30%,rgba(230,190,30,.94),rgba(24,22,10,.94))}
.gpWrap.elec .gpStage{box-shadow:0 0 0 3px #e0a000,0 14px 34px rgba(0,0,0,.55);background:#1a1d2a}
.gpWrap.elec .gpStage::after{background:radial-gradient(ellipse at 50% 50%,transparent 56%,rgba(20,14,0,.45) 100%)}
.gpWrap.elec .gpDlg{border-color:#e0a000}.gpWrap.elec .gpNm{background:#e0a000;color:#2b2140}.gpWrap.elec .gpNx{color:#e0a000}
.gpWrap.elec .gpSign{color:#7a5600;border-color:#5b6684}
.gpWrap.elec .gpObj .gpLb,.gpWrap.elec .gpDoorLb{background:rgba(40,36,60,.92)}
.gpWrap.elec .gpPed{background:linear-gradient(#d6dae6,#8a90a4);border-color:#3f465e}
.gpWrap.elec .gpE.gpMonE::before{display:block}
.gpBub{position:absolute;inset:0;z-index:870;pointer-events:none;overflow:hidden}
.gpBub b{position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,rgba(190,235,255,.2) 48%,transparent 66%);background-size:220% 100%;animation:gpShim 5s ease-in-out infinite}
@keyframes gpShim{0%{background-position:130% 0}100%{background-position:-130% 0}}
.gpBub i{position:absolute;bottom:-4%;width:calc(var(--tw)*.11);height:calc(var(--tw)*.11);border:1px solid rgba(255,255,255,.9);border-radius:50%;background:rgba(190,235,255,.3);opacity:0;animation:gpBb 5s linear infinite}
@keyframes gpBb{0%{transform:translate(0,0);opacity:0}15%{opacity:.9}50%{transform:translate(var(--dx,6px),-55vh)}100%{transform:translate(calc(var(--dx,6px)*-1),-110vh) scale(.6);opacity:0}}
.gpZap{position:absolute;inset:0;z-index:870;pointer-events:none;overflow:hidden}
.gpZap b{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 8%,rgba(190,235,255,.6),transparent 58%);opacity:0;animation:gpZapF 4.6s linear infinite}
@keyframes gpZapF{0%,86%,100%{opacity:0}88%{opacity:1}90%{opacity:.15}92%{opacity:.85}96%{opacity:0}}
.gpZap i{position:absolute;width:calc(var(--tw)*.07);height:calc(var(--tw)*.07);background:#ffe066;box-shadow:0 0 4px #9fe8ff;opacity:0;animation:gpSpk 1.6s steps(6) infinite}
.gpZap i:nth-child(3n){background:#cfe9ff}
@keyframes gpSpk{0%{opacity:0;transform:translate(0,0)}25%{opacity:1}70%{opacity:.8;transform:translate(var(--dx,6px),calc(var(--tw)*-.35))}100%{opacity:0;transform:translate(calc(var(--dx,6px)*-.5),calc(var(--tw)*-.5))}}
.gpWrap.mist{background:radial-gradient(ellipse at 50% 30%,rgba(120,70,190,.94),rgba(18,8,34,.95))}
.gpWrap.mist .gpStage{box-shadow:0 0 0 3px #8a5ac8,0 14px 34px rgba(0,0,0,.6);background:#150e22}
.gpWrap.mist .gpStage::after{background:radial-gradient(ellipse at 50% 50%,transparent 52%,rgba(14,4,30,.5) 100%)}
.gpWrap.mist .gpDlg{border-color:#8a5ac8}.gpWrap.mist .gpNm{background:#7a4ab8}.gpWrap.mist .gpNx{color:#7a4ab8}
.gpWrap.mist .gpSign{color:#5a2f8a;border-color:#3a2458;background:linear-gradient(#f1e8ff,#cdb8ea)}
.gpWrap.mist .gpObj .gpLb,.gpWrap.mist .gpDoorLb{background:rgba(40,20,70,.92)}
.gpWrap.mist .gpPed{background:linear-gradient(#cdbbe6,#8a76ad);border-color:#3a2458}
.gpWrap.mist .gpE.gpMonE::before{display:block}
.gpMist{position:absolute;inset:0;z-index:880;pointer-events:none;overflow:hidden;mix-blend-mode:screen;opacity:.5}
.gpMist i{position:absolute;width:75%;height:55%;border-radius:50%;background:radial-gradient(circle,rgba(205,175,255,.55),rgba(205,175,255,0) 70%);filter:blur(8px);animation:gpMistDrift 16s linear infinite}
.gpMist i:nth-child(1){top:6%}.gpMist i:nth-child(2){top:38%;animation-duration:22s;animation-delay:-9s}.gpMist i:nth-child(3){top:62%;animation-duration:19s;animation-delay:-4s}
@keyframes gpMistDrift{0%{transform:translateX(-110%)}100%{transform:translateX(150%)}}
.gpFogCv{position:absolute;inset:0;width:100%;height:100%;z-index:899;pointer-events:none}
.gpWrap.dream{background:radial-gradient(ellipse at 50% 28%,rgba(255,150,215,.94),rgba(54,22,92,.95))}
.gpWrap.dream .gpStage{box-shadow:0 0 0 3px #ff9ad5,0 0 28px rgba(255,160,220,.55),0 14px 34px rgba(0,0,0,.55);background:#2a1650}
.gpWrap.dream .gpStage::after{background:radial-gradient(ellipse at 50% 50%,transparent 56%,rgba(60,10,70,.4) 100%)}
.gpWrap.dream .gpDlg{border-color:#e88ac8}.gpWrap.dream .gpNm{background:#d868b4}.gpWrap.dream .gpNx{color:#d868b4}
.gpWrap.dream .gpObj .gpLb,.gpWrap.dream .gpDoorLb{background:rgba(80,30,100,.92)}
.gpWrap.dream .gpPed{background:linear-gradient(#ffe6f6,#e8b4dc);border-color:#8a4a9a}
.gpWrap.dream .gpE.gpMonE::before{display:block}
.gpDream{position:absolute;inset:0;z-index:870;pointer-events:none;overflow:hidden}
.gpDream i{position:absolute;bottom:-8%;width:calc(var(--tw)*.2);height:calc(var(--tw)*.2);background:#fff;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);opacity:0;animation:gpSpk 6s linear infinite;filter:drop-shadow(0 0 3px #ffd6f5)}
@keyframes gpSpk{0%{transform:translateY(0) scale(.4);opacity:0}15%{opacity:.95}70%{opacity:.8}100%{transform:translateY(-115vh) scale(1);opacity:0}}
.gpWrap.fire{background:radial-gradient(ellipse at 50% 30%,rgba(255,112,40,.94),rgba(44,8,4,.95))}
.gpWrap.fire .gpStage{box-shadow:0 0 0 3px #ff8a2a,0 0 28px rgba(255,120,30,.5),0 14px 34px rgba(0,0,0,.6);background:#2a100c}
.gpWrap.fire .gpStage::after{background:radial-gradient(ellipse at 50% 50%,transparent 54%,rgba(50,8,0,.46) 100%)}
.gpWrap.fire .gpDlg{border-color:#e8602a}.gpWrap.fire .gpNm{background:#d8481c}.gpWrap.fire .gpNx{color:#d8481c}
.gpWrap.fire .gpObj .gpLb,.gpWrap.fire .gpDoorLb{background:rgba(74,22,10,.92)}
.gpWrap.fire .gpPed{background:linear-gradient(#e8d0a8,#b49468);border-color:#5a3820}
.gpWrap.fire .gpE.gpMonE::before{display:block}
.gpFire{position:absolute;inset:0;z-index:870;pointer-events:none;overflow:hidden}
.gpFire b{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 108%,rgba(255,110,20,.3),transparent 62%);animation:gpFlick 1.3s ease-in-out infinite}
@keyframes gpFlick{0%,100%{opacity:.65}50%{opacity:1}}
.gpFire i{position:absolute;bottom:-4%;width:calc(var(--tw)*.1);height:calc(var(--tw)*.1);background:#ffb43a;box-shadow:0 0 5px #ff6a1c;opacity:0;animation:gpEmb 4s linear infinite}
@keyframes gpEmb{0%{transform:translate(0,0);opacity:0}12%{opacity:1}60%{background:#ff6a1c}100%{transform:translate(var(--dx,8px),-105vh) scale(.3);opacity:0}}
.gpWrap.dragon{background:radial-gradient(ellipse at 50% 30%,rgba(120,90,255,.94),rgba(14,8,44,.95))}
.gpWrap.dragon .gpStage{box-shadow:0 0 0 3px #8a6aff,0 0 28px rgba(120,100,255,.55),0 14px 34px rgba(0,0,0,.6);background:#120e2c}
.gpWrap.dragon .gpStage::after{background:radial-gradient(ellipse at 50% 50%,transparent 54%,rgba(10,4,40,.5) 100%)}
.gpWrap.dragon .gpDlg{border-color:#7a5ae8}.gpWrap.dragon .gpNm{background:#5a40c8}.gpWrap.dragon .gpNx{color:#5a40c8}
.gpWrap.dragon .gpObj .gpLb,.gpWrap.dragon .gpDoorLb{background:rgba(24,16,70,.92)}
.gpWrap.dragon .gpPed{background:linear-gradient(#e0dcfa,#9a96d0);border-color:#3a3670}
.gpWrap.dragon .gpE.gpMonE::before{display:block}
.gpWrap.champion{background:radial-gradient(ellipse at 50% 28%,rgba(255,200,70,.92),rgba(40,6,18,.96))}
.gpWrap.champion .gpStage{box-shadow:0 0 0 3px #ffd23f,0 0 30px rgba(255,200,60,.55),0 14px 34px rgba(0,0,0,.6);background:#1a0a14}
.gpWrap.champion .gpStage::after{background:radial-gradient(ellipse at 50% 50%,transparent 54%,rgba(40,4,14,.5) 100%)}
.gpWrap.champion .gpDlg{border-color:#e0a81c}.gpWrap.champion .gpNm{background:#c8102e}.gpWrap.champion .gpNx{color:#c8102e}
.gpWrap.champion .gpObj .gpLb,.gpWrap.champion .gpDoorLb{background:rgba(70,8,24,.92)}
.gpWrap.champion .gpPed{background:linear-gradient(#ffeaa0,#d9a52a);border-color:#7a4a08}
.gpWrap.champion .gpE.gpMonE::before{display:block}
.gpWrap.castle{background:radial-gradient(ellipse at 50% 28%,color-mix(in srgb,var(--ca,#b9a6ff) 80%,transparent),rgba(10,8,26,.97))}
.gpWrap.castle .gpStage{box-shadow:0 0 0 3px var(--ca,#b9a6ff),0 0 28px color-mix(in srgb,var(--ca,#b9a6ff) 55%,transparent),0 14px 34px rgba(0,0,0,.6);background:#10102a}
.gpWrap.castle .gpStage::after{background:radial-gradient(ellipse at 50% 50%,transparent 52%,rgba(6,4,20,.55) 100%)}
.gpWrap.castle .gpDlg{border-color:var(--ca,#b9a6ff)}.gpWrap.castle .gpNm{background:#2d3558}
.gpWrap.castle .gpObj .gpLb,.gpWrap.castle .gpDoorLb{background:rgba(20,18,42,.92)}
.gpWrap.castle .gpE.gpMonE::before{display:block}
.gpExt{position:absolute;left:0;top:0;width:100%;height:63.636%;z-index:5;overflow:hidden;pointer-events:none}
.gpFlash{position:absolute;inset:0;z-index:50;pointer-events:none;background:radial-gradient(ellipse at 20% 15%,#fff,rgba(214,206,255,.85) 55%,rgba(150,130,255,.6));animation:gpFlashK .9s linear forwards}
.gpFlash canvas{position:absolute;left:10%;top:0;width:18%;height:52%;image-rendering:pixelated;filter:drop-shadow(0 0 6px #c8b6ff)}
@keyframes gpFlashK{0%{opacity:0}5%{opacity:.95}14%{opacity:.18}24%{opacity:.8}55%{opacity:.1}100%{opacity:0}}
.gpStage.gpShake{animation:gpShk .55s linear}
@keyframes gpShk{0%{transform:translate(0,0)}10%{transform:translate(-4px,2px)}22%{transform:translate(4px,-3px)}34%{transform:translate(-3px,-1px)}46%{transform:translate(3px,2px)}62%{transform:translate(-2px,1px)}80%{transform:translate(1px,0)}100%{transform:translate(0,0)}}
.gpExtBeam{position:absolute;left:22%;right:22%;bottom:0;height:100%;background:linear-gradient(to top,rgba(255,190,215,.6),rgba(255,190,215,0));clip-path:polygon(46% 100%,54% 100%,100% 0,0 0);animation:gpBeamP 1.6s ease-in-out infinite alternate}
@keyframes gpBeamP{from{opacity:.5}to{opacity:1}}
.gpCastle{position:absolute;inset:0;z-index:870;pointer-events:none;overflow:hidden}
.gpCastle b{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 108%,color-mix(in srgb,var(--c) 30%,transparent),transparent 62%)}
.gpCastle i{position:absolute;bottom:-6%;width:calc(var(--tw)*.05);height:calc(var(--tw)*.05);background:var(--c);border-radius:50%;opacity:0;animation:gpEmber 5s linear infinite}
@keyframes gpEmber{0%{transform:translate(0,0);opacity:0}15%{opacity:.8}100%{transform:translate(var(--dx,10px),-60vh);opacity:0}}
.gpChamp{position:absolute;inset:0;z-index:870;pointer-events:none;overflow:hidden}
.gpChamp b{position:absolute;inset:0;background:radial-gradient(ellipse at 50% -10%,rgba(255,230,140,.34),transparent 58%),linear-gradient(105deg,transparent 28%,rgba(255,240,180,.11) 37%,transparent 46%),linear-gradient(255deg,transparent 28%,rgba(255,240,180,.11) 37%,transparent 46%);animation:gpFlick 2.6s ease-in-out infinite}
.gpChamp i{position:absolute;top:-8%;width:calc(var(--tw)*.07);height:calc(var(--tw)*.11);background:#ffd23f;opacity:0;animation:gpConf 6s linear infinite}
.gpChamp i:nth-child(3n){background:#ef3b52}.gpChamp i:nth-child(3n+1){background:#fff2b0}
@keyframes gpConf{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:.95}100%{transform:translate(var(--dx,10px),62vh) rotate(540deg);opacity:0}}
.gpDragon{position:absolute;inset:0;z-index:870;pointer-events:none;overflow:hidden}
.gpDragon b{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 108%,rgba(110,90,255,.3),transparent 62%),radial-gradient(ellipse at 50% -8%,rgba(107,227,255,.16),transparent 55%);animation:gpFlick 1.9s ease-in-out infinite}
.gpDragon i{position:absolute;bottom:-4%;width:calc(var(--tw)*.1);height:calc(var(--tw)*.1);background:#6be3ff;box-shadow:0 0 6px #7a6aff;opacity:0;animation:gpMote 5s linear infinite}
@keyframes gpMote{0%{transform:translate(0,0);opacity:0}12%{opacity:1}60%{background:#b49aff}100%{transform:translate(var(--dx,8px),-105vh) scale(.3);opacity:0}}
.gpBox{--gs:2}
.gpStage .gf-box,.gpStage .gf-menu{z-index:940}
.gpBox .gf-pad{margin-top:10px}
.gpBox .gf-joy,.gpBox .gf-ab button{touch-action:none}
@media (max-height:700px){.gpHint{display:none}}
/* 끝없는 모험 '크게' 보기처럼: 필드를 화면 가로·세로에 맞춰 가장 크게, 바깥 여백·테두리 없이 */
.gpWrap{top:var(--vt,0px);bottom:auto;height:var(--vh,100vh);padding-bottom:env(safe-area-inset-bottom)}
.gpHead{flex-wrap:nowrap;padding:6px 8px 0;flex:none}
.gpWrap .gpStage{border-width:0;border-radius:0;flex:none;margin:auto 0}
.gpBox .gf-pad{flex:none;margin:0 auto;padding-bottom:6px}
.gpHint{flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 8px 4px}
@media (pointer:coarse),(max-width:720px){.gpHint{display:none}}
.gpChipB{color:#fff;font-family:inherit;cursor:pointer;padding:5px 12px;font-size:14px;-webkit-tap-highlight-color:transparent}
.gpChipB:active{transform:translateY(1px);background:rgba(255,255,255,.3)}
@media (orientation:landscape) and (max-height:520px){.gpBox .gf-pad{position:fixed;left:10px;right:10px;bottom:calc(8px + env(safe-area-inset-bottom));width:auto;max-width:none;margin:0;padding:0;pointer-events:none;z-index:5}.gpBox .gf-pad>*{pointer-events:auto}}
body.gpFromField .hud{display:none!important}
body.gpFromField #tsBack{display:none!important}
body.gpFromField #view .wrap{padding-bottom:104px}
#gpBack{position:fixed;left:50%;bottom:calc(16px + var(--sb,0px));transform:translateX(-50%);z-index:60;font-size:18px;padding:12px 20px;animation:gpBackF 1.6s ease-in-out infinite}
@keyframes gpBackF{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-5px)}}
`;document.head.appendChild(st);}

// ---------- 타일 그리기 (16×16 도트를 2배로) ----------
function gpTile(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out';
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=k=>gpRnd(x,y,k),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const floor=()=>{ // 바닥
  if(out){r('#eadfc4',0,0,16,16);r('#d5c8a5',0,0,16,1);r('#d5c8a5',(y%2?0:8),0,1,8);r('#d5c8a5',(y%2?8:0),8,1,8);r('#d5c8a5',0,8,16,1);if(R(1)<.4)r('#f6eed9',2+((R(2)*10)|0),2+((R(3)*10)|0),2,1);}
  else{const ck=(x+y)%2;r(ck?'#d3f0fa':'#c2e7f6',0,0,16,16);r('#a8d6ea',0,0,16,1);r('#a8d6ea',0,0,1,16);if(R(1)<.35)r('#eefbff',3+((R(2)*9)|0),3+((R(3)*9)|0),2,1);}};
 const grass=()=>{r('#8bd17c',0,0,16,16);for(let i=0;i<4;i++){const gx=(R(10+i)*13)|0,gy=(R(20+i)*13)|0;r('#6bbd5e',gx,gy+1,1,2);r('#6bbd5e',gx+1,gy,1,2);}for(let i=0;i<2;i++)r('#a9e69a',(R(30+i)*14)|0,(R(40+i)*14)|0,1,1);};
 const water=()=>{const base=out?'#3fa0e6':'#2f7fd0',lt=out?'#86c9f6':'#6fb4ee';r(base,0,0,16,16);if(R(7)<.5)r(out?'#318ad2':'#2468b8',(R(8)*10)|0,(R(9)*12)|0,5,2);
  for(let k=0;k<3;k++){const sx=((((R(50+k)*16)|0)+fr*2+k*3)%16),wy=2+k*5+((fr+k)%2);const w=Math.min(4,16-sx);r(lt,sx,wy,w,1);}
  const rim=out?'#cfc3a2':'#a8dcf0',rd=out?'#a99d80':'#7ec3e2';
  if(!'wb'.includes(at(0,-1))){r(rim,0,0,16,2);r(rd,0,2,16,1);}
  if(!'wb'.includes(at(0,1))&&at(0,1)!==' '){r(rd,0,14,16,2);}
  if(!'wb'.includes(at(-1,0))&&at(-1,0)!==' '){r(rim,0,0,2,16);}
  if(!'wb'.includes(at(1,0))&&at(1,0)!==' '){r(rim,14,0,2,16);}};
 const wallBase=c=>r(c,0,0,16,16);
 switch(ch){
  case '.':floor();break;
  case ',':grass();break;
  case 'f':grass();for(let i=0;i<3;i++){const fx=2+((R(60+i)*10)|0),fy=2+((R(70+i)*10)|0),c=['#ff7aa8','#ffe066','#ffffff','#c99bff'][(R(80+i)*4)|0];r(c,fx,fy,2,2);r('#ffb300',fx,fy,1,1);}break;
  case 't':grass();r('#00000022',2,12,12,3);r('#7a4b2a',7,10,3,5);r('#5e3a1f',9,10,1,5);
   ctx.fillStyle='#2f8f4e';ctx.beginPath();ctx.arc(X+16,Y+13,13,0,7);ctx.fill();ctx.fillStyle='#3fa95f';ctx.beginPath();ctx.arc(X+13,Y+10,8,0,7);ctx.fill();ctx.fillStyle='#6bd185';ctx.fillRect(X+8,Y+6,4,3);ctx.fillRect(X+14,Y+4,3,2);break;
  case 'o':floor();ctx.fillStyle='#00000026';ctx.fillRect(X+4,Y+24,24,4);ctx.fillStyle='#8f99a8';ctx.beginPath();ctx.ellipse(X+16,Y+20,11,8,0,0,7);ctx.fill();ctx.fillStyle='#b5bfcc';ctx.fillRect(X+10,Y+14,8,3);break;
  case 'F':floor();ctx.fillStyle='#8f99a8';ctx.beginPath();ctx.ellipse(X+16,Y+20,15,10,0,0,7);ctx.fill();ctx.fillStyle='#d9e0ea';ctx.beginPath();ctx.ellipse(X+16,Y+18,15,9,0,0,7);ctx.fill();
   ctx.fillStyle='#4fb3f0';ctx.beginPath();ctx.ellipse(X+16,Y+18,11,6,0,0,7);ctx.fill();ctx.fillStyle='#a9e0ff';ctx.fillRect(X+8+((fr*5)%8),Y+17,5,2);
   ctx.fillStyle='#d9e0ea';ctx.fillRect(X+14,Y+8,4,10);ctx.fillStyle='#e9f8ff';const dy=(fr%2)*2;ctx.fillRect(X+13,Y+3+dy,6,5);ctx.fillRect(X+10,Y+9,2,2);ctx.fillRect(X+20,Y+9,2,2);break;
  case 'w':water();break;
  case 'b':{water();const horiz=at(-1,0)==='b'||at(1,0)==='b'||(at(-1,0)==='.'&&at(1,0)==='.');
   if(!horiz){for(let yy=0;yy<16;yy+=4){r('#bd8d55',1,yy,14,3);r('#8d6537',1,yy+3,14,1);}r('#6e4a28',0,0,1,16);r('#6e4a28',15,0,1,16);r('#a37845',1,0,1,16);r('#a37845',14,0,1,16);}
   else{for(let xx=0;xx<16;xx+=4){r('#bd8d55',xx,1,3,14);r('#8d6537',xx+3,1,1,14);}r('#6e4a28',0,0,16,1);r('#6e4a28',0,15,16,1);}break;}
  case 'B':{wallBase('#3f7fd8');for(let yy=0;yy<16;yy+=4){r('#2f64b4',0,yy+3,16,1);for(let xx=(yy%8?0:4);xx<16;xx+=8)r('#2f64b4',xx,yy,1,3);r('#5b9bec',(yy%8?1:5),yy,3,1);}
   if(at(0,-1)!=='B')r('#8cc2ff',0,0,16,2);if(at(0,1)!=='B'){r('#244d8f',0,13,16,3);r('#1a3a70',0,15,16,1);}break;}
  case 'W':case 'V':case 'D':{
   if(out){wallBase('#f3ead2');r('#e3d6b6',0,0,16,1);r('#c9bb9a',0,14,16,2);for(let xx=0;xx<16;xx++)r('#5ab0ee',xx,10+((xx>>1)%2),1,1),r('#9bd3f8',xx,12+((xx>>1)%2),1,1);}
   else{wallBase('#2a6f8f');r('#235e7b',0,7,16,1);r('#235e7b',(y%2?4:10),0,1,7);r('#235e7b',(y%2?10:4),8,1,8);r('#3b86a8',0,0,16,1);r('#1c4d66',0,14,16,2);}
   if(ch==='V'){r('#7a4b2a',3,2,10,10);r('#aee6ff',4,3,8,8);r('#7ec9f2',4,7,8,4);r('#7a4b2a',7,3,2,8);r('#7a4b2a',4,6,8,1);r('#ffffff',5,4,2,1);r('#ffffff',10,8,1,1);r('#5e3a1f',2,12,12,2);}
   if(ch==='D'){r('#5e3a1f',2,1,12,15);r('#3a78c4',3,2,10,14);r('#2f64b4',3,2,10,1);r('#2f64b4',7,3,2,13);r('#bfe6ff',6,5,1,1);r('#bfe6ff',7,4,2,1);r('#bfe6ff',9,5,1,1);r('#ffc93c',5,9,1,2);r('#ffc93c',10,9,1,2);
    ctx.fillStyle=out?'#f3ead2':'#2a6f8f';ctx.fillRect(X+4,Y+2,2,2);ctx.fillRect(X+26,Y+2,2,2);}
   break;}
  case 'M':case 'N':{wallBase('#3a8fb0');for(let xx=0;xx<16;xx++){r('#7cc8e6',xx,4+((xx>>1)%2),1,1);r('#5eb2d4',xx,9+(((xx+2)>>1)%2),1,1);}r('#245b76',0,0,16,1);r('#1c4d66',0,14,16,2);
   if(ch==='N'){r('#e8e2d2',2,1,12,13);r('#aee6ff',3,2,10,11);r('#7ec9f2',3,8,10,5);r('#e8e2d2',7,2,2,11);r('#ffffff',4,3,2,1);ctx.fillStyle='#e8e2d2';ctx.fillRect(X+4,Y+2,24,2);}break;}
  case 'P':floor();r('#00000022',3,13,11,2);r('#f5efdf',3,1,10,2);r('#e8e2d2',4,3,8,10);r('#c9c0aa',10,3,2,10);r('#ffffff',5,3,1,10);r('#f5efdf',3,13,10,2);r('#8ed0e8',6,6,4,3);r('#ffffff',7,7,2,1);break;
  case 'c':floor();r('#00000020',3,13,10,2);r('#ff7b9c',7,5,2,9);r('#ff7b9c',4,6,2,3);r('#ff7b9c',10,4,2,4);r('#ff9a5a',5,8,2,5);r('#ff9a5a',9,8,2,5);r('#ff9a5a',3,5,2,3);r('#ffd0dc',7,5,1,2);r('#fff',11,3,1,1);break;
  case 'r':{floor();r('#2f6fb5',1,0,14,16);r('#5a9be0',7,2,2,12);r('#5a9be0',4,7,8,2);r('#ffd66b',1,0,1,16);r('#ffd66b',14,0,1,16);r('#ffffff',7,7,2,2);break;}
  default:r('#000',0,0,16,16);
 }
}
function gpTileRock(ctx,map,x,y,scene,fr){
 if(scene==='out')return gpTileRockOut(ctx,map,x,y,scene,fr); // 바깥은 암벽 요새 전용 타일, 안쪽(바위 퍼즐 체육관)은 아래 기존 그림 그대로
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out';
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=k=>gpRnd(x,y,k),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const floor=()=>{
  if(out){r('#d9caa2',0,0,16,16);for(let k=0;k<6;k++)r(k%2?'#c4b489':'#e8dcb8',(R(k)*14)|0,(R(k+9)*14)|0,2,1);r('#cbbb92',0,15,16,1);}
  else{const ck=(x+y)%2;r(ck?'#bfb299':'#b3a68d',0,0,16,16);r('#9d9078',0,0,16,1);r('#9d9078',0,0,1,16);if(R(1)<.4){const cx=2+((R(2)*8)|0),cy=3+((R(3)*8)|0);r('#8c7f68',cx,cy,3,1);r('#8c7f68',cx+2,cy+1,1,2);}}};
 const rockWall=()=>{r('#6e5b49',0,0,16,16);for(let k=0;k<5;k++){const a=(R(30+k)*11)|0,b=(R(40+k)*11)|0;r('#7f6a56',a,b,4,3);r('#5a4939',a,b+3,4,1);}
  if(at(0,-1)!=='R')r('#9a826a',0,0,16,3);if(at(0,1)!=='R'){r('#4a3a2c',0,12,16,4);r('#352a1f',0,15,16,1);}
  if(at(-1,0)!=='R')r('#4a3a2c',0,0,1,16);if(at(1,0)!=='R')r('#4a3a2c',15,0,1,16);};
 switch(ch){
  case '.':floor();break;
  case 'o':floor();ctx.fillStyle='#00000030';ctx.fillRect(X+3,Y+25,26,4);ctx.fillStyle='#4a3e34';ctx.beginPath();ctx.ellipse(X+16,Y+20,13,10,0,0,7);ctx.fill();ctx.fillStyle='#8f8576';ctx.beginPath();ctx.ellipse(X+16,Y+19,12,9,0,0,7);ctx.fill();ctx.fillStyle='#b5ab9a';ctx.fillRect(X+8,Y+12,8,3);ctx.fillRect(X+6,Y+15,4,2);ctx.fillStyle='#6a6052';ctx.fillRect(X+17,Y+19,8,5);break;
  case 'R':rockWall();break;
  case 'h':floor();r('#2a1c12',1,1,14,14);r('#1a1008',2,3,12,11);r('#3a281a',2,3,12,2);r('#0c0704',4,7,8,6);r('#4a3626',1,0,14,2);r('#7a6650',1,0,14,1);if(at(0,1)==='h'){r('#1a1008',1,13,14,3);}else{r('#4a3626',1,14,14,2);r('#7a6650',1,15,14,1);}if(((fr+x)&1)===0)r('#5a4630',5,9,1,1);r('#2a1c12',0,0,1,16);r('#2a1c12',15,0,1,16);break;
  case 'g':floor();r('#8a7e6e',1,1,14,14);for(let q=0;q<7;q++){const gx=1+((R(70+q)*11)|0),gy=1+((R(80+q)*11)|0);r(q%2?'#a89c8a':'#6e6458',gx,gy,3,2);r('#c4baa8',gx,gy,2,1);}r('#52483c',1,1,14,1);r('#52483c',1,14,14,1);r('#52483c',1,1,1,14);r('#52483c',14,1,1,14);break;
  case 'B':{r('#8a7a66',0,0,16,16);for(let yy=0;yy<16;yy+=4){r('#6e604f',0,yy+3,16,1);for(let xx=(yy%8?0:4);xx<16;xx+=8)r('#6e604f',xx,yy,1,3);r('#a39279',(yy%8?1:5),yy,3,1);}
   if(at(0,-1)!=='B')r('#c4b296',0,0,16,2);if(at(0,1)!=='B'){r('#4f4336',0,13,16,3);r('#3a3026',0,15,16,1);}break;}
  case 'W':case 'V':case 'D':{
   if(out){r('#cdbc98',0,0,16,16);r('#b9a880',0,0,16,1);r('#a8976f',0,14,16,2);for(let xx=0;xx<16;xx+=8){r('#b9a880',xx+((y%2)?0:4),0,1,7);r('#b9a880',xx+((y%2)?4:0),8,1,7);}r('#b9a880',0,7,16,1);}
   else{r('#54443a',0,0,16,16);r('#463830',0,7,16,1);r('#463830',(y%2?4:10),0,1,7);r('#463830',(y%2?10:4),8,1,8);r('#6a5848',0,0,16,1);r('#30251d',0,14,16,2);}
   if(ch==='V'){r('#6b5230',3,2,10,10);r('#ffd98a',4,3,8,8);r('#f0b450',4,7,8,4);r('#6b5230',7,3,2,8);r('#6b5230',4,6,8,1);r('#fff4cc',5,4,2,1);r('#5a4020',2,12,12,2);}
   if(ch==='D'){r('#3a2c22',2,1,12,15);r('#7a5436',3,2,10,14);r('#664528',3,2,10,1);r('#3a2c22',7,3,2,13);r('#a07a4c',4,3,2,12);r('#9aa0ac',3,5,10,1);r('#9aa0ac',3,11,10,1);r('#ffc93c',5,9,1,2);r('#ffc93c',10,9,1,2);
    ctx.fillStyle=out?'#cdbc98':'#54443a';ctx.fillRect(X+4,Y+2,2,2);ctx.fillRect(X+26,Y+2,2,2);}
   break;}
  case 'M':case 'N':{r('#5e4c3b',0,0,16,16);for(let k=0;k<4;k++){const a=(R(50+k)*12)|0;r('#6f5a47',a,2+k*3,3,2);r('#4c3c2e',a+1,4+k*3,3,1);}r('#7c6650',0,0,16,1);r('#30251d',0,14,16,2);
   if(ch==='N'){const fh=4+(fr%2)+((fr>>1)%2);r('#2a2038',6,4,4,7);r('#6a4a2a',5,3,6,2);r('#ff7a2a',6,3-fh,4,fh);r('#ffb830',7,3-fh+1,2,fh-1);r('#fff0a0',7,3-1,2,1);
    ctx.save();const gr=ctx.createRadialGradient(X+16,Y+8,2,X+16,Y+8,26);gr.addColorStop(0,'rgba(255,170,60,.38)');gr.addColorStop(1,'rgba(255,170,60,0)');ctx.fillStyle=gr;ctx.fillRect(X-10,Y-10,52,52);ctx.restore();}break;}
  case 'P':floor();r('#00000026',3,13,11,2);r('#e8dfc8',3,1,10,2);r('#d6ccb2',4,3,8,10);r('#b4a98e',10,3,2,10);r('#f6f0e0',5,3,1,10);r('#e8dfc8',3,13,10,2);r('#9a8a6a',6,6,4,1);r('#9a8a6a',7,9,3,1);break;
  case 'k':floor();r('#00000026',3,13,10,2);r('#8a4fc2',7,3,3,10);r('#b88af0',7,3,1,9);r('#8a4fc2',3,6,3,7);r('#b88af0',3,6,1,6);r('#6b3a9c',10,7,3,6);r('#c9a4f6',10,7,1,5);r('#e8c4ff',8,4,1,2);if(fr%2)r('#ffffff',4,7,1,1);break;
  case 'r':floor();r('#b4552a',1,0,14,16);r('#d87a3a',7,2,2,12);r('#d87a3a',4,7,8,2);r('#f0c850',1,0,1,16);r('#f0c850',14,0,1,16);r('#ffe49a',7,7,2,2);break;
  default:gpTile(ctx,map,x,y,scene,fr);
 }
}
// ===== 바위 체육관: 암벽 요새 (바깥 타일 · 건물 도트 시트 · 먼지/자갈 효과) — 체육관 내부는 gpTileRock 그대로 =====
function gpTileRockOut(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,k=fr&1;
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=q=>gpRnd(x,y,q),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const shade=()=>{if(at(0,-1)==='X'||at(0,-1)==='D'){r('rgba(40,24,6,.34)',0,0,16,4);r('rgba(40,24,6,.16)',0,4,16,3);}};
 const dirt=()=>{r((x+y)%2?'#c3b7a2':'#c1b5a0',0,0,16,16);
  for(let i=0;i<5;i++){const a=(R(10+i)*13)|0,b=(R(20+i)*13)|0;r(i%2?'#aea28c':'#d9cfbd',a,b,2,1);}
  if(R(3)<.35){const a=2+((R(4)*10)|0),b=2+((R(5)*10)|0);r('#9a8f7c',a,b,3,2);r('#bdb2a0',a,b,2,1);}};
 const gravel=()=>{r('#bdb19b',0,0,16,16);for(let i=0;i<7;i++){const a=(R(30+i)*13)|0,b=(R(40+i)*13)|0;r(i%3?'#9d927e':'#d2c8b4',a,b,2,1+(i%2));r('#82776a',a+1,b+(i%2)+1,1,1);}
  if(R(6)<.5){const a=(R(7)*12)|0,b=(R(8)*12)|0;r('#8fa062',a,b+1,1,2);r('#8fa062',a+1,b,1,2);r('#a9bb78',a+2,b+1,1,1);}};
 const tri=(cx,by,hw,h,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(X+cx-hw,Y+by);ctx.lineTo(X+cx,Y+by-h);ctx.lineTo(X+cx+hw,Y+by);ctx.closePath();ctx.fill();};
 switch(ch){
  case '.':case 'D':dirt();shade();break;
  case ',':gravel();shade();break;
  case 'X':if(at(0,1)==='X'||at(0,1)==='D'||at(0,1)===' '){r('#5a4a38',0,0,16,16);for(let i=0;i<4;i++)r('#4a3c2e',(R(10+i)*13)|0,(R(20+i)*13)|0,3,1);}else{dirt();r('rgba(40,24,6,.4)',0,0,16,5);}break;
  case 'f':gravel();for(let i=0;i<2;i++){const fx=2+((R(60+i)*10)|0),fy=3+((R(70+i)*8)|0),c=['#ffb43a','#7fd6e8','#d9a0ff'][(R(80+i)*3)|0];r('#00000030',fx,fy+3,3,1);r(c,fx,fy,2,3);r('#ffffff',fx,fy,1,1);}break;
  case 'r':{dirt();shade();const j=3+((R(1)*8)|0),j2=4+((R(2)*8)|0),my=6+((R(3)*4)|0);
   r('#5f6070',1,0,14,16);r('#a4a8b6',2,0,12,my);r('#aeb2c0',2,my+1,12,15-my);r('#5f6070',j,0,1,my);r('#5f6070',j2,my+1,1,15-my);
   r('#cdd0dc',2,0,12,1);r('#cdd0dc',2,my+1,12,1);r('#80849a',2,my-1,12,1);r('#80849a',2,14,12,1);
   if(R(4)<.35){const a=3+((R(5)*8)|0);r('#8fa062',a,my-1,2,1);r('#a9bb78',a,my-2,1,1);}break;}
  case 'o':dirt();shade();r('rgba(0,0,0,.28)',2,12,13,3);ctx.fillStyle='#3a3630';ctx.beginPath();ctx.ellipse(X+16,Y+20,13,10,0,0,7);ctx.fill();
   ctx.fillStyle='#8c8880';ctx.beginPath();ctx.ellipse(X+16,Y+19,12,9,0,0,7);ctx.fill();ctx.fillStyle='#625e56';ctx.beginPath();ctx.ellipse(X+20,Y+22,7,5,0,0,7);ctx.fill();
   ctx.fillStyle='#bdb8ac';ctx.fillRect(X+8,Y+12,8,3);ctx.fillRect(X+6,Y+15,4,2);ctx.fillStyle='#4a3c2e';ctx.fillRect(X+15,Y+16,1,6);ctx.fillRect(X+16,Y+21,3,1);break;
  case 't':gravel();r('rgba(0,0,0,.25)',1,12,14,3);
   // 삐죽삐죽 바위 기둥 (뒤 → 앞 순서)
   [[10,28,7,22+((R(11)*8)|0),'#6a665e','#3e3a34'],[23,28,6,16+((R(12)*8)|0),'#7c7870','#3e3a34'],[16,30,9,28+((R(13)*10)|0),'#8f8b82','#4e4a42']].forEach(([cx,by,hw,h,lc,dc])=>{tri(cx,by+1,hw+1,h+2,'#2a1e14');tri(cx,by,hw,h,lc);
    ctx.fillStyle=dc;ctx.beginPath();ctx.moveTo(X+cx,Y+by-h);ctx.lineTo(X+cx+hw,Y+by);ctx.lineTo(X+cx,Y+by);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(255,240,200,.35)';ctx.fillRect(X+cx-Math.round(hw*.45),Y+by-Math.round(h*.45),2,Math.round(h*.35));});
   break;
  default:dirt();
 }
}
const GP_RB={};
function gpRockSheet(fr){
 const k=fr&3;if(GP_RB[k])return GP_RB[k];
 const cv=document.createElement('canvas');cv.width=144;cv.height=80;const g=cv.getContext('2d');
 const OL='#2a1e14',P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};
 const disc=(cx,cy,Rr,c,top)=>{for(let y=-Rr;y<=(top?0:Rr);y++){const hw=Math.round(Math.sqrt(Rr*Rr-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 const H=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return(((h^(h>>>16))>>>0)%1000)/1000;};
 const tri=(cx,by,hw,h,c)=>{for(let i=0;i<h;i++){const w=Math.round(hw*(1-(i+.5)/h));P(c,cx-w,by-i-1,w*2+1,1);}};
 // 둥근 바위: 왼쪽 위는 밝게 · 오른쪽 아래는 어둡게
 const boul=(cx,cy,rad,base,lite,dark)=>{disc(cx,cy,rad+1,OL);for(let dy=-rad;dy<=rad;dy++){const hw=Math.round(Math.sqrt(rad*rad-dy*dy));for(let dx=-hw;dx<=hw;dx++){P(dx>hw*.3+rad*.15?dark:(dx<-hw*.25&&dy<rad*.1)?lite:base,cx+dx,cy+dy,1,1);}}P('#fff4d6',cx-Math.round(rad*.5),cy-Math.round(rad*.55),Math.max(1,rad>>2),1);};
 // 크리스탈: 보석처럼 기울어진 뾰족 끝 (왼쪽 밝게 · 오른쪽 어둡게)
 const crys0=(cx,by,hw,bh,th,c1,c2,c3)=>{const rows=[];for(let i=0;i<bh;i++)rows.push([by-i,hw]);for(let i=0;i<th;i++)rows.push([by-bh-i,Math.max(0,Math.round(hw*(1-(i+1)/(th+1))))]);
  rows.forEach(([y,w])=>P(OL,cx-w-1,y,2*w+3,1));const tp=rows[rows.length-1];P(OL,cx-tp[1]-1,tp[0]-1,2*tp[1]+3,1);
  rows.forEach(([y,w])=>{if(w>0){P(c2,cx-w,y,w,1);P(c3,cx+1,y,w,1);}P(c1,cx,y,1,1);});};
 const crys=(cx,by,hw,bh,th,c1,c2,c3,lean)=>{lean=lean||0;const rows=[];for(let i=0;i<bh;i++)rows.push([cx,by-i,hw-(i<1?1:0)]);for(let i=0;i<th;i++)rows.push([cx+Math.round(lean*(i+1)/th),by-bh-i,Math.max(0,Math.round(hw*(1-(i+1)/(th+1))))]);
  rows.forEach(([x,y,w])=>P(OL,x-w-1,y,2*w+3,1));const tp=rows[rows.length-1];P(OL,tp[0]-tp[2]-1,tp[1]-1,2*tp[2]+3,1);
  rows.forEach(([x,y,w],i)=>{if(w>0){P(c2,x-w,y,w,1);P(c3,x+1,y,w,1);}P(c1,x,y,1,1);});P('#ffffff',cx-hw+1,by-bh+1,1,2);};
 const glint=(x,y)=>{P('#ffffff',x,y,1,1);P('#fff0a0',x-1,y,1,1);P('#fff0a0',x+1,y,1,1);P('#fff0a0',x,y-1,1,1);P('#fff0a0',x,y+1,1,1);};
 // ① 협곡 암벽 배경: 층층이 쌓인 지층 + 갈라진 틈
 const ST=['#6c5944','#62503c','#74614b'];
 for(let y=0;y<42;y++)P(ST[((y/4)|0)%3],0,y,144,1);
 for(let i=0;i<26;i++){const x=(H(i,3)*142)|0,y0=(H(i,5)*26)|0,l=4+((H(i,7)*9)|0);P('#463727',x,y0,1,l);P('#7e6a52',x+1,y0,1,Math.max(1,l-3));}
 for(let x=0;x<144;x++){const e=Math.min(x,143-x);if(e<9)P('rgba(30,18,8,'+(.46-e*.05)+')',x,0,1,42);}
 // ② 지붕 뒤로 솟은 뾰족한 바위 봉우리
 [[20,22,8,11],[31,22,7,16],[44,22,8,12],[100,22,8,12],[113,22,7,16],[124,22,8,11]].forEach(([cx,by,hw,h],i)=>{tri(cx,by+1,hw+1,h+2,OL);tri(cx,by,hw,h,i%2?'#8c8880':'#9d988e');
  for(let j=0;j<h;j++){const w=Math.round(hw*(1-(j+.5)/h));P('#5e5a52',cx+1,by-j-1,Math.max(0,w),1);}P('#d8d3c6',cx-Math.round(hw*.4),by-Math.round(h*.55),1,Math.round(h*.4));});
 // ③ 지붕: 위에서 내려다본 돌판 (윗면은 밝고 오른쪽으로 갈수록 그늘)
 const lx=y=>Math.round(22-16*(y-20)/13),rx=y=>Math.round(121+16*(y-20)/13);
 for(let y=19;y<=33;y++){const a=lx(y)-1,b=rx(y)+1;P(OL,a,y,b-a+1,1);}
 for(let y=20;y<=33;y++){const a=lx(y),b=rx(y),bd=(y-20)%3;P(bd===0?'#b4bdd0':bd===1?'#98a3ba':'#808ca6',a,y,b-a+1,1);
  for(let x=a+(((y*5)%9));x<=b;x+=9)P('#5a647c',x,y,1,1);P('rgba(20,26,50,.3)',72,y,b-72+1,1);P('rgba(20,26,50,.17)',96,y,b-96+1,1);}
 boul(21,27,6,'#aaa498','#dcd7cc','#6e695f');boul(30,30,4,'#9d978b','#d3cec3','#625d53');boul(122,27,6,'#aaa498','#dcd7cc','#6e695f');boul(113,30,4,'#9d978b','#d3cec3','#625d53');
 // ④ 처마: 두꺼운 돌 들보 + 호박색 장식 못
 P(OL,3,33,139,6);P('#d3a577',4,34,137,1);P('#a87c52',4,35,137,2);P('#6a4a2e',4,37,137,1);for(let x=9;x<138;x+=8){P('#ffcf6a',x,35,2,1);}
 // ⑤ 본관 벽: 불규칙한 석재 블록 + 처마 그림자
 P(OL,7,38,131,36);P('#b98d62',8,39,129,34);
 for(let row=0;row<5;row++){const y=39+row*6;let x=8+((row%2)?3:0);P('#6b4a2e',8,y+5,129,1);
  while(x<136){const w=9+((H(row,x)*9)|0);P('#d6aa7c',x,y,Math.min(w,136-x),1);P(H(x,row)<.3?'#a77c52':'#b98d62',x+1,y+1,Math.max(1,Math.min(w,136-x)-1),4);P('#6b4a2e',x+w,y,1,5);x+=w+1;}}
 P('rgba(20,10,0,.5)',8,39,129,3);P('rgba(40,24,6,.2)',72,39,65,34);
 // 토대: 둥근 큰 돌
 P('#5e4e3c',8,66,129,7);P('#8a7858',8,66,129,1);for(let x=10;x<136;x+=11){disc(x+5,69,5,'#6e5c46',true);P('#8a7858',x+1,66,4,1);}P('#2a1e14',8,72,129,1);
 // ⑥ 모서리 기둥: 쌓은 바위 덩어리
 [8,129].forEach((x0,pi)=>{const cx=x0+4;boul(cx,67,6,'#aaa498','#dcd7cc','#6e695f');boul(cx+(pi?-1:1),57,5,'#a09a8e','#d8d3c8','#666156');boul(cx,48,5,'#b0aa9e','#e2ddd2','#6e695f');boul(cx+(pi?1:-1),40,4,'#a09a8e','#d8d3c8','#666156');});
 // ⑦ 아치형 슬릿 창: 안쪽에서 호박빛이 일렁여요
 [21,110].forEach((x0,wi)=>{const o=(k+wi)&1;P(OL,x0-1,44,16,17);disc(x0+7,48,8,OL,true);P('#2a1a0c',x0,47,14,13);disc(x0+7,48,7,'#2a1a0c',true);
  P('#7a4a14',x0+2,50,10,9);P('#c07a1e',x0+3,51,8,8-o);P('#ffb43a',x0+4,52,6,6-o);P('#ffe27a',x0+5,53+o,4,3);P(OL,x0+6,45,2,15);P(OL,x0,53,14,1);
  P(OL,x0-2,60,18,3);P('#b3a07b',x0-1,61,16,1);P('#7a6648',x0-1,62,16,1);});
 // ⑧ 암모나이트 화석 메달리온
 const fossil=(cx,cy,fl)=>{disc(cx,cy,8,OL);disc(cx,cy,7,'#d9c8a2');disc(cx,cy,6,'#a8937a');disc(cx,cy,5,'#c9a574');
  const sg=fl?-1:1;for(let a=0;a<11;a+=.07){const rr=.6+a*.3;P(a>7?'#6a4a28':'#7a5830',Math.round(cx+sg*Math.cos(a)*rr),Math.round(cy+Math.sin(a)*rr),1,1);}
  for(let a=7.3;a<11;a+=.55){const rr=3.4+(a-7)*.1;P('#8a6a44',Math.round(cx+sg*Math.cos(a)*(rr+1)),Math.round(cy+Math.sin(a)*(rr+1)),1,1);}
  P('#fff1cf',cx-4,cy-3,1,2);P('#8a7452',cx+3,cy+4,2,1);};
 fossil(46,52,0);fossil(98,52,1);
 // ⑨ 모서리 옆 크리스탈 무리 + 광산 수레
 const clus=(cx,by,flip)=>{const f=flip?-1:1;crys(cx-5*f,by,1,3,3,'#7fd6e8','#c4f6ff','#3f9ab8',-1*f);crys(cx,by,2,5,5,'#ffb43a','#ffe27a','#c47a14',1*f);crys(cx+6*f,by,1,2,3,'#ffb43a','#ffe27a','#c47a14',2*f);crys(cx+3*f,by,1,1,2,'#d9a0ff','#f0d4ff','#9a66cc',1);};
 clus(25,72,0);clus(118,72,1);
 // 수레(왼쪽): 호박 원석이 가득
 {const cx=40;P(OL,cx-9,60,19,2);P('#6a5846',cx-8,61,17,1);P(OL,cx-8,62,17,8);P('#7a6650',cx-7,63,15,6);P('#4a3c2e',cx-7,67,15,2);P('#a8937a',cx-7,63,15,1);
  for(let i=0;i<5;i++){const x=cx-6+i*3;tri(x+1,62,1+(i%2),3+(i%3),'#ffb43a');P('#ffe27a',x+1,60-(i%2),1,1);}
  disc(cx-5,70,2,OL);disc(cx+5,70,2,OL);disc(cx-5,70,1,'#a8937a');disc(cx+5,70,1,'#a8937a');if(k&1)glint(cx+2,58);}
 // 곡괭이 + 돌무더기(오른쪽)
 {const cx=104;disc(cx,70,5,OL,true);disc(cx,70,4,'#9a8668',true);disc(cx+7,70,4,OL,true);disc(cx+7,70,3,'#8a7858',true);P('#d9c8a2',cx-2,66,2,1);
  for(let i=0;i<9;i++)P('#7a5430',cx+10-i,56+i,1,1);for(let i=0;i<9;i++)P('#5a3a1c',cx+11-i,56+i,1,1);P(OL,cx+4,53,7,2);P('#aab0bc',cx+5,54,5,1);P('#7a8090',cx+4,55,2,1);P('#7a8090',cx+9,55,2,1);}
 // ⑩ 가운데 탑: 위에 거대한 바위 + 호박 크리스탈
 P(OL,53,11,39,28);P('#a3794f',54,12,37,26);P('#c08d5e',54,12,2,26);P('#6b4a2e',88,12,3,26);
 for(let y=15;y<38;y+=5){P('#6b4a2e',57,y,31,1);for(let x=57+(((y/5)|0)%2?4:0);x<88;x+=9)P('#6b4a2e',x,y-4,1,4);}
 P(OL,51,8,43,5);P('#d6aa7c',52,9,41,2);P('#a87c52',52,11,41,1);
 [[57,0,-1],[87,1,1]].forEach(([cx,o,ln])=>{crys(cx,8,2,3,5,'#7fd6e8','#c4f6ff','#3f9ab8',ln*2);crys(cx+ln*4,8,1,2,3,'#ffb43a','#ffe27a','#c47a14',ln);if((k+o)%4===1)glint(cx+ln,0);});
 boul(67,8,4,'#9d978b','#d3cec3','#625d53');boul(77,8,4,'#aaa498','#dcd7cc','#6e695f');boul(72,4,5,'#b0aa9e','#e2ddd2','#6e695f');P('#5a4a36',73,2,1,3);P('#5a4a36',72,5,2,1);
 // 탑 문장: 금빛 테두리 + 산 모양
 disc(72,27,9,OL);disc(72,27,8,'#ffcf6a');disc(72,27,6,'#3a2a1c');P('#fff0b0',66,22,2,1);
 tri(70,32,5,8,'#d9c8a2');tri(76,32,3,5,'#a8937a');P('#ffffff',69,26,1,1);P('#ffb43a',72,23,2,2);
 // ⑪ GYM 간판 (4×5 도트 글씨) — 돌판에 새긴 글자
 P(OL,59,38,27,11);P('#d9c8a2',60,39,25,8);P('#f2e6c4',60,39,25,1);P('#8a7452',60,46,25,1);
 const F={G:['.XX.','X...','X.XX','X..X','.XX.'],Y:['X..X','X..X','.XX.','.X..','.X..'],M:['X..X','XXXX','XXXX','X..X','X..X']};
 'GYM'.split('').forEach((ch,i)=>F[ch].forEach((row,ry)=>{for(let rx2=0;rx2<4;rx2++)if(row[rx2]==='X')P('#3a2a1c',65+i*5+rx2,41+ry,1,1);}));
 // ⑫ 현관 기둥 + 동굴 아치 입구
 [[55,'#e2d3ac'],[83,'#e2d3ac']].forEach(([x0,lc])=>{P(OL,x0-1,49,9,24);P('#c9b48c',x0,50,7,22);P(lc,x0,50,2,22);P('#8a7452',x0+5,50,2,22);P('#9a8460',x0+2,56,3,1);P('#9a8460',x0+2,64,3,1);P(OL,x0-2,47,11,3);P('#e2d3ac',x0-1,48,9,1);P(OL,x0-2,70,11,3);});
 disc(72,60,11,OL,true);P(OL,61,60,23,13);disc(72,60,10,'#b39d78',true);P('#b39d78',62,60,21,12);
 for(let a=0;a<7;a++){const an=Math.PI*(a+.5)/7,x=Math.round(72-Math.cos(an)*10),y=Math.round(60-Math.sin(an)*10);P('#6e5c46',x,y,1,2);}
 disc(72,60,8,'#1c120a',true);P('#1c120a',64,60,17,12);
 const gl=k&1;P('#3a2410',65,66,15,6);P('#7a4a14',66,68,13,4);P('#c07a1e',68,70,9,2);P(gl?'#ffcf6a':'#ffb43a',70,69,5,2);P('#ffe27a',71,70,3,1);
 [[67,56],[77,58]].forEach(([x,y],i)=>{P('#2a1a0c',x,y,1,4);if((k+i)&1){P('#ffcf6a',x-1,y+4,3,1);P('#fff0a0',x,y+4,1,1);}});
 for(const sx of [66,70,75,79]){const h=2+((H(sx,1)*3)|0);P('#4a3a2a',sx,52+((sx%3)?1:0),2,h);}
 // ⑬ 계단 (윗면은 밝게, 수직면은 어둡게)
 P(OL,59,71,27,4);P('#e2d3ac',60,72,25,1);P('#a8937a',60,73,25,1);
 P(OL,54,74,37,4);P('#e2d3ac',55,75,35,1);P('#a8937a',55,76,35,1);
 P(OL,49,77,47,3);P('#e2d3ac',50,78,45,1);
 return GP_RB[k]=cv;}
function gpRockBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpRockSheet(fr),0,0,144,80,2*GP_T,0,288,160);}
function gpRockFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpRock').forEach(e=>e.remove());if(!th.rock||GP.scene!=='out')return;
 const d=document.createElement('div');d.className='gpRock';let h='<b></b>';
 for(let i=0;i<14;i++)h+='<i style="left:'+((i*7.1+((i*37)%11))%96)+'%;--dx:'+((i%2?1:-1)*(3+(i%4)*3))+'px;animation-delay:'+(-(i*.9)%6)+'s;animation-duration:'+(3.2+(i%4)*.7)+'s"></i>';
 for(let i=0;i<8;i++)h+='<u style="top:'+(8+((i*13)%80))+'%;animation-delay:'+(-(i*1.7)%9)+'s;animation-duration:'+(7+(i%3)*2)+'s"></u>';
 d.innerHTML=h;GP.el.appendChild(d);}
function gpTileForest(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out';
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=k=>gpRnd(x,y,k),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const grass=()=>{const b=out?'#8bd17c':'#4f9a58',d=out?'#6bbd5e':'#3d8648';r(b,0,0,16,16);for(let i=0;i<4;i++){const gx=(R(10+i)*13)|0,gy=(R(20+i)*13)|0;r(d,gx,gy+1,1,2);r(d,gx+1,gy,1,2);}for(let i=0;i<2;i++)r(out?'#a9e69a':'#73b874',(R(30+i)*14)|0,(R(40+i)*14)|0,1,1);};
 const dirt=()=>{r(out?'#dcc590':'#9a7a4e',0,0,16,16);for(let k=0;k<6;k++)r(k%2?(out?'#c8ad76':'#86683f'):(out?'#ecd9a8':'#b08c5c'),(R(k)*14)|0,(R(k+9)*14)|0,2,1);if(R(5)<.35)r('#5cbc6c',2+((R(6)*10)|0),2+((R(7)*10)|0),2,1);};
 const door=()=>{r('#3a2412',2,1,12,15);r('#8a5a2e',3,2,10,14);r('#6e4624',7,3,2,13);r('#3f9a52',3,2,2,7);r('#6fc06a',3,2,1,4);r('#3f9a52',11,6,2,6);r('#ffd23f',5,9,1,2);r('#ffd23f',10,9,1,2);};
 switch(ch){
  case 'X':grass();break;
  case '.':dirt();break;
  case ',':grass();break;
  case 'f':grass();for(let i=0;i<3;i++){const fx=2+((R(60+i)*10)|0),fy=2+((R(70+i)*10)|0),c=['#ff7aa8','#ffe066','#ffffff','#c99bff'][(R(80+i)*4)|0];r(c,fx,fy,2,2);r('#ffb300',fx,fy,1,1);}break;
  case 't':grass();r('#00000026',2,12,12,3);r('#6b4423',7,10,3,5);r('#4a2e16',9,10,1,5);
   ctx.fillStyle='#1f6a38';ctx.beginPath();ctx.arc(X+16,Y+13,14,0,7);ctx.fill();ctx.fillStyle='#2f8f4e';ctx.beginPath();ctx.arc(X+14,Y+11,10,0,7);ctx.fill();ctx.fillStyle='#4fb866';ctx.beginPath();ctx.arc(X+11,Y+8,5,0,7);ctx.fill();ctx.fillStyle='#8be08b';ctx.fillRect(X+8,Y+5,4,3);ctx.fillRect(X+17,Y+6,3,2);break;
  case 'o':grass();ctx.fillStyle='#00000030';ctx.fillRect(X+4,Y+25,24,4);ctx.fillStyle='#5e3a1f';ctx.fillRect(X+7,Y+13,18,13);ctx.fillStyle='#a8723a';ctx.beginPath();ctx.ellipse(X+16,Y+13,9,5,0,0,7);ctx.fill();ctx.fillStyle='#d19a58';ctx.beginPath();ctx.ellipse(X+16,Y+13,6,3,0,0,7);ctx.fill();ctx.fillStyle='#a8723a';ctx.fillRect(X+14,Y+12,4,1);break;
  case 'B':
   if(at(0,-1)!=='B'){r('#3f9a52',0,0,16,16);for(let yy=0;yy<16;yy+=4){r('#2f7e40',0,yy+3,16,1);for(let xx=(yy%8?0:4);xx<16;xx+=8)r('#2f7e40',xx,yy,1,3);r('#6fc06a',(yy%8?1:5),yy,3,1);}r('#8be08b',0,0,16,2);r('#245c34',0,13,16,3);}
   else{r('#b98450',0,0,16,16);for(let yy=0;yy<16;yy+=4){r('#8a5e32',0,yy+3,16,1);r('#d3a06a',0,yy,16,1);}r('#6e4624',((R(3)*10)|0)+2,5,2,2);if(at(0,1)!=='B'){r('#5e3a1f',0,13,16,3);r('#3e2412',0,15,16,1);}}break;
  case 'W':case 'V':case 'D':
   if(out){r('#a87444',0,0,16,16);for(let xx=0;xx<16;xx+=4)r('#7a5230',xx+3,0,1,16);r('#c99a62',0,0,16,1);r('#5e3a1f',0,14,16,2);r('#3f9a52',0,13,16,1);}
   else{r('#2c6a3a',0,0,16,16);for(let k=0;k<7;k++){const a=(R(30+k)*13)|0,b=(R(40+k)*13)|0;r('#3f9a52',a,b,3,2);r('#1f4e2c',a,b+2,3,1);}r('#5cbc6c',0,0,16,1);r('#1f4e2c',0,14,16,2);}
   if(ch==='V'){r('#5e3a1f',3,2,10,10);r('#d6f7c4',4,3,8,8);r('#9ee08a',4,7,8,4);r('#5e3a1f',7,3,2,8);r('#5e3a1f',4,6,8,1);r('#ffffff',5,4,2,1);r('#3f9a52',3,10,3,2);r('#3f9a52',10,2,3,2);r('#3a2412',2,12,12,2);}
   if(ch==='D'){door();}break;
  case 'M':case 'N':{r('#5e4128',0,0,16,16);for(const xx of [2,6,10,13])r('#4a3220',xx,2,1,12);r('#7a5636',4,3,1,10);r('#7a5636',11,4,1,9);r('#2f7a40',0,0,16,3);r('#5cbc6c',1,2,3,1);r('#5cbc6c',8,2,4,1);r('#3a2412',0,14,16,2);
   if(ch==='N'){const sw=(fr%2)*1;r('#3a2412',7,0,2,3);r('#ffe066',5,4+sw,6,7);r('#fff4b0',6,5+sw,4,4);r('#a87a1c',5,11+sw,6,1);
    ctx.save();const gr=ctx.createRadialGradient(X+16,Y+16,2,X+16,Y+16,26);gr.addColorStop(0,'rgba(255,230,120,.42)');gr.addColorStop(1,'rgba(255,230,120,0)');ctx.fillStyle=gr;ctx.fillRect(X-10,Y-10,52,52);ctx.restore();}break;}
  case 'P':dirt();r('#00000026',3,13,11,2);r('#6b4a2a',4,0,8,14);r('#8a5e38',5,0,2,14);r('#4a3220',10,0,2,14);r('#3f9a52',4,3,3,3);r('#6fc06a',4,3,1,2);r('#3f9a52',9,7,3,3);r('#3f9a52',5,10,3,2);break;
  case 'R':r('#2f7a40',0,0,16,16);for(let k=0;k<6;k++){const a=(R(50+k)*12)|0,b=(R(60+k)*11)|0;r('#4fb866',a,b,3,2);r('#1f5e30',a+1,b+2,3,1);}if(R(9)<.4){r('#ff5a6a',(R(10)*12)|0,(R(11)*10)|0,2,2);}
   if(at(0,-1)!=='R')r('#7fd08a',0,0,16,2);if(at(0,1)!=='R'){r('#1f4e2c',0,12,16,4);}if(at(-1,0)!=='R')r('#1f4e2c',0,0,1,16);if(at(1,0)!=='R')r('#1f4e2c',15,0,1,16);break;
  case 'k':dirt();r('#00000026',3,13,10,2);r('#f5efdf',7,8,2,5);r('#e8416b',5,5,6,4);r('#ff7aa8',5,5,6,1);r('#ffffff',6,6,1,1);r('#f5efdf',3,10,1,3);r('#ffb347',2,8,3,3);r('#f5efdf',11,10,1,3);r('#8a6af0',10,8,3,3);if(fr%2)r('#ffffa0',8,3,1,1);break;
  case 'T':{const m2=map.slice();m2[y]=m2[y].slice(0,x)+'w'+m2[y].slice(x+1);gpTile(ctx,m2,x,y,scene,fr);
   r('#1f5e30',0,0,16,16);for(let k=0;k<5;k++){const a=(R(50+k)*11)|0,b=(R(60+k)*11)|0;r('#2f8f4e',a,b,5,3);r('#4fb866',a+1,b,2,1);}
   for(let yy=1;yy<16;yy+=3){r('#14401f',0,yy,16,1);}
   for(const[a,b]of[[2,2],[11,3],[5,7],[12,9],[3,12],[9,13]]){r('#ff5a6a',a,b,2,2);r('#ffb0b8',a,b,1,1);}
   r('#14401f',0,0,16,1);r('#14401f',0,15,16,1);if(fr%2){r('#a8f0a0',7,4,1,1);r('#a8f0a0',4,10,1,1);}break;}
  case 'r':dirt();r('#3f9a52',1,0,14,16);r('#6fc06a',7,2,2,12);r('#6fc06a',4,7,8,2);r('#ffe066',1,0,1,16);r('#ffe066',14,0,1,16);r('#c9f2a0',7,7,2,2);break;
  default:gpTile(ctx,map,x,y,scene,fr);
 }
}
const GP_FOB={};
function gpForestSheet(fr){
 const k=fr&3;if(GP_FOB[k])return GP_FOB[k];
 const cv=document.createElement('canvas');cv.width=144;cv.height=80;const g=cv.getContext('2d');
 const OL='#10301c',P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};
 const disc=(cx,cy,Rr,c,top)=>{for(let y=-Rr;y<=(top?0:Rr);y++){const hw=Math.round(Math.sqrt(Rr*Rr-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 const bush=(cx,cy,Rr)=>{disc(cx,cy,Rr+1,OL);disc(cx,cy,Rr,'#2f8f4e');disc(cx-1,cy-1,Rr-2,'#4fb866');P('#8be08b',cx-Rr+3,cy-Rr+3,2,1);P('#8be08b',cx+2,cy-Rr+2,1,1);P('#1f6a38',cx+Rr-3,cy+2,2,1);};
 const mush=(cx,by,Rr,cap)=>{P(OL,cx-2,by,5,7);P('#f5efdf',cx-1,by,3,6);P('#c9c2a8',cx+1,by,1,6);disc(cx,by,Rr+1,OL,true);disc(cx,by,Rr,cap,true);P('#ffffff',cx-Rr+2,by-3,2,2);P('#ffffff',cx+1,by-5,2,2);P('#ffffff',cx+Rr-3,by-2,2,1);};
 // ① 거목 캐노피 (지붕 뒤로 뭉게뭉게)
 [[10,27,6],[134,27,6],[24,20,9],[120,20,9],[46,12,13],[98,12,13],[72,9,16]].forEach(a=>bush(a[0],a[1],a[2]));
 // ② 이끼 지붕
 const lx=y=>Math.round(30-22*(y-17)/10),rx=y=>Math.round(113+22*(y-17)/10);
 for(let y=17;y<=27;y++)P(OL,lx(y)-1,y,rx(y)-lx(y)+3,1);
 for(let y=18;y<=27;y++){const a=lx(y),b=rx(y),bd=(y-18)%3;P(bd===0?'#7fd08a':bd===1?'#4fb866':'#2f8f4e',a,y,b-a+1,1);for(let x=a+((y*5)%7);x<=b;x+=7)P('#1f6a38',x,y,2,1);P('rgba(10,40,16,.26)',84,y,b-84+1,1);}
 P('#c9f2a0',lx(18)+1,18,rx(18)-lx(18)-1,1);
 for(let i=0;i<9;i++)P(['#ff9ab8','#ffe066','#ffffff'][i%3],22+((i*29)%100),20+((i*7)%7),2,1);
 // ③ 통나무 처마 + 늘어진 잎
 P(OL,3,27,139,6);P('#b9824a',4,28,137,1);P('#8a5a2e',4,29,137,2);P('#5e3a1f',4,31,137,1);
 for(let x=7;x<138;x+=9){P(OL,x-1,32,6,3);P('#4fb866',x,32,4,2);P('#8be08b',x,32,2,1);}
 // ④ 통나무집 벽 + 이끼 낀 돌 밑단
 P(OL,7,32,131,41);P('#a87444',8,33,129,38);
 for(let x=8;x<137;x+=6){P('#c99a62',x,35,1,29);P('#7a5230',x+5,35,1,29);if((x*7)%4===1)P('#6e4624',x+2,40+((x*3)%18),2,2);}
 P('rgba(10,30,10,.5)',8,35,129,3);
 P('#7c7a6a',8,64,129,6);for(let x=8;x<136;x+=10){P('#5c5a4c',x,64,1,6);P('#9a9884',x+2,66,5,1);}P('#4fb866',8,64,129,1);
 for(let x=11;x<135;x+=13){if(x>=45&&x<=100)continue;P('#4fb866',x,65,4,2);P('#2f8f4e',x+1,67,2,1);}
 P(OL,8,70,129,1);
 // ⑤ 모서리 통나무 기둥 + 덩굴
 [8,129].forEach(x0=>{P(OL,x0-1,32,10,40);P('#7a4b2a',x0,33,8,37);P('#a8723a',x0,33,2,37);P('#4a2e16',x0+6,33,2,37);for(let y=38;y<66;y+=8)P('#4a2e16',x0+2,y,4,1);P('#4fb866',x0+1,33,2,13);P('#8be08b',x0+1,33,1,6);P('#2f8f4e',x0+5,50,2,10);P(OL,x0-2,31,12,3);P('#4fb866',x0-1,32,10,1);P(OL,x0-2,69,12,3);P('#8a5a2e',x0-1,70,10,1);});
 // ⑥ 둥근 창문 + 꽃 화분
 [30,114].forEach((cx,wi)=>{const cy=47;disc(cx,cy,8,OL);disc(cx,cy,7,'#8a5a2e');disc(cx,cy,5,((k+wi)&1)?'#fff3b0':'#ffe58a');P('#9ee08a',cx-4,cy+2,9,2);P('#8a5a2e',cx-5,cy,11,1);P('#8a5a2e',cx,cy-5,1,11);P('#ffffff',cx-3,cy-3,2,1);
  P(OL,cx-9,cy+8,19,5);P('#8a5a2e',cx-8,cy+9,17,3);P('#4fb866',cx-8,cy+8,17,1);[['#ff7aa8',-6],['#ffe066',-2],['#c99bff',2],['#ff7aa8',6]].forEach(f=>P(f[0],cx+f[1],cy+6,2,2));});
 // ⑦ 거목 줄기 (지붕을 뚫고 솟은 탑) + 잎 문장
 const hwf=y=>11+Math.round((y-12)*.55);
 for(let y=12;y<=33;y++){const hw=hwf(y);P(OL,72-hw-1,y,2*hw+3,1);P('#7a4b2a',72-hw,y,2*hw+1,1);P('#a8723a',72-hw,y,3,1);P('#4a2e16',72+hw-2,y,3,1);}
 for(const dx of [-8,-3,3,8])for(let y=14;y<32;y+=5)P('#4a2e16',72+dx+((y*3)%3),y,1,3);
 P('#4fb866',58,29,6,2);P('#2f8f4e',59,31,4,1);P('#4fb866',81,26,5,2);P('#8be08b',82,26,2,1);
 disc(72,23,8,OL);disc(72,23,7,'#ffd23f');disc(72,23,5,'#1f6a38');disc(72,23,4,'#2f8f4e');P('#c9f2a0',70,22,5,2);P('#8be08b',71,20,3,2);P('#8be08b',72,19,1,1);P('#4fb866',72,25,1,3);P('#fff2b0',67,19,1,2);
 // ⑧ GYM 간판 (나무판 + 잎 모서리)
 P('#5e3a1f',62,33,1,3);P('#5e3a1f',82,33,1,3);P(OL,59,35,27,11);P('#c99a62',60,36,25,8);P('#e8c08a',60,36,25,1);P('#8a5a2e',60,43,25,1);P('#4fb866',59,35,3,2);P('#4fb866',83,35,3,2);P('#4fb866',59,44,3,2);P('#4fb866',83,44,3,2);
 const F={G:['.XX.','X...','X.XX','X..X','.XX.'],Y:['X..X','X..X','.XX.','.X..','.X..'],M:['X..X','XXXX','XXXX','X..X','X..X']};
 'GYM'.split('').forEach((ch,i)=>F[ch].forEach((row,ry)=>{for(let rx2=0;rx2<4;rx2++)if(row[rx2]==='X')P('#1f5e30',65+i*5+rx2,38+ry,1,1);}));
 // ⑨ 호박등 랜턴 (깜빡임)
 [47,97].forEach((cx,li)=>{disc(cx,55,8,'rgba(255,230,120,.13)');P('#5e3a1f',cx-3,48,5,1);P('#5e3a1f',cx,48,1,3);P('#5e3a1f',cx-2,50,5,1);P(OL,cx-2,51,5,8);P(((k+li)&1)?'#ffe066':'#ffd23f',cx-1,52,3,6);P('#fff3b0',cx,53,1,2);P('#5e3a1f',cx-2,59,5,1);});
 // ⑩ 현관: 통나무 기둥 + 덩굴 아치문 + 따뜻한 불빛
 [57,83].forEach(x0=>{P(OL,x0-1,45,8,27);P('#7a4b2a',x0,46,6,25);P('#a8723a',x0,46,2,25);P('#4a2e16',x0+4,46,2,25);P(OL,x0-2,44,10,3);P('#4fb866',x0-1,45,8,1);P(OL,x0-2,70,10,3);P('#8a5a2e',x0-1,71,8,1);});
 disc(72,58,8,OL,true);P(OL,64,58,17,14);disc(72,58,7,'#6e8a3a',true);P('#6e8a3a',65,58,15,13);disc(72,58,5,'#16301c',true);P('#16301c',67,58,11,13);
 P('#7a5a20',67,66,11,5);P('#c9983a',68,68,9,3);P('#ffe066',69,69,7,2);P(k&1?'#fff3b0':'#ffe58a',71,70,3,1);P('#4fb866',67,66,2,3);P('#4fb866',76,66,2,3);
 P('#4fb866',68,50,2,2);P('#8be08b',74,51,2,1);P('#2f8f4e',65,58,1,6);P('#2f8f4e',79,58,1,5);P('#4fb866',65,55,2,2);P('#4fb866',78,54,2,2);P('#ffd23f',71,49,3,2);
 // ⑪ 이끼 낀 돌계단
 P(OL,59,71,27,4);P('#cfc8ae',60,72,25,1);P('#9e9880',60,73,25,1);P(OL,54,74,37,4);P('#cfc8ae',55,75,35,1);P('#9e9880',55,76,35,1);P(OL,49,77,47,3);P('#cfc8ae',50,78,45,1);
 P('#4fb866',62,72,5,1);P('#4fb866',78,75,6,1);P('#4fb866',52,78,5,1);P('#4fb866',88,78,4,1);
 // ⑫ 곁들임: 큰 버섯 · 꽃 · 반딧불
 mush(21,73,7,'#e8416b');mush(123,73,7,'#8a6af0');mush(34,75,4,'#ffb347');mush(110,75,4,'#e8416b');
 for(let i=0;i<12;i++){const x=14+i*10;if(x>=44&&x<=100)continue;P('#2f8f4e',x,76,1,3);P(['#ff7aa8','#ffe066','#ffffff','#c99bff'][i%4],x-1,74,3,2);}
 for(let i=0;i<8;i++){const x=(8+i*17+k*6)%140,y=5+((i*29+k*9)%66);if((i+k)%2){P('rgba(244,255,160,.35)',x-1,y-1,3,3);P('#f4ffa0',x,y,1,1);}}
 return GP_FOB[k]=cv;}

function gpForestBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpForestSheet(fr),0,0,144,80,2*GP_T,0,288,160);}
function gpForestFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpLeaf').forEach(e=>e.remove());if(!th.forest||GP.scene!=='out')return;
 const d=document.createElement('div');d.className='gpLeaf';let h='<b></b>';
 for(let i=0;i<14;i++)h+='<i style="left:'+((i*7.3+((i*41)%11))%96)+'%;--dx:'+((i%2?1:-1)*(10+(i%4)*6))+'px;animation-delay:'+(-(i*.9)%7)+'s;animation-duration:'+(5+(i%4)*1.2)+'s"></i>';
 d.innerHTML=h;GP.el.appendChild(d);}
const GP_EB={};
function gpElecSheet(fr){
 const k=fr&3;if(GP_EB[k])return GP_EB[k];
 const cv=document.createElement('canvas');cv.width=144;cv.height=80;const g=cv.getContext('2d');
 const OL='#14162a',P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};
 const disc=(cx,cy,Rr,c,top)=>{for(let y=-Rr;y<=(top?0:Rr);y++){const hw=Math.round(Math.sqrt(Rr*Rr-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 const bolt=(cx,cy,c)=>{[[2,3],[1,3],[0,3],[0,5],[2,2],[1,2],[0,2]].forEach((a,i)=>P(c,cx-2+a[0],cy-4+i,a[1],1));};
 const arc=(x1,y1,x2,y2,sd)=>{let px=x1,py=y1;for(let i=1;i<=10;i++){const x=Math.round(x1+(x2-x1)*i/10),y=Math.round(y1+(y2-y1)*i/10)+(i<10?((i*13+sd*7)%7)-3:0);
  P('rgba(150,230,255,.4)',x-1,Math.min(y,py)-1,3,Math.abs(y-py)+3);P('#9fe8ff',x,Math.min(y,py),1,Math.abs(y-py)+1);P('#ffffff',x,y,1,1);px=x;py=y;}};
 const drum=(cx,by)=>{P(OL,cx-5,by,11,13);P('#ffd23f',cx-4,by+1,9,11);P('#e8a800',cx+2,by+1,3,11);P('#fff3b0',cx-4,by+1,2,11);P(OL,cx-4,by+3,9,1);P(OL,cx-4,by+9,9,1);bolt(cx,by+6,OL);};
 // ① 지붕: 노란 골판 패널
 const lx=y=>Math.round(30-22*(y-17)/10),rx=y=>Math.round(113+22*(y-17)/10);
 for(let y=17;y<=27;y++)P(OL,lx(y)-1,y,rx(y)-lx(y)+3,1);
 for(let y=18;y<=27;y++){const a=lx(y),b=rx(y),bd=(y-18)%3;P(bd===0?'#ffe27a':bd===1?'#ffd23f':'#e8a800',a,y,b-a+1,1);for(let x=a+((y*5)%6);x<=b;x+=6)P('#b88000',x,y,1,1);P('rgba(60,30,0,.25)',84,y,b-84+1,1);}
 P('#fff3b0',lx(18)+1,18,rx(18)-lx(18)-1,1);
 // ② 철골 처마 + 경고 띠
 P(OL,3,27,139,6);P('#aab0c4',4,28,137,1);P('#8a90a4',4,29,137,2);P('#5b6684',4,31,137,1);for(let x=4;x<140;x+=6)P('#ffd23f',x,29,3,2);
 // ③ 철판 벽 + 리벳 + 경고 밑단
 P(OL,7,32,131,41);P('#7d839a',8,33,129,38);
 for(let y=36;y<62;y+=8){P('#5b6684',8,y,129,1);P('#aab0c4',8,y+1,129,1);}
 for(let x=20;x<136;x+=24)P('#5b6684',x,33,1,31);
 for(let y=37;y<62;y+=8)for(let x=10;x<136;x+=12)P('#d6dae6',x,y+3,1,1);
 P('rgba(10,10,30,.5)',8,33,129,3);
 P('#3f465e',8,64,129,6);P('#5b6684',8,64,129,1);for(let x=8;x<136;x+=6)if(x<46||x>98)P('#ffd23f',x,67,3,2);P(OL,8,70,129,1);
 // ④ 철골 기둥 + 경고 줄무늬
 [8,129].forEach(x0=>{P(OL,x0-1,32,10,40);P('#8a90a4',x0,33,8,37);P('#d6dae6',x0,33,2,37);P('#5b6684',x0+6,33,2,37);for(let y=37;y<66;y+=10){P('#ffd23f',x0,y,8,3);P(OL,x0+1,y,2,3);P(OL,x0+5,y,2,3);}P(OL,x0-2,31,12,3);P('#ffd23f',x0-1,32,10,1);P(OL,x0-2,69,12,3);P('#5b6684',x0-1,70,10,1);});
 // ⑤ 모니터 창문 (번개 마크 + 깜빡이는 화면)
 [21,110].forEach((x0,wi)=>{P(OL,x0-1,39,16,18);P('#0f2540',x0,40,14,16);P('#1f5e8a',x0,48,14,8);P('#2a9ad0',x0,52,14,4);if((k+wi)&1)P('#9fe8ff',x0+1,41,12,1);bolt(x0+7,47,'#ffe066');P('#fff',x0+7,44,1,1);
  P(OL,x0-2,36,18,3);P('#5b6684',x0-1,37,16,1);P('#ffd23f',x0-1,38,16,1);P(OL,x0-2,57,18,3);P('#8a90a4',x0-1,57,16,1);P('#5b6684',x0-1,58,16,1);});
 // ⑥ 중앙 변전탑 + 번개 문장
 disc(72,22,14,'rgba(255,230,90,.14)');
 P(OL,53,10,39,24);P('#5b6684',54,10,37,23);P('#8a90a4',54,10,2,23);P('#3f465e',88,10,3,23);for(let y=14;y<33;y+=4)P('#3f465e',57,y,31,1);
 P(OL,51,6,43,5);P('#aab0c4',52,7,41,2);P('#5b6684',52,9,41,1);
 P(OL,71,0,3,8);P('#d6dae6',72,0,1,8);P('#ffd23f',70,4,5,1);P('#ffd23f',70,6,5,1);
 disc(72,22,10,OL);disc(72,22,9,'#ffd23f');disc(72,22,7,'#14162a');bolt(72,22,'#ffe066');P('#fff',71,19,1,1);P('#9fe8ff',74,25,1,1);
 // ⑦ GYM 간판 (검은 판 + 노란 글씨)
 P(OL,59,35,27,11);P('#1a1d2a',60,36,25,9);P('#ffd23f',60,36,25,1);P('#ffd23f',60,44,25,1);P('#d6dae6',61,37,1,1);P('#d6dae6',83,37,1,1);
 const F={G:['.XX.','X...','X.XX','X..X','.XX.'],Y:['X..X','X..X','.XX.','.X..','.X..'],M:['X..X','XXXX','XXXX','X..X','X..X']};
 'GYM'.split('').forEach((ch,i)=>F[ch].forEach((row,ry)=>{for(let rx2=0;rx2<4;rx2++)if(row[rx2]==='X')P('#ffd23f',65+i*5+rx2,38+ry,1,1);}));
 // ⑧ 플라즈마 구 가로등
 [47,97].forEach((cx,li)=>{P('#5b6684',cx,54,1,6);P(OL,cx-2,59,5,3);P('#8a90a4',cx-1,60,3,1);disc(cx,52,7,'rgba(120,220,255,.16)');disc(cx,52,4,OL);disc(cx,52,3,((k+li)&1)?'#9fe8ff':'#cfe9ff');P('#ffffff',cx-1,51,1,1);if((k+li)&1){P('#fff',cx+3,50,1,1);P('#9fe8ff',cx-4,53,1,1);}});
 // ⑨ 현관: 철골 기둥 + 노란 아치문 + 푸른 전류
 [57,83].forEach(x0=>{P(OL,x0-1,45,8,27);P('#8a90a4',x0,46,6,25);P('#d6dae6',x0,46,2,25);P('#5b6684',x0+4,46,2,25);for(let y=50;y<68;y+=8)P('#ffd23f',x0,y,6,2);P(OL,x0-2,44,10,3);P('#ffd23f',x0-1,45,8,1);P(OL,x0-2,70,10,3);P('#5b6684',x0-1,71,8,1);});
 disc(72,58,8,OL,true);P(OL,64,58,17,14);disc(72,58,7,'#ffd23f',true);P('#ffd23f',65,58,15,13);disc(72,58,5,OL,true);P(OL,67,58,11,13);
 for(let y=52;y<58;y+=2)P('#5b6684',67,y,11,1);P('#1f5e8a',67,62,11,9);P('#4fd0f0',68,65,9,6);P('#cfe9ff',69,68,7,3);
 if(k&1){P('#fff',69,60,1,3);P('#9fe8ff',70,63,1,2);P('#fff',75,61,1,3);}else{P('#9fe8ff',72,60,1,3);P('#fff',73,63,1,2);}
 P('#14162a',70,50,5,1);
 // ⑩ 금속 계단
 P(OL,59,71,27,4);P('#ffd23f',60,72,25,1);P('#8a90a4',60,73,25,1);P(OL,54,74,37,4);P('#ffd23f',55,75,35,1);P('#8a90a4',55,76,35,1);P(OL,49,77,47,3);P('#ffd23f',50,78,45,1);
 // ⑪ 테슬라 코일 두 대 + 전기 아크
 [24,120].forEach((cx,ci)=>{disc(cx,8,10,'rgba(120,220,255,.14)');P(OL,cx-4,23,9,5);P('#5b6684',cx-3,24,7,3);P(OL,cx-2,10,5,14);P('#8a90a4',cx-1,10,3,14);P('#d6dae6',cx-1,10,1,14);for(let y=12;y<23;y+=3)P('#ffd23f',cx-3,y,7,1);
  disc(cx,8,5,OL);disc(cx,8,4,((k+ci)&1)?'#cfe9ff':'#9fe8ff');P('#ffffff',cx-2,6,2,2);});
 if(k!==3){arc(28,8,70,3,k);arc(76,3,116,8,k+3);}
 if(k===1)arc(24,13,20,24,5);
 // ⑫ 배터리 통 · 불꽃 · 땅 위 스파크
 drum(20,67);drum(33,70);drum(111,70);drum(124,67);
 for(let i=0;i<10;i++){const x=(6+i*14+k*9)%140,y=4+((i*31+k*11)%70);if((i+k)%2){P('#ffe066',x,y,1,1);P('rgba(255,255,255,.7)',x+1,y,1,1);}}
 return GP_EB[k]=cv;}

function gpElecBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpElecSheet(fr),0,0,144,80,2*GP_T,0,288,160);}
function gpElecFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpZap').forEach(e=>e.remove());if(!th.elec||GP.scene!=='out')return;
 const d=document.createElement('div');d.className='gpZap';let h='<b></b>';
 for(let i=0;i<16;i++)h+='<i style="left:'+((i*6.3+((i*29)%13))%96)+'%;top:'+(8+((i*37)%72))+'%;--dx:'+((i%2?1:-1)*(6+(i%4)*5))+'px;animation-delay:'+(-(i*.37)%2.4)+'s;animation-duration:'+(1.2+(i%4)*.4)+'s"></i>';
 d.innerHTML=h;GP.el.appendChild(d);}
const GP_WB={};
function gpWaveSheet(fr){
 const k=fr&3;if(GP_WB[k])return GP_WB[k];
 const cv=document.createElement('canvas');cv.width=144;cv.height=80;const g=cv.getContext('2d');
 const OL='#0e2a4a',P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};
 const disc=(cx,cy,Rr,c,top)=>{for(let y=-Rr;y<=(top?0:Rr);y++){const hw=Math.round(Math.sqrt(Rr*Rr-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 const fish=(x,y,c,d)=>{P(c,x,y,4,2);P(c,d>0?x-2:x+4,y-1,2,1);P(c,d>0?x-2:x+4,y+2,2,1);P('#ffffff',d>0?x+3:x,y,1,1);P('#0e2a4a',d>0?x+3:x,y,1,1);};
 const shell=(cx,by,Rr,c)=>{disc(cx,by,Rr+1,OL,true);disc(cx,by,Rr,c,true);for(let a=-Rr+2;a<=Rr-2;a+=2)P('#ffffff',cx+a,by-Rr+2+Math.abs(a)/3|0,1,Rr-2-(Math.abs(a)/3|0));P('#ffd8e8',cx-Rr,by,2*Rr+1,1);P(OL,cx-Rr-1,by+1,2*Rr+3,1);};
 // ① 유리 돔 수족관 (안에서 물고기가 헤엄쳐요)
 disc(72,14,17,OL,true);disc(72,14,16,'#d8f3ff',true);disc(72,14,14,'#8fd8f8',true);for(let y=-14;y<=-6;y++){const hw=Math.round(Math.sqrt(196-y*y));P('#bfeaff',72-hw,14+y,hw*2+1,1);}
 P('#5ab0ee',58,10,29,4);P('#3fa0e6',58,11,29,3);
 fish(60+((k*6)%18),9,'#ff8a3c',1);fish(84-((k*5)%20),12,'#ffd23f',-1);fish(66+((k*3)%10),5,'#ff7aa8',1);
 P('#ffffff',64+k*2,6,1,1);P('#ffffff',78-k,4+(k%2),1,1);P('#ffffff',70+k,8,1,1);
 P('#f3ead2',72,0,1,14);P('#f3ead2',64,4,1,10);P('#f3ead2',80,4,1,10);P('#ffffff',60,7,2,1);P('#ffffff',66,2,2,1);
 // ② 조개비늘 지붕
 const lx=y=>Math.round(30-22*(y-17)/10),rx=y=>Math.round(113+22*(y-17)/10);
 for(let y=17;y<=27;y++)P(OL,lx(y)-1,y,rx(y)-lx(y)+3,1);
 for(let y=18;y<=27;y++){const a=lx(y),b=rx(y),bd=(y-18)%3;P(bd===0?'#9bd8ff':bd===1?'#4fb0f0':'#2f7fd0',a,y,b-a+1,1);for(let x=a+((y*5)%6);x<=b;x+=6)P('#1f5ea8',x,y,2,1);P('rgba(10,40,90,.25)',84,y,b-84+1,1);}
 P('#ffffff',lx(18)+1,18,rx(18)-lx(18)-1,1);for(let x=lx(18)+3;x<rx(18);x+=9)P('#ffffff',x,19,3,1);
 // ③ 진주빛 처마 + 물결 술
 P(OL,3,27,139,6);P('#f3ead2',4,28,137,1);P('#cfe3ee',4,29,137,2);P('#8fb4c8',4,31,137,1);
 for(let x=6;x<138;x+=6){P(OL,x-1,32,5,3);P('#3fa0e6',x,32,3,2);P('#9bd8ff',x,32,1,1);}
 // ④ 흰 벽 + 푸른 물결 띠
 P(OL,7,32,131,41);P('#eef2e6',8,33,129,38);
 P('#d8e2d8',8,35,129,1);P('rgba(30,70,110,.35)',8,33,129,3);
 for(let x=8;x<137;x++){const w1=((x>>1)%2),w2=(((x+2)>>1)%2);P('#5ab0ee',x,56+w1,1,1);P('#9bd3f8',x,58+w1,1,1);P('#3fa0e6',x,62+w2,1,2);}
 P('#cfe3ee',8,64,129,6);P('#a8c8da',8,64,129,1);for(let x=8;x<136;x+=10)P('#a8c8da',x,65,1,5);P(OL,8,70,129,1);
 // ⑤ 소라 기둥 (나선 줄무늬)
 [8,129].forEach(x0=>{P(OL,x0-1,32,10,40);P('#f3ead2',x0,33,8,37);P('#ffffff',x0,33,2,37);P('#b8cede',x0+6,33,2,37);for(let y=36;y<66;y+=6){P('#5ab0ee',x0,y,8,1);P('#2f7fd0',x0+1,y+1,6,1);}shell(x0+4,34,4,'#ffb8cc');P(OL,x0-2,69,12,3);P('#8fb4c8',x0-1,70,10,1);});
 // ⑥ 수족관 창문 (물고기 · 해초 · 거품)
 [21,110].forEach((x0,wi)=>{P(OL,x0-1,39,16,18);P('#8fd8f8',x0,40,14,4);P('#3fa0e6',x0,44,14,6);P('#2468b8',x0,50,14,6);
  P('#3cc47c',x0+2,51,1,5);P('#3cc47c',x0+3,53,1,3);P('#3cc47c',x0+11,50,1,6);P('#2a9a5c',x0+10,52,1,4);
  fish(x0+2+((k*3+wi*5)%9),44+wi,wi?'#ffd23f':'#ff8a3c',wi?-1:1);fish(x0+10-((k*2+wi*3)%8),49,'#ff7aa8',-1);
  P('#ffffff',x0+4+k,42+(k%2),1,1);P('#ffffff',x0+9-k,45,1,1);P('#ffffff',x0+6,41,2,1);
  P(OL,x0-2,36,18,3);P('#f3ead2',x0-1,37,16,1);P('#5ab0ee',x0-1,38,16,1);P(OL,x0-2,57,18,3);P('#f3ead2',x0-1,57,16,1);P('#a8c8da',x0-1,58,16,1);});
 // ⑦ 중앙 홀 + 물방울 문장
 P(OL,51,13,43,5);P('#f3ead2',52,14,41,2);P('#b8cede',52,16,41,1);
 P(OL,53,17,39,17);P('#eef2e6',54,17,37,16);P('#ffffff',54,17,2,16);P('#b8cede',88,17,3,16);for(let y=21;y<33;y+=4)P('#d8e2d8',57,y,31,1);
 disc(72,25,9,OL);disc(72,25,8,'#f3ead2');disc(72,25,6,'#2f7fd0');
 P('#aee6ff',72,20,1,1);P('#aee6ff',71,21,3,1);P('#aee6ff',70,22,5,1);P('#ffffff',69,24,7,3);P('#aee6ff',68,24,9,4);P('#aee6ff',69,28,7,1);P('#aee6ff',70,29,5,1);P('#ffffff',71,23,1,2);P('#3fa0e6',73,26,3,2);
 // ⑧ GYM 간판
 P(OL,59,35,27,11);P('#2f7fd0',60,36,25,9);P('#aee6ff',60,36,25,1);P('#1f5ea8',60,44,25,1);P('#f3ead2',59,35,2,2);P('#f3ead2',84,35,2,2);
 const F={G:['.XX.','X...','X.XX','X..X','.XX.'],Y:['X..X','X..X','.XX.','.X..','.X..'],M:['X..X','XXXX','XXXX','X..X','X..X']};
 'GYM'.split('').forEach((ch,i)=>F[ch].forEach((row,ry)=>{for(let rx2=0;rx2<4;rx2++)if(row[rx2]==='X')P('#ffffff',65+i*5+rx2,38+ry,1,1);}));
 // ⑨ 조개 분수 폭포 두 개
 [47,97].forEach((cx,fi)=>{P(OL,cx-3,48,7,4);P('#f3ead2',cx-2,49,5,2);P('#ffb8cc',cx-1,49,3,1);
  for(let y=52;y<62;y++){P('#5ab0ee',cx-1,y,3,1);P('#ffffff',cx-1+((y+k*2+fi)%3),y,1,1);}
  P(OL,cx-6,61,13,6);P('#f3ead2',cx-5,62,11,3);P('#3fa0e6',cx-5,62,11,2);P('#aee6ff',cx-3+((k+fi)%3)*2,62,2,1);P('#ffffff',cx-4+((k*2+fi)%7),61,1,1);P('#8fb4c8',cx-5,65,11,1);});
 // ⑩ 현관: 소라 기둥 + 조개 아치 + 물결 커튼
 [57,83].forEach(x0=>{P(OL,x0-1,45,8,27);P('#f3ead2',x0,46,6,25);P('#ffffff',x0,46,2,25);P('#b8cede',x0+4,46,2,25);for(let y=50;y<68;y+=6)P('#5ab0ee',x0,y,6,1);P(OL,x0-2,44,10,3);P('#5ab0ee',x0-1,45,8,1);P(OL,x0-2,70,10,3);P('#8fb4c8',x0-1,71,8,1);});
 disc(72,58,8,OL,true);P(OL,64,58,17,14);disc(72,58,7,'#f3ead2',true);P('#f3ead2',65,58,15,13);disc(72,58,5,'#0f3a6a',true);P('#0f3a6a',67,58,11,13);
 for(let y=52;y<71;y+=2){const sh=((y+k*2)>>1)%2;P('#2468b8',67,y,11,1);P('#5ab0ee',67+sh*3,y+1,6,1);}P('#aee6ff',69,68,7,2);P('#ffffff',70+k,60,1,1);P('#ffffff',75-k,64,1,1);
 shell(72,49,3,'#ffb8cc');
 // ⑪ 하얀 대리석 계단 (물이 흘러요)
 P(OL,59,71,27,4);P('#f3ead2',60,72,25,1);P('#aee6ff',60,73,25,1);P(OL,54,74,37,4);P('#f3ead2',55,75,35,1);P('#aee6ff',55,76,35,1);P(OL,49,77,47,3);P('#f3ead2',50,78,45,1);
 P('#ffffff',64+((k*5)%16),72,3,1);P('#ffffff',62+((k*7)%20),75,3,1);
 // ⑫ 산호 · 조개 · 불가사리 · 거품
 const coral=(cx,by,c1,c2)=>{P(OL,cx-1,by-8,3,9);P(c1,cx,by-8,1,9);P(OL,cx-4,by-5,3,6);P(c1,cx-3,by-5,1,6);P(OL,cx+3,by-6,3,7);P(c2,cx+4,by-6,1,7);P('#ffffff',cx,by-8,1,1);};
 coral(14,79,'#ff7a7a','#ff9a5a');coral(130,79,'#ff9a5a','#ff7a7a');coral(28,79,'#ffb8cc','#ff7aa8');coral(116,79,'#ff7aa8','#ffb8cc');
 shell(38,78,4,'#ffd8e8');shell(105,78,4,'#ffe6a8');P(OL,40,76,5,3);P('#ff9a5a',41,76,3,2);
 for(let i=0;i<8;i++){const x=(10+i*17+k*5)%140,y=76-((i*23+k*13)%70);if((i+k)%2){P('rgba(255,255,255,.85)',x,y,2,2);P('rgba(150,220,255,.8)',x,y,1,1);}}
 return GP_WB[k]=cv;}

function gpWaveBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpWaveSheet(fr),0,0,144,80,2*GP_T,0,288,160);}
function gpTileWave(ctx,map,x,y,scene,fr){
 const c=map[y][x];
 if(scene==='in'&&(c==='v'||c==='d')){const X=x*GP_T,Y=y*GP_T,R=k=>gpRnd(x,y,k),r=(col,a,b,w,h)=>{ctx.fillStyle=col;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
  if(c==='v'){r('#2a78c8',0,0,16,16);r('#1d5fa8',0,0,16,2);r('#16508f',0,14,16,2);
   for(let k=0;k<3;k++){const sx=(((R(50+k)*16)|0)+fr*3+k*5)%16,wy=3+k*4+((fr+k)%2);r('#7cc3f5',sx,wy,Math.min(5,16-sx),1);}
   r('#bfe6ff',(x*3+fr*2)%14,6+(fr%2),2,1);}
  else{r('#d9c89a',0,0,16,16);r('#c7b583',0,0,16,1);r('#c7b583',0,15,16,1);if(R(1)<.7)r('#8fc4d8',2+((R(2)*8)|0),4+((R(3)*6)|0),5,2);if(R(4)<.5)r('#b9a672',(R(5)*12)|0,(R(6)*12)|0,3,1);r('#e8dcb4',3+((R(7)*9)|0),2,2,1);}
  return;}
 if(scene==='out'&&(c==='X'||c==='D')){const X=x*GP_T,Y=y*GP_T,R=k=>gpRnd(x,y,k),r=(col,a,b,w,h)=>{ctx.fillStyle=col;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
  r('#eadfc4',0,0,16,16);r('#d5c8a5',0,0,16,1);r('#d5c8a5',(y%2?0:8),0,1,8);r('#d5c8a5',(y%2?8:0),8,1,8);r('#d5c8a5',0,8,16,1);if(R(1)<.4)r('#f6eed9',2+((R(2)*10)|0),2+((R(3)*10)|0),2,1);return;}
 gpTile(ctx,map,x,y,scene,fr);}
function gpWaveFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpBub').forEach(e=>e.remove());if(!th.wave||GP.scene!=='out')return;
 const d=document.createElement('div');d.className='gpBub';let h='<b></b>';
 for(let i=0;i<14;i++)h+='<i style="left:'+((i*7.1+((i*43)%11))%96)+'%;--dx:'+((i%2?1:-1)*(5+(i%4)*4))+'px;animation-delay:'+(-(i*.8)%6)+'s;animation-duration:'+(4.4+(i%4)*1.1)+'s"></i>';
 d.innerHTML=h;GP.el.appendChild(d);}
const GP_MB={};
function gpMistSheet(fr){
 const k=fr&3;if(GP_MB[k])return GP_MB[k];
 const cv=document.createElement('canvas');cv.width=144;cv.height=80;const g=cv.getContext('2d');
 const OL='#150e22',P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};
 const disc=(cx,cy,Rr,c,top)=>{for(let y=-Rr;y<=(top?0:Rr);y++){const hw=Math.round(Math.sqrt(Rr*Rr-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 const bat=(x,y,up)=>{P(OL,x,y,3,2);P(OL,x-1,y-1,1,1);P(OL,x+3,y-1,1,1);if(up){P(OL,x-3,y-1,2,1);P(OL,x-4,y-2,1,1);P(OL,x+4,y-1,2,1);P(OL,x+6,y-2,1,1);}else{P(OL,x-3,y+1,2,1);P(OL,x-4,y+2,1,1);P(OL,x+4,y+1,2,1);P(OL,x+6,y+2,1,1);}P('#c77dff',x,y,1,1);P('#c77dff',x+2,y,1,1);};
 const cone=cx=>{for(let y=0;y<=19;y++){const hw=Math.round(1+10*y/19);P(OL,cx-hw-1,y,2*hw+3,1);P('#5a3a8a',cx-hw,y,2*hw+1,1);P('#7a5aaa',cx-hw,y,2,1);P('#3a2458',cx+hw-1,y,2,1);if(y%5===4)P('#3a2458',cx-hw,y,2*hw+1,1);}P('#e8d0ff',cx,0,1,2);};
 const turret=(cx,wi)=>{cone(cx);P(OL,cx-12,19,25,4);P('#857a9c',cx-11,20,23,2);P('#3a3150',cx-11,22,23,1);
  P(OL,cx-11,22,23,50);P('#6e6384',cx-10,23,21,47);P('#857a9c',cx-10,23,3,47);P('#574c6c',cx+7,23,3,47);
  for(let y=27,r=0;y<66;y+=5,r++){P('#574c6c',cx-10,y,21,1);for(let x=cx-10+((r%2)*5);x<cx+10;x+=10)P('#574c6c',x,y-4,1,4);}
  P(OL,cx-2,30,5,10);P(((k+wi)&1)?'#ffe08a':'#f0cb62',cx-1,31,3,8);P('#d9a63a',cx-1,36,3,3);P(OL,cx-2,47,5,9);P('#c77dff',cx-1,48,3,7);P('#e8d0ff',cx,49,1,2);
  P('#5d7a6e',cx-10,64,21,5);for(let x=cx-9;x<cx+10;x+=4)P('#3f5a52',x,64,1,2);P(OL,cx-12,69,25,3);P('#857a9c',cx-11,70,23,1);};
 const lamp=(cx,li)=>{disc(cx,55,8,'rgba(199,125,255,.15)');P('#3a3150',cx-3,48,6,1);P('#3a3150',cx,48,1,3);P(OL,cx-2,51,5,8);P('#3a2450',cx-1,52,3,6);const f=(k+li)&1;P('#c77dff',cx,53+f,1,3);P('#e8d0ff',cx,54+f,1,1);P('#9a4ad8',cx-1,56,3,1);P('#3a3150',cx-2,59,5,1);};
 const tomb=(cx,by)=>{P(OL,cx-3,by-7,7,8);P('#a8a0bc',cx-2,by-6,5,7);P(OL,cx-2,by-8,5,1);P('#a8a0bc',cx-1,by-7,3,1);P('#6e6384',cx,by-5,1,3);P('#6e6384',cx-1,by-4,3,1);P('#5d7a6e',cx-3,by,7,1);};
 // ① 중앙 박공 지붕 + 달
 for(let y=0;y<=13;y++){const hw=Math.round(21*y/13);P(OL,72-hw-1,y,2*hw+3,1);P('#4b3a72',72-hw,y,2*hw+1,1);P('#7a62a8',72-hw,y,2,1);P('#35275a',72+hw-2,y,2,1);if(y%4===3)P('#35275a',72-hw,y,2*hw+1,1);}
 // ② 슬레이트 지붕
 const lx=y=>Math.round(30-22*(y-17)/10),rx=y=>Math.round(113+22*(y-17)/10);
 for(let y=17;y<=27;y++)P(OL,lx(y)-1,y,rx(y)-lx(y)+3,1);
 for(let y=18;y<=27;y++){const a=lx(y),b=rx(y),bd=(y-18)%3;P(bd===0?'#6a52a0':bd===1?'#4b3a72':'#35275a',a,y,b-a+1,1);for(let x=a+((y*5)%7);x<=b;x+=7)P('#251a42',x,y,2,1);P('rgba(10,4,30,.3)',84,y,b-84+1,1);}
 P('#a68cd8',lx(18)+1,18,rx(18)-lx(18)-1,1);
 // ③ 철 처마 + 뾰족 장식
 P(OL,3,27,139,6);P('#857a9c',4,28,137,1);P('#574c6c',4,29,137,2);P('#3a3150',4,31,137,1);for(let x=7;x<138;x+=8){P(OL,x-1,32,5,4);P('#574c6c',x,32,3,2);P('#3a3150',x+1,34,1,1);}
 // ④ 돌벽 + 이끼 + 금
 P(OL,7,32,131,41);P('#6e6384',8,33,129,38);
 for(let y=36,r=0;y<64;y+=5,r++){P('#574c6c',8,y,129,1);for(let x=8+((r%2)*6);x<136;x+=12)P('#574c6c',x,y-4,1,4);}
 P('rgba(10,4,30,.5)',8,33,129,3);P('#857a9c',8,33,129,1);
 P('#3a3150',8,64,129,6);P('#5d7a6e',8,64,129,2);for(let x=10;x<136;x+=7){if(x>46&&x<98)continue;P('#3f5a52',x,66,2,2);}P(OL,8,70,129,1);
 // ⑤ 중앙 탑 몸통
 P(OL,51,13,43,5);P('#a68cd8',52,14,41,2);P('#574c6c',52,16,41,1);
 P(OL,53,17,39,17);P('#6e6384',54,17,37,16);P('#857a9c',54,17,2,16);P('#574c6c',88,17,3,16);for(let y=22;y<33;y+=5)P('#574c6c',57,y,31,1);
 // 달 + 유령 문장
 disc(72,8,5,'rgba(255,224,138,.18)');disc(72,8,4,'#ffe08a');disc(74,7,3,'#4b3a72');P('#fff7d0',70,6,1,1);
 disc(72,25,11,'rgba(200,160,255,.16)');disc(72,25,9,OL);disc(72,25,8,'#a68cd8');disc(72,25,7,'#3a2450');
 P('#ffffff',70,20,5,1);P('#ffffff',69,21,7,6);P('#ffffff',69,27,2,1);P('#ffffff',72,27,1,1);P('#ffffff',74,27,2,1);P('#3a2450',70,23,1,2);P('#3a2450',74,23,1,2);P('#3a2450',72,26,1,1);
 // ⑥ 고딕 창문 (깜빡이는 불빛 + 그림자)
 [33,97].forEach((x0,wi)=>{P(OL,x0-1,39,16,19);disc(x0+7,43,7,OL,true);const lit=(k+wi)&1;P('#3a2450',x0,43,14,14);disc(x0+7,43,6,'#3a2450',true);
  P(lit?'#ffe08a':'#f0cb62',x0+1,44,12,12);disc(x0+7,43,5,lit?'#ffe08a':'#f0cb62',true);P('#d9a63a',x0+1,51,12,5);
  if(wi){P('#ffffff',x0+4,45,6,6);P('#ffffff',x0+5,44,4,1);P('#ffffff',x0+4,51,1,2);P('#ffffff',x0+7,51,1,2);P('#ffffff',x0+9,51,1,2);P('#3a2450',x0+5,47,1,2);P('#3a2450',x0+8,47,1,2);P('#3a2450',x0+6,50,2,1);}
  else{P(OL,x0+4,51,7,5);P(OL,x0+5,47,5,4);P(OL,x0+5,46,1,1);P(OL,x0+9,46,1,1);P(OL,x0+11,50,1,5);P(OL,x0+12,49,1,1);P('#ffe08a',x0+6,48,1,1);P('#ffe08a',x0+8,48,1,1);}
  P('#857a9c',x0-2,57,18,2);P(OL,x0-2,59,18,1);});
 // ⑦ GYM 간판 (낡은 철판)
 P(OL,59,35,27,11);P('#3a3150',60,36,25,9);P('#c77dff',60,36,25,1);P('#6a3fa0',60,44,25,1);P('#857a9c',61,37,1,1);P('#857a9c',83,37,1,1);
 const F={G:['.XX.','X...','X.XX','X..X','.XX.'],Y:['X..X','X..X','.XX.','.X..','.X..'],M:['X..X','XXXX','XXXX','X..X','X..X']};
 'GYM'.split('').forEach((ch,i)=>F[ch].forEach((row,ry)=>{for(let rx2=0;rx2<4;rx2++)if(row[rx2]==='X')P('#e8d0ff',65+i*5+rx2,38+ry,1,1);}));
 // ⑧ 보라 불꽃 등불 + 현관 기둥 + 유령 얼굴 문
 lamp(50,0);lamp(94,1);
 [57,83].forEach(x0=>{P(OL,x0-1,45,8,27);P('#857a9c',x0,46,6,25);P('#a89fb8',x0,46,2,25);P('#574c6c',x0+4,46,2,25);for(let y=52;y<68;y+=6)P('#574c6c',x0,y,6,1);P(OL,x0-2,44,10,3);P('#a68cd8',x0-1,45,8,1);P(OL,x0-2,70,10,3);P('#6f6580',x0-1,71,8,1);});
 disc(72,58,8,OL,true);P(OL,64,58,17,14);disc(72,58,7,'#6e6384',true);P('#6e6384',65,58,15,13);disc(72,58,5,'#1b1226',true);P('#1b1226',67,58,11,13);
 P('#3a2450',67,56,11,15);P('#2a1a3c',72,53,1,18);P('#e8d0ff',69,59,2,2);P('#e8d0ff',74,59,2,2);P('#1b1226',70,60,1,1);P('#1b1226',75,60,1,1);P('#e8d0ff',70,64,5,1);P('#c77dff',69,66,1,2);P('#c77dff',75,66,1,2);P(k&1?'#c77dff':'#9a4ad8',68,70,9,1);P('#a68cd8',71,50,3,2);
 // ⑨ 이끼 낀 돌계단
 P(OL,59,71,27,4);P('#a89fb8',60,72,25,1);P('#6f6580',60,73,25,1);P(OL,54,74,37,4);P('#a89fb8',55,75,35,1);P('#6f6580',55,76,35,1);P(OL,49,77,47,3);P('#a89fb8',50,78,45,1);
 P('#5d7a6e',62,72,5,1);P('#5d7a6e',78,75,6,1);P('#5d7a6e',52,78,5,1);
 // ⑩ 모서리 뾰족탑 (원통형 + 원뿔 지붕)
 turret(16,0);turret(128,1);
 // ⑪ 거미줄 · 묘비 · 박쥐 · 도깨비불
 const web='rgba(235,228,250,.75)';for(let i=0;i<10;i++){P(web,28+i,34,1,1);P(web,28,34+i,1,1);P(web,28+i,34+i,1,1);P(web,116-i,34,1,1);P(web,116,34+i,1,1);P(web,116-i,34+i,1,1);}for(let i=0;i<6;i++){P(web,28+i,39-((i*i)>>3),1,1);P(web,116-i,39-((i*i)>>3),1,1);}
 tomb(38,79);tomb(106,79);
 bat(20+((k*13)%90),7+(k%2)*2,k%2===0);bat(112-((k*9)%80),12,k%2===1);bat(58+((k*11)%40),2,k%2===0);
 for(let i=0;i<7;i++){const x=(8+i*21+k*6)%140,y=74-((i*17+k*9)%34);if((i+k)%2){P('rgba(199,125,255,.45)',x-1,y-1,3,3);P('#e8d0ff',x,y,1,1);}}
 return GP_MB[k]=cv;}

function gpMistBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpMistSheet(fr),0,0,144,80,2*GP_T,0,288,160);}
function gpTileElec(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out';
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=k=>gpRnd(x,y,k),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const steel=()=>{if(out){r('#c9ccd6',0,0,16,16);r('#aeb2c0',0,0,16,1);r('#aeb2c0',0,0,1,16);r('#e2e5ee',1,1,14,1);if(R(1)<.3)r('#ffd23f',3+((R(2)*9)|0),3+((R(3)*9)|0),3,1);}else{r((x+y)%2?'#3a3f52':'#333849',0,0,16,16);r('#4fd0f0',0,0,16,1);r('#2a2e3e',0,15,16,1);if(R(1)<.3)r('#ffe066',3+((R(2)*9)|0),4+((R(3)*8)|0),2,1);}};
 const dry=()=>{r(out?'#a6c85c':'#2c3144',0,0,16,16);for(let i=0;i<4;i++){const gx=(R(10+i)*13)|0,gy=(R(20+i)*13)|0;r(out?'#86ab42':'#4fd0f0',gx,gy+1,1,out?2:1);}};
 switch(ch){
  case 'X':steel();break;
  case '.':steel();break;
  case ',':dry();break;
  case 'f':steel();for(let i=0;i<8;i+=2){r('#ffd23f',i*2,0,2,16);r('#2b2140',i*2+2,0,2,16);}r('#ffd23f',0,0,16,2);r('#ffd23f',0,14,16,2);break;
  case 't':dry();r('#00000030',2,12,12,3);r('#8a90a4',5,6,2,9);r('#8a90a4',9,6,2,9);r('#5b6684',5,9,6,1);r('#5b6684',6,12,4,1);r('#8a90a4',7,2,2,5);r('#ffd23f',6,0,4,3);r('#fff3b0',7,0,2,1);if(fr%2){r('#fff',3,1,2,1);r('#fff',11,2,2,1);}break;
  case 'o':steel();ctx.fillStyle='#00000030';ctx.fillRect(X+4,Y+25,24,4);ctx.fillStyle='#b88a10';ctx.fillRect(X+7,Y+10,18,16);ctx.fillStyle='#ffd23f';ctx.fillRect(X+8,Y+10,16,14);ctx.fillStyle='#2b2140';ctx.fillRect(X+14,Y+12,4,4);ctx.fillRect(X+12,Y+16,4,3);ctx.fillRect(X+16,Y+19,2,2);ctx.fillStyle='#8a90a4';ctx.fillRect(X+10,Y+6,4,4);ctx.fillRect(X+18,Y+6,4,4);break;
  case 'B':
   if(at(0,-1)!=='B'){r('#e8a800',0,0,16,16);for(let xx=0;xx<16;xx+=4){r('#b88000',xx+3,0,1,16);r('#ffd23f',xx,0,2,16);}r('#fff3b0',0,0,16,2);r('#7a5600',0,13,16,3);}
   else{r('#8a90a4',0,0,16,16);for(let yy=0;yy<16;yy+=8)r('#5b6684',0,yy+7,16,1);for(const[a,b]of[[1,1],[14,1],[1,9],[14,9]])r('#d6dae6',a,b,1,1);r('#aab0c4',0,0,16,1);if(at(0,1)!=='B'){r('#3f465e',0,13,16,3);}}break;
  case 'W':case 'V':case 'D':
   if(out){r('#aab0c4',0,0,16,16);r('#d6dae6',0,0,16,1);for(let xx=0;xx<16;xx+=8)r('#8a90a4',xx+7,0,1,14);r('#5b6684',0,14,16,2);r('#ffd23f',0,12,16,1);}
   else{r('#2a2e3e',0,0,16,16);r('#3a3f52',0,7,16,1);r('#4fd0f0',0,0,16,1);r('#1a1d2a',0,14,16,2);}
   if(ch==='V'){r('#3f465e',3,2,10,10);r('#1a1d2a',4,3,8,8);r('#ffe066',8,3,2,3);r('#ffe066',6,6,4,2);r('#ffe066',6,8,2,3);r('#5b6684',2,12,12,2);}
   if(ch==='D'){r('#3f465e',2,1,12,15);r('#ffd23f',3,2,10,14);for(let yy=2;yy<16;yy+=4){r('#2b2140',3,yy+2,10,2);}r('#2b2140',7,3,2,13);r('#fff3b0',7,6,2,1);r('#e8e8ee',10,9,2,2);}break;
  case 'M':case 'N':{r('#2f3447',0,0,16,16);r('#4fd0f0',0,0,16,1);for(const xx of [3,9,13])r('#1a1d2a',xx,2,1,12);r('#ffe066',3,5,1,1);r('#ffe066',9,9,1,1);r('#1a1d2a',0,14,16,2);
   if(ch==='N'){r('#1a1d2a',2,1,12,12);r('#2a3a5a',3,2,10,10);const on=fr%2;r(on?'#ffe066':'#c9a800',8,3,2,3);r(on?'#ffe066':'#c9a800',6,6,4,2);r(on?'#ffe066':'#c9a800',6,8,2,3);
    ctx.save();const gr=ctx.createRadialGradient(X+16,Y+16,2,X+16,Y+16,26);gr.addColorStop(0,'rgba(255,230,90,'+(on?.4:.2)+')');gr.addColorStop(1,'rgba(255,230,90,0)');ctx.fillStyle=gr;ctx.fillRect(X-10,Y-10,52,52);ctx.restore();}break;}
  case 'P':steel();r('#00000026',3,13,11,2);r('#5b6684',4,11,8,3);r('#8a90a4',6,3,4,9);r('#b8bed0',6,3,1,9);for(let yy=4;yy<11;yy+=2)r('#ffd23f',5,yy,6,1);r('#ffe066',6,0,4,3);if(fr%2){r('#fff',3,1,2,1);r('#fff',11,3,2,1);}break;
  case 'R':r('#6a7088',0,0,16,16);r('#8a90a4',0,0,16,3);r('#aab0c4',0,0,16,1);for(let yy=5;yy<12;yy+=3)r('#4a5068',2,yy,12,1);r('#ffd23f',0,12,16,2);for(let xx=0;xx<16;xx+=4)r('#2b2140',xx+2,12,2,2);r('#3f465e',0,14,16,2);if(at(-1,0)!=='R')r('#3f465e',0,0,1,16);if(at(1,0)!=='R')r('#3f465e',15,0,1,16);break;
  case 'k':steel();r('#00000026',3,13,10,2);ctx.save();const g2=ctx.createRadialGradient(X+16,Y+18,2,X+16,Y+18,15);g2.addColorStop(0,'rgba(255,240,120,.9)');g2.addColorStop(1,'rgba(255,230,90,0)');ctx.fillStyle=g2;ctx.fillRect(X,Y+2,32,32);ctx.restore();r('#fff3b0',6,6+(fr%2),4,4);r('#ffd23f',5,7,6,2);r('#8a90a4',5,11,6,2);if(fr%2){r('#fff',2,4,2,1);r('#fff',12,6,2,1);}break;
  case 'p':case 'q':{steel();const on=ch==='q';r('#1a1d2a',2,2,12,12);r(on?'#ffe066':'#4a5068',3,3,10,10);r(on?'#fff6b0':'#2a2e3e',4,4,8,8);
   if(on){r('#ffd23f',7,4,2,3);r('#ffd23f',6,7,4,2);r('#ffd23f',6,9,2,3);if(fr%2){r('#fff',2,2,1,1);r('#fff',13,13,1,1);}}else{r('#5b6684',7,6,2,4);r('#5b6684',6,7,4,2);}break;}
  case 'G':{steel();r('#1a1d2a',1,0,14,16);r('#3f465e',1,0,2,16);r('#3f465e',13,0,2,16);for(let yy=1;yy<15;yy+=4){r('#8a90a4',3,yy,10,2);r('#ffd23f',3,yy+2,10,1);}
   if(fr%2){r('#fff3b0',5,3,1,3);r('#fff3b0',6,6,2,1);r('#fff3b0',9,9,1,3);r('#fff3b0',10,12,1,1);}else{r('#fff3b0',9,2,1,3);r('#fff3b0',7,7,2,1);r('#fff3b0',5,10,1,3);}break;}
  case 'r':steel();r('#2a2e3e',1,0,14,16);r('#ffd23f',1,0,1,16);r('#ffd23f',14,0,1,16);r('#ffe066',8,1,2,4);r('#ffe066',6,5,4,2);r('#ffe066',6,7,2,4);r('#ffe066',8,11,2,4);r('#fff',9,2,1,2);break;
  default:gpTile(ctx,map,x,y,scene,fr);
 }
}
function gpTileMist(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out';
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=k=>gpRnd(x,y,k),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const grass=()=>{const b=out?'#5d7a6e':'#3f5a52',d=out?'#4a6659':'#2f4a42';r(b,0,0,16,16);for(let i=0;i<4;i++){const gx=(R(10+i)*13)|0,gy=(R(20+i)*13)|0;r(d,gx,gy+1,1,2);r(d,gx+1,gy,1,2);}for(let i=0;i<2;i++)r('#7a9a8a',(R(30+i)*14)|0,(R(40+i)*14)|0,1,1);};
 const floor=()=>{if(out){r('#8a8099',0,0,16,16);r('#6f6580',0,0,16,1);r('#6f6580',(y%2?0:8),0,1,8);r('#6f6580',(y%2?8:0),8,1,8);r('#6f6580',0,8,16,1);if(R(1)<.4)r('#a89fb8',2+((R(2)*10)|0),2+((R(3)*10)|0),2,1);if(R(4)<.25)r('#5d7a6e',1+((R(5)*12)|0),1+((R(6)*12)|0),2,1);}
  else{r((x+y)%2?'#3b2d4d':'#352846',0,0,16,16);r('#271c35',0,0,16,1);r('#271c35',(x%2?5:11),0,1,16);r('#271c35',0,8,16,1);if(R(1)<.4)r('#4c3b62',2+((R(2)*10)|0),2+((R(3)*10)|0),3,1);}};
 const poison=()=>{const base=out?'#8a4fc0':'#7a3fb0';r(base,0,0,16,16);if(R(7)<.5)r(out?'#6f3aa0':'#5f2f90',(R(8)*10)|0,(R(9)*12)|0,5,2);
  for(let k=0;k<3;k++){const sx=((((R(50+k)*16)|0)+fr*2+k*3)%16),wy=2+k*5+((fr+k)%2);r('#b27ae8',sx,wy,Math.min(4,16-sx),1);}
  const bx=(R(61)*12)|0,by=14-((fr*3+((R(62)*16)|0))%12);r('#e6c8ff',bx+1,by,2,2);r('#ffffff',bx+1,by,1,1);
  const rim=out?'#4a3a5e':'#5a4a70',rd=out?'#2f2440':'#3a2e52';
  if(at(0,-1)!=='w'){r(rim,0,0,16,2);r(rd,0,2,16,1);}
  if(at(0,1)!=='w'&&at(0,1)!==' '){r(rd,0,14,16,2);}
  if(at(-1,0)!=='w'&&at(-1,0)!==' '){r(rim,0,0,2,16);}
  if(at(1,0)!=='w'&&at(1,0)!==' '){r(rim,14,0,2,16);}};
 const door=()=>{r('#1b1226',2,1,12,15);r('#3a2450',3,2,10,14);r('#2a1a3c',7,3,2,13);r('#5a3a7a',3,2,10,1);r('#e8d0ff',5,5,2,2);r('#e8d0ff',9,5,2,2);r('#1b1226',5,6,1,1);r('#1b1226',10,6,1,1);r('#e8d0ff',6,8,4,1);r('#c77dff',5,10,1,2);r('#c77dff',10,10,1,2);};
 switch(ch){
  case 'X':floor();break;
  case '.':floor();break;
  case ',':grass();break;
  case 'f':grass();for(let i=0;i<3;i++){const fx=2+((R(60+i)*10)|0),fy=2+((R(70+i)*10)|0),c=['#c77dff','#8a5ac8','#ff9ad5','#e8d0ff'][(R(80+i)*4)|0];r(c,fx,fy,2,2);r('#ffe066',fx,fy,1,1);}break;
  case 't':grass();r('#00000030',2,12,12,3);r('#2f2230',7,6,3,9);r('#4a3a4c',7,6,1,9);r('#2f2230',4,5,4,2);r('#2f2230',2,3,3,3);r('#2f2230',9,4,4,2);r('#2f2230',12,2,2,3);r('#2f2230',7,3,2,3);r('#2f2230',5,1,2,3);if(R(2)<.5)r('#8a5ac8',2,4,1,1);r('#4a3a4c',4,5,1,1);break;
  case 'o':if(out&&at(0,-1)==='.')floor();else grass();ctx.fillStyle='#00000030';ctx.fillRect(X+6,Y+26,20,4);ctx.fillStyle='#8f89a2';ctx.fillRect(X+9,Y+10,14,17);ctx.beginPath();ctx.arc(X+16,Y+11,7,Math.PI,0);ctx.fill();ctx.fillStyle='#b3aec4';ctx.fillRect(X+9,Y+10,3,17);ctx.fillStyle='#6a6580';ctx.fillRect(X+15,Y+9,2,9);ctx.fillRect(X+12,Y+12,8,2);ctx.fillStyle='#5d7a6e';ctx.fillRect(X+9,Y+24,6,3);break;
  case 'x':floor();ctx.save();ctx.globalAlpha=.3+.3*(fr%2);r('#d9c2ff',3+(fr%2),5,2,1);r('#d9c2ff',9,10-(fr%2),3,1);r('#d9c2ff',6,2+(fr%2),1,2);ctx.restore();break;
  case 'w':poison();break;
  case 'B':{r('#4b3a72',0,0,16,16);for(let yy=0;yy<16;yy+=4){r('#35275a',0,yy+3,16,1);for(let xx=(yy%8?0:4);xx<16;xx+=8)r('#35275a',xx,yy,1,3);r('#7a62a8',(yy%8?1:5),yy,3,1);}
   if(at(0,-1)!=='B')r('#a68cd8',0,0,16,2);if(at(0,1)!=='B'){r('#251a42',0,13,16,3);r('#150e2a',0,15,16,1);}break;}
  case 'W':case 'V':case 'D':
   if(out){r('#6e6384',0,0,16,16);r('#857a9c',0,0,16,1);for(let yy=0;yy<14;yy+=5){r('#574c6c',0,yy+4,16,1);r('#574c6c',((yy/5|0)%2?4:11),yy,1,4);}r('#3a3150',0,14,16,2);r('#5d7a6e',0,13,16,1);if(R(3)<.5)r('#5d7a6e',2+((R(4)*10)|0),0,3,2);}
   else{r('#2a1f3d',0,0,16,16);r('#1f1530',0,7,16,1);r('#1f1530',(y%2?4:10),0,1,7);r('#1f1530',(y%2?10:4),8,1,8);r('#4a3866',0,0,16,1);r('#150e22',0,14,16,2);}
   if(ch==='V'){const lit=fr%2;r('#1b1226',3,2,10,10);r(lit?'#ffe08a':'#f0cb62',4,3,8,8);r('#d9a63a',4,7,8,4);r('#1b1226',7,3,2,8);r('#1b1226',4,6,8,1);r('#fff7d0',5,4,2,1);r('#6a4a8a',9,8,2,3);r('#3a3150',2,12,12,2);}
   if(ch==='D')door();break;
  case 'M':case 'N':{r('#3a2a52',0,0,16,16);for(const xx of [2,6,10,14]){r('#4a3866',xx,0,2,13);r('#2f2044',xx+2,0,1,13);}r('#2a1c40',0,12,16,1);r('#1c1230',0,13,16,3);r('#6a4a8a',0,0,16,1);
   if(ch==='N'){r('#1b1226',2,1,12,12);r('#233466',3,2,10,10);r('#2f4684',3,2,10,4);r('#fff7d0',9,4,3,3);r('#233466',10,4,2,2);r('#ffffff',5,4,1,1);r('#ffffff',7,8,1,1);r('#1b1226',7,2,2,10);r('#7a2a6a',2,1,2,12);r('#7a2a6a',12,1,2,12);r('#9a4a8a',2,1,1,12);
    ctx.save();const gr=ctx.createRadialGradient(X+16,Y+16,2,X+16,Y+16,26);gr.addColorStop(0,'rgba(190,200,255,.34)');gr.addColorStop(1,'rgba(190,200,255,0)');ctx.fillStyle=gr;ctx.fillRect(X-10,Y-10,52,52);ctx.restore();}break;}
  case 'P':floor();r('#00000030',3,13,11,2);r('#8a82a0',4,3,8,10);r('#aaa2c0',5,3,2,10);r('#645c80',10,3,2,10);r('#b8b0cc',3,1,10,2);r('#b8b0cc',3,13,10,2);r('#d9b8ff',6,6,4,3);r('#6a3fa0',7,7,2,1);if(fr%2){r('#c77dff',7,-1,2,2);}else r('#a55be0',7,0,2,1);break;
  case 'R':r('#3a2418',0,0,16,16);r('#5a3a28',0,0,16,1);r('#24150c',0,15,16,1);
   for(let s=0;s<3;s++){const sy=s*5;r('#24150c',1,sy+4,14,1);r('#7a5238',1,sy+5,14,1);let bx=1;for(let k=0;bx<15;k++){const w=1+((R(s*7+k)*2)|0),h=3-((R(s*5+k+2)*2)|0)*(R(k)<.3?1:0),col=['#7a3a6a','#3a5a7a','#6a2a2a','#4a6a3a','#c9a84a','#5a4a8a'][(R(s*11+k)*6)|0];r(col,bx,sy+4-h,w,h);bx+=w+((R(s+k)*10)|0)%2;}}
   if(at(0,-1)!=='R'){r('#6a4630',0,0,16,2);}
   if(at(-1,0)!=='R'&&at(0,-1)!=='R'){r('#ddd8e8',1,2,1,1);r('#ddd8e8',2,3,1,1);r('#ddd8e8',1,4,1,1);r('#ddd8e8',3,2,1,1);}break;
  case 'k':floor();r('#00000030',3,13,10,2);ctx.save();const g2=ctx.createRadialGradient(X+16,Y+14,2,X+16,Y+14,15);g2.addColorStop(0,'rgba(255,200,120,.75)');g2.addColorStop(1,'rgba(255,200,120,0)');ctx.fillStyle=g2;ctx.fillRect(X,Y,32,32);ctx.restore();
   r('#8a7a9a',7,8,2,5);r('#6a5a7a',5,12,6,2);r('#8a7a9a',3,7,10,1);r('#8a7a9a',3,5,1,3);r('#8a7a9a',12,5,1,3);r('#f5efdf',3,3,2,3);r('#f5efdf',7,2,2,5);r('#f5efdf',11,3,2,3);
   {const fl=fr%2;r('#ffd88a',3,1+fl,2,2);r('#ffd88a',7,0+fl,2,2);r('#ffd88a',11,1+(1-fl),2,2);r('#fff7d0',3,2+fl,1,1);r('#fff7d0',7,1+fl,1,1);r('#fff7d0',11,2+(1-fl),1,1);}break;
  case 'r':floor();r('#5a2a7a',1,0,14,16);r('#7a4aa0',7,2,2,12);r('#7a4aa0',4,7,8,2);r('#d9b86a',1,0,1,16);r('#d9b86a',14,0,1,16);r('#d9b86a',5,5,6,6);r('#2a1040',6,6,4,4);r('#e8d0ff',7,7,2,2);r('#2a1040',8,7,1,2);break;
  default:gpTile(ctx,map,x,y,scene,fr);
 }
}
// 안개: 두 장면 모두 떠다니는 안개, 체육관 안에서는 주인공 주변만 보이는 시야(촛불·관장 자리는 은은히 보임)
function gpDreamFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpDream').forEach(e=>e.remove());if(!th.dream)return;
 const d=document.createElement('div');d.className='gpDream';let h='';for(let i=0;i<14;i++)h+=`<i style="left:${(i*7.3+((i*37)%11))%96}%;animation-delay:${-(i*0.9)%6}s;animation-duration:${5+(i%4)}s;opacity:0"></i>`;d.innerHTML=h;GP.el.appendChild(d);}
function gpMistFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpMist,.gpFogCv').forEach(e=>e.remove());GP.fog=null;
 if(!th.mist)return;
 const m=document.createElement('div');m.className='gpMist';m.innerHTML='<i></i><i></i><i></i>';GP.el.appendChild(m);
 if(GP.scene!=='in'||!th.fog)return;
 const cv=document.createElement('canvas');cv.className='gpFogCv';cv.width=GP_C*GP_T;cv.height=GP_R*GP_T;GP.el.appendChild(cv);
 const candles=[],map=th.in.map;for(let y=0;y<GP_R;y++)for(let x=0;x<GP_C;x++)if(map[y][x]==='k')candles.push([x,y]);
 const f=GP.fog={cv,x:GP.x,y:GP.y,candles,t:0,r:th.in.fogR||1,lead:[th.leader.x,th.leader.y]};
 const loop=()=>{if(!GP||!GP.open||GP.fog!==f)return;if(document.hidden||document.documentElement.classList.contains('gpSleep')){f.raf=requestAnimationFrame(loop);return;}const dx=GP.x-f.x,dy=GP.y-f.y;f.x+=dx*.3;f.y+=dy*.3;f.t++;if(Math.abs(dx)+Math.abs(dy)>.004||f.t%24===0||f.t<3)gpFogDraw(f);f.raf=requestAnimationFrame(loop);};
 loop();}
function gpFogDraw(f){
 const c=f.cv,ctx=c.getContext('2d'),T=GP_T;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,c.width,c.height);
 ctx.fillStyle='rgba(30,14,52,.9)';ctx.fillRect(0,0,c.width,c.height);
 ctx.globalCompositeOperation='destination-out';
 const hole=(px,py,r0,r1,a)=>{const g=ctx.createRadialGradient(px,py,r0,px,py,r1);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,r1,0,7);ctx.fill();};
 const fl=.9+.1*Math.sin(f.t/9);
 f.candles.forEach(([cx,cy])=>hole((cx+.5)*T,(cy+.5)*T,.5*T,2.7*T,.8*fl));
 hole((f.lead[0]+.5)*T,(f.lead[1]+.6)*T,.8*T,2.6*T,.55);
 hole((f.x+.5)*T,(f.y+.5)*T,2.1*T*(f.r||1),5.0*T*(f.r||1),1);
 ctx.globalCompositeOperation='source-over';}
function gpTileDream(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out';
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=k=>gpRnd(x,y,k),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const grass=()=>{r('#bfe9cf',0,0,16,16);for(let i=0;i<4;i++){const gx=(R(10+i)*13)|0,gy=(R(20+i)*13)|0;r('#9ad8b4',gx,gy+1,1,2);r('#9ad8b4',gx+1,gy,1,2);}for(let i=0;i<2;i++)r('#fff2fb',(R(30+i)*14)|0,(R(40+i)*14)|0,1,1);if(((fr+x+y)&3)===0)r('#ffffff',2+((R(5)*11)|0),2+((R(6)*11)|0),1,1);};
 const floor=()=>{
  if(out){const ck=(x+y)%2;r(ck?'#fbeefa':'#f3e2f6',0,0,16,16);r('#e2c9ec',0,0,16,1);r('#e2c9ec',0,0,1,16);if(R(1)<.45){const a=3+((R(2)*9)|0),b=3+((R(3)*9)|0);r('#ffffff',a,b,1,3);r('#ffffff',a-1,b+1,3,1);}}
  else{const ck=(x+y)%2;r(ck?'#e9d9ff':'#f6dcf4',0,0,16,16);r('#cdb4ea',0,0,16,1);r('#cdb4ea',0,0,1,16);r('#ffffff',1,1,3,1);if(R(1)<.5||((fr+x*3+y)&7)===0){const a=3+((R(2)*9)|0),b=3+((R(3)*9)|0);r('#ffffff',a,b,1,3);r('#ffffff',a-1,b+1,3,1);r('#ffe9a8',a,b+1,1,1);}}};
 switch(ch){
  case '.':floor();break;
  case ',':case 'X':grass();break;
  case 'f':grass();for(let i=0;i<3;i++){const fx=2+((R(60+i)*10)|0),fy=2+((R(70+i)*10)|0),c=['#ff9ad5','#c9a6ff','#fff2a0','#9ad8ff'][(R(80+i)*4)|0];r(c,fx,fy,2,2);r('#ffffff',fx,fy,1,1);}break;
  case 't':grass();r('#00000022',2,12,12,3);r('#d9b8e8',7,8,2,7);r('#b88ad0',9,8,1,7);
   ctx.fillStyle='#ffb3dd';ctx.beginPath();ctx.arc(X+16,Y+13,13,0,7);ctx.fill();ctx.fillStyle='#ffd0ea';ctx.beginPath();ctx.arc(X+12,Y+10,8,0,7);ctx.fill();ctx.fillStyle='#c9a6ff';ctx.beginPath();ctx.arc(X+22,Y+17,6,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(X+8,Y+6,4,3);ctx.fillRect(X+17,Y+4,3,2);if(fr%2)ctx.fillRect(X+22,Y+9,2,2);break;
  case 'o':grass();ctx.fillStyle='#00000026';ctx.fillRect(X+6,Y+26,20,4);ctx.fillStyle='#9a4ad0';ctx.beginPath();ctx.moveTo(X+8,Y+27);ctx.lineTo(X+11,Y+9);ctx.lineTo(X+15,Y+27);ctx.fill();ctx.fillStyle='#ff9ad5';ctx.beginPath();ctx.moveTo(X+13,Y+27);ctx.lineTo(X+18,Y+3);ctx.lineTo(X+23,Y+27);ctx.fill();ctx.fillStyle='#c78aff';ctx.beginPath();ctx.moveTo(X+20,Y+27);ctx.lineTo(X+24,Y+12);ctx.lineTo(X+28,Y+27);ctx.fill();ctx.fillStyle='#ffe6f6';ctx.fillRect(X+17,Y+8,2,10);ctx.fillRect(X+10,Y+13,1,6);if(fr%2){ctx.fillStyle='#fff';ctx.fillRect(X+21,Y+6,2,2);}break;
  case 'w':{r('#9a7ae8',0,0,16,16);if(R(7)<.5)r('#8466d4',(R(8)*10)|0,(R(9)*12)|0,5,2);
   for(let k=0;k<3;k++){const sx=((((R(50+k)*16)|0)+fr*2+k*3)%16);r('#d9c4ff',sx,2+k*5+((fr+k)%2),Math.min(4,16-sx),1);}
   if(((fr+x*2+y)&3)===0){const a=2+((R(11)*11)|0),b=2+((R(12)*11)|0);r('#ffffff',a,b,1,3);r('#ffffff',a-1,b+1,3,1);}
   const rim='#f6dcf4',rd='#c9a6ea';
   if(at(0,-1)!=='w'){r(rim,0,0,16,2);r(rd,0,2,16,1);}if(at(0,1)!=='w'&&at(0,1)!==' ')r(rd,0,14,16,2);if(at(-1,0)!=='w'&&at(-1,0)!==' ')r(rim,0,0,2,16);if(at(1,0)!=='w'&&at(1,0)!==' ')r(rim,14,0,2,16);break;}
  case 'D':if(out){grass();break;}floor();r('#2a1650',2,1,12,15);r('#3f2e8a',3,2,10,14);r('#6a4ac0',3,2,10,2);{const cs=['#ff8aa8','#ffc06a','#fff07a','#8ae6a8','#7ac8ff','#c49aff'];for(let i=0;i<6;i++)r(cs[i],3,4+i*2,10,1);}r('#ffffff',7,6,2,2);if(fr%2)r('#ffe9a8',5,10,1,1);break;
  case 'W':{ // 밤하늘 천장 (별이 반짝)
   r('#2b1d5c',0,0,16,16);r('#3a2878',0,8,16,8);r('#4a3690',0,13,16,3);
   for(let k=0;k<4;k++){const a=(R(30+k)*14)|0,b=(R(40+k)*11)|0,tw=((fr+k+x)&3)===0;r(tw?'#ffffff':'#c9b8ff',a,b,1,1);if(tw){r('#ffffff',a-1,b,3,1);r('#ffffff',a,b-1,1,3);}}
   if(out===false&&R(9)<.18){r('#ffe9a8',6,5,3,3);r('#2b1d5c',7,4,2,2);}
   r('#ff9ad5',0,15,16,1);break;}
  case 'M':case 'N':{r('#f2d4ec',0,0,16,16);for(const xx of [1,6,11]){r('#ffc4e6',xx,0,4,14);r('#ffe6f6',xx,0,1,14);r('#e69ac8',xx+3,0,1,14);}r('#d9b86a',0,0,16,1);r('#d9b86a',0,13,16,1);r('#a8709a',0,14,16,2);
   if(ch==='N'){r('#8a4a9a',3,1,10,12);r('#2b1d5c',4,2,8,10);r('#3f2e8a',4,2,8,4);r('#ffe9a8',9,4,3,4);r('#2b1d5c',10,4,3,4);r('#ffffff',5,4,1,1);r('#ffffff',6,8,1,1);if(fr%2)r('#ffffff',5,9,1,1);r('#d9b86a',3,1,10,1);
    ctx.save();const gr=ctx.createRadialGradient(X+16,Y+16,2,X+16,Y+16,28);gr.addColorStop(0,'rgba(255,230,160,.4)');gr.addColorStop(1,'rgba(255,230,160,0)');ctx.fillStyle=gr;ctx.fillRect(X-10,Y-10,52,52);ctx.restore();}break;}
  case 'P':floor();r('#00000028',3,13,11,2);r('#ffd0ec',4,1,8,2);r('#ff9ad5',5,3,6,10);r('#ffd0ec',5,3,2,10);r('#d86ab4',10,3,1,10);r('#ffd0ec',4,13,8,2);r('#ffffff',6,5,1,3);if(fr%2)r('#ffffff',9,6,1,1);
   ctx.save();const g3=ctx.createRadialGradient(X+16,Y+16,2,X+16,Y+16,22);g3.addColorStop(0,'rgba(255,160,230,.35)');g3.addColorStop(1,'rgba(255,160,230,0)');ctx.fillStyle=g3;ctx.fillRect(X-6,Y-6,44,44);ctx.restore();break;
  case 'Y':{ // 거울 패널 (막힘)
   floor();r('#00000030',1,13,14,3);r('#b89ad8',1,0,14,15);r('#ffe6f6',2,1,12,13);const gr=ctx.createLinearGradient(X+4,Y+2,X+28,Y+28);gr.addColorStop(0,'#fdfbff');gr.addColorStop(.5,'#d4ecff');gr.addColorStop(1,'#f3d4ff');ctx.fillStyle=gr;ctx.fillRect(X+6,Y+4,20,22);
   ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(X+9,Y+6,3,12);ctx.fillRect(X+14,Y+8,2,8);ctx.fillStyle='#d9b86a';ctx.fillRect(X+2,Y+0,28,3);ctx.fillRect(X+2,Y+27,28,3);if(((fr+x+y)&3)<2){ctx.fillStyle='#fff';ctx.fillRect(X+20,Y+8,2,2);ctx.fillRect(X+19,Y+9,4,1);}break;}
  case '@':case '#':case '$':case '%':case '&':{floor();const col={'@':'#ff6a8a','#':'#6ab4ff','$':'#6ae6a0','%':'#ffe066','&':'#c48aff'}[ch];
   const pu=.5+.5*Math.sin((fr+x*2+y)*1.3);ctx.save();const gg=ctx.createRadialGradient(X+16,Y+16,2,X+16,Y+16,17);gg.addColorStop(0,col);gg.addColorStop(1,'rgba(255,255,255,0)');ctx.globalAlpha=.55+.35*pu;ctx.fillStyle=gg;ctx.beginPath();ctx.arc(X+16,Y+16,17,0,7);ctx.fill();ctx.restore();
   ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X+16,Y+16,10,0,7);ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.arc(X+16,Y+16,7,0,7);ctx.stroke();
   r('#ffffff',7,7,2,2);r(col,6+(fr%2),3,1,1);r('#ffffff',3,8+(fr%2),1,1);r('#ffffff',12,6,1,1);break;}
  case 'z':floor();r('#00000020',2,13,12,2);ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(X+10,Y+20,7,0,7);ctx.arc(X+19,Y+17,8,0,7);ctx.arc(X+24,Y+22,5,0,7);ctx.arc(X+14,Y+23,6,0,7);ctx.fill();ctx.fillStyle='#ffe0f2';ctx.beginPath();ctx.arc(X+20,Y+23,5,0,7);ctx.fill();ctx.fillStyle='#ffd0ea';ctx.fillRect(X+8,Y+26,18,2);ctx.fillStyle='#fff';ctx.fillRect(X+8+((fr%2)*2),Y+12,2,2);break;
  case 'k':floor();r('#00000028',4,13,8,2);ctx.save();const g4=ctx.createRadialGradient(X+16,Y+14,2,X+16,Y+14,17);g4.addColorStop(0,'rgba(255,230,140,.7)');g4.addColorStop(1,'rgba(255,230,140,0)');ctx.fillStyle=g4;ctx.fillRect(X-2,Y-2,36,36);ctx.restore();
   {const by=fr%2?-1:0;ctx.fillStyle='#d9b86a';ctx.fillRect(X+14,Y+20,4,7);ctx.fillRect(X+10,Y+26,12,3);ctx.fillStyle='#ffe066';ctx.beginPath();const cx=X+16,cy=Y+12+by*2;for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?4:9;ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}ctx.closePath();ctx.fill();ctx.fillStyle='#fff7c0';ctx.fillRect(X+14,Y+9+by*2,3,3);}break;
  case 'r':floor();r('#ff9ad5',1,0,14,16);{const cs=['#ff8aa8','#ffc06a','#fff07a','#8ae6a8','#7ac8ff','#c49aff'];const yy=((y*5)%12);for(let i=0;i<6;i++)r(cs[i],2+i*2,0,2,16);}r('#ffffff',1,0,1,16);r('#ffffff',14,0,1,16);r('#d9b86a',0,0,1,16);r('#d9b86a',15,0,1,16);if(y%2===0){r('#ffffff',6,6,4,4);r('#ffe066',7,7,2,2);}break;
  default:gpTile(ctx,map,x,y,scene,fr);
 }
}
// 환상 체육관 건물: 도트(16×16 단위 · 2배 확대)로 직접 찍은 꿈의 성 — 별빛 돔, 쌍둥이 탑, 무지개 아치문
const GP_DB={};
function gpDreamSheet(fr){
 // 포켓몬 체육관처럼 '위에서 내려다본 큰 지붕 + 정면 벽'으로 입체감을 줘요. 지붕 위에는 꿈의 천문대 돔, 문 위에는 몬스터볼 문장.
 const k=fr&1;if(GP_DB[k])return GP_DB[k];
 const cv=document.createElement('canvas');cv.width=112;cv.height=64;const g=cv.getContext('2d');
 const OL='#3a2060',P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1);},tw=k;
 const disc=(cx,cy,R,c,top)=>{for(let y=-R;y<=(top?0:R);y++){const hw=Math.round(Math.sqrt(R*R-y*y));P(typeof c==='function'?c(0,y):c,cx-hw,cy+y,hw*2+1,1);}};
 const ball=(cx,cy,R)=>{disc(cx,cy,R+1,OL);for(let y=-R;y<=R;y++){const hw=Math.round(Math.sqrt(R*R-y*y));
   if(y===0){P(OL,cx-hw,cy,hw*2+1,1);continue;}
   if(y<0){P('#ff4a5a',cx-hw,cy+y,hw*2+1,1);if(y<-1)P('#c42a44',cx+Math.max(0,hw-2),cy+y,Math.min(2,hw*2+1),1);}
   else{P('#ffffff',cx-hw,cy+y,hw*2+1,1);P('#cfc4e4',cx+Math.max(0,hw-2),cy+y,Math.min(2,hw*2+1),1);}}
   P('#ff9aa4',cx-Math.round(R*.6),cy-Math.round(R*.6),Math.max(1,R>4?2:1),1);
   if(R>=4){disc(cx,cy,2,OL);disc(cx,cy,1,'#ffffff');}else{P(OL,cx-1,cy-1,3,3);P('#ffffff',cx,cy,1,1);}};
 const rb=['#ff8aa8','#ffc06a','#fff07a','#8ae6a8','#7ac8ff','#c49aff'];
 // ── 바닥 계단
 P(OL,2,57,108,7);P('#fff0fa',3,58,106,1);P('#e8d0f0',3,59,106,1);P('#c9a8dc',3,60,106,1);P('#b898d0',3,61,106,1);P('#9a78b8',3,62,106,1);
 // ── 정면 벽
 P(OL,9,31,94,27);P('#ffe4f4',10,32,92,25);
 for(let yy=44;yy<57;yy+=6){P('#f0c4e4',10,yy,92,1);for(let xx=(yy%12?14:18);xx<100;xx+=8){P('#f0c4e4',xx,yy-5,1,5);P('#ffffff',xx+1,yy-5,1,1);}}
 P('#fff9fd',10,32,3,25);P('#e8bce6',96,32,4,25);P('#d09ad4',100,32,2,25);       // 왼쪽 빛 · 오른쪽 그늘
 // ── 처마(무지개 띠) — 지붕 밑면이 튀어나온 두께 + 벽에 드리운 그림자
 P(OL,5,28,102,8);rb.forEach((c,i)=>P(c,6,29+i,100,1));P('#ffffff',6,29,30,1);
 P('#c490cc',10,36,92,1);P('#d9a8dc',10,37,92,1);P('#e8c0e4',10,38,92,1);
 // ── 지붕 (위에서 내려다본 사다리꼴 · 위는 좁고 아래는 넓어요)
 const xl=y=>Math.round(18-(y-3)*(10/25)),xr=y=>Math.round(94+(y-3)*(10/25));
 for(let y=3;y<=28;y++){const l=xl(y),r=xr(y),w=r-l+1;
  P(OL,l-2,y,w+4,1);
  const base=y<9?'#d9bcff':'#b896f6';P(base,l,y,w,1);
  P(y<9?'#ecd8ff':'#d0b0fc',l,y,Math.round(w*.3),1);                         // 왼쪽 밝게
  P(y<9?'#a888ec':'#8a62d0',l+Math.round(w*.72),y,w-Math.round(w*.72),1);     // 오른쪽 어둡게
  if(y%4===2){P('#8a62d0',l,y,w,1);}                                         // 기와 줄
  else if(y%4===3){P('#ffffff',l+1,y,3,1);}                                  // 줄 아래 하이라이트(입체)
  if(y%4!==2){for(let xx=l+((Math.floor(y/4)%2)?3:7);xx<r;xx+=8)P('#8a62d0',xx,y,1,1);} // 기와 이음매
 }
 P(OL,xl(3)-2,3,xr(3)-xl(3)+5,1);
 // 지붕 옆 두께
 for(let y=4;y<=29;y++){P(OL,xl(y)-3,y,1,1);P(OL,xr(y)+3,y,1,1);P('#9a78e0',xl(y)-2,y,2,1);P('#4a2a90',xr(y)+1,y,2,1);}
 // GYM 현판 (무지개 처마 위의 금빛 판)
 P(OL,41,28,30,9);P('#ffd466',42,29,28,7);P('#fff2a8',42,29,28,1);P('#c98a1c',42,35,28,1);
 {const F={G:['.XX.','X...','X.XX','X..X','.XX.'],Y:['X..X','X..X','.XX.','.X..','.X..'],M:['X..X','XXXX','XXXX','X..X','X..X']};'GYM'.split('').forEach((c,i)=>F[c].forEach((row,ry)=>{for(let rx2=0;rx2<4;rx2++)if(row[rx2]==='X')P('#5a2a7a',49+i*5+rx2,30+ry,1,1);}));}
 // 지붕 모서리 깃발
 [[18],[94]].forEach(([fx],i)=>{P(OL,fx-1,0,3,5);P('#ffd23a',fx,0,1,5);P('#ff8ac8',fx+(i?-4:1),0,4,2);P('#ffffff',fx+(i?-4:1),0,2,1);});
 // ── 지붕 위 꿈의 천문대 돔 + 초승달
 const dx=56,dy=24;
 P(OL,dx-14,dy-1,29,5);P('#ffd466',dx-13,dy,27,1);P('#ffb830',dx-13,dy+1,27,1);P('#fff2a8',dx-13,dy,6,1);P('#c98a1c',dx-13,dy+2,27,1);
 disc(dx,dy-1,13,OL,true);
 disc(dx,dy-1,12,(xx,y)=>y<-8?'#fff0fa':'#ffe0f4',true);
 for(let y=-12;y<=0;y++){const hw=Math.round(Math.sqrt(144-y*y));
  P('#ffffff',dx-hw+1,dy-1+y,Math.max(1,Math.round(hw*.25)),1);
  P(y<-8?'#e8b8e8':'#d49ad8',dx+Math.round(hw*.35),dy-1+y,hw-Math.round(hw*.35)+1,1);
  P(y<-8?'#c88ccc':'#a870b8',dx+Math.round(hw*.75),dy-1+y,hw-Math.round(hw*.75)+1,1);}
 for(const x of [dx-7,dx-3,dx+3,dx+7]){P('#b888c8',x,dy-1-Math.round(Math.sqrt(Math.max(0,144-(x-dx)*(x-dx)))),1,Math.round(Math.sqrt(Math.max(0,144-(x-dx)*(x-dx)))));}
 [[dx-6,dy-9],[dx+5,dy-6],[dx-1,dy-4]].forEach(([sx,sy],i)=>{if((i+tw)%2){P('#ffe066',sx,sy-1,1,3);P('#ffe066',sx-1,sy,3,1);}else P('#ffffff',sx,sy,1,1);});
 P(OL,dx-1,dy-18,3,5);P('#ffd466',dx,dy-17,1,4);
 disc(dx,4,4,OL);disc(dx,4,3,'#ffd466');for(let y=-2;y<=2;y++){const hw=Math.round(Math.sqrt(5.5-y*y));g.clearRect(dx+2-hw,3+y,hw*2+1,1);}P('#ffffff',dx-2,3,1,1);
 P(tw?'#ffffff':'#fff2a8',dx+8,1,1,5);P(tw?'#ffffff':'#fff2a8',dx+6,3,5,1);
 // ── 입구 기둥(돌출) · 창문 · 문
 [[42],[66]].forEach(([px])=>{P(OL,px-1,39,7,19);P('#fff9fd',px,39,1,18);P('#ffeefa',px+1,39,2,18);P('#e0b4e0',px+3,39,1,18);P('#c490cc',px+4,39,1,18);P('#fff0fa',px-1,38,7,1);P('#b888c8',px-1,57,7,1);});
 [[14,23,32],[73,82,91]].forEach((grp,gi)=>grp.forEach((wx,wi)=>{P(OL,wx-1,42,8,12);P('#b888c8',wx,43,6,10);P((tw^wi^gi)?'#fff2b8':'#ffd466',wx+1,44,5,8);P(OL,wx+3,44,1,8);P(OL,wx+1,47,5,1);P('#fffbe0',wx+1,45,1,2);P('#fff0fa',wx-1,54,8,1);}));
 // ── 몬스터볼 문장 (문 위 금빛 메달)
 disc(56,41,7,OL);disc(56,41,6,'#ffd466');disc(56,41,5,'#fff2a8');ball(56,41,4);
 // ── 무지개 아치문 (오목하게 들어간 문 안쪽)
 const ac=56,ay=57;
 disc(ac,ay,12,OL,true);P(OL,ac-12,ay,25,7);
 for(let i=0;i<6;i++){const r2=11-i;disc(ac,ay,r2,rb[i],true);P(rb[i],ac-r2,ay,r2*2+1,7);}
 disc(ac,ay,5,'#1a0f38',true);P('#1a0f38',ac-5,ay,11,7);
 P('#3a2878',ac+2,ay-4,3,11);P('#2a1650',ac-4,ay-4,6,1);
 P('#fff0a0',ac-1,60,3,4);P('#ffffff',ac,61,1,3);P(tw?'#ffffff':'#ffe9a8',ac-2,ay-1,1,1);P(tw?'#ffe9a8':'#ffffff',ac+2,ay+2,1,1);P('#ffffff',ac,ay-3,1,3);P('#ffffff',ac-1,ay-2,3,1);
 P('#fff0fa',ac-8,58,17,1);P('#e8d0f0',ac-9,59,19,1);
 return GP_DB[k]=cv;}
function gpDreamBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpDreamSheet(fr),0,0,112,64,3*GP_T,0,224,128);}
// ===== 불꽃 체육관: 용암 대장간 (타일 · 건물 도트 시트 · 불씨 효과) =====
function gpTileFire(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out',k=fr&1;
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=q=>gpRnd(x,y,q),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const fl=(cx,by,h,kk,wm)=>{for(let i=0;i<h;i++){const t=i/h,w=Math.max(1,Math.round((wm||5)*(1-t*t))-(((i+kk)%4===3)?1:0));r('#ff3a1c',cx-(w>>1),by-i-1,w,1);if(t<.78){const w2=Math.max(1,w-2);r('#ff9a2a',cx-(w2>>1),by-i-1,w2,1);}if(t<.45)r('#ffe27a',cx,by-i-1,1,1);}};
 const ash=()=>{r('#7a5644',0,0,16,16);for(let i=0;i<4;i++){const gx=(R(10+i)*13)|0,gy=(R(20+i)*13)|0;r('#64463a',gx,gy+1,1,2);r('#64463a',gx+1,gy,1,2);}for(let i=0;i<2;i++)r('#9b765d',(R(30+i)*14)|0,(R(40+i)*14)|0,1,1);if(((fr+x*3+y)&3)===0)r('#ff9a3c',2+((R(5)*11)|0),2+((R(6)*11)|0),1,1);};
 const floor=()=>{if(out){r((x+y)%2?'#e0c496':'#d6b786',0,0,16,16);r('#b08a5c',0,0,16,1);r('#b08a5c',0,0,1,16);r('#f2dcb2',1,1,4,1);if(R(1)<.3)r('#c49a68',3+((R(2)*8)|0),3+((R(3)*8)|0),3,1);}
  else{r((x+y)%2?'#3a2a30':'#33252b',0,0,16,16);r('#241619',0,0,16,1);r('#241619',0,0,1,16);r('#4c3a42',1,1,4,1);if(R(1)<.45){const a=2+((R(2)*10)|0),b=3+((R(3)*9)|0);r('#ff7a1c',a,b,3,1);r('#ffd23f',a+1,b,1,1);}}};
 switch(ch){
  case '.':floor();break;
  case ',':case 'X':ash();break;
  case 'f':ash();r('rgba(255,120,30,.25)',2,9,12,6);fl(4,13,5,k,3);fl(9,12,6,k+1,3);fl(12,14,4,k+2,3);break;
  case 't':ash();r('rgba(0,0,0,.22)',2,12,12,3);for(let i=0;i<14;i++){const hw=1+(i>>1);r('#5a4442',8-hw,1+i,hw,1);r('#2e2024',8,1+i,hw,1);}r('#2e2024',3,14,10,2);r('#ff7a1c',7,6,1,3);r(k?'#ffd23f':'#ff7a1c',8,8,1,2);r('#ff7a1c',7,11,1,2);r('#ffb43a',7,1,2,1);break;
  case 'o':ash();r('rgba(0,0,0,.25)',2,12,13,3);r('#2e2024',3,6,10,8);r('#4a3836',4,5,8,8);r('#5e4846',4,5,4,3);r('#2e2024',11,8,2,5);r('#ff7a1c',7,7,1,3);r('#ff7a1c',8,9,2,1);if(k)r('#ffd23f',7,8,1,1);break;
  case 'w':{r(out?'#ff6a1c':'#f0561a',0,0,16,16);if(R(7)<.6)r('#d8400f',(R(8)*9)|0,(R(9)*12)|0,6,3);
   for(let q=0;q<3;q++){const sx=((((R(50+q)*16)|0)+fr*2+q*3)%16);r(q?'#ffd23f':'#ffb43a',sx,2+q*5+((fr+q)&1),Math.min(5,16-sx),1);}
   const rim='#3a2a2c',rd='#5a4036';if(at(0,-1)!=='w'){r(rim,0,0,16,2);r(rd,0,2,16,1);}if(at(0,1)!=='w'&&at(0,1)!==' ')r(rim,0,14,16,2);if(at(-1,0)!=='w'&&at(-1,0)!==' ')r(rim,0,0,2,16);if(at(1,0)!=='w'&&at(1,0)!==' ')r(rim,14,0,2,16);break;}
  case 'D':if(out){floor();break;}floor();r('#1e1210',2,1,12,15);r('#5a3426',3,2,10,14);r('#8a5a3a',3,2,10,1);r('#2a1a16',7,3,2,13);r('#ff7a1c',5,6,1,6);r('#ff7a1c',10,6,1,6);r('#ffd23f',6,9,1,2);break;
  case 'W':r('#2a1816',0,0,16,16);r('#3a2420',0,8,16,8);r('#4a2e26',0,13,16,3);r('#1a0e0c',(x%2?0:8),0,2,13);r((fr+x)&1?'#ff7a1c':'#e8481c',0,15,16,1);if(((fr+x*2)&3)===0)r('#ffb43a',3+((R(4)*9)|0),9+((R(6)*4)|0),1,1);break;
  case 'M':case 'N':{r('#6e2a22',0,0,16,16);for(let b=0;b<4;b++){r('#4a1a16',0,b*4+3,16,1);r('#4a1a16',(b%2?3:9),b*4,1,3);r('#8a3a2c',0,b*4,16,1);}r('#2a1410',0,14,16,2);
   if(ch==='N'){r('#e8c08a',2,0,12,1);r('#b82a18',3,1,10,12);r('#d8401f',3,1,3,12);r('#8a1a10',10,1,3,12);r('#ffd23f',3,12,10,1);r('#2a1410',3,13,3,1);r('#2a1410',10,13,3,1);
    r('#ffd23f',6,3,4,1);r('#ffd23f',5,4,1,6);r('#ffd23f',10,4,1,6);r('#ffd23f',6,10,4,1);fl(8,10,6,k,3);}break;}
  case 'P':floor();r('rgba(0,0,0,.25)',3,13,11,2);r('#2a1814',5,7,6,7);r('#6a5450',5,7,2,7);r('#8a7a86',3,6,10,1);r('#4a424a',4,7,8,1);fl(8,6,5,k,5);break;
  case 'k':floor();r('rgba(255,140,30,.22)',1,1,14,14);r('rgba(0,0,0,.28)',3,13,10,2);r('#3a3238',4,8,8,2);r('#6a5e68',4,8,8,1);r('#2a2228',6,10,4,3);r('#3a3238',4,13,8,2);r('#ff9a2a',5,8,6,1);fl(8,8,7,k+(x&1),6);break;
  case '~':case '^':case '!':{r(out?'#ff6a1c':'#f0561a',0,0,16,16);if(R(7)<.6)r('#d8400f',(R(8)*9)|0,(R(9)*12)|0,6,3);
   for(let q=0;q<3;q++){const sx=((((R(50+q)*16)|0)+fr*2+q*3)%16);r(q?'#ffd23f':'#ffb43a',sx,2+q*5+((fr+q)&1),Math.min(5,16-sx),1);}
   if(ch==='~'){if(R(12)<.4&&((fr+x)&3)===0)r('#fff2b0',2+((R(13)*11)|0),2+((R(14)*11)|0),1,1);break;}
   r('rgba(0,0,0,.3)',1,14,14,2);r('#1e1618',1,1,14,13);r('#4a3c42',2,2,12,11);r('#6a5860',2,2,12,2);r('#33262c',2,11,12,2);r('#5a4850',4,6,3,1);r('#33262c',9,7,3,1);
   if(ch==='!'){const pu=(fr+x)&1;r('#2a1010',6,4,4,7);r('#ff5a2a',7,3,2,7);r(pu?'#ffd23f':'#ffb43a',7,5,2,3);r('#fff2b0',7,4,1,2);r('rgba(255,140,30,.3)',3,2,10,10);}
   else if(R(21)<.5){r('#ff8a2a',5,5,1,1);r('#ff8a2a',10,9,1,1);}
   break;}
  case 'G':{floor();r('#1a1210',0,0,16,16);r('#3a3238',0,0,16,2);r('#3a3238',0,14,16,2);for(let xx=1;xx<16;xx+=3)r('#7a6e78',xx,2,2,12);r('#a69aa6',1,2,1,12);r('#5a4e58',0,7,16,2);r((fr+x)&1?'#ff7a1c':'#e8481c',0,13,16,1);r('#ffd23f',3,5,1,1);r('#ffd23f',11,10,1,1);break;}
  case 'A':floor();r('rgba(0,0,0,.28)',2,13,12,2);r('#2a2630',4,12,8,2);r('#3a3640',6,9,4,3);r('#5a5664',2,6,12,3);r('#8a8696',2,6,12,1);r('#5a5664',1,7,2,1);r('#ff8a2a',6,5,4,1);r('#ffd23f',7,5,2,1);if(k){r('#ffd23f',9,3,1,1);r('#ff7a1c',5,2,1,1);}break;
  case 'r':floor();r('#7a1a14',1,0,14,16);r('#b82a18',2,0,12,16);r('#ffd23f',1,0,1,16);r('#ffd23f',14,0,1,16);r('#8a1a10',3,0,1,16);r('#8a1a10',12,0,1,16);if(y%2===0){r('#ffb43a',7,5,2,1);r('#ffd23f',6,6,4,2);r('#ffb43a',7,8,2,1);}break;
  default:gpTile(ctx,map,x,y,scene,fr);
 }
}
const GP_FB={};
function gpFireSheet(fr){
 const k=fr&3;if(GP_FB[k])return GP_FB[k];
 const cv=document.createElement('canvas');cv.width=144;cv.height=80;const g=cv.getContext('2d');
 const OL='#2a1410',P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};
 const disc=(cx,cy,Rr,c,top)=>{for(let y=-Rr;y<=(top?0:Rr);y++){const hw=Math.round(Math.sqrt(Rr*Rr-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 const PF=(cx,by,h,wm,kk)=>{for(let i=0;i<h;i++){const t=i/h,w=Math.max(1,Math.round(wm*(1-t*t))-(((i+kk)%4===3)?1:0));P('#ff3a1c',cx-(w>>1),by-i-1,w,1);if(t<.78){const w2=Math.max(1,w-2);P('#ff9a2a',cx-(w2>>1),by-i-1,w2,1);}if(t<.45)P('#ffe27a',cx,by-i-1,1,1);}};
 // 불꽃 문양: 금빛 테두리 + 붉은 바탕 + 일렁이는 불꽃
 const em=(cx,cy,Rr)=>{disc(cx,cy,Rr+1,OL);disc(cx,cy,Rr,'#ffd23f');disc(cx,cy,Rr-2,'#7a1a14');P('#fff2b0',cx-Rr+1,cy-Rr+3,1,2);P('#c98a14',cx+Rr-2,cy+2,1,3);PF(cx,cy+Rr-3,2*Rr-4,Rr-1,k);};
 // ① 지붕: 위에서 내려다본 윗면(밝음) + 기와 줄 + 오른쪽으로 갈수록 그늘
 const lx=y=>Math.round(24-18*(y-14)/13),rx=y=>Math.round(119+18*(y-14)/13);
 for(let y=13;y<=27;y++){const a=lx(y)-1,b=rx(y)+1;P(OL,a,y,b-a+1,1);}
 for(let y=14;y<=27;y++){const a=lx(y),b=rx(y),bd=(y-14)%3;P(bd===0?'#ff9a52':bd===1?'#e8552a':'#b83a1e',a,y,b-a+1,1);
  for(let x=a+((y*7)%6);x<=b;x+=6)P('#8a2616',x,y,1,1);
  P('rgba(60,8,0,.28)',72,y,b-72+1,1);P('rgba(60,8,0,.16)',92,y,b-92+1,1);}
 P('#ffd08a',lx(14)+1,14,rx(14)-lx(14)-1,1);
 // ② 불 뿜는 굴뚝 두 개
 [26,111].forEach((x0,i)=>{P(OL,x0-1,9,10,14);P('#7a5a50',x0,10,8,12);P('#b08a78',x0,10,2,12);P('#4a3430',x0+6,10,2,12);P('#ff7a1c',x0+2,16,4,1);
  P(OL,x0-2,8,12,3);P('#9a7a6c',x0-1,9,10,1);P('#3a2824',x0-1,10,10,1);P('#4a3430',x0-1,20,10,2);PF(x0+4,8,7,5,k+i*2);});
 // ③ 처마(앞쪽 두께) + 금빛 장식 못
 P(OL,3,27,139,6);P('#e8552a',4,28,137,1);P('#9a2a1c',4,29,137,2);P('#5a1812',4,31,137,1);for(let x=8;x<138;x+=8)P('#ffd23f',x,29,2,1);
 // ④ 본관 벽: 벽돌 줄눈 + 처마 그림자
 P(OL,7,32,131,41);P('#8c3524',8,33,129,38);
 for(let y=36;y<64;y+=4){P('#5e1f16',8,y,129,1);P('#a44a34',8,y+1,129,1);for(let x=8+(((y>>2)&1)*4);x<136;x+=8)P('#5e1f16',x,y-3,1,3);}
 P('rgba(20,4,0,.5)',8,33,129,3);
 P('#4a2a28',8,64,129,7);P('#6e4038',8,64,129,1);P('#2a1410',8,70,129,1);
 for(let x=18;x<130;x+=14){if(x>=48&&x<=96)continue;P('#ff7a1c',x,67,6,1);P('#ffd23f',x+1,67,2,1);}
 // ⑤ 모서리 기둥 (3단 음영 + 머리/받침)
 [8,129].forEach(x0=>{P(OL,x0-1,32,10,40);P('#c9985e',x0,33,8,37);P('#e8c08a',x0,33,2,37);P('#8a6038',x0+6,33,2,37);P(OL,x0-2,31,12,3);P('#e8c08a',x0-1,32,10,1);P(OL,x0-2,69,12,3);P('#a87a48',x0-1,70,10,1);});
 // ⑥ 용암빛 창문 (오목한 느낌 + 처마 + 창턱)
 [21,110].forEach((x0,wi)=>{P(OL,x0-1,39,16,18);const o=(k+wi)&1;P('#fff0a0',x0,40,14,4+o);P('#ffb43a',x0,44+o,14,6);P('#ff6a1c',x0,50+o,14,6-o);
  P(OL,x0+6,40,2,16);P(OL,x0,47,14,1);P('rgba(60,10,0,.5)',x0,40,14,2);P('rgba(60,10,0,.4)',x0,40,2,16);
  P(OL,x0-2,36,18,3);P('#e8c08a',x0-1,37,16,1);P(OL,x0-2,57,18,3);P('#e8c08a',x0-1,57,16,1);P('#a87a48',x0-1,58,16,1);});
 // ⑦ 벽 양옆 불꽃 문양
 em(46,46,6);em(98,46,6);
 // ⑧ 가운데 탑: 꼭대기 불꽃 + 커다란 불꽃 문양
 P(OL,53,10,39,24);P('#5e2018',54,10,37,23);P('#8a3a2c',54,10,2,23);P('#3a1410',88,10,3,23);for(let y=14;y<33;y+=4)P('#4a1812',57,y,31,1);
 P(OL,51,6,43,5);P('#e8c08a',52,7,41,2);P('#a87a48',52,9,41,1);
 PF(57,6,5,3,k+1);PF(87,6,5,3,k+3);em(72,22,9);
 // ⑨ GYM 간판 (4×5 도트 글씨)
 P(OL,59,35,27,11);P('#ffd23f',60,36,25,8);P('#fff2b0',60,36,25,1);P('#c98a14',60,43,25,1);
 const F={G:['.XX.','X...','X.XX','X..X','.XX.'],Y:['X..X','X..X','.XX.','.X..','.X..'],M:['X..X','XXXX','XXXX','X..X','X..X']};
 'GYM'.split('').forEach((ch,i)=>F[ch].forEach((row,ry)=>{for(let rx2=0;rx2<4;rx2++)if(row[rx2]==='X')P('#3a1410',65+i*5+rx2,38+ry,1,1);}));
 // ⑩ 현관 기둥 + 아치문 + 이글거리는 안쪽
 [[57,'#e8c08a'],[83,'#e8c08a']].forEach(([x0,lc],ci)=>{P(OL,x0-1,45,8,27);P('#c9985e',x0,46,6,25);P(lc,x0,46,2,25);P('#8a6038',x0+4,46,2,25);P(OL,x0-2,44,10,3);P('#e8c08a',x0-1,45,8,1);P(OL,x0-2,70,10,3);});
 disc(72,58,8,OL,true);P(OL,64,58,17,14);disc(72,58,7,'#6a4a30',true);P('#6a4a30',65,58,15,13);disc(72,58,5,'#2a0e0a',true);P('#2a0e0a',67,58,11,13);
 P('#7a2a10',67,66,11,5);P('#c4481a',68,68,9,3);P('#ff7a1c',69,69,7,2);P(k&1?'#ffd23f':'#ffb43a',71,67,2,1);P(k>1?'#ffd23f':'#ff9a2a',74,69,1,1);P('#ffd23f',71,50,3,2);
 // ⑪ 계단 (윗면은 밝게, 수직면은 어둡게) + 화로
 P(OL,59,71,27,4);P('#e8d0a8',60,72,25,1);P('#b49468',60,73,25,1);
 P(OL,54,74,37,4);P('#e8d0a8',55,75,35,1);P('#b49468',55,76,35,1);
 P(OL,49,77,47,3);P('#e8d0a8',50,78,45,1);
 [42,102].forEach((cx,bi)=>{disc(cx,58,10,'rgba(255,140,30,.10)');disc(cx,58,6,'rgba(255,170,50,.14)');
  P(OL,cx-6,62,13,1);P('#8a7a86',cx-5,63,11,1);P('#4a424a',cx-5,64,11,1);P(OL,cx-4,65,9,1);P(OL,cx-1,66,3,5);P('#5a525a',cx,66,1,5);P(OL,cx-4,71,9,2);P('#6a5e68',cx-3,72,7,1);P('#ff9a2a',cx-4,62,9,1);PF(cx,62,8,7,k+bi*2);});
 return GP_FB[k]=cv;}
function gpFireBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpFireSheet(fr),0,0,144,80,2*GP_T,0,288,160);}
function gpFireFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpFire').forEach(e=>e.remove());if(!th.fire)return;
 const d=document.createElement('div');d.className='gpFire';let h='<b></b>';
 for(let i=0;i<18;i++)h+='<i style="left:'+((i*5.7+((i*37)%9))%97)+'%;--dx:'+((i%2?1:-1)*(6+(i%5)*4))+'px;animation-delay:'+(-(i*.7)%5)+'s;animation-duration:'+(3.4+(i%4)*.8)+'s"></i>';
 d.innerHTML=h;GP.el.appendChild(d);}
// ===== 용의 체육관: 용의 신전 (타일 · 건물 도트 시트 · 용의 숨결 효과) =====
function gpTileDragon(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out',k=fr&1;
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=q=>gpRnd(x,y,q),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const fl=(cx,by,h,kk,wm)=>{for(let i=0;i<h;i++){const t=i/h,w=Math.max(1,Math.round((wm||5)*(1-t*t))-(((i+kk)%4===3)?1:0));r('#2a6aff',cx-(w>>1),by-i-1,w,1);if(t<.78){const w2=Math.max(1,w-2);r('#6be3ff',cx-(w2>>1),by-i-1,w2,1);}if(t<.45)r('#f4feff',cx,by-i-1,1,1);}};
 const rock=()=>{r('#4a4478',0,0,16,16);for(let i=0;i<4;i++){const gx=(R(10+i)*13)|0,gy=(R(20+i)*13)|0;r('#3a3462',gx,gy+1,2,1);r('#3a3462',gx+1,gy,1,2);}for(let i=0;i<2;i++)r('#6a62a8',(R(30+i)*14)|0,(R(40+i)*14)|0,1,1);if(((fr+x*3+y)&3)===0)r('#6be3ff',2+((R(5)*11)|0),2+((R(6)*11)|0),1,1);};
 const floor=()=>{if(out){r((x+y)%2?'#a8aedb':'#9ca2d0',0,0,16,16);r('#6e74a8',0,0,16,1);r('#6e74a8',0,0,1,16);r('#cfd3f2',1,1,4,1);if(R(1)<.3)r('#8a90c4',3+((R(2)*8)|0),3+((R(3)*8)|0),3,1);}
  else{r((x+y)%2?'#2c2652':'#262046',0,0,16,16);r('#181334',0,0,16,1);r('#181334',0,0,1,16);r('#3c3470',1,1,4,1);if(R(1)<.45){const a=2+((R(2)*10)|0),b=3+((R(3)*9)|0);r('#6b5ae0',a,b,3,1);r('#6be3ff',a+1,b,1,1);}}};
 switch(ch){
  case '.':floor();break;
  case ',':case 'X':rock();break;
  case 'f':rock();r('rgba(80,180,255,.25)',2,9,12,6);fl(4,13,5,k,3);fl(9,12,6,k+1,3);fl(12,14,4,k+2,3);break;
  case 't':rock();r('rgba(0,0,0,.22)',2,12,12,3);for(let i=0;i<14;i++){const hw=1+(i>>1);r('#6a62b0',8-hw,1+i,hw,1);r('#2a2554',8,1+i,hw,1);}r('#241f48',3,14,10,2);r('#6be3ff',7,6,1,3);r(k?'#f4feff':'#6be3ff',8,8,1,2);r('#6be3ff',7,11,1,2);r('#ffd23f',7,1,2,1);break;
  case 'o':rock();r('rgba(0,0,0,.25)',2,12,13,3);r('#241f48',3,6,10,8);r('#4a4486',4,5,8,8);r('#6a62b0',4,5,4,3);r('#241f48',11,8,2,5);r('#ffd23f',7,7,1,3);r('#ffd23f',8,9,2,1);if(k)r('#fff2b0',7,8,1,1);break;
  case 'w':{r(out?'#3a52c8':'#2a3a9a',0,0,16,16);if(R(7)<.6)r(out?'#2e44b0':'#202c80',(R(8)*9)|0,(R(9)*12)|0,6,3);
   for(let q=0;q<3;q++){const sx=((((R(50+q)*16)|0)+fr*2+q*3)%16);r(q?'#cfeaff':'#6be3ff',sx,2+q*5+((fr+q)&1),Math.min(5,16-sx),1);}
   const rim='#1a1840',rd='#34306a';if(at(0,-1)!=='w'){r(rim,0,0,16,2);r(rd,0,2,16,1);}if(at(0,1)!=='w'&&at(0,1)!==' ')r(rim,0,14,16,2);if(at(-1,0)!=='w'&&at(-1,0)!==' ')r(rim,0,0,2,16);if(at(1,0)!=='w'&&at(1,0)!==' ')r(rim,14,0,2,16);break;}
  case 'D':if(out){floor();break;}floor();r('#0c0a24',2,1,12,15);r('#2a2670',3,2,10,14);r('#ffd23f',3,2,10,1);r('#14103a',7,3,2,13);r('#6be3ff',5,6,1,6);r('#6be3ff',10,6,1,6);r('#ffd23f',6,9,1,2);break;
  case 'W':r('#14102e',0,0,16,16);r('#1e1a44',0,8,16,8);r('#2a2460',0,13,16,3);r('#0c0a20',(x%2?0:8),0,2,13);r((fr+x)&1?'#6be3ff':'#3a7aff',0,15,16,1);if(((fr+x*2)&3)===0)r('#9a8aff',3+((R(4)*9)|0),9+((R(6)*4)|0),1,1);break;
  case 'M':case 'N':{r('#3a3478',0,0,16,16);for(let b=0;b<4;b++){r('#221e4a',0,b*4+3,16,1);r('#221e4a',(b%2?3:9),b*4,1,3);r('#5048a0',0,b*4,16,1);}r('#140f30',0,14,16,2);
   if(ch==='N'){r('#e8c08a',2,0,12,1);r('#3a2ca8',3,1,10,12);r('#5a48e0',3,1,3,12);r('#241a78',10,1,3,12);r('#ffd23f',3,12,10,1);r('#140f30',3,13,3,1);r('#140f30',10,13,3,1);
    r('#6be3ff',7,3,2,1);r('#6be3ff',6,4,4,2);r('#6be3ff',7,6,2,1);r('#f4feff',7,4,2,1);r('#ffd23f',4,5,2,1);r('#ffd23f',10,5,2,1);r('#ffd23f',4,7,3,1);r('#ffd23f',9,7,3,1);r('#f4f0ff',7,8,2,3);}break;}
  case 'P':floor();r('rgba(0,0,0,.25)',3,13,11,2);r('#2a2554',4,10,8,4);r('#5a52a0',4,10,8,1);r('#8a86c0',6,4,4,6);r('#b8b4e0',5,2,6,3);r('#ffd23f',4,0,1,3);r('#ffd23f',11,0,1,3);r('#6be3ff',6,3,1,1);r('#6be3ff',9,3,1,1);r('#f4f0ff',6,5,1,1);r('#f4f0ff',9,5,1,1);break;
  case 'k':floor();r('rgba(80,180,255,.22)',1,1,14,14);r('rgba(0,0,0,.28)',3,13,10,2);r('#3a3560',4,8,8,2);r('#8a86c0',4,8,8,1);r('#241f48',6,10,4,3);r('#3a3560',4,13,8,2);r('#6be3ff',5,8,6,1);fl(8,8,7,k+(x&1),6);break;
  case 'G':{floor();r('#0c0a24',0,0,16,16);r('#2a2670',0,0,16,2);r('#2a2670',0,14,16,2);for(let xx=1;xx<16;xx+=3)r('#4a42b0',xx,2,2,12);r('#8a86e0',1,2,1,12);r('#ffd23f',0,2,16,1);r('#ffd23f',0,13,16,1);r((fr+x)&1?'#6be3ff':'#3a7aff',0,7,16,2);r('#f4feff',(fr*3+x*5)%14,7,2,1);break;}
  case 'A':floor();if(k)r('rgba(150,120,255,.22)',2,1,12,12);r('rgba(0,0,0,.28)',2,13,12,2);r('#2a2554',4,12,8,2);r('#5a52a0',4,11,8,1);
   r('#7a5ae8',6,3,4,1);r('#7a5ae8',5,4,6,1);r('#9a7aff',4,5,8,5);r('#7a5ae8',5,10,6,1);r('#5a3ec0',11,6,1,4);r('#ffd23f',6,6,2,1);r('#ffd23f',9,8,2,1);r('#ffd23f',5,9,1,1);r('#e8dcff',5,5,1,2);break;
  case 'r':floor();r('#1e1560',1,0,14,16);r('#2e22a0',2,0,12,16);r('#ffd23f',1,0,1,16);r('#ffd23f',14,0,1,16);r('#140e48',3,0,1,16);r('#140e48',12,0,1,16);if(y%2===0){r('#ffd23f',7,4,2,1);r('#6be3ff',6,5,4,2);r('#f4feff',7,5,2,1);r('#ffd23f',7,7,2,1);}break;
  default:gpTile(ctx,map,x,y,scene,fr);
 }
}
const GP_DG={};
function gpDragonSheet(fr){
 const k=fr&3;if(GP_DG[k])return GP_DG[k];
 const cv=document.createElement('canvas');cv.width=144;cv.height=80;const g=cv.getContext('2d');
 const OL='#120e2c',P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};
 const disc=(cx,cy,Rr,c,top)=>{for(let y=-Rr;y<=(top?0:Rr);y++){const hw=Math.round(Math.sqrt(Rr*Rr-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 const PF=(cx,by,h,wm,kk)=>{for(let i=0;i<h;i++){const t=i/h,w=Math.max(1,Math.round(wm*(1-t*t))-(((i+kk)%4===3)?1:0));P('#2a6aff',cx-(w>>1),by-i-1,w,1);if(t<.78){const w2=Math.max(1,w-2);P('#6be3ff',cx-(w2>>1),by-i-1,w2,1);}if(t<.45)P('#f4feff',cx,by-i-1,1,1);}};
 // 용 문양: 금빛 테두리 + 남보라 바탕 + 푸른 용옥(보석) + 금빛 뿔 · 날개 · 송곳니
 const em=(cx,cy,Rr)=>{const s=Rr>=8;disc(cx,cy,Rr+1,OL);disc(cx,cy,Rr,'#ffd23f');disc(cx,cy,Rr-2,'#2a1f7a');P('#fff2b0',cx-Rr+1,cy-Rr+3,1,2);P('#c98a14',cx+Rr-2,cy+2,1,3);
  if(s){P('#ffd23f',cx-4,cy-5,1,3);P('#ffd23f',cx+4,cy-5,1,3);P('#ffd23f',cx-3,cy-5,1,1);P('#ffd23f',cx+3,cy-5,1,1);
   P('#ffd23f',cx-6,cy-1,3,1);P('#ffd23f',cx-6,cy+1,3,1);P('#ffd23f',cx-5,cy+3,3,1);P('#ffd23f',cx+4,cy-1,3,1);P('#ffd23f',cx+4,cy+1,3,1);P('#ffd23f',cx+3,cy+3,3,1);
   P('#6be3ff',cx,cy-2,1,1);P('#6be3ff',cx-1,cy-1,3,1);P('#6be3ff',cx-2,cy,5,1);P('#6be3ff',cx-1,cy+1,3,1);P('#6be3ff',cx,cy+2,1,1);P('#f4feff',cx,cy,1,1);P('#f4f0ff',cx,cy+3,1,3);}
  else{P('#ffd23f',cx-2,cy-3,1,2);P('#ffd23f',cx+2,cy-3,1,2);P('#ffd23f',cx-3,cy+1,2,1);P('#ffd23f',cx+2,cy+1,2,1);
   P('#6be3ff',cx,cy-1,1,1);P('#6be3ff',cx-1,cy,3,1);P('#6be3ff',cx,cy+1,1,1);P('#f4feff',cx,cy,1,1);P('#f4f0ff',cx,cy+2,1,2);}};
 // ① 날개 지붕: 바깥으로 갈수록 휙 솟구친 용의 날개 + 금빛 날개뼈 (불꽃 체육관의 평평한 지붕과 다른 실루엣)
 const wTop=d=>Math.round(14-10*d*d);
 const lineP=(c,x0,y0,x1,y1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)P(c,Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1);};
 [0,1].forEach(side=>{const X=x=>side?143-x:x;
  for(let x=2;x<=53;x++){const d=(53-x)/51,t=wTop(d),tp=x>2?wTop((53-(x-1))/51):t;
   const ax=X(x);P(OL,ax,Math.min(t,tp)-1,1,Math.abs(t-tp)+1);
   for(let y=t;y<=27;y++){const bd=(y-t)%3;P(bd===0?'#9a8aff':bd===1?'#6a52e8':'#4430b8',ax,y,1,1);if((x*3+y*5)%7===0)P('#2a1c88',ax,y,1,1);if(side)P('rgba(10,4,50,.28)',ax,y,1,1);}
   P('#ffd23f',ax,t,1,1);}
  P(OL,X(1),wTop(1)-1,1,29-wTop(1));
  lineP('#ffd23f',X(52),15,X(7),9);lineP('#ffd23f',X(52),17,X(5),17);lineP('#ffd23f',X(52),20,X(9),25);lineP('#c98a14',X(52),18,X(6),18);
  P(OL,X(3)-(side?0:1),wTop(.96)-4,3,4);P('#ffd23f',X(3),wTop(.96)-3,1,3);
 });
 // ③ 처마 + 금빛 못
 P(OL,3,27,139,6);P('#8a7aff',4,28,137,1);P('#5a44d8',4,29,137,2);P('#2a1c88',4,31,137,1);for(let x=8;x<138;x+=8)P('#ffd23f',x,29,2,1);
 // ④ 본관 벽: 남보라 석재
 P(OL,7,32,131,41);P('#3a3680',8,33,129,38);
 for(let y=36;y<64;y+=4){P('#232050',8,y,129,1);P('#5048a0',8,y+1,129,1);for(let x=8+(((y>>2)&1)*4);x<136;x+=8)P('#232050',x,y-3,1,3);}
 P('rgba(8,4,40,.5)',8,33,129,3);
 P('#2a2858',8,64,129,7);P('#4a4690',8,64,129,1);P('#14102e',8,70,129,1);
 for(let x=18;x<130;x+=14){if(x>=48&&x<=96)continue;P('#6be3ff',x,67,6,1);P('#f4feff',x+1,67,2,1);}
 // ⑤ 모서리 기둥 (용비늘 무늬)
 [8,129].forEach(x0=>{P(OL,x0-1,32,10,40);P('#9a96d0',x0,33,8,37);P('#c8c4f0',x0,33,2,37);P('#5e5a9a',x0+6,33,2,37);for(let y=36;y<66;y+=4)P('#7a76b4',x0+2,y,4,1);P(OL,x0-2,31,12,3);P('#ffd23f',x0-1,32,10,1);P(OL,x0-2,69,12,3);P('#7a76b4',x0-1,70,10,1);});
 // ⑥ 용옥빛 수정 창문
 [21,110].forEach((x0,wi)=>{P(OL,x0-1,39,16,18);const o=(k+wi)&1;P('#e6fbff',x0,40,14,4+o);P('#6be3ff',x0,44+o,14,6);P('#6b5ae0',x0,50+o,14,6-o);
  P(OL,x0+6,40,2,16);P(OL,x0,47,14,1);P('rgba(10,4,50,.5)',x0,40,14,2);P('rgba(10,4,50,.4)',x0,40,2,16);
  P(OL,x0-2,36,18,3);P('#ffd23f',x0-1,37,16,1);P(OL,x0-2,57,18,3);P('#ffd23f',x0-1,57,16,1);P('#c98a14',x0-1,58,16,1);});
 // ⑦ 벽 양옆 용 문양
 em(46,46,6);em(98,46,6);
 // ⑧ 가운데 탑 = 용의 얼굴: 크게 휘어진 금빛 뿔 · 푸른 눈 · 광대 가시 · 이마의 용옥
 P(OL,53,12,39,22);P('#2e2870',54,12,37,21);P('#4a42a0',54,12,2,21);P('#1a1448',88,12,3,21);for(let y=16;y<33;y+=4)P('#1e1858',57,y,31,1);
 P(OL,49,7,47,6);P('#8a7aff',50,8,45,2);P('#4a38c0',50,10,45,1);P('#ffd23f',50,11,45,1);
 const HN=[[51,8,3],[49,6,3],[47,4,3],[46,2,3],[45,1,2],[44,0,1]];
 HN.forEach(([hx,hy,th])=>[0,1].forEach(sd=>{const x=sd?144-hx:hx;P(OL,x-2,hy-1,5,th+2);}));
 HN.forEach(([hx,hy,th])=>[0,1].forEach(sd=>{const x=sd?144-hx:hx;P('#ffd23f',x-1,hy,3,th);P('#fff2b0',x-(sd?-1:1),hy,1,1);}));
 [56,81].forEach((ex,ei)=>{P(OL,ex-1,13,7,5);P('#2a1f7a',ex,14,5,3);P('#6be3ff',ex,15,5,1);P('#f4feff',ex+(ei?3:1),15,1,1);P('#ffd23f',ex-1,13,7,1);});
 [49,95].forEach((sx,ei)=>{P(OL,sx-(ei?0:2),23,4,6);P('#ffd23f',sx-(ei?-1:1),24,2,4);P('#c98a14',sx-(ei?-1:1),27,2,1);});
 PF(72,7,6,3,k+1);em(72,23,9);
 // ⑨ GYM 간판
 P(OL,59,35,27,11);P('#ffd23f',60,36,25,8);P('#fff2b0',60,36,25,1);P('#c98a14',60,43,25,1);
 const F={G:['.XX.','X...','X.XX','X..X','.XX.'],Y:['X..X','X..X','.XX.','.X..','.X..'],M:['X..X','XXXX','XXXX','X..X','X..X']};
 'GYM'.split('').forEach((c,i)=>F[c].forEach((row,ry)=>{for(let rx2=0;rx2<4;rx2++)if(row[rx2]==='X')P('#241a78',65+i*5+rx2,38+ry,1,1);}));
 // ⑩ 현관: 용 기둥 + 송곳니 달린 아치문 + 푸른 용의 숨결
 [57,83].forEach(x0=>{P(OL,x0-1,45,8,27);P('#9a96d0',x0,46,6,25);P('#c8c4f0',x0,46,2,25);P('#5e5a9a',x0+4,46,2,25);for(let y=50;y<68;y+=4)P('#7a76b4',x0+1,y,4,1);P(OL,x0-2,44,10,3);P('#ffd23f',x0-1,45,8,1);P(OL,x0-2,70,10,3);});
 disc(72,58,8,OL,true);P(OL,64,58,17,14);disc(72,58,7,'#4a42a0',true);P('#4a42a0',65,58,15,13);disc(72,58,5,'#0c0a24',true);P('#0c0a24',67,58,11,13);
 [69,72,75].forEach(x=>P('#f4f0ff',x,54,1,2));
 P('#1f2a8a',67,66,11,5);P('#3a7aff',68,68,9,3);P('#6be3ff',69,69,7,2);P(k&1?'#f4feff':'#6be3ff',71,67,2,1);P(k>1?'#f4feff':'#9a8aff',74,69,1,1);P('#ffd23f',71,50,3,2);
 // ⑪ 계단 + 푸른 불꽃 화로
 P(OL,59,71,27,4);P('#e0dcfa',60,72,25,1);P('#9a96d0',60,73,25,1);
 P(OL,54,74,37,4);P('#e0dcfa',55,75,35,1);P('#9a96d0',55,76,35,1);
 P(OL,49,77,47,3);P('#e0dcfa',50,78,45,1);
 [42,102].forEach((cx,bi)=>{disc(cx,58,10,'rgba(80,180,255,.10)');disc(cx,58,6,'rgba(120,210,255,.14)');
  P(OL,cx-6,62,13,1);P('#a8a4dc',cx-5,63,11,1);P('#4a4690',cx-5,64,11,1);P(OL,cx-4,65,9,1);P(OL,cx-1,66,3,5);P('#5a56a0',cx,66,1,5);P(OL,cx-4,71,9,2);P('#7a76b4',cx-3,72,7,1);P('#6be3ff',cx-4,62,9,1);PF(cx,62,8,7,k+bi*2);});
 return GP_DG[k]=cv;}
function gpDragonBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpDragonSheet(fr),0,0,144,80,2*GP_T,0,288,160);}
function gpDragonFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpDragon').forEach(e=>e.remove());if(!th.dragon)return;
 const d=document.createElement('div');d.className='gpDragon';let h='<b></b>';
 for(let i=0;i<18;i++)h+='<i style="left:'+((i*5.7+((i*37)%9))%97)+'%;--dx:'+((i%2?1:-1)*(6+(i%5)*4))+'px;animation-delay:'+(-(i*.7)%5)+'s;animation-duration:'+(4+(i%4)*.9)+'s"></i>';
 d.innerHTML=h;GP.el.appendChild(d);}
// ===== 챔피언 리그: 황금빛 챔피언의 전당 (타일 · 건물 도트 시트 · 꽃가루/조명 효과) =====
function gpTileChamp(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out',k=fr&1;
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=q=>gpRnd(x,y,q),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const GO='#ffd23f',GO2='#c98a14',GO3='#fff2b0',CR='#c8102e',CR2='#8f0a22',CR3='#ef3b52',NV='#16224f',NV2='#0c1230',IV='#f6efdc';
 const floor=()=>{
  if(out){r((x+y)%2?'#f1e8d0':'#e8dec2',0,0,16,16);r('#c9b98a',0,0,16,1);r('#c9b98a',0,0,1,16);r('#fffaf0',1,1,5,1);
   if(x%4===2&&y%2===1){r(GO,7,7,2,2);r(GO2,7,9,2,1);}else if(R(1)<.25)r('#d8cba3',3+((R(2)*8)|0),3+((R(3)*8)|0),3,1);}
  else{r((x+y)%2?'#1c2658':'#161f4c',0,0,16,16);r('#0a0f2c',0,0,16,1);r('#0a0f2c',0,0,1,16);r('#2e3d80',1,1,5,1);
   if((x+y*2)%4===1){r(GO2,7,7,2,2);r(GO,7,6,2,1);}else if(R(1)<.3){r('#3a4a96',2+((R(2)*10)|0),3+((R(3)*9)|0),3,1);}
   if(((fr+x*3+y)&3)===0)r(GO3,2+((R(5)*11)|0),2+((R(6)*11)|0),1,1);}};
 const flame=(cx,by,h,kk)=>{for(let i=0;i<h;i++){const t=i/h,w=Math.max(1,Math.round(5*(1-t*t))-(((i+kk)%3===2)?1:0));r('#ff7a1a',cx-(w>>1),by-i-1,w,1);if(t<.75){const w2=Math.max(1,w-2);r(GO,cx-(w2>>1),by-i-1,w2,1);}if(t<.4)r('#fff6c0',cx,by-i-1,1,1);}};
 switch(ch){
  case '.':floor();break;
  case ',':floor();r(GO2,1,1,14,1);r(GO2,1,14,14,1);r(GO2,1,1,1,14);r(GO2,14,1,1,14);break;
  case 'X':r(NV2,0,0,16,16);break;
  case 't':r('#e9dfc2',0,0,16,16);r('#fffaf0',0,0,16,2);r(GO,0,2,16,1);r('#cdbf95',0,3,16,10);r('#b8a878',0,13,16,3);r(GO2,0,13,16,1);for(let i=0;i<2;i++)r('#fffaf0',3+i*8,5,4,1);break;
  case 'g':floor();r('rgba(0,0,0,.2)',1,12,14,3);r('#17592f',1,3,14,11);r('#238045',2,3,12,6);for(let i=0;i<7;i++){const a=(R(10+i)*12)|0,b=(R(20+i)*8)|0;r('#2fa05a',2+a,3+b,2,1);}
   r(GO2,0,13,16,2);r(GO,0,13,16,1);
   [[3,5,CR3],[8,4,'#fff6c0'],[12,6,GO],[5,9,'#fff6c0'],[10,10,CR3]].forEach(([a,b,c],i)=>{r(c,a,b,2,2);if(((fr+i)&3)===0)r('#ffffff',a,b,1,1);});break;
  case 'k':floor();r('rgba(255,170,40,.20)',1,1,14,13);r('rgba(0,0,0,.28)',3,13,10,2);r('#6a4a14',5,13,6,2);r(GO2,7,9,2,4);r(GO,3,6,10,3);r(GO2,4,9,8,1);r(GO3,4,6,3,1);flame(8,6,7,k+(x&1));break;
  case 'w':{r(out?'#2f7fe0':'#1f5fc0',0,0,16,16);if(R(7)<.6)r(out?'#2569c8':'#184ea0',(R(8)*9)|0,(R(9)*12)|0,6,3);
   for(let q=0;q<3;q++){const sx=((((R(50+q)*16)|0)+fr*2+q*3)%16);r(q?'#e8f6ff':'#9fe0ff',sx,2+q*5+((fr+q)&1),Math.min(5,16-sx),1);}
   const rim='#cdbf95',rd='#fffaf0';if(at(0,-1)!=='w'){r(rim,0,0,16,2);r(rd,0,0,16,1);r(GO,0,2,16,1);}if(at(0,1)!=='w'&&at(0,1)!==' ')r(rim,0,14,16,2);if(at(-1,0)!=='w'&&at(-1,0)!==' ')r(rim,0,0,2,16);if(at(1,0)!=='w'&&at(1,0)!==' ')r(rim,14,0,2,16);break;}
  case 'D':if(out){floor();break;}floor();r('#0a0f2c',2,1,12,15);r(GO2,2,1,12,1);r(GO,2,1,1,15);r(GO,13,1,1,15);r(NV,3,2,10,14);r(GO,7,3,2,13);r(NV2,7,3,2,13);r(GO3,5,8,1,3);r(GO3,10,8,1,3);break;
  case 'W':r(NV2,0,0,16,16);r('#141c48',0,8,16,8);r('#1c2658',0,13,16,3);r(GO2,0,14,16,1);r(GO,0,15,16,1);r('#0a0f2c',(x%2?0:8),0,2,13);if(((fr+x*2)&3)===0)r(GO3,3+((R(4)*9)|0),9+((R(6)*4)|0),1,1);break;
  case 'M':case 'N':{r(CR2,0,0,16,16);for(let b=0;b<4;b++){r('#a30d28',b*4,0,1,13);r(CR,b*4+1,0,2,13);r('#6d0a1c',b*4+3,0,1,13);}r(GO,0,0,16,1);r(GO2,0,1,16,1);r(GO,0,13,16,1);r('#3a0510',0,14,16,2);
   if(ch==='N'){r(GO3,2,0,12,1);r(NV,3,1,10,12);r('#243a8a',3,1,3,12);r(NV2,10,1,3,12);r(GO,3,1,1,12);r(GO,12,1,1,12);r(GO,3,12,10,1);r(NV2,3,13,3,1);r(NV2,10,13,3,1);
    r(GO,5,5,6,1);r(GO,5,3,1,2);r(GO,8,2,1,3);r(GO,10,3,1,2);r(GO3,8,4,1,1);r(GO,6,6,4,1);r(GO3,7,8,2,2);r(GO3,6,9,4,1);r(GO3,7,10,2,1);if(k)r('#ffffff',8,3,1,1);}break;}
  case 'P':floor();r('rgba(0,0,0,.3)',3,13,11,2);r('#cdbf95',4,12,8,2);r(GO2,4,12,8,1);r(IV,5,3,6,9);r('#fffaf0',5,3,2,9);r('#cdbf95',9,3,2,9);r('#b8a878',10,3,1,9);r(GO,3,1,10,2);r(GO2,3,3,10,1);r(GO,4,13,8,1);break;
  case 'd':floor();r('rgba(0,0,0,.3)',0,13,16,3);r(GO2,0,3,16,13);r(GO,0,3,16,1);r(CR,1,4,14,9);r(CR3,1,4,14,1);r(CR2,1,12,14,1);r(GO,0,13,16,2);r(GO2,0,15,16,1);r(GO,7,7,2,3);r(GO,6,8,4,1);r(GO3,7,8,1,1);if(((fr+x)&3)===1)r('#ffffff',3,6,1,1);break;
  case 'r':floor();r(CR,1,0,14,16);r(CR3,2,0,2,16);r(CR2,12,0,2,16);r(GO,0,0,1,16);r(GO,15,0,1,16);r(GO2,1,0,1,16);r(GO2,14,0,1,16);if(y%2===0){r(GO,7,3,2,1);r(GO,6,4,4,1);r(GO3,7,4,2,1);r(GO,7,5,2,1);}else{r(GO2,5,9,1,1);r(GO2,10,9,1,1);}break;
  case '*':case '+':{floor();const on=ch==='+';r('rgba(0,0,0,.25)',1,2,14,14);r(on?GO2:NV2,1,1,14,14);r(on?GO:NV,2,2,12,12);r(on?GO3:'#0c1230',3,3,10,10);r(on?'#ffe48a':'#222c66',4,4,8,8);if(!on){r(GO2,4,4,8,1);r(GO2,4,11,8,1);r(GO2,4,4,1,8);r(GO2,11,4,1,8);}else if(((fr+x+y)&1)){r('#ffffff',3,3,1,1);r('#ffffff',12,12,1,1);}break;}
  case 'G':{floor();r('rgba(0,0,0,.3)',0,13,16,3);r(NV2,0,1,16,14);r(GO2,0,1,16,1);r(GO2,0,13,16,1);for(let i=0;i<4;i++){r(GO,i*4+1,2,2,11);r(GO3,i*4+1,2,1,11);r(GO2,i*4+2,2,1,11);}r(GO,0,6,16,2);r(GO2,0,8,16,1);if(x===6){r(NV2,6,5,4,5);r(GO,7,6,2,3);}break;}
  default:if(ch>='0'&&ch<='7'){const i=+ch;let on=false;try{on=(typeof GP!=='undefined'&&GP&&GP.hzB)?!!GP.hzB[i]:!!(S.meta&&S.meta.gyms&&S.meta.gyms[i]);}catch(e){}const col=(typeof GYMS!=='undefined'&&GYMS[i]&&GYMS[i].c)||'#ffd23f';
   floor();r('rgba(0,0,0,.3)',2,13,12,2);if(on)r('rgba(255,215,90,.20)',0,0,16,14);
   r(GO2,3,10,10,4);r(GO,3,10,10,1);r(NV,4,11,8,2);r(GO3,7,12,2,1);
   r(on?'rgba(190,225,255,.40)':'rgba(120,130,170,.28)',3,2,10,8);r(on?GO:'#8a86a0',3,2,10,1);r(on?GO:'#8a86a0',3,2,1,8);r(on?GO:'#8a86a0',12,2,1,8);
   if(on){r(col,6,4,4,4);r(col,5,5,6,2);r('#ffffff',6,4,1,1);r('rgba(0,0,0,.25)',9,6,1,2);if(((fr+i)&3)===0){r('#ffffff',4,3,1,1);r('#ffffff',11,8,1,1);}}
   else{r('#5a5a74',6,4,4,4);r('#44445c',7,5,2,2);}
  }else gpTile(ctx,map,x,y,scene,fr);
 }
}
const GP_CH={};
function gpChampSheet(fr){
 const k=fr&3;if(GP_CH[k])return GP_CH[k];
 const cv=document.createElement('canvas');cv.width=144;cv.height=80;const g=cv.getContext('2d');
 const OL='#1a1230',IV='#f6efdc',IV2='#e2d6b8',IV3='#bfae86',GO='#ffd23f',GO2='#c98a14',GO3='#fff2b0',CR='#c8102e',CR2='#8f0a22',CR3='#ef3b52',NV='#16224f',NV2='#0c1230';
 const P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};
 const disc=(cx,cy,Rr,c,top)=>{for(let y=-Rr;y<=(top?0:Rr);y++){const hw=Math.round(Math.sqrt(Rr*Rr-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 const SH=(x,y,w,h,al)=>P('rgba(30,15,45,'+al+')',x,y,w,h),HI=(x,y,w,h,al)=>P('rgba(255,250,230,'+al+')',x,y,w,h);
 // ── 땅에 닿는 그림자
 SH(2,77,140,3,.3);
 // ── 날개 건물: 뒤로 물러난 느낌(살짝 어두운 벽) + 붉은 기와 지붕 + 발코니 난간
 for(const ox of [0,100]){
  P(OL,ox,13,44,67);P(IV2,ox+1,25,42,55);
  for(let y=30;y<62;y+=6){P('#d4c6a2',ox+1,y,42,1);P(IV,ox+1,y+1,42,1);}               // 돌 쌓은 줄눈
  P(IV,ox+1,25,3,55);P(IV3,ox+39,25,4,55);SH(ox+1,25,42,1,0);
  for(let i=0;i<11;i++){const ins=Math.max(0,5-(i>>1)),x1=ox+1+ins,w=42-ins*2;P(i%3===2?CR2:CR,x1,14+i,w,1);
   HI(x1,14+i,Math.round(w*.4),1,.16);SH(x1+Math.round(w*.62),14+i,w-Math.round(w*.62),1,.28);
   for(let t=x1+((i*3)%5);t<x1+w;t+=5)P(CR2,t,14+i,1,1);}
  P(CR3,ox+4,15,36,1);P(GO3,ox+6,14,32,1);                                              // 용마루 빛
  P(GO,ox,25,44,2);P(GO2,ox,27,44,1);SH(ox+1,28,42,3,.38);SH(ox+1,31,42,2,.18);        // 처마 + 그림자
  for(const wx of [6,18,30]){
   P(OL,ox+wx-2,34,12,23);P(GO,ox+wx-1,35,10,21);P(GO,ox+wx,34,8,1);
   P(NV,ox+wx,37,8,18);P(GO,ox+wx,36,1,2);P(GO,ox+wx+7,36,1,2);P(NV,ox+wx+1,36,6,1);
   P('#3a5ad0',ox+wx+1,39,2,13);P(NV2,ox+wx+3,36,1,19);P('#5a7af0',ox+wx+5,40+((k+wx)&1),1,3);
   SH(ox+wx,37,8,2,.55);SH(ox+wx,37,1,18,.4);                                          // 오목하게 들어간 창
   P(GO3,ox+wx+3,34,2,2);                                                               // 홍예 쐐기돌
   P(IV3,ox+wx-2,56,12,2);P(IV,ox+wx-2,56,12,1);SH(ox+wx-2,58,12,2,.35);}              // 창턱 + 그림자
  for(const px of [14,26]){P(IV,ox+px,32,2,28);P('#fffaf0',ox+px,32,1,28);P(IV3,ox+px+1,32,1,28);}
  P(GO2,ox+1,61,42,1);P(IV,ox+1,62,42,1);for(let x=ox+3;x<ox+43;x+=5){P(IV,x,63,3,6);P('#fffaf0',x,63,1,6);P(IV3,x+2,63,1,6);}P(IV3,ox+1,69,42,1);P(IV,ox+1,70,42,1);SH(ox+1,71,42,1,.3);
  P(GO,ox,71,44,1);P(IV3,ox+1,72,42,5);
 }
 // ── 깃발
 for(const fx of [22,122]){P(GO2,fx,0,1,15);P(GO,fx-1,0,1,2);P(CR,fx+1,1,9+(k),6);P(CR2,fx+1,6,9+(k),1);P(GO,fx+3,3,3,1);}
 // ── 황금 돔 (뒤쪽, 빛 받는 면/그늘 면)
 for(let y=-17;y<=0;y++){const hw=Math.round(Math.sqrt(289-y*y));P(OL,72-hw-1,19+y,hw*2+3,1);}
 for(let y=-16;y<=0;y++){const hw=Math.round(Math.sqrt(256-y*y));P(GO,72-hw,19+y,hw*2+1,1);P(GO3,72-hw,19+y,Math.max(1,Math.round(hw*.22)),1);P('#e6b52a',72+Math.round(hw*.3),19+y,hw-Math.round(hw*.3)+1,1);P(GO2,72+Math.round(hw*.7),19+y,hw-Math.round(hw*.7)+1,1);}
 for(const dx of [-10,-5,0,5,10]){const h=Math.round(Math.sqrt(256-dx*dx));P(GO2,72+dx,19-h+1,1,h-1);}
 HI(64,6,5,1,.5);HI(62,8,1,3,.45);
 P(GO3,71,0,2,3);P(GO,70,2,4,1);P(OL,69,2,1,2);P(OL,74,2,1,2);if(k&1)P('#ffffff',72,1,1,1);
 // ── 북(드럼) + 아치창
 P(OL,53,18,38,13);P(IV,54,19,36,11);P(IV3,86,19,4,11);P('#fffaf0',54,19,2,11);P(GO,54,29,36,1);P(GO2,54,30,36,1);SH(54,19,36,1,.25);
 for(const wx of [58,66,77,85]){P(GO,wx-1,20,6,10);P(GO,wx,19,4,1);P(NV,wx,21,4,9);P('#3a5ad0',wx+1,22,1,6);SH(wx,21,4,2,.5);}
 // ── 앞으로 튀어나온 현관(포르티코): 삼각 박공 + 기둥 + 처마장식
 SH(36,31,5,41,.32);SH(103,31,5,41,.32);                                                 // 날개 벽에 드리운 그림자
 for(let i=0;i<10;i++){const hw=Math.round(i*31/9);P(OL,72-hw-1,22+i,hw*2+3,1);}
 for(let i=0;i<10;i++){const hw=Math.round(i*31/9);P(IV,72-hw,22+i,hw*2+1,1);HI(72-hw,22+i,Math.max(1,Math.round(hw*.4)),1,.3);P(IV3,72+Math.round(hw*.55),22+i,hw-Math.round(hw*.55)+1,1);P(GO,72-hw,22+i,2,1);P(GO,72+hw-1,22+i,2,1);}
 for(let i=3;i<9;i++){const hw=Math.round(i*31/9)-4;if(hw>0)P(IV2,72-hw,22+i,hw*2+1,1);}
 P(GO,70,26,5,1);P(GO,71,25,3,1);P(GO3,72,25,1,1);P(CR,72,28,1,2);
 P(OL,41,31,62,1);P(GO,42,31,60,1);P(IV,42,32,60,3);P(IV3,42,34,60,1);for(let x=43;x<102;x+=3)P(IV3,x,35,1,1);P(GO2,42,36,60,1);SH(42,37,60,2,.4);
 // 현관 안쪽(그늘진 벽) → 기둥이 더 도드라져 보여요
 P(OL,45,36,54,35);P('#8f7f62',46,37,52,34);P('#6f5f47',46,37,52,4);P('#7c6c52',46,41,52,1);for(let y=46;y<70;y+=6)P('#7c6c52',46,y,52,1);
 // 기둥 (홈 파인 몸통 + 주두 + 기단)
 for(const px of [46,56,82,92]){P(IV,px,38,6,30);P('#fffaf0',px,38,2,30);P('#e8dcc0',px+2,38,1,30);P('#d6c8a4',px+3,38,1,30);P(IV3,px+4,38,2,30);SH(px+6,38,2,30,.38);
  P(GO3,px-1,36,8,1);P(GO,px-1,37,8,1);P(GO2,px-1,38,8,1);P(OL,px-2,35,1,4);P(OL,px+7,35,1,4);P(IV,px-2,36,1,2);P(IV,px+7,36,1,2);
  P(GO2,px-1,67,8,1);P(GO,px-1,68,8,1);P(IV3,px-2,69,10,1);P(IV,px-2,70,10,1);}
 // 문장 (왕관)
 disc(72,44,9,OL);disc(72,44,8,GO);disc(72,44,6,NV);P(GO3,66,40,2,1);P(GO2,76,47,2,2);
 P(GO,68,47,9,2);P(GO,68,43,1,4);P(GO,72,42,1,5);P(GO,76,43,1,4);P(GO3,69,45,1,1);P(GO3,73,44,1,1);P(GO3,75,45,1,1);P(CR3,72,45,1,1);
 if(k&1){P('#ffffff',66,38,1,1);P('#ffffff',79,50,1,1);}else{P('#ffffff',79,39,1,1);P('#ffffff',65,50,1,1);}
 // 대문 (아치)
 P(OL,62,51,20,29);P(GO,63,52,18,28);P(GO2,63,52,18,1);P(NV2,64,53,16,27);P(NV,65,54,6,26);P(NV,73,54,6,26);P(GO,71,54,2,26);
 P(GO3,69,66,1,3);P(GO3,74,66,1,3);P('#243a8a',66,55,1,24);P('#243a8a',74,55,1,24);P(GO,64,53,16,1);SH(64,53,16,2,.5);
 // ── 계단(디딤면은 밝게, 챌면은 어둡게) + 레드 카펫
 P(OL,38,71,68,1);
 [[40,72,64],[44,74,56],[48,76,48],[52,78,40]].forEach(([sx,sy,sw])=>{P(IV,sx,sy,sw,1);HI(sx,sy,sw,1,.25);P(IV3,sx,sy+1,sw,1);SH(sx,sy+1,sw,1,.25);});
 P(CR,64,70,16,10);P(GO,64,70,1,10);P(GO,79,70,1,10);P(CR3,66,70,2,10);for(let y=71;y<80;y+=3)P(CR2,67,y,10,1);
 return GP_CH[k]=cv;}
function gpChampBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpChampSheet(fr),0,0,144,80,2*GP_T,0,288,160);}
function gpChampFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpChamp').forEach(e=>e.remove());if(!th.champion)return;
 const d=document.createElement('div');d.className='gpChamp';let h='<b></b>';
 for(let i=0;i<20;i++)h+='<i style="left:'+((i*5.3+((i*29)%11))%96)+'%;--dx:'+((i%2?1:-1)*(8+(i%5)*5))+'px;animation-delay:'+(-(i*.83)%6)+'s;animation-duration:'+(5+(i%4)*.9)+'s"></i>';
 d.innerHTML=h;GP.el.appendChild(d);}
// ===== 사천왕: 포켓몬 성 (1~4층, 층마다 사천왕 한 명) =====
const CASTLE_MAP=[
 "WWWWWWWWWWWWW",
 "MMNMMUUUMMNMM",
 "P....rrr....P",
 "k.....r.....k",
 ".P....r....P.",
 "A.....r.....A",
 ".P....r....P.",
 "k.....r.....k",
 ".P....r....P.",
 "......r......",
 "WWWWWWDWWWWWW"];
const CASTLE_MAP_ICE=[
 "WWWWWWWWWWWWW",
 "MMNMMUUUMMNMM",
 "P....rrr....P",
 "tc=c====c===t",
 "t=ccc=c;===ct",
 "t====c===c==t",
 "t==c===c====t",
 "tc;=;=cc===ct",
 "t===c===c=c=t",
 "t.....r.....t",
 "WWWWWWDWWWWWW"];
const CASTLE_MAP_EARTH=[
 "WWWWWWWWWWWWW",
 "MMNMMUUUMMNMM",
 "P....rrr....P",
 "tGGGGGGGGGGGt",
 "t..*.....*..t",
 "tAA.A....AA.t",
 "t..........*t",
 "t.AA........t",
 "t.A.......A.t",
 "t.....r.....t",
 "WWWWWWDWWWWWW"];
const CASTLE_MAP_SHADE=[
 "WWWWWWWWWWWWW",
 "MMNMMUUUMMNMM",
 "P....rrr....P",
 "tGGGGGGGGGGGt",
 "t...A.m.A...t",
 "t.A...mA..A.t",
 "t.....m.A..*t",
 "t*A.A.m.AA..t",
 "tAA...m...A.t",
 "t.....r.....t",
 "WWWWWWDWWWWWW"];
const CASTLE_MAP_DRAGON=[
 "WWWWWWWWWWWWW",
 "MMNMMUUUMMNMM",
 "P....rrr....P",
 "tGGGGGGGGGGGt",
 "t....A.AY.A.t",
 "t...........t",
 "tS...T......t",
 "t...........t",
 "t..T..AAA...t",
 "t.....r.....t",
 "WWWWWWDWWWWWW"];
const CASTLE_MAP_MASTER=[
 "WWWWWWWWWWWWW",
 "MNMMNMMMNMMNM",
 "P...rrrrr...P",
 "kGGGGGGGGGGGk",
 ".P..rrrrr..P.",
 "A...@@@@@...A",
 ".P..@@@@@..P.",
 "k...@@@@@...k",
 ".P..rrrrr..P.",
 "....rrrrr....",
 "WWWWWWDWWWWWW"]; // 마스터의 방: 바닥의 문장 퍼즐
const CASTLE_PAL=[
 {a:'#7fd6ff',a2:'#2f8fd0',fa:'#262c4a',fb:'#20263f',wl:'#2d3558',wd:'#1a2040',f1:'#4fd0ff',f2:'#d6f6ff',tag:'ice'},
 {a:'#f0a85a',a2:'#a85e24',fa:'#3a2d28',fb:'#32261f',wl:'#4a3a30',wd:'#2a1f18',f1:'#ff7a1a',f2:'#ffe08a',tag:'rock'},
 {a:'#b79bff',a2:'#6a3ec0',fa:'#241a3a',fb:'#1d1430',wl:'#33264f',wd:'#150e26',f1:'#b64cff',f2:'#f0d0ff',tag:'ghost'},
 {a:'#9fb4ff',a2:'#4a58c8',fa:'#1c2244',fb:'#161b38',wl:'#2a3470',wd:'#101535',f1:'#5a7aff',f2:'#dde4ff',tag:'dragon'},
 {a:'#ffd23f',a2:'#c8102e',fa:'#2a1620',fb:'#221018',wl:'#4a2030',wd:'#180810',f1:'#ffb02e',f2:'#fff2b0',tag:'master'}];
const CASTLE_FLOORS=[
 {title:'포켓몬 성 1층 · 얼음의 방',sub:'첫 번째 사천왕 설화가 차가운 숨을 내쉬며 기다려요',start:[6,9],front:[6,3],map:CASTLE_MAP_ICE,puz9:1,
  swimIn:[],monsIn:[[131,1,7],[87,11,7],[473,4,8],[365,8,8]],
  leader:{x:6,y:2,partner:130,px:7,py:3,look:{hair:'#bfeaff',skin:'#ffe6d8',top:'#e8f6ff',pants:'#2f6fb0',shoe:'#7fd6ff',cap:'#7fd6ff',brim:'#e8f6ff',long:1,band:'#ffffff'}},
  talk:{first:['…차가운 바람이 불어오는군. 잘 왔다, 도전자여. ❄️','나는 사천왕의 첫 번째, {n}! 포켓몬 성의 문턱은 내가 지킨다.','물과 얼음의 파도를 넘어 봐라. 덱과 트레이너 스킬은 단단히 챙겼나?'],
   win:['훌륭하다… 얼음처럼 차가운 내 마음도 흔들렸다. ❄️','넌 2층으로 갈 자격이 있다. 뒤의 철창이 열렸으니 계단을 올라가라.'],
   again:['또 왔구나. 넌 2층으로 갈 자격이 있다. ❄️','계단은 열려 있다. 다시 겨루고 싶다면 언제든 환영이다.'],
   lose:['아직 얼음 한 겹도 깨지 못했구나… 덱을 가다듬고 다시 와라. ❄️']}},
 {title:'포켓몬 성 2층 · 대지의 방',sub:'두 번째 사천왕 태산이 주먹을 불끈 쥐고 기다려요',start:[6,9],front:[6,3],map:CASTLE_MAP_EARTH,puz10:{plates:[[3,4],[11,6],[9,4]],boulders:[[4,7],[6,5],[8,6]],gy:3},
  swimIn:[],monsIn:[[68,2,5],[95,10,5],[76,2,8],[534,10,8]],
  leader:{x:6,y:2,partner:448,px:7,py:3,look:{hair:'#3a2418',skin:'#f0c09a',top:'#c8782a',pants:'#4a3426',shoe:'#7a5a3a',cap:'#c8782a',brim:'#7a5a3a',long:0,band:'#ffd9a0'}},
  talk:{first:['크하하! 여기까지 올라오다니 제법이군! 👊','나는 사천왕의 두 번째, {n}! 내 주먹과 대지의 힘을 받아 봐라!','격투와 땅, 바위의 묵직한 한 방을 버틸 수 있겠나?'],
   win:['으하하! 좋은 주먹이다! 내 몸이 다 울렸다! 👊','넌 3층으로 갈 자격이 있다. 철창이 열렸으니 계단을 올라가라!'],
   again:['또 왔구나! 넌 3층으로 갈 자격이 있다. 👊','다시 한판 붙고 싶으면 말해라. 몸은 항상 달아올라 있다!'],
   lose:['크하하, 아직 한참 멀었다! 덱을 단단히 고쳐서 다시 와라! 👊']}},
 {title:'포켓몬 성 3층 · 그림자의 방',sub:'세 번째 사천왕 월영이 어둠 속에서 조용히 기다려요',start:[6,9],front:[6,3],map:CASTLE_MAP_SHADE,puz11:{plates:[[1,7],[11,6]],gy:3},
  swimIn:[],monsIn:[[93,2,5],[197,10,5],[169,2,8],[354,10,8]],
  leader:{x:6,y:2,partner:94,px:7,py:3,look:{hair:'#7a5ae0',skin:'#e8d8f0',top:'#3a2a6a',pants:'#1a1230',shoe:'#b79bff',cap:'#2a1f50',brim:'#b79bff',long:1,band:'#b79bff'}},
  talk:{first:['…후후. 조용히 따라 들어왔구나. 👻','나는 사천왕의 세 번째, {n}. 어둠 속에서는 모든 것이 거짓이 되지…','유령과 악, 독의 그림자를 헤치고 나를 찾아낼 수 있을까?'],
   win:['…놀랍군. 그림자 속에서도 길을 잃지 않다니. 👻','넌 4층으로 갈 자격이 있다. 철창은 이미 사라졌다. 올라가라…'],
   again:['…또 왔구나. 넌 4층으로 갈 자격이 있다. 👻','그림자와 다시 놀고 싶다면, 말만 해라…'],
   lose:['…후후, 그림자도 밟지 못했구나. 덱을 다듬고 다시 오라. 👻']}},
 {title:'포켓몬 성 4층 · 용의 방',sub:'마지막 사천왕 창룡이 위풍당당하게 기다려요',start:[6,9],front:[6,3],map:CASTLE_MAP_DRAGON,puz12:{em:[1,6],mir:[[4,7],[3,5],[10,6],[6,5],[10,7],[6,7]],init:[0,0,0,0,0,0],sol:[0,0,1,1,0,1],gy:3},
  swimIn:[],monsIn:[[148,2,5],[212,10,5],[376,2,8],[230,10,8]],
  leader:{x:6,y:2,partner:373,px:7,py:3,look:{hair:'#a99bff',skin:'#ffdcc0',top:'#33357a',pants:'#1f2147',shoe:'#ffd23f',cap:'#5a45c8',brim:'#ffd23f',long:1,band:'#ffd23f'}},
  talk:{first:['여기까지 오다니, 정말 대단하구나. 🐉','나는 사천왕의 마지막, {n}! 용의 기세와 강철의 갑옷을 보여 주마!','이 방 위에는 포켓몬 마스터의 방이 있다. 전력으로 와라!'],
   win:['…훌륭하다! 용도 고개를 숙일 만한 실력이다. 🐉','넌 마스터의 방으로 갈 자격이 있다. 철창이 열렸으니 계단을 올라가라!'],
   again:['또 왔구나! 넌 마스터의 방으로 갈 자격이 있다. 🐉','용의 기세는 한 번 졌다고 꺾이지 않는다. 다시 겨뤄 볼까?'],
   lose:['아직 용의 비늘 하나 꿰뚫지 못했구나! 덱을 단단히 하고 다시 와라! 🐉']}},
 {title:'포켓몬 성 5층 · 마스터',sub:'모든 트레이너의 정점, 포켓몬 마스터 한울이 왕좌 앞에서 기다려요',start:[6,9],front:[6,3],map:CASTLE_MAP_MASTER,puz13:{x0:4,y0:5,w:5,h:3,init:15273,gy:3},
  swimIn:[],monsIn:[[384,2,5],[249,10,5],[483,2,8],[487,10,8]],
  leader:{x:6,y:2,partner:150,px:7,py:2,look:{hair:'#dad9e0',skin:'#ffe2cc',top:'#181428',pants:'#181428',shoe:'#f0b820',cap:'#dad9e0',brim:'#dad9e0',long:1,band:'#d83a58'}},
  talk:{first:['…드디어 여기까지 왔구나. 👑','나는 이 성의 주인, {n}. 사천왕을 모두 이긴 트레이너만이 이 문을 넘는다.','모든 타입, 최강의 덱. 네 모든 실력과 트레이너 스킬을 꺼내 봐라!'],
   win:['…완벽한 승부였다. 이 자리의 주인은 이제 너다. 👑','포켓몬 마스터, 그 이름을 받아라!'],
   again:['또 왔구나, 챔피언. 👑','왕좌는 네 것이지만, 승부라면 언제든 받아 주겠다.'],
   lose:['아직 왕좌는 멀다. 덱을 더 단단히 하고 다시 와라! 👑']}}
];
GP_THEMES[9]={key:'castle',cls:'castle',castle:1,noSign:1,emoji:'🏰',
  out:{title:'포켓몬 성 입구',sub:'사천왕이 기다리는 성 앞이에요. 덱과 트레이너 스킬을 준비해요',start:[6,9],
   map:[
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "XXXXXXDXXXXXX",
    "tg,...r...,gt",
    "tww,..r..,wwt",
    "ttttttttttttt"]},
  get in(){return CF()[(GP&&GP.fl)||0];},
  get leader(){return CF()[(GP&&GP.fl)||0].leader;},
  get talk(){return CF()[(GP&&GP.fl)||0].talk;},
  get swimIn(){return CF()[(GP&&GP.fl)||0].swimIn;},
  get monsIn(){return CF()[(GP&&GP.fl)||0].monsIn;},
  objs:[
   {id:'deck',x:4,y:8,ic:'🃏',label:'덱 짜기',col:'#cfd3f2'},
   {id:'skill',x:8,y:8,ic:'🛡️',label:'트레이너 스킬',col:'#b9a6ff'}],
  swimOut:[[130,1,9],[131,11,9]],
  monsOut:[[94,3,8],[448,9,8]]
};
/*HELL_BEGIN*/
const HELL_FLOORS=(function(){const F=[{"title": "마스터 성 1층 · 설화의 빙판", "sub": "설화의 거대한 빙판 — 미끄러지는 길을 계산해요", "cols": 17, "rows": 15, "start": [8, 13], "front": [8, 3], "down": [7, 3], "map": ["WWWWWWWWWWWWWWWWW", "MMNMMMMUUUMMMMNMM", "PkPkPkPkrkPkPkPkP", "t===c=======c===t", "t;c====c=;=c==c=t", "t==;=c=====c====t", "t==;;===c===;=;=t", "t=c=;=c=======c=t", "tc===c====c==c==t", "tc=c===;=c==c==ct", "t=cc=c=c===cc===t", "t=====cc==c==cc=t", "t;==c===cc==c===t", "t.......r.......t", "WWWWWWWWDWWWWWWWW"], "hint": ["바닥이 끝없는 빙판이다…!\n수정과 눈꽃이 새겨진 칸이 아주 드물다. 어디서 멈출지 미리 계산하지 않으면 길을 잃는다.\n위쪽 마스터 설화에게 닿을 때까지 미끄러져 보자!\n(막히면 위쪽 🔄 버튼으로 입구에서 다시 시작할 수 있어요)"], "puz9": 1, "swimIn": [], "monsIn": [], "talk": {"first": ["…또 왔구나. 그때보다 더 차갑게 얼려 주마. ❄️", "나는 마스터 사천왕의 첫 번째, {n}! 이 빙판을 넘어온 자는 드물다.", "덱과 트레이너 스킬은 전부 챙겼겠지? 이번엔 봐주지 않는다!"], "win": ["…이럴 수가. 이 빙판을 건너고도 내 얼음을 깨다니. ❄️", "2층으로 가라. 철창은 이미 열렸다."], "again": ["또 왔구나. 2층으로 가는 계단은 열려 있다. ❄️", "다시 겨루고 싶다면 언제든 받아 주마."], "lose": ["아직 얼음 한 겹도 깨지 못했다. 덱을 더 단단히 하고 와라. ❄️"]}, "_px": 9, "_py": 3, "_sub": "마스터 설화가 얼음 위에서 기다려요"}, {"title": "마스터 성 2층 · 태산의 석실", "sub": "석상이 가로막은 석실 — 바위 네 개를 순서대로 밀어요", "cols": 17, "rows": 15, "start": [8, 13], "front": [8, 3], "down": [7, 3], "map": ["WWWWWWWWWWWWWWWWW", "MMNMMMMUUUMMMMNMM", "P......rrr......P", "kGGGGGGGGGGGGGGGk", "t...AA.......*..t", "t...............t", "tA..AA.A.......At", "t........AA.....t", "t..........A..A.t", "tA*.*..A......A.t", "tA.A...AA....A..t", "t*............AAt", "t.A..A....A...A.t", "t.......r.......t", "WWWWWWWWDWWWWWWWW"], "hint": ["바닥에 빛나는 발판이 네 개, 바위도 네 개다!\n석상이 길목을 막고 있어서, 바위를 아무 데나 밀면 구석에 박혀 영영 움직이지 못한다.\n밀 순서와 길을 먼저 머릿속에 그려 보자.\n(막히면 위쪽 🔄 버튼으로 처음부터 다시 할 수 있어요)"], "puz10": {"plates": [[1, 11], [2, 9], [13, 4], [4, 9]], "boulders": [[4, 8], [2, 6], [11, 6], [5, 9]], "gy": 3}, "swimIn": [], "monsIn": [], "talk": {"first": ["크하하! 석실을 풀고 올라오다니, 머리도 쓸 줄 아는군! 👊", "나는 마스터 사천왕의 두 번째, {n}! 이번엔 주먹이 몇 배로 무겁다!", "한 방도 못 버티면 돌아가라!"], "win": ["으하하! 몸이 울렸다! 이번엔 내가 졌다! 👊", "3층으로 올라가라. 철창이 열렸다!"], "again": ["또 왔구나! 3층으로 가는 길은 열려 있다. 👊", "한 판 더 붙고 싶으면 말해라!"], "lose": ["크하하, 아직 한참 멀었다! 덱을 단단히 고쳐 오라! 👊"]}, "_px": 9, "_py": 3, "_sub": "마스터 태산이 석실 끝에서 기다려요"}, {"title": "마스터 성 3층 · 월영의 거울방", "sub": "그림자의 길이 막히는 순간을 이용해요", "cols": 17, "rows": 15, "start": [8, 13], "front": [8, 3], "down": [7, 3], "map": ["WWWWWWWWWWWWWWWWW", "MMNMMMMUUUMMMMNMM", "P......rrr......P", "kGGGGGGGGGGGGGGGk", "t......Am...AA..t", "t.......mA.AA.AAt", "t......Am..AA.A.t", "t.......mAAA.A.At", "t..A....m..AAA.At", "t...*...mAA.A...t", "t.....A.m....AA.t", "t.*AAA..m..AAAAAt", "t..A....m...A.A.t", "t.......r.......t", "WWWWWWWWDWWWWWWWW"], "hint": ["…그림자가 너를 따라 움직인다. 이번에는 석상이 그림자의 길을 막는다.\n네가 걸으면 그림자는 좌우가 반대로 움직이고, 가운데 유리벽은 둘 다 넘을 수 없다.\n한쪽이 막힌 순간을 이용해 두 발판에 너와 그림자를 따로 올려야 한다…\n(막히면 위쪽 🔄 버튼으로 처음부터 다시 할 수 있어요)"], "puz11": {"plates": [[2, 11], [4, 9]], "gy": 3, "endS": [4, 9]}, "swimIn": [], "monsIn": [], "talk": {"first": ["…후후. 그림자의 길을 읽어 냈구나. 👻", "나는 마스터 사천왕의 세 번째, {n}. 이번에는 내 그림자까지 상대해야 한다.", "유령과 악, 독… 이번엔 도망칠 곳이 없다."], "win": ["…놀랍다. 그림자가 따라가지 못했다니. 👻", "4층으로 올라가라. 철창은 사라졌다…"], "again": ["…또 왔구나. 4층으로 가는 길은 열려 있다. 👻", "그림자와 다시 놀고 싶다면, 말만 해라…"], "lose": ["…후후, 그림자도 밟지 못했구나. 덱을 다듬고 다시 오라. 👻"]}, "_px": 9, "_py": 3, "_sub": "마스터 월영이 거울 너머에서 기다려요"}, {"title": "마스터 성 4층 · 용의 빛 회랑", "sub": "갈라지는 빛줄기로 수정 다섯 개를 모두 밝혀요", "cols": 17, "rows": 15, "start": [8, 13], "front": [8, 3], "down": [7, 3], "map": ["WWWWWWWWWWWWWWWWW", "MMNMMMMUUUMMMMNMM", "P......rrr......P", "kGGGGGGGGGGGGGGGk", "t.A.A.A....T.YT.t", "t.A.A...A.......t", "t..A.A......A...t", "t......T........t", "tS.......T...Y..t", "t......T....A...t", "t.............AAt", "t...............t", "t...............t", "t.......r.......t", "WWWWWWWWDWWWWWWWW"], "hint": ["용의 입에서 푸른 빛줄기가 뿜어져 나온다!\n거울이 여덟 개, 수정이 다섯 개다. 빛은 분열 석상에서 둘로 갈라지기도 한다.\n거울을 잘못 돌리면 다른 수정이 꺼질 수 있다. 빛의 길을 거꾸로 짚어 보자.\n(막히면 위쪽 🔄 버튼으로 거울을 처음으로 되돌려요)"], "puz12": {"em": [1, 8], "mir": [[9, 9], [11, 9], [15, 12], [13, 11], [9, 4], [7, 4], [11, 12], [15, 11]], "init": [0, 0, 0, 0, 0, 0, 0, 0], "sol": [1, 1, 0, 1, 1, 0, 1, 1], "gy": 3}, "swimIn": [], "monsIn": [], "talk": {"first": ["빛의 길을 모두 밝혀 내다니, 정말 대단하구나. 🐉", "나는 마스터 사천왕의 마지막, {n}! 용의 기세는 전보다 몇 배다!", "이 위가 마스터의 대전당이다. 전력으로 와라!"], "win": ["…훌륭하다! 용도 고개를 숙일 실력이다. 🐉", "마스터의 대전당으로 가라. 철창이 열렸다!"], "again": ["또 왔구나! 대전당으로 가는 길은 열려 있다. 🐉", "용의 기세는 한 번 졌다고 꺾이지 않는다. 다시 겨뤄 볼까?"], "lose": ["아직 용의 비늘 하나 꿰뚫지 못했구나! 덱을 단단히 하고 와라! 🐉"]}, "_px": 9, "_py": 3, "_sub": "마지막 마스터 창룡이 빛의 끝에서 기다려요"}, {"title": "마스터 성 5층 · 마스터의 대전당", "sub": "스물여덟 개의 문장을 걸음으로 밝혀요", "cols": 17, "rows": 15, "start": [8, 13], "front": [8, 3], "down": [7, 3], "map": ["WWWWWWWWWWWWWWWWW", "MNMMMNMMMMMNMMMNM", "P....rrrrrrr....P", "kGGGGGGGGGGGGGGGk", "tA.............At", "t...............t", "t..A.@@@@@@@....t", "t....@@@@@@@....t", "t..A.@@@@@@@.A..t", "t....@@@@@@@....t", "t............A..t", "t...............t", "tA.............At", "t.......r.......t", "WWWWWWWWDWWWWWWWW"], "hint": ["…마스터의 문장이다. 이번에는 28개나 된다.\n바닥의 문장을 모두 금빛으로 밝혀야 한다. 밟은 문장과 위·아래·양옆 문장이 함께 켜지고 꺼진다.\n문장 위를 걷는 동안 한 칸 한 칸이 모두 '밟은 것'이다. 걸음을 낭비하지 마라.\n(꼬이면 위쪽 🔄 버튼으로 처음 자리에서 다시 시작)"], "puz13": {"x0": 5, "y0": 6, "w": 7, "h": 4, "init": 3658240, "gy": 3}, "swimIn": [], "monsIn": [], "talk": {"first": ["…스물여덟 개의 문장을 모두 밝혔구나. 👑", "나는 이 성의 주인, {n}. 전설 리그까지 정복한 트레이너는 네가 처음이다.", "모든 타입, 최강의 덱, 만렙 스킬. 네 모든 것을 걸고 와라!"], "win": ["…완벽한 승부였다. 마스터 중의 마스터는 이제 너다. 👑", "이 성의 모든 왕좌가 네 것이다!"], "again": ["또 왔구나, 마스터. 👑", "왕좌는 네 것이지만, 승부라면 언제든 받아 주겠다."], "lose": ["아직 왕좌는 멀다. 덱을 더 단단히 하고 다시 와라! 👑"]}, "_px": 9, "_py": 2, "_sub": "정점의 포켓몬 마스터 한울이 대전당에서 기다려요"}];
 return F.map((f,k)=>{const b=CASTLE_FLOORS[k],L=b.leader;const o=Object.assign({},f);o.sub=f._sub;delete o._sub;delete o._px;delete o._py;o.leader=Object.assign({},L,{x:8,y:2,px:f._px,py:f._py});return o;});})();
const HELL_OUT=Object.assign({},GP_THEMES[9].out,{title:'마스터 성 입구',sub:'전설 리그를 정복한 자만 오를 수 있는 마스터의 성이에요. 덱과 트레이너 스킬을 점검해요'});
const CASTLE_OUT=GP_THEMES[9].out;
Object.defineProperty(GP_THEMES[9],'out',{get(){return (GP&&GP.hell)?HELL_OUT:CASTLE_OUT;},configurable:true});
/*HELL_END*/
const CF=()=>(GP&&GP.hell)?HELL_FLOORS:CASTLE_FLOORS;
const gpHB=()=>(GP&&GP.hell)?14:0;
const gpKingName=hi=>HARD[gpHB()+hi].ldr.replace(/^사천왕\s*/,'');
const gpKingLocked=hi=>!(S.meta.hard&&S.meta.hard[gpHB()+hi]);
function gpIceStep(x,y){
 const sc=GP.sc;if(!sc||!sc.puz9)return;
 if(GP.iceOff||!GP.p){GP.icelock=-1;return;}
 if(sc.map[y][x]==='='){GP.icelock=GP.p.dir;GP.path.length=0;GP.ptalk=null;}else GP.icelock=-1;
}
function gpIceReset(){const again=!!GP.iceOff;GP.iceForce=true;gpFade(()=>{GP.x=GP.sc.start[0];GP.y=GP.sc.start[1];GP.dir='up';GP.icelock=-1;gpBuild();gpToast(again?'얼음이 다시 얼어붙었어요! 퍼즐 시작':'얼음 입구로 돌아왔어요');});}
function gpIceSetup(sc){
 GP.icelock=-1;const beaten=!gpKingLocked(0);GP.iceOff=!GP.iceForce&&!!(beaten||GP.y!==GP.sc.start[1]||GP.x!==GP.sc.start[0]);
 let rb=document.getElementById('gpRst');
 const hd=GP.box.querySelector('.gpHead');
 if(!rb){rb=document.createElement('button');rb.type='button';rb.tabIndex=-1;rb.id='gpRst';rb.className='gpChip gpChipB';hd.insertBefore(rb,document.getElementById('gpX'));}
 rb.textContent=GP.iceOff?'🧊 퍼즐 다시':'🔄 처음으로';rb.onclick=()=>{if(GP&&GP.open&&!GP.busy){sfx('tap');gpIceReset();}};
 if(!GP.iceOff&&!GP.iceHint){GP.iceHint=1;setTimeout(()=>{if(GP&&GP.open&&GP.gi===9&&!GP.fl&&!GP.D.on)gpSay(sc.hint||['바닥이 온통 얼음이다…!\n한 번 미끄러지면 얼음 수정이나 벽, 포켓몬에 부딪힐 때까지 멈추지 않아.\n눈꽃이 새겨진 칸에서는 멈출 수 있어! 위쪽 길을 찾아 사천왕에게 가자.\n(막히면 위쪽 🔄 버튼으로 입구에서 다시 시작할 수 있어요)']);},900);}
}
function gpSokRows(){const sc=GP.sc,Q=GP.puz10,P=sc.puz10;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 const set=(x,y,ch)=>{sc.map[y]=sc.map[y].slice(0,x)+ch+sc.map[y].slice(x+1);};
 P.plates.forEach(([x,y])=>set(x,y,Q.b.some(o=>o.x===x&&o.y===y)?'+':'*'));
 if(Q.open)for(let xx=1;xx<=GP_C-2;xx++)set(xx,P.gy,'.');}
function gpSokSetup(sc){
 if(!sc.map0)sc.map0=sc.map.slice();const P=sc.puz10;
 const beaten=!gpKingLocked(1);const solved=!GP.sokForce&&!!(beaten||GP.y!==GP.sc.start[1]||GP.x!==GP.sc.start[0]);
 if(solved)GP.puz10={b:P.plates.map(a=>({x:a[0],y:a[1]})),open:true,solved:true};
 else if(!GP.puz10||GP.puz10.solved)GP.puz10={b:P.boulders.map(a=>({x:a[0],y:a[1]})),open:false};
 const Q=GP.puz10;Q.b.forEach(b=>{b.el=GP.mkEnt('gpBoulder','',b.x,b.y);b.el.style.backgroundImage='url('+gpBoulderURL()+')';GP.solid[b.x+','+b.y]=1;});
 gpSokRows();
 let rb=document.getElementById('gpRst');const hd=GP.box.querySelector('.gpHead');
 if(!rb){rb=document.createElement('button');rb.type='button';rb.tabIndex=-1;rb.id='gpRst';rb.className='gpChip gpChipB';hd.insertBefore(rb,document.getElementById('gpX'));}
 rb.textContent=Q.solved?'🪨 퍼즐 다시':'🔄 처음으로';rb.onclick=()=>{if(GP&&GP.open&&!GP.busy){sfx('tap');gpSokReset();}};
 if(!Q.solved&&!GP.sokHint){GP.sokHint=1;setTimeout(()=>{if(GP&&GP.open&&GP.gi===9&&GP.fl===1&&!GP.D.on)gpSay(sc.hint||['바닥에 빛나는 발판이 세 개 보인다!\n바위를 밀어서 발판 위에 모두 올려 놓으면 위쪽 철창이 열릴 것 같다.\n바위는 밀기만 할 수 있고, 모서리에 끼면 못 움직여. 조심해서 밀어라!\n(막히면 위쪽 🔄 버튼으로 처음부터 다시 할 수 있어요)']);},900);}
}
function gpSokReset(){const again=!!(GP.puz10&&GP.puz10.solved);GP.sokForce=true;GP.puz10=null;gpFade(()=>{GP.x=GP.sc.start[0];GP.y=GP.sc.start[1];GP.dir='up';gpBuild();gpToast(again?'바위가 제자리로! 퍼즐 시작':'바위가 처음 자리로 돌아왔어요');});}
function gpSokPush(d,nx,ny){
 const Q=GP.puz10;if(!Q||Q.solved&&0)return false;const b=Q.b.find(o=>o.x===nx&&o.y===ny);if(!b)return false;
 const tx=nx+GP_DX[d],ty=ny+GP_DY[d],m=GP.sc.map;let ok=false;
 if(tx>=0&&tx<GP_C&&ty>=0&&ty<=GP_R-3){const ch=m[ty][tx];ok=(ch==='.'||ch==='*'||ch==='+')&&!GP.solid[tx+','+ty]&&!GP.act[tx+','+ty]&&!(GP.p&&GP.p.x===tx&&GP.p.y===ty);}
 if(!ok){if(GP.just){GP.just=false;gpToast('꿈쩍도 안 해요!');}return true;}
 delete GP.solid[nx+','+ny];b.x=tx;b.y=ty;gpPlace(b.el,tx,ty);GP.solid[tx+','+ty]=1;
 const P=GP.sc.puz10,was=Q.open;const n=P.plates.filter(([x,y])=>Q.b.some(o=>o.x===x&&o.y===y)).length;
 if(n===P.plates.length)Q.open=true;
 gpSokRows();gpDrawMap();
 if(Q.open&&!was){try{sfx('rare');}catch(e){}gpToast('쿵! 발판이 모두 켜졌어요! 철창이 열렸어요');}
 else{try{sfx('tap');}catch(e){}if(n>0)gpToast('발판 '+n+'/'+P.plates.length+' 켜짐');}
 return false;}
function gpShadeURL(){if(GP_SHR&&GP_SHR.shade)return GP_SHR.shade;const cv=document.createElement('canvas');cv.width=16;cv.height=16;const g=cv.getContext('2d');
 const P=(cl,x,y,w,h)=>{g.fillStyle=cl;g.fillRect(x,y,w||1,h||1);};
 P('rgba(0,0,0,.25)',3,14,10,2);P('#120a2a',4,2,8,1);P('#120a2a',3,3,1,8);P('#120a2a',12,3,1,8);
 P('#2a1a5a',4,3,8,8);P('#4a2e96',4,3,3,8);P('#6a4ac0',4,3,1,6);
 P('#120a2a',3,11,1,2);P('#2a1a5a',4,11,2,3);P('#120a2a',6,13,1,1);P('#2a1a5a',7,11,2,2);P('#2a1a5a',10,11,2,3);P('#120a2a',9,12,1,2);P('#120a2a',12,11,1,2);
 P('#f0e0ff',5,5,2,2);P('#f0e0ff',9,5,2,2);P('#ff5ad8',6,6,1,1);P('#ff5ad8',10,6,1,1);P('#120a2a',7,9,2,1);
 return (GP_SHR.shade=g.canvas.toDataURL());}
function gpShadeRows(){const sc=GP.sc,Q=GP.shade,P=sc.puz11;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 const set=(x,y,ch)=>{sc.map[y]=sc.map[y].slice(0,x)+ch+sc.map[y].slice(x+1);};
 const occ=([x,y])=>(GP.p&&GP.p.x===x&&GP.p.y===y&&!GP.p.moving)||(Q.sx===x&&Q.sy===y);
 P.plates.forEach(c=>set(c[0],c[1],(Q.solved||occ(c))?'+':'*'));
 if(Q.open)for(let xx=1;xx<=GP_C-2;xx++)set(xx,P.gy,'.');}
function gpShadeSetup(sc){
 if(!sc.map0)sc.map0=sc.map.slice();const P=sc.puz11;
 const beaten=!gpKingLocked(2);const solved=!GP.shForce&&!!(beaten||GP.y!==GP.sc.start[1]||GP.x!==GP.sc.start[0]);
 if(solved)GP.shade={sx:(P.endS||[11,6])[0],sy:(P.endS||[11,6])[1],open:true,solved:true};
 else if(!GP.shade||GP.shade.solved)GP.shade={sx:sc.start[0],sy:sc.start[1],open:false};
 const Q=GP.shade;
 const e=GP.mkEnt('gpShade','',Q.sx,Q.sy);e.style.backgroundImage='url('+gpShadeURL()+')';e.style.transition='left '+GP_MS+'ms linear,top '+GP_MS+'ms linear';GP.shEl=e;
 gpShadeRows();
 let rb=document.getElementById('gpRst');const hd=GP.box.querySelector('.gpHead');
 if(!rb){rb=document.createElement('button');rb.type='button';rb.tabIndex=-1;rb.id='gpRst';rb.className='gpChip gpChipB';hd.insertBefore(rb,document.getElementById('gpX'));}
 rb.textContent=Q.solved?'👤 퍼즐 다시':'🔄 처음으로';rb.onclick=()=>{if(GP&&GP.open&&!GP.busy){sfx('tap');gpShadeReset();}};
 if(!Q.solved&&!GP.shHint){GP.shHint=1;setTimeout(()=>{if(GP&&GP.open&&GP.gi===9&&GP.fl===2&&!GP.D.on)gpSay(sc.hint||['…그림자가 너를 따라 움직인다.\n네가 걸으면 그림자는 거울처럼 좌우가 반대로 움직여. 가운데 유리벽은 둘 다 넘을 수 없다.\n두 개의 빛나는 발판을 너와 그림자가 동시에 밟아야 철창이 열린다…\n(막히면 위쪽 🔄 버튼으로 처음부터 다시 할 수 있어요)']);},900);}
}
function gpShadeReset(){const again=!!(GP.shade&&GP.shade.solved);GP.shForce=true;GP.shade=null;gpFade(()=>{GP.x=GP.sc.start[0];GP.y=GP.sc.start[1];GP.dir='up';gpBuild();gpToast(again?'그림자가 돌아왔어요! 퍼즐 시작':'그림자와 함께 처음 자리로 돌아왔어요');});}
function gpShadeGo(d){
 const Q=GP.shade;if(!Q||Q.solved||Q.open)return;
 const nx=Q.sx-GP_DX[d],ny=Q.sy+GP_DY[d];
 if(gpWalkable(nx,ny)&&!GP.act[nx+','+ny]){Q.sx=nx;Q.sy=ny;gpPlace(GP.shEl,nx,ny);}
}
function gpShadeStep(x,y){
 const Q=GP.shade,P=GP.sc.puz11;if(!Q||Q.solved||Q.open)return;
 const was=P.plates.filter(c=>(c[0]===x&&c[1]===y)||(c[0]===Q.sx&&c[1]===Q.sy)).length;
 if(was===P.plates.length){Q.open=true;try{sfx('rare');}catch(e){}gpToast('👻 두 발판이 동시에 켜졌어요! 철창 열림');}
 else if(was>0){try{sfx('tap');}catch(e){}gpToast('발판 '+was+'/'+P.plates.length+' 켜짐');}
 gpShadeRows();gpDrawMap();
}
const GP_MIRI={};
function gpMirURL(o){if(GP_MIRI[o])return GP_MIRI[o];const cv=document.createElement('canvas');cv.width=16;cv.height=16;const g=cv.getContext('2d');
 const P=(cl,x,y,w,h)=>{g.fillStyle=cl;g.fillRect(x,y,w||1,h||1);};
 P('rgba(0,0,0,.28)',2,14,12,2);P('#120e2c',2,2,12,12);P('#8a6a2a',3,3,10,10);P('#2a2554',4,4,8,8);P('#ffd23f',3,3,2,1);P('#ffd23f',11,3,2,1);P('#ffd23f',3,12,2,1);P('#ffd23f',11,12,2,1);
 for(let i=0;i<8;i++){const x=o?4+i:11-i,y=4+i;P('#9fe8ff',x,y,1,1);P('#ffffff',o?x+1:x-1,y,1,1);P('#4a9fe0',o?x-1:x+1,y,1,1);}
 return GP_MIRI[o]=cv.toDataURL();}
function gpBeamTrace(){
 const sc=GP.sc,Q=GP.puz12,P=sc.puz12,m=sc.map0||sc.map,segs=[],lit={};
 const mirAt=(x,y)=>P.mir.findIndex(a=>a[0]===x&&a[1]===y);
 const stack=[[P.em[0],P.em[1],1,0]],seen={};
 while(stack.length){let[x,y,dx,dy]=stack.pop();let n=0;
  while(n++<80){const nx=x+dx,ny=y+dy;
   if(nx<1||nx>GP_C-2||ny<4||ny>GP_R-3){segs.push([x,y,x+dx*.5,y+dy*.5]);break;}
   const ch=m[ny][nx],mi=mirAt(nx,ny);
   if(ch!=='.'&&ch!=='T'&&ch!=='L'&&ch!=='Y'&&mi<0){segs.push([x,y,x+dx*.5,y+dy*.5]);break;}
   const key=nx+','+ny+','+dx+','+dy;if(seen[key])break;seen[key]=1;
   segs.push([x,y,nx,ny]);x=nx;y=ny;
   if(ch==='T'||ch==='L')lit[x+','+y]=1;
   if(mi>=0){const o=Q.ori[mi];const t=o===0?[-dy,-dx]:[dy,dx];dx=t[0];dy=t[1];continue;}
   if(ch==='Y'){stack.push([x,y,dy,dx]);stack.push([x,y,-dy,-dx]);break;}
  }}
 return{segs,lit};}
function gpBeamDraw(segs){
 const cv=GP.beamCv,g=cv.getContext('2d'),T=GP_T;g.clearRect(0,0,cv.width,cv.height);g.lineCap='round';
 const L=(w,col,al)=>{g.lineWidth=w;g.strokeStyle=col;g.globalAlpha=al;g.beginPath();segs.forEach(s=>{g.moveTo((s[0]+.5)*T,(s[1]+.5)*T);g.lineTo((s[2]+.5)*T,(s[3]+.5)*T);});g.stroke();};
 L(13,'#4ad8ff',.22);L(7,'#7ee8ff',.5);L(2.5,'#ffffff',.95);g.globalAlpha=1;}
function gpBeamRows(lit){const sc=GP.sc,Q=GP.puz12,P=sc.puz12;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 const set=(x,y,ch)=>{sc.map[y]=sc.map[y].slice(0,x)+ch+sc.map[y].slice(x+1);};
 for(let y=4;y<=GP_R-3;y++)for(let x=1;x<=GP_C-2;x++)if(sc.map0[y][x]==='T')set(x,y,(Q.solved||lit[x+','+y])?'L':'T');
 if(Q.open)for(let xx=1;xx<=GP_C-2;xx++)set(xx,P.gy,'.');}
function gpBeamRefresh(init){
 const Q=GP.puz12,P=GP.sc.puz12;const r=gpBeamTrace();const total=Object.keys(r.lit).length;
 const need=[...GP.sc.map0.slice(4,GP_R-2).join('')].filter(c=>c==='T').length;
 const was=Q.open;if(!Q.solved&&total>=need)Q.open=true;
 gpBeamRows(r.lit);gpBeamDraw(r.segs);gpDrawMap();
 if(!init){if(Q.open&&!was){try{sfx('rare');}catch(e){}gpToast('🐉 수정이 모두 빛나요! 철창 열림');}else{try{sfx('tap');}catch(e){}gpToast('빛의 수정 '+total+'/'+need+' 점등');}}
}
function gpBeamSetup(sc){
 if(!sc.map0)sc.map0=sc.map.slice();const P=sc.puz12;
 const beaten=!gpKingLocked(3);const solved=!GP.bmForce&&!!(beaten||GP.y!==GP.sc.start[1]||GP.x!==GP.sc.start[0]);
 if(solved)GP.puz12={ori:P.sol.slice(),open:true,solved:true};
 else if(!GP.puz12||GP.puz12.solved)GP.puz12={ori:P.init.slice(),open:false};
 const Q=GP.puz12;P.el=[];
 const be=GP.mkEnt('gpBeam','',0,0);be.style.left='0';be.style.top='0';be.style.width='100%';be.style.height='100%';be.style.zIndex=2;be.style.transition='none';be.style.pointerEvents='none';
 const cv=document.createElement('canvas');cv.width=GP_C*GP_T;cv.height=GP_R*GP_T;cv.style.cssText='width:100%;height:100%;display:block;image-rendering:auto';be.appendChild(cv);GP.beamCv=cv;
 P.mir.forEach(([x,y],i)=>{const e=GP.mkEnt('gpValve','',x,y);e.style.backgroundImage='url('+gpMirURL(Q.ori[i])+')';GP.solid[x+','+y]=1;GP.act[x+','+y]={k:'mir:'+i};P.el.push(e);});
 gpBeamRefresh(true);
 let rb=document.getElementById('gpRst');const hd=GP.box.querySelector('.gpHead');
 if(!rb){rb=document.createElement('button');rb.type='button';rb.tabIndex=-1;rb.id='gpRst';rb.className='gpChip gpChipB';hd.insertBefore(rb,document.getElementById('gpX'));}
 rb.textContent=Q.solved?'🐉 퍼즐 다시':'🔄 거울 초기화';rb.onclick=()=>{if(GP&&GP.open&&!GP.busy){sfx('tap');gpBeamReset();}};
 if(!Q.solved&&!GP.bmHint){GP.bmHint=1;setTimeout(()=>{if(GP&&GP.open&&GP.gi===9&&GP.fl===3&&!GP.D.on)gpSay(sc.hint||['용의 입에서 푸른 빛줄기가 뿜어져 나온다!\n황금 거울을 향해 걸으면 거울이 돌아가서 빛이 꺾여.\n빛으로 두 개의 용의 수정을 모두 밝히면 위쪽 철창이 열린다. 석상은 빛을 막아!\n(막히면 위쪽 🔄 버튼으로 거울을 처음으로 되돌려요)']);},900);}
}
function gpBeamReset(){const again=!!(GP.puz12&&GP.puz12.solved);GP.bmForce=true;GP.puz12=null;gpFade(()=>{GP.x=GP.sc.start[0];GP.y=GP.sc.start[1];GP.dir='up';gpBuild();gpToast(again?'거울이 제자리로! 퍼즐 시작':'거울을 처음 방향으로 되돌렸어요');});}
function gpBeamTurn(i){
 const Q=GP.puz12,P=GP.sc.puz12;if(Q.open&&!Q.solved){}if(Q.solved){gpToast('이미 풀린 퍼즐이에요');return;}
 Q.ori[i]=Q.ori[i]?0:1;P.el[i].style.backgroundImage='url('+gpMirURL(Q.ori[i])+')';
 gpBeamRefresh(false);}
function gpRuneRows(){const sc=GP.sc,Q=GP.rune,P=sc.puz13;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 const set=(x,y,ch)=>{sc.map[y]=sc.map[y].slice(0,x)+ch+sc.map[y].slice(x+1);};
 for(let j=0;j<P.h;j++)for(let i=0;i<P.w;i++)set(P.x0+i,P.y0+j,(Q.m>>(j*P.w+i))&1?'#':'@');
 if(Q.open)for(let xx=1;xx<=GP_C-2;xx++)set(xx,P.gy,'.');}
function gpRuneSetup(sc){
 if(!sc.map0)sc.map0=sc.map.slice();const P=sc.puz13,FULL=(1<<(P.w*P.h))-1;
 const beaten=!gpKingLocked(4);const solved=!GP.rnForce&&!!(beaten||GP.y!==GP.sc.start[1]||GP.x!==GP.sc.start[0]);
 if(solved)GP.rune={m:FULL,open:true,solved:true};
 else if(!GP.rune||GP.rune.solved)GP.rune={m:P.init,open:false};
 const Q=GP.rune;gpRuneRows();
 let rb=document.getElementById('gpRst');const hd=GP.box.querySelector('.gpHead');
 if(!rb){rb=document.createElement('button');rb.type='button';rb.tabIndex=-1;rb.id='gpRst';rb.className='gpChip gpChipB';hd.insertBefore(rb,document.getElementById('gpX'));}
 rb.textContent=Q.solved?'👑 퍼즐 다시':'🔄 처음으로';rb.onclick=()=>{if(GP&&GP.open&&!GP.busy){sfx('tap');gpRuneReset();}};
 if(!Q.solved&&!GP.rnHint){GP.rnHint=1;setTimeout(()=>{if(GP&&GP.open&&GP.gi===9&&GP.fl===4&&!GP.D.on)gpSay(sc.hint||['…마스터의 문장이다.\n바닥의 문장 15개를 모두 금빛으로 밝혀야 한다.\n문장을 밟으면 그 문장과 위·아래·양옆 문장이 함께 켜지고 꺼진다.\n지나가기만 해도 밟은 것이다. 잘 생각해서 걸어라!\n(꼬이면 위쪽 🔄 버튼으로 처음 자리에서 다시 시작)']);},900);}
}
function gpRuneReset(){const again=!!(GP.rune&&GP.rune.solved);GP.rnForce=true;GP.rune=null;gpFade(()=>{GP.x=GP.sc.start[0];GP.y=GP.sc.start[1];GP.dir='up';gpBuild();gpToast(again?'문장이 꺼졌어요! 퍼즐 시작':'문장을 처음 상태로 되돌렸어요');});}
function gpRuneStep(x,y){
 const Q=GP.rune,P=GP.sc.puz13;if(!Q||Q.solved||Q.open)return;
 const i=x-P.x0,j=y-P.y0;if(i<0||j<0||i>=P.w||j>=P.h)return;
 let m=Q.m;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const a=i+dx,b=j+dy;if(a>=0&&b>=0&&a<P.w&&b<P.h)m^=1<<(b*P.w+a);});
 Q.m=m;const n=P.w*P.h,on=[...Array(n)].filter((_,k)=>(m>>k)&1).length;
 if(on===n){Q.open=true;try{sfx('rare');}catch(e){}gpToast('👑 문장이 모두 빛나요! 철창 열림');}
 else{try{sfx('tap');}catch(e){}gpToast('빛나는 문장 '+on+'/'+n);}
 gpRuneRows();gpDrawMap();}
function gpChRows(){const sc=GP.sc,Q=GP.puz14,P=sc.puz14;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 const set=(x,y,ch)=>{sc.map[y]=sc.map[y].slice(0,x)+ch+sc.map[y].slice(x+1);};
 P.plates.forEach((c,i)=>set(c[0],c[1],i<Q.n?'+':'*'));
 if(Q.open){for(let xx=1;xx<=GP_C-2;xx++)set(xx,P.gy,xx===6?'r':'.');}
 (P.el||[]).forEach((e,i)=>{e.style.opacity=i<Q.n?'1':'.62';e.style.filter=i<Q.n?'drop-shadow(0 0 6px #ffd23f)':'none';});}
function gpChSetup(sc){
 if(!sc.map0)sc.map0=sc.map.slice();const P=sc.puz14;
 if(!GP.puz14)GP.puz14={n:0,open:false};P.el=[];
 P.plates.forEach((c,i)=>{const e=GP.mkEnt('gpPlt',GP_THEMES[i].emoji||'⭐',c[0],c[1]);e.style.display='flex';e.style.alignItems='center';e.style.justifyContent='center';e.style.fontSize=Math.round(GP_T*.7)+'px';e.style.pointerEvents='none';e.style.zIndex=2;e.style.lineHeight='1';P.el.push(e);});
 gpChRows();}
function gpChStep(x,y){
 const Q=GP.puz14,P=GP.sc.puz14;if(!Q||Q.open)return;
 const k=P.plates.findIndex(c=>c[0]===x&&c[1]===y);if(k<0||k<Q.n)return;
 if(k===Q.n){Q.n++;if(Q.n===P.plates.length){Q.open=true;try{sfx('rare');}catch(e){}gpToast('🏆 8개의 문장이 모두 빛나요! 철창 열림');}else{try{sfx('tap');}catch(e){}gpToast('배지 문장 '+Q.n+'/'+P.plates.length);}}
 else{Q.n=0;try{sfx('crit');}catch(e){}gpToast('❌ 순서가 틀렸어요! 문장이 꺼졌어요');}
 gpChRows();gpDrawMap();}
function castleOpen(hi,opt){opt=opt||{};const me=S.meta,hell=!!opt.hell,B0=hell?14:0,FL=hell?HELL_FLOORS:CASTLE_FLOORS;
 const beaten=!!(me.hard&&me.hard[B0+hi]);let init=hell?{hell:1}:null;
 if(opt.after||hi>0||beaten){const f=FL[hi];init=Object.assign(hell?{hell:1}:{},{fl:hi,scene:'in',x:f.front[0],y:f.front[1],dir:'up'});}
 window.__castleInit=init;
 const ok=gpOpen(9);
 if(ok&&opt.after)setTimeout(()=>{try{if(!GP||!GP.open||GP.gi!==9)return;const t=FL[hi].talk;const L=opt.after==='lose'?t.lose:t.win;gpSay(L.map(s=>s.replace('{n}',gpKingName(hi))));}catch(e){}},650);
 return ok;}
function castleGo(fl,pos){gpFade(()=>{GP.fl=fl;GP.scene='in';const f=CF()[fl],st=pos==='front'?f.front:pos==='down'?(f.down||[5,3]):f.start;GP.x=st[0];GP.y=st[1];GP.dir=pos==='down'?'down':'up';gpBuild();sfx('page');});}
function castleFight(hi){const b=gpHB()+hi;GP.keep=false;gpClose();window.__castleFrom=b;startBattle(-1,b);}
function castleLeave(){const hl=!!(GP&&GP.hell);GP.keep=false;gpClose();LGT=hl?'m':'h';try{renderLeague();}catch(e){}}
function gpCastleInteract(k,me,th){
 const fl=GP.fl||0;
 if(k==='door'&&GP.scene==='out'){
  let ok=false;try{ok=ensureDeck();}catch(e){ok=true;}
  if(!ok){gpSay(['덱에 카드가 '+deckN()+'장 있어야 들어갈 수 있다.\n정리대에서 덱을 먼저 채우자!']);return true;}
  const miss=[!GP.chk.deck&&'덱 짜기',!GP.chk.skill&&'트레이너 스킬'].filter(Boolean);
  gpSay(['포켓몬 성의 문 앞이다.\n안에는 사천왕이 한 층에 한 명씩 기다리고 있다.\n덱 짜기와 트레이너 스킬은 확인했나?'+(miss.length?'\n(아직 '+miss.join('·')+' 확인 전이다)':'')],{menu:['들어간다','확인한다'],pick:i=>{if(i===0)castleGo(0,'start');else gpSay(['그래, 덱 정리대와 스킬 비석부터 확인하고 오자.']);}});
  return true;}
 if(k==='exit'&&GP.scene==='in'){
  if(fl===0){gpFade(()=>{const d=gpFind(th.out.map,'D');GP.scene='out';GP.x=d[0];GP.y=d[1]+1;GP.dir='down';gpBuild();});}
  else castleGo(fl-1,'down');
  return true;}
 if(k==='stairs'){
  const nx=fl+1;
  if(gpKingLocked(fl)){gpSay(['굳게 닫힌 철창이 계단을 막고 있다.\n'+(fl>3?'':(fl+1)+'천왕 ')+gpKingName(fl)+gpHan(gpKingName(fl),'을','를')+' 이겨야 열릴 것 같다.']);return true;}
  gpSay([(nx>3?'':(nx+1)+'천왕 ')+gpKingName(nx)+'에게\n바로 도전하시겠습니까?'],{menu:['도전하겠다','다음에 도전하기'],pick:i=>{if(i===0)castleGo(nx,'start');else castleLeave();}});
  return true;}
 if(k==='leader'){
  gpFaceLeader();const hk=HARD[gpHB()+fl],won=!gpKingLocked(fl),t=th.talk,nm=gpKingName(fl);
  const lines=(won?t.again:t.first).map(s=>s.replace('{n}',nm));
  lines.push('타입: '+(hk.types?hk.types.map(x=>TYPE_KO[x]).join('·'):'모든 타입')+'  덱 '+hk.deckN+'장 · 체력 '+hk.hp+'\n'+hk.d+'\n'+(won?'다시 겨뤄 볼까?':'도전해 볼까?'));
  gpSay(lines,{menu:[won?'다시 싸운다':'전투 시작!','조금 더 준비한다'],pick:i=>{if(i===0)castleFight(fl);}});
  return true;}
 return false;}

// ===== 포켓몬 성: 타일(입구 + 층별 색) · 성 도트 시트 · 불씨 효과 =====
function gpTileCastle(ctx,map,x,y,scene,fr){
 const ch=map[y][x],X=x*GP_T,Y=y*GP_T,out=scene==='out',k=fr&1;
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*2,Y+b*2,w*2,h*2);};
 const R=q=>gpRnd(x,y,q),at=(dx,dy)=>(map[y+dy]||'')[x+dx]||' ';
 const fl=(GP&&GP.fl)||0,P=out?{a:'#b9a6ff',a2:'#6a5ac0',fa:'#7d8299',fb:'#737891',wl:'#5a5f7e',wd:'#2d3048',f1:'#ffb02e',f2:'#fff2b0'}:CASTLE_PAL[fl];
 const OL='#14122a',SV='#c9ceE0'.toLowerCase();
 const floor=()=>{if(out){r((x+y)%2?P.fa:P.fb,0,0,16,16);r('#4a4e66',0,0,16,1);r('#4a4e66',0,0,1,16);r('#9aa0b8',1,1,5,1);if(R(1)<.3)r('#666b86',3+((R(2)*8)|0),3+((R(3)*8)|0),4,1);}
  else{r((x+y)%2?P.fa:P.fb,0,0,16,16);r(P.wd,0,0,16,1);r(P.wd,0,0,1,16);r(P.wl,1,1,5,1);if(R(1)<.28)r(P.wl,3+((R(2)*8)|0),4+((R(3)*7)|0),4,1);if(((fr+x*3+y)&3)===0)r(P.a,2+((R(5)*11)|0),2+((R(6)*11)|0),1,1);if(fl===4&&((fr+x+y*2)&3)===1)r(P.f2,3+((R(8)*9)|0),3+((R(9)*9)|0),1,1);}};
 const flame=(cx,by,h,kk)=>{for(let i=0;i<h;i++){const t=i/h,w=Math.max(1,Math.round(5*(1-t*t))-(((i+kk)%3===2)?1:0));r(P.f1,cx-(w>>1),by-i-1,w,1);if(t<.75){const w2=Math.max(1,w-2);r(P.f2,cx-(w2>>1),by-i-1,w2,1);}if(t<.4)r('#ffffff',cx,by-i-1,1,1);}};
 const emblem=()=>{ // 층마다 다른 문장 (얼음·주먹·달·용)
  const a=P.a,b=P.f2;
  if(fl===0){r(a,7,3,2,9);r(a,4,6,8,2);r(a,5,4,1,1);r(a,10,4,1,1);r(a,5,10,1,1);r(a,10,10,1,1);r(b,7,7,2,1);}
  else if(fl===1){r(a,5,8,6,3);r(a,6,6,4,2);r(a,5,5,2,2);r(a,7,4,2,2);r(a,9,5,2,2);r(P.a2,5,10,6,1);}
  else if(fl===2){r(a,6,3,5,9);r(P.wd,8,3,4,9);r(a,5,5,1,5);r(b,9,6,2,1);}
  else{r(a,7,2,2,3);r(a,5,5,6,2);r(a,4,7,8,2);r(a,6,9,4,2);r(a,7,11,2,2);r(b,7,6,2,1);}};
 switch(ch){
  case '.':floor();break;
  case ',':floor();r(P.a2,1,1,14,1);r(P.a2,1,14,14,1);r(P.a2,1,1,1,14);r(P.a2,14,1,1,14);break;
  case 'X':r('#14122a',0,0,16,16);break;
  case 't':r('#4a4e6e',0,0,16,16);r('#2d3048',0,0,16,3);for(let i=0;i<2;i++)r('#4a4e6e',1+i*8,0,6,3);r('#6a6f90',0,3,16,1);r('#3a3d58',0,8,16,1);r('#3a3d58',(y%2?3:10),3,1,5);r('#3a3d58',(y%2?10:3),9,1,5);r('#2d3048',0,13,16,3);break;
  case 'g':floor();r('rgba(0,0,0,.28)',1,12,14,3);r('#102a22',2,2,12,12);r('#173a2c',3,1,10,12);r('#1f5038',4,3,8,6);for(let i=0;i<5;i++){const a=(R(10+i)*8)|0,b=(R(20+i)*8)|0;r('#2f7050',3+a,3+b,2,1);}r('#3a2a1c',7,12,2,3);break;
  case 'k':floor();r('rgba(255,170,40,.18)',1,1,14,13);r('rgba(0,0,0,.3)',3,13,10,2);r('#3a3d58',5,12,6,3);r('#8a8fa8',4,9,8,3);r('#4a4e6e',5,9,6,1);r('#8a8fa8',7,6,2,3);flame(8,6,6,k+(x&1));break;
  case 'w':{r(out?'#1f4a6a':'#14122a',0,0,16,16);if(R(7)<.6)r('#1a3e5a',(R(8)*9)|0,(R(9)*12)|0,6,3);
   for(let q=0;q<3;q++){const sx=((((R(50+q)*16)|0)+fr*2+q*3)%16);r(q?'#8ab4d0':'#5aa0c8',sx,2+q*5+((fr+q)&1),Math.min(5,16-sx),1);}
   const rim='#4a4e6e',rd='#6a6f90';if(at(0,-1)!=='w'){r(rim,0,0,16,2);r(rd,0,0,16,1);}if(at(0,1)!=='w'&&at(0,1)!==' ')r(rim,0,14,16,2);if(at(-1,0)!=='w'&&at(-1,0)!==' ')r(rim,0,0,2,16);if(at(1,0)!=='w'&&at(1,0)!==' ')r(rim,14,0,2,16);break;}
  case 'D':if(out){floor();break;}floor();r(OL,2,1,12,15);r(P.a,2,1,12,1);r(P.a,2,1,1,15);r(P.a,13,1,1,15);r(P.wd,3,2,10,14);
   for(let i=0;i<4;i++)r(i%2?P.wl:P.fa,4+i,4+i*3,8-i*2,2);r(P.f2,7,2,2,1);break;
  case 'W':r(P.wd,0,0,16,16);r(P.wl,0,8,16,8);r(P.fb,0,13,16,3);r('#0a0818',(x%2?0:8),0,2,13);r(P.a2,0,15,16,1);if(((fr+x*2)&3)===0)r(P.a,3+((R(4)*9)|0),9+((R(6)*4)|0),1,1);break;
  case 'M':case 'N':{r(P.wl,0,0,16,16);for(let b=0;b<4;b++){r(P.wd,0,b*4+3,16,1);r(P.wd,(b%2?3:9),b*4,1,3);r(P.fa,0,b*4,16,1);}r(P.wd,0,14,16,2);
   if(ch==='N'){r(P.a,2,0,12,1);r(P.a2,3,1,10,12);r(P.a2,3,1,3,12);r(P.wd,10,1,3,12);r(P.a,3,1,1,12);r(P.a,12,1,1,12);r(P.a,3,12,10,1);r(P.wd,3,13,3,1);r(P.wd,10,13,3,1);
    ctx.save();ctx.translate(X+0,Y+0);ctx.restore();const fx=X,fy=Y;const rr=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(fx+(a+0)*2,fy+(b+0)*2,w*2,h*2);};
    const a=P.f2;if(fl===0){rr(a,7,3,2,7);rr(a,5,5,6,2);rr('#ffffff',7,5,2,1);}else if(fl===1){rr(a,5,7,6,3);rr(a,6,5,4,2);rr(a,7,4,2,1);}else if(fl===2){rr(a,6,3,4,7);rr(P.a2,8,3,3,7);}else if(fl===3){rr(a,7,3,2,2);rr(a,5,5,6,2);rr(a,6,7,4,2);rr(a,7,9,2,1);}else{rr(a,3,9,10,2);rr(a,3,5,2,4);rr(a,7,3,2,6);rr(a,11,5,2,4);rr('#ff4a5a',7,6,2,2);rr('#ffffff',7,3,2,1);}
    if(k)rr('#ffffff',8,2,1,1);}break;}
  case 'P':floor();r('rgba(0,0,0,.3)',2,13,13,2);r(P.wd,3,11,10,3);r(P.a,4,11,8,1);r(OL,4,-15,8,27);r(P.wl,5,-14,6,25);r(P.fa,5,-14,2,25);r(P.wd,9,-14,2,25);for(let i=-12;i<10;i+=4)r(P.wd,5,i,6,1);r(OL,3,-19,10,5);r(P.a,3,-18,10,2);r(P.a2,4,-16,8,1);break;
  case 'A':floor();r('rgba(0,0,0,.3)',2,13,12,2);r(P.wd,4,12,8,2);r(P.wl,5,6,6,6);r('#8a8fa8',6,3,4,3);r(P.wd,7,4,2,1);r(P.a,6,2,4,1);r(P.a,7,0,2,2);r('#8a8fa8',4,7,1,5);r('#8a8fa8',11,7,1,5);r(P.a2,7,8,2,3);break;
  case 'r':{floor();const L=at(-1,0)!=='r',Rr=at(1,0)!=='r';r(P.a2,0,0,16,16);if(L){r(P.a,0,0,1,16);r(P.f2,1,0,1,16);r(P.a,2,0,2,16);}if(Rr){r(P.a,15,0,1,16);r(P.f2,14,0,1,16);r(P.wd,12,0,2,16);}if(y%2===0){r(P.f2,7,3,2,1);r(P.a,6,4,4,1);r(P.f2,7,5,2,1);}if(fl===4&&!out)r('rgba(255,210,63,.18)',0,(y%2)*8,16,1);break;}
  case '=':{if(GP.iceOff){floor();r('#dfeaf5',0,0,16,1);r('#dfeaf5',0,0,1,16);r('#b9d6ea',3+((R(2)*8)|0),4+((R(3)*7)|0),4,1);break;}
   r((x+y)%2?'#bfe6fb':'#b2dcf5',0,0,16,16);r('#e8f8ff',0,0,16,1);r('#e8f8ff',0,0,1,16);r('#8ec4e6',0,15,16,1);r('#8ec4e6',15,0,1,16);
   const sx=(x*5+y*3)%7;r('#ffffff',2+sx,2,5,1);r('#f4fcff',3+sx,3,3,1);r('#ffffffcc',9,10-(sx>>1),3,1);
   if(R(1)<.35){const a=3+((R(2)*8)|0),b=4+((R(3)*7)|0);r('#8ec4e6',a,b,3,1);r('#8ec4e6',a+2,b+1,2,1);r('#8ec4e6',a+3,b+2,1,2);}
   if(((fr+x*2+y)&3)===0)r('#ffffff',2+((R(5)*11)|0),2+((R(6)*11)|0),1,1);break;}
  case ';':{floor();r('#dfeaf5',0,0,16,16);r('#c3d6e6',0,0,16,1);r('#c3d6e6',0,0,1,16);r('#9db6cc',0,15,16,1);r('#9db6cc',15,0,1,16);
   r('#6aa6d4',7,3,2,10);r('#6aa6d4',3,7,10,2);r('#6aa6d4',4,4,1,1);r('#6aa6d4',11,4,1,1);r('#6aa6d4',4,11,1,1);r('#6aa6d4',11,11,1,1);r('#ffffff',7,7,2,2);if(k)r('#ffffff',7,2,2,1);break;}
  case 'c':{r((x+y)%2?'#bfe6fb':'#b2dcf5',0,0,16,16);r('#e8f8ff',0,0,16,1);r('#e8f8ff',0,0,1,16);r('rgba(20,60,110,.28)',2,13,13,2);
   r('#14325a',3,5,10,9);r('#2f7fc0',4,4,8,9);r('#6cc3f2',4,4,3,9);r('#c8f1ff',5,5,1,6);r('#14325a',6,0,4,5);r('#4aa8e0',7,1,2,5);r('#d6f6ff',7,1,1,3);r('#14325a',2,6,3,4);r('#4aa8e0',3,7,2,3);r('#14325a',11,7,3,4);r('#4aa8e0',11,8,2,3);r('#9edcff',9,6,1,5);if(k)r('#ffffff',7,2,1,1);break;}
  case '*':case '+':{floor();const on=ch==='+';r(P.wd,2,2,12,12);r(on?P.f2:P.a2,3,3,10,10);r(P.wd,4,4,8,8);r(on?P.f1:P.wl,5,5,6,6);r(on?'#ffffff':P.a,7,3,2,1);r(on?'#ffffff':P.a,7,12,2,1);r(on?'#ffffff':P.a,3,7,1,2);r(on?'#ffffff':P.a,12,7,1,2);if(on&&k)r('#ffffff',7,7,2,2);else if(!on)r(P.a2,7,7,2,2);break;}
  case 'G':{floor();r(OL,0,0,16,16);r(P.wd,1,1,14,14);for(let xx=1;xx<16;xx+=3){r('#6a5a4a',xx,1,2,14);r(P.a,xx,1,1,14);}r(P.a2,0,6,16,2);r(P.a,0,6,16,1);r(P.a2,0,12,16,2);r(P.a,0,12,16,1);r(P.f1,0,15,16,1);if(((fr+x)&3)===0)r(P.f2,3+((R(4)*9)|0),3,1,1);break;}
  case 'm':{floor();r(OL,2,0,12,16);r(P.wd,3,0,10,16);r(P.a2,4,1,8,14);r(P.a,4,1,2,14);r('#ffffff55',6,2,1,5);r('#ffffff33',7,5,1,6);r('#ffffff44',9,9,1,4);r(P.wl,10,1,2,14);if(((fr+y)&3)===0)r(P.f2,5+((R(3)*5)|0),2+((R(4)*10)|0),1,1);break;}
  case 'S':{floor();r(OL,2,3,12,11);r(P.wd,3,4,10,9);r(P.a2,3,4,10,2);r(P.a,3,4,10,1);r('#1a1010',9,6,5,4);r(P.wl,4,7,6,5);r('#ffd23f',10,7,3,2);r((fr&1)?'#fff2b0':'#ffb43a',12,7,2,2);r(OL,5,6,1,1);r('#ff5a2a',5,8,2,1);r(P.a,4,12,8,1);break;}
  case 'T':case 'L':{floor();const on=ch==='L';r('rgba(0,0,0,.28)',3,13,10,2);r(OL,4,10,8,4);r(P.wl,5,10,6,3);r(P.a,5,10,6,1);
   r(OL,5,2,6,9);r(on?'#8cf3ff':'#2f4a60',6,3,4,7);r(on?'#e8ffff':'#4a6a86',6,3,2,6);r(on?'#4ad0ff':'#1f3446',9,5,1,5);if(on){r('#ffffff',7,4,1,3);r('rgba(120,235,255,.35)',3,1,10,11);if(fr&1)r('#ffffff',3,2,1,1);else r('#ffffff',12,4,1,1);}break;}
  case 'Y':{floor();r('rgba(0,0,0,.28)',3,13,10,2);r(OL,4,10,8,4);r(P.wl,5,10,6,3);r(P.a,5,10,6,1);r(OL,3,3,10,8);r('#e8d8ff',4,4,8,6);r('#ff8ab8',4,4,3,6);r('#8aeaff',7,4,2,6);r('#ffe48a',9,4,3,6);r('#ffffff',5,5,1,3);r(OL,7,2,2,2);if((fr+x)&1)r('#ffffff',10,5,1,1);break;}
  case '@':case '#':{floor();const on=ch==='#';r('rgba(0,0,0,.25)',1,2,14,14);r(OL,1,1,14,14);r(on?'#7a5a10':P.wd,2,2,12,12);r(on?'#ffd23f':P.wl,3,3,10,10);r(on?'#fff2b0':P.wd,4,4,8,8);r(on?'#ffb43a':'#1a1630',5,5,6,6);
   r(on?'#ffffff':P.a2,5,7,6,2);r(on?'#7a1a10':OL,7,7,2,2);r(on?'#ffffff':P.a,7,3,2,1);r(on?'#ffffff':P.a,7,12,2,1);if(on&&((fr+x+y)&1))r('#ffffff',3,3,1,1);break;}
  case 'U':{ // 위층으로 가는 계단 (잠겨 있으면 철창)
   const locked=gpKingLocked(fl);r(OL,0,0,16,16);r(P.wd,0,0,16,16);
   for(let i=0;i<5;i++){r(i%2?P.wl:P.fa,1,1+i*3,14,2);r(P.wd,1,3+i*3,14,1);}
   if(!locked){r('rgba(255,255,255,.14)',1,0,14,6);if(((fr+x)&1)===0)r(P.f2,3+((R(5)*9)|0),1+((R(6)*10)|0),1,1);r(P.a,0,0,16,1);}
   else{r('#0a0818',0,0,16,1);for(const bx of [1,5,9,13]){r('#2a2d40',bx,0,3,16);r('#8a8fa8',bx,0,1,16);r('#c9cee0',bx,1,1,2);}r('#2a2d40',0,4,16,2);r('#8a8fa8',0,4,16,1);r('#2a2d40',0,11,16,2);r('#8a8fa8',0,11,16,1);
    if(x===6){r('#14122a',5,6,6,6);r('#ffd23f',6,7,4,4);r('#c98a14',6,10,4,1);r('#14122a',7,8,2,2);}}
   break;}
  default:gpTile(ctx,map,x,y,scene,fr);
 }
}
const GP_CS={};
function gpCastleSheet(fr){
 const k=fr&3;if(GP_CS[k])return GP_CS[k];
 const W=208,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const OL='#0a0818',R0='#9aa6e0',S1='#6f78a8',S2='#4d5480',S3='#383e66',S4='#262b4c',S5='#171a35',GD='#ffd23f',GD2='#c9a14a',WL='#ffcf6a',WH='#fff0b0';
 const P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w===undefined?1:w,h===undefined?1:h);};
 const hs=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)%1000/1000;};
 const circ=(cx,cy,r,c)=>{for(let y=-r;y<=r;y++){const hw=Math.round(Math.sqrt(r*r-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 // ===== 하늘: 보랏빛 → 핏빛 노을 =====
 const sky=['#07051a','#0b0720','#110a2a','#180d33','#21103c','#2d1344','#3c1648','#4f1a4c','#641f4f','#7a2650','#8e2f50','#a03a52','#b04a58','#bf5a60'];
 for(let i=0;i<14;i++)P(sky[i],0,i*9,W,9);
 if(k===3)P('rgba(200,180,255,.10)',0,0,W,80);
 for(let i=0;i<60;i++){const x=hs(i,1)*W,y=hs(i,2)*46,tw=((i+k)%4===0);P(tw?'#ffffff':(i%3?'#8a86c8':'#d0c8ff'),x,y,1,1);if(tw&&i%2===0){P('#8a86c8',x-1,y,3,1);P('#8a86c8',x,y-1,1,3);}}
 // 달
 circ(78,24,24,'rgba(255,200,170,.06)');circ(78,24,19,'rgba(255,210,180,.09)');circ(78,24,16,'rgba(255,220,190,.12)');
 circ(78,24,13,'#f4e4c4');circ(74,20,3,'#e0cca8');circ(83,28,4,'#e0cca8');circ(81,18,2,'#e0cca8');circ(73,29,2,'#e0cca8');
 // 구름
 const cloud=(cx,cy,n,sd,dr)=>{for(let i=0;i<n;i++){const r=4+Math.round(hs(sd,i)*5),x=cx+i*6+((hs(sd,i+9)*4)|0)+dr,y=cy+((hs(sd,i+3)*5)|0);circ(x,y,r,'#12081f');circ(x-1,y-1,Math.max(2,r-2),'#241047');P('rgba(240,100,120,.35)',x-r+2,y+r-1,r*2-3,1);}};
 cloud(-6,26,8,1,k);cloud(150,20,9,2,-k);cloud(70,10,7,3,k);cloud(110,52,6,4,-k);cloud(6,56,7,5,k);cloud(162,60,7,6,k);
 // 번개
 if(k===3){const pts=[[24,0],[20,9],[27,15],[18,27],[25,33],[16,48],[22,54]];for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1];const n=Math.max(Math.abs(bx-ax),Math.abs(by-ay));for(let t=0;t<=n;t++){const x=ax+(bx-ax)*t/n,y=ay+(by-ay)*t/n;P('rgba(200,170,255,.55)',x-1,y,3,1);P('#ffffff',x,y,1,1);}}}
 // 산 (원경 → 근경)
 for(let x=0;x<W;x++){const t0=60+Math.abs(((x+10)%60)-30)*.55+Math.abs(((x*3)%17)-8)*.3;P('#42204f',x,t0|0,1,70);
  const t1=70+Math.abs(((x+40)%46)-23)*.5+Math.abs(((x*5)%13)-6)*.3;P('#2a1240',x,t1|0,1,60);
  const t2=82+Math.abs(((x+5)%34)-17)*.45;P('#180a2c',x,t2|0,1,50);}
 // 성 뒤 붉은 기운
 circ(104,72,70,'rgba(210,60,120,.05)');circ(104,72,56,'rgba(220,70,130,.06)');circ(104,72,42,'rgba(255,120,150,.06)');
 // ===== 도구 =====
 const brick=(x0,y0,w,h,c1,c2,c3)=>{P(c1,x0,y0,w,h);for(let yy=0;yy<h;yy+=4){P(c2,x0,y0+yy+3,w,1);const off=((yy>>2)&1)?3:0;for(let xx=off;xx<w;xx+=6)P(c2,x0+xx,y0+yy,1,3);}
  for(let i=0;i<w*h/12;i++)P(c3,x0+((hs(i,x0+7)*w)|0),y0+((hs(i,y0+9)*h)|0),2,1);};
 const gw=(x,y,w,h,c,lit)=>{const wd=r=>r<(w>>1)+1?Math.min(w,2+r*2):w;
  for(let r=0;r<h;r++){const ww=wd(r),xo=x+((w-ww)>>1);P(OL,xo-1,y+r,ww+2,1);}P(OL,x-1,y+h,w+2,1);
  for(let r=0;r<h;r++){const ww=wd(r),xo=x+((w-ww)>>1);P(c,xo,y+r,ww,1);}
  P(OL,x+(w>>1),y+2,1,h-2);P(OL,x,y+(h*.55|0),w,1);if(lit)P(WH,x+1,y+3,1,2);P('#9a5a14',x,y+h-1,w,1);};
 const flag=(x,y,c,c2,kk,kind)=>{P(GD2,x,y,1,14);
  if(kind==='ice'){P('#d6f6ff',x-1,y-4,3,3);P('#ffffff',x,y-5,1,1);P('#7fd6ff',x-2,y-3,5,1);}
  else if(kind==='ghost'){P('#e0b0ff',x-1,y-3,3,1);P('#e0b0ff',x,y-5,1,5);P('#ffffff',x,y-3,1,1);}
  else if(kind==='dragon'){P(GD,x-3,y-4,2,1);P(GD,x-4,y-5,1,1);P(GD,x+2,y-4,2,1);P(GD,x+4,y-5,1,1);circ(x,y-3,2,GD);}
  else{circ(x,y-3,2,GD);P('#fff2b0',x-1,y-4,1,1);}
  for(let i=0;i<11;i++){const dy=Math.round(Math.sin((i*.8)+(k+kk)*1.6)*1.2),hh=6-(i>7?i-7:0);P(c,x+1+i,y+1+dy,1,hh);P(c2,x+1+i,y+dy+hh,1,1);}};
 const cone=(cx,by,hw,h,c,c2,c3)=>{for(let i=0;i<h;i++){const t=i/h,w=Math.max(1,Math.round(hw*Math.pow(1-t,.92))),y=by-i;P(OL,cx-w-1,y,w*2+3,1);P(c,cx-w,y,w*2+1,1);P(c3,cx-w,y,Math.max(1,(w*.45)|0)+1,1);const sx=cx+((w*.3)|0);P(c2,sx,y,cx+w-sx+1,1);
   if(i%3===2){P(c2,cx-w,y,w*2+1,1);for(let q=-w+2;q<w;q+=4)P(c3,cx+q+(((i/3)|0)%2)*2,y-1,1,1);}}
  P(GD2,cx-hw-3,by,hw*2+7,1);P(GD,cx-hw-3,by+1,hw*2+7,1);P(OL,cx-hw-3,by+2,hw*2+7,1);};
 const tower=(x0,w,yt,yb,o)=>{o=o||{};
  P(OL,x0-1,yt-1,w+2,yb-yt+2);brick(x0,yt,w,yb-yt,o.c1||S2,o.c2||S3,o.c3||S1);
  P(R0,x0,yt,1,yb-yt);P(S1,x0+1,yt,2,yb-yt);P(S3,x0+w-6,yt,1,yb-yt);P(S4,x0+w-5,yt,5,yb-yt);P(S5,x0+w-2,yt,2,yb-yt);
  for(let i=0;i<16;i++)P('rgba(8,6,26,'+(0.03+i*.014)+')',x0,yb-16+i,w,1);
  P(OL,x0-3,yt-1,w+6,9);P(S3,x0-2,yt,w+4,6);P(S1,x0-2,yt,w+4,1);for(let i=0;i<w+2;i+=4){P(OL,x0-1+i,yt+2,2,4);P(S1,x0-1+i,yt+6,2,2);}
  if(o.roof){cone(x0+(w>>1),yt-1,(w>>1)+3,o.roof,o.rc,o.rc2,o.rc3);}
  else{for(let xx=x0-2;xx<x0+w+1;xx+=6){P(OL,xx-1,yt-6,6,6);P(R0,xx,yt-5,1,5);P(S1,xx+1,yt-5,3,5);P(S3,xx+3,yt-5,2,5);}}
  P(GD2,x0,yt+12,w,1);P(S1,x0,yt+13,w,1);
  if(o.garg)for(const sx of [x0-5,x0+w+1]){P(OL,sx-1,yt+12,7,5);P(S1,sx,yt+12,5,2);P(S4,sx+(sx<x0?0:1),yt+14,4,2);P('#ff5a5a',sx+(sx<x0?1:3),yt+14,1,1);}
  (o.wy||[]).forEach((y,i)=>{gw(x0+(w>>1)-2,y,4,10,o.glow,((k+i)&3)===0);});};
 const statue=(cx,by,s)=>{P(OL,cx-8,by-8,16,8);P(S1,cx-7,by-7,14,7);P(R0,cx-7,by-7,14,1);P(S4,cx-7,by-2,14,2);P(GD2,cx-7,by-5,14,1);
  for(let i=0;i<14;i++){const w=3+((i*7/13)|0),x=s>0?cx+3:cx-3-w+1;P(OL,x-1,by-34+i+4,w+2,1);P(S3,x,by-34+i+4,w,1);if(i%3===1)P(S4,x,by-34+i+4,w,1);else P('#5a6498',x,by-34+i+4,1,1);}
  P(OL,cx-5,by-27,10,21);P('#7f88b8',cx-4,by-26,8,19);P('#b4bde8',cx-4,by-26,1,19);P(S3,cx+2,by-26,2,19);
  P(OL,cx-4,by-34,9,9);P('#8f98c8',cx-3,by-33,7,7);P('#c8d0f4',cx-3,by-33,1,7);P(S3,cx-4,by-35,1,4);P(S3,cx+4,by-35,1,4);P(S1,cx-5,by-37,1,3);P(S1,cx+5,by-37,1,3);
  circ(cx-2,by-30,1,'#ff3030');circ(cx+2,by-30,1,'#ff3030');P('rgba(255,60,60,.25)',cx-4,by-32,9,4);
  P(S3,cx-2,by-26,5,1);for(let i=0;i<4;i++)P(WH,cx-1+(i%2)*2,by-25,1,1);};
 // ===== 성벽 =====
 const wy=88;brick(0,wy,W,H-wy,'#3a3f68','#2a2e50','#4a5080');
 for(let xx=0;xx<W;xx+=8){P(OL,xx-1,wy-6,8,7);P(S2,xx,wy-5,6,5);P(R0,xx,wy-5,1,5);P(S4,xx+4,wy-5,2,5);}
 P(S1,0,wy,W,1);P(S4,0,wy+1,W,2);
 // ===== 성채 (위로 갈수록 좁아지는 4단) =====
 tower(70,68,46,H,{glow:WL});                       // 중단 홀
 tower(84,40,30,H,{glow:WL});                       // 상단 홀
 tower(95,18,16,H,{roof:13,rc:'#c8102e',rc2:'#6a0a1e',rc3:'#ff5a70'}); // 첨탑
 tower(56,96,68,H,{glow:WL});                       // 아래 큰 성채
 // 상단 홀 큰 창 + 첨탑 창
 gw(91,38,6,16,WL,k===0);gw(111,38,6,16,WL,k===2);gw(101,22,6,10,WL,false);
 // 장미창 (네 천왕 색)
 const RX=104,RY=58;circ(RX,RY,12,OL);circ(RX,RY,11,GD2);circ(RX,RY,10,'#120a30');
 for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){if(x*x+y*y>81)continue;const c=(x<0)?(y<0?'#7fd6ff':'#f0a85a'):(y<0?'#b79bff':'#7a8aff');P(((x*y+k)&9)===0?'#ffffff':c,RX+x,RY+y);}
 P(OL,RX-9,RY,19,1);P(OL,RX,RY-9,1,19);for(let a=0;a<4;a++){const dx=[6,6,-6,-6][a],dy=[6,-6,6,-6][a];for(let t=0;t<7;t++)P(OL,RX+((dx*t/6)|0),RY+((dy*t/6)|0),1,1);}
 circ(RX,RY,3,GD);circ(RX,RY,1,'#fff2b0');
 gw(76,52,4,12,WL,k===1);gw(128,52,4,12,WL,k===3);
 // 큰 성채 면: 배너 + 창
 for(const bx of [58,138]){P(OL,bx-1,74,14,34);P('#c8102e',bx,75,12,30);P('#7a0a1e',bx+8,75,4,30);P(GD,bx,75,12,1);P(GD2,bx,76,12,1);
  for(let i=0;i<6;i++)P(OL,bx+i*2,105+((i+1)%2),2,2);P(GD,bx+5,80,2,8);P(GD,bx+3,82,6,2);P('#fff2b0',bx+5,81,2,1);P(GD,bx+3,90,6,1);P(GD,bx+4,92,4,1);}
 gw(80,76,4,14,WL,k===2);gw(124,76,4,14,WL,k===0);
 // 메달리온
 circ(104,82,9,'rgba(255,210,100,.18)');circ(104,82,8,OL);circ(104,82,7,GD);for(let y=-6;y<=6;y++){const hw=Math.round(Math.sqrt(36-y*y));P(y<0?'#e8434a':'#f4f0ff',104-hw,82+y,hw*2+1,1);}P(OL,98,82,13,1);circ(104,82,2,OL);circ(104,82,1,k&1?'#ffffff':'#ffd0d0');
 // ===== 천왕의 탑 4개 =====
 tower(36,26,46,H,{roof:26,rc:'#d08a3a',rc2:'#7a4018',rc3:'#f0b060',glow:'#ffb347',wy:[58,76,94],garg:1});
 tower(146,26,46,H,{roof:26,rc:'#8a5ae0',rc2:'#3c1e90',rc3:'#b79bff',glow:'#e0b0ff',wy:[58,76,94],garg:1});
 tower(4,28,62,H,{roof:26,rc:'#4fb8f0',rc2:'#2060a8',rc3:'#a8e6ff',glow:'#cfeeff',wy:[76,94],garg:1});
 tower(176,28,62,H,{roof:26,rc:'#4a58c8',rc2:'#222a78',rc3:'#8a98ff',glow:'#a8baff',wy:[76,94],garg:1});
 flag(49,5,'#d08a3a','#7a4018',0,'earth');flag(159,5,'#8a5ae0','#3c1e90',1,'ghost');flag(18,21,'#4fb8f0','#2060a8',2,'ice');flag(190,21,'#4a58c8','#222a78',3,'dragon');
 // 날개 버트레스
 for(const [sx,dx] of [[62,1],[146,-1]])for(let i=0;i<10;i++){P(OL,sx+dx*i-1,50+i,4,4);P(S2,sx+dx*i,51+i,2,2);}
 // ===== 성문 =====
 tower(86,36,92,H,{});
 const gx=104,AY=110,aw=(y,R,top)=>y>=AY?R:(AY-y>top?-1:Math.round(R*Math.sqrt(1-Math.pow((AY-y)/top,2))));
 for(let y=94;y<H;y++){const a=aw(y,17,16);if(a>=0){P(OL,gx-a-1,y,a*2+3,1);P(GD2,gx-a,y,a*2+1,1);}}
 for(let y=96;y<H;y++){const a=aw(y,15,14),b=aw(y,11,10);if(a<0)continue;for(let x=gx-a;x<=gx+a;x++){if(Math.abs(x-gx)<=b&&b>=0)continue;P(((x>>2)+(y>>2))&1?S1:S3,x,y);}}
 for(let y=99;y<H;y++){const a=aw(y,11,10);if(a<0)continue;const cols=['#0a0420','#2a1060','#5a2ec0','#9a6af0','#e0d0ff'];for(let l=0;l<5;l++){const aa=a-l*2;if(aa>=0)P(cols[l],gx-aa,y,aa*2+1,1);}
  if(((y+k*3)%7)===0)P('rgba(255,255,255,.35)',gx-a+2,y,a*2-3,1);}
 for(let bx=gx-8;bx<=gx+8;bx+=4){P('#8f98c0',bx,100,1,16);P('#d6dcf0',bx,100,1,2);P(OL,bx-1,116,3,1);P('#8f98c0',bx,116,1,3);}P('#8f98c0',gx-10,106,21,1);P('#8f98c0',gx-10,112,21,1);
 P(OL,gx-3,92,7,7);P(GD,gx-2,93,5,5);P(WH,gx-1,94,1,1);
 // 수호 석상
 statue(77,H,-1);statue(131,H,1);
 // ===== 대계단 + 카펫 + 횃불 =====
 for(let i=0;i<4;i++){const y=112+i*4,hw=22+i*7;P(OL,gx-hw-1,y,hw*2+3,5);P(R0,gx-hw,y,hw*2+1,1);P(S1,gx-hw,y+1,hw*2+1,1);P(S3,gx-hw,y+2,hw*2+1,2);}
 P('#6a2ec0',gx-7,112,15,16);P('#c8102e',gx-5,112,11,16);P(GD,gx-7,112,1,16);P(GD,gx+7,112,1,16);for(let i=0;i<4;i++){P(GD,gx-1,114+i*4,3,1);}
 for(const tx of [50,158]){P(OL,tx-3,102,7,26);P(S2,tx-2,104,5,24);P(R0,tx-2,104,1,24);P(S4,tx+1,104,2,24);P(GD2,tx-3,103,7,2);P(S1,tx-4,101,9,2);
  for(let i=0;i<9;i++){const t=i/9,w=Math.max(1,Math.round(5*(1-t*t))-(((i+k+tx)%3===2)?1:0));P('#ff6a1a',tx-(w>>1),100-i,w,1);if(t<.7)P('#ffd23f',tx-((w-2)>>1),100-i,Math.max(1,w-2),1);if(t<.35)P('#ffffff',tx,100-i,1,1);}
  P('rgba(255,150,50,.16)',tx-14,86,29,30);}
 // 안개 + 가장자리 어둠
 P('rgba(200,170,230,.07)',0,104,W,24);P('rgba(200,170,230,.06)',0,114,W,14);
 for(let x=0;x<26;x++){const a=.4*(1-x/26);P('rgba(5,3,18,'+a+')',x,0,1,H);P('rgba(5,3,18,'+a+')',W-1-x,0,1,H);}
 // 첨탑 꼭대기 보주 + 빛기둥
 P('rgba(255,170,190,.07)',98,0,12,6);circ(104,3,5,'rgba(255,190,210,.22)');circ(104,3,3,'rgba(255,230,240,.6)');circ(104,3,1,'#ffffff');
 for(let i=0;i<4;i++)P('rgba(255,200,220,'+(0.18-i*.04)+')',103-i,0,3+i*2,3);
 return GP_CS[k]=cv;}
function gpCastleBuilding(ctx,fr){ctx.imageSmoothingEnabled=false;ctx.drawImage(gpCastleSheet(fr),0,0,208,128,0,0,416,256);}
// ===== 층 내부 뒷벽 (높은 아치 창 · 배너 · 계단 아치) =====
const GP_CW={};
function gpCastleWall(ctx,fl,fr){
 const k=fr&3,key=fl*4+k;
 if(!GP_CW[key]){
  const W=208,H=32,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),pal=CASTLE_PAL[fl];
  const P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w===undefined?1:w,h===undefined?1:h);};
  const hs=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)%1000/1000;};
  const OL='#0a0818',top=fl===4?'#ffd23f':pal.a;
  P(pal.wl,0,0,W,H);for(let b=0;b<8;b++){P(pal.wd,0,b*4+3,W,1);for(let x=(b%2?4:0);x<W;x+=8)P(pal.wd,x,b*4,1,3);}
  for(let i=0;i<60;i++)P(pal.fa,hs(i,fl+3)*W,hs(i,fl+9)*28,2,1);
  P(pal.wd,0,0,W,3);P(top,0,3,W,1);P(pal.wd,0,26,W,6);P(top,0,26,W,1);P(pal.a2,0,27,W,1);
  for(let x=2;x<W;x+=6)P(pal.wl,x,28,3,3);
  const glyph=(cx,cy,c)=>{ if(fl===0){P(c,cx,cy-5,1,11);P(c,cx-5,cy,11,1);P(c,cx-3,cy-3,1,1);P(c,cx+3,cy-3,1,1);P(c,cx-3,cy+3,1,1);P(c,cx+3,cy+3,1,1);P(c,cx-1,cy-1,3,3);}
   else if(fl===1){P(c,cx-3,cy-1,7,5);P(c,cx-3,cy-3,2,3);P(c,cx-1,cy-4,2,4);P(c,cx+1,cy-3,2,3);P(c,cx+3,cy-2,1,2);}
   else if(fl===2){for(let y=-5;y<=5;y++){const o=Math.round(Math.sqrt(25-y*y)),i=Math.round(Math.sqrt(Math.max(0,16-(y+1)*(y+1))));P(c,cx-o+1,cy+y,Math.max(1,o-i+1),1);}P(c,cx+2,cy-1,2,2);}
   else if(fl===3){P(c,cx-1,cy-5,3,3);P(c,cx-3,cy-2,7,2);P(c,cx-5,cy,11,2);P(c,cx-2,cy+2,5,2);P(c,cx-1,cy+4,3,2);P(c,cx-5,cy-3,2,3);P(c,cx+4,cy-3,2,3);}
   else{P(c,cx-5,cy+2,11,3);P(c,cx-5,cy-3,2,5);P(c,cx+4,cy-3,2,5);P(c,cx-1,cy-5,3,7);P(c,cx-3,cy-2,2,3);P(c,cx+2,cy-2,2,3);P('#ff4a5a',cx,cy,1,2);} };
  const kc=['#7fd6ff','#f0a85a','#b79bff','#7a8aff'];
  const winD=(x)=>{P(OL,x-2,3,16,24);P(top,x-1,4,14,23);P(OL,x,5,12,22);
   for(let y=5;y<27;y++){const t=(y-5)/22,a=y<10?Math.round(Math.sqrt(36-(10-y)*(10-y))):6;const x0=x+6-a;
    for(let xx=x0;xx<x0+a*2;xx++){let c;if(fl===4)c=kc[((xx-x)>>2)&3];else c=t<.5?pal.a:pal.a2;if(((xx+y+k)&7)===0)c='#ffffff';if(xx===x+5||xx===x+6){c=OL;}P(c,xx,y,1,1);}}
   P(OL,x,15,12,1);P(OL,x,21,12,1);glyph(x+6,12,pal.f2);P(top,x-2,26,16,1);};
  winD(18);winD(178);
  const ban=(x)=>{P(OL,x-1,3,14,24);P(fl===4?'#c8102e':pal.a2,x,4,12,21);P(pal.wd,x+8,4,4,21);P(top,x,4,12,1);P(top,x,4,1,21);P(top,x+11,4,1,21);
   for(let i=0;i<6;i++)P(OL,x+i*2,25+(i%2),2,2);glyph(x+6,14,fl===4?'#ffd23f':pal.f2);};
  ban(50);ban(146);
  // 계단 아치
  P(OL,72,0,64,32);P(pal.wd,76,0,56,32);P(pal.f1,76,0,56,1);
  for(let y=0;y<16;y++){const t=y/16;P('rgba(255,255,255,'+(0.03+0.05*(1-t))+')',78,y,52,1);}
  if(fl===4){P(OL,72,0,64,32);P(pal.wd,78,0,52,32);}
  for(const px of [72,130]){P(OL,px,0,6,32);P(pal.wl,px+1,0,4,32);P(pal.fa,px+1,0,1,32);P(pal.wd,px+4,0,1,32);P(top,px-1,0,8,3);P(top,px-1,28,8,3);P(pal.a2,px-1,3,8,1);}
  P(top,78,0,52,2);P(OL,78,2,52,1);for(let x=80;x<128;x+=4)P(pal.a2,x,3,2,2);
  P(OL,100,0,8,7);P(top,101,0,6,6);glyph(104,3,OL);
  // 층별 장식
  if(fl===0){for(let x=2;x<W;x+=5){const h=3+Math.round(hs(x,3)*5);for(let i=0;i<h;i++)P(i<h-2?'#d6f6ff':'#7fd6ff',x+((i>h-3)?1:0),4+i,Math.max(1,3-((i/2)|0)),1);}}
  if(fl===1){for(let x=1;x<W;x+=7){const h=3+Math.round(hs(x,4)*5);for(let i=0;i<h;i++)P(i%2?pal.a2:'#7a5030',x+((i>h-3)?1:0),4+i,Math.max(1,4-i),1);}for(let x=10;x<W;x+=22)P(pal.f1,x,22,5,1);}
  if(fl===2){for(let i=0;i<16;i++){const x=hs(i,1)*W,y=5+hs(i,2)*18;P('rgba(220,170,255,.5)',x,y,2,1);P('rgba(220,170,255,.25)',x-1,y+1,4,1);}for(let i=0;i<4;i++){P('rgba(255,255,255,.35)',i<2?0:W-1,0,1,10);for(let j=0;j<8;j++){P('rgba(255,255,255,.3)',i<2?j:W-1-j,j,1,1);}}}
  if(fl===3){for(const s of [-1,1]){for(let i=0;i<6;i++){const bx=s<0?60-i*2:148+i*2;P(top,bx,6+i*3,2,1);P(pal.a2,bx+(s<0?-4:2),7+i*3,4,1);}}}
  if(fl===4){P(OL,91,2,26,30);P('#ffd23f',92,3,24,29);P('#c9a14a',92,3,3,29);P('#fff2b0',95,3,1,29);P('#7a0a1e',97,11,14,21);P('#c8102e',98,12,12,20);P('#ffd23f',97,11,14,1);P('#ffd23f',92,0,3,5);P('#ffd23f',113,0,3,5);P('#ffd23f',100,0,8,4);P('#ff4a5a',103,1,2,2);for(let x=0;x<W;x+=4)P('#ffd23f',x,2,2,1);for(const dx of [32,176]){P('#c8102e',dx-6,4,3,22);P('#c8102e',dx+15,4,3,22);P(top,dx-6,4,3,1);P(top,dx+15,4,3,1);}}
  GP_CW[key]=cv;}
 ctx.imageSmoothingEnabled=false;
 const ox=Math.max(0,GP_C-13)*16;ctx.save();ctx.beginPath();ctx.rect(ox,0,416,64);if(fl<4)ctx.rect(160+ox,32,96,32);ctx.clip('evenodd');ctx.drawImage(GP_CW[key],0,0,208,32,ox,0,416,64);ctx.restore();
 const pal=CASTLE_PAL[fl];ctx.fillStyle=pal.a;ctx.globalAlpha=.07;
 for(const [x0,dir] of [[18,1],[178,-1]])for(let yy=32;yy<110;yy+=2){const o=(yy-32)*.42*dir;ctx.fillRect(ox+2*(x0+o),2*yy,24,4);}
 ctx.globalAlpha=1;}
// ===== 처음 성에 들어갈 때: 카메라가 성 꼭대기(하늘)에서 내려와 주인공이 보이는 연출 =====
function gpCastleSkyExt(){
 const W=208,H=112,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w===undefined?1:w,h===undefined?1:h);};
 const hs=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)%1000/1000;};
 const circ=(cx,cy,r,c)=>{for(let y=-r;y<=r;y++){const hw=Math.round(Math.sqrt(r*r-y*y));P(c,cx-hw,cy+y,hw*2+1,1);}};
 const A=[2,1,9],B=[7,5,26];
 for(let y=0;y<H;y+=2){const t=y/H;P('rgb('+[0,1,2].map(i=>Math.round(A[i]+(B[i]-A[i])*t)).join(',')+')',0,y,W,2);}
 for(let i=0;i<130;i++){const x=hs(i,21)*W,y=hs(i,22)*H;P(i%6?'#8a86c8':'#ffffff',x,y);if(i%13===0){P('#8a86c8',x-1,y);P('#8a86c8',x+1,y);P('#8a86c8',x,y-1);P('#8a86c8',x,y+1);}}
 const cloud=(cx,cy,n,sd)=>{for(let i=0;i<n;i++){const r=4+Math.round(hs(sd,i)*5),x=cx+i*6+((hs(sd,i+9)*4)|0),y=cy+((hs(sd,i+3)*5)|0);circ(x,y,r,'#0e061c');circ(x-1,y-1,Math.max(2,r-2),'#1c0c38');P('rgba(240,100,120,.28)',x-r+2,y+r-1,r*2-3,1);}};
 cloud(-4,70,8,11);cloud(150,60,9,12);cloud(60,90,6,13);cloud(120,100,7,14);cloud(10,102,6,15);
 for(const [bx,by] of [[40,46],[52,38],[158,52],[168,44],[150,40]]){P('#05030f',bx,by,5,1);P('#05030f',bx-1,by-1,1,1);P('#05030f',bx+5,by-1,1,1);P('#05030f',bx+2,by+1,1,1);}
 return cv;}
function castleIntro(){
 try{
  if(!GP||!GP.open||GP.gi!==9||GP.scene!=='out'||(S.meta&&S.meta.castleSeen))return;
  const el=GP.el,cv=GP.cv,ent=GP.ent,th=GP_THEMES[9];if(!el||!cv||!ent)return;
  el.querySelectorAll('.gpTitle').forEach(e=>e.remove());GP.busy=true;
  const wrap=document.createElement('div');wrap.className='gpExt';wrap.appendChild(gpCastleSkyExt());
  const beam=document.createElement('div');beam.className='gpExtBeam';wrap.appendChild(beam);el.appendChild(wrap);
  const E=(7/11*100).toFixed(3),TR='transform 4.8s cubic-bezier(.5,0,.25,1)';
  [cv,ent].forEach(n=>{n.style.transition='none';n.style.transform='translateY('+E+'%)';});
  wrap.style.transition='none';wrap.style.transform='translateY(0)';void el.offsetHeight;
  let done=false,tm=0,tt=0;
  const finish=()=>{if(done)return;done=true;clearTimeout(tm);clearTimeout(tt);el.querySelectorAll('.gpFlash').forEach(e=>e.remove());el.classList.remove('gpShake');el.removeEventListener('pointerdown',sk,true);window.removeEventListener('keydown',kk,true);
   [cv,ent].forEach(n=>{n.style.transition='none';n.style.transform='';});wrap.remove();
   if(!GP||!GP.open)return;GP.busy=false;try{S.meta.castleSeen=1;autoSave();}catch(e){}
   const tc=document.createElement('div');tc.className='gpTitle';tc.innerHTML='<b>'+th.emoji+' '+th.out.title+'</b><small>'+th.out.sub+'</small>';GP.el.appendChild(tc);setTimeout(()=>tc.remove(),2300);};
  const sk=e=>{e.stopPropagation();e.preventDefault();finish();};
  const kk=e=>{if(['Enter',' ','Escape','z','Z','x','X'].includes(e.key)){e.stopPropagation();e.preventDefault();finish();}};
  el.addEventListener('pointerdown',sk,true);window.addEventListener('keydown',kk,true);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(done)return;[cv,ent,wrap].forEach(n=>{n.style.transition=TR;});cv.style.transform=ent.style.transform='translateY(0)';wrap.style.transform='translateY(-100%)';}));
  tm=setTimeout(finish,5300);
  const thunder=()=>{if(done||!GP||!GP.open)return;
   const f=document.createElement('div');f.className='gpFlash';const bc=document.createElement('canvas');bc.width=24;bc.height=48;const g=bc.getContext('2d');
   const pts=[[14,0],[9,10],[15,16],[7,28],[13,33],[4,47]];
   for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],n=Math.max(Math.abs(bx-ax),Math.abs(by-ay));for(let t=0;t<=n;t++){const x=Math.round(ax+(bx-ax)*t/n),y=Math.round(ay+(by-ay)*t/n);g.fillStyle='rgba(190,170,255,.55)';g.fillRect(x-2,y,5,1);g.fillStyle='#ffffff';g.fillRect(x-1,y,2,1);}}
   for(let t=0;t<9;t++){g.fillStyle='rgba(190,170,255,.5)';g.fillRect(15+t,16+t,3,1);g.fillStyle='#fff';g.fillRect(16+t,16+t,1,1);}
   f.appendChild(bc);el.appendChild(f);el.classList.add('gpShake');
   try{if(S.meta.settings.sound){noise(.16,.34,7000,0);tone(70,1.4,'sine',.3,.05,26);noise(1.6,.3,260,.28);noise(1.1,.18,170,.95);}}catch(e){}
   setTimeout(()=>{f.remove();el.classList.remove('gpShake');},1000);};
  tt=setTimeout(thunder,1400);
 }catch(e){try{GP.busy=false;}catch(_){}}}
function gpCastleFx(th){
 if(!GP||!GP.el)return;GP.el.querySelectorAll('.gpCastle').forEach(e=>e.remove());if(!th.castle)return;
 const pal=GP.scene==='in'?CASTLE_PAL[GP.fl||0]:{a:'#b9a6ff'};GP.box.style.setProperty('--ca',pal.a);
 const d=document.createElement('div');d.className='gpCastle';d.style.setProperty('--c',pal.a);let h='<b></b>';
 for(let i=0;i<16;i++)h+='<i style="left:'+((i*6.3+((i*41)%9))%97)+'%;--dx:'+((i%2?1:-1)*(5+(i%5)*4))+'px;animation-delay:'+(-(i*.8)%5)+'s;animation-duration:'+(4.2+(i%4)*.9)+'s"></i>';
 d.innerHTML=h;GP.el.appendChild(d);}

function gpDrawMap(){if(!GP||!GP.cv)return;const th=GP_THEMES[GP.gi],ctx=GP.cv.getContext('2d');ctx.imageSmoothingEnabled=false;const map=th[GP.scene].map,tf=th.castle?gpTileCastle:th.champion?gpTileChamp:th.dragon?gpTileDragon:th.fire?gpTileFire:th.dream?gpTileDream:th.mist?gpTileMist:th.elec?gpTileElec:th.forest?gpTileForest:th.rock?gpTileRock:th.wave?gpTileWave:gpTile;for(let y=0;y<GP_R;y++)for(let x=0;x<GP_C;x++)tf(ctx,map,x,y,GP.scene,GP.fr);if(th.dream&&GP.scene==='out')gpDreamBuilding(ctx,GP.fr);if(th.fire&&GP.scene==='out')gpFireBuilding(ctx,GP.fr);if(th.dragon&&GP.scene==='out')gpDragonBuilding(ctx,GP.fr);if(th.champion&&GP.scene==='out')gpChampBuilding(ctx,GP.fr);if(th.forest&&GP.scene==='out')gpForestBuilding(ctx,GP.fr);if(th.elec&&GP.scene==='out')gpElecBuilding(ctx,GP.fr);if(th.wave&&GP.scene==='out')gpWaveBuilding(ctx,GP.fr);if(th.mist&&GP.scene==='out')gpMistBuilding(ctx,GP.fr);if(th.castle&&GP.scene==='out')gpCastleBuilding(ctx,GP.fr);if(th.castle&&GP.scene==='in')gpCastleWall(ctx,GP.fl||0,GP.fr);if(th.rock&&GP.scene==='out')gpRockBuilding(ctx,GP.fr);}
const gpFind=(map,ch)=>{for(let y=0;y<map.length;y++){const x=map[y].indexOf(ch);if(x>=0)return[x,y];}return[6,3];};

// ---------- 트레이너 도트 스프라이트 ----------
const GP_SPR={};
function gpTrainer(o,dir){const k=JSON.stringify(o)+dir;if(GP_SPR[k])return GP_SPR[k];
 const cv=document.createElement('canvas');cv.width=16;cv.height=16;const c=cv.getContext('2d');const r=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 const side=dir==='left'||dir==='right',up=dir==='up',ol='#2d2236';
 if(side){r(o.pants,6,12,4,2);r(o.shoe,5,14,6,2);r(o.top,5,8,6,4);r(o.skin,7,9,2,3);r(o.top,6,8,4,2);}
 else{r(o.pants,5,12,2,2);r(o.pants,9,12,2,2);r(o.shoe,4,14,3,2);r(o.shoe,9,14,3,2);r(o.pants,5,12,6,1);r(o.top,4,8,8,4);r(o.skin,3,9,1,3);r(o.skin,12,9,1,3);r(o.top,3,8,1,2);r(o.top,12,8,1,2);}
 if(up){r(o.pack||'#3b5f9e',5,9,6,3);}
 if(up){r(o.cap,4,1,8,3);r(o.cap,3,2,10,2);r(o.hair,4,4,8,4);r(o.hair,3,4,1,3);r(o.hair,12,4,1,3);if(o.long){r(o.hair,3,4,2,8);r(o.hair,11,4,2,8);}}
 else if(side){r(o.cap,3,1,9,3);r(o.cap,2,2,10,2);r(o.brim,2,4,4,1);r(o.skin,3,5,7,3);r(o.hair,9,4,3,5);r(ol,4,6,1,2);if(o.long)r(o.hair,9,4,3,8);r('#ff9aa8',4,7,1,1);}
 else{r(o.cap,4,1,8,3);r(o.cap,3,2,10,2);r(o.brim,4,4,8,1);r(o.skin,4,5,8,3);r(o.hair,3,4,1,3);r(o.hair,12,4,1,3);if(o.long){r(o.hair,3,4,2,8);r(o.hair,11,4,2,8);}r(ol,6,6,1,2);r(ol,9,6,1,2);r('#ff9aa8',5,7,1,1);r('#ff9aa8',10,7,1,1);}
 if(o.band&&!up){r(o.band,4,3,8,1);}
 return GP_SPR[k]=cv.toDataURL();}
function gpHeroLook(){const f=S.meta&&S.meta.pg==='f';return f?{hair:'#7a4a2b',skin:'#ffdcc0',top:'#ffffff',pants:'#5a6fb5',shoe:'#ff6f91',cap:'#ff6f91',brim:'#d94f73',long:1,pack:'#ffc2d4'}:{hair:'#3a2a22',skin:'#ffdcc0',top:'#4d9cff',pants:'#3a4a7a',shoe:'#e8e8ee',cap:'#e8434a',brim:'#b3262d',long:0,pack:'#3b5f9e'};}

// ---------- 열기 / 닫기 ----------
function gpOpen(gi,resume){
 const th=GP_THEMES[gi];if(!th)return false;gpCss();gpClose(true);
 if(!resume||!GP||GP.gi!==gi||!GP.keep){GP={gi,scene:'out',x:th.out.start[0],y:th.out.start[1],dir:'up',chk:{},fr:0};}
 if(window.__castleInit&&gi===9){Object.assign(GP,window.__castleInit);window.__castleInit=null;}
 GP.open=true;GP.keep=true;GP.busy=false;GP.q=[];GP.dlg=null;
 GP.held=[];GP.pend=-1;GP.just=false;GP.path=[];GP.ptalk=null;GP.last=0;GP._sk=null;
 GP.D={on:false,pages:[],pi:0,ch:[],shown:0,lastN:-1,state:'',opt:{},sel:0};
 const w=document.createElement('div');w.className='gpWrap '+(th.cls||'');w.id='gpWrap';
 w.innerHTML=`<div class=gpBox><div class=gpHead><h3 id=gpTt></h3><button type=button tabindex=-1 class="gpChip gpChipB" id=gpC1>🃏 덱</button><button type=button tabindex=-1 class="gpChip gpChipB" id=gpC2>🛡️ 스킬</button><button type=button tabindex=-1 class="gpChip gpChipB gfPadTog">⌨ 키패드</button><button type=button tabindex=-1 class="gpChip gpChipB gfFsBtn" aria-label="전체 화면">🖥 전체</button><button class=gpX id=gpX aria-label=닫기>✕</button></div>
 <div class=gpStage id=gpStage><canvas id=gpCv width=${GP_C*GP_T} height=${GP_R*GP_T}></canvas><div class=gpEnt id=gpEnt></div><div class=gpFade id=gpFade></div><div class="gf-box" id=gpBx><span id=gpTx></span><i class="gf-more" id=gpMore>▼</i></div><div class="gf-menu" id=gpMn></div></div>
 <div class="gf-pad"><div class="gf-joy" id=gpJoy aria-label="이동 조이스틱"><span class="ja u">▲</span><span class="ja d">▼</span><span class="ja l">◀</span><span class="ja r">▶</span><div class="gf-knob"></div></div>${gfDpadHTML()}<div class="gf-ab"><button data-k="b">B</button><button data-k="a">A</button></div></div>
 <div class=gpHint><span class=pc>방향키·WASD 이동 · 스페이스/Enter/Z 말 걸기·확인 · X/Esc 취소 · </span>터치는 아래 빈 공간 아무 데나 눌러 조이스틱(⌨ 키패드 버튼으로 십자키 전환), 화면을 톡 누르면 그 자리까지 자동 이동, 꾹 누른 채 끌면 그 방향으로 걸어요</div></div>`;
 document.body.appendChild(w);
 document.body.classList.add('gpOn');
 try{gfPadApply();}catch(e){}GP.box=w.querySelector('.gpBox');GP.cv=$('#gpCv');GP.el=$('#gpStage');GP.ent=$('#gpEnt');GP.bx=$('#gpBx');GP.tx=$('#gpTx');GP.mo=$('#gpMore');GP.mn=$('#gpMn');
 const fitBox=()=>{try{if(!GP||!GP.box)return;const z=(typeof FIT!=='undefined'&&FIT&&FIT.z)||1,vh=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vh'))||innerHeight/z,vw=innerWidth/z;
  const hh=s=>{const e=GP.box.querySelector(s);return e&&getComputedStyle(e).display!=='none'?e.offsetHeight:0;};
  const pd=GP.box.querySelector('.gf-pad'),padH=pd&&getComputedStyle(pd).position==='fixed'?0:150;
  const used=hh('.gpHead')+padH+hh('.gpHint')+30,w=Math.floor((vh-used)*GP_C/GP_R);
  GP.box.style.width=w>=vw?'100%':Math.max(220,w)+'px';}catch(e){}};
 const fit=()=>{fitBox();if(GP&&GP.el){GP.el.style.setProperty('--tw',(GP.el.clientWidth/GP_C)+'px');GP.box.style.setProperty('--gs',(GP.el.clientWidth/160).toFixed(3));try{gpMonRefit();}catch(e){}}};
 try{GP.ro=new ResizeObserver(fit);GP.ro.observe(GP.el);}catch(e){}
 $('#gpX').onclick=()=>{sfx('tap');gpClose();};
 $('#gpC1').onclick=()=>{if(GP&&GP.open){sfx('tap');gpLeave('deck');}};
 $('#gpC2').onclick=()=>{if(GP&&GP.open){sfx('tap');gpLeave('skill');}};
 GP.rz=()=>fit();window.addEventListener('resize',GP.rz);
 GP.bx.onclick=()=>gpAdvance();
 gpBindInput(w);
 GP.kh=e=>gpKd(e);window.addEventListener('keydown',GP.kh,true);GP.ku=e=>gpKu(e);window.addEventListener('keyup',GP.ku,true);
 GP.tm=setInterval(()=>{if(!GP||!GP.open||document.hidden||document.documentElement.classList.contains('gpSleep'))return;GP.fr=(GP.fr+1)%4;gpDrawMap();},420);
 gpBuild(true);fit();GP.raf=requestAnimationFrame(gpLoop);if(gi===9)castleIntro();return true;}
function gpClose(silent){
 if(GP){clearInterval(GP.tm);clearInterval(GP.tw);try{GP.ro&&GP.ro.disconnect();}catch(e){}if(GP.kh)window.removeEventListener('keydown',GP.kh,true);cancelAnimationFrame(GP.raf);if(GP.ku)window.removeEventListener('keyup',GP.ku,true);if(GP.blur)window.removeEventListener('blur',GP.blur);if(GP.rz)window.removeEventListener('resize',GP.rz);GP.open=false;GP.dlg=null;}
 document.documentElement.classList.remove('gpSleep');document.body.classList.remove('gpOn');const w=document.getElementById('gpWrap');if(w)w.remove();
 if(!silent&&GP)GP.keep=false;}

// ===== 하드 모드 체육관: 같은 컨셉의 어려운 퍼즐 (GP_THEMES[10+체육관번호]) =====
const gpBi=()=>{const t=GP_THEMES[GP.gi];return t&&t.base!=null?t.base:GP.gi;};
const gpG=()=>GYMS[gpBi()];
const gpWon=()=>{const t=GP_THEMES[GP.gi],me=S.meta;return t&&t.hard?!!(me.hard&&me.hard[5+t.base]):!!me.gyms[GP.gi];};
function hgEnter(hi){const gi=10+(hi-5);if(GP_THEMES[gi]){try{gpOpen(gi);return;}catch(e){console.error('hard gym popup',e);try{gpClose();}catch(_){}}}startBattle(-1,hi);}
/*HZ_BEGIN*/
const GP_HARD_IN={"rock":{"title":"하드 · 바위 체육관","sub":"좁은 통로를 막은 구덩이 셋 — 바위를 밀어 길을 만들어요","start":[7,13],"cols":15,"rows":15,"puz":{"boulders":[[2,11],[2,9],[2,12],[11,12]]},"map":["WWWWWWWWWWWWWWW","MMNMMMMMMMMMNMM","Pk.....r.....kP","RR.....r.....RR","RRRRRRR.RRRRRRR","RRRRRRRhRRRRRRR","RRRRRRRhRRRRRRR","RRRRRRRhRRRRRRR","R.............R","R....RR.......R","RR...R.R......R","R....R........R","R....R.R......R","R.R...R..R....R","WWWWWWWDWWWWWWW"],"hint":["바위가 훨씬 많아졌다…!\n좁은 통로 앞에 구덩이가 세 개나 뚫려 있다.\n바위는 밀 수만 있으니, 구석에 박히지 않게 순서를 잘 생각하자!\n(막히면 위쪽 🔄 바위 리셋)"],"monsIn":[[74,3,2],[75,11,2],[111,10,3],[185,4,3]]},"wave":{"title":"하드 · 물결 체육관","sub":"수문 여섯 개로 네 줄의 물길을 한꺼번에 열어요","start":[7,15],"cols":15,"rows":17,"puz2":{"sx":2,"valves":[{"id":"R","x":1,"y":5,"col":"#ff5a5a","name":"빨강"},{"id":"Y","x":13,"y":8,"col":"#ffd23f","name":"노랑"},{"id":"B","x":1,"y":14,"col":"#4aa8ff","name":"파랑"},{"id":"G","x":13,"y":9,"col":"#5adb6a","name":"초록"},{"id":"P","x":1,"y":11,"col":"#c37aff","name":"보라"},{"id":"O","x":13,"y":12,"col":"#ff9a3c","name":"주황"}],"ch":[{"y":13,"by":["R","B","O"]},{"y":10,"by":["R","Y","O"]},{"y":7,"by":["G","P","O"]},{"y":4,"by":["Y","G","O"]}]},"map":["WWWWWWWWWWWWWWW","MMNMMMMMMMMMNMM","Pc.....r.....cP","ww.....r.....ww","wwvvvvvvvvvvvww","w.............w","w.............w","wwvvvvvvvvvvvww","w.............w","w.............w","wwvvvvvvvvvvvww","w.............w","w.............w","wwvvvvvvvvvvvww","w.............w","w.............w","WWWWWWWDWWWWWWW"],"hint":["수문이 여섯 개, 물길이 네 줄이다!\n물길 양옆 램프에는 그 물길을 움직이는 수문 색이 표시돼 있어.\n수문은 같은 구역 안에서만 돌릴 수 있고, 켠 수문이 홀수 개인 물길만 열린대.\n물길을 모두 한꺼번에 열어야 관장에게 갈 수 있어!"],"monsIn":[[74,3,2],[75,11,2]]},"elec":{"title":"하드 · 전기 체육관","sub":"빠른 길을 계산해 발판을 밟고, 패널의 비밀을 풀어요","start":[7,13],"cols":15,"rows":15,"puz3":{"plates":[[1,11],[13,11],[9,12],[4,13]],"gate1":[11,9],"gate2":[7,4],"panels":[[2,6,1],[4,6,2],[6,6,3],[8,6,4],[10,6,5],[12,6,6]],"tog":[[0,1],[0,1,2],[1,2,3],[2,3,4],[3,4,5],[4,5]],"init":[1,0,1,0,0,0],"ms":3300},"map":["WWWWWWWWWWWWWWW","MMNMMMMMMMMMNMM","Pk.....r.....kP","RR.....r.....RR","RRRRRRRGRRRRRRR","RR...........RR","RR...........RR","RR...........RR","RRRRRRRRRRRrRRR","RRRRRRRRRRRGRRR","R...R.......R.R","Rp..R.R......pR","R...R..RRp....R","R...p.........R","WWWWWWWDWWWWWWW"],"hint":["발판 네 개를 3초 안에 모두 밟아야 전류가 이어진대!\n벽을 피해 가장 빨리 도는 순서를 계산해 보자.\n(위쪽 패널은 누르면 자신과 양옆 패널의 불이 함께 바뀐다고 해…)"],"monsIn":[[81,3,2],[100,11,2],[25,4,3],[179,10,3]]},"forest":{"title":"하드 · 숲 체육관","sub":"그루터기의 단서로 버섯이 빛날 순서를 추리해요","start":[7,13],"cols":15,"rows":15,"puz4":{"shrooms":[[10,9,"#ff5a6a"],[4,8,"#ffd23f"],[7,10,"#5ab4ff"],[4,11,"#c37aff"],[10,12,"#5adb6a"]],"stump":[6,12],"gate":[7,5],"fixed":[1,4,3,2,0],"clues":["반딧불이가 그루터기 위에서 속삭인다…\n「다섯 버섯은 단 하나의 순서로만 빛난단다.」\n「빨강·노랑·파랑·보라·초록, 내가 아는 단서를 알려 줄게.」","🍄 단서\n1. 노랑은 파랑보다 먼저 빛나요.\n2. 빨강은 파랑이 빛난 바로 다음에 빛나요.\n3. 보라는 빨강보다 먼저 빛나요.\n4. 노랑과 파랑은 서로 이어서 빛나지 않아요.\n5. 초록은 2번째로 빛나요.","「순서가 틀리면 버섯이 시들어 처음부터 다시야.\n단서를 모두 만족하는 순서는 딱 하나뿐이란다!」"]},"map":["WWWWWWWWWWWWWWW","MMNMMMMMMMMMNMM","Pk.....r.....kP","RR.....r.....RR","R,.....r.....,R","wwwwwwwTwwwwwww","R,.....r.....,R","R,.t...r...t.,R","R,.....r.....,R","R,.....r.....,R","R,.....r.....,R","R,.....r.....,R","R,.t...r...t.,R","R,.....r.....,R","WWWWWWWDWWWWWWW"],"hint":["버섯이 다섯 개나 된다…!\n그루터기에게 말을 걸면 빛나는 순서의 단서를 알려 준대.\n단서를 모두 만족하는 단 하나의 순서를 추리해 보자!"],"monsIn":[[69,3,2],[46,11,2],[114,2,4],[12,12,4]]},"mist":{"title":"하드 · 안개 체육관","sub":"시야가 거의 닫힌 안개 미로 — 함정을 피해 길을 찾아요","start":[7,15],"cols":15,"rows":17,"puz5":1,"fogR":0.55,"map":["WWWWWWWWWWWWWWW","MMNMMMMMMMMMNMM","Pk.....r.....kP","RR.....r.....RR","RRRRRRR.RRRRRRR","R.....R.......R","R.RRR.R.R.RRR.R","R...R..xR.....R","R.R.R.R.R.R.RxR","R.xx....R.....R","R.R.R.RRRRRRR.R","R.R.....R...R.R","R.RRR.R.R.R.R.R","R.R..xR...R...R","R.R.R.RRRRR.R.R","R.........x.R.R","WWWWWWWDWWWWWWW"],"hint":["안개가 훨씬 짙어졌다… 시야가 아주 좁아!\n지름길처럼 보이는 곳일수록 바닥이 희미하게 일렁인다.\n잘못 밟으면 입구로 돌아오니, 길을 잘 외우자."],"monsIn":[[41,3,2],[200,11,2]]},"dream":{"title":"하드 · 환상 체육관","sub":"거울 미궁 속 짝꿍 발판을 이어 출구를 찾아요","start":[7,15],"cols":15,"rows":17,"puz6":1,"map":["WWWWWWWWWWWWWWW","MMNMMMMNMMMMNMM","Pk.....r.....kP","Y..z...r...z..Y","YYYYYYY.YYYYYYY","YY..Y.Y.Y@.YYYY","Y..%&YY..Y..YYY","Y.YYYY..Y..YY.Y","Y.....Y$..Y.Y.Y","Y...YY.YYYY.Y.Y","Y.YYY...YY$.Y.Y","YY.Y.....YYY%YY","Y.#Y.Y.....Y#YY","YY.Y@.YY&Y.YYYY","YYYYYYY..Y....Y","YY..Y....Y.YYYY","WWWWWWWDWWWWWWW"],"hint":["거울 벽이 방을 잘게 나누고 있다…\n발판은 같은 모양끼리 짝꿍이라서, 밟으면 반대편으로 순간이동해!\n어느 짝꿍을 어떤 순서로 밟아야 위로 갈 수 있을지 생각해 보자."],"monsIn":[[35,3,2],[39,11,2]]},"fire":{"title":"하드 · 불꽃 체육관","sub":"징검돌은 한 번 밟으면 가라앉아요 — 수정 다섯 개를 모두 모아요","start":[7,13],"cols":15,"rows":15,"puz7":{"gate":"G","gy":3,"need":5},"map":["WWWWWWWWWWWWWWW","MMNMMMMNMMMMNMM","Pk.....r.....kP","wGGGGGGGGGGGGGw","w~~^~~~~~~~^~~w","w~^^~~~~~~~~~~w","w~^~~~~~~~^~~~w","w^!~^~~~~~~~~~w","w^^^!~~!^^~^~~w","w^^^^^^^~^~~~~w","w!~~!^~~~^^~~~w","w^^^^^~~~^~~~~w","w......r......w","w.k.........k.w","WWWWWWWDWWWWWWW"],"hint":["불씨 수정이 다섯 개다!\n징검돌은 한 번 밟고 떠나면 가라앉아 다시 못 밟는대.\n수정을 모두 모은 뒤 위쪽 철창 앞까지 닿는 길을 미리 그려 보자!\n용암에 빠지면 처음부터 다시!"],"monsIn":[[77,3,2],[58,11,2],[126,2,12],[240,12,12]]},"dragon":{"title":"하드 · 용 체육관","sub":"다섯 개의 비늘 보주를 석판의 색 순서와 똑같이 맞춰요","start":[7,13],"cols":15,"rows":15,"puz8":{"gy":3,"dials":[[3,8],[5,8],[7,8],[9,8],[11,8]],"plaque":[5,4],"rules":[[1,0,3,3,2],[0,1,3,2,0],[0,0,1,3,0],[0,0,0,1,0],[0,1,1,1,1]],"init":[1,0,3,3,3],"target":[0,2,3,1,0]},"map":["WWWWWWWWWWWWWWW","MMNMMMMNMMMMNMM","PA.....r.....AP","wGGGGGGGGGGGGGw","w......r......w","w..A...r...A..w","w......r......w","w......r......w","w......r......w","w......r......w","w.k....r....k.w","w..A...r...A..w","w......r......w","w......r......w","WWWWWWWDWWWWWWW"],"hint":["비늘 보주가 다섯 개다!\n보주를 돌리면 다른 보주도 함께 돌아가는데, 어느 보주가 어디에 영향을 주는지 살펴보자.\n석판의 색 순서와 똑같이 맞추면 봉인이 풀려!"],"monsIn":[[148,2,5],[445,12,5],[373,2,12],[887,12,12]]},"champion":{"title":"하드 · 챔피언의 전당","sub":"여덟 배지의 불을 모두 밝혀야 챔피언의 문이 열려요","start":[7,13],"cols":15,"rows":15,"puzH":{"init":[1,0,0,1,0,0,0,0],"gate":[7,4]},"map":["WWWWWWWWWWWWWWW","MMNMMMMNMMMMNMM","P.....ddd.....P",".P.....r.....P.","WWWWWWWXWWWWWWW","0......r......7",".P.....r.....P.","1...k..r..k...6",".P.....r.....P.","2......r......5",".P.....r.....P.","3......r......4",".......r.......",".......r.......","WWWWWWWDWWWWWWW"],"hint":["여덟 개의 배지가 둥글게 이어져 있다.\n배지를 누르면 자신과 양옆 배지의 불이 함께 켜지거나 꺼져!\n8개의 불을 모두 밝히면 챔피언의 문이 열려."],"monsIn":[[3,3,3],[65,11,3],[248,2,12],[94,12,12]]}};
(function gpMakeHard(){for(let k=0;k<9;k++){const b=GP_THEMES[k];if(!b)continue;const hd=GP_HARD_IN[b.key];if(!hd)continue;const mi=hd.monsIn;delete hd.monsIn;
 GP_THEMES[10+k]=Object.assign({},b,{hard:1,base:k,in:hd,monsIn:[],swimIn:[],leader:Object.assign({},b.leader,{x:7,y:2,px:8,py:2})});}})();
/*HZ_END*/
function gpChampRows(){const sc=GP.sc,Q=GP.puzH,P=sc.puzH;sc.map=sc.map0.slice();if(Q.open){const [gx,gy]=P.gate;sc.map[gy]=sc.map[gy].slice(0,gx)+'r'+sc.map[gy].slice(gx+1);}}
function gpChampSetup(sc){const P=sc.puzH;if(!sc.map0)sc.map0=sc.map.slice();if(!GP.puzH)GP.puzH={on:P.init.slice(),open:false};GP.hzB=GP.puzH.on;
 for(let y=0;y<sc.map0.length;y++)for(let x=0;x<sc.map0[y].length;x++){const c=sc.map0[y][x];if(c>='0'&&c<='7'){GP.solid[x+','+y]=1;GP.act[x+','+y]={k:'hzb:'+c};}}
 gpChampRows();}
function gpChampPress(c){const Q=GP.puzH;if(!Q)return;if(Q.open){gpToast('봉인은 이미 풀렸어요');return;}
 [c,(c+7)%8,(c+1)%8].forEach(i=>{Q.on[i]=Q.on[i]?0:1;});GP.hzB=Q.on;const all=Q.on.every(Boolean);
 if(all){Q.open=true;gpChampRows();}gpDrawMap();try{sfx(all?'rare':'tap');}catch(e){}
 gpToast(all?'🏆 8개의 배지가 모두 빛나요! 챔피언의 문이 열렸어요':'배지 불빛 '+Q.on.filter(Boolean).length+'/8');}
function gymEnter(i){if(GP_THEMES[i]){try{gpOpen(i);return;}catch(e){console.error('gym popup',e);try{gpClose();}catch(_){}}}startBattle(i);}

// ---------- 포켓몬 크기·도트 ----------
// 끝없는 모험 '필드 모험'의 야생 포켓몬과 같은 방식: 투명 여백을 자른 도트 그림을 도감 키(ht)에 비례한 크기(monFieldH)로,
// 화면 한 칸에 맞는 정수 배율로 그려서 도트가 선명하게 보여요. 키가 큰 포켓몬은 칸 위로 솟고, 작은 포켓몬은 칸 안에 쏙 들어가요.
function gpMonHTML(id){return `<span class=gpMF data-mid="${id}"></span>`;} // 그림이 준비될 때까지는 보이지 않다가, 준비되면 키에 맞는 크기로 한 번에 나타나요
function gpMonFallback(w){ // 그림을 못 불러오면 그 포켓몬은 그냥 나오지 않아요 (놓인 칸도 비워 줘서 지나다닐 수 있어요)
 try{w.dataset.k='x';const e=w.closest('.gpE');if(e&&!e.classList.contains('gpPet')){const x=Math.round(parseFloat(e.style.left)/100*GP_C),y=Math.round(parseFloat(e.style.top)/100*GP_R);if(GP&&GP.solid)delete GP.solid[x+','+y];if(GP&&GP.act)delete GP.act[x+','+y];e.remove();}}catch(err){}}
function gpMonRefit(){try{if(!GP||!GP.open||!GP.el||!GP.ent)return;const K=window.__MONKIT;if(!K)return;const monSpr=K.monSpr,monSized=K.monSized;const tw=GP.el.clientWidth/GP_C;if(!(tw>0))return;const ke=Math.max(1,Math.round(tw/16));let pend=0;const giveUp=(GP.mfn||0)>=80;
 GP.ent.querySelectorAll('.gpMF').forEach(w=>{const id=+w.dataset.mid,u=spriteURL(id,'front'),sp=monSpr(u),st=K.SPRC[u];
  if(!sp){if(st&&st.bad||giveUp){if(w.dataset.k!=='x')gpMonFallback(w);}else pend++;return;}
  if(!sp.trim){if(w.dataset.k!=='x')gpMonFallback(w);return;}
  const key=ke+'|'+id;if(w.dataset.k===key)return;const rs=monSized(sp,id,'normal',ke);if(!rs){gpMonFallback(w);return;}w.dataset.k=key;
  const c=document.createElement('canvas');c.width=rs.w;c.height=rs.h;c.getContext('2d').drawImage(rs.cv,0,0);c.className='gpMonC';
  c.style.width=(rs.w/ke/16*100).toFixed(2)+'%';c.style.aspectRatio=rs.w+'/'+rs.h;w.innerHTML='';w.appendChild(c);w.classList.add('on');});
 clearTimeout(GP.mft);if(pend){GP.mfn=(GP.mfn||0)+1;GP.mft=setTimeout(gpMonRefit,120);}}catch(e){}}

// ---------- 포켓몬에게 말 걸기: 울음소리와 행동이 대사창으로 ----------
function gpMonAct(e,id,x,y){GP.solid[x+','+y]=1;GP.act[x+','+y]={k:'mon:'+id+':'+x+':'+y};if(e){GP.monEl=GP.monEl||{};GP.monEl[x+','+y]=e;}}
const GP_MON_DO={
 '노말':['{n}은(는) 고개를 갸웃하며 {me}을(를) 올려다본다.','{n}은(는) 꼬리를 살랑살랑 흔든다.','{n}은(는) 폴짝폴짝 뛰며 반가워한다.'],
 '불꽃':['{n}의 몸에서 작은 불씨가 톡톡 튀어 오른다.','{n}은(는) 따뜻한 숨을 후우 내쉰다.','{n}의 불꽃이 기쁜 듯 활활 커졌다!'],
 '물':['{n}은(는) 물방울을 퐁퐁 내뿜는다.','{n}의 몸에서 물이 촉촉하게 반짝인다.','{n}은(는) 첨벙첨벙 장난을 친다.'],
 '풀':['{n}의 잎사귀가 살랑살랑 흔들린다.','{n}은(는) 햇볕을 쬐며 기분 좋게 몸을 편다.','{n}의 몸에서 싱그러운 풀 냄새가 난다.'],
 '전기':['{n}의 몸에서 파직! 하고 작은 불꽃이 튄다.','{n}의 털이 정전기로 곤두섰다!','{n}은(는) 찌릿찌릿 전기를 모으고 있다.'],
 '얼음':['{n}이(가) 내쉰 숨이 하얗게 얼어붙는다.','{n}의 몸에서 차가운 냉기가 솔솔 흘러나온다.','{n}은(는) 반짝이는 얼음 가루를 흩날린다.'],
 '격투':['{n}은(는) 주먹을 불끈 쥐고 자세를 잡는다.','{n}은(는) 씩씩하게 몸을 풀고 있다.','{n}은(는) 허공에 힘찬 정권 찌르기를 날린다!'],
 '독':['{n}에게서 보글보글 수상한 냄새가 올라온다.','{n}은(는) 슬금슬금 {me}의 눈치를 살핀다.','{n}의 몸에서 보라색 거품이 부글거린다.'],
 '땅':['{n}은(는) 발로 땅을 툭툭 긁는다.','{n}의 발밑에서 흙먼지가 폴폴 일어난다.','{n}은(는) 든든하게 땅을 딛고 서 있다.'],
 '비행':['{n}은(는) 날개를 퍼덕이며 바람을 일으킨다.','{n}은(는) 하늘을 보며 포르르 몸을 떤다.','{n}의 깃털이 바람에 살랑살랑 흔들린다.'],
 '에스퍼':['{n}의 눈이 반짝 빛나며 주변이 일렁인다.','{n}은(는) {me}의 마음을 읽은 듯 가만히 바라본다.','{n} 주위에 작은 물건들이 둥실 떠오른다.'],
 '벌레':['{n}은(는) 더듬이를 쫑긋 세우고 살피고 있다.','{n}은(는) 부지런히 꿈틀꿈틀 움직인다.','{n}은(는) 날갯짓 소리를 내며 맴돈다.'],
 '바위':['{n}은(는) 묵직하게 버티고 서 있다.','{n}의 몸에서 돌 부딪히는 소리가 달그락 난다.','{n}은(는) 꿈쩍도 하지 않고 {me}을(를) 바라본다.'],
 '고스트':['{n}이(가) 스르륵 나타났다 사라진다.','{n}은(는) 으스스하게 웃으며 둥실둥실 떠다닌다.','{n}의 눈이 어둠 속에서 번쩍 빛났다!'],
 '드래곤':['{n}은(는) 위풍당당하게 {me}을(를) 내려다본다.','{n}의 숨결에서 강한 기운이 느껴진다.','{n}은(는) 커다란 몸을 천천히 일으킨다.'],
 '악':['{n}은(는) 날카로운 눈빛으로 {me}을(를) 살핀다.','{n}은(는) 씨익 웃으며 한 발 다가온다.','{n}은(는) 그림자처럼 살금살금 움직인다.'],
 '강철':['{n}의 몸이 철컥철컥 소리를 낸다.','{n}의 단단한 몸이 반짝 빛난다.','{n}은(는) 묵직한 걸음으로 쿵쿵 걷는다.'],
 '페어리':['{n} 주위에 반짝이는 빛가루가 흩날린다.','{n}은(는) 폴짝 뛰며 {me}에게 다가온다.','{n}은(는) 방긋 웃으며 몸을 흔든다.']};
function gpHan(w,a,b){const c=String(w).charCodeAt(String(w).length-1);return (c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b;}
function gpCry(m){const nm=(m.name||'').replace(/[^가-힣]/g,'')||'꾸';const a=nm.length>=3?nm.slice(0,2):nm;const v=m.id%4;
 return v===0?a+a+'!':v===1?a+'~! '+a+'!':v===2?a+'! '+a+'?':a+a+'~!';}
/* 포켓몬마다 알맞은 행동 대사 (없으면 타입별 대사 + 크기 문장) */
const GP_MON_ACT={
 74:'{n}은(는) 데굴데굴 굴러서 {me}의 발치에 톡 부딪혔다.',75:'{n}은(는) 단단한 몸으로 데굴데굴 굴러다닌다.',111:'{n}은(는) 뿔을 땅에 쿵쿵 박으며 힘자랑을 한다.',185:'{n}은(는) 나무인 척 꼼짝 않고 있다가 슬쩍 눈을 떴다!',76:'{n}은(는) 바위처럼 웅크리고 있다가 데구르르 굴러 왔다.',
 183:'{n}은(는) 꼬리 끝의 물방울 공을 통통 튕기며 놀고 있다.',54:'{n}은(는) 머리를 감싸 쥐고 끙끙거린다. 두통이 있는 모양이다…',131:'{n}은(는) 부드러운 노랫소리를 내며 {me}를 등에 태우고 싶은 듯 바라본다.',118:'{n}은(는) 꼬리지느러미를 하늘하늘 흔들며 헤엄친다.',116:'{n}은(는) 작은 몸을 뱅글 돌리며 물을 쏘았다.',129:'{n}은(는) 첨벙첨벙 튀어 오르지만… 아무 일도 일어나지 않았다.',120:'{n}의 중심부 코어가 일곱 빛깔로 반짝반짝 빛난다.',
 81:'{n}은(는) 위잉— 하는 자석 소리를 내며 둥실 떠 있다.',100:'{n}은(는) 몬스터볼인 척하다가 {me}를 보고 데굴 굴렀다.',179:'{n}의 솜털이 정전기로 부풀고 꼬리 끝 구슬이 반짝인다.',25:'{n}의 볼 주머니에서 찌릿찌릿 전기가 튀었다!',135:'{n}의 털이 뾰족뾰족 곤두서며 파지직 번개가 튄다.',
 69:'{n}은(는) 덩굴 채찍을 휘리릭 흔들어 보였다.',46:'{n}의 등에 난 버섯이 포슬포슬 포자를 날린다.',102:'{n}의 알들이 서로 이야기하듯 또르르 흔들린다.',12:'{n}은(는) 날개를 팔랑이며 비늘가루를 반짝반짝 흩뿌린다.',114:'{n}의 덩굴 사이로 눈이 반짝 빛났다. 어디까지가 몸인지 알 수 없다.',43:'{n}은(는) 뚜벅뚜벅 걸어 다니며 {me}를 따라온다.',
 109:'{n}의 몸에서 몽글몽글 가스가 피어오른다.',200:'{n}은(는) 으스스하게 울며 {me}를 겁주려 한다. 하지만 어딘가 귀엽다.',92:'{n}은(는) 가스 몸을 흔들며 {me}를 핥으려는 듯 다가온다.',41:'{n}은(는) 눈이 없지만 초음파로 {me}의 위치를 정확히 찾아냈다.',88:'{n}이(가) 지나간 자리에 질퍽질퍽 보라색 자국이 남았다.',93:'{n}은(는) 벽을 슥 통과했다가 다시 나타나 놀라게 했다!',
 196:'{n}의 이마 보석이 반짝 빛나며 {me}의 마음을 읽었다.',63:'{n}은(는) 꾸벅꾸벅 졸다가 문득 눈을 떴다. 하루 대부분을 잔다고 한다.',35:'{n}은(는) 폴짝폴짝 춤추듯 뛰어올랐다.',39:'{n}은(는) 귀여운 노래를 부르며 {me}를 재우려 한다.',64:'{n}은(는) 숟가락을 들어 올려 {me}의 마음을 읽는 듯하다.',122:'{n}은(는) 보이지 않는 벽을 짚으며 열심히 팬터마임을 한다.',65:'{n}은(는) 숟가락 두 개를 반짝 빛내며 조용히 눈을 감는다. 대단한 두뇌의 위엄이다.',
 219:'{n}의 껍데기에서 열기가 후끈후끈 올라온다. 가까이 가면 뜨겁다!',218:'{n}은(는) 뜨거운 용암 같은 몸을 꿀렁꿀렁 움직이며 다가온다.',77:'{n}은(는) 불꽃 갈기를 휘날리며 앞발로 땅을 구른다.',58:'{n}은(는) 꼬리를 흔들며 {me}의 주위를 빙글빙글 돈다.',126:'{n}의 몸에서 불꽃이 쉬익 하고 뿜어져 나온다.',240:'{n}은(는) 입에서 작은 불꽃을 퐁퐁 내뿜으며 재채기를 했다.',59:'{n}은(는) 늠름하게 짖으며 {me}와 함께 달리고 싶은 듯하다.',
 230:'{n}은(는) 소용돌이를 일으키며 우아하게 몸을 돌렸다.',147:'{n}은(는) 긴 몸을 뱅글뱅글 감으며 {me}에게 안겼다.',148:'{n}의 구슬이 반짝이고 주변에 신비로운 바람이 일었다.',330:'{n}은(는) 날개를 비벼 모래바람 같은 노래를 불렀다.',130:'{n}은(는) 거대한 몸을 휘감으며 사납게 포효했다!',445:'{n}은(는) 지느러미 날개로 바람을 가르며 날카롭게 울었다.',373:'{n}은(는) 날개를 활짝 펴고 하늘로 날아오를 준비를 한다.',887:'{n}은(는) 고요히 {me}를 바라보다 유령처럼 스르륵 물러났다.',149:'{n}은(는) 작은 날개로 가볍게 날아올라 {me} 주위를 한 바퀴 돌았다.',
 6:'{n}은(는) 꼬리의 불꽃을 활활 키우며 하늘을 향해 불을 뿜었다!',9:'{n}은(는) 등의 대포를 철컥 움직이며 물줄기를 한 번 쏘았다.',3:'{n}의 등에 핀 큰 꽃에서 달콤한 향기가 퍼진다.',248:'{n}은(는) 쿵 하고 발을 구르며 땅을 울렸다.',94:'{n}은(는) {me}의 그림자 뒤에서 씨익 웃다가 사라졌다.',448:'{n}은(는) 파동을 느끼며 {me}의 기운을 조용히 읽는다.',
 87:'{n}의 몸에서 차가운 냉기가 번지며 바닥이 살짝 얼었다.',473:'{n}은(는) 거대한 엄니로 땅을 쿵 두드렸다. 땅이 울린다!',365:'{n}은(는) 엄니로 얼음을 깨며 몸을 굴려 보였다.',68:'{n}은(는) 네 개의 팔로 힘자랑 포즈를 취했다!',95:'{n}은(는) 긴 바위 몸을 꿈틀거리며 땅속에서 우르릉 소리를 냈다.',534:'{n}은(는) 콘크리트 기둥을 휘두르며 씩씩하게 균형을 잡는다.',
 197:'{n}의 몸의 고리 무늬가 어둠 속에서 은은하게 빛난다.',169:'{n}은(는) 소리 없이 날갯짓하며 {me} 주위를 맴돈다.',354:'{n}은(는) 소름 끼치게 웃으며 지퍼 입을 열었다 닫았다.',212:'{n}은(는) 집게를 철컥철컥 부딪치며 위협한다.',376:'{n}의 네 개의 뇌가 척척 계산하는 듯 눈이 빛난다.',
 384:'{n}은(는) 하늘 높은 곳에서 {me}를 내려다보며 길게 울었다.',249:'{n}이(가) 날개를 한 번 펄럭이자 거센 바람이 불었다.',483:'{n}의 몸이 철컥 울리며 시간이 느려진 듯한 기분이 든다.',487:'{n}은(는) 기이한 소리로 포효했고 주위의 그림자가 일렁인다.',150:'{n}은(는) 아무 말 없이 {me}의 마음속을 들여다보는 듯하다.'};
/* 크기별 보조 문장 (도감 키 기준) */
function gpMonSizeLine(m){const h=+m.ht||0;
 if(h>=4)return '올려다보느라 고개가 아플 만큼 거대하다! ('+h+'m)';
 if(h>=2.4)return '{me}보다 훨씬 커서 올려다봐야 한다. ('+h+'m)';
 if(h>0&&h<=0.4)return '너무 작아서 발밑을 조심해야 한다. ('+h+'m)';
 return '';}
/* 포켓몬마다 다른 울음소리(소리): 몸무게가 무거울수록 낮고, 타입에 따라 음색이 달라요 */
function gpCrySfx(id){try{
 if(!(S.meta&&S.meta.settings&&S.meta.settings.sound))return;const m=MON[id];if(!m){sfx('summon');return;}
 const wt=Math.max(.1,+m.wt||10),f0=Math.max(110,Math.min(900,760-210*Math.log10(wt+1))),ty=TYPE_KO[(m.types||[0])[0]]||'노말',n=2+(id%3),big=wt>150;
 const gap=ty==='벌레'||ty==='전기'?.09:big?.26:.15,dir=id%2?1:-1;
 for(let k=0;k<n;k++){const d=k*gap,f=f0*(1+dir*k*.12);
  switch(ty){
   case '전기':tone(f*1.4,.07,'sawtooth',.07,d,f*1.9);noise(.05,.05,4200,d);break;
   case '불꽃':tone(f,.2,'sawtooth',.06,d,f*.7);noise(.18,.06,900,d);break;
   case '물':tone(f,.16,'sine',.09,d,f*1.5);tone(f*1.5,.1,'sine',.04,d+.05,f*2);break;
   case '풀':tone(f*1.1,.14,'triangle',.08,d,f*1.3);noise(.1,.04,3200,d);break;
   case '얼음':tone(f*1.6,.2,'triangle',.07,d,f*1.6);tone(f*3.2,.14,'sine',.03,d+.02);break;
   case '격투':tone(f*.9,.09,'square',.07,d,f*.6);noise(.06,.09,700,d);break;
   case '독':tone(f*.8,.2,'sawtooth',.06,d,f*1.1);tone(f*.82,.2,'sawtooth',.04,d,f*1.15);break;
   case '땅':case '바위':tone(f*.55,.22,'square',.08,d,f*.4);noise(.14,.1,300,d);break;
   case '비행':tone(f*1.3,.09,'triangle',.08,d,f*2.1);break;
   case '에스퍼':tone(f*1.2,.3,'sine',.07,d,f*1.2);tone(f*1.26,.3,'sine',.05,d+.12,f*1.26);break;
   case '벌레':tone(f*1.6,.06,'square',.05,d,f*1.8);tone(f*1.62,.06,'square',.04,d+.03);break;
   case '고스트':tone(f*1.3,.4,'sine',.08,d,f*.6);tone(f*1.3,.4,'sine',.04,d+.14,f*.6);break;
   case '드래곤':tone(f*.7,.4,'sawtooth',.08,d,f*.4);noise(.25,.07,500,d);break;
   case '악':tone(f*.8,.16,'sawtooth',.08,d,f*.5);noise(.08,.05,1500,d);break;
   case '강철':tone(f*1.3,.16,'square',.05,d,f*1.3);noise(.05,.08,5200,d);break;
   case '페어리':tone(f*1.5*(1+k*.2),.14,'sine',.08,d);tone(f*3*(1+k*.2),.1,'sine',.03,d+.02);break;
   default:tone(f,.12,'triangle',.09,d,f*(1+dir*.25));}}
 }catch(e){try{sfx('summon');}catch(e2){}}}
/* 포켓몬 타입에 맞는 행동 애니메이션 */
const GP_ACT_CLS={'전기':'shake','벌레':'shake','물':'sway','풀':'sway','얼음':'sway','독':'sway','페어리':'sway','불꽃':'puff','드래곤':'puff','악':'puff','강철':'puff','바위':'puff','땅':'puff','격투':'puff','고스트':'float','에스퍼':'float','비행':'flutter'};
function gpTalkMon(id,x,y){const m=MON[id];if(!m){return;}
 const dx=x-GP.x,dy=y-GP.y,d=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');try{gpFace(d);}catch(e){}
 const t=TYPE_KO[(m.types||[0])[(GP.mt=(GP.mt||0)+1)%((m.types||[0]).length)]]||'노말',t0=TYPE_KO[(m.types||[0])[0]]||'노말';
 const me=(S.meta&&S.meta.name)||'트레이너';
 const fill=tx=>tx.replace(/\{n\}은\(는\)/g,m.name+gpHan(m.name,'은','는')).replace(/\{n\}이\(가\)/g,m.name+gpHan(m.name,'이','가')).replace(/\{n\}/g,m.name).replace(/\{me\}을\(를\)/g,me+gpHan(me,'을','를')).replace(/\{me\}/g,me).replace(/\{me\}/g,me);
 const list=GP_MON_DO[t]||GP_MON_DO['노말'];
 const act=fill(GP_MON_ACT[id]||list[Math.floor(Math.random()*list.length)]);
 const sz=GP_MON_ACT[id]?'':fill(gpMonSizeLine(m)); // 개별 대사가 없는 포켓몬만 크기 문장을 덧붙여요
 const el=GP.monEl&&GP.monEl[x+','+y];
 if(el){const ac=GP_ACT_CLS[t0]||'';el.className=el.className.replace(/\bgpA-\w+\b/g,'').replace(/\bgpHop\b/g,'').trim();void el.offsetWidth;el.classList.add('gpHop');if(ac)el.classList.add('gpA-'+ac);setTimeout(()=>{try{el.classList.remove('gpHop');el.className=el.className.replace(/\bgpA-\w+\b/g,'').trim();}catch(e){}},900);}
 gpCrySfx(id);
 const pages=[m.name+gpHan(m.name,'이','가')+' 울었다!\n「'+gpCry(m)+'」',act];if(sz)pages.push(sz);
 gpSay(pages);}

// ---------- 장면 구성 ----------
function gpBuild(first){
 const th=GP_THEMES[GP.gi],sc=th[GP.scene],g=gpG();GP.sc=sc;GP.ents=[];GP.monEl={};
 GP_C=sc.cols||13;GP_R=sc.rows||11;if(GP.cv&&(GP.cv.width!==GP_C*GP_T||GP.cv.height!==GP_R*GP_T)){GP.cv.width=GP_C*GP_T;GP.cv.height=GP_R*GP_T;}if(GP.el)GP.el.style.aspectRatio=GP_C+'/'+GP_R;
 $('#gpTt').textContent=th.emoji+' '+sc.title;{const rb0=document.getElementById('gpRst');if(rb0&&!(GP.scene==='in'&&(sc.puz||sc.puz9||sc.puz10||sc.puz11||sc.puz12||sc.puz13)))rb0.remove();}
 $('#gpC1').classList.toggle('ok',!!GP.chk.deck);$('#gpC2').classList.toggle('ok',!!GP.chk.skill);
 $('#gpC1').textContent=(GP.chk.deck?'✔ ':'')+'🃏 덱';$('#gpC2').textContent=(GP.chk.skill?'✔ ':'')+'🛡️ 스킬';
 gpDrawMap();
 const ent=GP.ent;ent.innerHTML='';
 const pos=(e,x,y)=>{e.style.left=(x/GP_C*100)+'%';e.style.top=(y/GP_R*100)+'%';e.style.zIndex=y*10+5;};
 const mk=(cls,html,x,y)=>{const e=document.createElement('div');e.className='gpE '+cls;e.style.width=(100/GP_C)+'%';e.style.height=(100/GP_R)+'%';e.innerHTML=html;pos(e,x,y);ent.appendChild(e);return e;};
 GP.pos=pos;GP.mkEnt=mk;
 const mon=id=>(typeof MON!=='undefined'&&MON[id]);
 GP.solid={};GP.act={};
 if(GP.scene==='out'){
  const dr=gpFind(sc.map,'D');GP.door=dr;
  const sg=document.createElement('div');sg.className='gpSign';if(th.noSign)sg.style.display='none';sg.innerHTML=th.emoji+' '+(gpG()||{n:''}).n;sg.style.cssText+=`left:${(dr[0]-2.7)/GP_C*100}%;top:${1.35/GP_R*100}%;width:${6.4/GP_C*100}%;height:${.95/GP_R*100}%;`;ent.appendChild(sg);
  const dg=document.createElement('div');dg.className='gpDoorGlow';dg.style.cssText=`left:${(dr[0]-.8)/GP_C*100}%;top:${(dr[1]+.2)/GP_R*100}%;width:${1.6/GP_C*100}%;height:${1.6/GP_R*100}%;`;ent.appendChild(dg);
  th.objs.forEach(o=>{mk('gpObj',`<div class=gpPed></div><span class=gpIc>${o.ic}</span><i class=gpLb>${o.label}</i>`,o.x,o.y).style.setProperty('--c',o.col);GP.solid[o.x+','+o.y]=1;GP.act[o.x+','+o.y]={k:o.id};});
  [].forEach(([id,x,y])=>{if(!mon(id))return;gpMonAct(mk('gpSwim',gpMonHTML(id),x,y),id,x,y);});
  [].forEach(([id,x,y])=>{if(!mon(id))return;gpMonAct(mk('gpNpc gpMonE',gpMonHTML(id),x,y),id,x,y);});
  GP.act[dr[0]+','+dr[1]]={k:'door'};
 }else{
  const L=th.leader;
  mk('gpNpc',`<img class="gpSpr${gpAtlasOK()?' gpAtl':''}" src="${gpLeadSpr(gpBi(),'down')}" alt="">`,L.x,L.y);GP.solid[L.x+','+L.y]=1;GP.act[L.x+','+L.y]={k:'leader'};
  if(mon(L.partner)){gpMonAct(mk('gpNpc',`<span class=gpIdle style="display:block;width:100%;height:100%">${gpMonHTML(L.partner)}</span>`,L.px,L.py),L.partner,L.px,L.py);}
  [].forEach(([id,x,y])=>{if(!mon(id))return;gpMonAct(mk('gpSwim',gpMonHTML(id),x,y),id,x,y);});
  [].forEach(([id,x,y])=>{if(!mon(id))return;gpMonAct(mk('gpNpc gpMonE',gpMonHTML(id),x,y),id,x,y);});
  if(th.champion){sc.map.forEach((row,yy)=>{for(let xx=0;xx<row.length;xx++){const c=row[xx];if(c>='0'&&c<='7'){GP.solid[xx+','+yy]=1;GP.act[xx+','+yy]={k:'badge:'+c};}}});}
  if(sc.puz)gpPuzSetup(sc);
  if(sc.puz2)gpWaveSetup(sc);
  if(sc.puz3)gpElecSetup(sc);
  if(sc.puz4)gpForestSetup(sc);
  if(sc.puz7)gpFireSetup(sc);
  if(sc.puz9)gpIceSetup(sc);
  if(sc.puz10)gpSokSetup(sc);
  if(sc.puz11)gpShadeSetup(sc);
  if(sc.puz12)gpBeamSetup(sc);
  if(sc.puz13)gpRuneSetup(sc);
  if(sc.puz8)gpDragonSetup(sc);
  if(sc.puz14)gpChSetup(sc);
  if(sc.puzH)gpChampSetup(sc);
  const ex=gpFind(sc.map,'D');GP.exitAt=ex;GP.act[ex[0]+','+ex[1]]={k:'exit'};
  if(th.castle)sc.map.forEach((row,yy)=>{for(let xx=0;xx<row.length;xx++)if(row[xx]==='U'){GP.solid[xx+','+yy]=1;GP.act[xx+','+yy]={k:'stairs'};}});
  const lb=document.createElement('i');lb.className='gpDoorLb';lb.textContent=(th.castle&&GP.fl>0)?'아래층':'나가기';const dl=mk('gpExit','',ex[0],ex[1]);dl.style.zIndex=1;dl.style.pointerEvents='none';dl.appendChild(lb);lb.style.top='auto';lb.style.bottom='100%';lb.style.marginBottom='1px';lb.style.marginTop='0';lb.style.zIndex='3';
 }
 // 짝꿍 포켓몬 + 주인공
 let pid=25;try{pid=partnerId();}catch(e){}
 if(mon(pid)){GP.pet=mk('gpPet',`<span class=gpIdle style="display:block;width:100%;height:100%">${gpMonHTML(pid)}</span>`,GP.px0=GP.x,GP.py0=GP.y);GP.petPos={x:GP.x,y:GP.y};}else GP.pet=null;
 GP.me=mk('gpP',`<img class="gpSpr${gpAtlasOK()?' gpAtl':''}" src="${gpHeroSpr('down',0,0)}" alt="">`,GP.x,GP.y);
 gpFace(GP.dir);gpFieldInit();
 const tc=document.createElement('div');tc.className='gpTitle';tc.innerHTML=`<b>${th.emoji} ${sc.title}</b><small>${sc.sub}</small>`;GP.el.appendChild(tc);setTimeout(()=>tc.remove(),2300);
 gpMistFx(th);gpDreamFx(th);gpFireFx(th);gpDragonFx(th);gpChampFx(th);gpCastleFx(th);gpForestFx(th);gpElecFx(th);gpWaveFx(th);gpRockFx(th);if(GP.el)GP.el.style.setProperty('--tw',(GP.el.clientWidth/GP_C)+'px');
 GP.mfn=0;gpMonRefit();try{if(GP.rz)GP.rz();}catch(e){}
}
// 끝없는 모험 '필드 모험'에서 쓰는 도트 시트(window.__RLKIT.atlas)의 캐릭터를 그대로 가져와요.
// 한 칸 = 16×16, 줄 0·1·2 = 아래·위·왼쪽 서기, 줄 3·4·5 = 걷기 (오른쪽은 왼쪽을 뒤집어서). 관장은 SPR.lead+체육관번호, 주인공은 kit.hero().
function gpAtlasOK(){try{const k=window.__RLKIT;return !!(k&&k.atlas&&k.atlas.complete&&k.atlas.naturalWidth&&k.spr);}catch(e){return false;}}
const GP_AT={};
function gpAtlasFrame(id,dir,walk,flip){const key=id+':'+dir+':'+walk+':'+flip;if(GP_AT[key])return GP_AT[key];
 const k=window.__RLKIT,row=(walk?3:0)+(dir==='down'?0:dir==='up'?1:2),cv=document.createElement('canvas');cv.width=cv.height=16;const g=cv.getContext('2d');
 if(flip){g.translate(16,0);g.scale(-1,1);}g.drawImage(k.atlas,id*16,row*16,16,16,0,0,16,16);return GP_AT[key]=cv.toDataURL();}
function gpHeroSpr(dir,walk,flip){const d=dir==='right'?'left':dir;if(gpAtlasOK()){try{return gpAtlasFrame(window.__RLKIT.hero(),d,walk?1:0,flip?1:0);}catch(e){}}return gpTrainer(gpHeroLook(),d);}
function gpLeadSpr(gi,dir){const d=dir==='right'?'left':dir;if(GP_THEMES[gi]&&GP_THEMES[gi].castle){if(gpAtlasOK()){try{return gpAtlasFrame(window.__RLKIT.spr.castle+(GP.fl||0),d,0,0);}catch(e){}}return gpTrainer(CF()[GP.fl||0].leader.look,d);}if(gpAtlasOK()){try{return gpAtlasFrame(window.__RLKIT.spr.lead+gi,d,0,0);}catch(e){}}return gpTrainer(GP_THEMES[gi].leader.look,d);}
function gpWalkFrame(w){const img=GP&&GP.me&&GP.me.querySelector('img.gpSpr');if(!img)return;const d=GP.dir==='right'?'left':GP.dir;img.src=gpHeroSpr(d,w,w&&(d==='up'||d==='down')&&GP.par);}
function gpFaceLeader(){const L=GP_THEMES[GP.gi].leader,dx=GP.x-L.x,dy=GP.y-L.y,d=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
 const img=GP.ent.querySelector('.gpNpc img.gpSpr');if(!img)return;img.src=gpLeadSpr(gpBi(),d);img.classList.toggle('fl',d==='right');}
function gpFade(fn){GP.busy=true;GP.q=[];const f=$('#gpFade');f.classList.add('on');setTimeout(()=>{if(!GP||!GP.open)return;fn();f.classList.remove('on');setTimeout(()=>{if(GP)GP.busy=false;},260);},280);}

// ===== 체육관 필드: 끝없는 모험 '필드 모험'과 같은 이동 · 조이스틱 · 터치 · 대사창 =====
const GP_MS=170,GP_DX=[0,0,-1,1],GP_DY=[1,-1,0,0],GP_DN=['down','up','left','right'];
const gpDirI=d=>({down:0,up:1,left:2,right:3})[d]||0;
const GP_KM={ArrowDown:0,s:0,S:0,ArrowUp:1,w:1,W:1,ArrowLeft:2,a:2,A:2,ArrowRight:3,d:3,D:3};

// ---------- 바위 체육관 퍼즐: 바위를 밀어 구덩이를 메워요 ----------
let GP_BURL='';
function gpBoulderURL(){if(GP_BURL)return GP_BURL;const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');
 const P=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w||1,h||1);};
 P('rgba(0,0,0,.28)',2,14,12,2);
 const rows=[[5,11],[3,13],[2,14],[1,14],[1,14],[1,14],[1,14],[2,14],[2,13],[3,12]];
 rows.forEach((r,i)=>P('#2e261e',r[0]-1,3+i,r[1]-r[0]+3,1));P('#2e261e',4,2,8,1);P('#2e261e',3,13,10,1);
 rows.forEach((r,i)=>P('#8f8576',r[0],3+i,r[1]-r[0]+1,1));
 rows.forEach((r,i)=>{if(i>2)P('#6a6052',r[1]-2,3+i,3,1);});
 P('#c4baa8',4,4,5,1);P('#b5ab9a',3,5,3,1);P('#b5ab9a',2,6,2,1);P('#52483c',6,8,5,1);P('#52483c',8,9,1,2);P('#52483c',9,11,3,1);P('#d6ccb8',5,4,2,1);
 return GP_BURL=c.toDataURL();}
function gpToast(t){if(!GP||!GP.el)return;const d=document.createElement('div');d.className='gpToast';d.textContent=t;GP.el.appendChild(d);setTimeout(()=>d.remove(),2000);}
function gpPuzSetup(sc){ // 장면(in)을 만들 때 부르면: 상태 준비 + 바위/구덩이 배치
 if(!sc.map0)sc.map0=sc.map.slice();
 if(!GP.puz){sc.map=sc.map0.slice();GP.puz={b:sc.puz.boulders.map(a=>({x:a[0],y:a[1]}))};}
 GP.puz.b.forEach(b=>{b.el=GP.mkEnt('gpBoulder','',b.x,b.y);b.el.style.backgroundImage='url('+gpBoulderURL()+')';GP.solid[b.x+','+b.y]=1;});
 sc.map.forEach((row,yy)=>{for(let xx=0;xx<row.length;xx++)if(row[xx]==='h')GP.act[xx+','+yy]={k:'pit'};});
 const hd=GP.box.querySelector('.gpHead');let rb=document.getElementById('gpRst');
 if(!rb){rb=document.createElement('button');rb.type='button';rb.tabIndex=-1;rb.id='gpRst';rb.className='gpChip gpChipB';rb.textContent='🔄 바위 리셋';hd.insertBefore(rb,document.getElementById('gpX'));rb.onclick=()=>{if(GP&&GP.open&&!GP.busy){sfx('tap');gpPuzReset();}};}
}

const GP_VURL={};
function gpValveURL(col,on){const k=col+on;if(GP_VURL[k])return GP_VURL[k];const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');
 const P=(cl,x,y,w,h)=>{g.fillStyle=cl;g.fillRect(x,y,w||1,h||1);};
 P('rgba(0,0,0,.28)',2,14,12,2);P('#2b3b4a',3,10,10,5);P('#6c8497',4,10,8,4);P('#8fa7ba',4,10,8,1);P('#4d6578',4,13,8,1);
 P('#2b3b4a',7,6,2,5);P('#8fa7ba',7,6,1,5);
 P('#1c1c24',2,1,12,1);P('#1c1c24',2,8,12,1);P('#1c1c24',1,2,1,6);P('#1c1c24',14,2,1,6);
 P(col,3,2,10,6);P('#0003',3,6,10,2);P('#fff6',4,3,3,1);
 const rot=on?[[4,4,8,1],[4,5,8,1]]:[[7,3,2,4]];rot.forEach(a=>P('#fff',a[0],a[1],a[2],a[3]));P('#1c1c24',7,4,2,2);
 if(on){P('#9ff0b4',6,9,4,1);}else{P('#d86a6a',6,9,4,1);}
 return GP_VURL[k]=c.toDataURL();}
function gpWaveRows(){const sc=GP.sc,Q=GP.puz2,P=sc.puz2;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 P.ch.forEach(c=>{const open=gpWaveOpen(c);const a=P.sx||1;sc.map[c.y]='w'.repeat(a)+(open?'d':'v').repeat(GP_C-2*a)+'w'.repeat(a);});}
function gpWaveOpen(c){let n=0;c.by.forEach(id=>{if(GP.puz2.v[id])n++;});return n%2===1;}
function gpWaveStates(){return GP.sc.puz2.ch.map(gpWaveOpen);}
function gpWaveSetup(sc){
 if(!sc.map0)sc.map0=sc.map.slice();
 if(!GP.puz2){const v0={};sc.puz2.valves.forEach(o=>v0[o.id]=0);GP.puz2={v:v0};}
 const P=sc.puz2;P.valves.forEach(v=>{const e=GP.mkEnt('gpValve','',v.x,v.y);v.el=e;e.style.backgroundImage='url('+gpValveURL(v.col,GP.puz2.v[v.id])+')';e.classList.toggle('on',!!GP.puz2.v[v.id]);GP.solid[v.x+','+v.y]=1;GP.act[v.x+','+v.y]={k:'valve:'+v.id};});
 P.lamps=[];P.ch.forEach(c=>{[0,GP_C-1].forEach(lx=>{const l=GP.mkEnt('gpLamp','',lx,c.y);l.innerHTML=c.by.map(id=>'<i style="background:'+P.valves.find(v=>v.id===id).col+'"></i>').join('');P.lamps.push([l,c]);});});
 gpWaveRows();gpWaveLamps();
}
function gpWaveLamps(){const P=GP.sc.puz2;(P.lamps||[]).forEach(([l,c])=>l.classList.toggle('open',gpWaveOpen(c)));}
function gpWaveTurn(id){
 const Q=GP.puz2,P=GP.sc.puz2,v=P.valves.find(o=>o.id===id);if(!v)return;
 const nv=Q.v[id]?0:1;Q.v[id]=nv;
 const blocked=P.ch.some(c=>c.y===GP.y&&!gpWaveOpen(c));
 if(blocked){Q.v[id]=nv?0:1;gpToast('지금 서 있는 곳이 물에 잠겨요! 평지로 올라가요');return;}
 gpWaveRows();v.el.style.backgroundImage='url('+gpValveURL(v.col,nv)+')';v.el.classList.toggle('on',!!nv);
 P.ch.forEach(c=>{const y=c.y;if(gpWaveOpen(c)){for(let x=(P.sx||1);x<GP_C-(P.sx||1);x++)GP.act[x+','+y]=undefined;}});
 gpWaveLamps();gpDrawMap();
 const st=gpWaveStates(),names=['가까운','가운데','먼'],txt='물길 '+st.map((o,i)=>(i+1)+'번 '+(o?'열림':'잠김')).join(' · ');
 const all=st.every(Boolean);try{sfx(all?'rare':'tap');}catch(e){}
 gpToast(all?'🌊 모든 물길이 열렸어요! 관장에게 가요':txt);
}

const GP_PNL={};
function gpPanelURL(n,on){const k=n+':'+on;if(GP_PNL[k])return GP_PNL[k];const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');
 const P=(cl,x,y,w,h)=>{g.fillStyle=cl;g.fillRect(x,y,w||1,h||1);};
 P('rgba(0,0,0,.28)',2,14,12,2);P('#1a1d2a',1,1,14,13);P('#5b6684',2,2,12,11);P('#2a2e3e',3,3,10,7);
 P(on?'#ffe066':'#16202e',4,4,9,5);
 const D={1:['010','110','010','010','111'],2:['111','001','111','100','111'],3:['111','001','111','001','111'],4:['101','101','111','001','001'],5:['111','100','111','001','111'],6:['111','100','111','101','111']}[n];
 D.forEach((row,yy)=>{for(let xx=0;xx<3;xx++)if(row[xx]==='1')P(on?'#2b2140':'#ffd23f',7+xx,4+yy,1,1);});
 P('#ffd23f',3,11,10,1);P(on?'#7dffa8':'#d86a6a',6,12,4,1);
 return GP_PNL[k]=c.toDataURL();}
function gpElecRows(){const sc=GP.sc,Q=GP.puz3,P=sc.puz3;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 const set=(x,y,ch)=>{sc.map[y]=sc.map[y].slice(0,x)+ch+sc.map[y].slice(x+1);};
 P.plates.forEach(([x,y])=>set(x,y,Q.lit[x+','+y]?'q':'p'));
 if(Q.open1)set(P.gate1[0],P.gate1[1],'r');if(Q.open2)set(P.gate2[0],P.gate2[1],'r');}
function gpElecSetup(sc){
 if(!sc.map0)sc.map0=sc.map.slice();
 if(!GP.puz3)GP.puz3={lit:{},open1:false,open2:false,seq:0,on:(sc.puz3.init||[]).slice()};
 const Q=GP.puz3,P=sc.puz3;P.pn=[];
 P.panels.forEach(([x,y,n])=>{const e=GP.mkEnt('gpValve','',x,y);e.style.backgroundImage='url('+gpPanelURL(n,gpPnOn(n))+')';GP.solid[x+','+y]=1;GP.act[x+','+y]={k:'panel:'+n};P.pn.push([e,n]);});
 gpElecRows();
}
function gpPnOn(n){const Q=GP.puz3,P=GP.sc.puz3;return P.tog?((Q.open2||Q.on[n-1])?1:0):((Q.open2||n<=Q.seq)?1:0);}
function gpElecPanels(zap){const Q=GP.puz3,P=GP.sc.puz3;P.pn.forEach(([e,n])=>{e.style.backgroundImage='url('+gpPanelURL(n,gpPnOn(n))+')';if(zap){e.classList.remove('zap');void e.offsetWidth;e.classList.add('zap');}});}
function gpElecStep(x,y){
 const Q=GP.puz3,P=GP.sc.puz3;if(!Q||!P||Q.open1)return;
 if(!P.plates.some(a=>a[0]===x&&a[1]===y))return;
 const k=x+','+y;Q.lit[k]=1;clearTimeout(Q['t'+k]);
 Q['t'+k]=setTimeout(()=>{if(GP&&GP.puz3===Q&&!Q.open1){delete Q.lit[k];if(GP.sc&&GP.sc.puz3===P){gpElecRows();gpDrawMap();}}},(P.ms||3500));
 const n=P.plates.filter(a=>Q.lit[a[0]+','+a[1]]).length;
 if(n===P.plates.length){Q.open1=true;try{sfx('rare');}catch(e){}gpToast('⚡ 전류가 이어졌어요! 철문이 열렸어요');}
 else{try{sfx('tap');}catch(e){}gpToast('찌릿! 발판 '+n+'/'+P.plates.length+' (금방 꺼져요!)');}
 gpElecRows();gpDrawMap();
}
function gpElecPanel(n){
 const Q=GP.puz3,P=GP.sc.puz3;if(Q.open2){gpToast('이미 전류가 흐르고 있어요');return;}
 if(P.tog){P.tog[n-1].forEach(i=>{Q.on[i]=Q.on[i]?0:1;});const all=Q.on.every(Boolean);if(all){Q.open2=true;gpElecRows();gpDrawMap();}gpElecPanels(true);try{sfx(all?'rare':'tap');}catch(e){}gpToast(all?'⚡ 회로 완성! 위쪽 철문이 열렸어요':'딸깍! 켜진 패널 '+Q.on.filter(Boolean).length+'/'+Q.on.length);return;}
 if(n===Q.seq+1){Q.seq++;if(Q.seq===3){Q.open2=true;gpElecRows();gpDrawMap();gpElecPanels();try{sfx('rare');}catch(e){}gpToast('⚡ 회로 완성! 위쪽 철문이 열렸어요');}else{gpElecPanels();try{sfx('tap');}catch(e){}gpToast('딸깍! '+Q.seq+'번까지 켜졌어요');}}
 else{Q.seq=0;gpElecPanels(true);try{sfx('hit');}catch(e){}gpToast('찌지직! 순서가 틀렸어요. 1번부터 다시!');}
}

const GP_SHR={};
function gpShroomURL(col,on){const k=col+on;if(GP_SHR[k])return GP_SHR[k];const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');
 const P=(cl,x,y,w,h)=>{g.fillStyle=cl;g.fillRect(x,y,w||1,h||1);};
 P('rgba(0,0,0,.28)',3,14,10,2);P('#f2ead2',6,9,4,5);P('#c9bf9f',9,9,1,5);
 const body=on?col:'#4a5a52',rim='#1c2a22';
 P(rim,3,4,10,1);P(rim,2,5,1,4);P(rim,13,5,1,4);P(rim,3,9,10,1);P(rim,5,3,6,1);
 P(body,3,5,10,4);P(body,5,4,6,1);
 P(on?'#fff':'#6f8078',5,5,2,2);P(on?'#fff':'#6f8078',9,6,2,1);P(on?'#fff9':'#5f7068',4,7,1,1);
 if(on){P('#ffffff66',1,3,1,1);P('#ffffff66',14,2,1,1);P('#ffffff66',2,10,1,1);}
 return GP_SHR[k]=c.toDataURL();}
function gpFireflyURL(){if(GP_SHR.f)return GP_SHR.f;const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');
 const P=(cl,x,y,w,h)=>{g.fillStyle=cl;g.fillRect(x,y,w||1,h||1);};
 P('rgba(0,0,0,.28)',2,14,12,2);P('#3e2412',3,8,10,6);P('#8a5a2e',4,8,8,5);P('#a8723a',4,8,8,1);P('#6e4624',6,10,1,3);P('#6e4624',10,9,1,4);
 P('#1c2a22',4,2,8,1);P('#1c2a22',3,3,1,5);P('#1c2a22',12,3,1,5);P('#cfeeff55',4,3,8,5);
 P('#ffe066',6,4,1,1);P('#fff6a8',9,5,1,1);P('#ffe066',7,6,1,1);P('#fff6a8',10,3,1,1);
 return GP_SHR.f=c.toDataURL();}
function gpForestRows(){const sc=GP.sc,Q=GP.puz4,P=sc.puz4;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 if(Q.open){const g=P.gate;sc.map[g[1]]=sc.map[g[1]].slice(0,g[0])+'b'+sc.map[g[1]].slice(g[0]+1);}}
function gpForestSetup(sc){
 if(!sc.map0)sc.map0=sc.map.slice();const P=sc.puz4;
 if(!GP.puz4){let a=[0,1,2,3];if(P.fixed)a=P.fixed.slice();else for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}GP.puz4={seq:a,pos:0,open:false,busy:false};}
 const Q=GP.puz4;P.el=[];
 P.shrooms.forEach(([x,y,col],i)=>{const e=GP.mkEnt('gpValve','',x,y);e.style.backgroundImage='url('+gpShroomURL(col,0)+')';GP.solid[x+','+y]=1;GP.act[x+','+y]={k:'shroom:'+i};P.el.push(e);});
 {const [x,y]=P.stump;const e=GP.mkEnt('gpValve','',x,y);e.style.backgroundImage='url('+gpFireflyURL()+')';GP.solid[x+','+y]=1;GP.act[x+','+y]={k:'firefly'};}
 gpForestRows();
}
function gpShroomLight(i,ms){const P=GP.sc.puz4,[x,y,col]=P.shrooms[i],e=P.el[i];e.style.backgroundImage='url('+gpShroomURL(col,1)+')';e.classList.add('on');
 setTimeout(()=>{if(!GP||!GP.sc||GP.sc.puz4!==P)return;e.style.backgroundImage='url('+gpShroomURL(col,0)+')';e.classList.remove('on');},ms);}
function gpForestShow(){
 const Q=GP.puz4;if(Q.busy||Q.open)return;Q.busy=true;const P=GP.sc.puz4;
 Q.seq.forEach((i,n)=>setTimeout(()=>{if(!GP||GP.puz4!==Q||GP.sc.puz4!==P)return;gpShroomLight(i,520);try{sfx('tap');}catch(e){}},500+n*750));
 setTimeout(()=>{if(GP&&GP.puz4===Q)Q.busy=false;},500+Q.seq.length*750);
}
function gpForestShroom(i){
 const Q=GP.puz4,P=GP.sc.puz4;if(Q.open){gpToast('덩굴이 이미 물러났어요');return;}if(Q.busy)return;
 gpShroomLight(i,380);
 if(Q.seq[Q.pos]===i){Q.pos++;
  if(Q.pos>=Q.seq.length){Q.open=true;gpForestRows();gpDrawMap();try{sfx('rare');}catch(e){}gpToast('🌿 덩굴이 물러났어요! 다리가 열렸어요');}
  else gpToast('반짝! '+Q.pos+'/'+Q.seq.length);}
 else{Q.pos=0;try{sfx('crit');}catch(e){}gpToast(P.clues?'시들시들… 순서가 틀렸어요! 그루터기의 단서를 다시 읽어 봐요':'시들시들… 순서가 틀렸어요! 그루터기를 다시 봐요');}
}
function gpMistStep(x,y){
 const sc=GP.sc;if(!sc||!sc.puz5||sc.map[y][x]!=='x'||GP.busy)return;
 GP.mistFall=(GP.mistFall||0)+1;const n=GP.mistFall;try{sfx('crit');}catch(e){}
 const st=GP_THEMES[GP.gi].in.start;
 gpFade(()=>{GP.x=st[0];GP.y=st[1];GP.dir='up';gpBuild();gpToast(n>=3?'속삭임: 바닥이 희미하게 일렁이는 곳은 밟지 마…':'안개에 홀려 입구로 돌아왔어요…');});
}
function gpDreamStep(x,y){
 const sc=GP.sc;if(!sc||!sc.puz6||GP.busy)return;const ch=sc.map[y][x];if('@#$%&'.indexOf(ch)<0)return;
 let tx=-1,ty=-1;sc.map.forEach((row,yy)=>{for(let xx=0;xx<row.length;xx++)if(row[xx]===ch&&!(xx===x&&yy===y)){tx=xx;ty=yy;}});if(tx<0)return;
 try{sfx('rare');}catch(e){}
 gpFade(()=>{GP.x=tx;GP.y=ty;gpBuild();gpToast('✨ 꿈결처럼 반짝— 순간이동!');});
}
function gpFireRows(){const sc=GP.sc,Q=GP.puz7;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 const set=(x,y,ch)=>{sc.map[y]=sc.map[y].slice(0,x)+ch+sc.map[y].slice(x+1);};
 for(const k in Q.got){const[a,b]=k.split(',').map(Number);set(a,b,'^');}
 for(const k in Q.sunk){const[a,b]=k.split(',').map(Number);set(a,b,'~');}
 if(Q.open){const gy=sc.puz7.gy;for(let xx=1;xx<GP_C-1;xx++)set(xx,gy,'.');}}
function gpFireSetup(sc){if(!sc.map0)sc.map0=sc.map.slice();if(!GP.puz7)GP.puz7={sunk:{},got:{},open:false};gpFireRows();}
function gpFireStep(x,y){
 const sc=GP.sc,Q=GP.puz7;if(!sc||!sc.puz7||!Q||GP.busy)return;
 const pv=GP.pt,m0=sc.map0,cur=sc.map;let changed=false;
 if(pv&&'^!'.indexOf(m0[pv.y][pv.x])>=0&&cur[pv.y][pv.x]!=='~'&&!(pv.x===x&&pv.y===y)){Q.sunk[pv.x+','+pv.y]=1;changed=true;}
 if(cur[y][x]==='~'||Q.sunk[x+','+y]){
  try{sfx('crit');}catch(e){}const st=GP_THEMES[GP.gi].in.start;GP.puz7=null;
  gpFade(()=>{GP.x=st[0];GP.y=st[1];GP.dir='up';gpBuild();gpToast('앗, 뜨거워! 발판이 처음 모습으로 돌아왔어요');});return;}
 if(m0[y][x]==='!'&&!Q.got[x+','+y]){Q.got[x+','+y]=1;const n=Object.keys(Q.got).length;changed=true;
  if(n>=sc.puz7.need){Q.open=true;try{sfx('rare');}catch(e){}gpToast('🔥 불씨 수정 '+n+'/'+n+'! 위쪽 철창이 열렸어요');}else{try{sfx('tap');}catch(e){}gpToast('불씨 수정 '+n+'/'+sc.puz7.need+'을 모았어요');}}
 if(changed){gpFireRows();gpDrawMap();}
}

const GP_DCOL=['#ff5a5a','#ffd23f','#4ad8ff','#b48aff'],GP_DIMG={};
function gpDialURL(c){const k='d'+c;if(GP_DIMG[k])return GP_DIMG[k];const cv=document.createElement('canvas');cv.width=16;cv.height=16;const g=cv.getContext('2d');
 const P=(cl,x,y,w,h)=>{g.fillStyle=cl;g.fillRect(x,y,w||1,h||1);};const col=GP_DCOL[c];
 P('rgba(0,0,0,.3)',2,14,12,2);P('#120e2c',3,10,10,5);P('#5a52a0',4,10,8,4);P('#8a86c0',4,10,8,1);P('#2a2554',4,13,8,1);
 P('#120e2c',4,2,8,1);P('#120e2c',3,3,10,7);P('#120e2c',4,10,8,1);
 P(col,4,3,8,7);P(col,5,2,6,1);P('#0004',4,8,8,2);P('#ffffff55',5,3,2,2);
 for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++){P('#0003',5+xx*2+(yy%2),4+yy*2,1,1);}
 P('#ffd23f',7,0,2,2);P('#ffd23f',3,6,1,2);P('#ffd23f',12,6,1,2);
 return GP_DIMG[k]=cv.toDataURL();}
function gpPlaqueURL(t){const k='p'+t.join('');if(GP_DIMG[k])return GP_DIMG[k];const pw=16*Math.ceil((8+10*t.length)/16);const cv=document.createElement('canvas');cv.width=pw;cv.height=16;const g=cv.getContext('2d');
 const P=(cl,x,y,w,h)=>{g.fillStyle=cl;g.fillRect(x,y,w||1,h||1);};
 P('rgba(0,0,0,.3)',2,14,pw-4,2);P('#120e2c',1,1,pw-2,13);P('#ffd23f',2,2,pw-4,11);P('#241f48',3,3,pw-6,9);
 t.forEach((c,i)=>{const x=6+i*10;P('#120e2c',x-1,4,9,8);P(GP_DCOL[c],x,5,7,6);P('#ffffff55',x+1,6,2,2);P('#0003',x+1,9,5,1);});
 P('#ffd23f',1,0,3,2);P('#ffd23f',pw-4,0,3,2);
 return GP_DIMG[k]=cv.toDataURL();}
function gpDragonRows(){const sc=GP.sc,Q=GP.puz8,P=sc.puz8;if(!sc.map0)sc.map0=sc.map.slice();sc.map=sc.map0.slice();
 if(Q.open)sc.map[P.gy]='w'+'.'.repeat(GP_C-2)+'w';}
function gpDragonSetup(sc){
 if(!sc.map0)sc.map0=sc.map.slice();const P=sc.puz8;
 if(!GP.puz8)GP.puz8={d:P.init.slice(),open:false};const Q=GP.puz8;P.el=[];
 P.dials.forEach(([x,y],i)=>{const e=GP.mkEnt('gpValve','',x,y);e.style.backgroundImage='url('+gpDialURL(Q.d[i])+')';GP.solid[x+','+y]=1;GP.act[x+','+y]={k:'dial:'+i};P.el.push(e);});
 {const [x,y]=P.plaque;const e=GP.mkEnt('gpValve','',x,y);const nt=Math.ceil((8+10*P.target.length)/16);e.style.width=(nt*100/GP_C)+'%';e.style.backgroundImage='url('+gpPlaqueURL(P.target)+')';for(let k=0;k<nt;k++){GP.solid[(x+k)+','+y]=1;GP.act[(x+k)+','+y]={k:'plaque'};}}
 gpDragonRows();
}
function gpDragonTurn(i){
 const Q=GP.puz8,P=GP.sc.puz8;if(Q.open){gpToast('봉인은 이미 풀렸어요');return;}
 P.rules[i].forEach((v,j)=>{Q.d[j]=(Q.d[j]+v)%4;});
 P.el.forEach((e,j)=>{e.style.backgroundImage='url('+gpDialURL(Q.d[j])+')';});
 const n=Q.d.filter((c,j)=>c===P.target[j]).length;
 if(n===Q.d.length){Q.open=true;gpDragonRows();gpDrawMap();try{sfx('rare');}catch(e){}gpToast('🐲 비늘 문양 완성! 봉인이 풀렸어요');}
 else{try{sfx('tap');}catch(e){}gpToast('비늘 '+n+'/'+Q.d.length+' 일치');}
}
function gpPuzReset(){const th=GP_THEMES[GP.gi],st=th.in.start;GP.puz=null;gpFade(()=>{GP.x=st[0];GP.y=st[1];GP.dir='up';gpBuild();gpToast('바위가 처음 자리로 돌아왔어요');});}
function gpPush(d,nx,ny){ // 바위를 향해 걸어가면 한 칸 밀어요. 구덩이에 들어가면 메워져요.
 const Q=GP.puz;if(!Q)return false;const b=Q.b.find(o=>o.x===nx&&o.y===ny);if(!b)return false;
 const tx=nx+GP_DX[d],ty=ny+GP_DY[d],m=GP.sc.map;let ok=false,fall=false;
 if(tx>=0&&tx<GP_C&&ty>=0&&ty<GP_R){const ch=m[ty][tx];if(ch==='h'){ok=true;fall=true;}else ok=GP_WALK.has(ch)&&!GP.solid[tx+','+ty]&&!GP.act[tx+','+ty]&&!(GP.p&&GP.p.x===tx&&GP.p.y===ty);}
 if(!ok){if(GP.just){GP.just=false;gpToast('꿈쩍도 안 해요!');}return true;}
 delete GP.solid[nx+','+ny];
 if(fall){Q.b=Q.b.filter(o=>o!==b);gpPlace(b.el,tx,ty);b.el.classList.add('fall');setTimeout(()=>{try{b.el.remove();}catch(e){}},420);
  m[ty]=m[ty].slice(0,tx)+'g'+m[ty].slice(tx+1);delete GP.act[tx+','+ty];gpDrawMap();
  const left=m.some(r=>r.indexOf('h')>=0);try{sfx(left?'tap':'rare');}catch(e){}gpToast(left?'쿵! 구덩이가 하나 메워졌어요':'쿵! 길이 열렸어요! 관장에게 가요');}
 else{b.x=tx;b.y=ty;gpPlace(b.el,tx,ty);GP.solid[tx+','+ty]=1;}
 return false;}
function gpWalkable(x,y){const m=GP.sc.map;if(y<0||y>=GP_R||x<0||x>=GP_C)return false;return GP_WALK.has(m[y][x])&&!GP.solid[x+','+y];}
function gpPlace(e,x,y){if(!e)return;e.style.left=(x/GP_C*100)+'%';e.style.top=(y/GP_R*100)+'%';e.style.zIndex=Math.round(y*10)+5;}
function gpFieldInit(){
 GP.p={x:GP.x,y:GP.y,px:GP.x,py:GP.y,dir:gpDirI(GP.dir),moving:false,t:0,nx:0,ny:0,par:0};
 GP.path=[];GP.ptalk=null;GP.pt={x:GP.x,y:GP.y};GP.pa=[GP.x,GP.y];GP.pb=[GP.x,GP.y];GP._sk=null;
 if(GP.me)GP.me.style.transition='none';if(GP.pet)GP.pet.style.transition='none';
 gpPlace(GP.me,GP.x,GP.y);gpPlace(GP.pet,GP.x,GP.y);gpSpr();}
function gpSpr(){const p=GP.p,img=GP.me&&GP.me.querySelector('img.gpSpr');if(!img)return;
 const d=GP_DN[p.dir],wf=p.moving&&p.t<.62,fl=wf&&(d==='up'||d==='down')&&p.par;
 const key=d+(wf?1:0)+(fl?1:0);if(GP._sk===key)return;GP._sk=key;
 img.src=gpHeroSpr(d,wf?1:0,fl?1:0);img.classList.toggle('gpAtl',gpAtlasOK());img.classList.toggle('fl',d==='right');}
function gpFace(d){GP.dir=d;if(GP.p)GP.p.dir=gpDirI(d);GP._sk=null;if(GP.p)gpSpr();}
const gpCurDir=()=>GP.held.length?GP.held[GP.held.length-1]:-1;
function gpSetHeld(d,on){const i=GP.held.indexOf(d);if(on){if(i<0){GP.held.push(d);GP.just=true;GP.pend=d;}}else if(i>=0)GP.held.splice(i,1);}
function gpStart(d){const p=GP.p;p.dir=d;const nx=p.x+GP_DX[d],ny=p.y+GP_DY[d],a=GP.act[nx+','+ny];
 if(GP.puz&&gpPush(d,nx,ny))return;
 if(GP.puz10&&GP.sc&&GP.sc.puz10&&gpSokPush(d,nx,ny))return;
 if(a){if(GP.just){GP.just=false;gpInteract(a.k);}return;}
 if(!gpWalkable(nx,ny))return;
 p.moving=true;p.t=0;p.nx=nx;p.ny=ny;GP.pa=[GP.pt.x,GP.pt.y];GP.pb=[p.x,p.y];if(GP.sc&&GP.sc.puz11)gpShadeGo(d);}
const gpDirTo=(x,y)=>{const p=GP.p,dx=x-p.x,dy=y-p.y;return Math.abs(dx)>=Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);};
function gpUpdate(dt){
 const p=GP.p,D=GP.D;gpTypeTick(dt);
 if(GP.busy)return;
 let guard=2;
 while(guard--){
  if(p.moving){p.t+=dt/(GP.icelock>=0?GP_MS*.6:GP_MS);dt=0;if(p.t>=1){p.x=p.nx;p.y=p.ny;p.moving=false;p.par^=1;p.px=p.x;p.py=p.y;GP.x=p.x;GP.y=p.y;GP.dir=GP_DN[p.dir];GP.pt={x:GP.pb[0],y:GP.pb[1]};if(GP.sc&&GP.sc.puz3)gpElecStep(p.x,p.y);if(GP.sc&&GP.sc.puz5)gpMistStep(p.x,p.y);if(GP.sc&&GP.sc.puz6)gpDreamStep(p.x,p.y);if(GP.sc&&GP.sc.puz7)gpFireStep(p.x,p.y);if(GP.sc&&GP.sc.puz9)gpIceStep(p.x,p.y);if(GP.sc&&GP.sc.puz11)gpShadeStep(p.x,p.y);if(GP.sc&&GP.sc.puz13)gpRuneStep(p.x,p.y);if(GP.sc&&GP.sc.puz14)gpChStep(p.x,p.y);}else{p.px=p.x+(p.nx-p.x)*p.t;p.py=p.y+(p.ny-p.y)*p.t;break;}}
  if(!p.moving&&!D.on){let d=(GP.icelock>=0)?GP.icelock:gpCurDir();if(d>=0)GP.path.length=0;else if(GP.pend>=0)d=GP.pend;GP.pend=-1;if(d<0&&GP.path.length)d=GP.path.shift();
   if(d<0&&GP.ptalk&&!GP.path.length){const a=GP.ptalk;GP.ptalk=null;p.dir=gpDirTo(a.x,a.y);if(Math.abs(a.x-p.x)+Math.abs(a.y-p.y)===1)gpInteract(a.k);break;}
   if(d>=0){gpStart(d);if(!p.moving){GP.path.length=0;GP.ptalk=null;if(GP.icelock>=0)GP.icelock=-1;}}else break;if(!p.moving)break;}else break;}
 if(!p.moving){p.px=p.x;p.py=p.y;}
 if(!GP.held.length)GP.just=false;
 const mv=GP.pet?p.moving&&(GP.pa[0]!==GP.pb[0]||GP.pa[1]!==GP.pb[1]):false;
 const px=GP.pet?(mv?GP.pa[0]+(GP.pb[0]-GP.pa[0])*p.t:GP.pt.x):0,py=GP.pet?(mv?GP.pa[1]+(GP.pb[1]-GP.pa[1])*p.t:GP.pt.y):0;
 const uv=GP._uv;
 if(p.moving||mv||!uv||uv.m||uv.tm||uv.me!==GP.me||uv.pet!==GP.pet||uv.x!==p.px||uv.y!==p.py||uv.d!==p.dir||uv.pr!==p.par||uv.tx!==px||uv.ty!==py){
  gpPlace(GP.me,p.px,p.py);gpSpr();GP.me.classList.toggle('walk',p.moving);
  if(GP.pet){gpPlace(GP.pet,px,py);GP.pet.classList.toggle('walk',mv);}
  GP._uv={m:p.moving,tm:mv,me:GP.me,pet:GP.pet,x:p.px,y:p.py,d:p.dir,pr:p.par,tx:px,ty:py};
 }}
function gpLoop(ts){if(!GP||!GP.open)return;
 if(document.hidden){GP.last=0;GP.raf=requestAnimationFrame(gpLoop);return;}
 /* 무입력 절전: 30초 동안 가만히 있으면 장식 애니메이션을 멈추고 갱신을 초당 4번으로 줄여요. 건드리면 바로 돌아와요 */
 let sl=false;try{const p=GP.p,idle=!p.moving&&!GP.D.on&&!GP.busy&&!GP.path.length&&!GP.held.length;sl=idle&&performance.now()-(window.__lastIn||0)>30000;}catch(e){}
 const H=document.documentElement;if(H.classList.contains('gpSleep')!==sl)H.classList.toggle('gpSleep',sl);
 if(sl&&ts-(GP._sl||0)<250){GP.raf=requestAnimationFrame(gpLoop);return;}GP._sl=ts;
 const dt=Math.min(60,GP.last?ts-GP.last:16);GP.last=ts;try{gpUpdate(dt);}catch(e){console.warn('gp loop',e);}GP.raf=requestAnimationFrame(gpLoop);}
function gpAction(){if(!GP||!GP.open||GP.busy)return;if(GP.D.on){gpAdvance();return;}const p=GP.p;if(p.moving){gpJump();return;}const a=GP.act[(p.x+GP_DX[p.dir])+','+(p.y+GP_DY[p.dir])];if(a)gpInteract(a.k);}
function gpJump(){if(!GP||!GP.open||GP.busy||!GP.me)return;GP.me.classList.add('jump');clearTimeout(GP._jt);GP._jt=setTimeout(()=>{if(GP.me)GP.me.classList.remove('jump');},150);try{if(S.meta.settings.sound)tone(520,.07,'square',.04);}catch(e){}}
function gpActJump(){if(!GP||!GP.open||GP.busy)return;if(GP.D.on){gpAdvance();return;}const p=GP.p;if(p.moving){gpJump();return;}const a=GP.act[(p.x+GP_DX[p.dir])+','+(p.y+GP_DY[p.dir])];if(a){gpInteract(a.k);return;}gpJump();}
function gpBack(){if(GP&&GP.D.on)gpCancel();}
function gpPlan(tx,ty){const p=GP.p;GP.path.length=0;GP.ptalk=null;if(tx<0||ty<0||tx>=GP_C||ty>=GP_R)return false;
 const sx=p.moving?p.nx:p.x,sy=p.moving?p.ny:p.y,a=GP.act[tx+','+ty];
 const goal=(x,y)=>a?(Math.abs(x-tx)+Math.abs(y-ty)===1):(x===tx&&y===ty);
 if(!a&&!gpWalkable(tx,ty))return false;if(a&&sx===tx&&sy===ty)return false;
 const prev=new Map(),key=(x,y)=>y*GP_C+x,q2=[[sx,sy]];prev.set(key(sx,sy),null);let end=null;
 while(q2.length){const [x,y]=q2.shift();if(goal(x,y)){end=[x,y];break;}
  for(let d=0;d<4;d++){const nx=x+GP_DX[d],ny=y+GP_DY[d];if(prev.has(key(nx,ny))||!gpWalkable(nx,ny))continue;prev.set(key(nx,ny),[x,y,d]);q2.push([nx,ny]);}}
 if(!end)return false;const out=[];let c=end;while(prev.get(key(c[0],c[1]))){const v=prev.get(key(c[0],c[1]));out.unshift(v[2]);c=[v[0],v[1]];}
 GP.path.push(...out);if(a)GP.ptalk={x:tx,y:ty,k:a.k};return GP.path.length>0||!!a;}
// ---------- 입력: 키보드 ----------
function gpKd(e){if(!GP||!GP.open)return;if(document.querySelector('.modal.on,#modal.on,#coach.on,#unlock.on'))return;if(/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||''))return;
 const k=e.key,D=GP.D;
 if(k in GP_KM){e.preventDefault();e.stopPropagation();if(D.state==='menu'){if(!e.repeat){const d=GP_KM[k];gpMoveMenu(d===0||d===3?1:-1);}return;}if(D.on)return;gpSetHeld(GP_KM[k],true);return;}
 if(k===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)gpActJump();return;}
 if(k==='Enter'||k==='z'||k==='Z'||k==='e'||k==='E'){e.preventDefault();e.stopPropagation();if(!e.repeat)gpAction();return;}
 if(k==='Escape'){e.preventDefault();e.stopPropagation();if(D.on)gpCancel();else gpClose();return;}
 if(k==='x'||k==='X'||k==='Backspace'){e.preventDefault();e.stopPropagation();if(!e.repeat)gpBack();}}
function gpKu(e){if(!GP||!GP.open)return;if(e.key in GP_KM)gpSetHeld(GP_KM[e.key],false);}
// ---------- 입력: 조이스틱 · A/B · 화면 터치(끌기 / 톡 누르기) ----------
function gpBindInput(w){
 w.querySelectorAll('.gf-ab button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();if(k==='a')gpActJump();else gpBack();});b.addEventListener('contextmenu',e=>e.preventDefault());});
 {const joy=w.querySelector('#gpJoy'),pad=w.querySelector('.gf-pad');let pj=-1;
  gfFloatJoy(pad,joy,d=>{if(pj>=0)gpSetHeld(pj,false);pj=d;if(d>=0){if(GP.D.state==='menu')gpMoveMenu(d===0||d===3?1:-1);else if(!GP.D.on)gpSetHeld(d,true);}},()=>{if(GP.D.on&&GP.D.state!=='menu')gpAdvance();});}
 gfDpadBind(w.querySelector('.gf-pad'),d=>{if(GP.D.state==='menu'){gpMoveMenu(d===0||d===3?1:-1);return;}if(GP.D.on)return;gpSetHeld(d,true);},d=>gpSetHeld(d,false));
 const cv=GP.cv;let gid=null,sx0=0,sy0=0,ax=0,ay=0,mode='',gdir=-1,gax='';
 const tileAt=ev=>{const r=cv.getBoundingClientRect();return [Math.floor((ev.clientX-r.left)/r.width*GP_C),Math.floor((ev.clientY-r.top)/r.height*GP_R)];};
 const gset=d=>{if(d===gdir)return;if(gdir>=0)gpSetHeld(gdir,false);gdir=d;if(d>=0&&!GP.D.on&&!GP.busy)gpSetHeld(d,true);};
 const gmove=ev=>{const dx=ev.clientX-ax,dy=ev.clientY-ay,adx=Math.abs(dx),ady=Math.abs(dy);
  if(mode===''){if(Math.hypot(ev.clientX-sx0,ev.clientY-sy0)<12)return;mode='drag';GP.path.length=0;GP.ptalk=null;}
  if(Math.hypot(dx,dy)<10){gax='';gset(-1);return;}
  if(gax==='x'&&ady>adx*1.3)gax='y';else if(gax==='y'&&adx>ady*1.3)gax='x';else if(!gax)gax=adx>=ady?'x':'y';
  gset(gax==='x'?(dx<0?2:3):(dy<0?1:0));
  const L=46;if(Math.hypot(dx,dy)>L){const k=L/Math.hypot(dx,dy);ax=ev.clientX-dx*k;ay=ev.clientY-dy*k;}};
 const gend=ev=>{if(gid===null||ev.pointerId!==gid)return;const was=mode;gid=null;gset(-1);gax='';mode='';
  if(was===''&&ev.type==='pointerup'&&!GP.D.on&&!GP.busy){const t=tileAt(ev),p=GP.p;if(!(t[0]===p.x&&t[1]===p.y))gpPlan(t[0],t[1]);}};
 cv.style.touchAction='none';
 cv.addEventListener('pointerdown',ev=>{if(GP.D.on){if(GP.D.state!=='menu')gpAdvance();return;}if(GP.busy||gid!==null)return;gid=ev.pointerId;sx0=ax=ev.clientX;sy0=ay=ev.clientY;mode='';gax='';GP.path.length=0;GP.ptalk=null;try{cv.setPointerCapture(ev.pointerId);}catch(e){}});
 cv.addEventListener('pointermove',ev=>{if(ev.pointerId===gid){ev.preventDefault();gmove(ev);}});
 cv.addEventListener('pointerup',gend);cv.addEventListener('pointercancel',gend);cv.addEventListener('lostpointercapture',gend);
 GP.blur=()=>{if(GP){GP.held.length=0;}};window.addEventListener('blur',GP.blur);}
// ---------- 대사창 (필드 모험과 같은 상자 · 한 글자씩 · ▼ · ▶ 메뉴) ----------
function gpSay(pages,opt){const D=GP.D;D.on=true;D.pages=pages.slice();D.pi=0;D.opt=opt||{};D.sel=0;gpShowPage();sfx('tap');}
function gpShowPage(){const D=GP.D;D.ch=Array.from(D.pages[D.pi]||'');D.shown=0;D.lastN=-1;D.state='type';GP.bx.style.display='block';GP.mn.style.display='none';GP.mo.style.visibility='hidden';GP.tx.textContent='';gfSizeBox(GP.bx,GP.tx,D.ch.join(''));}
function gpCloseDlg(cb){const D=GP.D;D.on=false;D.state='';GP.bx.style.display='none';GP.mn.style.display='none';if(cb)cb();}
function gpOpenMenu(){const D=GP.D;D.state='menu';D.sel=0;GP.mn.innerHTML=D.opt.menu.map((l,i)=>'<div data-i="'+i+'"'+(i===0?' class="on"':'')+'>'+esc(l)+'</div>').join('');GP.mn.style.display='block';
 GP.mn.querySelectorAll('div').forEach(d=>{d.addEventListener('pointerdown',ev=>ev.stopPropagation());d.onclick=ev=>{ev.stopPropagation();D.sel=+d.dataset.i;gpPickMenu();};});}
function gpMoveMenu(dv){const D=GP.D;if(D.state!=='menu')return;D.sel=(D.sel+dv+D.opt.menu.length)%D.opt.menu.length;GP.mn.querySelectorAll('div').forEach((d,i)=>d.classList.toggle('on',i===D.sel));sfx('tap');}
function gpPickMenu(){const D=GP.D;if(D.state!=='menu')return;const i=D.sel,pk=D.opt.pick;D.state='busy';gpCloseDlg(()=>{if(pk)pk(i);});}
function gpTypeTick(dt){const D=GP.D;if(!D.on||D.state!=='type')return;D.shown+=dt/26;const n=Math.min(D.ch.length,Math.floor(D.shown));
 if(n!==D.lastN){D.lastN=n;GP.tx.textContent=D.ch.slice(0,n).join('');}
 if(n>=D.ch.length){if(D.pi>=D.pages.length-1&&D.opt.menu)gpOpenMenu();else{D.state='wait';GP.mo.style.visibility='visible';}}}
function gpAdvance(){const D=GP.D;if(!D.on)return;
 if(D.state==='type'){D.shown=D.ch.length+1;gpTypeTick(0);return;}
 if(D.state==='wait'){if(D.pi<D.pages.length-1){D.pi++;gpShowPage();sfx('page');}else gpCloseDlg(D.opt.done);return;}
 if(D.state==='menu')gpPickMenu();}
function gpCancel(){const D=GP.D;if(!D.on)return;if(D.state==='menu'){D.sel=D.opt.menu.length-1;gpPickMenu();}else gpAdvance();}
// ---------- 상호작용 ----------
function gpInteract(k){
 const me=S.meta,th=GP_THEMES[GP.gi],g=gpG();sfx('tap');
 if(th.castle&&gpCastleInteract(k,me,th))return;
 if(k==='deck'){const n=me.deck.length,N=deckN();
  gpSay(['카드 정리대다. 내 덱을 확인하고 고칠 수 있다.\n지금 덱: '+n+'/'+N+'장'],{menu:['덱을 연다','그냥 둔다'],pick:i=>{if(i===0)gpLeave('deck');}});}
 else if(k==='skill'){gpSay(['트레이너 스킬 비석이다. 배운 스킬을 확인하고 키울 수 있다.\n레벨 포인트: '+(me.lp||0)],{menu:['스킬을 본다','그냥 둔다'],pick:i=>{if(i===0)gpLeave('skill');}});}
 else if(k==='door'){
  let ok=false;try{ok=ensureDeck();}catch(e){ok=true;}
  if(!ok){gpSay(['덱에 카드가 '+deckN()+'장 있어야 들어갈 수 있다.\n정리대에서 덱을 먼저 채우자!']);return;}
  const miss=[!GP.chk.deck&&'덱 짜기',!GP.chk.skill&&'트레이너 스킬'].filter(Boolean);
  gpSay([g.n+'의 문 앞이다.\n덱 짜기와 트레이너 스킬은 확인했나?'+(miss.length?'\n(아직 '+miss.join('·')+' 확인 전이다)':'')],{menu:['들어간다','확인한다'],pick:i=>{if(i===0)gpEnterGym();else gpSay(['그래, 덱 정리대와 스킬 비석부터 확인하고 오자.']);}});}
 else if(k.startsWith('badge:')){const bi=+k.split(':')[1],bg=GYMS[bi],got=!!me.gyms[bi];
  const ln=bg.ldr.replace(/^관장\s*/,'');gpSay(got?['🏅 '+bg.n+'의 배지가 반짝이고 있다.\n'+ln+gpHan(ln,'을','를')+' 이기고 얻은 배지다!']:['🔒 '+bg.n+'의 배지가 들어갈 빈 자리다.\n아직 '+ln+gpHan(ln,'에게','에게')+' 이기지 못했다…']);}
 else if(k.startsWith('mon:')){const a=k.split(':');gpTalkMon(+a[1],+a[2],+a[3]);}
 else if(k.indexOf('valve:')===0){gpWaveTurn(k.slice(6));}
 else if(k.indexOf('panel:')===0){gpElecPanel(+k.slice(6));}
 else if(k.indexOf('shroom:')===0){gpForestShroom(+k.slice(7));}
 else if(k==='firefly'&&GP.sc.puz4&&GP.sc.puz4.clues){gpSay(GP.sc.puz4.clues);}
 else if(k.indexOf('hzb:')===0){gpChampPress(+k.slice(4));}
 else if(k==='firefly'){gpSay(['반딧불이가 든 그루터기다.\n불빛이 반짝이는 순서를 잘 기억하자!'],{menu:['빛을 본다','그만둔다'],pick:i=>{if(i===0)setTimeout(gpForestShow,300);}});}
 else if(k.indexOf('dial:')===0){gpDragonTurn(+k.slice(5));}
 else if(k==='plaque'){gpSay(['용의 비늘 문양이 새겨진 석판이다.\n비늘 보주를 이 색 순서와 똑같이 맞추면 봉인이 풀릴 것 같다.\n(보주를 돌리면 다른 보주도 함께 돌아간다!)']);}
 else if(k.indexOf('mir:')===0){gpBeamTurn(+k.slice(4));}
 else if(k==='pit'){gpSay(['바닥이 깊게 갈라져 있다!\n저 바위를 밀어서 구덩이에 빠뜨리면 건널 수 있겠어.\n(막히면 위쪽 🔄 바위 리셋)']);}
 else if(k==='exit'){gpFade(()=>{const d=gpFind(th.out.map,'D');GP.scene='out';GP.x=d[0];GP.y=d[1]+1;GP.dir='down';gpBuild();});}
 else if(k==='leader'){gpFaceLeader();
  const won=gpWon(),lines=(won?th.talk.again:th.talk.first).map(s=>s.replace('{n}',g.ldr.replace(/^관장\s*/,'')).replace('{b}',String([0,1,2,3,4,5,6,7].filter(i=>me.gyms[i]).length)));
  lines.push('타입: '+(g.types?g.types.map(t=>TYPE_KO[t]).join('·'):'모든 타입')+'  Lv.'+g.lv+'\n'+g.d+'\n도전해 볼까?');
  gpSay(lines,{menu:['전투 시작!','조금 더 준비한다'],pick:i=>{if(i===0)gpFight();}});}
}
function gpEnterGym(){gpFade(()=>{const st=GP_THEMES[GP.gi].in.start;GP.scene='in';GP.x=st[0];GP.y=st[1];GP.dir='up';gpBuild();sfx('page');const ip=GP_THEMES[GP.gi].in;if(ip.hint&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(ip.hint);},900);}
 else if(ip.puz14&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(['챔피언에게 가는 길이 황금 철창으로 막혀 있다!\n바닥의 8개 문장은 각 체육관의 상징이다.\n네가 도전해 온 순서대로, 바위 → 물결 → 번개 → 숲 → 안개 → 환상 → 불꽃 → 용 차례로 밟아라.\n순서가 틀리면 문장이 모두 꺼진다. 켜진 문장은 다시 밟아도 괜찮다!']);},900);}
 else if(ip.puz8&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(['관장에게 가는 길이 용의 봉인으로 막혀 있다!\n위쪽 석판의 비늘 색과 똑같이 네 보주를 맞춰라.\n보주를 향해 걸으면 돌아가는데, 어떤 보주는 옆 보주까지 함께 돌려! 규칙을 찾아봐요.']);},900);}
 else if(ip.puz7&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(['용암 위에 식은 돌 발판이 흩어져 있다!\n발판은 밟고 지나가면 가라앉아서 다시는 못 써. 불씨가 박힌 수정 3개를 모두 모으면 위쪽 철창이 열린대.\n용암에 빠지면 처음부터 다시! (돌 위에서만 길을 찾아요)']);},900);}
 else if(ip.puz6&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(['거울 벽이 방을 세 칸으로 나누고 있다…\n빛나는 발판을 밟으면 같은 색의 짝꿍 발판으로 순간이동한대!\n소문으로는, 노란 별빛이 관장님께 이어진다고 해. (위로 가는 길을 찾아봐요)']);},900);}
 else if(ip.puz5&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(['안개 속에 복잡한 미로가 펼쳐져 있다…\n잘못된 길로 들어서면 안개에 홀려 입구로 되돌아온다고 해.\n길을 외워 두자. (바닥이 희미하게 일렁이는 곳을 조심!)']);},900);}
 else if(ip.puz4&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(['다리가 가시덩굴로 뒤덮여 있다!\n입구 쪽 반딧불이 그루터기를 조사하면 버섯이 반짝이는 순서를 보여 줘.\n그 순서대로 버섯을 건드리면 덩굴이 물러날 거야. (버섯을 향해 걸으면 건드려져요)']);},900);}
 else if(ip.puz3&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(['철문 두 개가 전류를 막고 있다!\n① 아래 방: 노란 발판 3개를 모두 밟아야 해. 금방 꺼지니까 재빨리!\n② 위 방: 번호 패널을 1→2→3 순서로 눌러라. (패널을 향해 걸으면 눌러져요)']);},900);}
 else if(ip.puz2&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(['물길이 세 줄로 가로막고 있다!\n수문 3개를 돌리면 물길이 열리거나 잠긴다.\n(수문마다 움직이는 물길이 달라요. 물길 옆 색깔 불빛이 힌트! 수문을 향해 걸으면 돌려요)']);},900);}
 else if(ip.puz&&!GP.puzHint){GP.puzHint=1;setTimeout(()=>{if(GP&&GP.open&&!GP.D.on)gpSay(['길 한가운데가 깊게 갈라져 있다!\n바위를 앞으로 밀어서 구덩이를 메우면 관장에게 갈 수 있겠어.\n(바위를 향해 걸으면 밀려요 · 막히면 위쪽 🔄 바위 리셋)']);},900);}});}
function gpFight(){const gi=GP.gi,t=GP_THEMES[gi];gpClose();GP.keep=false;if(t&&t.hard)startBattle(-1,5+t.base);else startBattle(gi);}
function gpLeave(kind){ // 덱·스킬 화면으로 나갔다가 '체육관으로 돌아가기'로 이어서 와요
 GP.chk[kind]=1;GP.keep=true;const gi=GP.gi;gpClose(true);
 document.body.classList.add('gpFromField'); // 이 화면에서는 위쪽 메뉴·다른 이동 버튼을 숨기고 '체육관으로 돌아가기'만 남겨요
 if(kind==='deck')renderDeck();else renderTrainerSkills();
 try{$('#view').scrollTop=0;}catch(e){}
 gpBackBtn(gi);}
function gpBackBtn(gi){
 let b=document.getElementById('gpBack');if(b)b.remove();
 b=document.createElement('button');b.id='gpBack';b.className='btn gold';b.innerHTML='🏟️ 체육관으로 돌아가기';document.body.appendChild(b);
 b.onclick=()=>{sfx('tap');b.remove();clearInterval(gpBackBtn.t);document.body.classList.remove('gpFromField');renderLeague();gpOpen(gi,true);};
 clearInterval(gpBackBtn.t);gpBackBtn.t=setInterval(()=>{if(S.screen!=='deck'&&S.screen!=='trainerSkills'){b.remove();clearInterval(gpBackBtn.t);document.body.classList.remove('gpFromField');if(GP)GP.keep=false;}},400);}
