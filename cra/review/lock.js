// 확정된 화면 지킴이: node cra/review/lock.js [살필 파일]
// 1) 검토에서 "절대 수정하지마"라고 확정한 단계가 확정본(그때의 커밋)과 똑같은지
//    - 그 유형의 모든 식에서 장면마다 화면의 글과 그림(HTML)을 견준다
//    - 대표 식은 여섯 가지 화면 크기에서 모든 요소의 모양(크기·색·글꼴·움직임)까지 견준다
// 2) 아직 검토하지 않은 유형은 박사님과 만든 처음 파일(V9.1)과 똑같은지
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { TYPES, kind } = require('./types.js');
const { CHANGES } = require('./changes.js');

const ALL = ['s1', 's1b', 's2', 's3a', 's3b', 's4'];
// 확정한 단계는 changes.js의 null. at은 확정본 커밋: 단계가 더 확정되면 검사를 통과한 새 커밋으로 옮긴다
// calm은 움직임만 새로 넣은 단계: 움직임이 끝난 모습이 확정본과 같아야 한다([다시 보기] 단추는 빼고 견준다)
// snug은 확정한 뒤에 부탁받아 여백을 줄인 커밋: 세로 701~750px의 모양은 그 커밋과 견준다
// first는 첫 물음만 확정한 단계: 뒤의 물음을 고쳐도 첫 물음은 그대로여야 한다. skip은 견주지 않는 장면
// 식은 한 자리 수로 만든 모든 식에서 pick으로 고르거나, 두 자리 수는 list로 적는다
const TENS = [10, 20, 30, 40, 50, 60, 70, 80, 90], ONES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const both = (A, B) => A.flatMap(a => B.flatMap(b => [`${a} + ${b}`, `${b} + ${a}`]));
// 유형 k의 0~99 두 수 식을 step개마다 하나씩 고르게 뽑는다
const two = (k, step) => Array.from({ length: 10000 }, (_, i) => `${Math.floor(i / 100)} + ${i % 100}`).filter(q => kind(q) === k).filter((_, i) => i % step === 0);
// 유형 k의 세 수 식(합이 99까지)을 고르게 뽑는다
const three = k => Array.from({ length: 1003 }, (_, i) => String(i * 997).padStart(6, '0').match(/../g).map(Number)).filter(l => l[0] + l[1] + l[2] < 100).map(l => l.join(' + ')).filter(q => kind(q) === k);
// 유형 k의 □ 식과 등호 식을 step개마다 하나씩
const box = (k, step) => [...Array.from({ length: 99 * 99 }, (_, i) => [Math.floor(i / 99) + 1, i % 99 + 1]).filter(([a, t]) => a < t).flatMap(([a, t]) => [`${a} + □ = ${t}`, `□ + ${a} = ${t}`, `${t} = ${a} + □`, `${t} = □ + ${a}`]),
  ...Array.from({ length: 1458 }, (_, i) => [Math.floor(i / 162) + 1, Math.floor(i / 18) % 9 + 1, i % 18 + 1]).filter(([a, b, c]) => c < a + b).flatMap(([a, b, c]) => [`${a} + ${b} = ${c} + □`, `${a} + ${b} = □ + ${c}`]),
  ...Array.from({ length: 7290 }, (_, i) => [Math.floor(i / 810) + 1, Math.floor(i / 9) % 90 + 10, i % 9 + 1]).filter(([t, b, n]) => t * 10 + n + b < 100).map(([t, b, n]) => `${t}□ + ${b} = ${t * 10 + n + b}`)].filter(q => kind(q) === k).filter((_, i) => i % step === 0);
