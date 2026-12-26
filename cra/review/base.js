// 검수의 바탕: 수학교육 박사님과 만든 처음 파일(V9.1). 저장소에 처음 올린 그대로를 git에서 꺼낸다
const { execFileSync } = require('child_process');
const ORIG = execFileSync('git', ['show', '23a1a6e:cra/add-sub-cra.html'], { cwd: __dirname, encoding: 'utf8', maxBuffer: 1 << 26 });
// from에서 to 앞까지를 잘라 온다. from은 처음 파일에 꼭 한 번 나와야 한다
const cut = (from, to) => {
  const a = ORIG.indexOf(from);
  if (a < 0 || ORIG.indexOf(from, a + 1) >= 0) throw Error('한 번 나오지 않는 글: ' + from.slice(0, 60));
  const b = ORIG.indexOf(to, a);
  if (b < 0) throw Error('끝을 못 찾음: ' + to.slice(0, 60));
  return ORIG.slice(a, b);
};
module.exports = { ORIG, cut };
