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
  patActive: false,
  patSeq: 0,
  lastPatAt: 0,
  curPat: null,
  lastHitUid: '',
  lastHitName: '',
  lastSndAt: 0,
  lastHitAnimAt: 0,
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
  busy: false,
  qSeq: 0,
  curQ: null,
  lastKoReview: null, // session-only, never sent or saved
  patTtsTimer: 0,
  needNextAfterPat: false,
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

 function hashSeed(str) {
  let h = 2166136261;
  const s = String(str || 'stu');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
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
     if ((H.net && H.net.rtdb === rtdb) || (ST.net && ST.net.rtdb === rtdb)) return;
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
  if (ov && (H.active || ST.active)) applyRaidBattleBg(ov);
  if (ov && H.active) { clearTimeout(H.rsT); H.rsT = setTimeout(() => { if (H.active) layoutHostBoard(); }, 120); }
 });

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
   t: Number(atk.t) || 0,
   c: atk.c || '#ffd23f',
   c2: atk.c2 || '#ff7a2e'
  };
  if (pid === 1017 && k.fx === 'petalstorm' && typeof OGE_COL !== 'undefined') {
   const oc = OGE_COL[sf] || OGE_COL[0];
   if (oc) { k.c = oc[0]; k.c2 = oc[1]; }
  }
  if (atk.skName) k.n = String(atk.skName);
  if (!k.sig && atk.sig && atk.fx) k.sig = 1;
  return k;
 }

 function playRaidSkillFx(opts) {
  const { pid, sf, fromEl, toEl, x0, y0, x1, y1, crit, mode, onImpact, heavyDowngrade } = opts || {};
  const isHostSide = (mode === 'host' || mode === 'boss');
  const isStuSide = (mode === 'student' || mode === 'incoming');
  const isTargetImpactMode = (mode === 'host' || mode === 'boss' || mode === 'incoming');
  const canPlay = () => isHostSide ? (H.active && (!H.result || H.finale)) : isStuSide ? (ST.active && !ST.finished) : true;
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
  const pw = (opts && opts.pw) || (crit ? 1.25 : 0.98);
  const cb = opts && opts.cb != null ? !!opts.cb : !!crit;
  const lite = (typeof skLite === 'function' && skLite()) || !!heavyDowngrade;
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
   if (now - (H.lastSndAt || 0) > 120) {
    H.lastSndAt = now;
    try { window.SKSND && SKSND.cast(sk.t || 0, pw, cb, false, 0, x0); } catch (e) {}
   }
  }

  // 1) 고유 스킬 이펙트 (SIGFX)
  if (sk.sig && typeof SIGFX !== 'undefined' && typeof SIGFX[sk.fx] === 'function') {
   let capTid = 0;
   if (isTargetImpactMode) capTid = setTimeout(fireImpactOnce, (mode === 'incoming' || mode === 'boss') ? 1650 : 520);
   try {
    const p = SIGFX[sk.fx]({
     x0, y0, x1, y1,
     R: isHostSide ? 54 : mode === 'incoming' ? 48 : 38,
     pw, cb, epic: false,
     k: sk, toEl, fromEl, sf: sf || 0,
     mini: true, nocharge: mode === 'host' || mode === 'student',
     rs: (opts && opts.rs) || (isHostSide ? 0.72 : 0.76)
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

 /* 보스 필살기의 속성과 이름. 장면은 modules/ultfx.js의 속성별 18가지를 써요 */
 function bossUlt(b) {
  const sk = resolveRaidSkill({ pid: b.baseId }), U = window.ULTFX || {};
  const t = b.baseId === 890 ? 14 : (Number(sk.t) || 0);
  return { t, n: (b.cat === 'gmax' && U.GNAME && U.GNAME[b.baseId]) || (U.BNAME && U.BNAME[t]) || sk.n || '보스 필살기' };
 }
 const bossShort = b => String((b && b.name) || '보스').replace(/^거다이맥스 /, '').replace(/ \(.*\)$/, '');
 const jo = (w, p) => { try { return typeof josa === 'function' ? josa(w, p) : w; } catch (e) { return w; } };
 const rsnd = (n, o) => { try { SND.go(n, o || { pr: 1, vary: 0 }); } catch (e) {} };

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
   plTouched: false,
   diff: savedPref.diff || 'normal',
   customHp: 0,
   adv: false,
   rtdbUrl: getSavedRtdbUrl()
  };

  const renderModal = () => {
   const list = RAID_BOSSES.filter(b => b.cat === st.cat);
   if (!list.some(b => b.id === st.bossId)) st.bossId = list[0].id;
   const curBoss = bossById(st.bossId), ult = bossUlt(curBoss);
   const autoHp = calcRaidMaxHp(st.players, st.durMin, st.diff);
   const useHp = st.customHp > 0 ? st.customHp : autoHp;
   const rtdbReady = /^https:\/\/[^\s]+$/i.test(st.rtdbUrl);
   const oldSc = document.querySelector('#mbox .rsScroll'), keepY = oldSc ? oldSc.scrollTop : 0;

   const html = `<h2 style="margin:0 0 6px">👹 학급 보스 레이드</h2>
    <p class=mut style="text-align:center;font-size:12.5px;margin:0 0 8px">문제 범위: <b>${R_esc((window.REV && REV.cfgSummary) ? REV.cfgSummary(getCfgForRev()) : '현재 복습 범위')}</b> · 이기면 5문제 이상 맞힌 친구 모두 전설 조각 1개!</p>
    <div class=rsScroll style="max-height:72vh;overflow-y:auto;padding:2px">
     <div class=raidSetSec>
      <div class=raidSetLbl><span>① 보스</span>
       <div class=tcSeg>
        <button type=button class="btn sm ${st.cat === 'gmax' ? 'purple sel' : 'ghost'}" data-rcat=gmax>🌋 거다이맥스</button>
        <button type=button class="btn sm ${st.cat === 'leg' ? 'purple sel' : 'ghost'}" data-rcat=leg>⭐ 전설·특수</button>
       </div>
      </div>
      <div class=raidSetBossGrid>
       ${list.map(b => `<button type=button class="raidBossOpt${b.id === st.bossId ? ' on' : ''}" data-rboss="${b.id}">${monSpriteHtml(b.id, 'front')}<b>${R_esc(bossShort(b))}</b></button>`).join('')}
      </div>
     </div>
     <div class=raidSetSec>
      <div class=raidSetLbl><span>② 시간</span></div>
      <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
       ${[3, 5, 7, 10].map(m => `<button type=button class="btn sm ${st.durMin === m ? 'blue sel' : 'ghost'}" data-rdur="${m}">${m}분</button>`).join('')}
       <input type=number class=inp id=rdDurIn min=1 max=30 value="${st.durMin}" style="width:68px;padding:5px 8px;font-size:14px;text-align:center"> <small class=mut>분</small>
      </div>
     </div>
     <div class=raidSetSec>
      <div class=raidSetLbl><span>③ 보스 필살기 · ${R_esc(ult.n)}</span><span class=mut style="font-size:11.5px">모두에게 방어 문제가 나가요 · 틀리면 10초 어질어질</span></div>
      <div style="display:flex;gap:5px;flex-wrap:wrap">
       <button type=button class="btn sm ${st.patSec === 60 ? 'red sel' : 'ghost'}" data-rpat="60">⚡ 1분마다</button>
       <button type=button class="btn sm ${st.patSec === 120 ? 'red sel' : 'ghost'}" data-rpat="120">⚡ 2분마다</button>
       <button type=button class="btn sm ${st.patSec === 0 ? 'blue sel' : 'ghost'}" data-rpat="0">안 써요</button>
      </div>
     </div>
     <div class=raidSetSec>
      <div class=raidSetLbl><span>④ 난이도와 인원</span><span class=mut style="font-size:11.5px">${stuCount ? '지금 복습 방에 ' + stuCount + '명 있어요' : '들어온 인원에 맞춰 체력이 정해져요'}</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
       ${[['easy', '쉬움'], ['normal', '보통'], ['hard', '도전']].map(([k, n]) => `<button type=button class="btn sm ${st.diff === k ? 'green sel' : 'ghost'}" data-rdiff="${k}">${n}</button>`).join('')}
       <input type=number class=inp id=rdPlIn min=1 max=100 value="${st.players}" style="width:72px;padding:5px 8px;font-size:14px;text-align:center"> <span style="font-size:13px">명</span>
      </div>
      <div class=raidHpPreview>
       <span><b>${R_esc(curBoss.name)}</b></span>
       <span>체력 <b>${fmtNum(useHp)}</b> <small>(${st.players}명 · ${st.durMin}분${st.plTouched ? '' : ' · 시작할 때 들어온 인원으로 다시 맞춰요'})</small></span>
      </div>
     </div>
     <details class=raidSetAdv${st.adv ? ' open' : ''}>
      <summary>고급 설정 · 연결 방식</summary>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px">
       <input class=inp id=rdUrlIn placeholder="Firebase RTDB 주소 (비워 둬도 돼요)" value="${R_esc(st.rtdbUrl)}" style="flex:1;min-width:190px;font-size:12px;padding:6px 8px">
       <button type=button class="btn ghost sm" id=rdUrlSave>저장</button>
      </div>
      <div class=mut style="font-size:11.5px;margin-top:4px;line-height:1.45">${rtdbReady ? '지금은 서버(Firebase)로 이어져요.' : '지금은 복습 방 연결을 그대로 써요.'} 주소를 비우면 복습 방 연결로 바로 시작돼요.</div>
     </details>
    </div>
    <div class=mbtns>
     <button type=button class="btn purple big" id=rdSummonBtn>👹 보스 부르기!</button>
     <button type=button class="btn ghost" data-a=x>닫기</button>
    </div>`;

   M(html, { x: () => closeM(), _close: () => closeM() }, { wide: true });
   const bx = document.getElementById('mbox');
   if (!bx) return;
   const sc = bx.querySelector('.rsScroll');
   if (sc) sc.scrollTop = keepY;
   bx.querySelectorAll('[data-rcat]').forEach(b => b.onclick = () => { st.cat = b.dataset.rcat; renderModal(); });
   bx.querySelectorAll('[data-rboss]').forEach(b => b.onclick = () => { st.bossId = Number(b.dataset.rboss); renderModal(); });
   bx.querySelectorAll('[data-rdur]').forEach(b => b.onclick = () => { st.durMin = Number(b.dataset.rdur); st.customHp = 0; renderModal(); });
   bx.querySelectorAll('[data-rpat]').forEach(b => b.onclick = () => { st.patSec = Number(b.dataset.rpat); renderModal(); });
   bx.querySelectorAll('[data-rdiff]').forEach(b => b.onclick = () => { st.diff = b.dataset.rdiff; st.customHp = 0; renderModal(); });
   const di = bx.querySelector('#rdDurIn');
   if (di) di.onchange = () => { st.durMin = Math.max(1, Math.min(30, Number(di.value) || 5)); renderModal(); };
   const pi = bx.querySelector('#rdPlIn');
   if (pi) pi.onchange = () => { st.players = Math.max(1, Math.min(100, Number(pi.value) || 1)); st.plTouched = true; renderModal(); };
   const ad = bx.querySelector('.raidSetAdv');
   if (ad) ad.ontoggle = () => { st.adv = ad.open; };
   const us = bx.querySelector('#rdUrlSave');
   if (us) us.onclick = () => {
    const val = (bx.querySelector('#rdUrlIn').value || '').trim().replace(/\/+$/, '');
    st.rtdbUrl = val;
    try { localStorage.setItem(RAID_URL_KEY, val); } catch (e) {}
    toast(val ? '서버 주소를 저장했어요' : '서버 주소를 비웠어요. 복습 방 연결로 시작해요');
    renderModal();
   };
   const sm = bx.querySelector('#rdSummonBtn');
   if (sm) sm.onclick = async () => {
    const uIn = (bx.querySelector('#rdUrlIn').value || '').trim().replace(/\/+$/, '');
    st.rtdbUrl = uIn;
    if (uIn) { try { localStorage.setItem(RAID_URL_KEY, uIn); } catch (e) {} }
    try { localStorage.setItem(RAID_CFG_KEY, JSON.stringify({ cat: st.cat, bossId: st.bossId, durMin: st.durMin, patSec: st.patSec, players: st.players, diff: st.diff })); } catch (e) {}
    const opt = { bossId: st.bossId, durMin: st.durMin, patSec: st.patSec, players: st.players, diff: st.diff, maxHp: calcRaidMaxHp(st.players, st.durMin, st.diff), rtdbUrl: st.rtdbUrl, wait: true, autoPl: !st.plTouched };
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
  const wait = !!opt.wait; // 준비 단계: 친구들이 모이면 선생님이 [전투 시작!]을 눌러요
  const cfgSum = (window.REV && REV.cfgSummary) ? REV.cfgSummary(getCfgForRev()) : '복습 문제';
  const hostRoom = (window.REV && REV.t && REV.t.room) || '';
  const rtdbUrl = (opt && opt.rtdbUrl !== undefined) ? String(opt.rtdbUrl || '').trim().replace(/\/+$/, '') : getSavedRtdbUrl();

  const meta = {
   raidId,
   status: wait ? 'wait' : 'active',
   bossId: boss.id,
   baseId: boss.baseId,
   bossName: boss.name,
   bossTag: boss.tag,
   bossC: boss.c,
   bossC2: boss.c2,
   bossBg: boss.bg,
   maxHp,
   hp: maxHp,
   startAt: now,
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
   lastBatchAt: 0, batchTimer: 0, tickTimer: 0,
   patActive: false, patSeq: 0, lastPatAt: now, curPat: null,
   lastHitUid: '', lastHitName: '', lastSndAt: 0, lastHitAnimAt: 0,
   cleanupTimer: 0, result: null, net: null,
   cells: {}, spots: null, geo: null, crewN: 0, popAt: 0, fullAt: 0, uiT: 0, msgT: 0, chg: null,
   phase: 0, early: 0, lastAtk: null, finale: false, counting: false, introUntil: 0, autoPl: wait && !!opt.autoPl
  });

  // RTDB 연결 시도 (URL 있고 성공 시 rtdb, 아니면 PeerJS 폴백)
  const sdk = rtdbUrl ? await acquireRtdb(rtdbUrl) : null;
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
   endAt: H.meta.endAt,
   patSec: H.meta.patSec,
   status: H.meta.status,
   cfgSummary: H.meta.cfgSummary
  };
 }

 function renderHostScreen() {
  let ov = document.getElementById('raidOverlay');
  if (!ov) { ov = document.createElement('div'); ov.id = 'raidOverlay'; document.body.appendChild(ov); }
  document.body.classList.remove('raidRes');
  document.body.classList.add('raidOn', 'raidHostOn');
  try { startBgm(); } catch (e) {} // 보스전 곡
  applyRaidBattleBg(ov);
  const b = H.boss, m = H.meta, wait = m.status === 'wait';
  H.cells = {}; H.spots = null; H.crewN = 0; H.popAt = 0;
  ov.innerHTML = `<div class="raidHost rb${b.cat === 'gmax' ? ' gm' : ''}${wait ? ' wait' : ''}">
   <div class=raidArena id=raidArena>
    <i class=rbShadow id=raidBossShadow></i>
    <div class=raidBossWrap id=raidBossWrap><div class=sp>${monSpriteHtml(b.id, 'anim', 'raidBossImg')}</div></div>
    <div class=raidCrew id=raidCrew></div>
    <div class=raidDmgLayer id=raidDmgLayer></div>
   </div>
   <div class=raidHostTop>
    <div class=raidHostBossMeta>
     <div class=raidHostBossRow>
      <span class="raidPill gold">${R_esc(b.tag)}</span>
      <span class=raidHostBossName>${R_esc(bossShort(b))}</span>
      <span class=raidPill>${R_esc(m.cfgSummary || '')}</span>
     </div>
     <div class=raidHpBar>
      <div class=raidHpLag id=raidHostHpLag style="width:100%"></div>
      <div class=raidHpFill id=raidHostHpFill style="width:100%"></div>
      <i class=rbMk style="left:50%"></i><i class=rbMk style="left:25%"></i>
      <div class=raidHpTxt id=raidHostHpTxt>${fmtNum(m.hp)} / ${fmtNum(m.maxHp)} (100%)</div>
     </div>
    </div>
    <div class=raidHostRightTop>
     <span class=raidPill id=raidHostMemCnt>👥 0명</span>
     <div class=raidTimer id=raidHostTimer>${fmtMMSS(m.endAt - m.startAt)}</div>
     <button type=button class="btn red sm" id=raidHostPatBtn title="보스 필살기를 지금 써요"${wait ? ' disabled' : ''}>⚡ 필살기</button>
     <button type=button class="btn ghost sm" id=raidHostFsBtn title="전체 화면">⛶</button>
     <button type=button class="btn ghost sm" id=raidHostEndBtn>⏹ 종료</button>
    </div>
   </div>
   <div class="raidCardPanel raidWarnBanner" id=raidWarnBanner></div>
   <div class="raidCardPanel rbTop" id=raidTopPanel>
    <div class=raidPanelTitle><span>🏆 TOP 5</span><small id=raidTotDmg class=raidPanelSub></small></div>
    <div class=raidRankList id=raidRankList><div class=raidEmptyMsg>첫 공격을 기다려요…</div></div>
   </div>
   ${wait ? `<div class="raidCardPanel rbReady" id=raidReady>
    <div class=rbReadyT>친구들이 모이고 있어요</div>
    <div class=rbReadyN><b id=raidReadyN>0</b>명</div>
    ${m.hostRoom ? `<div class=rbReadyR>복습 모드 번호 <b>${R_esc(m.hostRoom)}</b></div>` : ''}
    <button type=button class="btn gold big" id=raidGoBtn>전투 시작!</button>
    <small>시작한 뒤에도 들어올 수 있어요</small>
   </div>` : ''}
   <div class=rbMsg id=raidMsg></div>
  </div>`;

  ov.querySelector('#raidHostPatBtn').onclick = () => { try { sfx('tap'); } catch (e) {} triggerBossPattern(); };
  ov.querySelector('#raidHostFsBtn').onclick = () => { try { if (typeof goFull === 'function') goFull(); } catch (e) {} };
  ov.querySelector('#raidHostEndBtn').onclick = async () => {
   try { sfx('tap'); } catch (e) {}
   const ok = typeof confirmBox === 'function' ? await confirmBox('지금 학급 보스 레이드를 종료할까요?', '종료하기', '계속하기') : true;
   if (ok && H.active) finishHostRaid('manual');
  };
  const go = ov.querySelector('#raidGoBtn');
  if (go) go.onclick = () => { try { sfx('tap'); } catch (e) {} beginHostBattle(); };
  layoutHostBoard();
  updateHostUi(true);
  hostEntrance();
 }

 /* 보스를 위 발판에, 우리 반 포켓몬을 아래쪽에 세워요. 화면 크기가 바뀌면 다시 불러요 */
 function layoutHostBoard() {
  const ov = document.getElementById('raidOverlay'), bw = document.getElementById('raidBossWrap'), F = window.RAIDFX;
  if (!ov || !bw || !F) return;
  const g = F.pads(ov);
  H.geo = g;
  // 글자 크기를 먼저 정해야 위쪽 막대 높이를 바르게 잴 수 있어요
  ov.style.setProperty('--rbu', Math.max(0.72, Math.min(1.7, Math.max(Math.min(g.W / 1280, g.H / 720), Math.min(g.W / 760, g.H / 1000)))).toFixed(3));
  const bar = ov.querySelector('.raidHostTop'), barB = bar ? bar.offsetHeight : 70, by = Math.round(g.up + g.H * 0.035);
  ov.style.setProperty('--rbBar', barB + 'px');
  document.body.style.setProperty('--rbBar', barB + 'px');
  F.stand(bw, { cx: Math.round(g.x), by, mw: Math.min(g.rx * 1.45, g.W * 0.5), mh: Math.min(by - barB - g.H * 0.012, g.H * 0.5), sh: document.getElementById('raidBossShadow'), ok() { if (H.boss && H.boss.cat === 'gmax') F.ring(bw, H.boss.baseId === 890); } });
  const mg = document.getElementById('raidMsg');
  if (mg) mg.style.top = Math.round(by + g.H * 0.052) + 'px';
  H.spots = null;
  layoutCrew();
 }

 /* 보스 등장 */
 function hostEntrance() {
  const bw = document.getElementById('raidBossWrap'), F = window.RAIDFX, id = H.raidId;
  if (!bw || !F) return;
  const im = bw.querySelector('img'), sp = bw.querySelector('.sp'), sh = document.getElementById('raidBossShadow');
  const cut = F.off();
  if (!cut) { sp.style.visibility = 'hidden'; if (sh) sh.style.visibility = 'hidden'; }
  H.introUntil = performance.now() + (cut ? 0 : 3600);
  const ready = !im || im.complete ? Promise.resolve() : new Promise(r => { im.addEventListener('load', r, { once: true }); setTimeout(r, 1500); });
  ready.then(() => new Promise(r => setTimeout(r, 120))).then(() => {
   if (!H.active || H.raidId !== id || !bw.isConnected) return;
   sp.style.visibility = ''; if (sh) sh.style.visibility = '';
   H.introUntil = performance.now() + (cut ? 0 : 2000);
   F.enter(bw, { field: document.getElementById('raidArena'), sh, big: H.boss.cat === 'gmax', onRoar() { hostMsg(`앗! ${jo(bossShort(H.boss), '이가')} 나타났다!`, 2300); } });
   if (cut) hostMsg(`앗! ${jo(bossShort(H.boss), '이가')} 나타났다!`, 2300);
  });
 }

 function hostMsg(txt, ms, cls) {
  const el = document.getElementById('raidMsg');
  if (!el) return;
  clearTimeout(H.msgT);
  el.className = 'rbMsg on' + (cls ? ' ' + cls : '');
  el.textContent = txt;
  H.msgT = setTimeout(() => { el.classList.remove('on'); }, ms || 2000);
 }

 /* 준비가 끝나면 3 · 2 · 1 → 시작. 시간은 이때부터 흘러요 */
 function beginHostBattle() {
  if (!H.active || !H.meta || H.result || H.meta.status !== 'wait' || H.counting) return;
  H.counting = true;
  const m = H.meta, ov = document.getElementById('raidOverlay'), id = H.raidId;
  const durMs = Math.max(60000, Math.round((m.durMin || 5) * 60000)), n = getActiveHostMemberUids().length;
  if (H.autoPl && n > 0) { m.expPlayers = n; m.maxHp = calcRaidMaxHp(n, m.durMin, m.diff); m.hp = Math.max(1, m.maxHp - (H.early || 0)); }
  const CD = 3000;
  m.startAt = Date.now() + CD; m.endAt = m.startAt + durMs; m.updatedAt = Date.now(); m.status = 'active';
  if (H.mode === 'rtdb' && H.net) {
   try { H.net.D.update(H.net.D.ref(H.net.rtdb, H.net.raidPath + '/meta'), { status: 'active', startAt: m.startAt, endAt: m.endAt, maxHp: m.maxHp, hp: m.hp, updatedAt: m.updatedAt }); } catch (e) {}
  }
  try { if (window.REV && typeof REV.sendToAll === 'function') REV.sendToAll({ t: 'raid_go', raidId: H.raidId, startAt: m.startAt, endAt: m.endAt, hp: m.hp, maxHp: m.maxHp, cd: CD }); } catch (e) {}
  const rd = document.getElementById('raidReady');
  if (rd) { rd.classList.add('out'); setTimeout(() => rd.remove(), 320); }
  const cd = document.createElement('div');
  cd.className = 'rbCount';
  if (ov) ov.appendChild(cd);
  const step = k => {
   if (!H.active || H.raidId !== id || H.result) { cd.remove(); return; }
   if (k > 0) {
    cd.innerHTML = `<b>${k}</b>`; rsnd('mar60', { pr: 1, vary: 0 });
    setTimeout(() => step(k - 1), CD / 3);
    return;
   }
   cd.innerHTML = '<b class=go>시작!</b>'; rsnd('mar84'); rsnd('v_roar', { pr: 1, rate: 0.9, vary: 0 });
   H.counting = false;
   H.lastPatAt = Date.now();
   const h = ov && ov.querySelector('.raidHost');
   if (h) h.classList.remove('wait');
   const pb = document.getElementById('raidHostPatBtn');
   if (pb) pb.disabled = false;
   layoutCrew();
   updateHostUi(true);
   scheduleHostBatch(true);
   setTimeout(() => cd.remove(), 700);
  };
  layoutCrew();
  updateHostUi(true);
  step(3);
 }

 // ----- 우리 반 포켓몬 -----
 /* 많은 포켓몬이 함께 서니까, 움직이는 그림 대신 가벼운 뒷모습 도트를 써요 */
 function crewSprite(pid) {
  const n = Number(pid) || 25;
  let u = '';
  try { if (S.meta.settings.imgs && n < 10000) u = SPR_BASE + 'back/' + n + '.png'; } catch (e) {}
  return u ? `<img class=rcImg src="${u}" data-id="${n}" data-k="crew" alt="" draggable="false" onerror="imgFail(this)">` : monSpriteHtml(n, 'back', 'rcImg');
 }

 function ensureCell(m) {
  const box = document.getElementById('raidCrew');
  if (!box || !m) return null;
  let c = H.cells[m.uid];
  if (!c) {
   c = document.createElement('div');
   c.className = 'rcCell hid';
   let ball = '';
   try { ball = typeof ballIcon === 'function' ? ballIcon('monster') : ''; } catch (e) {}
   c.innerHTML = `<div class=rcMon><div class=rcIn>${crewSprite(m.pid)}</div><i class=rcDome></i><i class=rcDz></i></div><b class=rcNm></b><span class=rcBall>${ball}</span>`;
   c.__pid = m.pid;
   H.cells[m.uid] = c;
   box.appendChild(c);
   const F = window.RAIDFX, now = performance.now(), at = Math.max(now, H.popAt || 0);
   H.popAt = at + 85;
   setTimeout(() => { c.classList.remove('hid'); if (F) F.popIn(c, { ball: 1, quiet: at - now > 400 }); }, at - now);
  } else if (c.__pid !== m.pid) {
   c.__pid = m.pid;
   c.querySelector('.rcIn').innerHTML = crewSprite(m.pid);
  }
  const nm = c.querySelector('.rcNm');
  if (nm.textContent !== m.name) nm.textContent = m.name;
  c.classList.toggle('away', m.online === false);
  return c;
 }

 function layoutCrew() {
  const box = document.getElementById('raidCrew'), F = window.RAIDFX, g = H.geo;
  if (!box || !F || !g || !H.meta) return;
  const list = Object.values(H.members), n = list.length;
  const N = Math.max(1, n, H.meta.status === 'wait' ? (H.meta.expPlayers | 0) : 0);
  if (!H.spots || H.crewN !== N || H.crewW !== (H.meta.status === 'wait')) {
   H.crewW = H.meta.status === 'wait';
   const by = parseFloat((document.getElementById('raidBossShadow') || { style: {} }).style.top) || g.up;
   H.spots = F.spots(N, { W: g.W, H: g.H, top: by + g.H * 0.015, bot: g.H * 0.988 - (g.W <= 620 && H.meta.status === 'wait' ? 150 : 0), pad: g.dn, tag: 21 * (parseFloat(getComputedStyle(document.getElementById('raidOverlay')).getPropertyValue('--rbu')) || 1) });
   H.crewN = N;
  }
  list.forEach((m, i) => {
   const c = ensureCell(m), s = H.spots[i];
   if (!c || !s) return;
   c.__row = s.row;
   const st = c.style;
   st.left = s.x.toFixed(1) + 'px'; st.top = s.y.toFixed(1) + 'px'; st.zIndex = s.z;
   st.setProperty('--s', s.s.toFixed(1) + 'px'); st.setProperty('--w', s.gap.toFixed(1) + 'px');
  });
 }

 function computeTop5() {
  return Object.values(H.members)
   .sort((a, b) => (b.dmg || 0) - (a.dmg || 0) || (b.ok || 0) - (a.ok || 0))
   .slice(0, 5)
   .map(s => ({ uid: s.uid, name: s.name, pid: s.pid || 25, dmg: s.dmg || 0, ok: s.ok || 0 }));
 }

 function updateHostUi(now) {
  if (!H.active || !H.meta || H.result) return;
  const pct = Math.max(0, Math.min(100, (H.meta.hp / H.meta.maxHp) * 100));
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
  if (txt) txt.textContent = `${fmtNum(H.meta.hp)} / ${fmtNum(H.meta.maxHp)} (${Math.ceil(pct)}%)`;
  if (bw) {
   bw.classList.toggle('rage50', pct <= 50 && pct > 25);
   bw.classList.toggle('rage25', pct <= 25);
  }
  const memN = Object.keys(H.members).length;
  const mc = document.getElementById('raidHostMemCnt');
  if (mc) mc.textContent = `👥 ${memN}명`;
  const rn = document.getElementById('raidReadyN');
  if (rn && rn.textContent !== String(memN)) rn.textContent = memN;
  // 순위와 포켓몬 자리는 한꺼번에 몰려도 조금씩만 다시 그려요
  if (now) { clearTimeout(H.uiT); H.uiT = 0; drawHostSide(); }
  else if (!H.uiT) H.uiT = setTimeout(() => { H.uiT = 0; drawHostSide(); }, 220);
 }

 function drawHostSide() {
  if (!H.active || !H.meta || H.result) return;
  layoutCrew();
  const memList = Object.values(H.members), top5 = computeTop5().filter(r => r.dmg > 0);
  const td = document.getElementById('raidTotDmg'), okN = memList.reduce((s, x) => s + (x.ok || 0), 0);
  if (td) td.innerHTML = okN ? `함께 맞힌 문제 <b>${fmtNum(okN)}</b>` : '';
  const rl = document.getElementById('raidRankList');
  if (!rl || !top5.length) return;
  const topDmg = Math.max(1, top5[0].dmg), key = top5.map(r => r.uid + ':' + r.pid + ':' + r.name).join('|');
  if (rl.__key !== key) {
   rl.__key = key;
   rl.innerHTML = top5.map((r, i) => `<div class="raidRankRow r${i + 1}">
     <div class=raidRankBar></div>
     <span class=raidRankNum>${i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : String(i + 1)}</span>
     <span class=raidRankMon>${monSpriteHtml(r.pid || 25, 'front')}</span>
     <div class=raidRankInfo><div class=raidRankName>${R_esc(r.name)}</div></div>
     <span class=raidRankDmg></span>
    </div>`).join('');
  }
  [...rl.children].forEach((el, i) => {
   const r = top5[i];
   el.querySelector('.raidRankBar').style.width = Math.round((r.dmg / topDmg) * 100) + '%';
   el.querySelector('.raidRankDmg').textContent = fmtNum(r.dmg);
  });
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
     REV.sendToAll({ t: 'raid_sync', raidId: H.raidId, hp: H.meta.hp, maxHp: H.meta.maxHp, endAt: H.meta.endAt, top5 });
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
  if (H.fxQueue.length >= 45) H.fxQueue.shift();
  H.fxQueue.push(atk);
  if (!H.fxDrainTimer) drainHostFx();
 }

 function drainHostFx() {
  if (!H.active || H.result || !H.fxQueue.length) { H.fxDrainTimer = 0; return; }
  const hold = (H.introUntil || 0) - performance.now(); // 보스가 등장하는 동안은 기다렸다가 공격해요
  if (hold > 0) { H.fxDrainTimer = setTimeout(drainHostFx, hold); return; }
  const atk = H.fxQueue.shift();
  playHostAttackAnim(atk);
  const gap = H.fxQueue.length > 8 ? 80 : H.fxQueue.length > 3 ? 130 : 200;
  H.fxDrainTimer = setTimeout(drainHostFx, gap);
 }

 /* 맞는 자리: 큰 보스의 몸 곳곳에 나눠 맞게, 맞는 곳마다 작은 표적을 잠깐 둬요. 가운데는 맞는 곳, 아래쪽은 보스 발끝이에요 */
 function hitSpot(x, y, w, foot) {
  const ar = document.getElementById('raidArena');
  if (!ar) return null;
  const r = zRect(ar), h = Math.max(w, (foot - y) * 2), el = document.createElement('i');
  el.className = 'rbSpot';
  el.style.cssText = `left:${(x - w / 2 - r.left).toFixed(1)}px;top:${(y - h / 2 - r.top).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`;
  ar.appendChild(el);
  setTimeout(() => el.remove(), 2800);
  return el;
 }

 function playHostAttackAnim(atk) {
  const bw = document.getElementById('raidBossWrap');
  if (!bw || bw.querySelector('.sp').style.visibility === 'hidden') return;
  const k = atk.sk || resolveRaidSkill(atk);
  const col = (typeof TYPE_COL !== 'undefined' && TYPE_COL[k.t]) || k.c2 || '#a97c2f';
  const cell = H.cells[atk.uid], mon = cell && cell.querySelector('.rcMon');
  const rb = window.ULTFX ? ULTFX.bodyRect(bw) : zRect(bw);
  let x0 = window.innerWidth / 2, y0 = window.innerHeight * 0.8;
  if (mon) {
   const r = zRect(mon);
   x0 = r.left + r.width / 2; y0 = r.top + r.height * 0.38;
   crewStrike(cell, mon, String(atk.skName || k.n || '공격'), col);
  }
  const x1 = rb.left + rb.width * (0.5 + (Math.random() - 0.5) * 0.44), y1 = rb.top + rb.height * (0.5 + (Math.random() - 0.5) * 0.36);
  const fin = !!H.finale, u = H.geo ? Math.max(0.8, H.geo.W / 1280) : 1, t0 = performance.now();
  /* 큰 기술은 한 번에 하나만: 여럿이 몰려도 보스가 가려지지 않게, 그 사이의 공격은 작은 구슬로 날아가요. 마지막 한 방은 크게! */
  const full = fin || !window.RAIDFX || !RAIDFX.shot || t0 - (H.fullAt || -1e9) > (atk.crit ? 1500 : 2300);
  const hit = (hx, hy) => {
   const now = performance.now();
   bossKnock(!!atk.crit);
   if (now - H.lastSndAt > 95) {
    H.lastSndAt = now;
    try { window.SKSND && SKSND.hit(k.t || 0, full ? (atk.crit ? 1.5 : 1) : 0.8, full && !!atk.crit, full && !!atk.crit, 0, hx); } catch (e) {}
   }
   popHostDmg(hx, hy, atk);
  };
  if (!full) {
   setTimeout(() => { if (H.active && !H.result) RAIDFX.shot(x0, y0, x1, y1, k.t || 0, { crit: !!atk.crit, onHit: () => { if (H.active && !H.result) hit(x1, y1); } }); }, mon ? 130 : 0);
   return;
  }
  H.fullAt = t0;
  setTimeout(() => playRaidSkillFx({
   pid: atk.pid || 25,
   sf: atk.sf || 0,
   k,
   fromEl: null,
   toEl: fin ? bw : hitSpot(x1, y1, (atk.crit ? 80 : 100) * u, rb.top + rb.height) || bw,
   x0, y0, x1, y1,
   crit: !!atk.crit,
   pw: fin ? 1.3 : atk.crit ? 1 : 0.98,
   cb: fin,
   rs: fin ? 0.86 : (atk.crit ? 0.78 : 0.66) * Math.min(1.3, u),
   mode: 'host',
   heavyDowngrade: false,
   onImpact: hit
  }), mon ? 130 : 0);
 }

 /* 공격한 친구의 포켓몬이 폴짝 뛰고, 이름표에 불이 들어오고, 머리 위에 기술 이름이 잠깐 떠요 */
 function crewStrike(cell, mon, name, col) {
  let sk = cell.querySelector('.rcSk');
  if (!sk) { sk = document.createElement('span'); sk.className = 'rcSk'; cell.appendChild(sk); }
  sk.textContent = name; sk.style.background = col;
  try {
   mon.animate([{ transform: 'none' }, { transform: 'translateY(4%) scale(1.06,.92)', offset: 0.18 }, { transform: 'translateY(-24%) scale(.97,1.05)', offset: 0.46 }, { transform: 'translateY(0) scale(1.03,.96)', offset: 0.8 }, { transform: 'none' }], { duration: 430, easing: 'ease-out' });
   sk.animate([{ opacity: 0, transform: 'translate(-50%,6px)' }, { opacity: 1, transform: 'translate(-50%,0)', offset: 0.1 }, { opacity: 1, transform: 'translate(-50%,-2px)', offset: 0.8 }, { opacity: 0, transform: 'translate(-50%,-6px)' }], { duration: 1100, easing: 'ease-out' });
   cell.querySelector('.rcNm').animate([{ background: col, color: '#fff' }, { background: col, color: '#fff', offset: 0.75 }, {}], { duration: 1000 });
  } catch (e) {}
 }

 function bossKnock(crit) {
  const sp = document.querySelector('#raidBossWrap .sp'), now = performance.now();
  if (!sp || now - H.lastHitAnimAt < 240) return;
  H.lastHitAnimAt = now;
  const a = crit ? 1.5 : 1, d = Math.random() < 0.5 ? -1 : 1, lite = typeof skLite === 'function' && skLite();
  const f = v => (lite ? {} : { filter: `brightness(${v})` });
  try {
   sp.animate([Object.assign({ transform: 'none' }, f(1)), Object.assign({ transform: `translate(${d * 4 * a}px,${-2 * a}px) scale(${1 - 0.012 * a},${1 + 0.008 * a})`, offset: 0.28 }, f(crit ? 1.3 : 1.18)), Object.assign({ transform: 'none' }, f(1))], { duration: 230, easing: 'ease-out' });
  } catch (e) {}
 }

 function popHostDmg(hx, hy, atk) {
  const dl = document.getElementById('raidDmgLayer');
  if (!dl) return;
  while (dl.childElementCount > 8) dl.firstElementChild.remove();
  const r = zRect(dl), i = H.popLane = ((H.popLane | 0) + 1) % 6, u = H.geo ? H.geo.W / 1280 : 1;
  const pop = document.createElement('div');
  pop.className = 'raidDmgPop' + (atk.crit ? ' crit' : '');
  pop.style.left = Math.round(hx - r.left + [-46, 34, -14, 62, 6, -66][i] * u) + 'px';
  pop.style.top = Math.round(hy - r.top + [-6, -26, 10, -2, -34, 14][i] * u) + 'px';
  pop.textContent = fmtNum(atk.dmg);
  dl.appendChild(pop);
  setTimeout(() => pop.remove(), 960);
 }

 function handleHostAttack(atk) {
  if (!H.active || !H.meta || H.result) return;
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
  H.meta.hp = Math.max(0, (H.meta.hp | 0) - dmg);
  if (H.meta.status === 'wait') { H.early = (H.early || 0) + dmg; H.meta.hp = Math.max(1, H.meta.hp); }
  const fx = Object.assign({}, atk, { uid, name: mem.name, dmg, sf: Number(atk.sf) || 0, sk: k });

  if (H.meta.hp <= 0) {
   H.lastHitUid = uid;
   H.lastHitName = mem.name;
   H.lastAtk = fx;
   updateHostUi(true);
   scheduleHostBatch(true);
   finishHostRaid('win');
  } else {
   enqueueHostFx(fx);
   updateHostUi();
   checkHostPhase();
   scheduleHostBatch(false);
  }
 }

 /* 보스 체력이 절반, 4분의 1이 되면 한 번씩 화를 내요 (보이는 모습만 바뀌고 세기는 그대로예요) */
 function checkHostPhase() {
  if (H.meta.status === 'wait') return;
  const p = H.meta.hp / H.meta.maxHp, st = p <= 0.25 ? 2 : p <= 0.5 ? 1 : 0;
  if (st <= (H.phase || 0)) return;
  H.phase = st;
  const bw = document.getElementById('raidBossWrap'), F = window.RAIDFX;
  if (bw && F && !H.patActive && performance.now() > (H.introUntil || 0)) {
   bw.classList.add('raging');
   setTimeout(() => bw.classList.remove('raging'), F.rage(bw, st, { field: document.getElementById('raidArena') }) || 0);
  }
  hostMsg(st > 1 ? '거의 다 왔어요! 조금만 더!' : '보스 체력이 절반 남았어요!', 2400);
 }

 function hostTick() {
  if (!H.active || !H.meta || H.result || H.meta.status === 'wait') return;
  const now = Date.now();
  const rem = Math.min(H.meta.endAt - H.meta.startAt, Math.max(0, H.meta.endAt - now));
  const tm = document.getElementById('raidHostTimer');
  if (tm) {
   tm.textContent = fmtMMSS(rem);
   tm.classList.toggle('warn', rem <= 30000);
  }
  if (H.counting) return;
  if (rem <= 0) { finishHostRaid('time'); return; }
  const patMs = (H.meta.patSec | 0) * 1000;
  if (patMs > 0 && !H.patActive && rem > 33000 && now - H.lastPatAt >= patMs) {
   triggerBossPattern();
  }
 }

 function clearHostPatternTimers() {
  if (H.chg) { H.chg.stop(); H.chg = null; }
  if (!H.curPat) return;
  clearTimeout(H.curPat.deadlineTimer);
  clearTimeout(H.curPat.allDoneTimer);
  clearTimeout(H.curPat.endTimer);
  H.curPat = null;
  H.patActive = false;
 }

 function getActiveHostMemberUids() {
  return Object.keys(H.members).filter(uid => H.members[uid] && H.members[uid].online !== false);
 }

 /* 필살기 알림: 보스를 가리지 않게 왼쪽에 떠요 */
 function updateHostPatternBanner() {
  const wb = document.getElementById('raidWarnBanner'), cp = H.curPat;
  if (!wb || !cp) return;
  const p = cp.payload;
  if (cp.attackFired) {
   wb.className = 'raidCardPanel raidWarnBanner on strike';
   wb.innerHTML = `<div class=rbUltT>⚡ ${R_esc(p.bossSkName || '필살기')}!</div>`;
   return;
  }
  const act = getActiveHostMemberUids(), done = act.filter(u => !!cp.answered[u]).length;
  if (wb.__pid !== cp.id) {
   wb.__pid = cp.id;
   wb.className = 'raidCardPanel raidWarnBanner on';
   const left = Math.max(0, (p.durationMs || 30000) - (Date.now() - p.at));
   wb.innerHTML = `<div class=rbUltT>⚡ ${R_esc(p.bossSkName || '필살기')}</div>
    <div class=rbUltS>보스가 힘을 모으고 있어요!<br>방어 문제를 풀어 막아요</div>
    <div class=rbUltBar><i style="animation-duration:${left}ms"></i></div>
    <div class=rbUltN>푼 친구 <b>0</b>명</div>`;
  }
  const n = wb.querySelector('.rbUltN');
  if (n) n.innerHTML = act.length ? `푼 친구 <b>${done}</b> / ${act.length}명` : '친구들을 기다려요';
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
  const first = !H.curPat.answered[uid];
  H.curPat.answered[uid] = ok ? 'ok' : 'fail';
  const c = H.cells[uid];
  if (c && ok && first) { c.classList.add('gd'); const now = performance.now(); if (now - (H.gdSnd || 0) > 130) { H.gdSnd = now; rsnd('k_shield', { pr: 1, rate: 1.1, vary: 0.05, g: 0.5 }); } }
  checkAllPatternAnswered();
 }

 function fireBossPatternAttack(patId) {
  const cp = H.curPat;
  if (!H.active || H.result || !cp || (patId && cp.id !== patId) || cp.attackFired) return;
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

  if (H.chg) { H.chg.stop(); H.chg = null; }
  const bw = document.getElementById('raidBossWrap'), field = document.getElementById('raidArena'), F = window.RAIDFX, id = H.raidId;
  const act = getActiveHostMemberUids(), okN = act.filter(u => cp.answered[u] === 'ok').length;
  const cells = act.map(u => H.cells[u] && { c: H.cells[u], el: H.cells[u].querySelector('.rcMon'), row: H.cells[u].__row, ok: cp.answered[u] === 'ok' }).filter(Boolean);
  const done = () => {
   if (!H.active || H.raidId !== id || H.result) return;
   cells.forEach(c => c.c.classList.remove('gd'));
   const wb = document.getElementById('raidWarnBanner');
   if (wb) wb.classList.remove('on', 'strike');
   if (act.length) hostMsg(okN === act.length ? '모두 막아 냈어요!' : okN ? `${okN}명이 막아 냈어요!` : '어질어질… 다시 일어나요!', 2200, okN ? 'gold' : '');
  };
  if (bw && F) {
   const guard = F.guards();
   F.strike(bw, atkPayload.bossT | 0, cells, {
    field,
    onHit(c) {
     if (c.hit) return;
     c.hit = 1;
     if (c.ok) guard.add(c.el);
     else { c.c.classList.add('dz'); setTimeout(() => c.c.classList.remove('dz'), 3400); }
     try {
      c.el.animate(c.ok ? [{ transform: 'none' }, { transform: 'translateY(3%) scale(1.03,.96)', offset: 0.3 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translate(-6%,2%) rotate(-6deg)', offset: 0.16 }, { transform: 'translate(6%,3%) rotate(5deg)', offset: 0.38 }, { transform: 'translate(-3%,3%) rotate(-3deg)', offset: 0.62 }, { transform: 'none' }], { duration: c.ok ? 260 : 520, easing: 'ease-out' });
     } catch (e) {}
    }
   }).then(done, done);
  } else done();
  updateHostUi();

  cp.endTimer = setTimeout(() => {
   if (!H.active) return;
   if (H.curPat && H.curPat.id === cp.id) H.curPat = null;
   H.patActive = false;
   H.lastPatAt = Date.now();
   const w2 = document.getElementById('raidWarnBanner');
   if (w2) { w2.classList.remove('on', 'strike'); }
  }, 3400);
 }

 function triggerBossPattern() {
  if (!H.active || !H.meta || H.result || H.patActive || H.counting || H.meta.status === 'wait') return;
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
  const ult = bossUlt(H.boss || RAID_BOSSES[0]), bossSk = resolveRaidSkill({ pid: H.boss ? H.boss.baseId : 890 });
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
   bossSkName: ult.n,
   bossFx: bossSk.fx || 'dragon',
   bossM: bossSk.m || 'proj',
   bossSig: bossSk.sig ? 1 : 0,
   bossT: ult.t,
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

  const bw = document.getElementById('raidBossWrap'), F = window.RAIDFX;
  if (bw && F) { if (H.chg) H.chg.stop(); H.chg = F.charging(bw, ult.t, durMs); }
  rsnd('b_warn', { pr: 1, rate: 0.95, vary: 0 });

  if (H.mode === 'rtdb' && H.net) {
   try { H.net.D.set(H.net.D.ref(H.net.rtdb, H.net.raidPath + '/pattern'), payload); } catch (e) {}
  }
  try {
   if (window.REV && typeof REV.sendToAll === 'function') {
    REV.sendToAll({ t: 'raid_pattern', raidId: H.raidId, pattern: payload });
   }
  } catch (e) {}
 }

 /* 상은 되도록 여러 친구에게 돌아가게 나눠요 */
 function raidAwards(list, victory) {
  const used = {}, out = [];
  const give = (title, cands, sub) => {
   if (!cands.length) return;
   const s = cands.find(x => !used[x.uid]) || (list.length < 4 ? cands[0] : null);
   if (!s) return;
   used[s.uid] = 1;
   out.push({ title, name: s.name, pid: s.pid, sub: sub(s) });
  };
  const by = (f, ok) => list.filter(ok).sort((a, b) => f(b) - f(a));
  if (victory && H.lastHitName) give('⚡ 마지막 한 방', list.filter(s => s.uid === H.lastHitUid), () => '보스를 쓰러뜨렸어요!');
  give('👑 최고 데미지', by(s => s.dmg || 0, s => s.dmg > 0), s => `${fmtNum(s.dmg)} 데미지`);
  give('🛡️ 방어왕', by(s => (s.defOk || 0) * 10 - (s.defFail || 0), s => (s.defOk || 0) > 0), s => `필살기를 ${s.defOk}번 막았어요`);
  give('🔥 연속 정답왕', by(s => s.maxCombo || 0, s => (s.maxCombo || 0) >= 2), s => `${s.maxCombo}문제 연속 정답`);
  give('🎯 명사수', by(s => s.acc * 1000 + (s.ok || 0), s => (s.ok || 0) >= 3 && s.acc >= 60), s => `정답률 ${s.acc}%`);
  give('💪 끈기왕', by(s => (s.ok || 0) + (s.wrong || 0), s => (s.ok || 0) + (s.wrong || 0) >= 3), s => `${(s.ok || 0) + (s.wrong || 0)}문제에 도전했어요`);
  return out;
 }

 function buildRaidResult(reason) {
  const m = H.meta;
  const victory = m.hp <= 0;
  const list = Object.values(H.members).map(s => {
   const totQ = (s.ok || 0) + (s.wrong || 0);
   const acc = totQ ? Math.round((s.ok / totQ) * 100) : 0;
   return Object.assign({}, s, { acc });
  }).sort((a, b) => (b.dmg || 0) - (a.dmg || 0) || (b.ok || 0) - (a.ok || 0));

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
   elapsedSec: Math.max(1, Math.round((Date.now() - m.startAt) / 1000)),
   totalDmg: list.reduce((s, x) => s + (x.dmg || 0), 0),
   totalOk: list.reduce((s, x) => s + (x.ok || 0), 0),
   awards: raidAwards(list, victory),
   ranking: list.slice(0, 30)
  };
 }

 function finishHostRaid(reason) {
  if (!H.active || H.result) return;
  clearInterval(H.tickTimer); H.tickTimer = 0;
  clearTimeout(H.batchTimer); H.batchTimer = 0;
  clearTimeout(H.fxDrainTimer); H.fxDrainTimer = 0;
  clearTimeout(H.uiT); H.uiT = 0;
  clearHostPatternTimers();
  H.fxQueue = [];
  H.meta.status = 'finished';

  const result = buildRaidResult(reason);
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
  hostEnding(result, reason);
 }

 /* 끝나는 장면: 이기면 마지막 한 방 → 보스가 쓰러지고, 시간이 다 되면 보스가 돌아가요. 그다음에 결과가 나와요 */
 function hostEnding(result, reason) {
  const id = H.raidId, F = window.RAIDFX, bw = document.getElementById('raidBossWrap');
  const alive = () => H.active && H.raidId === id && H.result === result;
  const show = () => { if (alive()) renderHostResult(result); };
  const host = document.querySelector('#raidOverlay .raidHost');
  if (host) host.classList.add('ending');
  document.querySelectorAll('#raidOverlay .rbCount').forEach(x => x.remove());
  if (!F || F.off() || !bw || (reason !== 'win' && reason !== 'time')) { clearRaidCanvasFx(); show(); return; }
  const o = { sh: document.getElementById('raidBossShadow'), field: document.getElementById('raidArena'), gmax: H.boss && H.boss.cat === 'gmax' };
  if (result.victory) {
   H.finale = !!H.lastAtk;
   if (H.finale) { playHostAttackAnim(H.lastAtk); hostMsg(`마지막 한 방! ${H.lastHitName}`, 1500, 'gold'); }
   setTimeout(() => {
    if (!alive()) return;
    H.finale = false;
    o.onBoom = () => { hostMsg('우리 반이 이겼어요!', 2600, 'gold'); crewCheer(); };
    F.defeat(bw, o).then(() => setTimeout(show, 450));
   }, H.finale ? 760 : 60);
  } else {
   hostMsg(`시간이 다 됐어요! ${jo(bossShort(H.boss), '이가')} 돌아가요`, 2600);
   F.flee(bw, o).then(() => setTimeout(show, 500));
  }
 }

 function crewCheer() {
  const box = document.getElementById('raidCrew');
  if (!box) return;
  [...box.children].forEach((c, i) => c.style.setProperty('--i', (i * 7) % 11));
  box.classList.add('cheer');
 }

 const fmtDur = s => (s >= 60 ? `${Math.floor(s / 60)}분 ${s % 60 ? (s % 60) + '초' : ''}`.trim() : `${s}초`);
 const awardCards = list => list.map(a => `<div class=raidAwardCard><div class=raT>${R_esc(a.title)}</div><div class=raM>${monSpriteHtml(a.pid || 25, 'front')}</div><b>${R_esc(a.name)}</b><small>${R_esc(a.sub)}</small></div>`).join('');

 /* 선생님 화면의 결과: 보스가 있던 자리에 상장이 뜨고, 아래에는 우리 반 포켓몬이 그대로 서 있어요 */
 function renderHostResult(result) {
  let ov = document.getElementById('raidOverlay');
  if (!ov || !ov.querySelector('.raidHost')) { renderHostScreen(); ov = document.getElementById('raidOverlay'); }
  document.body.classList.add('raidRes');
  try { startBgm(); } catch (e) {}
  try { if (window.PADX) PADX.closeAll(); } catch (e) {}
  clearRaidCanvasFx();
  const vic = !!result.victory, host = ov.querySelector('.raidHost'), pct = Math.round((1 - result.remainingHp / Math.max(1, result.maxHp)) * 100);
  ['.raidHostTop', '#raidWarnBanner', '#raidTopPanel', '#raidReady', '#raidMsg', '#raidBossWrap', '#raidBossShadow', '.rbRes'].forEach(q => { const e = host.querySelector(q); if (e) e.remove(); });
  host.classList.add('res');
  if (vic) crewCheer();
  const canReport = !!(window.CLASS_REPORT && CLASS_REPORT.canRaid && CLASS_REPORT.canRaid(result, H.meta));
  const box = document.createElement('div');
  box.className = 'raidCardPanel rbRes' + (vic ? '' : ' lose');
  box.innerHTML = `<div class=rbResHero><small>${R_esc(result.bossName || '학급 보스')}</small><h1>${vic ? '🏆 우리 반이 이겼어요!' : result.reason === 'time' ? '멋진 도전이었어요!' : '레이드를 마쳤어요'}</h1>${vic ? '' : `<p>보스 체력을 <b>${pct}%</b> 깎았어요${pct >= 50 ? '. 다음엔 꼭 이겨요!' : ''}</p>`}</div>
   <div class=rbResStat>
    <div><b>${fmtNum(result.totalOk)}</b><span>함께 맞힌 문제</span></div>
    <div><b>${fmtNum(result.totalDmg)}</b><span>총 데미지</span></div>
    <div><b>${fmtDur(result.elapsedSec)}</b><span>걸린 시간</span></div>
   </div>
   ${result.awards.length ? `<div class=raidAwardGrid>${awardCards(result.awards)}</div>` : ''}
   <div class=rbResBtn>${canReport ? '<button type=button class="btn" id=raidResTeachBtn>📋 학습 정리</button>' : ''}<button type=button class="btn gold big" id=raidResCloseBtn>확인 · 돌아가기</button></div>`;
  host.appendChild(box);
  box.querySelector('#raidResCloseBtn').onclick = () => { try { sfx('tap'); } catch (e) {} hostStop(true); };
  const tb = box.querySelector('#raidResTeachBtn');
  if (tb) tb.onclick = () => { try { sfx('tap'); } catch (e) {} CLASS_REPORT.openRaid(result, H.meta); };
  try { sfx(vic ? 'level' : 'tap'); if (vic && typeof confetti === 'function') confetti(60); } catch (e) {}
 }

 function hostStop(silent, syncNow) {
  clearInterval(H.tickTimer); H.tickTimer = 0;
  clearTimeout(H.batchTimer); H.batchTimer = 0;
  clearTimeout(H.fxDrainTimer); H.fxDrainTimer = 0;
  clearTimeout(H.cleanupTimer); H.cleanupTimer = 0;
  clearTimeout(H.uiT); H.uiT = 0; clearTimeout(H.msgT); H.counting = false; H.finale = false;
  clearHostPatternTimers();
  H.fxQueue = [];
  clearRaidCanvasFx();
  if (H.mode === 'peer' && H.active && !H.result) {
   try {
    if (window.REV && typeof REV.sendToAll === 'function') {
     REV.sendToAll({ t: 'raid_end', raidId: H.raidId, result: buildRaidResult('stop') });
    }
   } catch (e) {}
  }
  const net = H.net; H.net = null;
  closeRtdbNet(net, true, null, syncNow);
  const wasActive = H.active;
  H.active = false; H.raidId = ''; H.meta = null; H.result = null;
  if (wasActive && !ST.active) {
   const ov = document.getElementById('raidOverlay');
   if (ov) ov.remove();
   try { if (window.PADX) PADX.closeAll(); } catch (e) {}
   document.body.classList.remove('raidOn', 'raidRes', 'raidHostOn');
   try { startBgm(); } catch (e) {}
   if (!silent) toast('학급 보스 레이드를 닫았어요');
  }
 }

 // ==========================================================================
 // 2. 학생 초대 배너 · 전투 루프 · 오답 빈칸 관문 · 10초 기절 · 보상
 // ==========================================================================
 function clearInviteUi() {
  const p = document.getElementById('raidInvitePop'); if (p) p.remove();
  const b = document.getElementById('raidInviteBar'); if (b) b.remove();
 }

 function showStudentInvite(raid) {
  if (!raid || !raid.raidId) return;
  if (ST.active && ST.raidId === raid.raidId) return;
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

 function showStudentInviteBar(raid) {
  if (!raid || ST.active) return;
  const old = document.getElementById('raidInviteBar'); if (old) old.remove();
  const bar = document.createElement('div');
  bar.id = 'raidInviteBar';
  bar.innerHTML = `<span style="font-size:22px">👹</span><div style="flex:1;min-width:0;font-size:13px"><b>${R_esc(raid.bossName)}</b> 출현!</div><button type=button class="btn gold sm" id=raidBarGo>레이드 참가</button>`;
  document.body.appendChild(bar);
  bar.querySelector('#raidBarGo').onclick = () => {
   try { sfx('tap'); } catch (e) {}
   clearInviteUi();
   startStudentRaid(raid);
  };
 }

 async function startStudentRaid(raid) {
  if (!raid || !raid.raidId) return;
  studentLeave(true);
  clearInviteUi();
  try { const ul = document.getElementById('unlock'); if (ul) ul.classList.remove('on'); } catch (e) {}
  const pt = myPartner();
  const uid = (typeof S !== 'undefined' && S.rev && S.rev.uid) || ('stu_' + Math.random().toString(36).slice(2, 9));

  Object.assign(ST, {
   lastKoReview: null,
   active: true, finished: false, raidId: raid.raidId,
   mode: 'peer', meta: Object.assign({}, raid),
   myUid: uid, pid: pt.id, sk: pt.sk, sf: pt.sf || 0,
   ok: 0, wrong: 0, dmg: 0, combo: 0, maxCombo: 0, defOk: 0, defFail: 0,
   lastHitAt: Date.now(), patActive: false, lastPatId: '',
   shieldPatId: '', lastAtkPatId: '', patAtkTimer: 0,
   stunUntil: 0, stunTimer: 0, stunQ: null, abortFallbackGate: null,
   timerIv: 0, busy: false, qSeq: 0, curQ: null, patTtsTimer: 0, needNextAfterPat: false,
   net: null
  });

  if (raid.mode === 'rtdb' && raid.rtdbUrl) {
   const sdk = await acquireRtdb(raid.rtdbUrl);
   if (sdk && sdk.D && sdk.rtdb && ST.active && ST.raidId === raid.raidId) {
    const { D, rtdb } = sdk;
    const net = { D, rtdb, raidPath: 'raids/' + raid.raidId, unsubs: [] };
    try {
     if (typeof D.goOnline === 'function') D.goOnline(rtdb);
     const memRef = D.ref(rtdb, net.raidPath + '/members/' + uid);
     try {
      if (typeof D.onDisconnect === 'function') D.onDisconnect(memRef).update({ online: false, lastAt: Date.now() });
     } catch (e) {}
     await withTo(D.set(memRef, {
      uid, name: String((S.meta && S.meta.name) || '학생').slice(0, 20),
      pid: ST.pid, dmg: 0, ok: 0, wrong: 0, maxCombo: 0, defOk: 0, defFail: 0, online: true, joinedAt: Date.now(), lastAt: Date.now()
     }), 4000);

     const uMeta = D.onValue(D.ref(rtdb, net.raidPath + '/meta'), snap => {
      if (!ST.active || ST.finished) return;
      const m = snap && typeof snap.val === 'function' ? snap.val() : (snap && snap.val);
      if (m) {
       ST.meta = Object.assign({}, ST.meta, m);
       updateStudentHud();
      }
     });
     const uPat = D.onValue(D.ref(rtdb, net.raidPath + '/pattern'), snap => {
      if (!ST.active || ST.finished) return;
      const pat = snap && typeof snap.val === 'function' ? snap.val() : (snap && snap.val);
      if (!pat || !pat.id) return;
      if (pat.phase === 'attack') {
       if (!pat.attackAt || Date.now() - pat.attackAt < 10000) onStudentBossAttack(pat);
      } else if (pat.id !== ST.lastPatId && (Date.now() - (pat.at || 0) < (pat.durationMs || 30000))) {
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
     ST.net = net;
    } catch (e) {
     console.warn('[ClassRaid] 학생 RTDB 폴백:', e);
     closeRtdbNet(net, false);
     ST.mode = 'peer';
    }
   }
  }

  if (ST.mode === 'peer' && window.REV && typeof REV.studentSend === 'function') {
   REV.studentSend({
    t: 'raid_join', raidId: ST.raidId, uid: ST.myUid,
    name: String((S.meta && S.meta.name) || '학생').slice(0, 20), pid: ST.pid
   });
  }

  renderStudentScreen();
  ST.timerIv = setInterval(() => {
   if (!ST.active || ST.finished) return;
   const el = document.getElementById('raidStuTimer');
   const rem = Math.max(0, (ST.meta.endAt || Date.now()) - Date.now());
   if (el) {
    el.textContent = fmtMMSS(rem);
    el.classList.toggle('warn', rem <= 30000);
   }
  }, 500);
  loadNextStudentQuestion();
 }

 function renderStudentScreen() {
  let ov = document.getElementById('raidOverlay');
  if (!ov) { ov = document.createElement('div'); ov.id = 'raidOverlay'; document.body.appendChild(ov); }
  document.body.classList.remove('raidRes', 'raidHostOn');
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
     <span class=raidStuTimer id=raidStuTimer>${fmtMMSS((m.endAt || Date.now()) - Date.now())}</span>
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
   const ok = typeof confirmBox === 'function' ? await confirmBox('레이드 전투에서 나갈까요?', '나가기', '계속 싸우기') : true;
   if (ok) studentLeave();
  };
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
  if (window.REV && typeof REV.studentSend === 'function') {
   REV.studentSend(Object.assign({ t: 'raid_atk', raidId: ST.raidId }, pkt));
  }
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
   const t = document.createElement('div');
   t.className = 'raidSkillToast';
   t.textContent = `-${fmtNum(dmg)}${crit ? '⚡' : ''}`;
   stage.appendChild(t);
   setTimeout(() => t.remove(), 950);
   try {
    if (typeof skName === 'function') {
     skName(Object.assign({}, sk, { n: label || sk.n || '공격' }), ptImg || stage, crit ? 1.25 : 1, !!(crit || ST.combo >= 3));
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
  if (stage) {
   stage.querySelectorAll('.raidComboPop').forEach(el => el.remove());
   const pop = document.createElement('div');
   const cls = combo >= 10 ? 'c10' : combo >= 7 ? 'c7' : combo >= 5 ? 'c5' : 'c2';
   pop.className = `raidComboPop ${cls}`;
   pop.textContent = combo >= 7 ? `⚡ ${combo} COMBO!!!` : combo >= 5 ? `🔥 ${combo} COMBO!!` : `🔥 ${combo} COMBO!`;
   stage.appendChild(pop);
   setTimeout(() => { if (pop.isConnected) pop.remove(); }, 950);
  }
  if (typeof streakFx === 'function' && (combo === 5 || combo === 7 || combo === 10 || (combo >= 15 && combo % 5 === 0))) {
   try { streakFx(combo); } catch (e) {}
  }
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
     } else if (ST.mode === 'peer' && window.REV && typeof REV.studentSend === 'function') {
      try { REV.studentSend({ t: 'raid_wrong', raidId: ST.raidId, uid: ST.myUid }); } catch (e) {}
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
  ST.lastPatId = pat.id;
  ST.patActive = true;
  stopRaidTts();
  try { if (window.PADX) PADX.closeAll(); } catch (e) {}
  const old = document.getElementById('raidSpecOv'); if (old) old.remove();

  const ov = document.createElement('div');
  ov.id = 'raidSpecOv';
  const dur = Number(pat.durationMs) || 30000;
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
   <div class=raidSpecSubRow><div class=mut style="font-size:12.5px">${R_esc(pat.bossSkName || pat.skName || '방어 문제')} · <b>맞히면 반투명 방어막 생성! 틀리면 전체 공격 시 10초 기절!</b></div>${sayBtnHtml}</div>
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
    } else if (ST.mode === 'peer' && window.REV && typeof REV.studentSend === 'function') {
     try { REV.studentSend({ t: 'raid_def', raidId: ST.raidId, uid: ST.myUid, patId: pat.id, ok: true }); } catch (e) {}
    }
    try { sfx('ok'); } catch (e) {}
    if (msg) msg.innerHTML = '<span style="color:#1b6e4a">🛡️ 반투명 방어막 생성! 계속 보스를 공격하세요!</span>';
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
    } else if (ST.mode === 'peer' && window.REV && typeof REV.studentSend === 'function') {
     try { REV.studentSend({ t: 'raid_def', raidId: ST.raidId, uid: ST.myUid, patId: pat.id, ok: false }); } catch (e) {}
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
   if (tp === 0) { const a = ri(1, 9), b = ri(1, 9), ans = a + b; return Object.assign({ tag: '덧셈', q: `${a} + ${b} = ?` }, mkCh(ans, [ans + 1, ans - 1, ans + 2])); }
   if (tp === 1) { const a = ri(6, 18), b = ri(1, Math.min(9, a - 1)), ans = a - b; return Object.assign({ tag: '뺄셈', q: `${a} - ${b} = ?` }, mkCh(ans, [ans + 1, ans - 1, a + b])); }
   const a = ri(1, 9), ans = 10 - a;
   return Object.assign({ tag: '10 만들기', q: `${a} + □ = 10` }, mkCh(ans, [ans + 1, ans - 1, 10 + a]));
  }
  if (g === 2) {
   const r = Math.random();
   if (r < 0.65) {
    const a = ri(2, 9), b = ri(2, 9), ans = a * b;
    return Object.assign({ tag: '구구단', q: `${a} × ${b} = ?` }, mkCh(ans, [ans + a, ans - a, a + b]));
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

 function renderResultScreen(result, isHost, rewardInfo) {
  let ov = document.getElementById('raidOverlay');
  if (!ov) { ov = document.createElement('div'); ov.id = 'raidOverlay'; document.body.appendChild(ov); }
  document.body.classList.add('raidRes');
  try { startBgm(); } catch (e) {}
  try { if (window.PADX) PADX.closeAll(); } catch (e) {}
  clearRaidCanvasFx();
  applyRaidBattleBg(ov);
  const vic = !!(result && result.victory);
  const rankRows = ((result && result.ranking) || []).slice(0, isHost ? 20 : 10);
  const awardsHtml = (result && result.awards && result.awards.length)
   ? `<div class=raidAwardGrid>${result.awards.map(a => `<div class=raidAwardCard><div style="font-size:12.5px;font-weight:800;color:#7c6236">${R_esc(a.title)}</div><div style="height:44px;display:flex;align-items:center;justify-content:center;margin:4px 0">${monSpriteHtml(a.pid || 25, 'front')}</div><b>${R_esc(a.name)}</b><small>${R_esc(a.sub)}</small></div>`).join('')}</div>`
   : '';

  let shardBox = '';
  if (!isHost) {
   if (vic && ST.ok >= 5 && rewardInfo) {
    const rm = (typeof MON !== 'undefined' && MON[rewardInfo.id]) ? MON[rewardInfo.id] : { name: '전설 포켓몬' };
    const g = rewardInfo.g;
    const desc = !g ? '전설 조각 +1 획득!' : g.k === 'done' ? `🎉 조각 완성! ${rm.name} 카드를 획득했어요!` : g.k === 'dup' ? `이미 보유한 전설이라 코인 +${g.coin} · 별가루 +${g.dust}로 전환!` : `🧩 ${rm.name} 조각 +1 (현재 ${g.n}/${g.need})`;
    shardBox = `<div class=raidShardCard>${monSpriteHtml(rewardInfo.id, 'front')}<div><b style="font-size:18px;color:#8a4f00">🏆 레이드 격파 보상 획득!</b><div style="font-size:14px;color:#3d2e1a;margin-top:3px;font-weight:700">${desc}</div><div style="font-size:12px;color:#7c5b22;margin-top:2px">내 기록: 정답 ${ST.ok}개 · 총 데미지 ${fmtNum(ST.dmg)} · 최대 ${ST.maxCombo}콤보</div></div></div>`;
   } else if (vic) {
    shardBox = `<div class="raidShardCard mute"><div style="font-size:32px">🧩</div><div><b style="font-size:16px;color:#453a2a">보스를 격파했어요!</b><div style="font-size:13px;color:#6e5b3f;margin-top:2px">전설 조각 보상은 최소 <b>5문제 이상 정답</b> 시 지급돼요. (내 정답: ${ST.ok}/5개)</div></div></div>`;
   } else {
    shardBox = `<div class="raidShardCard mute"><div style="font-size:32px">⏱️</div><div><b style="font-size:16px;color:#453a2a">레이드 종료!</b><div style="font-size:13px;color:#6e5b3f;margin-top:2px">내 기록: 정답 ${ST.ok}개 · 총 데미지 ${fmtNum(ST.dmg)}</div></div></div>`;
   }
  }

  const tableHtml = `<div class=raidResTable>
   <div class=raidPanelTitle><span>📊 데미지 기여도 순위</span><small style="color:#7c6236;font-weight:700">총 ${fmtNum(result && result.totalDmg)} 데미지</small></div>
   <div class=raidRankList>${rankRows.length ? rankRows.map((r, i) => `<div class="raidRankRow r${i + 1}"><span class=raidRankNum>${i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1)}</span><span class=raidRankMon>${monSpriteHtml(r.pid || 25, 'front')}</span><div class=raidRankInfo><div class=raidRankName>${R_esc(r.name)}</div><div class=raidRankSub>${r.ok || 0}정답 · 정답률 ${r.acc || 0}%</div></div><span class=raidRankDmg>${fmtNum(r.dmg)}</span></div>`).join('') : '<div style="text-align:center;color:#7c6236;padding:10px">참여 기록이 없습니다</div>'}</div>
  </div>`;

  ov.innerHTML = `<div class=raidResultWrap>
   <div class="raidResHero${vic ? '' : ' lose'}">
    <div style="font-size:13.5px;color:#7c6236;font-weight:700;margin-bottom:4px">${R_esc((result && result.bossName) || '학급 보스')} · 소요 ${result ? result.elapsedSec : 0}초</div>
    <h1 style="margin:0 0 8px;font-size:clamp(26px,4vw,38px);color:${vic ? '#b45309' : '#475569'}">${vic ? '🏆 학급 레이드 승리!!' : '⏱️ 학급 레이드 종료'}</h1>
    <p style="margin:0;font-size:14px;color:#5a4a2a">${vic ? '반 친구들의 협동으로 거대 보스를 물리쳤습니다!' : '제한 시간 안에 쓰러뜨리지 못했지만 멋진 도전이었어요!'}</p>
   </div>
   ${shardBox}
   ${awardsHtml}
   ${tableHtml}
   <div class=mbtns><button type=button class="btn gold big" id=raidResCloseBtn>확인 · 돌아가기</button></div>
  </div>`;
  ov.querySelector('#raidResCloseBtn').onclick = () => {
   try { sfx('tap'); } catch (e) {}
   if (isHost) hostStop(true);
   else studentLeave(true);
  };
 }

 function studentLeave(silent, syncNow) {
  clearInviteUi();
  stopRaidTts();
  clearInterval(ST.timerIv); ST.timerIv = 0;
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
  const was = ST.active;
  ST.active = false; ST.finished = false; ST.patActive = false; ST.stunUntil = 0; ST.busy = false;
  ST.shieldPatId = ''; ST.lastAtkPatId = ''; ST.stunQ = null; ST.curQ = null; ST.lastKoReview = null; ST.abortFallbackGate = null;
  if (was && !H.active) {
   const ov = document.getElementById('raidOverlay');
   if (ov) ov.remove();
   try { if (window.PADX) PADX.closeAll(); } catch (e) {}
   document.body.classList.remove('raidOn', 'raidRes', 'raidHostOn');
   try { startBgm(); } catch (e) {}
   if (!silent) toast('레이드에서 나왔어요');
  }
 }

  // ----- PeerJS 메시지 수신 라우터 -----
 function onHostPeerMsg(uid, d, st, conn) {
  if (!H.active || !d || d.raidId !== H.raidId) return;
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
   try {
    if (conn && conn.open) conn.send({ t: 'raid_sync', raidId: H.raidId, hp: H.meta.hp, maxHp: H.meta.maxHp, endAt: H.meta.endAt, top5: computeTop5() });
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
   showStudentInvite(d.raid);
  } else if (d.t === 'raid_sync') {
   if (ST.active && !ST.finished && d.raidId === ST.raidId && ST.meta) {
    ST.meta.hp = d.hp;
    if (d.maxHp) ST.meta.maxHp = d.maxHp;
    if (d.endAt) ST.meta.endAt = d.endAt;
    updateStudentHud();
   } else if (ST.pendingInvite && ST.pendingInvite.raidId === d.raidId) {
    ST.pendingInvite.hp = d.hp;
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
  begin: beginHostBattle,
  showInvite: showStudentInvite,
  startStudent: startStudentRaid,
  studentLeave,
  onHostPeerMsg,
  onStudentPeerMsg,
  getInvitePayload,
  isHostActive: () => !!H.active,
  isStudentActive: () => !!ST.active,
  isActive: () => !!(H.active || ST.active),
  _state: () => ({ H, ST })
 };
})();