// 유형 k의 세 자리끼리 식을 고르게 뽑는다
const hund = (k, step) => Array.from({ length: Math.ceil(810000 / step) }, (_, i) => i * step).map(i => `${100 + Math.floor(i / 900)} + ${100 + i % 900}`).filter(q => kind(q) === k);
// 세 자리 수와 두 자리·한 자리 수
const mixed = step => Array.from({ length: Math.ceil(180000 / step) }, (_, i) => i * step).map(i => [100 + Math.floor(i / 2) % 900, Math.floor(i / 1800), i % 2]).map(([a, b, turn]) => turn ? `${b} + ${a}` : `${a} + ${b}`).filter(q => kind(q) === '3+작은 수');
// □가 있는 세 자리 식
const wide = step => Array.from({ length: Math.ceil(404100 / step) }, (_, i) => i * step).map(i => [100 + Math.floor(i / 449) % 900, 1 + i % 449, i % 4]).filter(([t, k]) => k < t).map(([t, k, f]) => [`□ + ${k} = ${t}`, `${k} + □ = ${t}`, `${t} = □ + ${k}`, `${t} = ${k} + □`][f]);
// 두 자리 수가 있는 양쪽이 같은 식
const even = step => Array.from({ length: Math.ceil(98 * 98 * 98 / step) }, (_, i) => i * step).map(i => [1 + Math.floor(i / 9604), 1 + Math.floor(i / 98) % 98, 1 + i % 98, i % 2]).filter(([a, b, c]) => a + b < 100 && c < a + b && Math.max(a, b) > 9).map(([a, b, c, turn]) => `${a} + ${b} = ${turn ? `□ + ${c}` : `${c} + □`}`);
// 옳은 식인지 알아보기: 유형 k의 식을 step개마다 하나씩
const judge = (k, step) => Array.from({ length: Math.ceil(98 * 98 * 98 / step) }, (_, i) => i * step).map(i => [1 + Math.floor(i / 9604), 1 + Math.floor(i / 98) % 98, 1 + i % 98, i % 5]).filter(([a, b]) => a + b < 100)
  .map(([a, b, c, e]) => k === '등호 순서' ? [a, b, b, a] : [a, b, c, a + b - c + (k === '등호 틀림' ? [-3, -1, 1, 2, 12][e] : 0)]).filter(([a, b, c, d]) => d > 0 && c + d < 100).map(([a, b, c, d]) => `${a} + ${b} = ${c} + ${d}`).filter((q, i, l) => kind(q) === k && l.indexOf(q) === i);
