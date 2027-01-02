// 검토의 바탕: 수학교육 박사님과 만든 처음 파일(V9.1). 저장소에 처음 올린 그대로를 git에서 꺼낸다
const { execFileSync } = require('child_process');
const ORIG = execFileSync('git', ['show', '23a1a6e:cra/add-sub-cra.html'], { cwd: __dirname, encoding: 'utf8', maxBuffer: 1 << 26 });
// 분수부터의 [이전]: 박사님 자문을 담아 고쳐 온 덧셈·뺄셈 엔진(cra/add-sub-cra.html)
const PREV = require('fs').readFileSync(require('path').join(__dirname, '..', 'add-sub-cra.html'), 'utf8');
module.exports = { ORIG, PREV };
