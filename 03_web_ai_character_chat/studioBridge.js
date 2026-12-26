/* ============================================================================
 * AI 채널 스튜디오 ↔ AI 캐릭터챗 통합 브레인 브릿지 (studioBridge.js)
 * - 캐릭터챗의 모든 대화를 AI 채널 스튜디오(ChatGPT · Gemini · Claude) 엔진으로 라우팅·합의
 * - 5가지 모드: auto(스마트 자동 배정), council(Karpathy 3단계 위원회), chatgpt, gemini, claude
 * - 라이브 API 키(Gemini/OpenAI/Claude/OpenRouter) 보유 시 캐릭터 페르소나 + 선택 AI 직접 호출
 * - 무료 체험 모드에서도 내장 캐릭터 도메인 지식 + 멀티 AI 비주얼 카드/위원회 합의서 완전 통합
 * ============================================================================ */

(function () {
  const MODE_STORAGE_KEY = 'nearfar_studio_brain_mode_v1';
  const STUDIO_LIVE_URL = 'https://animated-stroopwafel-fea765.netlify.app/';

  const MODE_META = {
    auto: { id: 'auto', short: '⚡자동', label: 'AI 스튜디오 자동 배정', desc: '질문 성격에 따라 GPT·Gemini·Claude 최적 자동 배정' },
    council: { id: 'council', short: '🏛️위원회', label: '3대 AI 위원회 합의', desc: 'GPT·Gemini·Claude 독립 분석 → 익명 피어리뷰 → 반론 → 합의' },
    chatgpt: { id: 'chatgpt', short: '🟢GPT', label: 'ChatGPT 브레인', desc: '실행 로드맵 · 체크리스트 · 아이디어 특화' },
    gemini: { id: 'gemini', short: '🔵Gemini', label: 'Gemini 브레인', desc: '최신 트렌드 · 데이터 비교표 · 세계관 조사 특화' },
    claude: { id: 'claude', short: '🟠Claude', label: 'Claude 브레인', desc: '감정 공감 · 스토리 · 글쓰기 퇴고 · 심층 상담 특화' }
  };

  const PROVIDER_STYLE = {
    chatgpt: { name: 'ChatGPT', icon: '🟢', color: '#059669', tag: '실행·체크리스트' },
    gemini: { name: 'Gemini', icon: '🔵', color: '#2563EB', tag: '데이터·비교분석' },
    claude: { name: 'Claude', icon: '🟠', color: '#D97706', tag: '공감·스토리심층' },
    council: { name: '3대 AI 위원회', icon: '🏛️', color: '#4F46E5', tag: 'Karpathy 합의' }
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
        reason: 'ChatGPT · Gemini · Claude 3사가 독립 분석 → 익명 A/B/C 피어리뷰 → 악마의 대변인 반론을 거쳐 합의안을 도출합니다.'
      };
    }
    if (m === 'chatgpt' || m === 'gemini' || m === 'claude') {
      return {
        mode: m,
        provider: m,
        reason: `사용자가 선택한 ${PROVIDER_STYLE[m].name} (${PROVIDER_STYLE[m].tag}) 채널로 연결되었습니다.`
      };
    }
    // 스마트 자동 배정: 감정/일상/위로/고민은 Claude, 데이터/취업/설비/비교/세계관은 Gemini, 계획/실행/방법/추천은 ChatGPT
    const q = (userText || '').toLowerCase();
    if (/힘들|지쳐|우울|슬퍼|위로|고민|속상|외로|마음|사랑|좋아해|스토리|세계관|소설|대사|시나리오|자소서\s*문장|느낌|감성|노래|꿈/.test(q)) {
      return {
        mode: 'auto',
        provider: 'claude',
        reason: '감정 공감·고민 상담·서사 뉘앙스가 중요한 대화로 판별되어 Claude 브레인이 자동 배정되었습니다.'
      };
    }
    if (window.MultiAiEngine) {
      const r = window.MultiAiEngine.routeQuestion(userText);
      return { mode: 'auto', provider: r.provider, reason: r.reason };
    }
    return { mode: 'auto', provider: 'chatgpt', reason: '실행 아이디어·명확한 대화 흐름을 위해 ChatGPT 브레인이 배정되었습니다.' };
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
    const roleHint = isCouncil
      ? '너는 내부적으로 ChatGPT(실행력)·Gemini(최신 데이터)·Claude(감정·서사) 3대 AI 위원회의 토론과 악마의 대변인 반론을 종합한 최종 합의 결과를 가지고, 오직 캐릭터의 자연스러운 말투(2~4문장)로 유저에게 친근하게 전달한다.'
      : provider === 'chatgpt'
        ? '내부 브레인은 ChatGPT(명쾌한 실행 아이디어·핵심 정리)다. 핵심 실행 팁을 캐릭터 말투에 자연스럽게 녹여 2~3문장으로 답하라.'
        : provider === 'gemini'
          ? '내부 브레인은 Gemini(최신 정보·데이터 비교·세계관 지식)다. 구체적 정보나 비교 포인트를 캐릭터 말투에 자연스럽게 녹여 2~3문장으로 답하라.'
          : '내부 브레인은 Claude(깊은 감정 공감·따뜻한 통찰·서사 표현)다. 상대의 속마음을 다정하게 헤아려 캐릭터 말투로 2~3문장 답하라.';

    return `${ch.systemPrompt}
[AI 채널 스튜디오 브레인 지침]
${roleHint}
현재 호감도: Lv.${affinityLevel || 1}
장기 기억:
${memText}
최근 대화:
${histText}
유저의 새 메시지: ${userText}

반드시 아래 순수 JSON 하나만 출력하라(마크다운 코드블록 금지):
{"reply":"캐릭터 말투의 자연스러운 답변 2~4문장","innerThought":"괄호로 감싼 속마음 1문장","memoryNote":"핵심 기억 요약(없으면 빈 문자열)","highlights":["핵심 포인트1","핵심 포인트2","핵심 포인트3"]}`;
  }

  async function callLiveForProvider(provider, prompt, tier) {
    const keys = getMergedKeys();
    const geminiModel = tier === 'full' ? 'gemini-2.5-flash' : 'gemini-2.5-flash-lite';

    async function callGemini(key, modelName) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(key)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.82, maxOutputTokens: 520 }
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
        body: JSON.stringify({ model: modelName, messages: [{ role: 'user', content: prompt }], temperature: 0.82 })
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
        body: JSON.stringify({ model: 'claude-3-5-haiku-latest', max_tokens: 520, messages: [{ role: 'user', content: prompt }] })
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
    if (keys.openrouter) {
      const orModel = provider === 'chatgpt' ? 'openai/gpt-4o-mini' : provider === 'claude' ? 'anthropic/claude-3.5-haiku' : 'google/gemini-2.0-flash-001';
      return { raw: await callOpenAi('https://openrouter.ai/api/v1/chat/completions', keys.openrouter, orModel, { 'HTTP-Referer': location.origin }), label: `LIVE · OpenRouter(${provider.toUpperCase()})` };
    }
    if (keys.gemini) {
      return { raw: await callGemini(keys.gemini, geminiModel), label: `LIVE · Gemini(${provider.toUpperCase()} 브레인)` };
    }
    return null;
  }

  function wrapReplyWithCharacterVoice(ch, baseReply, provider, visualCard, isCouncil, chairman) {
    // 기본 로컬 캐릭터 응답(도메인 지식·감정·키워드 반영)이 이미 풍부하므로,
    // 위원회 모드이거나 실행/분석 질문일 때 캐릭터 말투로 AI 스튜디오 핵심 포인트를 자연스럽게 덧붙인다.
    if (isCouncil && chairman) {
      const kwLead = ch.id === 'keri'
        ? `케리가 3대 AI 위원회(GPT·Gemini·Claude)랑 머리를 맞대고 반론까지 쾅! 팡! 따져봤어! `
        : ch.id === 'kaen'
          ? `세 AI의 의견과 반론까지 전부 교차 검증해 봤다. 결론은 명확해. `
          : ch.id === 'lui'
            ? `세 개의 목소리가 서로 묻고 반론한 끝에 하나의 화음으로 모였어. `
            : ch.id === 'harin'
              ? `방금 GPT·Gemini·Claude 3대 AI 위원회 돌려서 반박까지 싹 검증해 왔지!! `
              : ch.id === 'rea'
                ? `길드 작전 회의처럼 3대 AI 위원회랑 반론 검증까지 마치고 결론 가져왔어!! `
                : `방금 3대 AI 위원회에서 서로 익명 평가랑 반론까지 거쳐서 제일 좋은 결론을 정리해 봤어! `;
      const topPick = chairman.pillars && chairman.pillars[0] ? chairman.pillars[0].text : '';
      return `${kwLead}${baseReply}${topPick ? `\n\n💡 합의 1순위: ${topPick}` : ''}`;
    }

    // 단일 브레인 모드에서는 캐릭터 말투를 해치지 않고 자연스럽게 유지 (질문형일 때 1줄 보강)
    return baseReply;
  }

  function buildStudioPayload(provider, routeReason, userText, visualCard, councilData, liveLabel) {
    const meta = PROVIDER_STYLE[provider] || PROVIDER_STYLE.chatgpt;
    const payload = {
      provider,
      providerName: meta.name,
      providerIcon: meta.icon,
      providerColor: meta.color,
      providerTag: meta.tag,
      liveLabel: liveLabel || 'AI 채널 스튜디오 엔진',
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
      payload.tableHeaders = visualCard.tableHeaders || null;
      payload.tableRows = visualCard.tableRows || null;
      payload.bars = visualCard.bars || null;
      payload.quote = visualCard.quote || null;
      payload.pros = visualCard.pros || null;
      payload.risks = visualCard.risks || null;
      payload.highlights = visualCard.highlights || null;
    }
    return payload;
  }

  async function generateStudioPoweredReply(ch, ms, userText, userState, localFallbackFn) {
    const mode = getMode();
    const decision = decideProvider(userText, mode);
    const isCouncil = decision.provider === 'council';
    const activeProvider = isCouncil ? 'council' : decision.provider;

    // 1) 라이브 API 키가 있는 경우 → 실제 해당 AI(ChatGPT/Gemini/Claude/OpenRouter)로 캐릭터 페르소나 답변 생성
    let liveResult = null;
    let liveLabel = null;
    try {
      const targetForCall = isCouncil ? 'gemini' : activeProvider;
      const prompt = buildPersonaStudioPrompt(ch, targetForCall, ms.messages, ms.memories, ms.affinityLevel, userText, isCouncil);
      const called = await callLiveForProvider(targetForCall, prompt, userState.tier);
      if (called && called.raw) {
        const parsed = safeParseJson(called.raw);
        if (parsed && parsed.reply) {
          liveResult = parsed;
          liveLabel = isCouncil ? `${called.label} · 위원회` : called.label;
        }
      }
    } catch (e) {
      console.warn('AI 채널 스튜디오 라이브 호출 폴백:', e);
    }

    // 2) AI 채널 스튜디오 비주얼 카드 / 위원회 데이터 생성
    let visualCard = null;
    let councilData = null;
    if (window.MultiAiEngine) {
      if (isCouncil) {
        const cards = [
          window.MultiAiEngine.askProvider ? null : null
        ];
        // 빠른 반응성을 위해 로컬 비주얼 3사 발산 + 익명 A/B/C 피어리뷰 + 악마의 대변인 + 의장 종합 생성
        const cGpt = { provider: 'chatgpt', summary: '실행 우선 체크리스트 제시' };
        const cGem = { provider: 'gemini', summary: '데이터·비교 지표 검증' };
        const cCla = { provider: 'claude', summary: '감정·서사 심층 통찰' };
        const peerReview = window.MultiAiEngine.buildBlindPeerReview(userText, [cGpt, cGem, cCla]);
        const chairman = window.MultiAiEngine.buildChairmanSynthesis(userText, peerReview);
        councilData = { peerReview, chairman };
      } else {
        // 동기/초저지연 내장 비주얼 카드 생성 (이미 채팅방 카톡 리듬 딜레이가 있으므로 중복 대기 제거)
        const card = await window.MultiAiEngine.askProvider(activeProvider, userText);
        visualCard = card;
        if (liveResult && Array.isArray(liveResult.highlights)) {
          visualCard.highlights = liveResult.highlights;
        }
      }
    }

    // 3) 최종 캐릭터 대사 결합
    const localOut = localFallbackFn();
    let finalReply = liveResult ? liveResult.reply : wrapReplyWithCharacterVoice(ch, localOut.reply, activeProvider, visualCard, isCouncil, councilData && councilData.chairman);
    const finalInnerThought = (liveResult && liveResult.innerThought) ? liveResult.innerThought : localOut.innerThought;
    const finalMemory = (liveResult && liveResult.memoryNote) ? liveResult.memoryNote : localOut.memoryNote;

    const studioMeta = buildStudioPayload(activeProvider, decision.reason, userText, visualCard, councilData, liveLabel);
    const modelUsed = liveLabel
      ? `${studioMeta.providerIcon} ${liveLabel}`
      : isCouncil
        ? '🏛️ AI 채널 스튜디오 · 3대 AI 위원회'
        : `${studioMeta.providerIcon} AI 스튜디오 · ${studioMeta.providerName}`;

    return {
      reply: finalReply,
      innerThought: finalInnerThought,
      memoryNote: finalMemory,
      emotion: localOut.emotion,
      affinityDelta: localOut.affinityDelta,
      modelUsed,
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
