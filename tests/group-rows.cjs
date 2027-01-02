// 이야기 곱셈 풀이 그림: 7~9묶음도 빠짐없이 그려지고, 남는 낱개 수도 맞는지 봐요 (node tests/group-rows.cjs)
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const from=html.indexOf(' groupRows('),to=html.indexOf('\n bar(n,d',from);assert(from>0&&to>from);
const box={};vm.createContext(box);vm.runInContext('globalThis.M={'+html.slice(from,to)+'};',box);
const count=s=>(s.match(/M/g)||[]).length;
for(let g=2;g<=9;g++)for(let each=2;each<=9;each++)for(let loose=0;loose<=9;loose++){
 const svg=box.M.groupRows(g,each,loose),d=[...svg.matchAll(/<path d="([^"]*)"/g)].map(m=>m[1]);
 assert.equal(count(d[0]),g,`묶음 ${g}`);assert.equal(count(d[1]),g*each,`점 ${g}x${each}`);
 assert.equal(d[2]?count(d[2]):0,loose,`낱개 ${loose}`);assert.equal(svg.includes('낱개'),loose>0);
 assert(svg.length<=3000,'오답 노트에 저장할 수 있는 길이');}
for(const id of ['4j','20f'])assert(new RegExp(`^sk\\('${id}'[\\s\\S]{0,900}?m:MODEL\\.groupRows\\(`,'m').test(html),id);
console.log('group-rows: PASS');
