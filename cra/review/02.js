// 검수 2: 한 자리 수 + 한 자리 수(합이 9 이하) · 5 + 2의 모든 단계
// 정해진 것(검수 1의 답, 앞선 지시): 낱개는 크게 하되 10칸 틀 모양은 처음 그대로 / 그림 아래 답을 알려 주는 글 빼기
//   / 4·5단계 빼기 / 표의 괄호 값 빼기 / 되풀이되는 식 빼기 / 물음 크게 / 쓸 칸 맥박
// 나머지는 결정을 기다리는 중. 결정이 나기 전에는 어느 엔진 파일에도 넣지 않는다
const { cut } = require('./base.js');
const swap = (text, pairs) => pairs.reduce((s, [a, b, n = 1]) => {
  if (s.split(a).length !== n + 1) throw Error(n + '번 나와야 함: ' + a.slice(0, 70));
  return s.split(a).join(b);
}, text);

const PIC = cut(`    if (p.op === '+') {
      if (phase === 'gather') {
        if (!acted) {
          b += \`<rect x="14" y="14" width="148" height="142" rx="11" fill="#fff9db"`, `    } else {
      // 1-digit subtraction`);
const TABLE = cut(`    if (p.op === '+') {
      const animC = !isOver && meta.animCarry`, `    } else {
      // Subtraction place-value table with borrow animation`);
const STAGES = cut(`      s1: { badge: '🧱 1단계 · 구체물 관찰', badgeCls: 's1', concrete: true, steps: s1Steps },
      s1b: { badge: '✋ 2단계 · 직접 드래그 조작', badgeCls: 's1b', concrete: true, steps: s1bSteps },
      s2: { badge: '📊 3단계 · 자릿값표', badgeCls: 's2', pvTable: 'dynW3', steps: buildDynW3PlaceValueSteps(`, `
    };`);

