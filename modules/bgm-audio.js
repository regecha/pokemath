/* ============================================================================
 * 몬스터디 배경음악 mp3 표 (modules/bgm-audio.js)
 * - audio/bgm/ 에 넣은 mp3를 어느 곡 자리에 쓸지 아래 표에 적어요. 재생은 modules/sound.js 의 MUS 가 해요.
 * - 표에 있는 곡은 mp3가 먼저 나와요. 표에 없거나 못 받으면(인터넷 끊김 등) snd/ 폴더의 같은 자리 곡이 대신 나와요.
 * - loopStart · loopEnd (초): loopEnd까지 듣고 loopStart로 돌아가요. 박자가 밀리지 않고 앞뒤 소리가 비슷한 자리를 재서 적었어요.
 *   안 적으면 소리가 끝나는 곳까지 듣고 처음부터 다시 나와요. 이음매는 MUS가 0.09초 겹쳐서 매끈하게 이어요.
 * - mp3를 다른 곡으로 바꾸면 그 줄의 loopStart · loopEnd 를 지우고, index.html 의 bgm-audio.js?v= 숫자를 올려 주세요.
 * - 리듬 미니게임은 박자를 맞춰야 해서 제 음악을 그대로 써요.
 * - 이 파일은 index.html 에서 modules/sound.js 바로 다음에 읽어야 해요 (첫 곡부터 mp3로 나오게).
 * ============================================================================ */
(function initMonstudyAudioBgm() {
  'use strict';

  if (typeof MUS === 'undefined' || !MUS.mp3 || window.MonstudyBGM) return;
  const VER = (/[?&]v=([\w.]+)/.exec((document.currentScript && document.currentScript.src) || '') || [])[1] || '';

  const AUDIO_BGM_MAP = {
    // --- 장소 곡: 끝까지 듣고 잠깐 쉬었다가 다음 곡이 나와요 (어디서 어떤 곡을 돌려 듣는지는 index.html 의 BGM_POOL) ---
    adventure: { src: 'audio/bgm/adventure.mp3', vol: 1.00 },                                     // 홈
    town:      { src: 'audio/bgm/town.mp3',      vol: 1.00, loopStart: 0.150,  loopEnd: 36.721 }, // 마을 (16마디)
    study:     { src: 'audio/bgm/study.mp3',     vol: 1.00 },                                     // 오늘의 훈련
    lab:       { src: 'audio/bgm/lab.mp3',       vol: 0.95, loopEnd: 123.490 },                   // 덱 · 도감 · 나
    stadium:   { src: 'audio/bgm/stadium.mp3',   vol: 1.00 },                                     // 배틀리그 · 레이드 결과

    // --- 전투 곡: 쉬지 않고 되풀이해요 ---
    battle:    { src: 'audio/bgm/battle.mp3',    vol: 1.00, loopStart: 15.530, loopEnd: 80.609 },
    wild:      { src: 'audio/bgm/wild.mp3',      vol: 1.00, loopStart: 1.990,  loopEnd: 140.474 },
    gym:       { src: 'audio/bgm/gym.mp3',       vol: 1.00, loopStart: 13.390, loopEnd: 134.382 }, // 체육관 관장 8명 (한 명만 바꾸려면 gym0 ~ gym7 줄을 따로 적어요)
    boss:      { src: 'audio/bgm/boss.mp3',      vol: 1.05, loopStart: 26.880, loopEnd: 86.621 },  // 보스전 · 우리 반 레이드
    boss2:     { src: 'audio/bgm/boss2.mp3',     vol: 1.05, loopStart: 19.080, loopEnd: 70.279 },  // 보스 체력이 25% 이하일 때
    pvp:       { src: 'audio/bgm/pvp.mp3',       vol: 0.92, loopStart: 0.300,  loopEnd: 146.752 },
    hack:      { src: 'audio/bgm/hack.mp3',      vol: 1.00, loopStart: 20.960, loopEnd: 59.056 },
    hackL:     { src: 'audio/bgm/hack.mp3',      vol: 1.05, loopStart: 20.960, loopEnd: 59.056, rate: 1.15 }, // 마지막 30초

    // --- 추후 스토리/외전 MP3 완성 시 주석 해제 (sc0_i ~ sc7_i 는 그 이야기의 전투 곡) ---
    // sc0: { src: 'audio/bgm/sc0.mp3', vol: 1.00 },
    // sc1: { src: 'audio/bgm/sc1.mp3', vol: 1.00 },
    // sc2: { src: 'audio/bgm/sc2.mp3', vol: 1.00 },
    // sc3: { src: 'audio/bgm/sc3.mp3', vol: 1.00 },
    // sc4: { src: 'audio/bgm/sc4.mp3', vol: 1.00 },
    // sc5: { src: 'audio/bgm/sc5.mp3', vol: 1.00 },
    // sc6: { src: 'audio/bgm/sc6.mp3', vol: 1.00 },
    // sc7: { src: 'audio/bgm/sc7.mp3', vol: 1.00 },
  };

  // 관장 8명은 gym 곡을 같이 써요 (챔피언 gym8 · 사천왕 gym9~12 · 마스터 gym13 은 snd/ 의 제 곡)
  const map = Object.assign({}, AUDIO_BGM_MAP);
  for (let i = 0; i < 8; i++) if (!map['gym' + i]) map['gym' + i] = map.gym;
  MUS.mp3(map, VER);

  /* ── 보스가 발악하면(체력 25% 이하) boss2 곡으로 ── 협동 보스전 · 우리 반 레이드. 한 번 바뀌면 그 전투가 끝날 때까지 그대로예요 */
  let rage = null;
  function bossHp() { // 남은 체력 비율. 보스가 여러 마리면 가장 많이 남은 보스 기준
    if (document.body.classList.contains('raidOn')) {
      const el = document.getElementById('raidHostHpFill') || document.getElementById('raidStuHpFill');
      const p = el ? parseFloat(el.style.width) : NaN;
      return isFinite(p) ? p / 100 : 1;
    }
    if (typeof B === 'undefined' || !B || !B.coop || B.over || !B.foe) return 1;
    const l = (B.foe.board || []).filter(u => u && u.hp > 0 && u.max > 0);
    return l.length ? Math.max.apply(null, l.map(u => u.hp / u.max)) : 1;
  }
  const got = () => { const e = SND.E.boss2; return !!e && !!(e.bytes || e.buf); }; // 아직 못 받았으면 듣던 곡 그대로
  const fightId = () => document.body.classList.contains('raidOn') ? 'raid' : (typeof B !== 'undefined' && B) || null;
  function bossRage() { // index.html 의 bossBgm() 이 물어봐요
    if (bossHp() <= 0.25 && got()) { rage = fightId(); return true; }
    return !!rage && rage !== 'raid' && rage === fightId();
  }
  setInterval(() => {
    try {
      if (MUS.want !== 'boss') return;
      const hp = bossHp();
      if (hp <= 0.5 && !got()) MUS.load('boss2'); // 절반쯤 줄면 미리 받아 둬요
      if (hp <= 0.25 && got()) startBgm();
    } catch (e) {}
  }, 500);

  // 콘솔에서 곡을 들어 볼 때: MonstudyBGM.test('gym') · 받아 두기: MonstudyBGM.preload('gym')
  window.MonstudyBGM = {
    map: AUDIO_BGM_MAP,
    rage: bossRage,
    preload: key => new Promise(r => SND.load(key, r, true)),
    test(key) {
      const c = ac(); if (!c) return;
      MUS.bind(c, ensureMusicBus(c)); applyBgmVol(); MUS.play(key, false);
    },
  };
})();
