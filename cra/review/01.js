// 검수 1: 한 자리 수 + 한 자리 수(합이 9 이하) · 1단계 살펴보기
// 결정: 낱개를 크게 하는 것은 좋다. 모양은 처음 그대로(10칸 틀은 십의 자리로 바뀌기 전의 개수를 보여 주는 틀이라 빼지 않는다)
//       그림 아래 답을 알려 주는 글은 뺀다. 앞으로는 한 문제의 모든 단계를 한 번에 본다 → 이어서 02.js
const { cut } = require('./base.js');
module.exports = {
  title: '검수 1 · 5 + 2의 1단계',
  expr: '5 + 2', stage: 's1', cur: 0,
  // [처음 글, 바꾼 글]
  patch: [
// 1. 낱개: 두 배로 크게, 5개씩 한 줄(25 + 26의 낱개 놓기와 같게). 10칸 빈 틀과 그림 아래 글은 없애고, 글이 빠진 자리만큼 상자를 늘린다
[cut(`    if (p.op === '+') {
      if (phase === 'gather') {
        if (!acted) {
          b += \`<rect x="14" y="14" width="148" height="142" rx="11" fill="#fff9db"`,`    } else {
      // 1-digit subtraction`),
`    if (p.op === '+') {
      const at = (cx, n, i) => [cx - (n > 5 ? 22 : 10) + Math.floor(i / 5) * 24, 138 - (i % 5) * 24];
      const big = (xy, second) => \`<g transform="translate(\${xy[0]},\${xy[1]}) scale(2)">\${second ? unit(0, 0, C2O, C2OS) : unit(0, 0, C1O, C1OS)}</g>\`;
      if (phase === 'gather' && !acted) {
        b += \`<rect x="14" y="14" width="148" height="150" rx="11" fill="#fff9db" stroke="#ffe066" stroke-width="1.5"/>\`;
        b += \`<text x="88" y="35" font-size="19" font-weight="900" fill="#b06500" text-anchor="middle">\${p.ai}</text>\`;
        for (let i = 0; i < aO; i++) b += big(at(88, aO, i), false);
        b += \`<rect x="178" y="14" width="148" height="150" rx="11" fill="#fff4e6" stroke="#ffc078" stroke-width="1.5"/>\`;
        b += \`<text x="252" y="35" font-size="19" font-weight="900" fill="#d9480f" text-anchor="middle">\${p.bi}</text>\`;
        for (let i = 0; i < bO; i++) b += big(at(252, bO, i), true);
        b += \`<text x="170" y="96" font-size="18" font-weight="900" fill="#6e5f4f" text-anchor="middle">+</text>\`;
        return svgWrap(b);
      }
      const move = phase === 'gather';
      b += \`<rect\${move ? ' class="anim-zone"' : ''} x="64" y="14" width="212" height="150" rx="12" fill="#fff9db" stroke="#ffe066" stroke-width="1.5"/>\`;
      for (let i = 0; i < ansO; i++) {
        const second = i >= aO, to = at(170, ansO, i), from = second ? at(252, bO, i - aO) : at(88, aO, i);
        b += move ? \`<g class="anim-glide" style="--dx:\${from[0] - to[0]}px;--dy:\${from[1] - to[1]}px">\${big(to, second)}</g>\` : big(to, second);
      }
      return svgWrap(b);
`],
// 2. 묻는 말: 첫 장면이 쓰는 말 '낱개'로, 세는 말 '개'로
[`{ short: \`모두 \${p.ansI}\`, text: \`모인 수모형은 모두 얼마일까요?\`, eq: '모두 □', ans: String(p.ansI), model: () => svgDynWhole3('done', true) }`,
`{ short: \`모두 \${p.ansI}\`, text: p.ansI < 10 ? '낱개는 모두 몇 개일까요?' : \`모인 수모형은 모두 얼마일까요?\`, eq: p.ansI < 10 ? '모두 □개' : '모두 □', ans: String(p.ansI), model: () => svgDynWhole3('done', true) }`],
// 3. 물음을 크게(이 단계만 표시), 단추를 누른 뒤의 "움직이고 있어요" 글 없애기, 쓸 칸 맥박
[`      s1: { badge: '🧱 1단계 · 구체물 관찰', badgeCls: 's1', concrete: true, steps: s1Steps },
      s1b: { badge: '✋ 2단계 · 직접 드래그 조작', badgeCls: 's1b', concrete: true, steps: s1bSteps },
      s2: { badge: '📊 3단계 · 자릿값표', badgeCls: 's2', pvTable: 'dynW3', steps: buildDynW3PlaceValueSteps(`,
`      s1: { badge: '🧱 1단계 · 구체물 관찰', badgeCls: 's1', concrete: true, clear: isAdd && p.ansI < 10, steps: s1Steps },
      s1b: { badge: '✋ 2단계 · 직접 드래그 조작', badgeCls: 's1b', concrete: true, steps: s1bSteps },
      s2: { badge: '📊 3단계 · 자릿값표', badgeCls: 's2', pvTable: 'dynW3', steps: buildDynW3PlaceValueSteps(`],
[`    : \`<div class="hero-goal">\${highlightHeroMath(stepField(curStep, 'text'))}</div>\`;`,
`    : \`<div class="hero-goal\${sc.clear ? ' q-big' : ''}">\${highlightHeroMath(stepField(curStep, 'text'))}</div>\`;`],
[`    state.msg = '수모형이 움직이고 있어요.';`,
`    state.msg = getSc().clear ? '' : '수모형이 움직이고 있어요.';`],
[`\${state.typed ? 'has' : ''} \${state.okLock ? 'ok' : ''} \${state.wrongShow ? 'wrong' : ''}">\${cells.join('')}</span>\`;`,
`\${getSc().clear ? 'q-slot' : ''} \${state.typed ? 'has' : ''} \${state.okLock ? 'ok' : ''} \${state.wrongShow ? 'wrong' : ''}">\${cells.join('')}</span>\`;`],
[`  /* 저모션 접근성 대응 */
  @media (prefers-reduced-motion: reduce) {`,
`  .hero-goal.q-big { font-size: min(22px, 5.65vw); }
  @keyframes qPulse { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(240,140,0,0); } 50% { transform: scale(1.07); box-shadow: 0 0 0 5px rgba(240,140,0,.3); } }
  .step-blank.q-slot { margin: 0 5px; }
  .step-blank.q-slot:not(.has):not(.ok):not(.wrong) { animation: qPulse 1.5s ease-in-out infinite; }
  /* 저모션 접근성 대응 */
  @media (prefers-reduced-motion: reduce) {
    .step-blank.q-slot:not(.has):not(.ok):not(.wrong) { animation: none; box-shadow: 0 0 0 5px rgba(240,140,0,.28); }`],
  ]
};