module.exports = {
  title: '덧셈 검수 · 5 + 2',
  expr: '5 + 2', stage: 's1', cur: 0,
  drop: ['s3a', 's3b'], // 변경 버전에서 뺀 단계
  // [처음 글, 바꾼 글]
  patch: [
// 그림(1·2단계와 3단계 힌트): 낱개와 10칸 틀을 1.65배로. 모양과 쌓는 차례는 처음 그대로, 그림 아래 글은 없앤다
[PIC, `    if (p.op === '+') {
      const S = 1.65, H = 246, half = 82 / S;
      const big = (cx, inner) => \`<g transform="translate(\${(cx - S * 170).toFixed(1)},\${(H - 24 - S * BASE_Y).toFixed(1)}) scale(\${S})">\${inner}</g>\`;
      const stack = (n, from, fill, stroke) => Array.from({ length: n }, (_, i) => unit(165, unitY(from + i), fill, stroke)).join('');
      const wrap = inner => \`<svg viewBox="12 12 316 \${H - 24}" xmlns="http://www.w3.org/2000/svg" aria-label="수모형 애니메이션">\${inner}</svg>\`;
      b = '';
      if (phase === 'gather' && !acted) {
        b += \`<rect x="14" y="14" width="148" height="\${H - 28}" rx="11" fill="#fff9db" stroke="#ffe066" stroke-width="1.5"/>\`;
        b += \`<text x="88" y="38" font-size="20" font-weight="900" fill="#b06500" text-anchor="middle">\${p.ai}</text>\${big(88, stack(aO, 0, C1O, C1OS))}\`;
        b += \`<rect x="178" y="14" width="148" height="\${H - 28}" rx="11" fill="#fff4e6" stroke="#ffc078" stroke-width="1.5"/>\`;
        b += \`<text x="252" y="38" font-size="20" font-weight="900" fill="#d9480f" text-anchor="middle">\${p.bi}</text>\${big(252, stack(bO, 0, C2O, C2OS))}\`;
        b += \`<text x="170" y="\${H / 2 + 7}" font-size="20" font-weight="900" fill="#6e5f4f" text-anchor="middle">+</text>\`;
        return wrap(b);
      }
      const go = (inner, dx, dy) => phase === 'gather' ? \`<g class="anim-glide" style="--dx:\${dx.toFixed(1)}px;--dy:\${dy}px">\${inner}</g>\` : inner;
      b += \`<g\${phase === 'gather' ? ' class="anim-zone"' : ''}><rect x="64" y="14" width="212" height="\${H - 28}" rx="12" fill="#fff9db" stroke="#ffec99" stroke-width="1.6"/>\${big(170, vertTenFrame(165))}</g>\`;
      b += big(170, go(stack(aO, 0, C1O, C1OS), -half, 0) + go(stack(bO, aO, C2O, C2OS), half, aO * U_PITCH));
      return wrap(b);
`],

// 물음: 첫 장면이 쓰는 말 '낱개'로, 세는 말 '개'로
[`{ short: \`모두 \${p.ansI}\`, text: \`모인 수모형은 모두 얼마일까요?\`, eq: '모두 □', ans: String(p.ansI), model: () => svgDynWhole3('done', true) }`,
`{ short: \`모두 \${p.ansI}\`, text: p.ansI < 10 ? '낱개는 모두 몇 개일까요?' : \`모인 수모형은 모두 얼마일까요?\`, eq: p.ansI < 10 ? '모두 □개' : '모두 □', ans: String(p.ansI), model: () => svgDynWhole3('done', true) }`],
[`text: isAdd ? '모인 수모형은 모두 얼마일까요?' : '남은 수모형은 얼마일까요?', eq: '정답 □',`,
`text: isAdd ? (p.ansI < 10 ? '낱개는 모두 몇 개일까요?' : '모인 수모형은 모두 얼마일까요?') : '남은 수모형은 얼마일까요?', eq: isAdd && p.ansI < 10 ? '모두 □개' : '정답 □',`],
[`(sT > 0 ? '긴 막대를 [십의 자리] 칸으로 끌어 놓아요!' : '낱개를 [일의 자리] 칸으로 끌어(또는 톡톡 눌러) 모아 봐요!')`,
`(sT > 0 ? '긴 막대를 [십의 자리] 칸으로 끌어 놓아요!' : (isAdd && p.ansI < 10 ? '낱개를 [일의 자리]에 모아 봐요!' : '낱개를 [일의 자리] 칸으로 끌어(또는 톡톡 눌러) 모아 봐요!'))`],

// 2단계 끌기: 1단계와 같은 두 상자(25 + 26 예시의 짜임)에 담고, 10칸 틀을 처음부터 크게 보여 준다
[`    } else if (!hasRod) {
      // 1-digit only (e.g. 3 + 4 = 7, 7 + 5 = 12)`,
`    } else if (!hasRod && p.op === '+' && p.ansI < 10) {
      pairUnits(p).forEach((u, i) => pieces.push({ id: 'wo' + i, kind: 'ones', subKind: 'unit', label: '낱개', w: 21, h: 21, ...u }));
    } else if (!hasRod) {
      // 1-digit only (e.g. 3 + 4 = 7, 7 + 5 = 12)`],
[`        { id: 'ones', label: '일의 자리', x: 40, y: 84, w: 260, h: 106, fill: '#fff9db', stroke: '#e67700' }
      ] : [`,
`        p.op === '+' && p.ansI < 10
          ? { id: 'ones', label: '일의 자리', x: 40, y: 108, w: 260, h: 216, fill: '#fff9db', stroke: '#e67700' }
          : { id: 'ones', label: '일의 자리', x: 40, y: 84, w: 260, h: 106, fill: '#fff9db', stroke: '#e67700' }
      ] : [`],
[`function renderUniversalDynDragSvg(dragType, placedSet) {
  const cfg = getUniversalDynDragConfig(dragType);
  if (!cfg) return '';
  if (dragType === 'dynFunlikeEquiv') {`,
`// 한 자리 수 덧셈: 두 수를 담은 상자 둘과 그 안의 낱개 자리(한 줄에 5개)
function pairBoxes(p) {
  const box = (x, n, fill, stroke, ink) => \`<rect x="\${x}" y="12" width="148" height="86" rx="11" fill="\${fill}" stroke="\${stroke}" stroke-width="1.5"/><text x="\${x + 74}" y="35" font-size="19" font-weight="900" fill="\${ink}" text-anchor="middle">\${n}</text>\`;
  return box(14, p.ai, '#fff9db', '#ffe066', '#b06500') + box(178, p.bi, '#fff4e6', '#ffc078', '#d9480f')
    + '<text x="170" y="62" font-size="19" font-weight="900" fill="#6e5f4f" text-anchor="middle">+</text>';
}
function pairUnits(p) {
  const put = (n, cx, fill, stroke) => Array.from({ length: n }, (_, i) => ({ x: cx - (Math.min(n, 5) * 28 - 7) / 2 + (i % 5) * 28, y: (n > 5 ? 42 : 56) + Math.floor(i / 5) * 28, fill, stroke }));
  return put(p.ai, 88, C1O, C1OS).concat(put(p.bi, 252, C2O, C2OS));
}
function svgPair(p) {
  return \`<svg viewBox="8 8 324 94" xmlns="http://www.w3.org/2000/svg" aria-label="\${p.ai}개와 \${p.bi}개">\${pairBoxes(p)}\${pairUnits(p).map(u => unit(u.x, u.y, u.fill, u.stroke, { sz: 21 })).join('')}</svg>\`;
}
function renderUniversalDynDragSvg(dragType, placedSet) {
  const cfg = getUniversalDynDragConfig(dragType);
  if (!cfg) return '';
  if (dragType === 'dynW3Sort' && DYN_CTX.p.op === '+' && DYN_CTX.p.ansI < 10) {
    const p = DYN_CTX.p, z = cfg.zones[0], S = 1.5;
    let b = pairBoxes(p);
    b += \`<rect class="dz-rect" data-dz="\${z.id}" x="\${z.x}" y="\${z.y}" width="\${z.w}" height="\${z.h}" rx="12" fill="\${z.fill}" stroke="\${z.stroke}" stroke-width="2" stroke-dasharray="5,3"/>\`;
    b += \`<text x="170" y="\${z.y + 19}" font-size="14" font-weight="900" fill="\${z.stroke}" text-anchor="middle" pointer-events="none">\${z.label}</text>\`;
    b += \`<g pointer-events="none" transform="translate(\${170 - S * 170},\${z.y + z.h - 9 - S * BASE_Y}) scale(\${S})">\${vertTenFrame(165)}\`;
    cfg.pieces.filter(pc => placedSet.has(pc.id)).forEach((pc, i) => { b += unit(165, unitY(i), pc.fill, pc.stroke); });
    b += '</g>';
    cfg.pieces.forEach(pc => {
      if (placedSet.has(pc.id)) return;
      b += \`<g class="drag-piece" data-pid="\${pc.id}" data-kind="\${pc.kind}"><rect x="\${pc.x - 7}" y="\${pc.y - 7}" width="35" height="35" fill="transparent" stroke="none"/>\${unit(pc.x, pc.y, pc.fill, pc.stroke, { sz: pc.w })}</g>\`;
    });
    return \`<svg class="drag-svg" viewBox="10 9 320 318" xmlns="http://www.w3.org/2000/svg" aria-label="낱개를 일의 자리에 모으기">\${b}</svg>\`;
  }
  if (dragType === 'dynFunlikeEquiv') {`],
[`  if (dragType === 'dynW3Sort') {
    const pills = cfg.zones.map(z => {`,
`  if (dragType === 'dynW3Sort' && getSc().clear) {
    return \`<div class="drag-status-bar"><span>끌거나 톡톡 눌러서 옮겨요</span><button type="button" class="drag-reset-btn" data-drag-reset="1">↺ 다시 놓기</button></div>\`;
  }
  if (dragType === 'dynW3Sort') {
    const pills = cfg.zones.map(z => {`],

// 3단계 표: 괄호 값과 점을 없애고, 답은 표의 파란 칸에 바로 쓴다
[TABLE, swap(TABLE, [
  [`    if (p.op === '+') {
`, `    if (p.op === '+') {
      const clear = p.ansI < 10;
`],
  [`<span class="pv-val-sub \${col.vCls === 'o' ? 'ones' : ''}">(\${d * col.unit})</span>`,
   `\${clear ? '' : \`<span class="pv-val-sub \${col.vCls === 'o' ? 'ones' : ''}">(\${d * col.unit})</span>\`}`, 2],
  [`        if (ac === i) {
`, `        if (ac === i && clear) {
          return \`<td class="\${cellCls}"><span class="pv-cell-q \${state.typed ? 'has' : ''} \${state.okLock ? 'ok' : ''} \${state.wrongShow ? 'wrong' : ''}" data-pvslot="1">\${state.wrongShow || state.typed || '?'}</span></td>\`;
        }
        if (ac === i) {
`],
  [`<span class="pv-cell-empty">·</span>`, `\${clear ? '' : '<span class="pv-cell-empty">·</span>'}`],
  [`<div class="pv-table-wrap" \${animC`, `<div class="pv-table-wrap\${clear ? ' pv-big' : ''}" \${animC`],
])],

// 이 유형의 네 단계에 표시(clear)를 달고, 표시가 있는 단계만 아래처럼 그린다
[STAGES, swap(STAGES, [
  [`concrete: true, steps: s1Steps`, `concrete: true, clear: isAdd && p.ansI < 10, steps: s1Steps`],
  [`concrete: true, steps: s1bSteps`, `concrete: true, clear: isAdd && p.ansI < 10, steps: s1bSteps`],
  [`pvTable: 'dynW3', steps: buildDynW3PlaceValueSteps(p, (acted) =>`, `pvTable: 'dynW3', clear: isAdd && p.ansI < 10, steps: buildDynW3PlaceValueSteps(p, isAdd && p.ansI < 10 ? () => svgPair(p) : (acted) =>`],
  [`pure: true, steps:`, `pure: true, clear: isAdd && p.ansI < 10, steps:`],
])],
// 단계: 1·2·3·6
[`  // 1) Zero identity (+0, 0+, -0) or same-number subtraction (a - a = 0)
`, `  if (p.domain === 'whole' && p.op === '+' && p.ansI < 10 && p.ai > 0 && p.bi > 0) return ['s1', 's1b', 's2', 's4'];
  // 1) Zero identity (+0, 0+, -0) or same-number subtraction (a - a = 0)
`],

// 화면: 물음 크게, 쓸 칸 맥박, 표와 6단계는 아래에 같은 식을 되풀이하지 않기
[`    <div class="mbox">
      <div class="mbox-head v39-head">`, `    <div class="mbox\${sc.clear ? ' q' : ''}">
      <div class="mbox-head v39-head">`],
[`  const logBtnHtml = doneCount > 0
`, `  const logBtnHtml = doneCount > 0 && (state.over || !sc.clear)
`],
[`  const hideCardEq = curStep.action || curStep.drag || (sc.vertHero && curStep.slot);`,
`  const hideCardEq = curStep.action || curStep.drag || (sc.vertHero && curStep.slot) || (sc.clear && (sc.pvTable || sc.pure));`],
[`    pinnedInner = \`<div class="pure-stage">
      <div class="pure-tag">`,
`    pinnedInner = sc.clear ? \`<div class="pure-big"><div class="step-eq">\${eqHtml(curStep, state.over, !state.over)}</div></div>\` : \`<div class="pure-stage">
      <div class="pure-tag">`],
[`    state.dragPlaced ? state.dragPlaced.size : 0, state.t3Strategy || ''
  ].join('|');`,
`    state.dragPlaced ? state.dragPlaced.size : 0, state.t3Strategy || '',
    sc.clear && (sc.pvTable || sc.pure) ? state.wrongShow || state.typed : ''
  ].join('|');`],
[`  const eqEl = document.querySelector('.eq-focus-card .step-eq, .cur-card .step-eq');
  if (eqEl) eqEl.innerHTML = eqHtml(s, false, true);`,
`  const eqEl = document.querySelector('.eq-focus-card .step-eq, .cur-card .step-eq, .pure-big .step-eq');
  if (eqEl) eqEl.innerHTML = eqHtml(s, false, true);
  const pvSlot = document.querySelector('[data-pvslot]');
  if (pvSlot) {
    pvSlot.textContent = state.wrongShow || state.typed || '?';
    pvSlot.className = \`pv-cell-q \${state.typed ? 'has' : ''} \${state.okLock ? 'ok' : ''} \${state.wrongShow ? 'wrong' : ''}\`;
  }`],
[`    state.msg = '수모형이 움직이고 있어요.';`,
`    state.msg = getSc().clear ? '' : '수모형이 움직이고 있어요.';`],

[`  /* 저모션 접근성 대응 */
  @media (prefers-reduced-motion: reduce) {`,
`  /* 한 자리 수 덧셈(합이 9 이하)의 네 단계 */
  .mbox.q .hero-goal:not(.is-over) { font-size: min(22px, 5.65vw); }
  .mbox.q .spk-meta-row { min-height: 29px; }
  .mbox.q .step-msg.empty { display: block; visibility: hidden; }
  .mbox.q .drag-status-bar { font-size: 14px; }
  .mbox.q .step-model svg { max-height: 210px; max-height: clamp(130px, calc(100dvh - 413px), 330px); }
  .mbox.q .is-drag .step-model svg { max-height: 328px; max-height: clamp(210px, calc(100dvh - 292px), 420px); }
  .mbox.q .has-table .step-model svg { max-height: 90px; }
  @keyframes qPulse { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(240,140,0,0); } 50% { transform: scale(1.07); box-shadow: 0 0 0 5px rgba(240,140,0,.3); } }
  .mbox.q .step-blank { margin: 0 9px; }
  .mbox.q .step-blank:not(.has):not(.ok):not(.wrong) { animation: qPulse 1.5s ease-in-out infinite; }
  .mbox.q .step-blank:not(.has):not(.ok):not(.wrong) span { opacity: 0; }
  .pv-big .pv-table thead th { font-size: 15px; padding: 8px 4px; }
  .pv-big .pv-th-unit { font-size: 12px; }
  .pv-big .pv-table tbody tr td { height: 54px; font-size: 30px; }
  .pv-big .pv-table tbody tr.pv-res-row td { height: 64px; }
  .pv-big .pv-op-badge { font-size: 24px; }
  .pv-big .pv-cell-q, .pv-big .pv-cell-filled { min-width: 48px; min-height: 46px; box-sizing: border-box; font-size: 29px; border-radius: 8px; }
  /* 힌트 그림을 펼치거나 화면이 낮으면 숫자판이 밀려나지 않게 표를 낮춘다 */
  .pv-big:not(:first-child) .pv-table thead th { font-size: 13px; padding: 3px; }
  .pv-big:not(:first-child) .pv-table tbody tr td { height: 32px; font-size: 23px; padding: 0; }
  .pv-big:not(:first-child) .pv-table tbody tr.pv-res-row td { height: 42px; }
  .pv-big:not(:first-child) .pv-cell-q { min-width: 40px; min-height: 36px; font-size: 23px; }
  @media (max-height: 590px) {
    .pv-big.pv-big .pv-table thead th { font-size: 13px; padding: 3px; }
    .pv-big.pv-big .pv-table tbody tr td { height: 32px; font-size: 23px; padding: 0; }
    .pv-big.pv-big .pv-table tbody tr.pv-res-row td { height: 42px; }
    .pv-big.pv-big .pv-cell-q { min-width: 40px; min-height: 36px; font-size: 23px; }
  }
  .pv-big .pv-cell-q.has, .pv-big .pv-cell-q.ok, .pv-big .pv-cell-q.wrong { animation: none; box-shadow: none; }
  .pv-big .pv-cell-q.ok { border-color: #2f9e44; background: #d3f9d8; color: #1b5e20; }
  .pv-big .pv-cell-q.wrong { border-color: var(--red); background: var(--red-bg); color: var(--red); animation: shake .28s ease-in-out 2; }
  .pure-big { display: flex; align-items: center; justify-content: center; height: 190px; height: clamp(90px, calc(100dvh - 431px), 260px); background: #fff; border: 2px solid #f0d799; border-radius: 8px; }
  .game-viewport .mbox.q .pure-big .step-eq { font-size: 46px; margin: 0; }
  .mbox.q .pure-big .step-blank { min-width: 74px; height: 66px; font-size: 42px; margin-left: 14px; }
  /* 저모션 접근성 대응 */
  @media (prefers-reduced-motion: reduce) {
    .mbox.q .step-blank:not(.has):not(.ok):not(.wrong) { animation: none; box-shadow: 0 0 0 5px rgba(240,140,0,.28); }`],
  ]
};
