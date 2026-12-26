/* ============================================================================
 * 먼 곳의 친구 — 3단계 하이브리드 고자연 한국어 보이스 엔진 (voiceEngine.js)
 * 1순위: 공식 Gemini 2.5 Flash TTS (기존 Gemini API 키로 24kHz 신경망 성우 음성 자동 재생)
 * 2순위: 선택적 사전 녹음 MP3 보이스팩 / Fish Audio API 연동 슬롯
 * 3순위: 고품질 신경망 브라우저 음성(Natural/Google/Yuna) 자동 선별
 *        + 지문/특수문자 정규식 정제 + 문장별 호흡 휴지 분할 + Web Audio 배경 ASMR 믹싱
 * ============================================================================ */

(function () {
  const VOICE_PREF_KEY = 'nearfar_voice_prefs_v1';
  const GEMINI_KEY_STORAGE = 'nearfar_friend_gemini_key_v1';

  // 캐릭터 6명별 개성 음성 프로필 (Gemini TTS 공식 성우 + 브라우저 폴백 피치/속도)
  const CHAR_VOICE_PROFILES = {
    keri:     { gender: 'female', geminiVoice: 'Puck',   style: '천진난만하고 에너지 넘치는 강아지 수인 소녀가 3인칭으로 신나게 말하듯 귀엽고 발랄하게', pitch: 1.18, rate: 1.07, bgm: 'morning' },
    seoyun:   { gender: 'female', geminiVoice: 'Aoede',  style: '다정하고 따뜻한 20대 여성 친구 말투로 자연스럽게', pitch: 1.04, rate: 0.96, bgm: 'cafe' },
    harin:    { gender: 'female', geminiVoice: 'Leda',   style: '밝고 에너지 넘치는 20대 초반 여대생 말투로 경쾌하게', pitch: 1.14, rate: 1.05, bgm: 'morning' },
    kaen:     { gender: 'male',   geminiVoice: 'Fenrir', style: '차분하고 낮은 톤의 무뚝뚝하지만 다정한 20대 후반 남성 말투로', pitch: 0.84, rate: 0.93, bgm: 'campfire' },
    rea:      { gender: 'female', geminiVoice: 'Kore',   style: '활기차고 긍정적인 열혈 모험가 소녀 말투로 생동감 있게', pitch: 1.12, rate: 1.04, bgm: 'morning' },
    lui:      { gender: 'male',   geminiVoice: 'Charon', style: '부드럽고 시적인 새벽 감성의 온화한 남성 미성으로', pitch: 0.92, rate: 0.90, bgm: 'lute' },
    haru_l2d: { gender: 'female', geminiVoice: 'Zephyr', style: '또렷하고 상냥한 라이브 방송 안내원 말투로 친근하게', pitch: 1.08, rate: 1.00, bgm: 'morning' }
  };

  // 감정별 억양 미세 조정
  const EMOTION_MODIFIERS = {
    upset:   { rateMul: 0.92, pitchDelta: -0.08, dir: '약간 서운하고 조심스러운 감정으로' },
    sad:     { rateMul: 0.87, pitchDelta: -0.06, dir: '진심으로 걱정하고 위로하는 부드러운 감정으로' },
    neutral: { rateMul: 1.00, pitchDelta: 0.00,  dir: '편안하고 자연스러운 일상 대화 톤으로' },
    happy:   { rateMul: 1.04, pitchDelta: +0.05, dir: '기쁘고 미소 짓는 밝은 감정으로' },
    shy:     { rateMul: 0.96, pitchDelta: +0.04, dir: '살짝 수줍고 설레는 다정한 감정으로' },
    love:    { rateMul: 1.00, pitchDelta: +0.06, dir: '무척 행복하고 애정이 담긴 따뜻한 감정으로' }
  };

  let prefs = {
    preferredVoiceURI: 'auto',
    useGeminiTts: true,
    enableAsmrBg: true
  };
  try {
    const saved = JSON.parse(localStorage.getItem(VOICE_PREF_KEY) || '{}');
    prefs = { ...prefs, ...saved };
  } catch (e) {}

  function savePrefs() {
    try { localStorage.setItem(VOICE_PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  let availableKoVoices = [];
  let activeSessionId = 0;
  let currentAudioEl = null;
  let asmrNodeCleanup = null;
  const geminiAudioCache = new Map();
  // 사용자가 GPT-SoVITS / CosyVoice / Fish Audio 등에서 뽑아 연결한 커스텀 성우 오디오 슬롯
  const customAudioSlots = {};

  function registerCustomAudio(charId, file) {
    if (!file) return null;
    if (customAudioSlots[charId]) {
      try { URL.revokeObjectURL(customAudioSlots[charId].url); } catch (e) {}
    }
    const url = URL.createObjectURL(file);
    customAudioSlots[charId] = { url, name: file.name };
    return customAudioSlots[charId];
  }

  function clearCustomAudio(charId) {
    if (customAudioSlots[charId]) {
      try { URL.revokeObjectURL(customAudioSlots[charId].url); } catch (e) {}
      delete customAudioSlots[charId];
    }
  }

  async function tryCustomRecordedAudio(charId, sessionId) {
    const slot = customAudioSlots[charId];
    if (!slot || !slot.url) return false;
    if (sessionId !== activeSessionId) return true;
    return await new Promise((resolve) => {
      const audio = new Audio(slot.url);
      currentAudioEl = audio;
      audio.onended = () => { currentAudioEl = null; resolve(true); };
      audio.onerror = () => { currentAudioEl = null; resolve(false); };
      audio.play().catch(() => { currentAudioEl = null; resolve(false); });
    });
  }

  function refreshVoices() {
    if (!('speechSynthesis' in window)) return [];
    const all = window.speechSynthesis.getVoices() || [];
    const ko = all.filter(v => /^ko/i.test(v.lang) || /korean|한국/i.test(v.name));
    availableKoVoices = ko.sort((a, b) => scoreVoice(b, 'female') - scoreVoice(a, 'female'));
    return availableKoVoices;
  }

  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      refreshVoices();
      window.dispatchEvent(new CustomEvent('ko-voices-ready', { detail: availableKoVoices }));
    };
  }

  function scoreVoice(v, gender) {
    const n = (v.name || '').toLowerCase();
    let s = 10;
    // 신경망(Natural/Neural/Google/Apple Enhanced) 최우선 가산점
    if (n.includes('natural') || n.includes('neural')) s += 120;
    if (n.includes('online')) s += 45;
    if (n.includes('google')) s += 85;
    if (n.includes('yuna') || n.includes('sora')) s += 75;
    if (n.includes('sunhi') || n.includes('jimin') || n.includes('seohyeon') || n.includes('yujin')) s += 35;
    if (n.includes('injoon') || n.includes('hyunsu') || n.includes('bongjin') || n.includes('gookmin')) s += 35;

    const isMaleVoice = /injoon|hyunsu|bongjin|gookmin|male|남성|민수|진수/.test(n);
    const isFemaleVoice = /sunhi|jimin|seohyeon|yujin|soonbok|heami|yuna|sora|female|여성|google 한국의/.test(n);
    if (gender === 'male' && isMaleVoice) s += 55;
    if (gender === 'female' && isFemaleVoice) s += 45;
    if (gender === 'male' && isFemaleVoice && !isMaleVoice) s -= 15;
    if (n.includes('heami')) s -= 25; // 구형 로봇 톤은 후순위
    return s;
  }

  function pickBestKoreanVoice(gender) {
    const list = availableKoVoices.length > 0 ? availableKoVoices : refreshVoices();
    if (list.length === 0) return null;
    if (prefs.preferredVoiceURI && prefs.preferredVoiceURI !== 'auto') {
      const manual = list.find(v => v.voiceURI === prefs.preferredVoiceURI);
      if (manual) return manual;
    }
    return [...list].sort((a, b) => scoreVoice(b, gender) - scoreVoice(a, gender))[0];
  }

  /* -------------------- 1. 커뮤니티 검증 지문·특수문자 정제 & 호흡 분할 -------------------- */
  function cleanSpeechText(rawText) {
    let t = String(rawText || '');
    // 대괄호·괄호 지문/속마음 제거
    t = t.replace(/\[[^\]]*\]/g, ' ');
    t = t.replace(/\([^)]*\)/g, ' ');
    t = t.replace(/\*[^*]*\*/g, ' ');
    // 이모지·장식 기호 제거
    t = t.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
    t = t.replace(/[“”"'`#~♥★✨🎙️📞🍜🌙🧘]/g, ' ');
    // 채팅 줄임 표현을 자연스러운 발음으로 정제
    t = t.replace(/ㅋ{2,}/g, ' 히히 ');
    t = t.replace(/ㅎ{2,}/g, ' 흐흐 ');
    t = t.replace(/[ㅠㅜ]{2,}/g, ' ');
    t = t.replace(/!{2,}/g, '!');
    t = t.replace(/\?{2,}/g, '?');
    t = t.replace(/\s+/g, ' ').trim();
    return t;
  }

  function splitIntoBreathChunks(cleanText) {
    if (!cleanText) return [];
    // 말줄임표, 마침표, 물음표, 느낌표 기준으로 자연스러운 호흡 단위 분리
    const rawParts = cleanText.split(/(?<=\.\.\.|[.!?])\s+/);
    const chunks = [];
    for (const part of rawParts) {
      const p = part.trim();
      if (!p) continue;
      if (p.length > 44 && p.includes(',')) {
        const sub = p.split(/,\s*/);
        sub.forEach((s, idx) => {
          if (s.trim()) chunks.push({ text: s.trim(), pauseMs: idx < sub.length - 1 ? 190 : 310 });
        });
      } else {
        const pauseMs = p.endsWith('...') ? 420 : p.endsWith('?') ? 300 : p.endsWith('!') ? 260 : 280;
        chunks.push({ text: p, pauseMs });
      }
    }
    return chunks;
  }

  /* -------------------- 2. Web Audio 배경 ASMR 분위기음 (기계음 이질감 완화) -------------------- */
  function startAmbientAsmr(kind) {
    stopAmbientAsmr();
    if (!prefs.enableAsmrBg) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(kind === 'sleep' ? 0.05 : 0.032, ctx.currentTime + 0.5);
      master.connect(ctx.destination);

      const nodes = [];
      if (kind === 'sleep' || kind === 'campfire') {
        // 부드러운 빗소리 / 야영 온기용 로우패스 핑크 노이즈
        const bufSize = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.950 * b2 + white * 0.048;
          data[i] = (b0 + b1 + b2 + white * 0.015) * 0.45;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = kind === 'campfire' ? 520 : 900;
        src.connect(filter);
        filter.connect(master);
        src.start();
        nodes.push(src);
      } else {
        // 잔잔한 오르골/카페 패드 화음
        const freqs = kind === 'lute' ? [293.66, 440.0] : [261.63, 329.63, 392.0];
        freqs.forEach(f => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f;
          const g = ctx.createGain();
          g.gain.value = 0.22;
          osc.connect(g);
          g.connect(master);
          osc.start();
          nodes.push(osc);
        });
      }

      asmrNodeCleanup = () => {
        try {
          master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
          setTimeout(() => {
            nodes.forEach(n => { try { n.stop(); } catch (e) {} });
            try { ctx.close(); } catch (e) {}
          }, 500);
        } catch (e) {}
      };
    } catch (e) {}
  }

  function stopAmbientAsmr() {
    if (asmrNodeCleanup) {
      const fn = asmrNodeCleanup;
      asmrNodeCleanup = null;
      fn();
    }
  }

  /* -------------------- 3. 공식 Gemini 2.5 Flash TTS (PCM 24kHz -> WAV 변환) -------------------- */
  function pcmBase64ToWavUrl(base64Pcm, sampleRate = 24000) {
    const bin = atob(base64Pcm);
    const pcmLen = bin.length;
    const buffer = new ArrayBuffer(44 + pcmLen);
    const view = new DataView(buffer);
    const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + pcmLen, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, pcmLen, true);

    const bytes = new Uint8Array(buffer, 44);
    for (let i = 0; i < pcmLen; i++) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  }

  async function tryGeminiNeuralTts(cleanText, profile, emoMod, sessionId) {
    if (!prefs.useGeminiTts) return false;
    let apiKey = '';
    try { apiKey = (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim(); } catch (e) {}
    if (!apiKey) return false;

    const cacheKey = `${profile.geminiVoice}|${emoMod.dir}|${cleanText}`;
    let wavUrl = geminiAudioCache.get(cacheKey);
    if (!wavUrl) {
      const promptText = `다음 한국어 대사를 ${profile.style}, ${emoMod.dir} 연기하듯 자연스럽게 말해줘:\n${cleanText}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: profile.geminiVoice }
                }
              }
            }
          })
        }
      );
      if (!res.ok) return false;
      const data = await res.json();
      const b64 = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!b64) return false;
      wavUrl = pcmBase64ToWavUrl(b64, 24000);
      geminiAudioCache.set(cacheKey, wavUrl);
    }

    if (sessionId !== activeSessionId) return true;
    return await new Promise((resolve) => {
      const audio = new Audio(wavUrl);
      currentAudioEl = audio;
      audio.onended = () => { currentAudioEl = null; resolve(true); };
      audio.onerror = () => { currentAudioEl = null; resolve(false); };
      audio.play().catch(() => { currentAudioEl = null; resolve(false); });
    });
  }

  /* -------------------- 4. 통합 발화 실행 (호흡 분할 + 립싱크 + ASMR) -------------------- */
  function setUiSpeaking(active) {
    const stageImg = document.getElementById('liveStageImg');
    const voiceInd = document.getElementById('liveVoiceInd');
    if (stageImg) stageImg.classList.toggle('speaking', active);
    if (voiceInd) voiceInd.classList.toggle('hidden', !active);
    if (window.Live2DEngine) window.Live2DEngine.setSpeaking(active);
  }

  function stopAll() {
    activeSessionId++;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (currentAudioEl) {
      try { currentAudioEl.pause(); currentAudioEl.currentTime = 0; } catch (e) {}
      currentAudioEl = null;
    }
    stopAmbientAsmr();
    setUiSpeaking(false);
  }

  async function speak(rawText, options = {}) {
    stopAll();
    const sessionId = activeSessionId;
    const cleanText = cleanSpeechText(rawText);
    if (!cleanText) return;

    const charId = options.charId || 'seoyun';
    const profile = CHAR_VOICE_PROFILES[charId] || CHAR_VOICE_PROFILES.seoyun;
    const gender = options.gender || profile.gender;
    const emoMod = EMOTION_MODIFIERS[options.emotion] || EMOTION_MODIFIERS.neutral;
    const bgmKind = options.category === 'sleep' ? 'sleep' : (options.category === 'morning' ? 'morning' : profile.bgm);

    setUiSpeaking(true);
    if (options.withAsmr !== false) startAmbientAsmr(bgmKind);

    // 0) 사용자가 연결한 GPT-SoVITS / CosyVoice / Fish Audio 사전 녹음 MP3/WAV 최우선 재생
    if (options.allowCustomSlot !== false) {
      try {
        const okCustom = await tryCustomRecordedAudio(charId, sessionId);
        if (okCustom) {
          if (sessionId === activeSessionId) {
            stopAmbientAsmr();
            setUiSpeaking(false);
          }
          return;
        }
      } catch (e) {}
    }
    if (sessionId !== activeSessionId) return;

    // 1) Gemini API 키가 있으면 공식 24kHz 신경망 성우 TTS 최우선 시도
    try {
      const okGemini = await tryGeminiNeuralTts(cleanText, profile, emoMod, sessionId);
      if (okGemini) {
        if (sessionId === activeSessionId) {
          stopAmbientAsmr();
          setUiSpeaking(false);
        }
        return;
      }
    } catch (e) {}

    if (sessionId !== activeSessionId) return;

    // 2) 브라우저 신경망 음성 최우선 선택 + 문장 호흡 분할 재생
    if (!('speechSynthesis' in window)) {
      stopAmbientAsmr();
      setUiSpeaking(false);
      return;
    }

    const bestVoice = pickBestKoreanVoice(gender);
    const chunks = splitIntoBreathChunks(cleanText);
    const baseRate = (options.rate || profile.rate || 0.98) * emoMod.rateMul;
    const basePitch = Math.max(0.75, Math.min(1.28, (profile.pitch || 1.0) + emoMod.pitchDelta));

    for (let i = 0; i < chunks.length; i++) {
      if (sessionId !== activeSessionId) break;
      const chunk = chunks[i];
      await new Promise((resolve) => {
        const u = new SpeechSynthesisUtterance(chunk.text);
        u.lang = 'ko-KR';
        if (bestVoice) u.voice = bestVoice;
        // 문장마다 미세한 억양 변화로 단조로운 기계음 완화
        const jitter = (i % 2 === 0 ? 0.02 : -0.02);
        u.rate = Math.max(0.72, Math.min(1.25, baseRate + jitter));
        u.pitch = Math.max(0.75, Math.min(1.30, basePitch + (chunk.text.endsWith('?') ? 0.05 : 0)));
        u.onend = () => resolve();
        u.onerror = () => resolve();
        window.speechSynthesis.speak(u);
      });
      if (sessionId !== activeSessionId) break;
      if (i < chunks.length - 1) {
        await new Promise(r => setTimeout(r, chunk.pauseMs));
      }
    }

    if (sessionId === activeSessionId) {
      stopAmbientAsmr();
      setUiSpeaking(false);
    }
  }

  window.NaturalVoiceEngine = {
    speak,
    stopAll,
    registerCustomAudio,
    clearCustomAudio,
    getCustomAudioInfo(charId) { return customAudioSlots[charId] || null; },
    getKoreanVoices() { return availableKoVoices.length > 0 ? availableKoVoices : refreshVoices(); },
    getStatusSummary(charId = 'seoyun') {
      if (customAudioSlots[charId]) {
        return `사전 녹음 보이스팩 활성 (${customAudioSlots[charId].name})`;
      }
      let hasGemini = false;
      try { hasGemini = !!(localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim(); } catch (e) {}
      const best = pickBestKoreanVoice('female');
      if (hasGemini && prefs.useGeminiTts) {
        return `Gemini 2.5 Flash 성우 TTS 활성 (24kHz 신경망)`;
      }
      return best ? `신경망 브라우저 음성: ${best.name}` : '기본 한국어 음성 (호흡 분할 활성)';
    },
    getPrefs() { return { ...prefs }; },
    updatePrefs(next) {
      prefs = { ...prefs, ...next };
      savePrefs();
    }
  };
})();
