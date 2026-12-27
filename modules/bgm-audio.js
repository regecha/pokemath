/* ============================================================================
 * 몬스터디 실제 음원 BGM 연동 모듈 (modules/bgm-audio.js)
 * - 기존 index.html의 MUS(WebAudio) 엔진을 건드리지 않고 자동 래핑합니다.
 * - AUDIO_BGM_MAP에 등록된 트랙은 audio/bgm/*.mp3로 크로스페이드 재생하고,
 *   미등록 곡(스토리 sc0~sc7 등)이나 로딩 실패 시 기존 WebAudio로 자동 폴백합니다.
 * - 리듬 미니게임(BT_SONGS)은 박자 동기화를 위해 기존 WebAudio를 그대로 유지합니다.
 * ============================================================================ */
(function initMonstudyAudioBgm() {
  'use strict';

  if (typeof MUS === 'undefined' || MUS.__audioWrapped) return;
  MUS.__audioWrapped = true;

  // 전체 오디오 파일 볼륨 미세 조정 계수 (기존 설정창 BGM 슬라이더와 연동됨)
  const MASTER_SCALE = 1.0;
  // 화면 전환 시 크로스페이드 시간 (초)
  const FADE_OUT_TAU = 0.14;
  const FADE_IN_TAU = 0.18;

  // 실제 MP3 파일 매핑 테이블 (스토리 곡이 추가되면 아래 주석만 해제하세요)
  const AUDIO_BGM_MAP = {
    adventure: { src: 'audio/bgm/adventure.mp3', vol: 1.00 },
    town:      { src: 'audio/bgm/town.mp3',      vol: 1.00 },
    study:     { src: 'audio/bgm/study.mp3',     vol: 1.00 }, // 타이트 루프 원하면 loopStart: 10.1, loopEnd: 91.0 추가
    lab:       { src: 'audio/bgm/lab.mp3',       vol: 0.95 },
    stadium:   { src: 'audio/bgm/stadium.mp3',   vol: 1.00 },
    battle:    { src: 'audio/bgm/battle.mp3',    vol: 1.00 },
    wild:      { src: 'audio/bgm/wild.mp3',      vol: 1.00 },
    gym:       { src: 'audio/bgm/gym.mp3',       vol: 1.00, loopStart: 2.1 },
    boss:      { src: 'audio/bgm/boss.mp3',      vol: 1.05 },
    boss2:     { src: 'audio/bgm/boss2.mp3',     vol: 1.05, loopStart: 16.0 },
    pvp:       { src: 'audio/bgm/pvp.mp3',       vol: 0.92 },
    hack:      { src: 'audio/bgm/hack.mp3',      vol: 1.00 },
    hackL:     { src: 'audio/bgm/hack.mp3',      vol: 1.05, rate: 1.15 },

    // --- 추후 스토리/외전 MP3 완성 시 주석 해제 ---
    // sc0: { src: 'audio/bgm/sc0.mp3', vol: 1.00 },
    // sc1: { src: 'audio/bgm/sc1.mp3', vol: 1.00 },
    // sc2: { src: 'audio/bgm/sc2.mp3', vol: 1.00 },
    // sc3: { src: 'audio/bgm/sc3.mp3', vol: 1.00 },
    // sc4: { src: 'audio/bgm/sc4.mp3', vol: 1.00 },
    // sc5: { src: 'audio/bgm/sc5.mp3', vol: 1.00 },
    // sc6: { src: 'audio/bgm/sc6.mp3', vol: 1.00 },
    // sc7: { src: 'audio/bgm/sc7.mp3', vol: 1.00 },
  };

  // 폴백용 키 등록 (MP3 로딩 실패 시 기존 WebAudio 엔진이 오류 없이 대체 재생)
  try {
    if (MUS.SONGS) {
      if (!MUS.SONGS.town && MUS.SONGS.adventure) MUS.SONGS.town = MUS.SONGS.adventure;
      if (!MUS.SONGS.wild && MUS.SONGS.battle) MUS.SONGS.wild = MUS.SONGS.battle;
      if (!MUS.SONGS.boss2 && MUS.SONGS.boss) MUS.SONGS.boss2 = MUS.SONGS.boss;
    }
  } catch (e) {}

  // 홈 섞어 듣기 풀(BGM_POOL)에 마을 재즈 플루트 추가 (원치 않으면 아래 줄 주석 처리)
  try {
    if (typeof BGM_POOL !== 'undefined' && Array.isArray(BGM_POOL) && !BGM_POOL.includes('town')) {
      BGM_POOL.push('town');
    }
  } catch (e) {}

  // 기존 MUS 메서드 백업
  const origBind = MUS.bind.bind(MUS);
  const origPlay = MUS.play.bind(MUS);
  const origStop = MUS.stop.bind(MUS);
  const origNow  = MUS.now.bind(MUS);
  const origInfo = MUS.info.bind(MUS);

  let audioCtx = null;
  let audioBus = null;
  let activeNode = null; // { key, src, gain, startedAt, duration }
  let playToken = 0;

  const bufferCache = new Map(); // src -> AudioBuffer
  const inflightMap = new Map(); // src -> Promise<AudioBuffer|null>

  async function loadBuffer(src) {
    if (!audioCtx) return null;
    if (bufferCache.has(src)) return bufferCache.get(src);
    if (inflightMap.has(src)) return inflightMap.get(src);

    const promise = (async () => {
      try {
        const res = await fetch(src, { cache: 'force-cache' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const arr = await res.arrayBuffer();
        const buf = await audioCtx.decodeAudioData(arr);
        bufferCache.set(src, buf);
        return buf;
      } catch (err) {
        console.warn('[bgm-audio] 음원 로드 실패, WebAudio 폴백:', src, err);
        return null;
      } finally {
        inflightMap.delete(src);
      }
    })();

    inflightMap.set(src, promise);
    return promise;
  }

  function fadeOutActive() {
    if (!activeNode) return;
    const old = activeNode;
    activeNode = null;
    try {
      const t = audioCtx ? audioCtx.currentTime : 0;
      old.gain.gain.cancelScheduledValues(t);
      old.gain.gain.setValueAtTime(Math.max(0.0001, old.gain.gain.value), t);
      old.gain.gain.setTargetAtTime(0.0001, t, FADE_OUT_TAU);
      setTimeout(() => {
        try { old.src.stop(); } catch (e) {}
        try { old.src.disconnect(); } catch (e) {}
        try { old.gain.disconnect(); } catch (e) {}
      }, 750);
    } catch (e) {}
  }

  // 1) MUS.bind 래핑: index.html의 AudioContext와 musicGain 버스를 그대로 공유
  MUS.bind = function (c, bus) {
    audioCtx = c;
    audioBus = bus;
    return origBind(c, bus);
  };

  // 2) MUS.stop 래핑
  MUS.stop = function () {
    playToken++;
    fadeOutActive();
    return origStop();
  };

  // 3) MUS.now 래핑
  MUS.now = function () {
    if (activeNode) return activeNode.key;
    return origNow();
  };

  // 4) MUS.info 래핑 (홈 80초 자동 섞어 듣기 bgmRotArm 호환 유지)
  MUS.info = function () {
    if (activeNode && audioCtx) {
      const bpm = 120;
      const stepDur = 60 / bpm / 4; // 0.125s
      const elapsed = Math.max(0, audioCtx.currentTime - activeNode.startedAt);
      const steps = 64; // 8초 단위 마디
      const step = Math.floor(elapsed / stepDur);
      return {
        key: activeNode.key,
        steps,
        bpm,
        step,
        next: audioCtx.currentTime + 0.1,
        now: audioCtx.currentTime,
      };
    }
    return origInfo();
  };

  // 5) MUS.play 래핑 (크로스페이드 + 루프 + 배속 + 자동 폴백)
  MUS.play = function (key, intense) {
    const cfg = AUDIO_BGM_MAP[key];
    // 등록되지 않은 곡(sc0~sc7 등)이거나 AudioContext 미연결 시 기존 WebAudio 재생
    if (!cfg || !audioCtx || !audioBus) {
      playToken++;
      fadeOutActive();
      return origPlay(key, intense);
    }

    const fullKey = key + (intense ? '!' : '');
    if (activeNode && activeNode.key === fullKey) return;

    const token = ++playToken;
    // 기존 WebAudio 신스는 즉시 페이드아웃
    origStop();

    loadBuffer(cfg.src).then((buf) => {
      if (token !== playToken) return; // 로딩 중 다른 화면으로 이동함
      if (!buf || !audioCtx || !audioBus) {
        // 로드 실패 시 기존 WebAudio로 매끄럽게 폴백
        origPlay(key, intense);
        return;
      }

      fadeOutActive();

      const t = audioCtx.currentTime;
      const srcNode = audioCtx.createBufferSource();
      srcNode.buffer = buf;
      srcNode.loop = true;

      if (typeof cfg.loopStart === 'number' && cfg.loopStart > 0 && cfg.loopStart < buf.duration) {
        srcNode.loopStart = cfg.loopStart;
        srcNode.loopEnd = (typeof cfg.loopEnd === 'number' && cfg.loopEnd > cfg.loopStart && cfg.loopEnd <= buf.duration)
          ? cfg.loopEnd
          : buf.duration;
      }
      if (typeof cfg.rate === 'number') {
        srcNode.playbackRate.setValueAtTime(cfg.rate, t);
      }

      const gainNode = audioCtx.createGain();
      const targetVol = Math.max(0.0001, (cfg.vol || 1.0) * MASTER_SCALE);
      gainNode.gain.setValueAtTime(0.0001, t);
      gainNode.gain.setTargetAtTime(targetVol, t + 0.02, FADE_IN_TAU);

      srcNode.connect(gainNode);
      gainNode.connect(audioBus);
      srcNode.start(t);

      activeNode = {
        key: fullKey,
        src: srcNode,
        gain: gainNode,
        startedAt: t,
        duration: buf.duration,
      };
    });
  };

  // 6) bgmKey 확장: 마을(town) · 협동 보스 25% 발악(boss2) · 야생 전투(wild) 자동 분기
  if (typeof window.bgmKey === 'function' && !window.bgmKey.__audioWrapped) {
    const prevBgmKey = window.bgmKey;
    window.bgmKey = function (mode) {
      try {
        if (!mode && typeof S !== 'undefined' && S && S.screen === 'town') {
          return 'town';
        }
        const k = prevBgmKey(mode);
        if (k === 'boss' && isCoopBossLowHp()) return 'boss2';
        if (k === 'battle' && typeof B !== 'undefined' && B && B.wild) return 'wild';
        return k;
      } catch (e) {
        return prevBgmKey(mode);
      }
    };
    window.bgmKey.__audioWrapped = true;
  }

  function isCoopBossLowHp() {
    try {
      if (typeof B === 'undefined' || !B || !B.coop || B.over) return false;
      const foe = (Array.isArray(B.e) && B.e[B.ei || 0]) || B.foe || B.boss;
      if (!foe || !foe.max) return false;
      return foe.hp > 0 && (foe.hp / foe.max) <= 0.25;
    } catch (e) {
      return false;
    }
  }

  // 7) 협동 보스전 25% 전환 + 학급 보스 레이드(#raidOverlay) 자동 BGM 감시
  let inClassRaid = false;
  let lastRaidKey = '';

  function getClassRaidHpRatio() {
    const el = document.getElementById('raidHostHpFill') || document.getElementById('raidStuHpFill');
    if (!el || !el.style || !el.style.width) return 1;
    const pct = parseFloat(el.style.width);
    return Number.isFinite(pct) ? pct / 100 : 1;
  }

  setInterval(() => {
    try {
      if (typeof S === 'undefined' || !S || !S.meta || !S.meta.settings || !S.meta.settings.bgm) return;

      // (A) 학급 보스 레이드 감지
      const raidOv = document.getElementById('raidOverlay');
      if (raidOv) {
        const hpRatio = getClassRaidHpRatio();
        const want = (hpRatio > 0 && hpRatio <= 0.25) ? 'boss2' : 'boss';
        if (!inClassRaid || lastRaidKey !== want) {
          inClassRaid = true;
          lastRaidKey = want;
          if (typeof ac === 'function' && typeof ensureMusicBus === 'function') {
            const c = ac();
            if (c) {
              const bus = ensureMusicBus(c);
              MUS.bind(c, bus);
              bus.gain.cancelScheduledValues(c.currentTime);
              bus.gain.setTargetAtTime(Math.max(0.0001, 0.36 * (typeof bgmVol === 'function' ? bgmVol() : 1)), c.currentTime, 0.12);
              MUS.play(want, false);
            }
          }
        }
        return;
      } else if (inClassRaid) {
        inClassRaid = false;
        lastRaidKey = '';
        if (typeof startBgm === 'function') startBgm();
        return;
      }

      // (B) 협동 보스전 25% 이하 자동 전환
      if (S.screen === 'battle' && isCoopBossLowHp() && MUS.now() !== 'boss2') {
        MUS.play('boss2', false);
      }
    } catch (e) {}
  }, 500);

  // 선택적 디버그/테스트용 전역 노출 (브라우저 콘솔에서 MonstudyBGM.test('gym') 등으로 테스트 가능)
  window.MonstudyBGM = {
    map: AUDIO_BGM_MAP,
    preload(key) {
      const cfg = AUDIO_BGM_MAP[key];
      return cfg ? loadBuffer(cfg.src) : Promise.resolve(null);
    },
    test(key) {
      if (typeof ac === 'function' && typeof ensureMusicBus === 'function') {
        const c = ac();
        if (c) {
          const bus = ensureMusicBus(c);
          MUS.bind(c, bus);
          bus.gain.setTargetAtTime(Math.max(0.0001, 0.36 * (typeof bgmVol === 'function' ? bgmVol() : 1)), c.currentTime, 0.08);
          MUS.play(key, false);
        }
      }
    },
  };
})();