// 두 수가 모두 1보다 큰 소수 한 자리 수: 받아올림이 있는 것(0) 없는 것(1) 합이 자연수인 것(2)
const tenth = (k, step) => Array.from({ length: 6400 }, (_, i) => [10 + Math.floor(i / 80), 10 + i % 80]).filter(([a, b]) => a % 10 && b % 10 && a + b < 100 && (a % 10 + b % 10 === 10 ? 2 : a % 10 + b % 10 < 10 ? 1 : 0) === k).filter((_, i) => i % step === 0).map(l => l.map(n => (n / 10).toFixed(1)).join(' + '));
// 두 수가 모두 1보다 작은 받아올림 있는 소수, 받아올림 없는 소수 두 자리 수
const small = ONES.flatMap(a => ONES.filter(b => a && b && a + b > 9).map(b => `0.${a} + 0.${b}`));
const cent = step => Array.from({ length: Math.ceil(810000 / step) }, (_, i) => i * step).map(i => [100 + Math.floor(i / 900), 100 + i % 900]).filter(([a, b]) => a % 10 && b % 10 && a % 10 + b % 10 < 10 && a % 100 + b % 100 < 100 && a + b < 1000).map(l => l.map(n => (n / 100).toFixed(2)).join(' + '));
// 받아올림이 있는 소수 두 자리 수(ten이 참이면 소수 둘째 자리의 합이 꼭 10)
const lift = (ten, step) => Array.from({ length: Math.ceil(810000 / step) }, (_, i) => i * step).map(i => [100 + Math.floor(i / 900), 100 + i % 900]).filter(([a, b]) => a % 10 && b % 10 && a + b < 1000 && (ten ? a % 10 + b % 10 === 10 : a % 10 + b % 10 !== 10 && (a % 10 + b % 10 > 10 || a % 100 + b % 100 > 99))).map(l => l.map(n => (n / 100).toFixed(2)).join(' + '));
// 한 자리 수와 두 자리 수가 섞인 소수: 1.5 + 0.25, 2.64 + 1.7
const uneven = step => Array.from({ length: Math.ceil(810000 / step) }, (_, i) => i * step).map(i => [100 + Math.floor(i / 900), 100 + i % 900, i % 2]).map(([a, b, t]) => [a - a % 10, b, t]).filter(([a, b]) => a % 100 && b % 10 && a + b < 1000).map(([a, b, t]) => [(a / 100).toFixed(1), (b / 100).toFixed(2)]).map((l, i) => (i % 2 ? l.reverse() : l).join(' + '));
// 자연수와 소수 한 자리 수(합이 100보다 작게)
const whole = step => Array.from({ length: Math.ceil(98901 / step) }, (_, i) => i * step).map(i => [1 + Math.floor(i / 999), 1 + i % 999, i % 2]).filter(([a, b]) => b % 10 && a * 10 + b < 1000).map(([a, b, t]) => t ? `${a} + ${b / 10}` : `${b / 10} + ${a}`);
// □가 있는 소수의 식(전체가 10보다 작게)
const hole = step => Array.from({ length: Math.ceil(810000 / step) }, (_, i) => i * step).map(i => [101 + Math.floor(i / 900), 1 + i % 900, i % 4]).filter(([t, k]) => k < t && (t % 100 || k % 100)).map(([t, k, f]) => [`□ + ${k / 100} = ${t / 100}`, `${k / 100} + □ = ${t / 100}`, `${t / 100} = □ + ${k / 100}`, `${t / 100} = ${k / 100} + □`][f]).filter(q => kind(q) === '□ 소수');
const ORDER = [...ALL.slice(0, 4), 'tab', 'col', 's3b', 's4']; // tab · col은 세 자리 □와 소수 □에만 있는 5·6단계
// 5·6·7단계의 차례만 바꾼 유형: 단계 번호를 적은 글은 빼고 견준다
const turn = html => html.replace(/[5-7]단계/g, '○단계');
const LOCKED = [
  { q: '5 + 2', name: '받아올림 없는 한 자리 덧셈', at: 'cd79093', pick: (a, b) => a && b && a + b < 10, look: ['5 + 2', '1 + 8', '3 + 4'] },
  { q: '9 + 8', name: '받아올림 있는 한 자리 덧셈', at: 'cd79093', pick: (a, b) => a + b > 10, look: ['9 + 8', '3 + 9', '7 + 7'] },
  { q: '6 + 4', name: '합이 10인 한 자리 덧셈', at: 'cd79093', pick: (a, b) => a + b === 10, look: ['6 + 4', '1 + 9', '5 + 5'] },
  { q: '5 + 0', name: '0을 더하기', at: 'cd79093', pick: (a, b) => (a > 0) !== (b > 0), look: ['5 + 0', '0 + 7', '9 + 0'] },
  { q: '2 + 4 + 3', name: '합이 9까지인 세 수', at: 'e05b3c8', snug: 'b3684fe', pick: (a, b, c) => a + b + c > 0 && a + b + c < 10, look: ['2 + 4 + 3', '1 + 1 + 6', '3 + 3 + 3'] },
  { q: '7 + 3 + 6', name: '앞의 두 수로 10', at: '8716258', snug: 'b3684fe', pick: (a, b, c) => a + b === 10, look: ['7 + 3 + 6', '1 + 9 + 9', '5 + 5 + 0'] },
  { q: '3 + 4 + 6', name: '뒤의 두 수로 10', at: '8716258', snug: 'b3684fe', pick: (a, b, c) => a + b !== 10 && b + c === 10, look: ['3 + 4 + 6', '9 + 9 + 1', '0 + 4 + 6'] },
  { q: '4 + 7 + 6', name: '양 끝의 두 수로 10', at: 'ca8da45', snug: 'b3684fe', pick: (a, b, c) => a + b !== 10 && b + c !== 10 && a + c === 10, look: ['4 + 7 + 6', '8 + 9 + 2', '4 + 0 + 6'] },
  { q: '3 + 4 + 5', name: '두 수로 10이 안 될 때', at: '4386dbf', snug: 'b3684fe', pick: (a, b, c) => kind([a, b, c].join(' + ')) === '세 수 10안됨', look: ['3 + 4 + 5', '0 + 5 + 6', '1 + 8 + 8'] },
  { q: '8 + 7 + 4', name: '앞의 두 수가 10을 넘을 때', at: '4386dbf', snug: 'b3684fe', pick: (a, b, c) => kind([a, b, c].join(' + ')) === '세 수 앞넘음', look: ['8 + 7 + 4', '9 + 9 + 0', '9 + 2 + 6'] },
  { q: '8 + 7 + 9', name: '10을 두 번 만들 때', at: '4386dbf', snug: 'b3684fe', pick: (a, b, c) => kind([a, b, c].join(' + ')) === '세 수 20', look: ['8 + 7 + 9', '2 + 9 + 9', '9 + 9 + 9'] },
  { q: '30 + 4', name: '몇십과 몇', at: '06afaf4', list: both(TENS, ONES), look: ['30 + 4', '7 + 90', '60 + 0'] },
  { q: '23 + 4', name: '받아올림 없는 두 자리 + 한 자리', at: 'bd1411c', list: two('2+1 없음', 7), look: ['23 + 4', '4 + 23', '98 + 1'] },
  { q: '20 + 50', name: '몇십끼리', at: 'dbac1c9', list: two('2+2 몇십', 1), look: ['20 + 50', '10 + 80'] },
  { q: '23 + 45', name: '받아올림 없는 두 자리끼리', at: 'bd1411c', list: [...two('2+2 없음', 11), '36 + 41'], look: ['23 + 45', '20 + 45', '81 + 11', '48 + 51'] },
  { q: '28 + 7', name: '받아올림 있는 두 자리 + 한 자리', at: 'bd1411c', list: two('2+1 일', 7), look: ['28 + 7', '7 + 28', '28 + 2'] },
  { q: '25 + 26', name: '받아올림 있는 두 자리끼리', at: 'bd1411c', list: [...two('2+2 일', 11), '25 + 26'], look: ['25 + 26', '25 + 25', '49 + 49'] },
  { q: '72 + 54', name: '십의 자리에서 받아올림', at: 'bd1411c', list: [...two('2+2 십', 23), '72 + 54'], look: ['72 + 54', '50 + 60', '99 + 90'] },
  { q: '67 + 58', name: '두 번 받아올림', at: 'bd1411c', list: [...two('2+2 일십', 23), '67 + 58'], look: ['67 + 58', '58 + 67', '99 + 99'] },
  { q: '43 + 57', name: '합이 100', at: 'bd1411c', list: two('2+2 합100', 1), look: ['43 + 57', '50 + 50', '10 + 90'] },
  { q: '96 + 8', name: '합이 100을 넘는 두 자리 + 한 자리', at: 'bd1411c', list: two('2+1 일십', 1), look: ['96 + 8', '8 + 96', '1 + 99'] },
  { q: '15 + 23 + 14', name: '두 자리 세 수', at: 'b3684fe', list: [...three('세 수 두 자리'), '15 + 23 + 14'], look: ['15 + 23 + 14', '29 + 39 + 28', '10 + 20 + 30'] },
  { q: '33 + 25 + 2', name: '두 자리와 한 자리가 섞인 세 수', at: 'b3684fe', list: [...three('세 수 섞임'), '33 + 25 + 2'], look: ['33 + 25 + 2', '3 + 4 + 20', '58 + 7 + 8'] },
  { q: '4 + □ = 6', name: '□가 있는 식', at: 'da07347', list: box('□ 한 자리', 1), look: ['4 + □ = 6', '1 + □ = 9'] },
  { q: '6 + □ = 10', name: '10이 되는 □', at: 'da07347', list: box('□ 10', 1), look: ['6 + □ = 10', '9 + □ = 10'] },
  { q: '8 = 6 + □', name: '등호가 앞에 있는 식', at: 'da07347', list: [...new Set(['8 = 6 + □', ...box('□ 등호 앞', 1).filter(q => parseInt(q) < 20).filter((_, i) => i % 3 === 0), ...box('□ 등호 앞', 47)])], look: ['8 = 6 + □', '19 = □ + 7', '85 = 27 + □'] },
  { q: '15 + □ = 23', name: '두 자리 □', at: 'da07347', list: [...box('□ 두 자리', 23), '15 + □ = 23'], look: ['15 + □ = 23', '6 + □ = 99', '58 + □ = 60'] },
  { q: '□ + 31 = 44', name: '□가 맨 앞에 있는 식', at: 'da07347', list: [...box('□ 맨 앞', 23), '□ + 31 = 44'], look: ['□ + 31 = 44', '□ + 2 = 5', '□ + 9 = 98'] },
  { q: '8 + 5 = 10 + □', name: '양쪽이 같은 식', at: 'da07347', list: [...box('등호 한 자리', 7), '8 + 5 = 10 + □'], look: ['8 + 5 = 10 + □', '2 + 5 = 5 + □', '3 + 4 = □ + 6'] },
  { q: '1□ + 16 = 32', name: '일의 자리 숫자가 □', at: 'da07347', list: [...box('□ 일의 자리', 23), '1□ + 16 = 32'], look: ['1□ + 16 = 32', '4□ + 45 = 91', '2□ + 50 = 79'] },
  { q: '123 + 456', name: '받아올림 없는 세 자리 수', at: 'bd1411c', list: [...hund('3+3 없음', 1009), '123 + 456'], look: ['123 + 456', '200 + 300', '523 + 304'] },
  { q: '128 + 345', name: '일의 자리에서 받아올림하는 세 자리 수', at: 'bd1411c', list: [...hund('3+3 일', 1009), '128 + 345'], look: ['128 + 345', '505 + 205', '409 + 301'] },
  { q: '793 + 142', name: '십의 자리에서 받아올림하는 세 자리 수', at: 'bd1411c', list: [...hund('3+3 십', 1009), '793 + 142'], look: ['793 + 142', '250 + 150', '190 + 390'] },
  { q: '366 + 902', name: '백의 자리에서 받아올림하는 세 자리 수', at: 'bd1411c', list: [...hund('3+3 백', 2003), '366 + 902'], look: ['366 + 902', '500 + 500', '813 + 975'] },
  { q: '338 + 498', name: '두 번 받아올림하는 세 자리 수', at: 'bd1411c', list: [...hund('3+3 두 번', 3001), '338 + 498'], look: ['338 + 498', '456 + 144', '990 + 990'] },
  { q: '678 + 549', name: '세 번 받아올림하는 세 자리 수', at: 'bd1411c', list: [...hund('3+3 세 번', 2003), '678 + 549'], look: ['678 + 549', '999 + 999', '456 + 544'] },
  { q: '405 + 87', name: '자리 수가 다른 덧셈', at: 'bd1411c', list: [...mixed(1009), '405 + 87', '87 + 405', '398 + 7', '300 + 5'], look: ['405 + 87', '7 + 398', '960 + 87'] },
  { q: '□ + 399 = 618', name: '세 자리 □', at: '069766d', now: turn, list: [...wide(3001), '□ + 399 = 618', '618 = 399 + □'], look: ['□ + 399 = 618', '205 + □ = 300', '700 = □ + 350'] },
  { q: '28 + 15 = 30 + □', name: '양쪽이 같은 식, 두 자리', at: 'da07347', list: [...even(1499), '28 + 15 = 30 + □', '60 + 30 = 40 + □'], look: ['28 + 15 = 30 + □', '5 + 38 = □ + 20', '60 + 30 = 40 + □'] },
  { q: '28 + 15 = 15 + 28', name: '순서만 바뀐 식', at: 'da07347', list: [...judge('등호 순서', 4999), '28 + 15 = 15 + 28'], look: ['28 + 15 = 15 + 28', '3 + 40 = 40 + 3'] },
  { q: '28 + 15 = 30 + 13', name: '두 수가 바뀐 옳은 식', at: 'da07347', list: [...judge('등호 옳음', 3001), '28 + 15 = 30 + 13'], look: ['28 + 15 = 30 + 13', '19 + 45 = 20 + 44'] },
  { q: '13 + 24 = 14 + 25', name: '옳지 않은 식', at: 'da07347', list: [...judge('등호 틀림', 3001), '13 + 24 = 14 + 25'], look: ['13 + 24 = 14 + 25', '48 + 27 = 51 + 27'] },
  { q: '1.2 + 2.3', name: '소수 한 자리', at: '0908d11', list: tenth(1, 7), look: ['1.2 + 2.3', '8.1 + 1.8'] },
  { q: '1.7 + 1.5', name: '소수 한 자리, 받아올림', at: '0908d11', list: tenth(0, 7), look: ['1.7 + 1.5', '4.7 + 4.5'] },
  { q: '1.4 + 2.6', name: '합이 자연수인 소수', at: '0908d11', list: tenth(2, 3), look: ['1.4 + 2.6', '5.6 + 2.4'] },
  { q: '0.7 + 0.6', name: '1보다 작은 소수, 받아올림', at: '0908d11', list: small, look: ['0.7 + 0.6', '0.4 + 0.6'] },
  { q: '5.14 + 3.31', name: '소수 두 자리', at: '0908d11', list: [...cent(1009), '5.14 + 3.31'], look: ['5.14 + 3.31', '1.11 + 8.88'] },
  { q: '1.78 + 2.56', name: '소수 두 자리, 받아올림', at: '0908d11', list: [...lift(false, 4001), '1.78 + 2.56'], look: ['1.78 + 2.56', '4.99 + 2.98'] },
  { q: '6.54 + 1.26', name: '합의 끝자리가 0인 소수', at: '0908d11', list: [...lift(true, 1009), '6.54 + 1.26', '1.25 + 2.75'], look: ['6.54 + 1.26', '1.25 + 2.75'] },
  { q: '1.5 + 0.25', name: '소수점 아래 자리 수가 다른 소수', at: '0908d11', list: [...uneven(1009), '1.5 + 0.25'], look: ['1.5 + 0.25', '2.64 + 1.7'] },
  { q: '38 + 49.9', name: '자연수와 소수', at: 'ff382a4', list: [...whole(499), '38 + 49.9', '49.9 + 38', '6 + 3.4'], look: ['38 + 49.9', '49.9 + 38', '20 + 4.5'] },
  { q: '□ + 2.54 = 4.17', name: '□가 있는 소수', at: 'e67785c', now: turn, list: [...hole(499), '□ + 2.54 = 4.17', '□ + 1.29 = 1.6'], look: ['□ + 2.54 = 4.17', '2.54 + □ = 5', '□ + 0.11 = 3.3'] },
].map(L => ({ ...L, name: `${L.q} (${L.name})`, stages: ORDER.filter(s => CHANGES[L.q][s] === null || (L.calm || []).includes(s)), part: Object.values(CHANGES[L.q]).some(c => c !== null) }));
Object.keys(CHANGES).forEach(q => { if (Object.values(CHANGES[q]).includes(null) && !LOCKED.some(L => L.q === q)) throw Error('지킬 확정본이 없는 유형: ' + q); });
const ORIG = '23a1a6e:cra/add-sub-cra.html';
const SIZES = [[402, 685], [402, 556], [375, 540], [820, 1100], [320, 720], [360, 640]];

