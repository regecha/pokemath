// 검토 페이지 만들기: node cra/review/make.js [폴더]
//  폴더에 index.html(틀) · before.html(처음 버전) · before2.html(분수의 이전 버전) · after.html(변경 버전)을 만든다 → 비공개 페이지로 올린다
//  cra/review.html은 같은 페이지를 파일 하나로 묶은 것(깃허브에서 바로 열기용. 멘트는 그 폰에만 남는다)
const fs = require('fs'), path = require('path');
const { ORIG, PREV } = require('./base.js'), { GROUPS } = require('./types.js'), { CHANGES, NOW, LACK, START } = require('./changes.js');
const NEW = fs.readFileSync(path.join(__dirname, '..', 'add-cra.html'), 'utf8');
const js = x => JSON.stringify(x).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

// 엔진에 덧붙이는 것: 검수용 윗줄을 숨기고, 바깥 틀이 고른 장면을 연다
const bridge = function () {
  function go(d) {
    if (!state.studentMode || state.prob !== 'dyn' || !DYN_CTX || DYN_CTX.p.qText !== d.expr) MonsterdyCRABridge.openWrongAnswer(d.expr, '', { studentMode: true });
    state.misIntroOpen = false; state.view = 'play'; state.stage = d.stage; resetPlay();
    // 두 버전은 장면 수가 다를 수 있다
    var l = getSc().steps, i = Math.min(d.cur || 0, l.length - 1);
    state.cur = i; state.maxSolved = Math.min(Math.max(i, d.max || 0), l.length); state.over = !!d.over; state.acted = !!(d.acted && l[i].action); state.animKey++; render();
  }
  function now() { return { expr: DYN_CTX && DYN_CTX.p ? DYN_CTX.p.qText : '', stage: state.stage, cur: state.cur, max: state.maxSolved, over: state.over, acted: state.acted }; }
  var last = '', on = false, say = function (m) { m.ns = 'cra'; parent.postMessage(m, '*'); };
  function tell() { var n = on ? JSON.stringify(now()) : ''; if (n !== last) { last = n; say({ now: JSON.parse(n) }); } }
  addEventListener('message', function (e) { if (e.source !== parent || !e.data || e.data.ns !== 'cra' || !e.data.go) return; go(e.data.go); on = true; last = ''; tell(); });
  setInterval(tell, 250); say({ ready: true });
};
const engine = html => {
  const at = html.lastIndexOf('</body>');
  return html.slice(0, at) + '<style>.sim-bar,.sim-drawer,.custom-prob-bar{display:none!important}.game-viewport{height:100dvh!important}</style>\n<script>(' + bridge + ')();</script>\n' + html.slice(at);
};
const page = src => {
  let s = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
  for (const [k, v] of [['TYPES*/[]', GROUPS.map(([g, l]) => [g, l.map(t => t.slice(0, 2))])], ['CHANGES*/{}', CHANGES], ['NOW*/[]', NOW], ['START*/{}', START], ['LACK*/{}', LACK], ["SRC*/['before.html', 'after.html', 'before2.html']", src]]) {
    if (s.split('/*' + k).length !== 2) throw Error('틀에 없는 자리: ' + k);
    s = s.split('/*' + k).join(js(v));
  }
  return s;
};
const known = GROUPS.flatMap(([, l]) => l.map(t => t[0]));
Object.keys(CHANGES).forEach(e => { if (!known.includes(e)) throw Error('목록에 없는 유형: ' + e); });
if (!NOW.length || Object.keys(CHANGES).slice(-NOW.length).join() !== NOW.join()) throw Error('지금 검토하는 유형은 맨 끝에 차례대로: ' + NOW);

const names = ['before.html', 'after.html', 'before2.html'], files = [engine(ORIG), engine(NEW), engine(PREV)], one = path.join(__dirname, '..', 'review.html'), dir = process.argv[2];
fs.writeFileSync(one, page(files));
if (dir) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(names));
  names.forEach((n, i) => fs.writeFileSync(path.join(dir, n), files[i]));
}
console.log(one, (fs.statSync(one).size / 1024).toFixed(0) + 'KB', dir || '');
