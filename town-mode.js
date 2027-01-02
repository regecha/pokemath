/* ===== 마을 모드: 1단계 (싱글 마을 뼈대) + 2단계 (내 집 · 마당 · 가구) + 3단계 (광장 · 동상 · 눈 스킨 · 느낌표) + 4단계 (오락실 미니게임) + 5단계 (2인 협동 마을) =====
   '이어하기'를 누르면 타일맵 마을이 열리고, 트레이너가 직접 걸어 다녀요.
   건물과 출구로 들어가면 기존 모드(야생 포획 · 보스전 · 끝없는 모험 · 센터 메뉴)가 열리고,
   끝나면 renderHub가 불릴 때 다시 마을로 돌아와요.
   기존 코드는 하나도 고치지 않았어요. 아래에서 renderHub · showSettings를 '감싸기'만 해요.
   저장은 S.meta.town 한 곳에만 (모드 · 처음 안내 본 곳 · 마지막 위치 · 선생님 옵션) 가볍게 해요.
   오류가 나면 try/catch로 잡아서 기존 로비로 자동으로 돌아가요. */
(function(){
'use strict';
if(window.__LOCKED)return; // 주소 잠금에 걸리면 아무것도 하지 않아요

const {
 TOWN_PROP, TOWN_HOME_IMGS, TOWN_FURN, TOWN_PLAZA, TOWN_TILES, TOWN_IMG, TOWN_IMG_W,
 TOWN_RUINS, TOWN_NPC, TOWN_NPC_WALK, TOWN_DECO_IMG
} = window.TownModules.assets();

// ===== 마을 모드: 설정값 =====
const TOWN_DEFAULT_MODE='hub';       // 처음 이어하기 때 열릴 곳: 'town'(마을) 또는 'hub'(기존 로비). 여기만 바꾸면 기본값이 바뀌어요
const T=16, W=34, H=34;              // 타일 크기(도트 16칸) · 마을 가로/세로 칸 수
const MOVE_MS=128;                   // 한 칸 걷는 데 걸리는 시간
const DX=[0,0,-1,1], DY=[1,-1,0,0];  // 방향 번호: 0 아래 · 1 위 · 2 왼쪽 · 3 오른쪽 (체육관 필드와 같아요)
const DN=['down','up','left','right'];
const KM={ArrowDown:0,s:0,S:0,ArrowUp:1,w:1,W:1,ArrowLeft:2,a:2,A:2,ArrowRight:3,d:3,D:3};

let TW=null;          // 지금 열려 있는 마을 상태 (닫으면 null)
let TFRESH=0;         // 마을로 새로 들어가는 순간만 1 → 내 집에서 시작해요
let townActive=false; // 이번 접속에서 '마을로 가기'로 들어와 있는 동안만 true (저장하지 않아요)
let townResume=null;  // 같은 접속 중 전투·메뉴를 열었다 돌아올 때만 쓰는 임시 위치 {zone,pos}
let townAt='';           // 'arcade' = 모험 탭의 '오락실'로 들어왔어요 → 오락실 방에서 시작하고, 나가면 모험 탭으로 돌아가요 (TW.arc)
let fishBookOk=null;  // 확인을 마친 낚시 수첩 (같은 기록을 매번 다시 살피지 않아요)
let townBroken=false; // 마을에서 오류가 나면 true → 이번 접속에서는 기존 로비만 써요

// ===== 마을 모드: 저장 필드 (S.meta.town) =====
// mode: 'town'|'hub' · seen: 장소 안내를 본 곳 · intro: 첫 안내 단계(0=아직) · pos: 마지막 위치 · tAll: 선생님 '모든 건물 열기'
function townMeta(){const m=S.meta;if(!m.town||typeof m.town!=='object')m.town={};const t=m.town;
 t.mode='hub';t.modeVer=2; // 항상 기존 로비에서 시작 — 예전 저장·클라우드의 mode:'town'도 정리해요
 if(!t.seen||typeof t.seen!=='object')t.seen={};
 if(!t.nt||typeof t.nt!=='object'||Array.isArray(t.nt))t.nt={};Object.keys(t.nt).forEach(k=>{if(!NL[k])delete t.nt[k];else t.nt[k]=Math.max(0,Math.min(99,t.nt[k]|0));});
 t.zone='main'; // 마지막 구역은 저장 복원하지 않아요 ('마을로 가기'는 항상 내 집에서 시작해요)
 if(!['day','dusk','night'].includes(t.tod))t.tod=''; // 시간대 (선생님 확인용): ''=지금 시간 · day · dusk · night
 if(typeof t.intro!=='number')t.intro=0;
 t.pos=null;
 if(typeof t.tAll!=='number')t.tAll=0;
 if(typeof t.fx!=='number')t.fx=1;else t.fx=t.fx?1:0;
 // home.fur: 가구 목록 [종류, 칸x, 칸y, 뒤집기(0/1)] — 숫자 몇 개만 저장해요 (침대는 늘 있어요)
 if(!t.home||typeof t.home!=='object'||!Array.isArray(t.home.fur))t.home={fur:[['bed',1,2]]};
 {const fu=t.home.fur;for(let i=fu.length-1;i>=0;i--){const f=fu[i];if(Array.isArray(f)&&typeof FURN_SIDE_REV!=='undefined'&&FURN_SIDE_REV[f[0]]){f[0]=FURN_SIDE_REV[f[0]];f[3]=2;}if(!(Array.isArray(f)&&FURN[f[0]]&&Number.isInteger(f[1])&&Number.isInteger(f[2])&&f[1]>=0&&f[1]<HW&&f[2]>=2&&f[2]<HH-1))fu.splice(i,1);else{if(f.length>4)f.length=4;if(f.length===4&&!(f[3]>=0&&f[3]<=3))f[3]=0;}}if(fu.length>FMAX)fu.length=FMAX;} // 같은 배열을 그대로 고쳐요 (새 배열로 바꾸면 놓은 가구가 사라져요)
 if(!t.home.fur.some(f=>f[0]==='bed'))t.home.fur.unshift(['bed',1,2]);
 if(!Array.isArray(t.home.inc)||t.home.inc.length<2||!isFinite(t.home.inc[0])||!isFinite(t.home.inc[1]))t.home.inc=[7,2];else t.home.inc=[Math.max(0,Math.min(HW-1,t.home.inc[0]|0)),Math.max(2,Math.min(HH-2,t.home.inc[1]|0))]; // 부화기 자리 (없으면 기본 [7,2] · SAVE_VER 변경 없음)
 if(typeof t.home.skin!=='string'||!HSKIN[t.home.skin])t.home.skin='default'; // 집 스킨 (기본 방 · 크리스마스 · 바다 · 일본 · 숲 · 별밤 · 민트)

 // plaza.slots: 광장 동상 6자리. null 또는 ['p',포켓몬번호] · ['t',칭호번호] · ['f',가구이름] (번호와 이름만 저장해요)
 if(!t.plaza||typeof t.plaza!=='object'||!Array.isArray(t.plaza.slots))t.plaza={slots:[]};
 {const sl=t.plaza.slots;while(sl.length<6)sl.push(null);if(sl.length>6)sl.length=6;
  for(let i=0;i<6;i++){const v=sl[i];const ok=Array.isArray(v)&&((v[0]==='p'&&Number.isInteger(v[1]))||(v[0]==='t'&&Number.isInteger(v[1])&&v[1]>=1&&v[1]<=12)||(v[0]==='f'&&typeof v[1]==='string'&&FURN[v[1]]));if(!ok)sl[i]=null;}}
 // arcade: 오락실 '포켓몬 점프' 최고 점수와 한 횟수 (점수만 저장해요. 보상·카드팩·경험치와는 연결하지 않아요)
 if(!t.arcade||typeof t.arcade!=='object')t.arcade={};t.arcade.best=Math.max(0,t.arcade.best|0);t.arcade.plays=Math.max(0,t.arcade.plays|0);if(!t.arcade.g||typeof t.arcade.g!=='object')t.arcade.g={};['calc','catch','whack','race','claw','beat','merge','pang','mem','fish','snake','duel','beath'].forEach(k=>{t.arcade.g[k]=Math.max(0,Math.min(99999,t.arcade.g[k]|0));});t.arcade.w=Math.max(0,Math.min(9999,t.arcade.w|0));if(!t.arcade.vr||typeof t.arcade.vr!=='object')t.arcade.vr={};t.arcade.vr.d=typeof t.arcade.vr.d==='string'?t.arcade.vr.d:'';t.arcade.vr.n=Math.max(0,Math.min(99,t.arcade.vr.n|0));t.arcade.vr.c=Math.max(0,Math.min(99,t.arcade.vr.c|0));t.arcade.l=Math.max(0,Math.min(9999,t.arcade.l|0));
 // arcade.fish: 낚시 수첩 {포켓몬 번호:가장 큰 크기(cm)}. 새로 불러온 기록일 때 한 번만 확인해요
 if(!t.arcade.fish||typeof t.arcade.fish!=='object'||Array.isArray(t.arcade.fish))t.arcade.fish={};
 if(fishBookOk!==t.arcade.fish){const F=fishBookOk=t.arcade.fish;Object.keys(F).forEach(k=>{const cm=Math.round(+F[k]);if(!MON[k]||!(cm>0))delete F[k];else F[k]=Math.min(99999,cm);});}
 if(typeof t.skin!=='string')t.skin=''; // ''=자동(12월엔 눈, 10~11월엔 단풍) · 'snow' · 'autumn' · 'normal'  (선생님 확인용으로 바꿀 수 있어요)
 // coin: 코인 (잔액·누적·오늘 받은 몫·오락실 시작 횟수·의뢰 받음) · shop.own: 산 물건 · home.wall/floor · plaza.ped: 꾸밈
 if(!t.coin||typeof t.coin!=='object')t.coin={};{const c=t.coin;c.bal=Math.max(0,c.bal|0);c.total=Math.max(c.bal,c.total|0);if(typeof c.d!=='string')c.d='';c.paid=Math.max(0,Math.min(30,c.paid|0));c.p0=Math.max(0,c.p0|0);c.qn=Math.max(0,c.qn|0);c.lv=Math.max(0,Math.min(6,c.lv|0));
  if(!c.claim||typeof c.claim!=='object')c.claim={};c.claim.d=typeof c.claim.d==='string'?c.claim.d:'';c.claim.a=c.claim.a?1:0;c.claim.b=c.claim.b?1:0;c.claim.c=c.claim.c?1:0;}
 if(!t.cal||typeof t.cal!=='object')t.cal={};if(typeof t.cal.w!=='string')t.cal.w='';t.cal.got=Array.isArray(t.cal.got)?t.cal.got.filter(v=>v===3||v===5||v===7):[];
 if(!t.learn||typeof t.learn!=='object')t.learn={};t.learn.d=typeof t.learn.d==='string'?t.learn.d:'';
 if(!t.co||typeof t.co!=='object')t.co={};t.co.d=typeof t.co.d==='string'?t.co.d:'';t.co.got=t.co.got?1:0;
 if(!t.first||typeof t.first!=='object')t.first={m:[0,0,0],done:t.intro>=1?1:0};{const f=t.first;if(!Array.isArray(f.m))f.m=[0,0,0];f.m=[0,1,2].map(i=>f.m[i]?1:0);f.done=f.done?1:0;f.npc=f.npc?1:0;f.shop=f.shop?1:0;}
 if(!t.ex||typeof t.ex!=='object')t.ex={};{const e=t.ex;if(typeof e.d!=='string')e.d='';e.got=Array.isArray(e.got)?e.got.filter((v,i,a)=>(v|0)===v&&v>=0&&v<6&&a.indexOf(v)===i):[];e.n=Math.max(0,e.n|0);e.gs=Math.max(0,e.gs|0);e.gr=Math.max(0,e.gr|0);if(!e.bag||typeof e.bag!=='object')e.bag={};Object.keys(e.bag).forEach(k=>{if(!ITEMS.some(i=>i.k===k)||!(e.bag[k]>0))delete e.bag[k];else e.bag[k]=Math.min(999,e.bag[k]|0);});}
 if(!t.ach||typeof t.ach!=='object')t.ach={};Object.keys(t.ach).forEach(k=>{if(!ACH.some(a=>a.id===k)||!t.ach[k])delete t.ach[k];else t.ach[k]=1;});
 if(!t.shop||typeof t.shop!=='object')t.shop={};if(!t.shop.own||typeof t.shop.own!=='object')t.shop.own={};
 Object.keys(t.shop.own).forEach(k=>{if(typeof FURN_SIDE_REV!=='undefined'&&FURN_SIDE_REV[k]&&t.shop.own[k]){t.shop.own[FURN_SIDE_REV[k]]=1;delete t.shop.own[k];return;}if(!SHOPIDX[k]||!t.shop.own[k])delete t.shop.own[k];else t.shop.own[k]=1;});
 {const ok=(map,v,pre)=>map[v]&&(!map[v].p||t.shop.own[map[v].k]);if(!ok(WALLS,t.home.wall))t.home.wall='cream';if(!ok(FLOORS,t.home.floor))t.home.floor='oak';if(!ok(PEDS,t.plaza.ped))t.plaza.ped='stone';}
 Object.keys(WDEC).forEach(g=>{const k=WDEC[g][t.home[g]],it=k&&SHOPIDX[k];if(!it||(it.p&&!t.shop.own[k]))t.home[g]=WDEC_DEF[g];});
 return t;}
const isTeacher=()=>{try{return String(location.hash||'').indexOf('#teacher-zsm7391')===0;}catch(e){return false;}};

// ===== 마을 모드: 스킨 = 타일 색(팔레트) + 입자 설정 =====
// 나중에 계절 스킨(눈 등)은 여기에 칸 하나만 더 넣으면 돼요
const TOWN_SKINS={
 normal:{pal:{bg:'#1b3a2a',grass:'#8bd17c',grass2:'#6bbd5e',grass3:'#a9e69a',path:'#ead9a6',path2:'#d3bf86',tree1:'#2f9e57',tree2:'#1f7a40',tree3:'#5ccd84',treeO:'#1d4a2c',trunk:'#7a4a2a',trunk2:'#5a3318',fence:'#c79a5e',fence2:'#8a5a2e',flowerA:'#ff8fb0',flowerB:'#fff2a8'},
  particles:{kind:'petal',n:16,color:'#ffd6e6',vx:7,vy:9,size:1}},
 // 눈 스킨: 12월에 자동으로 켜져요. 타일 색이 겨울색으로 바뀌고 눈이 내려요 (저사양 모드에서는 눈 입자 없이 색만 바뀌어요)
 snow:{snow:1,pal:{bg:'#27475a',grass:'#e9f2f8',grass2:'#cfe0ec',grass3:'#ffffff',path:'#d8c9aa',path2:'#bfae8b',tree1:'#3b7d5b',tree2:'#27593f',tree3:'#5fae85',treeO:'#1c3d33',trunk:'#6e4a30',trunk2:'#4f321e',fence:'#d9b27a',fence2:'#8a5a2e',flowerA:'#e5534b',flowerB:'#ffffff',stone:'#dfe6ee',stone2:'#b8c4d2',stone3:'#eef3f8'},
  particles:{kind:'snow',n:42,color:'#ffffff',vx:4,vy:20,size:1}},
 // 가을 스킨: 10~11월에 자동으로 켜져요. 단풍색 나무와 풀, 떨어지는 낙엽 (저사양 모드에서는 낙엽 없이 색만 바뀌어요)
 autumn:{pal:{bg:'#3a2a1b',grass:'#cdbf62',grass2:'#b8aa4c',grass3:'#dfd57c',path:'#ecd2a0',path2:'#d4b67e',tree1:'#e0782c',tree2:'#b4561c',tree3:'#f2b04a',treeO:'#5a2f17',trunk:'#7a4a2a',trunk2:'#5a3318',fence:'#c79a5e',fence2:'#8a5a2e',flowerA:'#e5534b',flowerB:'#ffd23f'},
  particles:{kind:'leaf',n:20,color:'#e8892f',vx:9,vy:15,size:1}}
};
TOWN_SKINS.autumn.pal.stone='#cfc9cf';TOWN_SKINS.autumn.pal.stone2='#b3acb5';TOWN_SKINS.autumn.pal.stone3='#dcd7dc';
TOWN_SKINS.normal.pal.stone='#c9ccd6';TOWN_SKINS.normal.pal.stone2='#aeb2c0';TOWN_SKINS.normal.pal.stone3='#d6d9e3';
// 봄 스킨: 3~5월에 자동으로 켜져요. 땅 색은 푸른 마을과 같고, 나무는 벚꽃 나무 · 덤불은 꽃 덤불이에요
TOWN_SKINS.spring={pal:Object.assign({},TOWN_SKINS.normal.pal),particles:Object.assign({},TOWN_SKINS.normal.particles)};
function townSkinKey(){const k=townMeta().skin;if(k==='snow'||k==='normal'||k==='autumn'||k==='spring')return k;const m=new Date().getMonth();return m===11?'snow':(m===9||m===10)?'autumn':(m>=2&&m<=4)?'spring':'normal';}

// ===== 마을 모드: 지도 만들기 =====
const BUILD=[
 {id:'castle',    n:'끝없는 모험의 성',x:3, y:7, w:5,h:4,dc:2,kind:'castle',intro:'왼쪽 성은 끝없는 모험의 입구예요. 용기를 내 봐요!'},
 {id:'center',    n:'포켓몬 센터',     x:20,y:7, w:7,h:4,dc:3,kind:'center',roof:'#e5534b',roof2:'#b3262d',wall:'#fff4e8',intro:'여기는 포켓몬 센터! 도감·카드팩·덱 짜기가 있어요.'},
 {id:'nbA',       n:'이웃집',          x:24,y:13,w:5,h:3,dc:2,kind:'house', roof:'#ff9a2a',roof2:'#d9741a',wall:'#fff1dc',intro:''},
 {id:'arcade',    n:'오락실',          x:4, y:22,w:5,h:3,dc:2,kind:'house', roof:'#a46bff',roof2:'#7a3fd0',wall:'#f2e8ff',intro:'오락실이에요! 들어가서 포켓몬 점프에 도전해요.'},
 {id:'home',      n:'내 집',           x:21,y:22,w:5,h:3,dc:2,kind:'house', roof:'#4d9cff',roof2:'#2f6fc4',wall:'#fff7e0',intro:'여기가 내 집이에요!'},
 {id:'school',    n:'훈련소',          x:27,y:22,w:5,h:3,dc:2,kind:'house', roof:'#2fa58f',roof2:'#1f7d6b',wall:'#fff6e2',intro:'훈련소예요! 오늘의 훈련과 학습 기록이 여기 있어요.'}
];
const SAY={ // 건물 문 · 푯말 대사
 home:['내 집이에요. 🏠','집 안은 다음 단계에서 열려요!'],
 arcade:['오락실은 아직 공사 중이에요. 🎮','곧 포켓몬 점프 게임이 열릴 거예요!'],
 nbA:['이웃집이에요. 지금은 아무도 없어요.'],
  signUp:['↑ 북쪽 길: 보스 던전으로 가요! 고대 유적 포탈 안에서 보스전이 기다려요. 🌀'],
 signDown:['↓ 남쪽 길: 야생 풀밭으로 가요! 풀숲에 들어가면 야생 포켓몬을 만나요. 🌿']
};
// 연못 그림(소품) 자리: x,y = 그림 왼쪽 위 칸 · sw = 그림 가로 칸 수 (세로는 그림 비율대로 따라가요). 건물·길·소품·숲 가장자리와 겹치지 않게 잡았어요.
// 자리를 옮기면 걸어갈 수 없는 칸(막힘)은 아래 POND_FP(그림 모양)에서 저절로 다시 계산돼요. 새 자리는 건물 그림 · 길에서 1칸 이상 떨어뜨려 주세요.
const ZPOND={main:[{x:4,y:28,sw:6}],east:[{x:24,y:7,sw:6},{x:3,y:6,sw:4}],west:[{x:12,y:6,sw:7},{x:23,y:22,sw:7}],friends:[{x:14,y:6,sw:6}],wild:[{x:23,y:13,sw:5}],dungeon:[{x:4,y:12,sw:6},{x:24,y:12,sw:6}]};
const PONDR=ZPOND.main[0]; // 마을 중심 연못 (북동쪽)
const POND_AR=0.53; // 연못 그림 세로/가로 비율 (막힘 계산용)
// 연못 그림 모양 (가로 64 × 세로 34): 1 = 그림이 있는 곳 → 그 칸은 걸어갈 수 없어요 (평소 · 겨울 그림을 합친 모양)
const POND_FP=["0000000000000001111100010000000000000000000000000000000000000000", "0000000000111111111110110000000000011100000000000000000000000000", "0000000000111111111111111110000001111110000000000000000000000000", "0000000000111111111111111111111111111110011000000100000000000000", "0000000000111111111111111111111111111111111111011111100000000000", "0000000001111111111111111111111111111111111111111111111100000000", "0000000011111111111111111111111111111111111111111111111111000000", "0000000011111111111111111111111111111111111111111111111111100000", "0000000111111111111111111111111111111111111111111111111111110000", "0000101111111111111111111111111111111111111111111111111111110000", "0001111111111111111111111111111111111111111111111111111111111000", "0001111111111111111111111111111111111111111111111111111111111110", "0011111111111111111111111111111111111111111111111111111111111111", "0011111111111111111111111111111111111111111111111111111111111111", "0011111111111111111111111111111111111111111111111111111111111111", "0111111111111111111111111111111111111111111111111111111111111110", "0111111111111111111111111111111111111111111111111111111111111110", "1111111111111111111111111111111111111111111111111111111111111110", "1111111111111111111111111111111111111111111111111111111111111110", "1111111111111111111111111111111111111111111111111111111111111110", "1111111111111111111111111111111111111111111111111111111111111110", "1111111111111111111111111111111111111111111111111111111111111100", "0111111111111111111111111111111111111111111111111111111111111100", "0011111111111111111111111111111111111111111111111111111111111100", "0001111111111111111111111111111111111111111111111111111111111100", "0001111111111111111111111111111111111111111111111111111111111110", "0001111111111111111111111111111111111111111111111111111111111110", "0000111111111111111111111111111111111111111111111111111111111110", "0000001111111111111111111111111111111111111111111111111111000000", "0000000111111111111111111111111111111111111111111111111000000000", "0000000000010001111111111111111111111111111111111111000000000000", "0000000000000000011111111111111111111111111111110000000000000000", "0000000000000000000001111111111111110110000000000000000000000000", "0000000000000000000000111111000011110000000000000000000000000000"];
const LAMPS=[[9,10],[15,10],[18,10],[25,10],[15,17],[18,17],[15,20],[18,20],[9,25],[18,25],[25,25],[30,25]],BENCHES=[[10,20],[14,20],[20,13],[23,20]];
const PLAZA={x:10,y:13,w:6,h:5}; // 마을 광장: 돌바닥 (칸 단위)
const SLOTS=[[9,14],[13,14],[9,16],[13,16]];const RANK_STATUE=[11,15]; // 동상 자리 6곳 — 광장 그림 중심(도트 188,248.5) 기준 좌우대칭. 옛 자리(11/13/15열)는 그림 중심보다 동쪽 1.75칸이라 오른쪽 열이 광장 밖으로 나갔음 (2026-12-02)
const FY={x:22,y:14,w:3,h:3};    // 친구 마당: 이웃집(친구 집) 앞
const YARD={x:19,y:22,w:3,h:4}; // 내 마당: 집 왼쪽 울타리 안
const EXITS_DEF=[];
let MAP=null; // {tile:Uint8Array, solid:Uint8Array, doors:{}, exits:{}, objs:[], intros:[]}
// 타일 번호: 0 풀 · 1 길 · 2 나무(막힘) · 3 꽃 · 5 푯말(막힘)
function hsh(x,y,k){let h=Math.imul(x+101,73856093)^Math.imul(y+57,19349663)^Math.imul(k+13,83492791);h=(h^(h>>>13))>>>0;return(h%1000)/1000;}
const bDoor=b=>({x:b.x+b.dc,y:b.y+b.h-1});
function townBuildMap(){
 const tile=new Uint8Array(W*H),solid=new Uint8Array(W*H),at=(x,y)=>y*W+x;
 const inB=(x,y,m)=>BUILD.some(b=>x>=b.x-m&&x<b.x+b.w+m&&y>=b.y-m&&y<b.y+b.h+m+1);
 // 1) 길: 가운데 세로길, 가로길, 건물 앞 길
 const road=(x1,y1,x2,y2)=>{for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)if(x>=0&&y>=0&&x<W&&y<H)tile[at(x,y)]=6;};
 road(16,0,17,H-1);road(0,18,W-1,19);
 road(16,0,17,H-1);road(0,18,W-1,19);
 // 땅 다시 설계 (2026-12-02): 길은 최소 2칸 폭 — 1칸 길은 전이 타일이 없어 지렁이/버섯 모양이 됨. 단, 문 앞 길 4곳(경기장·천문대·기념관·오락실)은 문 중심 맞추려고 1칸으로 줄임 (2026-12-02) — 코너 타일 규칙이 정리돼서 1칸 길도 곧게 나와요.
 // 돌길 전환 (2026-12-02): 메인 길은 전부 돌길(6)로 — 겨울엔 눈 돌길(snow_stone)로 자동 전환돼요.
 // 앞마당 축소: 센터 앞은 2칸 길(y13~14)만 남기고 아래쪽은 잔디 마당으로 — 전에는 4칸×8칸 흙 앞마당이 너무 두껍게 보였음.
 // 문 앞 길도 전부 2칸으로 넓힘 (성 x3~4 · 이웃집 x27~28 · 집 x23~24 · 훈련소 x28~29 · 오락실 x8). 오락실 앞길은 문과 맞추려고 1칸(x8)으로 줄임 (2026-12-02).
 road(5,11,28,12); // 북쪽 가로대로 (성·광장·센터·아레나 연결)
 road(6,26,W-1,27); // 남쪽 가로대로 (오락실·상점·내 집·훈련소·친구 마을 연결)
 road(26,16,27,18); // 이웃집 앞길
 road(6,25,6,26);road(23,25,23,26);road(29,25,29,26);road(11,23,17,27); // 각 건물 문 앞 연결
 // 2) 숲 테두리 + 안쪽 나무 + 꽃
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(tile[at(x,y)]===6)continue;
  const edge=x<=1||x>=W-2||y<=1||y>=H-2,thick=(x<=3||x>=W-4||y<=3||y>=H-4)&&hsh(x,y,1)<.7;
  if(edge||thick){tile[at(x,y)]=2;continue;}
  if(inB(x,y,1)||(x>=YARD.x-2&&x<=YARD.x+YARD.w&&y>=YARD.y-2&&y<=YARD.y+YARD.h)||(x>=PLAZA.x-1&&x<=PLAZA.x+PLAZA.w&&y>=PLAZA.y-1&&y<=PLAZA.y+PLAZA.h)||(x>=FY.x-2&&x<=FY.x+FY.w&&y>=FY.y-2&&y<=FY.y+FY.h))continue;
  const r=hsh(x,y,2);if(r<.075)tile[at(x,y)]=2;else if(r<.17)tile[at(x,y)]=3;else if(r<.195)tile[at(x,y)]=7;}
 // 위·아래 출구 앞은 나무를 치워요
 for(let y=0;y<H;y++)for(let x=15;x<=18;x++)if((y<5||y>H-6)&&tile[at(x,y)]===2)tile[at(x,y)]=0;
 // 광장 돌바닥 + 동상 자리(막힘)
 for(let y=PLAZA.y;y<PLAZA.y+PLAZA.h;y++)for(let x=PLAZA.x;x<PLAZA.x+PLAZA.w;x++)tile[at(x,y)]=6;
 // 마당 울타리 (위쪽 줄 + 왼쪽 줄, 왼쪽에는 출입구 한 칸)
 for(let x=YARD.x-1;x<=YARD.x+YARD.w-1;x++)tile[at(x,YARD.y-1)]=4;
 for(let y=YARD.y-1;y<=YARD.y+YARD.h-1;y++)if(y!==YARD.y+2&&y!==YARD.y+3)tile[at(YARD.x-1,y)]=4; // 내 마당 서쪽 출입구 2칸 (집 문 앞 y26 → 큰 길 동선)
 for(let x=FY.x-1;x<=FY.x+FY.w-1;x++)tile[at(x,FY.y-1)]=4;
 for(let y=FY.y-1;y<=FY.y+FY.h-1;y++)if(y!==FY.y+1)tile[at(FY.x-1,y)]=4;
 // 푯말
 const signs=[{x:15,y:5,k:'signUp'},{x:18,y:H-5,k:'signDown'}]; // 아래쪽 푯말을 남쪽 간선(y27) 밖 (18,28)으로 — 길 한가운데 서 있던 것 수정
 signs.forEach(s=>{tile[at(s.x,s.y)]=5;});
 // 꾸밈 소품: 연못 · 가로등 · 벤치 (타일 8 연못 · 9 가로등 · 10 벤치 · 7 덤불). 풀 위에만 놓아요
 ZPOND.main.forEach(p=>townPondPlace(tile,p)); // 연못은 그림(소품)으로 그려요 · 그림이 놓인 칸은 막힘(8)
 const put=(list,v)=>list.forEach(c=>{const o=tile[at(c[0],c[1])];if(o===0||o===1||o===3||o===6||o===7)tile[at(c[0],c[1])]=v;}); // 돌 앞마당에도 가로등·벤치 놓기 (6 허용)
 [...LAMPS,...BENCHES].forEach(c=>{if(tile[at(c[0],c[1])]===2)tile[at(c[0],c[1])]=0;}); // 가로등·벤치 자리 나무 치우기 (산포된 나무에 가려 안 놓이는 것 방지)
 put(LAMPS,9);put(BENCHES,10);
 // 3) 막힘 표 만들기 (나무 · 푯말 · 건물 몸통. 문 칸만 걸어 들어갈 수 있어요)
 for(let i=0;i<W*H;i++)solid[i]=(tile[i]===2||tile[i]===5||tile[i]===4||tile[i]===7||tile[i]===8||tile[i]===9||tile[i]===10)?1:0;
 SLOTS.forEach(c=>{solid[at(c[0],c[1])]=1;});solid[at(RANK_STATUE[0],RANK_STATUE[1])]=1;
 const doors={};
 BUILD.forEach(b=>{for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){solid[at(x,y)]=1;tile[at(x,y)]=0;}
  const d=bDoor(b);solid[at(d.x,d.y)]=0;doors[at(d.x,d.y)]=b;tile[at(d.x,d.y)]=6;});
 // 문 앞 칸은 꼭 길로
 BUILD.forEach(b=>{const d=bDoor(b);tile[at(d.x,d.y+1)]=6;solid[at(d.x,d.y+1)]=0;});
 // 오락실 옆면·뒷면 막기 (2026-12-02): 건물 바로 왼쪽 풀밭(x6, y22~24)과 뒷면(y21)으로 돌아 들어가지 못하게 — 타일은 풀 그대로, 막힘만 표시해요

 // 위쪽 · 아래쪽 길 끝: 출구 칸 바깥은 막아요
 const exits={};
 EXITS_DEF.forEach(e=>e.x.forEach(x=>{exits[at(x,e.y)]=e;tile[at(x,e.y)]=6;solid[at(x,e.y)]=0;
  const beyond=e.id==='wild'?e.y-1:e.y+1;for(let y=beyond;y>=0&&y<H;y+=(e.id==='wild'?-1:1)){solid[at(x,y)]=1;}}));
 // 새 물건 자리 주변 나무는 치워요 (분수대·풍차·정자 · 의뢰 NPC · 가판대)
 {const clr=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(x>1&&y>1&&x<W-2&&y<H-2&&(tile[at(x,y)]===2||tile[at(x,y)]===7))tile[at(x,y)]=0;};
  DECO.forEach(d=>clr(d.x-1,d.y-1,d.x+2,d.y+2));clr(NPC.x-1,NPC.y-1,NPC.x+1,NPC.y+1);clr(STALL.x-1,STALL.y-1,STALL.x+STALL.w,STALL.y+1);clr(2,2,9,11);}
 return {tile,solid,doors,exits,signs,zx:townZxBuild('main',solid)};
}

// ===== 마을 모드: 도트 그림 (모두 코드로 그려요 · 새 그림 파일 없음) =====
let SK=null,GROUND=null,SPR={},HIMG={};
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;fn(g,(col,x,y,ww,hh)=>{g.fillStyle=col;g.fillRect(x,y,ww||1,hh||1);});return c;}
// ===== 마을 모드: 디자인 가이드 v1 (앞으로 새로 그리는 그림도 이 규칙을 지켜요) =====
// ① 검은 윤곽선은 쓰지 않아요. 윤곽은 그 재질의 '가장 어두운 색'으로 얇게만 그려요.
// ② 빛은 항상 왼쪽 위에서 와요. 왼쪽·위는 밝게, 오른쪽·아래는 어둡게.
// ③ 색은 5단계 램프(d2 깊은 그림자 · d 그림자 · m 기본 · l 밝음 · h 하이라이트)로만 써요. ramp(기본색)으로 만들어요.
// ④ 그림자는 차갑고 보랏빛, 하이라이트는 따뜻한 노란빛이에요 (색이 탁해지지 않아요).
// ⑤ 바닥 그림자는 반투명 타원(오른쪽 아래로 살짝). ⑥ 하루 시간대 조명 + 창문·가로등 빛번짐이 올라가요.
// ⑦ 소품을 새로 만들 때: shadeBlob(둥근 것) · 건물 도우미(townRoof/townWindow …)를 먼저 찾아 써요.
const hx=h=>{h=String(h).replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255];};
const rgbh=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mixc=(a,b,t)=>{const x=hx(a),y=hx(b);return rgbh(x.map((v,i)=>v+(y[i]-v)*t));};
function ramp(base){return{d2:mixc(base,'#2a2352',.62),d:mixc(base,'#3d3a78',.34),m:base,l:mixc(base,'#fff0b8',.27),h:mixc(base,'#fffbe0',.55)};}
const BAY=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]; // 4x4 순서 디더 (점을 섞어 부드럽게 보이게 해요)
const bay=(x,y)=>(BAY[y&3][x&3]+.5)/16;
function vnoise(x,y,sc,seed){const gx=x/sc,gy=y/sc,x0=Math.floor(gx),y0=Math.floor(gy),fx=gx-x0,fy=gy-y0,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
 const a=hsh(x0,y0,seed),b=hsh(x0+1,y0,seed),c=hsh(x0,y0+1,seed),d=hsh(x0+1,y0+1,seed);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;}
const TOWN_BASE={ // 스킨별 기본 색 (여기서 모든 램프가 만들어져요)
 normal:{grass:'#74b957',path:'#e6c993',leaf:'#3f9a52',leaf2:'#63b04f',stone:'#bcc3d2',wood:'#b57b45',water:'#4aa8d8',snow:0,flowers:['#ff8fb3','#fff6e6','#ffd95a','#b79bff']},
 snow:{grass:'#e6eff5',path:'#cdbfb2',leaf:'#3a8a66',leaf2:'#2f7a5c',stone:'#c9d0de',wood:'#a67044',water:'#9fd3ee',snow:1,flowers:['#cfe6ff','#ffffff','#bfe0ff','#ffd1e0']},
 autumn:{grass:'#b5b04b',path:'#e9cf9d',leaf:'#e07a2c',leaf2:'#c9482a',stone:'#cbc4cb',wood:'#a8703f',water:'#58a3c4',snow:0,flowers:['#ff8f5a','#ffd95a','#fff1cf','#e5534b']},
 spring:{grass:'#7cc46a',path:'#e8cf9e',leaf:'#58a86a',leaf2:'#7cc47a',stone:'#c3c9d6',wood:'#b57b45',water:'#4aa8d8',snow:0,flowers:['#ff9ec4','#fff6e6','#ffd95a','#e8a0ff']} // 봄 팔레트 추가 (없어서 normal로 폴백되던 것 수정)
};
// 둥근 모양을 빛 방향에 맞춰 입체감 있게 칠해요 (나무 · 덤불 · 바위). circles=[[cx,cy,r],...]
function shadeBlob(w,h,circles,rp,o){o=o||{};const sn=o.snow;
 return mk(w,h,(g,R)=>{const L=[-.52,-.68,.51],px=[];
  for(let y=0;y<h;y++){px[y]=[];for(let x=0;x<w;x++){let bh=-1,bn=null;
   for(const c of circles){const dx=(x+.5-c[0])/c[2],dy=(y+.5-c[1])/c[2],q=dx*dx+dy*dy;if(q<=1){const hh=Math.sqrt(1-q);if(hh>bh){bh=hh;bn=[dx,dy,hh];}}}
   if(bn&&hsh(x,y,77)<.045&&bn[2]<.34)bn=null; // 가장자리에 잎 톱니
   px[y][x]=bn;}}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=px[y][x];if(!n)continue;
   let lum=n[0]*L[0]+n[1]*L[1]+n[2]*L[2];lum=lum*.5+.5+(bay(x,y)-.5)*.16+(hsh(x,y,78)-.5)*.14;
   let tone=lum<.2?'d2':lum<.38?'d':lum<.66?'m':lum<.84?'l':'h';
   const up=px[y-1]&&!px[y-1][x],lf=px[y][x-1]===null||px[y][x-1]===undefined,dn=!px[y+1]||!px[y+1][x],rt=!px[y][x+1];
   if(dn||rt)tone='d2';else if(up||lf)tone=(tone==='h'||tone==='l')?tone:'d';
   let col=rp[tone];
   if(sn&&n[1]<-.1&&lum>.4&&hsh(x,y,79)<.9-.4*(n[1]+1)*0+(-n[1])*0-.2)col=lum>.62?'#ffffff':'#e3edf6';
   if(sn&&n[1]<-.45&&lum>.3)col=lum>.6?'#ffffff':'#dfeaf5';
   R(col,x,y,1,1);}
 });}
// ===== 마을 모드: 계절별 나무·덤불 그림 (파일로 받은 도트 그림을 게임 크기로 줄여 넣었어요) =====
// normal=푸른 마을 · spring=벚꽃 마을 · autumn=단풍 마을 · snow=눈 마을. 나무·덤불은 원본 해상도(WebP, 투명 여백 제거)로 넣고 화면 배율에 맞춰 줄여서 그려요. rw·rh=그림 실제 점 수 · w·h=마을 안에서 차지하는 크기.
// ===== 마을 모드: 내 집 새 에셋 (집 내부 그림 · 가구 이미지, 2026-12-01) =====
// 집 내부 배경은 침대를 지운 방 그림 한 장이에요. 가구는 시트에서 잘라낸 투명 이미지예요.
// w,h = 게임에서 차지하는 크기(도트 단위) · rw,rh = 원본 해상도
const HSKIN={default:{n:'기본 방',ic:'🏠'},xmas:{n:'크리스마스 방',ic:'🎄'},sea:{n:'바다 방',ic:'🌊'},japan:{n:'일본 방',ic:'⛩️'},forest:{n:'숲 방',ic:'🌲'},night:{n:'별밤 방',ic:'🌙'},mint:{n:'민트 방',ic:'🌿'}}; // 집 스킨 목록 (상점 '집' 탭 · 저장 검증 · 멀티 동기화 공용)
const TOWN_FURN_LOAD={};
// data URL 그림 불러오기 + 실패 재시도 (건물·소품·가구·광장·방 그림 공통)
// data URL 그림은 가끔(특히 아이폰에서 메모리가 부족할 때) 디코딩에 실패하고, 실패하면 onload가 안 와서 그림이 영영 안 떠요. 계절을 바꿔야 새 Image가 만들어져서 그제야 뜨던 거예요.
// 그래서 실패하면 1.5초마다 다시 시도해요 (한 번에 최대 30번 ≈ 45초). 성공한 그림은 그대로 두고 다시 안 불러요.
// 30번 뒤에도 안 되면 멈췄다가, 다시 불릴 때(계절 전환·장면 재진입) 재시도를 다시 시작해요.
const TOWN_IMG_WAIT=1500,TOWN_IMG_MAX=30;
function townImgRetry(im,src){ // 이미 붙어 있는 Image 한 장에 실패 재시도를 붙여요 ('load' 리스너보다 먼저 붙어야 해요).
 if(!im||im._rt)return;im._rt={n:0,t:0};
 const again=()=>{if(im._rt.n>=TOWN_IMG_MAX||im._rt.t)return;im._rt.n++;im._rt.t=setTimeout(function(){im._rt.t=0;try{im.src=src;}catch(e){}},TOWN_IMG_WAIT);};
 im.addEventListener('error',function(){again();});
 im.addEventListener('load',function(ev){if(im.naturalWidth)return;try{ev.stopImmediatePropagation();}catch(e){}again();});}
function townFurnLoad(k,cb){const d=TOWN_FURN[k];let r=TOWN_FURN_LOAD[k];
 if(!r){r=TOWN_FURN_LOAD[k]={ok:false,cbs:[],im:null,n:0};townFurnTry(r,d);}
 else if(!r.ok&&r.n>=TOWN_IMG_MAX){r.n=0;townFurnTry(r,d);}
 if(r.ok)cb(r.im);else r.cbs.push(cb);}
function townFurnTry(r,d){r.n++;const im=new Image();
 im.onload=function(){if(!im.naturalWidth)return townFurnFail(r,d);r.ok=true;r.im=im;const c=r.cbs.splice(0);c.forEach(function(f){try{f(im);}catch(e){}});};
 im.onerror=function(){townFurnFail(r,d);};
 im.src=d.u;}
function townFurnFail(r,d){if(r.n>=TOWN_IMG_MAX)return;setTimeout(function(){if(!r.ok)townFurnTry(r,d);},TOWN_IMG_WAIT);}
const TOWN_HOME_LOAD={};
function townHomeImg(skin){const k=TOWN_HOME_IMGS[skin]?skin:'default';let r=TOWN_HOME_LOAD[k];if(!r){r=TOWN_HOME_LOAD[k]={im:new Image()};r.im.src=TOWN_HOME_IMGS[k].u;townImgRetry(r.im,TOWN_HOME_IMGS[k].u);}return r.im;}
function townHomeSkinNow(){ // 지금 보는 방의 스킨 (내 집 또는 친구 집)
 if(TW&&TW.scene==='fhome'&&T2&&T2.foe){const d=t2VT().deco;if(d&&typeof d.skin==='string'&&TOWN_HOME_IMGS[d.skin])return d.skin;return 'default';}
 const h=townMeta().home;return h&&TOWN_HOME_IMGS[h.skin]?h.skin:'default';}

// 연못 그림 (평소 · 겨울 눈 연못). 투명 여백을 잘라 원본 해상도 WebP로 넣었어요. rw·rh = 그림 실제 점 수 · w·h = 가로 7칸 기준 크기 (실제 크기는 ZPOND 의 sw 로 정해져요)
// 마을 입구(아치) · 안내 팻말 그림 (투명 여백을 잘라 원본 해상도 WebP). w·h = 마을 안에서 차지하는 크기 · 모든 계절이 같은 그림이에요
const TOWN_PROP_LOAD={};
function townPropLoad(kind,key,cb){const d=TOWN_PROP[kind][key]||TOWN_PROP[kind].normal,id=kind+':'+(TOWN_PROP[kind][key]?key:'normal');let r=TOWN_PROP_LOAD[id];
 if(!r){r=TOWN_PROP_LOAD[id]={ok:false,cbs:[],im:null,n:0};townPropTry(r,d);}
 else if(!r.ok&&r.n>=TOWN_IMG_MAX){r.n=0;townPropTry(r,d);}
 if(r.ok)cb(r.im);else r.cbs.push(cb);}
function townPropTry(r,d){r.n++;const im=new Image();
 im.onload=function(){if(!im.naturalWidth)return townPropFail(r,d);r.ok=true;r.im=im;const c=r.cbs.splice(0);c.forEach(function(f){try{f(im);}catch(e){}});};
 im.onerror=function(){townPropFail(r,d);};
 im.src=d.u;}
function townPropFail(r,d){if(r.n>=TOWN_IMG_MAX)return;setTimeout(function(){if(!r.ok)townPropTry(r,d);},TOWN_IMG_WAIT);}
// ===== 울타리: 가로 · 세로 · 모서리 그림을 칸 이음새에 맞춰 잘라 붙여요 (칸 한 개 = 가로 16 · 그림 148점) =====
// 이웃 칸 모양(L·R·U·D)에 따라: 왼/오른쪽에 이어지면 가로 울타리 · 위/아래만 이어지면 세로 울타리 · 아래서 올라와 옆으로 꺾이면 모서리 그림 · 혼자면 기둥 하나
// 계절마다 그림 모양(눈 쌓임)이 달라서 자르는 자리를 FZP 에 계절별로 적어 둬요. vm/vt/vb = 세로 그림의 가운데·위끝·아래끝 자르는 줄 · cr = 모서리 그림(시작 줄, 줄 수, 가로 폭, 기둥 가운데, 기둥 높이)
const FZP={normal:{pc:22,vm:[81,245],vt:[4,168],vb:[213,377],cr:[237,142,86,22,137]},snow:{pc:24,vm:[79,237],vt:[0,158],vb:[225,383],cr:[238,147,89,25,144]}};
function townFenceType(x,y){const f=(a,b)=>a>=0&&b>=0&&a<W&&b<H&&MAP.tile[b*W+a]===4,L=f(x-1,y),R=f(x+1,y),U=f(x,y-1),D=f(x,y+1);
 if(U&&!D&&L!==R)return L?'cUL':'cUR';
 if(L||R)return 'h'+(L?1:0)+(R?1:0)+((L&&R)?((x&1)?'b':'a'):'');
 if(U||D)return 'v'+(U?1:0)+(D?1:0);
 return 'p';}
function townFenceSpr(t){const k='fz'+t;if(SPR[k])return SPR[k];
 const R=148/16,cw=16,ch=18,BOT=157,H1=[29.5,176.5,326,473.5],ty=t[0],pk0=(SK.k&&TOWN_PROP.fenceH[SK.k])?SK.k:'normal',Z=FZP[pk0]||FZP.normal;
 const sh=(g,x0,x1)=>{g.fillStyle='rgba(28,40,70,.22)';g.beginPath();g.roundRect?g.roundRect(x0*R,15.9*R,(x1-x0)*R,2*R,R):g.rect(x0*R,15.9*R,(x1-x0)*R,2*R);g.fill();};
 let kind='fenceH',shadow,draw;
 if(ty==='h'){const l=t[1]==='1',r=t[2]==='1',ih=TOWN_PROP.fenceH[pk0].rh,dy=BOT-ih;
  shadow=g=>sh(g,l?0:5,r?16:11);
  draw=(g,im)=>{const c=H1[t[3]==='b'?2:1];
   if(l&&r)g.drawImage(im,c-74,0,148,ih,0,dy,148,ih);
   else if(r)g.drawImage(im,0,0,104,ih,44,dy,104,ih);
   else g.drawImage(im,H1[3]-74,0,105,ih,0,dy,105,ih);};}
 else if(ty==='p'){const ih=TOWN_PROP.fenceH[pk0].rh,pc=Z.pc;shadow=g=>sh(g,5,11);draw=(g,im)=>g.drawImage(im,H1[1]-pc,0,pc*2,ih,74-pc,BOT-ih,pc*2,ih);}
 else if(ty==='v'){kind='fenceV';const u=t[1]==='1',d=t[2]==='1',vm=Z.vm,L=vm[1]-vm[0],s=148/L,vw=TOWN_PROP.fenceV[pk0].rw,dw=Math.round(vw*s),dx=Math.round((148-dw)/2);
  shadow=(g)=>{if(u&&!d)townOval(g,8,16.7,2.9,1,R,'rgba(28,40,70,.24)');};
  draw=(g,im)=>{const rr=u&&!d?Z.vb:(d&&!u?Z.vt:vm);g.drawImage(im,0,rr[0],vw,rr[1]-rr[0],dx,10,dw,Math.round((rr[1]-rr[0])*s));};}
 else{kind='fenceC';const mir=t==='cUL',c=Z.cr;
  const sc=TOWN_PROP.fenceH[pk0].rh/c[4],dh=Math.round(c[1]*sc);
  shadow=g=>sh(g,5,11);
  draw=(g,im)=>{g.save();if(mir){g.translate(cw*R,0);g.scale(-1,1);}g.drawImage(im,0,c[0],c[2],c[1],Math.round(74-c[3]*sc),BOT-dh,Math.round(c[2]*sc),dh);g.restore();};}
 return SPR[k]=townPropCv(kind,cw,ch,R,shadow,draw);}
function townPropSpr(kind,fl){ // 나무·덤불: 원본 해상도 그대로 R배 캔버스에 담아 두고, 그릴 때 townHiRes가 화면 배율(TW.k)에 맞춰 또렷하게 줄여요 (작게 줄였다 키우지 않아요)
 const key=SK.k||'normal',d=TOWN_PROP[kind][key]||TOWN_PROP[kind].normal,R=d.rw/d.w,tree=kind==='tree',cw=d.w+2,ch=d.h+(tree?4:3);
 const cv=townImgCanvas(cw,ch,R),g=cv.getContext('2d');
 g.fillStyle=tree?'rgba(28,40,70,.26)':'rgba(28,40,70,.24)';g.beginPath();
 if(tree){g.ellipse(cw/2*R,(ch-5.2)*R,8.6*R,2.7*R,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(28,40,70,.2)';g.beginPath();g.ellipse(cw/2*R,(ch-5.4)*R,5.8*R,2.3*R,0,0,Math.PI*2);g.fill();}
 else{g.ellipse(cw/2*R,(ch-3.5)*R,(cw-5)/2*R,1.9*R,0,0,Math.PI*2);g.fill();}
 townPropLoad(kind,key,im=>{const g2=cv.getContext('2d');g2.imageSmoothingEnabled=true;try{g2.imageSmoothingQuality='high';}catch(e){}
  if(fl){g2.save();g2.translate(cv.width,0);g2.scale(-1,1);g2.drawImage(im,R,0,d.w*R,d.h*R);g2.restore();}else g2.drawImage(im,R,0,d.w*R,d.h*R);
  cv._k=0;cv._c=null;try{if(TW&&TW.k)townHiRes(cv);}catch(e){}});
 return cv;}
function townTreeSpr(v){const k='tree'+v;if(SPR[k])return SPR[k];const fl=(v&1)===1,k2='treeF'+(fl?1:0); // 좌우 뒤집힌 것과 아닌 것 두 장만 만들어 나눠 써요
 return SPR[k]=SPR[k2]||(SPR[k2]=townPropSpr('tree',fl));}
function townBushSpr(){return SPR.bush||(SPR.bush=townPropSpr('bush',false));}
function townTreeSprProc(v){const k='tree'+v;if(SPR[k])return SPR[k];const shape=v%3,col=v<3?SK.R.leaf:SK.R.leaf2,W2=28,H2=38;
 const C=[[[14,13,9.5],[8,17,6.5],[20,17,6.5],[14,8,6.5]],[[14,12,9],[7,15,6],[21,16,6.5],[13,6,5.5],[18,8,5]],[[14,14,10],[9,9,6.5],[19,10,6.5],[14,20,6]]][shape];
 const canopy=shadeBlob(W2,H2,C,col,{snow:SK.snow});
 return SPR[k]=mk(W2,H2,(g,R)=>{const wd=SK.R.wood;
  R('rgba(28,40,70,.26)',6,31,18,4);R('rgba(28,40,70,.2)',9,30,13,5);
  R(wd.d2,12,22,5,12);R(wd.d,12,22,4,12);R(wd.m,12,23,2,11);R(wd.l,12,24,1,8);R(wd.d2,10,33,9,1);R(wd.d,11,32,7,1);R(wd.d2,11,29,1,5);R(wd.d2,17,29,1,5); // 줄기 + 뿌리
  g.drawImage(canopy,0,0);});}
function townBushSprProc(){if(SPR.bush)return SPR.bush;const col=SK.R.leaf2;
 const b=shadeBlob(18,13,[[9,8,6.3],[4.5,9,4],[13.5,9,4],[9,5,4]],col,{snow:SK.snow});
 return SPR[ 'bush']=mk(20,16,(g,R)=>{R('rgba(28,40,70,.24)',3,12,15,3);g.drawImage(b,1,0);
  if(!SK.snow){const f=SK.base.flowers;R(f[0],5,5,2,2);R(f[2],11,4,2,2);R(f[1],9,8,2,2);}});}
function townRockSpr(){if(SPR.rock)return SPR.rock;const st=SK.R.stone;
 const b=shadeBlob(14,11,[[7,6.5,5.2],[3.5,7.8,3.2],[10.5,8,3.4]],st,{});
 return SPR.rock=mk(18,14,(g,R)=>{R('rgba(28,40,70,.22)',2,10,13,3);g.drawImage(b,1,0);});}
function townPk(kind){const k=SK.k||'normal';return TOWN_PROP[kind][k]?k:'normal';} // 이 계절 그림이 있으면 그 계절 · 없으면 기본
function townPropCv(kind,cw,ch,R,shadow,draw){ // 소품 공통: R배 캔버스에 그림자를 깔고, 그림이 불러지면 원본 해상도로 그려요
 const key=SK.k||'normal',cv=townImgCanvas(cw,ch,R);
 if(shadow)shadow(cv.getContext('2d'),R);
 townPropLoad(kind,key,im=>{const g=cv.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}
  draw(g,im,R);cv._k=0;cv._c=null;try{if(TW&&TW.k)townHiRes(cv);}catch(e){}});
 return cv;}
function townOval(g,x,y,rx,ry,R,col){g.fillStyle=col;g.beginPath();g.ellipse(x*R,y*R,rx*R,ry*R,0,0,Math.PI*2);g.fill();}
function townLampSpr(){if(SPR.lamp)return SPR.lamp;const d=TOWN_PROP.lamp[townPk('lamp')],R=d.rw/d.w,cw=16,ch=d.h+3;
 return SPR.lamp=townPropCv('lamp',cw,ch,R,(g,R)=>townOval(g,cw/2,ch-2,4.6,1.4,R,'rgba(28,40,70,.24)'),(g,im,R)=>g.drawImage(im,((cw-d.w)/2)*R,R,d.w*R,d.h*R));}
function townBenchSpr(){if(SPR.bench)return SPR.bench;const d=TOWN_PROP.bench[townPk('bench')],R=d.rw/d.w,cw=d.w+2,ch=d.h+3;
 return SPR.bench=townPropCv('bench',cw,ch,R,(g,R)=>townOval(g,cw/2,ch-2.2,8.6,1.6,R,'rgba(28,40,70,.24)'),(g,im,R)=>g.drawImage(im,R,0,d.w*R,d.h*R));}
// ===== 마을 모드: 연못 (그림 소품) =====
// 연못은 땅 타일이 아니라 그림 한 장이에요. 그림 크기 = 가로 sw칸 · 세로는 그림 비율대로. 그림이 놓인 칸은 막힘(타일 8)이라 걸어서 들어갈 수 없어요.
function townPondH(sw){return Math.round(sw*T*POND_AR);}
function townPondTiles(p){const w=p.sw*T,h=townPondH(p.sw),GW=POND_FP[0].length,GH=POND_FP.length,out=[]; // 그림이 칸 안에 조금이라도(16점 중 3점 이상) 걸치면 그 칸은 막혀요
 for(let ty=p.y-1;ty<=p.y+Math.ceil(h/T)+1;ty++)for(let tx=p.x-1;tx<=p.x+p.sw;tx++){if(tx<0||ty<0||tx>=W||ty>=H)continue;let c=0;
  for(let sy=0;sy<4;sy++)for(let sx=0;sx<4;sx++){const u=(tx*T+(sx+.5)*T/4-p.x*T)/w,v=(ty*T+(sy+.5)*T/4-p.y*T)/h;if(u>=0&&u<1&&v>=0&&v<1&&POND_FP[(v*GH)|0][(u*GW)|0]==='1')c++;}
  if(c>=3)out.push([tx,ty]);}
 return out;}
function townPondPlace(tile,p){const h=townPondH(p.sw); // 연못 둘레 나무·덤불은 치우고, 그림이 놓인 칸을 막힘(8)으로
 for(let y=p.y-1;y<=p.y+Math.ceil(h/T);y++)for(let x=p.x-1;x<=p.x+p.sw;x++){if(x<0||y<0||x>=W||y>=H)continue;const o=tile[y*W+x];if(o===2||o===7||o===3)tile[y*W+x]=0;}
 townPondTiles(p).forEach(c=>{tile[c[1]*W+c[0]]=8;});}
function townPondSpr(p){const k='pond'+p.sw;if(SPR[k])return SPR[k]; // 평소 · 봄 · 가을 = 평소 연못 / 눈 마을 = 겨울(얼음) 연못
 const key=townPk('pond'),d=TOWN_PROP.pond[key],w=p.sw*T,h=Math.round(w*d.rh/d.rw),R=d.rw/w,cv=townImgCanvas(w,h,R);
 townPropLoad('pond',key,im=>{const g=cv.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}
  g.drawImage(im,0,0,cv.width,cv.height);cv._k=0;cv._c=null;try{if(TW&&TW.k)townHiRes(cv);}catch(e){}});
 return SPR[k]=cv;}
// ===== 마을 모드: 광장 바닥 · 동상 받침대 그림 (새 에셋: 평소 / 겨울 눈 스킨) =====
// w,h = 마을에서 차지하는 크기(도트 칸 기준) · rw,rh = 원본 해상도 · cx,fy = 받침 윗면에서 동상이 서는 자리(가로·세로 비율)
const TOWN_PED_UP=3; // 받침대(와 동상)를 광장 그림 위에서 위로 올리는 도트 수 — 더 올리려면 숫자를 키워요
const TOWN_PLAZA_EL={};
function townPlazaKey(kind){return kind+(SK&&SK.snow?'Snow':'');}
function townPlazaEl(key){let e=TOWN_PLAZA_EL[key];if(!e){e=TOWN_PLAZA_EL[key]=new Image();e.src=TOWN_PLAZA[key].s;townImgRetry(e,TOWN_PLAZA[key].s);try{if(e.decode)e.decode().catch(function(){});}catch(x){}}return e;}
function townPlazaSpr(){if(SPR.plazaImg)return SPR.plazaImg;const key=townPlazaKey('plaza'),d=TOWN_PLAZA[key],R=d.rw/d.w,cv=townImgCanvas(d.w,d.h,R);townImgPaint(cv,{el:townPlazaEl(key),w:d.w,h:d.h},0,0,R);
 const g=cv.getContext('2d');
 // 중앙 위·아래 옛 받침대 2개 자리를 광장 바닥 돌 색으로 깔끔히 덮어요
 const patch=(x,y,w,h)=>{g.fillStyle='#cbc2ab';g.fillRect(x*R,y*R,w*R,h*R);g.strokeStyle='rgba(92,82,66,.22)';g.lineWidth=.8*R;g.strokeRect(x*R+.5,y*R+.5,w*R-1,h*R-1);};
 patch(57,18,22,15);patch(57,51,22,16);
 return SPR.plazaImg=cv;}
function townPedestalSpr(){const st=townViewPlaza().ped||'stone',ky='ped'+st;if(SPR[ky])return SPR[ky];
 const key=townPlazaKey('altar'),d=TOWN_PLAZA[key],R=d.rw/d.w,cv=townImgCanvas(d.w,d.h,R),g=cv.getContext('2d'),el=townPlazaEl(key);
 const go=()=>{g.clearRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}g.drawImage(el,0,0,cv.width,cv.height);
  const tint=c=>{g.save();g.globalCompositeOperation='source-atop';g.fillStyle=c;g.fillRect(0,0,cv.width,cv.height);g.restore();},dot=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x*R),Math.round(y*R),Math.round((w||1)*R),Math.round((h||1)*R));};
  if(st==='gold'){tint('rgba(240,186,64,.46)');tint('rgba(255,243,200,.12)');}
  if(st==='crystal'){tint('rgba(120,205,245,.5)');dot('#ffffff',9,6);dot('#ffffff',15,9);dot('#d8f2ff',12,3);dot('#ffffff',6,12);}
  if(st==='flower'){[[2,17,'#ff8fb3'],[4,19,'#fff6e6'],[20,18,'#ffd95a'],[18,20,'#ff8fb3'],[11,21,'#fff6e6']].forEach(f=>{dot('#5fae5a',f[0]+1,f[1]+1,1,1);dot(f[2],f[0],f[1],2,2);});}
  cv._k=0;cv._c=null;try{if(TW&&TW.k)townHiRes(cv);}catch(e){}};
 if(el.complete&&el.naturalWidth)go();else el.addEventListener('load',go,{once:true});
 cv.ox=Math.round(8-d.cx*d.w);cv.oy=Math.round(4-d.fy*d.h); // 동상 발이 닿는 곳 = 칸 위쪽에서 4도트
 return SPR[ky]=cv;}
// 땅 전체를 한 장에 미리 그려 둬요 (프레임마다 타일을 다시 그리지 않아요)
// ===== 마을 모드: 바닥 타일 (사용자 제작 타일 에셋 82장, 2026-12-01) =====
// 타일 한 장 = 256px 원본을 64px로 줄여 임베드. 땅은 2배(1088×1088) 캔버스에 32px/칸으로 칠하고,
// 그릴 때 544로 줄여서 부드럽게 보여요. 전이 규칙은 TILE-INVENTORY.md 5절을 그대로 따라요:
//  - 전이 타일은 경계 셀(잔디 쪽)에 놓고, 길·돌·물 셀은 베이스 타일을 써요.
//  - 직선: 직교 이웃 중 다른 지형 1개 → A_B_D (예: 흙이 동쪽이면 grass_dirt_E)
//  - 바깥 모서리: 직교 이웃 중 다른 지형 2개(인접) 또는 대각 1개 → 반대쪽 모서리 타일 (예: 흙이 남+서 → NE)
//  - 안쪽 모서리: 셀 자체가 길·돌·물이고 직교 이웃이 전부 같고 대각 1개만 잔디 → inner_D
//  - 돌↔흙, 돌↔물, 흙↔물 사이에는 전이 타일이 없어서 베이스 타일끼리 곧은 경계로 만나요.
//  - 겨울(눈 스킨)에는 grass→snow, grass_stone→snow_snowstone으로 갈아 끼우고, 꽃 타일은 빼요.
//  - 길은 최소 2칸 폭이 원칙이지만, 1칸 길도 전이 타일이 잔디 쪽 셀에 붙어서 그려져요
//    (건물 앞 1칸 길들이 이미 그렇게 동작해요 — 전이는 길 셀이 아니라 옆 잔디 셀에 붙어요).
const TOWN_TILE_IMGS={};let TOWN_TILES_N=0;
Object.keys(TOWN_TILES).forEach(k=>{const im=new Image();im.src='data:image/png;base64,'+TOWN_TILES[k];TOWN_TILE_IMGS[k]=im;
 const done=()=>{TOWN_TILES_N++;if(TOWN_TILES_N>=82){try{if(TW&&SK&&MAP)GROUND=townPaintGround();}catch(e){}}};
 if(im.complete&&im.naturalWidth)done();else{im.addEventListener('load',done);im.addEventListener('error',done);}});
const TOWN_FLOWERS=['grass_flowers_1_daisy','grass_flowers_2_pink','grass_flowers_3_blue','grass_flowers_4_gold'];
// 막다른 길 끝 판정 (코너 타일 규칙용): 잔디 셀 G가 길(B 지형)의 막다른 끝인지.
// G에 닿은 길 셀들의 바깥 이웃(목)에서 길을 따라 퍼져 나가요.
// G의 3×3 바깥에서 길이 닿는 방향(N/S/E/W)이 1개면 막다른 끝, 2개 이상이면 모서리(꺾이는 곳).
// 방향은 3칸 이상 뻗어야 세요 — 2칸 폭 길의 끝 모서리(캡 폭)만으로는 방향으로 안 쳐요.
// 길은 G에서 3칸 이내까지만 따라가요 — 더 멀리 이어지는 길(갈림길·간선)은 이 자리 모서리 판정과 무관해요.
// 0개면 고립된 길 패치라 모서리로 봐요. 물(연못)에는 이 판정을 안 써요.
// MAP이 바뀌면 다시 계산해요 (캐시는 MAP 객체로 구분; 길 레이아웃은 만든 뒤 안 바뀌어요).
let _deadEndCache={map:null,set:null};
function townGroundDeadEndCalc(x,y,B,terrAt){
 const D8=[[0,-1],[0,1],[-1,0],[1,0],[1,-1],[-1,-1],[1,1],[-1,1]];
 const inBox=(ax,ay)=>Math.abs(ax-x)<=1&&Math.abs(ay-y)<=1;
 const adj=[];
 for(const [dx,dy] of D8){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;if(terrAt(nx,ny)===B)adj.push([nx,ny]);}
 if(!adj.length)return false;
 const neck=[],seen=new Set();
 for(const [ax,ay] of adj)for(const [dx,dy] of D8){const nx=ax+dx,ny=ay+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;if(inBox(nx,ny))continue;if(terrAt(nx,ny)!==B)continue;const k=nx+','+ny;if(!seen.has(k)){seen.add(k);neck.push([nx,ny]);}}
 if(!neck.length)return false;
 const dirs=new Set();
 for(let i=0;i<neck.length;i++){
  const [cx,cy]=neck[i],dx=cx-x,dy=cy-y;
  if(dy<=-3)dirs.add('N');if(dy>=3)dirs.add('S');if(dx<=-3)dirs.add('W');if(dx>=3)dirs.add('E');
  if(dirs.size>=2)return false;
  for(const [ox,oy] of D8){const nx=cx+ox,ny=cy+oy;if(nx<0||ny<0||nx>=W||ny>=H)continue;if(Math.abs(nx-x)>3||Math.abs(ny-y)>3)continue;if(inBox(nx,ny))continue;const k=nx+','+ny;if(seen.has(k))continue;if(terrAt(nx,ny)!==B)continue;seen.add(k);neck.push([nx,ny]);}
 }
 return dirs.size===1;
}
// 대각 이웃 셀에 안쪽 모서리 타일이 있고 그 풀 돔이 이 셀(G)을 향하는지.
// 안쪽 타일과 바깥 타일이 같은 모서리 점을 두 번 둥글게 접는 자리인지 보는 거예요.
// (경계 밖은 길 지형으로 봐요 — townGroundTile의 nb()와 같은 규칙)
function townGroundInnerFacesMe(x,y,dx,dy,B,terrAt){
 const cx=x+dx,cy=y+dy;
 if(cx<0||cy<0||cx>=W||cy>=H)return false;
 if(terrAt(cx,cy)!==B)return false;
 const tAt=(ax,ay)=>{if(ax<0||ay<0||ax>=W||ay>=H)return B;return terrAt(ax,ay);};
 if(tAt(cx,cy-1)!==B||tAt(cx,cy+1)!==B||tAt(cx-1,cy)!==B||tAt(cx+1,cy)!==B)return false;
 const dg=[['NE',1,-1],['NW',-1,-1],['SE',1,1],['SW',-1,1]].filter(([d,ox,oy])=>tAt(cx+ox,cy+oy)==='g');
 if(dg.length!==1)return false;
 const back=dx>0?(dy>0?'NW':'SW'):dx<0?(dy>0?'NE':'SE'):null; // C에서 G를 보는 방향
 return dg[0][0]===back;
}
function townGroundTile(x,y){
 const t=MAP.tile[y*W+x];
 const terr=v=>v===1?'d':v===6?'s':'g'; // 연못 타일(8)도 풀처럼 그려요 — 연못 그림만 남기고 파란 물 타일 바닥은 없애요 (충돌은 타일 값으로 따로 막혀요)
 // 가로등(9)·벤치(10)는 땅 위에 놓인 소품이라 타일값만 보면 잔디로 보임.
 // 흙길 위에 놓인 소품 아래가 초록 패치로 보이는 것을 막으려, 직교 이웃 4칸 중 3칸 이상이 같은 비잔디 지형이면 그 지형으로 본다.
 // (이웃이 1~2칸만 흙이면 잔디로 둠 — 길가 가로등 아래에 흙 패치가 생기는 것 방지)
 const terrAt=(x2,y2)=>{const v=MAP.tile[y2*W+x2];const a=terr(v);if(a!=='g'||(v!==9&&v!==10))return a;const cnt={d:0,s:0,w:0};[[0,-1],[0,1],[-1,0],[1,0]].forEach(([dx,dy])=>{const nx=x2+dx,ny=y2+dy;if(nx<0||ny<0||nx>=W||ny>=H)return;const u=terr(MAP.tile[ny*W+nx]);if(cnt[u]!==undefined)cnt[u]++;});const best=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];return cnt[best]>=3?best:'g';};
 // 바깥 모서리 타일을 둬도 되는 자리인지 (B 지형 기준 · 방향 판정은 캐시 있음).
 // 둘 만한 자리 = 막다른 길 끝이면서, 안쪽 모서리 타일과 같은 모서리 점을 안 공유하는 자리.
 // qx,qy = 바깥 타일의 길 쪽 모서리 방향 (대각 이웃 셀).
 const deadEnd=B=>{if(_deadEndCache.map!==MAP)_deadEndCache={map:MAP,set:new Set()};const key=x+','+y+','+B;if(_deadEndCache.set.has(key))return true;if(_deadEndCache.set.has('!'+key))return false;const r=townGroundDeadEndCalc(x,y,B,terrAt);_deadEndCache.set.add(r?key:'!'+key);return r;};
 const keepOuter=(B,qx,qy)=>{if(B!=='d'&&B!=='s')return true;return !townGroundInnerFacesMe(x,y,qx,qy,B,terrAt);};
 const qVec=(a,b)=>{const v=[a,b].find(c=>c==='N'||c==='S'),h=[a,b].find(c=>c==='E'||c==='W');return [h==='E'?1:-1,v==='S'?1:-1];};
 const dirVec=d=>({NE:[1,-1],NW:[-1,-1],SE:[1,1],SW:[-1,1]})[d];
 const A=terrAt(x,y),snow=!!(SK&&SK.snow);
 const base=snow?'snow':'grass';
 const fam={d:snow?'snow_dirt':'grass_dirt',s:snow?'snow_snowstone':'grass_stone',w:snow?'snow_water':'grass_water'};
 const nb=(dx,dy)=>{const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)return A;return terrAt(nx,ny);};
 const N=nb(0,-1),S=nb(0,1),W2=nb(-1,0),E=nb(1,0),NE=nb(1,-1),NW=nb(-1,-1),SE=nb(1,1),SW=nb(-1,1);
 const opp=d=>({N:'S',S:'N',E:'W',W:'E',NE:'SW',NW:'SE',SE:'NW',SW:'NE'})[d];
 const corner=(a,b)=>{const v=[a,b].find(c=>c==='N'||c==='S'),h=[a,b].find(c=>c==='E'||c==='W');return (v||'')+(h||'');};
 const pair=b=>b!==A&&((A==='g')!==(b==='g')); // 전이 타일이 있는 쌍(잔디↔흙/돌/물)만
 if(A==='g'){
  const byB={};
  [['N',N],['S',S],['W',W2],['E',E]].forEach(([d,v])=>{if(pair(v))(byB[v]=byB[v]||{o:[],g:[]}).o.push(d);});
  [['NE',NE],['NW',NW],['SE',SE],['SW',SW]].forEach(([d,v])=>{if(pair(v))(byB[v]=byB[v]||{o:[],g:[]}).g.push(d);});
  const bs=Object.keys(byB);
  if(!bs.length){
   if(t===3&&!snow)return TOWN_FLOWERS[(hsh(x,y,91)*4)|0];
   if(t===0&&!snow&&hsh(x,y,92)<.07)return TOWN_FLOWERS[(hsh(x,y,93)*4)|0];
   return base;
  }
  bs.sort((a,b)=>((byB[b].o.length-byB[a].o.length)||({d:0,s:1,w:2}[a]-{d:0,s:1,w:2}[b]))); // 침입 지형이 여러 개면 직교 이웃이 많은 쪽 우선 (동점 시 흙>돌>물)
  const B=bs[0],o=byB[B].o,g=byB[B].g,f=fam[B];
  const adj=(a,b)=>{const p={N:['E','W'],S:['E','W'],E:['N','S'],W:['N','S']};return p[a].includes(b);};
  if(o.length===1&&!g.length)return f+'_'+o[0];
  if(o.length===2&&adj(o[0],o[1])){const q=qVec(o[0],o[1]);if(B==='w'&&keepOuter(B,q[0],q[1]))return f+'_'+corner(opp(o[0]),opp(o[1]));if(B==='w')return base;return f+'_inner_'+corner(opp(o[0]),opp(o[1]));} // 꺾인 길 안쪽 모서리: 돌/흙은 안쪽 코너 타일 하나(방향은 길 반대쪽 모서리) — 그냥 풀 타일이 아님. 물은 기존 유지(바깥 타일 or 풀). 짧은 진입로 갈림길의 deadEnd 오판으로 바깥 타일이 남지 않게 돌/흙은 바깥 타일 안 그림. 막다른 끝 모서리 타일(619분기)은 그대로 둠
  if(o.length===0&&g.length===1){const q=dirVec(g[0]);if(!keepOuter(B,q[0],q[1]))return base;return f+'_'+opp(g[0]);} // 대각만 닿은 길 모서리: 바깥 타일 대신 풀 (막다른 끝만 바깥 타일)
  if(o.length===1&&g.length){
   const d0=o[0],perp={N:['E','W'],S:['E','W'],E:['N','S'],W:['N','S']}[d0],sides=new Set();
   for(const dg of g){if(dg.indexOf(d0)<0)continue;const other=dg[0]===d0?dg[1]:dg[0];sides.add(other);} // 대각이 직교 방향 양쪽에 있으면 곧은 경계(직선), 한쪽에만 있으면 모서리
   if(sides.size===1){if(B==='s'||B==='d')return f+'_'+d0;const other=[...sides][0],q=qVec(d0,other);if(!keepOuter(B,q[0],q[1]))return f+'_'+d0;return f+'_'+corner(opp(d0),opp(other));} // 한쪽만 대각인 길 모서리: 돌/흙길 끝은 직선 끝단만 (모서리 타일은 대각 셀 하나만 씀), 물은 그대로 바깥 타일
   return f+'_'+d0;
  }
  if(o.length>=1)return f+'_'+o[0];
  return base;
 }
 if(N===A&&S===A&&W2===A&&E===A){
  const dg=[['NE',NE],['NW',NW],['SE',SE],['SW',SW]].filter(([d,v])=>v==='g');
  if(dg.length===1){const dm={NE:[1,-1],NW:[-1,-1],SE:[1,1],SW:[-1,1]}[dg[0][0]];const gt=townGroundTile(x+dm[0],y+dm[1]);if(!(gt&&gt.indexOf('_inner_')>=0))return fam[A]+'_inner_'+dg[0][0];} // 대각 풀 셀이 모서리 셀이라 안쪽 타일을 이미 깔았으면 길 셀은 그냥 길 (돌/흙도 원래 동작 — 이 맵에서는 대각 풀 셀이 618 안쪽 타일을 깔아서 길 셀 안쪽 타일은 안 생김)
 }
 return A==='d'?'dirt_path':A==='s'?(snow?'snow_stone':'stone_path'):'water';
}
// 땅 전체를 한 장에 미리 그려 둬요 (프레임마다 타일을 다시 그리지 않아요)
function townPaintGround(){
 const GW=W*T*2,GH=H*T*2,c=document.createElement('canvas');c.width=GW;c.height=GH;
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;
 if(!MAP||!SK){g.fillStyle='#67b25e';g.fillRect(0,0,GW,GH);return c;}
 const TS=32; // 2배 땅의 칸 크기
 const fbFor=k=>k.indexOf('dirt')>=0?'#e6c993':k.indexOf('stone')>=0?'#bcc3d2':k.indexOf('water')>=0?'#4aa8d8':k.indexOf('snow')>=0?'#e6eff5':'#67b25e';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=townGroundTile(x,y),im=TOWN_TILE_IMGS[k];
  if(im&&im.complete&&im.naturalWidth)g.drawImage(im,x*TS,y*TS,TS,TS);
  else{g.fillStyle=fbFor(k);g.fillRect(x*TS,y*TS,TS,TS);} // 타일 이미지가 아직 안 뜬 칸은 단색으로 메워요 (다 뜨면 다시 칠해요)
 }
 return c;}

// ===== 마을 모드: 건물 · 문 · 푯말 그림 (디자인 가이드 v1) =====
// 건물 그림에는 창문·횃불 위치(win/lights)가 같이 담겨요 → 밤에 불빛이 켜져요
function townShingleRoof(R,rp,x0,y0,w,h,inset,rowH){ // 위가 좁은 기와 지붕
 for(let y=0;y<h;y++){const ins=Math.floor((h-1-y)*inset),xa=x0-2+ins,xb=x0+w+2-ins,ri=Math.floor(y/rowH),ry=y%rowH;
  for(let x=xa;x<xb;x++){let c=rp.m;const sx=((x-xa)+(ri%2?3:0))%6;
   if(ry===0)c=rp.l;else if(ry===rowH-1)c=rp.d;else if(sx===0)c=rp.d;else if(ry===1&&sx!==5)c=mixc(rp.m,rp.l,.4);
   if(x-xa<2)c=ry===rowH-1?rp.m:rp.l;if(xb-x<=2)c=rp.d;
   R(c,x,y0+y,1,1);}
  R(rp.d2,xa-1<0?0:xa-1,y0+y,1,1);R(rp.d2,xb,y0+y,1,1);} // 옆 윤곽
 R(rp.h,x0-2+Math.floor((h-1)*inset),y0,w+4-2*Math.floor((h-1)*inset),1); // 용마루 빛
 R(rp.d2,x0-3,y0+h-1,w+6,1);}
function townWindow(R,g,x,y,lights){ // 창문 10x11 + 창턱 + 화분 상자
 const w=SK.R.wood,f=SK.base.flowers;
 R(w.d2,x-1,y-1,12,13);R(w.l,x,y,10,1);R(w.m,x,y,1,11);R('#b6e4fb',x+1,y+1,8,4);R('#86c8ee',x+1,y+5,8,5);R('#e6f7ff',x+1,y+1,2,3);R('#ffffff',x+2,y+1,1,1);
 R(w.m,x+4,y+1,1,9);R(w.m,x,y+5,10,1);R(w.d,x+5,y+1,1,9);
 R(w.l,x-2,y+11,14,2);R(w.d,x-2,y+12,14,1); // 창턱
 R(w.d2,x-1,y+13,12,3);R(w.m,x,y+13,10,2);R(w.l,x,y+13,10,1);
 [[0,f[0]],[2,f[2]],[4,f[1]],[6,f[3]],[8,f[0]]].forEach(([dx,c],i)=>{R(SK.R.leaf.m,x+dx,y+11,2,2);R(c,x+dx,y+10-(i%2),2,2);});
 lights&&lights.push({x:x+1,y:y+1,w:8,h:9});}
function townDoorSpr(R,x,y,w,h,lights,arch){ // 나무 문 (위가 둥근 모양)
 const wd=SK.R.wood,st=SK.R.stone;
 R(st.d2,x-1,y-1,w+2,h+1);R(st.l,x-1,y,1,h);R(st.m,x,y-1,w,1);
 R(wd.d2,x,y,w,h);R(wd.m,x+1,y+1,w-2,h-1);R(wd.l,x+1,y+1,3,h-1);
 for(let i=4;i<w-1;i+=4)R(wd.d,x+i,y+1,1,h-1);
 R(wd.l,x+1,y+1,w-2,1);R(wd.d,x+1,y+h/2,w-2,1);R(wd.l,x+1,y+h/2+1,w-2,1);
 if(arch){R(st.d2,x-1,y-1,2,2);R(st.d2,x+w-1,y-1,2,2);} // 둥근 모서리
 R(SK.R.gold.h,x+w-4,y+h/2+2,2,2);R(SK.R.gold.d,x+w-3,y+h/2+3,2,1);
 R(st.m,x-2,y+h,w+4,2);R(st.l,x-2,y+h,w+4,1);R(st.d,x-2,y+h+1,w+4,1);} // 계단
function townLantern(R,x,y,lights,r){R(SK.R.iron.d2,x,y,3,1);R('#ffe58a',x,y+1,3,3);R('#fffbe0',x+1,y+1,1,2);R(SK.R.iron.d2,x,y+4,3,1);lights&&lights.push({x:x+1,y:y+2,r:r||14});}
Object.keys(TOWN_IMG).forEach(k=>{const i=new Image();i.src=TOWN_IMG[k].s;TOWN_IMG[k].el=i;townImgRetry(i,TOWN_IMG[k].s);try{if(i.decode)i.decode().catch(()=>{});}catch(e){}});
function townImgD(id){const w=SK&&SK.snow&&TOWN_IMG_W[id]?TOWN_IMG_W[id]:null;if(w){if(!w.el){const i=new Image();i.src=w.s;w.el=i;townImgRetry(i,w.s);try{if(i.decode)i.decode().catch(function(){});}catch(e){}}return w;}return TOWN_IMG[id];} // 눈 스킨(12월)에는 겨울 건물 · 나머지 계절에는 평소 건물

function townImgPaint(cv,d,x,y,R){const g=cv.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}const go=()=>{g.drawImage(d.el,x*R,y*R,d.w*R,d.h*R);cv._k=0;cv._c=null;try{if(TW&&TW.k)townHiRes(cv);}catch(e){}};if(d.el.complete&&d.el.naturalWidth)go();else d.el.addEventListener('load',go,{once:true});}
function townImgCanvas(cw,ch,R){const cv=document.createElement('canvas');cv.width=Math.round(cw*R);cv.height=Math.round(ch*R);cv.lw=cw;cv.lh=ch;return cv;}
function townHiRes(im){const k=TW.k;if(im._k===k&&im._c)return im._c;let cur=im;const tw=Math.max(1,Math.round(im.lw*k)),th=Math.max(1,Math.round(im.lh*k));
 while(cur.width/2>=tw){const h=document.createElement('canvas');h.width=Math.max(tw,cur.width>>1);h.height=Math.max(th,cur.height>>1);const g=h.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}g.drawImage(cur,0,0,h.width,h.height);cur=h;}
 if(cur.width!==tw){const h=document.createElement('canvas');h.width=tw;h.height=th;const g=h.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}g.drawImage(cur,0,0,tw,th);cur=h;}
 im._k=k;return im._c=cur;}
const TOWN_TALLGRASS={"w":20,"h":12,"rw":180,"rh":154,"s":"data:image/webp;base64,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"};
function townRuinSpr(k){const sk="ruin_"+k;if(SPR[sk])return SPR[sk];const d=TOWN_RUINS[k],R=d.rw/d.w,cv=townImgCanvas(d.w,d.h,R),g=cv.getContext("2d"),im=new Image();im.src=d.s;townImgRetry(im,d.s);const go=()=>{g.clearRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality="high";}catch(e){}g.drawImage(im,0,0,cv.width,cv.height);cv._k=0;cv._c=null;};if(im.complete&&im.naturalWidth)go();else im.addEventListener("load",go,{once:true});cv.ox=0;cv.oy=0;if(k==="brazier")cv.lights=[{x:9,y:8,r:18}];return SPR[sk]=cv;}
function townTallGrassSpr(){if(SPR.tallgrass)return SPR.tallgrass;const d=TOWN_TALLGRASS,R=d.rw/d.w,cv=townImgCanvas(d.w,d.h,R),g=cv.getContext('2d'),im=new Image();im.src=d.s;townImgRetry(im,d.s);const go=()=>{g.clearRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}g.drawImage(im,0,0,cv.width,cv.height);cv._k=0;cv._c=null;};if(im.complete&&im.naturalWidth)go();else im.addEventListener('load',go,{once:true});cv.ox=0;cv.oy=0;return SPR.tallgrass=cv;}
const TOWN_SHW={center:107,castle:46,home:72,arcade:80,nbA:72,school:77,arena:84,hall:126,obs:81,shop:53,plot:66,hackarena:86,dungeon:92}; // 건물 하단 실제 폭(도트) — 이미지 97% 높이에서 실측. 건물 그림자는 이미지 너비가 아니라 이 폭에 맞춰 타원으로 깔아요.
function townImgSpr(b){const d=townImgD(b.id);if(!d||!d.el)return null;const k='i'+b.id;if(SPR[k])return SPR[k];
 const R=d.rw/d.w,pw=b.w*T,ph=b.h*T,sx=b.dc*T+8-(d.w>>1),ox=Math.max(0,-sx),ix=sx+ox,oy=Math.max(0,d.h-ph),iy=oy+ph-d.h;
 const cv=townImgCanvas(Math.max(ix+d.w,ox+pw)+4,oy+ph+6,R),g=cv.getContext('2d');
 {const shw=(d.shw||TOWN_SHW[b.id]||d.w),shx=(ix+d.w/2)*R,shy=(iy+d.h-2.5)*R;g.fillStyle='rgba(28,40,70,.15)';g.beginPath();g.ellipse(shx,shy,shw/2*R,4.2*R,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(28,40,70,.22)';g.beginPath();g.ellipse(shx,shy,shw/2*.72*R,2.6*R,0,0,Math.PI*2);g.fill();} // 건물 그림자: 직사각형 띠 → 타원 (건물 하단 폭에 맞춤)
 const _ls=Array.isArray(d.L)?d.L:(TOWN_IMG[b.id]&&Array.isArray(TOWN_IMG[b.id].L)?TOWN_IMG[b.id].L:[]);townImgPaint(cv,d,ix,iy,R);cv.ox=ox;cv.oy=oy;cv.up=Math.max(0,oy-20);cv.win=[];cv.lights=_ls.map(l=>({x:ix+l[0]-ox,y:iy+l[1]-oy,r:l[2]}));return SPR[k]=cv;}
function townShopSpr(){const d=townImgD('shop');if(!d||!d.el)return null;if(SPR.shopImg)return SPR.shopImg;
 const R=d.rw/d.w,cw=STALL.w*T,cv=townImgCanvas(cw,d.h+4,R),g=cv.getContext('2d'),ix=(cw-d.w)>>1;
 {g.fillStyle='rgba(28,40,70,.15)';g.beginPath();g.ellipse(cw/2*R,(d.h-2)*R,26*R,3.5*R,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(28,40,70,.22)';g.beginPath();g.ellipse(cw/2*R,(d.h-2)*R,19*R,2.4*R,0,0,Math.PI*2);g.fill();}const _ls=Array.isArray(d.L)?d.L:(TOWN_IMG.shop&&Array.isArray(TOWN_IMG.shop.L)?TOWN_IMG.shop.L:[]);townImgPaint(cv,d,ix,0,R);cv.oy=d.h-T;cv.ox=0;cv.lights=_ls.map(l=>({x:ix+l[0],y:l[1]-cv.oy,r:l[2]}));return SPR.shopImg=cv;}
function townBuildingSpr(b){if(b.slot!=null){const id=t2SlotOwner(b.slot)?'nbA':'plot';const im=townImgSpr({id,w:b.w,h:b.h,dc:b.dc});if(im)return im;}{const im=townImgSpr(b);if(im)return im;}if(b.kind==='arena'||b.kind==='hall'||b.kind==='obs')return townWorldSpr(b);const k='b'+b.id;if(SPR[k])return SPR[k];
 const pw=b.w*T,ph=b.h*T,PL=6,PT=b.kind==='castle'?30:18,PR=10,PB=6,wd=SK.R.wood,st=SK.R.stone,win=[],lights=[];
 const cv=mk(pw+PL+PR,ph+PT+PB,(g,R0)=>{const R=(c,x,y,w,h)=>R0(c,x+PL,y+PT,w,h);
  {g.fillStyle='rgba(28,40,70,.13)';g.beginPath();g.ellipse(PL+pw/2,PT+ph+1.5,pw/2,3,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(28,40,70,.20)';g.beginPath();g.ellipse(PL+pw/2,PT+ph+1.5,pw/2*.72,2,0,0,Math.PI*2);g.fill();} // 바닥 그림자: 직사각형+오른쪽 세로 띠 → 타원 (폴백 경로)
  if(b.kind==='castle'){const S=ramp('#9ea8bd'),B=ramp('#4f82da'),brick=(x,y,w,h,lit)=>{ // 벽돌 면
    R(S.d2,x-1,y,1,h);R(S.m,x,y,w,h);for(let yy=y;yy<y+h;yy+=5){R(S.d,x,yy,w,1);for(let xx=x+((((yy-y)/5)|0)%2?4:0);xx<x+w;xx+=8)R(S.d,xx,yy,1,Math.min(5,y+h-yy));}
    R(S.l,x,y,2,h);R(S.h,x,y,1,h);R(S.d,x+w-3,y,3,h);R(S.d2,x+w-1,y,1,h);};
   const merl=(x,y,w)=>{for(let xx=x;xx<x+w;xx+=8){R(S.d2,xx-1,y-5,7,5);R(S.m,xx,y-5,5,5);R(S.l,xx,y-5,5,1);R(S.l,xx,y-5,1,5);R(S.d,xx+4,y-5,1,5);}};
   brick(0,34,26,ph-34);merl(0,34,26);R(S.d2,0,34,26,1);                       // 왼쪽 낮은 성벽
   brick(54,34,16,ph-34);merl(54,34,16);                                        // 오른쪽 이음 벽
   brick(22,14,36,ph-14);merl(22,14,36);R(S.d2,22,14,36,1);                      // 가운데 문루 (가장 높아요)
   // 오른쪽 둥근 탑 + 푸른 원뿔 지붕
   brick(68,10,28,ph-10);for(let y=10;y<ph;y++){R(S.d,68,y,1,1);} merl(68,10,28);
   for(let y=-14;y<10;y++){const hw=Math.round((y+16)/26*19),cx=82;R(B.m,cx-hw,y,hw*2,1);R(B.l,cx-hw,y,Math.max(1,Math.round(hw*.5)),1);R(B.h,cx-hw,y,1,1);R(B.d,cx+hw-Math.max(2,Math.round(hw*.45)),y,Math.max(2,Math.round(hw*.45)),1);R(B.d2,cx-hw-1,y,1,1);R(B.d2,cx+hw,y,1,1);if(y%4===0)R(B.d,cx-hw,y,hw*2,1);}
   R(B.d2,62,9,40,1);R(S.d2,81,-22,1,10);R('#ff5a5f',82,-22,8,5);R('#ff9aa0',82,-22,8,1);R('#c23a46',82,-18,8,1); // 깃발
   [[76,24],[76,44]].forEach(([x,y])=>{R(S.d2,x,y,5,9);R('#ffcf6a',x+1,y+1,3,7);R('#fff2b0',x+1,y+1,1,3);lights.push({x:x+1,y:y+1,w:3,h:7});});
   R(S.d2,36,20,1,1);[[27,28],[49,28]].forEach(([x,y])=>{R(S.d2,x,y,3,8);R(S.d2,x-1,y+2,5,1);R('#2a2440',x+1,y+1,1,6);});  // 화살구멍
   // 붉은 깃발 (문루 위)
   R('#ffd86a',33,18,14,1);R('#c23a46',34,19,12,17);R('#ff5a5f',34,19,4,17);R('#8e2432',42,19,4,17);for(let i=0;i<6;i++)R('#c23a46',34+i*2,36+(i%2),2,2);R('#ffd86a',38,24,4,5);R('#fff2b0',39,25,2,2); // 현수막 + 금 문장
   // 성문 (아치)
   const dxp=b.dc*T;R(S.d2,dxp-5,ph-30,26,30);R(S.l,dxp-4,ph-29,2,29);R(S.m,dxp-4,ph-29,24,3);
   R('#241d3a',dxp-1,ph-26,18,26);R('#241d3a',dxp,ph-27,16,1);R(wd.d2,dxp,ph-24,16,24);R(wd.m,dxp+1,ph-23,14,23);R(wd.l,dxp+1,ph-23,4,23);for(let i=5;i<15;i+=5)R(wd.d,dxp+i,ph-23,1,23);R(wd.d2,dxp,ph-16,16,1);R(wd.d2,dxp,ph-7,16,1);R(SK.R.gold.h,dxp+11,ph-13,2,3);
   R(S.d2,dxp-5,ph-30,26,1);R(S.d2,dxp-1,ph-27,1,1);R(S.d2,dxp+17,ph-27,1,1);
   // 횃불 두 개
   [[dxp-8,ph-22],[dxp+22,ph-22]].forEach(([x,y])=>{R(wd.d2,x,y+3,2,6);R('#ff9a2a',x-1,y,4,4);R('#ffd23f',x,y,2,3);R('#fff6c4',x,y+1,1,1);lights.push({x:x+1,y:y+1,r:20,warm:1});});
   if(SK.snow){R('#ffffff',22,12,36,2);R('#e3edf6',22,14,36,1);R('#ffffff',68,8,28,2);}
  }else{
   const roofH=b.kind==='center'?30:22,wallH=ph-roofH,rp=ramp(b.roof),wl=ramp(b.wall),dxp=b.dc*T;
   if(b.id==='home'){R(st.d2,pw-24,-9,8,14);R(st.m,pw-23,-9,6,14);R(st.l,pw-23,-9,2,14);R(st.d,pw-18,-9,1,14);R(st.d2,pw-25,-11,10,3);R(st.l,pw-24,-11,8,2);for(let y=-7;y<4;y+=3)R(st.d,pw-23,y,6,1);}
   townShingleRoof(R,rp,0,0,pw,roofH,.34,4);
   // 지붕 아래 그림자 + 벽
   R(wl.m,0,roofH,pw,wallH);R(wl.l,0,roofH,2,wallH);R(wl.d,pw-3,roofH,3,wallH);R(wl.d2,0,roofH,1,wallH);R(wl.d2,pw-1,roofH,1,wallH);
   for(let y=roofH+4;y<ph-4;y+=4)R(mixc(b.wall,'#3d3a78',.1),2,y,pw-5,1);
   R('rgba(40,30,90,.32)',1,roofH,pw-2,3);R('rgba(40,30,90,.16)',1,roofH+3,pw-2,2);
   R(st.d2,0,ph-5,pw,5);R(st.m,1,ph-4,pw-2,4);R(st.l,1,ph-4,pw-2,1);R(st.d,1,ph-1,pw-2,1);for(let x=4;x<pw-2;x+=7)R(st.d,x,ph-4,1,3); // 돌 기초
   R(wd.m,0,roofH,2,wallH-5);R(wd.l,0,roofH,1,wallH-5);R(wd.d,pw-2,roofH,2,wallH-5); // 모서리 기둥
   if(b.kind==='center'){const cx=(pw/2)|0,cy=14,rr=7;for(let yy=-rr;yy<=rr;yy++)for(let xx=-rr;xx<=rr;xx++){const d=Math.hypot(xx+.5,yy+.5);if(d<=rr){R(d>rr-1.2?'#7b1f2c':(yy<0?'#ff4d5a':'#ffffff'),cx+xx,cy+yy,1,1);}}
    R('#7b1f2c',cx-rr,cy,rr*2+1,1);R('#ffffff',cx-2,cy-2,5,5);R('#7b1f2c',cx-2,cy-2,5,1);R('#7b1f2c',cx-2,cy+2,5,1);R('#7b1f2c',cx-2,cy-2,1,5);R('#7b1f2c',cx+2,cy-2,1,5);R('#d7dbe6',cx-1,cy-1,3,3);R('#ff9aa0',cx-5,cy-5,2,2);
    for(let i=0;i<3;i++){R(wd.d2,10+i*0,0,0,0);} }
   if(b.id==='arcade'){for(let x=3;x<pw-3;x+=5){R(x%10===3?'#ffd23f':'#ff7ad9',x,roofH-2,2,2);lights.push({x:x,y:roofH-2,w:2,h:2});}
    const sx=((pw/2)|0)-13,sy=6;R('#1f1838',sx,sy,26,10);R('#ff7ad9',sx,sy,26,1);R('#ff7ad9',sx,sy+9,26,1);R('#ff7ad9',sx,sy,1,10);R('#ff7ad9',sx+25,sy,1,10);R('#7be0ff',sx+4,sy+3,7,5);R('#fffbe0',sx+5,sy+4,2,2);R('#ffd23f',sx+14,sy+3,2,2);R('#ff5a5f',sx+18,sy+3,2,2);R('#7be0ff',sx+15,sy+6,6,1);lights.push({x:sx+1,y:sy+1,w:24,h:8,col:'#ff7ad9'});}
   if(b.id==='nbA'){const ax=dxp-2;for(let i=0;i<20;i+=4){R(i%8===0?'#ffffff':'#ff9a2a',ax+i,ph-26,4,6);}R('#d9741a',ax,ph-21,20,1);}
   if(b.id==='school'){const cx0=((pw/2)|0)-5,cy0=Math.max(1,roofH-12);R(SK.R.stone.d2,cx0-1,cy0-1,12,12);R(SK.R.stone.l,cx0,cy0,10,10);R('#fffdf2',cx0+1,cy0+1,8,8);R('#3a3350',cx0+5,cy0+2,1,4);R('#3a3350',cx0+5,cy0+5,3,1);R(SK.R.gold.m,cx0+4,cy0+4,2,2);
    for(let i=0;i<3;i++){R(['#e5534b','#4f82da','#ffd23f'][i],pw-9+i*2,ph-10,2,5);}R(SK.R.wood.d2,pw-10,ph-5,8,1);}
   for(let wx=0;wx<b.w;wx++){if(wx===dxp/T)continue;if(b.id==='arcade'&&Math.abs(wx*T+8-(dxp+8))<14&&b.w<=4&&false)continue;townWindow(R,g,wx*T+3,roofH+6,win);}
   const dh=b.kind==='center'?19:16;townDoorSpr(R,dxp+2,ph-dh-2,12,dh,lights,true);
   if(b.id!=='arcade')townLantern(R,dxp+(dxp>pw/2?-3:15),ph-dh-8,lights);
   if(b.kind==='center'){[[dxp-9],[dxp+19]].forEach(([x])=>{R(wd.d2,x,ph-9,8,6);R('#c0643a',x+1,ph-8,6,4);R('#e08a5a',x+1,ph-8,6,1);[3,5,7].forEach((dx,i)=>{R(SK.base.flowers[i%4],x+dx-2,ph-12+(i%2),2,3);});R(SK.R.leaf.m,x+2,ph-11,4,2);});}
   if(SK.snow){const ti=Math.floor((roofH-1)*.34),sx0=-2+ti,sw=pw+4-2*ti;R('#ffffff',sx0,0,sw,2);R('#e3edf6',sx0,2,sw,1);for(let x=sx0+2;x<sx0+sw-2;x+=7)R('#ffffff',x,3+(x%3),3,1);for(let x=sx0+5;x<sx0+sw-4;x+=11)R('#eef5fb',x,8+(x%4),4,1);}
  }
 });
 cv.ox=PL;cv.oy=PT;cv.win=win;cv.lights=lights;return SPR[k]=cv;}
function townSignSpr(){if(SPR.sign)return SPR.sign;const d=TOWN_PROP.signpost[townPk('signpost')],R=d.rw/d.w,cw=d.w+2,ch=d.h+3;
 return SPR.sign=townPropCv('signpost',cw,ch,R,(g,R)=>townOval(g,cw/2,ch-2.2,6,1.5,R,'rgba(28,40,70,.24)'),(g,im,R)=>g.drawImage(im,R,0,d.w*R,d.h*R));}
function townBoardSpr(){if(SPR.board)return SPR.board;const d=TOWN_PROP.sign[townPk('sign')],R=d.rw/d.w,cw=d.w+2,ch=d.h+3;
 return SPR.board=townPropCv('sign',cw,ch,R,(g,R)=>townOval(g,cw/2,ch-2.2,5,1.5,R,'rgba(28,40,70,.24)'),(g,im,R)=>g.drawImage(im,R,0,d.w*R,d.h*R));}
function townWeeklyBoardSpr(){if(SPR.wboard)return SPR.wboard;
 const cw=32,ch=28,R=6,cv=townImgCanvas(cw,ch,R),g=cv.getContext('2d');
 const paint=(im)=>{g.clearRect(0,0,cw*R,ch*R);townOval(g,16,25.8,14.2,2.2,R,'rgba(28,40,70,.22)');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}g.drawImage(im,0,0,cw*R,ch*R);};
 const im=gmImg('prop_wb');
 if(im&&im.complete&&im.naturalWidth){paint(im);return SPR.wboard=cv;}
 if(im&&!im._wbHook){im._wbHook=1;im.addEventListener('load',()=>{try{paint(im);}catch(e){}});}
 const wd=SK.R.wood,rf=ramp('#5876a8'),rr=(x,y,w,h,r,col)=>{g.fillStyle=col;townRR(g,x*R,y*R,w*R,h*R,r*R);g.fill();};
 townOval(g,16,25.6,14.2,2.2,R,'rgba(28,40,70,.24)');
 [6.2,23.2].forEach(px=>{rr(px,16,2.6,9.8,.8,wd.d2);rr(px+.3,16,2,9.5,.6,wd.m);rr(px+.4,16,.7,9,.4,wd.l);rr(px-.3,24.2,3.2,1.6,.5,'#6b7280');});
 rr(2.5,6.2,27,15.8,1.5,wd.d2);rr(3,6.6,26,14.8,1.2,wd.m);rr(3.2,6.8,25.6,1.2,.6,wd.l);
 rr(4.5,8.2,23,11.6,.8,'#8c5c32');rr(5,8.6,22,10.8,.6,'#dfba84');
 rr(1,3.2,30,4.2,1.2,rf.d2);rr(1.5,2.5,29,4.2,1.2,rf.m);rr(2.2,2.7,27.6,1.3,.6,rf.l);
 return SPR.wboard=cv;}
function townArchSpr(e){const k='arch'+e.id;if(SPR[k])return SPR[k]; // 마을 입구 그림: 가운데 들보에 글씨(lbl = 가운데 x·y · 최대 폭)를 쓰고, 등불 두 개가 밤에 켜져요
 const d=TOWN_PROP.arch[townPk('arch')],R=d.rw/d.w,cw=d.w,ch=d.h+3;
 const cv=townPropCv('arch',cw,ch,R,(g,R)=>townOval(g,cw/2,ch-2.2,cw*.46,1.8,R,'rgba(28,40,70,.22)'),(g,im,R)=>g.drawImage(im,0,0,d.w*R,d.h*R));
 cv.lbl=[cw/2,18.5,36];cv.lights=[{x:15.4,y:27.2,r:16,warm:1},{x:40.1,y:27.2,r:16,warm:1}];return SPR[k]=cv;}

// ===== 마을 모드: 조명 · 말풍선 · 이름표 (디자인 가이드 v1) =====
// 하루 시간대 색 보정(곱하기) → 창문·가로등·횃불 빛번짐(더하기) → 가장자리 어둡게(비네트) 순서로 올라가요.
const TOD_KEYS=[[0,'#6f7dba',1],[5,'#7a88c2',.95],[6.5,'#f4c8a8',.45],[8,'#fff0dc',.1],[10,'#ffffff',0],[16,'#ffffff',0],[17.5,'#ffe1bb',.2],[19,'#efb7aa',.6],[20.5,'#8a8dc8',.92],[22,'#6f7dba',1],[24,'#6f7dba',1]];
function townTod(){const m=townMeta();let h;
 if(m.tod==='day')h=12;else if(m.tod==='dusk')h=19;else if(m.tod==='night')h=22.5;else{const d=new Date();h=d.getHours()+d.getMinutes()/60;}
 let a=TOD_KEYS[0],b=TOD_KEYS[1];for(let i=0;i<TOD_KEYS.length-1;i++)if(h>=TOD_KEYS[i][0]&&h<=TOD_KEYS[i+1][0]){a=TOD_KEYS[i];b=TOD_KEYS[i+1];break;}
 const t=b[0]===a[0]?0:(h-a[0])/(b[0]-a[0]);
 return{c:mixc(a[1],b[1],t),g:a[2]+(b[2]-a[2])*t,h,label:h>=5&&h<9?'아침':h>=9&&h<17?'낮':h>=17&&h<20.5?'저녁':'밤'};}
const GLOW={};
function townGlow(r,col){const k=r+col;if(GLOW[k])return GLOW[k];const c=hx(col);
 return GLOW[k]=mk(r*2,r*2,(g)=>{const gr=g.createRadialGradient(r,r,0,r,r,r);gr.addColorStop(0,`rgba(${c},.8)`);gr.addColorStop(.35,`rgba(${c},.32)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,r*2,r*2);});}
function townLighting(g,cx,cy,vw,vh,ts,objs,low){
 const L=townTod();TW.tod=L;
 if(L.g>0.02){g.save();g.globalCompositeOperation='multiply';g.fillStyle=L.c;g.fillRect(0,0,vw,vh);g.restore();}
 if(L.g>0.08){ // 불 켜기: 창문 · 가로등 · 횃불 · 등불
  const fl=low?1:(.94+Math.sin(ts/170)*.04+Math.sin(ts/53)*.02),A=Math.min(1,L.g);
  g.save();
  objs.forEach(o=>{const im=o.img,ls=im.lights;
   if(o.lamp){const X=o.x+8-cx,Y=o.y+9-cy;if(X<-40||Y<-40||X>vw+40||Y>vh+60)return;g.globalCompositeOperation='lighter';g.globalAlpha=A*.9*fl;g.drawImage(townGlow(26,'#ffd58a'),X-26,Y-26);g.globalAlpha=A*.55;g.drawImage(townGlow(26,'#ffd58a'),X-22,Y+8,44,22);return;}
   if(!ls||o.x+(im.lw||im.width)<cx||o.x>cx+vw||o.y+(im.lh||im.height)<cy||o.y>cy+vh)return;
   const ox=o.x+(im.ox||0)-cx,oy=o.y+(im.oy||0)-cy;
   ls.forEach(l=>{if(l.w){g.globalCompositeOperation='source-over';g.globalAlpha=A*.92;g.fillStyle=l.col||'#ffe7a6';g.fillRect(ox+l.x,oy+l.y,l.w,l.h);
     g.globalCompositeOperation='lighter';g.globalAlpha=A*.5;const r=Math.max(10,Math.max(l.w,l.h)*1.7);g.drawImage(townGlow(Math.round(r),l.col||'#ffd58a'),ox+l.x+l.w/2-r,oy+l.y+l.h/2-r);}
    else{g.globalCompositeOperation='lighter';g.globalAlpha=A*(l.warm?.68*fl:.42);const r=l.r||14;g.drawImage(townGlow(r,l.warm?'#ffb45a':'#ffca78'),ox+l.x-r,oy+l.y-r);}});});
  g.restore();}
 // 가장자리를 살짝 어둡게 (화면이 한곳에 모이는 느낌)
 if(TW.vig){g.save();g.imageSmoothingEnabled=true;g.globalAlpha=.9;g.drawImage(TW.vig,0,0,vw,vh);g.restore();}}
function townMakeVig(vw,vh){const c=document.createElement('canvas');c.width=Math.max(2,vw>>1);c.height=Math.max(2,vh>>1);const g=c.getContext('2d'),r=Math.hypot(c.width,c.height)/2;
 const gr=g.createRadialGradient(c.width/2,c.height/2,r*.55,c.width/2,c.height/2,r*1.02);gr.addColorStop(0,'rgba(12,16,40,0)');gr.addColorStop(1,'rgba(12,16,40,.38)');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);return c;}
// ---- 말풍선 · 이름표 · 느낌표 (부드러운 UI 층: 해상도가 높아서 둥글게 그려요)
function townRR(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);}
const TFONT='6.2px Jua, Galmuri11, sans-serif',_PW=Object.create(null);let _pwN=0;try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{for(const k in _PW)delete _PW[k];_pwN=0;});}catch(e){} // 이름표 너비 캐시: 'constructor' 같은 이름도 안전하게, 폰트 로드 전 잰 너비는 버려요
function townPlate(g,txt,x,y,col){g.save();g.font=TFONT;g.textBaseline='middle';let tw=_PW[txt];if(tw===undefined){tw=Math.ceil(g.measureText(txt).width);if(_pwN>200){for(const k in _PW)delete _PW[k];_pwN=0;}_PW[txt]=tw;_pwN++;}const w=tw+11,h=9;x=Math.round(x-w/2);y=Math.round(y)-5;
 g.fillStyle='rgba(10,14,32,.3)';townRR(g,x,y+1.2,w,h,4);g.fill();
 g.fillStyle='rgba(22,28,54,.82)';townRR(g,x,y,w,h,4);g.fill();g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=.5;townRR(g,x+.25,y+.25,w-.5,h-.5,4);g.stroke();
 g.fillStyle=col||'#ffd23f';g.beginPath();g.arc(x+4.5,y+h/2,1.4,0,6.283);g.fill();
 g.fillStyle='#fff';g.textAlign='left';g.fillText(txt,x+8,y+h/2+.4);g.restore();}
function townBubble(g,text,x,y,vw,vh){g.save();g.font=TFONT;g.textAlign='left';g.textBaseline='middle';
 const maxW=108,lines=[];let cur='';for(const ch of Array.from(text)){const tt=cur+ch;if(g.measureText(tt).width>maxW&&cur){lines.push(cur);cur=ch.trim()?ch:'';}else cur=tt;}if(cur)lines.push(cur);
 const w=Math.min(maxW,Math.max(...lines.map(l=>g.measureText(l).width)))+12,h=lines.length*9.5+7;
 let bx=Math.round(x-w/2),by=Math.round(y-h-3);bx=Math.max(2,Math.min(vw-w-2,bx));by=Math.max(2,by);
 const tx=Math.max(bx+7,Math.min(bx+w-7,Math.round(x)));
 g.fillStyle='rgba(10,14,32,.25)';townRR(g,bx,by+1.4,w,h,4);g.fill();
 g.fillStyle='rgba(255,255,255,.97)';townRR(g,bx,by,w,h,4);g.fill();g.beginPath();g.moveTo(tx-2.6,by+h-.4);g.lineTo(tx,by+h+3);g.lineTo(tx+2.6,by+h-.4);g.fill();
 g.fillStyle='#2a2438';lines.forEach((l,i)=>g.fillText(l,bx+6,by+5.4+i*9.5));g.restore();}
function townDrawBang(g,x,y,low,ts){const bob=low?0:Math.sin(ts/260)*1.6;y=y+bob;g.save();
 g.fillStyle='rgba(10,14,32,.25)';g.beginPath();g.ellipse(x,y+9,3.4,1.1,0,0,6.283);g.fill();
 g.fillStyle='#eb3d54';g.beginPath();g.arc(x,y,6.2,0,6.283);g.fill();
 g.fillStyle='rgba(255,170,175,.35)';g.beginPath();g.arc(x-1.2,y-1.6,3.4,0,6.283);g.fill();
 g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.arc(x,y,6.2,0,6.283);g.stroke();g.fillStyle='#fff';townRR(g,x-.9,y-3.6,1.8,4.4,.9);g.fill();g.beginPath();g.arc(x,y+2.6,1,0,6.283);g.fill();g.restore();}
function townDrawQuestMark(g,x,y,low,ts,mk){const bob=low?0:Math.sin(ts/260)*1.6;y=y+bob;g.save();
 g.fillStyle='#f8b62c';g.beginPath();g.arc(x,y,5,0,6.283);g.fill();
 g.fillStyle='rgba(255,245,180,.4)';g.beginPath();g.arc(x-1,y-1.3,2.7,0,6.283);g.fill();
 g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.arc(x,y,5,0,6.283);g.stroke();g.fillStyle='#4a3200';g.font='bold 10px Galmuri11, Jua, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(mk,x,y+.5);g.restore();} // 의뢰 표시: ! = 수락할 의뢰 있음, ? = 완료(보상 대기)

// ===== 마을 모드: 집 안 (방 · 가구) 그림 (디자인 가이드 v1) =====
function townFurnSpr(k){const key='f'+k;if(SPR[key])return SPR[key];const d=TOWN_FURN[k];
 if(!d)return SPR[key]=mk(16,16,()=>{});
 const R=d.rw/d.w,cv=townImgCanvas(d.w,d.h,R);
 townFurnLoad(k,im=>{const g=cv.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}
  g.drawImage(im,0,0,cv.width,cv.height);cv._k=0;cv._c=null;try{if(TW&&TW.k)townHiRes(cv);}catch(e){}});
 return SPR[key]=cv;}  // 가구는 이미지 에셋으로 그려요 (옛 도트 그림 제거, 2026-12-01)
function townHomeGround(){return townHomeImg(townHomeSkinNow());}  // 집 안은 방 그림 한 장으로 그려요 (스킨별 그림 · 테마 침대 포함)
// 집 안 분위기: 따뜻한 색 + 스탠드·TV 빛 + 가장자리 어둡게
function townHomeLight(g,vw,vh,ts){const L=townTod(),col=mixc('#fff1dc',L.c,Math.min(.6,L.g*.5)),cx=TW.cx,cy=TW.cy;
 g.save();g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,vw,vh);
 g.globalCompositeOperation='lighter';const f=S.meta.settings.lowfx?1:(.95+Math.sin(ts/230)*.04);
 townCurFur().forEach(fu=>{const X=fu[1]*T-cx+8,Y=fu[2]*T-cy+8;
  if(fu[0]==='lamp'){g.globalAlpha=(.55+L.g*.4)*f;g.drawImage(townGlow(30,'#ffd58a'),X-30,Y-26);}
  else if(fu[0]==='tv'){g.globalAlpha=.4+L.g*.3;g.drawImage(townGlow(24,'#9fd4ff'),X-24,Y-20);}});
 [5,7].forEach(wx=>{g.globalAlpha=.16*(1-L.g*.8);g.drawImage(townGlow(26,'#fff0c0'),wx*T+8-cx-26+0,2*T-cy-6,52,40);}); // 창으로 들어오는 빛
 g.restore();
 if(TW.vig){g.save();g.imageSmoothingEnabled=true;g.globalAlpha=.9;g.drawImage(TW.vig,0,0,vw,vh);g.restore();}}

function townApplySkin(key){
 SK=TOWN_SKINS[key]||TOWN_SKINS.normal;SK.k=TOWN_SKINS[key]?key:'normal';SPR={};HIMG={};const b=SK.base=TOWN_BASE[key]||TOWN_BASE.normal;
 SK.R={grass:ramp(b.grass),path:ramp(b.path),leaf:ramp(b.leaf),leaf2:ramp(b.leaf2),stone:ramp(b.stone),wood:ramp(b.wood),water:ramp(b.water),iron:ramp('#565c78'),gold:ramp('#f0c04a')};
 SK.pal=Object.assign({},SK.pal,{bg:SK.R.grass.d2});
 GROUND=townPaintGround();
 return SK;}
function townHeroImg(dir,walk,flip){let sid='',pg='m';try{sid=(window.pskId&&window.pskId())||'';pg=(S.meta&&S.meta.pg)||'m';}catch(e){}
 const k=dir+walk+flip+pg+sid;let im=HIMG[k];if(!im){im=new Image();try{im._noMir=dir==='right'&&window.pskHasEx&&window.pskHasEx(sid)?1:0;im.src=gpHeroSpr(dir,walk,flip);}catch(e){}HIMG[k]=im;}
 if(!(im.complete&&im.naturalWidth))return townHeroImg.last||null;
 if(im.naturalWidth>64){if(!im._b){ // 큰 스킨 그림은 두 번에 나눠 줄여서 또렷하게 만들어 둬요
   const m=document.createElement('canvas');m.width=m.height=136;const mg=m.getContext('2d');mg.imageSmoothingQuality='high';mg.drawImage(im,0,0,136,136);
   const c=document.createElement('canvas');c.width=c.height=102;const cg=c.getContext('2d');cg.imageSmoothingQuality='high';cg.drawImage(m,0,0,102,102);c.big=1;if(im._noMir)c.noMir=1;im._b=c;}
  return townHeroImg.last=im._b;}
 return townHeroImg.last=im;}
function townHaloSpr(tier){
 const k='halo_'+tier;if(SPR[k])return SPR[k];
 const S=96,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),cx=S/2,cy=S/2;
 const pal={gold:['255,246,185','255,208,64','245,158,11'],silver:['245,252,255','186,222,255','125,180,245'],bronze:['255,232,195','235,156,88','194,102,42']}[tier]||['255,240,180','255,208,64','245,158,11'];
 const gr=g.createRadialGradient(cx,cy,3,cx,cy,S*0.48);
 gr.addColorStop(0,'rgba('+pal[0]+',.78)');
 gr.addColorStop(.38,'rgba('+pal[1]+',.42)');
 gr.addColorStop(.72,'rgba('+pal[2]+',.14)');
 gr.addColorStop(1,'rgba('+pal[2]+',0)');
 g.fillStyle=gr;g.beginPath();g.arc(cx,cy,S*0.48,0,6.283);g.fill();
 g.save();g.translate(cx,cy);
 for(let i=0;i<8;i++){
  g.save();g.rotate(i*Math.PI/4);
  const rg=g.createLinearGradient(0,0,0,-S*0.44);
  rg.addColorStop(0,'rgba('+pal[0]+',.46)');
  rg.addColorStop(.6,'rgba('+pal[1]+',.18)');
  rg.addColorStop(1,'rgba('+pal[1]+',0)');
  g.fillStyle=rg;g.beginPath();g.moveTo(-2.5,-4);g.lineTo(2.5,-4);g.lineTo(7,-S*0.43);g.lineTo(-7,-S*0.43);g.closePath();g.fill();
  g.restore();
 }
 g.strokeStyle='rgba('+pal[0]+',.52)';g.lineWidth=1.8;g.beginPath();g.arc(0,0,S*0.26,0,6.283);g.stroke();
 g.restore();
 return SPR[k]=c;
}
function townDrawHalo(g,tier,x,y,r,ts,nSpk){
 const h=townHaloSpr(tier),pulse=.78+.22*Math.sin(ts/380+(tier==='silver'?1.2:tier==='bronze'?2.4:0));
 g.save();g.globalAlpha=pulse;g.drawImage(h,x-r,y-r,r*2,r*2);
 for(let i=0;i<nSpk;i++){
  const a=ts/950+i*(6.283/nSpk),tw=Math.max(0,Math.sin(ts/300+i*1.9));
  if(tw>.18){
   const sx=Math.round(x+Math.cos(a)*(r*.58)),sy=Math.round(y+Math.sin(a*1.2)*(r*.44));
   g.globalAlpha=tw*.92;
   g.fillStyle=tier==='silver'?'#e6f4ff':tier==='bronze'?'#ffdcb8':'#fff8cc';
   g.fillRect(sx-1,sy,3,1);g.fillRect(sx,sy-1,1,3);
   g.fillStyle='#ffffff';g.fillRect(sx,sy,1,1);
  }
 }
 g.restore();
}
function townToneImg(im,tone){if(!im)return null;const t=tone||'gray',cache=im._tones||(im._tones={});if(cache[t])return cache[t];try{const w=im.width||im.naturalWidth,h=im.height||im.naturalHeight;if(!w||!h)return im;const c=document.createElement('canvas');c.width=w;c.height=h;if(im.big)c.big=1;if(im.noMir)c.noMir=1;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){if(p[i+3]<10)continue;const l=p[i]*.299+p[i+1]*.587+p[i+2]*.114;let r,g,b;if(t==='gold'){r=l*1.12+34;g=l*.92+18;b=l*.36+2;}else if(t==='silver'){r=l*1.02+14;g=l*1.05+17;b=l*1.14+24;}else if(t==='bronze'){r=l*1.08+26;g=l*.72+12;b=l*.44+4;}else{r=g=b=l*1.06+8;}p[i]=Math.min(255,Math.max(0,Math.round(r)));p[i+1]=Math.min(255,Math.max(0,Math.round(g)));p[i+2]=Math.min(255,Math.max(0,Math.round(b)));}x.putImageData(d,0,0);return cache[t]=c;}catch(e){return im;}}
function townHeroPaint(g,im,X,Y,mirror){ // 스킨(큰 그림)은 17칸 크기로 줄여 그려요 · 기본 주인공(16×16)은 그대로
 const mir=mirror&&!im.noMir;
 if(im.big){g.save();g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}
  if(mir){g.translate(X+16,Y);g.scale(-1,1);g.drawImage(im,-2,-5,20,20);}else g.drawImage(im,X-2,Y-5,20,20);g.restore();return;}
 if(mir){g.save();g.translate(X+16,Y);g.scale(-1,1);g.drawImage(im,0,0);g.restore();}else g.drawImage(im,X,Y);}

// ===== 마을 모드: 내 집 (안쪽 방 · 가구) =====
const HW=9,HH=8,HDOOR=[4,7],HINC=[7,2],FMAX=16;  // 방 가로·세로 칸 · 문 매트 · 알 부화기 · 가구 최대 개수
const FURN={  // 가구 목록 (새 이미지 에셋 · 2026-12-01 — 옛 도트 가구는 모두 제거)
 bed:{n:'침대',ic:'🛏️',h:2,solid:1,fixed:1},
 table:{n:'탁자',ic:'🟫',solid:1,need:0},
 roundtable:{n:'둥근 탁자',ic:'⭕',solid:1,need:0},
 chair:{n:'의자',ic:'🪑',solid:1,need:0},
 rug:{n:'둥근 깔개',ic:'🟥',solid:0,need:3,flat:1},
 carpet:{n:'네모 러그',ic:'🟦',solid:0,price:14,flat:1},
 plant:{n:'화분',ic:'🪴',solid:1,need:5},
 bigplant:{n:'큰 화분',ic:'🌿',solid:1,price:12},
 shelf:{n:'책장',ic:'📚',solid:1,need:10},
 sofa:{n:'소파',ic:'🛋️',solid:1,price:18},
 dresser:{n:'서랍장',ic:'🗄️',solid:1,price:20},
 fireplace:{n:'벽난로',ic:'🔥',h:2,solid:1,price:28},
 hangplant:{n:'행잉플랜트',ic:'🌱',solid:1,price:10,hang:1},
 crate:{n:'상자',ic:'📦',solid:1,price:8},
 basket:{n:'바구니',ic:'🧺',solid:1,price:8},
 desk:{n:'공부 책상',ic:'📖',solid:1,price:22},
  th_arm_green:{n:'🪑 초록 안락의자',ic:'🪑',solid:1,price:20},
  th_stool_light:{n:'🪵 밝은 그루터기 스툴',ic:'🪵',solid:1,price:8},
  th_stool_med:{n:'🪵 중간 그루터기 스툴',ic:'🪵',solid:1,price:8},
  th_stool_dark:{n:'🪵 어두운 그루터기 스툴',ic:'🪵',solid:1,price:8},
  th_wicker:{n:'🪑 위커 의자',ic:'🪑',solid:1,price:12},
  th_sofa_teal:{n:'🛋️ 청록 소파',ic:'🛋️',solid:1,price:22},
  th_chair_black:{n:'🪑 검은 하이백 의자',ic:'🪑',solid:1,price:14},
  th_cabinet_gothic:{n:'🗄️ 고딕 장',ic:'🗄️',h:2,solid:1,price:26},
  th_arm_purple:{n:'🪑 보라 안락의자',ic:'🪑',solid:1,price:20},
  th_chair_purple_back:{n:'🪑 보라 하이백 의자',ic:'🪑',solid:1,price:16},
  th_chair_wood:{n:'🪑 나무 의자',ic:'🪑',solid:1,price:10},
  th_arm_plaid_orange:{n:'🪑 주황 격자 안락의자',ic:'🪑',solid:1,price:18},
  th_chair_light:{n:'🪑 밝은 나무 의자',ic:'🪑',solid:1,price:10},
  th_fp_brick:{n:'🔥 벽돌 벽난로',ic:'🔥',h:2,solid:1,price:28},
  th_fp_gothic:{n:'🔥 어두운 고딕 벽난로',ic:'🔥',h:2,solid:1,price:30},
  th_fp_ivy:{n:'🌿 담쟁이 돌 벽난로',ic:'🔥',h:2,solid:1,price:30},
  th_fp_garland:{n:'🎄 갈란드 벽난로',ic:'🔥',h:2,solid:1,price:30},
  th_bookshelf_dark:{n:'📚 어두운 책장',ic:'📚',h:2,solid:1,price:26},
  th_fp_dark:{n:'🔥 검은 벽난로',ic:'🔥',h:2,solid:1,price:28},
  th_desk_crystal:{n:'🔮 수정구 책상',ic:'🔮',solid:1,price:26},
  th_throne:{n:'👑 보라 왕좌 의자',ic:'👑',solid:1,price:24},
  th_cabinet_potion:{n:'🧪 물약장',ic:'🧪',h:2,solid:1,price:26},
  th_rug_red_magic:{n:'🔮 마법 러그',ic:'🧶',solid:0,price:14,flat:1},
  th_candelabra:{n:'🕯️ 촛대',ic:'🕯️',solid:1,price:16},
  th_potion_set:{n:'🧪 마법 물약 세트',ic:'🧪',solid:1,price:18},
  th_tree:{n:'🎄 크리스마스 트리',ic:'🎄',h:2,solid:1,price:28},
  th_fp_stocking:{n:'🎄 양말 벽난로',ic:'🔥',h:2,solid:1,price:28},
  th_table_xmas:{n:'🎄 크리스마스 식탁',ic:'🎄',solid:1,price:24},
  th_chair_red:{n:'🎄 빨간 의자',ic:'🪑',solid:1,price:12},
  th_arm_plaid_red:{n:'🎄 빨간 격자 안락의자',ic:'🪑',solid:1,price:18},
  th_gifts:{n:'🎁 선물',ic:'🎁',solid:1,price:16},
  th_rug_red_xmas:{n:'🎄 크리스마스 러그',ic:'🧶',solid:0,price:14,flat:1},
  th_poinsettia:{n:'🌺 포인세티아',ic:'🌺',solid:1,price:12},
  th_lantern_xmas:{n:'🎄 크리스마스 랜턴',ic:'🏮',solid:1,price:12},
  th_bookshelf_shell:{n:'🐚 조개 책장',ic:'🐚',h:2,solid:1,price:26},
  th_table_round_sea:{n:'🌊 원형 테이블',ic:'🌊',solid:1,price:20},
  th_chest:{n:'💰 보물상자',ic:'💰',solid:1,price:20},
  th_rug_stripe:{n:'🌊 줄무늬 러그',ic:'🧶',solid:0,price:12,flat:1},
  th_palm:{n:'🌴 야자 화분',ic:'🌴',solid:1,price:16},
  th_surfboard:{n:'🌊 서핑보드',ic:'🌊',h:2,solid:1,price:24},
  th_vase_shell:{n:'🐚 조개 화병',ic:'🐚',solid:1,price:12},
  th_lantern_sea:{n:'💡 바다 랜턴',ic:'💡',solid:1,price:12},
  th_cushion:{n:'🎋 방석',ic:'🎋',solid:0,price:8,flat:1},
  th_table_low:{n:'🎋 낮은 원형 탁자',ic:'🎋',solid:1,price:18},
  th_dresser_jp:{n:'🎋 서랍장',ic:'🎋',solid:1,price:22},
  th_screen:{n:'🎋 병풍',ic:'🎋',h:2,solid:1,price:26},
  th_tatami:{n:'🎋 다다미',ic:'🎋',solid:0,price:12,flat:1},
  th_bonsai:{n:'🎋 분재',ic:'🎋',solid:1,price:16},
  th_bonsai_pine:{n:'🎋 소나무 분재',ic:'🎋',solid:1,price:16},
  th_vase_cherry:{n:'🌸 벚꽃 화병',ic:'🌸',solid:1,price:14},
  th_lantern_jp:{n:'🏮 등롱',ic:'🏮',solid:1,price:14},
  th_bamboo:{n:'🎋 대나무',ic:'🎋',solid:1,price:12},
  th_bookshelf_ivy:{n:'🌿 담쟁이 책장',ic:'🌿',h:2,solid:1,price:26},
  th_fp_stone:{n:'🌿 돌 벽난로',ic:'🔥',h:2,solid:1,price:28},
  th_table_stump:{n:'🌿 그루터기 테이블',ic:'🌿',solid:1,price:22},
  th_dresser_garden:{n:'🌿 정원 서랍장',ic:'🌿',solid:1,price:22},
  th_rug_leaf:{n:'🌿 잎 러그',ic:'🧶',solid:0,price:12,flat:1},
  th_fern:{n:'🌿 고사리 화분',ic:'🌿',solid:1,price:12},
  th_hang_ivy:{n:'🌿 행잉플랜트',ic:'🌿',solid:1,price:14,hang:1},
  th_lamp_mushroom:{n:'🍄 버섯 램프',ic:'🍄',solid:1,price:16},
  th_basket:{n:'🧺 바구니',ic:'🧺',solid:1,price:12},
  th_bookshelf_mint:{n:'📗 밝은 책장',ic:'📗',h:2,solid:1,price:24},
  th_table_white:{n:'🤍 흰 원형 테이블',ic:'🤍',solid:1,price:20},
  th_arm_blue:{n:'💙 하늘색 안락의자',ic:'💙',solid:1,price:18},
  th_chair_beige:{n:'🪑 베이지 의자',ic:'🪑',solid:1,price:10},
  th_chair_beige_grid:{n:'🪑 베이지 격자 의자',ic:'🪑',solid:1,price:10},
  th_dresser_white:{n:'🤍 흰 서랍장',ic:'🤍',solid:1,price:20},
  th_rug_pastel:{n:'🌸 파스텔 러그',ic:'🧶',solid:0,price:12,flat:1},
  th_lamp_floor:{n:'💡 스탠드 램프',ic:'💡',h:2,solid:1,price:16},
  th_monstera:{n:'🌿 몬스테라',ic:'🌿',solid:1,price:14},
  th_plant_small:{n:'🌱 작은 화분',ic:'🌱',solid:1,price:8},
  th_tray:{n:'☕ 트레이',ic:'☕',solid:1,price:12},
};
const FURN_SIDE={fireplace:'th_fp_brick',th_fp_dark:'th_fp_gothic',th_fp_stone:'th_fp_ivy',th_fp_stocking:'th_fp_garland',th_throne:'th_chair_purple_back',th_chair_beige:'th_chair_beige_grid'};
const FURN_SIDE_REV={};Object.keys(FURN_SIDE).forEach(k=>{FURN_SIDE_REV[FURN_SIDE[k]]=k;});
function townFurnRotNext(k,cur){cur=cur|0;if(FURN_SIDE[k])return cur===0?2:(cur===2?3:0);return cur===1?0:1;}
function townFurnRotLabel(k,cur){cur=cur|0;if(FURN_SIDE[k])return cur===2?'측면(우)':cur===3?'측면(좌)':'정면';return cur===1?'반대쪽':'기본';}
function townCurFur(){return (TW&&TW.scene==='fhome'&&T2&&T2.foe)?t2VT().fur:townMeta().home.fur;} // 지금 보는 방의 가구 (내 집 또는 친구 집)

function townIncPos(){if(TW&&TW.scene==='fhome')return HINC;const h=townMeta().home;return (h&&Array.isArray(h.inc)&&h.inc.length>=2)?h.inc:HINC;} // 내 집 부화기 자리 (저장값) · 친구 집은 기본 자리
function townIncCanPlace(x,y){if(x<0||x>=HW||y<2||y>=HH-1)return false;if(x===HDOOR[0]&&y>=HH-2)return false;return homeIndexAt(x,y)<0;}
function homeSolid(x,y){
 if(x===HDOOR[0]&&y===HDOOR[1])return false;
 if(TW&&(TW.scene==='home'||TW.scene==='fhome')){const _ip=townIncPos();if(x===_ip[0]&&y===_ip[1])return true;}
 if(x<0||x>=HW||y<2||y>=HH-1)return true;
 const i=homeIndexAt(x,y);return i>=0&&!!FURN[townCurFur()[i][0]].solid;}
function townIncShade(hex,k){try{const n=parseInt(String(hex).slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const f=k<0?0:255,t=Math.abs(k);r=Math.round(r+(f-r)*t);g=Math.round(g+(f-g)*t);b=Math.round(b+(f-b)*t);return `rgb(${r},${g},${b})`;}catch(e){return hex;}}
function townIncubatorSpr(eggOv){let egg=eggOv!==undefined?eggOv:null;if(eggOv===undefined){try{egg=typeof gd==='function'?gd(S.meta).egg:null;}catch(e){}}
 const fed=egg?Math.max(0,egg.fed|0):0,cr=!egg?0:fed>=75?3:fed>=50?2:fed>=25?1:0;
 const k='inc3d_'+(egg?egg.t+'_c'+cr:'e');if(SPR[k])return SPR[k];
 const cw=16,ch=20,R=6,cv=townImgCanvas(cw,ch,R),g=cv.getContext('2d');
 g.imageSmoothingEnabled=false;
 const ec=(egg&&(typeof TYPE_COL!=='undefined'&&TYPE_COL[egg.t]))||'#ffd23f',hi=townIncShade(ec,.58),lo=townIncShade(ec,-.38),dk=townIncShade(ec,-.64);
 const OL='#1b1210';
 const ell=(x,y,rx,ry,col,rot)=>{g.fillStyle=col;g.beginPath();g.ellipse(x*R,y*R,rx*R,ry*R,rot||0,0,6.283);g.fill();};
 const rr=(x,y,w,h,r,col)=>{g.fillStyle=col;townRR(g,x*R,y*R,w*R,h*R,r*R);g.fill();};
 const rrs=(x,y,w,h,r,col,lw)=>{g.strokeStyle=col;g.lineWidth=(lw||.5)*R;townRR(g,x*R,y*R,w*R,h*R,r*R);g.stroke();};
 const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x*R),Math.round(y*R),Math.max(1,Math.round(w*R)),Math.max(1,Math.round(h*R)));};
 const star4=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x*R,(y-r)*R);g.quadraticCurveTo(x*R,y*R,(x+r)*R,y*R);g.quadraticCurveTo(x*R,y*R,x*R,(y+r)*R);g.quadraticCurveTo(x*R,y*R,(x-r)*R,y*R);g.quadraticCurveTo(x*R,y*R,x*R,(y-r)*R);g.fill();};
 const crack=(pts)=>{g.strokeStyle='#2c1810';g.lineWidth=.36*R;g.lineJoin='round';g.lineCap='round';g.beginPath();pts.forEach((p,i)=>{if(i===0)g.moveTo(p[0]*R,p[1]*R);else g.lineTo(p[0]*R,p[1]*R);});g.stroke();};

 // 1. 바닥 접촉 그림자 (묵직한 3/4 시점 그림자)
 townOval(g,8.1,18.2,6.8,1.8,R,'rgba(16,12,24,.36)');
 townOval(g,8.0,17.9,6.0,1.4,R,'rgba(16,12,24,.24)');

 // 2. 받침대 다리 (좌우 입체 발판 + 진한 외곽선)
 rr(2.3,16.9,2.2,1.5,.4,OL);rr(11.5,16.9,2.2,1.5,.4,OL);
 px(2.7,17.1,1.4,.9,'#59371c');px(2.7,17.1,.6,.9,'#7d5029');
 px(11.9,17.1,1.4,.9,'#59371c');px(11.9,17.1,.6,.9,'#7d5029');

 // 3. 받침대 본체 앞면 + 옆면(좌/우 명암 분리로 3D 박스 느낌)
 rr(1.3,12.2,13.4,5.4,1.0,OL); // 전체 외곽선
 const bodyG=g.createLinearGradient(1.7*R,12.5*R,14.3*R,17.3*R);
 bodyG.addColorStop(0,'#9c6633');bodyG.addColorStop(.55,'#7a4c22');bodyG.addColorStop(1,'#523014');
 rr(1.7,12.5,12.6,4.7,.75,bodyG);
 // 아래쪽 짙은 그림자 띠 + 황동 하단 몰딩
 px(1.8,16.4,12.4,.75,'#3d220d');
 rr(1.7,15.8,12.6,.65,.2,'#b88228');px(2.1,15.8,6.0,.28,'#ffe38a');px(1.8,16.3,12.4,.22,'#5e3e0b');
 // 나무 패널 세로 음영(좌·중·우)
 px(2.1,13.0,.5,2.7,'#b57b42');px(13.4,13.0,.5,2.7,'#47280f');
 px(2.1,13.2,11.8,.35,'rgba(255,245,210,.18)');

 // 4. 받침대 윗면(Top Deck: 3/4 시점으로 위가 보이는 타원/사다리꼴 데크!)
 g.fillStyle=OL;g.beginPath();g.moveTo(1.3*R,13.2*R);g.lineTo(2.4*R,10.7*R);g.quadraticCurveTo(8*R,10.0*R,13.6*R,10.7*R);g.lineTo(14.7*R,13.2*R);g.quadraticCurveTo(8*R,14.1*R,1.3*R,13.2*R);g.closePath();g.fill();
 const topG=g.createLinearGradient(0,10.5*R,0,13.6*R);topG.addColorStop(0,'#c99552');topG.addColorStop(.5,'#a67038');topG.addColorStop(1,'#845324');
 g.fillStyle=topG;g.beginPath();g.moveTo(1.8*R,13.0*R);g.lineTo(2.7*R,11.0*R);g.quadraticCurveTo(8*R,10.35*R,13.3*R,11.0*R);g.lineTo(14.2*R,13.0*R);g.quadraticCurveTo(8*R,13.8*R,1.8*R,13.0*R);g.closePath();g.fill();
 // 윗면 앞쪽 황동 림(하이라이트)
 g.strokeStyle='#ffe48f';g.lineWidth=.38*R;g.beginPath();g.moveTo(2.0*R,13.0*R);g.quadraticCurveTo(8*R,13.75*R,14.0*R,13.0*R);g.stroke();

 // 5. 윗면 안쪽 알 소켓(깊이감 있는 오목한 홈 + 황동 링)
 ell(8,12.05,5.3,1.45,OL);
 ell(8,12.0,4.9,1.22,'#d4a238');
 ell(8,12.05,4.4,1.02,'#191c34');
 if(egg){
  const glow=g.createRadialGradient(8*R,12.0*R,.2*R,8*R,12.0*R,4.4*R);
  glow.addColorStop(0,hi);glow.addColorStop(.5,ec);glow.addColorStop(1,'rgba(20,24,48,0)');
  g.globalAlpha=.65;g.fillStyle=glow;g.beginPath();g.ellipse(8*R,12.0*R,4.3*R,.98*R,0,0,6.283);g.fill();g.globalAlpha=1;
 }
 // 소켓 안쪽 바닥 그림자
 ell(8,12.2,3.1,.68,'rgba(0,0,0,.45)');

 // 6. 앞면 중앙 제어 패널(입체 베젤 + 속성 코어 + LED)
 rr(5.5,13.6,5.0,2.1,.45,OL);
 rr(5.8,13.85,4.4,1.6,.3,'#262b47');
 rrs(5.8,13.85,4.4,1.6,.3,'#cfa038',.25);
 // 중앙 속성 보석
 ell(8,14.65,.62,.62,OL);
 ell(8,14.65,.46,.46,egg?ec:'#52597a');
 if(egg){ell(7.85,14.48,.18,.18,'#ffffff');}
 // 좌/우 에너지 LED 2개씩 + 리벳 4개
 [6.5,7.15,8.85,9.5].forEach((x,idx)=>{
  const on=egg&&(cr>=(idx<2?1:2)||(idx===0&&fed>0));
  ell(x,14.65,.24,.24,OL);
  ell(x,14.65,.17,.17,on?ec:'#3d4363');
  if(on)ell(x-.04,14.6,.07,.07,'#fff');
 });
 [[2.5,13.6],[13.5,13.6],[2.5,15.4],[13.5,15.4]].forEach(([rx,ry])=>{
  ell(rx,ry,.25,.25,'#4a2f14');ell(rx-.04,ry-.04,.16,.16,'#f0c45a');
 });

 // 7. 유리 돔 뒷면 (아치 + 내부 은은한 빛)
 const dome=()=>{g.beginPath();g.moveTo(2.9*R,12.1*R);g.lineTo(2.9*R,6.1*R);g.quadraticCurveTo(2.9*R,2.0*R,8*R,2.0*R);g.quadraticCurveTo(13.1*R,2.0*R,13.1*R,6.1*R);g.lineTo(13.1*R,12.1*R);g.closePath();};
 dome();
 const dg=g.createLinearGradient(2.9*R,2.0*R,13.1*R,12.1*R);
 dg.addColorStop(0,'rgba(210,240,255,.32)');dg.addColorStop(.5,'rgba(160,215,255,.16)');dg.addColorStop(1,'rgba(90,150,210,.28)');
 g.fillStyle=dg;g.fill();
 if(egg){
  const gl=g.createRadialGradient(8*R,8.8*R,.5*R,8*R,8.8*R,5.5*R);
  gl.addColorStop(0,ec);gl.addColorStop(1,'rgba(255,255,255,0)');
  g.globalAlpha=.26;g.fillStyle=gl;g.fillRect(2.8*R,2.2*R,10.4*R,10.0*R);g.globalAlpha=1;
 }

 // 8. 알 본체 (선명한 외곽선 + 3D 셰이딩 + 금띠)
 if(egg){
  ell(8,8.85,3.2,4.0,OL);
  g.save();g.beginPath();g.ellipse(8*R,8.85*R,2.82*R,3.62*R,0,0,6.283);g.clip();
  const bg=g.createRadialGradient(6.6*R,6.4*R,.4*R,8.4*R,9.4*R,4.8*R);
  bg.addColorStop(0,hi);bg.addColorStop(.42,ec);bg.addColorStop(.82,lo);bg.addColorStop(1,dk);
  g.fillStyle=bg;g.fillRect(4*R,4*R,8*R,9*R);
  // 황금 벨트 + 그림자
  const band=g.createLinearGradient(5*R,0,11*R,0);
  band.addColorStop(0,'#8f6214');band.addColorStop(.28,'#ffe999');band.addColorStop(.55,'#d9a634');band.addColorStop(1,'#6e480a');
  g.fillStyle=band;g.beginPath();g.moveTo(5.1*R,8.7*R);g.quadraticCurveTo(8*R,10.2*R,10.9*R,8.7*R);g.lineTo(10.9*R,9.75*R);g.quadraticCurveTo(8*R,11.25*R,5.1*R,9.75*R);g.closePath();g.fill();
  g.strokeStyle=OL;g.lineWidth=.22*R;g.beginPath();g.moveTo(5.1*R,8.7*R);g.quadraticCurveTo(8*R,10.2*R,10.9*R,8.7*R);g.moveTo(5.1*R,9.75*R);g.quadraticCurveTo(8*R,11.25*R,10.9*R,9.75*R);g.stroke();
  [[6.3,9.2],[8,9.5],[9.7,9.2]].forEach(p=>{g.save();g.translate(p[0]*R,p[1]*R);g.rotate(Math.PI/4);g.fillStyle=OL;g.fillRect(-.4*R,-.4*R,.8*R,.8*R);g.fillStyle='#fff6c8';g.fillRect(-.2*R,-.2*R,.4*R,.4*R);g.restore();});
  // 알 광택 하이라이트
  ell(6.8,6.7,.95,1.55,'rgba(255,255,255,.58)',-.38);
  ell(6.5,5.9,.4,.6,'rgba(255,255,255,.8)',-.38);
  star4(10.0,6.2,.5,'rgba(255,255,255,.88)');
  g.restore();
  if(cr>=1)crack([[8.3,5.4],[7.5,6.8],[8.5,7.7],[7.7,8.9],[8.4,9.8]]);
  if(cr>=2)crack([[5.6,8.2],[6.7,7.5],[7.2,8.7],[8.2,8.1],[8.8,9.2]]);
  if(cr>=3){crack([[10.4,8.4],[9.2,9.0],[9.6,10.1],[8.6,10.8],[8.3,11.9]]);g.fillStyle='#fff6c8';g.beginPath();g.moveTo(8.3*R,5.4*R);g.lineTo(9.0*R,6.0*R);g.lineTo(8.4*R,6.5*R);g.closePath();g.fill();}
 }else{
  ell(8,9.7,2.9,1.8,'rgba(255,244,195,.42)');
  g.strokeStyle='rgba(255,255,255,.45)';g.setLineDash([1.2*R,1.0*R]);g.lineWidth=.32*R;g.beginPath();g.ellipse(8*R,8.8*R,2.5*R,3.2*R,0,0,6.283);g.stroke();g.setLineDash([]);
 }

 // 9. 유리 돔 앞면 테두리 + 반사광 + 입체 황동 기둥/상단 캡
 dome();g.strokeStyle=OL;g.lineWidth=.72*R;g.stroke();
 dome();g.strokeStyle='rgba(230,248,255,.9)';g.lineWidth=.26*R;g.stroke();
 // 곡면 유리 반사
 g.strokeStyle='rgba(255,255,255,.62)';g.lineWidth=.7*R;g.lineCap='round';g.beginPath();g.moveTo(4.4*R,3.6*R);g.quadraticCurveTo(3.55*R,6.5*R,3.75*R,10.4*R);g.stroke();
 ell(4.9,4.9,.42,.7,'rgba(255,255,255,.55)',-.3);
 // 좌우 3D 황동 기둥 + 캡
 [2.4,12.5].forEach((px0,side)=>{
  rr(px0,5.5,1.15,6.6,.3,OL);
  const pg=g.createLinearGradient(px0*R,0,(px0+1.15)*R,0);
  pg.addColorStop(0,'#7a5414');pg.addColorStop(.35,'#ffe89c');pg.addColorStop(.7,'#cf9c30');pg.addColorStop(1,'#5c3e0a');
  px(px0+.22,5.7,.7,6.2,pg);
  // 기둥 중간 띠 + 아래쪽 캡
  px(px0+.1,8.5,.95,.65,OL);px(px0+.22,8.62,.7,.4,side?'#d9a634':'#ffe89c');
  rr(px0-.15,11.6,1.45,.85,.25,OL);px(px0+.05,11.78,1.05,.48,'#d9a634');px(px0+.05,11.78,.45,.25,'#fff0a8');
 });
 // 돔 상단 금속 캡 (3/4 입체 뚜껑 + 보석)
 rr(4.7,1.45,6.6,1.5,.5,OL);
 const capG=g.createLinearGradient(4.7*R,1.6*R,11.3*R,2.7*R);
 capG.addColorStop(0,'#ffe89c');capG.addColorStop(.5,'#cfa038');capG.addColorStop(1,'#7a5414');
 rr(5.0,1.7,6.0,1.0,.35,capG);
 // 꼭대기 다이아몬드 보석
 g.save();g.translate(8*R,1.4*R);g.rotate(Math.PI/4);
 g.fillStyle=OL;g.fillRect(-.72*R,-.72*R,1.44*R,1.44*R);
 g.fillStyle=egg?ec:'#d9a935';g.fillRect(-.48*R,-.48*R,.96*R,.96*R);
 g.fillStyle='#fff6c8';g.fillRect(-.38*R,-.38*R,.42*R,.42*R);
 g.restore();
 if(cr>=3){star4(13.9,3.5,.52,'rgba(255,255,255,.92)');star4(2.1,4.6,.42,'rgba(255,255,255,.82)');}
 return SPR[k]=cv;}
function townFriendGardenMenu(o){if(!TW||TW.D.on||!o)return;TW.held.length=0;
 const fg=o.gd||{egg:null,bg:'',dec:[],born:0,en:0},pets=t2PetIds(o).slice(0,typeof GD_MAX!=='undefined'?GD_MAX:6);
 const sky=(typeof gdSkyInfo==='function')?gdSkyInfo().slot:'day';
 const bgSt=(typeof gdBgStyle==='function')?gdBgStyle(fg):'';
 const skyH=(typeof gdSkyHTML==='function')?gdSkyHTML():'';
 const decH=(typeof gdDecHTML==='function')?gdDecHTML(fg):'';
 const incH=(typeof gdIncHTML==='function')?gdIncHTML(fg.egg):'';
 const need=(typeof GD_NEED!=='undefined')?GD_NEED:100;
 const pos=pets.map((id,idx)=>{const x=18+(idx%3)*28,y=42+Math.floor(idx/3)*24,sz=(typeof gdSize==='function')?gdSize(id):1;
  return `<div class="gdPet" style="--s:${sz};left:${x}%;top:${y}%;z-index:${3+y};pointer-events:none">${typeof monImg==='function'?monImg(id,'anim'):''}</div>`;}).join('');
 const eggTxt=fg.egg&&typeof TYPE_KO!=='undefined'?`${TYPE_KO[fg.egg.t]} 알 · ${fg.egg.fed}/${need}`:'알 부화기 (비어 있음)';
 const bar=fg.egg?`<div class=gdBar><i style="width:${Math.min(100,fg.egg.fed/need*100)}%"></i><span>${fg.egg.fed} / ${need}</span></div>`:'';
 const html=`<div class="panel gardenPanel"><div class=gdHead><b class=jua>${esc(o.name)}의 정원</b><span class=motto>구경 중</span><span class=hudSp></span><span class=pill>⚡ 에너지 ${fg.en|0}</span></div>`
  +`<div data-bg="${esc(fg.bg||'')}" class="gdField gdT-${sky}" style="height:210px"><div class=gdBg style="${bgSt}"></div>${skyH}${decH}${pos}`
  +`${!pets.length?'<div class=gdEmptyNote style="position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:12px;color:#3f5a3a">아직 정원에 풀어놓은 포켓몬이 없어요</div>':''}`
  +`<div class=gdHatch>${incH}<span class=gdLbl>${eggTxt}</span></div></div>${bar}`
  +`<p class=mut style="text-align:center;font-size:12px;margin:8px 0 0">🐣 부화한 전설 포켓몬 ${fg.born|0}마리 · 정원 포켓몬 ${pets.length}마리</p></div>`;
 M(`<h2>🌳 ${esc(o.name)}의 포켓몬 정원</h2><div style="max-height:68vh;overflow-y:auto;text-align:left;padding:2px">${html}</div><div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,{_close:()=>closeM(),x:()=>closeM()},{wide:true});}
function townGardenMenu(){if(!TW||TW.D.on)return;TW.held.length=0;
 if(typeof gdRefresh==='function'&&!gdRefresh._tw){const _orig=gdRefresh;gdRefresh=function(){const old=document.querySelector('#mbox #gardenPanel');if(TW&&S.screen==='town'&&old){const tmp=document.createElement('div');tmp.innerHTML=gardenPanel(S.meta);const np=tmp.firstElementChild;if(np){old.replaceWith(np);try{gdScale();}catch(e){}}return;}return _orig.apply(this,arguments);};gdRefresh._tw=1;}
 const acts={_close:()=>closeM(),x:()=>closeM()};
 let h='<p class=mut style="text-align:center">정원 정보를 불러올 수 없어요.</p>';
 try{if(typeof gardenPanel==='function')h=gardenPanel(S.meta);}catch(e){}
 M(`<h2>🌳 포켓몬 정원</h2><div style="max-height:68vh;overflow-y:auto;text-align:left;padding:2px">${h}</div><div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,acts,{wide:true});
 setTimeout(()=>{try{if(typeof gdScale==='function')gdScale();}catch(e){}},30);}
function townHomeObjs(){const sk=townHomeSkinNow();const out=townCurFur().filter(f=>!(sk!=='default'&&f[0]==='bed')).map(f=>{const fv=f[3]|0,d=FURN[f[0]],hh=d.h||1,sk2=(fv>=2&&FURN_SIDE[f[0]])?FURN_SIDE[f[0]]:f[0],im=townFurnSpr(sk2),lw=im.lw||16,lh=im.lh||16*hh,x=f[1]*T+8-lw/2;
 if(d.flat)return{img:im,x,y:f[2]*T+8-lh/2,base:-1};
 if(d.hang)return{img:im,x,y:f[2]*T,base:(f[2]+hh)*T};
 return{img:im,x,y:(f[2]+hh)*T-lh,base:(f[2]+hh)*T,fl:(fv&1)?1:0};});
 if(TW&&(TW.scene==='home'||TW.scene==='fhome')){const _ov=TW.scene==='fhome'?((t2VT()&&t2VT().gd&&t2VT().gd.egg)||null):undefined;const im=townIncubatorSpr(_ov),_ip=townIncPos();out.push({img:im,x:_ip[0]*T,y:(_ip[1]+1)*T-(im.lh||im.height),base:(_ip[1]+1)*T});}
 return out.sort((a,b)=>a.base-b.base);}
function townSetScene(sc,x,y,dir){const p=TW.p;TW.scene=sc;if(TW.fp){TW.fp.x=null;TW.fp.trail=[];}if(TW.moveMode&&sc!=='home')townMoveModeSet(false);p.x=x;p.y=y;p.px=x*T;p.py=y*T;p.dir=dir;p.moving=false;p.t=0;TW.bub=null;TW.held.length=0;try{if(typeof gfJoyResetAll==='function')gfJoyResetAll();}catch(e){}townSceneUi();townFit();townHomePetsInit();}
function townPackBadge(){try{const el=TW&&TW.w&&TW.w.querySelector('#townPackCnt');if(!el)return;const n=(S.meta&&S.meta.packs|0)||0;if(n>0){el.textContent=n>99?'99+':String(n);el.style.display='';}else el.style.display='none';}catch(e){}}
function townRevSync(){try{if(!TW||!TW.w)return;const q=s=>TW.w.querySelector(s),revOn=!!(S.rev&&S.rev.active);
 const rb=q('#townRevB');if(rb){rb.classList.toggle('revOn',revOn);rb.textContent=revOn?'🔒 복습 중':'📚 복습';rb.title=revOn?'선생님 복습 진행 중 · 눌러서 문제 풀기':'선생님 복습하기';}
 let stHit=revOn;
 if(!stHit){try{if(typeof trainDone==='function'&&!trainDone(S.meta))stHit=true;}catch(e){}}
 if(!stHit){try{if(townCalReady()||townWeeklyReady()||townDueList().length>0)stHit=true;}catch(e){}}
 const sd=q('#townStudyDot'),sb=q('#townStudy');if(sd)sd.style.display=stHit?'':'none';if(sb)sb.classList.toggle('hi',!!stHit);
 let meHit=false;try{meHit=typeof attCanClaim==='function'&&attCanClaim(S.meta);}catch(e){}
 const md=q('#townMeDot');if(md)md.style.display=meHit?'':'none';}catch(e){}}
function townSceneUi(){townPackBadge();townRevSync();const sc=TW.scene,q=s=>TW.w.querySelector(s),show=(s,v)=>{const el=q(s);if(el)el.style.display=v?'':'none';};
 if(sc!=='hall'&&sc!=='arcade')TW.arc=0; // 오락실에서 마을로 나왔으면 그때부터는 보통 마을이에요
 const arc=!!TW.arc;['#townStudy','#townDex','#townCenter','#townBag','#townSkill'].forEach(s=>show(s,sc!=='arcade'&&!arc));show('#townExit',sc==='arcade'||arc);show('#townHubB',!arc);show('#townCoin',!arc);show('#townRevB',!arc||!!(S.rev&&S.rev.active));show('#townFurn',sc==='home'&&!TW.moveMode);
 townFirstUi();const h3=q('.tTitle h3')||q('.townBox h3');if(h3)h3.textContent=sc==='home'?'내 집':sc==='fhome'?'친구 집':sc==='arcade'||sc==='hall'?'오락실':ZNAME[ZID];t2Ui();townArcPauseUi();startBgmSafe();}
function townFadeTo(fn,after){if(!TW||TW.busy)return;const cur=TW;cur.busy=true;cur.held.length=0;cur.fade.classList.add('on');tmo(()=>{let ok=false;try{ok=fn()!==false;}catch(e){console.warn('마을 화면 전환 오류',e);}finally{if(TW===cur&&cur.fade)cur.fade.classList.remove('on');tmo(()=>{if(TW!==cur)return;cur.busy=false;if(after)try{after(ok);}catch(e){}},260);}},280);}
function townEnterHome(){townFadeTo(()=>townSetScene('home',HDOOR[0],HH-2,1));}
// 내 집에 들어갈 때 나올 문(구역·위치)을 기억해요 — 친구 마을 집터에서 들어갔으면 그 집터 문으로 나와요
function townEnterHomeFrom(b){try{const d=bDoor(b);TW.homeFrom={z:ZID,x:d.x,y:d.y+1};}catch(e){TW.homeFrom=null;}townEnterHome();}
function townExitHome(){if(!TW||TW.busy)return;const f=TW.homeFrom;townFadeTo(()=>{if(f&&f.z&&f.z!=='main')townZoneSwitch(f.z,f.x,f.y,0);else if(f){if(ZID!=='main')townZoneSwitch('main',f.x,f.y,0);else townSetScene('town',f.x,f.y,0);}else{const hb=ZB.main.find(b=>b.id==='home'),hd=bDoor(hb);if(ZID!=='main')townZoneSwitch('main',hd.x,hd.y+1,0);else townSetScene('town',hd.x,hd.y+1,0);}});}
function homeSpawn(){for(const c of [[2,2],[2,3],[3,3],[3,2],[4,4]])if(!homeSolid(c[0],c[1]))return c;return [4,5];}
// 가구 놓기 / 치우기 (간단한 UI: 놓을 가구를 고르면 '바라보는 앞 칸'에 놓여요)
function townFurnCleanName(n){return String(n||'').replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\s]+/u,'').trim()||String(n||'');}
function townFurnPreview(k){
 if(!TW||TW.scene!=='home')return;
 const d=FURN[k],asset=TOWN_FURN[k];if(!d||!asset)return;
 const tm=townMeta(),owned=furnOwned(k),bal=tm.coin.bal|0,nm=townFurnCleanName(d.n),fl=(TW.flipNext|0);
 const curRot=FURN_SIDE[k]?(fl===2||fl===3?fl:0):(fl&1);
 const sprUrl=(curRot>=2&&FURN_SIDE[k]&&TOWN_FURN[FURN_SIDE[k]])?TOWN_FURN[FURN_SIDE[k]].u:asset.u;
 const acts={
  _close:()=>closeM(),
  x:()=>closeM(),
  back:()=>{closeM();townFurnMenu();},
  flip:()=>{TW.flipNext=townFurnRotNext(k,curRot);townFurnPreview(k);},
  place:()=>{closeM();townFurnPlace(k);},
  buy:()=>{
   if(furnOwned(k)||!d.price)return;
   if((tm.coin.bal|0)<d.price){try{toast('코인이 부족해요! 🪙'+d.price+' 필요');sfx('wrong');}catch(e){}return;}
   tm.coin.bal-=d.price;tm.shop.own[k]=1;
   try{autoSave();sfx('ok');toast('🛍️ '+jo(nm,'을를')+' 샀어요!');}catch(e){}
   try{townCoinUi();}catch(e){}
   townFurnPreview(k);
  }
 };
 const imgHtml=`<div style="margin:8px auto;width:168px;height:152px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.06);border:2px solid rgba(0,0,0,.1);border-radius:14px;padding:10px"><img src="${sprUrl}" alt="${esc(nm)}" style="max-width:100%;max-height:100%;object-fit:contain;image-rendering:pixelated;transform:${(curRot&1)?'scaleX(-1)':'none'};transition:transform .12s"></div>`;
 let actionBtn='';
 if(owned){
  actionBtn=`<button class="btn gold" data-a=place>🪑 앞 칸에 놓기</button>`;
 }else if(d.price){
  const can=bal>=d.price;
  actionBtn=`<button class="btn ${can?'gold':'ghost'}" data-a=buy ${can?'':'disabled style="opacity:.55"'}>🪙 ${d.price}에 바로 사기${can?'':' (코인 부족)'}</button>`;
 }else{
  actionBtn=`<button class="btn ghost" disabled style="opacity:.6">🔒 도감 ${d.need}마리 필요</button>`;
 }
 const dirBtn=(d.flat||d.hang)?'':`<button class="btn" data-a=flip>↔ 방향 전환 (${townFurnRotLabel(k,curRot)})</button>`;
 M(`<h2>🪑 ${esc(nm)}</h2><p class=mut style="text-align:center;font-size:13px;margin:2px 0">내 코인: <b>🪙 ${bal}</b> · ${owned?'보유 중인 가구예요':(d.price?'바로 사서 방에 놓을 수 있어요':'도감을 채우면 열려요')}</p>${imgHtml}<div class="mbtns" style="flex-wrap:wrap;gap:6px">${dirBtn}${actionBtn}<button class="btn ghost" data-a=back>← 목록</button><button class="btn ghost" data-a=x>닫기</button></div>`,acts);
}
function townFurnMenu(){if(!TW||TW.scene!=='home'||TW.D.on)return;const fur=townMeta().home.fur,tm=townMeta();TW.held.length=0;
 const acts={_close:()=>closeM(),x:()=>closeM(),move:()=>{closeM();townMoveModeSet(true);},flip:()=>{TW.flipNext=TW.flipNext?0:1;townFurnMenu();}};
 const btns=Object.keys(FURN).filter(k=>!FURN[k].fixed&&!FURN_SIDE_REV[k]&&TOWN_FURN[k]).sort((a,b)=>(furnOwned(b)?1:0)-(furnOwned(a)?1:0)).map(k=>{
  const d=FURN[k],owned=furnOwned(k),nm=townFurnCleanName(d.n);
  acts['f_'+k]=()=>{closeM();townFurnPreview(k);};
  const sub=owned?'보유 중 · 눌러서 보기':(d.price?`🪙 ${d.price} · 바로 사기`:`🔒 도감 ${d.need}마리`);
  return `<button class="btn ghost" data-a="f_${k}" style="display:flex;align-items:center;gap:8px;text-align:left;padding:6px 8px;${owned?'':'opacity:.9'}"><img src="${TOWN_FURN[k].u}" alt="" style="width:30px;height:30px;object-fit:contain;image-rendering:pixelated;flex-shrink:0"><span style="flex:1;min-width:0;line-height:1.25"><b style="display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(nm)}</b><small class=mut style="font-size:11.5px">${sub}</small></span></button>`;
 }).join('');
 M(`<h2>🪑 가구 놓기</h2><p class=mut style="text-align:center;font-size:13px;line-height:1.6">내 코인: <b>🪙 ${tm.coin.bal|0}</b> · 바라보는 <b>앞 칸</b>에 놓아요 (${fur.length-1}/${FMAX-1}개)<br>가구를 누르면 큰 그림으로 보고 방향 전환·바로 구매를 할 수 있어요</p><div class=townMenuGrid style="max-height:48vh;overflow-y:auto">${btns}</div><div class="mbtns" style="flex-wrap:wrap;gap:6px"><button class="btn green" data-a=move>🖐 위치 이동</button><button class="btn" data-a=flip>↔ 뒤집기: ${TW.flipNext?'켜짐':'꺼짐'}</button><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}
const jo=(n,t)=>{try{return josa(n,t);}catch(e){return n+(t==='을를'?'을(를)':'');}};
function townFurnPlace(k){if(!TW||TW.scene!=='home')return;if(!furnOwned(k))return;const p=TW.p,fx=p.x+DX[p.dir],fy=p.y+DY[p.dir],fur=townMeta().home.fur;
 const bad=m=>{try{toast(m);sfx('wrong');}catch(e){}};
 if(fur.length>=FMAX)return bad('가구가 가득 찼어요. 하나를 치워 봐요');
 if(fx<0||fx>=HW||fy<2||fy>=HH-1)return bad('방 안쪽 바닥을 바라보고 눌러 보세요');
 if(fx===HDOOR[0]&&fy>=HH-2)return bad('문 앞은 비워 둬요');
 {const _ip=townIncPos();if(fx===_ip[0]&&fy===_ip[1])return bad('부화기 자리예요');}
 if(homeLayerTaken(fx,fy,!!FURN[k].flat))return bad('이미 가구가 있어요');
 const _fv=FURN_SIDE[k]?((TW.flipNext===2||TW.flipNext===3)?TW.flipNext:0):(TW.flipNext?1:0);fur.push([k,fx,fy,_fv]);try{autoSave();sfx('ok');toast(FURN[k].ic+' '+jo(FURN[k].n,'을를')+' 놓았어요');}catch(e){}}
function townFurnTake(i){const f=townMeta().home.fur[i];if(!f)return;
 confirmBox(FURN[f[0]].ic+' '+jo(FURN[f[0]].n,'을를')+' 치울까요?','치우기','그대로 두기').then(ok=>{if(!ok||!TW)return;const fur=townMeta().home.fur,j=fur.indexOf(f);if(j>=0){fur.splice(j,1);try{autoSave();sfx('tap');}catch(e){}}});}
function townFurnFlip(i){const fur=townMeta().home.fur,f=fur[i];if(!f)return;const d=FURN[f[0]];if(!d||d.flat||d.hang||f[0]==='bed')return;f[3]=townFurnRotNext(f[0],f[3]|0);try{autoSave();sfx('tap');toast(FURN[f[0]].ic+' '+townFurnRotLabel(f[0],f[3])+'!');}catch(e){}}
function townMoveCanPlace(idx,nx,ny){const fur=townMeta().home.fur,f=fur[idx];if(!f)return false;const d=FURN[f[0]],hh=d.h||1;
 if(nx<0||nx>=HW||ny<2||ny+hh-1>=HH-1)return false;
 if(nx===HDOOR[0]&&ny+hh-1>=HH-2)return false;
 {const _ip=townIncPos();if(nx===_ip[0]&&ny<=_ip[1]&&ny+hh-1>=_ip[1])return false;}
 for(let j=0;j<fur.length;j++){if(j===idx)continue;const o=fur[j],od=FURN[o[0]],oh=od.h||1;
  if(!!od.flat!==!!d.flat)continue;
  if(o[1]===nx&&!(ny+hh-1<o[2]||ny>o[2]+oh-1))return false;
 }return true;}
function townMoveBarUi(){if(!TW)return;let b=TW.w.querySelector('#townMoveBar');
 if(!TW.moveMode||TW.scene!=='home'){if(b)b.style.display='none';return;}
 if(!b){b=document.createElement('div');b.id='townMoveBar';b.style.cssText='position:absolute;left:50%;bottom:74px;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:14px;background:rgba(20,28,52,.88);border:1.5px solid rgba(255,210,63,.55);box-shadow:0 4px 14px rgba(0,0,0,.35);color:#fff;font-size:12.5px;white-space:nowrap;';TW.st.appendChild(b);}
 b.style.display='flex';const fur=townMeta().home.fur,i=TW.selFurn,f=(i>=0&&fur[i])||null,d=f&&FURN[f[0]],inc=!!TW.selInc;
 const rotOk=f&&d&&!d.flat&&!d.hang&&f[0]!=='bed',delOk=f&&f[0]!=='bed';
 b.innerHTML=`<span>${inc?'🥚 알 부화기':f?d.ic+' '+esc(townFurnCleanName(d.n)):'가구를 끌어 옮기고 톡 눌러 회전'}</span>`+(rotOk?'<button type=button class="btn ghost sm" id=tmRot style="padding:4px 8px;font-size:12px">🔄 회전</button>':'')+(delOk?'<button type=button class="btn red sm" id=tmDel style="padding:4px 8px;font-size:12px">🗑 치우기</button>':'')+'<button type=button class="btn gold sm" id=tmDone style="padding:4px 10px;font-size:12px">✔ 완료</button>';
 const r=b.querySelector('#tmRot');if(r)r.onclick=()=>{townFurnFlip(TW.selFurn);townMoveBarUi();};
 const dl=b.querySelector('#tmDel');if(dl)dl.onclick=()=>{const cur=TW.selFurn;if(cur>=0&&fur[cur]&&fur[cur][0]!=='bed'){fur.splice(cur,1);TW.selFurn=-1;try{autoSave();sfx('tap');}catch(e){}townMoveBarUi();}};
 const dn=b.querySelector('#tmDone');if(dn)dn.onclick=()=>townMoveModeSet(false);}
function townMoveModeSet(on){if(!TW)return;TW.moveMode=!!on;TW.selFurn=-1;TW.selInc=0;TW.drag=null;TW.held.length=0;townMoveBarUi();const fb=TW.w&&TW.w.querySelector('#townFurn');if(fb)fb.style.display=(TW.scene==='home'&&!TW.moveMode)?'':'none';}
function townFurnAct(i){const fur=townMeta().home.fur,f=fur[i];if(!f)return;const d=FURN[f[0]];if(!d)return;if(f[0]==='bed'){townSay(['내 침대예요. 푹신푹신! 💤','잠깐 누웠더니 기운이 났어요!']);return;}if(d.flat||d.hang){townFurnTake(i);return;}
 const acts={_close:()=>closeM(),x:()=>closeM(),flip:()=>{closeM();townFurnFlip(i);},take:()=>{closeM();townFurnTake(i);}};
 M(`<h2>${d.ic} ${d.n}</h2><p class=mut style="text-align:center;font-size:13px;line-height:1.6">방향을 바꾸거나 치울 수 있어요</p><div class="mbtns"><button class="btn" data-a=flip>↔ 방향 바꾸기</button><button class="btn red" data-a=take>🗑 치우기</button><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}

// ===== 마을 모드: 마당 포켓몬 (게임의 '정원 포켓몬'을 그대로 써요. 없으면 파트너 한 마리) =====
const PETIMG={};
function townPetGifUrl(id){
 const st=S&&S.meta&&S.meta.settings,prev=st?st.anim:undefined;
 try{if(st)st.anim='gif';return spriteURL(id,'anim');}
 finally{if(st){if(prev===undefined)delete st.anim;else st.anim=prev;}}
}
function townPetImg(id){let im=PETIMG[id];if(im)return im;
 im=PETIMG[id]=new Image();im._step=0;
 im.onerror=()=>{im._step++;if(im._step===1){try{im.src=spriteURL(id,'front');return;}catch(e){}}if(im._step<=2){try{im.src=fallbackSprite(id);}catch(e){}}};
 try{
  const u=townPetGifUrl(id);im.src=u;
  if(id>10000&&typeof GM_BASE!=='undefined'&&id<GM_BASE&&typeof MEGAB!=='undefined'&&MEGAB[id]&&typeof megaProbeAll==='function'){
   const st=S&&S.meta&&S.meta.settings,prev=st?st.anim:undefined,sh=typeof shinyOn==='function'&&shinyOn(id);
   let p=null;try{if(st)st.anim='gif';p=megaProbeAll(id,'anim',sh);}finally{if(st){if(prev===undefined)delete st.anim;else st.anim=prev;}}
   if(p&&p.then)p.then(nu=>{if(nu&&nu!=='BASE'&&PETIMG[id]===im&&im.src!==nu){im._step=0;im.src=nu;}});
  }
 }catch(e){try{im.src=fallbackSprite(id);}catch(e2){}}
 return im;}
function townPetSize(id,im){
 const mw=im.naturalWidth||20,mh=im.naturalHeight||20;
 const fr=(typeof htFrac==='function')?htFrac(id):0.6;
 const box=Math.max(12,Math.min(34,Math.round(34*fr)));
 const sc=Math.min(box/mw,box/mh);
 return{dw:Math.max(8,Math.round(mw*sc)),dh:Math.max(8,Math.round(mh*sc))};
}
function townPetDomSync(q,im,lx,ly,dw,dh){
 if(!TW||!TW.st)return;
 let lay=TW.petLayer;
 if(!lay){lay=TW.petLayer=document.createElement('div');lay.id='townPetLayer';lay.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden;z-index:2';TW.cv.insertAdjacentElement('afterend',lay);}
 let el=q._dom;
 if(!el){el=q._dom=document.createElement('img');el.alt='';el.style.cssText='position:absolute;left:0;top:0;pointer-events:none;will-change:transform;image-rendering:auto';lay.appendChild(el);}
 if(el.src!==im.src)el.src=im.src;
 const s=TW.s||1;
 el.style.display='';
 el.style.width=(dw*s).toFixed(1)+'px';
 el.style.height=(dh*s).toFixed(1)+'px';
 el.style.transform='translate3d('+(lx*s).toFixed(1)+'px,'+(ly*s).toFixed(1)+'px,0)';
 el._pf=TW._pf;q._box=[lx,ly,dw,dh,q.y+T];
}
function townJumpPetDom(G,im,px,feetY,sz,rot,scx,scy,blink,op){
 if(!TW||!TW.st)return;
 let lay=TW.petLayer;
 if(!lay){lay=TW.petLayer=document.createElement('div');lay.id='townPetLayer';lay.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden;z-index:2';TW.cv.insertAdjacentElement('afterend',lay);}
 let el=G._jdom;
 if(!el){el=G._jdom=document.createElement('img');el.alt='';el.style.cssText='position:absolute;left:0;top:0;pointer-events:none;will-change:transform;image-rendering:auto;object-fit:contain';lay.appendChild(el);}
 if(blink){el.style.display='none';el._pf=TW._pf;return;}
 if(el._k!==im){el._k=im;try{el.src=im._url||(im._url=im.toDataURL());}catch(e){}}
 const s=TW.s||1,ox=(TW.st.clientWidth-TW.vw*s)/2+(TW._shx||0)*s,oy=(TW.st.clientHeight-TW.vh*s)/2+(TW._shy||0)*s;
 const dyFoot=-sz+1+Math.round(im._ft*sz),lx=ox+(px-sz/2)*s,ly=oy+(feetY+dyFoot)*s;
 el.style.display='';el.style.opacity=op==null?'1':String(op);
 el.style.width=(sz*s).toFixed(1)+'px';el.style.height=(sz*s).toFixed(1)+'px';
 el.style.transformOrigin=((sz/2)*s).toFixed(1)+'px '+((-dyFoot)*s).toFixed(1)+'px';
 el.style.transform='translate3d('+lx.toFixed(1)+'px,'+ly.toFixed(1)+'px,0) rotate('+rot.toFixed(4)+'rad) scale('+scx.toFixed(3)+','+scy.toFixed(3)+')';
 el._pf=TW._pf;
}
function townPetsInit(){TW.pets=[];}
function townFollowId(){try{if(townMeta().follow===0)return 0;const pid=partnerId();return(pid&&MON[pid])?pid:0;}catch(e){return 0;}}
function townFollowSync(force){if(!TW)return;if(!TW.fp)TW.fp={x:null,y:0,trail:[],mv:false,ph:0,dir:0};if(force){TW.fp.x=null;TW.fp.trail=[];}}
function townFollowStep(f,px,py,dir,dt){
 if(!f)return;if(!Array.isArray(f.trail))f.trail=[];
 const dx0=DX[dir|0]||0,dy0=DY[dir|0]||0;
 if(f.x==null||Math.hypot(px-f.x,py-f.y)>T*5){
  f.x=px-dx0*T;f.y=py-dy0*T;f.trail=[{x:px,y:py},{x:f.x,y:f.y}];f.mv=false;f.dir=dir|0;return;
 }
 const head=f.trail[0];
 if(!head||Math.hypot(px-head.x,py-head.y)>=3){
  f.trail.unshift({x:px,y:py});
  if(f.trail.length>28)f.trail.length=28;
 }
 let gx=f.trail[f.trail.length-1].x,gy=f.trail[f.trail.length-1].y,acc=0;
 for(let i=0;i<f.trail.length-1;i++){
  const a=f.trail[i],b=f.trail[i+1],seg=Math.hypot(b.x-a.x,b.y-a.y);
  if(acc+seg>=T*1.05){
   const r=seg>0?(T*1.05-acc)/seg:0;
   gx=a.x+(b.x-a.x)*r;gy=a.y+(b.y-a.y)*r;break;
  }
  acc+=seg;
 }
 const dx=gx-f.x,dy=gy-f.y,d=Math.hypot(dx,dy);
 if(d>0.8){
  const sp=Math.min(d,T*dt/MOVE_MS*1.18);
  f.x+=dx/d*sp;f.y+=dy/d*sp;f.mv=true;
  f.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?3:2):(dy>0?0:1);
 }else{f.mv=false;}
}
function townFollowUpdate(dt){
 if(!TW||TW.scene==='arcade')return;
 const pid=townFollowId();
 if(!pid){if(TW.fp)TW.fp.x=null;return;}
 if(!TW.fp)TW.fp={x:null,y:0,trail:[],mv:false,ph:0,dir:0};
 townFollowStep(TW.fp,TW.p.px,TW.p.py,TW.p.dir,dt);
}
function townFollowDrawOne(dyn,g,cx,cy,ts,low,f,pid){
 if(!f||!pid||!MON[pid]||f.x==null)return;
 const im=townPetImg(pid);if(!im.complete||!im.naturalWidth)return;
 dyn.push({base:f.y+T,draw:()=>{
  const bob=(!low&&f.mv)?Math.round(Math.abs(Math.sin(ts/130+(f.ph||0)))*2):0;
  const X=Math.round(f.x)-cx-2,Y=Math.round(f.y)-cy-7-bob;
  const sx=X+10,sy=Y+bob+19.5,{dw,dh}=townPetSize(pid,im),rx=Math.max(4,Math.min(12,dw*.42)),ry=Math.max(1.8,rx*.36);
  g.fillStyle='rgba(20,24,45,.18)';g.beginPath();g.ellipse(sx,sy,rx,ry,0,0,Math.PI*2);g.fill();
  g.fillStyle='rgba(20,24,45,.26)';g.beginPath();g.ellipse(sx,sy,rx*.65,ry*.65,0,0,Math.PI*2);g.fill();
  townPetDomSync(f,im,sx-dw/2,sy-dh+1.5-bob,dw,dh);
 }});
}
function townPetsUpdate(dt){const x0=YARD.x*T,x1=(YARD.x+YARD.w-1)*T,y0=YARD.y*T,y1=(YARD.y+YARD.h-1)*T;
 TW.pets.forEach(q=>{if(q.wait>0){q.wait-=dt;q.mv=false;return;}
  const dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy);
  if(d<1){q.tx=x0+Math.random()*(x1-x0);q.ty=y0+Math.random()*(y1-y0);q.wait=1500+Math.random()*3500;q.mv=false;return;}
  const sp=16*dt/1000;q.x+=dx/d*Math.min(sp,d);q.y+=dy/d*Math.min(sp,d);q.mv=true;});}
function townPetAt(tx,ty){return (TW.pets||[]).concat(TW.vis||[]).find(q=>Math.floor((q.x+8)/T)===tx&&Math.floor((q.y+8)/T)===ty);}
function townPetTalk(q){if(q.qnpc){townNpcTalk(q);return;}if(q.npc){townWalkerTalk(q);return;}const nm=(MON[q.id]&&MON[q.id].name)||'포켓몬';let a=nm+'이(가)';try{a=josa(nm,'이가');}catch(e){}
 const L=q.v?['마을을 산책하고 있어요. 🌳','도감에서 놀러 왔대요! ✨','꽃냄새를 킁킁 맡고 있어요. 🌼','인사하듯 고개를 까딱해요!']:['반갑다는 듯 꼬리를 흔들어요! ❤️','마당에서 신나게 놀고 있어요.','쓰다듬어 달라는 눈빛이에요.','햇볕을 쬐며 꾸벅꾸벅 졸고 있어요. 💤'];
 townSay([a+' '+L[(Math.random()*L.length)|0]]);}

// ===== 마을 모드: 마을 광장 (동상 자리 · 느낌표) =====
const STAT={};
function townStatueImg(id){let c=STAT[id];if(c)return c;const im=townPetImg(id);if(!im.complete||!im.naturalWidth)return null;
 const mw=im.naturalWidth||72,mh=im.naturalHeight||72,sc=Math.min(60/mw,60/mh),dw=Math.max(16,Math.round(mw*sc)),dh=Math.max(16,Math.round(mh*sc)),ox=(72-dw)>>1,oy=66-dh;
 const sil=document.createElement('canvas');sil.width=sil.height=72;const sg=sil.getContext('2d');sg.imageSmoothingEnabled=true;try{sg.imageSmoothingQuality='high';}catch(e){}
 sg.drawImage(im,ox,oy,dw,dh);sg.globalCompositeOperation='source-atop';sg.fillStyle='#242034';sg.fillRect(0,0,72,72);
 c=document.createElement('canvas');c.width=c.height=72;const g=c.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}
 [[-2,0],[2,0],[0,-2],[0,2],[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]].forEach(([dx,dy])=>g.drawImage(sil,dx,dy));
 try{g.filter='grayscale(100%) contrast(150%) brightness(105%)';}catch(e){}
 g.drawImage(im,ox,oy,dw,dh);
 try{g.filter='none';}catch(e){}
 return STAT[id]=c;}
function townSlotName(v){if(!v)return '비어 있어요';
 if(v[0]==='p')return '🐾 '+((MON[v[1]]&&MON[v[1]].name)||'포켓몬');
 if(v[0]==='t')return '🏅 '+(TT_NAMES[v[1]]||'칭호');
 if(v[0]==='f')return FURN[v[1]].ic+' '+FURN[v[1]].n;return '';}
function townDrawStatue(g,v,X,Y,low){ // X,Y = 자리 칸의 왼쪽 위
 if(!v)return;
 if(v[0]==='p'){const c=townStatueImg(v[1]);if(c){g.imageSmoothingEnabled=true;g.drawImage(c,X-2,Y-13,20,20);g.imageSmoothingEnabled=false;}}
 else if(v[0]==='t'){const c=window.TTL&&TTL.pic(v[1],1);if(c)g.drawImage(c,X+8-(c.width>>1),Y+5-c.height);} // 칭호 문양 (도트 크기 그대로)
 else if(v[0]==='f'){const im=townFurnSpr(v[1]),sc=.75,w=im.lw||im.width,h=im.lh||im.height,him=im.lw?townHiRes(im):im;g.drawImage(him,X+8-w*sc/2,Y+5-h*sc,w*sc,h*sc);}}
// 건물 위 느낌표: 오늘 안 푼 문제가 있으면 야생 문, 열지 않은 카드팩이 있으면 센터에 표시해요 (기존 학습 기록·카드팩 값만 읽어요)
function townBadges(){const m=S.meta,r={};if(ZID!=='main')return{wild:false,center:false,npc:false};try{const dr=(m.days||{})[today()];r.wild=!dr||!dr.n;}catch(e){r.wild=false;}try{r.center=(m.packs|0)>0;}catch(e){r.center=false;}r.npc=townQuestReady();r.school=townSchoolBadge();return r;}
function townPlazaMenu(i){const tm=townMeta(),cur=tm.plaza.slots[i];TW.held.length=0;
 if(townVisitFoe()){try{toast('👀 친구 마을에서는 구경만 할 수 있어요');}catch(e){}return;} // 손님은 호스트 광장 동상을 못 바꿔요
 const acts={_close:()=>closeM(),x:()=>closeM(),p:()=>{closeM();townPick(i,'p');},t:()=>{closeM();townPick(i,'t');},f:()=>{closeM();townPick(i,'f');},clr:()=>{tm.plaza.slots[i]=null;try{autoSave();sfx('tap');}catch(e){}closeM();}};
 M(`<h2>🗿 광장 동상 자리</h2><p class=mut style="text-align:center;font-size:14px">지금: <b>${esc(townSlotName(cur))}</b><br>세우고 싶은 것을 골라요</p>
  <div class=townMenuGrid><button class="btn ghost" data-a=p>🐾 포켓몬</button><button class="btn ghost" data-a=t>🏅 칭호</button><button class="btn ghost" data-a=f style="grid-column:1/-1">🪑 가구</button></div>
  <div class="mbtns">${cur?'<button class="btn red" data-a=clr>🧹 비우기</button>':''}<button class="btn ghost" data-a=x>닫기</button></div>`,acts);}
function furnOwned(k){const tm=townMeta();if(tm.tAll)return true;if(FURN[k].price)return !!tm.shop.own[k];const n=FURN[k].need|0;if(!n)return true;try{return Object.keys(S.meta.col||{}).length>=n;}catch(e){return false;}}
function townPick(i,kind){const tm=townMeta(),acts={_close:()=>closeM(),x:()=>closeM(),back:()=>{closeM();townPlazaMenu(i);}};let html='',title='';
 const put=v=>{tm.plaza.slots[i]=v;try{autoSave();sfx('ok');toast('🗿 동상을 세웠어요!');}catch(e){}closeM();};
 if(kind==='p'){title='🐾 포켓몬 동상';const ids=Object.keys(S.meta.col||{}).map(Number).filter(id=>MON[id]).sort((a,b)=>a-b);
  html=ids.length?ids.map(id=>{acts['p'+id]=()=>put(['p',id]);return `<button class="btn ghost" data-a="p${id}" style="font-size:13px;padding:8px 4px">${esc(MON[id].name)}</button>`;}).join(''):'<p class=mut style="grid-column:1/-1;text-align:center">아직 만난 포켓몬이 없어요</p>';}
 else if(kind==='t'){title='🏅 칭호 동상';
  for(let k=1;k<=12;k++)if(window.ttHas&&ttHas(S.meta,k)){acts['t'+k]=()=>put(['t',k]);html+=`<button class="btn ghost" data-a="t${k}" style="padding:9px 4px;overflow:visible">${ttHTML(k,TT_NAMES[k],'s')}</button>`;}
  if(!html)html='<p class=mut style="grid-column:1/-1;text-align:center">아직 받은 칭호가 없어요.<br>홈의 <b>현황</b>에서 받는 방법을 볼 수 있어요!</p>';}
 else{title='🪑 가구 동상';html=Object.keys(FURN).filter(k=>!FURN[k].fixed).map(k=>{
   if(!furnOwned(k))return `<button class="btn ghost" disabled style="opacity:.5;font-size:13px">🔒 ${FURN[k].n}<br><small>${furnLockTxt(k)}</small></button>`;
   acts['f'+k]=()=>put(['f',k]);return `<button class="btn ghost" data-a="f${k}">${FURN[k].ic} ${FURN[k].n}</button>`;}).join('');}
 M(`<h2>${title}</h2><div class=townMenuGrid style="${kind==='p'?'grid-template-columns:repeat(3,1fr);':''}max-height:46vh;overflow-y:auto">${html}</div><div class="mbtns"><button class="btn ghost" data-a=back>← 뒤로</button><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}

// ===== 마을 모드: 2인 협동 마을 (친구 1명 초대 · 같은 PeerJS 방식 · 정해진 말만) =====
// 마을 전용 연결을 따로 열어요 (기존 loadPeer · Peer · PO() 그대로). 서로의 위치 · 집 가구 · 마당 포켓몬은 이 연결로만 주고받아요 (파이어베이스를 거치지 않아요).
// 방장이 성에 들어가 둘 다 '준비'하면, 기존 2인 끝없는 모험(rl2Menu · rl2Lobby)의 방 연결로 넘겨 줘요.
let T2=null;
const T2_ID='pktown-v1-';
const t2On=()=>!!(T2&&T2.conn&&T2.conn.open&&T2.foe);
function t2Send(o){try{if(T2&&T2.conn&&T2.conn.open)T2.conn.send(o);}catch(e){}
 try{if(T2&&T2.xc&&(o.t==='town-pos'||o.t==='town-say'||o.t==='town-emo'||o.t==='town-info'))T2.xc.forEach(x=>{if(x.hi&&x.c.open)x.c.send(o);});}catch(e){}}
const t2Name=s=>String(s==null?'친구':s).replace(/[\u0000-\u001f<>&"]/g,'').trim().slice(0,8)||'친구';
function t2Info(){const t=townMeta();let pets=[];try{pets=gdPets(S.meta).slice(0,GD_MAX);}catch(e){}
 if(!pets.length){try{const pid=partnerId();if(pid)pets=[pid];}catch(e){}}
 let gdInfo=null;try{if(typeof gd==='function'){const g=gd(S.meta);gdInfo={egg:g.egg?{t:g.egg.t|0,fed:g.egg.fed|0}:null,bg:typeof g.bg==='string'?g.bg.slice(0,24):'',dec:Array.isArray(g.dec)?g.dec.slice(0,12).filter(x=>typeof x==='string').map(x=>x.slice(0,24)):[],born:g.born|0,en:typeof gdEnergy==='function'?gdEnergy(S.meta)|0:0};}}catch(e){}return{fur:t.home.fur.slice(0,FMAX).map(f=>[f[0],f[1],f[2],(f[3]>=0&&f[3]<=3)?(f[3]|0):0]),pets,deco:townDecoNow(),gd:gdInfo,skin:townSkinKey(),bld:DECO.filter(d=>townHas(d.k)).map(d=>d.k),plaza:{slots:t.plaza.slots.slice(0,6),ped:t.plaza.ped||'stone'}};}
function t2Clean(info){const o={fur:[],pets:[],deco:townDecoClean(info&&info.deco),gd:null,skin:'',bld:[],plaza:{slots:[null,null,null,null,null,null],ped:'stone'}};
 if(info&&Array.isArray(info.fur))info.fur.slice(0,FMAX).forEach(f=>{if(!Array.isArray(f)||typeof f[0]!=='string')return;const fk=FURN_SIDE_REV[f[0]]||f[0],fv=FURN_SIDE_REV[f[0]]?2:((f[3]>=0&&f[3]<=3)?(f[3]|0):0);if(FURN[fk]&&Number.isInteger(f[1])&&Number.isInteger(f[2])&&f[1]>=0&&f[1]<HW&&f[2]>=2&&f[2]<HH-1)o.fur.push([fk,f[1],f[2],fv]);});
 if(!o.fur.some(f=>f[0]==='bed'))o.fur.unshift(['bed',1,2]);
 if(info&&Array.isArray(info.pets))info.pets.slice(0,GD_MAX).forEach(id=>{if(Number.isInteger(id)&&MON[id])o.pets.push(id);});
 // 손님 화면용 호스트 마을 상태 (2026-12-07): 계절·설치 건물·광장 — 없는 옛 버전이 보내면 기본값(자동 계절·건물 없음·빈 광장)이에요
 if(info&&typeof info.skin==='string'&&['snow','normal','autumn','spring'].indexOf(info.skin)>=0)o.skin=info.skin;
 if(info&&Array.isArray(info.bld))info.bld.forEach(k=>{if(typeof k==='string'&&DECO.some(d=>d.k===k)&&o.bld.indexOf(k)<0)o.bld.push(k);});
 if(info&&info.plaza&&typeof info.plaza==='object'){const p=info.plaza;if(Array.isArray(p.slots))p.slots.slice(0,6).forEach((v,i)=>{const ok=Array.isArray(v)&&((v[0]==='p'&&Number.isInteger(v[1])&&MON[v[1]])||(v[0]==='t'&&Number.isInteger(v[1])&&v[1]>=1&&v[1]<=12)||(v[0]==='f'&&typeof v[1]==='string'&&FURN[v[1]]));o.plaza.slots[i]=ok?v:null;});if(typeof p.ped==='string'&&PEDS[p.ped])o.plaza.ped=p.ped;}
 if(info&&info.gd&&typeof info.gd==='object'){const g=info.gd;o.gd={egg:(g.egg&&typeof g.egg==='object'&&Number.isInteger(g.egg.t)&&g.egg.t>=0&&g.egg.t<18)?{t:g.egg.t,fed:Math.max(0,Math.min(999,g.egg.fed|0))}:null,bg:typeof g.bg==='string'?g.bg.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,24):'',dec:Array.isArray(g.dec)?g.dec.slice(0,12).filter(x=>typeof x==='string').map(x=>x.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,24)):[],born:Math.max(0,g.born|0),en:Math.max(0,g.en|0)};}
 return o;}
function townSkinId(v){return typeof v==='string'&&/^[A-Za-z0-9_\-]{1,48}$/.test(v)?v:'';} // 친구가 보낸 스킨 id 는 글자 모양만 믿어요
function townMySkin(){try{return townSkinId(window.pskId&&window.pskId());}catch(e){return '';}}
function townSkinBig(im){if(!im._b){ // 큰 스킨 그림은 두 번에 나눠 줄여서 또렷하게
   const m=document.createElement('canvas');m.width=m.height=136;const mg=m.getContext('2d');mg.imageSmoothingQuality='high';mg.drawImage(im,0,0,136,136);
   const c=document.createElement('canvas');c.width=c.height=102;const cg=c.getContext('2d');cg.imageSmoothingQuality='high';cg.drawImage(m,0,0,102,102);c.big=1;if(im._noMir)c.noMir=1;im._b=c;}
  return im._b;}
function townHeroImgPg(dir,walk,flip,pg,sid){sid=townSkinId(sid);const pk=(pg||'m')+sid,k=dir+walk+flip+pk;let im=HIMG[k];const now=performance.now();
 if(!im||(sid&&!im._skin&&now-im._t>1500)){
  im=new Image();im._t=now;im._noMir=dir==='right'&&window.pskHasEx&&window.pskHasEx(sid)?1:0;let src='';const m=S.meta;
  const old=m.pg,oldS=m.psk,had=!!(m.pskOwn&&Object.prototype.hasOwnProperty.call(m.pskOwn,sid)),oldOwn=had?m.pskOwn[sid]:0;
  try{m.pg=pg==='f'?'f':'m';if(sid){m.psk=sid;if(m.pskOwn)m.pskOwn[sid]=1;}else m.psk='base';try{window.pskBal&&window.pskBal();}catch(e){}src=gpHeroSpr(dir,walk,flip);}catch(e){}
  finally{m.pg=old;if(oldS===undefined)delete m.psk;else m.psk=oldS;if(sid&&m.pskOwn){if(had)m.pskOwn[sid]=oldOwn;else delete m.pskOwn[sid];}}
  im._skin=src.length>1500;if(src)im.src=src;HIMG[k]=im;}
 const lst=(townHeroImgPg._last=townHeroImgPg._last||{});
 if(!(im.complete&&im.naturalWidth))return lst[pk]||townHeroImg(dir,walk,flip)||null;
 const out=im.naturalWidth>64?townSkinBig(im):im;
 lst[pk]=out;
 return out;}
function t2SlotPeer(slot){return t2On()?(t2Peers()[slot]||null):null;} // 구 배정(들어온 순서) — 집 관점 배정은 아래 t2SlotOwner을 써요
// ===== 집 관점: 주인 기준 (2026-12-07) =====
// 큰 집('home')은 항상 방장 집, 이웃집('nbA')은 보는 사람마다 자기 집(방장에게만 진짜 이웃집),
// 친구 집터(fp0~3)는 참가자 전원(자기 포함)을 이름순으로 늘어놓고 앞 4명에게 1자리씩 고정 배정해요.
// 이름순이라 같은 참가자 집합이면 모든 화면에서 배정이 같아요 (들어온 순서는 화면마다 달라서 배정 키로 못 써요).
// T2.uid는 세션마다 바뀌는 난수라 배정 키로 못 써요. 저장 구조는 안 바꿔요 (세션에서 그때그때 계산).
function t2MyName(){try{return t2Name(S.meta.name);}catch(e){return '친구';}}
function t2HostName(){if(!t2On())return '';return T2.host?t2MyName():(T2.foe?T2.foe.name:'방장');}
function t2Roster(){
 const me={self:true,name:t2MyName(),uid:(T2&&T2.uid)||'',fur:null,deco:null,gd:null,pets:null,peer:null};
 try{const h=townMeta().home;me.fur=h.fur;me.deco=townDecoNow();}catch(e){}
 const list=[me];
 if(t2On())t2Peers().forEach(p=>list.push({self:false,name:p.name||'친구',uid:p.uid||'',fur:p.fur,deco:p.deco,gd:p.gd,pets:p.pets,peer:p}));
 list.sort((a,b)=>{const c=String(a.name).localeCompare(String(b.name),'ko');return c||String(a.uid).localeCompare(String(b.uid));});
 return list;
}
function t2SlotOwner(slot){if(!t2On())return null;const r=t2Roster();return (slot>=0&&slot<r.length)?r[slot]:null;}
function t2SlotOfPeer(p){if(!p||!t2On())return -1;return t2Roster().findIndex(e=>!e.self&&e.peer===p);}
function t2SlotOfSelf(){if(!t2On())return -1;return t2Roster().findIndex(e=>e.self);}
function townFriendsRefresh(){if(TW&&TW.scene==='town'&&ZID==='friends')TW.objs=townObjs();}
function townFHomeExitPos(){if(TW&&TW.fhomeFrom)return{x:TW.fhomeFrom.x,y:TW.fhomeFrom.y};if(ZID==='friends'){const o=t2VT(),idx=o?t2SlotOfPeer(o):-1,b=(idx>=0&&BUILD.find(q=>q.slot===idx))||BUILD[0];if(b){const d=bDoor(b);return{x:d.x,y:d.y+1};}return{x:17,y:18};}const b=BUILD.find(q=>q.id==='nbA');if(b){const d=bDoor(b);return{x:d.x,y:d.y+1};}return{x:17,y:18};}
function townBName(b){if(b.slot!=null){const o=t2SlotOwner(b.slot);return o?(o.self?'내 집':(o.name+'의 집')):((b.slot+1)+'번 집 터');}if(b.id==='nbA'&&t2On())return T2.host?'이웃집':'내 집';if(b.id==='home'&&t2On()&&!T2.host)return t2HostName()+'의 집';return b.n;}
// 친구가 지금 내 화면에 보이는지: 같은 마을이거나, 한 사람이 다른 사람 집 안에 있을 때
function t2FoeVisible(){const f=T2&&T2.foe;if(!f||!TW||!T2.conn||!T2.conn.open||f.x==null)return false;if(TW.scene==='town'&&(f.z||'main')!==ZID)return false;const m=TW.scene,s=f.sc;
 return(m==='town'&&s==='town')||t2RoomVis(f);}
function t2FoePets(){return [];}
function t2FoeUpdate(dt){if(!TW||!T2||!T2.foe)return;const f=T2.foe;
 if(f.x!=null){const tx=f.tx*T,ty=f.ty*T,dx=tx-f.px,dy=ty-f.py,d=Math.hypot(dx,dy);
  if(d>T*4){f.px=tx;f.py=ty;f.mv=false;}else if(d>.5){const sp=Math.min(d,T*dt/MOVE_MS*1.25);f.px+=dx/d*sp;f.py+=dy/d*sp;f.mv=true;}else{f.px=tx;f.py=ty;f.mv=false;}}
 if(f.fpid&&f.x!=null){if(!f.fpObj)f.fpObj={x:null,y:0,trail:[],mv:false,ph:1,dir:0};townFollowStep(f.fpObj,f.px,f.py,f.d|0,dt);}else if(f.fpObj){f.fpObj.x=null;f.fpObj.trail=[];}}
// 내 위치를 친구에게 알려요 (칸이 바뀔 때 + 0.6초마다)
function t2Tick(ts){if(!TW||!t2On())return;const p=TW.p,fp=townFollowId(),key=ZID+TW.scene+','+p.x+','+p.y+','+p.dir+','+fp+','+(p.moving?p.nx+','+p.ny:'');
 if((key!==T2.lk&&ts-T2.ls>110)||ts-T2.ls>600){T2.lk=key;T2.ls=ts;townInfoSync();t2Send({t:'town-pos',hv:(TW.scene==='fhome'&&T2.vt?T2.vt.uid:''),sk:townMySkin(),cc:townCoCnt(),fp,x:p.x,y:p.y,d:p.dir,sc:TW.scene,z:ZID,nx:p.moving?p.nx:p.x,ny:p.moving?p.ny:p.y});}}
// 말풍선: 정해진 말만 (기존 RL2_SAY 12개). 자유 입력은 없어요
function t2DrawBubbles(g,cx,cy,vw,vh,ts){if(!T2)return;const now=performance.now(),show=(b,x,y)=>{if(b&&now-b.t0<3200)townBubble(g,b.txt,x-cx,y-cy,vw,vh);};
 if(TW){const p=TW.p;show(T2.myBub,p.px+8,p.py-3);townEmoDraw(g,T2.myEmo,p.px+8-cx,p.py-4-cy,ts);}
 t2XBub(g,cx,cy,vw,vh,ts,show);
 if(T2.foe&&t2FoeVisible()){show(T2.foe.bub,T2.foe.px+8,T2.foe.py-10);townEmoDraw(g,T2.foe.emo,T2.foe.px+8-cx,T2.foe.py-11-cy,ts);}}
function t2Say(k){if(!t2On()||!(k>=0&&k<RL2_SAY.length))return;const now=performance.now();if(now-(T2.sayAt||0)<500)return;T2.sayAt=now;
 T2.myBub={t0:now,txt:RL2_SAY[k]};t2Send({t:'town-say',k});townSnd('talk');}
function t2SayMenuOld(){if(!t2On())return;TW.held.length=0;const acts={_close:()=>closeM(),x:()=>closeM()};
 const b=RL2_SAY.map((t,i)=>{acts['s'+i]=()=>{closeM();t2Say(i);};return `<button class="btn ghost" data-a="s${i}" style="font-size:14px;padding:10px 4px">${esc(t)}</button>`;}).join('');
 M(`<h2>💬 친구에게 말하기</h2><div class=townMenuGrid>${b}</div><div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}
// 연결 시작 / 끝
async function t2Start(host,code){
 t2Stop(false);if(!TW)return;
 T2={uid:Math.random().toString(36).slice(2,7),vt:null,host,code,peer:null,conn:null,foe:null,xs:{},xc:[],xn:0,pid:'p',rawP:null,ak:'',an:0,hostReady:false,guestReady:false,asking:false,keep:false,ls:0,lk:'',sayAt:0,myBub:null};
 const me=T2;t2Ui();t2Panel();
 try{await loadPeer();}catch(e){try{toast(e.message||'연결 도구를 불러오지 못했어요');}catch(x){}if(T2===me)t2Stop(false);return;}
 if(T2!==me||!TW)return;
 const id=T2_ID+code;let peer;
 try{peer=host?new Peer(id,PO()):new Peer(PO());}catch(e){try{toast('연결을 만들지 못했어요');}catch(x){}t2Stop(false);return;}
 me.peer=peer;
 peer.on('error',e=>{if(T2!==me)return;const ty=String(e&&e.type||'');
  const msg=ty==='unavailable-id'?'이미 사용 중인 코드예요. 새 방을 만들어 주세요':ty==='peer-unavailable'?'해당 방을 찾을 수 없어요':ty==='network'||ty==='server-error'||ty==='socket-error'?'연결 서버에 닿지 못했어요 (학교 와이파이는 안 될 수 있어요)':'연결에 문제가 생겼어요';
  try{if(!window.__TOWN_RETURN_QUIET)toast(msg);}catch(x){}if(!me.conn||!me.conn.open)t2Stop(false);else t2Ui();});
 if(host)peer.on('connection',c=>{if(T2!==me)return;if(me.conn&&me.xc.length<X_MAX){t2XcBind(c);return;}if(me.conn){const rej=()=>{try{c.send({t:'town-full'});}catch(x){}setTimeout(()=>{try{c.close();}catch(x){}},400);};if(c.open)rej();else c.on('open',rej);return;}t2Bind(c);});
 peer.on('open',()=>{if(T2!==me)return;if(!host){const c=peer.connect(id,{reliable:true});t2Bind(c);}t2Ui();t2Panel();});
 if(!host)me.to=setTimeout(()=>{if(T2===me&&!me.foe){try{if(!window.__TOWN_RETURN_QUIET)toast('친구를 찾지 못했어요. 코드를 다시 확인해 주세요');}catch(x){}t2Stop(false);}},20000);}
function t2Bind(c){const me=T2;me.conn=c;
 c.on('open',()=>{if(T2!==me||me.conn!==c)return;t2Send(t2HiMsg());});
 c.on('data',d=>{try{t2Rx(d,me);}catch(e){console.warn('마을 친구 메시지 오류',e);}});
 c.on('close',()=>{if(T2===me&&me.conn===c&&!me.keep)t2Lost();});
 c.on('error',()=>{});}
function t2Stop(bye){const me=T2;if(!me)return;T2=null;clearTimeout(me.to);if(me.inv)clearTimeout(me.inv.launchTimer);t2XStop(me);
 const fin=()=>{try{me.conn&&me.conn.close();}catch(e){}try{me.peer&&me.peer.destroy();}catch(e){}};
 if(bye&&me.conn&&me.conn.open){try{me.conn.send({t:'town-bye'});}catch(e){}setTimeout(fin,250);}else fin();
 try{if(TW){if(TW.scene==='fhome'){const ep=townFHomeExitPos();townSetScene('town',ep.x,ep.y,0);}townVisitApply();townFriendsRefresh();t2Ui();}}catch(e){}
 try{if(document.getElementById('t2Mark'))closeM();}catch(e){}}
function t2Lost(){if(T2&&T2.host&&T2.xc&&T2.xc.length&&t2Promote())return;const name=T2&&T2.foe&&T2.foe.name;t2Stop(false);try{toast(josa(name||'친구','이가')+' 마을을 떠났어요');}catch(e){}}
// 받은 메시지 (모두 검사하고, 모르는 것은 버려요)
function t2Rx(d,me){if(T2!==me||!d||typeof d!=='object'||typeof d.t!=='string'||d.t.indexOf('town-')!==0)return;
 const t=d.t,ni=v=>Number.isInteger(v);
 if(me.host)t2HostTap(d,me);
 if(t==='town-full'&&!me.foe){try{if(!window.__TOWN_RETURN_QUIET)toast('마을이 가득 찼어요 (최대 5명)');}catch(e){}t2Stop(false);return;}
 if(t==='town-hi'){if(d.v!==1){try{toast('친구와 게임 버전이 달라요. 둘 다 최신 파일로 열어 주세요');}catch(e){}t2Stop(true);return;}
  const inf=t2Clean(d.info),f=me.foe={name:t2Name(d.name),pg:d.pg==='f'?'f':'m',sk:townSkinId(d.sk),fur:inf.fur,deco:inf.deco,gd:inf.gd,skin:inf.skin,bld:inf.bld,plaza:inf.plaza,uid:townUid(d.uid),hv:'',pets:[],x:null,y:null,tx:0,ty:0,px:0,py:0,d:0,mv:false,sc:'',bub:null};
  f.pets=inf.pets.slice(0,1).map(id=>{const x=(FY.x+Math.random()*(FY.w-1))*T,y=(FY.y+Math.random()*(FY.h-1))*T;return{id,x,y,tx:x,ty:y,wait:Math.random()*2000,ph:Math.random()*6,mv:false};});
  clearTimeout(me.to);me.lk='';if(!me.host)townVisitApply();
  try{toast('👥 '+josa(f.name,'이가')+' 마을에 왔어요! 💬로 인사해 보세요');sfx('ok');}catch(e){}townFriendsRefresh();t2Ui();t2Panel();return;}
 const f=me.foe;if(!f)return;
 if(t==='town-pos'){if(!(ni(d.x)&&ni(d.y)&&ni(d.nx)&&ni(d.ny)&&ni(d.d)))return;if(me.foe){me.foe.sk=townSkinId(d.sk);if(ni(d.cc)){me.foe.cc=d.cc;townCoNotify();}}
  if(!['town','home','fhome','hall','arcade'].includes(d.sc)||d.x<0||d.y<0||d.nx<0||d.ny<0||d.x>=W||d.y>=H||d.nx>=W||d.ny>=H)return;
  const first=f.x==null||f.sc!==d.sc;f.fpid=(ni(d.fp)&&MON[d.fp])?d.fp:0;if(first&&f.fpObj){f.fpObj.x=null;f.fpObj.trail=[];}if(first&&d.sc==='arcade'&&f.sc!=null){try{toast('🎮 '+josa(f.name,'이가')+' 오락실에서 게임 중이에요');}catch(e){}}if(first&&d.sc!=='arcade')f.arc=null;f.z=(['east','west','friends','wild','dungeon'].includes(d.z))?d.z:'main';f.x=d.x;f.y=d.y;f.tx=d.nx;f.ty=d.ny;f.d=Math.max(0,Math.min(3,d.d));f.sc=d.sc;f.hv=townUid(d.hv);if(first){f.px=d.x*T;f.py=d.y*T;}return;}
 if(t==='town-info'){townFoeInfoRx(d,f);return;}
 if(t==='town-x'){t2XRx(d,me);return;}
 if(t==='town-arc'){if(ni(d.s)&&ni(d.b)&&d.s>=0&&d.b>=0&&d.s<1e6&&d.b<1e6&&['ready','run','over'].includes(d.st)){f.arc={s:d.s,b:d.b,st:d.st};}return;}
 if(t==='town-say'){const k=d.k;if(ni(k)&&k>=0&&k<RL2_SAY.length){f.bub={t0:performance.now(),txt:RL2_SAY[k]};townSnd('talk');}return;}
 if(t==='town-emo'){const k=d.k;if(ni(k)&&k>=0&&k<EMOS.length){const n=performance.now();if(n-(f.emoAt||0)<300)return;f.emoAt=n;f.emo={t0:n,k};townSnd('chime');}return;}
 if(t==='town-dm'){t2DmIn(d,me,null);return;}
 if(t==='town-gift'){t2GiftIn(d,me,null);return;}
 if(t==='town-gack'){t2GackIn(d,me,null);return;}
 if(t.indexOf('town-inv')===0){t2InviteRx(d,me,me.pid);return;}
 if(t==='town-castle'&&!me.host){if(me.asking)return;me.asking=true;me.guestReady=false;
  confirmBox(esc(josa(f.name,'이가'))+' 끝없는 모험에 도전하려고 해요!<br><span class=mut style="font-size:14px">준비하시겠습니까?</span>','준비됐어요','아직이요').then(ok=>{me.asking=false;if(T2!==me)return;me.guestReady=!!ok;t2Send({t:'town-ready',ok:!!ok});t2Ui();if(ok)try{toast('준비 완료! 방장이 시작하기를 기다려요');}catch(e){}});return;}
 if(t==='town-ready'&&me.host){if(!me.hostReady)return;
  if(d.ok===true){me.guestReady=true;t2Ui();t2Go();}else{me.hostReady=false;me.guestReady=false;try{toast(josa(f.name,'이가')+' 아직 준비가 안 됐어요');}catch(e){}t2Ui();}return;}
 if(t==='town-cancel'&&!me.host){me.guestReady=false;me.asking=false;try{toast('방장이 모험을 미뤘어요');}catch(e){}t2Ui();return;}
 if(t==='town-go'&&!me.host){if(!me.guestReady||!/^\d{4}$/.test(String(d.code)))return;t2GuestGo(String(d.code));return;}
 if(t==='town-bye'){if(!me.keep)t2Lost();return;}}
// 친구 집 들어가기 / 나오기
function townEnterFHome(from){TW.fhomeFrom=from||null;townFadeTo(()=>townSetScene('fhome',HDOOR[0],HH-2,1));}
function townExitFHome(){if(!TW||TW.busy)return;const ep=townFHomeExitPos();townFadeTo(()=>townSetScene('town',ep.x,ep.y,0));}
// ---- 방장 → 모든 친구에게 / 특정 친구에게 보내기 + 선착순 모집·자동 접속 ----
function t2BroadcastAll(o){if(!T2||!T2.host)return;
 try{if(T2.conn&&T2.conn.open)T2.conn.send(o);}catch(e){}
 try{(T2.xc||[]).forEach(x=>{if(x.hi&&x.c.open)x.c.send(o);});}catch(e){}}
function t2SendPid(pid,o){if(!T2||!T2.host)return;
 if(pid===T2.pid){try{T2.conn&&T2.conn.open&&T2.conn.send(o);}catch(e){}return;}
 const x=(T2.xc||[]).find(q=>q.id===pid);if(x&&x.c.open){try{x.c.send(o);}catch(e){}}}
const T2_INV_NEED={boss2t:1,boss2:1,boss3:2,boss4:3,boss5:4,pvp1:1,pvp2:3,hb:99,rl2:1};
const T2_INV_TITLE={boss2t:'⚔️ 2인 턴제 보스전',boss2:'⚡ 2인 동시 보스전',boss3:'👥 3인 협동 보스전',boss4:'👥 4인 협동 보스전',boss5:'👥 5인 협동 보스전',pvp1:'1:1 친구 대전',pvp2:'2:2 팀 대전',hb:'몬스터디 아레나',rl2:'2인 끝없는 모험'};
function t2AskingNow(me){const md=document.getElementById('modal2');if(me.asking&&(!md||!md.classList.contains('on')))me.asking=false;return !!me.asking;}
function t2InvCloseModal(me,id){const m=document.querySelector('#modal2 [data-tinv]');if(m&&(!id||m.getAttribute('data-tinv')===String(id))){try{closeM(1);}catch(e){}if(me)me.asking=false;return true;}return false;}
function t2InvFee(kind){const k=String(kind);if(/^boss[2345]$/.test(k))return typeof BOSS_FEE==='number'?BOSS_FEE:50;if(k==='pvp1'||k==='pvp2')return typeof PVP_COST==='number'?PVP_COST:100;return 0;}
function t2InvPeerName(me,pid){if(!me)return '친구';if(pid===me.pid)return(me.foe&&me.foe.name)||'친구';return(me.xs&&me.xs[pid]&&me.xs[pid].name)||'친구';}
function t2InvPickNames(me,picks){return(picks||[]).map(pid=>pid==='HOST'?t2MyName():t2InvPeerName(me,pid));}
function t2InvCandPids(me,excludePid){const c=[];if(excludePid)c.push('HOST');if(me.foe&&me.conn&&me.conn.open&&me.pid!==excludePid)c.push(me.pid);(me.xc||[]).forEach(x=>{if(x.hi&&x.c.open&&x.id!==excludePid)c.push(x.id);});return c;}
function t2InvPrompt(me,d,fromName,onDone){
 const fee=t2InvFee(d.kind),coins=(S&&S.meta&&Number(S.meta.coins))||0,short=fee>0&&coins<fee;
 const sub=d.need>=99?'같이 아레나에 갈까요?':('선착순 '+d.need+'명까지 함께 가요.'+(fee>0?(' 참가비 코인 '+fee+'개 (내 코인 '+coins+'개'+(short?' · 부족':'')+')'):'')+' 같이 갈까요?');
 const msg='<span data-tinv="'+esc(d.id)+'"></span>'+esc(josa(String(fromName||'친구'),'이가'))+' <b>'+esc(String(d.title||'함께하기'))+'</b>에 초대했어요!<br><span class=mut style="font-size:14px">'+sub+'</span>';
 me.asking=true;
 confirmBox(msg,'같이 갈래요!','다음에 할래요').then(ok=>{
  me.asking=false;if(T2!==me)return;
  if(ok&&fee>0){const cur=(S&&S.meta&&Number(S.meta.coins))||0;if(cur<fee){const lbl=/^pvp/.test(String(d.kind))?'친구 대전':'보스전';try{toast(lbl+' 참가비는 코인 '+fee+'개예요. '+(fee-cur)+'개 모자라요!');}catch(e){}ok=false;}}
  if(ok&&/^(boss|pvp)/.test(String(d.kind))&&typeof ensureDeck==='function'&&!ensureDeck()){try{toast('덱이 '+(typeof deckN==='function'?deckN()+'장':'완성되어')+' 있어야 해요');}catch(e){}ok=false;}
  onDone(!!ok);
 });
}
function t2InvNotifyFull(me,inv){
 const ex=new Set(inv.picks);if(inv.ownerPid)ex.add(inv.ownerPid);
 if(me.foe&&me.conn&&me.conn.open&&!ex.has(me.pid)){try{me.conn.send({t:'town-inv-full',id:inv.id,kind:inv.kind});}catch(e){}}
 (me.xc||[]).forEach(x=>{if(x.hi&&x.c.open&&!ex.has(x.id)){try{x.c.send({t:'town-inv-full',id:inv.id,kind:inv.kind});}catch(e){}}});
 if(inv.ownerPid&&!inv.picks.includes('HOST')&&t2InvCloseModal(me,inv.id)){try{toast(inv.kind==='hb'?(josa(inv.title,'이가')+' 이미 출발했어요!'):('선착순 인원이 모여 '+josa(inv.title,'이가')+' 출발해요!'));}catch(e){}}
}
function t2InvReadyOwner(me,inv){
 if(!me||!me.host||!inv||inv.done||!inv.ownerPid)return;
 t2InvNotifyFull(me,inv);
 inv.done=true;
 clearTimeout(inv.launchTimer);
 inv.launchTimer=setTimeout(()=>{if(T2===me&&me.inv===inv)t2InviteCancel('방 연결 시간이 지나 '+inv.title+' 모집이 취소되었어요');},20000);
 t2SendPid(inv.ownerPid,{t:'town-inv-ready',id:inv.id,kind:inv.kind,picks:inv.picks});
 if(inv.picks.includes('HOST'))try{toast('모두 모였어요! 방을 여는 중이에요 🚀');}catch(e){}
}
function t2InvTrigger(me,inv){
 if(inv.ownerPid)t2InvReadyOwner(me,inv);
 else t2InviteLaunch();
}
function t2OpenKindAsHost(k,meCode,isHost,onReady,onFail){
 if(k==='rl2'){let code=isHost?String(meCode):String(rint(1000,9999));if(!isHost&&code===String(meCode))code=String(1000+((Number(code)-1000+1)%9000));townLeave(()=>{ac&&ac();rl2Menu();rl2Lobby(true,code);t2InvNeedPeer(()=>onReady(code),()=>typeof BC!=='undefined'&&BC.peer&&BC.peer.open,150,onFail);},'castle');return true;}
 if(k==='boss2t'){const code=String(rint(1000,9999));townLeave(()=>{ac&&ac();renderBossCoop();bossConnect(true,code);t2InvNeedPeer(()=>onReady(code),()=>typeof BC!=='undefined'&&BC.peer&&BC.peer.open,150,onFail);},'boss');return true;}
 if(/^boss[2345]$/.test(k)){const bn=+k.slice(4);townLeave(()=>{ac&&ac();renderBoss4(bn);t2Host('boss',bn);t2InvNeedPeer(()=>onReady(window.T2.code),()=>window.T2&&window.T2.peer&&window.T2.peer.open&&window.T2.members&&window.T2.members.length>0&&/^\d{4}$/.test(String(window.T2.code)),150,onFail);},'boss');return true;}
 if(k==='pvp1'){const code=String(rint(1000,9999));townLeave(()=>{ac&&ac();renderPvp1();pvpStart(true,code);t2InvNeedPeer(()=>onReady(code),()=>typeof PV!=='undefined'&&PV.peer&&PV.peer.open,150,onFail);});return true;}
 if(k==='pvp2'){townLeave(()=>{ac&&ac();renderPvp2();t2Host('pvp',4);t2InvNeedPeer(()=>onReady(window.T2.code),()=>window.T2&&window.T2.peer&&window.T2.peer.open&&window.T2.members&&window.T2.members.length>0&&/^\d{4}$/.test(String(window.T2.code)),150,onFail);});return true;}
 if(k==='hb'){townLeave(()=>{ac&&ac();if(!window.HB){onFail();return;}window.HB.open();setTimeout(()=>{const b=document.querySelector('#hb [data-x=host]');if(b)b.click();t2InvNeedPeer(()=>{const el=document.querySelector('#hb .dkv b.big');onReady(el.textContent.trim());},()=>{const el=document.querySelector('#hb .dkv b.big');return el&&/^\d{4}$/.test(el.textContent.trim());},150,onFail);},180);},'hackarena');return true;}
 return false;
}
function t2InvPeerLeft(me,leftPid){
 const inv=me&&me.inv;if(!inv||!me.host)return;
 if(inv.ownerPid&&inv.ownerPid===leftPid){t2InviteCancel(josa(inv.hostName||'친구','이가')+' 마을을 떠나 '+inv.title+' 모집이 취소되었어요');return;}
 const ci=inv.cands?inv.cands.indexOf(leftPid):-1;if(ci>=0)inv.cands.splice(ci,1);
 const pi=inv.picks.indexOf(leftPid);
 const di=inv.declined.indexOf(leftPid);
 if(inv.done){if(pi>=0)t2InviteCancel('참가 친구가 마을을 떠나 '+inv.title+' 모집이 취소되었어요');return;}
 if(pi>=0){inv.picks.splice(pi,1);if(inv.ownerPid)t2SendPid(inv.ownerPid,{t:'town-inv-prog',id:inv.id,picks:inv.picks.length,names:t2InvPickNames(me,inv.picks)});}
 if(di>=0)inv.declined.splice(di,1);
 const candTotal=inv.cands?inv.cands.length:t2Peers().length;
 if(inv.kind==='hb'){
  if(!inv.ownerPid&&document.getElementById('t2InvMark'))t2ArenaWaitModal();
  if(inv.picks.length+inv.declined.length>=candTotal){
   if(!inv.ownerPid)try{if(document.getElementById('t2InvMark'))closeM();}catch(e){}
   if(inv.picks.length>0)t2InvTrigger(me,inv);
   else t2InviteCancel('같이 갈 친구가 없어 모집을 마쳤어요');
  }else t2Ui();
 }else if(candTotal-inv.declined.length<inv.need){
  t2InviteCancel('함께할 인원이 부족해서 '+inv.title+' 모집이 취소되었어요');
 }else t2Ui();
}
function t2InvNeedPeer(fn,okFn,ms,failFn){let n=0;const iv=setInterval(()=>{n++;if(okFn()){clearInterval(iv);fn();return;}if(n>(ms||150)){clearInterval(iv);if(failFn)failFn();}},100);}
function t2InviteClear(msg){if(!T2)return;if(T2.inv)clearTimeout(T2.inv.launchTimer);T2.inv=null;T2.guestInv=null;t2Ui();if(msg)try{toast(msg);}catch(e){}}
function t2InviteCancel(msg){if(!T2||!T2.inv)return;const inv=T2.inv,id=inv.id;clearTimeout(inv.launchTimer);T2.inv=null;t2InvCloseModal(T2,id);if(document.getElementById('t2InvMark'))try{closeM();}catch(e){}t2BroadcastAll({t:'town-inv-cancel',id,reason:msg||''});t2Ui();if(msg)try{toast(msg);}catch(e){}}
// ===== 게임이 끝나면 함께 있던 마을로 돌아가기 (귀환) =====
// 마을에서 게임을 시작할 때만 저장해요 (방 코드 + 방장 여부). 메뉴에서 바로 시작한 게임은 해당 없어요.
// 저장 시점은 출발 함수의 맨 끝 — 메뉴 화면이 지우는 것보다 뒤에 와야 해요.
// 지우는 곳: 마을을 나가는 townLeave, 각 게임 메뉴 화면(renderBossCoop/renderBoss4/renderPvp(1|2)/rl2Menu/HB.open), 솔로 시작(startTraining/scLaunch).
// 게임이 끝나면 각 종료 핸들러가 townReturnGo(폴백)를 불러요. 정보가 없으면 폴백(기존 화면)이 그대로 돌아가요.
// 세션 한정: 새로고침·재접속하면 정보가 사라져요 (저장하지 않아요). 호스트가 먼저 나가면 게스트는 60초 재시도 뒤 자기 마을에 남아요.
let __trT=null,__trFirst=null; // 귀환 재시도 타이머 (게스트용)
function townReturnSave(){try{if(T2&&/^\d{4}$/.test(String(T2.code)))window.__TOWN_RETURN={code:String(T2.code),host:!!T2.host};}catch(e){}}
function townReturnClear(){try{window.__TOWN_RETURN=null;window.__TOWN_RETURN_QUIET=0;if(__trT){clearInterval(__trT);__trT=null;}if(__trFirst){clearTimeout(__trFirst);__trFirst=null;}}catch(e){}}
function townReturnWatch(code){let n=0;const iv=setInterval(()=>{try{n++;if(!TW||n>40){clearInterval(iv);return;}if(t2On()&&T2&&String(T2.code)===String(code)&&document.getElementById('t2Mark')){try{closeM();}catch(e){}clearInterval(iv);}}catch(e){clearInterval(iv);}},500);}
function townReturnGo(fb){
 const r=window.__TOWN_RETURN;window.__TOWN_RETURN=null;
 if(!r||!/^\d{4}$/.test(String(r.code))){if(fb)fb();return false;}
 try{
  townActive=true;
  if(TW&&S.screen!=='town'){try{townClose();}catch(e){}} // 마을이 뒤에 살아 있는데 화면이 게임이면, 닫고 새로 열어요
  if(!TW&&!townOpen()){townActive=false;if(fb)fb();return false;}
 }catch(e){townActive=false;if(fb)fb();return false;}
 try{toast('함께 있던 마을로 돌아가요 🏠');}catch(e){}
 if(r.host){try{t2Start(true,r.code);}catch(e){}townReturnWatch(r.code);return true;}
 // 친구는 방장이 방을 다시 열 때까지 기다렸다가 들어가요 (확인 버튼 누르는 시간이 달라서 최대 60초 재시도)
 window.__TOWN_RETURN_QUIET=1;
 const t0=Date.now();
 __trFirst=setTimeout(()=>{__trFirst=null;try{if(TW&&!T2&&!t2On())t2Start(false,r.code);}catch(e){}},2500);
 __trT=setInterval(()=>{try{
  if(!TW){clearInterval(__trT);__trT=null;window.__TOWN_RETURN_QUIET=0;return;}
  if(T2&&String(T2.code)!==String(r.code)){clearInterval(__trT);__trT=null;window.__TOWN_RETURN_QUIET=0;return;} // 다른 방에 직접 들어갔으면 그만둬요
  if(t2On()){clearInterval(__trT);__trT=null;window.__TOWN_RETURN_QUIET=0;townReturnWatch(r.code);return;}
  if(Date.now()-t0>60000){clearInterval(__trT);__trT=null;window.__TOWN_RETURN_QUIET=0;try{toast('방장 마을(코드 '+r.code+')에 들어가지 못했어요. 내 마을에 있어요. 👥 친구 버튼에서 코드로 들어갈 수 있어요');}catch(e){}return;}
  if(!T2)t2Start(false,r.code);
 }catch(e){}},3000);
 return true;
}
window.townReturnGo=townReturnGo;window.townReturnClear=townReturnClear;
function t2InviteStart(kind,need,title){
 if(!T2||!t2On())return;
 if(/^boss/.test(kind)){
  if(kind!=='boss2t'&&(typeof bossTickets==='function'?bossTickets():0)<1){toast('보스전을 열려면 🎟️ 보스전 티켓이 필요해요!');return;}
  if(typeof ensureDeck==='function'&&!ensureDeck()){toast('덱이 '+(typeof deckN==='function'?deckN()+'장':'완성되어')+' 있어야 해요');return;}
 }else if(kind==='pvp1'||kind==='pvp2'){
  const cost=t2InvFee(kind),coins=(S&&S.meta&&Number(S.meta.coins))||0;
  if(coins<cost){toast('친구 대전은 코인 '+cost+'개가 필요해요! ('+(cost-coins)+'개 모자라요)');return;}
  if(typeof ensureDeck==='function'&&!ensureDeck()){toast('덱이 '+(typeof deckN==='function'?deckN()+'장':'완성되어')+' 있어야 해요');return;}
 }
 if(!T2.host){
  if(T2.inv){toast('이미 친구를 모으는 중이에요. 위쪽 대기 버튼을 누르면 취소하거나 바로 출발해요');return;}
  if(T2.guestInv){toast('이미 '+T2.guestInv.title+' 참가 신청을 했어요. 곧 출발해요 ⏳');return;}
  const id=String(Date.now()).slice(-6)+Math.random().toString(36).slice(2,4);
  T2.inv={id,kind,need,title,picks:[],pickNames:[],declined:[],done:false,byGuest:true,starting:false,launching:false};
  try{T2.conn&&T2.conn.open&&T2.conn.send({t:'town-inv-req',id,kind,need,title,host:t2MyName()});}catch(e){}
  townSnd('chime');t2Ui();
  if(kind==='hb')t2ArenaWaitModal();
  else toast('📨 '+(t2Peers().length>1?'방장과 친구들에게 ':'방장에게 ')+title+' 초대를 보냈어요! (선착순 '+need+'명)');
  return;
 }
 if(T2.inv){toast('이미 친구를 모으는 중이에요. 위쪽 대기 버튼을 누르면 취소하거나 바로 출발해요');return;}
 const id=String(Date.now()).slice(-6)+Math.random().toString(36).slice(2,4);
 const cands=t2InvCandPids(T2,null);
 T2.inv={id,kind,need,title,cands,picks:[],declined:[],done:false};
 t2BroadcastAll({t:'town-inv',id,kind,need,title,host:t2MyName()});
 townSnd('chime');t2Ui();
 if(kind==='hb')t2ArenaWaitModal();
 else toast('📨 친구들에게 '+title+' 초대를 보냈어요! (선착순 '+need+'명)');
}
function t2ArenaWaitModal(){
 if(!T2||!T2.inv||T2.inv.kind!=='hb')return;
 const inv=T2.inv,isOwner=T2.host?!inv.ownerPid:!!inv.byGuest;
 if(!isOwner)return;
 const names=T2.host?t2InvPickNames(T2,inv.picks):(Array.isArray(inv.pickNames)&&inv.pickNames.length===inv.picks.length?inv.pickNames:inv.picks.map((_,i)=>'친구 '+(i+1)));
 const busy=!!(inv.launching||inv.starting);
 const acts={
  _close:()=>closeM(),
  x:()=>closeM(),
  go:()=>{
   if(!T2||T2.inv!==inv||!names.length||inv.launching||inv.starting)return;
   closeM();
   if(T2.host)t2InviteLaunch();
   else{inv.starting=true;try{T2.conn&&T2.conn.open&&T2.conn.send({t:'town-inv-req-go',id:inv.id});}catch(e){}try{toast('출발 준비 중이에요 🚀');}catch(e){}}
  },
  cn:()=>{
   closeM();
   if(!T2||T2.inv!==inv||inv.launching||inv.starting)return;
   if(T2.host)t2InviteCancel('아레나 모집을 취소했어요');
   else{const id=inv.id;T2.inv=null;try{T2.conn&&T2.conn.open&&T2.conn.send({t:'town-inv-req-cancel',id});}catch(e){}t2Ui();try{toast('아레나 모집을 취소했어요');}catch(e){}}
  }
 };
 const sub=T2.host?'마을 친구들에게 아레나 초대를 보냈어요!':'방장과 친구들에게 아레나 초대를 보냈어요!';
 M(`<span id=t2InvMark></span><h2>⚡ 아레나 친구 모으기</h2>
  <p style="text-align:center;font-size:14px;line-height:1.6">${sub}<br>참가할 친구가 <b>같이 갈래요!</b>를 누르면 바로 출발할 수 있어요.</p>
  <p style="text-align:center;font-size:13.5px">참가 친구 <b>${names.length}명</b>${names.length?': '+names.map(esc).join(', '):' (기다리는 중…)'}</p>
  <div class="mbtns"><button class="btn green big" data-a=go ${(names.length&&!busy)?'':'disabled'}>⚡ 지금 출발하기</button><button class="btn ghost" data-a=cn ${busy?'disabled':''}>모집 취소</button></div>`,acts);
}
function t2InvAnswer(me,rPid,ok){
 const inv=me.inv;if(!inv||inv.done)return;
 if(inv.picks.includes(rPid)||inv.declined.includes(rPid))return;
 const candTotal=inv.cands?inv.cands.length:t2Peers().length;
 if(ok){
  if(inv.picks.length>=inv.need){if(rPid!=='HOST')t2SendPid(rPid,{t:'town-inv-full',id:inv.id});return;}
  inv.picks.push(rPid);
  t2Ui();
  if(inv.ownerPid)t2SendPid(inv.ownerPid,{t:'town-inv-prog',id:inv.id,picks:inv.picks.length,names:t2InvPickNames(me,inv.picks)});
  if(inv.kind==='hb'&&!inv.ownerPid&&document.getElementById('t2InvMark'))t2ArenaWaitModal();
  if(inv.picks.length>=inv.need){
   t2InvTrigger(me,inv);
   return;
  }
  if(inv.kind==='hb'&&inv.picks.length+inv.declined.length>=candTotal&&inv.picks.length>0){if(!inv.ownerPid)try{if(document.getElementById('t2InvMark'))closeM();}catch(e){}t2InvTrigger(me,inv);}
 }else{
  inv.declined.push(rPid);
  if(inv.kind==='hb'){
   if(inv.picks.length+inv.declined.length>=candTotal){
    if(!inv.ownerPid)try{if(document.getElementById('t2InvMark'))closeM();}catch(e){}
    if(inv.picks.length>0)t2InvTrigger(me,inv);
    else t2InviteCancel('같이 갈 친구가 없어 모집을 마쳤어요');
   }
  }else{
   if(candTotal-inv.declined.length<inv.need)t2InviteCancel('함께할 인원이 부족해서 '+inv.title+' 모집이 취소되었어요');
  }
 }
}
function t2InviteRx(d,me,pid){
 const t=d.t;
 if(t==='town-inv-req'&&me.host){
  if(typeof d.id!=='string'||!d.id||d.id.length>16||!Object.prototype.hasOwnProperty.call(T2_INV_NEED,d.kind))return;
  if(me.inv||me.hostReady||t2AskingNow(me)){t2SendPid(pid,{t:'town-inv-busy',id:d.id});return;}
  const need=T2_INV_NEED[d.kind],title=T2_INV_TITLE[d.kind],hostName=t2InvPeerName(me,pid);
  const cands=t2InvCandPids(me,pid);
  if(d.kind==='hb'?cands.length<1:need>cands.length){t2SendPid(pid,{t:'town-inv-cancel',id:d.id,reason:'함께할 인원이 부족해서 '+title+' 모집이 취소되었어요'});return;}
  me.inv={id:d.id,kind:d.kind,need,title,ownerPid:pid,hostName,cands,picks:[],declined:[],done:false,launchTimer:null};
  const pkt={t:'town-inv',id:d.id,kind:d.kind,need,title,host:hostName};
  try{if(pid!==me.pid&&me.foe&&me.conn&&me.conn.open)me.conn.send(pkt);}catch(e){}
  try{(me.xc||[]).forEach(x=>{if(x.id!==pid&&x.hi&&x.c.open)x.c.send(pkt);});}catch(e){}
  t2Ui();
  t2InvPrompt(me,{id:d.id,kind:d.kind,need,title},hostName,ok=>{
   if(!me.inv||me.inv.id!==d.id||me.inv.done){if(ok)try{toast('아쉽게도 선착순 인원이 다 찼어요!');}catch(e){}return;}
   t2InvAnswer(me,'HOST',ok);
   if(ok&&me.inv&&me.inv.id===d.id&&!me.inv.done)try{toast('참가 신청 완료! 곧 출발해요 ⏳');}catch(e){}
  });
  return;
 }
 if(t==='town-inv-req-go'&&me.host){
  const inv=me.inv;
  if(!inv||inv.done||inv.kind!=='hb'||inv.ownerPid!==pid||inv.id!==d.id)return;
  if(!inv.picks.length){t2SendPid(pid,{t:'town-inv-prog',id:inv.id,picks:0,names:[]});return;}
  t2InvReadyOwner(me,inv);
  return;
 }
 if(t==='town-inv-req-cancel'&&me.host){
  if(me.inv&&me.inv.ownerPid===pid&&me.inv.id===d.id){
   const rsn=(typeof d.reason==='string'&&d.reason.trim())?d.reason.trim().slice(0,80):(me.inv.title+' 모집이 취소되었어요');
   t2InviteCancel(rsn);
  }
  return;
 }
 if(t==='town-inv-launch'&&me.host){
  const inv=me.inv;if(!inv||inv.ownerPid!==pid||inv.id!==d.id||!/^\d{4}$/.test(String(d.code)))return;
  clearTimeout(inv.launchTimer);
  const code=String(d.code),picks=inv.picks.slice(),kind=inv.kind;
  t2InvNotifyFull(me,inv);
  me.inv=null;t2Ui();
  picks.forEach(p=>{if(p!=='HOST')t2SendPid(p,{t:'town-inv-go',id:inv.id,kind,code});});
  if(picks.includes('HOST'))t2GuestGoKind(kind,code,true);
  return;
 }
 if(t==='town-inv'&&!me.host){
  if(typeof d.id!=='string'||typeof d.kind!=='string')return;
  if(t2AskingNow(me)||me.inv||me.guestInv){try{me.conn&&me.conn.open&&me.conn.send({t:'town-inv-r',id:d.id,ok:false});}catch(e){}return;}
  me.guestInv=null;
  t2InvPrompt(me,d,d.host||'방장',ok=>{
   if(ok)me.guestInv={id:d.id,kind:d.kind,title:d.title};
   try{me.conn&&me.conn.open&&me.conn.send({t:'town-inv-r',id:d.id,ok});}catch(e){}
   t2Ui();if(ok)try{toast('참가 신청 완료! 곧 출발해요 ⏳');}catch(e){}
  });return;
 }
 if(t==='town-inv-r'&&me.host){
  const inv=me.inv;
  if(!inv||inv.done||d.id!==inv.id){if(d.ok===true&&!(inv&&inv.id===d.id&&inv.picks.includes(pid)))t2SendPid(pid,{t:'town-inv-full',id:d.id});return;}
  if((inv.ownerPid&&pid===inv.ownerPid)||(inv.cands&&!inv.cands.includes(pid)))return;
  t2InvAnswer(me,pid,!!d.ok);return;
 }
 if(t==='town-inv-busy'&&!me.host){
  if(me.inv&&me.inv.id===d.id){me.inv=null;if(document.getElementById('t2InvMark'))try{closeM();}catch(e){}t2Ui();try{toast('지금 다른 친구가 모집 중이거나 확인 창을 보고 있어요. 잠시 후 다시 시도해 주세요');}catch(e){}}
  return;
 }
 if(t==='town-inv-prog'&&!me.host){
  if(me.inv&&me.inv.id===d.id){
   const cnt=Math.max(0,d.picks|0);
   me.inv.picks=new Array(cnt).fill(1);
   if(Array.isArray(d.names))me.inv.pickNames=d.names.map(x=>t2Name(x));
   if(cnt===0)me.inv.starting=false;
   t2Ui();
   if(me.inv.kind==='hb'&&document.getElementById('t2InvMark'))t2ArenaWaitModal();
  }
  return;
 }
 if(t==='town-inv-ready'&&!me.host){
  if(!me.inv||me.inv.id!==d.id||me.inv.launching)return;
  const inv=me.inv;inv.launching=true;inv.starting=true;
  const go=()=>{
   if(T2!==me||me.inv!==inv)return;
   if(TW&&TW.scene==='arcade'&&TW.game&&TW.game.st==='run'){setTimeout(go,500);return;}
   me.inv=null;me.keep=true;
   try{closeM();closeM(1);}catch(e){}
   const townConn=me.conn,townPeer=me.peer;
   const sendBack=code=>{
    try{townConn&&townConn.open&&townConn.send({t:'town-inv-launch',id:inv.id,kind:inv.kind,code});}catch(e){}
    setTimeout(()=>{if(T2===me)T2=null;try{townConn&&townConn.close();}catch(e){}try{townPeer&&townPeer.destroy();}catch(e){}},900);
   };
   const failBack=()=>{
    try{townConn&&townConn.open&&townConn.send({t:'town-inv-req-cancel',id:inv.id,reason:'방 연결 시간이 지나 '+inv.title+' 모집이 취소되었어요'});}catch(e){}
    if(T2===me)T2=null;
    setTimeout(()=>{try{townConn&&townConn.close();}catch(e){}try{townPeer&&townPeer.destroy();}catch(e){}},300);
    try{toast('방 연결이 늦어 초대를 취소했어요');}catch(e){}
   };
   try{toast('모두 모였어요! '+inv.title+'으로 출발해요! 🚀');}catch(e){}townSnd('door');
   if(!t2OpenKindAsHost(inv.kind,me.code,false,sendBack,failBack)){failBack();return;}
   townReturnSave();
  };
  go();
  return;
 }
 if(t==='town-inv-full'&&!me.host){
  const closed=t2InvCloseModal(me,d.id);
  const isHb=d.kind==='hb';
  if(me.guestInv&&me.guestInv.id===d.id){me.guestInv=null;t2Ui();try{toast(isHb?'아쉽게도 아레나가 이미 출발했어요!':'아쉽게도 선착순 인원이 다 찼어요!');}catch(e){}}
  else if(closed){t2Ui();try{toast(isHb?'아레나가 이미 출발했어요!':'선착순 인원이 먼저 모였어요!');}catch(e){}}
  return;
 }
 if(t==='town-inv-cancel'&&!me.host){
  const closed=t2InvCloseModal(me,d.id);
  const rsn=(typeof d.reason==='string'&&d.reason.trim())?d.reason.trim().slice(0,80):'';
  if(me.guestInv&&me.guestInv.id===d.id){me.guestInv=null;t2Ui();try{toast(rsn||'모집이 취소되었어요');}catch(e){}}
  else if(closed){t2Ui();try{toast(rsn||'모집이 취소되었어요');}catch(e){}}
  if(me.inv&&me.inv.id===d.id){me.inv=null;if(document.getElementById('t2InvMark'))try{closeM();}catch(e){}t2Ui();try{toast(rsn||'함께할 인원이 부족해 모집이 취소되었어요');}catch(e){}}
  return;
 }
 if(t==='town-inv-go'&&!me.host){
  if(!me.guestInv||me.guestInv.id!==d.id||!/^\d{4}$/.test(String(d.code)))return;
  me.guestInv=null;t2GuestGoKind(d.kind,String(d.code));return;
 }
}
function t2InviteLaunch(){
 const me=T2;if(!me||!me.host||!me.inv||me.inv.done)return;
 const inv=me.inv;inv.done=true;
 const go=()=>{
  if(T2!==me||me.inv!==inv)return;
  if(TW&&TW.scene==='arcade'&&TW.game&&TW.game.st==='run'){setTimeout(go,500);return;}
  t2InvNotifyFull(me,inv);
  me.inv=null;
  try{closeM();closeM(1);}catch(e){}
  const sendGo=code=>{
   inv.picks.forEach(pid=>t2SendPid(pid,{t:'town-inv-go',id:inv.id,kind:inv.kind,code}));
   setTimeout(()=>{if(T2===me)T2=null;try{me.conn&&me.conn.close();}catch(e){}try{(me.xc||[]).forEach(x=>x.c&&x.c.close());}catch(e){}try{me.peer&&me.peer.destroy();}catch(e){}},900);
  };
  const failGo=()=>{
   inv.picks.forEach(pid=>t2SendPid(pid,{t:'town-inv-cancel',id:inv.id,reason:'방 연결 시간이 지나 모집이 취소되었어요'}));
   if(T2===me)T2=null;
   setTimeout(()=>{try{me.conn&&me.conn.close();}catch(e){}try{(me.xc||[]).forEach(x=>x.c&&x.c.close());}catch(e){}try{me.peer&&me.peer.destroy();}catch(e){}},300);
   try{toast('방 연결이 늦어 초대를 취소했어요');}catch(e){}
  };
  me.keep=true;try{toast('모두 모였어요! '+inv.title+'으로 출발해요! 🚀');}catch(e){}townSnd('door');
  if(!t2OpenKindAsHost(inv.kind,me.code,true,sendGo,failGo)){failGo();return;}
  townReturnSave(); // 출발 맨 끝: 메뉴 화면이 지운 뒤에 귀환 정보(함께 있던 마을 방 코드)를 저장해요
 };
 go();
}
function t2GuestGoKind(k,code,asGuest){
 const me=T2;if(!me||(me.host&&!asGuest)||!TW)return;me.keep=true;
 try{closeM();closeM(1);}catch(e){}
 try{toast('모두 모였어요! 방으로 이동해요 🚀');}catch(e){}townSnd('door');
 const fin=()=>{setTimeout(()=>{if(T2===me)T2=null;try{me.conn&&me.conn.close();}catch(e){}try{(me.xc||[]).forEach(x=>x.c&&x.c.close());}catch(e){}try{me.peer&&me.peer.destroy();}catch(e){}},900);};
 if(k==='rl2'){townLeave(()=>{ac&&ac();rl2Menu();rl2Lobby(false,code);fin();},'castle');}
 else if(k==='boss2t'){townLeave(()=>{ac&&ac();renderBossCoop();bossConnect(false,code);fin();},'boss');}
 else if(/^boss[2345]$/.test(k)){const bn=+k.slice(4);townLeave(()=>{ac&&ac();renderBoss4(bn);t2Join(code,'boss',bn);fin();},'boss');}
 else if(k==='pvp1'){townLeave(()=>{ac&&ac();renderPvp1();pvpStart(false,code);fin();});}
 else if(k==='pvp2'){townLeave(()=>{ac&&ac();renderPvp2();t2Join(code,'pvp',4);fin();});}
 else if(k==='hb'){townLeave(()=>{ac&&ac();window.HB&&window.HB.open();setTimeout(()=>{const i=document.querySelector('#hbCd'),b=document.querySelector('#hb [data-x=join]');if(i&&b){i.value=code;b.click();}fin();},220);},'hackarena');}
 townReturnSave();
}
function t2Dungeon(){
 if(!t2On())return;
 if(T2.inv){t2WaitClick();return;}
 if(!T2.host&&T2.guestInv){try{toast('이미 '+T2.guestInv.title+' 참가 신청을 했어요. 곧 출발해요 ⏳');}catch(e){}return;}
 TW.held.length=0;const acts={_close:()=>closeM(),x:()=>closeM(),solo:()=>{closeM();townGo('boss');}};
 const opts=[['boss2t',1,'⚔️ 2인 턴제 보스전','선착순 1명과 번갈아 싸워요'],['boss2',1,'⚡ 2인 동시 보스전','선착순 1명과 동시에 싸워요 (🎟️ 1장)'],['boss3',2,'👥 3인 협동 보스전','선착순 2명과 함께 싸워요 (🎟️ 1장)'],['boss4',3,'👥 4인 협동 보스전','선착순 3명과 함께 싸워요 (🎟️ 1장)'],['boss5',4,'👥 5인 협동 보스전','선착순 4명 모두와 싸워요 (🎟️ 1장)']];
 const nFr=t2Peers().length,tk=typeof bossTickets==='function'?bossTickets():0;
 const btns=opts.map(([k,need,nm,ds])=>{
  const dis=(need>nFr)||(k!=='boss2t'&&tk<1);
  acts['b_'+k]=()=>{closeM();t2InviteStart(k,need,nm);};
  return `<button class="btn ghost wmBtn" data-a="b_${k}" ${dis?'disabled':''}><span class=wmTx><b>${nm}</b><small>${need>nFr?'지금 마을 친구 '+nFr+'명 (부족)':(k!=='boss2t'&&tk<1?'🎟️ 보스전 티켓이 없어요':ds)}</small></span></button>`;
 }).join('');
 const sub=(T2.host?'마을 친구 모두에게':'방장과 다른 친구 모두에게')+' 알림이 뜨고, 선착순으로 바로 들어가요! (내 🎟️ '+tk+'장)';
 M(`<h2>🌀 보스 던전 · 같이 갈 친구 고르기</h2><p class=mut style="text-align:center;font-size:13.5px;margin:2px 0 8px">몇 명과 함께할지 고르면 ${sub}</p><div class=wmList>${btns}</div><div class="mbtns"><button class="btn ghost" data-a=solo>직접 방 열기/들어가기</button><button class="btn ghost" data-a=x>닫기</button></div>`,acts);
}
function t2PvpPick(){
 if(!t2On())return;
 if(T2.inv){t2WaitClick();return;}
 if(!T2.host&&T2.guestInv){try{toast('이미 '+T2.guestInv.title+' 참가 신청을 했어요. 곧 출발해요 ⏳');}catch(e){}return;}
 const nFr=t2Peers().length,cost=t2InvFee('pvp1'),can=S.meta.coins>=cost;
 const who=T2.host?'마을 친구 모두에게':(nFr>1?'방장과 다른 친구 모두에게':'방장에게');
 TW.held.length=0;const acts={_close:()=>closeM(),x:()=>closeM(),solo:()=>{closeM();townLeave(()=>{ac&&ac();NAV.pvp();});},
  p1:()=>{closeM();t2InviteStart('pvp1',1,'1:1 친구 대전');},p2:()=>{closeM();t2InviteStart('pvp2',3,'2:2 팀 대전');}};
 M(`<h2>⚔️ 친구 대전 · 같이 할 친구 모으기</h2><p class=mut style="text-align:center;font-size:13.5px;margin:2px 0 8px">한 판에 코인 ${cost}개씩 내요. 이기면 돌려받고, 지면 잃어요! (지금 ${S.meta.coins}개) · ${who} 알림이 가고 선착순으로 입장해요!</p>
  <div class=wmList>
   <button class="btn ghost wmBtn" data-a=p1 ${(!can||nFr<1)?'disabled':''}><span class=wmIc>⚔️</span><span class=wmTx><b>1:1 친구 대전</b><small>${!can?'코인이 모자라요':nFr<1?'친구가 1명 이상 필요해요':'선착순 1명과 대결'}</small></span></button>
   <button class="btn ghost wmBtn" data-a=p2 ${(!can||nFr<3)?'disabled':''}><span class=wmIc>🤝</span><span class=wmTx><b>2:2 팀 대전</b><small>${!can?'코인이 모자라요':nFr<3?'지금 마을 친구 '+nFr+'명 (3명 필요)':'선착순 3명과 2:2 팀 대결'}</small></span></button>
  </div>
  <div class="mbtns"><button class="btn ghost" data-a=solo>직접 방 열기/들어가기</button><button class="btn ghost" data-a=x>닫기</button></div>`,acts);
}
function t2ArenaGo(){
 if(!t2On())return;
 if(T2.inv){if(T2.inv.kind==='hb'&&(T2.host?!T2.inv.ownerPid:!!T2.inv.byGuest))t2ArenaWaitModal();else t2WaitClick();return;}
 if(!T2.host&&T2.guestInv){try{toast('이미 '+T2.guestInv.title+' 참가 신청을 했어요. 곧 출발해요 ⏳');}catch(e){}return;}
 const who=T2.host?'마을에 있는 모든 친구에게':(t2Peers().length>1?'방장과 마을의 다른 친구 모두에게':'방장에게');
 confirmBox(who+' <b>몬스터디 아레나</b>에 같이 갈지 물어볼까요?<br><span class=mut style="font-size:14px">아레나는 인원 제한이 없어서 원하는 친구 모두 함께 갈 수 있어요!</span>','같이 가자고 하기','혼자 갈래요').then(ok=>{
  if(!T2||!t2On())return;
  if(ok)t2InviteStart('hb',99,'몬스터디 아레나');
  else townGo('hackarena');
 });
}
// 성: 방장과 초대받은 친구 누구나 2인 끝없는 모험을 모집·시작해요
function t2Castle(){if(!t2On())return;
 if(T2.inv||T2.hostReady||T2.guestReady){t2WaitClick();return;}
 if(!T2.host&&T2.guestInv){try{toast('이미 '+T2.guestInv.title+' 참가 신청을 했어요. 곧 출발해요 ⏳');}catch(e){}return;}
 const who=T2.host?'마을 친구들에게':(t2Peers().length>1?'방장과 다른 친구들에게':'방장에게');
 confirmBox(who+' <b>2인 끝없는 모험</b>에 같이 갈지 물어볼까요?<br><span class=mut style="font-size:14px">'+(t2Peers().length>1?'친구가 여럿일 때는 선착순 1명과 함께 출발해요!':'준비가 끝나면 자동으로 모험 방으로 이동해요.')+'</span>','모집하기','아직이요').then(ok=>{
  if(!ok||!T2||!t2On())return;t2InviteStart('rl2',1,'2인 끝없는 모험');});}
function t2WaitClick(){if(!T2)return;
 if(!T2.host&&T2.inv){if(T2.inv.launching||T2.inv.starting){try{toast('방을 여는 중이에요. 잠시만 기다려 주세요 🚀');}catch(e){}return;}if(T2.inv.kind==='hb'){t2ArenaWaitModal();return;}const id=T2.inv.id,tt=T2.inv.title;T2.inv=null;try{T2.conn&&T2.conn.open&&T2.conn.send({t:'town-inv-req-cancel',id});}catch(e){}t2Ui();try{toast(tt+' 모집을 취소했어요');}catch(e){}return;}
 if(!T2.host&&T2.guestInv){try{toast('이미 '+T2.guestInv.title+' 참가 신청을 했어요. 곧 출발해요 ⏳');}catch(e){}return;}
 if(T2.host&&T2.inv){
  if(T2.inv.ownerPid){const id=T2.inv.id,who=T2.inv.hostName||'친구',tt=T2.inv.title;confirmBox(esc(josa(who,'이가'))+' <b>'+esc(tt)+'</b> 참가자를 모으고 있어요.<br><span class=mut style="font-size:14px">모집을 취소할까요?</span>','모집 취소','계속 기다리기').then(ok=>{if(ok&&T2&&T2.host&&T2.inv&&T2.inv.id===id)t2InviteCancel('방장이 '+tt+' 모집을 취소했어요');});return;}
  if(T2.inv.kind==='hb'){t2ArenaWaitModal();return;}
  t2InviteCancel(T2.inv.title+' 모집을 취소했어요');return;
 }
 if(T2.host&&T2.hostReady){T2.hostReady=false;T2.guestReady=false;t2Send({t:'town-cancel'});t2Ui();try{toast('모험 준비를 취소했어요');}catch(e){}}
 else if(!T2.host&&T2.guestReady){T2.guestReady=false;t2Send({t:'town-ready',ok:false});t2Ui();try{toast('준비를 취소했어요');}catch(e){}}}
// 둘 다 준비: 방장이 기존 2인 끝없는 모험 방을 열고, 열리면 친구에게 코드를 알려요
function t2Go(){const me=T2;if(!me||!me.host||me.going||!me.hostReady||!me.guestReady)return;me.going=true;
 const tryStart=()=>{if(T2!==me||!TW)return;
  if(TW.scene==='arcade'&&TW.game&&TW.game.st==='run'){setTimeout(tryStart,500);return;} // 게임 중이면 끝날 때까지 기다려요
  const code=me.code;me.keep=true;try{toast('모두 준비됐어요! 끝없는 모험으로 가요 🏰');}catch(e){}townSnd('door');
  townLeave(()=>{ac&&ac();rl2Menu();rl2Lobby(true,code);t2HostHand(me,code);},'castle');townReturnSave();};
 tryStart();}
function t2HostHand(me,code){let n=0;const fire=()=>{if(fire.done)return;fire.done=true;try{me.conn&&me.conn.open&&me.conn.send({t:'town-go',code});}catch(e){}setTimeout(()=>{if(T2===me)T2=null;try{me.conn&&me.conn.close();}catch(e){}try{me.peer&&me.peer.destroy();}catch(e){}},700);};
 const iv=setInterval(()=>{n++;const p=BC.peer;if(p){if(p.open){clearInterval(iv);fire();return;}if(!p.__t2){p.__t2=1;p.on('open',()=>{clearInterval(iv);fire();});}}
  if(n>150){clearInterval(iv);if(T2===me)T2=null;try{me.conn&&me.conn.close();me.peer&&me.peer.destroy();}catch(e){}}},100);}
function t2GuestGo(code){const me=T2;if(!me||me.host||!TW)return;me.keep=true;try{toast('모험 방으로 가요 🏰');}catch(e){}townSnd('door');
 townLeave(()=>{ac&&ac();rl2Menu();rl2Lobby(false,code);setTimeout(()=>{if(T2===me)T2=null;try{me.conn&&me.conn.close();}catch(e){}try{me.peer&&me.peer.destroy();}catch(e){}},900);},'castle');townReturnSave();}
// 위쪽 버튼 모양 맞추기
function t2Ui(){if(!TW)return;const q=s=>TW.w.querySelector(s),on=t2On();
 const fr=q('#townFriend'),sy=q('#townSayB'),wt=q('#townWait');if(!fr)return;
 const fl=fr.querySelector('.tl');if(fl)fl.textContent=on?T2.foe.name+(t2XList().length?' 외 '+t2XList().length:''):(T2?'연결 중…':'친구');
 fr.classList.toggle('on',!!on);if(sy)sy.style.display=on?'':'none';
 let w='';if(T2&&on){if(T2.inv)w=T2.inv.kind==='hb'?'⏳ 아레나 모집 ('+T2.inv.picks.length+'명)':'⏳ '+T2.inv.title+' ('+T2.inv.picks.length+'/'+T2.inv.need+')';else if(!T2.host&&T2.guestInv)w='⏳ '+T2.guestInv.title+' 대기';else if(T2.host&&T2.hostReady)w='⏳ 친구 준비 중 (취소)';else if(!T2.host&&T2.guestReady)w='⏳ 방장을 기다려요 (취소)';}
 if(wt){wt.style.display=w?'':'none';const wl=wt.querySelector('.tl');if(wl)wl.textContent=w?(w.indexOf('방장')>=0?'방장 대기':'친구 대기'):'';wt.title=w;}
 try{if(document.getElementById('t2Mark')&&document.querySelector('.modal.on'))t2Panel(false);}catch(e){}}
// 마을 안내(도움말): 처음 하는 친구도 할 수 있는 일을 한눈에 보여줘요
function townHelp(){if(!TW)return;TW.held.length=0;
 M(`<h2>❓ 마을 안내</h2><div style="text-align:left;font-size:14px;line-height:1.75">
 <p><b>🕹️ 움직이기</b> 방향키 · WASD · 화면 조이스틱 &nbsp; <b>말·문 열기</b> A · 스페이스 · 엔터</p>
 <p>🗺️ <b>지도 버튼</b> 가고 싶은 곳으로 바로 이동<br>🏥 <b>센터</b> 도감 · 카드팩 · 덱 · 구출 &nbsp; 🏫 <b>훈련소</b> 오늘의 훈련 · 학습 기록<br>➡️ <b>동쪽 길</b> 🏟️ 경기장 (리그·친구 대전·시즌) &nbsp; ⬅️ <b>서쪽 길</b> 🏛️ 기념관 · 🔭 천문대(스토리)<br>🏰 <b>왼쪽 성</b> 끝없는 모험 (친구와 함께도 가능!)<br>🌿 <b>야생 문</b> 문제 풀며 포켓몬 만나기 &nbsp; 👹 <b>보스 문</b> 보스전<br>🎮 <b>오락실</b> 포켓몬 점프 · 친구와 점수 겨루기<br>🏠 <b>내 집</b> 가구 놓기 · 마당 포켓몬 만나기<br>🗿 <b>광장</b> 동상 세우기 (포켓몬 · 칭호 · 가구)</p>
 <p>👥 <b>친구</b> 방 코드로 최대 4명 초대 · 서로의 집과 마당 구경 · 💬 정해진 말 · 이모티콘 · 🎁 수집품 선물하기</p>
 <p class=mut style="font-size:12.5px">❗ 표시는 오늘 할 일이 있다는 뜻이에요. 포켓몬을 모을수록 새 가구가 열려요.</p></div>
 <div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,{x:()=>closeM(),_close:()=>closeM()});}
function t2Panel(force){if(!TW)return;if(!force&&!document.getElementById('t2Mark'))return;TW.held.length=0;
 const acts={_close:()=>closeM(),x:()=>closeM()};let body='';
 if(!T2){acts.mk=()=>{closeM();t2Start(true,String(rint(1000,9999)));};
  acts.jn=()=>{const c=((document.getElementById('t2Code')||{}).value||'').replace(/\D/g,'');if(c.length!==4){toast('방 코드 4자리를 입력해 주세요');return;}closeM();t2Start(false,c);};
  body=`<p class=mut style="text-align:center;font-size:13.5px;line-height:1.6">친구를 마을에 초대해 서로의 집과 마당을 구경하고,<br>방장과 친구 누구나 보스전 · 친구 대전 · 아레나 · 2인 끝없는 모험을 열 수 있어요.</p>
  <div class="mbtns"><button class="btn red big" data-a=mk>🏠 방 만들기</button></div>
  <div class=row style="margin-top:10px"><input class="inp codeIn" id=t2Code maxlength=4 inputmode=numeric placeholder="방 코드 4자리"><button class="btn blue big" data-a=jn>🚪 들어가기</button></div>
  <p class=mut style="font-size:12px;margin-top:8px;line-height:1.5">인터넷 연결이 필요해요. <b>학교 와이파이는 작동하지 않을 수 있어요.</b> 두 사람 모두 같은 버전의 게임 파일을 써 주세요.</p>`;}
 else if(!t2On()){acts.cn=()=>{closeM();t2Stop(false);};
  body=T2.host?`<p style="text-align:center">친구에게 아래 코드를 알려 주세요.</p><div class=tcode style="font-size:52px;margin:8px 0;text-align:center">${T2.peer&&T2.peer.open?esc(T2.code):'…'}</div><p class=mut style="text-align:center">친구 접속 대기 중…</p>`:`<p style="text-align:center">방 ${esc(T2.code)}에 접속 중…</p>`;
  body+=`<div class="mbtns"><button class="btn ghost" data-a=cn>취소</button></div>`;}
 else{acts.sy=()=>{closeM();t2SayMenu();};acts.ex=async()=>{closeM();if(await confirmBox('친구와의 연결을 끊을까요?<br><span class=mut style="font-size:14px">마을에서는 혼자가 돼요.</span>','연결 끊기','그대로 있기'))t2Stop(true);};
  body=`<p style="text-align:center;line-height:1.7">👥 <b>${esc(T2.foe.name)}</b>와 함께 있어요!<br><span class=mut style="font-size:13.5px">${T2.host?'내가 방장이에요. ':''}방장과 친구 누구나 보스전 · 친구 대전 · 아레나 · 2인 끝없는 모험을 열어 함께할 수 있어요.</span></p>
  ${t2CrowdLine()}<p class=mut style="text-align:center;font-size:13px;line-height:1.6">${T2.host?'이웃집 = 친구 집 · 이름 골라 들어가요':('큰 집 = '+esc(T2.foe.name)+'의 집 · 이웃집 = 내 집')} · 그 앞 울타리 = 친구 마당<br>오락실은 기다리는 동안에도 할 수 있어요 🎮</p>
  <div class=townMenuGrid><button class="btn green" data-a=sy>💬 말하기</button><button class="btn ghost" data-a=ex>연결 끊기</button></div>`;}
 M(`<span id=t2Mark></span><h2>👥 친구와 함께</h2>${body}${(!T2||t2On())?'<div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>':''}`,acts);}

// ===== 마을 모드: 소리 (효과음 설정을 따라요) =====
const soundOn=()=>{try{return !!S.meta.settings.sound;}catch(e){return false;}};
function townSnd(k){try{SND.go('w_'+k,k==='step'?{g:.85+Math.random()*.3,vary:.16}:undefined);}catch(e){}} // step door chime talk jump hit (소리: snd/x-wo.js) · 예전 화면을 켜 둔 채로 이 파일만 새로 받아도 멈추지 않게 감싸 둬요

// ===== 마을 모드: 화면 만들기 / 닫기 =====
function townCss(){if(document.getElementById('town-css'))return;const st=document.createElement('style');st.id='town-css';st.textContent=`.townBox.dockLow .gf-pad{position:relative}.townBox.dockLow .tDock{position:absolute;left:6px;right:6px;top:4px;bottom:auto;padding:0;pointer-events:auto;z-index:3}.townBox.arcFull .gf-pad,.townBox.clawMob .gf-pad,.townBox.gmOn:not(.dockLow) .gf-pad{display:none!important}.townBox.arcFull .tDock,.townBox.clawMob .tDock,.townBox.gmOn:not(.dockLow) .tDock{top:calc(max(6px,env(safe-area-inset-top)));bottom:auto;left:auto;right:10px;width:auto;padding:0;justify-content:flex-end}.townBox.arcFull .tDockBar,.townBox.clawMob .tDockBar,.townBox.gmOn:not(.dockLow) .tDockBar{width:auto}.townBox.arcFull .tBtn,.townBox.clawMob .tBtn,.townBox.gmOn:not(.dockLow) .tBtn{min-width:44px;flex:none;height:40px;padding:3px 6px}.townBox.gmOn .tHud,.townBox.gmOn .tCtx,.townBox.gmSolo #townFriend{display:none!important}
#townClawPanel{display:none;flex:none;align-items:center;justify-content:center;gap:14px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#5b3ec2 0%,#352175 38%,#1d1145 100%);border-top:3px solid #a890ff;box-shadow:inset 0 2px 0 rgba(255,255,255,.28),0 -4px 16px rgba(0,0,0,.45)}
#townClawPanel button{border:0;background:transparent;padding:0;cursor:pointer;touch-action:manipulation;flex:1;max-width:170px;height:62px;display:flex;align-items:center;justify-content:center;transition:transform .06s ease}
#townClawPanel button:active{transform:translateY(2px) scale(.97)}
#townClawPanel button img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated;pointer-events:none;filter:drop-shadow(0 3px 0 rgba(16,10,40,.6))}
@media (min-width:700px) and (min-height:600px){#townClawPanel{gap:22px;padding-top:14px}#townClawPanel button{max-width:240px;height:88px}}
@media (orientation:portrait){.townWrap .townBox .gf-pad.gf-fl{flex:0 0 auto!important;height:max(245px,31%)!important;min-height:0!important;margin:0 8px 6px!important}}
#townRw{pointer-events:none;position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:90;background:#fff6d6;border:3px solid #e8b400;border-radius:16px;padding:10px 20px;text-align:center;box-shadow:0 6px 0 rgba(0,0,0,.2);animation:rwIn .4s cubic-bezier(.2,1.6,.4,1)}
#townRw b{display:block;font-size:30px;color:#a36a00}#townRw span{font-size:14px;color:#5a3b00}#townRw.out{opacity:0;transition:opacity .5s}@keyframes rwIn{from{transform:translateX(-50%) scale(.4);opacity:0}}
#tutSkip{background:#ffd23f!important;color:#5a3b00!important;border:2px solid #e8b400!important;font-size:15px!important;font-weight:800;padding:8px 14px!important;box-shadow:0 3px 0 rgba(0,0,0,.25)}
.wmList{display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow:auto;padding:2px}
.wmH{font-size:12.5px;font-weight:700;color:#8a7248;margin:8px 2px 0;text-align:left;display:flex;align-items:center;gap:6px}
.twmHereH{color:#1d6f42}
.wmBtn{flex:none;height:auto!important;min-height:50px;display:flex!important;align-items:center;gap:10px;text-align:left;padding:8px 12px}
.twmGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:2px}
.twmGrid .wmH{grid-column:1/-1;margin:8px 2px 2px}
.twmGrid .wmBtn{min-height:46px;padding:7px 9px;gap:8px;white-space:normal}
.twmGrid .wmIc{font-size:20px}.twmGrid .wmTx b{font-size:13.5px}.twmGrid .wmTx small{font-size:11px;line-height:1.25}
.wmBtn.twmHere{border-color:#72c496!important;background:#eefaf2!important}
.tQuickRow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:4px 0 8px}
.tQuickBtn{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 4px!important;height:auto!important;min-height:0!important;border-radius:12px!important;line-height:1.15}
.tQuickBtn span{font-size:20px;line-height:1}.tQuickBtn b{font-size:12px;font-weight:700}
.tProfCard{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:14px;background:linear-gradient(135deg,#fff9ea,#ffefc8);border:1.5px solid #efd596;margin-bottom:8px;text-align:left;color:#4a3718}
.tProfImg{width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,.78);border:1px solid #ecd598;display:flex;align-items:center;justify-content:center;flex:none;overflow:hidden}
.tProfImg img{width:42px;height:42px;object-fit:contain;image-rendering:pixelated}
.tProfInfo{flex:1;min-width:0;line-height:1.3}.tProfInfo b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tProfInfo small{display:block;font-size:12px;color:#7a6238;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tProfBtns{display:flex;gap:5px;flex:none;flex-wrap:wrap;justify-content:flex-end}
.tSecH{font-size:12.5px;font-weight:700;color:#8a7248;margin:10px 2px 5px;text-align:left;display:flex;align-items:center;gap:5px}
.tCardGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.tCardBtn{position:relative;display:flex!important;align-items:center;gap:9px;text-align:left;padding:10px 11px!important;height:auto!important;min-height:54px;border-radius:14px!important;line-height:1.25;white-space:normal}
.tCardIc{font-size:22px;line-height:1;flex:none}
.tCardTx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.tCardTx b{font-size:14px;line-height:1.2}.tCardTx small{font-size:11.5px;opacity:.82;line-height:1.25}
.btn.blue .tCardTx small,.btn.green .tCardTx small,.btn.blue .wmTx small,.btn.green .wmTx small{opacity:.92}
.tCardTag{flex:none;font-size:11px;font-weight:800;padding:2px 7px;border-radius:999px;background:#ffd23f;color:#5a3b00;white-space:nowrap}
.tBagTop{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:4px 0 8px}
.tBagGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:6px 0}
.tBagItem{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:linear-gradient(180deg,#fff9ea,#fff2d4);border:1px solid #f0d9a0;color:#4a3a1c;text-align:left}
.tBagItem.tBagHi{background:linear-gradient(180deg,#fff5d6,#ffe8ac);border-color:#e8be60;padding:9px 8px;gap:6px}
.tBagIc{font-size:20px;line-height:1;flex:none;display:flex;align-items:center}.tBagTx{flex:1;min-width:0;line-height:1.2}.tBagTx small{display:block;font-size:11px;color:#8a7248}.tBagTx b{font-size:15px;color:#5a3b00}
.calG{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin:6px 0 10px}.calD{border:2px dashed rgba(120,100,60,.35);border-radius:10px;text-align:center;padding:4px 0 2px;font-size:12px;color:#7a6a4a}.calD b{display:block;font-size:20px;height:26px;line-height:26px}.calD.on{background:rgba(255,210,63,.35);border:2px solid #e8b400}.calD.tdy{outline:3px solid #4f82da;outline-offset:1px}.calD.fut{opacity:.45}.calRs{display:flex;flex-direction:column;gap:6px}.calR{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.5);border-radius:10px;padding:6px 10px}.calR span:first-child{flex:1;font-weight:700}.calC{color:#a36a00}.calR em{font-style:normal;font-size:12.5px;min-width:70px;text-align:right}.calB{padding:4px 14px!important;min-height:0!important}
.wmIc{font-size:24px;line-height:1}.wmTrain{min-height:70px;font-size:18px;box-shadow:0 0 0 3px rgba(255,210,63,.55),0 4px 0 rgba(0,0,0,.18)}.wmTrain .wmIc{font-size:32px}.wmTrain b{font-size:18px}.wmNew{font-style:normal;font-size:12px;background:#ffd23f;color:#5a3b00;border-radius:8px;padding:1px 7px;vertical-align:2px;margin-left:4px}.wmTx{display:flex;flex-direction:column;line-height:1.3}.wmTx small{font-size:12px;opacity:.75}

.townWrap{position:fixed;left:0;right:0;top:var(--vt,0px);height:var(--vh,100vh);z-index:90;display:flex;flex-direction:column;background:#10281e;color:#fff;font-family:'Jua','Galmuri11',sans-serif;padding-bottom:env(safe-area-inset-bottom);user-select:none;-webkit-user-select:none}
.townWrap .townBox{width:100%;height:100%;gap:0;--gs:2;position:relative}
.townWrap .gpHead{padding:6px 8px 4px;gap:6px;flex-wrap:nowrap;flex:none;overflow-x:auto}
.townWrap .gpHead h3{font-size:17px}
.townStage{position:relative;flex:1;min-height:0;overflow:hidden;background:#10281e;touch-action:none;cursor:pointer}
.townStage canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated;display:block}
.townStage .gf-box,.townStage .gf-menu{z-index:940}
.townWrap .gf-pad{flex:none;margin:0 auto;padding-bottom:6px}
.townWrap .gf-joy,.townWrap .gf-ab button{touch-action:none}
@media (orientation:landscape){
 .townWrap .gf-pad.gf-fl{position:fixed;left:0;right:0;top:auto;bottom:0;width:auto;height:72%;min-height:0;margin:0;padding:0;pointer-events:none;z-index:5;flex:none}
 .townWrap .gf-pad.gf-fl .gf-zone{right:auto;width:46%;pointer-events:auto;background:rgba(143,136,176,.08)}
 .townWrap .gf-pad.gf-fl .gf-ab{pointer-events:auto;right:max(16px,env(safe-area-inset-right));top:auto;bottom:18px;transform:rotate(-14deg)}
}
.tHud{position:absolute;left:0;right:0;top:0;z-index:30;display:flex;justify-content:space-between;align-items:center;gap:6px;padding:max(8px,env(safe-area-inset-top)) 10px 8px;pointer-events:none;background:linear-gradient(180deg,rgba(10,16,34,.62),rgba(10,16,34,0))}
.tHudL{display:flex;align-items:center;gap:6px;pointer-events:none;min-width:0;flex:1 1 auto}
.tTitle{pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:5px;min-width:0;padding:5px 10px 5px 8px;border-radius:999px;background:rgba(15,23,42,.82);border:1px solid rgba(255,255,255,.18);box-shadow:0 3px 10px rgba(0,0,0,.25);font:inherit;color:#fff}
.tTitle svg{width:14px;height:14px;flex:none;stroke:#ffd23f;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.tTitle h3{margin:0;font-size:13px;font-weight:400;letter-spacing:.2px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tClk{font-size:11px;color:#bcd0ff;padding-left:5px;border-left:1px solid rgba(255,255,255,.22);white-space:nowrap;flex:none}
.tCoin{pointer-events:auto;cursor:pointer;flex:none;font:400 12px/1 'Jua','Noto Sans KR',sans-serif;color:#fff;padding:5px 9px 5px 7px;border-radius:999px;background:linear-gradient(180deg,rgba(214,150,40,.92),rgba(150,96,18,.94));border:1px solid rgba(255,235,170,.45);box-shadow:0 3px 10px rgba(0,0,0,.25);white-space:nowrap}
.tCoin b{font-weight:400;color:#fff6c8}
.tCoin small{font-size:10.5px;color:#ffe9a8;margin-left:3px;padding-left:5px;border-left:1px solid rgba(255,255,255,.35)}
.tHudR{display:flex;align-items:center;gap:5px;flex:none;pointer-events:auto}
.tHud .tMini{display:inline-flex;align-items:center;justify-content:center;gap:4px;font:400 12px/1 'Jua','Noto Sans KR',sans-serif;color:#fff;background:rgba(15,23,42,.82);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:6px 10px;box-shadow:0 3px 10px rgba(0,0,0,.25);white-space:nowrap;cursor:pointer}
.tHud .tMini.tRevB{background:linear-gradient(180deg,rgba(52,126,236,.94),rgba(32,90,196,.96));border-color:rgba(170,210,255,.55)}
.tHud .tMini.tRevB.revOn{background:linear-gradient(180deg,#f59e0b,#d97706);border-color:#ffe58f;box-shadow:0 0 0 2px rgba(255,210,63,.55),0 3px 10px rgba(0,0,0,.3)}
.tHud #townFullB svg{width:13px;height:13px;flex:none}
.tHud #townFullB .fsX{display:none}
html.isfs .tHud #townFullB .fsO{display:none}
html.isfs .tHud #townFullB .fsX{display:inline}
.tArcTip{position:absolute;left:50%;top:38%;transform:translateX(-50%);z-index:29;pointer-events:none;white-space:nowrap;text-align:center;padding:9px 16px;border-radius:12px;background:rgba(20,30,56,.9);border:1.5px solid rgba(255,220,120,.6);color:#fff;font:400 15px/1.5 'Jua','Noto Sans KR',sans-serif}.tArcTip b{font-weight:400;color:#ffd95a}
.tMis{position:absolute;left:10px;top:calc(max(8px,env(safe-area-inset-top)) + 44px);pointer-events:none;max-width:210px;padding:7px 11px 8px;border-radius:14px;color:#fff;font:400 12px/1.35 'Jua','Noto Sans KR',sans-serif;background:rgba(36,30,66,.88);border:1px solid rgba(255,255,255,.22);box-shadow:0 3px 10px rgba(0,0,0,.25)}
.tMis b{display:block;font-weight:400;color:#ffe08a;font-size:11.5px}.tMis span{display:block}.tMis em{font-style:normal;color:#ffd95a}.tMis i{display:flex;gap:4px;margin-top:5px}.tMis u{flex:1;height:4px;border-radius:9px;background:rgba(255,255,255,.25)}.tMis u.on{background:#ffd95a}
.tCtx{position:absolute;left:50%;transform:translateX(-50%);bottom:74px;z-index:30;display:flex;gap:6px;pointer-events:none;white-space:nowrap}
.townBox.dockLow .tCtx{bottom:10px}
.tCtxBtn{pointer-events:auto;display:inline-flex;align-items:center;gap:5px;padding:7px 14px;border-radius:999px;background:rgba(20,30,56,.92);border:1.5px solid rgba(255,220,120,.5);color:#fff;font:400 13px/1 'Jua','Noto Sans KR',sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;transition:transform .12s}
.tCtxBtn:active{transform:translateY(1px) scale(.97)}
.tCtxBtn.tCtxWait{background:linear-gradient(180deg,rgba(214,150,40,.94),rgba(160,100,20,.96));border-color:#ffe58f}
.tDock{position:absolute;left:0;right:0;bottom:10px;z-index:30;display:flex;padding:0 10px;justify-content:center;pointer-events:none}
.tDockBar{pointer-events:auto;display:inline-flex;align-items:center;gap:4px;padding:4px 6px;border-radius:18px;background:rgba(15,23,42,.86);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.16);box-shadow:0 8px 24px rgba(0,0,0,.4);max-width:100%}
.tBtn{position:relative;pointer-events:auto;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:54px;height:48px;padding:5px 6px 4px;border-radius:13px;background:rgba(255,255,255,.06);border:1px solid transparent;color:#e8efff;font:400 10px/1 'Jua','Noto Sans KR',sans-serif;cursor:pointer;transition:transform .12s,background .18s}
.tBtn:hover{background:rgba(255,255,255,.13)}
.tBtn .tCnt{position:absolute;top:2px;right:4px;min-width:15px;height:15px;padding:0 4px;border-radius:999px;background:#ff4d6d;color:#fff;font:700 10px/15px 'Noto Sans KR',sans-serif;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.45);pointer-events:none}
.tBtn .tDot{position:absolute;top:4px;right:7px;width:8px;height:8px;border-radius:999px;background:#ff4d6d;box-shadow:0 0 0 1.5px rgba(15,23,42,.95);pointer-events:none}
.tBtn svg{width:20px;height:20px;fill:none;stroke:#e4ecff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.tBtn:active{transform:translateY(1px) scale(.96)}
.tBtn.on{background:linear-gradient(180deg,rgba(60,150,120,.88),rgba(28,96,80,.92));border-color:rgba(160,255,215,.35)}
.tBtn.on svg{stroke:#d8ffe9}
.tBtn.hi{background:linear-gradient(180deg,rgba(234,168,48,.34),rgba(176,112,20,.34));border-color:rgba(255,218,108,.45)}
.townBox.dockLow #townMoveBar{bottom:10px!important}
.townMenuGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0}.townMenuGrid .btn{font-size:15px;padding:10px 6px}
.townHubBtn{display:flex;align-items:center;gap:10px;margin-bottom:10px;padding:8px 12px}.townHubBtn>div:first-child{flex-shrink:0}.townHubBtn>div:nth-child(2){min-width:0}.townHubBtn b{white-space:nowrap}.townHubBtn .mut{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.townHubBtn .btn{flex-shrink:0}
@keyframes tPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}.tPulse{animation:tPulse 1s ease-in-out infinite;box-shadow:0 0 0 2px #ffd95a}
@media (max-width:540px){
 .tHud{padding:max(6px,env(safe-area-inset-top)) 8px 6px;gap:4px}
 .tHudL{gap:4px}
 #townFullB{display:none!important}
 .tTitle{padding:4px 8px 4px 7px;gap:4px}
 .tTitle h3{font-size:12px}
 .tClk{font-size:10.5px;padding-left:4px}
 .tCoin{font-size:11px;padding:4px 7px}
 .tCoin small{font-size:10px;margin-left:2px;padding-left:4px}
 .tHudR{gap:4px}
 .tHud .tMini{padding:5px 8px;font-size:11px}
 .tDockBar{width:100%;max-width:420px;gap:3px;padding:4px 5px}
 .tBtn{min-width:0;flex:1 1 0;height:46px;padding:4px 2px}
 .tBtn svg{width:19px;height:19px}
 .tBtn .tl{font-size:9.5px}
 .tCardBtn{padding:8px 9px!important;gap:7px;min-height:48px}.tCardIc{font-size:19px}.tCardTx b{font-size:13px}.tCardTx small{font-size:11px}.tProfCard{padding:8px 9px;gap:8px}
}
@media (max-width:400px){
 .tTitle h3{max-width:78px}
 .tClk{display:none}
}
.tiLv{text-align:center;font-size:16px;margin:2px 0 6px}.tiLv b{color:#e08a14;font-size:20px;margin-right:4px}
.tiH{font-size:13.5px;margin:6px 0 4px}.tiGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;max-height:34vh;overflow-y:auto}
.tiA{display:flex;flex-direction:column;align-items:center;gap:1px;padding:7px 4px;border-radius:12px;background:#f1eef6;color:#9a92a8;text-align:center}.tiA b{font-size:13px;font-weight:400}.tiA small{font-size:11px;line-height:1.25}.tiIc{font-size:22px;filter:grayscale(1);opacity:.55}
.tiBag{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:4px}.tiBag span{position:relative;width:38px;height:38px;border-radius:11px;background:#f1eef6;display:flex;align-items:center;justify-content:center;font-size:20px;color:#b0a6bc}.tiBag span.on{background:linear-gradient(180deg,#fff9ea,#ffeec0)}.tiBag small{position:absolute;right:3px;bottom:1px;font-size:10px;color:#a8700f}
.tiA.on{background:linear-gradient(180deg,#fff9ea,#ffeec0);color:#5a3f0e}.tiA.on .tiIc{filter:none;opacity:1}
.tqCard{border-radius:14px;padding:10px 12px;margin:8px 0;background:linear-gradient(180deg,#fff9ea,#fff1cf);border:1px solid #f0d9a0;color:#4a3a1c}
.tqTop{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:14.5px;line-height:1.35}
.tqRw{flex:none;font-size:13px;color:#a8700f;background:#ffe9a8;border-radius:999px;padding:2px 8px}
.tqBar{height:8px;border-radius:99px;background:#ecd9a8;margin:8px 0 6px;overflow:hidden}
.tqBar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ffb53a,#ffd95a)}
.tqBot{display:flex;justify-content:flex-end;align-items:center;min-height:26px}.tqDone{font-size:13px;color:#2f9a5f}
.tsCoin{text-align:center;font-size:15px;margin:2px 0 6px}.tsTabs{display:flex;gap:5px;overflow-x:auto;margin-bottom:4px}.tsTabs .btn{flex:1;white-space:nowrap;font-size:13px;padding:7px 6px}
.tsTabOn{background:linear-gradient(180deg,#ffd95a,#ffb53a)!important;color:#5a3a06!important}
.tsGrid{grid-template-columns:repeat(3,1fr);max-height:44vh;overflow-y:auto;gap:7px}
.gmSel{grid-template-columns:repeat(4,1fr);max-height:60vh;gap:6px}.gmSel .tsItem{padding:6px 1px!important;min-width:0;justify-content:flex-start}.gmSel .tsNm{font-size:13px;white-space:nowrap;letter-spacing:-.3px}.gmSel .tsPr{font-size:11.5px}
@media (max-height:520px) and (orientation:landscape){.gmSel{grid-template-columns:repeat(7,1fr)}}
.tsH{grid-column:1/-1;font-size:12.5px;color:#8a7a9a;text-align:left;margin-top:2px}
.tsItem{display:flex!important;flex-direction:column;align-items:center;gap:2px;padding:8px 2px!important;font-size:13px!important;line-height:1.2}
.tsIc{font-size:22px}.tsNm{font-size:12.5px}.tsPr{font-size:12.5px;color:#a8700f}.tsPoor .tsPr{color:#b0a6bc}.tsOn{background:#e6f7ec!important}.tsOn .tsPr{color:#2f9a5f}
#townPauseOv{position:absolute;inset:0;z-index:45;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(8,10,30,.78);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);pointer-events:auto}
#townPauseOv.on{display:flex}
.tPauseCard{width:min(280px,90%);padding:18px 16px 16px;border-radius:20px;background:linear-gradient(180deg,rgba(32,24,72,.97),rgba(18,14,46,.98));border:2px solid rgba(255,210,63,.7);box-shadow:0 14px 36px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.18);text-align:center;color:#fff;font-family:'Jua','Noto Sans KR',sans-serif}
.tPauseBadge{display:inline-block;padding:3px 12px;border-radius:999px;background:rgba(255,210,63,.16);border:1px solid rgba(255,210,63,.55);color:#ffd95a;font-size:12px;margin-bottom:8px}
.tPauseTitle{font-size:21px;line-height:1.25;margin:0 0 6px;color:#fff}
.tPauseMeta{font-size:13px;color:#bfe0ff;margin:0 0 14px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
.tPauseMeta span{padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}
.tPauseBtns{display:flex;flex-direction:column;gap:8px}
.tPauseBtn{width:100%;height:46px;border-radius:13px;border:0;font:400 16px/1 'Jua','Noto Sans KR',sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:transform .08s ease;touch-action:manipulation}
.tPauseBtn:active{transform:translateY(1px) scale(.98)}
.tPauseBtn.pri{background:linear-gradient(180deg,#52d988,#2ea864);color:#092a18;box-shadow:0 4px 0 #1c7041;font-weight:700}
.tPauseBtn.sec{background:rgba(255,255,255,.1);color:#ffd0d6;border:1.5px solid rgba(255,130,150,.45)}
.tPauseHint{margin:10px 0 0;font-size:11.5px;color:#9eb0de}
@media (pointer:coarse){.tPauseHint{display:none}}
#townPauseCd{position:absolute;inset:0;z-index:28;display:none;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:rgba(8,10,30,.48);pointer-events:auto}
#townPauseCd.on{display:flex}
.tPauseCdNum{font:700 68px/1 'Jua','Noto Sans KR',sans-serif;color:#ffd95a;text-shadow:0 5px 0 #5a3800,0 0 24px rgba(255,210,63,.55);animation:tPausePop .35s cubic-bezier(.2,1.6,.4,1)}
.tPauseCdNum.pop{animation:tPausePop .35s cubic-bezier(.2,1.6,.4,1)}
.tPauseCdSub{font-size:14px;color:#e6f0ff;background:rgba(15,23,42,.72);padding:4px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.2)}
@keyframes tPausePop{from{transform:scale(1.55);opacity:.25}to{transform:scale(1);opacity:1}}
`;document.head.appendChild(st);}

function townOpen(){
 if(TW)return true;
 if(townBroken)return false;
 try{
  townCss();try{gpCss();}catch(e){}
  const tm=townMeta();
  const fresh=!!TFRESH||tm.intro<1||!townResume;
  const rz=!fresh&&['main','east','west','friends','wild','dungeon'].includes(townResume.zone)?townResume.zone:'main';
  const rp=!fresh&&townResume.pos&&typeof townResume.pos.x==='number'&&typeof townResume.pos.y==='number'?townResume.pos:null;
  townZoneSet(rz);
  townApplySkin(townSkinKey());
  try{$('#battle').classList.remove('on');}catch(e){}
  S.screen='town';$('#view').innerHTML='';
  const w=document.createElement('div');w.className='townWrap';w.id='townWrap';
  w.innerHTML=`<div class="gpBox townBox"><div class=townStage id=townStage><canvas id=townCv></canvas><div class=tHud><div class=tHudL><button type=button tabindex=-1 class=tTitle id=townLocB title="마을 지도 열기"><svg viewBox="0 0 24 24" aria-hidden=true><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/></svg><h3>몬스터디 마을</h3><span id=townClock class=tClk></span></button><button type=button tabindex=-1 id=townCoin class=tCoin title="마을 정보 · 마을 업적">🪙 <b>0</b> <small>Lv.1</small></button></div><div class=tHudR><button type=button tabindex=-1 class="tMini tRevB" id=townRevB title="선생님 복습하기">📚 복습</button><button type=button tabindex=-1 class="tMini" id=townHubB title="기존 로비로 전환">🔁 로비</button><button type=button tabindex=-1 class="tMini" id=townFullB title="전체 화면" aria-label="전체 화면"><svg class=fsO viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden=true><path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3"/></svg><svg class=fsX viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden=true><path d="M8 3v3a2 2 0 01-2 2H3m18 0h-3a2 2 0 01-2-2V3m0 18v-3a2 2 0 012-2h3M3 16h3a2 2 0 012 2v3"/></svg></button><button type=button tabindex=-1 class="tMini" id=townMenuB title="마을 도구 · 설정" aria-label="도구 메뉴">⚙️</button></div></div><div id=townMis class=tMis style="display:none"></div><div class=tCtx><button type=button tabindex=-1 class=tCtxBtn id=townFurn style="display:none">🪑 가구 꾸미기</button><button type=button tabindex=-1 class=tCtxBtn id=townSayB style="display:none">💬 말하기</button><button type=button tabindex=-1 class="tCtxBtn tCtxWait" id=townWait style="display:none">⏳ <span class=tl>대기</span></button></div><div class=tDock><div class=tDockBar><button type=button tabindex=-1 class=tBtn id=townStudy><span class=tDot id=townStudyDot style="display:none"></span><svg viewBox="0 0 24 24" aria-hidden=true><path d="M4 5.5A2.5 2.5 0 016.5 3H20v17H6.5A2.5 2.5 0 004 22.5z"/><path d="M4 18.5A2.5 2.5 0 016.5 16H20"/></svg><span class=tl>공부</span></button><button type=button tabindex=-1 class=tBtn id=townDex><span class=tCnt id=townPackCnt style="display:none"></span><svg viewBox="0 0 24 24" aria-hidden=true><circle cx="12" cy="12" r="9"/><path d="M3 12h6.5M14.5 12H21"/><circle cx="12" cy="12" r="2.5"/></svg><span class=tl>포켓몬</span></button><button type=button tabindex=-1 class=tBtn id=townCenter><svg viewBox="0 0 24 24" aria-hidden=true><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/></svg><span class=tl>지도</span></button><button type=button tabindex=-1 class=tBtn id=townBag><svg viewBox="0 0 24 24" aria-hidden=true><path d="M8 7V5a4 4 0 018 0v2M5 7h14l1 13H4L5 7zM9 12h6"/></svg><span class=tl>가방</span></button><button type=button tabindex=-1 class=tBtn id=townSkill><span class=tDot id=townMeDot style="display:none"></span><svg viewBox="0 0 24 24" aria-hidden=true><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5"/></svg><span class=tl>내정보</span></button><button type=button tabindex=-1 class=tBtn id=townFriend><svg viewBox="0 0 24 24" aria-hidden=true><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14c2.8.3 4.5 2.4 4.5 5"/></svg><span class=tl>친구</span></button><button type=button tabindex=-1 class=tBtn id=townPause style="display:none"><svg viewBox="0 0 24 24" aria-hidden=true><rect x="6" y="4" width="4" height="16" rx="1.2"/><rect x="14" y="4" width="4" height="16" rx="1.2"/></svg><span class=tl>일시정지</span></button><button type=button tabindex=-1 class=tBtn id=townExit style="display:none"><svg viewBox="0 0 24 24" aria-hidden=true><path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/></svg><span class=tl>나가기</span></button></div></div><div id=townPauseOv role=dialog aria-modal=true aria-label="미니게임 일시정지"><div class=tPauseCard><div class=tPauseBadge>일시정지</div><h3 class=tPauseTitle id=townPauseTitle>미니게임</h3><div class=tPauseMeta id=townPauseMeta></div><div class=tPauseBtns><button type=button class="tPauseBtn pri" id=townPauseResume>계속하기</button><button type=button class="tPauseBtn sec" id=townPauseExit>오락실로 나가기</button></div><p class=tPauseHint>P · Esc · Space 로 계속하기</p></div></div><div id=townPauseCd aria-live=polite><div class=tPauseCdNum id=townPauseCdNum>3</div><div class=tPauseCdSub>잠시 후 시작해요!</div></div><div class=gpFade id=townFade></div><div class="gf-box" id=townBx><span id=townTx></span><i class="gf-more" id=townMore>▼</i></div></div>
  <div class="gf-pad"><div class="gf-joy" id=townJoy aria-label="이동 조이스틱"><span class="ja u">▲</span><span class="ja d">▼</span><span class="ja l">◀</span><span class="ja r">▶</span><div class="gf-knob"></div></div>${gfDpadHTML()}<div class="gf-ab"><button data-k="b">B</button><button data-k="a">A</button></div></div><div id=townClawPanel aria-label="인형뽑기 기계 조작부"><button type=button tabindex=-1 id=townClawGrab aria-label="뽑기"><img alt="뽑기!"></button><button type=button tabindex=-1 id=townClawExit aria-label="나가기"><img alt="나가기"></button></div></div>`;
  document.body.appendChild(w);try{gfPadApply();}catch(e){}
  const st=w.querySelector('#townStage'),cv=w.querySelector('#townCv');
  // 시작 위치: 같은 접속 중 전투·메뉴에서 돌아온 경우에만 직전 위치, 그 외에는 내 방(집 안)에서 시작해요
  const hb=ZB.main.find(b=>b.id==='home'),hd=bDoor(hb);let sx=hd.x,sy=hd.y+1,sd=0;
  const rpOk=!!(rp&&rp.x>=0&&rp.y>=0&&rp.x<W&&rp.y<H&&!MAP.solid[rp.y*W+rp.x]&&!MAP.exits[rp.y*W+rp.x]&&!MAP.doors[rp.y*W+rp.x]&&!(MAP.zx&&MAP.zx[rp.y*W+rp.x]));
  if(!rpOk&&ZID!=='main')townZoneSet('main');
  let hasPos=false;
  if(rpOk){sx=rp.x;sy=rp.y;sd=rp.d|0;hasPos=true;}
  let scene='town';
  // 새로 진입(fresh)하거나 임시 귀환 위치가 없을 때는 내 방에서 시작해요 — 집 앞이 아니에요
  if(fresh||!hasPos){const c=homeSpawn();scene='home';sx=c[0];sy=c[1];sd=0;}
  const arc=townAt==='arcade';townAt='';if(arc){scene='hall';sx=HLDOOR[0];sy=HLDOOR[1]-2;sd=1;}
  TW={scene,arc:arc?1:0,w,st,cv,g:cv.getContext('2d'),bx:w.querySelector('#townBx'),tx:w.querySelector('#townTx'),mo:w.querySelector('#townMore'),fade:w.querySelector('#townFade'),
   p:{x:sx,y:sy,px:sx*T,py:sy*T,dir:sd,moving:false,t:0,nx:0,ny:0,par:0},held:[],pend:-1,
   D:{on:false,pages:[],pi:0,full:'',shown:0,state:'',cb:null},bub:null,busy:false,last:0,fr:0,errs:0,timers:[],s:3,vw:200,vh:150,cx:0,cy:0,parts:[],raf:0,
   objs:townObjs()};
  townDecoSync();townParticles();townPetsInit();townHomePetsInit();townVisInit();townWalkerInit();townVillInit();townCoinSync();townFirstUi();try{townRankSync(true);}catch(e){}
  townBind();townSceneUi();townFxUi();
  townFit();
  startBgmSafe();
  TW.raf=requestAnimationFrame(townLoop);
  // 처음 한 번: 침대에서 일어나는 안내
  if(arc)townArcTip();
  else if(tm.intro<1)setTimeout(()=>{if(TW)townIntro();},350);
  else setTimeout(()=>{if(TW)townDailyPop();},600); // 매일 첫 마을 진입: '오늘 할 일' 팝업
  townActive=true;townResume=null;
  return true;
 }catch(e){townFallback(e);return false;}
}
const startBgmSafe=()=>{try{startBgm();}catch(e){}};
// 마을 배경음악: 마을·집 = 햇살 마을 · 오락실 = 별별 오락실 · 리듬 게임은 제 박자 소리가 있어서 음악을 꺼요
window.townBgm=()=>!TW?'town':TW.scene==='arcade'&&TW.gm&&TW.gm.kind==='beat'?'':TW.scene==='hall'||TW.scene==='arcade'?'arcade':'town';
function townFallback(e){console.warn('마을 오류 → 기존 로비로 돌아가요',e);townActive=false;townResume=null;townBroken=true;try{townClose();}catch(e2){}
 try{toast('마을을 열 수 없어서 기존 로비로 왔어요');}catch(e3){}}
function townClose(){
 gmUiClose();if(!TW){try{const ow=document.getElementById('townWrap');if(ow)ow.remove();}catch(e){}return;}const t=TW;TW=null;
 try{cancelAnimationFrame(t.raf);}catch(e){}
 try{window.removeEventListener('keydown',t.kd,true);window.removeEventListener('keyup',t.ku,true);window.removeEventListener('blur',t.bl);document.removeEventListener('visibilitychange',t.onHide);}catch(e){}
 try{t.ro&&t.ro.disconnect();}catch(e){}
 try{t.timers.forEach(clearTimeout);}catch(e){}
 try{t.w.remove();}catch(e){}
 if(T2&&!T2.keep)t2Stop(true); // 마을을 떠나면 친구 연결도 끝내요 (친구에게는 알려요)
 S.screen='townGo';}
const tmo=(fn,ms)=>{const cur=TW;if(!cur)return;const id=setTimeout(()=>{const i=cur.timers.indexOf(id);if(i>=0)cur.timers.splice(i,1);if(TW===cur)fn();},ms);cur.timers.push(id);};

// ===== 마을 모드: 개체 목록 (나무 · 건물 · 푯말 · 출구 문) =====
function townObjs(){const o=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=MAP.tile[y*W+x];
  if(v===2){const ts=townTreeSpr(((hsh(x,y,3)*3)|0)+(hsh(x,y,4)<.4?3:0));o.push({img:ts,x:x*T+((T-ts.lw)>>1),y:(y+1)*T-ts.lh,base:(y+1)*T});}
  else if(v===7){const bs=townBushSpr();o.push({img:bs,x:x*T+((T-bs.lw)>>1),y:(y+1)*T-bs.lh+1,base:(y+1)*T-2});}
  else if(v===9){const ls=townLampSpr();o.push({img:ls,x:x*T+((T-ls.lw)>>1),y:y*T+16-ls.lh,base:(y+1)*T-1,lamp:1});}
  else if(v===4)o.push({img:townFenceSpr(townFenceType(x,y)),x:x*T,y:y*T-1,base:(y+1)*T});
  else if(v===10){const bn=townBenchSpr();o.push({img:bn,x:x*T+((T-bn.lw)>>1),y:y*T+17-bn.lh,base:(y+1)*T-2});}
  else if(v===5){const sg=townSignSpr();o.push({img:sg,x:x*T+((T-sg.lw)>>1),y:y*T+22-sg.lh,base:(y+1)*T});}
  else if(v===11){const gs=townTallGrassSpr();o.push({img:gs,x:x*T+((T-gs.lw)>>1),y:(y+1)*T-gs.lh+1,base:(y+1)*T+1});}
  else if(v===12){const rp=townRuinSpr('pillar');o.push({img:rp,x:x*T+((T-rp.lw)>>1),y:(y+1)*T-rp.lh,base:(y+1)*T,ruin:1});}
  else if(v===13){const rb=townRuinSpr('brazier');o.push({img:rb,x:x*T+((T-rb.lw)>>1),y:(y+1)*T-rb.lh,base:(y+1)*T,lamp:1,ruin:1});}}
 BUILD.forEach(b=>{const im=townBuildingSpr(b),empty=(b.slot!=null&&!t2SlotOwner(b.slot));o.push({img:im,x:b.x*T-im.ox,y:b.y*T-im.oy,base:(empty?(b.y+1)*T:(b.y+b.h)*T-2),b});}); // 경기장은 나무보다 아래(뒤)에 그려요 — 나무·NPC·플레이어가 경기장 위로 보여요
 townExtraObjs(o);
 (ZPOND[ZID]||[]).forEach(p=>o.push({img:townPondSpr(p),x:p.x*T,y:p.y*T,base:-999+p.y})); // 연못 그림: 광장 바닥처럼 맨 아래 층에 깔아요
 EXITS_DEF.forEach(e=>{const as=townArchSpr(e);o.push({img:as,x:e.x[0]*T+16-(as.lw>>1),y:e.y*T+16-as.lh,base:(e.y+1)*T+(e.id==='wild'?-8:8),e});}); // 길 가운데(2칸)에 맞춰 놓고 아래쪽 기준으로 세워요
 if(ZID==='main'){const pd=TOWN_PLAZA[townPlazaKey('plaza')];o.push({img:townPlazaSpr(),x:PLAZA.x*T+PLAZA.w*T-pd.w,y:Math.round(248-pd.h/2),base:-1000});}else if(ZID==='friends'){const pd=TOWN_PLAZA[townPlazaKey('plaza')];o.push({img:townPlazaSpr(),x:17*T-Math.round(pd.w/2),y:Math.round(18.5*T-pd.h/2),base:-1000});}else if(ZID==='dungeon'){const pd=TOWN_PLAZA[townPlazaKey('plaza')];o.push({img:townPlazaSpr(),x:17*T-Math.round(pd.w/2),y:Math.round(24*T-pd.h/2),base:-1000});} // 광장 바닥: 모든 개체보다 아래에 깔아요 · 동쪽 계단이 세로 길(x16~17)을 침범하지 않게 동쪽 변에 맞춤 (서쪽 계단은 성 뒤로 감)
 o.sort((a,b)=>a.base-b.base||a.x-b.x);return o;}
function townFxUi(){try{const b=TW&&TW.w&&TW.w.querySelector('#townFxB');if(!b)return;const on=!!townMeta().fx&&!S.meta.settings.lowfx,k=SK&&SK.particles&&SK.particles.kind,ic=k==='snow'?'❄️':k==='leaf'?'🍂':'🌸';b.textContent=on?(ic+' 기후'):(ic+' 기후 끔');b.classList.toggle('off',!on);b.setAttribute('aria-pressed',on?'true':'false');b.title=on?'기후 효과 끄기':'기후 효과 켜기';}catch(e){}}
function townParticles(){const pc=SK.particles,off=!!S.meta.settings.lowfx||!townMeta().fx;TW.parts=[];if(off||!pc)return;
 for(let i=0;i<pc.n;i++)TW.parts.push({x:Math.random(),y:Math.random(),ph:Math.random()*6.28,sp:.6+Math.random()*.8});}

// ===== 마을 모드: 크기 맞추기 (정수 배율로 선명하게) =====
// 세로 화면·터치 기기에서는 버튼줄을 필드 아래(키패드 바로 위)로 옮겨요. 가로·PC는 예전처럼 필드 위에 떠 있어요
function townDockPlace(){try{const d=TW.w.querySelector('.tDock'),box=TW.w.querySelector('.townBox');if(!d||!box)return;
 const mob=matchMedia('(pointer:coarse),(max-width:720px)').matches;
 TW.touch=matchMedia('(pointer:coarse)').matches;
 const arcFull=!!(mob&&TW&&TW.scene==='arcade'&&TW.gm&&(TW.gm.kind==='beat'||TW.gm.kind==='race'||TW.gm.kind==='jump'||TW.gm.kind==='whack'||TW.gm.kind==='calc'||TW.gm.kind==='catch'||TW.gm.kind==='merge'||TW.gm.kind==='pang'||TW.gm.kind==='mem'||TW.gm.kind==='fish'||TW.gm.kind==='snake'||TW.gm.kind==='duel'));
 const isClawMob=!!(mob&&TW&&TW.scene==='arcade'&&TW.gm&&TW.gm.kind==='claw');
 TW.clawMob=isClawMob;
 box.classList.toggle('arcFull',arcFull);
 box.classList.toggle('clawMob',isClawMob);
 box.classList.toggle('gmOn',!!(TW&&TW.scene==='arcade'&&TW.gm)); // 미니게임 중에는 상단바 숨김 (나가기·일시정지는 dock에 남아 있어요)
 box.classList.toggle('gmSolo',!!(TW&&TW.scene==='arcade'&&TW.gm&&!TW.gm.vs));
 const cp=box.querySelector('#townClawPanel');if(cp)cp.style.display=isClawMob?'flex':'none';
 const low=!arcFull&&!isClawMob&&mob&&!matchMedia('(orientation:landscape) and (max-height:520px)').matches;
 if(low){const pad=box.querySelector('.gf-pad'),host=pad||box;if(d.parentNode!==host)host.insertBefore(d,host.firstChild);box.classList.add('dockLow');}
 else{if(d.parentNode!==TW.st)TW.st.appendChild(d);box.classList.remove('dockLow');}}catch(e){}}
function townFit(){if(!TW)return;townDockPlace();const w=TW.st.clientWidth,h=TW.st.clientHeight;if(!w||!h)return;
 const isH=(TW.scene==='home'||TW.scene==='fhome'||TW.scene==='hall');let dp0=1;try{dp0=Math.min(3,Math.max(1,Math.round(window.devicePixelRatio||1)));}catch(e){}const hf=(isH&&dp0%2===0)?2:1; // 내 집은 화면이 선명한 기기에서 반 칸 단위로 더 크게 보여요
 let s=Math.max(1,Math.floor(Math.min(w,h)/(isH?150:144)*hf)/hf);
 if(TW.scene==='hall'&&Math.min(w,h)>=600){const st=1/hf,fit=Math.floor(Math.min(w/(HLW*16),h/(HLH*16))/st)*st;s=Math.min(s,Math.max(fit,Math.ceil(s*.65/st-1e-6)*st));} // 오락실: 태블릿·컴퓨터에서는 방 전체가 한눈에 보이게 조금 작게 그려요
  const isG=TW.scene==='arcade';TW.topH=isG&&window.ARCUI?ARCUI.top(TW.gm&&TW.gm.kind):78; // 오락실 미니게임 7종: 위아래가 낮은 PC 화면에서도 게임 칸이 충분하도록 도트를 작게 그려요
  if(isG){const stp=(dp0%2===0)?.5:1,need=TW.touch?(h<560?190:220):(h<700?180:205);while(s-stp>=1&&Math.ceil(h/s)-Math.ceil(TW.topH/s)<need)s-=stp;}
  // 가로 휴대폰에서 낚시 계기판과 수면을 화면 폭에 맞춥니다.
  if(isG&&TW.touch&&TW.gm?.kind==='fish'&&w>h*1.25){
   s=Math.max(1,Math.min(w/460,(h-TW.topH)/166));
  }
  const cw0=Math.ceil(w/s),cw=isG&&cw0>520?460:cw0,ch=Math.ceil(h/s); // 조금 넓은 화면은 양옆까지 꽉 채우고, 아주 넓은 화면만 가운데에 그려요
 const cool=!!(S.meta.settings&&(S.meta.settings.cool||S.meta.settings.lowfx));
 let dp=1;try{dp=Math.min(2,Math.max(1,Math.round(window.devicePixelRatio||1)));}catch(e){}
 if(isG){
  if(cool||(TW.touch&&cw*s>=360))dp=1;
  while(dp>1&&(cw*s*dp>1600||ch*s*dp>1400||cw*ch*s*s*dp*dp>1200000))dp--;
 }else{while(dp>1&&cw*s*dp>2000)dp--;} // 선명하게: 실제 화면 점 수만큼 그려요 (도트는 정수 배로 키워요)
 const k=s*dp;TW.s=s;TW.k=k;TW.vw=cw;TW.vh=ch;TW.vig=townMakeVig(cw,ch);TW._hp=-1;gmCacheClear();const cv=TW.cv;cv.width=cw*k;cv.height=ch*k;cv.style.width=cw*s+'px';cv.style.height=ch*s+'px';if(!TW.fgCv){const f=TW.fgCv=document.createElement('canvas');f.id='townFgCv';f.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:3;image-rendering:pixelated';TW.st.appendChild(f);}TW.fgCv.width=cv.width;TW.fgCv.height=cv.height;TW.fgCv.style.width=cv.style.width;TW.fgCv.style.height=cv.style.height;TW._fgDirty=0;TW.st.style.background=isG?'#120b2e':'';TW.g.setTransform(k,0,0,k,0,0);TW.g.imageSmoothingEnabled=false;try{TW.g.imageSmoothingQuality=isG?'low':'high';}catch(e){}
 const gs=Math.min(3.4,Math.max(1.8,w/160));TW.w.querySelector('.townBox').style.setProperty('--gs',gs.toFixed(3));}

// ===== 마을 모드: 입력 (키보드 · 조이스틱 · 키패드 · A/B · 화면 터치) =====
function setHeld(d,on){if(!TW)return;const i=TW.held.indexOf(d);if(on){if(i<0){TW.held.push(d);TW.pend=d;TW.pendT=performance.now();if(TW.scene==='arcade'&&TW.gm&&TW.gm.st==='run'&&!townArcIsPaused()){if(TW.gm.kind==='race'){if(d===2)townRaceMove(TW.gm,-1);else if(d===3)townRaceMove(TW.gm,1);else if(d===1)townRaceBoost(TW.gm);}else if(TW.gm.kind==='jump'&&d===1){townJumpPress(TW.gm);}else if(TW.gm.kind==='beat'){const bm={2:0,0:1,1:2,3:3}[d];if(bm!==undefined)townBeatHit(TW.gm,bm);}else if(TW.gm.kind==='claw'){if(d===2)TW.gm.dir=-1;else if(d===3)TW.gm.dir=1;else if(d===0)townClawPress(TW.gm);}else if(TW.gm.kind==='merge'&&d===0){townMergeDrop(TW.gm);}}}}else if(i>=0){TW.held.splice(i,1);if(TW.scene==='arcade'&&TW.gm&&!townArcIsPaused()){if(TW.gm.kind==='jump'&&d===1)townJumpRelease(TW.gm);else if(TW.gm.kind==='beat'){const bm={2:0,0:1,1:2,3:3}[d];if(bm!==undefined)townBeatRelease(TW.gm,bm);}}}}
const curDir=()=>TW.held.length?TW.held[TW.held.length-1]:-1;
function townBind(){
 const t=TW,w=t.w;
 t.kd=e=>{if(!TW||S.screen!=='town')return;if(modalOpen()||document.querySelector('#coach.on,#unlock.on'))return;if(/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||''))return;
  const k=e.key;
  if(TW.scene==='arcade'){
   if(TW._arcUserPause){
    if(k==='p'||k==='P'||k==='Escape'||k===' '||k==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)townArcResume();return;}
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&k.length===1||k in KM||k==='Backspace'){e.preventDefault();e.stopImmediatePropagation();}
    return;
   }
   if(TW._arcResCd>0){
    if(k==='p'||k==='P'||k==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)townArcPause(true);return;}
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&k.length===1||k in KM||k===' '||k==='Enter'||k==='Backspace'){e.preventDefault();e.stopImmediatePropagation();}
    return;
   }
   if((k==='p'||k==='P')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat){
     if(townArcCanPause())townArcPause(true);
     else if(TW.gm&&TW.gm.st==='run'&&TW.gm.vs){try{toast('⚔️ 친구와 대결 중에는 일시정지할 수 없어요');}catch(err){}}
    }
    return;
   }
   if(k==='Escape'&&townArcCanPause()){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)townArcPause(true);return;}
  }
  if(TW.scene==='arcade'&&TW.gm&&townGmKey(e,k))return;
  if(TW.scene==='arcade'){ // 오락실에서는 점프(스페이스·Enter·↑·W·Z)와 나가기(Esc·X)만 써요
   if(k===' '||k==='Enter'||k==='ArrowUp'||k==='w'||k==='W'||k==='z'||k==='Z'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)townGameAction();return;}
   if(k==='Escape'||k==='x'||k==='X'||k==='Backspace'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)townGameExit();return;}
   if(k in KM){e.preventDefault();e.stopImmediatePropagation();}return;}
  if(k in KM){e.preventDefault();e.stopImmediatePropagation();if(!TW.D.on&&!TW.busy)setHeld(KM[k],true);return;}
  if(k==='Enter'||k===' '||k==='z'||k==='Z'||k==='e'||k==='E'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)townAction(k===' ');return;}
  if(k==='Escape'||k==='x'||k==='X'||k==='Backspace'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&TW.D.on)townAdvance(true);}};
 t.ku=e=>{if(TW&&TW.gm&&TW.gm.kind==='duel'&&TW.gm._du)ARCDUEL.keyup(TW.gm,e);if(TW&&TW.scene==='arcade'&&TW.gm&&!townArcIsPaused()){if(TW.gm.kind==='jump'&&[' ','Enter','ArrowUp','w','W','z','Z'].indexOf(e.key)>=0)townJumpRelease(TW.gm);else if(TW.gm.kind==='fish'&&[' ','Enter','ArrowUp','ArrowRight','w','W','d','D','z','Z'].indexOf(e.key)>=0)townFishRelease(TW.gm);else if(TW.gm.kind==='snake'&&[' ','Shift','z','Z','Enter'].indexOf(e.key)>=0)townSnakeBoost(TW.gm,0);else if(TW.gm.kind==='beat'){const bm={ArrowLeft:0,a:0,A:0,'1':0,ArrowDown:1,s:1,S:1,'2':1,ArrowUp:2,w:2,W:2,k:2,K:2,'3':2,ArrowRight:3,d:3,D:3,l:3,L:3,'4':3}[e.key];if(bm!==undefined)townBeatRelease(TW.gm,bm);}}if(TW&&e.key in KM)setHeld(KM[e.key],false);};
 const arcPtrs=new Map();t._clearArcPtrs=()=>arcPtrs.clear();
 t.bl=()=>{if(TW){arcPtrs.clear();TW.held.length=0;try{if(typeof gfJoyResetAll==='function')gfJoyResetAll();}catch(e){}if(TW.gm&&TW.gm.kind==='beat')townBeatReleaseAll(TW.gm);if(TW.gm&&TW.gm.kind==='fish')townFishRelease(TW.gm);if(TW.gm&&TW.gm.kind==='snake')townSnakeBoost(TW.gm,0);if(TW.gm&&TW.gm.kind==='duel'&&TW.gm._du)ARCDUEL.letgo(TW.gm);if(TW.scene==='arcade'&&(townArcCanPause()||TW._arcResCd>0)&&!TW._arcUserPause&&!TW._arcAsk&&!(typeof modalOpen==='function'&&modalOpen()))townArcPause(true,{silent:true});}};
 t.onHide=()=>{if(document.hidden&&TW){arcPtrs.clear();if(TW.scene==='arcade'&&(townArcCanPause()||TW._arcResCd>0)&&!TW._arcUserPause&&!TW._arcAsk&&!(typeof modalOpen==='function'&&modalOpen()))townArcPause(true,{silent:true});}};
 window.addEventListener('keydown',t.kd,true);window.addEventListener('keyup',t.ku,true);window.addEventListener('blur',t.bl);document.addEventListener('visibilitychange',t.onHide); // t.vis 는 마을을 산책하는 손님 목록이라 이름을 따로 써요
 {const gb=w.querySelector('#townClawGrab'),eb=w.querySelector('#townClawExit'),gi=gb&&gb.querySelector('img'),ei=eb&&eb.querySelector('img');
  const setSrc=(im,k)=>{if(im&&GM_ASRC[k]){const u='data:image/png;base64,'+GM_ASRC[k];if(im.src!==u)im.src=u;}};
  setSrc(gi,'c_mob_grab');setSrc(ei,'c_mob_exit');
  if(gb){gb.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();setSrc(gi,'c_mob_grab_dn');townAction();});const up=()=>setSrc(gi,'c_mob_grab');gb.addEventListener('pointerup',up);gb.addEventListener('pointercancel',up);gb.addEventListener('pointerleave',up);}
  if(eb){eb.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();setSrc(ei,'c_mob_exit_dn');});eb.addEventListener('pointerup',ev=>{ev.preventDefault();ev.stopPropagation();setSrc(ei,'c_mob_exit');townGameExit();});const up=()=>setSrc(ei,'c_mob_exit');eb.addEventListener('pointercancel',up);eb.addEventListener('pointerleave',up);}}
  w.querySelectorAll('.gf-ab button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();if(k==='a')townAction(true);else if(TW&&TW.scene==='arcade')townGameExit();else if(TW&&TW.D.on)townAdvance(true);});const rel=()=>{if(k==='a'&&TW&&TW.scene==='arcade'&&TW.gm&&!townArcIsPaused())townJumpRelease(TW.gm);};b.addEventListener('pointerup',rel);b.addEventListener('pointercancel',rel);b.addEventListener('contextmenu',e=>e.preventDefault());});
 {const joy=w.querySelector('#townJoy'),pad=w.querySelector('.gf-pad');let pj=-1;
  gfFloatJoy(pad,joy,d=>{if(pj>=0)setHeld(pj,false);pj=d;if(d>=0&&TW&&!TW.D.on&&!TW.busy)setHeld(d,true);},()=>{townAction(true);});}
 gfDpadBind(w.querySelector('.gf-pad'),d=>{if(!TW.D.on&&!TW.busy)setHeld(d,true);},d=>setHeld(d,false));
 // 화면(맵)을 직접 터치: 끌면 그 방향으로 걷고, 톡 누르면 A(말 걸기·넘기기)
 const cv=t.cv;let gid=null,ox=0,oy=0,sx0=0,sy0=0,mode='',gd=-1,gax='';
 const gset=d=>{if(d===gd)return;if(gd>=0)setHeld(gd,false);gd=d;if(d>=0&&TW&&!TW.D.on&&!TW.busy)setHeld(d,true);};
 const stage=t.st;stage.style.touchAction='none';
 const hitFurn=ev=>{const r=cv.getBoundingClientRect();if(!r.width||!r.height)return null;const wx=(ev.clientX-r.left)/r.width*TW.vw+TW.cx,wy=(ev.clientY-r.top)/r.height*TW.vh+TW.cy;return[Math.floor(wx/T),Math.floor(wy/T)];};
 stage.addEventListener('pointerdown',ev=>{if(ev.target.closest&&ev.target.closest('.tHud,.tDock,.tCtx,#townMoveBar,#townPauseOv,#townPauseCd'))return;if(ev.target.closest&&ev.target.closest('.gf-box')){townAdvance();return;}
  if(TW.scene==='arcade'&&!TW.busy&&TW.gm&&TW.gm.st==='run'&&!TW.gm.spec&&!townArcIsPaused()&&(TW.gm.kind==='beat'||TW.gm.kind==='whack'||TW.gm.kind==='snake')){
   if(TW.gm.kind==='beat'){const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*TW.vw,y=(ev.clientY-r.top)/r.height*TW.vh,L=townBeatLayout();if(y>=L.top-12){const lane=Math.max(0,Math.min(3,Math.floor((x-L.x0)/L.lw)));arcPtrs.set(ev.pointerId,{kind:'beat',lane});townBeatHit(TW.gm,lane);try{stage.setPointerCapture(ev.pointerId);}catch(e){}}return;}
   if(TW.gm.kind==='snake'){const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*TW.vw,y=(ev.clientY-r.top)/r.height*TW.vh,Q=townSnakeGeo(),B=Q.boostBtn;if(B&&x>=B.x-4&&x<=B.x+B.w+4&&y>=B.y-4&&y<=B.y+B.h+4){arcPtrs.set(ev.pointerId,{kind:'snakeBoost'});townSnakeBoost(TW.gm,1);try{stage.setPointerCapture(ev.pointerId);}catch(e){}return;}}
   else{townGmPointer(ev,0);return;}}
  if(TW.scene==='arcade'&&!TW.busy&&TW.gm&&TW.gm.kind==='duel'&&TW.gm._du&&TW.gm.st==='run'&&!townArcIsPaused()){const r=cv.getBoundingClientRect();if(ARCDUEL.down(TW.gm,(ev.clientX-r.left)/r.width*TW.vw,(ev.clientY-r.top)/r.height*TW.vh,ev.pointerId)){arcPtrs.set(ev.pointerId,{kind:'duel'});try{stage.setPointerCapture(ev.pointerId);}catch(e){}}return;}
  if(gid!==null){if(TW.scene==='arcade'&&TW.gm&&TW.gm.st==='run'){const k=TW.gm.kind;if(k==='jump'||k==='calc'||k==='mem')townGmPointer(ev,0);else if(k==='race'||k==='snake')townGmPointer(ev,3);}return;} // 두 손가락으로 번갈아 눌러도 다 받아요 (3=단추만: 첫 손가락의 밀기는 그대로)
  if(TW.scene==='home'&&TW.moveMode){const c=hitFurn(ev);if(c){const ip=townIncPos(),idx=homeIndexAt(c[0],c[1]);gid=ev.pointerId;mode='furn';try{stage.setPointerCapture(gid);}catch(e){}if(c[0]===ip[0]&&c[1]===ip[1]){TW.selFurn=-1;TW.selInc=1;TW.drag={inc:1,sx:ev.clientX,sy:ev.clientY,moved:false};}else if(idx>=0){TW.selInc=0;TW.selFurn=idx;TW.drag={idx,sx:ev.clientX,sy:ev.clientY,moved:false};}else{TW.selFurn=-1;TW.selInc=0;TW.drag=null;}townMoveBarUi();return;}}
  if(TW.scene==='arcade'&&!TW.busy&&townArcIsPaused())return;
  gid=ev.pointerId;sx0=ox=ev.clientX;sy0=oy=ev.clientY;mode='';gax='';if(TW.scene==='arcade'&&!TW.busy){mode='game';if(TW.gm)townGmPointer(ev,0);else townGameAction();}try{stage.setPointerCapture(ev.pointerId);}catch(e){}});
 stage.addEventListener('pointermove',ev=>{{const a=arcPtrs.get(ev.pointerId);if(a&&a.kind==='duel'){if(TW&&TW.gm&&TW.gm._du){const r=cv.getBoundingClientRect();ARCDUEL.move(TW.gm,(ev.clientX-r.left)/r.width*TW.vw,(ev.clientY-r.top)/r.height*TW.vh,ev.pointerId);}return;}}if(ev.pointerId!==gid){const g=TW&&TW.gm;if(gid===null&&g&&TW.scene==='arcade'&&!TW.busy&&g.st==='run'&&!g.spec&&(ev.pointerType!=='mouse'||Math.abs(ev.movementX)>1)){if(g.kind==='catch')townGmPointer(ev,1);else if(g.kind==='merge'&&ev.pointerType==='mouse')townGmPointer(ev,4);}return;}ev.preventDefault(); // 마우스는 누르지 않고 움직이기만 해도 바구니와 조준이 따라오고, 볼 받기는 남은 손가락이 이어받아요
  if(mode==='furn'){if(!TW.drag)return;if(!TW.drag.moved&&Math.hypot(ev.clientX-TW.drag.sx,ev.clientY-TW.drag.sy)>7)TW.drag.moved=true;const c=hitFurn(ev);if(TW.drag.inc){if(c&&TW.drag.moved){const ip=townIncPos();if(townIncCanPlace(c[0],c[1])&&(ip[0]!==c[0]||ip[1]!==c[1]))townMeta().home.inc=[c[0],c[1]];}return;}if(c&&TW.drag.moved){const fur=townMeta().home.fur,f=fur[TW.drag.idx];if(f&&townMoveCanPlace(TW.drag.idx,c[0],c[1])&&(f[1]!==c[0]||f[2]!==c[1])){f[1]=c[0];f[2]=c[1];}}return;}
  if(mode==='game'){if(TW.gm)townGmPointer(ev,1);return;}const dx=ev.clientX-ox,dy=ev.clientY-oy,ax=Math.abs(dx),ay=Math.abs(dy);
  if(mode===''){if(Math.hypot(ev.clientX-sx0,ev.clientY-sy0)<12)return;mode='drag';}
  if(Math.hypot(dx,dy)<10){gax='';gset(-1);return;}
  if(gax==='x'&&ay>ax*1.3)gax='y';else if(gax==='y'&&ax>ay*1.3)gax='x';else if(!gax)gax=ax>=ay?'x':'y';
  gset(gax==='x'?(dx<0?2:3):(dy<0?1:0));
  const L=46,len=Math.hypot(dx,dy);if(len>L){const kk=L/len;ox=ev.clientX-dx*kk;oy=ev.clientY-dy*kk;}});
 const gend=ev=>{if(arcPtrs.has(ev.pointerId)){const info=arcPtrs.get(ev.pointerId);arcPtrs.delete(ev.pointerId);if(info.kind==='duel'){if(TW&&TW.gm&&TW.gm._du)ARCDUEL.up(TW.gm,ev.pointerId);}else if(info.kind==='beat'&&TW&&TW.gm&&TW.gm.kind==='beat'){let still=false;arcPtrs.forEach(v=>{if(v.kind==='beat'&&v.lane===info.lane)still=true;});if(!still)townBeatRelease(TW.gm,info.lane);}else if(info.kind==='snakeBoost'&&TW&&TW.gm&&TW.gm.kind==='snake'){let still=false;arcPtrs.forEach(v=>{if(v.kind==='snakeBoost')still=true;});if(!still)townSnakeBoost(TW.gm,0);}return;}if(gid===null||ev.pointerId!==gid)return;const was=mode;gid=null;gset(-1);gax='';mode='';if(was==='furn'){if(TW&&TW.drag){if(TW.drag.inc){if(!TW.drag.moved&&ev.type==='pointerup'){TW.drag=null;townGardenMenu();return;}else if(TW.drag.moved){try{autoSave();sfx('tap');toast('🥚 부화기를 옮겼어요');}catch(e){}}}else if(!TW.drag.moved&&ev.type==='pointerup'){townFurnFlip(TW.drag.idx);townMoveBarUi();}else if(TW.drag.moved){try{autoSave();sfx('tap');}catch(e){}}TW.drag=null;}return;}if(was==='game'&&TW&&TW.gm){if(ev.type==='pointerup'&&!townArcIsPaused()&&(TW.gm.kind==='race'||TW.gm.kind==='claw'||TW.gm.kind==='merge'||TW.gm.kind==='pang'||TW.gm.kind==='snake'))townGmPointer(ev,2);if(!townArcIsPaused())townJumpRelease(TW.gm);if(TW.gm.kind==='fish')townFishRelease(TW.gm);if(TW.gm.kind==='snake'){TW.gm._sw=null;let still=false;arcPtrs.forEach(v=>{if(v.kind==='snakeBoost')still=true;});if(!still)townSnakeBoost(TW.gm,0);}if(TW.gm.kind==='beat')townBeatReleaseAll(TW.gm);}if(was===''&&ev.type==='pointerup')townAction(true);};
 stage.addEventListener('pointerup',gend);stage.addEventListener('pointercancel',gend);stage.addEventListener('lostpointercapture',gend);
 stage.addEventListener('contextmenu',ev=>{if(TW&&TW.scene==='arcade')ev.preventDefault();}); // 길게 누르는 게임(낚시·점프·리듬)에서 '이미지 저장' 메뉴가 뜨지 않게
 // 상단·독·보조 메뉴 버튼
 const on=(sel,fn)=>{const el=w.querySelector(sel);if(el)el.onclick=fn;};
 function townModeMenu(){
  const cur=S.meta.questionMode||'math';
  const items=[['math','➗','수학 모드','학년·학기 수학 문제 · 단원 선택'],['english','🔡','영어 모드','단어·문법·해석·독해 · 난이도'],['korean','📕','국어 모드','맞춤법·낱말·속담·수준 선택'],['mix','🔀','종합 모드','수학·영어·국어 섞어서 · 과목 선택']];
  const btns=items.map(v=>`<button type=button class="btn ${cur===v[0]?'green sel':'ghost'} tCardBtn" data-a="m_${v[0]}"><span class=tCardIc>${v[1]}</span><span class=tCardTx><b>${v[2]}</b><small>${v[3]}</small></span>${cur===v[0]?'<span class=tCardTag>선택됨</span>':''}</button>`).join('');
  M(`<h2>📚 학습 모드 선택</h2><p class=mut style="text-align:center;font-size:13px;margin:0 0 8px">과목을 고르면 단원·영역·수준도 함께 바꿀 수 있어요.</p><div style="display:grid;gap:7px">${btns}</div><div class="mbtns"><button class="btn ghost" data-a="x">닫기</button></div>`,{
   m_math:()=>{closeM();if(typeof chooseMathMode==='function')chooseMathMode(true);else{S.meta.questionMode='math';try{autoSave();}catch(e){}}},
   m_english:()=>{closeM();if(typeof chooseEnglishMode==='function')chooseEnglishMode(true,'english');else{S.meta.questionMode='english';try{autoSave();}catch(e){}}},
   m_korean:()=>{closeM();S.meta.questionMode='korean';try{autoSave();}catch(e){}if(typeof chooseKoreanMode==='function')chooseKoreanMode(true);},
   m_mix:()=>{closeM();if(typeof chooseMixSubjects==='function')chooseMixSubjects(true);else{S.meta.questionMode='mix';try{autoSave();}catch(e){}}},
   x:()=>closeM(),_close:()=>closeM()
  });
 }
 function townStudyMenu(){
  if(!TW||TW.D.on)return;TW.held.length=0;
  const _qm=S.meta.questionMode||'math',_qmI={math:'➗',english:'🔡',mix:'🔀',korean:'📕'}[_qm]||'📚',_qmN={math:'수학 모드',english:'영어 모드',mix:'종합 모드',korean:'국어 모드'}[_qm]||'수학 모드';
  const _td=(typeof today==='function')?today():'',_dr=(_td&&S.meta.days&&S.meta.days[_td])||{};
  const _tn=_dr.n|0;
  let cal={n:0,streak:0},calR=false,wkR=false,trDone=true,trN=8,due=0,open=0,w=null;
  try{cal=townCalState();}catch(e){}
  try{calR=townCalReady();}catch(e){}
  try{wkR=townWeeklyReady();}catch(e){}
  try{trDone=trainDone(S.meta);trN=trainN(S.meta);}catch(e){}
  try{due=townDueList().length;}catch(e){}
  try{open=wbList(S.meta).filter(e=>!e.d&&wbKindOf(e)==='math').length;}catch(e){}
  try{if(townRecOk())w=townWeak();}catch(e){}
  const revOn=!!(S.rev&&S.rev.active);
  const acts={
   _close:()=>closeM(),x:()=>closeM(),
   mode:()=>{closeM();townModeMenu();},
   train:()=>{closeM();try{townLearnMark();}catch(e){}if(typeof startTraining==='function')townLeave(()=>{ac&&ac();startTraining();});},
   rev_go:()=>{closeM();if(typeof startTraining==='function')townLeave(()=>{ac&&ac();startTraining({endless:true,rev:true});});},
   rev:()=>{closeM();if(typeof window.showReviewJoin==='function')window.showReviewJoin();else toast('복습 기능을 불러오지 못했어요');},
   warmup:()=>{closeM();townLeave(()=>{ac&&ac();if(typeof window.startWarmup==='function')window.startWarmup();});},
   daily:()=>{closeM();townDailyPop(true);},
   wrong:()=>{closeM();if(due>0||open>0)townWrongGo();else toast('다시 풀 틀린 문제가 아직 없어요');},
   rec:()=>{closeM();townRecGo();},
   cal:()=>{closeM();townCalendar();},
   grow:()=>{closeM();townLeave(()=>{ac&&ac();NAV.grow();});},
   map:()=>{closeM();townLeave(()=>{ac&&ac();NAV.map();});}
  };
  const headHtml=`<div class=tProfCard><div class=tProfImg style="font-size:24px">${_qmI}</div><div class=tProfInfo><b>${_qmN}</b><small>오늘 ${_tn}문제 풀이 · 연속 ${cal.streak|0}일 출석</small></div><div class=tProfBtns><button type=button class="btn ghost sm" data-a=mode>과목 변경</button></div></div>`;
  const revHero=revOn?`<button type=button class="btn gold wmBtn wmTrain" style="width:100%;margin-bottom:8px" data-a=rev_go><span class=wmIc>🔒</span><span class=wmTx><b>선생님 복습 진행 중 — 바로 문제 풀기</b><small>선생님이 정한 범위 문제를 풀어요 (${S.rev.solved||0}문제 풀이)</small></span></button>`:'';
  const trainHero=`<button type=button class="btn green wmBtn wmTrain" style="width:100%;margin-bottom:7px" data-a=train><span class=wmIc>🔥</span><span class=wmTx><b>오늘의 훈련${trDone?'':' <em class=wmNew>오늘!</em>'}</b><small>${trDone?'오늘 훈련 완료! 한 번 더 풀 수 있어요':'문제 '+trN+'개 · 카드팩 1개 받기'}</small></span></button>`;
  const qCards=[
   `<button type=button class="btn ${revOn?'gold':'blue'} tCardBtn" data-a=rev><span class=tCardIc>📚</span><span class=tCardTx><b>선생님 복습하기</b><small>${revOn?'복습 상태 보기 · 문제 풀기':'선생님 방 번호 4자리 입력'}</small></span>${revOn?'<span class=tCardTag>진행 중</span>':''}</button>`
  ];
  if(typeof window.startWarmup==='function')qCards.push(`<button type=button class="btn ghost tCardBtn" data-a=warmup><span class=tCardIc>⚡</span><span class=tCardTx><b>60초 몸풀기</b><small>1분 동안 빠르게 감 잡기</small></span></button>`);
  qCards.push(`<button type=button class="btn ghost tCardBtn" data-a=daily><span class=tCardIc>📋</span><span class=tCardTx><b>오늘 할 일 · 목표</b><small>${wkR?'받을 주간 보상이 있어요!':'오늘 훈련·주간 목표 한눈에'}</small></span>${wkR?'<span class=tCardTag>보상</span>':(!trDone?'<span class=tCardTag>할 일</span>':'')}</button>`);
  qCards.push(`<button type=button class="btn ghost tCardBtn" data-a=wrong><span class=tCardIc>📝</span><span class=tCardTx><b>틀린 문제 복습</b><small>${due>0?due+'개 복습 대기':(open>0?open+'개 연습 가능':'쌓인 오답 없음')}</small></span>${due>0?`<span class=tCardTag>${due}개</span>`:''}</button>`);
  const sCards=[];
  if(townRecOk())sCards.push(`<button type=button class="btn ghost tCardBtn" data-a=rec><span class=tCardIc>🎯</span><span class=tCardTx><b>추천 단원 집중</b><small>${esc(w?w.nm:'오늘의 훈련부터 해 봐요')}</small></span></button>`);
  sCards.push(`<button type=button class="btn ghost tCardBtn" data-a=cal><span class=tCardIc>📅</span><span class=tCardTx><b>출석 도장판</b><small>이번 주 ${cal.n|0}/7 · 연속 ${cal.streak|0}일</small></span>${calR?'<span class=tCardTag>보상</span>':''}</button>`);
  if(typeof NAV!=='undefined'){
   if(typeof NAV.grow==='function')sCards.push(`<button type=button class="btn ghost tCardBtn" data-a=grow><span class=tCardIc>📊</span><span class=tCardTx><b>나의 학습 기록</b><small>일별 풀이 · 정답률 보기</small></span></button>`);
   if(typeof NAV.map==='function')sCards.push(`<button type=button class="btn ghost tCardBtn" data-a=map><span class=tCardIc>🗺️</span><span class=tCardTx><b>학습 지도</b><small>단원별 내 실력 보기</small></span></button>`);
  }
  M(`<h2>📖 공부 · 복습</h2><div style="max-height:64vh;overflow-y:auto;padding:2px">${headHtml}${revHero}<div class=tSecH>🔥 바로 공부하기</div>${trainHero}<div class=tCardGrid>${qCards.join('')}</div><div class=tSecH>📊 내 실력 · 기록</div><div class=tCardGrid>${sCards.join('')}</div></div><div class="mbtns"><button class="btn gold" data-a=x>마을로 돌아가기</button></div>`,acts,{wide:true});
 }
 function townMyMenu(){
  if(!TW||TW.D.on)return;TW.held.length=0;
  const m=S.meta||{};
  let pid=25,lv=1,tLv=1;
  try{pid=partnerId();}catch(e){}
  try{if(typeof lvOf==='function')lv=lvOf(m.xp||0).lv;}catch(e){}
  try{tLv=townLevel();}catch(e){}
  const pImg=(typeof monImg==='function')?monImg(pid):'👤';
  const bal=townMeta().coin.bal|0;
  const dexStr=(typeof ownCount==='function'&&typeof MON_IDS!=='undefined')?`${ownCount()}/${MON_IDS.length}`:'-';
  const _qmN={math:'수학',english:'영어',mix:'종합',korean:'국어'}[m.questionMode||'math']||'수학';
  let attR=false,attSub='매달 출석 보상 확인';
  try{attR=typeof attCanClaim==='function'&&attCanClaim(m);if(typeof attHubText==='function')attSub=attHubText(m);}catch(e){}
  const clOn=typeof CL!=='undefined'&&!!CL.user;
  const acts={
   _close:()=>closeM(),x:()=>closeM(),
   skin:()=>{closeM();if(typeof window.pskOpen==='function')window.pskOpen();else toast('스킨 기능을 불러오지 못했어요');},
   skill:()=>{closeM();townLeave(()=>{ac&&ac();if(typeof renderTrainerSkills==='function')renderTrainerSkills();});},
   mode:()=>{closeM();townModeMenu();},
   season:()=>{closeM();townLeave(()=>{ac&&ac();NAV.season();});},
   card:()=>{closeM();townLeave(()=>{ac&&ac();NAV.card();});},
   ach:()=>{closeM();townLeave(()=>{ac&&ac();NAV.ach();});},
   info:()=>{closeM();townInfo();},
   save:()=>{closeM();try{showSaveBox();}catch(e){}}
  };
  const g1=[
   `<button type=button class="btn ghost tCardBtn" data-a=skin><span class=tCardIc>✨</span><span class=tCardTx><b>스킨 변경</b><small>캐릭터 모습 바꾸기</small></span></button>`,
   `<button type=button class="btn ghost tCardBtn" data-a=skill><span class=tCardIc>🛡️</span><span class=tCardTx><b>트레이너 스킬</b><small>전투·학습 스킬 관리</small></span></button>`,
   `<button type=button class="btn ghost tCardBtn" data-a=mode><span class=tCardIc>📚</span><span class=tCardTx><b>과목 변경</b><small>지금: ${_qmN} 모드</small></span></button>`
  ];
  if(typeof NAV!=='undefined'&&typeof NAV.season==='function')g1.push(`<button type=button class="btn ${attR?'gold':'ghost'} tCardBtn" data-a=season><span class=tCardIc>📅</span><span class=tCardTx><b>월간 출석체크</b><small>${esc(attSub)}</small></span>${attR?'<span class=tCardTag>받기!</span>':''}</button>`);
  const g2=[];
  if(typeof NAV!=='undefined'){
   if(typeof NAV.card==='function')g2.push(`<button type=button class="btn ghost tCardBtn" data-a=card><span class=tCardIc>🪪</span><span class=tCardTx><b>트레이너 카드</b><small>내 기록·메달 보기</small></span></button>`);
   if(typeof NAV.ach==='function')g2.push(`<button type=button class="btn ghost tCardBtn" data-a=ach><span class=tCardIc>🏅</span><span class=tCardTx><b>업적 메달</b><small>내가 모은 메달 보기</small></span></button>`);
  }
  g2.push(`<button type=button class="btn ghost tCardBtn" data-a=info><span class=tCardIc>🏘️</span><span class=tCardTx><b>마을 정보</b><small>마을 Lv.${tLv} · 마을 업적 보기</small></span></button>`);
  g2.push(`<button type=button class="btn ghost tCardBtn" data-a=save><span class=tCardIc>☁️</span><span class=tCardTx><b>저장 · 불러오기</b><small>${clOn?'클라우드 연결됨':'코드 · 클라우드 백업'}</small></span>${clOn?'<span class=tCardTag>로그인</span>':''}</button>`);
  const profHtml=`<div class=tProfCard><div class=tProfImg>${pImg}</div><div class=tProfInfo><b>${esc(m.name||'트레이너')}</b><small>Lv.${lv} · 마을 Lv.${tLv} · 🪙 ${bal} · 도감 ${dexStr}</small></div><div class=tProfBtns><button type=button class="btn ghost sm" data-a=skin>스킨</button></div></div>`;
  M(`<h2>👤 내 정보</h2><div style="max-height:64vh;overflow-y:auto;padding:2px">${profHtml}<div class=tSecH>🛡️ 트레이너 · 학습</div><div class=tCardGrid>${g1.join('')}</div><div class=tSecH>🏅 기록 · 저장</div><div class=tCardGrid>${g2.join('')}</div></div><div class="mbtns"><button class="btn gold" data-a=x>마을로 돌아가기</button></div>`,acts,{wide:true});
 }
 function townUtilMenu(){
  if(!TW||TW.D.on)return;TW.held.length=0;
  const tm=townMeta(),lowfx=!!(S.meta&&S.meta.settings&&S.meta.settings.lowfx),fxOn=!!tm.fx&&!lowfx;
  const isKp=typeof GF_KEYPAD!=='undefined'&&!!GF_KEYPAD,flOn=tm.follow!==0;
  const clOn=typeof CL!=='undefined'&&!!CL.user;
  const isFs=document.documentElement.classList.contains('isfs')||!!document.fullscreenElement;
  let fxIc='🌸';try{const k=SK&&SK.particles&&SK.particles.kind;fxIc=k==='snow'?'❄️':k==='leaf'?'🍂':'🌸';}catch(e){}
  const acts={
   _close:()=>closeM(),x:()=>closeM(),
   pad:()=>{closeM();try{if(typeof gfPadToggle==='function')gfPadToggle();toast(typeof GF_KEYPAD!=='undefined'&&GF_KEYPAD?'⌨️ 십자 키패드로 바꿨어요':'🕹️ 조이스틱으로 바꿨어요');}catch(e){}townUtilMenu();},
   fx:()=>{if(lowfx){toast('설정에서 저사양 모드가 켜져 있어 기후 효과가 꺼져 있어요');return;}tm.fx=tm.fx?0:1;townParticles();townFxUi();try{autoSave();}catch(e){}closeM();toast(tm.fx?'기후 효과를 켰어요':'기후 효과를 껐어요 (가벼운 화면)');townUtilMenu();},
   fl:()=>{tm.follow=(tm.follow===0)?1:0;try{autoSave();}catch(e){}townFollowSync(true);try{sfx('tap');toast(tm.follow!==0?'🐾 파트너가 뒤를 따라다녀요!':'🐾 파트너 따라다니기를 껐어요');}catch(e){}try{if(typeof t2Tick==='function')t2Tick(performance.now()+999);}catch(e){}closeM();townUtilMenu();},
   fs:()=>{closeM();try{goFull();}catch(e){}},
   save:()=>{closeM();try{showSaveBox();}catch(e){}},
   set:()=>{closeM();try{showSettings();}catch(e){}},
   rel:()=>{closeM();townReloadAssets();},
   help:()=>{closeM();townHelp();},
   hub:async()=>{closeM();const ok=await confirmBox('기존 로비로 갈까요?<br><span class=mut style="font-size:14px">기존 로비 맨 위 「마을 모드」로 언제든 다시 들어올 수 있어요.</span>','기존 로비로','마을에 있기');if(ok)townSetMode('hub');}
  };
  const q1=[
   `<button type=button class="btn ghost tCardBtn" data-a=pad><span class=tCardIc>${isKp?'⌨️':'🕹️'}</span><span class=tCardTx><b>조작 방식</b><small>누르면 ${isKp?'조이스틱':'키패드'}으로 변경</small></span><span class=tCardTag>${isKp?'키패드':'조이스틱'}</span></button>`,
   `<button type=button class="btn ${fxOn?'green sel':'ghost'} tCardBtn" data-a=fx><span class=tCardIc>${fxIc}</span><span class=tCardTx><b>기후 효과</b><small>${lowfx?'저사양 모드 꺼야 켜짐':'꽃가루·눈·낙엽 표시'}</small></span><span class=tCardTag>${fxOn?'켜짐':(lowfx?'저사양':'꺼짐')}</span></button>`,
   `<button type=button class="btn ${flOn?'green sel':'ghost'} tCardBtn" data-a=fl><span class=tCardIc>🐾</span><span class=tCardTx><b>파트너 동행</b><small>내 뒤를 따라다니기</small></span><span class=tCardTag>${flOn?'켜짐':'꺼짐'}</span></button>`,
   `<button type=button class="btn ghost tCardBtn" data-a=fs><span class=tCardIc>⛶</span><span class=tCardTx><b>전체 화면</b><small>넓은 화면으로 보기</small></span><span class=tCardTag>${isFs?'해제':'전체'}</span></button>`
  ];
  const q2=[
   `<button type=button class="btn ghost tCardBtn" data-a=save><span class=tCardIc>☁️</span><span class=tCardTx><b>클라우드 저장</b><small>${clOn?'로그인됨 · 저장 관리':'로그인 · 저장 코드 백업'}</small></span>${clOn?'<span class=tCardTag>로그인</span>':''}</button>`,
   `<button type=button class="btn ghost tCardBtn" data-a=set><span class=tCardIc>⚙️</span><span class=tCardTx><b>게임 전체 설정</b><small>소리 · 화면 · 선생님 메뉴</small></span></button>`,
   `<button type=button class="btn ghost tCardBtn" data-a=rel><span class=tCardIc>🔄</span><span class=tCardTx><b>그림 새로고침</b><small>안 보이는 건물 다시 읽기</small></span></button>`,
   `<button type=button class="btn ghost tCardBtn" data-a=help><span class=tCardIc>❓</span><span class=tCardTx><b>마을 안내</b><small>건물 · 조작 한눈에 보기</small></span></button>`
  ];
  M(`<h2>⚙️ 마을 도구 · 설정</h2><div style="max-height:64vh;overflow-y:auto;padding:2px"><div class=tSecH>⚡ 빠른 설정</div><div class=tCardGrid>${q1.join('')}</div><div class=tSecH>🛠️ 관리 · 안내</div><div class=tCardGrid>${q2.join('')}</div></div><div class="mbtns"><button class="btn ghost" data-a=hub>🔁 기존 로비로</button><button class="btn ghost" data-a=x>닫기</button></div>`,acts,{wide:true});
 }
 on('#townLocB',()=>{if(TW.busy||TW.D.on||TW.arc)return;townSnd('talk');townWorldMap();});
 on('#townCoin',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');townInfo();});
 on('#townRevB',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');if(typeof window.showReviewJoin==='function')window.showReviewJoin();else toast('복습 기능을 불러오지 못했어요');});
 on('#townHubB',async()=>{if(TW.busy||TW.D.on)return;townSnd('talk');
  const ok=await confirmBox('기존 로비로 갈까요?<br><span class=mut style="font-size:14px">기존 로비 맨 위 「마을 모드」로 언제든 다시 들어올 수 있어요.</span>','기존 로비로','마을에 있기');
  if(ok)townSetMode('hub');});
 on('#townFullB',()=>{if(TW.busy)return;townSnd('talk');try{goFull();}catch(e){}});
 on('#townMenuB',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');townUtilMenu();});
 on('#townStudy',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');townStudyMenu();});
 on('#townDex',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');townBuildMenu('center');});
 on('#townCenter',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');townWorldMap();});
 on('#townBag',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');townBagMenu();});
 on('#townSkill',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');townMyMenu();});
 on('#townFriend',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');t2Panel(true);});
 on('#townFurn',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');townFurnMenu();});
 on('#townSayB',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');t2SayMenu();});
 on('#townWait',()=>{if(TW.busy||TW.D.on)return;townSnd('talk');t2WaitClick();});
 on('#townPause',()=>{if(!TW||TW.busy)return;if(TW._arcUserPause)townArcResume();else if(townArcCanPause()||TW._arcResCd>0)townArcPause(true);});
 on('#townPauseResume',()=>{if(!TW||TW.busy)return;townArcResume();});
 on('#townPauseExit',()=>{if(!TW||TW.busy)return;townSnd('talk');townGameExit(true);});
 on('#townExit',()=>{if(TW.busy)return;townSnd('talk');if(TW.scene==='hall')townHallExit();else townGameExit();});
 try{townRevSync();townPackBadge();}catch(e){}
 {const iv=setInterval(()=>{if(!TW||TW!==t||!w.isConnected){clearInterval(iv);return;}try{townRevSync();townPackBadge();}catch(e){}},2000);}
 try{t.ro=new ResizeObserver(()=>townFit());t.ro.observe(t.st);}catch(e){window.addEventListener('resize',townFit);}
}

// ===== 마을 모드: 대사창 (체육관 · 끝없는 모험 필드와 같은 상자) =====
function townSay(pages,cb){const D=TW.D;D.on=true;D.pages=pages.slice();D.pi=0;D.cb=cb||null;townPage();townSnd('talk');TW.held.length=0;}
function townPage(){const D=TW.D;D.full=D.pages[D.pi]||'';D.shown=0;D.state='type';TW.bx.style.display='block';TW.mo.style.visibility='hidden';TW.tx.textContent='';try{gfSizeBox(TW.bx,TW.tx,D.full);}catch(e){}}
function townAdvance(cancel){const D=TW.D;if(!D.on)return;
 if(D.state==='type'){D.shown=D.full.length;TW.tx.textContent=D.full;D.state='wait';TW.mo.style.visibility='visible';if(!cancel)return;}
 if(cancel&&D.pi<D.pages.length-1){D.pi=D.pages.length-1;townPage();D.shown=D.full.length;TW.tx.textContent=D.full;D.state='wait';TW.mo.style.visibility='visible';return;}
 if(D.pi<D.pages.length-1){D.pi++;townPage();townSnd('talk');return;}
 D.on=false;D.state='';TW.bx.style.display='none';const cb=D.cb;D.cb=null;if(cb)try{cb();}catch(e){console.warn(e);}}
// 점프로 넘을 수 있는 낮은 타일: 울타리(4) · 덤불(7) · 벤치(10). 나무(2)·건물(5)·연못(8)·가로등(9)·12/13은 그대로 막혀요.
function townVaultable(x,y){if(x<0||y<0||x>=W||y>=H)return false;const t=MAP.tile[y*W+x];return t===4||t===7||t===10;}
// 점프로 넘을 수 있는 길막는 존재: 걷는 NPC(이웃·의뢰 NPC 포함) · 마당 포켓몬. 말 걸기와 구분하려고 '이동키를 누른 채' 점프할 때만 넘어가요.
function townVaultEnt(x,y){if(x<0||y<0||x>=W||y>=H)return false;if(townPetAt(x,y))return true;if(TW.vis&&TW.vis.some(q=>q.tx===x&&q.ty===y))return true;return ZID==='main'&&typeof NPC!=='undefined'&&NPC&&x===NPC.x&&y===NPC.y;}
function townHeroJump(){if(!TW||TW.busy||TW.D.on)return;const p=TW.p;if(p.moving||p.jh>0)return;
 if(TW.scene==='town'){const fx=p.x+DX[p.dir],fy=p.y+DY[p.dir],jx=p.x+DX[p.dir]*2,jy=p.y+DY[p.dir]*2;
  if(townVaultable(fx,fy)&&jx>=0&&jy>=0&&jx<W&&jy<H&&townWalkable(jx,jy)){p.moving=true;p.vault=1;p.jhop=0;p.jt=0;p.nx=jx;p.ny=jy;p.t=0;townSnd('jump');return;}}
 p.jhop=1;p.jt=0;p.jh=1;townSnd('jump');}
function townAction(allowJump){if(!TW||TW.busy)return;if(TW.scene==='arcade'){townGameAction();return;}if(TW.scene==='hall'){if(!townHallAction()&&allowJump)townHeroJump();return;}if(TW.D.on){townAdvance();return;}const p=TW.p;if(allowJump&&!p.moving&&TW.scene==='town'){const fx=p.x+DX[p.dir],fy=p.y+DY[p.dir];if(townVaultEnt(fx,fy)&&curDir()===p.dir){const jx=p.x+DX[p.dir]*2,jy=p.y+DY[p.dir]*2;if(jx>=0&&jy>=0&&jx<W&&jy<H&&townWalkable(jx,jy)){p.moving=true;p.vault=1;p.jhop=0;p.jt=0;p.nx=jx;p.ny=jy;p.t=0;townSnd('jump');return;}}}
 if(p.moving){if(allowJump&&!p.jh&&!p.vault)p.jhop=1;return;}
 const fx=p.x+DX[p.dir],fy=p.y+DY[p.dir];
 if((TW.scene==='home'||TW.scene==='fhome')&&townHomePetTalk(fx,fy))return;
 if(TW.scene==='fhome'){const _ip=townIncPos();if(fx===_ip[0]&&fy===_ip[1]){townFriendGardenMenu(t2VT());return;}const i=homeIndexAt(fx,fy);if(i>=0){const f=townCurFur()[i];townSay(['친구의 '+FURN[f[0]].n+' '+FURN[f[0]].ic]);return;}if(allowJump)townHeroJump();return;}
 if(TW.scene==='home'){const _ip=townIncPos();if(fx===_ip[0]&&fy===_ip[1]){townGardenMenu();return;}const i=homeIndexAt(fx,fy);if(i>=0){townFurnAct(i);return;}if(allowJump)townHeroJump();return;}
 if(fx>=0&&fy>=0&&fx<W&&fy<H){
  const pet=townPetAt(fx,fy);if(pet){townPetTalk(pet);return;}
  {const fp=t2FoePets().find(q=>Math.floor((q.x+8)/T)===fx&&Math.floor((q.y+8)/T)===fy);if(fp){const nm=(MON[fp.id]&&MON[fp.id].name)||'포켓몬';townSay(['친구의 '+nm+'이(가) 낯선 듯 빤히 쳐다봐요. 👀']);return;}}
  if(townInteract(fx,fy))return;
  if(ZID==='main'&&fx===RANK_STATUE[0]&&fy===RANK_STATUE[1]){townSnd('talk');townRankModal();return;}
  const si=ZID!=='main'?-1:SLOTS.findIndex(c=>c[0]===fx&&c[1]===fy);if(si>=0){if(TW.rankCache&&TW.rankCache.rows&&TW.rankCache.rows[si+1]){townSnd('talk');townRankModal();}else townPlazaMenu(si);return;}
  const sg=MAP.signs.find(s=>s.x===fx&&s.y===fy);if(sg){townSay(SAY[sg.k]);return;}
  const b=BUILD.find(b=>fx>=b.x&&fx<b.x+b.w&&fy>=b.y&&fy<b.y+b.h);
  if(b){const d=bDoor(b);if(fx!==d.x||fy!==d.y){townSay([b.n+'이에요. 문으로 들어가 봐요!']);return;}}}
 if(allowJump)townHeroJump();}

// ===== 마을 모드: 코인 · 상점 · 오늘의 NPC 의뢰 (디자인 가이드 v1 · 학습 기록은 읽기만 해요) =====
// 코인은 '오늘 맞힌 문제 수(S.meta.days[오늘].c)'로 마을을 열 때 계산해요 (정답 2개당 1코인, 하루 최대 30). 정답 처리 코드는 건드리지 않아요.
const NPC={x:19,y:14};                       // 오늘의 의뢰(일일 퀘스트) NPC가 서 있는 칸
const STALL={x:11,y:22,w:4};                 // 상점 가판대 (가로 2칸)
const WBOARD={x:14,y:13,w:2};                // 광장 우측 위 주간 게시판
const NPCS=[
 {n:'박사님',cl:'#f4f6fb',pn:'#5b6fa8',ha:'#c9ccd6',ac:'#4a5a8a',hi:['안녕! 오늘도 공부 열심히 하고 있구나.','나는 포켓몬 박사야. 의뢰가 있단다!']},
 {n:'요리사 마루',cl:'#ffffff',pn:'#3b4a6a',ha:'#7a4a2a',ac:'#e5534b',hi:['어서 와요! 맛있는 걸 만들려면 재료가 필요해요.','오늘의 의뢰를 확인해 볼래요?']},
 {n:'음유시인 리라',cl:'#7ac7e8',pn:'#6a5a9a',ha:'#e86a8a',ac:'#ff8fb3',hi:['마을에 노래를 전하러 왔어요. 🎵','도와주면 코인을 줄게요!']},
 {n:'마법사 루미',cl:'#7a5ad6',pn:'#3a2f6a',ha:'#e8e0ff',ac:'#ffd23f',hi:['후후, 오늘의 별자리가 말해 줘요.','작은 부탁이 하나 있어요. ✨']},
 {n:'탐험가 도리',cl:'#c89a5a',pn:'#5a6a4a',ha:'#6a4a2a',ac:'#e8c46a',hi:['모험을 떠나려면 준비가 필요해!','오늘의 의뢰, 해낼 수 있겠어?']}
];
const SHOP={
 fur:[{k:'sofa',n:'소파',ic:'🛋️',p:18},{k:'bigplant',n:'큰 화분',ic:'🌿',p:12}],
 theme:[],
 hskin:[{k:'hs_default',v:'default',n:'기본 방',ic:'🏠',p:0},{k:'hs_xmas',v:'xmas',n:'크리스마스 방',ic:'🎄',p:40},{k:'hs_sea',v:'sea',n:'바다 방',ic:'🌊',p:35},{k:'hs_japan',v:'japan',n:'일본 방',ic:'⛩️',p:40},{k:'hs_forest',v:'forest',n:'숲 방',ic:'🌲',p:35},{k:'hs_night',v:'night',n:'별밤 방',ic:'🌙',p:45},{k:'hs_mint',v:'mint',n:'민트 방',ic:'🌿',p:30}],
 ped:[{k:'p_stone',v:'stone',n:'돌 받침',ic:'🪨',p:0},{k:'p_gold',v:'gold',n:'황금 받침',ic:'🥇',p:40,lv:2},{k:'p_crystal',v:'crystal',n:'수정 받침',ic:'💎',p:50,lv:3},{k:'p_flower',v:'flower',n:'꽃 받침',ic:'🌸',p:30}],
 skin:[{k:'sk_auto',v:'',n:'계절 자동',ic:'🗓️',p:0},{k:'sk_normal',v:'normal',n:'푸른 마을',ic:'🌿',p:0},{k:'sk_spring',v:'spring',n:'벚꽃 마을',ic:'🌸',p:35,lv:2},{k:'sk_autumn',v:'autumn',n:'단풍 마을',ic:'🍁',p:35,lv:2},{k:'sk_snow',v:'snow',n:'눈 마을',ic:'⛄',p:35,lv:2}],
 bld:[{k:'b_fountain',n:'분수대',ic:'⛲',p:60,lv:2},{k:'b_mill',n:'풍차',ic:'🌬️',p:90,lv:3},{k:'b_gazebo',n:'정자',ic:'🏡',p:120,lv:4}]
};
const SHOPIDX={};Object.keys(SHOP).forEach(g=>SHOP[g].forEach(it=>{it.g=g;SHOPIDX[it.k]=it;}));
const WALLS={cream:{k:'w_cream',p:0},sky:{k:'w_sky',p:20},mint:{k:'w_mint',p:20},pink:{k:'w_pink',p:20},navy:{k:'w_navy',p:30}},FLOORS={oak:{k:'f_oak',p:0},dark:{k:'f_dark',p:20},tile:{k:'f_tile',p:25},green:{k:'f_green',p:25}},PEDS={};SHOP.ped.forEach(i=>PEDS[i.v]=i); // WALLS/FLOORS는 상점에서 빠졌지만 저장 검증·멀티 동기화용으로 유지 (2026-12-01)
const DECO=[ // 코인으로 사는 마을 건물 (2×2칸 자리). 사기 전에는 '건설 예정' 푯말만 서 있어요
 {k:'b_fountain',n:'분수대',x:11,y:8,sp:'fountain',say:['시원한 분수대예요! 물방울이 반짝반짝 ✨','포켓몬들이 여기서 물장난을 쳐요.']},
 {k:'b_mill',n:'풍차',x:11,y:5,sp:'mill',say:['풍차가 빙글빙글 돌아요. 🌬️','바람이 솔솔 불어서 기분이 좋아요!']},
 {k:'b_gazebo',n:'정자',x:20,y:14,sp:'gazebo',say:['아늑한 정자예요. 친구와 앉아 쉬기 좋아요.','구름 구경하기 딱 좋은 곳이에요. ☁️']}
];
function townHas(k){const t=townMeta(),it=SHOPIDX[k];if(!it)return false;return !!(t.tAll||!it.p||t.shop.own[k]);}
// ===== 손님 화면: 호스트 마을 상태 보기 (2026-12-07) =====
// 손님이 호스트 마을에 있을 때만 호스트의 계절·건물·광장을 보고, 그 외에는 자기 것을 봐요.
// 저장 구조는 안 바꿔요 — 호스트 상태는 town-hi/town-info로 받아 foe에 들고 있어요.
function townVisitFoe(){return (T2&&!T2.host&&T2.foe)?T2.foe:null;}
function townViewHas(k){const f=townVisitFoe();return f?(Array.isArray(f.bld)&&f.bld.indexOf(k)>=0):townHas(k);}
function townViewSkinKey(){const f=townVisitFoe();return (f&&f.skin)?f.skin:townSkinKey();}
function townViewPlaza(){const f=townVisitFoe();return (f&&f.plaza)?f.plaza:townMeta().plaza;}
function townVisitApply(){if(!TW)return;townApplySkin(townViewSkinKey());if(ZID==='main')townDecoSync();TW.objs=townObjs();try{townParticles();townFxUi();}catch(e){}}
function furnLockTxt(k){const f=FURN[k];if(f.price)return '🪙'+f.price+' 상점에서 살 수 있어요';return '도감 '+f.need+'마리';}

// ---- 코인 계산 (마을을 열 때 · NPC/상점과 말할 때) ----
function townDayHash(){const td=today();let h=7;for(let i=0;i<td.length;i++)h=(Math.imul(h,31)+td.charCodeAt(i))>>>0;return h;}
function townRewardPop(got){ // 공부하고 돌아왔을 때 보상이 한눈에 보이는 작은 카드
 const old=document.getElementById('townRw');if(old)old.remove();
 let n=0;try{n=((S.meta.days||{})[today()]||{}).c|0;}catch(e){}
 const d=document.createElement('div');d.id='townRw';d.innerHTML='<b>🪙 +'+got+'</b><span>'+(n?'오늘 '+n+'문제 맞혔어요! ':'')+'📅 도장도 찍혔어요</span>';
 (TW&&TW.w?TW.w:document.body).appendChild(d);
 const c=TW&&TW.w&&TW.w.querySelector('#townCoin');if(c){c.classList.add('tPulse');setTimeout(()=>c.classList.remove('tPulse'),2400);}
 setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),500);},2600);}
function townCoinSync(quiet){const t=townMeta(),c=t.coin,td=today(),days=S.meta.days||{};let got=0;
 const pay=(rec)=>{const cc=rec?Math.min(60,rec.c|0):0,nw=Math.max(0,Math.floor(cc/2)-c.paid);if(nw>0){c.bal+=nw;c.total+=nw;c.paid+=nw;got+=nw;}};
 if(c.d&&c.d!==td)pay(days[c.d]); // 어제까지 못 받은 코인도 받아요
 if(c.d!==td){c.d=td;c.paid=0;c.p0=t.arcade.plays;c.claim={d:td,a:0,b:0,c:0};}
 pay(days[td]);
 townAchCheck(quiet);
 if(got>0){try{autoSave();}catch(e){}if(!quiet){try{townRewardPop(got);sfx('ok');}catch(e){try{toast('🪙 +'+got+' 코인!');}catch(x){}}}}
 townCoinUi();return got;}
function townCoinUi(){try{const e=TW&&TW.w&&TW.w.querySelector('#townCoin');if(e){e.querySelector('b').textContent=townMeta().coin.bal;e.querySelector('small').textContent='Lv.'+townLevel();}}catch(e){}}
// ---- 오늘의 의뢰 ----
function townNpcIdx(){return townDayHash()%NPCQ;}
function townQuests(){const now=performance.now();if(TW&&TW.qc&&now-TW.qcT<400)return TW.qc;
 const t=townMeta(),td=today(),h=townDayHash(),dr=(S.meta.days||{})[td]||{n:0,c:0},cl=t.coin.claim.d===td?t.coin.claim:{a:0,b:0};
 const N=[6,8,10][(h>>3)%3],qa={id:'a',txt:'정답 '+N+'개 맞히기',cur:Math.min(N,dr.c|0),max:N,rw:6,done:(dr.c|0)>=N,got:!!cl.a},arc=((h>>5)%2)===1;let qb;
 if(arc){const pl=Math.max(0,t.arcade.plays-t.coin.p0);qb={id:'b',txt:'오락실에서 포켓몬 점프 1번 하기',cur:Math.min(1,pl),max:1,rw:4,done:pl>=1,got:!!cl.b};}
 else{const n=dr.n|0,c=dr.c|0,ok=n>=8&&c*100>=80*n;qb={id:'b',txt:'8문제 이상 풀고 정답률 80% 넘기기',cur:n<8?n:Math.min(8,Math.round(8*Math.min(1,(c/n)/.8))),max:8,rw:8,done:ok,got:!!cl.b,sub:n<8?n+'/8 문제':'정답률 '+Math.round(100*c/n)+'%'};}
 const q=[qa,qb];{const qc=townReviewQuest(cl);if(qc)q.push(qc);}if(TW){TW.qc=q;TW.qcT=now;}return q;}
function townQuestReady(){try{return townQuests().some(q=>q.done&&!q.got);}catch(e){return false;}}
function townNpcTalk(q){townCoinSync(true);townMeta().first.npc=1;townFirstCheck();const qn=q||(TW&&TW.vis&&TW.vis.find(o=>o.qnpc));if(qn&&TW&&TW.p){const dx=TW.p.x*T-qn.x,dy=TW.p.y*T-qn.y;qn.dir=Math.abs(dx)>=Math.abs(dy)?(dx>0?3:2):(dy>0?0:1);qn.mv=false;qn.tgt=null;qn.wait=Math.max(qn.wait||0,1500);TW._talkNpc=qn;}const P=NPCS[townNpcIdx()];townSay([P.n+': '+townNpcLine(P.n)],()=>townNpcMenu());}
function townNpcMenu(){const t=townMeta(),P=NPCS[townNpcIdx()];if(TW){TW.qc=null;}const qs=townQuests();
 const _done=()=>{closeM();if(TW&&TW.npcDir&&TW.npcDir!=='f'){TW.npcDir='f';TW.objs=townObjs();}};const acts={_close:_done,x:_done};
 const card=q=>{const pct=Math.round(100*q.cur/q.max),st=q.got?'<span class=tqDone>✔ 받았어요</span>':q.done?`<button class="btn gold" data-a=c${q.id} style="padding:6px 12px">🪙 ${q.rw} 받기</button>`:`<span class=mut style="font-size:13px">${q.sub||(q.cur+'/'+q.max)}</span>`;
  if(q.done&&!q.got)acts['c'+q.id]=()=>{const c=t.coin;if(c.claim.d!==today())return;if(c.claim[q.id])return;c.claim[q.id]=1;c.bal+=q.rw;c.total+=q.rw;c.qn=(c.qn|0)+1;try{autoSave();sfx('ok');toast('🪙 +'+q.rw+' 코인! 고마워요!');}catch(e){}if(TW)TW.qc=null;townCoinUi();closeM();townNpcMenu();};
  return `<div class=tqCard><div class=tqTop><b>${esc(q.txt)}</b><span class=tqRw>🪙 ${q.rw}</span></div><div class=tqBar><i style="width:${q.done?100:pct}%"></i></div><div class=tqBot>${st}</div></div>`;};
 M(`<h2>📜 ${esc(P.n)}의 일일 의뢰</h2><p class=mut style="text-align:center;font-size:13px;margin:2px 0 8px">일일 퀘스트는 하루마다 바뀌어요 (주간 목표는 광장 게시판!) · 내 코인 <b>🪙 ${t.coin.bal}</b></p>${qs.map(card).join('')}<div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}
// ---- 이번 주 목표 · 주간 퀘스트 (광장 게시판 · 기존 주간 목표/주간 퀘스트 팝업) ----
function townWeeklyReady(){try{const m=S.meta;if(!m)return false;
 const gReady=typeof wgSubsFor==='function'&&wgSubsFor(m).some(sub=>{
  const g=sub==='math'?wgEnsure(m):wgxEnsure(m,sub),keys=g&&g.doms||[];
  if(!keys.length||g.claimed)return false;
  return keys.every(k=>(sub==='math'?wgCount(m,k):nkCount(m,sub,k))>=WG_NEED);
 });
 const qReady=typeof wqEnsure==='function'&&typeof wqAllDone==='function'&&!wqEnsure(m).claimed&&wqAllDone(m);
 return !!(gReady||qReady);
}catch(e){return false;}}
function townWeeklyPending(){try{const m=S.meta;if(!m)return false;
 const gPend=typeof wgSubsFor==='function'&&wgSubsFor(m).some(sub=>{
  const g=sub==='math'?wgEnsure(m):wgxEnsure(m,sub);return g&&!g.claimed;
 });
 const qPend=typeof wqEnsure==='function'&&!wqEnsure(m).claimed;
 return !!(gPend||qPend);
}catch(e){return false;}}
function townWeeklyMenu(){if(!TW)return;TW.held.length=0;const m=S.meta;
 const acts={_close:()=>closeM(),x:()=>closeM()};
 let goalsHtml='',questsHtml='';
 try{if(typeof wgSubsFor==='function'&&typeof wgPanelOne==='function')goalsHtml=wgSubsFor(m).map(s=>wgPanelOne(m,s,true)).join('');}catch(e){}
 try{if(typeof wqPanel==='function')questsHtml=wqPanel(m);}catch(e){}
 M(`<h2>📋 이번 주 목표 · 주간 퀘스트</h2><div class=townWeeklyPop style="max-height:66vh;overflow-y:auto;text-align:left;padding:2px">${goalsHtml}${questsHtml||''}</div><div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,acts,{wide:true});
 const bx=document.getElementById('mbox');if(!bx)return;
 bx.querySelectorAll('.wgGo').forEach(b=>{b.onclick=()=>{sfx('tap');closeM();townLeave(()=>{if(typeof wgTrainSub==='function')wgTrainSub(b.dataset.sub,b.dataset.k);});};});
 bx.querySelectorAll('.wgClaim').forEach(b=>{b.onclick=e=>{e.stopPropagation();if(typeof wgClaimSub==='function')wgClaimSub(m,b.dataset.sub);closeM();townWeeklyMenu();};});
 bx.querySelectorAll('.wqClaim').forEach(b=>{b.onclick=e=>{e.stopPropagation();if(typeof wqClaim==='function')wqClaim(m);closeM();townWeeklyMenu();};});
 bx.querySelectorAll('.wqGo').forEach(b=>{b.onclick=e=>{e.stopPropagation();sfx('tap');closeM();townLeave(()=>{if(typeof wqGo==='function')wqGo(b.dataset.k);});};});}

// ---- 상점 ----
function townShop(tab){if(!TW||TW.D.on)return;{const f=townMeta().first;if(!f.shop){f.shop=1;townFirstUi();}}tab=tab||'fur';townCoinSync(true);const t=townMeta(),c=t.coin;TW.held.length=0;
 const acts={_close:()=>closeM(),x:()=>closeM()},tabs=[['fur','🪑 가구'],['theme','🧺 테마'],['hskin','🎨 집'],['ped','🗿 동상대'],['bld','🏛️ 건물'],['skin','🍂 계절']];
 tabs.forEach(([k])=>{acts['tab_'+k]=()=>{closeM();townShop(k);};});
 const cur=it=>WDEC[it.g]?t.home[it.g]===it.v:it.g==='wall'?t.home.wall===it.v:it.g==='floor'?t.home.floor===it.v:it.g==='ped'?t.plaza.ped===it.v:it.g==='skin'?t.skin===it.v:it.g==='hskin'?t.home.skin===it.v:false;
 const btn=it=>{const own=townHas(it.k),sel=!!WDEC[it.g]||it.g==='wall'||it.g==='floor'||it.g==='ped'||it.g==='skin'||it.g==='hskin',on=cur(it),lock=!own&&!townLvOk(it);
  let lab,cls='btn ghost';if(own){lab=sel?(on?'✔ 사용 중':'적용하기'):'✔ 보유';if(on)cls+=' tsOn';}else if(lock){lab='🔒 Lv.'+it.lv;cls+=' tsPoor';}else{lab='🪙 '+it.p;if(c.bal<it.p)cls+=' tsPoor';}
  acts['i_'+it.k]=()=>townShopTap(it,tab);
  return `<button class="${cls} tsItem" data-a="i_${it.k}"><span class=tsIc>${it.ic}</span><span class=tsNm>${esc(it.n)}</span><span class=tsPr>${lab}</span></button>`;};
 let body='';
 if(tab==='fur')body=`<p class=mut style="grid-column:1/-1;text-align:center;font-size:12.5px;margin:0">산 가구는 <b>내 집 → 가구</b>에서 놓을 수 있고, 광장 동상 자리에도 세울 수 있어요</p>`+SHOP.fur.map(btn).join('');
 else if(tab==='theme')body=`<p class=mut style="grid-column:1/-1;text-align:center;font-size:12.5px;margin:0">테마 소품이에요 · 산 가구는 <b>내 집 → 가구</b>에서 놓을 수 있어요</p>`+[['base','🪑 기본'],['night','🌙 별밤'],['xmas','🎄 크리스마스'],['sea','🌊 바다'],['japan','🎋 일본'],['forest','🌿 숲'],['mint','🌸 민트']].map(([g,lab])=>`<div class=tsH>${lab}</div>`+SHOP.theme.filter(it=>it.th===g).map(btn).join('')).join('');
 else if(tab==='hskin')body=`<p class=mut style="grid-column:1/-1;text-align:center;font-size:12.5px;margin:0">내 집 안 모습이 통째로 바뀌어요 · 산 스킨은 바로 적용돼요</p>`+SHOP.hskin.map(btn).join('');
 else if(tab==='ped')body=`<p class=mut style="grid-column:1/-1;text-align:center;font-size:12.5px;margin:0">광장 동상 6자리의 받침이 한꺼번에 바뀌어요</p>`+SHOP.ped.map(btn).join('');
 else if(tab==='skin')body=`<p class=mut style="grid-column:1/-1;text-align:center;font-size:12.5px;margin:0">마을 전체의 계절 모습이 바뀌어요</p>`+SHOP.skin.map(btn).join('');
 else body=`<p class=mut style="grid-column:1/-1;text-align:center;font-size:12.5px;margin:0">마을 지도의 <b>건설 예정</b> 푯말 자리에 짓고 있어요</p>`+SHOP.bld.map(btn).join('');
 M(`<h2>🛒 마을 상점</h2><div class=tsCoin>내 코인 <b>🪙 ${c.bal}</b></div><div class=tsTabs>${tabs.map(([k,n])=>`<button class="btn ghost${k===tab?' tsTabOn':''}" data-a="tab_${k}">${n}</button>`).join('')}</div><div class="townMenuGrid tsGrid">${body}</div><p class=mut style="text-align:center;font-size:12px;margin:4px 0 0">정답 2개마다 🪙1 (하루 최대 30) · 오늘의 의뢰로 더 벌 수 있어요</p><div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}
function townShopTap(it,tab){const t=townMeta(),c=t.coin;
 if(townVisitFoe()&&(it.g==='bld'||it.g==='skin'||it.g==='ped')){try{toast('👀 친구 마을에서는 구경만 할 수 있어요');sfx('no');}catch(e){}return;} // 손님은 호스트 마을 건물·계절·받침을 못 바꿔요
 if(townHas(it.k)){ // 이미 가진 것: 꾸밈은 적용
  if(WDEC[it.g])t.home[it.g]=it.v;else if(it.g==='wall')t.home.wall=it.v;else if(it.g==='floor')t.home.floor=it.v;else if(it.g==='ped')t.plaza.ped=it.v;else if(it.g==='skin'){t.skin=it.v;townReskin();}else if(it.g==='hskin')t.home.skin=it.v;else{try{toast('이미 가지고 있어요 ✔');}catch(e){}return;}
  try{autoSave();sfx('ok');toast('✨ 바꿨어요!');}catch(e){}closeM();townShop(tab);return;}
 if(!townLvOk(it)){try{toast('🔒 마을 레벨 '+it.lv+'이 되면 살 수 있어요');sfx('no');}catch(e){}return;}
 closeM();
 confirmBox(it.ic+' <b>'+esc(it.n)+'</b>'+(it.g==='bld'?'을(를)':'을(를)')+' 🪙'+it.p+'에 살까요?<br><small class=mut>내 코인 🪙'+c.bal+'</small>','사기','그만두기').then(ok=>{
  if(!ok||!TW){if(TW)townShop(tab);return;}
  if(c.bal<it.p){try{toast('코인이 모자라요 🪙');sfx('no');}catch(e){}townShop(tab);return;}
  c.bal-=it.p;t.shop.own[it.k]=1;
  if(WDEC[it.g])t.home[it.g]=it.v;else if(it.g==='wall')t.home.wall=it.v;else if(it.g==='floor')t.home.floor=it.v;else if(it.g==='ped')t.plaza.ped=it.v;else if(it.g==='skin'){t.skin=it.v;townReskin();}else if(it.g==='hskin')t.home.skin=it.v;
  try{autoSave();sfx('ok');toast(it.ic+' '+jo(it.n,'을를')+' 샀어요!');}catch(e){}
  if(it.g==='bld'){townDecoSync();TW.objs=townObjs();}
  townCoinUi();townShop(tab);});}
// ---- 마을 속 새 물건: NPC · 가판대 · 건물 ----
function townDecoSync(){if(!MAP||ZID!=='main')return;const S_=(x,y,v)=>{MAP.solid[y*W+x]=v;};
 DECO.forEach(d=>{const own=townViewHas(d.k);for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){const i=(d.y+yy)*W+d.x+xx;if(MAP.tile[i]===2||MAP.tile[i]===7)MAP.tile[i]=0;S_(d.x+xx,d.y+yy,own?1:0);}if(!own)S_(d.x,d.y+1,1);});
 for(let i=0;i<STALL.w;i++){S_(STALL.x+i,STALL.y,1);S_(STALL.x+i,STALL.y-1,1);}for(let i=0;i<WBOARD.w;i++)S_(WBOARD.x+i,WBOARD.y,1);}
function townExtraObjs(o){if(ZID!=='main')return;
 DECO.forEach(d=>{const own=townViewHas(d.k),dim=own?townDecoSpr(d.sp):null,im=dim||townBoardSpr(); // 산 건물 그림이 없으면(null) 표지판으로 보여줘요 — 그림이 없어서 그리기가 멈추면 안 돼요
  if(dim){const iw=im.lw||im.width,ih=im.lh||im.height,ox=(iw-32)>>1;const ob={img:im,x:d.x*T-ox,y:(d.y+2)*T-ih+3,base:(d.y+2)*T-1};o.push(ob);}
  else o.push({img:im,x:d.x*T,y:(d.y+1)*T-6,base:(d.y+2)*T-2});});
 {const sp=townStallSpr();o.push({img:sp,x:STALL.x*T,y:STALL.y*T-(sp.oy!=null?sp.oy:18),base:(STALL.y+1)*T-2});}
 {const wb=townWeeklyBoardSpr();o.push({img:wb,x:WBOARD.x*T,y:(WBOARD.y+1)*T-wb.lh+2,base:(WBOARD.y+1)*T-1});}}
function townInteract(fx,fy){if(ZID!=='main')return false;
 const _qn=TW&&TW.vis&&TW.vis.find(o=>o.qnpc);if(_qn?(Math.floor((_qn.x+8)/T)===fx&&Math.floor((_qn.y+8)/T)===fy):(fx===NPC.x&&fy===NPC.y)){townNpcTalk(_qn);return true;}
 if(fy===WBOARD.y&&fx>=WBOARD.x&&fx<WBOARD.x+WBOARD.w){townCoinSync(true);townWeeklyMenu();return true;}
 if(fy===STALL.y&&fx>=STALL.x&&fx<STALL.x+STALL.w){townCoinSync(true);townSay(['상점 주인: '+townNpcLine('상점 주인')],()=>townShop('fur'));return true;}
 for(const d of DECO){if(fx>=d.x&&fx<d.x+2&&fy>=d.y&&fy<d.y+2){if(townViewHas(d.k))townSay(d.say);else if(fx===d.x&&fy===d.y+1)townSay(['🚧 건설 예정 자리예요.','상점의 "마을" 칸에서 '+d.n+'을(를) 지을 수 있어요!']);return true;}}
 return false;}
// ---- 그림 (가이드 v1: 램프 5단계 · 왼쪽 위 빛 · 검은 윤곽선 없음) ----
function townNpcSpr(i,dir){const N=TOWN_NPC[i];if(!N)return null;const d=N[dir||'f']||N.f;const key='npc'+i+(dir||'f');if(SPR[key])return SPR[key];const im=new Image();im._w=d.w;im._h=d.h;im.src='data:image/webp;base64,'+d.u;return SPR[key]=im;}
function townNpcWalkSpr(i,dir,step){const W=TOWN_NPC_WALK[i];if(!W)return null;const d=W[dir]||W.f,s=d[step?1:0]||d[0];const key='npcw'+i+dir+(step?1:0);if(SPR[key])return SPR[key];const im=new Image();im._w=s.w;im._h=s.h;im.src='data:image/webp;base64,'+s.u;return SPR[key]=im;}
function townNpcH(i){const P=NPCS[i];return P&&P.look==='kid'?18:20;} // NPC 그리기 높이: 아이 18 · 어른 20 (플레이어와 같은 키 — 어른이 22로 그려져서 주인공보다 커 보였어요)
function townStallSpr(){{const im=townShopSpr();if(im)return im;}if(SPR.stall)return SPR.stall;const w=SK.R.wood,rd=ramp('#e5534b'),cr=ramp('#fff4e0'),gd=ramp('#ffd23f');
 return SPR.stall=mk(32,34,(g,R)=>{R('rgba(28,40,70,.26)',1,29,30,4);
  R(w.d2,2,10,2,19);R(w.m,2,10,1,19);R(w.d2,28,10,2,19);R(w.m,28,10,1,19); // 기둥
  R(w.d2,3,20,26,10);R(w.m,4,21,24,8);R(w.l,4,21,24,1);R(w.d,4,28,24,1);R(w.d,4,25,24,1); // 진열대
  [[6,'#ff5a5f'],[10,'#ffd23f'],[14,'#8fe05a'],[18,'#ff9a2a'],[22,'#a46bff']].forEach(([x,c],i)=>{const r=ramp(c);R(r.d,x,16,4,4);R(r.m,x,16,3,3);R(r.h,x,16,1,1);}); // 과일 · 상자 물건
  R(w.d2,5,19,22,2);R(w.l,5,19,22,1); // 상판
  for(let x=0;x<32;x+=4){const c=(x/4)%2?cr:rd;R(c.m,x,3,4,9);R(c.l,x,3,4,1);R(c.d,x,11,4,2);R(c.d,x+3,4,1,8);} // 줄무늬 차양
  R(rd.d2,0,2,32,1);R(rd.h,1,3,30,1);for(let x=0;x<32;x+=4)R(((x/4)%2?cr:rd).d,x+1,13,2,1); // 차양 가장자리
  R(gd.d2,11,0,10,5);R(gd.m,12,0,8,4);R(gd.h,12,0,8,1);R('#7a4a14',15,1,2,3);R('#7a4a14',16,1,1,1); // 코인 간판
 });}
function townDecoSpr(sp){const key='deco'+sp;if(SPR[key])return SPR[key];const d=TOWN_DECO_IMG[sp];if(!d)return null;
 const R=8,cv=townImgCanvas(d.w,d.h,R),g=cv.getContext('2d');
 {const shx=d.w/2*R,shy=(d.h-2)*R,rx=(d.shw/2+3)*R;g.fillStyle='rgba(28,40,70,.13)';g.beginPath();g.ellipse(shx,shy,rx,2.8*R,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(28,40,70,.20)';g.beginPath();g.ellipse(shx,shy,rx*.72,1.8*R,0,0,Math.PI*2);g.fill();}
 const st={n:0};
 const paint=im=>{g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}g.drawImage(im,0,0,d.w*R,d.h*R);cv._k=0;cv._c=null;};
 const att=()=>{st.n++;const im=new Image();
  im.onload=function(){if(!im.naturalWidth)return fail();paint(im);};
  im.onerror=function(){fail();};
  im.src='data:image/webp;base64,'+d.u;};
 const fail=()=>{if(st.n>=TOWN_IMG_MAX)return;setTimeout(att,TOWN_IMG_WAIT);};
 att();
 cv.ox=0;return SPR[key]=cv;}

function townMillBlades(g,X,Y){const low=S.meta.settings.lowfx,a=low?.5:(performance.now()/1400)%(Math.PI*2);g.save();g.translate(X,Y);g.rotate(a);const b=ramp('#fff4e0'),w=SK.R.wood;
 for(let k=0;k<4;k++){g.save();g.rotate(k*Math.PI/2);g.fillStyle=w.d2;g.fillRect(-1,-17,2,17);g.fillStyle=b.d;g.fillRect(1,-17,6,9);g.fillStyle=b.m;g.fillRect(1,-17,5,8);g.fillStyle=b.h;g.fillRect(1,-17,5,1);g.fillStyle=w.m;g.fillRect(0,-17,1,17);g.restore();}
 g.fillStyle=w.d2;g.beginPath();g.arc(0,0,3,0,Math.PI*2);g.fill();g.fillStyle=ramp('#ffd23f').m;g.beginPath();g.arc(0,0,1.8,0,Math.PI*2);g.fill();g.restore();}
window.townCoinApi={sync:townCoinSync,quests:townQuests,weekly:townWeeklyMenu,weeklyReady:townWeeklyReady,weeklyPending:townWeeklyPending,shop:townShop,npc:townNpcMenu,talk:townNpcTalk,inter:townInteract,decoSync:townDecoSync,objs:()=>{TW.objs=townObjs();},has:townHas,spr:{deco:townDecoSpr,npc:townNpcSpr,walk:townNpcWalkSpr,stall:townStallSpr,mark:townBoardSpr,wboard:townWeeklyBoardSpr},meta:townMeta,badges:townBadges,decoObjs:()=>{TW.objs=townObjs();townDecoSync();}};
// 오락실 초기화. 재입장, 스킨 변경, 친구 연결 시 새 상태를 참조합니다.
const {
 townArcTip, townEnterArcade, townArcCanPause, townArcIsPaused, townArcPauseUi, townArcPause,
 townArcResume, townGameExit, townGameAction, townGameUpdate, townGameDraw, HLW, HLH,
 HLDOOR, GMK, townHallSolid, townHallSeat, townHallPeers, townHallOpp, townHallRoomDraw,
 townHallStep, townHallExit, townHallAction, t2DmIn, townDmRx, gmCacheClear, gmStars,
 townRankSync, townRankModal, townGmBegin, townGmStartRun, townCalcQ, townCalcPick, townWhackHit,
 townGmPointer, townGmKey, GM_ASRC, gmImg, gmDraw, gmUiClose, townJumpPress, townJumpRelease,
 townRaceBoost, townRaceMove, townClawPress, townBeatLayout, townBeatRelease, townBeatReleaseAll,
 townBeatHit, MG_T, townMergeDrop, PG_T, townPangTrySwap, MM_T, townMemUsePeek, townMemPick,
 FS_T, townFishPress, townFishRelease, SN_C, SN_R, SN_LV, SN_T, townSnakeGeo, townSnakeTurn,
 townSnakeBoost
} = window.TownModules.arcade({
 get TW(){return TW;}, get SK(){return SK;}, get T2(){return T2;}, get ZID(){return ZID;},
 get ZB(){return ZB;}, T, DX, DY, DN, KM, townMeta, BUILD, hsh, bDoor, mixc, townBushSpr,
 townRockSpr, townHiRes, townTod, townRR, townPlate, townHeroImg, townHeroPaint, townSetScene,
 townFadeTo, townPetGifUrl, townJumpPetDom, townFollowId, townFollowDrawOne, t2On, t2Send,
 townMySkin, townHeroImgPg, t2FoeVisible, t2DrawBubbles, soundOn, townSnd, startBgmSafe,
 tmo, townFit, setHeld, townSay, townAdvance, townCoinUi, townZoneSwitch, t2XDraw, t2Peers,
 t2PeerConn, t2PeerByUid, townSetMode
});

Object.assign(window.townCoinApi,{hall:()=>({solid:townHallSolid,seat:townHallSeat,opp:townHallOpp,peers:townHallPeers}),gm:()=>TW.gm,vs:()=>TW.vs,hallAct:townHallAction,gmBegin:townGmBegin,calcQ:townCalcQ,dm:townDmRx,GMK,calcPick:townCalcPick,whackHit:townWhackHit,gmStart:townGmStartRun,gmStars,raceMove:(g,d)=>townRaceMove(g,d),clawPress:(g)=>townClawPress(g),beatHit:(g,l)=>townBeatHit(g,l),mergeDrop:(g)=>townMergeDrop(g),MG_T,pangSwap:(g,r1,c1,r2,c2)=>townPangTrySwap(g,r1,c1,r2,c2),PG_T,memPick:(g,i)=>townMemPick(g,i),memPeek:(g)=>townMemUsePeek(g),MM_T,fishPress:(g)=>townFishPress(g),fishRelease:(g)=>townFishRelease(g),FS_T,snakeTurn:(g,d)=>townSnakeTurn(g,d),snakeBoost:(g,on)=>townSnakeBoost(g,on),snakeGeo:townSnakeGeo,SN_T,SN_LV,SN_C,SN_R,arcPause:townArcPause,arcResume:townArcResume,arcIsPaused:townArcIsPaused});
// ===== 마을 모드: 마을 레벨 · 마을 업적 · 도감 손님 포켓몬 · 계절 꾸미기 (읽기만 하는 학습 기록으로 계산해요) =====
const LVS=[0,20,60,120,200,300];             // 레벨 1~6이 되는 '번 코인' 누적 (쓴 코인은 줄지 않아요)
const LVN=['새싹 마을','작은 마을','활기찬 마을','북적이는 마을','아름다운 마을','전설의 마을'];
function townLevel(){const n=townMeta().coin.total;let l=1;for(let i=1;i<LVS.length;i++)if(n>=LVS[i])l=i+1;return l;}
function townLvOk(it){const t=townMeta();return !it.lv||!!t.tAll||townLevel()>=it.lv;}
function townPrevDay(s){const a=s.split('-').map(Number),d=new Date(a[0],a[1]-1,a[2]-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function townStats(){const m=S.meta,days=m.days||{};let ans=0;for(const k in days)ans+=(days[k]&&days[k].c)|0;
 let st=0,d=today();if(!(days[d]&&days[d].n>0))d=townPrevDay(d);while(days[d]&&days[d].n>0&&st<400){st++;d=townPrevDay(d);}
 return{ans,st,col:Object.keys(m.col||{}).length};}
const ACH=[ // id · 그림 · 이름 · 설명 · 보상 코인 · 달성 조건(번 코인, 통계, 마을 저장)
 {id:'coin1',ic:'🪙',n:'첫 코인',d:'코인을 처음 벌어요',rw:2,f:(c)=>c.total>=1},
 {id:'coin50',ic:'💰',n:'코인 부자',d:'코인을 50개 벌어요',rw:5,f:(c)=>c.total>=50},
 {id:'coin200',ic:'🏦',n:'코인 대부호',d:'코인을 200개 벌어요',rw:10,f:(c)=>c.total>=200},
 {id:'q5',ic:'📜',n:'의뢰 해결사',d:'NPC 의뢰를 5번 해내요',rw:5,f:(c)=>c.qn>=5},
 {id:'q20',ic:'🎖️',n:'의뢰 달인',d:'NPC 의뢰를 20번 해내요',rw:10,f:(c)=>c.qn>=20},
 {id:'a100',ic:'✏️',n:'정답 100개',d:'정답을 모두 100개 맞혀요',rw:5,f:(c,s)=>s.ans>=100},
 {id:'a500',ic:'🏆',n:'정답 500개',d:'정답을 모두 500개 맞혀요',rw:10,f:(c,s)=>s.ans>=500},
 {id:'s3',ic:'🔥',n:'3일 연속',d:'3일 연속 공부해요',rw:4,f:(c,s)=>s.st>=3},
 {id:'s7',ic:'🌟',n:'7일 연속',d:'7일 연속 공부해요',rw:8,f:(c,s)=>s.st>=7},
 {id:'c10',ic:'📖',n:'도감 10마리',d:'도감에 포켓몬 10마리',rw:4,f:(c,s)=>s.col>=10},
 {id:'c30',ic:'📚',n:'도감 30마리',d:'도감에 포켓몬 30마리',rw:8,f:(c,s)=>s.col>=30},
 {id:'c60',ic:'👑',n:'도감 60마리',d:'도감에 포켓몬 60마리',rw:12,f:(c,s)=>s.col>=60},
 {id:'b3',ic:'🏛️',n:'마을 건축가',d:'마을 건물 3개를 모두 지어요',rw:10,f:(c,s,t)=>DECO.every(d=>t.shop.own[d.k])},
 {id:'arc',ic:'🎮',n:'점프 선수',d:'포켓몬 점프 100점',rw:5,f:(c,s,t)=>t.arcade.best>=100},
 {id:'gf1',ic:'🎁',n:'첫 선물',d:'친구에게 선물을 보내요',rw:4,f:(c,s,t)=>t.ex.gs>=1},
 {id:'gf5',ic:'💝',n:'마음 부자',d:'친구에게 선물을 5번 보내요',rw:8,f:(c,s,t)=>t.ex.gs>=5},
 {id:'sp20',ic:'✨',n:'반짝이 탐험가',d:'반짝이는 곳을 20번 찾아요',rw:6,f:(c,s,t)=>t.ex.n>=20},
 {id:'bag4',ic:'🎒',n:'수집가',d:'숨은 수집품 4종을 모아요',rw:6,f:(c,s,t)=>Object.keys(t.ex.bag).length>=4},
 {id:'bag8',ic:'🧭',n:'대탐험가',d:'숨은 수집품 8종을 모두 모아요',rw:15,f:(c,s,t)=>Object.keys(t.ex.bag).length>=8}
];
function townAchCheck(quiet){const t=townMeta(),c=t.coin,st=townStats(),nw=[];
 for(let pass=0;pass<3;pass++){let any=false;ACH.forEach(a=>{if(t.ach[a.id])return;let ok=false;try{ok=a.f(c,st,t);}catch(e){}if(ok){t.ach[a.id]=1;c.bal+=a.rw;c.total+=a.rw;nw.push(a);any=true;}});if(!any)break;}
 const lv=townLevel();let up=false;if(!c.lv)c.lv=lv;else if(lv>c.lv){c.lv=lv;up=true;}
 if(nw.length||up){try{autoSave();sfx('ok');}catch(e){}
  if(nw.length>2){const r=nw.reduce((x,a)=>x+a.rw,0);try{toast('🏘️ 마을 업적 '+nw.length+'개 달성! (🪙+'+r+')');}catch(e){}}
  else nw.forEach((a,i)=>{try{setTimeout(()=>toast('🏘️ 마을 업적! '+a.ic+' '+a.n+' (🪙+'+a.rw+')'),i*600);}catch(e){}});
  if(up)try{setTimeout(()=>toast('🏘️ 마을 레벨 업! Lv.'+lv+' '+LVN[lv-1]),nw.length*600);}catch(e){}}
 townCoinUi();}
function townInfo(){if(!TW||TW.D.on)return;TW.held.length=0;townCoinSync(true);const t=townMeta(),c=t.coin,lv=townLevel(),nx=LVS[lv],acts={_close:()=>closeM(),x:()=>closeM()};
 const pct=nx?Math.round(100*(c.total-LVS[lv-1])/(nx-LVS[lv-1])):100,got=ACH.filter(a=>t.ach[a.id]).length;
 const un=[];Object.keys(SHOPIDX).forEach(k=>{const it=SHOPIDX[k];if(it.lv===lv+1)un.push(it.ic+' '+it.n);});
 M(`<h2>🏘️ 마을 정보</h2><div class=tiLv><b>Lv.${lv}</b> ${LVN[lv-1]}</div><div class=tqBar><i style="width:${pct}%"></i></div>
  <p class=mut style="text-align:center;font-size:13px;margin:2px 0 4px">${nx?'다음 레벨까지 번 코인 🪙'+(nx-c.total)+' 더 · 지금까지 번 코인 🪙'+c.total:'최고 레벨이에요! 🎉'}</p>
  ${un.length?`<p class=mut style="text-align:center;font-size:12.5px;margin:0 0 6px">Lv.${lv+1}에 열려요: ${un.join(' · ')}</p>`:''}
  ${townExploreHtml()}<div class=tiH>🏅 마을 업적 ${got}/${ACH.length}</div><div class=tiGrid>${ACH.map(a=>{const on=t.ach[a.id];return `<div class="tiA${on?' on':''}"><span class=tiIc>${on?a.ic:'❔'}</span><b>${esc(a.n)}</b><small>${esc(a.d)}${on?'':' · 🪙'+a.rw}</small></div>`;}).join('')}</div>
  <div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}
// ---- 도감 손님: 도감에 포켓몬이 10마리 모일 때마다 1마리씩(최대 5) 마을을 산책해요 ----
function townVisOk(x,y,q){if(q&&q.vill&&q.npc)return townVillFree(x,y,q);if(x<3||x>30||y<5||y>28)return false;if(q&&q.qnpc&&(Math.abs(x-NPC.x)>2||Math.abs(y-NPC.y)>2))return false;const k=y*W+x;if(q&&q.npc&&MAP.tile[k]!==0&&MAP.tile[k]!==1&&MAP.tile[k]!==6)return false;if(MAP.solid[k]||MAP.doors[k]||MAP.exits[k])return false;
 if(x>=YARD.x-1&&x<=YARD.x+YARD.w&&y>=YARD.y-1&&y<=YARD.y+YARD.h)return false;if(x>=FY.x-1&&x<=FY.x+FY.w&&y>=FY.y-1&&y<=FY.y+FY.h)return false;
 if(BUILD.some(b=>{const d=bDoor(b);return x===d.x&&y===d.y+1;}))return false;
 if(TW&&TW.vis&&TW.vis.some(o=>o!==q&&((o.tx===x&&o.ty===y)||(o.tgt&&o.tgt[0]===x&&o.tgt[1]===y))))return false;return true;}
function townVisInit(){TW.vis=[];if(!MAP||ZID!=='main')return;{const _qi=townNpcIdx(),_qq={id:0,npc:_qi+1,qnpc:1,x:NPC.x*T,y:NPC.y*T,tx:NPC.x,ty:NPC.y,dir:0,tgt:null,wait:900+Math.random()*900,ph:Math.random()*6,mv:false};if(TOWN_NPC_WALK[_qi])['f','l','r','b'].forEach(_d=>{townNpcWalkSpr(_qi,_d,0);townNpcWalkSpr(_qi,_d,1);});TW.vis.push(_qq);}}
function townVisUpdate(dt){if(!TW.vis)return;TW.vis.forEach(q=>{if(TW.D&&TW.D.on&&TW._talkNpc===q){q.mv=false;return;}if(q.wait>0){q.wait-=dt;q.mv=false;return;}
 if(!q.tgt){const o=[[1,0],[-1,0],[0,1],[0,-1]][(Math.random()*4)|0],nx=q.tx+o[0],ny=q.ty+o[1];if(townVisOk(nx,ny,q)){q.tgt=[nx,ny];q.dir=o[0]===1?3:o[0]===-1?2:o[1]===1?0:1;}else{q.wait=500+Math.random()*1500;return;}}
 if(q.tgt&&TW.p&&q.tgt[0]===TW.p.x&&q.tgt[1]===TW.p.y){q.tgt=null;q.wait=500+Math.random()*800;q.mv=false;return;} // 걷는 NPC 목표 타일에 플레이어가 있으면 그쪽으로 안 가고 잠깐 기다려요 (겹침 방지)
 const gx=q.tgt[0]*T,gy=q.tgt[1]*T,dx=gx-q.x,dy=gy-q.y,d=Math.hypot(dx,dy);
 if(d<1){q.x=gx;q.y=gy;q.tx=q.tgt[0];q.ty=q.tgt[1];q.tgt=null;q.wait=1200+Math.random()*3500;q.mv=false;return;}
 q.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?3:2):(dy>0?0:1);const sp=(q.vf?22:14)*dt/1000;q.x+=dx/d*Math.min(sp,d);q.y+=dy/d*Math.min(sp,d);q.mv=true;});}
function townReskin(){townApplySkin(townSkinKey());if(TW){TW.objs=townObjs();try{townParticles();townFxUi();}catch(e){}}}
function townReloadAssets(){try{Object.keys(TOWN_IMG).forEach(k=>{const d=TOWN_IMG[k];if(d&&d.s&&(!d.el||!d.el.complete||!d.el.naturalWidth)){const i=new Image();i.src=d.s;d.el=i;townImgRetry(i,d.s);}});Object.keys(TOWN_IMG_W).forEach(k=>{const d=TOWN_IMG_W[k];if(d&&d.s&&(!d.el||!d.el.complete||!d.el.naturalWidth)){const i=new Image();i.src=d.s;d.el=i;townImgRetry(i,d.s);}});}catch(e){}townReskin();try{townDecoSync();townFit();}catch(e){}try{toast('🔄 마을 건물과 그림을 다시 불러왔어요');}catch(e){}}
Object.assign(window.townCoinApi,{info:townInfo,level:townLevel,vis:()=>TW.vis,reskin:townReskin});
// ===== 마을 모드: 처음 5분 · 첫 임무 3개 (처음 오는 학생만 · 기존 학생은 건너뛰어요) =====
const FIRST=[
 {t:'집 밖으로 나가 마을로 가기',rw:3,ok:()=>TW&&TW.scene==='town'},
 {t:'🏫 훈련소(❗) 앞까지 가 보기',rw:3,ok:()=>!!townMeta().seen.school},
 {t:'오늘의 의뢰 NPC에게 말 걸기',rw:4,ok:()=>!!townMeta().first.npc}
];
function townFirstDone(i){const f=townMeta().first;if(f.done||f.m[i])return;f.m[i]=1;const c=townMeta().coin,r=FIRST[i].rw;c.bal+=r;c.total+=r;
 let all=f.m.every(x=>x);if(all){f.done=1;c.bal+=4;c.total+=4;}
 try{autoSave();sfx('ok');toast(all?'🎉 첫 임무 모두 완료! (🪙+'+(r+4)+') 🛒 상점에서 첫 선물을 골라 봐요':'🎯 임무 완료! (🪙+'+r+')'+(i===1?' 🏫 안에 들어가 오늘의 훈련을 해 봐요!':''));}catch(e){}
 townCoinUi();townFirstUi();try{townAchCheck(true);}catch(e){}}
function townFirstCheck(){if(!TW)return;const f=townMeta().first;if(f.done)return;FIRST.forEach((m,i)=>{if(!f.m[i]){let ok=false;try{ok=m.ok();}catch(e){}if(ok)townFirstDone(i);}});}
function townFirstUi(){townPackBadge();try{const e=TW&&TW.w&&TW.w.querySelector('#townMis');if(!e)return;const t=townMeta(),f=t.first,sh=TW.w.querySelector('#townShopB');
 if(sh)sh.classList.toggle('tPulse',!!(f.done&&!f.shop));
 if(f.done||TW.scene!=='town'){e.style.display='none';return;}
 const n=f.m.filter(x=>x).length,i=f.m.findIndex(x=>!x);e.style.display='';
 e.innerHTML='<b>🎯 첫 임무 '+n+'/3</b><span>'+FIRST[i].t+' <em>🪙'+FIRST[i].rw+'</em></span><i>'+f.m.map(x=>'<u class='+(x?'on':'')+'></u>').join('')+'</i>';}catch(e){}}
Object.assign(window.townCoinApi,{first:townFirstCheck,firstUi:townFirstUi});
Object.assign(window.townCoinApi,{rwPop:townRewardPop});
// ===== 마을 모드: 길 위의 탐험 · 반짝이는 곳 · 숨은 수집품 · 산책하는 이웃 (날짜로 정해져서 하루에 6곳) =====
const ITEMS=[{k:'shell',ic:'🐚',n:'조개껍데기',w:5},{k:'acorn',ic:'🌰',n:'도토리',w:5},{k:'clover',ic:'🍀',n:'네잎클로버',w:3},{k:'feather',ic:'🪶',n:'깃털',w:4},
 {k:'shroom',ic:'🍄',n:'버섯',w:4},{k:'gem',ic:'💎',n:'반짝 돌',w:2},{k:'key',ic:'🗝️',n:'낡은 열쇠',w:2},{k:'star',ic:'⭐',n:'별조각',w:1}];
const SPOT_N=6;
function townRng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function townSpotBlocked(x,y){ // 반짝이가 나오면 안 되는 곳 (건물·집 마당·광장·새 물건 자리·문 앞)
 if(x<3||x>30||y<5||y>28)return true;const k=y*W+x,tp=MAP.tile[k];if(tp!==0&&tp!==1&&tp!==3&&tp!==6)return true;
 const inR=(r,m)=>x>=r.x-m&&x<=r.x+r.w-1+m&&y>=r.y-m&&y<=r.y+r.h-1+m;
 if(BUILD.some(b=>inR(b,0)||(x===bDoor(b).x&&y===bDoor(b).y+1)||(x===bDoor(b).x&&y===bDoor(b).y+2)))return true;
 {const ab=BUILD.find(b=>b.id==='arcade');if(ab&&((x===ab.x-1&&y>=ab.y&&y<ab.y+ab.h)||(y===ab.y-1&&x>=ab.x&&x<ab.x+ab.w)))return true;} // 오락실 옆면·뒷면 막힌 타일에는 반짝이(수집품)가 안 나와요
 if(inR(YARD,1)||inR(FY,1)||inR(PLAZA,1))return true;
 if(DECO.some(d=>inR({x:d.x,y:d.y,w:2,h:2},1)))return true;
 if(inR({x:NPC.x,y:NPC.y,w:1,h:1},1)||inR({x:STALL.x,y:STALL.y,w:STALL.w,h:1},1))return true;
 return false;}
function townSpots(){const d=today();if(TW&&TW.spots&&TW.spotsD===d)return TW.spots;
 const rnd=townRng(townDayHash()^0x9e3779b9),cand=[];for(let y=5;y<=28;y++)for(let x=3;x<=30;x++)if(!townSpotBlocked(x,y))cand.push([x,y]);
 const sp=[];let tries=0;while(sp.length<SPOT_N&&tries<500&&cand.length){tries++;const c=cand[(rnd()*cand.length)|0];
  if(sp.some(s=>Math.abs(s.x-c[0])+Math.abs(s.y-c[1])<7))continue;sp.push({i:sp.length,x:c[0],y:c[1],r:rnd(),q:rnd()});}
 if(TW){TW.spots=sp;TW.spotsD=d;}return sp;}
function townExState(){const t=townMeta(),e=t.ex,d=today();if(e.d!==d){e.d=d;e.got=[];}return e;}
function townSpotCheck(){if(!TW||TW.scene!=='town'||ZID!=='main')return;const p=TW.p,e=townExState(),s=townSpots().find(o=>o.x===p.x&&o.y===p.y&&e.got.indexOf(o.i)<0);if(!s)return;
 e.got.push(s.i);e.n++;const c=townMeta().coin;let msg;
 if(s.r<.4){let tot=0;ITEMS.forEach(it=>tot+=it.w);let r=s.q*tot,it=ITEMS[0];for(const x of ITEMS){if(r<x.w){it=x;break;}r-=x.w;}
  const first=!e.bag[it.k];e.bag[it.k]=Math.min(999,(e.bag[it.k]|0)+1);msg='✨ '+it.ic+' '+it.n+(first?' 처음 발견!':' ('+e.bag[it.k]+'개)');}
 else{const g=s.q<.7?1:2;c.bal+=g;c.total+=g;msg='✨ 반짝이는 곳에서 🪙+'+g;}
 try{autoSave();sfx('ok');toast(msg+' · 오늘 '+e.got.length+'/'+SPOT_N);}catch(er){}
 townCoinUi();try{townAchCheck(true);}catch(er){}}
function townSparkDraw(dyn,g,cx,cy,ts,low){if(!TW||TW.scene!=='town'||ZID!=='main')return;const e=townExState();
 townSpots().forEach(s=>{if(e.got.indexOf(s.i)>=0)return;dyn.push({base:s.y*T+2,draw:()=>{const X=s.x*T-cx,Y=s.y*T-cy;if(X<-20||Y<-20||X>TW.vw+20||Y>TW.vh+20)return;
  const a=low?.9:.55+.45*Math.sin(ts/280+s.i*1.7),b=low?.6:.4+.6*Math.sin(ts/190+s.i*2.3+1);g.save();
  g.fillStyle='rgba(255,236,150,'+(.16+.12*a)+')';g.beginPath();g.arc(X+8,Y+8,6.5,0,Math.PI*2);g.fill();
  g.globalAlpha=Math.max(.25,a);g.fillStyle='#fff6b8';g.fillRect(X+7,Y+4,2,8);g.fillRect(X+4,Y+7,8,2);g.fillStyle='#ffffff';g.fillRect(X+7,Y+7,2,2);
  g.globalAlpha=Math.max(.2,b);g.fillStyle='#fffbe0';g.fillRect(X+12,Y+2,1,3);g.fillRect(X+11,Y+3,3,1);g.fillRect(X+2,Y+11,1,3);g.fillRect(X+1,Y+12,3,1);g.restore();}});});}
// 산책하는 이웃: 길(path) 위만 천천히 돌아다니고, 말을 걸면 오늘의 반짝이 방향을 알려 줘요
function townWalkerInit(){if(!TW||!MAP||ZID!=='main')return;if(!TW.vis)TW.vis=[];const idx=(townNpcIdx()+2)%NPCQ,q={id:0,npc:idx+1,v:1,vill:1,hint:1,x:0,y:0,tx:0,ty:0,tgt:null,wait:Math.random()*1500,ph:Math.random()*6,mv:false};
 const cand=[];for(let y=6;y<=27;y++)for(let x=4;x<=29;x++)if(MAP.tile[y*W+x]===6&&townVisOk(x,y,q))cand.push([x,y]);if(!cand.length)return;
 const c=cand[(Math.random()*cand.length)|0];q.tx=c[0];q.ty=c[1];q.x=c[0]*T;q.y=c[1]*T;if(TOWN_NPC_WALK[idx])['f','l','r','b'].forEach(_d=>{townNpcWalkSpr(idx,_d,0);townNpcWalkSpr(idx,_d,1);});TW.vis.push(q);}
function townWalkerTalk(q){if(TW&&TW.p){const dx=TW.p.x*T-q.x,dy=TW.p.y*T-q.y;q.dir=Math.abs(dx)>=Math.abs(dy)?(dx>0?3:2):(dy>0?0:1);q.mv=false;q.tgt=null;if(!q.vs)q.wait=Math.max(q.wait||0,1200);TW._talkNpc=q;}const P0=NPCS[q.npc-1];if(P0.vill&&!(ZID==='main'&&q.hint)){townSay([P0.n+': '+townNpcLine(P0.n)],P0.n==='훈련소 선생님'?townTutorAsk:null);return;}const P=NPCS[q.npc-1],L=['산책하기 좋은 날이에요. 🌳','오늘도 마을이 평화로워요.','마을을 한 바퀴 도는 중이에요!'],e=townExState(),p=TW.p,left=townSpots().filter(s=>e.got.indexOf(s.i)<0);let h;
 if(!left.length)h='오늘 반짝이는 곳은 모두 찾았어요! 내일 또 와요. ✨';
 else{let s=left[0],bd=1e9;left.forEach(o=>{const d=Math.abs(o.x-p.x)+Math.abs(o.y-p.y);if(d<bd){bd=d;s=o;}});const dx=s.x-p.x,dy=s.y-p.y,w=Math.abs(dx)>=Math.abs(dy)?(dx>0?'오른쪽':'왼쪽'):(dy>0?'아래쪽':'위쪽');
  h='저기 '+w+(bd<9?' 가까운 곳':bd<18?' 조금 먼 곳':' 아주 먼 곳')+'에서 뭔가 반짝이는 걸 봤어요! ✨';}
 townSay([P.n+': '+townNpcLine(P.n),P.n+': '+h]);}
function townExploreHtml(){const t=townMeta(),e=townExState(),have=ITEMS.filter(it=>e.bag[it.k]).length;
 return `<div class=tiH>🎒 숨은 수집품 ${have}/${ITEMS.length} · 오늘 반짝이 ${e.got.length}/${SPOT_N}</div><div class=tiBag>${ITEMS.map(it=>e.bag[it.k]?`<span class=on title="${esc(it.n)}">${it.ic}<small>${e.bag[it.k]}</small></span>`:'<span>❔</span>').join('')}</div>`;}
Object.assign(window.townCoinApi,{spots:townSpots,spotCheck:townSpotCheck,ex:townExState,walkerTalk:townWalkerTalk});
// ===== 마을 모드: 비언어 소통 · 이모티콘 8개 · 수집품 선물 (2인 마을, 정해진 것만 P2P로 보내요) =====
const EMOS=['❤️','👍','😊','😮','🎉','😢','👋','✨'];
function townEmoDraw(g,b,x,y,ts){if(!b)return;const age=performance.now()-b.t0;if(age>2400||age<0)return;const low=!!S.meta.settings.lowfx;
 const up=low?0:Math.min(8,age/90),al=age>1900?Math.max(0,1-(age-1900)/500):1,pop=low?1:(age<180?.6+age/180*.5:1.1-Math.min(.1,(age-180)/600));
 g.save();g.globalAlpha=al;g.translate(Math.round(x),Math.round(y-up));g.scale(pop,pop);
 g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.arc(0,-6,9,0,Math.PI*2);g.fill();g.fillStyle='rgba(60,50,90,.12)';g.beginPath();g.arc(0,-5,9,0,Math.PI);g.fill();
 g.font='12px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(EMOS[b.k],0,-5);g.restore();}
function t2Emo(k){if(!t2On()||!(k>=0&&k<EMOS.length))return;const now=performance.now();if(now-(T2.emoAt||0)<500)return;T2.emoAt=now;T2.myEmo={t0:now,k};t2Send({t:'town-emo',k});townSnd('chime');}
function t2SayMenu(){if(!t2On())return;TW.held.length=0;const acts={_close:()=>closeM(),x:()=>closeM()};
 const em=EMOS.map((e,i)=>{acts['e'+i]=()=>{closeM();t2Emo(i);};return `<button class="btn ghost" data-a="e${i}" style="font-size:22px;padding:6px 0">${e}</button>`;}).join('');
 const b=RL2_SAY.map((t,i)=>{acts['s'+i]=()=>{closeM();t2Say(i);};return `<button class="btn ghost" data-a="s${i}" style="font-size:14px;padding:10px 4px">${esc(t)}</button>`;}).join('');
 acts.gf=()=>{closeM();t2GiftMenu();};acts.co=()=>{closeM();townCoMenu();};
 M(`<h2>💬 친구에게</h2><div class=townMenuGrid style="grid-template-columns:repeat(4,1fr)">${em}</div><div class=townMenuGrid style="margin-top:8px">${b}</div><div class="mbtns"><button class="btn gold" data-a=co>🤝 함께 의뢰</button><button class="btn gold" data-a=gf>🎁 선물 주기</button><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}
// 선물: 내가 모은 수집품 1개를 친구에게 줘요 (코인은 보내지 않아요 · 받은 답장이 없으면 되돌려 받아요)
function t2GiftMenu(){if(!t2On())return;TW.held.length=0;const e=townExState(),acts={_close:()=>closeM(),x:()=>{closeM();t2SayMenu();}},have=ITEMS.filter(it=>e.bag[it.k]);
 const b=have.map(it=>{acts['g_'+it.k]=()=>{closeM();confirmBox(it.ic+' <b>'+esc(it.n)+'</b>을(를) '+esc(josa(t2GT().name,'에게')||t2GT().name+'에게')+' 선물할까요?','선물하기','그만두기').then(ok=>{if(ok)t2Gift(it.k);else t2GiftMenu();});};
  return `<button class="btn ghost tsItem" data-a="g_${it.k}"><span class=tsIc>${it.ic}</span><span class=tsNm>${esc(it.n)}</span><span class=tsPr>${e.bag[it.k]}개</span></button>`;}).join('');
 M(`<h2>🎁 선물 주기</h2>${t2GiftWho(acts)}${have.length?`<div class="townMenuGrid tsGrid">${b}</div><p class=mut style="text-align:center;font-size:12.5px;margin:6px 0 0">마을에서 찾은 수집품을 하나 골라 보내요</p>`:'<p class=mut style="text-align:center;margin:14px 0">아직 선물할 수집품이 없어요.<br>마을 곳곳의 ✨ 반짝이는 곳을 찾아봐요!</p>'}<div class="mbtns"><button class="btn gold" data-a=x>뒤로</button></div>`,acts);}
function t2Gift(k){if(!t2On())return;const it=ITEMS.find(i=>i.k===k),e=townExState();if(!it||!(e.bag[k]>0))return;const me=T2,now=performance.now();if(now-(me.giftAt||0)<1000)return;me.giftAt=now;
 e.bag[k]--;if(e.bag[k]<=0)delete e.bag[k];e.gs=(e.gs|0)+1;if(!me.gifts)me.gifts={};const id=(me.gid=(me.gid|0)+1);
 me.gifts[id]=setTimeout(()=>{if(me.gifts&&me.gifts[id]){delete me.gifts[id];const e2=townExState();e2.bag[k]=Math.min(999,(e2.bag[k]|0)+1);e2.gs=Math.max(0,(e2.gs|0)-1);try{autoSave();toast('선물을 전하지 못해서 되돌려 받았어요');}catch(x){}}},4000);
 t2GiftSend({t:'town-gift',k,id});try{autoSave();toast('🎁 '+it.ic+' 선물을 보냈어요!');}catch(x){}try{townAchCheck(true);}catch(x){}}
function t2GiftRx(d,me,g){const f=g||me.foe,it=ITEMS.find(i=>i.k===d.k);if(!f||!it||!Number.isInteger(d.id)||d.id<0||d.id>1e6)return;const now=performance.now();if(now-(me.gRxAt||0)<800)return;me.gRxAt=now;
 const e=townExState();e.bag[it.k]=Math.min(999,(e.bag[it.k]|0)+1);e.gr=(e.gr|0)+1;f.bub={t0:now,txt:'🎁'};
 t2GiftBack(f,d.id);try{autoSave();sfx('ok');toast('🎁 '+josa(f.name,'이가')+' '+it.ic+' '+it.n+'을(를) 선물했어요!');}catch(x){}try{townAchCheck(true);}catch(x){}}
function t2GiftAck(d,me){const g=me.gifts;if(!g||!Number.isInteger(d.id)||!g[d.id])return;clearTimeout(g[d.id]);delete g[d.id];try{toast('💝 선물이 잘 전해졌어요!');}catch(x){}}
Object.assign(window.townCoinApi,{emo:t2Emo,gift:t2Gift,giftMenu:t2GiftMenu});

// ===== 마을 모드: 월드 (옆길로 가는 새 맵 · 전문 건물 · 지도) =====
// 마을 중심(main) · 동쪽 길 '배틀 광장'(east) · 서쪽 길 '별빛 언덕'(west). 맵 크기는 모두 같고, 걸어서 길 끝에 닿으면 맵이 바뀌어요.
let ZID='main';
const ZNAME={main:'몬스터디 마을',east:'배틀 광장',west:'별빛 언덕',friends:'친구 마을',wild:'야생 풀밭',dungeon:'보스 던전'};
const FPLAZA={x:14,y:16,w:6,h:5};
const FPLOTS=[
 {id:'fp0',n:'1번 집 터',x:5, y:7, w:5,h:3,dc:2,kind:'house',roof:'#ff9a2a',roof2:'#d9741a',wall:'#fff1dc',slot:0},
 {id:'fp1',n:'2번 집 터',x:23,y:7, w:5,h:3,dc:2,kind:'house',roof:'#4fc0a0',roof2:'#2f8e74',wall:'#effff9',slot:1},
 {id:'fp2',n:'3번 집 터',x:5, y:23,w:5,h:3,dc:2,kind:'house',roof:'#ff7aa2',roof2:'#c94c72',wall:'#fff0f5',slot:2},
 {id:'fp3',n:'4번 집 터',x:23,y:23,w:5,h:3,dc:2,kind:'house',roof:'#a46bff',roof2:'#7a3fd0',wall:'#f4edff',slot:3}
];
const ZB={main:BUILD.slice(),
 east:[{id:'arena',n:'경기장',x:8,y:6,w:15,h:6,dc:7,kind:'arena',intro:'경기장이에요! 배틀 리그와 친구 대전이 열려요.'},
       {id:'hackarena',n:'아레나',x:18,y:21,w:6,h:4,dc:2,kind:'arena',intro:'스팀펑크 아레나예요! 도감 해킹 배틀에 바로 도전해요.'}],
 west:[{id:'hall',n:'기념관',x:3,y:6,w:8,h:5,dc:3,kind:'hall',intro:'기념관이에요. 업적 메달·시즌·트레이너 카드·스킬이 있어요.'},
       {id:'obs',n:'천문대',x:21,y:7,w:7,h:6,dc:3,kind:'obs',intro:'천문대예요. 별빛 스토리 모드가 시작돼요!'}],
 friends:FPLOTS.slice(),
 wild:[],
 dungeon:[{id:'dungeon',n:'보스 던전',x:13,y:10,w:7,h:4,dc:3,kind:'dungeon',intro:'고대 유적 보스 던전이에요! 포탈로 들어가면 보스전이 시작돼요.'}]};
const EXMAIN=EXITS_DEF.slice();
const ZX={ // 맵 사이 길 끝
 main:[{x:W-2,ys:[18,19],to:'east',tx:3,d:3,beyond:W-1,label:'▶ 동쪽 길 · 배틀 광장',lx:31,ly:17,intro:'동쪽 길로 가면 배틀 광장! 경기장과 아레나가 있어요.'},
       {x:1,ys:[18,19],to:'west',tx:W-4,d:2,beyond:0,label:'◀ 서쪽 길 · 별빛 언덕',lx:3,ly:17,intro:'서쪽 길로 가면 별빛 언덕! 기념관과 천문대가 있어요.'},
       {x:W-2,ys:[26,27],to:'friends',tx:3,ty:18,d:3,beyond:W-1,label:'▶ 아랫길 · 친구 마을',lx:30,ly:25,intro:'이 길로 가면 친구 마을! 빈 터 4곳에 친구 집이 생겨요.'},
       {y:2,xs:[16,17],to:'dungeon',tx:16,ty:30,d:1,beyond:1,label:'▲ 북쪽 길 · 보스 던전',lx:16,ly:4,intro:'북쪽 길로 가면 보스 던전! 유적 포탈에서 보스전이 시작돼요.'},
       {y:31,xs:[16,17],to:'wild',tx:16,ty:4,d:0,beyond:32,label:'▼ 남쪽 길 · 야생 풀밭',lx:16,ly:29,intro:'남쪽 길로 가면 야생 풀밭! 풀숲에서 야생 포켓몬을 만나요.'}],
 east:[{x:1,ys:[18,19],to:'main',tx:W-4,d:2,beyond:0,label:'◀ 마을로',lx:3,ly:17,intro:'이 길로 돌아가면 마을 중심이에요.'}],
 west:[{x:W-2,ys:[18,19],to:'main',tx:3,d:3,beyond:W-1,label:'마을로 ▶',lx:31,ly:17,intro:'이 길로 돌아가면 마을 중심이에요.'}],
 friends:[{x:1,ys:[18,19],to:'main',tx:W-4,ty:26,d:2,beyond:0,label:'◀ 마을로',lx:3,ly:17,intro:'이 길로 돌아가면 마을 중심이에요.'}],
 wild:[{y:2,xs:[16,17],to:'main',tx:16,ty:29,d:1,beyond:1,label:'▲ 마을로',lx:16,ly:4,intro:'이 길로 올라가면 몬스터디 마을이에요.'}],
 dungeon:[{y:31,xs:[16,17],to:'main',tx:16,ty:4,d:0,beyond:32,label:'▼ 마을로',lx:16,ly:29,intro:'이 길로 내려가면 몬스터디 마을이에요.'}]};
const ZSPEC={ // 새 맵의 길 · 가로등 · 벤치 (연못 그림 자리는 ZPOND)
 east:{off:40,roads:[[0,18,24,19],[15,12,15,26],[15,25,24,26],[24,18,25,26]],lamps:[[14,13],[16,13],[14,17],[16,17],[9,17],[22,17],[17,25],[23,25]],benches:[[11,17],[9,20],[12,20],[7,10]]},
 west:{off:80,roads:[[8,18,W-1,19],[6,11,6,17],[6,18,7,26],[24,11,24,19]],lamps:[[5,12],[7,12],[22,13],[26,13],[10,17],[20,17],[14,20]],benches:[[11,17],[18,20],[4,17]]},
 friends:{off:120,roads:[[0,18,25,19],[16,12,17,27],[14,16,19,20],[7,10,7,18],[25,10,25,18],[7,26,7,27],[7,26,17,27],[25,26,25,27],[16,26,25,27]],lamps:[[12,15],[21,15],[12,21],[21,21],[6,11],[26,11],[6,27],[26,27]],benches:[[11,17],[22,17],[15,15],[18,15]]},
 wild:{off:160,roads:[[16,0,17,26],[6,14,16,15],[17,18,27,19],[14,14,19,20]],grass:[[5,7,10,12],[21,7,26,12],[5,20,11,25],[21,21,27,26],[13,26,20,29]],lamps:[[15,6],[18,6],[13,20],[20,13]],benches:[[15,11],[18,11]]},
 dungeon:{off:200,roads:[[16,14,17,33],[12,14,21,17],[8,16,12,17],[21,16,25,17],[13,22,20,26]],lamps:[],benches:[],pillars:[[11,14],[21,14],[11,22],[21,22],[9,18],[24,18]],braziers:[[13,15],[19,15],[15,21],[18,21],[15,27],[18,27]]}};
function townZxBuild(z,solid){const zx={};(ZX[z]||[]).forEach(e=>{if(e.ys){e.ys.forEach(y=>{zx[y*W+e.x]=e;solid[y*W+e.x]=0;solid[y*W+e.beyond]=1;});}else if(e.xs){e.xs.forEach(x=>{zx[e.y*W+x]=e;solid[e.y*W+x]=0;solid[e.beyond*W+x]=1;});}});return zx;}
function townBuildZoneMap(z){const sp=ZSPEC[z],tile=new Uint8Array(W*H),solid=new Uint8Array(W*H),at=(x,y)=>y*W+x;
 const road=(x1,y1,x2,y2)=>{for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)if(x>=0&&y>=0&&x<W&&y<H)tile[at(x,y)]=6;};
 sp.roads.forEach(r=>road(r[0],r[1],r[2],r[3]));
 const inB=(x,y,m)=>BUILD.some(b=>x>=b.x-m&&x<b.x+b.w+m&&y>=b.y-m&&y<b.y+b.h+m+1);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(tile[at(x,y)]===6)continue;
  const edge=x<=1||x>=W-2||y<=1||y>=H-2,thick=(x<=3||x>=W-4||y<=3||y>=H-4)&&hsh(x,y,1+sp.off)<.7;
  if(edge||thick){tile[at(x,y)]=2;continue;}if(inB(x,y,1))continue;
  const r=hsh(x,y,2+sp.off);if(r<.07)tile[at(x,y)]=2;else if(r<.19)tile[at(x,y)]=3;else if(r<.215)tile[at(x,y)]=7;}
 // 문 앞 길
 BUILD.forEach(b=>{const d=bDoor(b);road(d.x,d.y+1,d.x,d.y+1);});
 (ZPOND[z]||[]).forEach(p=>townPondPlace(tile,p)); // 연못 그림 자리 (ZPOND)
 if(z==='east'){for(let y=4;y<=12;y++)for(let x=7;x<=23;x++)if(tile[at(x,y)]===2||tile[at(x,y)]===7)tile[at(x,y)]=0;}
 if(z==='friends'){for(let y=15;y<=21;y++)for(let x=12;x<=21;x++)if(tile[at(x,y)]===2||tile[at(x,y)]===7)tile[at(x,y)]=0;}
 if(z==='dungeon'){for(let y=21;y<=27;y++)for(let x=12;x<=21;x++)if(tile[at(x,y)]===2||tile[at(x,y)]===7)tile[at(x,y)]=0;}
 if(sp.grass){sp.grass.forEach(g=>{for(let y=g[1];y<=g[3];y++)for(let x=g[0];x<=g[2];x++)if(tile[at(x,y)]!==6&&tile[at(x,y)]!==8)tile[at(x,y)]=11;});} // 경기장 옆 틈 막기 (동 x22~23 · 서 x8): 나무를 심어 옆·뒤로 들어가지 못하게 해요
 [...sp.lamps,...sp.benches].forEach(c=>{if(tile[at(c[0],c[1])]===2)tile[at(c[0],c[1])]=0;}); // 가로등·벤치 자리 나무 치우기
 const put=(list,v)=>list.forEach(c=>{const o=tile[at(c[0],c[1])];if(o===0||o===3||o===7)tile[at(c[0],c[1])]=v;});put(sp.lamps,9);put(sp.benches,10);
 if(sp.pillars){sp.pillars.forEach(c=>{if(tile[at(c[0],c[1])]===2)tile[at(c[0],c[1])]=0;});put(sp.pillars,12);}
 if(sp.braziers){sp.braziers.forEach(c=>{if(tile[at(c[0],c[1])]===2)tile[at(c[0],c[1])]=0;});put(sp.braziers,13);}
 for(let i=0;i<W*H;i++)solid[i]=(tile[i]===2||tile[i]===5||tile[i]===4||tile[i]===7||tile[i]===8||tile[i]===9||tile[i]===10||tile[i]===12||tile[i]===13)?1:0;
 const doors={};BUILD.forEach(b=>{for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){solid[at(x,y)]=1;tile[at(x,y)]=0;}
  const d=bDoor(b);solid[at(d.x,d.y)]=0;doors[at(d.x,d.y)]=b;tile[at(d.x,d.y)]=6;});
 BUILD.forEach(b=>{const d=bDoor(b);tile[at(d.x,d.y+1)]=6;solid[at(d.x,d.y+1)]=0;});
 return{tile,solid,doors,exits:{},signs:[],zx:townZxBuild(z,solid)};}
const ZM={};
function townZoneSet(z,paint){if(!ZB[z])z='main';ZID=z;BUILD.length=0;ZB[z].forEach(b=>BUILD.push(b));EXITS_DEF.length=0;if(z==='main')EXMAIN.forEach(e=>EXITS_DEF.push(e));
 MAP=ZM[z]||(ZM[z]=(z==='main'?townBuildMap():townBuildZoneMap(z)));if(paint&&SK)GROUND=townPaintGround();}
function townZoneUi(){try{const h=TW&&TW.w&&TW.w.querySelector('.tTitle h3');if(h)h.textContent=ZNAME[ZID];}catch(e){}}
function townZoneSwitch(z,x,y,d){const prevZ=ZID;try{townZoneSet(z,true);TW.objs=townObjs();TW.spots=null;TW.bub=null;if(ZID==='main'){townDecoSync();townPetsInit();townVisInit();townWalkerInit();townVillInit();}else{TW.pets=[];TW.vis=[];townVillInit();}townSetScene('town',x,y,d);townZoneUi();}catch(e){try{townZoneSet(prevZ,true);TW.objs=townObjs();townZoneUi();}catch(e2){}throw e;}}
function townZoneGo(z,x,y,d){if(!TW||TW.busy)return;townSnd('door');
 townFadeTo(()=>{townZoneSwitch(z,x,y,d);try{toast('📍 '+(ZNAME[ZID]||ZID));}catch(e){}},ok=>{if(!ok)try{toast('맵 이동 중 문제가 생겨 돌아왔어요');}catch(e){}else{townNearIntro();townFirstCheck();}});}
function townZxIntro(){return(ZX[ZID]||[]).map(e=>e.xs?({id:'zx_'+ZID+'_'+e.to,x:(e.xs[0]+e.xs[1])/2,y:e.y,ax:e.xs[0]*T+8,ay:e.y*T-8,r:4.5,text:e.intro}):({id:'zx_'+ZID+'_'+e.to,x:e.x,y:(e.ys[0]+e.ys[1])/2,ax:e.x*T,ay:(e.ys[0]-1)*T-8,r:4.5,text:e.intro}));}
// ---- 건물마다 하는 일 (센터 메뉴를 나눴어요) ----
const BMENU={
 center:{ic:'🏥',n:'포켓몬 센터',tag:'도감·덱',d:'포켓몬을 모으고 덱을 꾸리는 곳이에요',items:[['dex','📖','도감','모은 포켓몬 보기'],['pack','🎴','카드팩 열기','새 카드 얻기'],['deck','🃏','덱 짜기','배틀용 카드 정하기'],['rescue','💖','포켓몬 구출','포켓몬 구하러 가기']]},
 school:{ic:'🏫',n:'훈련소',tag:'공부',d:'공부하고 내 실력을 확인하는 곳이에요',items:[['grow','📊','나의 학습 기록','내 공부 기록 보기'],['map','🗺️','학습 지도','단원별 내 실력']]},
 arena:{ic:'🏟️',n:'경기장',tag:'대결',d:'다른 트레이너와 겨루는 곳이에요',items:[['league','🏆','배틀 리그','리그에 도전'],['pvp','⚔️','친구 대전','친구와 대결']]},
 hall:{ic:'🏛️',n:'기념관',tag:'성장',d:'트레이너로 성장한 기록을 모으는 곳이에요',items:[['ach','🏅','업적 메달','받은 메달·도전할 메달'],['season','📅','시즌','시즌 도전과 보상'],['card','🪪','트레이너 카드','내 트레이너 카드'],['skill','🛡️','트레이너 스킬','스킬 배우기']]},
 obs:{ic:'🔭',n:'천문대',tag:'스토리',d:'별빛 아래서 이야기가 시작되는 곳이에요',items:[['story','🌌','스토리 모드','별빛 이야기 이어하기']]}};
function townBuildMenu(id){const B=BMENU[id];if(!B||!TW)return;TW.held.length=0;const acts={_close:()=>closeM(),x:()=>closeM()};
 const run={train:()=>startTraining(),story:()=>scLaunch(),skill:()=>renderTrainerSkills(),rec:()=>townRecGo(),wrong:()=>townWrongGo(),warmup:()=>window.startWarmup&&window.startWarmup()};
 const items=townLearnItems(id).concat(B.items).filter(i=>i[0]==='cal'||i[0]==='review'||run[i[0]]||(typeof NAV!=='undefined'&&typeof NAV[i[0]]==='function'));
 let headerHtml='';
 if(id==='center'){
  const flOn=townMeta().follow!==0;
  let pid=25,pName='파트너',pBond=0;
  try{pid=partnerId();if(MON[pid])pName=MON[pid].name;if(typeof bondOf==='function')pBond=bondOf(pid);}catch(e){}
  acts.go_partner=()=>{closeM();if(typeof partnerPicker==='function')partnerPicker(()=>{townFollowSync(true);try{if(typeof t2Tick==='function')t2Tick(performance.now()+999);}catch(e){}});};
  acts.go_follow=()=>{const tm=townMeta();tm.follow=(tm.follow===0)?1:0;autoSave();closeM();townFollowSync(true);try{sfx('tap');toast(tm.follow!==0?`🐾 ${pName}이(가) 뒤를 따라다녀요!`:'🐾 포켓몬 따라다니기를 껐어요');}catch(e){}try{if(typeof t2Tick==='function')t2Tick(performance.now()+999);}catch(e){}townBuildMenu('center');};
  const pImg=(typeof monImg==='function')?monImg(pid):'❤️';
  headerHtml=`<div class=tProfCard><div class=tProfImg>${pImg}</div><div class=tProfInfo><b>파트너 · ${esc(pName)}</b><small>함께 푼 문제 ${pBond}개</small></div><div class=tProfBtns><button type=button class="btn ghost sm" data-a="go_partner">변경</button><button type=button class="btn ${flOn?'green sel':'ghost'} sm" data-a="go_follow">🐾 ${flOn?'동행 ON':'동행 OFF'}</button></div></div>`;
 }
 const packs=(S.meta&&S.meta.packs|0)||0;
 const ownStr=(typeof ownCount==='function'&&typeof MON_IDS!=='undefined')?`${ownCount()} / ${MON_IDS.length}마리`:'모은 포켓몬 보기';
 const bindAct=i=>{
  if(i[0]==='cal')return ()=>{closeM();townCalendar();};
  if(i[0]==='review')return ()=>{closeM();if(typeof window.showReviewJoin==='function')window.showReviewJoin();else toast('복습 기능을 불러오지 못했어요');};
  if(i[0]==='pvp'&&t2On())return ()=>{closeM();t2PvpPick();};
  return ()=>{closeM();townLeave(()=>{ac&&ac();(run[i[0]]||NAV[i[0]])();});};
 };
 let heroHtml='';
 const restItems=[];
 items.forEach(i=>{
  acts['go_'+i[0]]=bindAct(i);
  if(i[0]==='train'){
   heroHtml=`<button class="btn green wmBtn wmTrain" style="width:100%;margin-bottom:7px" data-a="go_${i[0]}"><span class=wmIc>${i[1]}</span><span class=wmTx><b>${i[2]}${i[4]?' <em class=wmNew>오늘!</em>':''}</b><small>${i[3]}</small></span></button>`;
  }else{
   let sub=i[3],tag='';
   if(id==='center'){
    if(i[0]==='dex')sub=ownStr;
    if(i[0]==='pack'&&packs>0){sub=`열 수 있는 카드팩 ${packs}개`;tag=`<span class=tCardTag>${packs}개</span>`;}
   }else if(i[0]==='review'&&i[4]){
    tag='<span class=tCardTag>진행 중</span>';
   }
   const cls=i[0]==='review'&&i[4]?'gold':(id==='center'&&i[0]==='pack'&&packs>0?'gold':'ghost');
   restItems.push(`<button class="btn ${cls} tCardBtn" data-a="go_${i[0]}"><span class=tCardIc>${i[1]}</span><span class=tCardTx><b>${i[2]}</b><small>${sub}</small></span>${tag}</button>`);
  }
 });
 let tradeHtml='';
 if(id==='center'&&typeof window.MONTRADE==='object'&&window.MONTRADE&&typeof window.MONTRADE.home==='function'){
  acts.go_trade=()=>{closeM();window.MONTRADE.home();};
  tradeHtml=`<button class="btn ghost tCardBtn" style="width:100%;margin-top:7px" data-a="go_trade"><span class=tCardIc>🔄</span><span class=tCardTx><b>포켓몬 교환</b><small>친구와 방 코드로 포켓몬을 주고받아요</small></span></button>`;
 }
 const gridHtml=restItems.length?(restItems.length===1?`<div class=wmList>${restItems[0]}</div>`:`<div class=tCardGrid>${restItems.join('')}</div>`):'';
 const bodyHtml=(heroHtml||gridHtml)?(heroHtml+gridHtml):'<p class=mut style="text-align:center">준비 중이에요</p>';
 M(`<h2>${B.ic} ${B.n}</h2><p class=mut style="text-align:center;font-size:13px;margin:2px 0 8px">${B.d}</p><div style="max-height:60vh;overflow-y:auto;padding:2px">${headerHtml}${bodyHtml}${tradeHtml}</div><div class="mbtns"><button class="btn gold" data-a=x>마을로 돌아가기</button></div>`,acts,{wide:id==='center'||id==='school'||restItems.length>=4});}
// ---- 지도: 어디에 뭐가 있는지 보고 바로 가요 ----
const PLACES=[
 {id:'center',z:'main',ic:'🏥',n:'포켓몬 센터',d:'도감 · 카드팩 · 덱 · 구출'},
 {id:'school',z:'main',ic:'🏫',n:'훈련소',d:'오늘의 훈련 · 복습 · 학습 기록'},
 {id:'castle',z:'main',ic:'🏰',n:'끝없는 모험의 성',d:'혼자 또는 친구와 모험'},
 {id:'arcade',z:'main',ic:'🎮',n:'오락실',d:'포켓몬 점프'},
 {id:'home',z:'main',ic:'🏠',n:'내 집',d:'가구 꾸미기'},
 {id:'shop',z:'main',ic:'🛒',n:'상점',d:'코인으로 쇼핑',xy:[13,22]},
 {id:'plaza',z:'main',ic:'🗿',n:'마을 광장',d:'동상 세우기',xy:[13,14]},
 {id:'hackarena',z:'east',ic:'⚡',n:'아레나',d:'도감 해킹 배틀 바로 도전'},
 {id:'dungeon',z:'dungeon',ic:'🌀',n:'보스 던전',d:'유적 포탈에서 보스전 도전'},
 {id:'wild',z:'wild',ic:'🌿',n:'야생 풀밭',d:'풀숲에서 야생 포켓몬 만나기',xy:[16,10]},
 {id:'arena',z:'east',ic:'🏟️',n:'경기장',d:'배틀 리그 · 친구 대전'},
 {id:'hall',z:'west',ic:'🏛️',n:'기념관',d:'업적 메달 · 시즌 · 트레이너 카드 · 스킬'},
 {id:'obs',z:'west',ic:'🔭',n:'천문대',d:'스토리 모드'},
 {id:'friends',z:'friends',ic:'🏘️',n:'친구 마을',d:'집 터 4곳 · 친구 집 놀러 가기',xy:[17,18]}];
function townBagMenu(){if(!TW||TW.D.on)return;TW.held.length=0;townCoinSync(true);
 const m=S.meta||{},t=townMeta(),acts={_close:()=>closeM(),x:()=>closeM()};
 const en=(()=>{try{return typeof gdEnergy==='function'?gdEnergy(m):0;}catch(e){return 0;}})();
 const bt=(()=>{try{return typeof ballTotal==='function'?ballTotal():0;}catch(e){return 0;}})();
 const tk=(()=>{try{return typeof bossTickets==='function'?bossTickets():0;}catch(e){return 0;}})();
 const topRes=[
  {ic:'🪙',n:'마을 코인',v:(t.coin.bal|0)+'개'},
  {ic:'🟡',n:'로비 코인',v:(m.coins|0)+'개'},
  {ic:'🍬',n:'사탕',v:(m.candy|0)+'개'}
 ];
 const res=[
  {ic:'🎴',n:'카드팩',v:(m.packs|0)+'개'},
  {ic:'🔴',n:'포켓볼',v:bt+'개',act:'balls'},
  {ic:'⚡',n:'정원 에너지',v:en},
  {ic:'✨',n:'별가루',v:(m.dust|0)},
  {ic:'🔷',n:'레벨 포인트',v:(m.lp|0)},
  {ic:'🎟️',n:'보스 티켓',v:tk+'장'}
 ];
 const topCards=topRes.map(r=>`<div class="tBagItem tBagHi"><span class=tBagIc>${r.ic}</span><span class=tBagTx><small>${r.n}</small><b>${r.v}</b></span></div>`).join('');
 const cards=res.map(r=>{
  if(r.act==='balls')acts.balls=()=>{closeM();if(typeof showBallBag==='function')showBallBag();};
  return `<div class=tBagItem${r.act?' data-a=balls style="cursor:pointer"':''}><span class=tBagIc>${r.ic}</span><span class=tBagTx><small>${r.n}${r.act?' (상세)':''}</small><b>${r.v}</b></span></div>`;
 }).join('');
 let ballsHtml='';
 try{if(typeof BALL_ORDER!=='undefined'&&typeof ballN==='function'){
  const owned=BALL_ORDER.map(k=>({k,b:BALLS[k],n:ballN(k)})).filter(x=>x.n>0);
  if(owned.length)ballsHtml=`<div class=tiH>🔴 보유 포켓볼</div><div class=tiBag>${owned.map(x=>`<span class=on title="${esc(x.b.n)}">${typeof ballIcon==='function'?ballIcon(x.k,1):'🔴'}<small>${x.n}</small></span>`).join('')}</div>`;
 }}catch(e){}
 let exHtml='';
 try{exHtml=townExploreHtml();}catch(e){}
 M(`<h2>🎒 내 가방</h2><div style="max-height:62vh;overflow-y:auto;padding:2px"><div class=tBagTop>${topCards}</div><div class=tBagGrid>${cards}</div>${ballsHtml}${exHtml}</div><div class="mbtns">${bt>0?'<button class="btn ghost" data-a=balls>포켓볼 자세히</button>':''}<button class="btn ghost" data-a=x>닫기</button></div>`,acts,{wide:true});}
function townWorldMap(){if(!TW||TW.D.on||TW.scene==='arcade')return;TW.held.length=0;const acts={_close:()=>closeM(),x:()=>closeM()};
 const quick=[['home','🏠','내 집'],['plaza','🗿','광장'],['school','🏫','훈련소'],['shop','🛒','상점']];
 const quickHtml=quick.map(q=>{acts['qtp_'+q[0]]=()=>{closeM();townTeleport(q[0]);};return `<button type=button class="btn ghost tQuickBtn" data-a="qtp_${q[0]}"><span>${q[1]}</span><b>${q[2]}</b></button>`;}).join('');
 const grp=[['main','🏘️ 마을 중심'],['dungeon','▲ 북쪽 길 · 보스 던전'],['wild','▼ 남쪽 길 · 야생 풀밭'],['east','▶ 동쪽 길 · 배틀 광장'],['west','◀ 서쪽 길 · 별빛 언덕'],['friends','▶ 아랫길 · 친구 마을']];
 const curLoc=TW.scene==='home'?'내 집':TW.scene==='fhome'?'친구 집':(ZNAME[ZID]||ZID);
 const html=grp.map(([z,t])=>{const here=(TW.scene==='town'&&ZID===z);return `<div class="wmH${here?' twmHereH':''}">${t}${here?' <span class=tCardTag>현재 구역</span>':''}</div>`+PLACES.filter(p=>p.z===z).map(p=>{acts['tp_'+p.id]=()=>{closeM();townTeleport(p.id);};
  return `<button class="btn ghost wmBtn${here?' twmHere':''}" data-a="tp_${p.id}"><span class=wmIc>${p.ic}</span><span class=wmTx><b>${p.n}</b><small>${p.d}</small></span></button>`;}).join('');}).join('');
 M(`<h2>🗺️ 마을 지도</h2><p class=mut style="text-align:center;font-size:13px;margin:2px 0 6px">누르면 바로 이동해요 · 📍 지금 위치: <b>${esc(curLoc)}</b></p><div style="max-height:60vh;overflow-y:auto;padding:2px"><div class=tSecH>⭐ 자주 가는 곳</div><div class=tQuickRow>${quickHtml}</div><div class=twmGrid>${html}</div></div><div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,acts,{wide:true});}
function townTeleport(id){if(!TW||TW.busy)return;const P=PLACES.find(p=>p.id===id)||{z:'main'};let x,y;
 if(P.xy){x=P.xy[0];y=P.xy[1];}else{const b=(ZB[P.z]||[]).find(b=>b.id===id);if(!b)return;const d=bDoor(b);x=d.x;y=d.y+1;}
 townFadeTo(()=>{if(P.z!==ZID||TW.scene!=='town')townZoneSwitch(P.z,x,y,0);else townSetScene('town',x,y,0);townZoneUi();},ok=>{if(!ok)try{toast('맵 이동 중 문제가 생겨 돌아왔어요');}catch(e){}else townNearIntro();});}
// ---- 새 건물 그림 (가이드 v1: 5단계 램프 · 왼쪽 위 빛 · 검은 윤곽선 없음) ----
function townWorldSpr(b){const k='w'+b.id;if(SPR[k])return SPR[k];
 const pw=b.w*T,ph=b.h*T,PL=8,PT=40,PR=12,PB=6,lights=[],win=[];
 const cv=mk(pw+PL+PR,ph+PT+PB,(g,R0)=>{const R=(c,x,y,w,h)=>R0(c,x+PL,y+PT,w,h);
  {g.fillStyle='rgba(28,40,70,.13)';g.beginPath();g.ellipse(PL+pw/2,PT+ph+1.5,pw/2,3,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(28,40,70,.20)';g.beginPath();g.ellipse(PL+pw/2,PT+ph+1.5,pw/2*.72,2,0,0,Math.PI*2);g.fill();} // 바닥 그림자: 직사각형+오른쪽 세로 띠 → 타원 (폴백 경로)
  ({arena:townArenaDraw,hall:townHallDraw,obs:townObsDraw})[b.kind](R,g,b,pw,ph,lights);});
 cv.ox=PL;cv.oy=PT;cv.win=win;cv.lights=lights;return SPR[k]=cv;}
function townArenaDraw(R,g,b,pw,ph,lights){const st=ramp('#d9c9a6'),wd=SK.R.wood,rd=ramp('#e5534b'),bl=ramp('#4f82da'),dk='#2a2440',dxp=b.dc*T;
 R(st.d2,0,16,pw,ph-16);R(st.m,1,17,pw-2,ph-20);R(st.l,1,17,3,ph-20);R(st.d,pw-5,17,4,ph-20);                                  // 큰 벽
 R(st.d2,-2,10,pw+4,8);R(st.l,-1,10,pw+2,2);R(st.m,-1,12,pw+2,4);R(st.d,-1,16,pw+2,2);                                        // 아래 처마
 R(st.d2,10,2,pw-20,9);R(st.m,11,3,pw-22,6);R(st.l,11,3,pw-22,1);R(st.d,11,8,pw-22,1);for(let x=14;x<pw-14;x+=9)R(st.d,x,4,1,5);   // 위쪽 관중석 줄
 R(st.d2,8,0,pw-16,3);R(st.h,9,0,pw-18,1);                                                                                     // 맨 위 테두리
 [[12],[36],[pw-26],[pw-50]].forEach(([x])=>{R(dk,x+1,34,12,30);R(dk,x+2,32,10,2);R(dk,x+4,30,6,2);R('#3a3350',x+3,40,8,24);R(st.d2,x,34,1,30);R(st.l,x+13,34,1,30);lights.push({x:x+3,y:38,w:8,h:22});}); // 아치 4개
 R(st.d2,dxp-6,28,28,ph-28);R(dk,dxp-3,32,22,ph-32);R(dk,dxp-1,30,18,3);R(wd.d2,dxp,36,16,ph-36);R(wd.m,dxp+1,37,14,ph-37);R(wd.l,dxp+1,37,4,ph-37);R(wd.d,dxp+8,37,1,ph-37);R(SK.R.gold.h,dxp+11,ph-14,2,3); // 가운데 큰 문
 const cx=dxp+8,cy=22,rr=7;for(let yy=-rr;yy<=rr;yy++)for(let xx=-rr;xx<=rr;xx++){const d=Math.hypot(xx+.5,yy+.5);if(d<=rr)R(d>rr-1.2?'#7b1f2c':(yy<0?'#ff4d5a':'#ffffff'),cx+xx,cy+yy,1,1);}
 R('#7b1f2c',cx-rr,cy,rr*2+1,1);R('#ffffff',cx-2,cy-2,5,5);R('#7b1f2c',cx-2,cy-2,5,1);R('#7b1f2c',cx-2,cy+2,5,1);R('#7b1f2c',cx-2,cy-2,1,5);R('#7b1f2c',cx+2,cy-2,1,5);R('#d7dbe6',cx-1,cy-1,3,3);   // 몬스터볼 문장
 [[dxp-14],[dxp+30]].forEach(([x])=>{R(bl.d2,x,34,6,24);R(bl.m,x+1,34,4,23);R(bl.l,x+1,34,1,23);for(let i=0;i<6;i++)R(bl.d2,x+(i%2),58+((i/2)|0)*0,1,1);R('#ffd86a',x+2,40,2,6);});          // 파란 현수막
 [[14],[pw-14]].forEach(([x])=>{R(SK.R.iron.d2,x,-26,2,30);R(rd.m,x+2,-26,14,8);R(rd.l,x+2,-26,14,1);R(rd.d,x+2,-19,14,1);R('#ffffff',x+7,-24,4,4);});   // 깃발 2개
 [[dxp-10,ph-26],[dxp+26,ph-26]].forEach(([x,y])=>{R(wd.d2,x,y+3,2,6);R('#ff9a2a',x-1,y,4,4);R('#ffd23f',x,y,2,3);R('#fff6c4',x,y+1,1,1);lights.push({x:x+1,y:y+1,r:20,warm:1});});    // 횃불
 R(st.d2,0,ph-5,pw,5);R(st.m,1,ph-4,pw-2,4);R(st.l,1,ph-4,pw-2,1);R(st.d,1,ph-1,pw-2,1);                                     // 돌 기초
 if(SK.snow){R('#ffffff',8,-1,pw-16,2);R('#e3edf6',9,1,pw-18,1);R('#ffffff',-2,9,pw+4,2);}}
function townHallDraw(R,g,b,pw,ph,lights){const st=ramp('#e8e2d4'),gd=SK.R.gold,wd=SK.R.wood,dxp=b.dc*T,dk='#2a2440';
 R(st.d2,-6,ph-6,pw+12,6);R(st.m,-4,ph-9,pw+8,4);R(st.l,-4,ph-9,pw+8,1);R(st.d,-4,ph-6,pw+8,1);R(st.d2,-2,ph-12,pw+4,3);R(st.m,-1,ph-12,pw+2,2);                      // 계단
 R(st.d2,4,20,pw-8,ph-30);R(st.m,5,21,pw-10,ph-32);R(st.d,5,21,pw-10,ph-32);for(let y=22;y<ph-12;y+=4)R(st.m,5,y,pw-10,3);                                         // 뒷벽 (줄무늬)
 [[dxp+2,ph-13-18]].forEach(([x,y])=>{R(dk,x,y,12,18);R(wd.d2,x+1,y+1,10,17);R(wd.m,x+2,y+2,8,16);R(wd.l,x+2,y+2,2,16);R(wd.d,x+6,y+2,1,16);R(gd.h,x+8,y+9,1,2);});         // 문
 for(let i=0;i<6;i++){const x=6+i*((pw-20)/5|0);if(x>dxp-4&&x<dxp+14&&false)continue;R(st.d2,x,20,9,ph-32);R(st.m,x+1,20,7,ph-33);R(st.l,x+1,20,2,ph-33);R(st.h,x+1,20,1,ph-33);R(st.d,x+6,20,2,ph-33);R(st.d2,x-1,ph-14,11,3);R(st.d2,x-1,18,11,3);R(st.l,x-1,18,11,1);} // 기둥 6개
 R(st.d2,0,14,pw,6);R(st.l,0,14,pw,2);R(st.m,1,16,pw-2,3);R(st.d,0,19,pw,1);                                                                                         // 들보
 for(let y=0;y<15;y++){const hw=Math.round((y+1)/15*(pw/2+3)),x0=((pw/2)|0)-hw;R(st.d2,x0-1,y,hw*2+2,1);R(st.m,x0,y,hw*2,1);R(st.l,x0,y,Math.max(1,(hw*.45)|0),1);R(st.d,x0+hw*2-Math.max(2,(hw*.3)|0),y,Math.max(2,(hw*.3)|0),1);}
 R(st.d2,((pw/2)|0)-3,12,6,1);R(gd.d,((pw/2)|0)-5,6,10,7);R(gd.m,((pw/2)|0)-4,6,8,6);R(gd.h,((pw/2)|0)-4,6,3,5);R('#fff6c4',((pw/2)|0)-2,7,1,2);                                   // 박공 금장식(트로피)
 R(gd.d,((pw/2)|0)-1,13,2,1);for(let i=0;i<5;i++)R(gd.m,((pw/2)|0)-8+i*3+(i%2),3+(i%2),1,1);
 [[dxp-12],[dxp+30]].forEach(([x])=>{R(wd.d2,x+1,ph-28,2,6);R('#ff9a2a',x,ph-31,4,4);R('#ffd23f',x+1,ph-31,2,3);lights.push({x:x+2,y:ph-30,r:18,warm:1});});
 [[16,32],[pw-32,32]].forEach(([x,y])=>lights.push({x:x,y:y,w:3,h:12}));
 if(SK.snow){R('#ffffff',-2,12,pw+4,2);for(let y=0;y<13;y++){const hw=Math.round((y+1)/15*(pw/2+3));R('#ffffff',((pw/2)|0)-hw,y,Math.max(2,(hw*.3)|0),1);}}}
function townObsDraw(R,g,b,pw,ph,lights){const wl=ramp('#eef1f8'),dm=ramp('#4f82da'),st=SK.R.stone,wd=SK.R.wood,gd=SK.R.gold,dxp=b.dc*T,dk='#2a2440',cx=(pw/2)|0,cy=34,rr=31;
 R(wl.d2,4,44,pw-8,ph-44);R(wl.m,5,45,pw-10,ph-47);R(wl.l,5,45,5,ph-47);R(wl.h,5,45,1,ph-47);R(wl.d,pw-13,45,8,ph-47);R(wl.d2,pw-5,45,1,ph-47);                  // 흰 몸통
 for(let y=52;y<ph-6;y+=6)R(mixc('#eef1f8','#3d3a78',.08),6,y,pw-12,1);
 R(st.d2,0,ph-5,pw,5);R(st.m,1,ph-4,pw-2,4);R(st.l,1,ph-4,pw-2,1);R(st.d,1,ph-1,pw-2,1);                                                                      // 돌 기초
 for(let y=cy-rr;y<=cy+2;y++)for(let x=cx-rr;x<=cx+rr;x++){const dx=x-cx,dy=y-cy,d=Math.hypot(dx+.5,dy+.5);if(d>rr||dy>2)continue;const nx=dx/rr,ny=dy/rr,t=nx*.62+ny*.38;
  R(d>rr-1.1?dm.d2:t<-.5?dm.h:t<-.18?dm.l:t<.28?dm.m:t<.62?dm.d:dm.d2,x,y,1,1);}                                                                             // 파란 둥근 지붕
 for(let y=cy-rr+2;y<=cy;y++)if((y-cy)%6===0)for(let x=cx-rr+2;x<=cx+rr-2;x++){const d=Math.hypot(x-cx+.5,y-cy+.5);if(d<rr-2)R(dm.d,x,y,1,1);}
 R(st.d2,cx-rr-3,cy,rr*2+6,5);R(st.l,cx-rr-2,cy,rr*2+4,2);R(st.m,cx-rr-2,cy+2,rr*2+4,2);R(st.d,cx-rr-2,cy+4,rr*2+4,1);                                         // 둥근 띠
 R(dk,cx-4,cy-rr+4,9,rr-6);R('#1f2c58',cx-3,cy-rr+4,7,rr-6);R('#7ad7ff',cx-1,cy-rr+8,1,rr-14);lights.push({x:cx-3,y:cy-rr+6,w:7,h:rr-10});                        // 관측 틈
 for(let i=0;i<26;i++){const x=cx+2+i,y=cy-10-((i*.75)|0);R(i<3?'#9aa4bc':'#cdd3e2',x,y,4,3);R('#e7ebf5',x,y,4,1);R('#8a93ac',x,y+2,4,1);}R('#4f5878',cx+27,cy-30,5,4);R('#7ad7ff',cx+31,cy-31,2,2);   // 망원경
 R(st.d2,cx-3,cy-1,6,2);
 [[22,60],[pw-30,60]].forEach(([x,y])=>{R(wd.d2,x-1,y-1,10,10);R('#6aa3e8',x,y,8,8);R('#dff4ff',x,y,3,3);R(wd.d2,x+4,y,1,8);R(wd.d2,x,y+4,8,1);lights.push({x:x,y:y,w:8,h:8});}); // 창문
 R(dk,dxp+1,ph-24,14,19);R(wd.d2,dxp+2,ph-23,12,18);R(wd.m,dxp+3,ph-22,10,17);R(wd.l,dxp+3,ph-22,2,17);R(wd.d,dxp+8,ph-22,1,17);R(gd.h,dxp+11,ph-14,1,2);
 [[8,18],[pw-10,22],[pw-24,6]].forEach(([x,y])=>{R('#ffe9a0',x,y,1,1);R('#fff6c4',x+2,y+3,1,1);});for(let i=0;i<7;i++)R('#ffe9a0',cx-24+((i*17)%48),cy-26+((i*11)%22),1,1);   // 별빛
 [[dxp-8,ph-26],[dxp+24,ph-26]].forEach(([x,y])=>{R(wd.d2,x,y+3,2,6);R('#7ad7ff',x-1,y,4,4);R('#d8f6ff',x,y,2,3);lights.push({x:x+1,y:y+1,r:18});});
 if(SK.snow){for(let y=cy-rr;y<cy-rr+6;y++){const hw=Math.round(Math.sqrt(Math.max(0,rr*rr-(y-cy)*(y-cy))));R('#ffffff',cx-((hw*.6)|0),y,((hw*.6)|0)*2,1);}}}
Object.assign(window.townCoinApi,{zone:()=>ZID,zoneGo:townZoneGo,worldMap:townWorldMap,teleport:townTeleport,buildMenu:townBuildMenu});

// ===== 마을 모드: 출석 도장판 (이번 주 월~일) =====
// 도장은 기존 학습 기록(S.meta.days)에서 계산해요: 하루에 문제 5개 이상 풀면 도장 1개. 마을에는 '받은 보상'만 저장해요(t.cal).
const CAL_N=5,CAL_RW={3:10,5:20,7:40};
function townCalState(){const m=S.meta,t=townMeta(),now=typeof gameNow==='function'?gameNow():new Date(),dow=(now.getDay()+6)%7,mon=new Date(now);mon.setDate(now.getDate()-dow);
 const wk=today(mon),days=[],td=today();let n=0;
 for(let i=0;i<7;i++){const d=new Date(mon);d.setDate(mon.getDate()+i);const k=today(d),r=(m.days||{})[k],got=!!(r&&(r.n|0)>=CAL_N);if(got)n++;days.push({k,got,today:k===td,future:k>td});}
 if(t.cal.w!==wk){t.cal.w=wk;t.cal.got=[];} // 새 주가 되면 보상 기록을 비워요
 let st=0;{const d=typeof gameNow==='function'?gameNow():new Date();let r=(m.days||{})[today(d)];if(!(r&&(r.n|0)>=CAL_N))d.setDate(d.getDate()-1);while(((m.days||{})[today(d)]||{}).n>=CAL_N&&st<400){st++;d.setDate(d.getDate()-1);}}
 return{wk,days,n,streak:st,got:t.cal.got};}
function townCalReady(){try{const c=townCalState();return Object.keys(CAL_RW).some(k=>c.n>=+k&&!c.got.includes(+k));}catch(e){return false;}}
function townCalClaim(k){const rw=CAL_RW[k];if(!rw)return;const c=townCalState(),t=townMeta();if(c.n<k||c.got.includes(k))return;
 t.cal.got.push(k);t.coin.bal+=rw;t.coin.total+=rw;try{autoSave();sfx('ok');toast('🪙 +'+rw+' 코인! 도장 '+k+'개 보상');}catch(e){}if(TW)TW.qc=null;townCoinUi();closeM();townCalendar();}
function townCalendar(){if(!TW)return;TW.held.length=0;const c=townCalState(),acts={_close:()=>closeM(),x:()=>closeM()},NM=['월','화','수','목','금','토','일'];
 const boxes=c.days.map((d,i)=>`<div class="calD${d.today?' tdy':''}${d.got?' on':''}${d.future?' fut':''}"><span>${NM[i]}</span><b>${d.got?'⭐':d.today?'?':''}</b></div>`).join('');
 const rows=Object.keys(CAL_RW).map(k=>{k=+k;const done=c.got.includes(k),ok=c.n>=k;if(ok&&!done)acts['cl'+k]=()=>townCalClaim(k);
  return `<div class="calR"><span>도장 ${k}개</span><span class=calC>🪙 ${CAL_RW[k]}</span>${done?'<em>받았어요 ✓</em>':ok?`<button class="btn gold calB" data-a=cl${k}>받기</button>`:`<em class=mut>${k-c.n}개 더</em>`}</div>`;}).join('');
 M(`<h2>📅 이번 주 출석 도장판</h2><p class=mut style="text-align:center;font-size:13px;margin:2px 0 6px">하루에 문제 ${CAL_N}개 이상 풀면 도장 1개 · 🔥 연속 ${c.streak}일</p><div class=calG>${boxes}</div><div class=calRs>${rows}</div><div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}
Object.assign(window.townCoinApi,{cal:townCalState,calClaim:townCalClaim,calReady:townCalReady,calOpen:townCalendar});
// ===== 마을 모드: 학습 연결 (오늘의 추천 단원 · 틀린 문제 복습 의뢰) =====
// 기존 학습 기록(m.sk · m.wb)은 읽기만 해요. 마을에는 '오늘 추천을 눌렀는지'(t.learn.d)만 저장해요.
function townRecOk(){const q=(S.meta.questionMode||'math');return q==='math'||(q==='mix'&&(typeof mixModesOf!=='function'||mixModesOf(S.meta).includes('math')));} // 영어·국어 모드나 수학을 뺀 종합 모드에서는 수학 단원을 추천하지 않아요
function townWeak(){ // 약한 단원 하나 고르기: 정답률이 낮을수록 · 오래 안 풀었을수록 먼저
 const now=performance.now();if(townWeak.t&&now-townWeak.t<2000)return townWeak.c;let best=null;
 try{const m=S.meta;if(!townRecOk()||!m.gs)throw 0;const map=unitsWithSkills(),td=today();
  Object.keys(map).forEach(k=>{const sk=map[k];let c=0,x=0,st=0,last='';
   sk.forEach(s=>{const v=m.sk&&m.sk[s.id];if(v){c+=v.c|0;x+=v.x|0;st+=Math.min(5,v.st|0);if(v.last&&v.last>last)last=v.last;}});
   const n=c+x;if(n<6||st>=sk.length*5)return; // 시작했고 별을 다 못 모은 단원만
   const acc=c/n,days=last?Math.max(0,dayDiff(last,td)):0;if(!(acc<.8||days>=7))return;
   const score=(1-acc)*100+Math.min(30,days*2);if(!best||score>best.score)best={k,sk,acc,n,days,score};});
 }catch(e){best=null;}
 if(best){const[s,u]=best.k.split('|');best.nm=semName(s)+' '+u+'단원 '+((UNITS[s]||[])[u-1]||'');
  best.why=best.acc<.8?'정답률 '+Math.round(best.acc*100)+'%라서 한 번 더 다져요':best.days+'일 동안 안 풀었어요';}
 townWeak.c=best;townWeak.t=now;return best;}
function townDueList(){try{return wbDueList(S.meta,['math']);}catch(e){return [];}}
function townReviewDone(){try{const td=today();return wbList(S.meta).filter(e=>wbKindOf(e)==='math'&&e.lo===td).length;}catch(e){return 0;}}
function townReviewQuest(cl){ // 오답 노트에 복습할 문제가 있을 때만 나오는 세 번째 의뢰
 const cur=Math.min(3,townReviewDone()),due=townDueList().length,max=Math.min(3,cur+due);if(max<1)return null;
 return{id:'c',txt:'틀린 문제 복습 '+max+'개 맞히기',cur,max,rw:6,done:cur>=max,got:!!cl.c,sub:cur+'/'+max+' (훈련소 · 틀린 문제 복습)'};}
function townSchoolBadge(){try{if(!trainDone(S.meta)||townCalReady())return true;const t=townMeta();if(t.learn.d===today())return false;return !!(townWeak()||townDueList().length>0);}catch(e){return false;}}
function townLearnMark(){try{townMeta().learn.d=today();autoSave();}catch(e){}if(TW){TW.qc=null;}}
function townRecGo(){const w=townWeak();if(!w){toast('지금은 추천할 단원이 없어요. 오늘의 훈련을 해 봐요!');return;}townLearnMark();townLeave(()=>startTraining({pool:w.sk,n:8}));}
function townWrongGo(){const m=S.meta;let L=townDueList();if(!L.length)L=wbList(m).filter(e=>!e.d&&wbKindOf(e)==='math').sort((a,b)=>(b.n||1)-(a.n||1));
 const pick=L.slice(0,5);if(!pick.length){toast('다시 풀 문제가 없어요');return;}townLearnMark();townLeave(()=>startWrongBook(pick.map(e=>e.k)));}
function townLearnItems(id){const out=[];if(id!=='school')return out;
 let done=true,n=8;try{done=trainDone(S.meta);n=trainN();}catch(e){}
 out.push(['train','🔥','오늘의 훈련',done?'오늘 훈련 완료! 한 번 더 하면 사탕을 더 받아요':'문제 '+n+'개 · 카드팩 1개 받기',!done]);
 if(typeof window.startWarmup==='function')out.push(['warmup','⚡','60초 몸풀기','1분 동안 빠르게 감 잡기']);
 if(typeof window.showReviewJoin==='function'){const rv=!!(S.rev&&S.rev.active);out.push(['review','📚','선생님 복습하기',rv?'진행 중 · 바로 복습 문제 풀기':'선생님 방 번호 4자리로 실시간 복습',rv]);}
 if(townRecOk()){const w=townWeak();out.push(['rec','🎯','오늘의 추천 단원',w?w.nm+' · '+w.why:'아직 추천할 단원이 없어요. 오늘의 훈련부터 해 봐요']);}
 let open=0;try{open=wbList(S.meta).filter(e=>!e.d&&wbKindOf(e)==='math').length;}catch(e){}const due=townDueList().length;
 if(open)out.push(['wrong','📝','틀린 문제 복습 ('+(due||open)+'개)',due?'한 번에 5개씩만 해요 · 복습 의뢰 코인도 채워져요':'다시 풀 때가 된 문제는 없지만 연습할 수 있어요']);
 try{const c=townCalState();out.push(['cal','📅','출석 도장판','이번 주 '+c.n+'/7 · 연속 '+c.streak+'일'+(townCalReady()?' · 받을 보상이 있어요!':'')]);}catch(e){}
 return out;}
Object.assign(window.townCoinApi,{weak:townWeak,dueN:()=>townDueList().length,reviewQuest:townReviewQuest,schoolBadge:townSchoolBadge,learnItems:townLearnItems});
// ===== 마을 모드: 친구와 함께 의뢰 (2인 마을 · 둘이 오늘 맞힌 문제를 합쳐요) =====
// 서로의 '오늘 맞힌 문제 수' 숫자 하나만 걸음 정보에 실어 보내요. 코인은 각자 자기 기기에서 한 번만 받아요.
const CO_GOAL=20,CO_MIN=5,CO_RW=8;
function townCoCnt(){try{return Math.min(30,((S.meta.days||{})[today()]||{}).c|0);}catch(e){return 0;}}
function townCoState(){const c=townMeta().co,d=today();if(c.d!==d){c.d=d;c.got=0;}return c;}
function townCoSum(){const L=(typeof t2Peers==='function'&&T2&&T2.foe)?t2Peers():(T2&&T2.foe?[T2.foe]:[]),cl=L.map(f=>Number.isInteger(f.cc)?Math.max(0,Math.min(30,f.cc)):0),fr=cl.reduce((a,b)=>a+b,0),me=townCoCnt(),n=cl.length+1,goal=CO_GOAL/2*n;
 return{me,fr,sum:me+fr,goal,n,list:L.map((f,i)=>[f.name||'친구',cl[i]]),ok:me+fr>=goal&&me>=CO_MIN&&cl.every(v=>v>=CO_MIN)};}
function townCoNotify(){try{if(!t2On())return;const c=townCoState(),s=townCoSum();if(!s.ok||c.got||T2.coN===c.d)return;T2.coN=c.d;
 toast('🤝 함께 의뢰 달성! 💬 친구 메뉴에서 코인을 받아요');sfx('ok');}catch(e){}}
function townCoClaim(){const c=townCoState(),s=townCoSum();if(c.got||!s.ok)return;c.got=1;const k=townMeta().coin;k.bal+=CO_RW;k.total+=CO_RW;
 try{autoSave();sfx('ok');toast('🤝 +'+CO_RW+' 코인! 함께해서 더 즐거워요');}catch(e){}townCoinUi();}
function townCoMenu(){if(!t2On())return;TW.held.length=0;const c=townCoState(),s=townCoSum(),acts={_close:()=>closeM(),x:()=>closeM(),back:()=>{closeM();t2SayMenu();},claim:()=>{townCoClaim();closeM();townCoMenu();}};
 const nm=s.list.map(([a,b])=>esc(a)+' <b>'+b+'</b>').join(' + '),pct=Math.min(100,Math.round(s.sum/s.goal*100));
 M(`<h2>🤝 함께 의뢰</h2><p style="text-align:center;margin:4px 0 8px">오늘 <b>${s.n===2?'둘':s.n+'명'}이 합쳐서 ${s.goal}문제</b> 맞히기!<br><span class=mut style="font-size:12.5px">(각자 ${CO_MIN}문제 이상 · 훈련소에서 풀어요)</span></p>`+
  `<div style="background:rgba(0,0,0,.12);border-radius:999px;height:14px;overflow:hidden"><div style="width:${pct}%;height:100%;background:#ffd23f"></div></div>`+
  `<p style="text-align:center;margin:8px 0">나 <b>${s.me}</b> + ${nm} = <b>${Math.min(s.sum,99)}</b>/${s.goal}</p>`+
  `<div class="mbtns">${c.got?'<button class="btn ghost" disabled>🪙 오늘 보상 받았어요</button>':s.ok?'<button class="btn gold" data-a=claim>🪙 +'+CO_RW+' 코인 받기</button>':'<button class="btn ghost" disabled>아직 목표 전이에요</button>'}<button class="btn ghost" data-a=back>뒤로</button></div>`,acts);}
Object.assign(window.townCoinApi,{coMenu:townCoMenu,coSum:townCoSum,coClaim:townCoClaim});
// ===== 마을 모드: 선생님 화면 '🏘️ 마을 활동' (학생 저장 코드에서 읽기만 해요 · 아무것도 바꾸지 않아요) =====
function townTeacherRow(m){const t=(m&&m.town&&typeof m.town==='object')?m.town:{},c=(t.coin&&typeof t.coin==='object')?t.coin:{},days=(m&&m.days)||{},td=today();
 const tot=Math.max(0,c.total|0);let lv=1;for(let i=0;i<LVS.length;i++)if(tot>=LVS[i])lv=i+1;
 const now=typeof gameNow==='function'?gameNow():new Date(),dow=(now.getDay()+6)%7,mon=new Date(now);mon.setDate(now.getDate()-dow);let wk=0;const wd=[];
 for(let i=0;i<7;i++){const d=new Date(mon);d.setDate(mon.getDate()+i);const k=today(d),r=days[k],ok=!!(r&&(r.n|0)>=CAL_N);if(ok)wk++;wd.push(ok?'●':(k>td?'·':'○'));}
 let st=0;{const d=typeof gameNow==='function'?gameNow():new Date();if(!((days[today(d)]||{}).n>=CAL_N))d.setDate(d.getDate()-1);while((days[today(d)]||{}).n>=CAL_N&&st<400){st++;d.setDate(d.getDate()-1);}}
 const ln=(t.learn&&typeof t.learn.d==='string')?t.learn.d:'';
 return{name:String((m&&m.name)||'(이름 없음)'),town:t.mode==='town',lv,tot,wk,wd:wd.join(''),st,today:((days[td]||{}).n|0),learn:ln,learnToday:ln===td,ach:t.ach&&typeof t.ach==='object'?Object.keys(t.ach).length:0};}
function townTeacherHTML(metas){if(!metas||!metas.length)return'';const R=metas.map(townTeacherRow),n=R.length,on=R.filter(r=>r.town).length,lt=R.filter(r=>r.learnToday).length,td=R.filter(r=>r.today>0).length;
 const row=r=>`<tr><td>${esc(r.name)}</td><td>${r.town?'🏘️ 마을':'<span class=mut>기본 화면</span>'}</td><td>Lv ${r.lv} <span class=mut>(🪙${r.tot})</span></td><td style="letter-spacing:2px">${r.wd}</td><td>${r.wk}/7 · 🔥${r.st}일</td><td>${r.today}</td><td>${r.learn?(r.learnToday?'<b>오늘</b>':esc(r.learn.slice(5).replace('-','/'))):'<span class=mut>없음</span>'}</td><td>${r.ach}</td></tr>`;
 return`<div class=panel><h2>🏘️ 마을 활동</h2><p class=mut style="font-size:13.5px;line-height:1.6;margin:4px 0 8px">전체 ${n}명 중 <b>마을 화면 ${on}명</b> · 오늘 푼 학생 <b>${td}명</b> · 오늘 훈련소 이용 <b>${lt}명</b><br>출석 ●=하루 ${CAL_N}문제 이상 푼 날, ○=못 푼 날, ·=아직 안 온 날 (월~일)</p>
 <div style="overflow-x:auto"><table class=rep><tr><th>닉네임</th><th>시작 화면</th><th>마을 레벨</th><th>이번 주 (월~일)</th><th>출석·연속</th><th>오늘 푼 문제</th><th>마지막 훈련소 이용</th><th>마을 업적</th></tr>${R.map(row).join('')}</table></div></div>`;}
window.townTeacherHTML=townTeacherHTML;
// ===== 마을 모드: 주민 NPC 대사 · 배치 (상황별 대사 + 안 겹치게 고르기) =====
// 대사 한 줄 = [글, 조건키]. 조건이 없으면 항상 나올 수 있는 '기본 대사'예요.
// 글 안의 {n}=내 이름 · {mon}=파트너 · {c}=오늘 맞힌 수 · {st}=연속 출석 · {n:은는} 처럼 조사도 붙일 수 있어요.
// 조건키: am/noon/eve/night(시간대) · z0(오늘 아직 0문제) · z1(오늘 시작) · big(오늘 10개↑) · ace(정답률↑) · tough(어려워함)
//        st1/st3(연속 출석) · rich/poor(코인) · lv1/lv3(마을 레벨) · dex0/dex(도감) · due(복습 쌓임) · weak(약한 단원) · snow/autumn(계절)
//        qr(받을 의뢰 보상 있음) · fri(친구와 함께) · first(처음 말 걸 때) · wkend(주말)
const NL={
 // ── 오늘의 의뢰 NPC 5명 (하루에 한 명씩 마을 광장 근처에 서 있어요)
 '박사님':[['안녕! 오늘도 공부 열심히 하고 있구나.'],['나는 포켓몬 박사야. 의뢰가 있단다!'],['{mon}와 함께 다니면 포켓몬 연구가 더 즐거워진단다.'],['궁금한 건 바로 물어보렴. 모르는 걸 알아가는 게 공부의 시작이야.'],
  ['좋은 아침이야! 아침 공기를 마시면 머리가 맑아진단다.','am'],['낮에는 연구하기 딱 좋은 시간이지. 너는 어때?','noon'],['저녁노을이 참 예쁘구나. 오늘 하루도 수고했어.','eve'],['이렇게 늦은 밤에도 나오다니! 너무 늦지 않게 쉬렴.','night'],
  ['{c}문제나 맞혔구나! 박사도 깜짝 놀랐단다.','z1'],['오늘은 아직 연구 노트가 비어 있어. 훈련소부터 가 볼까?','z0'],['{st}일 연속이라니, 정말 꾸준한 연구원이구나!','st3'],['의뢰를 다 해냈네! 보상을 받아 가렴.','qr'],['도감이 점점 채워지는구나. 박사도 뿌듯하단다.','dex'],['처음 만났구나, {n}! 앞으로 잘 부탁해.','first']],
 '요리사 마루':[['어서 와요! 맛있는 걸 만들려면 재료가 필요해요.'],['오늘의 의뢰를 확인해 볼래요?'],['냄새 맡아 봐요, 오늘 수프가 아주 잘 됐어요.'],['요리도 공부도 순서대로 차근차근이 중요해요.'],
  ['아침은 꼭 챙겨 먹어야 해요. 그래야 머리가 잘 돌아가요!','am'],['점심 준비로 바쁜 시간이에요. 같이 먹을래요?','noon'],['저녁 메뉴는 뭘로 할까요? 고민이에요.','eve'],['야식은 안 돼요. 대신 따뜻한 우유 한 잔!','night'],
  ['{c}문제를 맞혔다니, 오늘은 특별 디저트를 드려야겠어요!','z1'],['배가 고프면 공부가 안 돼요. 오늘 첫 훈련 전에 간식 어때요?','z0'],['{st}일 연속이라니! 꾸준함이 최고의 양념이에요.','st3'],['코인이 두둑하네요. 상점에서 근사한 걸 골라 봐요!','rich'],['눈이 오니까 따끈한 호빵이 생각나요. ⛄','snow'],['처음 보는 얼굴이네요, {n}! 단골이 되어 주세요.','first']],
 "음유시인 리라":[["기타를 치면 마을이 다 노래해요. 들어 봐요!"], ["도와주면 코인을 줄게요!"], ["노래에도 박자가 있어요. 수학이랑 똑같아요, 박자만 맞추면 돼요!"], ["잠깐만요, 거기 서 보세요. 노래에 딱 어울려요!"], ["아침 새소리가 제일 좋은 반주예요.", "am"], ["한낮에는 신나는 곡이 잘 어울려요.", "noon"], ["노을 질 때 부르는 노래가 제일 좋아요!", "eve"], ["밤하늘 아래 기타 치는 게 로망이에요. 별은 어떻게 노래할까요?", "night"], ["{c}문제 맞힌 {n}의 얼굴이 반짝반짝해요. 노래로 만들어 주고 싶어요!", "z1"], ["아직 조용한 아침이네요. 첫 훈련으로 하루의 리듬을 시작해요!", "z0"], ["낙엽 밟는 소리도 리듬이 있어요. 바스락바스락. 🍂", "autumn"], ["눈 덮인 마을은 조용한 노래 같아요. ☃️", "snow"], ["{mon}도 제 노래를 좋아하나요? 같이 불러요!"], ["처음 만났네요! 저는 리라예요, {n}.", "first"]],
 '마법사 루미':[['후후, 오늘의 별자리가 말해 줘요.'],['작은 부탁이 하나 있어요. ✨'],['마법의 비밀은 연습이에요. 공부랑 똑같죠?'],['{mon}에게서 따뜻한 기운이 느껴져요. 좋은 파트너예요.'],
  ['아침 이슬로 마법약을 만들었어요. 한 모금 마셔 볼래요?','am'],['낮에는 마법이 조금 약해져요. 그래도 괜찮아요!','noon'],['노을이 질 때가 마법 부리기 제일 좋은 시간이에요.','eve'],['별이 가득한 밤이에요. 소원을 하나 빌어 봐요. 🌟','night'],
  ['{c}문제 정답! 마법 같은 실력이에요.','z1'],['오늘의 운세: 훈련소에 가면 좋은 일이 생겨요!','z0'],['{st}일 연속이라니, 정말 마법 같은 끈기예요.','st3'],['오늘은 어려워도 포기하지 마요. 마법은 마지막에 터지거든요.','tough'],['도감이 가득 차면 큰 마법이 열린다는 소문이 있어요.','dex'],['처음 만났죠, {n}? 별자리가 알려 줬어요.','first']],
 '탐험가 도리':[['모험을 떠나려면 준비가 필요해!'],['오늘의 의뢰, 해낼 수 있겠어?'],['지도를 보는 눈이 길러지면 어디든 갈 수 있어.'],['길을 잃어도 괜찮아. 다시 찾는 법을 배우면 되니까!'],
  ['동이 트면 출발이야! 모험가는 아침형이지.','am'],['한낮의 탐험은 물통이 필수야. 목 마르면 쉬어 가!','noon'],['해 지기 전에 숙소를 찾아야 해. 너도 슬슬 정리해 볼까?','eve'],['밤의 숲은 위험해. 오늘은 마을 근처만 다니자!','night'],
  ['{c}문제나 맞히다니, 베테랑 탐험가인걸!','z1'],['오늘은 아직 출발 전이네. 훈련소가 첫 번째 목적지야!','z0'],['{st}일 연속 탐험이라니, 대단한 체력이야!','st3'],['마을 곳곳이 반짝이는 곳이 있대. 잘 찾아봐!'],['도감을 채우는 건 가장 멋진 모험이야.','dex'],['처음 보는 모험가네! 나는 도리야, {n}.','first']],
 // ── 마을 주민 (마을 중심)
 "낚시꾼 해오":[["낚시하기 좋은 날이에요. 🎣"], ["오늘도 연못이 평화로워요."], ["물고기가 물면 심장이 두근두근해요!"], ["기다리는 것도 실력이에요. 낚시도 공부도 마찬가지죠."], ["저기 연못가에 큰 녀석이 산대요."], ["아침 물안개가 걷히면 입질이 와요!", "am"], ["점심 먹고 낮잠 자는 물고기도 있대요.", "noon"], ["노을 질 때 낚시가 제일 잘 돼요. 하늘이 분홍색이에요.", "eve"], ["밤낚시는 조용해서 좋은데, 너무 늦으면 안 돼요!", "night"], ["{c}문제나 풀었다고요? 대단해요!", "z1"], ["오늘은 {n}도 같이 낚시해 볼래요?", "z0"], ["{mon}랑 같이 낚으면 더 즐거울 거예요."], ["눈 오는 날 연못은 조용해요. 물고기도 추울까요?", "snow"], ["낙엽이 물에 떨어지면 물고기가 모여요. 🍂", "autumn"]],
 '꼬마 하준':[['나 달리기 엄청 빨라요! 따라와 봐요!'],['헥헥, 숨바꼭질 중이에요. 쉿!'],['어른들은 맨날 공부하래요. 근데 공부하면 포켓몬이 강해지죠?'],['저 구름은 꼭 피카츄처럼 생겼어요!'],['형, 누나, 같이 놀아요!'],
  ['아침부터 졸려요… 하암.','am'],['점심 먹고 또 놀 거예요!','noon'],['엄마가 곧 저녁 먹으러 오래요. 조금만 더 놀래요.','eve'],['밤인데 왜 안 자냐고요? 별 구경 중이에요!','night'],
  ['와, {c}문제나 맞혔어요? 나도 해 볼래요!','z1'],['안 풀었어요? 우리 같이 훈련소에 가요!','z0'],['눈이다! 눈싸움해요! ⛄','snow'],['{mon} 만져 봐도 돼요? 와, 귀여워!'],['코인 많네요! 나도 아이스크림 사 먹고 싶다…','rich']],
 '우체부 도담':[['편지 왔어요! … 아, 아직 도착 전이에요.'],['오늘도 마을 곳곳을 돌며 배달 중이에요.'],['빠르고 정확하게! 우체부의 약속이에요.'],['길이 많아서 외우기 힘들어요. 마을 지도는 꼭 챙겨 봐요.'],['다리가 튼튼해야 배달을 잘해요. 걷기는 최고의 운동이죠!'],
  ['아침 우편물을 분류하는 중이에요.','am'],['점심 배달까지 마치면 한숨 돌려요.','noon'],['저녁 배달이 마지막이에요. 힘내자!','eve'],['야근이에요… 그래도 별이 예쁘네요.','night'],
  ['{c}문제 맞힌 것도 기쁜 소식이네요. 소식은 빨리 전해야죠!','z1'],['{n}에게 올 편지는 아직 없어요. 오늘 훈련이 편지 대신이에요!','z0'],['{st}일 연속 출석이라니! 개근상을 우편으로 보내고 싶어요.','st3'],['눈 오는 날은 배달이 늦어져요. 그래도 힘내요! ⛄','snow']],
 '훈련소 선생님':[['어서 와요! 훈련소는 언제나 열려 있어요.'],['공부는 매일 조금씩이 가장 효과적이에요.'],['틀린 문제는 보물이에요. 다시 보면 실력이 쑥쑥 자라요.'],['모르겠으면 쉬운 문제부터 시작해도 괜찮아요.'],
  ['아침 공부는 머리에 쏙쏙 들어와요.','am'],['점심 먹고 잠깐 쉬었다가 시작해도 좋아요.','noon'],['저녁에는 짧게 복습만 해도 충분해요.','eve'],['밤늦게까지 하면 오히려 못 외워요. 일찍 자요!','night'],
  ['{c}문제나 맞혔네요! 오늘 정말 잘했어요.','z1'],['오늘 훈련은 아직이죠? 5문제만 해도 도장이 찍혀요!','z0'],['{st}일 연속이라니, 훈련소 모범생이에요!','st3'],['복습할 문제가 쌓여 있어요. 5개씩 천천히 해 봐요.','due'],['어려워도 괜찮아요. 천천히 하면 반드시 늘어요.','tough'],['정답률이 아주 좋아요! 한 단계 어려운 단원도 도전해 봐요.','ace'],['처음 왔군요, {n}! 오늘의 훈련부터 시작해 볼까요?','first']],
 '간호사 하나':[['포켓몬 센터에 어서 오세요!'],['아픈 포켓몬이 있으면 언제든 와 주세요.'],['포켓몬도 푹 쉬어야 힘이 나요.'],['카드팩은 센터에서 열어 볼 수 있어요.'],['{mon}가 건강해 보여요. 잘 돌보고 있군요!'],
  ['아침 건강 검진 시간이에요. 포켓몬도 기지개를 켜요!','am'],['점심시간에는 센터가 한가해요.','noon'],['저녁에 오는 포켓몬이 제일 피곤해 보여요.','eve'],['야간 당직이라 졸리지만 힘내고 있어요!','night'],
  ['{c}문제를 풀었군요! 머리도 잘 쉬어야 해요.','z1'],['아직 오늘 훈련 전이네요. 포켓몬이 기다리고 있어요.','z0'],['도감이 많이 모였네요. 대단해요!','dex'],['도감이 아직 비어 있네요. 풀숲에서 새 친구를 만나 봐요.','dex0'],['눈이 오네요. 감기 조심하세요! 🤧','snow'],['처음 오셨군요, {n}! 센터는 언제나 환영이에요.','first']],
 "할아버지 바우":[["허허, 오늘도 씩씩하구나."], ["벤치에 앉아서 마을 구경하는 게 낙이란다."], ["옛날엔 구구단을 노래로 외웠단다. 이삼 이, 이사 팔~"], ["건강이 최고야. 밥 잘 먹고 잘 자거라."], ["{mon}가 참 착하게 생겼구나."], ["아침 햇살을 쬐면 뼈가 튼튼해진단다.", "am"], ["점심엔 따뜻한 국수가 최고지.", "noon"], ["저녁놀이 곱구나. 하루가 저물어 가네.", "eve"], ["밤바람이 차다. 얼른 집에 들어가거라.", "night"], ["{c}문제나 맞혔다고? 우리 {n} 장하다!", "z1"], ["오늘은 공부했니? 안 했으면 조금만 하고 놀거라.", "z0"], ["{st}일이나 꾸준히 했구나. 참 기특하다.", "st3"], ["눈이 오는구나. 길 미끄러우니 조심해.", "snow"], ["가을 은행잎이 노랗게 물들었구나.", "autumn"], ["처음 보는 얼굴이구나. 이름이 뭐니? {n}? 예쁜 이름이네.", "first"]],
 // ── 동쪽 · 배틀 광장
 '코치 한결':[['배틀 광장에 온 걸 환영한다!'],['이기고 지는 것보다 최선을 다하는 게 중요해!'],['좋은 트레이너는 포켓몬의 마음을 읽지.'],['준비운동은 꼭 해야 한다! 하나, 둘!'],['{mon}의 눈빛이 대단한걸! 좋은 파트너야.'],
  ['아침 훈련은 상쾌하지! 스트레칭부터 시작이다!','am'],['한낮 배틀은 열기가 뜨겁다! 물 챙겨!','noon'],['저녁엔 정리 운동으로 마무리하자.','eve'],['밤에는 훈련 금지! 푹 쉬어야 강해진다!','night'],
  ['{c}문제 정답? 두뇌 훈련은 합격이다!','z1'],['오늘은 아직 워밍업도 안 했군. 훈련소부터 가 봐!','z0'],['{st}일 연속이라니, 체력왕이다!','st3'],['친구와 함께 온 건가? 둘이 함께면 더 강해지지!','fri'],['레벨이 꽤 올랐구나. 곧 리그에 나가 볼 만하겠어!','lv3'],['신입이구나! 나는 코치 한결이다, {n}!','first']],
 '도전자 이안':[['나도 언젠가 챔피언이 될 거예요!'],['지난번엔 졌지만 이번엔 이길 거예요.'],['수학 문제를 풀면 포켓몬이 강해진다던데 진짜예요?'],['저랑 눈싸움… 아니 눈빛 대결 해 볼래요?'],['{mon} 진짜 멋지다! 어디서 만났어요?'],
  ['새벽 훈련 중이에요. 하품 나와요…','am'],['한낮이라 땀이 줄줄이에요.','noon'],['노을 보면서 연습하면 기분이 좋아요.','eve'],['밤에도 연습하다가 혼났어요. 쉿.','night'],
  ['{c}문제나 맞혔어요? 나도 오늘 해야겠다!','z1'],['오늘 훈련 안 했어요? 같이 가요!','z0'],['{st}일 연속이라고요? 제 라이벌이에요!','st3'],['눈 위에서도 배틀할 수 있을까요? ⛄','snow'],['친구랑 같이 있네요! 부러워요.','fri']],
 '여행자 해든':[['여러 마을을 다니며 기념품을 모으고 있어요.'],['이 광장은 늘 활기가 넘쳐서 좋아요.'],['먼 나라에서는 수학 문제를 노래로 푼대요.'],['길 위에서 만난 포켓몬 이야기를 들려줄까요?'],['여행의 필수품은 튼튼한 신발과 호기심이에요.'],
  ['아침에 출발해서 이 광장까지 왔어요.','am'],['점심은 길거리 음식으로 해결했어요.','noon'],['저녁엔 여관을 찾아야 해요.','eve'],['밤 하늘이 이렇게 예쁜 곳은 처음이에요. ✨','night'],
  ['{c}문제를 맞혔다니, 여행길 노잣돈 같은 실력이네요!','z1'],['오늘 아직이면 천천히 시작해요. 여행도 한 걸음부터!','z0'],['{st}일 연속이라니, 마라톤 선수 같아요.','st3'],['{n}의 도감이 궁금해요. 다 보여 줄 수 있어요?','dex'],['단풍길이 정말 아름다워요. 🍁','autumn']],
 // ── 서쪽 · 별빛 언덕
 '천문학자 별':[['오늘 밤 별이 아주 잘 보일 것 같아요.'],['별을 세다 보면 시간이 훌쩍 지나가요.'],['별은 아주 멀리 있어서 빛이 오래 걸려서 와요.'],['천문대에서는 스토리 모드가 시작돼요. 한번 가 봐요!'],['망원경으로 보면 달에도 울퉁불퉁한 곳이 보여요.'],
  ['아침에는 별이 안 보이지만, 사실 하늘에 그대로 있어요.','am'],['낮에는 태양을 관찰해요. 맨눈으로 보면 안 돼요!','noon'],['저녁 하늘에서 제일 먼저 뜨는 별은 샛별이에요.','eve'],['지금이 별 보기 딱 좋은 시간이에요! 저기 봐요. ✨','night'],
  ['{c}문제나 맞혔네요! 별처럼 빛나요.','z1'],['아직 오늘 공부 전이라면, 별 보기 전에 훈련소부터요!','z0'],['{st}일 연속이라니, 별자리처럼 이어졌어요.','st3'],['눈 내린 밤하늘은 더 맑아 보여요.','snow'],['{mon}도 별을 좋아하나요? 같이 봐요.'],['처음 오셨군요, {n}. 별을 좋아하나요?','first']],
 '학예사 모아':[['기념관에 오신 걸 환영해요.'],['여기에는 지금까지의 도전 기록이 쌓여 있어요.'],['트레이너 카드는 나만의 자랑이에요. 꾸며 봐요!'],['기록은 거짓말을 하지 않아요. 한 걸음씩 쌓였답니다.'],['조용히 둘러봐 주세요. 쉿!'],
  ['아침 일찍 전시를 닦는 중이에요.','am'],['낮에는 방문객이 많아요.','noon'],['곧 문 닫을 시간이에요. 천천히 구경해요.','eve'],['밤의 기념관은 더 신비로워요.','night'],
  ['{c}문제를 맞혔네요. 오늘도 기록이 하나 늘었어요!','z1'],['오늘 기록은 아직 비어 있네요. 훈련소에서 채워 와요.','z0'],['{st}일 연속 기록, 전시해도 될 만큼 대단해요!','st3'],['도감이 가득하네요. 전시품보다 멋져요!','dex'],['레벨이 높군요. 업적 메달도 확인해 보세요!','lv3'],['처음 방문이시네요, {n}! 반가워요.','first']],
 '별 보는 아이 노을':[['별똥별 떨어지면 소원 빌 거예요!'],['여긴 불빛이 없어서 별이 진짜 많이 보여요.'],['오늘은 별 세 개까지 셌어요. 하나, 둘, 어… 까먹었다.'],['{mon}도 별 좋아해요? 우리 같이 봐요.'],['언덕이 높아서 하늘이 가까워요.'],
  ['아침인데 별이 하나 남아 있어요. 신기해요!','am'],['낮에는 구름 모양 찾기를 해요.','noon'],['해가 지고 있어요! 곧 별이 떠요!','eve'],['와, 별 진짜 많다! 반짝반짝!','night'],
  ['{c}문제 맞혔어요? 별 하나 선물할게요. ⭐','z1'],['공부 안 했으면 같이 하고 별 봐요!','z0'],['{st}일 연속이면 별자리 하나 만들어도 되겠어요.','st3'],['눈 오는 밤하늘은 처음 봐요. ⛄','snow']],
 "정원사 두리":[["꽃은 물을 줄 때 제일 예뻐져요. 🌷"], ["마을 꽃밭은 제가 가꾸고 있어요!"], ["씨앗은 작아도 자라면 큰 꽃이 돼요. 공부도 그래요!"], ["잡초를 뽑으면 마음도 시원해져요."], ["아침 이슬 맞은 꽃이 제일 싱싱해요!", "am"], ["한낮에는 꽃도 목말라해요. 물을 줘야죠.", "noon"], ["저녁 햇살 받은 꽃밭이 황금색이에요.", "eve"], ["밤에는 꽃들도 잠을 자요. 조용히 해 주세요.", "night"], ["{c}문제나 풀었다고요? 꽃 한 송이 선물할게요!", "z1"], ["오늘은 {n}도 같이 꽃 심어 볼래요?", "z0"], ["{mon}가 꽃밭에서 뛰어놀면 꽃이 더 잘 자라요."], ["눈이 오면 꽃들은 하얀 이불을 덮어요. ⛄", "snow"], ["가을에는 국화가 피어요. 노란색이 예쁘죠. 🍂", "autumn"], ["처음 만났네요! 저는 정원사 두리예요, {n}.", "first"]],
 "대장장이 불이":[["입주자들을 위해 미리 기초를 단단하게 작업하고 있어요! 🔨"], ["친구가 놀러 오면 바로 멋진 집이 올라갈 수 있게 터를 다져 두고 있답니다."], ["빈 집 터 4곳에 튼튼한 주춧돌을 박아 두는 중이에요!"], ["좋은 집도, 공부도 기초가 제일 중요해요. 망치질 한 번에 기본기 한 번!"], ["{c}문제나 맞혔다고요? 집 기초처럼 실력도 탄탄하네요!", "z1"], ["오늘 {n}도 기초 공사 구경하러 왔나요? 곧 멋진 이웃이 생길 거예요!", "z0"], ["아침 일찍부터 말뚝을 박고 있어요. 새 입주자가 오기 전에 끝내야죠!", "am"], ["한낮엔 땀이 비 오듯 하지만, 친구 마을이 북적이는 상상을 하면 힘이 나요.", "noon"], ["해 질 녘엔 오늘 다진 터를 둘러보며 수평을 확인한답니다.", "eve"], ["밤에는 소음이 날까 봐 망치질 대신 설계도를 살펴봐요.", "night"], ["{mon}도 도와주려고 온 건가요? 안전모부터 써야겠네요! ⛑️"], ["눈이 와도 기초 공사는 멈추지 않아요. 따끈한 난로도 피웠답니다! ⛄", "snow"], ["반가워요, {n}! 저는 친구 마을 집터를 다지는 대장장이 불이예요.", "first"]],
 "디제이 소리":[["이 헤드폰, 소리 진짜 좋아요! 🎧"], ["좋은 곡 들으면 공부도 신나요!"], ["제 플레이리스트 들어 볼래요?"], ["비트에 맞춰 걸으면 마을이 더 빨리 보여요."], ["아침엔 신나는 곡으로 하루를 시작해요!", "am"], ["점심시간엔 잔잔한 곡이 좋아요.", "noon"], ["노을 보면서 듣는 노래가 최고예요.", "eve"], ["밤에는 볼륨을 줄여요. 이웃 생각!", "night"], ["{c}문제나 맞혔어요? 축하곡 틀어 줄게요!", "z1"], ["오늘은 {n}도 같이 음악 들을래요?", "z0"], ["{mon}도 리듬 타는 거 같아요!"], ["눈 오는 날 듣는 노래는 더 포근해요. ⛄", "snow"], ["처음 만났네요! 저는 소리예요, {n}.", "first"]]
};
// 가게 주인 (상점 가판대) · 마을 푯말 같은 한 곳에서 말을 걸 때도 같은 방식으로 골라요
NL['상점 주인']=[['어서 와요! 코인으로 멋진 물건을 살 수 있어요.'],['오늘 물건이 새로 들어왔어요. 구경만 해도 좋아요!'],['아껴 쓰는 것도 실력이에요. 천천히 고르세요.'],['가구를 사면 내 집이 훨씬 아늑해져요.'],['단골에게는 덤을 드리고 싶지만… 장부가 무서워서요. 허허.'],
 ['아침 장사 시작! 오늘 첫 손님이시네요.','am'],['점심시간엔 손님이 몰려요. 줄 서세요~','noon'],['저녁 떨이! … 아니, 떨이는 없어요. 정가예요!','eve'],['곧 문 닫을 시간이에요. 마지막 손님이세요?','night'],
 ['코인이 두둑하네요! 오늘은 뭘 살까요?','rich'],['코인이 조금 모자라요? 훈련하면 금방 모여요!','poor'],['{c}문제 맞히면 코인이 생기죠. 오늘도 잘했어요!','z1'],['눈 오는 날엔 눈 스킨이 인기예요. ⛄','snow'],['단풍 스킨 보셨어요? 가을 한정 인기 상품이에요. 🍁','autumn'],['처음 오셨네요, {n}! 가게 구경 실컷 하세요.','first']];
const NPCQ=5; // 앞의 5명이 '오늘의 의뢰' NPC 후보
const VILLS=[ // 마을 주민 배치 · z=구역 · mode='walk'(돌아다녀요)/'stand'(서 있어요) · at=건물 문 기준 자리(없으면 자유)
 {k:'낚시꾼 해오',  cl:'#4a7a8a',pn:'#3a4a5a',ha:'#3a2a1a',ac:'#ffd23f',z:'main',mode:'stand',look:'hat',xy:[26,8]},
 {k:'우체부 도담',cl:'#4f82da',pn:'#2f4a8a',ha:'#3a2a1a',ac:'#ffd23f',z:'main',mode:'walk',look:'post'},
 {k:'훈련소 선생님',cl:'#2fa58f',pn:'#3b4a6a',ha:'#5a3a2a',ac:'#ffd23f',z:'main',mode:'stand',look:'glass',at:['school',-2,2]},
 {k:'간호사 하나',cl:'#ffe4ea',pn:'#ff9aa8',ha:'#ffb36a',ac:'#e5534b',z:'main',mode:'stand',look:'nurse',at:['center',2,1]},
 {k:'꼬마 하준',  cl:'#ffd23f',pn:'#4f82da',ha:'#3a2a1a',ac:'#e5534b',z:'main',mode:'walk',look:'kid',fast:1},
 {k:'할아버지 바우',cl:'#b78fd8',pn:'#6a5a8a',ha:'#d8d8e0',ac:'#8a5a2a',z:'main',mode:'stand',look:'gran',xy:[12,17]},
 {k:'정원사 두리',cl:'#7ac78a',pn:'#5a6a4a',ha:'#3a2a1a',ac:'#ffd23f',z:'main',mode:'walk',look:'hat'},
 {k:'디제이 소리',cl:'#e5534b',pn:'#2d2236',ha:'#2d2236',ac:'#ffd23f',z:'main',mode:'walk',look:'kid',fast:1},
 {k:'코치 한결',  cl:'#e5534b',pn:'#2d2236',ha:'#2d2236',ac:'#ffffff',z:'east',mode:'stand',look:'coach',at:['arena',-2,2]},
 {k:'도전자 이안',cl:'#4fc0a0',pn:'#3a4a7a',ha:'#7a4a2a',ac:'#ff8a3d',z:'east',mode:'walk',look:'kid',fast:1},
 {k:'여행자 해든',cl:'#c89a5a',pn:'#4a5a4a',ha:'#3a2a1a',ac:'#7ac7e8',z:'east',mode:'walk',look:'pack'},
 {k:'대장장이 불이',cl:'#8a5a3a',pn:'#3a3a4a',ha:'#2d2236',ac:'#ffd23f',z:'friends',mode:'stand',look:'coach',xy:[13,18]},
 {k:'천문학자 별',cl:'#3a3a6a',pn:'#2a2a4a',ha:'#e8e0ff',ac:'#ffd23f',z:'west',mode:'stand',look:'star',at:['obs',-2,2]},
 {k:'학예사 모아',cl:'#e8e0cf',pn:'#6a4a3a',ha:'#2d2236',ac:'#b3262d',z:'west',mode:'stand',look:'glass',at:['hall',2,1]},
 {k:'별 보는 아이 노을',cl:'#7ac7e8',pn:'#6a5a9a',ha:'#2d2236',ac:'#ffd23f',z:'west',mode:'walk',look:'kid',fast:1}
 ];
// 사전: 이름 → 대사 · 스프라이트 번호 (NPCS 배열 뒤에 주민을 붙여요)
const NPC_ALL_N=NPCS.length;
VILLS.forEach(v=>{NPCS.push({n:v.k,cl:v.cl,pn:v.pn,ha:v.ha,ac:v.ac,hi:[],look:v.look,vill:1});});
function townVillIdx(k){return NPCS.findIndex(p=>p.n===k);}
// ---- 지금 상황 ----
function townNpcCtx(){const c={},S_=S.meta,td=today(),dr=((S_.days||{})[td])||{n:0,c:0},t=townMeta();let lab='낮';
 try{lab=townTod().label;}catch(e){}
 c.am=lab==='아침';c.noon=lab==='낮';c.eve=lab==='저녁';c.night=lab==='밤';
 c.z0=!(dr.n>0);c.z1=dr.n>0;c.big=(dr.c|0)>=10;c.ace=dr.n>=8&&dr.c*100>=80*dr.n;c.tough=dr.n>=5&&dr.c*100<50*dr.n;
 let st=0;try{st=townCalState().streak|0;}catch(e){}c.st1=st>=1;c.st3=st>=3;
 const bal=t.coin.bal|0;c.rich=bal>=30;c.poor=bal<5;let lv=1;try{lv=townLevel();}catch(e){}c.lv1=lv<=1;c.lv3=lv>=3;
 const dn=Object.keys(S_.col||{}).length;c.dex0=dn<5;c.dex=dn>=20;
 try{c.due=townDueList().length>0;}catch(e){c.due=false;}try{c.weak=!!(townRecOk()&&townWeak());}catch(e){c.weak=false;}
 let sk='normal';try{sk=townSkinKey();}catch(e){}c.snow=sk==='snow';c.autumn=sk==='autumn';
 try{c.qr=townQuestReady();}catch(e){c.qr=false;}try{c.fri=!!t2On();}catch(e){c.fri=false;}
 const d=new Date().getDay();c.wkend=d===0||d===6;
 c._v={n:String(S_.name||'친구'),mon:'파트너',c:dr.c|0,st};
 try{const m=MON[S_.partner]||MON[S_.starter];if(m&&m.name)c._v.mon=m.name;}catch(e){}
 return c;}
function townNpcFill(s,v){return String(s).replace(/\{(n|mon|c|st)(?::(..))?\}/g,(m,k,p)=>{const val=String(v[k]);if(!p)return val;try{return josa(val,p);}catch(e){return val;}});}
// ---- 대사 고르기: 조건에 맞는 것만 · 최근에 한 말은 피해서 · 상황 대사를 더 자주 ----
function townNpcLine(name){const L=NL[name];if(!L||!L.length)return '';const c=townNpcCtx(),t=townMeta();
 if(!t.nt||typeof t.nt!=='object')t.nt={};const cnt=t.nt[name]|0;
 if(!TW.nh)TW.nh={};const hist=TW.nh[name]||(TW.nh[name]=[]);
 const ok=L.map((l,i)=>({l,i})).filter(o=>{const k=o.l[1];if(k==='first')return cnt===0;if(cnt===0&&!k)return false;return !k||!!c[k];});
 // 처음에는 '처음 대사'가 있으면 그것부터
 let pool=ok.filter(o=>o.l[1]==='first');
 if(!pool.length){const fresh=ok.filter(o=>hist.indexOf(o.i)<0);const base=fresh.length?fresh:ok;
  const ctx=base.filter(o=>o.l[1]&&o.l[1]!=='first'),gen=base.filter(o=>!o.l[1]);
  pool=(ctx.length&&(!gen.length||Math.random()<.55))?ctx:(gen.length?gen:ctx);}
 if(!pool.length)pool=ok.length?ok:L.map((l,i)=>({l,i}));
 const pick=pool[(Math.random()*pool.length)|0];hist.push(pick.i);while(hist.length>Math.min(5,Math.max(1,L.length-6)))hist.shift();
 if(cnt<99)t.nt[name]=cnt+1;
 return townNpcFill(pick.l[0],c._v);}
window.townNpcLine=townNpcLine;
// ---- 배치 ----
function townVillSpot(z){return null;}
function townVillFree(x,y,q){if(x<2||x>W-3||y<4||y>H-5)return false;const k=y*W+x;if(MAP.solid[k]||MAP.doors[k]||MAP.exits[k])return false;const v=MAP.tile[k];if(v!==0&&v!==1&&v!==6)return false;
 if(ZID==='main'){if(x>=YARD.x-1&&x<=YARD.x+YARD.w&&y>=YARD.y-1&&y<=YARD.y+YARD.h)return false;if(x>=FY.x-1&&x<=FY.x+FY.w&&y>=FY.y-1&&y<=FY.y+FY.h)return false;}
 if(BUILD.some(b=>{const d=bDoor(b);return Math.abs(x-d.x)<=1&&y>=d.y&&y<=d.y+2;}))return false;
 if(ZID==='main'&&x===NPC.x&&Math.abs(y-NPC.y)<=1)return false;
 if(TW&&TW.vis&&TW.vis.some(o=>o!==q&&((o.tx===x&&o.ty===y)||(o.tgt&&o.tgt[0]===x&&o.tgt[1]===y))))return false;
 if(TW&&TW.p&&Math.abs(TW.p.x-x)+Math.abs(TW.p.y-y)<2)return false;return true;}
function townVillNear(x,y,q){let best=null,bd=1e9;for(let r=0;r<=7;r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(townVillFree(x+dx,y+dy,q)){const d=Math.abs(dx)+Math.abs(dy);if(d<bd){bd=d;best=[x+dx,y+dy];}}}if(best)return best;}return null;}
function townVillInit(){if(!TW||!MAP)return;if(!TW.vis)TW.vis=[];
 VILLS.filter(v=>v.z===ZID).forEach(v=>{const idx=townVillIdx(v.k);if(idx<0)return;const q={id:0,npc:idx+1,v:1,x:0,y:0,tx:0,ty:0,tgt:null,wait:v.mode==='stand'?1e12:Math.random()*2500,ph:Math.random()*6,mv:false,vs:v.mode==='stand'?1:0,vf:v.fast?1:0};
  let c=null;if(v.at){const b=BUILD.find(o=>o.id===v.at[0]);if(b){const d=bDoor(b);c=townVillNear(d.x+v.at[1],d.y+v.at[2],q);}}
  else if(v.xy)c=townVillNear(v.xy[0],v.xy[1],q);
  if(!c){const cand=[];for(let y=5;y<H-5;y++)for(let x=3;x<W-3;x++)if(townVillFree(x,y,q))cand.push([x,y]);if(!cand.length)return;c=cand[(Math.random()*cand.length)|0];}
  q.tx=c[0];q.ty=c[1];q.x=c[0]*T;q.y=c[1]*T;if(TOWN_NPC_WALK[idx])['f','l','r','b'].forEach(_d=>{townNpcWalkSpr(idx,_d,0);townNpcWalkSpr(idx,_d,1);});TW.vis.push(q);});}
// ---- 주민 모습 (머리·모자·소품만 달라요) ----
function townVillLook(i,P,R,sk,cl,pn,ha,ac){const L=P.look;
 const hair=()=>{R(ha.d2,4,1,8,3);R(ha.m,5,1,6,2);R(ha.l,5,1,3,1);R(ha.d2,3,3,2,4);R(ha.d2,11,3,2,4);};
 if(L==='hat'){hair();R('#d9a85a',1,1,14,2);R('#b8864a',4,-2,8,4);R('#f0cf7a',5,-2,3,1);R(ac.m,4,1,8,1);}
 else if(L==='kid'){hair();R(ha.m,3,4,2,4);R(ha.m,11,4,2,4);R(ac.m,3,3,2,1);R(ac.m,11,3,2,1);}
 else if(L==='post'){R(cl.d2,3,0,10,4);R(cl.m,4,0,8,3);R(cl.l,4,0,4,1);R(ac.m,4,3,8,1);R('#ffd23f',7,1,2,2);R('#8a5a2a',11,13,4,5);R('#b8864a',11,13,4,1);R('#fff',12,14,2,2);}
 else if(L==='glass'){hair();R('#2d2236',5,5,3,1);R('#2d2236',8,5,3,1);R('#2d2236',5,7,3,1);R('#2d2236',8,7,3,1);R('#cfe8ff',5,6,3,1);R('#cfe8ff',8,6,3,1);R(ac.d2,12,14,3,4);R('#fffdf2',12,15,3,1);}
 else if(L==='nurse'){hair();R('#ffffff',4,0,8,3);R('#fffdf2',5,0,6,2);R('#e5534b',7,0,2,1);R('#e5534b',7,1,2,1);R(ac.m,7,12,2,3);R('#ffffff',6,13,4,1);}
 else if(L==='gran'){hair();R(ha.m,6,-2,4,3);R(ha.l,7,-2,2,1);R(ac.d2,3,10,10,2);R(ac.m,4,10,8,1);R('#8a5a2a',12,12,1,9);}
 else if(L==='coach'){hair();R('#ffffff',4,3,8,1);R(ac.d2,4,4,8,0);R('#ffd23f',7,12,2,1);R('#ffffff',5,11,6,1);}
 else if(L==='pack'){R('#b8864a',1,2,14,2);R('#d9a85a',2,2,12,1);R('#8a5a2a',4,-1,8,4);R('#b8864a',5,-1,6,3);R(ac.d2,0,10,3,8);R(ac.m,0,10,2,7);R('#e5534b',0,10,3,1);}
 else if(L==='star'){R(cl.d2,2,3,12,2);R(cl.m,3,3,10,1);R(cl.d2,4,-1,8,4);R(cl.m,5,-1,6,3);R(ac.h,7,-3,2,2);R(ac.m,8,-3,1,1);R('#cfe8ff',5,5,3,3);R('#cfe8ff',8,5,3,3);R('#ffd23f',5,5,3,1);R('#ffd23f',8,5,3,1);R('#ffd23f',7,6,1,1);}
 else hair();}
Object.assign(window.townCoinApi,{NL:NL,NPCS:NPCS,line:townNpcLine,ctx:townNpcCtx});
// ---- 기본 대사 더하기 (아무 때나 나와요 · 오래 해도 안 질리게) ----
{const EX={
 '박사님':['포켓몬도 사람도 호기심이 있으면 쑥쑥 자란단다.','오늘 배운 걸 누군가에게 설명해 보렴. 그러면 진짜 내 것이 돼.','실수는 연구의 친구야. 틀려도 괜찮단다.'],
 '요리사 마루':['레시피는 정확하게! 계산도 정확하게!','조금씩 맛을 보면서 간을 맞추는 게 비결이에요.','마을 사람들이 맛있게 먹는 모습이 제일 보람 있어요.'],
 "음유시인 리라":["노래는 외우는 게 아니에요. 느끼는 거예요.", "기타 줄을 조율하듯, 문제도 천천히 조율해 봐요.", "마을 사람들의 웃음소리가 제일 좋은 화음이에요."],
 '마법사 루미':['주문은 또박또박 외워야 해요. 구구단처럼요!','마법사의 지팡이는 사실 지휘봉이에요. 비밀이에요.','집중하면 마법이, 집중하면 문제도 풀려요.'],
 '탐험가 도리':['나침반이 없어도 괜찮아. 해와 별이 길을 알려 줘!','이 마을 구석구석엔 숨은 보물이 있어. 반짝이는 곳을 찾아봐.','포기하지 않는 게 탐험가의 제일 큰 무기야.'],
 "낚시꾼 해오":["낚싯대를 던질 때 팔 각도가 중요해요.", "연못 물결을 보면 내일 날씨를 알 수 있대요.", "큰 물고기는 천천히, 조용히 기다려야 해요."],
 '꼬마 하준':['나중에 커서 포켓몬 박사님이 될 거예요!','달리기 시합할래요? 하나, 둘, 셋!','저기 나비 봤어요? 잡으려다 놓쳤어요.'],
 '우체부 도담':['오늘 가방이 유난히 무거워요. 편지가 많네요.','우체통은 마을의 작은 보물 상자예요.','배달은 시간과 마음을 전하는 일이에요.'],
 '훈련소 선생님':['어려운 문제는 그림으로 그려 보면 쉬워져요.','천천히 읽고 풀면 실수가 줄어요.','오늘 한 걸음이 내일의 큰 힘이 돼요.'],
 '간호사 하나':['손을 깨끗이 씻는 건 포켓몬에게도 중요해요.','센터의 침대는 언제나 포근해요.','아프지 않게 미리 돌보는 게 제일 좋아요.'],
 "할아버지 바우":["할아버지는 이 벤치가 제일 좋단다. 마을이 다 보이거든.", "공부하다 힘들면 하늘을 한번 올려다보렴.", "우리 손주도 너만 했을 때 참 씩씩했단다."],
 '코치 한결':['기본기가 제일 중요하다! 기초부터 탄탄히!','쓰러져도 다시 일어나면 그게 챔피언이다!','포켓몬과 호흡을 맞추는 게 비결이지.'],
 '도전자 이안':['어젯밤에 새 기술을 연습했어요. 보여 줄까요?','저는 아직 신입이지만 꿈은 커요!','지는 건 괜찮아요. 포기만 안 하면요.'],
 '여행자 해든':['이 마을은 어느 나라 마을보다 포근해요.','다음엔 바다가 있는 마을에 가 보고 싶어요.','기념 스티커를 모으는 중이에요. 하나 드릴까요?'],
 '천문학자 별':['북쪽 하늘에서 가장 밝은 별을 찾아보세요.','별빛은 몇 년 전의 모습이에요. 신기하죠?','천문대 안에는 이야기가 가득해요.'],
 '학예사 모아':['전시품은 눈으로만 구경해 주세요. 하하.','카드 한 장 한 장에 {n}의 노력이 담겨 있어요.','기록은 쌓일수록 빛나요.'],
 '별 보는 아이 노을':['엄마가 별은 소원을 들어준다고 했어요.','깜깜할수록 별이 더 잘 보여요. 신기하죠?','나중에 커서 천문학자가 될래요!'],
 '정원사 두리':["물 주는 것도 때가 있어요. 아침이 제일 좋아요.", "꽃 이름을 외우는 것도 공부예요.", "내일은 해바라기 씨를 심을 거예요."],
 '대장장이 불이':["입주자들을 위해 미리 기초를 작업하고 있어요!", "여긴 1번 터, 저긴 2번 터... 지반이 아주 단단해요.", "친구가 이사 오면 뚝딱 집을 지을 수 있게 준비 중이에요."],
 '디제이 소리':["새 곡 나왔어요. 들어 봐요!", "헤드폰은 제 보물이에요.", "나중에 커서 디제이가 될 거예요!"],
 '상점 주인':['좋은 물건은 오래 쓰는 법이죠.','골라 보세요, 고민하는 시간도 쇼핑의 즐거움이에요.','방을 꾸미면 공부도 더 잘된다는 소문이 있어요.']};
 Object.keys(EX).forEach(k=>EX[k].forEach(t=>NL[k].push([t])));}
Object.assign(window.townCoinApi,{FURN:FURN,SHOP:SHOP,furnPlace:townFurnPlace,furnFlip:townFurnFlip,furnAct:townFurnAct,flipNext:v=>{TW.flipNext=v?1:0;},homeSolid:homeSolid});
// ===== 학습 연동 주민: 훈련소 선생님이 약한 단원 · 복습을 바로 시작하게 도와줘요 =====
function townTutorAsk(){let w=null,due=0,done=true;try{if(townRecOk())w=townWeak();due=townDueList().length;done=trainDone(S.meta);}catch(e){return;}
 if(!w&&!due&&done)return; // 권할 게 없으면 대사만
 const acts={_close:()=>closeM(),x:()=>closeM()},b=[];
 if(!done){acts.tr=()=>{closeM();townLearnMark();townLeave(()=>startTraining());};b.push('<button class="btn gold" data-a=tr>🔥 오늘의 훈련 시작</button>');}
 if(w){acts.rc=()=>{closeM();townRecGo();};b.push(`<button class="btn gold" data-a=rc>🎯 ${esc(w.nm)} 연습 (8문제)</button>`);}
 if(due){acts.wr=()=>{closeM();townWrongGo();};b.push(`<button class="btn gold" data-a=wr>📒 틀린 문제 복습 (${Math.min(5,due)}개)</button>`);}
 M(`<h2>📚 선생님의 한마디</h2><p class=mut style="text-align:center;font-size:14px">${w?esc(w.nm)+' 단원이 '+esc(w.why)+'. ':''}${due?'복습할 문제가 '+due+'개 쌓였어요. ':''}지금 해 볼까요?</p><div class="mbtns" style="flex-direction:column;gap:8px">${b.join('')}<button class="btn ghost" data-a=x>나중에 할게요</button></div>`,acts);}
Object.assign(window.townCoinApi,{tutorAsk:townTutorAsk});
// ===== 마을 모드: 상점에서 파는 새 가구 (이미지 에셋, 2026-12-01) =====
[['desk',22,0],['carpet',14,0],['dresser',20,0],['fireplace',28,0],['hangplant',10,0],['crate',8,0],['basket',8,0]].forEach(([k,p,lv])=>{const it={k,n:FURN[k].n,ic:FURN[k].ic,p,g:'fur'};if(lv)it.lv=lv;SHOP.fur.push(it);SHOPIDX[k]=it;});
// ===== 테마 가구 72종 (배경 없는 PNG 시트 9종에서 자른 이미지 에셋, 2026-12-01) =====
[['th_arm_green','base'],['th_stool_light','base'],['th_stool_med','base'],['th_stool_dark','base'],['th_wicker','base'],['th_sofa_teal','base'],['th_chair_black','base'],['th_cabinet_gothic','base'],['th_arm_purple','base'],['th_chair_wood','base'],['th_arm_plaid_orange','base'],['th_chair_light','base'],['th_bookshelf_dark','night'],['th_fp_dark','night'],['th_desk_crystal','night'],['th_throne','night'],['th_cabinet_potion','night'],['th_rug_red_magic','night'],['th_candelabra','night'],['th_potion_set','night'],['th_tree','xmas'],['th_fp_stocking','xmas'],['th_table_xmas','xmas'],['th_chair_red','xmas'],['th_arm_plaid_red','xmas'],['th_gifts','xmas'],['th_rug_red_xmas','xmas'],['th_poinsettia','xmas'],['th_lantern_xmas','xmas'],['th_bookshelf_shell','sea'],['th_table_round_sea','sea'],['th_chest','sea'],['th_rug_stripe','sea'],['th_palm','sea'],['th_surfboard','sea'],['th_vase_shell','sea'],['th_lantern_sea','sea'],['th_cushion','japan'],['th_table_low','japan'],['th_dresser_jp','japan'],['th_screen','japan'],['th_tatami','japan'],['th_bonsai','japan'],['th_bonsai_pine','japan'],['th_vase_cherry','japan'],['th_lantern_jp','japan'],['th_bamboo','japan'],['th_bookshelf_ivy','forest'],['th_fp_stone','forest'],['th_table_stump','forest'],['th_dresser_garden','forest'],['th_rug_leaf','forest'],['th_fern','forest'],['th_hang_ivy','forest'],['th_lamp_mushroom','forest'],['th_basket','forest'],['th_bookshelf_mint','mint'],['th_table_white','mint'],['th_arm_blue','mint'],['th_chair_beige','mint'],['th_dresser_white','mint'],['th_rug_pastel','mint'],['th_lamp_floor','mint'],['th_monstera','mint'],['th_plant_small','mint'],['th_tray','mint']].forEach(([k,th])=>{const it={k,n:FURN[k].n,ic:FURN[k].ic,p:FURN[k].price,g:'theme',th};SHOP.theme.push(it);SHOPIDX[k]=it;});
// 깔개 위에 다른 가구를 놓고, 깔개만 놓인 칸에서도 가구를 고를 수 있게
function homeIndexAt(x,y){const f=townCurFur();let r=-1;for(let i=0;i<f.length;i++){const d=FURN[f[i][0]],hh=d.h||1;if(x===f[i][1]&&y>=f[i][2]&&y<f[i][2]+hh){if(!d.flat)return i;if(r<0)r=i;}}return r;}
function homeLayerTaken(x,y,flat){const f=townMeta().home.fur;return f.some(o=>{const d=FURN[o[0]];return !!d.flat===!!flat&&x===o[1]&&y>=o[2]&&y<o[2]+(d.h||1);});}
// ===== 내 집 벽 꾸미기 데이터 (액자 · 시계 · 커튼) — 상점 항목은 제거됨(2026-12-01, 방이 고정 이미지). WDEC/WDEC_DEF는 저장 검증·멀티 동기화용으로 유지 =====
const WDEC={pic:{land:'p_land',star:'p_star',ball:'p_ball',flower:'p_flower',math:'p_math'},clk:{classic:'c_cls',round:'c_round',star:'c_star',digital:'c_dig'},cur:{pink:'t_pink',blue:'t_blue',green:'t_green',yellow:'t_yellow',purple:'t_purple'}};
const WDEC_DEF={pic:'land',clk:'classic',cur:'pink'};
const WCUR={pink:'#ff8aa0',blue:'#6aa8ff',green:'#6fbf7a',yellow:'#ffcf4a',purple:'#b48cff'};
// 벽지·바닥·액자·시계·커튼 상점 항목 제거 (2026-12-01) — SHOP.pic/clk/cur, SHOP.wall/floor 삭제. WDEC는 저장 검증·멀티 동기화용으로 위에 유지.
// (벽 액자·시계 그림은 방 이미지 안에 이미 있어요 — 절차 그림 함수 제거, 2026-12-01)
// (옛 도트 가구 — 선인장 화분·몬스터볼 쿠션·책 더미·황금 볼 동상 — 은 이미지 에셋 교체와 함께 제거, 2026-12-01)
// ===== 마을 모드: 집 안 파트너 포켓몬 (내 집 · 친구 집에서 가구 사이를 돌아다녀요) + 친구 방 꾸밈 보내기 =====
function townHomeFree(x,y,self){if(x<1||x>HW-2||y<2||y>HH-2)return false;if(homeSolid(x,y))return false;if(x===HDOOR[0]&&y>=HH-2)return false;
 const p=TW.p;if((p.x===x&&p.y===y)||(p.moving&&p.nx===x&&p.ny===y))return false;
 return !(TW.hp||[]).some(q=>q!==self&&((q.gx===x&&q.gy===y)||(q.t<1&&q.nx===x&&q.ny===y)));}
function townHomePetsInit(){TW.hp=[];if(TW.scene!=='fhome')return;let ids=t2PetIds(T2&&T2.foe&&t2VT()).slice(0,1);
 ids.slice(0,1).forEach(id=>{const c=[];for(let y=2;y<=HH-2;y++)for(let x=1;x<=HW-2;x++)if(townHomeFree(x,y,null))c.push([x,y]);if(!c.length)return;const s=c[(Math.random()*c.length)|0];
  TW.hp.push({id,gx:s[0],gy:s[1],nx:s[0],ny:s[1],x:s[0]*T,y:s[1]*T,t:1,wait:300+Math.random()*1500,ph:Math.random()*6,mv:false});});}
function townHomePetsUpdate(dt){if(!TW.hp)return;TW.hp.forEach(q=>{
 if(q.t<1){q.t=Math.min(1,q.t+dt/430);q.x=(q.gx+(q.nx-q.gx)*q.t)*T;q.y=(q.gy+(q.ny-q.gy)*q.t)*T;q.mv=true;if(q.t>=1){q.gx=q.nx;q.gy=q.ny;q.x=q.gx*T;q.y=q.gy*T;q.mv=false;q.wait=800+Math.random()*2800;}return;}
 q.mv=false;
 if(homeSolid(q.gx,q.gy)||(TW.p.x===q.gx&&TW.p.y===q.gy&&!TW.p.moving&&false)){ // 가구가 놓여서 갇히면 빈 자리로 옮겨 가요
  for(let r=1;r<6;r++){let ok=null;for(let dy=-r;dy<=r&&!ok;dy++)for(let dx=-r;dx<=r&&!ok;dx++)if(townHomeFree(q.gx+dx,q.gy+dy,q))ok=[q.gx+dx,q.gy+dy];if(ok){q.gx=q.nx=ok[0];q.gy=q.ny=ok[1];q.x=q.gx*T;q.y=q.gy*T;break;}}return;}
 if(q.wait>0){q.wait-=dt;return;}
 const ds=[[1,0],[-1,0],[0,1],[0,-1]].sort(()=>Math.random()-.5),d=ds.find(d=>townHomeFree(q.gx+d[0],q.gy+d[1],q));
 if(!d){q.wait=500;return;}q.nx=q.gx+d[0];q.ny=q.gy+d[1];q.t=0;});}
function townHomePetsDraw(dyn,g,cx,cy,ts,low){(TW.hp||[]).forEach(q=>{dyn.push({base:q.y+T,draw:()=>{const im=townPetImg(q.id);if(!im||!im.complete||!im.naturalWidth)return;
 const bob=(!low&&q.mv)?Math.round(Math.abs(Math.sin(ts/130+q.ph))*2):0,X=Math.round(q.x)-cx-2,Y=Math.round(q.y)-cy-7-bob;
 const sx=X+10,sy=Y+bob+19.5,{dw,dh}=townPetSize(q.id,im),rx=Math.max(4,Math.min(12,dw*.42)),ry=Math.max(1.8,rx*.36);g.fillStyle='rgba(20,24,45,.18)';g.beginPath();g.ellipse(sx,sy,rx,ry,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(20,24,45,.26)';g.beginPath();g.ellipse(sx,sy,rx*.65,ry*.65,0,0,Math.PI*2);g.fill();townPetDomSync(q,im,sx-dw/2,sy-dh+1.5-bob,dw,dh);}});});}
function townHomePetTalk(fx,fy){const q=(TW.hp||[]).find(o=>(o.gx===fx&&o.gy===fy)||(o.t<1&&o.nx===fx&&o.ny===fy));if(!q)return false;townPetTalk(q);return true;}
function townHomePetBlock(x,y){return !!(TW.hp&&TW.hp.some(q=>(q.gx===x&&q.gy===y)||(q.t<1&&q.nx===x&&q.ny===y)));}
// ---- 친구에게 내 방 꾸밈 알리기 (벽지·바닥·벽 장식은 모양만 보내요) ----
function townDecoNow(){const h=townMeta().home;return{wall:h.wall,floor:h.floor,pic:h.pic,clk:h.clk,cur:h.cur,skin:h.skin||'default'};}
function townDecoClean(d){const o={wall:'cream',floor:'oak',pic:'land',clk:'classic',cur:'pink',skin:'default'};if(!d||typeof d!=='object')return o;
 if(typeof d.wall==='string'&&WALLS[d.wall])o.wall=d.wall;if(typeof d.floor==='string'&&FLOORS[d.floor])o.floor=d.floor;
 ['pic','clk','cur'].forEach(g=>{if(typeof d[g]==='string'&&WDEC[g][d[g]])o[g]=d[g];});if(typeof d.skin==='string'&&HSKIN[d.skin])o.skin=d.skin;return o;}
function townInfoSync(){if(!T2||!T2.foe)return;const now=performance.now();if(now-(T2.infoAt||0)<1500)return;T2.infoAt=now;
 const inf=t2Info(),j=JSON.stringify(inf);if(T2.infoJ===undefined){T2.infoJ=j;return;}if(j===T2.infoJ)return;T2.infoJ=j;t2Send({t:'town-info',info:inf});}
function townFoeInfoRx(d,f){const inf=t2Clean(d.info);f.fur=inf.fur;f.deco=inf.deco;f.gd=inf.gd;f.skin=inf.skin;f.bld=inf.bld;f.plaza=inf.plaza;if(T2&&!T2.host)townVisitApply();
 const old=(f.pets||[]).map(q=>q.id).join(),nw=inf.pets.join();
 if(old!==nw){f.pets=inf.pets.slice(0,1).map(id=>{const x=(FY.x+Math.random()*(FY.w-1))*T,y=(FY.y+Math.random()*(FY.h-1))*T;return{id,x,y,tx:x,ty:y,wait:Math.random()*2000,ph:Math.random()*6,mv:false};});if(TW&&TW.scene==='fhome'&&t2VT()===f)townHomePetsInit();}
}
Object.assign(window.townCoinApi,{hpets:()=>TW.hp,decoNow:townDecoNow});
// ===== 마을 모드: 여럿이 함께 (방장 1 + 손님 최대 4 = 5명) =====
// 방장이 모두와 이어지고, 손님들의 위치·말·이모티콘을 서로에게 전달해 줘요. (집 방문·선물·협동 의뢰는 아직 처음 친구 1명과만)
const X_MAX=3; // 방장과 첫 손님 말고 더 들어올 수 있는 손님 수
const X_COL=['#ffd27a','#9be58f','#ff9fc2','#c8a8ff'];
let _t2Seq=0;function t2XNew(id){return{id,_seq:++_t2Seq,name:'친구',pg:'m',sk:'',fpid:0,fpObj:null,x:null,y:null,tx:0,ty:0,px:0,py:0,d:0,mv:false,sc:'',z:'main',bub:null,emo:null,emoAt:0};}
function t2XHiSet(e,m){e.name=t2Name(m.name);e.pg=m.pg==='f'?'f':'m';e.sk=townSkinId(m.sk);e.uid=townUid(m.uid);if(m.info){const inf=t2Clean(m.info);e.fur=inf.fur;e.deco=inf.deco;e.gd=inf.gd;e.pets=inf.pets;t2XYard(e);}}
function t2XPosSet(e,d){const ni=Number.isInteger;if(!d||!(ni(d.x)&&ni(d.y)&&ni(d.nx)&&ni(d.ny)&&ni(d.d)))return false;
 if(!['town','home','fhome','hall','arcade'].includes(d.sc)||d.x<0||d.y<0||d.nx<0||d.ny<0||d.x>=W||d.y>=H||d.nx>=W||d.ny>=H)return false;
 const first=e.x==null||e.sc!==d.sc;e.fpid=(ni(d.fp)&&MON[d.fp])?d.fp:0;if(first&&e.fpObj){e.fpObj.x=null;e.fpObj.trail=[];}e.sk=townSkinId(d.sk);e.z=(['east','west','friends','wild','dungeon'].includes(d.z))?d.z:'main';e.x=d.x;e.y=d.y;e.tx=d.nx;e.ty=d.ny;e.d=Math.max(0,Math.min(3,d.d));e.sc=d.sc;e.hv=townUid(d.hv);if(Number.isInteger(d.cc)){e.cc=d.cc;try{townCoNotify();}catch(z){}}if(first){e.px=d.x*T;e.py=d.y*T;}return true;}
function t2XSay(e,k){if(Number.isInteger(k)&&k>=0&&k<RL2_SAY.length){e.bub={t0:performance.now(),txt:RL2_SAY[k]};townSnd('talk');}}
function t2XEmo(e,k){if(Number.isInteger(k)&&k>=0&&k<EMOS.length){const n=performance.now();if(n-(e.emoAt||0)<300)return;e.emoAt=n;e.emo={t0:n,k};townSnd('chime');}}
function t2XList(){return T2&&T2.xs?Object.values(T2.xs).filter(e=>e.name).sort((a,b)=>(a._seq||0)-(b._seq||0)):[];}
function t2XVis(e){if(!TW||!T2||!T2.conn||!T2.conn.open||e.x==null)return false;if(TW.scene==='town')return e.sc==='town'&&(e.z||'main')===ZID;return t2RoomVis(e);}
function t2XUpdate(dt){if(!TW||!T2||!T2.xs)return;t2XYardUpdate(dt);Object.values(T2.xs).forEach(f=>{if(f.x==null)return;const tx=f.tx*T,ty=f.ty*T,dx=tx-f.px,dy=ty-f.py,d=Math.hypot(dx,dy);
 if(d>T*4){f.px=tx;f.py=ty;f.mv=false;}else if(d>.5){const sp=Math.min(d,T*dt/MOVE_MS*1.25);f.px+=dx/d*sp;f.py+=dy/d*sp;f.mv=true;}else{f.px=tx;f.py=ty;f.mv=false;}if(f.fpid){if(!f.fpObj)f.fpObj={x:null,y:0,trail:[],mv:false,ph:2,dir:0};townFollowStep(f.fpObj,f.px,f.py,f.d|0,dt);}else if(f.fpObj){f.fpObj.x=null;f.fpObj.trail=[];}});}
function t2XBub(g,cx,cy,vw,vh,ts,show){t2XList().forEach(e=>{if(t2XVis(e)){show(e.bub,e.px+8,e.py-10);townEmoDraw(g,e.emo,e.px+8-cx,e.py-11-cy,ts);}});}
function t2XDraw(dyn,g,cx,cy,ts){t2XList().forEach((f,i)=>{if(!t2XVis(f))return;dyn.push({base:f.py+T,draw:()=>{const dir=DN[f.d|0],walk=f.mv&&(((ts/140)|0)%2)?1:0,flip=walk&&(f.d<2||(window.pskHasEx&&window.pskHasEx(f.sk)))&&(((ts/280)|0)%2)?1:0,im=townHeroImgPg(dir,walk,flip,f.pg,f.sk),X=Math.round(f.px)-cx,Y=Math.round(f.py)-cy;
 g.fillStyle='rgba(20,24,45,.18)';g.beginPath();g.ellipse(X+8,Y+13.5,5.5,2.2,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(20,24,45,.28)';g.beginPath();g.ellipse(X+8,Y+13.5,3.8,1.4,0,0,Math.PI*2);g.fill();if(im)townHeroPaint(g,im,X,Y,f.d===3);townPlate(g,f.name,X+8,Y-3,X_COL[(f.id.charCodeAt(f.id.length-1)|0)%X_COL.length]);}});if(f.fpid)townFollowDrawOne(dyn,g,cx,cy,ts,!!(S.meta.settings&&S.meta.settings.lowfx),f.fpObj,f.fpid);});}
function t2CrowdLine(){const n=t2XList().length+1;let s='';
 if(n>1)s+='<p class=mut style="text-align:center;font-size:12.5px">보스전 · 친구 대전 · 아레나 · 2인 끝없는 모험 모두 초대할 수 있어요</p><p class=mut style="text-align:center;font-size:13px;line-height:1.6">같이 있는 친구 '+(n)+'명 · '+[T2.foe.name].concat(t2XList().map(e=>e.name)).map(esc).join(', ')+'</p>';
 if(T2.host&&n<4)s+=`<p style="text-align:center;font-size:13.5px;margin:4px 0">다른 친구도 이 코드로 들어올 수 있어요 (최대 5명)<br><b class=tcode style="font-size:30px">${esc(T2.code)}</b></p>`;
 return s;}
// ---- 방장: 손님들 사이에 전달 ----
function t2XRelay(from,m){const me=T2;if(!me||!me.host)return;const w={t:'town-x',id:from,m};
 if(from!==me.pid&&me.conn&&me.conn.open&&me.foe){try{me.conn.send(w);}catch(e){}}
 me.xc.forEach(x=>{if(x.id!==from&&x.hi&&x.c.open){try{x.c.send(w);}catch(e){}}});}
function t2HostTap(d,me){const t=d.t;if(!me.host||!me.xc)return;
 if(t==='town-hi'&&d.v===1){const m={t:'town-hi',name:t2Name(d.name),pg:d.pg==='f'?'f':'m',sk:townSkinId(d.sk),uid:townUid(d.uid),info:t2Clean(d.info)};me.rawP={hi:m,pos:null};t2XRelay(me.pid,m);}
 else if(t==='town-info'&&me.rawP){const inf=t2Clean(d.info);me.rawP.hi.info=inf;t2XRelay(me.pid,{t:'town-info',info:inf});}
 else if(t==='town-pos'&&me.rawP&&t2XPosSet({},d)){const m={t:'town-pos',sk:townSkinId(d.sk),x:d.x,y:d.y,d:d.d,sc:d.sc,z:d.z,nx:d.nx,ny:d.ny,hv:townUid(d.hv),cc:d.cc};me.rawP.pos=m;t2XRelay(me.pid,m);}
 else if(t==='town-say'&&Number.isInteger(d.k))t2XRelay(me.pid,{t:'town-say',k:d.k});
 else if(t==='town-emo'&&Number.isInteger(d.k))t2XRelay(me.pid,{t:'town-emo',k:d.k});}
function t2HiMsg(){return{t:'town-hi',v:1,name:S.meta.name,pg:S.meta.pg==='f'?'f':'m',sk:townMySkin(),uid:T2&&T2.uid,info:t2Info()};}
function t2XcBind(c){const me=T2,x={c,id:'g'+(++me.xn),hi:null,pos:null};me.xc.push(x);
 const go=()=>{if(T2!==me||x.sent)return;x.sent=1;try{c.send(t2HiMsg());}catch(e){}
  if(me.foe&&me.rawP&&me.rawP.hi){c.send({t:'town-x',id:me.pid,m:me.rawP.hi});if(me.rawP.pos)c.send({t:'town-x',id:me.pid,m:me.rawP.pos});}
  me.xc.forEach(o=>{if(o!==x&&o.hi){c.send({t:'town-x',id:o.id,m:o.hi});if(o.pos)c.send({t:'town-x',id:o.id,m:o.pos});}});t2Ui();};
 if(c.open)go();else c.on('open',go);
 c.on('data',d=>{try{if(T2!==me)return;if(me.conn===c)t2Rx(d,me);else t2XcRx(me,x,d);}catch(e){console.warn('마을 손님 메시지 오류',e);}});
 c.on('close',()=>{if(T2!==me||me.keep)return;if(me.conn===c)t2Lost();else t2XcDrop(me,x,true);});c.on('error',()=>{});}
function t2XcRx(me,x,d){if(!d||typeof d!=='object'||typeof d.t!=='string'||d.t.indexOf('town-')!==0)return;const t=d.t;
 if(t==='town-hi'){if(d.v!==1){try{x.c.close();}catch(e){}return;}const m={t:'town-hi',name:t2Name(d.name),pg:d.pg==='f'?'f':'m',sk:townSkinId(d.sk),uid:townUid(d.uid),info:t2Clean(d.info)};const first=!x.hi;x.hi=m;const e=me.xs[x.id]||(me.xs[x.id]=t2XNew(x.id));t2XHiSet(e,m);t2XRelay(x.id,m);
  if(first)try{toast('👥 '+josa(e.name,'이가')+' 마을에 왔어요!');sfx('ok');}catch(z){}townFriendsRefresh();t2Ui();return;}
 const e=me.xs[x.id];if(!e||!x.hi)return;
 if(t==='town-pos'){if(t2XPosSet(e,d)){x.pos={t:'town-pos',sk:e.sk,x:d.x,y:d.y,d:d.d,sc:d.sc,z:d.z,nx:d.nx,ny:d.ny,hv:e.hv,cc:e.cc};t2XRelay(x.id,x.pos);}return;}
 if(t==='town-info'){const inf=t2Clean(d.info);x.hi.info=inf;t2XInfoSet(e,inf);t2XRelay(x.id,{t:'town-info',info:inf});return;}
 if(t==='town-say'&&Number.isInteger(d.k)){t2XSay(e,d.k);t2XRelay(x.id,{t:'town-say',k:d.k});return;}
 if(t==='town-emo'&&Number.isInteger(d.k)){t2XEmo(e,d.k);t2XRelay(x.id,{t:'town-emo',k:d.k});return;}
 if(t==='town-dm'){t2DmIn(d,me,e);return;}
 if(t==='town-gift'){t2GiftIn(d,me,e);return;}
 if(t==='town-gack'){t2GackIn(d,me,e);return;}
 if(t.indexOf('town-inv')===0){t2InviteRx(d,me,x.id);return;}
 if(t==='town-bye'){if(!me.keep)t2XcDrop(me,x,true);}}
function t2XcDrop(me,x,say){const i=me.xc.indexOf(x);if(i<0)return;me.xc.splice(i,1);const e=me.xs[x.id];if(e)t2VtGone(e);delete me.xs[x.id];
 if(x.hi){t2XRelay(x.id,{t:'town-bye'});if(say&&e)try{toast(josa(e.name,'이가')+' 마을을 떠났어요');}catch(z){}}try{x.c.close();}catch(z){}t2InvPeerLeft(me,x.id);townFriendsRefresh();t2Ui();}
// 처음 손님이 나가도 다른 손님이 있으면 마을을 계속 열어 둬요 (다음 손님이 '처음 친구'가 돼요)
function t2Promote(){const me=T2,old=me.foe&&me.foe.name,oldId=me.pid;let x=me.xc.find(o=>o.hi&&o.c.open);if(!x)return false;
 t2XRelay(oldId,{t:'town-bye'});me.xc.splice(me.xc.indexOf(x),1);delete me.xs[x.id];
 me.conn=x.c;me.foe=null;me.rawP=null;me.pid=x.id;me.hostReady=false;me.guestReady=false;me.going=false;
 t2Rx(Object.assign({v:1},x.hi),me);if(x.hi&&me.foe){me.rawP={hi:x.hi,pos:x.pos};if(x.pos)t2Rx(x.pos,me);}
 t2InvPeerLeft(me,oldId);
 try{toast(josa(old||'친구','이가')+' 마을을 떠났어요');}catch(e){}
 try{if(TW&&TW.scene==='fhome'){const ep=townFHomeExitPos();townSetScene('town',ep.x,ep.y,0);}townFriendsRefresh();}catch(e){}
 t2Ui();return true;}
// ---- 손님: 방장이 전달해 준 다른 친구들 ----
function t2XRx(d,me){if(me.host)return;const id=d.id,m=d.m;if(typeof id!=='string'||!/^[a-z0-9]{1,6}$/.test(id)||!m||typeof m!=='object'||typeof m.t!=='string')return;let e=me.xs[id];
 if(m.t==='town-hi'){if(!e){if(Object.keys(me.xs).length>=4)return;e=me.xs[id]=t2XNew(id);t2XHiSet(e,m);try{toast('👥 '+josa(e.name,'이가')+' 마을에 왔어요!');sfx('ok');}catch(z){}}else t2XHiSet(e,m);townFriendsRefresh();t2Ui();return;}
 if(!e)return;
 if(m.t==='town-pos')t2XPosSet(e,m);else if(m.t==='town-info')t2XInfoSet(e,t2Clean(m.info));else if(m.t==='town-say')t2XSay(e,m.k);else if(m.t==='town-emo')t2XEmo(e,m.k);
 else if(m.t==='town-bye'){t2VtGone(e);delete me.xs[id];try{toast(josa(e.name,'이가')+' 마을을 떠났어요');}catch(z){}townFriendsRefresh();t2Ui();}}
function t2XStop(me){try{(me.xc||[]).forEach(x=>{try{if(x.c.open)x.c.send({t:'town-bye'});}catch(e){}setTimeout(()=>{try{x.c.close();}catch(e){}},250);});}catch(e){}}
Object.assign(window.townCoinApi,{xs:()=>T2&&T2.xs,xc:()=>T2&&T2.xc});
// ===== 2단계: 어느 친구 집이든 놀러 가기 (집 꾸밈 · 파트너는 그 친구 것) =====
function townUid(v){return typeof v==='string'&&/^[a-z0-9]{1,6}$/.test(v)?v:'';}
function t2Peers(){return T2&&T2.foe?[T2.foe].concat(t2XList()):[];}
function t2VT(){const v=T2&&T2.vt;return(v&&t2Peers().indexOf(v)>=0)?v:(T2&&T2.foe)||null;} // 지금 놀러 간 집 주인
function t2PetIds(e){return((e&&e.pets)||[]).map(q=>(q&&typeof q==='object')?q.id:q);}
function t2RoomVis(e){if(!TW||!T2||!T2.conn||!T2.conn.open||e.x==null)return false;const m=TW.scene,o=t2VT();
 if(m==='hall')return e.sc==='hall'||e.sc==='arcade';
 if(m==='home')return e.sc==='fhome'&&!!e.hv&&e.hv===T2.uid;
 if(m==='fhome'){if(!o)return false;if(e===o)return e.sc==='home';return e.sc==='fhome'&&!!e.hv&&e.hv===o.uid;}
 return false;}
function t2VisitPick(){const L=t2Peers().filter(e=>e.fur);if(!L.length)return;
 if(L.length===1){T2.vt=L[0];townEnterFHome();return;}
 const acts={_close:()=>closeM(),x:()=>closeM()};
 const b=L.map((e,i)=>{acts['v'+i]=()=>{closeM();if(T2&&t2Peers().indexOf(e)>=0){T2.vt=e;townEnterFHome();}};return `<button class="btn ghost" data-a=v${i} style="padding:12px 6px">🏠 ${esc(e.name)}의 집</button>`;}).join('');
 TW.held.length=0;M(`<h2>🏠 누구 집에 갈까요?</h2><div class=townMenuGrid>${b}</div><div class="mbtns"><button class="btn ghost" data-a=x>닫기</button></div>`,acts);}
function t2VtGone(e){try{if(T2&&T2.vt===e){T2.vt=null;if(TW&&TW.scene==='fhome'){const ep=townFHomeExitPos();townSetScene('town',ep.x,ep.y,0);}}}catch(x){}}
function t2XInfoSet(e,inf){e.fur=inf.fur;e.deco=inf.deco;e.gd=inf.gd;e.pets=inf.pets;t2XYard(e);try{if(TW&&TW.scene==='fhome'&&T2.vt===e)townHomePetsInit();}catch(x){}}

// ===== 3단계: 함께 의뢰 · 선물을 여러 명에게 =====
function t2PeerConn(e){if(!T2||!T2.host)return null;if(e===T2.foe)return T2.conn;const x=T2.xc.find(o=>o.id===e.id);return x?x.c:null;}
function t2PeerByUid(u){return t2Peers().find(e=>e.uid&&e.uid===u)||null;}
function t2GT(){const g=T2&&T2.gt;return(g&&t2Peers().indexOf(g)>=0)?g:(T2&&T2.foe)||null;}
function t2GiftWho(acts){const L=t2Peers();if(L.length<2)return '';const cur=t2GT();
 return '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:2px 0 8px">'+L.map((e,i)=>{acts['gw'+i]=()=>{closeM();T2.gt=e;t2GiftMenu();};return `<button class="btn ${e===cur?'gold sel':'ghost'}" data-a=gw${i} style="padding:6px 10px;font-size:13px">${esc(e.name)}</button>`;}).join('')+'</div>';}
function t2GiftSend(o){const g=t2GT();if(!g)return;
 if(T2.host){const c=t2PeerConn(g);try{c&&c.open&&c.send(o);}catch(e){}}else{try{T2.conn.send(Object.assign({to:g.uid},o));}catch(e){}}}
function t2GiftBack(f,id){if(T2.host){const c=t2PeerConn(f);try{c&&c.open&&c.send({t:'town-gack',id});}catch(e){}}else{try{T2.conn.send({t:'town-gack',id,to:f.uid});}catch(e){}}}
// 받은 선물/확인 메시지 길 찾기: 방장은 받는 사람이 다른 손님이면 그쪽으로 전달해요
function t2GiftIn(d,me,viaEnt){const giver=viaEnt||(me.host?me.foe:(d.fr?t2PeerByUid(d.fr):me.foe))||me.foe;
 if(me.host&&typeof d.to==='string'&&d.to&&d.to!==me.uid){const tg=t2PeerByUid(d.to),c=tg&&t2PeerConn(tg);if(c&&c.open&&giver&&giver.uid&&Number.isInteger(d.id)&&ITEMS.find(i=>i.k===d.k)){try{c.send({t:'town-gift',k:d.k,id:d.id,fr:giver.uid});}catch(e){}}return;}
 t2GiftRx(d,me,giver);}
function t2GackIn(d,me,viaEnt){if(me.host&&typeof d.to==='string'&&d.to&&d.to!==me.uid){const tg=t2PeerByUid(d.to),c=tg&&t2PeerConn(tg),giver=viaEnt||me.foe;if(c&&c.open&&giver&&giver.uid&&Number.isInteger(d.id)){try{c.send({t:'town-gack',id:d.id,to:d.to,fr:giver.uid});}catch(e){}}return;}t2GiftAck(d,me);}
// ===== 4단계: 다른 친구들의 마당 포켓몬도 울타리 안에서 돌아다녀요 (친구마다 최대 2마리) =====
function t2XYard(e){const ids=(e.pets||[]).filter(i=>Number.isInteger(i)),k=ids.join();if(e._yk===k)return;e._yk=k;
 e.ypets=ids.slice(0,1).map(id=>{const x=(FY.x+Math.random()*(FY.w-1))*T,y=(FY.y+Math.random()*(FY.h-1))*T;return{id,x,y,tx:x,ty:y,wait:Math.random()*2000,ph:Math.random()*6,mv:false};});}
function t2XYardAll(){let a=[];t2XList().forEach(e=>{if(e.ypets)a=a.concat(e.ypets);});return a;}
function t2XYardUpdate(dt){const x0=FY.x*T,x1=(FY.x+FY.w-1)*T,y0=FY.y*T,y1=(FY.y+FY.h-1)*T;
 t2XList().forEach(e=>{(e.ypets||[]).forEach(q=>{if(q.wait>0){q.wait-=dt;q.mv=false;return;}const dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy);
  if(d<1){q.tx=x0+Math.random()*(x1-x0);q.ty=y0+Math.random()*(y1-y0);q.wait=1500+Math.random()*3500;q.mv=false;return;}
  const sp=16*dt/1000;q.x+=dx/d*Math.min(sp,d);q.y+=dy/d*Math.min(sp,d);q.mv=true;});});}

// ===== 마을 모드: 움직임 · 칸 도착 · 출구 =====
function townWalkable(x,y){if(TW.scene==='hall')return !townHallSolid(x,y);if(TW.scene==='home'||TW.scene==='fhome')return !homeSolid(x,y)&&!townHomePetBlock(x,y);return x>=0&&y>=0&&x<W&&y<H&&!MAP.solid[y*W+x]&&!(TW.vis&&TW.vis.some(q=>q.tx===x&&q.ty===y))&&!(ZID==='main'&&typeof NPC!=='undefined'&&NPC&&!(TW.vis&&TW.vis.some(q=>q.qnpc))&&x===NPC.x&&y===NPC.y);} // 걷는 NPC 현재 타일·의뢰 NPC 타일로는 못 들어가요 · NPC 목표 타일은 townVisUpdate에서 취소해요 (멀리 있는 NPC 목표까지 막으면 길이 안 보여서 막혀 보여요)
function townUpdate(dt){
 if(TW.scene==='arcade'){townGameUpdate(dt);return;}
 const D=TW.D,p=TW.p;
 if(D.on&&D.state==='type'){D.shown+=dt*.05;const n=Math.min(D.full.length,Math.floor(D.shown));TW.tx.textContent=D.full.slice(0,n);if(n>=D.full.length){D.state='wait';TW.mo.style.visibility='visible';}}
 if(TW.scene==='town'){townPetsUpdate(dt);townVisUpdate(dt);}else if(TW.scene==='home'||TW.scene==='fhome')townHomePetsUpdate(dt);
 townFollowUpdate(dt);
 if(p.jhop&&!p.vault){p.jt=(p.jt||0)+dt/240;if(p.jt>=1){p.jhop=0;p.jt=0;p.jh=0;}else p.jh=Math.sin(p.jt*Math.PI)*9;} // 점프는 대화·페이드 중에도 끝까지 이어져요 (공중에 멈춰 있지 않게)
 if(D.on||TW.busy){return;}
 let guard=0,left=dt;
 while(guard++<3){
  if(p.moving){p.t+=left/(p.vault?MOVE_MS*1.45:MOVE_MS);left=0;
   if(p.t>=1){left=(p.t-1)*(p.vault?MOVE_MS*1.45:MOVE_MS);p.t=0;p.vault=0;if(!p.jhop)p.jh=0;p.x=p.nx;p.y=p.ny;p.px=p.x*T;p.py=p.y*T;p.moving=false;p.par^=1;townStepDone();if(!TW||TW.busy||TW.D.on)return;}
   else{p.px=(p.x+(p.nx-p.x)*p.t)*T;p.py=(p.y+(p.ny-p.y)*p.t)*T;if(p.vault)p.jh=Math.sin(p.t*Math.PI)*12;return;}}
  if(!p.moving){
   let d=curDir();if(d<0&&TW.pend>=0&&performance.now()-(TW.pendT||0)<220)d=TW.pend;TW.pend=-1;
   if(d<0){p.t=0;return;}
   p.dir=d;const nx=p.x+DX[d],ny=p.y+DY[d];
   if(townWalkable(nx,ny)){p.moving=true;p.nx=nx;p.ny=ny;p.t=0;townSnd('step');}else{if((TW.scene==='home'||TW.scene==='fhome')&&p.x===HDOOR[0]&&p.y===HDOOR[1]&&d===0){townSnd('door');if(TW.scene==='fhome')townExitFHome();else townExitHome();}p.t=0;return;}}
 }}
function townStepDone(){
 const p=TW.p;
 if(TW.scene==='hall'){townHallStep();return;}
 if(TW.scene==='home'||TW.scene==='fhome'){if(p.x===HDOOR[0]&&p.y===HDOOR[1]){townSnd('door');if(TW.scene==='fhome')townExitFHome();else townExitHome();}return;}
 const k=p.y*W+p.x,ex=MAP.exits[k],db=MAP.doors[k];
 {const zx=MAP.zx&&MAP.zx[k];if(zx){if(zx.xs){const dx=p.x-zx.xs[0];townZoneGo(zx.to,zx.tx!=null?zx.tx+dx:p.x,zx.ty,zx.d);}else{const dy=p.y-zx.ys[0];townZoneGo(zx.to,zx.tx,zx.ty!=null?zx.ty+dy:p.y,zx.d);}return;}}
 if(ex){townGo(ex.id);return;}
 if(db){townDoor(db);return;}
 if(ZID==='wild'&&MAP.tile[k]===11){TW.grassSteps=(TW.grassSteps||0)+1;if(TW.grassSteps>=3||Math.random()<0.38){TW.grassSteps=0;try{toast('🌿 야생 포켓몬이 튀어나왔다!');}catch(e){}townGo('wild');return;}}else{TW.grassSteps=0;}
 townNearIntro();townFirstCheck();townSpotCheck();}
// 처음 가까이 갔을 때 한 번만 말풍선으로 안내해요
function townNearIntro(){if(!TW||TW.D.on)return;const tm=townMeta(),p=TW.p;
 const list=BUILD.filter(b=>b.intro).map(b=>({id:b.id,x:b.x+b.w/2,y:b.y+b.h/2,ay:b.y*T-6,ax:(b.x+b.w/2)*T,r:5.5,text:b.intro}))
  .concat(EXITS_DEF.map(e=>({id:e.id,x:(e.x[0]+e.x[1])/2+.5,y:e.y,ax:(e.x[0]+1)*T,ay:e.y*T-20,r:5,text:e.intro}))).concat(ZID==='main'?[{id:'plaza',x:13,y:15,ax:13*T,ay:PLAZA.y*T-6,r:5,text:'마을 광장이에요! 동상 자리를 바라보고 A를 누르면 포켓몬·칭호·가구 동상을 세울 수 있어요.'}]:[]).concat(townZxIntro());
 for(const it of list){if(tm.seen[it.id])continue;if(Math.abs(p.x-it.x)<=it.r&&Math.abs(p.y-it.y)<=it.r){
  tm.seen[it.id]=1;TW.bub={text:it.text,ax:it.ax,ay:it.ay,t0:performance.now(),ms:4200};townSnd('chime');try{autoSave();}catch(e){}
  if(it.id==='school'&&tm.intro===1){tm.intro=2;}return;}}}
function townDoor(b){const p=TW.p,d=bDoor(b);
 TW.held.length=0;
 const back=()=>{if(!TW)return;p.y=d.y+1;p.x=d.x;p.px=p.x*T;p.py=p.y*T;p.dir=0;p.moving=false;};
 if(BMENU[b.id]){townSnd('door');back();townBuildMenu(b.id);return;}
 if(b.id==='castle'){if(t2On()){back();t2Castle();return;}townGo('castle');return;}
 if(b.id==='hackarena'){if(t2On()){back();t2ArenaGo();return;}back();townGo('hackarena');return;}
 if(b.id==='dungeon'){if(t2On()){back();t2Dungeon();return;}back();townGo('boss');return;}
 if(b.slot!=null){const o=t2SlotOwner(b.slot);if(o&&o.self){townSnd('door');back();townEnterHomeFrom(b);return;}if(o&&o.peer&&o.peer.fur){townSnd('door');back();T2.vt=o.peer;townEnterFHome();return;}townSnd('door');townSay(o?[o.name+'의 집이에요. 아직 방 정보를 불러오는 중이에요.']:[(b.slot+1)+'번 집 터예요.','친구가 마을에 놀러 오면 여기에 집이 생겨요! 🏡'],back);return;}
 if(b.id==='nbA'&&t2On()){townSnd('door');back();if(!T2.host){townEnterHomeFrom(b);return;}const L=t2Peers().filter(e=>e&&e.fur);if(!L.length){townSay(['이웃집이에요. 아직 친구 집 정보를 불러오는 중이에요.'],back);return;}t2VisitPick();return;}
 if(b.id==='home'){townSnd('door');back();if(t2On()&&!T2.host){T2.vt=T2.foe;const d=bDoor(b);townEnterFHome({z:'main',x:d.x,y:d.y+1});return;}townEnterHomeFrom(b);return;}
 if(b.id==='arcade'){townSnd('door');back();townEnterArcade();return;}
 townSnd('door');townSay(SAY[b.id]||[b.n+'이에요.'],back);}
function townTeleportOld(id){if(!TW||TW.busy)return;const tb=id==='plaza'||id==='shop'?null:BUILD.find(b=>b.id===id);if(id!=='plaza'&&id!=='shop'&&!tb)return;const d=id==='plaza'?{x:13,y:14}:id==='shop'?{x:13,y:21}:bDoor(tb);
 townFadeTo(()=>{townSetScene('town',d.x,d.y+1,0);},ok=>{if(ok)townNearIntro();});}
// 기존 모드 열기: 문 앞 위치를 저장하고, 마을을 완전히 정리한 뒤 기존 함수를 '호출만' 해요
function townLeave(fn,posKind){
 try{townReturnClear();}catch(e){} // 마을을 나가면 귀환 정보는 지워요 (게임 출발 때 다시 저장해요)
 try{const tm=townMeta(),p=TW.p;let pos={x:p.x,y:p.y,d:p.dir};
  if(posKind==='boss'){const db=BUILD.find(b=>b.id==='dungeon');if(db){const d=bDoor(db);pos={x:d.x,y:d.y+1,d:0};}}
  else if(posKind==='hackarena'){const hb=BUILD.find(b=>b.id==='hackarena');if(hb){const d=bDoor(hb);pos={x:d.x,y:d.y+1,d:0};}}
  else if(posKind==='castle'){const cb=BUILD.find(b=>b.id==='castle');if(cb){const d=bDoor(cb);pos={x:d.x,y:d.y+1,d:0};}}
  // 방(집 안)·친구 집에서 나가면 방 안 좌표를 임시 귀환 위치로 두지 않아요 — 돌아올 때 내 방에서 시작해요
  if(!posKind&&(TW.scene==='home'||TW.scene==='fhome'))townResume=null;
  else townResume={zone:ZID,pos};
  tm.mode='hub';tm.modeVer=2;tm.pos=null;tm.zone='main';
  autoSave();}catch(e){}
 if(TW&&TW.arc){townActive=false;townResume=null;}   // 오락실만 하러 온 경우: 다른 화면을 보고 나면 마을이 아니라 기존 로비로
 townClose();
 try{fn();}catch(e){console.warn('마을에서 기존 모드 열기 오류',e);townActive=false;townResume=null;try{townBroken=true;toast('열 수 없어서 기존 로비로 왔어요');}catch(e2){}renderHub();}}
function townGo(kind){if(!TW||TW.busy)return;const cur=TW;cur.busy=true;cur.held.length=0;townSnd('door');cur.fade.classList.add('on');
 const run={wild:()=>startTraining({endless:true}),boss:()=>renderBossMode(),castle:()=>rlLaunch(),hackarena:()=>window.HB&&window.HB.open()}[kind];
 tmo(()=>{try{if(!run)throw new Error('unknown mode: '+kind);townLeave(()=>{ac&&ac();run();},kind);}catch(e){console.warn('마을 모드 이동 오류',e);if(TW===cur){cur.fade&&cur.fade.classList.remove('on');cur.busy=false;}}},300);}

// ===== 마을 모드: 센터 메뉴 (덱 편성 · 도감 · 카드팩 등 기존 화면 열기) =====
function townCenterMenu(){
 const items=[['deck','🃏','덱 짜기'],['dex','📖','도감'],['pack','🎴','카드팩 열기'],['league','🏆','배틀 리그'],['rescue','💖','포켓몬 구출'],['grow','📊','나의 학습 기록'],['map','🗺️','학습 지도'],['ach','🏅','업적 메달'],['season','📅','시즌'],['pvp','⚔️','친구 대전'],['card','🪪','트레이너 카드']];
 const acts={_close:()=>closeM(),x:()=>closeM()};
 const html=items.filter(i=>typeof NAV!=='undefined'&&typeof NAV[i[0]]==='function').map(i=>{acts['go_'+i[0]]=()=>{closeM();townLeave(()=>{ac&&ac();NAV[i[0]]();});};return `<button class="btn ghost" data-a="go_${i[0]}">${i[1]} ${i[2]}</button>`;}).join('');
 acts.go_train=()=>{closeM();townLeave(()=>{ac&&ac();startTraining();});};
 acts.go_story=()=>{closeM();townLeave(()=>{ac&&ac();scLaunch();});};
 acts.go_skill=()=>{closeM();townLeave(()=>{ac&&ac();renderTrainerSkills();});};
 TW.held.length=0;
 M(`<h2>🏥 포켓몬 센터</h2><p class=mut style="text-align:center;font-size:14px">어디로 갈까요?</p>
  <div class=townMenuGrid><button class="btn green" data-a="go_train" style="grid-column:1/-1">🔥 오늘의 훈련</button><button class="btn ghost" data-a="go_story" style="grid-column:1/-1">🌌 스토리 모드</button>${html}<button class="btn ghost" data-a="go_skill" style="grid-column:1/-1">🛡️ 트레이너 스킬</button></div>
  <div class="mbtns"><button class="btn gold" data-a=x>마을로 돌아가기</button></div>`,acts);}

// ===== 마을 모드: 첫 진입 안내 (침대에서 일어남 → 이동 방법 → 센터 위치) =====
function townIntro(){const tm=townMeta();if(!TW||tm.intro>=1)return;
 const mob=matchMedia('(pointer:coarse)').matches;
 townSay(['…으음… 아침이에요! 침대에서 일어났어요. 🛏️',
  mob?'화면을 누른 채 끌면 조이스틱이 나와서 걸을 수 있어요. A 버튼은 말 걸기예요!':'방향키(또는 W A S D)로 걸어요. 스페이스·Enter는 말 걸기예요!',
  '아래쪽 빨간 매트를 밟으면 밖으로 나가요. (🪑 가구 버튼으로 방도 꾸밀 수 있어요)',
  '밖에 나가면 첫 임무 3개가 시작돼요. 모두 끝내면 코인으로 첫 선물을 살 수 있어요!'],()=>{tm.intro=1;try{autoSave();}catch(e){}setTimeout(()=>{if(TW)townDailyPop();},400);});}

// ===== 마을 모드: 그리기 (requestAnimationFrame 하나로) =====
if(typeof window!=='undefined'&&typeof window.__coolNow==='function'&&!window.__coolArcWrap){const _cn=window.__coolNow;window.__coolNow=function(){try{if(TW&&TW.scene==='arcade')return false;}catch(e){}return _cn();};window.__coolArcWrap=1;}
function townLoop(ts){
 if(!TW)return;const t=TW;
 if(document.hidden){t.last=0;TW.raf=requestAnimationFrame(townLoop);return;}
 try{
  const rdt=Math.min(50,t.last?ts-t.last:16.67),dt=(t.scene==='arcade'&&t._sdt)?(t._sdt*.35+rdt*.65):rdt;t.last=ts;t._sdt=dt;
  // 발열 줄이기·저사양 모드면 그리기를 절반으로
  t.fr++;const cool=!!(S.meta.settings&&(S.meta.settings.cool||S.meta.settings.lowfx));
  townUpdate(dt);if(T2){t2FoeUpdate(dt);t2XUpdate(dt);t2Tick(ts);}
  const inArc=TW.scene==='arcade';
  const arcPaused=inArc&&townArcIsPaused();
  if(arcPaused){if(!t._arcPauseTs)t._arcPauseTs=ts;}else if(t._arcPauseTs)t._arcPauseTs=0;
  let step=1;
  if(!inArc){
   const mod=typeof modalOpen==='function'&&modalOpen();
   const anyMv=(t.p&&(t.p.moving||t.p.jhop))||(t.fp&&t.fp.mv)||(T2&&T2.foe&&T2.foe.mv)||(T2&&T2.xs&&Object.values(T2.xs).some(e=>e.mv));
   step=mod?4:((cool||!anyMv)?2:1);
  }
  if(t.fr%step===0)townDraw(arcPaused?t._arcPauseTs:ts);
  t.errs=0;
 }catch(e){console.warn('마을 그리기 오류',e);if(TW&&++TW.errs>=3){townFallback(e);try{renderHub();}catch(e2){}return;}}
 if(TW)TW.raf=requestAnimationFrame(townLoop);}
function townObjDraw(g,o,cx,cy){if(!o||!o.img)return;const X=o.x-cx,Y=o.y-cy;if(o.ruin){const lw=o.img.lw||o.img.width,lh=o.img.lh||o.img.height,sx=X+lw/2,sy=Y+lh-1.5;g.fillStyle='rgba(20,24,45,.2)';g.beginPath();g.ellipse(sx,sy,lw*.46,3.2,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(20,24,45,.28)';g.beginPath();g.ellipse(sx,sy,lw*.32,2.1,0,0,Math.PI*2);g.fill();}if(o.fl){const im=o.img,w=im.lw||im.width,h=im.lh||im.height;g.save();g.translate(X+w,Y);g.scale(-1,1);if(im.lw)g.drawImage(townHiRes(im),0,0,w,h);else g.drawImage(im,0,0);g.restore();}else if(o.img.lw)g.drawImage(townHiRes(o.img),X,Y,o.img.lw,o.img.lh);else if(o.dw){if(o.npc){const sx=X+o.dw/2,sy=Y+o.dh-1;g.fillStyle='rgba(20,24,45,.18)';g.beginPath();g.ellipse(sx,sy,5.5,2.2,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(20,24,45,.28)';g.beginPath();g.ellipse(sx,sy,3.8,1.4,0,0,Math.PI*2);g.fill();}g.imageSmoothingEnabled=true;g.drawImage(o.img,X,Y,o.dw,o.dh);g.imageSmoothingEnabled=false;}else g.drawImage(o.img,X,Y);if(o.anim)o.anim(g,X,Y);
 if(o.e){g.save();const lb=o.img.lbl||[24,11,44],tx=o.e.arrow+' '+o.e.n,FF=' Galmuri11, Jua, sans-serif';g.font='bold 8px'+FF;const mw=g.measureText(tx).width;if(mw>lb[2])g.font='bold '+(8*lb[2]/mw).toFixed(2)+'px'+FF;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(58,30,12,.75)';g.fillText(tx,X+lb[0]+.4,Y+lb[1]+.5);g.fillStyle='#fff';g.fillText(tx,X+lb[0],Y+lb[1]);g.restore();}} // 간판 글씨 (실제 해상도로 그려서 선명해요)
function townPetDomSweep(hideAll){
 const lay=TW&&TW.petLayer;if(!lay)return;
 const pf=TW._pf|0;
 for(let i=lay.children.length-1;i>=0;i--){const el=lay.children[i];if(hideAll||el._pf!==pf)el.style.display='none';}
}

// ===== 마을 모드: 마을 진입 시 '오늘 할 일' 팝업 — 매번 뜸, 전부 완료 시 안 뜸, 목표·퀘스트 펼쳐보기 =====
function townDailyPop(force){
 if(!TW)return;
 try{
  if(!force&&typeof today==='function'&&townMeta().dailyHide===today())return;
  const m=S.meta;
  let trDone=true,trN=8;
  try{trDone=trainDone(m);trN=trainN(m);}catch(e){}
  // 🎯 주간 목표 상태 — 목표만 본다 (퀘스트는 📋 줄이 따로 본다)
  let wgState='done';
  try{
   if(typeof wgSubsFor==='function'){
    const subs=wgSubsFor(m);let r=false,p=false;
    subs.forEach(sub=>{
     const g=sub==='math'?wgEnsure(m):wgxEnsure(m,sub),keys=g&&g.doms||[];
     if(!g||g.claimed)return;
     const cnt=k=>sub==='math'?wgCount(m,k):nkCount(m,sub,k);
     if(keys.length&&keys.every(k=>cnt(k)>=WG_NEED))r=true;else p=true;
    });
    wgState=r?'ready':p?'pend':'done';
   }
  }catch(e){}
  let wqState='done',wqDone=0;
  try{
   if(typeof wqEnsure==='function'&&typeof wqAllDone==='function'&&typeof WQ_DEFS!=='undefined'){
    const q=wqEnsure(m);
    wqDone=WQ_DEFS.filter(df=>(q.q[df.k]||0)>=df.t).length;
    if(!q.claimed&&wqAllDone(m))wqState='ready';
    else if(!q.claimed)wqState='pend';
   }
  }catch(e){}
  // 자동 진입 시 전부 완료면 안 뜬다 (수동 클릭 시에는 항상 열려요)
  if(!force&&trDone&&wgState==='done'&&wqState==='done')return;
  // 펼쳐보기 상세 (주간 게시판과 같은 내용)
  let goalsHtml='',questsHtml='';
  try{if(typeof wgSubsFor==='function'&&typeof wgPanelOne==='function')goalsHtml=wgSubsFor(m).map(s2=>wgPanelOne(m,s2,true)).join('');}catch(e){}
  try{if(typeof wqPanel==='function')questsHtml=wqPanel(m);}catch(e){}
  const pkBtn=`<span class="wgChip pk" style="cursor:pointer;font-size:13px;padding:4px 11px 4px 7px;flex-shrink:0">${typeof I==='function'?I('pack','wgIc')||'🎴':'🎴'}<b>카드팩 10개</b></span>`;
  const row=(ic,t,sub,btnHtml,tg)=>`<div ${tg?`data-a="${tg}" `:''}style="display:flex;align-items:center;gap:10px;padding:10px 2px;border-bottom:1px solid rgba(0,0,0,.08)${tg?';cursor:pointer':''}"><span style="font-size:26px">${ic}</span><div style="flex:1;text-align:left;min-width:0"><b style="font-size:15px">${t}</b><div class=mut style="font-size:13px;line-height:1.4">${sub}</div></div>${tg?`<span class=mut id="${tg}Chev" style="font-size:16px;flex-shrink:0">▾</span>`:''}${btnHtml||''}</div>`;
  const det=(id,html)=>`<div id="${id}" style="display:none;max-height:30vh;overflow-y:auto;text-align:left;padding:2px 0 8px">${html}</div>`;
  const revOn=!!(S.rev&&S.rev.active);
  const revRow=revOn?row('🔒','선생님 복습 진행 중','선생님이 지정한 범위 문제를 풀어요 ('+(S.rev.solved||0)+'문제 풀이)','<button class="btn blue" data-a="go_rev">▶ 풀기</button>'):'';
  const dueN=(()=>{try{return townDueList().length;}catch(e){return 0;}})();
  const wrRow=dueN>0?row('📝','틀린 문제 복습','다시 풀 때가 된 문제 '+dueN+'개 · 최대 5개씩 복습해요','<button class="btn ghost" data-a="go_wrong">복습하기</button>'):'';
  M(`<h2>📋 오늘 할 일</h2><p class=mut style="text-align:center;font-size:13px;margin:0 0 4px">오늘 할 일을 끝내면 카드팩을 받아요!</p><div style="text-align:left">${revRow}${row('🔥','오늘의 훈련',trDone?'오늘 훈련 완료! 🎉':'문제 '+trN+'개 · 🎴 카드팩 1개 받기',trDone?'<span class=mut style="font-size:14px;white-space:nowrap">오늘 완료 ✓</span>':'<button class="btn gold" data-a="go_train">훈련하기</button>')}${wrRow}${row('🎯','이번 주 목표',wgState==='ready'?'보상을 받을 수 있어요!':wgState==='pend'?'진행 중이에요':'이번 주 목표 달성! 🎉',pkBtn,'tg_wg')}${det('wgDetail',goalsHtml)}${row('📋','주간 퀘스트',wqState==='ready'?'모두 완료! 보상을 받으세요':wqState==='pend'?'진행 중 '+wqDone+'/4개':'이번 주 퀘스트 완료! 🎉',pkBtn,'tg_wq')}${det('wqDetail',questsHtml)}</div><div class="mbtns"><button class="btn gold" data-a=x>확인했어요</button><button class="btn blue" data-a="go_rev">📚 선생님 복습</button><button class="btn ghost" data-a="hide_today">오늘 하루 끄기</button></div>`,{
   go_train:()=>{closeM();try{townLearnMark();}catch(e){}if(typeof startTraining==='function')townLeave(()=>startTraining());},
   go_wrong:()=>{closeM();townWrongGo();},
   go_rev:()=>{closeM();if(typeof window.showReviewJoin==='function')window.showReviewJoin();else toast('복습 기능을 불러오지 못했어요');},
   hide_today:()=>{try{townMeta().dailyHide=today();autoSave();}catch(e){}closeM();},
   tg_wg:()=>{const d=document.getElementById('wgDetail'),c=document.getElementById('tg_wgChev');if(!d)return;const open=d.style.display!=='none';d.style.display=open?'none':'block';if(c)c.textContent=open?'▾':'▴';},
   tg_wq:()=>{const d=document.getElementById('wqDetail'),c=document.getElementById('tg_wqChev');if(!d)return;const open=d.style.display!=='none';d.style.display=open?'none':'block';if(c)c.textContent=open?'▾':'▴';},
   x:()=>closeM(),_close:()=>closeM()
  },{wide:true});
  // 펼쳐본 상세 안의 버튼 연결 (주간 게시판과 동일 — 보상은 받으면 팝업 새로고침)
  const bx=document.getElementById('mbox');
  if(bx){
   bx.querySelectorAll('.wgGo').forEach(b=>{b.onclick=()=>{sfx('tap');closeM();townLeave(()=>{if(typeof wgTrainSub==='function')wgTrainSub(b.dataset.sub,b.dataset.k);});};});
   bx.querySelectorAll('.wgClaim').forEach(b=>{b.onclick=e=>{e.stopPropagation();if(typeof wgClaimSub==='function')wgClaimSub(m,b.dataset.sub);closeM();townDailyPop(true);};});
   bx.querySelectorAll('.wqClaim').forEach(b=>{b.onclick=e=>{e.stopPropagation();if(typeof wqClaim==='function')wqClaim(m);closeM();townDailyPop(true);};});
   bx.querySelectorAll('.wqGo').forEach(b=>{b.onclick=e=>{e.stopPropagation();sfx('tap');closeM();townLeave(()=>{if(typeof wqGo==='function')wqGo(b.dataset.k);});};});
  }
 }catch(e){console.warn('오늘 할 일 팝업 오류',e);}
}
function townDraw(ts){
 TW._pf=(TW._pf||0)+1;
 {const k=TW.k||1,g0=TW.g;g0.setTransform(k,0,0,k,0,0);g0.imageSmoothingEnabled=false;}
 if(TW.scene==='hall'){
  TW._petArcSwept=0;
  if(!TW._petHallSwept){townPetDomSweep(true);TW._petHallSwept=1;}
  if(TW.fgCv&&!TW._fgOff){if(TW._fgDirty){const fg=TW.fgCv.getContext('2d');fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,TW.fgCv.width,TW.fgCv.height);TW._fgDirty=0;}TW.fgCv.style.display='none';TW._fgOff=1;}
  townHallRoomDraw(ts);return;
 }
 if(TW.scene==='arcade'){
  TW._petHallSwept=0;
  if(TW.petLayer&&TW._lastPf){TW.petLayer.style.filter='';TW._lastPf='';}
  const G=TW.gm,isJump=!!(G&&G.kind==='jump');
  const needFg=!!(isJump&&!G.hide&&(G.djFx>0||(G.shield&&!G.dead)||G.shBlockT>0));
  if(TW.fgCv){
   if(needFg){
    if(TW._fgOff){TW.fgCv.style.display='';TW._fgOff=0;}
    const fg=TW.fgCv.getContext('2d');fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,TW.fgCv.width,TW.fgCv.height);TW._fgDirty=1;
   }else{
    if(TW._fgDirty){const fg=TW.fgCv.getContext('2d');fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,TW.fgCv.width,TW.fgCv.height);TW._fgDirty=0;}
    if(!TW._fgOff){TW.fgCv.style.display='none';TW._fgOff=1;}
   }
  }
  townGameDraw(ts);
  if(isJump){TW._petArcSwept=0;townPetDomSweep(false);}
  else if(!TW._petArcSwept){townPetDomSweep(true);TW._petArcSwept=1;}
  return;
 }
 TW._petArcSwept=0;TW._petHallSwept=0;
 if(TW.fgCv&&TW._fgOff){TW.fgCv.style.display='';TW._fgOff=0;}
 TW._fgDirty=1;
 const t=TW,g=t.g,vw=t.vw,vh=t.vh,p=t.p,P=SK.pal,low=!!S.meta.settings.lowfx,home=t.scene==='home'||t.scene==='fhome';
  // 이름표는 가까이 있을 때만 (3칸 안) — 멀리 있는 건 숨겨서 번잡하지 않게
  const townNearTile=(tx,ty)=>Math.abs(tx-p.x)<=3&&Math.abs(ty-p.y)<=3;
  const townNearRect=(x,y,w,h)=>{const dx=Math.max(x-p.x,0,p.x-(x+w-1)),dy=Math.max(y-p.y,0,p.y-(y+h-1));return Math.max(dx,dy)<=3;};
 if(!(ts-(t.clk||-9999)<5000)){t.clk=ts;try{const L=townTod(),e=t.w.querySelector('#townClock');if(e)e.textContent=(L.label==='밤'?'🌙 ':L.label==='저녁'?'🌆 ':L.label==='아침'?'🌅 ':'☀️ ')+L.label;}catch(e){}}
 g.fillStyle=home?'#241a2c':P.bg;g.fillRect(0,0,vw,vh);
 // 카메라: 트레이너를 가운데로 · 지도 가장자리에서는 멈춰요 · 화면이 더 크면 지도를 가운데에
 let cx=p.px+8-vw/2,cy=p.py+8-vh/2;const MW=(home?HW:W)*T,MH=(home?HH:H)*T;
 cx=vw>=MW?-(vw-MW)/2:Math.min(MW-vw,Math.max(0,cx));cy=vh>=MH?-(vh-MH)/2:Math.min(MH-vh,Math.max(0,cy));
 if(home&&vh>=MH)cy+=Math.round(14/t.s);
 {const kk=t.k||1;cx=Math.round(cx*kk)/kk;cy=Math.round(cy*kk)/kk;}t.cx=cx;t.cy=cy;
 if(home){const hg=townHomeGround();if(hg.complete&&hg.naturalWidth){g.imageSmoothingEnabled=true;g.drawImage(hg,-cx,-cy,HW*T,HH*T);g.imageSmoothingEnabled=false;}}
 else{g.imageSmoothingEnabled=true;g.drawImage(GROUND,-cx,-cy,W*T,H*T);g.imageSmoothingEnabled=false;} // 2배 땅(1088)을 544로 줄여서 그려요
 // 개체: 화면 밖은 그리지 않아요 · 위쪽 줄 먼저 → 움직이는 것(트레이너·포켓몬)을 y순서로 → 아래쪽 줄
 const objs=home?townHomeObjs():t.objs,vis=o=>{const im=o.img;if(!im)return false;return o.x+im.width>=cx&&o.x<=cx+vw&&o.y+im.height>=cy&&o.y<=cy+vh;};
 const dyn=[{base:p.py+T,draw:()=>{const d=DN[p.dir],vert=p.dir===0||p.dir===1,walk=p.moving?(p.t>=.5?1:0):0,ex=(window.pskHasEx&&window.pskHasEx()),flip=walk&&(vert||ex)&&p.par?1:0,im=townHeroImg(d,walk,flip),kk=t.k||1,X=Math.round(p.px*kk)/kk-cx,jh=p.jh||0,Y=Math.round(p.py*kk)/kk-cy;
  const sc=Math.max(.55,1-jh*.03);g.fillStyle='rgba(20,24,45,.18)';g.beginPath();g.ellipse(X+8,Y+13.5,5.5*sc,2.2*sc,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(20,24,45,.28)';g.beginPath();g.ellipse(X+8,Y+13.5,3.8*sc,1.4*sc,0,0,Math.PI*2);g.fill();
  if(im)townHeroPaint(g,im,X,Y-jh,p.dir===3);}}];
 {const _fpid=townFollowId();if(_fpid)townFollowDrawOne(dyn,g,cx,cy,ts,low,TW.fp,_fpid);}
 if(!home&&t.pets){let _petLim=0;t.pets.concat(t2FoePets(),t.vis||[]).forEach(q=>{if(!q.npc){if(_petLim>=3){q._box=null;return;}_petLim++;}dyn.push({base:q.y+T,draw:()=>{if(q.npc){const _ni=q.npc-1,_wk=TOWN_NPC_WALK[_ni];let _nim,_bob=0;const _dl=q.dir!=null?{down:'f',up:'b',left:'l',right:'r'}[DN[q.dir|0]]:'f';if(_wk&&q.mv){const _ph=(((ts/140)|0)+((q.ph*7)|0))&3;_nim=(_ph&1)?townNpcSpr(_ni,_dl):townNpcWalkSpr(_ni,_dl,_ph>>1);if(!_nim||!(_nim.complete&&_nim.naturalWidth))_nim=townNpcSpr(_ni,_dl);}else{_nim=townNpcSpr(_ni,_dl);if(!_wk)_bob=(!low&&q.mv)?Math.round(Math.abs(Math.sin(ts/130+q.ph))):0;}if(!_nim)return;const _nh=townNpcH(_ni),_nw=Math.max(1,_nh*(_nim._w||16)/(_nim._h||64)),X=Math.round(q.x)-cx,Y=Math.round(q.y)-cy+19-_nh-_bob,sy=Math.round(q.y)-cy+18.5;g.fillStyle='rgba(20,24,45,.18)';g.beginPath();g.ellipse(X+8,sy,5.5,2.2,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(20,24,45,.28)';g.beginPath();g.ellipse(X+8,sy,3.8,1.4,0,0,Math.PI*2);g.fill();g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high';}catch(e){}g.drawImage(_nim,X+8-_nw/2,Y,_nw,_nh);g.imageSmoothingEnabled=false;if(townNearTile(Math.floor(q.x/T),Math.floor(q.y/T)))townPlate(g,NPCS[q.npc-1].n,X+8,Y-4,'#ffb86b');return;}const im=townPetImg(q.id);if(!im.complete||!im.naturalWidth)return;
  const bob=(!low&&q.mv)?Math.round(Math.abs(Math.sin(ts/130+q.ph))*2):0,X=Math.round(q.x)-cx-2,Y=Math.round(q.y)-cy-7-bob;
  const sx=X+10,sy=Y+bob+19.5,{dw,dh}=townPetSize(q.id,im),rx=Math.max(4,Math.min(12,dw*.42)),ry=Math.max(1.8,rx*.36);g.fillStyle='rgba(20,24,45,.18)';g.beginPath();g.ellipse(sx,sy,rx,ry,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(20,24,45,.26)';g.beginPath();g.ellipse(sx,sy,rx*.65,ry*.65,0,0,Math.PI*2);g.fill();townPetDomSync(q,im,sx-dw/2,sy-dh+1.5-bob,dw,dh);}});});}
 if(home)townHomePetsDraw(dyn,g,cx,cy,ts,low);
 if(!home)townSparkDraw(dyn,g,cx,cy,ts,low);
 if(!home&&ZID==='main')SLOTS.forEach((c,si)=>{const v=townViewPlaza().slots[si],rnk=TW.rankCache&&TW.rankCache.rows&&TW.rankCache.rows[si+1];dyn.push({base:(c[1]+1)*T-1,draw:()=>{let X=c[0]*T-cx,Y=c[1]*T-cy-TOWN_PED_UP;const _po=(SK&&SK.snow)?[6,0]:[4.6,0];X+=_po[0];Y+=_po[1];if(X<-20||Y<-20||X>vw+20||Y>vh+20)return;{const ps=townPedestalSpr();g.drawImage(townHiRes(ps),X+ps.ox,Y+ps.oy,ps.lw,ps.lh);}
  if(rnk){
   const tone=['silver','bronze','gray','gray'][si],him=townToneImg(townHeroImgPg('down',0,0,rnk.pg,rnk.sk),tone);
   if(!low&&si<2)townDrawHalo(g,si===0?'silver':'bronze',X+8,Y-5,si===0?18:16,ts,si===0?3:2);
   if(him)townHeroPaint(g,him,X,him.big?Y-12:Y-10,false);
   if(townNearTile(c[0],c[1],2)){const lbl=(si===0?'🥈 2위 ':si===1?'🥉 3위 ':((si+2)+'위 '))+rnk.name,pc=si===0?'#dbe8ff':si===1?'#e8a878':'#d2d6e0';townPlate(g,lbl,X+8,Y-17,pc);}
  }else if(v)townDrawStatue(g,v,X,Y-2,low);else{g.fillStyle='#8f94a6';g.fillRect(X+7,Y+1,2,4);g.fillRect(X+6,Y+2,4,2);}}});});
 if(!home&&ZID==='main'){dyn.push({base:(RANK_STATUE[1]+1)*T+6,draw:()=>{
  const cx0=Math.round((188.0-cx)*2)/2,cy0=Math.round((247.5-cy)*2)/2,top1=TW.rankCache&&TW.rankCache.top1; // 1위 동상: cx0/cy0=받침대 보이는 중심(동심원 중심 188,247.5). 받침대 그림만 보이는 중심이 이미지 중심보다 왼쪽 16px(=2.9도트)라서 그림만 +2.9 (2026-12-04: 캐릭터·이름표·후광·그림자는 cx0 기준)
  g.fillStyle='rgba(20,24,45,.22)';g.beginPath();g.ellipse(cx0,cy0+9,12,3.8,0,0,6.283);g.fill();
  if(!gmDraw(g,'prop_rank_ped',cx0+2.9,cy0,26,26,{center:true})){
   g.fillStyle='#8f8876';g.fillRect(cx0+2.9-10,cy0-5,20,14);g.fillStyle='#e8c45a';g.fillRect(cx0+2.9-10,cy0-6,20,3);
  }
  if(!low)townDrawHalo(g,'gold',cx0,cy0-11,22,ts,4);
  const him=top1?townToneImg(townHeroImgPg('down',0,0,top1.pg,top1.sk),'gold'):null;
  if(him)townHeroPaint(g,him,cx0-8,him.big?cy0-19:cy0-17,false);else{g.fillStyle='#ffd23f';g.fillRect(cx0-3,cy0-14,6,8);}
  townPlate(g,'👑 1위 '+((top1&&top1.name)||'랭킹'),cx0,cy0-25,'#ffd23f');
 }});}
 if(t2FoeVisible()){const f=T2.foe;if(f.fpid)townFollowDrawOne(dyn,g,cx,cy,ts,low,f.fpObj,f.fpid);dyn.push({base:f.py+T,draw:()=>{const dir=DN[f.d|0],mvg=f.mv,walk=mvg&&(((ts/140)|0)%2)?1:0,flip=walk&&(f.d<2||(window.pskHasEx&&window.pskHasEx(f.sk)))&&(((ts/280)|0)%2)?1:0,im=townHeroImgPg(dir,walk,flip,f.pg,f.sk),X=Math.round(f.px)-cx,Y=Math.round(f.py)-cy;
  g.fillStyle='rgba(20,24,45,.18)';g.beginPath();g.ellipse(X+8,Y+13.5,5.5,2.2,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(20,24,45,.28)';g.beginPath();g.ellipse(X+8,Y+13.5,3.8,1.4,0,0,Math.PI*2);g.fill();
  if(im)townHeroPaint(g,im,X,Y,f.d===3);
  townPlate(g,f.name,X+8,Y-3,'#7ad7ff');}});}
 t2XDraw(dyn,g,cx,cy,ts);
 dyn.sort((a,b)=>a.base-b.base);
 const fgList=[];
 let i=0;
 dyn.forEach(d=>{for(;i<objs.length&&objs[i].base<=d.base;i++){const o=objs[i];if(vis(o)){townObjDraw(g,o,cx,cy);fgList.push(o);}}d.draw();});
 for(;i<objs.length;i++){const o=objs[i];if(vis(o)){townObjDraw(g,o,cx,cy);fgList.push(o);}}
 townPetDomSweep(false);
 if(t.fgCv){const fg=t.fgCv.getContext('2d');fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,t.fgCv.width,t.fgCv.height);
  const boxes=(home?[]:(t.pets||[]).concat(t.vis||[],t2FoePets())).concat(TW.fp?[TW.fp]:[]).map(q=>q._box).filter(Boolean);
  if(boxes.length){fg.setTransform(t.k||1,0,0,t.k||1,0,0);fg.imageSmoothingEnabled=false;let fgHit=0;
   fgList.forEach(o=>{const im=o.img,ow=im.lw||im.width,oh=im.lh||im.height,ox=o.x-cx,oy=o.y-cy;
    const hit=boxes.filter(b=>o.base>b[4]&&ox<b[0]+b[2]&&ox+ow>b[0]&&oy<b[1]+b[3]&&oy+oh>b[1]);if(hit.length){fgHit++;fg.save();fg.beginPath();hit.forEach(b=>fg.rect(b[0],b[1],b[2],b[3]));fg.clip();townObjDraw(fg,o,cx,cy);fg.restore();}});
   if(fgHit){const L=townTod();if(L.g>0.02){
    if(!t._fgTmp)t._fgTmp=document.createElement('canvas');
    if(t._fgTmp.width!==t.fgCv.width||t._fgTmp.height!==t.fgCv.height){t._fgTmp.width=t.fgCv.width;t._fgTmp.height=t.fgCv.height;}
    const tg=t._fgTmp.getContext('2d');tg.setTransform(1,0,0,1,0,0);tg.clearRect(0,0,t._fgTmp.width,t._fgTmp.height);tg.drawImage(t.fgCv,0,0);
    fg.save();fg.setTransform(1,0,0,1,0,0);fg.globalCompositeOperation='multiply';fg.fillStyle=L.c;fg.fillRect(0,0,t.fgCv.width,t.fgCv.height);
    fg.globalCompositeOperation='destination-in';fg.drawImage(t._fgTmp,0,0);fg.restore();
   }}}}
 if(home){if(t.bub)t.bub=null;townHomeLight(g,vw,vh,ts);if(t.scene==='home'&&t.moveMode){g.save();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=.6;
   for(let yy=2;yy<HH-1;yy++)for(let xx=0;xx<HW;xx++)g.strokeRect(xx*T-cx+.5,yy*T-cy+.5,T-1,T-1);
   const fur=townMeta().home.fur,sf=(t.selFurn>=0&&fur[t.selFurn])||null;
   if(sf){const sd=FURN[sf[0]],sh=sd?sd.h||1:1;g.strokeStyle='#ffd23f';g.lineWidth=1.4;g.strokeRect(sf[1]*T-cx+.7,sf[2]*T-cy+.7,T-1.4,sh*T-1.4);}
   if(t.selInc){const _ip=townIncPos();g.strokeStyle='#ffd23f';g.lineWidth=1.4;g.strokeRect(_ip[0]*T-cx+.7,_ip[1]*T-cy+.7,T-1.4,T-1.4);}
   g.restore();}
  if((t.scene==='home'||t.scene==='fhome')){const _ip=townIncPos();if(Math.abs(_ip[0]-p.x)<=1&&Math.abs(_ip[1]-p.y)<=1){ /* 부화기 이름표는 딱 붙었을 때(인접 1칸)만 — 방이 9×8로 작아 3칸 기준이면 거의 항상 떠 있었어요 */const _fn=t.scene==='fhome'&&t2VT()?t2VT().name+'의 정원':'🥚 알 부화기';townPlate(g,t.scene==='fhome'?'🥚 '+_fn:_fn,(_ip[0]+.5)*T-cx,_ip[1]*T-3-cy,'#ffd23f');}}if(t.petLayer){const L=townTod(),pf=L.g>.05?'brightness('+(1-Math.min(.6,L.g*.5)*.32).toFixed(2)+')':'';if(t._lastPf!==pf){t._lastPf=pf;t.petLayer.style.filter=pf;}}t2DrawBubbles(g,cx,cy,vw,vh,ts);return;}
 townLighting(g,cx,cy,vw,vh,ts,objs,low);
 if(t.petLayer){const L=t.tod||townTod(),pf=L.g>.02?'brightness('+(1-L.g*.44).toFixed(2)+') saturate('+(1-L.g*.16).toFixed(2)+')':'';if(t._lastPf!==pf){t._lastPf=pf;t.petLayer.style.filter=pf;}}
 // 이름표
 const plate=(txt,x,y)=>townPlate(g,txt,x,y);
 BUILD.forEach(b=>{if(!townNearRect(b.x,b.y,b.w,b.h))return;const x=(b.x+b.dc+.5)*T,y=b.y*T-5-(townBuildingSpr(b).up||0),px=Math.max(38,Math.min(vw-38,x-cx)),py=Math.max(24,Math.min(vh-14,y-cy));plate(townBName(b),px,py);});
 if(ZID==='main'){const x=(PLAZA.x+PLAZA.w/2)*T,y=PLAZA.y*T-5;if(townNearRect(PLAZA.x,PLAZA.y,PLAZA.w,PLAZA.h)&&x>=cx-60&&x<=cx+vw+60&&y>=cy-10&&y<=cy+vh+10)plate('마을 광장',x-cx,y-cy);}else if(ZID==='friends'){const x=17*T,y=FPLAZA.y*T-5;if(townNearRect(FPLAZA.x,FPLAZA.y,FPLAZA.w,FPLAZA.h)&&x>=cx-60&&x<=cx+vw+60&&y>=cy-10&&y<=cy+vh+10)plate('친구 광장',x-cx,y-cy);}
 {const pl=(x,y,txt,col)=>{if(!townNearTile(Math.floor(x/T),Math.floor(y/T)))return;if(x>=cx-60&&x<=cx+vw+60&&y>=cy-10&&y<=cy+vh+10)townPlate(g,txt,x-cx,y-cy,col);};
  if(ZID==='main'){pl((STALL.x+STALL.w/2)*T,STALL.y*T-(townStallSpr().oy||18)-3,'상점');const _qnp=t.vis&&t.vis.find(o=>o.qnpc),_qnx=_qnp?_qnp.x:NPC.x*T,_qny=_qnp?_qnp.y:NPC.y*T;pl(_qnx+8,_qny+15-townNpcH(townNpcIdx()),NPCS[townNpcIdx()].n,'#ffb86b');pl((WBOARD.x+WBOARD.w/2)*T,(WBOARD.y+1)*T-townWeeklyBoardSpr().lh-1,'주간 게시판','#ffd23f');}
  (ZX[ZID]||[]).forEach(e=>pl(e.lx*T+8,e.ly*T,e.label,'#9ad7ff'));
  if(ZID==='main')DECO.forEach(d=>{if(townViewHas(d.k)){const im=townDecoSpr(d.sp);if(im)pl((d.x+1)*T,(d.y+2)*T-(im.lh||im.height)-1,d.n);}});}
 // 건물 위 느낌표 ❗ (오늘 풀 문제 · 열 수 있는 카드팩)
 {const bg=townBadges();if(0&&bg.center){const b=BUILD[0];townDrawBang(g,(b.x+b.w)*T-4-cx,b.y*T-7-cy,low,ts);}
  if(0&&bg.wild){const e=EXITS_DEF[0];townDrawBang(g,(e.x[1]+1)*T-cx+14,e.y*T-14-cy,low,ts);}
  if(ZID==='main'){const _qs=(()=>{try{return townQuests();}catch(e){return [];}})();const _qnm=t.vis&&t.vis.find(o=>o.qnpc),_qx=(_qnm?_qnm.x:NPC.x*T)+8-cx,_qy=(_qnm?_qnm.y:NPC.y*T)+2.5-townNpcH(townNpcIdx())-cy;if(bg.npc)townDrawQuestMark(g,_qx,_qy,low,ts,'?');else if(_qs.some(q=>!q.done))townDrawQuestMark(g,_qx,_qy,low,ts,'!');const _wx=(WBOARD.x+WBOARD.w/2)*T-cx,_wy=(WBOARD.y+1)*T-townWeeklyBoardSpr().lh-18-cy;if(townWeeklyReady())townDrawQuestMark(g,_wx,_wy,low,ts,'?');else if(townWeeklyPending())townDrawQuestMark(g,_wx,_wy,low,ts,'!');}
  if(bg.school){const sb=ZB.main.find(b=>b.id==='school');townDrawBang(g,(sb.x+sb.dc+.5)*T-cx,sb.y*T-20-cy,low,ts);}}
 // 첫 안내 화살표: 센터 위에서 통통
 const tm=townMeta();
 if(ZID==='main'&&tm.intro===1&&!tm.seen.school){const b=BUILD.find(q=>q.id==='school')||BUILD[0],x=(b.x+b.dc+.5)*T-cx,y=b.y*T-34-cy+(low?0:Math.round(Math.sin(ts/220)*2));g.fillStyle='#2d2236';g.fillRect(x-5,y-1,10,3);g.fillStyle='#ffd23f';g.fillRect(x-4,y,8,2);g.fillRect(x-3,y+2,6,2);g.fillRect(x-2,y+4,4,1);g.fillRect(x-1,y+5,2,1);}
 t2DrawBubbles(g,cx,cy,vw,vh,ts);
 // 말풍선
 if(t.bub){const b=t.bub,age=ts-b.t0;if(age>b.ms)t.bub=null;else{townBubble(g,b.text,b.ax-cx,b.ay-cy-8,vw,vh);}}
 // 입자 (꽃가루) — 저사양 모드에서는 없어요
 if(!low&&tm.fx&&SK.particles&&t.parts.length){const pc=SK.particles;g.fillStyle=pc.color;t.parts.forEach(q=>{q.x+=(pc.vx/vw)*.016*q.sp+Math.sin(ts/900+q.ph)*.0004;q.y+=(pc.vy/vh)*.016*q.sp;if(q.y>1.05){q.y=-.05;q.x=Math.random();}if(q.x>1.05)q.x=-.05;g.fillRect(Math.round(q.x*vw),Math.round(q.y*vh),pc.size,pc.size);});}
}
// ===== 마을 모드: 마을 ↔ 기존 로비 바꾸기 (접속 기본값은 항상 기존 로비, 마을로 가기는 항상 내 집 시작) =====
function townSetMode(mode,at){townAt=mode==='town'&&at==='arcade'?at:'';
 const tm=townMeta();tm.mode='hub';tm.modeVer=2;tm.zone='main';tm.pos=null;
 if(mode==='town'){townActive=true;townBroken=false;townResume=null;} // 마을 버튼을 직접 눌러 다시 들어갈 때는 앞선 오류 잠금을 풀고 내 집에서 시작해요
 else{townActive=false;townResume=null;}
 try{autoSave();}catch(e){}
 if(TW)townClose();
 if(mode==='town'){TFRESH=1;try{renderHub();}finally{TFRESH=0;}if(!TW)townActive=false;}
 else renderHub();}

// ===== 마을 모드: renderHub 감싸기 (같은 접속에서 마을 이용 중 기존 모드에서 돌아올 때만 마을로) =====
function townWanted(){
 const m=S.meta;if(!m||!m.name||!m.starter)return false;
 townMeta();
 if(townBroken||window.__sim)return false;
 try{if(!codeValid())return false;}catch(e){return false;}
 try{if(m.seen&&m.seen.tutNew&&!m.seen.tutA)return false;}catch(e){} // 튜토리얼 중에는 기존 로비
 return townActive;}
const __prevHub=renderHub;
renderHub=function(){
 try{if(TW&&S.screen==='town')return;if(townWanted()&&townOpen())return;}catch(e){townFallback(e);}
 const r=__prevHub.apply(this,arguments);
 try{townHubButton();}catch(e){}
 return r;};
// 기존 로비 맨 위의 마을 버튼: 지금은 index.html이 그려요. 업데이트 전에 켜 둔 화면에서 마을에 들어왔을 때만 여기서 만들어요
function townHubButton(){if(S.screen!=='hub')return;const wrap=document.querySelector('#view .wrap');if(!wrap)return;
 const prev=document.getElementById('townToTown');if(prev){if(!prev.dataset.loading&&!prev.dataset.lazy)return;prev.remove();}
 const d=document.createElement('div');d.className='panel townHubBtn';d.id='townToTown';d.dataset.ht='home';d.style.cssText='display:flex;align-items:center;gap:10px;margin-bottom:10px;padding:8px 12px';
 d.innerHTML='<div class=hqIc style="font-size:28px;flex-shrink:0">🏘️</div><div class=hqTxt style="flex:1;min-width:0"><b class=jua style="font-size:17px;white-space:nowrap">마을 모드</b><div class="mut hqSub" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">내 집에서 시작하는 걸어 다니는 마을</div></div><button class="btn green sm hqBtn" id=townToTownB style="flex-shrink:0">마을로 가기</button>';
 const host=document.getElementById('homeQuickRow')||wrap;d.style.marginBottom='0';host.insertBefore(d,host.firstChild);
 d.querySelector('#townToTownB').onclick=()=>{sfx('tap');ac();townSetMode('town');};}

// ===== 마을 모드: 설정 창에 '시작 화면' 줄 넣기 (마을 / 기존 로비) =====
const __prevSettings=showSettings;
showSettings=function(l2){
 const r=__prevSettings.apply(this,arguments);
 try{const bx=document.querySelector(l2?'#mbox2':'#mbox');if(!bx||bx.querySelector('#townSetRow'))return r;
  if(!isTeacher())return r; // 학생에게는 바꿀 것이 없는 줄이라 보이지 않아요
  const tm=townMeta(),close=bx.querySelector('.setClose');if(!close)return r;
  const row=document.createElement('div');row.className='setRow';row.id='townSetRow';
  row.innerHTML=`<div class=setHead><b>시작 화면 🏘️</b><span class=mut style="font-size:12px">기존 로비 고정</span></div><span class=mut style="font-size:12px">접속하면 항상 기존 로비에서 시작하고, 「마을 모드」를 누르면 내 집에서 시작해요</span>`
   +(isTeacher()?`<div style="flex-basis:100%;margin-top:6px"><span class=mut style="font-size:12px">👩‍🏫 마을 스킨</span> <div class=seg style="display:inline-flex;margin-left:6px"><button class="${tm.skin===''?'on':''}" data-ts="">자동</button><button class="${tm.skin==='snow'?'on':''}" data-ts="snow">눈</button><button class="${tm.skin==='autumn'?'on':''}" data-ts="autumn">단풍</button><button class="${tm.skin==='spring'?'on':''}" data-ts="spring">봄</button><button class="${tm.skin==='normal'?'on':''}" data-ts="normal">기본</button></div></div><div style="flex-basis:100%;margin-top:6px"><span class=mut style="font-size:12px">👩‍🏫 마을 시간대</span> <div class=seg style="display:inline-flex;margin-left:6px"><button class="${tm.tod===''?'on':''}" data-td="">지금 시간</button><button class="${tm.tod==='day'?'on':''}" data-td="day">낮</button><button class="${tm.tod==='dusk'?'on':''}" data-td="dusk">저녁</button><button class="${tm.tod==='night'?'on':''}" data-td="night">밤</button></div></div><div style="flex-basis:100%;margin-top:6px"><span class=mut style="font-size:12px">👩‍🏫 선생님 확인용</span> <div class=seg style="display:inline-flex;margin-left:6px"><button class="${tm.tAll?'on':''}" data-tt="1">모든 건물 열기</button><button class="${tm.tAll?'':'on'}" data-tt="0">끄기</button></div></div>`:'');
  close.parentNode.insertBefore(row,close); // setUI 래퍼 안에서도 동작 (close가 #mbox 직접 자식이 아닐 수 있음)
  row.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{tm.skin=b.dataset.ts;try{autoSave();}catch(e){}sfx('tap');const y=bx.scrollTop;showSettings(l2);bx.scrollTop=y;});
  row.querySelectorAll('[data-td]').forEach(b=>b.onclick=()=>{tm.tod=b.dataset.td;try{autoSave();}catch(e){}sfx('tap');const y=bx.scrollTop;showSettings(l2);bx.scrollTop=y;});
  row.querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{tm.tAll=+b.dataset.tt;try{autoSave();}catch(e){}sfx('tap');const y=bx.scrollTop;showSettings(l2);bx.scrollTop=y;});
 }catch(e){console.warn('마을 설정 줄 오류',e);}
 return r;};

// ===== 마을 모드: '이어하기'(goStart) · 불러오기 시 항상 기존 로비로 시작 =====
const __prevGoStart=goStart;
goStart=function(){townActive=false;townResume=null;if(TW)try{townClose();}catch(e){}try{if(S&&S.meta)townMeta();}catch(e){}TFRESH=1;try{return __prevGoStart.apply(this,arguments);}finally{TFRESH=0;}};

// ===== 마을 모드: 처음 화면(renderTitle)으로 갈 때 마을 화면·세션 상태 정리 =====
const __prevRenderTitle=renderTitle;
renderTitle=function(){
 townActive=false;townResume=null;
 if(TW)try{townClose();}catch(e){}
 return __prevRenderTitle.apply(this,arguments);
};

// town-mode.js 로딩 전에 '이어하기'로 기존 로비에 들어온 경우 버튼·하단 탭바를 이어서 채워요
try{
 if(typeof S!=='undefined'&&S.screen==='hub'&&!TW&&!window.__townLoading){
  if(S.meta)townMeta();
  townHubButton();
  const syncHub=()=>{try{if(S.screen==='hub'&&!TW&&(!document.getElementById('townToTown')||document.querySelector('#townToTown[data-loading]')||!document.querySelector('#view .hubTab')))renderHub();}catch(e){}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',syncHub,{once:true});
  else setTimeout(syncHub,0);
 }
}catch(e){}

// 점검용 (콘솔에서 window.townState() 로 지금 상태를 볼 수 있어요)
window.townIncPos=townIncPos;window.townIncSpr=townIncubatorSpr;window.townMoveModeSet=townMoveModeSet;window.townGardenMenu=townGardenMenu;window.townLeave=townLeave;window.townRevSync=townRevSync; // 부화기 점검·복습 연동 (2026-12-07)
window.townMapAscii=()=>{let o='';for(let y=0;y<H;y++){for(let x=0;x<W;x++){const v=MAP.tile[y*W+x];o+=(MAP.door&&0)?'D':'.#T*fBSLXW~@p?'[v]||'?';}o+='\n';}return o;};window.townSprites=()=>{const o={};BUILD.forEach(b=>o['b_'+b.id]=townBuildingSpr(b).toDataURL());EXITS_DEF.forEach(e=>o['x_'+e.id]=townArchSpr(e).toDataURL());for(let i=0;i<6;i++)o['t'+i]=townTreeSpr(i).toDataURL();o.bush=townBushSpr().toDataURL();['h11a','h01','h10','v11','v01','v10','p','cUR','cUL'].forEach(t=>o['fz_'+t]=townFenceSpr(t).toDataURL());o.lamp=townLampSpr().toDataURL();o.bench=townBenchSpr().toDataURL();o.ped=townPedestalSpr().toDataURL();o.sign=townSignSpr().toDataURL();Object.keys(FURN).forEach(k=>o['f_'+k]=townFurnSpr(k).toDataURL());return o;};window.townState=()=>TW;window.townGameState=()=>TW&&TW.game;window.t2State=()=>T2;window.t2Panel=t2Panel;window.t2InviteStart=(...a)=>t2InviteStart(...a);window.t2Say=(k)=>t2Say(k);window.townEnterArcade=()=>townEnterArcade();window.townGameExit=()=>townGameExit();window.t2Stop=(b)=>t2Stop(b);window.t2Castle=()=>t2Castle();window.t2WaitClick=()=>t2WaitClick();window.townEnterFHome=()=>TW&&townEnterFHome();window.t2Start=(...a)=>t2Start(...a);window.townGameAction=()=>TW&&townGameAction();window.townSetScene=(...a)=>TW&&townSetScene(...a);window.townOpen=townOpen;window.townClose=townClose;window.townSetMode=townSetMode;window.townBName=townBName;window.t2Roster=t2Roster;window.t2SlotOwner=t2SlotOwner;window.t2SlotOfPeer=t2SlotOfPeer;window.townDoor=townDoor;window.townExitHome=townExitHome;window.townExitFHome=townExitFHome;window.townZoneSwitch=townZoneSwitch;window.townHomeSkinNow=townHomeSkinNow;window.townCurFur=townCurFur;window.t2VT=t2VT;window.t2Peers=t2Peers;window.t2FoePets=t2FoePets;window.townBuildings=()=>BUILD.slice();window.townZoneId=()=>ZID; // 집 관점 점검용 (콘솔에서도 확인해요)
})();
