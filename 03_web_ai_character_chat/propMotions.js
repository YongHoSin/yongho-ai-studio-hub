/* ============================================================================
 * 먼 곳의 친구 — 캐릭터 소품·직업 전용 모션 & Web Audio 합성 효과음 엔진
 * - 외부 MP3 없이 Web Audio API로 각 캐릭터 직업/소품에 어울리는 감성 효과음 즉시 연주
 * - 원화 우글거림 0%: 깔끔한 이징 리액션 + 소품 위치 맞춤 파티클/파동 링
 * - 대화 중 소품/직업 키워드 감지 시 자동 발동 지원
 * ============================================================================ */

(function () {
  const PROP_ACTIONS = {
    keri: {
      btnLabel: '🧇 벌꿀 와플 나누기',
      propName: '따끈따끈 벌꿀 와플 · 합체 망치',
      animClass: 'prop-anim-jump',
      ringColor: 'rgba(245, 158, 11, 0.88)',
      origin: [0.50, 0.68],
      symbols: ['🧇', '🍯', '🍄', '✨', '🐾'],
      keywords: /와플|벌꿀|간식|버섯|망치|배고|먹|꽁꽁|쾅|팡|펑|관리자|설비|공장|aic|집라인|프로토콜|탈로스|무릉|협곡|아겔로스/i,
      sound: 'keri_waffle',
      lines: [
        '관리자!! 케리가 제일 바삭하게 구운 벌꿀 와플이야! 꿀이 뚝뚝 떨어지기 전에 빨리 냠! 먹어봐!!',
        '배낭에서 커다란 합체 망치 짠! 꽁꽁 얼리고 확 태워서 쾅! 팡! 펑! 나쁜 건 케리가 다 날려줄게!!',
        '킁킁!! 맛있는 소풍 간식 타임이야 관리자!! 꼬리가 붕붕 흔들려서 멈추질 않아!!'
      ]
    },
    seoyun: {
      btnLabel: '☕ 라떼 건네기',
      propName: '따뜻한 라떼 머그컵',
      animClass: 'prop-anim-gentle',
      ringColor: 'rgba(251, 191, 36, 0.72)',
      origin: [0.50, 0.66],
      symbols: ['☕', '🤍', '✨', '☁️'],
      keywords: /라떼|커피|카페|알바|자소서|면접|취업|취준|포트폴리오|인턴|스펙|이력서/,
      sound: 'cafe_chime',
      lines: [
        '방금 막 내린 따뜻한 라떼야! 한 모금 마시고 오늘도 천천히 힘내자 :)',
        '하트 라떼아트 연습해 봤는데 어때? 제일 먼저 너한테 주고 싶었어!',
        '자소서 쓰느라 지칠 땐 역시 따뜻한 커피 향이 최고지. 잠깐 숨 돌리고 가!'
      ]
    },
    harin: {
      btnLabel: '🎧 헤드폰 리듬',
      propName: '헤드폰 · 아이스 라떼',
      animClass: 'prop-anim-bounce',
      ringColor: 'rgba(244, 114, 182, 0.78)',
      origin: [0.50, 0.50],
      symbols: ['🎵', '🎶', '🎧', '✨'],
      keywords: /노래|음악|헤드폰|도쿄|과제|편의점|라떼/,
      sound: 'citypop_synth',
      lines: [
        '요즘 도쿄에서 맨날 듣는 최애 플리야!! 한쪽 같이 듣고 리듬 타자!!',
        '아이스 라떼 짠!! 과제고 뭐고 일단 신나는 노래 한 곡 듣고 시작하자ㅋㅋ',
        '헤드폰 쓰면 여기가 바로 도쿄 노을빛 콘서트장이지! 같이 들으니까 더 좋다!'
      ]
    },
    kaen: {
      btnLabel: '🔥 모닥불 지피기',
      propName: '은제 텀블러 · 야영 모닥불',
      animClass: 'prop-anim-steady',
      ringColor: 'rgba(249, 115, 22, 0.82)',
      origin: [0.28, 0.82],
      symbols: ['🔥', '✨', '🧡', '☕'],
      keywords: /모닥불|불|추워|눈|야영|사냥|텀블러|마수/,
      sound: 'campfire_ember',
      lines: [
        '불길이 좀 약해졌군. 장작 하나 더 얹었으니 이쪽으로 바짝 다가앉아.',
        '텀블러에 따뜻한 차 아직 남아 있다. 손 시리면 이거라도 쥐고 있어.',
        '모닥불 소리가 잠잠할 때가 제일 평화롭지. 오늘 밤 경계는 내가 설 테니 푹 쉬어.'
      ]
    },
    rea: {
      btnLabel: '🗺️ 지도 펼치기',
      propName: '양피지 대륙 지도 · 나침반',
      animClass: 'prop-anim-jump',
      ringColor: 'rgba(250, 204, 21, 0.85)',
      origin: [0.46, 0.72],
      symbols: ['🗺️', '🧭', '⭐', '✨'],
      keywords: /지도|모험|던전|퀘스트|길드|보물|나침반|국가|나라|대륙|왕국|제국|마법|상업|교황|전선|랭크/,
      sound: 'rpg_fanfare',
      lines: [
        '짜잔!! 대륙 지도에 오늘의 비밀 퀘스트 표시해 뒀어! 같이 출발하자 파트너!!',
        '나침반 바늘이 반짝이는 거 보여?! 오늘은 무조건 대박 보물 찾는 날이야!!',
        '길드 최강 전략가랑 함께라면 어떤 던전도 100% 클리어지! 준비됐어?!'
      ]
    },
    lui: {
      btnLabel: '🪕 류트 연주',
      propName: '별빛 목재 류트',
      animClass: 'prop-anim-sway',
      ringColor: 'rgba(253, 224, 71, 0.78)',
      origin: [0.54, 0.68],
      symbols: ['♪', '♫', '🌟', '💛'],
      keywords: /류트|연주|노래|악보|별빛|여관|꼬리|귀/,
      sound: 'lute_arpeggio',
      lines: [
        '너를 떠올리며 방금 지은 짧은 선율이야. 눈 감고 잠깐만 들어볼래?',
        '류트 현이 유난히 맑게 울리네... 오늘 밤 별빛이 우리 편인가 봐.',
        '지친 하루 끝엔 말보다 부드러운 화음 한 소절이 더 큰 위로가 되거든.'
      ]
    },
    haru_l2d: {
      btnLabel: '🎬 라이브 인사 모션',
      propName: '공식 Live2D 스튜디오 포즈',
      animClass: 'prop-anim-bounce',
      ringColor: 'rgba(129, 140, 248, 0.85)',
      origin: [0.50, 0.48],
      symbols: ['🎬', '✨', '💖', '🌟'],
      keywords: /방송|라이브|인사|포즈|스튜디오|모션/,
      sound: 'studio_chime',
      lines: [
        '라이브 스튜디오 온에어! 오늘도 나랑 눈 맞추면서 즐겁게 이야기 나눠보자!',
        '짠! 공식 Live2D 전용 인사 포즈 어때? 표정이랑 입 모양까지 다 살아 움직여!',
        '네가 불러줄 때마다 방송 텐션이 200% 올라가는 기분이야!'
      ]
    }
  };

  let audioCtx = null;
  function getAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playNote(ctx, freq, startOffset, duration, type = 'triangle', peakGain = 0.08) {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playPropSound(soundId) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      if (soundId === 'keri_waffle') {
        // 톡톡 튀는 귀여운 마림바·실로폰 5음 멜로디
        [523.25, 659.25, 783.99, 659.25, 1046.5].forEach((f, i) => {
          playNote(ctx, f, i * 0.08, i === 4 ? 0.55 : 0.18, 'triangle', 0.085);
        });
      } else if (soundId === 'lute_arpeggio') {
        // 따뜻한 하프·류트 펜타토닉 6음 아르페지오
        [293.66, 369.99, 440.0, 587.33, 659.25, 880.0].forEach((f, i) => {
          playNote(ctx, f, i * 0.11, 0.75, 'triangle', 0.075);
        });
      } else if (soundId === 'cafe_chime') {
        // 카페 도어벨 + 따뜻한 Cmaj7
        [523.25, 659.25, 783.99, 987.77].forEach((f, i) => {
          playNote(ctx, f, i * 0.09, 0.55, 'sine', 0.065);
        });
      } else if (soundId === 'citypop_synth') {
        // 경쾌한 시티팝 4음 리듬
        [440.0, 554.37, 659.25, 880.0].forEach((f, i) => {
          playNote(ctx, f, i * 0.08, 0.30, 'triangle', 0.07);
        });
      } else if (soundId === 'campfire_ember') {
        // 묵직한 야영 온기 화음 + 타닥 불씨 틱
        playNote(ctx, 146.83, 0, 0.65, 'sine', 0.085);
        playNote(ctx, 220.0, 0.08, 0.55, 'triangle', 0.055);
        [0.12, 0.24, 0.37, 0.49].forEach(t => playNote(ctx, 1100 + Math.random() * 600, t, 0.04, 'square', 0.018));
      } else if (soundId === 'rpg_fanfare') {
        // 모험가 길드 퀘스트 팡파레
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          playNote(ctx, f, i * 0.095, i === 3 ? 0.65 : 0.22, 'triangle', 0.08);
        });
      } else {
        // 스튜디오 오프닝 차임
        [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => {
          playNote(ctx, f, i * 0.085, 0.48, 'sine', 0.07);
        });
      }
    } catch (e) {}
  }

  function spawnPropOverlayFx(stageEl, cfg) {
    if (!stageEl || !cfg) return;
    // 1) 깔끔한 CSS 모션 바운스 (원화 픽셀 왜곡 0%)
    const inner = stageEl.querySelector('.live-stage-inner');
    if (inner) {
      inner.classList.remove('prop-anim-gentle', 'prop-anim-bounce', 'prop-anim-steady', 'prop-anim-jump', 'prop-anim-sway');
      void inner.offsetWidth;
      inner.classList.add(cfg.animClass);
      setTimeout(() => inner.classList.remove(cfg.animClass), 1100);
    }

    // 2) 소품 위치 파동 링 + 전용 심볼 폭발
    const pBox = stageEl.querySelector('#liveParticles') || stageEl;
    const ring = document.createElement('span');
    ring.className = 'prop-pulse-ring';
    ring.style.left = `${cfg.origin[0] * 100}%`;
    ring.style.top = `${cfg.origin[1] * 100}%`;
    ring.style.borderColor = cfg.ringColor;
    pBox.appendChild(ring);
    setTimeout(() => ring.remove(), 950);

    for (let i = 0; i < 7; i++) {
      const sp = document.createElement('span');
      sp.className = 'prop-float-sym';
      sp.textContent = cfg.symbols[i % cfg.symbols.length];
      sp.style.left = `${(cfg.origin[0] * 100) + (Math.random() - 0.5) * 38}%`;
      sp.style.top = `${(cfg.origin[1] * 100) + (Math.random() - 0.5) * 20}%`;
      sp.style.animationDelay = `${i * 75}ms`;
      pBox.appendChild(sp);
      setTimeout(() => sp.remove(), 1450);
    }
  }

  window.PropMotionEngine = {
    getAction(charId) {
      return PROP_ACTIONS[charId] || PROP_ACTIONS.seoyun;
    },
    matchKeyword(charId, text) {
      const cfg = PROP_ACTIONS[charId];
      if (!cfg || !cfg.keywords || !text) return false;
      return cfg.keywords.test(text);
    },
    play(charId, stageEl) {
      const cfg = PROP_ACTIONS[charId] || PROP_ACTIONS.seoyun;
      playPropSound(cfg.sound);
      spawnPropOverlayFx(stageEl, cfg);
      const line = cfg.lines[Math.floor(Math.random() * cfg.lines.length)];
      return { cfg, line };
    }
  };
})();
