/* ===== 학급 보스 레이드 (Class Boss Raid) — Firebase RTDB 우선 + PeerJS 자동 폴백 ===== */
(function () {
 'use strict';

 const GM_B = typeof GM_BASE === 'number' ? GM_BASE : 20000;
 const RAID_URL_KEY = 'monstudy_rtdb_url';
 const RAID_CFG_KEY = 'monstudy_raid_pref';

 const RAID_BOSSES = [
  { id: GM_B + 890, baseId: 890, cat: 'gmax', name: '무한다이노 (무한다이맥스)', tag: '무한다이맥스', bg: '#451238', c: '#ff7aa0', c2: '#c0143c' },
  { id: GM_B + 6, baseId: 6, cat: 'gmax', name: '거다이맥스 리자몽', tag: '거다이맥스', bg: '#4a1c12', c: '#ffe27a', c2: '#ff5a1f' },
  { id: GM_B + 9, baseId: 9, cat: 'gmax', name: '거다이맥스 거북왕', tag: '거다이맥스', bg: '#102e54', c: '#bfeaff', c2: '#2563eb' },
  { id: GM_B + 3, baseId: 3, cat: 'gmax', name: '거다이맥스 이상해꽃', tag: '거다이맥스', bg: '#123b24', c: '#bef264', c2: '#16a34a' },
  { id: GM_B + 815, baseId: 815, cat: 'gmax', name: '거다이맥스 에이스번', tag: '거다이맥스', bg: '#4c1d11', c: '#ffd45c', c2: '#ef4444' },
  { id: GM_B + 812, baseId: 812, cat: 'gmax', name: '거다이맥스 고릴타', tag: '거다이맥스', bg: '#143820', c: '#a7f3d0', c2: '#22c55e' },
  { id: GM_B + 892, baseId: 892, cat: 'gmax', name: '거다이맥스 우라오스', tag: '거다이맥스', bg: '#2e1640', c: '#ffd45c', c2: '#c9300f' },
  { id: 19150, baseId: 150, cat: 'leg', name: '아머드 뮤츠', tag: '특수', bg: '#2a1a4a', c: '#ffd1ec', c2: '#a855f7' },
  { id: 10301, baseId: 718, cat: 'leg', name: '메가 지가르데', tag: '메가', bg: '#0f362d', c: '#6ee7b7', c2: '#10b981' },
  { id: 384, baseId: 384, cat: 'leg', name: '레쿠쟈', tag: '전설', bg: '#0e3628', c: '#a7f3d0', c2: '#10b981' },
  { id: 382, baseId: 382, cat: 'leg', name: '가이오가', tag: '전설', bg: '#0d2c54', c: '#bfeaff', c2: '#2563eb' },
  { id: 383, baseId: 383, cat: 'leg', name: '그란돈', tag: '전설', bg: '#4a1812', c: '#ffd45c', c2: '#dc2626' },
  { id: 493, baseId: 493, cat: 'leg', name: '아르세우스', tag: '전설', bg: '#3b3014', c: '#fff4c4', c2: '#eab308' },
  { id: 483, baseId: 483, cat: 'leg', name: '디아루가', tag: '전설', bg: '#112a4a', c: '#d6eeff', c2: '#3b82f6' },
  { id: 484, baseId: 484, cat: 'leg', name: '펄기아', tag: '전설', bg: '#381948', c: '#f5d0fe', c2: '#c084fc' },
  { id: 487, baseId: 487, cat: 'leg', name: '기라티나', tag: '전설', bg: '#291738', c: '#e9d5ff', c2: '#7c3aed' },
  { id: 800, baseId: 800, name: '네크로즈마', cat: 'leg', tag: '전설', bg: '#1e1b38', c: '#fde047', c2: '#8b5cf6' },
  { id: 1007, baseId: 1007, cat: 'leg', name: '코라이돈', tag: '전설', bg: '#4c161c', c: '#ffd45c', c2: '#ef4444' },
  { id: 1008, baseId: 1008, cat: 'leg', name: '미라이돈', tag: '전설', bg: '#1b1d4e', c: '#bae6fd', c2: '#6366f1' }
 ];

 const H = {
  active: false,
  raidId: '',
  mode: 'peer',
  meta: null,
  boss: null,
  members: {},
  feed: [],
  fxQueue: [],
  fxDrainTimer: 0,
  lastBatchAt: 0,
  batchTimer: 0,
  tickTimer: 0,
  durMs: 300000, // 제한 시간 (시작 전에는 줄지 않아요)
  cdTimer: 0, // 시작 전 10초 세기
  patActive: false,
  patSeq: 0,
  lastPatAt: 0,
  curPat: null,
  lastHitUid: '',
  lastHitName: '',
  lastCastAt: 0,
  lastHitSndAt: 0,
  lastHitAnimAt: 0,
  pendDmg: 0, // 기술이 아직 보스에게 닿지 않은 데미지 (체력바는 닿는 순간에 줄어요)
  bigOn: 0, // 지금 나오고 있는 큰 기술 수
  rs: 1, // 칠판 크기에 맞춘 글자 배율
  lanes: [], // 이름표 자리
  pops: [], // 떠 있는 데미지 숫자 자리
  uiAt: 0, uiTimer: 0, // 순위표를 마지막으로 고친 때
  ending: false, // 체력이 0이 되어 마지막 한 방이 날아가는 중
  finalResult: null,
  peerUids: {}, // 복습 방 연결로 참가한 학생 (연결이 끊기면 기다리지 않아요)
  endSentAt: {},
  cleanupTimer: 0,
  result: null,
  net: null
 };

 const ST = {
  active: false,
  finished: false,
  raidId: '',
  mode: 'peer',
  meta: null,
  pendingInvite: null,
  myUid: '',
  pid: 25,
  sk: null,
  ok: 0,
  wrong: 0,
  dmg: 0,
  combo: 0,
  maxCombo: 0,
  defOk: 0,
  defFail: 0,
  lastHitAt: 0,
  patActive: false,
  lastPatId: '',
  shieldPatId: '',
  lastAtkPatId: '',
  patAtkTimer: 0,
  stunUntil: 0,
  stunTimer: 0,
  stunQ: null,
  abortFallbackGate: null,
  timerIv: 0,
  cdTimer: 0, // 시작 기다리기
  joinAt: 0,
  cdAsk: 0,
  join: null,
  saved: null, // 나갈 때의 내 기록 (다시 들어오면 이어서 해요)
  busy: false,
  qSeq: 0,
  curQ: null,
  lastKoReview: null, // session-only, never sent or saved
  patTtsTimer: 0,
  needNextAfterPat: false,
  skew: 0, // 선생님 기기 시계 - 내 기기 시계
  skewOn: false,
  outbox: [], // 연결이 잠깐 끊긴 동안의 공격
  aliveAt: 0, // 선생님 기기에서 소식이 마지막으로 온 때
  askedAt: 0,
  claimed: {},
  net: null
 };

 const R_esc = v => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
 const fmtNum = n => (Math.max(0, Math.round(n || 0))).toLocaleString('ko-KR');
 const fmtMMSS = ms => {
  const sec = Math.max(0, Math.ceil((ms || 0) / 1000));
  const m = Math.floor(sec / 60), s = sec % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
 };
 const RAID_COUNT_MS = 10000; // 첫 친구가 들어온 뒤 시작까지
 // 등수는 10등까지만 보여 주고, 마지막 두 명은 늘 빼요 (3등까지는 꼭 보여요). 모두의 등수는 선생님 단추로만 봐요
 const shownRanks = n => Math.min(n, Math.max(3, Math.min(10, n - 2)));
 const withTo = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), ms))]);

 function stopRaidTts() {
  clearTimeout(ST.patTtsTimer);
  ST.patTtsTimer = 0;
  try { if (typeof enStop === 'function') enStop(); } catch (e) {}
 }

 const RAID_SAFE_TAGS = new Set([
  'b', 'strong', 'i', 'em', 'u', 'small', 'sub', 'sup', 'br', 'p', 'div', 'span',
  'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'hr',
  'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
  'text', 'tspan', 'defs', 'lineargradient', 'radialgradient', 'stop', 'clippath',
  'pattern', 'marker', 'title'
 ]);
 const RAID_DROP_TAGS = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'link', 'meta', 'foreignobject',
  'form', 'input', 'button', 'a', 'img', 'image', 'use', 'animate', 'set',
  'textarea', 'select'
 ]);
 const RAID_SAFE_ATTRS = new Set([
  'style', 'class', 'colspan', 'rowspan', 'align', 'viewbox', 'width', 'height',
  'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'd', 'points',
  'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray',
  'stroke-linecap', 'stroke-linejoin', 'stroke-opacity', 'opacity', 'transform',
  'font-size', 'font-weight', 'font-family', 'text-anchor', 'dominant-baseline',
  'dx', 'dy', 'id', 'offset', 'stop-color', 'stop-opacity', 'preserveaspectratio',
  'aria-hidden', 'clip-path', 'marker-start', 'marker-end'
 ]);
 const RAID_URL_REF_ATTRS = new Set(['fill', 'clip-path', 'marker-start', 'marker-end']);

 function sanitizeRaidHtml(raw) {
  const s = String(raw == null ? '' : raw);
  if (!s || s.indexOf('<') === -1) return R_esc(s);
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return R_esc(s);
  const tpl = document.createElement('template');
  tpl.innerHTML = s;
  const clean = node => {
   const children = Array.from(node.childNodes);
   for (const ch of children) {
    if (ch.nodeType === 3) continue;
    if (ch.nodeType !== 1) { node.removeChild(ch); continue; }
    const tag = ch.tagName.toLowerCase();
    if (RAID_DROP_TAGS.has(tag)) {
     node.removeChild(ch);
     continue;
    }
    if (!RAID_SAFE_TAGS.has(tag)) {
     clean(ch);
     while (ch.firstChild) node.insertBefore(ch.firstChild, ch);
     node.removeChild(ch);
     continue;
    }
    for (const attr of Array.from(ch.attributes)) {
     const an = attr.name.toLowerCase();
     const val = String(attr.value || '');
     const compact = val.replace(/\/\*[\s\S]*?\*\//g, '').replace(/[\u0000-\u0020\\]/g, '').toLowerCase();
     if (an.startsWith('on') || !RAID_SAFE_ATTRS.has(an)) {
      ch.removeAttribute(attr.name);
      continue;
     }
     if (/javascript:|vbscript:|data:|expression\(/i.test(compact)) {
      ch.removeAttribute(attr.name);
      continue;
     }
     if (compact.includes('url(')) {
      if (an === 'style' || !RAID_URL_REF_ATTRS.has(an) || !/^url\(#[\w-]+\)$/i.test(val.trim())) {
       ch.removeAttribute(attr.name);
       continue;
      }
     }
    }
    clean(ch);
   }
  };
  clean(tpl.content);
  return tpl.innerHTML;
 }

 function formatRaidQHtml(raw, isEn) {
  const safe = sanitizeRaidHtml(raw || '');
  return (!isEn && typeof fmtMath === 'function') ? fmtMath(safe) : safe;
 }

 function formatRaidChoiceHtml(c, isMath, isKoSpace) {
  if (isKoSpace) {
   return '<span class="koTx">' + R_esc(c).replace(/ /g, '\u2060<span class="koSp">∨</span>') + '</span>';
  }
  if (isMath && typeof fmtMath === 'function') return fmtMath(R_esc(c));
  return R_esc(c);
 }

 function getSavedRtdbUrl() {
  try {
   const saved = String(localStorage.getItem(RAID_URL_KEY) || '').trim().replace(/\/+$/, '');
   if (/^https:\/\/[^\s]+$/i.test(saved)) return saved;
  } catch (e) {}
  try {
   if (typeof CLOUD_CFG !== 'undefined' && CLOUD_CFG && CLOUD_CFG.databaseURL) return String(CLOUD_CFG.databaseURL).trim().replace(/\/+$/, '');
  } catch (e) {}
  return '';
 }

 function calcRaidMaxHp(players, minutes, diff) {
  const p = Math.max(1, Number(players) || 1);
  const m = Math.max(1, Number(minutes) || 5);
  const mult = ({ easy: 0.72, normal: 0.92, hard: 1.18 }[diff]) || 0.92;
  return Math.max(500, Math.round((p * m * 3.5 * 100 * mult) / 100) * 100);
 }

 function bossById(id) {
  return RAID_BOSSES.find(b => b.id === Number(id)) || RAID_BOSSES[0];
 }

 function monSpriteHtml(id, kind, cls) {
  try {
   if (typeof monImg === 'function') {
    return String(monImg(id, kind || 'front', cls || '', true)).replace(/\bloading=(['"])lazy\1/i, 'loading="eager"');
   }
  } catch (e) {}
  return `<img class="${cls || ''}" src="" alt="" loading="eager">`;
 }

 function myPartner() {
  let id = 25;
  try { if (typeof partnerId === 'function') id = partnerId() || 25; } catch (e) {}
  let sf = 0;
  try { if (id === 1017 && typeof skinOf === 'function') sf = skinOf(id) || 0; } catch (e) {}
  let sk = { n: '몸통 박치기', fx: 'star', c: '#ffd23f', c2: '#ff8a1f' };
  try {
   if (typeof skillMix === 'function') sk = Object.assign({}, skillMix(id));
   else if (typeof skillOf === 'function') sk = Object.assign({}, skillOf(id));
   if (id === 1017 && sk.fx === 'petalstorm' && typeof OGE_COL !== 'undefined') {
    const oc = OGE_COL[sf] || OGE_COL[0];
    if (oc) { sk.c = oc[0]; sk.c2 = oc[1]; }
   }
  } catch (e) {}
  return { id, sk, sf };
 }

 function getCfgForRev() {
  try { if (typeof S !== 'undefined' && S.rev && S.rev.cfg) return S.rev.cfg; } catch (e) {}
  try { if (window.REV && REV.t && REV.t.cfg) return REV.t.cfg; } catch (e) {}
  return { subs: ['math'], deep: false, math: { sem: '3-1', units: [], chasi: [] } };
 }

 function pickRaidQuestion() {
  const cfg = getCfgForRev();
  try {
   if (window.REV && typeof REV.pickQ === 'function') {
    const rq = REV.pickQ(cfg,{pop:true});
    if (rq) return rq;
   }
  } catch (e) {}
  try { if (typeof pickQ === 'function') return pickQ(); } catch (e) {}
  const a = 3 + Math.floor(Math.random() * 7), b = 2 + Math.floor(Math.random() * 8), ans = String(a * b);
  return {
   sk: 'raid_fb',
   q: `${a} × ${b} = ?`,
   a: ans,
   ch: [ans, String(a * b + 2), String(a * b - 1), String(a * (b + 1))].sort(() => Math.random() - 0.5),
   e: `${a} 곱하기 ${b}은(는) ${ans}입니다.`
  };
 }

 // 캡처 단계 키보드 차단: 특수 패턴 / 10초 기절 중 뒷면 stepSol 입력 막기
 document.addEventListener('keydown', function (e) {
  if (!ST.active) return;
  if (Date.now() < ST.stunUntil) {
   e.stopImmediatePropagation();
   e.preventDefault();
   return;
  }
  if (ST.patActive && document.getElementById('raidSpecOv')) {
   e.stopImmediatePropagation();
  }
 }, true);

 // ----- RTDB 연결 획득 (테스트용 __raidRtdbMock 우선, 그 외 cloudRtdbSdk) -----
 async function acquireRtdb(urlOverride) {
  try {
   if (window.__raidRtdbMock) {
    const mk = typeof window.__raidRtdbMock === 'function' ? window.__raidRtdbMock(urlOverride) : window.__raidRtdbMock;
    if (mk && mk.D && mk.rtdb) return mk;
   }
  } catch (e) {}
  try {
   if (typeof window.cloudRtdbSdk === 'function') {
    return await window.cloudRtdbSdk(urlOverride);
   }
  } catch (e) {}
  return null;
 }

 function closeRtdbNet(net, removePath, prePromise, syncNow) {
  if (!net) return;
  const { D, rtdb, unsubs } = net;
  if (Array.isArray(unsubs)) {
   while (unsubs.length) {
    const fn = unsubs.pop();
    try { if (typeof fn === 'function') fn(); } catch (e) {}
   }
  }
  net.unsubs = [];
  if (D && rtdb) {
   const ops = [];
   if (prePromise) ops.push(Promise.resolve(prePromise).catch(() => {}));
   try {
    if (removePath && net.raidPath && typeof D.remove === 'function' && typeof D.ref === 'function') {
     ops.push(Promise.resolve(D.remove(D.ref(rtdb, net.raidPath))).catch(() => {}));
    }
   } catch (e) {}
   const disconnect = () => {
    try {
     if ((H.net && H.net.rtdb === rtdb) || (ST.net && ST.net.rtdb === rtdb) || ST.joining === rtdb) return; // 나갔다가 바로 다시 들어오는 중이면 끊지 않아요
     if (typeof D.goOffline === 'function') D.goOffline(rtdb);
    } catch (e) {}
   };
   if (syncNow || !ops.length) {
    disconnect();
   } else {
    Promise.race([
     Promise.allSettled(ops),
     new Promise(r => setTimeout(r, 1000))
    ]).then(disconnect, disconnect);
   }
  }
 }

 // ----- 몬스터디 전투 배경 & 파트너 실제 스킬 이펙트(PXF/SIGFX) 통합 엔진 -----
 function applyRaidBattleBg(ov) {
  if (!ov) return;
  let url = '';
  try {
   if (typeof bgPick === 'function' && typeof ART !== 'undefined' && ART.bg && ART.bg.battle) {
    url = bgPick('battle') || '';
   }
  } catch (e) {}
  if (url) {
   ov.classList.add('raidHasArt');
   ov.style.backgroundImage = `url("${url}")`;
  } else {
   ov.classList.remove('raidHasArt');
   ov.style.backgroundImage = '';
  }
 }

 function clearRaidCanvasFx() {
  try { if (typeof PXF !== 'undefined' && typeof PXF.clear === 'function') PXF.clear(); } catch (e) {}
  try {
   const dl = document.getElementById('raidDmgLayer'); if (dl) dl.innerHTML = '';
   const dk = document.getElementById('raidLaunchDock'); if (dk) dk.innerHTML = '';
  } catch (e) {}
 }

 window.addEventListener('resize', () => {
  const ov = document.getElementById('raidOverlay');
  if (!ov || !(H.active || ST.active)) return;
  applyRaidBattleBg(ov);
  if (H.active) fitHost();
  else seatPartner();
 });

 // 그림 파일의 빈 여백을 뺀 진짜 몸 크기 (못 재면 그림 전체로 봐요)
 async function spriteBody(im) {
  if (!im) return null;
  if (!im.complete || !im.naturalWidth) await new Promise(r => { im.addEventListener('load', r, { once: true }); setTimeout(r, 4000); });
  const w = im.naturalWidth, h = im.naturalHeight;
  if (!w || !h) return null;
  let b = null;
  try { if (typeof gifBBox === 'function') b = await withTo(gifBBox(im.currentSrc || im.src), 2500); } catch (e) {}
  if (!b || b.w !== w || b.h !== h) return { w, h, x0: 0, y0: 0, x1: w - 1, y1: h - 1 };
  const ft = await withTo(feetOf(im.currentSrc || im.src, b), 2500).catch(() => null);
  return ft ? Object.assign({ f0: ft[0], f1: ft[1] }, b) : b;
 }
 // 발이 땅에 닿는 너비 (몸 아래쪽 12%): 그림자를 꼬리·날개가 아니라 발밑에 맞춰요
 const FEET = new Map();
 function feetOf(src, b) {
  if (!FEET.has(src)) FEET.set(src, new Promise(res => {
   const im = new Image();
   im.crossOrigin = 'anonymous';
   im.onerror = () => res(null);
   im.onload = () => {
    try {
     const h = Math.max(2, Math.round((b.y1 - b.y0 + 1) * 0.12)), c = document.createElement('canvas');
     c.width = b.w; c.height = h;
     const g = c.getContext('2d');
     g.drawImage(im, 0, h - b.y1 - 1);
     const d = g.getImageData(0, 0, b.w, h).data;
     let a = b.w, z = -1;
     for (let i = 3; i < d.length; i += 4) if (d[i] > 24) { const x = (i >> 2) % b.w; if (x < a) a = x; if (x > z) z = x; }
     res(z < 0 ? null : [a, z]);
    } catch (e) { res(null); }
   };
   im.src = src;
  }));
  return FEET.get(src);
 }
 // 그림자: 가운데와 너비 (몸 너비의 0.5~0.96배 안에서)
 function shadeOf(b, f, floating) {
  const w = (b.x1 - b.x0 + 1) * f, x0 = b.f0 == null || floating ? b.x0 : b.f0, x1 = b.f0 == null || floating ? b.x1 : b.f1;
  const sw = floating ? w * 0.62 : Math.max(w * 0.5, Math.min(w * 0.96, (x1 - x0 + 1) * f * 1.3));
  return { w: sw, h: Math.max(12, sw * 0.14), dx: ((x0 + x1 - b.x0 - b.x1) / 2) * f }; // dx: 몸 가운데에서 발 가운데까지
 }

 // 칠판이 크면 글자도 같은 비율로 커져요 (1280×720에서 보이는 모습이 기준)
 function fitHost() {
  const ov = document.getElementById('raidOverlay');
  if (!ov) return;
  H.rs = Math.max(1, Math.min(3, ov.clientWidth / 1280, ov.clientHeight / 720));
  ov.style.setProperty('--rs', H.rs.toFixed(3));
  seatBoss();
 }

 // 보스를 배경의 아래쪽 발판에 세워요: 몸 크기를 재서 발이 땅에 닿게, 그림자는 발밑에
 const BOSS_FLOAT = { 384: 0.07, 382: 0.1, 718: 0.06, 800: 0.03 }; // 떠 있는 보스 (화면 높이의 몇 배만큼 뜨는지)
 async function seatBoss() {
  const ov = document.getElementById('raidOverlay'), ar = document.getElementById('raidArena'), bw = document.getElementById('raidBossWrap'), sh = document.getElementById('raidBossShade');
  const im = bw && bw.querySelector('.raidBossImg');
  if (!ov || !ar || !im) return;
  const b = await spriteBody(im);
  const W = ar.clientWidth, h0 = ar.clientHeight, OW = ov.clientWidth, OH = ov.clientHeight;
  if (!b || !im.isConnected || !W || !h0) { bw.classList.add('rbOn'); return; }
  const por = window.innerHeight > window.innerWidth * 1.05 && typeof ART !== 'undefined' && ART.bgP && ART.bgP.battle;
  const bg = por ? [320, 560, 0.565] : [320, 180, 0.8]; // 배경 그림의 너비·높이, 아래쪽 발판 가운데 높이
  const cover = Math.max(OW / bg[0], OH / bg[1]);
  const foot = Math.max(h0 * 0.66, Math.min(h0 * 0.88, OH / 2 + bg[1] * cover * (bg[2] + 0.025 - 0.5) - (zTop(ar) - zTop(ov))));
  const bwid = b.x1 - b.x0 + 1, bhei = b.y1 - b.y0 + 1;
  const base = Math.min(Math.min(W * 0.96, Math.max(360, OH * 0.84)) / b.w, Math.min(h0 * 0.94, Math.max(320, OH * 0.73)) / b.h);
  const lift = OH * (BOSS_FLOAT[H.boss && H.boss.baseId] || 0);
  const f = Math.min(Math.max(base, Math.min(base * 1.45, W * 0.72 / bwid, OH * 0.62 / bhei)), W * 0.9 / bwid, (foot - lift - (lift ? 22 : 8)) / bhei);
  const w = bwid * f, h = bhei * f, px = v => v.toFixed(1) + 'px';
  Object.assign(bw.style, { left: px((W - w) / 2), top: px(foot - lift - h), width: px(w), height: px(h) });
  Object.assign(im.style, { left: px(-b.x0 * f), top: px(-b.y0 * f), width: px(b.w * f), height: px(b.h * f) });
  const sd = shadeOf(b, f, lift > 0);
  if (sh) Object.assign(sh.style, { left: px((W - sd.w) / 2 + sd.dx), top: px(foot - sd.h * (lift ? 0.5 : 0.6)), width: px(sd.w), height: px(sd.h) });
  bw.classList.toggle('rbFloat', lift > 0);
  bw.classList.add('rbOn');
  if (sh) sh.classList.add('rbOn');
 }
 const zTop = el => (typeof zRect === 'function' ? zRect(el) : el.getBoundingClientRect()).top;

 // 파트너 몸이 발판 가운데에 서게, 방어막은 그 몸을 딱 감싸게 (그림 속 빈 여백 때문에 한쪽으로 치우치지 않게)
 async function seatPartner() {
  const root = document.getElementById('raidStuRoot'), stage = document.getElementById('raidPartnerStage');
  const im = stage && stage.querySelector('.raidPartnerImg'), hud = root && root.querySelector('.raidStuTop');
  if (hud) root.style.setProperty('--hudH', hud.offsetHeight + 'px');
  const b = await spriteBody(im);
  if (!b || !im.isConnected || !im.offsetWidth) return;
  im.style.left = im.style.top = '0px';
  const f = Math.min(im.offsetWidth / b.w, im.offsetHeight / b.h), w = (b.x1 - b.x0 + 1) * f, h = (b.y1 - b.y0 + 1) * f;
  const foot = im.offsetTop + im.offsetHeight; // 그림은 칸 아래쪽에 붙어 있어요
  im.style.left = (((b.w - 1 - b.x0 - b.x1) / 2) * f).toFixed(1) + 'px';
  im.style.top = ((b.h - 1 - b.y1) * f).toFixed(1) + 'px';
  const mv = /\.(gif|webp)(\?|$)/.test(im.currentSrc || im.src), dw = mv ? b.w * f : w, dh = mv ? b.h * f : h; // 움직이는 그림은 전체, 멈춘 그림은 몸만
  const d = Math.min(stage.clientWidth - 8, stage.clientHeight - 6, Math.max(dw, dh) * 1.12 + 8);
  const pad = stage.querySelector('.raidPartnerPad'), sd = shadeOf(b, f);
  if (pad) Object.assign(pad.style, { left: `calc(50% + ${sd.dx.toFixed(0)}px)`, width: sd.w.toFixed(0) + 'px', height: sd.h.toFixed(0) + 'px', top: (foot - sd.h * 0.6).toFixed(0) + 'px', bottom: 'auto' });
  stage.style.setProperty('--domeD', d.toFixed(0) + 'px');
  stage.style.setProperty('--domeX', (mv ? Math.max(d - stage.clientWidth, Math.min(stage.clientWidth - d, parseFloat(im.style.left) * 2)) / 2 : 0).toFixed(0) + 'px');
  stage.style.setProperty('--domeY', Math.min(stage.clientHeight - d / 2 - 3, foot - dh / 2).toFixed(0) + 'px');
 }

 function raidCenter(el) {
  if (el) {
   try { if (typeof center === 'function') return center(el); } catch (e) {}
   try {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
   } catch (e) {}
  }
  return [window.innerWidth / 2, window.innerHeight / 2];
 }

 // 쪽지(학생 공격·보스 필살기)에 적힌 기술 그대로: 보낸 기기에서 실제로 쓴 이펙트와 색이에요.
 // 이 기기의 스킨·저장으로 다시 고르면 학생이 쓴 기술과 다른 것이 날아갈 수 있어요. 모르는 이펙트면 null (번호로 찾아요)
 function sentRaidSkill(atk) {
  const t = atk.ty != null ? Number(atk.ty) : typeof atk.t === 'number' ? atk.t : NaN;
  if (!atk.fx || !(t >= 0) || typeof SKILL === 'undefined' || !SKILL[t]) return null;
  const b = SKILL[t], fx = String(atk.fx), hex = /^#[0-9a-f]{6}$/i;
  if (atk.sig ? !(typeof SIGFX !== 'undefined' && typeof SIGFX[fx] === 'function') : !SKILL.some(x => x.fx === fx)) return null;
  return {
   t, fx, sig: atk.sig ? 1 : 0, bfx: b.fx, bm: b.m,
   m: ['proj', 'sky', 'ground', 'melee'].indexOf(atk.m) >= 0 ? atk.m : b.m,
   c: hex.test(atk.c) ? atk.c : b.c, c2: hex.test(atk.c2) ? atk.c2 : b.c2
  };
 }

 function resolveRaidSkill(atkOrPid, sfOverride) {
  const atk = (atkOrPid && typeof atkOrPid === 'object') ? atkOrPid : { pid: atkOrPid };
  const pid = Number(atk.pid) || 25;
  const sf = Number(sfOverride != null ? sfOverride : atk.sf) || 0;
  let k = null;
  try {
   if (typeof skillMix === 'function') k = skillMix(pid);
   else if (typeof skillOf === 'function') k = skillOf(pid);
  } catch (e) {}
  k = k ? Object.assign({}, k) : {
   n: atk.skName || '몸통 박치기',
   fx: atk.fx || 'star',
   m: atk.m || 'proj',
   sig: atk.sig ? 1 : 0,
   t: Number(atk.ty != null ? atk.ty : atk.t) || 0,
   c: atk.c || '#ffd23f',
   c2: atk.c2 || '#ff7a2e'
  };
  const sent = sentRaidSkill(atk);
  if (sent) k = Object.assign(sent.fx === k.fx && sent.t === k.t ? k : { n: k.n }, sent);
  else if (pid === 1017 && k.fx === 'petalstorm' && typeof OGE_COL !== 'undefined') {
   const oc = OGE_COL[sf] || OGE_COL[0];
   if (oc) { k.c = oc[0]; k.c2 = oc[1]; }
  }
  if (atk.skName) k.n = String(atk.skName);
  return k;
 }

 const RAID_LAND_MAX = 2700; // 가장 긴 기술(무한다이빔 약 2.4초)보다 조금 길게
 function playRaidSkillFx(opts) {
  const { pid, sf, fromEl, toEl, x0, y0, x1, y1, crit, mode, onImpact } = opts || {};
  const isHostSide = (mode === 'host' || mode === 'boss');
  const isStuSide = (mode === 'student' || mode === 'incoming');
  const isTargetImpactMode = (mode === 'host' || mode === 'boss' || mode === 'incoming');
  const canPlay = () => isHostSide ? (H.active && !H.result) : isStuSide ? (ST.active && !ST.finished) : true;
  if (!canPlay()) return;
  let fired = false;
  const fireImpactOnce = () => {
   if (fired) return;
   fired = true;
   if (!canPlay()) return;
   try { if (typeof onImpact === 'function') onImpact(x1, y1); } catch (e) {}
  };

  let sk = resolveRaidSkill(opts && opts.k ? Object.assign({ pid, sf }, opts.k, { skName: opts.k.n }) : { pid, sf });
  if (opts && opts.k) sk = Object.assign({}, sk, opts.k);
  const pw = crit ? 1.25 : 0.98;
  const cb = !!crit;
  const lite = typeof skLite === 'function' && skLite();
  if (lite && sk.sig && typeof SKLITE_HEAVY !== 'undefined' && SKLITE_HEAVY.has(sk.fx)) {
   sk = Object.assign({}, sk, { sig: 0, fx: sk.bfx || 'fire', m: sk.bm || 'proj' });
  }

  const fxOff = (typeof PXF === 'undefined') || (typeof pxFxOff === 'function' && pxFxOff());
  if (fxOff) {
   if (isTargetImpactMode) setTimeout(fireImpactOnce, 160);
   return;
  }

  try { if (fromEl && typeof skAura === 'function') skAura(sk, fromEl, pw); } catch (e) {}
  if (mode === 'student' || mode === 'incoming') {
   try { window.SKSND && SKSND.cast(sk.t || 0, pw, ST.combo >= 3, cb, 0, x0); } catch (e) {}
  } else if (isHostSide) {
   const now = performance.now();
   if (now - H.lastCastAt > 180) {
    H.lastCastAt = now;
    try { window.SKSND && SKSND.cast(sk.t || 0, pw, cb, false, 0, x0); } catch (e) {}
   }
  }

  // 1) 고유 스킬 이펙트 (SIGFX)
  if (sk.sig && typeof SIGFX !== 'undefined' && typeof SIGFX[sk.fx] === 'function') {
   let capTid = 0;
   if (isTargetImpactMode) capTid = setTimeout(fireImpactOnce, RAID_LAND_MAX); // 보통은 아래에서 기술이 실제로 닿는 순간에 불려요
   try {
    const p = SIGFX[sk.fx]({
     x0, y0, x1, y1,
     R: isHostSide ? 54 : mode === 'incoming' ? 48 : 38,
     pw, cb, epic: false,
     k: sk, toEl, fromEl, sf: sf || 0,
     mini: true, nocharge: mode === 'host' || mode === 'student',
     rs: isHostSide ? 0.72 : 0.76
    });
    if (isTargetImpactMode) {
     Promise.resolve(p).then(() => { clearTimeout(capTid); fireImpactOnce(); }, () => { clearTimeout(capTid); fireImpactOnce(); });
    } else {
     Promise.resolve(p).catch(() => {});
    }
   } catch (e) {
    clearTimeout(capTid);
    if (isTargetImpactMode) fireImpactOnce();
   }
   return;
  }

  // 2) 일반 타입 스킬 이펙트 (PXF skShoot / skBolt / skRockFall / skUpheave / skBurst)
  try {
   if (mode === 'student') {
    if (sk.m === 'sky' && sk.fx === 'bolt') {
     const steps = 8;
     const pts = [[x0, y0]];
     for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      pts.push([x0 + (i === steps ? 0 : (Math.random() - 0.5) * 34), y0 + (y1 - y0) * t]);
     }
     PXF.add(0, 320, x0, y0, (P, pp, t) => {
      const S0 = PXF.S(), f = PXF.fr(pp);
      if (f % 3 === 1 && t > 0.2) return;
      const g = pts.map(q => [q[0] / S0, q[1] / S0]);
      const al = t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.45);
      P.ga(al);
      for (let i = 1; i < g.length; i++) {
       P.line(g[i - 1][0], g[i - 1][1], g[i][0], g[i][1], sk.c2 || '#f7b500', 5);
       P.line(g[i - 1][0], g[i - 1][1], g[i][0], g[i][1], sk.c || '#fff59a', 3);
       P.line(g[i - 1][0], g[i - 1][1], g[i][0], g[i][1], '#ffffff', 1);
      }
      P.ga(1);
     }, { nf: 1 });
    } else if (typeof skShoot === 'function') {
     Promise.resolve(skShoot(sk, [x0, y0], [x1, y1], pw)).catch(() => {});
    }
    return;
   }

   if (sk.m === 'sky') {
    if (sk.fx === 'bolt' && typeof skBolt === 'function') {
     skBolt(sk, x1, y1, pw);
     setTimeout(() => { if (!canPlay()) return; try { toEl && typeof skBurst === 'function' && skBurst(sk, toEl, pw, cb); } catch (e) {} fireImpactOnce(); }, 110);
    } else if (typeof skRockFall === 'function') {
     skRockFall(sk, x1, y1, pw);
     setTimeout(() => { if (!canPlay()) return; try { toEl && typeof skBurst === 'function' && skBurst(sk, toEl, pw, cb); } catch (e) {} fireImpactOnce(); }, 280);
    } else {
     fireImpactOnce();
    }
   } else if (sk.m === 'ground' && typeof skUpheave === 'function') {
    skUpheave(sk, x1, y1, 52, pw);
    setTimeout(() => { if (!canPlay()) return; try { toEl && typeof skBurst === 'function' && skBurst(sk, toEl, pw, cb); } catch (e) {} fireImpactOnce(); }, 200);
   } else if (typeof skShoot === 'function') {
    Promise.resolve(skShoot(sk, [x0, y0], [x1, y1], pw)).then(() => {
     if (!canPlay()) return;
     try { toEl && typeof skBurst === 'function' && skBurst(sk, toEl, pw, cb); } catch (e) {}
     fireImpactOnce();
    }, () => fireImpactOnce());
   } else {
    fireImpactOnce();
   }
  } catch (e) {
   if (isTargetImpactMode) fireImpactOnce();
  }
 }

 // 보스 필살기 예고: 보스 색 빛이 두 번 모여들어요
 function raidWarnFx(el, col) {
  try {
   if (el && !pxFxOff()) {
    const c = bossBright(col), k = { c, c2: shade(c, 0.6) };
    skAura(k, el, 1);
    setTimeout(() => { if (H.active && !H.result && el.isConnected) skAura(k, el, 1); }, 420);
   }
  } catch (e) {}
  try { SND.go('b_warn', { pr: 1 }); } catch (e) {}
 }

 // ==========================================================================
 // 1. 선생님 레이드 설정 모달 & 전자칠판 전투 화면
 // ==========================================================================
 function openSetupModal() {
  if (H.active) { toast('이미 학급 레이드가 진행 중이에요'); return; }
  const savedPref = (() => {
   try { return JSON.parse(localStorage.getItem(RAID_CFG_KEY) || '{}') || {}; } catch (e) { return {}; }
  })();
  const stuCount = (window.REV && REV.t && REV.t.students) ? Object.values(REV.t.students).filter(s => s.online).length : 0;
  const st = {
   cat: savedPref.cat || 'gmax',
   bossId: savedPref.bossId || RAID_BOSSES[1].id,
   durMin: savedPref.durMin || 5,
   patSec: savedPref.patSec != null ? savedPref.patSec : 60,
   players: Math.max(1, stuCount || savedPref.players || 20),
   diff: savedPref.diff || 'normal',
   customHp: 0,
   rtdbUrl: getSavedRtdbUrl()
  };

  const renderModal = () => {
   const list = RAID_BOSSES.filter(b => b.cat === st.cat);
   if (!list.some(b => b.id === st.bossId)) st.bossId = list[0].id;
   const curBoss = bossById(st.bossId);
   const autoHp = calcRaidMaxHp(st.players, st.durMin, st.diff);
   const useHp = st.customHp > 0 ? st.customHp : autoHp;
   const rtdbReady = /^https:\/\/[^\s]+$/i.test(st.rtdbUrl);

   const html = `<h2 style="margin:0 0 6px">👹 학급 보스 레이드 소환</h2>
    <p class=mut style="text-align:center;font-size:12.5px;margin:0 0 8px">복습 범위: <b>${R_esc((window.REV && REV.cfgSummary) ? REV.cfgSummary(getCfgForRev()) : '현재 복습 범위')}</b> · 격파 시 <b>5문제+ 정답</b> 학생 전원 전설 조각 1개!</p>
    <div class=raidSetBody>
     <div class=raidSetSec>
      <div class=raidSetLbl><span>① 보스 포켓몬 선택</span>
       <div class=tcSeg>
        <button type=button class="btn sm ${st.cat === 'gmax' ? 'purple sel' : 'ghost'}" data-rcat=gmax>🌋 거다이맥스</button>
        <button type=button class="btn sm ${st.cat === 'leg' ? 'purple sel' : 'ghost'}" data-rcat=leg>⭐ 전설·특수</button>
       </div>
      </div>
      <div class=raidSetBossGrid>
       ${list.map(b => `<button type=button class="raidBossOpt${b.id === st.bossId ? ' on' : ''}" data-rboss="${b.id}">${monSpriteHtml(b.id, 'front')}<b>${R_esc(b.name.replace('거다이맥스 ', ''))}</b></button>`).join('')}
      </div>
     </div>
     <div class=raidSetSec>
      <div class=raidSetLbl><span>② 레이드 제한 시간 (분)</span><span class=mut style="font-size:11.5px">${st.durMin}분</span></div>
      <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
       ${[3, 5, 7, 10].map(m => `<button type=button class="btn sm ${st.durMin === m ? 'blue sel' : 'ghost'}" data-rdur="${m}">${m}분</button>`).join('')}
       <input type=number class=inp id=rdDurIn min=1 max=30 value="${st.durMin}" style="width:68px;padding:5px 8px;font-size:14px;text-align:center"> <small class=mut>분</small>
      </div>
     </div>
     <div class=raidSetSec>
      <div class=raidSetLbl><span>③ 보스 특수 패턴 (광역기 방어 문제)</span><span class=mut style="font-size:11.5px">오답 시 10초 기절</span></div>
      <div style="display:flex;gap:5px;flex-wrap:wrap">
       <button type=button class="btn sm ${st.patSec === 60 ? 'red sel' : 'ghost'}" data-rpat="60">⚡ 1분마다</button>
       <button type=button class="btn sm ${st.patSec === 120 ? 'red sel' : 'ghost'}" data-rpat="120">⚡ 2분마다</button>
       <button type=button class="btn sm ${st.patSec === 0 ? 'blue sel' : 'ghost'}" data-rpat="0">끄기</button>
      </div>
     </div>
     <div class=raidSetSec>
      <div class=raidSetLbl><span>④ 참여 인원 & 난이도 (HP 자동 계산)</span><span class=mut style="font-size:11.5px">${stuCount ? '복습 접속 ' + stuCount + '명 감지됨' : '직접 조정 가능'}</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
       <input type=number class=inp id=rdPlIn min=1 max=100 value="${st.players}" style="width:72px;padding:5px 8px;font-size:14px;text-align:center"> <span style="font-size:13px">명</span>
       ${[['easy', '쉬움'], ['normal', '보통'], ['hard', '도전']].map(([k, n]) => `<button type=button class="btn sm ${st.diff === k ? 'green sel' : 'ghost'}" data-rdiff="${k}">${n}</button>`).join('')}
      </div>
      <div class=raidHpPreview>
       <span>선택 보스: <b>${R_esc(curBoss.name)}</b></span>
       <span>자동 HP: <b>${fmtNum(useHp)}</b> <small>(${st.players}명×${st.durMin}분 기준)</small></span>
      </div>
     </div>
     <details class="raidSetSec raidSetNet"${st.netOpen ? ' open' : ''}>
      <summary>🔌 연결 설정 <small>(안 바꿔도 돼요)</small></summary>
      <div style="display:flex;gap:6px;align-items:center;margin-top:8px">
       <input class=inp id=rdUrlIn placeholder="Firebase 실시간 저장소 주소 (https://…)" value="${R_esc(st.rtdbUrl)}" style="flex:1;min-width:120px;font-size:12px;padding:6px 8px">
       <button type=button class="btn ghost sm" id=rdUrlSave>저장</button>
      </div>
      <div class=mut style="font-size:12px;margin-top:5px;line-height:1.45">${rtdbReady ? '지금은 이 저장소로 연결하고, 안 되면 복습 방으로 이어져요.' : '주소가 비어 있어서 복습 방으로 바로 연결해요.'}</div>
     </details>
    </div>
    <div class=mbtns>
     <button type=button class="btn purple big" id=rdSummonBtn>👹 보스 소환!</button>
     <button type=button class="btn ghost" data-a=x>닫기</button>
    </div>`;

   const was = document.querySelector('#mbox .raidSetBody'), keep = was ? was.scrollTop : 0; // 아래쪽 단추를 눌러도 맨 위로 튀지 않게
   M(html, { x: () => closeM(), _close: () => closeM() }, { wide: true });
   const bx = document.getElementById('mbox');
   if (!bx) return;
   if (keep) bx.querySelector('.raidSetBody').scrollTop = keep;
   bx.querySelectorAll('[data-rcat]').forEach(b => b.onclick = () => { st.cat = b.dataset.rcat; renderModal(); });
   bx.querySelectorAll('[data-rboss]').forEach(b => b.onclick = () => { st.bossId = Number(b.dataset.rboss); renderModal(); });
   bx.querySelectorAll('[data-rdur]').forEach(b => b.onclick = () => { st.durMin = Number(b.dataset.rdur); st.customHp = 0; renderModal(); });
   bx.querySelectorAll('[data-rpat]').forEach(b => b.onclick = () => { st.patSec = Number(b.dataset.rpat); renderModal(); });
   bx.querySelectorAll('[data-rdiff]').forEach(b => b.onclick = () => { st.diff = b.dataset.rdiff; st.customHp = 0; renderModal(); });
   const di = bx.querySelector('#rdDurIn');
   if (di) di.onchange = () => { st.durMin = Math.max(1, Math.min(30, Number(di.value) || 5)); renderModal(); };
   const pi = bx.querySelector('#rdPlIn');
   if (pi) pi.onchange = () => { st.players = Math.max(1, Math.min(100, Number(pi.value) || 1)); renderModal(); };
   const nt = bx.querySelector('.raidSetNet');
   if (nt) nt.ontoggle = () => { st.netOpen = nt.open; };
   const us = bx.querySelector('#rdUrlSave');
   if (us) us.onclick = () => {
    const val = (bx.querySelector('#rdUrlIn').value || '').trim().replace(/\/+$/, '');
    st.rtdbUrl = val;
    try { localStorage.setItem(RAID_URL_KEY, val); } catch (e) {}
    toast(val ? '연결 주소를 저장했어요' : '연결 주소를 비웠어요. 복습 방으로 연결해요');
    renderModal();
   };
   const sm = bx.querySelector('#rdSummonBtn');
   if (sm) sm.onclick = async () => {
    const uIn = (bx.querySelector('#rdUrlIn').value || '').trim().replace(/\/+$/, '');
    st.rtdbUrl = uIn;
    if (uIn) { try { localStorage.setItem(RAID_URL_KEY, uIn); } catch (e) {} }
    try { localStorage.setItem(RAID_CFG_KEY, JSON.stringify({ cat: st.cat, bossId: st.bossId, durMin: st.durMin, patSec: st.patSec, players: st.players, diff: st.diff })); } catch (e) {}
    const opt = { bossId: st.bossId, durMin: st.durMin, patSec: st.patSec, players: st.players, diff: st.diff, maxHp: calcRaidMaxHp(st.players, st.durMin, st.diff), rtdbUrl: st.rtdbUrl };
    closeM();
    await startHostRaid(opt);
   };
  };
  renderModal();
 }

 async function startHostRaid(opt) {
  hostStop(true);
  try { const ul = document.getElementById('unlock'); if (ul) ul.classList.remove('on'); } catch (e) {}
  const boss = bossById(opt.bossId);
  const raidId = 'raid_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const now = Date.now();
  const durMs = Math.max(60000, Math.round((opt.durMin || 5) * 60000));
  const maxHp = Math.max(500, Number(opt.maxHp) || calcRaidMaxHp(opt.players || 20, opt.durMin || 5, opt.diff || 'normal'));
  const cfgSum = (window.REV && REV.cfgSummary) ? REV.cfgSummary(getCfgForRev()) : '복습 문제';
  const hostRoom = (window.REV && REV.t && REV.t.room) || '';
  const rtdbUrl = (opt && opt.rtdbUrl !== undefined) ? String(opt.rtdbUrl || '').trim().replace(/\/+$/, '') : getSavedRtdbUrl();

  const meta = {
   raidId,
   status: 'active',
   bossId: boss.id,
   baseId: boss.baseId,
   bossName: boss.name,
   bossTag: boss.tag,
   bossC: boss.c,
   bossC2: boss.c2,
   bossBg: boss.bg,
   maxHp,
   hp: maxHp,
   startAt: 0, // 첫 친구가 들어오면 정해져요 (beginCountdown)
   endAt: now + durMs,
   durMin: opt.durMin || 5,
   patSec: opt.patSec != null ? Number(opt.patSec) : 60,
   expPlayers: opt.players || 20,
   diff: opt.diff || 'normal',
   cfgSummary: cfgSum,
   hostRoom,
   rtdbUrl,
   updatedAt: now,
   top5: []
  };

  Object.assign(H, {
   active: true, raidId, mode: 'peer', meta, boss,
   members: {}, feed: [], fxQueue: [], fxDrainTimer: 0,
   lastBatchAt: 0, batchTimer: 0, tickTimer: 0, durMs, cdTimer: 0,
   patActive: false, patSeq: 0, lastPatAt: now, curPat: null,
   lastHitUid: '', lastHitName: '', lastCastAt: 0, lastHitSndAt: 0, lastHitAnimAt: 0,
   pendDmg: 0, bigOn: 0, ending: false, finalResult: null, peerUids: {}, endSentAt: {},
   lanes: [], pops: [], uiAt: 0,
   cleanupTimer: 0, result: null, net: null
  });

  // RTDB 연결 시도 (URL 있고 성공 시 rtdb, 아니면 PeerJS 폴백)
  if (rtdbUrl) { try { toast('👹 보스를 부르는 중이에요…'); } catch (e) {} }
  const sdk = rtdbUrl ? await withTo(acquireRtdb(rtdbUrl), 7000).catch(() => null) : null; // 학교 인터넷이 막으면 7초 뒤 복습 방 연결로 이어요
  if (sdk && sdk.D && sdk.rtdb && H.active && H.raidId === raidId) {
   const { D, rtdb } = sdk;
   const net = { D, rtdb, raidPath: 'raids/' + raidId, unsubs: [] };
   try {
    if (typeof D.goOnline === 'function') D.goOnline(rtdb);
    const baseRef = D.ref(rtdb, net.raidPath);
    try {
     if (typeof D.onDisconnect === 'function') D.onDisconnect(baseRef).remove();
    } catch (e) {}
    await withTo(D.set(D.ref(rtdb, net.raidPath + '/meta'), meta), 4500);
    // 공격 이벤트 스트림 구독
    const atkRef = D.ref(rtdb, net.raidPath + '/attacks');
    const seenKeys = new Set();
    const uAtk = D.onChildAdded(atkRef, snap => {
     if (!H.active || H.raidId !== raidId) return;
     const k = snap && snap.key;
     if (k && seenKeys.has(k)) return;
     if (k) seenKeys.add(k);
     const d = snap && typeof snap.val === 'function' ? snap.val() : (snap && snap.val);
     if (d) handleHostAttack(d);
    });
    if (typeof uAtk === 'function') net.unsubs.push(uAtk);
    // 참가자 구독
    const memRef = D.ref(rtdb, net.raidPath + '/members');
    const uMem = D.onValue(memRef, snap => {
     if (!H.active || H.raidId !== raidId) return;
     const obj = (snap && typeof snap.val === 'function' ? snap.val() : (snap && snap.val)) || {};
     Object.keys(obj).forEach(uid => {
      const m = obj[uid];
      if (!m) return;
      const cur = H.members[uid];
      if (!cur) H.members[uid] = Object.assign({ uid, name: '학생', pid: 25, dmg: 0, ok: 0, wrong: 0, maxCombo: 0, defOk: 0, defFail: 0, online: true }, m);
      else {
       cur.name = m.name || cur.name;
       cur.pid = m.pid || cur.pid;
       cur.wrong = Math.max(cur.wrong || 0, Number(m.wrong) || 0);
       cur.defOk = Math.max(cur.defOk || 0, Number(m.defOk) || 0);
       cur.defFail = Math.max(cur.defFail || 0, Number(m.defFail) || 0);
       if (typeof m.online === 'boolean') cur.online = m.online;
      }
      if (H.curPat && m.patId === H.curPat.id) recordHostPatternAnswer(uid, m.patId, !!m.patOk);
     });
     if (H.curPat && !H.curPat.attackFired) checkAllPatternAnswered();
     updateHostUi();
     if (Object.keys(H.members).length) beginCountdown();
    });
    if (typeof uMem === 'function') net.unsubs.push(uMem);

    H.mode = 'rtdb';
    H.meta.mode = 'rtdb';
    H.net = net;
   } catch (e) {
    console.warn('[ClassRaid] RTDB 초기화 실패 → PeerJS 폴백:', e);
    closeRtdbNet(net, false);
    H.mode = 'peer';
    H.meta.mode = 'peer';
   }
  } else {
   H.mode = 'peer';
   H.meta.mode = 'peer';
  }

  renderHostScreen();
  // 복습 방 학생들에게 보스 출현 전파
  try {
   if (window.REV && typeof REV.sendToAll === 'function') {
    REV.sendToAll({ t: 'raid_open', raid: getInvitePayload() });
   }
  } catch (e) {}

  H.tickTimer = setInterval(() => hostTick(), 500);
  try { window.SKSND && SKSND.epicBoom(0, 0); } catch (e) {}
 }

 function getInvitePayload() {
  if (!H.meta) return null;
  return {
   raidId: H.meta.raidId,
   mode: H.mode,
   rtdbUrl: H.mode === 'rtdb' ? H.meta.rtdbUrl : '',
   bossId: H.meta.bossId,
   baseId: H.meta.baseId,
   bossName: H.meta.bossName,
   bossTag: H.meta.bossTag,
   bossC: H.meta.bossC,
   bossC2: H.meta.bossC2,
   bossBg: H.meta.bossBg,
   maxHp: H.meta.maxHp,
   hp: H.meta.hp,
   startAt: H.meta.startAt,
   endAt: H.meta.startAt ? H.meta.endAt : Date.now() + H.durMs,
   durMin: H.meta.durMin,
   patSec: H.meta.patSec,
   cfgSummary: H.meta.cfgSummary,
   now: Date.now() // 학생 기기 시계가 틀려도 남은 시간이 맞게
  };
 }

 // 첫 친구가 들어오면 10초를 세고 시작해요. 제한 시간도 보스 패턴도 그때부터 재요
 function beginCountdown() {
  const m = H.meta;
  if (!H.active || !m || H.result || m.startAt) return;
  const t = Date.now();
  m.startAt = t + RAID_COUNT_MS;
  m.endAt = m.startAt + H.durMs;
  m.updatedAt = t;
  H.lastPatAt = m.startAt;
  if (H.mode === 'rtdb' && H.net) {
   try { H.net.D.update(H.net.D.ref(H.net.rtdb, H.net.raidPath + '/meta'), { startAt: m.startAt, endAt: m.endAt, updatedAt: t }); } catch (e) {}
  }
  scheduleHostBatch(true);
  paintHostCount();
 }
 const raidBegun = () => !!(H.meta && H.meta.startAt && Date.now() >= H.meta.startAt);

 function paintHostCount() {
  clearTimeout(H.cdTimer); H.cdTimer = 0;
  if (!H.active || !H.meta || H.result) return;
  const el = document.getElementById('raidCount'), pb = document.getElementById('raidHostPatBtn');
  const on = raidBegun(), left = H.meta.startAt - Date.now();
  if (pb) pb.disabled = !on;
  if (!el) return;
  if (!H.meta.startAt) {
   el.innerHTML = '<span class=raidCountMsg>첫 친구가 들어오면 10초 뒤에 시작해요</span>';
  } else if (!on) {
   const n = Math.ceil(left / 1000);
   if (el.dataset.n !== String(n)) {
    el.dataset.n = n;
    el.innerHTML = `<span class=raidCountMsg>시작까지</span><b class=raidCountNum>${n}</b>`;
    if (n <= 3) try { tone(523, 0.12, 'triangle', 0.09); } catch (e) {}
   }
   H.cdTimer = setTimeout(paintHostCount, left % 1000 || 1000);
  } else {
   el.innerHTML = '<b class="raidCountNum go">시작!</b>';
   try { tone(784, 0.2, 'triangle', 0.1); tone(1047, 0.3, 'triangle', 0.09, 0.09); } catch (e) {}
   H.cdTimer = setTimeout(() => { H.cdTimer = 0; el.innerHTML = ''; }, 900);
  }
 }

 function renderHostScreen() {
  let ov = document.getElementById('raidOverlay');
  if (!ov) { ov = document.createElement('div'); ov.id = 'raidOverlay'; document.body.appendChild(ov); }
  document.body.classList.remove('raidRes');
  document.body.classList.add('raidOn');
  try { startBgm(); } catch (e) {} // 보스전 곡
  applyRaidBattleBg(ov);
  const b = H.boss, m = H.meta;
  ov.innerHTML = `<div class=raidHost>
   <div class=raidHostTop>
    <div class=raidHostBossMeta>
     <div class=raidHostBossRow>
      <span class="raidPill gold">👹 ${R_esc(b.tag)}</span>
      <span class=raidHostBossName>${R_esc(b.name)}</span>
      <span class=raidPill>${R_esc(m.cfgSummary || '')}</span>
     </div>
     <div class=raidHpBar>
      <div class=raidHpLag id=raidHostHpLag style="width:100%"></div>
      <div class=raidHpFill id=raidHostHpFill style="width:100%"></div>
      <div class=raidHpTxt id=raidHostHpTxt>${fmtNum(m.hp)} / ${fmtNum(m.maxHp)} (100%)</div>
     </div>
    </div>
    <div class=raidHostRightTop>
     <span class=raidPill id=raidHostMemCnt title="${H.mode === 'rtdb' ? '실시간 저장소로 연결됨' : '복습 방으로 연결됨'}">👥 0명</span>
     <div class=raidTimer id=raidHostTimer>${fmtMMSS(H.durMs)}</div>
     <button type=button class="btn red sm" id=raidHostPatBtn title="보스 특수 패턴 즉시 발동">⚡ 패턴</button>
     <button type=button class="btn ghost sm" id=raidHostFsBtn title="전체 화면">⛶</button>
     <button type=button class="btn ghost sm" id=raidHostEndBtn>⏹ 종료</button>
    </div>
   </div>
   <div class=raidHostGrid>
    <div class=raidArena id=raidArena>
     <div class=raidWarnBanner id=raidWarnBanner>⚠️ 보스 필살기 발동! 전 학급 방어 문제 출제!</div>
     <div class=raidArenaStage>
      <div class=raidBossShade id=raidBossShade></div>
      <div class=raidBossWrap id=raidBossWrap>${monSpriteHtml(b.id, 'anim', 'raidBossImg')}</div>
     </div>
     <div class=raidDmgLayer id=raidDmgLayer></div>
     <div class=raidLaunchDock id=raidLaunchDock></div>
     <div class=raidCount id=raidCount></div>
    </div>
    <div class=raidSide>
     <div class="raidCardPanel raidTopBox">
      <div class=raidPanelTitle><span>🏆 실시간 데미지 TOP 5</span><small id=raidTotDmg class=raidPanelSub>총 0</small></div>
      <div class=raidRankList id=raidRankList><div class=raidEmptyMsg>학생들의 공격을 기다리는 중…</div></div>
     </div>
     <div class="raidCardPanel raidFeedBox">
      <div class=raidPanelTitle><span>⚔️ 실시간 공격 로그</span></div>
      <div class=raidFeedList id=raidFeedList></div>
     </div>
    </div>
   </div>
  </div>`;

  ov.querySelector('#raidHostPatBtn').onclick = () => { try { sfx('tap'); } catch (e) {} triggerBossPattern(); };
  ov.querySelector('#raidHostFsBtn').onclick = () => { try { if (typeof goFull === 'function') goFull(); } catch (e) {} };
  ov.querySelector('#raidHostEndBtn').onclick = async () => {
   try { sfx('tap'); } catch (e) {}
   const ok = typeof confirmBox === 'function' ? await confirmBox('지금 학급 보스 레이드를 종료할까요?', '종료하기', '계속하기') : true;
   if (ok && H.active) finishHostRaid('manual');
  };
  const bi = ov.querySelector('.raidBossImg');
  if (bi) {
   if (/\.png(\?|$)/i.test(bi.src)) bi.classList.add('rbStill'); // 움직이지 않는 그림만 살짝 숨 쉬게
   bi.addEventListener('load', seatBoss);
  }
  setTimeout(() => { const w = document.getElementById('raidBossWrap'); if (w) w.classList.add('rbOn'); }, 1500); // 그림 크기를 못 재도 보스는 꼭 나와요
  H.lanes = []; H.pops = []; H.uiAt = 0;
  fitHost();
  updateHostUi();
  paintHostCount();
 }

 function computeTop5() {
  const L = Object.values(H.members);
  return L.sort((a, b) => (b.dmg || 0) - (a.dmg || 0) || (b.ok || 0) - (a.ok || 0))
   .slice(0, Math.min(5, shownRanks(L.length)))
   .map(s => ({ uid: s.uid, name: s.name, pid: s.pid || 25, dmg: s.dmg || 0, ok: s.ok || 0 }));
 }

 function updateHostHp() {
  if (!H.active || !H.meta || H.result) return;
  const hp = Math.min(H.meta.maxHp, H.meta.hp + H.pendDmg);
  const pct = Math.max(0, Math.min(100, (hp / H.meta.maxHp) * 100));
  const fill = document.getElementById('raidHostHpFill');
  const lag = document.getElementById('raidHostHpLag');
  const txt = document.getElementById('raidHostHpTxt');
  const bw = document.getElementById('raidBossWrap');
  if (fill) {
   fill.style.width = pct.toFixed(1) + '%';
   fill.classList.toggle('mid', pct <= 50 && pct > 25);
   fill.classList.toggle('low', pct <= 25);
  }
  if (lag) lag.style.width = pct.toFixed(1) + '%';
  if (txt) txt.textContent = `${fmtNum(hp)} / ${fmtNum(H.meta.maxHp)} (${Math.ceil(pct)}%)`;
  if (bw) {
   bw.classList.toggle('rage50', pct <= 50 && pct > 25);
   bw.classList.toggle('rage25', pct <= 25);
  }
 }

 // 이 공격의 데미지를 체력바에 반영해요 (기술이 닿았을 때 한 번)
 function landHostDmg(atk) {
  if (!atk || !atk.owed || atk.raid !== H.raidId) return;
  H.pendDmg = Math.max(0, H.pendDmg - atk.owed);
  atk.owed = 0;
  updateHostHp();
 }

 // 순위표와 기록은 0.25초에 한 번까지만, 바뀐 곳만 고쳐요
 function updateHostUi() {
  if (!H.active || !H.meta || H.result) return;
  updateHostHp();
  const wait = 250 - (performance.now() - H.uiAt);
  if (wait > 0) { if (!H.uiTimer) H.uiTimer = setTimeout(() => { H.uiTimer = 0; paintHostLists(); }, wait); return; }
  paintHostLists();
 }
 const setTx = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };

 function paintHostLists() {
  if (!H.active || !H.meta || H.result) return;
  H.uiAt = performance.now();
  const memList = Object.values(H.members);
  const mc = document.getElementById('raidHostMemCnt'), cnt = `👥 ${memList.length}명`;
  if (mc && mc.dataset.v !== cnt) { mc.dataset.v = cnt; mc.textContent = cnt; }
  setTx(document.getElementById('raidTotDmg'), `총 ${fmtNum(memList.reduce((s, x) => s + (x.dmg || 0), 0))}`);

  const top5 = computeTop5().filter(r => r.dmg > 0), topDmg = Math.max(1, (top5[0] && top5[0].dmg) || 1); // 아직 공격이 없으면 비워 둬요
  const rl = document.getElementById('raidRankList');
  if (rl && top5.length) {
   if (!rl.querySelector('.raidRankRow')) rl.innerHTML = '';
   top5.forEach((r, i) => {
    let row = rl.children[i];
    if (!row) {
     row = document.createElement('div');
     row.className = `raidRankRow r${i + 1}`;
     row.innerHTML = `<div class=raidRankBar></div><span class=raidRankNum>${['👑', '🥈', '🥉'][i] || i + 1}</span><span class=raidRankMon></span><div class=raidRankInfo><div class=raidRankName></div><div class=raidRankSub></div></div><span class=raidRankDmg></span>`;
     rl.appendChild(row);
    }
    const q = c => row.querySelector(c), pid = String(r.pid || 25);
    if (row.dataset.pid !== pid) { row.dataset.pid = pid; q('.raidRankMon').innerHTML = monSpriteHtml(r.pid || 25, 'front'); }
    setTx(q('.raidRankName'), r.name);
    setTx(q('.raidRankSub'), `${r.ok || 0}정답`);
    setTx(q('.raidRankDmg'), fmtNum(r.dmg));
    q('.raidRankBar').style.transform = `scaleX(${(r.dmg / topDmg).toFixed(3)})`;
   });
  }

  const fl = document.getElementById('raidFeedList');
  if (fl) {
   const add = H.feed.filter(f => !f.on).slice(0, 14);
   if (add.length) {
    H.feed.forEach(f => { f.on = 1; });
    fl.insertAdjacentHTML('afterbegin', add.map(f => `<div class=raidFeedItem><span><i class=raidTypeDot style="background:${R_esc(f.dot || '#a97c2f')}"></i><b>${R_esc(f.name)}</b> · ${R_esc(f.skName)}</span><span class="raidFeedDmg${f.crit ? ' crit' : ''}">${f.dmg > 0 ? `-${fmtNum(f.dmg)}${f.crit ? '⚡' : ''}` : '🔥 발동'}</span></div>`).join(''));
    while (fl.children.length > 14) fl.lastElementChild.remove();
   }
  }
 }

 function scheduleHostBatch(immediate) {
  if (!H.active || !H.meta) return;
  const now = Date.now();
  const flush = () => {
   H.batchTimer = 0;
   H.lastBatchAt = Date.now();
   if (!H.meta) return;
   const top5 = computeTop5();
   H.meta.top5 = top5;
   H.meta.updatedAt = Date.now();
   if (H.mode === 'rtdb' && H.net) {
    try {
     H.net.D.update(H.net.D.ref(H.net.rtdb, H.net.raidPath + '/meta'), {
      hp: H.meta.hp, updatedAt: H.meta.updatedAt, top5
     });
    } catch (e) {}
   }
   try {
    if (window.REV && typeof REV.sendToAll === 'function') {
     REV.sendToAll({ t: 'raid_sync', raidId: H.raidId, hp: H.meta.hp, maxHp: H.meta.maxHp, startAt: H.meta.startAt, endAt: H.meta.endAt, now: Date.now(), top5 });
    }
   } catch (e) {}
  };
  if (immediate || now - H.lastBatchAt >= 1000) {
   if (H.batchTimer) { clearTimeout(H.batchTimer); H.batchTimer = 0; }
   flush();
  } else if (!H.batchTimer) {
   H.batchTimer = setTimeout(flush, 1000 - (now - H.lastBatchAt));
  }
 }

 function enqueueHostFx(atk) {
  if (H.fxQueue.length >= 45) landHostDmg(H.fxQueue.shift());
  atk.inAt = performance.now();
  H.fxQueue.push(atk);
  if (!H.fxDrainTimer) drainHostFx();
 }

 // 무거운 기술은 한꺼번에 3개까지만: 넘치면 가벼운 기술을 먼저 보내고, 조금 기다렸다가 그 기술 그대로 보여 줘요
 const isBigFx = atk => !!(atk.sk && atk.sk.sig && typeof SKLITE_HEAVY !== 'undefined' && SKLITE_HEAVY.has(atk.sk.fx));
 function takeHostFx() {
  const q = H.fxQueue;
  if (H.bigOn < 3 || !isBigFx(q[0]) || performance.now() - q[0].inAt > 1800) return q.shift();
  const i = q.findIndex(a => !isBigFx(a));
  return i > 0 ? q.splice(i, 1)[0] : null;
 }

 function drainHostFx() {
  if (!H.active || H.result || !H.fxQueue.length) { H.fxDrainTimer = 0; return; }
  const atk = takeHostFx();
  if (atk) playHostAttackAnim(atk);
  const gap = H.fxQueue.length > 8 ? 110 : H.fxQueue.length > 3 ? 160 : 210;
  H.fxDrainTimer = setTimeout(drainHostFx, gap);
 }

 // 이름표 자리: 아래쪽 두 줄의 빈칸에 놓고, 다 차면 가장 먼저 놓인 이름표와 바꿔요 (서로 겹치지 않게)
 function takeLane(dock) {
  const now = performance.now(), cols = Math.max(3, Math.floor(dock.clientWidth / (176 * H.rs))), n = cols * 2;
  if (H.lanes.length !== n) H.lanes = Array.from({ length: n }, () => ({ at: -1e9, el: null }));
  const free = [...H.lanes.keys()].filter(i => now - H.lanes[i].at > 1450), low = free.filter(i => i < cols), pool = low.length ? low : free;
  const i = pool.length ? pool[Math.random() * pool.length | 0] : H.lanes.reduce((m, l, j) => (l.at < H.lanes[m].at ? j : m), 0);
  const l = H.lanes[i];
  if (l.el) l.el.remove();
  l.at = now;
  return { l, x: (i % cols + 0.5) / cols * 100, up: i >= cols };
 }

 // 데미지 숫자 자리: 이미 떠 있는 숫자와 겹치면 옆이나 위아래로 비켜서 떠요
 const POP_TRY = [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [0, -2], [2, 0], [-2, 0], [1, 2], [-1, 2], [1, -2], [-1, -2], [2, 1], [-2, 1], [2, -1], [-2, -1]];
 function popSpot(x, y, w, h, W, h0) {
  const now = performance.now();
  H.pops = H.pops.filter(p => now - p.at < 880);
  const live = H.pops.map(p => ({ x: p.x, y: p.y - 62 * H.rs * Math.min(1, (now - p.at) / 900), w: p.w, h: p.h }));
  let best = null, bs = 1e9;
  for (const [dx, dy] of POP_TRY) {
   const cx = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x + dx * w * 1.04)), cy = Math.max(h * 1.5, Math.min(h0 - h * 1.6, y + dy * h * 1.06));
   let s = 0;
   for (const p of live) s += Math.max(0, (p.w + w) / 2 - Math.abs(p.x - cx)) * Math.max(0, (p.h + h) / 2 - Math.abs(p.y - cy));
   if (s < bs) { bs = s; best = [cx, cy]; }
   if (!s) break;
  }
  H.pops.push({ at: now, x: best[0], y: best[1], w, h });
  return best;
 }

 // 맞는 순간: 짧게 반짝이고 살짝 흔들려요 (여럿이 때려도 보스가 하얗게 묻히지 않게)
 function bossHit(bw, crit) {
  try {
   const im = bw.querySelector('.raidBossImg'), a = (crit ? 10 : 5) * H.rs;
   bw.animate([{ transform: 'none' }, { transform: `translate(${-a}px,${-a * 0.3}px)` }, { transform: `translate(${a * 0.8}px,${a * 0.2}px)` }, { transform: `translate(${-a * 0.4}px,0)` }, { transform: 'none' }], { duration: crit ? 320 : 230, easing: 'ease-out' });
   if (im) im.animate([{ filter: `brightness(${crit ? 1.8 : 1.45})` }, { filter: 'brightness(1)' }], { duration: crit ? 200 : 130 });
  } catch (e) {}
 }

 function playHostAttackAnim(atk) {
  const ov = document.getElementById('raidOverlay');
  const bw = document.getElementById('raidBossWrap');
  const dl = document.getElementById('raidDmgLayer');
  const dock = document.getElementById('raidLaunchDock');
  const arena = document.getElementById('raidArena') || ov;
  if (!ov || !bw) { landHostDmg(atk); if (atk.onLand) atk.onLand(); return; }

  const k = atk.sk || resolveRaidSkill(atk);
  const typeCol = (typeof TYPE_COL !== 'undefined' && TYPE_COL[k.t]) || k.c2 || '#a97c2f';

  let chip = null;
  if (dock) {
   const lane = takeLane(dock);
   chip = document.createElement('div');
   chip.className = 'raidAttackerChip' + (lane.up ? ' up' : '');
   chip.style.left = lane.x.toFixed(1) + '%';
   lane.l.el = chip;
   chip.style.setProperty('--chipC', typeCol);
   chip.innerHTML = `<span class=raidChipMon>${monSpriteHtml(atk.pid || 25, 'back')}</span><b>${R_esc(atk.name)}</b><small class=raidChipSk style="background:${R_esc(typeCol)}">${R_esc(atk.skName || k.n || '공격')}</small>`;
   dock.appendChild(chip);
   setTimeout(() => chip && chip.remove(), 1450);
  }

  const rAr = arena ? (typeof zRect === 'function' ? zRect(arena) : arena.getBoundingClientRect()) : { left: 0, bottom: window.innerHeight * 0.85, width: window.innerWidth * 0.65 };
  const rBw = typeof zRect === 'function' ? zRect(bw) : bw.getBoundingClientRect();
  const [bx0, by0] = raidCenter(bw);
  const [cx0, cy0] = chip ? raidCenter(chip) : [rAr.left + rAr.width / 2, rAr.top + rAr.height - 28];
  const x0 = cx0;
  const y0 = cy0;
  const x1 = bx0 + (Math.random() - 0.5) * Math.min(220, Math.max(70, (rBw.width || 220) * 0.42));
  const y1 = by0 + (Math.random() - 0.5) * Math.min(160, Math.max(50, (rBw.height || 180) * 0.34));

  const big = isBigFx(atk);
  if (big) H.bigOn += 1;
  let landed = false;
  const land = () => {
   if (landed) return;
   landed = true;
   if (big) setTimeout(() => { H.bigOn = Math.max(0, H.bigOn - 1); }, 300);
   landHostDmg(atk);
   if (atk.onLand) atk.onLand();
  };
  setTimeout(land, RAID_LAND_MAX + 200); // 이펙트가 꺼졌거나 멈춰도 체력은 꼭 줄어요

  playRaidSkillFx({
   pid: atk.pid || 25,
   sf: atk.sf || 0,
   k,
   fromEl: chip || dock || arena,
   toEl: bw,
   x0, y0, x1, y1,
   crit: !!atk.crit,
   mode: 'host',
   onImpact(hx, hy) {
    land();
    const now = performance.now();
    if (now - H.lastHitAnimAt > 120) {
     H.lastHitAnimAt = now;
     bossHit(bw, !!atk.crit);
    }
    if (now - H.lastHitSndAt > 95) {
     H.lastHitSndAt = now;
     try { window.SKSND && SKSND.hit(k.t || 0, atk.crit ? 1.5 : 1, !!atk.crit, !!atk.crit, 0, hx); } catch (e) {}
    }
    if (dl) {
     const rDl = typeof zRect === 'function' ? zRect(dl) : dl.getBoundingClientRect();
     const tag = `${atk.name} · ${atk.skName || k.n || '공격'}`;
     const w = Math.max(tag.length * 11.5 + 20, atk.crit ? 128 : 84) * H.rs, h = (atk.crit ? 64 : 54) * H.rs;
     const [px, py] = popSpot(hx - rDl.left, hy - rDl.top, w, h, rDl.width, rDl.height);
     const pop = document.createElement('div');
     pop.className = 'raidDmgPop' + (atk.crit ? ' crit' : '');
     pop.style.left = Math.round(px) + 'px';
     pop.style.top = Math.round(py) + 'px';
     pop.innerHTML = `${atk.crit ? '⚡' : ''}-${fmtNum(atk.dmg)}<small>${R_esc(tag)}</small>`;
     dl.appendChild(pop);
     setTimeout(() => pop.remove(), 950);
    }
   }
  });
 }

 function handleHostAttack(atk) {
  if (!H.active || !H.meta || H.result || H.ending) return;
  beginCountdown();
  const uid = String(atk.uid || 'stu_' + Math.random().toString(36).slice(2, 6)).slice(0, 40);
  const dmg = Math.max(10, Math.min(2000, Math.round(Number(atk.dmg) || 100)));
  const mem = H.members[uid] || (H.members[uid] = { uid, name: String(atk.name || '학생').slice(0, 20), pid: Number(atk.pid) || 25, dmg: 0, ok: 0, wrong: 0, maxCombo: 0, defOk: 0, defFail: 0, online: true });
  mem.online = true;
  mem.name = String(atk.name || mem.name).slice(0, 20);
  if (atk.pid) mem.pid = Number(atk.pid);
  mem.dmg += dmg;
  if (!atk.isCounter) mem.ok += 1;
  mem.maxCombo = Math.max(mem.maxCombo || 0, Number(atk.combo) || 0);

  const k = resolveRaidSkill(atk);
  const dotCol = (typeof TYPE_COL !== 'undefined' && TYPE_COL[k.t]) || k.c2 || '#a97c2f';
  const hp0 = H.meta.hp | 0;
  H.meta.hp = Math.max(0, hp0 - dmg);
  const a = Object.assign({}, atk, { uid, name: mem.name, dmg, sf: Number(atk.sf) || 0, sk: k, raid: H.raidId, owed: hp0 - H.meta.hp });
  H.pendDmg += a.owed;
  H.feed.unshift({ name: mem.name, skName: String(atk.skName || k.n || '공격').slice(0, 24), dmg, crit: !!atk.crit, dot: dotCol });
  if (H.feed.length > 25) H.feed.length = 25;

  if (H.meta.hp <= 0) {
   H.lastHitUid = uid;
   H.lastHitName = mem.name;
   updateHostUi();
   scheduleHostBatch(true);
   endWithLastHit(a);
  } else {
   enqueueHostFx(a);
   updateHostUi();
   scheduleHostBatch(false);
  }
 }

 // 마지막 한 방이 보스에게 닿는 모습을 보여 준 뒤에 결과로 넘어가요. 기록과 걸린 시간은 체력이 0이 된 순간 그대로예요
 function endWithLastHit(atk) {
  const id = H.raidId;
  H.ending = true;
  H.finalResult = buildRaidResult('win');
  clearTimeout(H.fxDrainTimer); H.fxDrainTimer = 0;
  H.fxQueue.forEach(landHostDmg);
  H.fxQueue = [];
  clearHostPatternTimers();
  const wb = document.getElementById('raidWarnBanner');
  if (wb) wb.classList.remove('on', 'strike');
  atk.onLand = () => setTimeout(() => { if (H.raidId === id) finishHostRaid('win'); }, 700);
  playHostAttackAnim(atk);
 }

 function hostTick() {
  if (!H.active || !H.meta || H.result || H.ending) return;
  if (H.curPat && !H.curPat.attackFired) checkAllPatternAnswered(); // 그사이 나간 친구가 있으면 기다리지 않아요
  const now = Date.now(), begun = raidBegun();
  const rem = begun ? Math.max(0, H.meta.endAt - now) : H.durMs; // 시작 전에는 시간이 줄지 않아요
  const tm = document.getElementById('raidHostTimer');
  if (tm) {
   setTx(tm, fmtMMSS(rem));
   tm.classList.toggle('warn', rem <= 30000);
  }
  if (!begun) return;
  if (rem <= 0) { finishHostRaid('time'); return; }
  const patMs = (H.meta.patSec | 0) * 1000;
  if (patMs > 0 && !H.patActive && rem > 33000 && now - H.lastPatAt >= patMs) {
   triggerBossPattern();
  }
 }

 function clearHostPatternTimers() {
  if (!H.curPat) return;
  clearTimeout(H.curPat.deadlineTimer);
  clearTimeout(H.curPat.allDoneTimer);
  clearTimeout(H.curPat.endTimer);
  H.curPat = null;
  H.patActive = false;
 }

 function getActiveHostMemberUids() {
  const st = (window.REV && REV.t && REV.t.students) || {};
  return Object.keys(H.members).filter(uid => H.members[uid] && H.members[uid].online !== false &&
   !(H.peerUids[uid] && st[uid] && st[uid].online === false));
 }

 function updateHostPatternBanner() {
  const wb = document.getElementById('raidWarnBanner');
  if (!wb || !H.curPat) return;
  if (H.curPat.attackFired) {
   const p = H.curPat.payload;
   wb.className = 'raidWarnBanner on strike';
   wb.textContent = `🔥 ${(H.boss && H.boss.name) || '보스'}의 전체 공격 — ${p.bossSkName || '필살기'}!!`;
   return;
  }
  const activeUids = getActiveHostMemberUids();
  const doneCnt = activeUids.filter(u => !!H.curPat.answered[u]).length;
  wb.className = 'raidWarnBanner on';
  wb.textContent = activeUids.length
   ? `⚠️ 보스 필살기 준비! 방어 문제 풀이 중 (${doneCnt}/${activeUids.length}명 완료)`
   : '⚠️ 보스 필살기 발동! 전 학급 방어 문제 출제!';
 }

 function checkAllPatternAnswered() {
  if (!H.active || H.result || !H.curPat || H.curPat.attackFired) return;
  updateHostPatternBanner();
  const activeUids = getActiveHostMemberUids();
  if (!activeUids.length) return;
  if (activeUids.every(u => !!H.curPat.answered[u]) && !H.curPat.allDoneTimer) {
   const patId = H.curPat.id;
   H.curPat.allDoneTimer = setTimeout(() => fireBossPatternAttack(patId), 650);
  }
 }

 function recordHostPatternAnswer(uid, patId, ok) {
  if (!H.active || H.result || !H.curPat || H.curPat.attackFired) return;
  if (patId && patId !== H.curPat.id) return;
  if (!H.members[uid]) return;
  H.curPat.answered[uid] = ok ? 'ok' : 'fail';
  checkAllPatternAnswered();
 }

 function fireBossPatternAttack(patId) {
  const cp = H.curPat;
  if (!H.active || H.result || H.ending || !cp || (patId && cp.id !== patId) || cp.attackFired) return;
  cp.attackFired = true;
  clearTimeout(cp.deadlineTimer); cp.deadlineTimer = 0;
  clearTimeout(cp.allDoneTimer); cp.allDoneTimer = 0;

  const atkPayload = Object.assign({}, cp.payload, { phase: 'attack', attackAt: Date.now() });
  cp.payload = atkPayload;
  updateHostPatternBanner();

  if (H.mode === 'rtdb' && H.net) {
   try {
    H.net.D.update(H.net.D.ref(H.net.rtdb, H.net.raidPath + '/pattern'), {
     phase: 'attack', attackAt: atkPayload.attackAt
    });
   } catch (e) {}
  }
  try {
   if (window.REV && typeof REV.sendToAll === 'function') {
    REV.sendToAll({ t: 'raid_pattern_atk', raidId: H.raidId, patId: cp.id, pattern: atkPayload });
   }
  } catch (e) {}

  const bw = document.getElementById('raidBossWrap');
  const arena = document.getElementById('raidArena');
  const dock = document.getElementById('raidLaunchDock');
  const bossSk = resolveRaidSkill({
   pid: H.boss.baseId,
   skName: atkPayload.bossSkName,
   fx: atkPayload.bossFx,
   m: atkPayload.bossM,
   sig: atkPayload.bossSig,
   t: atkPayload.bossT,
   c: atkPayload.bossC,
   c2: atkPayload.bossC2
  });

  if (bw) {
   bw.classList.remove('cast');
   void bw.offsetWidth;
   bw.classList.add('cast');
   setTimeout(() => bw && bw.classList.remove('cast'), 750);
  }
  try { window.SKSND && SKSND.epicBoom(0, 0); } catch (e) {}

  if (bw && arena) {
   const rAr = typeof zRect === 'function' ? zRect(arena) : arena.getBoundingClientRect();
   const [bx0, by0] = raidCenter(bw);
   const fracs = [0.22, 0.5, 0.78];
   fracs.forEach((f, idx) => {
    setTimeout(() => {
     if (!H.active || H.result) return;
     const tx = rAr.left + rAr.width * f;
     const ty = rAr.bottom - 26;
     playRaidSkillFx({
      pid: H.boss.baseId,
      sf: 0,
      k: bossSk,
      fromEl: bw,
      toEl: dock || arena,
      x0: bx0,
      y0: by0,
      x1: tx,
      y1: ty,
      crit: true,
      mode: 'boss'
     });
    }, idx * 95);
   });
  }

  const activeUids = getActiveHostMemberUids();
  let okCnt = 0, failCnt = 0;
  activeUids.forEach(u => {
   if (cp.answered[u] === 'ok') okCnt += 1;
   else failCnt += 1;
  });
  H.feed.unshift({
   name: `👹 ${(H.boss && H.boss.name) || '보스'}`,
   skName: `${bossSk.n || '전체 공격'} (방어 ${okCnt}명 · 피격 ${failCnt}명)`,
   dmg: 0,
   crit: true,
   dot: bossSk.c2 || '#d9404f'
  });
  if (H.feed.length > 25) H.feed.length = 25;
  updateHostUi();

  cp.endTimer = setTimeout(() => {
   if (!H.active) return;
   if (H.curPat && H.curPat.id === cp.id) H.curPat = null;
   H.patActive = false;
   H.lastPatAt = Date.now();
   const w2 = document.getElementById('raidWarnBanner');
   if (w2) { w2.classList.remove('on', 'strike'); }
  }, 2400);
 }

 function triggerBossPattern() {
  if (!H.active || !H.meta || H.result || H.ending || H.patActive || !raidBegun()) return;
  let q = pickRaidQuestion();
  for (let t = 0; t < 11 && q; t++) {
   if (String(q.q || '').length <= 600 && String(q.a || '').length <= 200) break;
   const nextQ = pickRaidQuestion();
   if (nextQ) q = nextQ;
  }
  if (!q) return;
  H.patActive = true;
  H.lastPatAt = Date.now();
  const patId = 'pat_' + (++H.patSeq) + '_' + Date.now().toString(36);
  const bossSk = resolveRaidSkill({ pid: H.boss ? H.boss.baseId : 890 });
  const skName = (typeof SKM !== 'undefined' && SKM[q.sk] && SKM[q.sk].n) || q.iqType || q.type || '방어 문제';
  const durMs = 30000;
  const qFull = String(q.q || '');
  const qSafe = qFull.length > 600
   ? (typeof stripTags === 'function' ? stripTags(qFull) : qFull.replace(/<[^>]+>/g, '')).slice(0, 580)
   : qFull;
  const payload = {
   id: patId, phase: 'quiz', at: Date.now(), durationMs: durMs,
   q: qSafe, pic: String(q.pic || ''),
   ch: (q.ch || []).map(x => String(x)), a: String(q.a || ''),
   e: String(q.e || ''),
   sk: q.sk ? String(q.sk) : '',
   ko: q.ko ? 1 : 0,
   en: q.en ? 1 : 0,
   iq: q.iq ? 1 : 0,
   deep: q.deep ? 1 : 0,
   iqType: q.iqType ? String(q.iqType) : '',
   type: q.type ? String(q.type) : '',
   say: q.say && (!q.en || (typeof enCanReadPrompt === 'function' && enCanReadPrompt(q))) ? String(q.say) : '',
   enAuto: (q.en && typeof enAutoOnShow === 'function' && enAutoOnShow(q)) ? 1 : 0,
   skName, fmt: (q.ko || q.en || q.iq) ? 'raw' : 'math',
   bossId: H.boss ? H.boss.id : 20890,
   baseId: H.boss ? H.boss.baseId : 890,
   bossName: H.boss ? H.boss.name : '보스',
   bossSkName: bossSk.n || '보스 필살기',
   bossFx: bossSk.fx || 'dragon',
   bossM: bossSk.m || 'proj',
   bossSig: bossSk.sig ? 1 : 0,
   bossT: Number(bossSk.t) || 0,
   bossC: bossSk.c || (H.boss && H.boss.c) || '#ff7aa0',
   bossC2: bossSk.c2 || (H.boss && H.boss.c2) || '#c0143c'
  };
  if (qFull.length > 600) payload.qFull = qFull;
  if (q.ref && typeof q.ref === 'object') {
   payload.ref = { l: q.ref.l || 1, t: String(q.ref.t || ''), i: q.ref.i || 0, j: q.ref.j || 0, d: String(q.ref.d || '') };
  }
  if (q.iid) payload.iid = String(q.iid);
  if (q.koClue) payload.koClue = String(q.koClue);
  if (Array.isArray(q.koClueW)) payload.koClueW = q.koClueW.map(x => String(x));
  if (q.koKind) payload.koKind = String(q.koKind);
  if (q.koExplain) payload.koExplain = String(q.koExplain);

  H.curPat = {
   id: patId,
   payload,
   answered: {},
   attackFired: false,
   deadlineTimer: setTimeout(() => fireBossPatternAttack(patId), durMs + 1200),
   allDoneTimer: 0,
   endTimer: 0
  };
  updateHostPatternBanner();

  const bw = document.getElementById('raidBossWrap');
  raidWarnFx(bw, (H.boss && H.boss.c2) || '#d9404f');
  try { window.SKSND && SKSND.epicBoom(0, 0); } catch (e) {}

  if (H.mode === 'rtdb' && H.net) {
   try { H.net.D.set(H.net.D.ref(H.net.rtdb, H.net.raidPath + '/pattern'), payload); } catch (e) {}
  }
  try {
   if (window.REV && typeof REV.sendToAll === 'function') {
    REV.sendToAll({ t: 'raid_pattern', raidId: H.raidId, pattern: payload });
   }
  } catch (e) {}
 }

 const rankAll = () => Object.values(H.members).map(s => {
  const totQ = (s.ok || 0) + (s.wrong || 0);
  return Object.assign({}, s, { acc: totQ ? Math.round((s.ok / totQ) * 100) : 0 });
 }).sort((a, b) => (b.dmg || 0) - (a.dmg || 0) || (b.ok || 0) - (a.ok || 0));

 function buildRaidResult(reason) {
  const m = H.meta;
  const victory = m.hp <= 0;
  const list = rankAll();

  const mvp = list[0] && list[0].dmg > 0 ? { title: '👑 최다 데미지 MVP', name: list[0].name, pid: list[0].pid, sub: `${fmtNum(list[0].dmg)} 데미지` } : null;
  const lastHit = victory && H.lastHitName ? { title: '⚡ 마지막 일격', name: H.lastHitName, pid: (H.members[H.lastHitUid] && H.members[H.lastHitUid].pid) || 25, sub: '보스 마무리!' } : null;
  const shieldC = list.filter(s => (s.defOk || 0) > 0).sort((a, b) => ((a.defFail === 0 ? 1 : 0) - (b.defFail === 0 ? 1 : 0)) * -1 || (b.defOk - a.defOk))[0];
  const shield = shieldC ? { title: shieldC.defFail === 0 ? '🛡️ 보스 패턴 완벽 방어' : '🛡️ 철벽 방어왕', name: shieldC.name, pid: shieldC.pid, sub: `방어 ${shieldC.defOk}회 성공` } : null;
  const comboC = list.filter(s => (s.maxCombo || 0) >= 2).sort((a, b) => b.maxCombo - a.maxCombo)[0];
  const combo = comboC ? { title: '🔥 최장 콤보왕', name: comboC.name, pid: comboC.pid, sub: `최대 ${comboC.maxCombo}연속 정답` } : null;
  const accC = list.filter(s => (s.ok || 0) >= 3).sort((a, b) => b.acc - a.acc || b.ok - a.ok)[0];
  const accuracy = accC ? { title: '🎯 백발백중 명사수', name: accC.name, pid: accC.pid, sub: `정답 ${accC.ok}개` } : null; // 정답률은 선생님 단추로만 봐요

  return {
   raidId: m.raidId,
   victory,
   reason,
   finishedAt: Date.now(),
   bossId: m.bossId,
   baseId: m.baseId,
   bossName: m.bossName,
   bossTag: m.bossTag,
   maxHp: m.maxHp,
   remainingHp: m.hp,
   elapsedSec: raidBegun() ? Math.max(1, Math.round((Date.now() - m.startAt) / 1000)) : 0,
   totalDmg: list.reduce((s, x) => s + (x.dmg || 0), 0),
   totalOk: list.reduce((s, x) => s + (x.ok || 0), 0),
   awards: [mvp, lastHit, shield, combo, accuracy].filter(Boolean),
   ranking: list.slice(0, shownRanks(list.length))
  };
 }

 function finishHostRaid(reason) {
  if (!H.active || H.result) return;
  clearInterval(H.tickTimer); H.tickTimer = 0;
  clearTimeout(H.cdTimer); H.cdTimer = 0;
  clearTimeout(H.batchTimer); H.batchTimer = 0;
  clearTimeout(H.fxDrainTimer); H.fxDrainTimer = 0;
  clearHostPatternTimers();
  H.fxQueue = [];
  H.meta.status = 'finished';
  clearRaidCanvasFx();

  const result = H.finalResult || buildRaidResult(reason);
  H.result = result;

  if (H.mode === 'rtdb' && H.net) {
   const { D, rtdb, raidPath } = H.net;
   try { D.update(D.ref(rtdb, raidPath + '/meta'), { status: 'finished', hp: H.meta.hp, updatedAt: Date.now() }); } catch (e) {}
   try { D.set(D.ref(rtdb, raidPath + '/result'), result); } catch (e) {}
   H.cleanupTimer = setTimeout(() => {
    const net = H.net; H.net = null;
    closeRtdbNet(net, true);
   }, 9000);
  }
  try {
   if (window.REV && typeof REV.sendToAll === 'function') {
    REV.sendToAll({ t: 'raid_end', raidId: H.raidId, result });
   }
  } catch (e) {}

  renderResultScreen(result, true);
  try { sfx(result.victory ? 'level' : 'tap'); if (result.victory && typeof confetti === 'function') confetti(70); } catch (e) {}
 }

 function hostStop(silent, syncNow) {
  clearInterval(H.tickTimer); H.tickTimer = 0;
  clearTimeout(H.cdTimer); H.cdTimer = 0;
  clearTimeout(H.batchTimer); H.batchTimer = 0;
  clearTimeout(H.fxDrainTimer); H.fxDrainTimer = 0;
  clearTimeout(H.cleanupTimer); H.cleanupTimer = 0;
  clearHostPatternTimers();
  H.fxQueue = [];
  clearRaidCanvasFx();
  if (H.active && !H.result) {
   try {
    if (window.REV && typeof REV.sendToAll === 'function') {
     REV.sendToAll({ t: 'raid_end', raidId: H.raidId, result: H.finalResult || buildRaidResult('stop') });
    }
   } catch (e) {}
  }
  const net = H.net; H.net = null;
  closeRtdbNet(net, true, null, syncNow);
  const wasActive = H.active;
  H.active = false; H.raidId = ''; H.meta = null; H.result = null; H.ending = false; H.finalResult = null;
  if (wasActive && !ST.active) {
   const ov = document.getElementById('raidOverlay');
   if (ov) ov.remove();
   try { if (window.PADX) PADX.closeAll(); } catch (e) {}
   document.body.classList.remove('raidOn', 'raidRes');
   try { startBgm(); } catch (e) {}
   if (!silent) toast('학급 보스 레이드를 닫았어요');
  }
 }

 // ==========================================================================
 // 2. 학생 초대 배너 · 전투 루프 · 오답 빈칸 관문 · 10초 기절 · 보상
 // ==========================================================================
 const refreshRevBar = () => { try { window.REV && REV.refreshBar && REV.refreshBar(); } catch (e) {} };
 function clearInviteUi() {
  const p = document.getElementById('raidInvitePop'); if (p) p.remove();
  const b = document.getElementById('raidInviteBar'); if (b) { b.remove(); refreshRevBar(); }
 }

 function showStudentInvite(raid) {
  if (!raid || !raid.raidId) return;
  if (ST.active && ST.raidId === raid.raidId) return;
  if (document.getElementById('raidInviteBar') && ST.pendingInvite && ST.pendingInvite.raidId === raid.raidId) { Object.assign(ST.pendingInvite, raid); return; } // 연결이 다시 이어졌을 뿐이면 큰 창을 또 띄우지 않아요
  ST.pendingInvite = raid;
  clearInviteUi();
  const pop = document.createElement('div');
  pop.id = 'raidInvitePop';
  pop.innerHTML = `<div class=raidInvCard>
   <span class=raidInvTag>🚨 보스 몬스터 출현!</span>
   <h2 style="margin:4px 0;font-size:23px;color:#453a2a">${R_esc(raid.bossName)}</h2>
   <div class=raidInvMon>${monSpriteHtml(raid.bossId, 'anim')}</div>
   <p style="font-size:13.5px;color:#5a4a2a;line-height:1.5;margin:6px 0 12px">반 친구들과 힘을 합쳐 보스를 물리치자!<br><b style="color:#b45309">보스 격파 + 5문제 이상 정답</b> 시 <b>전설 조각 +1</b> 획득!</p>
   <div class=mbtns style="gap:8px">
    <button type=button class="btn gold big" id=raidJoinNowBtn>⚔️ 레이드 참가</button>
    <button type=button class="btn ghost sm" id=raidJoinLaterBtn>나중에</button>
   </div>
  </div>`;
  document.body.appendChild(pop);
  try { sfx('crit'); } catch (e) {}
  pop.querySelector('#raidJoinNowBtn').onclick = () => {
   try { sfx('tap'); } catch (e) {}
   clearInviteUi();
   startStudentRaid(raid);
  };
  pop.querySelector('#raidJoinLaterBtn').onclick = () => {
   try { sfx('tap'); } catch (e) {}
   pop.remove();
   showStudentInviteBar(raid);
  };
 }

 // 로비에서는 아래 메뉴 바로 위의 띠로, 아래 메뉴가 없는 화면(전투·훈련·마을…)에서는 위쪽 복습 줄의 '👹 레이드' 단추로 들어가요
 function showStudentInviteBar(raid, back) { // back: 싸우다가 나온 친구
  if (!raid || ST.active) return;
  const old = document.getElementById('raidInviteBar'); if (old) old.remove();
  const bar = document.createElement('div');
  bar.id = 'raidInviteBar';
  bar.innerHTML = `<span style="font-size:22px">👹</span><div style="flex:1;min-width:0;font-size:13px"><b>${R_esc(raid.bossName)}</b> ${back ? '레이드 중' : '출현!'}</div><button type=button class="btn gold sm" id=raidBarGo>${back ? '다시 들어가기' : '레이드 참가'}</button>`;
  document.body.appendChild(bar);
  bar.querySelector('#raidBarGo').onclick = () => {
   try { sfx('tap'); } catch (e) {}
   clearInviteUi();
   startStudentRaid(raid);
  };
  refreshRevBar();
 }

 const stuNow = () => Date.now() + ST.skew; // 선생님 기기 시계로 본 지금
 function syncStuClock(now) { // 쪽지가 늦게 올수록 작게 나오므로, 가장 큰 값이 실제 차이에 가장 가까워요
  const v = Number(now) - Date.now();
  if (Number(now) && (!ST.skewOn || v > ST.skew)) { ST.skew = v; ST.skewOn = true; }
 }

 // 시작 전에는 시간이 줄지 않아요
 function raidLeft() {
  const m = ST.meta || {}, now = stuNow();
  return m.startAt === 0 ? Math.max(1, Number(m.durMin) || 5) * 60000 : Math.max(0, (m.endAt || now) - Math.max(now, m.startAt || 0));
 }
 function applyRaidSync(m, d) {
  m.hp = d.hp;
  if (d.maxHp) m.maxHp = d.maxHp;
  if (d.startAt) m.startAt = d.startAt;
  if (d.endAt) m.endAt = d.endAt;
 }

 // 복습 방 연결로 보내기: 연결이 잠깐 끊긴 동안의 공격은 모아 두었다가 이어지면 보내요
 function raidSend(obj) {
  try {
   if (!(window.REV && typeof REV.studentSend === 'function')) return;
   flushRaidOutbox();
   if (ST.outbox.length || REV.studentSend(obj) === false) {
    if ((obj.t === 'raid_join' || obj.t === 'raid_atk' || obj.t === 'raid_wrong') && ST.outbox.length < 40) ST.outbox.push(obj);
   }
  } catch (e) {}
 }
 function flushRaidOutbox() {
  while (ST.outbox.length && REV.studentSend(ST.outbox[0]) !== false) ST.outbox.shift();
 }

 async function startStudentRaid(raid) {
  if (!raid || !raid.raidId) return;
  studentLeave(true);
  clearInviteUi();
  try { const ul = document.getElementById('unlock'); if (ul) ul.classList.remove('on'); } catch (e) {}
  const pt = myPartner();
  const uid = (typeof S !== 'undefined' && S.rev && S.rev.uid) || ('stu_' + Math.random().toString(36).slice(2, 9));
  const old = ST.saved && ST.saved.raidId === raid.raidId ? ST.saved : {}, me = raid.me || {}; // 나갔다 오거나 새로고침해도 하던 기록 그대로
  const had = k => Math.max(Number(old[k]) || 0, Number(me[k]) || 0);

  Object.assign(ST, {
   lastKoReview: null,
   active: true, finished: false, raidId: raid.raidId,
   mode: 'peer', meta: Object.assign({}, raid),
   myUid: uid, pid: pt.id, sk: pt.sk, sf: pt.sf || 0,
   ok: had('ok'), wrong: had('wrong'), dmg: had('dmg'), combo: 0, maxCombo: had('maxCombo'), defOk: had('defOk'), defFail: had('defFail'),
   lastHitAt: Date.now(), patActive: false, lastPatId: old.lastPatId || '',
   shieldPatId: old.shieldPatId || '', lastAtkPatId: '', patAtkTimer: 0, cdTimer: 0, joinAt: Date.now(), cdAsk: 0,
   stunUntil: 0, stunTimer: 0, stunQ: null, abortFallbackGate: null,
   timerIv: 0, busy: false, qSeq: 0, curQ: null, patTtsTimer: 0, needNextAfterPat: false,
   skew: Number(raid.skew) || 0, skewOn: raid.skew != null, outbox: [], aliveAt: Date.now(), askedAt: 0,
   net: null
  });
  const run = ST.run = (ST.run || 0) + 1;
  const still = () => ST.active && !ST.finished && ST.run === run; // 연결하는 사이에 끝났거나 나갔으면 화면을 덮지 않아요

  if (raid.mode === 'rtdb' && raid.rtdbUrl) {
   try { toast('⚔️ 보스에게 가는 중이에요…'); } catch (e) {}
   const sdk = await withTo(acquireRtdb(raid.rtdbUrl), 7000).catch(() => null);
   if (sdk && sdk.D && sdk.rtdb && still()) {
    const { D, rtdb } = sdk;
    ST.joining = rtdb;
    const net = { D, rtdb, raidPath: 'raids/' + raid.raidId, unsubs: [] };
    try {
     if (typeof D.goOnline === 'function') D.goOnline(rtdb);
     const memRef = D.ref(rtdb, net.raidPath + '/members/' + uid);
     try {
      if (typeof D.onDisconnect === 'function') D.onDisconnect(memRef).update({ online: false, lastAt: Date.now() });
     } catch (e) {}
     await withTo(D.set(memRef, {
      uid, name: String((S.meta && S.meta.name) || '학생').slice(0, 20),
      pid: ST.pid, dmg: ST.dmg, ok: ST.ok, wrong: ST.wrong, maxCombo: ST.maxCombo, defOk: ST.defOk, defFail: ST.defFail, online: true, joinedAt: Date.now(), lastAt: Date.now()
     }), 4000);
     if (!still()) { if (ST.run === run) ST.joining = null; closeRtdbNet(net, false); return; }

     const uMeta = D.onValue(D.ref(rtdb, net.raidPath + '/meta'), snap => {
      if (!ST.active || ST.finished) return;
      const m = snap && typeof snap.val === 'function' ? snap.val() : (snap && snap.val);
      if (m) {
       ST.aliveAt = Date.now();
       if (!m.startAt && ST.meta.startAt) { m.startAt = ST.meta.startAt; m.endAt = ST.meta.endAt; } // 쪽지로 먼저 받은 시작 시각을 지우지 않게
       ST.meta = Object.assign({}, ST.meta, m);
       updateStudentHud();
      }
     });
     const uPat = D.onValue(D.ref(rtdb, net.raidPath + '/pattern'), snap => {
      if (!ST.active || ST.finished) return;
      const pat = snap && typeof snap.val === 'function' ? snap.val() : (snap && snap.val);
      if (!pat || !pat.id) return;
      if (pat.phase === 'attack') {
       if (!pat.attackAt || stuNow() - pat.attackAt < 10000) onStudentBossAttack(pat);
      } else if (pat.id !== ST.lastPatId && (stuNow() - (pat.at || 0) < (pat.durationMs || 30000))) {
       openSpecialPattern(pat);
      }
     });
     const uRes = D.onValue(D.ref(rtdb, net.raidPath + '/result'), snap => {
      if (!ST.active || ST.finished) return;
      const res = snap && typeof snap.val === 'function' ? snap.val() : (snap && snap.val);
      if (res && res.raidId === ST.raidId) onStudentRaidEnd(res);
     });
     net.unsubs.push(uMeta, uPat, uRes);
     ST.mode = 'rtdb';
     ST.net = net; ST.joining = null;
    } catch (e) {
     console.warn('[ClassRaid] 학생 RTDB 폴백:', e);
     if (ST.run === run) ST.joining = null;
     closeRtdbNet(net, false);
     if (still()) ST.mode = 'peer';
    }
   }
  }

  if (!still()) return;
  const join = {
   t: 'raid_join', raidId: ST.raidId, uid: ST.myUid,
   name: String((S.meta && S.meta.name) || '학생').slice(0, 20), pid: ST.pid
  };
  ST.join = join;
  if (ST.mode === 'peer') raidSend(join);

  renderStudentScreen();
  ST.timerIv = setInterval(() => {
   if (!ST.active || ST.finished) return;
   const el = document.getElementById('raidStuTimer');
   const rem = raidLeft();
   if (el) {
    el.textContent = fmtMMSS(rem);
    el.classList.toggle('warn', rem <= 30000);
   }
   if (ST.outbox.length) flushRaidOutbox();
   // 시간이 다 됐는데 결과가 안 오면 선생님 기기에 다시 묻고, 10초 동안 아무 소식이 없으면 내 기록으로 마쳐요 (00:00에서 멈추지 않게)
   if (rem > 0) { ST.askedAt = 0; ST.aliveAt = Date.now(); return; }
   if (!ST.askedAt || Date.now() - ST.askedAt > 4000) { if (ST.askedAt) raidSend(join); ST.askedAt = Date.now(); }
   if (Date.now() - ST.aliveAt > 10000) {
    onStudentRaidEnd({
     raidId: ST.raidId, victory: (ST.meta.hp | 0) <= 0, reason: 'lost', bossName: ST.meta.bossName, baseId: ST.meta.baseId,
     elapsedSec: Math.max(1, Math.round(((ST.meta.endAt || 0) - (ST.meta.startAt || 0)) / 1000)), totalDmg: ST.dmg, totalOk: ST.ok, awards: [], ranking: []
    });
   }
  }, 500);
  waitRaidStart();
 }

 // 시작 전에는 문제 자리에서 함께 세고, 시작하면 첫 문제를 내요
 function waitRaidStart() {
  clearTimeout(ST.cdTimer); ST.cdTimer = 0;
  if (!ST.active || ST.finished) return;
  const m = ST.meta;
  if (m.startAt === 0) { // 선생님 기기가 아직 시작 시각을 안 보냈어요: 다시 묻고, 그래도 없으면 기다리게 두지 않고 시작해요
   const w = Date.now() - ST.joinAt;
   if (w > 15000) { m.endAt = stuNow() + raidLeft(); m.startAt = stuNow(); }
   else if (w > 4000 * (ST.cdAsk + 1)) { ST.cdAsk += 1; raidSend(ST.join); }
  }
  const left = m.startAt === 0 ? 1e9 : (m.startAt || 0) - stuNow();
  if (left <= 0) { loadNextStudentQuestion(); return; }
  const card = document.getElementById('raidQuizCard'), n = left > 60000 ? 0 : Math.ceil(left / 1000);
  if (card && card.dataset.cd !== String(n)) {
   card.dataset.cd = n;
   card.innerHTML = `<div class=raidCdBox>${n ? `<b class=raidCdNum>${n}</b>` : ''}<span>${n ? '초 뒤에 시작해요!' : '곧 시작해요!'}</span></div>`;
  }
  ST.cdTimer = setTimeout(waitRaidStart, Math.max(30, Math.min(200, left % 1000 || 200)));
 }

 function renderStudentScreen() {
  let ov = document.getElementById('raidOverlay');
  if (!ov) { ov = document.createElement('div'); ov.id = 'raidOverlay'; document.body.appendChild(ov); }
  document.body.classList.remove('raidRes');
  document.body.classList.add('raidOn');
  try { startBgm(); } catch (e) {} // 보스전 곡
  applyRaidBattleBg(ov);
  const m = ST.meta, ptName = (typeof MON !== 'undefined' && MON[ST.pid] && MON[ST.pid].name) || '파트너';
  const tCol = (typeof TYPE_COL !== 'undefined' && ST.sk && TYPE_COL[ST.sk.t]) || (ST.sk && ST.sk.c2) || '#f7b500';
  ov.innerHTML = `<div class=raidStu id=raidStuRoot>
   <div id=raidTopTarget class=raidTopTarget></div>
   <div class=raidStuTop>
    <div class=raidStuBossBox>
     <div class=raidStuBossLine><b>👹 ${R_esc(m.bossName || '보스')}</b></div>
     <div class=raidHpBar>
      <div class=raidHpLag id=raidStuHpLag style="width:100%"></div>
      <div class=raidHpFill id=raidStuHpFill style="width:100%"></div>
      <div class=raidHpTxt id=raidStuHpTxt>${fmtNum(m.hp)} / ${fmtNum(m.maxHp)}</div>
     </div>
    </div>
    <div class=raidStuStats>
     <span class=raidStuTimer id=raidStuTimer>${fmtMMSS(raidLeft())}</span>
     <button type=button class="btn ghost sm" id=raidStuExit style="padding:4px 8px;font-size:12px">나가기</button>
    </div>
    <div class=raidStuMyBar>
     <span class="raidPill raidDmg" id=raidStuDmg>⚔️ 누적 0</span>
     <span class=raidPill id=raidStuQual>정답 0/5</span>
     <span class="raidPill raidStuCombo" id=raidStuCombo hidden></span>
    </div>
   </div>
   <div class=raidStuBody>
    <div class=raidQuizHost id=raidQuizHost><div class=raidQuizCard id=raidQuizCard></div></div>
    <div class=raidPartnerStage id=raidPartnerStage>
     <div class=raidPartnerPad></div>
     ${monSpriteHtml(ST.pid, 'back', 'raidPartnerImg')}
     <div class=raidPartnerLabel><i class=raidTypeDot style="background:${R_esc(tCol)}"></i>${R_esc(ptName)} · ${R_esc((ST.sk && ST.sk.n) || '공격')}</div>
    </div>
   </div>
  </div>`;
  ov.querySelector('#raidStuExit').onclick = async () => {
   try { sfx('tap'); } catch (e) {}
   const ok = typeof confirmBox === 'function' ? await confirmBox('레이드 전투에서 나갈까요?<br><small>다시 들어와서 이어 할 수 있어요</small>', '나가기', '계속 싸우기') : true;
   if (ok) studentLeave();
  };
  const pi = ov.querySelector('.raidPartnerImg');
  if (pi) pi.addEventListener('load', seatPartner);
  seatPartner();
  updateStudentHud();
 }

 function updateStudentHud(opts) {
  if (!ST.active || !ST.meta) return;
  const hit = !!(opts && opts.hit);
  const pct = Math.max(0, Math.min(100, ((ST.meta.hp || 0) / Math.max(1, ST.meta.maxHp || 1)) * 100));
  const fill = document.getElementById('raidStuHpFill');
  const lag = document.getElementById('raidStuHpLag');
  const txt = document.getElementById('raidStuHpTxt');
  if (fill) {
   fill.style.width = pct.toFixed(1) + '%';
   fill.classList.toggle('mid', pct <= 50 && pct > 25);
   fill.classList.toggle('low', pct <= 25);
  }
  if (lag) lag.style.width = pct.toFixed(1) + '%';
  if (txt) txt.textContent = `${fmtNum(ST.meta.hp)} / ${fmtNum(ST.meta.maxHp)}`;
  const dmgEl = document.getElementById('raidStuDmg');
  if (dmgEl) {
   dmgEl.textContent = `⚔️ 누적 ${fmtNum(ST.dmg)}`;
   if (hit) {
    dmgEl.classList.remove('bump');
    void dmgEl.offsetWidth;
    dmgEl.classList.add('bump');
   }
  }
  const ql = document.getElementById('raidStuQual');
  if (ql) {
   if (ST.ok >= 5) { ql.className = 'raidPill ok'; ql.textContent = `🧩 보상 달성 (${ST.ok})`; }
   else { ql.className = 'raidPill gold'; ql.textContent = `정답 ${ST.ok}/5`; }
  }
  const cb = document.getElementById('raidStuCombo');
  if (cb) {
   if (ST.combo >= 2) {
    cb.hidden = false;
    const tier = ST.combo >= 10 ? 't10' : ST.combo >= 7 ? 't7' : ST.combo >= 5 ? 't5' : '';
    cb.className = 'raidPill raidStuCombo cmbPill' + (tier ? ' ' + tier : '');
    cb.style.setProperty('--lv', String(Math.min(ST.combo, 14)));
    cb.textContent = `🔥 ${ST.combo}연속`;
    if (hit) {
     cb.classList.remove('bump');
     void cb.offsetWidth;
     cb.classList.add('bump');
    }
   } else {
    cb.hidden = true;
    cb.className = 'raidPill raidStuCombo';
    cb.style.removeProperty('--lv');
    cb.textContent = '';
   }
  }
 }

 function sendStudentAttack(dmg, crit, isCounter, skLabel) {
  const myName = String((typeof S !== 'undefined' && S.meta && S.meta.name) || '학생').slice(0, 20);
  const pkt = {
   uid: ST.myUid,
   name: myName,
   pid: ST.pid,
   sf: ST.sf || 0,
   skName: skLabel || (ST.sk && ST.sk.n) || '공격',
   fx: (ST.sk && ST.sk.fx) || 'star',
   m: (ST.sk && ST.sk.m) || 'proj',
   sig: (ST.sk && ST.sk.sig) ? 1 : 0,
   t: (ST.sk && ST.sk.t) | 0,
   c: (ST.sk && ST.sk.c) || '#ffd23f',
   c2: (ST.sk && ST.sk.c2) || '#ff7a2e',
   dmg: Math.round(dmg || 100),
   crit: !!crit,
   combo: ST.combo,
   isCounter: !!isCounter,
   ts: Date.now()
  };
  if (ST.mode === 'rtdb' && ST.net) {
   try {
    const { D, rtdb, raidPath } = ST.net;
    D.push(D.ref(rtdb, raidPath + '/attacks'), pkt);
    D.update(D.ref(rtdb, raidPath + '/members/' + ST.myUid), {
     dmg: ST.dmg, ok: ST.ok, wrong: ST.wrong, maxCombo: ST.maxCombo, defOk: ST.defOk, defFail: ST.defFail, online: true, lastAt: Date.now()
    });
    return;
   } catch (e) {}
  }
  raidSend(Object.assign({}, pkt, { t: 'raid_atk', ty: pkt.t, raidId: ST.raidId })); // t는 쪽지 종류라서 기술 타입은 ty에 담아요
 }

 // 기술 이름표 높이: 보통은 파트너 머리 위, 문제가 길어 카드와 겹치면 카드 바로 아래
 function labelTop(im) {
  const r = zRect(im), card = document.getElementById('raidQuizCard'), c = card && zRect(card), x = r.left + r.width / 2;
  const low = c && x > c.left && x < c.left + c.width ? c.top + c.height + 40 : 0;
  return Math.min(Math.max(r.top, low), VH() - 96);
 }
 // 기술 이름표 바로 아래 한 줄: [데미지][연속] (이름표와 서로 겹치지 않게)
 function popRow(stage, im) {
  stage.querySelectorAll('.raidPopRow').forEach(el => el.remove());
  const row = document.createElement('div');
  row.className = 'raidPopRow';
  if (im) row.style.top = Math.round(labelTop(im) - zTop(stage) + 18) + 'px';
  stage.appendChild(row);
  setTimeout(() => row.remove(), 1000);
  return row;
 }

 function triggerPartnerAttackVisual(dmg, crit, label) {
  const stage = document.getElementById('raidPartnerStage');
  const topTarget = document.getElementById('raidTopTarget');
  const sk = ST.sk || resolveRaidSkill({ pid: ST.pid, sf: ST.sf });
  const ptImg = stage && stage.querySelector('.raidPartnerImg');
  const [px, py] = raidCenter(ptImg || stage);

  if (stage) {
   stage.classList.remove('atk');
   void stage.offsetWidth;
   stage.classList.add('atk');
   setTimeout(() => stage && stage.classList.remove('atk'), 500);
   const row = popRow(stage, ptImg);
   row.innerHTML = `<span class=raidDmgTag>-${fmtNum(dmg)}${crit ? '⚡' : ''}</span>`;
   try {
    if (typeof skName === 'function') {
     const r = (ptImg || stage).getBoundingClientRect(), at = ptImg ? { left: r.left, width: r.width, top: labelTop(ptImg) * ZR(), height: 1 } : r;
     skName(Object.assign({}, sk, { n: label || sk.n || '공격' }), { getBoundingClientRect: () => at }, crit ? 1.25 : 1, ST.combo >= 3);
    }
   } catch (e) {}
  }

  if (topTarget) {
   topTarget.style.left = Math.round(px - 12) + 'px';
  }
  playRaidSkillFx({
   pid: ST.pid,
   sf: ST.sf || 0,
   k: Object.assign({}, sk, label ? { n: label } : {}),
   fromEl: stage || ptImg,
   toEl: topTarget,
   x0: px,
   y0: py - 10,
   x1: px,
   y1: 12,
   crit: !!crit,
   mode: 'student'
  });
 }

 function showStudentComboFx(combo, crit) {
  if (!ST.active || ST.finished || combo < 2) return;
  const stage = document.getElementById('raidPartnerStage');
  const big = typeof streakFx === 'function' && (combo === 5 || combo === 7 || combo === 10 || (combo >= 15 && combo % 5 === 0));
  if (stage && !big) {
   const pop = document.createElement('span');
   const cls = combo >= 10 ? 'c10' : combo >= 7 ? 'c7' : combo >= 5 ? 'c5' : 'c2';
   pop.className = `raidComboPop ${cls}`;
   pop.textContent = combo >= 7 ? `⚡ ${combo} COMBO!!!` : combo >= 5 ? `🔥 ${combo} COMBO!!` : `🔥 ${combo} COMBO!`;
   (stage.querySelector('.raidPopRow') || popRow(stage, stage.querySelector('.raidPartnerImg'))).appendChild(pop);
  }
  if (big) { try { streakFx(combo); } catch (e) {} }
  try {
   if (typeof CFIRE !== 'undefined' && CFIRE && !CFIRE.on && CFIRE.want && CFIRE.want()) CFIRE.start();
  } catch (e) {}
 }

 // stepSol 미지원 문제(영어·국어 등)용 오답 필수 재확인/빈칸 관문 (건너뛰기 없음)
 function raidFallbackBlankGate(q) {
  return new Promise(res => {
   let closed = false;
   const finish = tag => {
    if (closed) return;
    closed = true;
    ST.abortFallbackGate = null;
    try { if (typeof closeM === 'function') closeM(); } catch (e) {}
    res(tag || 'done');
   };
   ST.abortFallbackGate = () => finish('aborted');

   const ansStr = String(q.a || '').trim();
   const cleanAns = typeof stripTags === 'function' ? stripTags(ansStr).trim() : ansStr;
   const isMath = !(q.ko || q.en || q.iq);
   const isKoSpace = !!(q.ko && q.type === 'space');
   const qHtml = (!isMath || typeof fmtMath !== 'function') ? R_esc(cleanAns) : cleanAns;
   const isNumeric = /^-?\d+(\.\d+)?$/.test(cleanAns) && cleanAns.length <= 7;
   const expl = q.e ? `<div class=explain style="text-align:left;font-size:13.5px;margin:8px 0">${formatRaidQHtml(String(q.e), !!q.en)}</div>` : '';
   const qDisp = formatRaidQHtml(String(q.q || ''), !!q.en);
   const sayBtn = (q.en && q.say && (typeof ENTTS === 'undefined' || ENTTS.ok() || ENTTS.ios))
    ? `<button type=button class="enSay" data-say="${R_esc(q.say)}" aria-label="영어 발음 듣기" style="margin-left:8px;vertical-align:middle">🔊 다시 듣기</button>`
    : '';

   if (isNumeric) {
    let typed = '';
    const renderNum = msg => {
     if (closed) return;
     const cells = cleanAns.split('').map((ch, idx) => `<span class="stepDigit${typed[idx] ? '' : ' empty'}">${R_esc(typed[idx] || '□')}</span>`).join('');
     const pad = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type=button class=stepKey data-fk="${n}">${n}</button>`).join('') +
      `<button type=button class=stepKey data-fk=del>⌫</button><button type=button class=stepKey data-fk=0>0</button>` +
      (cleanAns.includes('.') ? `<button type=button class=stepKey data-fk=".">.</button><button type=button class="stepKey ok" data-fk=ok style="grid-column:1/-1">확인</button>` : `<button type=button class="stepKey ok" data-fk=ok>확인</button>`);
     M(`<div class=stepSol><h2>🧩 빈칸을 채워 복습해요!${sayBtn}</h2><div class=stepQ>${qDisp}</div>${expl}<div class=stepMsg style="color:${msg ? '#c92a2a' : '#5a4a2a'}">${R_esc(msg || `정답을 빈칸에 직접 입력해야 다음 공격으로 갈 수 있어요 (${cleanAns})`)}</div><div class="stepBlank has" style="margin:6px auto 12px">${cells}</div><div class=stepPad>${pad}</div></div>`, {});
     const bx = document.getElementById('mbox');
     if (!bx) { finish('done'); return; }
     bx.querySelectorAll('[data-fk]').forEach(b => b.onclick = () => {
      if (closed) return;
      const k = b.dataset.fk;
      if (k === 'del') { typed = typed.slice(0, -1); renderNum(''); return; }
      if (k === 'ok') {
       if (typed === cleanAns) { try { sfx('ok'); } catch (e) {} finish('done'); }
       else { typed = ''; try { sfx('wrong'); } catch (e) {} renderNum('다시 확인하고 입력해 주세요!'); }
       return;
      }
      if (typed.length < cleanAns.length) {
       typed += k;
       if (typed === cleanAns) { try { sfx('ok'); } catch (e) {} finish('done'); return; }
       renderNum('');
      }
     });
    };
    renderNum('');
    return;
   }

   // 문자/문장형: 해설을 읽고 정답 확인 선택지를 직접 골라 통과
   const choices = (Array.isArray(q.ch) && q.ch.length) ? q.ch : [ansStr];
   M(`<div class=stepSol><h2>🧩 오답 확인 필수 관문${sayBtn}</h2><div class=stepQ>${qDisp}</div>${expl}<div class=stepMsg style="font-weight:700;color:#2b4c7e">정답 <b>「${qHtml}」</b>을(를) 찾아 눌러야 다음 공격으로 이어져요!</div><div class="stepChoices${isKoSpace ? ' koSpace' : ''}">${choices.map((c, i) => `<button type=button class=stepChoice data-fci="${i}">${formatRaidChoiceHtml(c, isMath, isKoSpace)}</button>`).join('')}</div></div>`, {});
   const bx = document.getElementById('mbox');
   if (!bx) { finish('done'); return; }
   bx.querySelectorAll('[data-fci]').forEach(b => b.onclick = () => {
    if (closed) return;
    const pick = choices[+b.dataset.fci];
    if (pick === q.a) {
     try { sfx('ok'); } catch (e) {}
     finish('done');
    } else {
     b.classList.add('wrong');
     try { sfx('wrong'); } catch (e) {}
    }
   });
  });
 }

 function abortRaidBlankGate() {
  if (typeof ST.abortFallbackGate === 'function') {
   const fn = ST.abortFallbackGate;
   ST.abortFallbackGate = null;
   try { fn(); } catch (e) {}
  }
  if (typeof window.__abortStepSol === 'function') {
   try { window.__abortStepSol(); } catch (e) {}
  }
  if (document.querySelector('#modal.on .stepSol') && typeof closeM === 'function') {
   try { closeM(); } catch (e) {}
  }
 }

 async function runRaidBlankGate(q, originalChoice) {
  let stSol = null;
  try { if (typeof stepSol === 'function') stSol = stepSol(q); } catch (e) {}
  if (stSol && typeof showStepSol === 'function') {
   return await showStepSol(q, stSol, { noSkip: true, src: 'raid', originalChoice });
  }
  return await raidFallbackBlankGate(q);
 }

 function raidKoReviewHtml(prev, current) {
  if (!prev || !prev.ko || !current || !current.ko ||
      prev.iid === current.iid || prev.key === current.key ||
      String(prev.a) === String(current.a)) return '';
  const plain = v => R_esc(String(v || '').replace(/<br\s*\/?\s*>/gi, '\n').replace(/<[^>]*>/g, ' ').trim());
  return `<details style="margin:6px 0;text-align:left"><summary>📖 이전 국어 문제 풀이 (선택)</summary><p style="white-space:pre-wrap;margin:4px 0">${plain(prev.q)}\n내 답: ${plain(prev.choice)}\n정답: ${plain(prev.a)}\n${plain(prev.e)}</p></details>`;
 }

 async function loadNextStudentQuestion() {
  if (!ST.active || ST.finished || ST.busy) return;
  if (ST.patActive || Date.now() < ST.stunUntil) { ST.needNextAfterPat = true; return; }
  const card = document.getElementById('raidQuizCard');
  if (!card) return;
  ST.busy = true;
  ST.needNextAfterPat = false;
  const seq = ++ST.qSeq;
  const q = pickRaidQuestion();
  if (!q) { ST.busy = false; return; }
  const needAutoStop = !(typeof ENTTS !== 'undefined' && ENTTS.postActive) || (q.en && typeof enAutoOnShow === 'function' && enAutoOnShow(q));
  if (needAutoStop) stopRaidTts();
  ST.curQ = q;
  try { if (typeof S !== 'undefined') S.curQ = q; } catch (e) {}

  const head = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px"><span style="font-size:12px;font-weight:800;color:#7c3aed">⚔️ 공격 문제 #${ST.ok + ST.wrong + 1}</span><span class=mut style="font-size:11.5px">정답 시 ${R_esc((ST.sk && ST.sk.n) || '스킬')} 발동!</span></div>`;
  const bodyHtml = typeof qHTML === 'function' ? qHTML(q, head) : `${head}<div class=qCard><div class=qText>${R_esc(q.q)}</div></div><div class=choices>${(q.ch || []).map((c, i) => `<button class=ch data-i="${i}">${R_esc(c)}</button>`).join('')}</div><div class=qAfter></div>`;
  card.innerHTML = bodyHtml + '<div class=raidQuizMsg id=raidQuizMsg></div>' + raidKoReviewHtml(ST.lastKoReview, q);
  if (card.parentElement) card.parentElement.scrollTop = 0;

  try { if (window.PADX) PADX.start(card, q, null); } catch (e) {}
  const t0 = performance.now();
  let picked = false;
  const chs = card.querySelectorAll('.ch');
  chs.forEach(b => b.classList.add('wait'));
  setTimeout(() => { chs.forEach(b => b.classList.remove('wait')); }, 340);

  try { if (typeof window.revSendCur === 'function') window.revSendCur(q); } catch (e) {}

  chs.forEach(b => {
   b.onclick = async () => {
    if (picked || b.classList.contains('wait') || !ST.active || ST.finished || ST.patActive || Date.now() < ST.stunUntil || seq !== ST.qSeq) return;
    picked = true;
    try { if (window.PADX) PADX.end(card); } catch (e) {}
    const ms = performance.now() - t0;
    const c = q.ch[+b.dataset.i];
    const ok = c === q.a;
    chs.forEach(x => {
     const v = q.ch[+x.dataset.i];
     if (q.ko && !ok) { if (x === b) x.classList.add('no'); return; }
     if (v === q.a) x.classList.add('ok');
     else if (x === b) x.classList.add('no');
     else x.classList.add('dim');
    });

    if (q.ko) ST.lastKoReview = {ko:true,iid:q.iid,key:q.key,q:q.q,a:q.a,e:q.e,choice:c};
    try { if (typeof recordAnswer === 'function') recordAnswer(q, ok, ms, { choice: c }); } catch (e) {}

    if (ok) {
     ST.ok += 1;
     ST.combo += 1;
     ST.maxCombo = Math.max(ST.maxCombo, ST.combo);
     const spdBonus = ms < 6000 ? 15 : ms < 12000 ? 8 : 0;
     const cbBonus = Math.min(60, Math.max(0, ST.combo - 1) * 10);
     const crit = (ST.combo > 0 && ST.combo % 5 === 0) || Math.random() < 0.14;
     const dmg = Math.round((100 + spdBonus + cbBonus) * (crit ? 1.4 : 1));
     ST.dmg += dmg;
     ST.lastHitAt = Date.now();
     const msgEl = card.querySelector('#raidQuizMsg');
     if (msgEl) msgEl.textContent = `⚔️ 명중! ${fmtNum(dmg)} 데미지!${crit ? ' ⚡크리티컬!' : ''}${ST.combo >= 2 ? ` · 🔥 ${ST.combo}연속!` : ''}`;
     updateStudentHud({ hit: true });
     triggerPartnerAttackVisual(dmg, crit);
     showStudentComboFx(ST.combo, crit);
     sendStudentAttack(dmg, crit, false);
     setTimeout(() => {
      if (seq !== ST.qSeq) return;
      ST.busy = false;
      if (ST.active && !ST.finished) loadNextStudentQuestion();
     }, 440);
    } else {
     ST.wrong += 1;
     ST.combo = 0;
     try { sfx('wrong'); } catch (e) {}
     const msgEl = card.querySelector('#raidQuizMsg');
     if (msgEl) { msgEl.style.color = '#b91c1c'; msgEl.textContent = '❌ 아쉬워요! 빈칸 풀이를 완료하고 다시 공격해요!'; }
     updateStudentHud();
     if (ST.mode === 'rtdb' && ST.net) {
      try { ST.net.D.update(ST.net.D.ref(ST.net.rtdb, ST.net.raidPath + '/members/' + ST.myUid), { wrong: ST.wrong, lastAt: Date.now() }); } catch (e) {}
     } else {
      raidSend({ t: 'raid_wrong', raidId: ST.raidId, uid: ST.myUid });
     }
     setTimeout(async () => {
      if (!ST.active || ST.finished || seq !== ST.qSeq) { if (seq === ST.qSeq) ST.busy = false; return; }
      const gateRes = await runRaidBlankGate(q, c);
      if (seq !== ST.qSeq) return;
      if (gateRes === 'aborted' && Date.now() < ST.stunUntil) { ST.busy = false; return; }
      ST.busy = false;
      if (ST.active && !ST.finished && !ST.patActive && Date.now() >= ST.stunUntil) {
       loadNextStudentQuestion();
      } else {
       ST.needNextAfterPat = true;
      }
     }, 360);
    }
   };
  });
 }

 // ----- 보스 특수 패턴 (방어막 돔 생성 → 전체 공격 시 방어막 파괴 또는 10초 기절) -----
 function clearStudentShieldDome() {
  ST.shieldPatId = '';
  const stage = document.getElementById('raidPartnerStage');
  if (stage) stage.querySelectorAll('.raidShieldDome').forEach(el => el.remove());
 }

 function applyStudentShieldDome() {
  const stage = document.getElementById('raidPartnerStage');
  if (!stage) return;
  stage.querySelectorAll('.raidShieldDome').forEach(el => el.remove());
  const dome = document.createElement('div');
  dome.className = 'raidShieldDome';
  dome.innerHTML = `<span class=raidShieldTag>🛡️ 방어막</span>
   <svg viewBox="0 0 200 200" aria-hidden="true">
    <defs>
     <radialGradient id="raidDomeGrad" cx="46%" cy="38%" r="58%">
      <stop offset="0%" stop-color="#f0faff" stop-opacity="0.16"/>
      <stop offset="56%" stop-color="#61c5ff" stop-opacity="0.24"/>
      <stop offset="88%" stop-color="#2b95f6" stop-opacity="0.46"/>
      <stop offset="100%" stop-color="#e0f6ff" stop-opacity="0.72"/>
     </radialGradient>
     <pattern id="raidHexPat" width="24" height="20.78" patternUnits="userSpaceOnUse">
      <path d="M12 0 L24 6 L24 14.78 L12 20.78 L0 14.78 L0 6 Z" fill="none" stroke="#d8f2ff" stroke-width="1.15" stroke-opacity="0.46"/>
     </pattern>
     <clipPath id="raidDomeClip">
      <circle cx="100" cy="100" r="88"/>
     </clipPath>
    </defs>
    <circle cx="100" cy="100" r="88" fill="url(#raidDomeGrad)"/>
    <circle cx="100" cy="100" r="88" fill="url(#raidHexPat)" clip-path="url(#raidDomeClip)"/>
    <circle cx="100" cy="100" r="88" fill="none" stroke="#bfeaff" stroke-width="4.5" stroke-opacity="0.88"/>
    <circle cx="100" cy="100" r="83" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-opacity="0.75"/>
    <path d="M40 72 A68 68 0 0 1 114 34" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" stroke-opacity="0.82"/>
    <g fill="#ffffff">
     <path d="M150 48 L153 55 L160 58 L153 61 L150 68 L147 61 L140 58 L147 55 Z" opacity="0.9"/>
     <path d="M46 132 L48 137 L53 139 L48 141 L46 146 L44 141 L39 139 L44 137 Z" opacity="0.75"/>
    </g>
    <g class="raidDomeCracks" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" fill="none">
     <path d="M98 20 L106 54 L86 84 L112 114 L92 152 L104 182"/>
     <path d="M106 54 L142 66 L168 92"/>
     <path d="M86 84 L52 96 L30 120"/>
     <path d="M112 114 L148 130 L166 152"/>
    </g>
   </svg>`;
  stage.appendChild(dome);
  const partnerImg = stage.querySelector('.raidPartnerImg');
  try { if (partnerImg && typeof heroBlockFx === 'function') heroBlockFx(partnerImg); } catch (e) {}
 }

 function breakStudentShieldDome() {
  ST.shieldPatId = '';
  const stage = document.getElementById('raidPartnerStage');
  const partnerImg = stage && stage.querySelector('.raidPartnerImg');
  try { if (partnerImg && typeof shieldFx === 'function') shieldFx(partnerImg, true); } catch (e) {}
  try { sfx('ok'); } catch (e) {}
  if (stage) {
   const dome = stage.querySelector('.raidShieldDome');
   if (dome) {
    dome.classList.add('breaking');
    setTimeout(() => { if (dome.isConnected) dome.remove(); }, 520);
   }
   const tt = document.createElement('div');
   tt.className = 'raidSkillToast';
   tt.textContent = '🛡️ 방어막으로 막았다!';
   stage.appendChild(tt);
   setTimeout(() => tt.remove(), 950);
  }
 }

 function openSpecialPattern(pat) {
  if (!ST.active || ST.finished || !pat || !pat.id) return;
  if (pat.phase === 'attack') { onStudentBossAttack(pat); return; }
  if (pat.id === ST.lastPatId) return;
  const late = ST.skewOn && pat.at ? stuNow() - pat.at : 0, dur = (Number(pat.durationMs) || 30000) - (late > 1500 ? late : 0); // 문제가 나온 뒤에 들어온 친구는 남은 시간만큼만
  if (dur < 6000) return; // 풀 시간이 거의 없으면 이번 공격은 건너뛰어요 (onStudentBossAttack)
  ST.lastPatId = pat.id;
  ST.patActive = true;
  stopRaidTts();
  try { if (window.PADX) PADX.closeAll(); } catch (e) {}
  const old = document.getElementById('raidSpecOv'); if (old) old.remove();

  const ov = document.createElement('div');
  ov.id = 'raidSpecOv';
  const rawQ = pat.qFull || pat.q || '';
  const isMath = pat.fmt === 'math' || (!pat.ko && !pat.en && !pat.iq);
  const isKoSpace = !!(pat.ko && pat.type === 'space');
  const qHtml = formatRaidQHtml(rawQ, !!pat.en);
  const picHtml = pat.pic ? sanitizeRaidHtml(pat.pic) : '';
  const chs = Array.isArray(pat.ch) ? pat.ch : [];
  const patQ = {
   q: rawQ, pic: picHtml, ch: chs, a: pat.a || '',
   e: pat.e || '', sk: pat.sk || '',
   type: pat.type || '', say: pat.say || '',
   ref: pat.ref || null, iid: pat.iid || '',
   koClue: pat.koClue || '', koClueW: Array.isArray(pat.koClueW) ? pat.koClueW : null,
   koKind: pat.koKind || '', koExplain: pat.koExplain || '',
   ko: !!pat.ko, en: !!pat.en, iq: !!pat.iq, deep: !!pat.deep, iqType: pat.iqType || ''
  };
  try { if (typeof S !== 'undefined') S.curQ = patQ; } catch (e) {}
  const restoreCurQ = () => {
   try { if (typeof S !== 'undefined' && ST.curQ) S.curQ = ST.curQ; } catch (e) {}
  };
  const chHtml = chs.length
   ? `<div class="raidSpecCh${isKoSpace ? ' koSpace' : ''}">${chs.map((c, i) => `<button type=button data-spci="${i}">${formatRaidChoiceHtml(c, isMath, isKoSpace)}</button>`).join('')}</div>`
   : `<div style="display:flex;gap:8px;margin-top:10px"><input class=inp id=raidSpecInp placeholder="정답 입력"><button type=button class="btn red" id=raidSpecSub>방어!</button></div>`;
  const canSay = !!(pat.en && pat.say && typeof ENTTS !== 'undefined' && (ENTTS.ok() || ENTTS.ios));
  const sayBtnHtml = canSay ? `<button type=button class="enSay raidSpecSay" data-say="${R_esc(pat.say)}" aria-label="영어 발음 듣기">🔊 듣기</button>` : '';

  ov.innerHTML = `<div class=raidSpecCard>
   <div class=raidSpecHead><span>⚠️ 보스 필살기 경보!</span><span id=raidSpecSec>${Math.ceil(dur / 1000)}초</span></div>
   <div class=raidSpecBar><div class=raidSpecFill id=raidSpecFill></div></div>
   <div class=raidSpecSubRow><div class=mut style="font-size:12.5px">${R_esc(pat.bossSkName || pat.skName || '방어 문제')} · <b>맞히면 방어막이 생기고, 틀리면 10초 동안 기절해요</b></div>${sayBtnHtml}</div>
   <div class=raidSpecQ>${qHtml}</div>
   ${picHtml ? `<div style="text-align:center;margin:8px 0">${picHtml}</div>` : ''}
   ${chHtml}
   <div id=raidSpecMsg style="margin-top:10px;font-size:14.5px;font-weight:800;min-height:22px;text-align:center"></div>
  </div>`;
  document.body.appendChild(ov);
  try { sfx('crit'); } catch (e) {}
  if (canSay && typeof enSpeak === 'function' && ENTTS.auto() && (pat.enAuto || pat.type === 'listen')) {
   ST.patTtsTimer = setTimeout(() => {
    ST.patTtsTimer = 0;
    if (!ov.isConnected || !ST.patActive || resolved || document.hidden) return;
    enSpeak(pat.say, { auto: true });
   }, 420);
  }

  let resolved = false;
  const t0 = Date.now();
  const barIv = setInterval(() => {
   if (resolved || !ov.isConnected || !ST.active || ST.finished) { clearInterval(barIv); return; }
   const left = Math.max(0, dur - (Date.now() - t0));
   const f = ov.querySelector('#raidSpecFill'), s = ov.querySelector('#raidSpecSec');
   if (f) f.style.width = ((left / dur) * 100).toFixed(1) + '%';
   if (s) s.textContent = Math.ceil(left / 1000) + '초';
   if (left <= 0) handlePick('__timeout__', true);
  }, 100);

  const norm = v => String(v == null ? '' : v).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const handlePick = (val, isTimeout) => {
   if (resolved) return;
   resolved = true;
   clearInterval(barIv);
   stopRaidTts();
   const ok = !isTimeout && norm(val) === norm(pat.a);
   const msg = ov.querySelector('#raidSpecMsg');
   if (ok) {
    ST.defOk += 1;
    ST.shieldPatId = pat.id;
    applyStudentShieldDome();
    if (ST.mode === 'rtdb' && ST.net) {
     try { ST.net.D.update(ST.net.D.ref(ST.net.rtdb, ST.net.raidPath + '/members/' + ST.myUid), { defOk: ST.defOk, defFail: ST.defFail, patId: pat.id, patOk: true, lastAt: Date.now() }); } catch (e) {}
    } else {
     raidSend({ t: 'raid_def', raidId: ST.raidId, uid: ST.myUid, patId: pat.id, ok: true });
    }
    try { sfx('ok'); } catch (e) {}
    if (msg) msg.innerHTML = '<span style="color:#1b6e4a">🛡️ 방어막이 생겼어요! 계속 공격해요!</span>';
    setTimeout(() => {
     if (ov.isConnected) ov.remove();
     ST.patActive = false;
     stopRaidTts();
     restoreCurQ();
     if (ST.active && !ST.finished && ST.needNextAfterPat && !ST.busy && Date.now() >= ST.stunUntil) loadNextStudentQuestion();
    }, 650);
   } else {
    ST.defFail += 1;
    clearStudentShieldDome();
    if (ST.mode === 'rtdb' && ST.net) {
     try { ST.net.D.update(ST.net.D.ref(ST.net.rtdb, ST.net.raidPath + '/members/' + ST.myUid), { defOk: ST.defOk, defFail: ST.defFail, patId: pat.id, patOk: false, lastAt: Date.now() }); } catch (e) {}
    } else {
     raidSend({ t: 'raid_def', raidId: ST.raidId, uid: ST.myUid, patId: pat.id, ok: false });
    }
    try { sfx('wrong'); } catch (e) {}
    if (msg) msg.innerHTML = `<span style="color:#b91c1c">${isTimeout ? '⏰ 시간 초과! 보스의 전체 공격에 주의하세요!' : '❌ 방어막 생성 실패! 빈칸 풀이를 완료하고 계속 공격해요!'}</span>`;
    updateStudentHud();
    setTimeout(async () => {
     if (ov.isConnected) ov.remove();
     ST.patActive = false;
     stopRaidTts();
     if (!isTimeout && ST.active && !ST.finished && Date.now() >= ST.stunUntil && ST.lastAtkPatId !== pat.id) {
      if (ST.busy || document.querySelector('#modal.on .stepSol')) {
       ST.qSeq += 1;
       abortRaidBlankGate();
       ST.needNextAfterPat = true;
      }
      ST.busy = true;
      const gateRes = await runRaidBlankGate(patQ, val);
      stopRaidTts();
      restoreCurQ();
      if (!ST.active || ST.finished || gateRes === 'aborted' || Date.now() < ST.stunUntil) {
       if (Date.now() < ST.stunUntil) ST.busy = false;
       return;
      }
      ST.busy = false;
      if (!ST.patActive && (ST.needNextAfterPat || !document.querySelector('#raidQuizCard .ch'))) {
       loadNextStudentQuestion();
      }
     } else {
      restoreCurQ();
      if (ST.active && !ST.finished && ST.needNextAfterPat && !ST.busy && Date.now() >= ST.stunUntil) {
       loadNextStudentQuestion();
      }
     }
    }, 600);
   }
  };

  if (chs.length) {
   ov.querySelectorAll('[data-spci]').forEach(b => b.onclick = () => handlePick(chs[+b.dataset.spci], false));
  } else {
   const inp = ov.querySelector('#raidSpecInp'), sb = ov.querySelector('#raidSpecSub');
   if (sb) sb.onclick = () => inp && inp.value.trim() && handlePick(inp.value.trim(), false);
   if (inp) { inp.focus(); inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) handlePick(inp.value.trim(), false); }; }
  }
 }

 function onStudentBossAttack(pat) {
  if (!ST.active || ST.finished || !pat || !pat.id || pat.id === ST.lastAtkPatId) return;
  ST.lastAtkPatId = pat.id;
  if (pat.id !== ST.lastPatId) return; // 방어 문제를 받지 못한 친구(방금 들어온 친구)는 맞지 않아요
  stopRaidTts();
  const specOv = document.getElementById('raidSpecOv');
  if (specOv) specOv.remove();
  ST.patActive = false;
  try { if (typeof S !== 'undefined' && ST.curQ) S.curQ = ST.curQ; } catch (e) {}

  const hasShield = (ST.shieldPatId === pat.id);
  const bossBase = Number(pat.baseId) || (ST.meta && ST.meta.baseId) || 890;
  const bossSk = resolveRaidSkill({
   pid: bossBase,
   skName: pat.bossSkName || pat.skName || '보스 필살기',
   fx: pat.bossFx,
   m: pat.bossM,
   sig: pat.bossSig,
   t: pat.bossT,
   c: pat.bossC,
   c2: pat.bossC2
  });

  const root = document.getElementById('raidStuRoot');
  if (root) {
   root.querySelectorAll('.raidBossAtkBanner').forEach(el => el.remove());
   const ban = document.createElement('div');
   ban.className = 'raidBossAtkBanner';
   ban.textContent = `🔥 ${(pat.bossName || (ST.meta && ST.meta.bossName) || '보스')}의 ${bossSk.n || '전체 공격'}!!`;
   root.appendChild(ban);
   setTimeout(() => ban.remove(), 1850);
  }
  try { window.SKSND && SKSND.epicBoom(0, 0); } catch (e) {}

  const stage = document.getElementById('raidPartnerStage');
  const partnerImg = stage && stage.querySelector('.raidPartnerImg');
  const topTgt = document.getElementById('raidTopTarget');
  const [px, py] = raidCenter(partnerImg || stage);
  const [tx, ty] = topTgt ? raidCenter(topTgt) : [px, 14];

  playRaidSkillFx({
   pid: bossBase,
   sf: 0,
   k: bossSk,
   fromEl: topTgt || stage,
   toEl: partnerImg || stage,
   x0: tx,
   y0: ty,
   x1: px,
   y1: py,
   crit: true,
   mode: 'incoming',
   onImpact(hx, hy) {
    if (!ST.active || ST.finished) return;
    if (hasShield) {
     breakStudentShieldDome();
     return;
    }
    clearStudentShieldDome();
    if (stage) {
     stage.classList.remove('hit');
     void stage.offsetWidth;
     stage.classList.add('hit');
     setTimeout(() => stage && stage.classList.remove('hit'), 460);
    }
    try { if (typeof PXF !== 'undefined') PXF.hit(hx, hy, bossSk.c2 || '#ff4a4a', 18); } catch (e) {}
    try { window.SKSND && SKSND.hit(bossSk.t || 0, 1.4, true, true, 0, hx); } catch (e) {}
    ST.combo = 0;
    updateStudentHud();
    abortRaidBlankGate();
    ST.busy = false;
    ST.needNextAfterPat = true;
    clearTimeout(ST.patAtkTimer);
    ST.patAtkTimer = setTimeout(() => {
     ST.patAtkTimer = 0;
     if (ST.active && !ST.finished) activateStun(10000);
    }, 260);
   }
  });
 }

 function pickStunWarmupQ() {
  let g = 3;
  try { g = Math.max(1, Math.min(6, parseInt(String((S.meta && S.meta.gs) || '3-1').split('-')[0], 10) || 3)); } catch (e) {}
  const h1 = !/^\d-2/.test(String((S.meta && S.meta.gs) || '')); // 1학기: 아직 안 배운 2학기 내용은 내지 않아요
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuf = arr => {
   const a = arr.slice();
   for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
   return a;
  };
  const mkCh = (ans, extras) => {
   const set = new Set([String(ans)]);
   for (const e of extras) { if (e !== ans && e >= 0 && set.size < 4) set.add(String(e)); }
   let guard = 0;
   while (set.size < 4 && guard++ < 30) {
    const v = ans + (ri(1, 5) * (Math.random() < 0.5 ? 1 : -1));
    if (v >= 0) set.add(String(v));
   }
   return { a: String(ans), ch: shuf([...set]) };
  };

  if (g === 1) {
   const tp = ri(0, 2);
   if (tp === 0) { const a = ri(1, h1 ? 8 : 9), b = ri(1, h1 ? 9 - a : 9), ans = a + b; return Object.assign({ tag: '덧셈', q: `${a} + ${b} = ?` }, mkCh(ans, [ans + 1, ans - 1, ans + 2])); }
   if (tp === 1) { const a = h1 ? ri(3, 9) : ri(6, 18), b = ri(1, Math.min(9, a - 1)), ans = a - b; return Object.assign({ tag: '뺄셈', q: `${a} - ${b} = ?` }, mkCh(ans, [ans + 1, ans - 1, a + b])); }
   const a = ri(1, 9), ans = 10 - a;
   return Object.assign({ tag: '10 만들기', q: `${a} + □ = 10` }, mkCh(ans, [ans + 1, ans - 1, 10 + a]));
  }
  if (g === 2) {
   const r = Math.random();
   if (r < 0.65) {
    const a = ri(2, h1 ? 5 : 9), b = ri(2, 9), ans = a * b;
    return Object.assign({ tag: h1 ? '곱셈' : '구구단', q: `${a} × ${b} = ?` }, mkCh(ans, [ans + a, ans - a, a + b]));
   }
   if (r < 0.85) { const a = ri(11, 35), b = ri(4, 15), ans = a + b; return Object.assign({ tag: '암산', q: `${a} + ${b} = ?` }, mkCh(ans, [ans + 1, ans - 1, ans + 10])); }
   const a = ri(20, 48), b = ri(5, 16), ans = a - b;
   return Object.assign({ tag: '암산', q: `${a} - ${b} = ?` }, mkCh(ans, [ans + 1, ans - 1, ans + 10]));
  }
  const r = Math.random();
  if (r < 0.55) {
   const a = ri(2, 9), b = ri(2, 9), ans = a * b;
   return Object.assign({ tag: '구구단', q: `${a} × ${b} = ?` }, mkCh(ans, [ans + a, ans - a, a + b]));
  }
  if (r < 0.8) {
   const a = ri(2, 9), b = ri(2, 9);
   return Object.assign({ tag: '나눗셈', q: `${a * b} ÷ ${a} = ?` }, mkCh(b, [b + 1, b - 1, a]));
  }
  if (Math.random() < 0.5) { const a = ri(12, 49), b = ri(3, 19), ans = a + b; return Object.assign({ tag: '암산', q: `${a} + ${b} = ?` }, mkCh(ans, [ans + 1, ans - 1, ans + 10])); }
  const a = ri(22, 49), b = ri(3, 19), ans = a - b;
  return Object.assign({ tag: '암산', q: `${a} - ${b} = ?` }, mkCh(ans, [ans + 1, ans - 1, ans + 10]));
 }

 function activateStun(ms) {
  if (!ST.active || ST.finished) return;
  const dur = Number(ms) || 10000;
  ST.stunUntil = Date.now() + dur;
  stopRaidTts();
  try { if (window.PADX) PADX.closeAll(); } catch (e) {}
  ST.stunQ = null;
  clearInterval(ST.stunTimer);
  const root = document.getElementById('raidStuRoot');
  const stage = document.getElementById('raidPartnerStage');
  if (root) root.classList.add('raidStunned');
  if (stage) stage.classList.add('ko');

  let sov = document.getElementById('raidStunOv');
  if (sov) sov.remove();
  sov = document.createElement('div');
  sov.id = 'raidStunOv';
  sov.innerHTML = `<div class=raidStunCard>
   <div class=raidStunHead>
    <div class=raidStunHeadL>
     <div class=raidStunSprite>${monSpriteHtml(ST.pid, 'back', 'raidPartnerImg')}</div>
     <div>
      <div style="font-size:17px;font-weight:900;color:#f8fafc">💫 기절 상태!</div>
      <div style="font-size:11.5px;color:#cbd5e1">정답 맞힐 때마다 <b style="color:#86efac">-1초 회복!</b></div>
     </div>
    </div>
    <div class=raidStunTimerWrap>
     <span class=raidStunMinus id=raidStunMinus>-1초!</span>
     <div class=raidStunCount id=raidStunCnt>${(dur / 1000).toFixed(1)}초</div>
    </div>
   </div>
   <div class=raidStunBar><div class=raidStunBarFill id=raidStunBarFill style="width:100%"></div></div>
   <div class=raidStunQuiz>
    <div class=raidStunQuizTop><span id=raidStunTag>⚡ 빠른 회복 퀴즈 · 구구단</span><span class=raidStunSaved id=raidStunSaved>-0초 단축</span></div>
    <div class=raidStunQ id=raidStunQ></div>
    <div class=raidStunCh id=raidStunCh></div>
    <div class=raidStunMsg id=raidStunMsg>문제를 풀면 기절 시간이 1초씩 줄어들어요!</div>
   </div>
  </div>`;
  document.body.appendChild(sov);

  let savedSec = 0;
  let stunLock = false;
  let nextQTimer = 0;

  const endStun = () => {
   clearInterval(ST.stunTimer); ST.stunTimer = 0;
   clearTimeout(nextQTimer); nextQTimer = 0;
   ST.stunUntil = 0;
   ST.stunQ = null;
   if (sov.isConnected) sov.remove();
   if (root) root.classList.remove('raidStunned');
   if (stage) stage.classList.remove('ko');
   if (ST.needNextAfterPat && !ST.busy && !ST.patActive) loadNextStudentQuestion();
  };

  const syncStunClock = () => {
   const left = Math.max(0, ST.stunUntil - Date.now());
   const ce = document.getElementById('raidStunCnt');
   const bf = document.getElementById('raidStunBarFill');
   if (ce) ce.textContent = (left / 1000).toFixed(1) + '초';
   if (bf) bf.style.width = Math.max(0, Math.min(100, (left / dur) * 100)).toFixed(1) + '%';
   if (left <= 0) { endStun(); return true; }
   return false;
  };

  const renderStunQuiz = () => {
   if (!ST.active || ST.finished || !sov.isConnected || Date.now() >= ST.stunUntil) return;
   const q = pickStunWarmupQ();
   ST.stunQ = q;
   stunLock = false;
   const tagEl = sov.querySelector('#raidStunTag');
   const qEl = sov.querySelector('#raidStunQ');
   const chEl = sov.querySelector('#raidStunCh');
   const msgEl = sov.querySelector('#raidStunMsg');
   if (tagEl) tagEl.textContent = `⚡ 빠른 회복 퀴즈 · ${q.tag}`;
   if (qEl) qEl.textContent = q.q;
   if (msgEl) { msgEl.style.color = '#5a4a2a'; msgEl.textContent = '맞히면 기절 시간이 1초 줄어요!'; }
   if (chEl) {
    chEl.innerHTML = q.ch.map((c, idx) => `<button type=button data-sqi="${idx}">${R_esc(c)}</button>`).join('');
    chEl.querySelectorAll('button').forEach(btn => {
     btn.onclick = () => {
      if (stunLock || !ST.active || ST.finished || !sov.isConnected || Date.now() >= ST.stunUntil) return;
      const pick = q.ch[+btn.dataset.sqi];
      if (pick === q.a) {
       stunLock = true;
       btn.classList.add('ok');
       ST.stunUntil -= 1000;
       savedSec += 1;
       try { sfx('ok'); } catch (e) {}
       const sv = sov.querySelector('#raidStunSaved');
       if (sv) sv.textContent = `-${savedSec}초 단축`;
       const mn = sov.querySelector('#raidStunMinus');
       if (mn) { mn.classList.remove('pop'); void mn.offsetWidth; mn.classList.add('pop'); }
       if (msgEl) { msgEl.style.color = '#15803d'; msgEl.textContent = `⚡ 정답! 기절 -1초 회복! (총 -${savedSec}초)`; }
       if (syncStunClock()) return;
       nextQTimer = setTimeout(renderStunQuiz, 150);
      } else {
       stunLock = true;
       btn.classList.add('no');
       try { sfx('wrong'); } catch (e) {}
       if (msgEl) { msgEl.style.color = '#b91c1c'; msgEl.textContent = '❌ 아쉬워요! 다음 문제로 도전해요!'; }
       nextQTimer = setTimeout(renderStunQuiz, 350);
      }
     };
    });
   }
  };

  renderStunQuiz();
  ST.stunTimer = setInterval(() => {
   if (!ST.active || ST.finished || !sov.isConnected) {
    clearInterval(ST.stunTimer); ST.stunTimer = 0;
    clearTimeout(nextQTimer); ST.stunQ = null;
    if (sov.isConnected) sov.remove();
    return;
   }
   syncStunClock();
  }, 100);
 }

 // ----- 레이드 종료, 보상 지급 (보스 격파 + 5문제 이상 정답 → 전설 조각 1개) 및 RTDB 명시적 종료 -----
 function pickRewardLegendId(baseId) {
  try {
   if (typeof MON !== 'undefined' && MON[baseId] && MON[baseId].rar === 5) return baseId;
   if (typeof MON_IDS !== 'undefined' && typeof MON !== 'undefined') {
    const legs = MON_IDS.filter(id => MON[id] && MON[id].rar === 5);
    const unowned = legs.filter(id => !(S.meta && S.meta.col && S.meta.col[id]));
    const pool = unowned.length ? unowned : legs;
    if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
   }
  } catch (e) {}
  return baseId || 150;
 }

 function onStudentRaidEnd(result) {
  if (!ST.active || ST.finished) return;
  ST.finished = true;
  stopRaidTts();
  clearInterval(ST.timerIv); ST.timerIv = 0;
  clearTimeout(ST.cdTimer); ST.cdTimer = 0;
  clearInterval(ST.stunTimer); ST.stunTimer = 0;
  clearTimeout(ST.patAtkTimer); ST.patAtkTimer = 0;
  ST.patActive = false; ST.stunUntil = 0; ST.stunQ = null;
  ST.shieldPatId = ''; ST.lastAtkPatId = ''; ST.curQ = null; ST.lastKoReview = null;
  clearStudentShieldDome();
  document.querySelectorAll('.raidBossAtkBanner').forEach(el => el.remove());
  const s1 = document.getElementById('raidSpecOv'); if (s1) s1.remove();
  const s2 = document.getElementById('raidStunOv'); if (s2) s2.remove();
  abortRaidBlankGate();
  clearRaidCanvasFx();

  // RTDB 리스너 해제 + 명시적 연결 끊기 (goOffline)
  const net = ST.net; ST.net = null;
  let updP = null;
  if (net && net.D && net.rtdb && ST.myUid) {
   try { updP = net.D.update(net.D.ref(net.rtdb, net.raidPath + '/members/' + ST.myUid), { online: false, lastAt: Date.now() }); } catch (e) {}
  }
  closeRtdbNet(net, false, updP);

  let rewardInfo = null;
  if (result && result.victory && ST.ok >= 5 && !ST.claimed[ST.raidId]) {
   ST.claimed[ST.raidId] = 1;
   const rewardId = pickRewardLegendId(result.baseId || ST.meta.baseId);
   let g = null;
   try {
    if (typeof gainBossShards === 'function') g = gainBossShards(rewardId, 1);
    if (typeof autoSave === 'function') autoSave();
   } catch (e) { console.warn('[ClassRaid] 보상 지급 오류:', e); }
   rewardInfo = { id: rewardId, g };
  }

  renderResultScreen(result, false, rewardInfo);
  try { sfx(result && result.victory ? 'level' : 'tap'); if (result && result.victory && typeof confetti === 'function') confetti(60); } catch (e) {}
 }

 const fmtTook = v => { const n = Math.max(0, Math.round(v || 0)), m = Math.floor(n / 60); return (m ? m + '분 ' : '') + (n % 60 || !m ? n % 60 + '초' : ''); };
 function renderResultScreen(result, isHost, rewardInfo) {
  let ov = document.getElementById('raidOverlay');
  if (!ov) { ov = document.createElement('div'); ov.id = 'raidOverlay'; document.body.appendChild(ov); }
  document.body.classList.add('raidRes');
  try { startBgm(); } catch (e) {}
  try { if (window.PADX) PADX.closeAll(); } catch (e) {}
  clearRaidCanvasFx();
  applyRaidBattleBg(ov);
  const vic = !!(result && result.victory);
  const all = isHost ? rankAll() : [];
  const rankRows = isHost ? all.slice(0, shownRanks(all.length)) : ((result && result.ranking) || []).slice(0, 10);
  const cols = !isHost || rankRows.length < 7 ? 1 : rankRows.length < 13 ? 2 : rankRows.length < 19 ? 3 : 4; // 칠판에서는 여러 줄로 나눠 한눈에
  const awardsHtml = (result && result.awards && result.awards.length)
   ? `<div class="raidAwardGrid n${result.awards.length}" style="--n:${result.awards.length}">${result.awards.map(a => `<div class=raidAwardCard><div style="font-size:12.5px;font-weight:800;color:#7c6236">${R_esc(a.title)}</div><div style="height:44px;display:flex;align-items:center;justify-content:center;margin:4px 0">${monSpriteHtml(a.pid || 25, 'front')}</div><b>${R_esc(a.name)}</b><small>${R_esc(a.sub)}</small></div>`).join('')}</div>`
   : '';

  let shardBox = '';
  if (!isHost) {
   if (vic && ST.ok >= 5 && rewardInfo) {
    const rm = (typeof MON !== 'undefined' && MON[rewardInfo.id]) ? MON[rewardInfo.id] : { name: '전설 포켓몬' };
    const g = rewardInfo.g;
    const desc = !g ? '전설 조각 +1 획득!' : g.k === 'done' ? `🎉 조각 완성! ${rm.name} 카드를 획득했어요!` : g.k === 'dup' ? `이미 보유한 전설이라 코인 +${g.coin} · 별가루 +${g.dust}로 전환!` : `🧩 ${rm.name} 조각 +1 (현재 ${g.n}/${g.need})`;
    shardBox = `<div class=raidShardCard>${monSpriteHtml(rewardInfo.id, 'front')}<div><b style="font-size:18px;color:#8a4f00">🏆 레이드 격파 보상 획득!</b><div style="font-size:14px;color:#3d2e1a;margin-top:3px;font-weight:700">${desc}</div></div></div>`;
   } else if (vic) {
    shardBox = `<div class="raidShardCard mute"><div style="font-size:32px">🧩</div><div><b style="font-size:16px;color:#453a2a">보스를 격파했어요!</b><div style="font-size:13px;color:#6e5b3f;margin-top:2px">전설 조각 보상은 최소 <b>5문제 이상 정답</b> 시 지급돼요. (내 정답: ${ST.ok}/5개)</div></div></div>`;
   }
   // 내 기록: 정답률은 자기 화면에서 자기 것만 보여요 (친구들 것은 선생님만)
   const nq = ST.ok + ST.wrong;
   shardBox += `<div class=raidMyRec><div class=acc><span>내 정답률</span><b>${nq ? Math.round((ST.ok / nq) * 100) + '%' : '–'}</b></div><div><span>맞힌 문제</span><b>${ST.ok}<i>/${nq}</i></b></div><div><span>내 데미지</span><b>${fmtNum(ST.dmg)}</b></div><div><span>최대 연속</span><b>${ST.maxCombo}</b></div></div>`;
  }

  const tableHtml = `<div class=raidResTable>
   <div class=raidPanelTitle><span>📊 데미지 기여도 순위</span><small style="color:#7c6236;font-weight:700">총 ${fmtNum(result && result.totalDmg)} 데미지</small></div>
   <div class=raidRankList${cols > 1 ? ` style="--rows:${Math.ceil(rankRows.length / cols)}"` : ''}>${rankRows.length ? rankRows.map((r, i) => `<div class="raidRankRow r${i + 1}"><span class=raidRankNum>${i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1)}</span><span class=raidRankMon>${monSpriteHtml(r.pid || 25, 'front')}</span><div class=raidRankInfo><div class=raidRankName>${R_esc(r.name)}</div><div class=raidRankSub>${r.ok || 0}정답</div></div><span class=raidRankDmg>${fmtNum(r.dmg)}</span></div>`).join('') : '<div style="text-align:center;color:#7c6236;padding:10px">참여 기록이 없습니다</div>'}</div>
  </div>`;

  // 등수가 안 보이는 친구도 빠지지 않게, 칠판에는 모두의 이름을 가나다순으로 함께 적어요 (누가 몇 등인지는 안 나와요)
  const allHtml = all.length > rankRows.length ? `<div class=raidResAll><b>🤝 함께 싸운 친구 ${all.length}명</b>${all.map(s => String(s.name || '학생')).sort((a, b) => a.localeCompare(b, 'ko')).map(n => `<span>${R_esc(n)}</span>`).join('')}</div>` : '';

  ov.innerHTML = `<div class="raidResultWrap${isHost ? ' host' : ''}${cols > 1 ? ' multi' : ''}">
   <div class="raidResHero${vic ? '' : ' lose'}">
    <div class=raidResSub>${R_esc((result && result.bossName) || '학급 보스')} · 걸린 시간 ${fmtTook(result && result.elapsedSec)}</div>
    <h1>${vic ? '🏆 학급 레이드 승리!!' : '⏱️ 학급 레이드 종료'}</h1>
    <p>${vic ? '반 친구들의 협동으로 거대 보스를 물리쳤습니다!' : '제한 시간 안에 쓰러뜨리지 못했지만 멋진 도전이었어요!'}</p>
   </div>
   ${shardBox}
   ${awardsHtml}
   ${tableHtml}
   ${allHtml}
  </div>
  <div class=raidResFoot><button type=button class="btn gold big" id=raidResCloseBtn>확인 · 돌아가기</button>${isHost ? '<button type=button class="btn ghost sm" id=raidResTchBtn>🔒 선생님만 보기</button>' : ''}</div>`;
  const tb = ov.querySelector('#raidResTchBtn');
  if (tb) tb.onclick = async () => {
   try { sfx('tap'); } catch (e) {}
   if (await confirmBox('모든 학생의 등수와 정답률이 보여요.<br>학생들이 화면을 보지 않을 때 열어 주세요.', '열기', '닫기')) openTeacherTable();
  };
  ov.querySelector('#raidResCloseBtn').onclick = () => {
   try { sfx('tap'); } catch (e) {}
   if (isHost) hostStop(true);
   else studentLeave(true);
  };
 }

 // 선생님만 보는 기록: 모든 학생의 등수와 정답률
 function openTeacherTable() {
  if (!H.result) return;
  M(`<h2>🔒 선생님만 보는 기록</h2>
   <div class=raidTchBox><table class=raidTch>
    <thead><tr><th>등수</th><th>이름</th><th>정답률</th><th>정답</th><th>오답</th><th>데미지</th><th>최대 연속</th><th>방어 성공</th></tr></thead>
    <tbody>${rankAll().map((s, i) => {
     const n = (s.ok || 0) + (s.wrong || 0), d = (s.defOk || 0) + (s.defFail || 0);
     return `<tr><td>${i + 1}</td><td class=nm>${R_esc(s.name)}</td><td><b class="${!n ? '' : s.acc >= 85 ? 'g' : s.acc >= 65 ? 'y' : 'r'}">${n ? s.acc + '%' : '–'}</b></td><td>${s.ok || 0}</td><td>${s.wrong || 0}</td><td>${fmtNum(s.dmg)}</td><td>${s.maxCombo || 0}</td><td>${d ? `${s.defOk || 0}/${d}` : '–'}</td></tr>`;
    }).join('')}</tbody>
   </table></div>
   <div class=mbtns><button class="btn ghost" data-a=x>닫기</button></div>`, { x: () => closeM(), _close: () => closeM() }, { wide: true });
 }

 function studentLeave(silent, syncNow) {
  const fighting = ST.active && !ST.finished;
  if (fighting) { // 하던 기록을 들고 있다가, 다시 들어오면 이어서 해요
   ST.saved = { raidId: ST.raidId, ok: ST.ok, wrong: ST.wrong, dmg: ST.dmg, maxCombo: ST.maxCombo, defOk: ST.defOk, defFail: ST.defFail, lastPatId: ST.patActive ? '' : ST.lastPatId, shieldPatId: ST.shieldPatId };
  }
  clearInviteUi();
  stopRaidTts();
  clearInterval(ST.timerIv); ST.timerIv = 0;
  clearTimeout(ST.cdTimer); ST.cdTimer = 0;
  clearInterval(ST.stunTimer); ST.stunTimer = 0;
  clearTimeout(ST.patAtkTimer); ST.patAtkTimer = 0;
  clearStudentShieldDome();
  document.querySelectorAll('.raidBossAtkBanner').forEach(el => el.remove());
  const s1 = document.getElementById('raidSpecOv'); if (s1) s1.remove();
  const s2 = document.getElementById('raidStunOv'); if (s2) s2.remove();
  if (ST.active) abortRaidBlankGate();
  clearRaidCanvasFx();
  const net = ST.net; ST.net = null;
  let updP = null;
  if (net && net.D && net.rtdb && ST.myUid) {
   try { updP = net.D.update(net.D.ref(net.rtdb, net.raidPath + '/members/' + ST.myUid), { online: false, lastAt: Date.now() }); } catch (e) {}
  }
  closeRtdbNet(net, false, updP, syncNow);
  if (ST.active && !ST.finished && ST.mode === 'peer') {
   ST.outbox = [];
   raidSend({ t: 'raid_leave', raidId: ST.raidId, uid: ST.myUid }); // 선생님 화면이 나간 친구를 기다리지 않게
  }
  const was = ST.active;
  ST.active = false; ST.finished = false; ST.patActive = false; ST.stunUntil = 0; ST.busy = false;
  ST.shieldPatId = ''; ST.lastAtkPatId = ''; ST.stunQ = null; ST.curQ = null; ST.lastKoReview = null; ST.abortFallbackGate = null;
  if (was && !H.active) {
   const ov = document.getElementById('raidOverlay');
   if (ov) ov.remove();
   try { if (window.PADX) PADX.closeAll(); } catch (e) {}
   document.body.classList.remove('raidOn', 'raidRes');
   try { startBgm(); } catch (e) {}
   if (!silent) toast('레이드에서 나왔어요');
   if (!silent && fighting) {
    ST.pendingInvite = Object.assign({}, ST.meta, { skew: ST.skewOn ? ST.skew : null });
    showStudentInviteBar(ST.pendingInvite, true);
   }
  }
 }

  // ----- PeerJS 메시지 수신 라우터 -----
 // 복습 방에 (다시) 들어온 학생에게 지금 상태를 알려 줘요: 싸우는 중이면 초대, 이미 끝났으면 결과
 function greetPeer(conn, uid) {
  if (!H.active || !conn || !conn.open) return;
  if (H.result) conn.send({ t: 'raid_end', raidId: H.raidId, result: H.result });
  else if (!H.ending) {
   const raid = getInvitePayload(), m = uid && H.members[uid];
   if (m) raid.me = { ok: m.ok, wrong: m.wrong, dmg: m.dmg, maxCombo: m.maxCombo, defOk: m.defOk, defFail: m.defFail }; // 새로고침한 친구도 하던 기록부터
   conn.send({ t: 'raid_open', raid });
  }
 }

 function onHostPeerMsg(uid, d, st, conn) {
  if (!H.active || !d || d.raidId !== H.raidId) return;
  if (typeof d.t === 'number') d = Object.assign({}, d, { ty: d.t, t: 'raid_atk' }); // 예전 판 학생의 공격 쪽지
  if (H.result) { // 끝난 줄 모르고 있는 학생
   if (d.t !== 'raid_leave' && Date.now() - (H.endSentAt[uid] || 0) > 3000) { H.endSentAt[uid] = Date.now(); greetPeer(conn); }
   return;
  }
  if (d.t === 'raid_leave') {
   if (H.members[uid]) H.members[uid].online = false;
   return;
  }
  H.peerUids[uid] = 1;
  if (H.members[uid]) H.members[uid].online = true;
  if (d.t === 'raid_join') {
   if (!H.members[uid]) {
    H.members[uid] = {
     uid, name: (st && st.name) || d.name || '학생', pid: Number(d.pid) || 25,
     dmg: 0, ok: 0, wrong: 0, maxCombo: 0, defOk: 0, defFail: 0, online: true
    };
   } else {
    H.members[uid].online = true;
    if (d.pid) H.members[uid].pid = Number(d.pid);
   }
   updateHostUi();
   beginCountdown();
   try {
    if (conn && conn.open) {
     conn.send({ t: 'raid_sync', raidId: H.raidId, hp: H.meta.hp, maxHp: H.meta.maxHp, startAt: H.meta.startAt, endAt: H.meta.endAt, now: Date.now(), top5: computeTop5() });
     if (H.curPat && !H.curPat.attackFired) conn.send({ t: 'raid_pattern', raidId: H.raidId, pattern: H.curPat.payload }); // 방어 문제가 나와 있으면 함께 풀 수 있게
    }
   } catch (e) {}
  } else if (d.t === 'raid_atk') {
   handleHostAttack(Object.assign({}, d, { uid, name: (st && st.name) || d.name }));
  } else if (d.t === 'raid_def') {
   const m = H.members[uid];
   if (m) {
    if (d.ok) m.defOk = (m.defOk || 0) + 1;
    else m.defFail = (m.defFail || 0) + 1;
   }
   recordHostPatternAnswer(uid, d.patId || (H.curPat && H.curPat.id), !!d.ok);
  } else if (d.t === 'raid_wrong') {
   const m = H.members[uid];
   if (m) m.wrong = (m.wrong || 0) + 1;
  }
 }

 function onStudentPeerMsg(d) {
  if (!d) return;
  if (d.t === 'raid_open' && d.raid) {
   d.raid.skew = Number(d.raid.now) ? Number(d.raid.now) - Date.now() : null;
   showStudentInvite(d.raid);
  } else if (d.t === 'raid_sync') {
   if (ST.active && !ST.finished && d.raidId === ST.raidId && ST.meta) {
    syncStuClock(d.now);
    ST.aliveAt = Date.now();
    applyRaidSync(ST.meta, d);
    updateStudentHud();
   } else if (ST.pendingInvite && ST.pendingInvite.raidId === d.raidId) {
    const p = ST.pendingInvite, v = Number(d.now) - Date.now();
    applyRaidSync(p, d);
    if (Number(d.now) && (p.skew == null || v > p.skew)) p.skew = v;
   }
  } else if (d.t === 'raid_pattern' && d.pattern) {
   if (ST.active && !ST.finished && d.raidId === ST.raidId) openSpecialPattern(d.pattern);
  } else if (d.t === 'raid_pattern_atk' && d.pattern) {
   if (ST.active && !ST.finished && d.raidId === ST.raidId) onStudentBossAttack(d.pattern);
  } else if (d.t === 'raid_end' && d.result) {
   clearInviteUi();
   if (ST.active && !ST.finished && d.raidId === ST.raidId) onStudentRaidEnd(d.result);
  }
 }

 window.addEventListener('pagehide', () => {
  try { if (H.active) hostStop(true, true); } catch (e) {}
  try { if (ST.active) studentLeave(true, true); } catch (e) {}
 });

 window.CLASS_RAID = {
  BOSSES: RAID_BOSSES,
  calcMaxHp: calcRaidMaxHp,
  openSetup: openSetupModal,
  startHost: startHostRaid,
  hostStop,
  triggerPattern: triggerBossPattern,
  firePatternAttack: fireBossPatternAttack,
  finishHost: finishHostRaid,
  showInvite: showStudentInvite,
  startStudent: startStudentRaid,
  studentLeave,
  pending: () => !!document.getElementById('raidInviteBar'),
  enterPending: () => { const b = document.getElementById('raidBarGo'); if (b) b.click(); },
  onHostPeerMsg,
  onStudentPeerMsg,
  getInvitePayload,
  greetPeer,
  isHostActive: () => !!H.active,
  isStudentActive: () => !!ST.active,
  isActive: () => !!(H.active || ST.active),
  _state: () => ({ H, ST })
 };
})();
