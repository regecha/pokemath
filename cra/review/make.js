// 검수 페이지 만들기: node cra/review/make.js 01  →  cra/review.html
// 처음 파일은 한 번만 품고, 변경 버전은 조각(patch)으로 그 자리에서 만든다
const fs = require('fs'), path = require('path');
const { ORIG } = require('./base.js');
const I = require('./' + process.argv[2] + '.js'), P = I.patch, out = path.join(__dirname, '..', 'review.html');
P.forEach(([a], i) => { if (ORIG.split(a).length !== 2) throw Error('조각 ' + (i + 1) + '이 한 번 나오지 않음'); });
// 미리보기 서비스가 글 속의 <script>까지 바꾸지 않도록 <는 모두 \u003c로 적는다
const js = x => JSON.stringify(x).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const html=`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${I.title}</title>
<style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: #2b3450; font-family: 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif; }
  .bar { height: 44px; display: flex; align-items: center; gap: 6px; padding: 0 8px; box-sizing: border-box; }
  .bar button { height: 34px; border: 0; border-radius: 8px; font-family: inherit; font-size: 15px; font-weight: 700; line-height: 1; color: #fff; background: rgba(255,255,255,.16); padding: 0 12px; touch-action: manipulation; }
  .bar .v { flex: 1; }
  .bar .v.on { background: #ffd43b; color: #2b2118; }
  iframe { position: absolute; left: 0; top: 44px; width: 100%; height: calc(100% - 44px); border: 0; }
  iframe.off { visibility: hidden; }
</style>
</head>
<body>
<div class="bar">
  <button type="button" class="v on" data-v="0" aria-pressed="true">이전 버전</button>
  <button type="button" class="v" data-v="1" aria-pressed="false">변경 버전</button>
  <button type="button" data-again>처음부터</button>
</div>
<script>
(function () {
  var ORIG = ${js(ORIG)};
  var PATCH = ${js(P)};
  var ITEM = ${js({expr:I.expr,stage:I.stage,cur:I.cur||0})};
  // 두 버전에 똑같이 넣는 것: 검수용 윗줄 숨기기, 볼 장면으로 바로 열기
  var OPEN = '<style>.sim-bar,.sim-drawer,.custom-prob-bar{display:none!important}.game-viewport{height:100dvh!important}</style>\\u003cscript>window.__go=' + function (d) {
    var q = d.expr;
    if (!state.studentMode || state.prob !== 'dyn' || !DYN_CTX || DYN_CTX.p.qText !== q) MonsterdyCRABridge.openWrongAnswer(q, '', { studentMode: true });
    state.misIntroOpen = false; state.view = 'play'; state.stage = d.stage; resetPlay();
    state.cur = d.cur || 0; state.maxSolved = Math.max(state.cur, d.max || 0); state.over = !!d.over; state.acted = !!d.acted; state.animKey++; render();
  } + ';window.__now=function(){return{expr:DYN_CTX&&DYN_CTX.p?DYN_CTX.p.qText:"",stage:state.stage,cur:state.cur,max:state.maxSolved,over:state.over,acted:state.acted}};__go(' + JSON.stringify(ITEM) + ')\\u003c/script>';
  var text = [ORIG, PATCH.reduce(function (s, p) { return s.split(p[0]).join(p[1]); }, ORIG)];
  var F = text.map(function (t, i) {
    var f = document.createElement('iframe');
    f.title = i ? '변경 버전' : '이전 버전';
    if (i) f.className = 'off';
    var at = t.lastIndexOf('</body>');
    f.srcdoc = t.slice(0, at) + OPEN + t.slice(at);
    document.body.appendChild(f);
    return f;
  });
  var now = 0, B = [].slice.call(document.querySelectorAll('[data-v]'));
  B.forEach(function (b) {
    b.onclick = function () {
      var to = +b.dataset.v; if (to === now) return;
      // 같은 장면끼리 견주도록 보던 장면을 넘겨준다
      try { F[to].contentWindow.__go(F[now].contentWindow.__now()); } catch (e) {}
      now = to;
      F.forEach(function (f, i) { f.className = i === now ? '' : 'off'; });
      B.forEach(function (x, i) { x.classList.toggle('on', i === now); x.setAttribute('aria-pressed', String(i === now)); });
    };
  });
  document.querySelector('[data-again]').onclick = function () { F[now].contentWindow.__go(ITEM); };
})();
</script>
</body>
</html>
`;
fs.writeFileSync(out, html);
if (process.argv[3]) fs.writeFileSync(process.argv[3], P.reduce((s, [a, b]) => s.split(a).join(b), ORIG)); // 변경 버전만 따로(화면 찍기용)
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + 'KB');
