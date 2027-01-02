// 미니게임 올해 순위: 올해 기록은 0점부터 따로 쌓이고, 역대 최고와 예전 순위(arcade_lb)는 그대로 남는지 확인해요
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require.resolve('../modules/town/arcade.js'),'utf8');
const part=src.slice(src.indexOf('const GM_YEAR='),src.indexOf('function townGmOver('));
const meta={arcade:{best:5000,g:{calc:55,beath:0}}};
const api=new Function('townMeta',part+';return {GM_YEAR,gmBest,gmBestAll,gmKeepBest};')(()=>meta);
const yk='y'+api.GM_YEAR;

// 예전 기록이 있어도 올해는 0점, 보기만 해서는 저장에 아무것도 안 생겨요
assert.equal(api.gmBest('jump'),0);assert.equal(api.gmBest('calc'),0);assert.equal(meta.arcade[yk],undefined);
assert.equal(api.gmBestAll('jump'),5000);assert.equal(api.gmBestAll('calc'),55);
// 올해 첫 기록은 예전보다 낮아도 새 기록, 역대 최고는 그대로
assert.equal(api.gmKeepBest('jump',300),true);assert.equal(api.gmBest('jump'),300);assert.equal(meta.arcade.best,5000);
assert.equal(api.gmKeepBest('jump',200),false);assert.equal(api.gmBest('jump'),300);
assert.equal(api.gmKeepBest('calc',0),false);
// 예전보다 높으면 역대 최고도 함께 올라요 (점프 업적이 arcade.best를 봐요)
assert.equal(api.gmKeepBest('calc',90),true);assert.equal(meta.arcade.g.calc,90);assert.equal(api.gmBest('calc'),90);
assert.equal(api.gmKeepBest('beath',1e7),true);assert.equal(api.gmBest('beath'),99999);
// 저장이 깨져 있어도 0점으로 시작
meta.arcade[yk]=[1];assert.equal(api.gmBest('calc'),0);meta.arcade[yk]='x';assert.equal(api.gmBest('calc'),0);
assert.equal(api.gmKeepBest('calc',10),true);assert.deepEqual(meta.arcade[yk],{calc:10});
// 예전 순위에는 읽지도 쓰지도 않아요
assert(!/F\.(doc|collection)\(db,'arcade_lb'/.test(src));
assert(/F\.collection\(db,'arcade_year',String\(GM_YEAR\),kind\)/.test(src)&&/F\.doc\(db,'arcade_year',String\(GM_YEAR\),kind,uid\)/.test(src));
console.log('arcade-year: PASS');
