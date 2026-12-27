/* ============================================================================
 * 연동 중인 AI 자동 탐색 & 원클릭 연결 베이스 엔진 (aiDiscovery.js)
 * 1순위: 클라우드 연결 AI (OpenRouter PKCE OAuth · Gemini · OpenAI · Claude)
 * 2순위: 브라우저 내장 온디바이스 AI (Chrome Built-in AI / Gemini Nano)
 * 3순위: PC 로컬 AI 서버 (Ollama 11434 · LM Studio 1234 — 미실행 시 무소음 통과)
 * 4순위: 내장 캐릭터 스튜디오 지능 엔진 (상시 무중단 베이스)
 * ============================================================================ */

(function () {
  const PKCE_VERIFIER_KEY = 'nearfar_openrouter_pkce_verifier_v1';
  const PREFERRED_BASE_KEY = 'nearfar_preferred_ai_base_v1';
  const FREE_CLOUD_COOLDOWN_MS = 46000;
  let lastFreeCloudCallAt = 0;

  const scanState = {
    scanning: false,
    lastScannedAt: null,
    activeBase: { id: 'free_cloud', name: '무가입 무료 AI (자동)', badge: '🆓 무료 AI 활성', detail: '아이디·키 없이 바로 대화 (45초 간격 실AI + 즉시 백업)' },
    oauthMessage: '',
    sources: {
      openrouter: { id: 'openrouter', name: 'OpenRouter (구글 1클릭)', icon: '🌐', available: false, model: '', detail: '미연결 · 구글 계정 1클릭 연결 시 제한 없음' },
      gemini: { id: 'gemini', name: 'Google Gemini API', icon: '🔵', available: false, model: 'gemini-2.5-flash', detail: '미연결 · 무료 키 10초 발급' },
      openai: { id: 'openai', name: 'OpenAI ChatGPT API', icon: '🟢', available: false, model: 'gpt-4o-mini', detail: '미연결' },
      claude: { id: 'claude', name: 'Anthropic Claude API', icon: '🟠', available: false, model: 'claude-3-5-haiku-latest', detail: '미연결' },
      chrome_nano: { id: 'chrome_nano', name: '크롬 내장 AI (Gemini Nano)', icon: '✨', available: false, model: 'gemini-nano', detail: '탐색 전' },
      ollama: { id: 'ollama', name: '로컬 PC AI (Ollama)', icon: '💻', available: false, model: '', detail: '탐색 전' },
      lmstudio: { id: 'lmstudio', name: '로컬 PC AI (LM Studio)', icon: '🖥️', available: false, model: '', detail: '탐색 전' },
      free_cloud: { id: 'free_cloud', name: '무가입 무료 클라우드 AI', icon: '🆓', available: true, model: 'pollinations-openai', detail: '아이디 없이 자동 사용 (실AI 생성 · 쿨다운 시 내장엔진 자동전환)' },
      builtin: { id: 'builtin', name: '내장 캐릭터 스튜디오 엔진', icon: '⚡', available: true, model: 'studio-hybrid', detail: '항상 활성 (초고속 무중단 백업)' }
    }
  };

  /* -------------------- 1. OpenRouter 공식 PKCE OAuth (백엔드 불필요!) -------------------- */
  function toBase64Url(bytes) {
    let str = '';
    for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function generatePkcePair() {
    const rand = new Uint8Array(32);
    crypto.getRandomValues(rand);
    const verifier = toBase64Url(rand);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const challenge = toBase64Url(new Uint8Array(digest));
    return { verifier, challenge };
  }

  async function startOpenRouterOAuth() {
    try {
      const { verifier, challenge } = await generatePkcePair();
      try { sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier); } catch (e) {}
      try { localStorage.setItem(PKCE_VERIFIER_KEY, verifier); } catch (e) {}
      const callbackUrl = location.origin + location.pathname;
      const authUrl = `https://openrouter.ai/auth?callback_url=${encodeURIComponent(callbackUrl)}&code_challenge=${encodeURIComponent(challenge)}&code_challenge_method=S256`;
      location.href = authUrl;
    } catch (err) {
      alert('원클릭 로그인을 시작할 수 없습니다. HTTPS 환경에서 다시 시도해 주세요.');
    }
  }

  async function handleOAuthCallbackIfPresent() {
    const params = new URLSearchParams(location.search);
    const code = params.get('code');
    if (!code) return false;

    let verifier = '';
    try { verifier = sessionStorage.getItem(PKCE_VERIFIER_KEY) || ''; } catch (e) {}
    if (!verifier) {
      try { verifier = localStorage.getItem(PKCE_VERIFIER_KEY) || ''; } catch (e) {}
    }

    // URL에서 ?code= 깔끔하게 정리
    try {
      const cleanUrl = location.origin + location.pathname + location.hash;
      history.replaceState({}, document.title, cleanUrl);
    } catch (e) {}

    if (!verifier) return false;

    try {
      const res = await fetch('https://openrouter.ai/api/v1/auth/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          code_verifier: verifier,
          code_challenge_method: 'S256'
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && data.key && window.StudioChatBridge) {
        const cur = window.StudioChatBridge.getMergedKeys();
        window.StudioChatBridge.saveMergedKeys({ ...cur, openrouter: data.key });
        scanState.oauthMessage = '✅ OpenRouter(구글 계정) 자동 연결 완료! 이제 실제 AI가 캐릭터 말투로 대답합니다.';
        return true;
      }
    } catch (err) {
      scanState.oauthMessage = '⚠️ OpenRouter 인증 교환에 실패했습니다. 다시 시도해 주세요.';
    } finally {
      try { sessionStorage.removeItem(PKCE_VERIFIER_KEY); } catch (e) {}
      try { localStorage.removeItem(PKCE_VERIFIER_KEY); } catch (e) {}
    }
    return false;
  }

  /* -------------------- 2. Chrome 내장 AI (Gemini Nano) 탐색 -------------------- */
  async function probeChromeBuiltInAI() {
    try {
      // Chrome 138+ 표준 LanguageModel API
      if (typeof self !== 'undefined' && self.LanguageModel && typeof self.LanguageModel.availability === 'function') {
        const st = await self.LanguageModel.availability();
        if (st === 'available' || st === 'readily' || st === 'downloadable' || st === 'after-download') {
          return {
            available: st === 'available' || st === 'readily',
            detail: (st === 'available' || st === 'readily') ? '감지됨 · 온디바이스 Gemini Nano 즉시 사용 가능' : '브라우저 지원됨 (모델 다운로드 대기)'
          };
        }
      }
      // Chrome 127~137 window.ai.languageModel 호환
      if (window.ai && window.ai.languageModel && typeof window.ai.languageModel.capabilities === 'function') {
        const cap = await window.ai.languageModel.capabilities();
        if (cap && cap.available === 'readily') {
          return { available: true, detail: '감지됨 · 크롬 내장 AI 즉시 사용 가능' };
        }
        if (cap && cap.available === 'after-download') {
          return { available: false, detail: '크롬 내장 AI 지원 (모델 다운로드 필요)' };
        }
      }
    } catch (e) {}
    return { available: false, detail: '현재 브라우저에서 미감지 (Chrome 최신 내장 AI 미활성)' };
  }

  async function callChromeBuiltInAI(prompt) {
    if (typeof self !== 'undefined' && self.LanguageModel && typeof self.LanguageModel.create === 'function') {
      const session = await self.LanguageModel.create({ language: 'ko' });
      try {
        return await session.prompt(prompt);
      } finally {
        if (session && typeof session.destroy === 'function') session.destroy();
      }
    }
    if (window.ai && window.ai.languageModel && typeof window.ai.languageModel.create === 'function') {
      const session = await window.ai.languageModel.create();
      try {
        return await session.prompt(prompt);
      } finally {
        if (session && typeof session.destroy === 'function') session.destroy();
      }
    }
    throw new Error('Chrome Built-in AI unavailable');
  }

  /* -------------------- 3. 로컬 PC AI (Ollama / LM Studio) 탐색 -------------------- */
  function pickBestLocalModel(names) {
    if (!names || !names.length) return '';
    const preferred = ['qwen', 'gemma', 'exaone', 'llama', 'mistral', 'deepseek'];
    for (const kw of preferred) {
      const found = names.find(n => n.toLowerCase().includes(kw));
      if (found) return found;
    }
    return names[0];
  }

  async function fetchWithTimeout(url, ms) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, { signal: ctrl.signal });
    } finally {
      clearTimeout(t);
    }
  }

  async function probeLocalServers(allowLocalProbe) {
    // HTTPS 원격 페이지에서는 혼합 콘텐츠/CORS로 콘솔 경고가 날 수 있으므로
    // 로컬호스트이거나 사용자가 명시적으로 로컬 재탐색을 눌렀을 때만 프로브한다.
    const isLocalOrigin = location.protocol === 'http:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!isLocalOrigin && !allowLocalProbe) {
      return {
        ollama: { available: false, model: '', detail: '로컬 실행 시 자동 감지 (수동 재탐색 가능)' },
        lmstudio: { available: false, model: '', detail: '로컬 실행 시 자동 감지 (수동 재탐색 가능)' }
      };
    }

    const out = {
      ollama: { available: false, model: '', detail: '미실행 (localhost:11434)' },
      lmstudio: { available: false, model: '', detail: '미실행 (localhost:1234)' }
    };

    try {
      const res = await fetchWithTimeout('http://127.0.0.1:11434/api/tags', 850);
      if (res.ok) {
        const data = await res.json();
        const names = (data.models || []).map(m => m.name).filter(Boolean);
        if (names.length > 0) {
          const picked = pickBestLocalModel(names);
          out.ollama = { available: true, model: picked, detail: `연결됨 · 모델 ${picked} (총 ${names.length}개)` };
        }
      }
    } catch (e) {}

    try {
      const res = await fetchWithTimeout('http://127.0.0.1:1234/v1/models', 850);
      if (res.ok) {
        const data = await res.json();
        const names = (data.data || []).map(m => m.id).filter(Boolean);
        if (names.length > 0) {
          const picked = pickBestLocalModel(names);
          out.lmstudio = { available: true, model: picked, detail: `연결됨 · 모델 ${picked}` };
        }
      }
    } catch (e) {}

    return out;
  }

  async function callOllama(model, prompt) {
    const res = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false })
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = await res.json();
    return data.response || '';
  }

  async function callLmStudio(model, prompt) {
    const res = await fetch('http://127.0.0.1:1234/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], temperature: 0.85 })
    });
    if (!res.ok) throw new Error(`LM Studio HTTP ${res.status}`);
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || '';
  }

  /* -------------------- 4. OpenRouter 스마트 모델 자동 선택 (무료 모델 우선 폴백) -------------------- */
  async function callOpenRouterSmart(apiKey, provider, prompt) {
    const candidates = provider === 'chatgpt'
      ? ['openai/gpt-4o-mini', 'openrouter/free']
      : provider === 'claude'
        ? ['anthropic/claude-3.5-haiku', 'openrouter/free']
        : ['google/gemini-2.0-flash-001', 'openrouter/free'];

    let lastErr = null;
    for (const model of candidates) {
      try {
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
            'HTTP-Referer': location.origin,
            'X-Title': 'NearFar AI Character Chat'
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.85
          })
        });
        if (!res.ok) {
          lastErr = new Error(`OpenRouter ${model} HTTP ${res.status}`);
          continue;
        }
        const data = await res.json();
        const txt = data?.choices?.[0]?.message?.content || '';
        if (txt) {
          return { raw: txt, label: model === 'openrouter/free' ? 'LIVE · OpenRouter(무료)' : `LIVE · ${model.split('/')[1]}` };
        }
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('OpenRouter 호출 실패');
  }

  /* -------------------- 5. 통합 자동 탐색 & 최적 베이스 선택 -------------------- */
  function selectBestActiveBase() {
    const s = scanState.sources;
    let pref = '';
    try { pref = localStorage.getItem(PREFERRED_BASE_KEY) || ''; } catch (e) {}
    if (pref && s[pref] && s[pref].available) {
      const p = s[pref];
      scanState.activeBase = { id: p.id, name: p.name, badge: `${p.icon} ${p.name.split(' ')[0]}`, detail: p.detail };
      return scanState.activeBase;
    }

    const order = ['openrouter', 'gemini', 'openai', 'claude', 'chrome_nano', 'ollama', 'lmstudio', 'free_cloud', 'builtin'];
    for (const id of order) {
      if (s[id] && s[id].available) {
        const p = s[id];
        scanState.activeBase = {
          id: p.id,
          name: p.name,
          badge: id === 'free_cloud'
            ? '🆓 무료 AI 활성'
            : id === 'builtin'
              ? '⚡ 내장 엔진'
              : `${p.icon} ${p.name.split(' ')[0]} 연동`,
          detail: p.detail
        };
        return scanState.activeBase;
      }
    }
    return scanState.activeBase;
  }

  async function scanAll(options = {}) {
    scanState.scanning = true;
    const keys = window.StudioChatBridge ? window.StudioChatBridge.getMergedKeys() : {};

    // 클라우드 키 점검
    scanState.sources.openrouter.available = !!keys.openrouter;
    scanState.sources.openrouter.model = keys.openrouter ? 'auto (GPT·Gemini·Claude·무료)' : '';
    scanState.sources.openrouter.detail = keys.openrouter ? '연결됨 · 무료/유료 멀티 AI 자동 라우팅 활성' : '미연결 · 구글 계정 1클릭 연결 가능';

    scanState.sources.gemini.available = !!keys.gemini;
    scanState.sources.gemini.detail = keys.gemini ? '연결됨 · Gemini 2.5 Flash 자동 활성' : '미연결 · 무료 키 10초 발급 가능';

    scanState.sources.openai.available = !!keys.openai;
    scanState.sources.openai.detail = keys.openai ? '연결됨 · GPT-4o mini 활성' : '미연결';

    scanState.sources.claude.available = !!keys.claude;
    scanState.sources.claude.detail = keys.claude ? '연결됨 · Claude Haiku 활성' : '미연결';

    // 브라우저 내장 AI + 로컬 PC AI 병렬 탐색
    const [nanoRes, localRes] = await Promise.all([
      probeChromeBuiltInAI(),
      probeLocalServers(!!options.probeLocal)
    ]);

    scanState.sources.chrome_nano.available = nanoRes.available;
    scanState.sources.chrome_nano.detail = nanoRes.detail;

    scanState.sources.ollama.available = localRes.ollama.available;
    scanState.sources.ollama.model = localRes.ollama.model;
    scanState.sources.ollama.detail = localRes.ollama.detail;

    scanState.sources.lmstudio.available = localRes.lmstudio.available;
    scanState.sources.lmstudio.model = localRes.lmstudio.model;
    scanState.sources.lmstudio.detail = localRes.lmstudio.detail;

    scanState.lastScannedAt = new Date().toTimeString().slice(0, 5);
    scanState.scanning = false;
    selectBestActiveBase();

    window.dispatchEvent(new CustomEvent('ai-discovery-updated', { detail: scanState }));
    return scanState;
  }

  function setPreferredBase(id) {
    try {
      if (id) localStorage.setItem(PREFERRED_BASE_KEY, id);
      else localStorage.removeItem(PREFERRED_BASE_KEY);
    } catch (e) {}
    selectBestActiveBase();
    window.dispatchEvent(new CustomEvent('ai-discovery-updated', { detail: scanState }));
  }

  async function callFreeNoLoginCloudAI(systemPrompt, userText) {
    const now = Date.now();
    if (now - lastFreeCloudCallAt < FREE_CLOUD_COOLDOWN_MS) {
      return null; // 45초 공용 무료 쿨다운 구간에는 지연/에러 없이 내장 엔진으로 즉시 매끄럽게 응답
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch('https://text.pollinations.ai/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          model: 'openai',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userText }
          ]
        })
      });
      if (!res.ok) {
        if (res.status === 402 || res.status === 429) {
          lastFreeCloudCallAt = Date.now();
        }
        return null;
      }
      const data = await res.json();
      const raw = data?.choices?.[0]?.message?.content || '';
      if (raw) {
        lastFreeCloudCallAt = Date.now();
        return { raw, label: 'FREE · 무가입 무료 AI' };
      }
    } catch (e) {
      // 네트워크 일시 오류 시 조용히 내장 엔진 폴백
    } finally {
      clearTimeout(timer);
    }
    return null;
  }

  /* 자동 탐색된 온디바이스 / 로컬 AI / 무가입 무료 클라우드 AI 호출 헬퍼 (아이디·키 없을 때 자동 사용!) */
  async function tryDiscoveredLocalOrBrowserAI(prompt, extra = {}) {
    const s = scanState.sources;
    const pref = scanState.activeBase ? scanState.activeBase.id : '';
    if (pref === 'builtin') return null;

    if (s.chrome_nano.available) {
      const raw = await callChromeBuiltInAI(prompt);
      if (raw) return { raw, label: 'FREE · 크롬 내장 AI (Gemini Nano)' };
    }
    if (s.ollama.available && s.ollama.model) {
      const raw = await callOllama(s.ollama.model, prompt);
      if (raw) return { raw, label: `FREE · Ollama (${s.ollama.model})` };
    }
    if (s.lmstudio.available && s.lmstudio.model) {
      const raw = await callLmStudio(s.lmstudio.model, prompt);
      if (raw) return { raw, label: `FREE · LM Studio (${s.lmstudio.model})` };
    }
    // 아이디·키가 전혀 없는 일반 방문자도 무료 생성형 AI를 자동 사용!
    if (s.free_cloud.available) {
      const sysPrompt = extra.freeSystemPrompt || prompt;
      const usrPrompt = extra.userText || '안녕!';
      const freeRes = await callFreeNoLoginCloudAI(sysPrompt, usrPrompt);
      if (freeRes && freeRes.raw) return freeRes;
    }
    return null;
  }

  window.AiAutoDiscovery = {
    getState: () => scanState,
    startOpenRouterOAuth,
    handleOAuthCallbackIfPresent,
    scanAll,
    setPreferredBase,
    callOpenRouterSmart,
    callFreeNoLoginCloudAI,
    tryDiscoveredLocalOrBrowserAI
  };
})();
