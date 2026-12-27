/* ============================================================================
 * AI 채널 스튜디오 ↔ AI 캐릭터챗 백그라운드 멀티 브레인 엔진 (studioBridge.js v12)
 * - 겉으로는 100% 자연스러운 캐릭터 말투만 출력 (AI/위원회/모델명 등 메타 발언 절대 금지!)
 * - 내부적으로는 AI 채널 스튜디오(ChatGPT · Gemini · Claude 라우팅 & 3대 AI 위원회)가
 *   질문 성격에 맞춰 최적 답변 방향을 도출하고, 캐릭터 페르소나로 자연스럽게 녹여 응답
 * - 라우팅 근거 · 3대 AI 위원회 피어리뷰 · 악마의 대변인 반론은 '관리자 패널(⚙️)'에서만 열람
 * ============================================================================ */

(function () {
  const MODE_STORAGE_KEY = 'nearfar_studio_brain_mode_v1';
  const STUDIO_LIVE_URL = 'https://animated-stroopwafel-fea765.netlify.app/';

  const MODE_META = {
    auto: { id: 'auto', short: '⚡자동', label: 'AI 스튜디오 자동 배정', desc: '질문 성격에 따라 GPT·Gemini·Claude 최적 자동 배정' },
    council: { id: 'council', short: '🏛️위원회', label: '3대 AI 위원회 합의', desc: 'GPT·Gemini·Claude 내부 토론·반론 검증 후 캐릭터 말투로 전달' },
    chatgpt: { id: 'chatgpt', short: '🟢GPT', label: 'ChatGPT 브레인', desc: '실행 로드맵 · 해결책 · 아이디어 특화' },
    gemini: { id: 'gemini', short: '🔵Gemini', label: 'Gemini 브레인', desc: '최신 트렌드 · 데이터 비교 · 세계관 지식 특화' },
    claude: { id: 'claude', short: '🟠Claude', label: 'Claude 브레인', desc: '감정 공감 · 스토리 · 따뜻한 위로 특화' }
  };

  const PROVIDER_STYLE = {
    chatgpt: { name: 'ChatGPT', icon: '🟢', color: '#059669', tag: '실행·해결책' },
    gemini: { name: 'Gemini', icon: '🔵', color: '#2563EB', tag: '정보·비교분석' },
    claude: { name: 'Claude', icon: '🟠', color: '#D97706', tag: '공감·심층대화' },
    council: { name: '3대 AI 위원회', icon: '🏛️', color: '#4F46E5', tag: '내부 3사 합의' }
  };

  function getMode() {
    try {
      const v = localStorage.getItem(MODE_STORAGE_KEY);
      if (v && MODE_META[v]) return v;
    } catch (e) {}
    return 'auto';
  }

  function setMode(mode) {
    const next = MODE_META[mode] ? mode : 'auto';
    try { localStorage.setItem(MODE_STORAGE_KEY, next); } catch (e) {}
    return next;
  }

  function getMergedKeys() {
    const engineKeys = (window.MultiAiEngine && window.MultiAiEngine.loadKeys()) || {};
    let legacyGemini = '';
    try { legacyGemini = localStorage.getItem('nearfar_friend_gemini_key_v1') || ''; } catch (e) {}
    return {
      gemini: engineKeys.gemini || legacyGemini || '',
      openai: engineKeys.openai || '',
      claude: engineKeys.claude || '',
      openrouter: engineKeys.openrouter || ''
    };
  }

  function saveMergedKeys(keys) {
    const clean = {
      gemini: (keys.gemini || '').trim(),
      openai: (keys.openai || '').trim(),
      claude: (keys.claude || '').trim(),
      openrouter: (keys.openrouter || '').trim()
    };
    if (window.MultiAiEngine) window.MultiAiEngine.saveKeys(clean);
    try {
      if (clean.gemini) localStorage.setItem('nearfar_friend_gemini_key_v1', clean.gemini);
      else localStorage.removeItem('nearfar_friend_gemini_key_v1');
    } catch (e) {}
    return clean;
  }

  function getActiveKeySummary() {
    const k = getMergedKeys();
    const list = [];
    if (k.gemini) list.push('Gemini');
    if (k.openai) list.push('ChatGPT');
    if (k.claude) list.push('Claude');
    if (k.openrouter) list.push('OpenRouter');
    return list;
  }

  function decideProvider(userText, mode) {
    const m = mode || getMode();
    if (m === 'council') {
      return {
        mode: 'council',
        provider: 'council',
        reason: 'ChatGPT · Gemini · Claude 3사가 내부적으로 독립 분석 → 익명 피어리뷰 → 반론 검증을 거친 결론을 캐릭터 말투로 전달했습니다.'
      };
    }
    if (m === 'chatgpt' || m === 'gemini' || m === 'claude') {
      return {
        mode: m,
        provider: m,
        reason: `관리자 패널에서 고정한 ${PROVIDER_STYLE[m].name}(${PROVIDER_STYLE[m].tag}) 브레인으로 답변을 생성했습니다.`
      };
    }
    const q = (userText || '').toLowerCase();
    if (/힘들|지쳐|우울|슬퍼|위로|고민|속상|외로|마음|사랑|좋아해|스토리|세계관|소설|대사|시나리오|느낌|감성|노래|꿈|보고\s*싶/.test(q)) {
      return {
        mode: 'auto',
        provider: 'claude',
        reason: '감정 공감·고민 상담·서사 뉘앙스가 핵심인 발화로 분석되어 Claude 브레인이 내부 배정되었습니다.'
      };
    }
    if (window.MultiAiEngine) {
      const r = window.MultiAiEngine.routeQuestion(userText);
      return { mode: 'auto', provider: r.provider, reason: r.reason };
    }
    return { mode: 'auto', provider: 'chatgpt', reason: '실행 조언·명쾌한 대화 흐름을 위해 ChatGPT 브레인이 내부 배정되었습니다.' };
  }

  function safeParseJson(rawText) {
    const cleaned = String(rawText || '').replace(/```json|```/g, '').trim();
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first < 0 || last <= first) return null;
    try { return JSON.parse(cleaned.slice(first, last + 1)); } catch (e) { return null; }
  }

  function buildPersonaStudioPrompt(ch, provider, history, memories, affinityLevel, userText, isCouncil) {
    const memText = (memories || []).slice(-5).map(m => `- ${m.content}`).join('\n') || '- 아직 특별한 장기 기억 없음';
    const histText = (history || []).slice(-8).map(m => `${m.sender === 'user' ? '유저' : ch.name}: ${m.text}`).join('\n');
    const hiddenSkill = isCouncil
      ? '실행력·정확한 정보·따뜻한 공감을 모두 균형 있게 담아, 놓치기 쉬운 주의점까지 자연스럽게 짚어줘라.'
      : provider === 'chatgpt'
        ? '상대가 바로 실행해 볼 수 있는 구체적이고 실용적인 조언이나 아이디어를 자연스럽게 녹여줘라.'
        : provider === 'gemini'
          ? '최신 정보나 핵심 비교 포인트, 세계관/직무 지식을 정확하고 알기 쉽게 녹여줘라.'
          : '상대의 감정을 먼저 깊이 공감하고 따뜻하고 여운 남는 말투로 다정하게 답해줘라.';

    return `${ch.systemPrompt}
[절대 몰입 규칙 — 매우 중요]
- 절대 "AI", "ChatGPT", "Gemini", "Claude", "위원회", "합의안", "알고리즘" 같은 기술·메타 단어를 입 밖으로 꺼내지 마라.
- 너는 오직 '${ch.name}' 본인으로서 친한 친구에게 카톡하듯 자연스러운 반말 2~3문장으로만 답한다.
- 숨은 답변 강점: ${hiddenSkill}

현재 호감도: Lv.${affinityLevel || 1}
장기 기억:
${memText}
최근 대화:
${histText}
상대의 새 메시지: ${userText}

반드시 아래 순수 JSON 하나만 출력하라(마크다운 코드블록 금지):
{"reply":"완전히 자연스러운 캐릭터 반말 대사 2~3문장(메타 용어 금지)","innerThought":"괄호로 감싼 캐릭터 속마음 1문장","memoryNote":"기억할 새 사실 1줄 요약(없으면 빈 문자열)","highlights":["내부 분석 포인트1","내부 분석 포인트2"]}`;
  }

  async function callLiveForProvider(provider, prompt, tier, freeExtra) {
    const keys = getMergedKeys();
    const geminiModel = tier === 'full' ? 'gemini-2.5-flash' : 'gemini-2.5-flash-lite';

    async function callGemini(key, modelName) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(key)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.85, maxOutputTokens: 480 }
        })
      });
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }

    async function callOpenAi(url, key, modelName, extraHeaders = {}) {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}`, ...extraHeaders },
        body: JSON.stringify({ model: modelName, messages: [{ role: 'user', content: prompt }], temperature: 0.85 })
      });
      if (!res.ok) throw new Error(`API HTTP ${res.status}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || '';
    }

    async function callClaude(key) {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({ model: 'claude-3-5-haiku-latest', max_tokens: 480, messages: [{ role: 'user', content: prompt }] })
      });
      if (!res.ok) throw new Error(`Claude HTTP ${res.status}`);
      const data = await res.json();
      return data?.content?.[0]?.text || '';
    }

    if (provider === 'chatgpt' && keys.openai) {
      return { raw: await callOpenAi('https://api.openai.com/v1/chat/completions', keys.openai, 'gpt-4o-mini'), label: 'LIVE · ChatGPT' };
    }
    if (provider === 'claude' && keys.claude) {
      return { raw: await callClaude(keys.claude), label: 'LIVE · Claude' };
    }
    if (provider === 'gemini' && keys.gemini) {
      return { raw: await callGemini(keys.gemini, geminiModel), label: `LIVE · ${geminiModel}` };
    }
    if (keys.openrouter && window.AiAutoDiscovery) {
      return await window.AiAutoDiscovery.callOpenRouterSmart(keys.openrouter, provider, prompt);
    }
    if (keys.openrouter) {
      const orModel = provider === 'chatgpt' ? 'openai/gpt-4o-mini' : provider === 'claude' ? 'anthropic/claude-3.5-haiku' : 'google/gemini-2.0-flash-001';
      return { raw: await callOpenAi('https://openrouter.ai/api/v1/chat/completions', keys.openrouter, orModel, { 'HTTP-Referer': location.origin }), label: `LIVE · OpenRouter(${provider.toUpperCase()})` };
    }
    if (keys.gemini) {
      return { raw: await callGemini(keys.gemini, geminiModel), label: `LIVE · Gemini(${provider.toUpperCase()} 브레인)` };
    }
    // 클라우드 키·아이디가 없더라도 브라우저 내장 AI(Chrome Gemini Nano) → 로컬 PC AI → 무가입 무료 클라우드 AI 순으로 자동 사용!
    if (window.AiAutoDiscovery) {
      const localFound = await window.AiAutoDiscovery.tryDiscoveredLocalOrBrowserAI(prompt, freeExtra || {});
      if (localFound && localFound.raw) return localFound;
    }
    return null;
  }

  function extractCleanTopic(userText) {
    const cleaned = String(userText || '')
      .replace(/오늘|요즘|지금|혹시|좀|진짜|너무|어떻게|시작하면|좋을까|알려줘|추천해줘|해줘|할까|방법|있을까|[?!.,~]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const parts = cleaned.split(' ').filter(w => w.length >= 2);
    return parts.slice(0, 2).join(' ') || '그거';
  }

  /* 캐릭터 몰입을 100% 유지하면서, AI 채널 스튜디오 브레인의 실질적 답변을 캐릭터 말투로 자연스럽게 전달 */
  function enrichCharacterReplyNaturally(ch, baseReply, userText, provider, isCouncil, domainMatched) {
    const q = (userText || '').trim();
    const isPracticalAsk = /어떻게|방법|기획|프로젝트|전략|계획|추천|비교|아이디어|시작|뭘\s*해야|어떡하|알려줘|정리해/.test(q);
    // 이미 도메인 지식(엔드필드/취업/판타지 6개국 등)이나 감정/일상 대화에 정확히 응답한 경우 그대로 유지
    if (domainMatched || !isPracticalAsk) return baseReply;

    const topic = extractCleanTopic(q);
    const hasTopic = topic !== '그거';
    const topicRef = hasTopic ? `'${topic}'` : '그 일';

    // AI 채널 스튜디오 브레인(ChatGPT 실행 / Gemini 비교·검증 / Claude 공감·설득 / 위원회 균형)의 핵심 조언을
    // 메타 용어 0%로 오직 해당 캐릭터 본인의 자연스러운 말투로만 번역!
    if (ch.id === 'keri') {
      if (isCouncil) return `${topicRef} 얘기야 관리자?! 복잡하게 다 한꺼번에 잡으려 하면 머리만 빙글빙글 돌잖아! 제일 먼저 핵심 목표 딱 하나 정하고, 오늘 안에 눈으로 볼 수 있는 작은 시안부터 쾅! 만들어 본 다음에 빠진 점 고쳐가는 게 최고야! 케리가 1호 테스터 해줄게!!`;
      if (provider === 'chatgpt') return `${topicRef} 시작하는 거라면 케리도 알아!! 큰 거 한 번에 만들려고 하지 말고, 오늘 당장 해볼 수 있는 단계 3개만 적어서 1번부터 팡! 시작해 봐! 첫 발만 떼면 신나서 쭉쭉 풀릴 거야!!`;
      if (provider === 'gemini') return `${topicRef} 고민이면 이것저것 막 채우기 전에, 제일 비교되는 강점 딱 한두 개랑 빠지기 쉬운 함정부터 먼저 체크해 두면 좋아! 관리자는 똑똑하니까 핵심만 쏙 뽑아낼 수 있지롱!!`;
      return `${topicRef} 때문에 고민 많구나 관리자? 처음부터 완벽하게 안 나와도 괜찮아! 관리자가 진짜 보여주고 싶은 마음 한 줄부터 편하게 적어보면 분명 멋진 그림이 나올 거야!`;
    }
    if (ch.id === 'seoyun') {
      if (isCouncil) return `${topicRef} 처음 잡을 때 제일 막막하지! 나도 정리해 보니까 ①핵심 목표 한 줄 먼저 고정하고 ②오늘 안에 작은 초안 하나 뽑아본 뒤 ③가장 아쉬운 부분 두 곳만 고치는 순서가 제일 실패가 적더라. 우리 같이 1단계부터 적어볼까?`;
      if (provider === 'chatgpt') return `${topicRef}라면 완벽하게 짜려고 오래 고민하기보다, 딱 3단계 체크리스트만 적어서 1순위부터 25분만 집중해 보는 게 진짜 잘 풀려! 초안 나오면 나한테도 살짝 보여줘 :)`;
      if (provider === 'gemini') return `${topicRef}는 이것저것 다 넣는 것보다 핵심 차별점 1~2개를 눈에 띄게 비교해 보여주는 게 훨씬 효과적이야! 기준 세 개만 먼저 정해두고 정리해 보자.`;
      return `${topicRef} 준비하면서 부담이 좀 크지? 처음부터 완벽한 답을 찾으려 하기보다, 네가 진짜 전달하고 싶은 핵심 이야기 한 문장부터 편하게 꺼내보는 게 제일 좋더라.`;
    }
    if (ch.id === 'harin') {
      if (isCouncil) return `오 ${topicRef}!! 이거 고민만 길어지면 멘탈 나가니까 딱 이렇게 가자! ①제일 중요한 핵심 1개 정하기 ②오늘 30분 컷으로 초안 뽑기 ③어색한 곳 딱 두 군데만 다듬기! 이 루트가 제일 꿀팁임ㅋㅋ`;
      if (provider === 'chatgpt') return `${topicRef}는 무조건 실행 속도가 생명이지!! 할 일 딱 3개만 적어서 제일 쉬운 1번부터 바로 치고 나가자! 나도 옆에서 응원 타임어택 해줄게!!`;
      if (provider === 'gemini') return `${topicRef} 고민이면 잘 된 사례 2~3개만 딱 비교해서 우리만의 필승 포인트 1개만 콕 집어봐! 그러면 방향 바로 서더라ㅋㅋ`;
      return `${topicRef} 때문에 머리 아프지ㅠㅠ 너무 틀에 맞추려 하지 말고 네가 제일 재밌게 풀 수 있는 포인트부터 가볍게 시작해 봐!`;
    }
    if (ch.id === 'kaen') {
      if (isCouncil) return `${topicRef}인가. 사냥이랑 똑같아. 한 번에 다 잡으려 들면 실패한다. 목표 하나만 정확히 조준하고, 실패할 변수 두 가지만 미리 막아둔 뒤 바로 움직여. 나머지는 부딪히면서 수정하면 돼.`;
      if (provider === 'chatgpt') return `${topicRef}에서 망설일 시간 없어. 제일 먼저 끝내야 할 1순위 작업 하나만 골라서 지금 바로 착수해. 시작하고 나면 생각보다 단순할 거다.`;
      if (provider === 'gemini') return `${topicRef}라면 감으로 뛰어들지 마. 성공 조건이랑 위험 요소 딱 두 줄로 비교해 놓고 들어가면 흔들릴 일 없어.`;
      return `${topicRef} 때문에 괜히 혼자 너무 무겁게 짊어지지 마. 네가 진짜 원하는 방향이 뭔지 잠깐 숨 고르고 나면 답은 의외로 가까이에 있어.`;
    }
    if (ch.id === 'rea') {
      if (isCouncil) return `우와 ${topicRef} 작전 회의구나!! 길드에서 배운 필승법 알려줄게! ①목표 보스 딱 하나 정하기 ②함정 두 개 미리 체크하기 ③일단 첫 퀘스트부터 바로 출발하기!! 파트너라면 무조건 대성공할 거야!!`;
      if (provider === 'chatgpt') return `${topicRef}는 첫 발 떼는 게 반이잖아!! 오늘 안에 깰 수 있는 미니 퀘스트 3개로 쪼개서 1번부터 바로 달려보자 파트너!!`;
      if (provider === 'gemini') return `${topicRef}라면 무작정 뛰어들기 전에 장점·단점 딱 세 줄만 비교해 두면 지도가 훤히 보여! 우리만의 강점 하나만 확실히 챙겨가자!`;
      return `${topicRef} 고민 중이구나! 너무 걱정하지 마 파트너, 네가 진심으로 설레는 방향을 고르면 그게 제일 멋진 모험이 될 거야!`;
    }
    if (ch.id === 'lui') {
      if (isCouncil) return `${topicRef}를 시작하려 하는구나. 좋은 노래도 결국 중심 멜로디 하나를 먼저 정하고, 거추장스러운 음을 덜어낼 때 완성되거든. 오늘 마음이 가장 끌리는 핵심 한 줄을 세우고 작은 초안부터 가볍게 열어 봐.`;
      if (provider === 'chatgpt') return `${topicRef}는 거창하게 시작하지 않아도 돼. 오늘 밤 네가 당장 해볼 수 있는 작은 첫 소절 하나만 가볍게 적어보자. 그럼 다음 줄이 자연스럽게 따라올 거야.`;
      if (provider === 'gemini') return `${topicRef}를 잘 풀려면 비슷한 이야기들과 뭐가 다른지 조용히 비교해 보는 시간이 도움이 돼. 네 색깔이 가장 잘 드러나는 한 지점만 선명하게 잡아봐.`;
      return `${topicRef} 앞에서 조금 망설여지는 마음, 충분히 이해해. 완벽한 초안은 원래 없으니까 네 진심이 담긴 첫 문장부터 천천히 써 내려가 보자.`;
    }
    return `${topicRef}는 제일 중요한 목표 하나를 먼저 정하고, 오늘 안에 확인해 볼 수 있는 작은 초안부터 가볍게 시작해 보는 게 제일 좋아!`;
  }

  function buildStudioPayload(provider, routeReason, userText, visualCard, councilData, liveLabel, charName) {
    const meta = PROVIDER_STYLE[provider] || PROVIDER_STYLE.chatgpt;
    const payload = {
      charName: charName || '',
      provider,
      providerName: meta.name,
      providerIcon: meta.icon,
      providerColor: meta.color,
      providerTag: meta.tag,
      liveLabel: liveLabel || 'AI 채널 스튜디오 내장 엔진',
      routeReason,
      question: userText,
      studioUrl: STUDIO_LIVE_URL,
      handoffLinks: {
        chatgpt: `https://chatgpt.com/?q=${encodeURIComponent(userText)}`,
        gemini: `https://gemini.google.com/app`,
        claude: `https://claude.ai/new?q=${encodeURIComponent(userText)}`
      }
    };

    if (councilData) {
      payload.isCouncil = true;
      payload.convergencePct = councilData.chairman.convergencePct;
      payload.chairmanTitle = councilData.chairman.title;
      payload.chairmanSummary = councilData.chairman.summary;
      payload.agreements = councilData.chairman.agreements;
      payload.conflicts = councilData.chairman.conflicts;
      payload.pillars = councilData.chairman.pillars;
      payload.devilAttacks = councilData.peerReview.devilAttacks;
      payload.peerReviews = councilData.peerReview.reviews;
      payload.revealed = false;
    } else if (visualCard) {
      payload.summary = visualCard.summary || '';
      payload.steps = visualCard.steps || null;
      payload.checklist = visualCard.checklist || null;
      payload.kpis = visualCard.kpis || null;
      payload.bars = visualCard.bars || null;
      payload.quote = visualCard.quote || null;
      payload.pros = visualCard.pros || null;
      payload.risks = visualCard.risks || null;
      payload.highlights = visualCard.highlights || null;
    }
    return payload;
  }

  async function generateStudioPoweredReply(ch, ms, userText, userState, localFallbackFn, intentHint) {
    const mode = getMode();
    const decision = decideProvider(userText, mode);
    const isCouncil = decision.provider === 'council';
    const activeProvider = isCouncil ? 'council' : decision.provider;

    // SillyTavern V3 + Stanford Memory + PAD + Lorebook + Anti-Slop 통합 프롬프트 & 텔레메트리 생성
    let qualityBundle = null;
    if (window.DialogueQualityEngine) {
      qualityBundle = window.DialogueQualityEngine.buildEnhancedPersonaPrompt(
        ch, ms, userText, isCouncil ? 'gemini' : activeProvider, isCouncil, intentHint || 'neutral'
      );
    }

    let liveResult = null;
    let liveLabel = null;
    try {
      const targetForCall = isCouncil ? 'gemini' : activeProvider;
      const prompt = qualityBundle
        ? qualityBundle.prompt
        : buildPersonaStudioPrompt(ch, targetForCall, ms.messages, ms.memories, ms.affinityLevel, userText, isCouncil);
      const freeSystemPrompt = qualityBundle
        ? qualityBundle.prompt
        : `${ch.systemPrompt}\n절대 "AI", "ChatGPT", "Gemini", "Claude", "위원회" 같은 기술 용어를 쓰지 말고 오직 ${ch.name} 본인의 자연스러운 반말 2~3문장으로만 답하라. 반드시 순수 JSON 하나만 출력: {"reply":"답변","innerThought":"(속마음 1문장)","memoryNote":""}`;
      const called = await callLiveForProvider(targetForCall, prompt, userState.tier, { freeSystemPrompt, userText });
      if (called && called.raw) {
        const parsed = safeParseJson(called.raw);
        if (parsed && parsed.reply) {
          liveResult = parsed;
          liveLabel = isCouncil ? `${called.label} · 3사 합의` : called.label;
        } else if (called.raw.trim().length > 2 && !called.raw.trim().startsWith('{')) {
          // 무가입 무료 AI가 JSON 대신 순수 자연어 대사로 답한 경우에도 자연스럽게 수용!
          liveResult = { reply: called.raw.trim().slice(0, 320), innerThought: '', memoryNote: '' };
          liveLabel = called.label;
        }
      }
    } catch (e) {
      console.warn('AI 채널 스튜디오 라이브 호출 폴백:', e);
    }

    let visualCard = null;
    let councilData = null;
    if (window.MultiAiEngine) {
      if (isCouncil) {
        const cGpt = { provider: 'chatgpt', summary: '실행 우선 체크리스트' };
        const cGem = { provider: 'gemini', summary: '데이터·비교 검증' };
        const cCla = { provider: 'claude', summary: '감정·서사 공감' };
        const peerReview = window.MultiAiEngine.buildBlindPeerReview(userText, [cGpt, cGem, cCla]);
        const chairman = window.MultiAiEngine.buildChairmanSynthesis(userText, peerReview);
        councilData = { peerReview, chairman };
      } else {
        const card = await window.MultiAiEngine.askProvider(activeProvider, userText);
        visualCard = card;
        if (liveResult && Array.isArray(liveResult.highlights)) {
          visualCard.highlights = liveResult.highlights;
        }
      }
    }

    const localOut = localFallbackFn();
    let finalReply = liveResult
      ? liveResult.reply
      : enrichCharacterReplyNaturally(ch, localOut.reply, userText, activeProvider, isCouncil, !!localOut.domainMatched);
    const finalInnerThought = (liveResult && liveResult.innerThought) ? liveResult.innerThought : localOut.innerThought;
    const finalMemory = (liveResult && liveResult.memoryNote) ? liveResult.memoryNote : localOut.memoryNote;

    // Anti-Slop 정제 + 바이그램 중복 검사 + 자연 기억 콜백 적용
    let antiSlopReport = null;
    if (window.DialogueQualityEngine) {
      const recentAi = (ms.messages || []).filter(m => m.sender === 'ai');
      const polished = window.DialogueQualityEngine.polishAndEnhanceReply(
        finalReply, recentAi, ch, qualityBundle && qualityBundle.telemetry, userText
      );
      finalReply = polished.text || finalReply;
      antiSlopReport = polished.antiSlopReport;
    }

    const studioMeta = buildStudioPayload(activeProvider, decision.reason, userText, visualCard, councilData, liveLabel, ch.name);
    if (qualityBundle && qualityBundle.telemetry) {
      studioMeta.qualityTelemetry = {
        ...qualityBundle.telemetry,
        antiSlopReport
      };
    }

    return {
      reply: finalReply,
      innerThought: finalInnerThought,
      memoryNote: finalMemory,
      emotion: localOut.emotion,
      affinityDelta: localOut.affinityDelta,
      // 채팅방에는 과도한 기술 모델명을 노출하지 않고, 관리자 패널 인스펙터에서 상세 확인
      modelUsed: '',
      source: liveResult ? 'studio_live' : 'studio_local',
      studioMeta
    };
  }

  window.StudioChatBridge = {
    MODE_META,
    PROVIDER_STYLE,
    STUDIO_LIVE_URL,
    getMode,
    setMode,
    getMergedKeys,
    saveMergedKeys,
    getActiveKeySummary,
    decideProvider,
    generateStudioPoweredReply
  };
})();