const ROOT = path.join(__dirname, '..', '..'), NOW = path.resolve(process.argv[2] || path.join(ROOT, 'cra', 'add-cra.html'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-'));
const old = ref => {
  const f = path.join(tmp, ref.replace(/\W/g, '_') + '.html');
  if (!fs.existsSync(f)) fs.writeFileSync(f, execFileSync('git', ['show', ref], { cwd: ROOT, maxBuffer: 1 << 28 }));
  return f;
};

// 페이지 안에서: 식마다, 단계마다, 장면마다, 상태마다 화면을 모은다
const collect = ({ list, stages, look, part, first = [], calm = [] }) => {
  performance.now = () => 0; Date.now = () => 0; // 맥박을 이어 주는 값(--beat)이 시각에 따라 달라지지 않게 한다
  const seed = () => { let z = 7; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647; };
  const out = {}, bank = new Map(), code = s => bank.get(s) ?? (bank.set(s, bank.size), bank.size - 1); // 되풀이되는 모양 글은 한 번만 담고 번호로 적는다
  // 물려받은 변수와, 폭·높이를 이름만 바꿔 되풀이하는 성질은 뺀다
  // 세로 701~750px에서 여백을 줄이는 표시. 글도 그림도 아니라서 뺀다
  const SNUG = /^(mbox q) (duo|snug)$/;
  const skip = /^--|^(min-|max-)?(inline|block)-size$|-(block|inline)(-|$)/;
  const styles = box => {
    const r = [], name = e => (e.getAttribute('class') || '').replace(SNUG, '$1');
    for (const e of [box, ...box.querySelectorAll('*')]) for (const ps of [null, '::before', '::after']) {
      const c = getComputedStyle(e, ps);
      if (ps && (c.content === 'none' || c.content === 'normal')) continue;
      const s = [];
      for (let i = 0; i < c.length; i++) if (!skip.test(c[i])) s.push(c[i] + ':' + c.getPropertyValue(c[i]));
      r.push(e.tagName + '.' + name(e) + (ps || '') + ' ' + s.sort().join(';'));
    }
    return r;
  };
  for (const q of list) {
    try {
      seed(); MonsterdyCRABridge.openWrongAnswer(q, '', { studentMode: true }); state.misIntroOpen = false;
      const open = getAllowedStages();
      if (!look) out[q + '|여는 단계'] = JSON.stringify(part ? open.filter(s => stages.includes(s)) : open); // 일부만 확정한 유형은 다른 단계가 늘거나 줄 수 있다
      for (const s of [...stages, ...first]) {
        state.stage = s; seed(); resetPlay();
        let n; try { n = getSc().steps.length; } catch (e) { continue; }
        for (let i = 0; i <= (first.includes(s) ? 0 : n); i++) {
          const step = getSc().steps[i], ids = step && step.drag ? getDragConfig(step.drag).pieces.map((p, k) => /^point/.test(step.drag) ? '+' + p.sort + k : p.id) : []; // 소수 □는 놓은 차례를 +h0, +r1로 적는다
          const modes = i === n ? ['끝'] : step.drag ? ['처음', ...ids.slice(0, 3).map((_, k) => '놓기' + (k + 1)), '다 놓음'] : step.action ? ['처음', '누른 뒤'] : ['처음', '힌트', '쓰는 중', '틀림'];
          for (const m of modes) {
            seed(); resetPlay(); state.cur = i; state.maxSolved = i; state.over = m === '끝'; state.animKey++;
            state.acted = m === '누른 뒤'; state.showVertHint = m === '힌트'; state.typed = m === '쓰는 중' ? '1' : ''; state.wrongShow = m === '틀림' ? '9' : '';
            const put = m === '다 놓음' ? ids : m.startsWith('놓기') ? ids.slice(0, +m.slice(2)) : [];
            if (put.length && state.dragPlaced) { state.dragPlaced.clear(); put.forEach(id => state.dragPlaced.add(id)); }
            if (calm.includes(s)) state.played = new Proxy({}, { get: () => -1 }); // 한 번만 재생하는 움직임을 이미 본 것으로
            render();
            const box = document.querySelector('.mbox');
            if (calm.includes(s)) box.querySelectorAll('[data-replay]').forEach(e => e.remove());
            if (first.includes(s)) box.querySelector('.spk-prog-row').remove(); // 물음 수가 적힌 진행 표시
            out[`${q}|${s}-${i === n ? '끝' : i + 1} ${m}`] = look ? styles(box).map(code) : box.outerHTML.replace(/^(<div class="mbox q) (duo|snug)"/, '$1"').replace(/ data-(k|ak|vkey)="[^"]*"/g, '').replace(/\s+/g, ' ');
          }
        }
      }
    } catch (e) { throw Error(q + ' ' + state.stage + ' ' + e.message); }
  }
  if (look) for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (e) { continue; } for (const r of rs) if (r.type === CSSRule.KEYFRAMES_RULE) out['움직임|' + r.name] = [code(r.cssText)]; }
  return { out, bank: [...bank.keys()] };
};

(async () => {
  const b = await chromium.launch();
  const run = async (file, arg, [w, h] = [402, 685]) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }), er = [];
    p.on('pageerror', e => er.push(e.message));
    await p.route(/^https?:/, r => r.abort()); // 웹 글꼴이 늦게 와서 크기가 달라지지 않게 한다
    await p.goto('file://' + file);
    await p.addStyleTag({ content: '.sim-bar,.sim-drawer,.custom-prob-bar{display:none!important}.game-viewport{height:100dvh!important}' });
    const { out, bank } = await p.evaluate(collect, arg);
    await p.close();
    if (er.length) throw Error(er[0]);
    for (const k in out) if (Array.isArray(out[k])) out[k] = out[k].map(i => bank[i]);
    return out;
  };
  // 글자 폭을 잴 때 생기는 0.05px까지의 오차는 같은 것으로 본다
  const NUM = /-?\d+(\.\d+)?/g, near = (x, y) => {
    if (x === y) return true;
    if (typeof x !== 'string' || typeof y !== 'string' || x.replace(NUM, '#') !== y.replace(NUM, '#')) return false;
    const a = x.match(NUM), b = y.match(NUM);
    return a.every((n, i) => Math.abs(n - b[i]) <= 0.05);
  };
  const same = (x, y) => Array.isArray(x) && Array.isArray(y) ? x.length === y.length && x.every((s, i) => near(s, y[i])) : x === y;
  let bad = 0;
  const diff = (was, now, label, extra) => {
    // 움직임(@keyframes)은 새로 더한 것은 괜찮고, 있던 것이 바뀌면 안 된다. 바뀌거나 없어져도 되는 것은 이 장면들 어디에도 쓰이지 않는 것뿐이고, 그 이름을 적어 준다
    const used = new Set(Object.values(was).flatMap(v => Array.isArray(v) ? v.flatMap(s => (s.match(/animation-name:([^;]+)/) || ['', ''])[1].split(', ')) : []));
    const gone = Object.keys(was).filter(k => k.startsWith('움직임|') && !(k in now) && !used.has(k.slice(4)));
    const keys = Object.keys(was).filter(k => !gone.includes(k)).concat(Object.keys(now).filter(k => !(k in was) && !k.startsWith('움직임|')));
    const idle = keys.filter(k => k.startsWith('움직임|') && !used.has(k.slice(4)) && !same(was[k], now[k]));
    const wrong = keys.filter(k => !idle.includes(k) && !same(was[k], now[k]));
    if (gone.length) extra = (extra || '') + ` · 이 장면들에 쓰이지 않던 움직임 ${gone.length}개는 없어짐(${gone.map(k => k.slice(4)).join(', ')})`;
    if (idle.length) extra = (extra || '') + ` · 이 장면들에 쓰이지 않는 움직임 ${idle.length}개는 바뀜(${idle.map(k => k.slice(4)).join(', ')})`;
    bad += wrong.length;
    console.log(`${wrong.length ? '✗' : '✓'} ${label}: ${keys.length}장면${extra || ''}${wrong.length ? ` 가운데 ${wrong.length}장면이 다름` : ' 모두 똑같음'}`);
    for (const k of (process.env.ALL ? wrong.filter((k, i) => wrong.findIndex(w => w.split("|")[0] === k.split("|")[0]) === i) : wrong).slice(0, 4)) {
      let x = was[k], y = now[k];
      if (Array.isArray(x) && Array.isArray(y)) { const i = Math.max(0, x.findIndex((s, j) => !near(s, y[j]))); x = x[i] || ''; y = y[i] || ''; }
      x = String(x); y = String(y); let i = 0; while (x[i] === y[i] && i < x.length) i++;
      console.log(`   ${k}\n     확정: …${x.slice(Math.max(0, i - 60), i + 90)}\n     지금: …${y.slice(Math.max(0, i - 60), i + 90)}`);
    }
  };
  // 한 자리 수 n개를 고르는 모든 경우
  const sets = n => n ? sets(n - 1).flatMap(l => Array.from({ length: 10 }, (_, x) => [...l, x])) : [[]];
  const jobs = [];
  for (const L of LOCKED) {
    const was = old(L.at + ':cra/add-cra.html'), list = L.list || sets(L.pick.length).filter(l => L.pick(...l)).map(l => l.join(' + '));
    const pass = async (...a) => { const o = await run(...a); for (const k in o) { if (L.skip && L.skip.test(k)) delete o[k]; else if (L.now && typeof o[k] === 'string') o[k] = L.now(o[k]); } return o; };
    jobs.push(async () => { const arg = { list, stages: L.stages, part: L.part, first: L.first, calm: L.calm }; diff(await pass(was, arg), await pass(NOW, arg), `${L.name} ${L.stages.length === 6 ? '모든 단계' : L.stages.map(s => (L.stages.includes('tab') ? ORDER : ALL).indexOf(s) + 1).join('·') + '단계'}${L.first ? '와 3단계 첫 물음' : ''} · 글과 그림`, ` · 식 ${list.length}개`); });
    for (const sz of SIZES) jobs.push(async () => { const was = old((L.snug && sz[1] > 700 && sz[1] < 751 ? L.snug : L.at) + ':cra/add-cra.html'); const arg = { list: L.look, stages: L.stages, first: L.first, calm: L.calm, look: true }; diff(await pass(was, arg, sz), await pass(NOW, arg, sz), `${L.name} · 모양 ${sz.join('×')}`); });
  }
  for (const half of [0, 1]) jobs.push(async () => {
    const f = old(ORIG), src = fs.readFileSync(f, 'utf8'), A = src.indexOf('const ALL_ELEM_CASES = [');
    const cases = [...src.slice(A, src.indexOf('\n];', A)).matchAll(/q:\s*'([^']+)'/g)].map(m => m[1]);
    const seen = new Set(Object.keys(CHANGES).map(q => kind(q)));
    const list = [...new Set([...TYPES.map(t => t.expr), ...cases])].filter(q => !seen.has(kind(q))).filter((_, i) => i % 2 === half);
    const arg = { list, stages: ALL };
    diff(await run(f, arg), await run(NOW, arg), `아직 검토하지 않은 유형 = 처음 파일 (${half + 1}/2)`, ` · 식 ${list.length}개`);
  });
  jobs.unshift(...jobs.splice(-2)); // 오래 걸리는 것부터
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await jobs.shift()(); }));
  await b.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(bad ? `확정한 화면 ${bad}곳이 바뀌었습니다.` : '확정한 화면은 하나도 바뀌지 않았습니다.');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('멈춤', e.message); process.exit(1); });
