// 검토의 바탕: 수학교육 박사님과 만든 처음 파일(V9.1). 저장소에 처음 올린 그대로를 git에서 꺼낸다
const { execFileSync } = require('child_process');
const ORIG = execFileSync('git', ['show', '23a1a6e:cra/add-sub-cra.html'], { cwd: __dirname, encoding: 'utf8', maxBuffer: 1 << 26 });
module.exports = { ORIG };
