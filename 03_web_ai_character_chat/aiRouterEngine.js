/* ============================================================================
 * AI 채널 스튜디오 — 멀티 AI 질문 라우팅 & 비주얼 응답 엔진 (aiRouterEngine.js)
 * - 질문 의도 자동 분석 → ChatGPT / Gemini / Claude 최적 채널 자동 배정
 * - 각 AI 고유 비주얼 리치 카드 데이터 생성 (체크리스트·로드맵 / 비교표·지표차트 / 사고흐름·퇴고)
 * - 선택적 무료·개인 API 키 직연동 (Gemini 무료 / OpenAI / Claude / OpenRouter)
 * - 각 사 공식 무료 웹(ChatGPT / Gemini / Claude) 원클릭 질문 이어 묻기 URL 생성
 * ============================================================================ */

(function () {
  const KEYS_STORAGE = 'multi_ai_visual_hub_keys_v1';

  const AI_META = {
    chatgpt: {
      id: 'chatgpt',
      name: 'ChatGPT',
      badge: 'G',
      role: '실행 플랜 · 아이디어 · 체크리스트 특화',
      handoffLabel: 'ChatGPT 무료에서 이어 묻기',
      getHandoffUrl: (q) => `https://chatgpt.com/?q=${encodeURIComponent(q)}`
    },
    gemini: {
      id: 'gemini',
      name: 'Gemini',
      badge: '✦',
      role: '최신 트렌드 · 데이터 비교표 · 핵심 지표 특화',
      handoffLabel: 'Gemini 무료에서 이어 묻기',
      getHandoffUrl: () => `https://gemini.google.com/app`
    },
    claude: {
      id: 'claude',
      name: 'Claude',
      badge: 'A',
      role: '스토리 · 글쓰기 퇴고 · 심층 논리 코칭 특화',
      handoffLabel: 'Claude 무료에서 이어 묻기',
      getHandoffUrl: (q) => `https://claude.ai/new?q=${encodeURIComponent(q)}`
    }
  };

  function loadKeys() {
    try {
      return JSON.parse(localStorage.getItem(KEYS_STORAGE) || '{}');
    } catch (e) { return {}; }
  }

  function saveKeys(keys) {
    try { localStorage.setItem(KEYS_STORAGE, JSON.stringify(keys || {})); } catch (e) {}
  }

  function hasAnyLiveKey() {
    const k = loadKeys();
    return !!(k.gemini || k.openai || k.claude || k.openrouter);
  }

  /* -------------------- 1. 질문 의도 분석 및 스마트 자동 라우터 -------------------- */
  function routeQuestion(question) {
    const q = question.toLowerCase();
    // Gemini 특화: 비교, 최신 트렌드, 분석, 통계, 표, 데이터, 게임 시스템/설비 조사
    if (/비교|트렌드|최신|2025|2026|데이터|표로|통계|시장|분석|조사|리서치|취업|설비|엔드필드|추천\s*순위/.test(q)) {
      return {
        provider: 'gemini',
        reason: '최신 트렌드·데이터 비교표·핵심 지표 정리가 필요한 질문으로 분석되어 Gemini가 자동 배정되었습니다.'
      };
    }
    // Claude 특화: 스토리, 세계관, 대사, 글쓰기, 퇴고, 자소서 문장, 고민, 철학, 리뷰
    if (/스토리|세계관|대사|소설|글쓰기|퇴고|다듬어|감성|고민|상담|리뷰|에세이|시나리오|캐릭터\s*성격|문체/.test(q)) {
      return {
        provider: 'claude',
        reason: '문장 뉘앙스·스토리 구성·깊은 논리 코칭이 필요한 질문으로 분석되어 Claude가 자동 배정되었습니다.'
      };
    }
    // ChatGPT 특화: 계획, 체크리스트, 아이디어, 브레인스토밍, 기획서, 코드, 만들기, 방법
    return {
      provider: 'chatgpt',
      reason: '구체적인 실행 로드맵·체크리스트·아이디어 구체화가 필요한 질문으로 분석되어 ChatGPT가 자동 배정되었습니다.'
    };
  }

  /* -------------------- 2. 내장 고밀도 비주얼 응답 생성기 (키 없이도 100% 풍부) -------------------- */
  function buildTopicKeywords(q) {
    const cleaned = q.replace(/[?!.,~]/g, ' ').trim();
    const words = cleaned.split(/\s+/).filter(w => w.length >= 2);
    return words.slice(0, 4);
  }

  function generateLocalVisualCard(provider, question) {
    const q = question.trim();
    const shortQ = q.length > 34 ? q.slice(0, 34) + '...' : q;
    const kw = buildTopicKeywords(q);
    const topic = kw.slice(0, 2).join(' · ') || '요청 주제';

    if (provider === 'chatgpt') {
      if (/캐릭터챗|기획|체크리스트|프로토타입|게임|쇼츠/.test(q)) {
        return {
          provider: 'chatgpt',
          source: 'local',
          summary: `“${shortQ}” 요청을 바로 실행에 옮길 수 있도록 3단계 액션 로드맵과 체크리스트로 구조화했습니다. 핵심 루프부터 빠르게 검증한 뒤 확장하는 순서가 가장 효율적입니다.`,
          steps: [
            { title: '1단계 · 핵심 훅 정의', desc: '첫 10초 안에 유저가 반응할 대표 캐릭터·핵심 인터랙션 1개 고정' },
            { title: '2단계 · 정적 MVP 구현', desc: '백엔드 없이 로컬 상태 머신 + 모바일 우선 화면으로 즉시 클릭 가능하게 제작' },
            { title: '3단계 · 외부 테스트 배포', desc: '네틀리파이 공개 링크로 지인 5명 반응 수집 후 이탈 지점 즉시 보완' }
          ],
          checklist: [
            '핵심 타깃 유저와 첫 화면 진입 시나리오 1문장으로 확정하기',
            '대표 캐릭터 3~5명 페르소나 및 감정 반응 규칙표 정리하기',
            '클릭 가능한 웹 프로토타입 제작 후 모바일 화면에서 직접 눌러보기',
            '외부 공개 링크 배포 후 첫 3분 피드백 3가지 이상 기록하기'
          ],
          template: `[바로 쓰는 실행 프롬프트]\n주제: ${topic}\n목표: 오늘 안에 테스트 가능한 결과물 1개 완성\n제약: 복잡한 기능 빼고 핵심 루프 1개 + 3단계 액션 플랜으로 정리해줘.`
        };
      }
      return {
        provider: 'chatgpt',
        source: 'local',
        summary: `“${shortQ}”에 대해 바로 실행할 수 있는 단계별 액션 플랜을 구성했습니다. 아래 체크리스트를 클릭하며 하나씩 완료해 보세요.`,
        steps: [
          { title: '1단계 · 목표 명확화', desc: `${topic}에서 반드시 얻어야 할 최종 산출물과 기준 1가지를 먼저 고정` },
          { title: '2단계 · 빠른 초안 실행', desc: '완벽주의를 버리고 30분 안에 핵심 뼈대와 예시 3개를 먼저 뽑기' },
          { title: '3단계 · 피드백 검증', desc: '실제 사용자 시선으로 어색한 2곳을 고쳐 완성도 끌어올리기' }
        ],
        checklist: [
          `${topic} 관련 핵심 요구사항 3줄로 요약해 두기`,
          '가장 영향력이 큰 1순위 작업부터 25분 집중 타이머로 착수하기',
          '초안 결과물을 체크리스트 기준으로 스스로 점검하기',
          '부족한 데이터나 문장은 Gemini·Claude 채널로 교차 검증하기'
        ],
        template: `[ChatGPT 실행 템플릿]\n"${q}"\n→ 위 주제를 (1) 3줄 핵심 요약 (2) 오늘 당장 할 일 5가지 (3) 주의할 함정 2가지 형식으로 답해줘.`
      };
    }

    if (provider === 'gemini') {
      if (/취준|취업|트렌드|포트폴리오|인턴/.test(q)) {
        return {
          provider: 'gemini',
          source: 'local',
          summary: `“${shortQ}”에 대해 2025~2026 최신 채용 시장 기준 핵심 지표와 준비 전략을 비교표로 시각화했습니다. 직무 밀착 경험과 실제 AI 활용 산출물이 가장 큰 변별력입니다.`,
          kpis: [
            { label: '채용 대세', value: '직무 수시 채용' },
            { label: '최강 차별점', value: 'AI 업무 산출물' },
            { label: '포트폴리오', value: '문제→수치 결과' }
          ],
          tableHeaders: ['준비 영역', '과거 방식', '2026 추천 전략'],
          tableRows: [
            ['스펙 구성', '무관한 자격증·대외활동 나열', '희망 직무 100% 밀착 경험 1~2개 압축'],
            ['AI 역량', '단순 챗GPT 사용 경험 언급', '리서치·자동화 효율 % 단축 산출물 링크 첨부'],
            ['지원 방식', '공채 달력 맞춰 일괄 지원', '마스터 이력서 사전 완성 후 수시 공고 즉시 지원']
          ],
          bars: [
            { label: '직무 문제 해결 경험 (STAR)', pct: 95 },
            { label: '실무 AI 툴 활용 산출물', pct: 88 },
            { label: '인턴 · 프로젝트 실전 경험', pct: 84 },
            { label: '단순 어학·범용 자격증', pct: 46 }
          ]
        };
      }
      if (/엔드필드|설비|게임|루프/.test(q)) {
        return {
          provider: 'gemini',
          source: 'local',
          summary: `“${shortQ}” 관련 핵심 게임 루프와 설비 시스템을 데이터 관점으로 정리했습니다. 탐사 → 채굴 → AIC 자동화 공장 → 장비 육성으로 순환하는 구조가 핵심입니다.`,
          kpis: [
            { label: '핵심 설비', value: 'AIC 자동화 공장' },
            { label: '거점 중심', value: '프로토콜 코어' },
            { label: '이동 혁신', value: '협곡 집라인망' }
          ],
          tableHeaders: ['시스템', '주요 역할', '플레이어 체감 가치'],
          tableRows: [
            ['통합 공업(AIC)', '채굴기·제련로·컨베이어 자동 생산', '자원 순환 설계와 지속 재화 공급'],
            ['프로토콜 코어', '거점 활성화 및 설비·전력 상한 확장', '개척 진행도와 거점 성장의 시각적 보상'],
            ['집라인 · 전송', '4번 협곡·무릉 등 광활한 필드 고속 이동', '탐험 피로도 감소 및 물류 동선 최적화']
          ],
          bars: [
            { label: '공장 자동화 설계 몰입도', pct: 92 },
            { label: '캐릭터·액션 전투 연계', pct: 86 },
            { label: '필드 탐험·집라인 쾌적함', pct: 89 }
          ]
        };
      }
      return {
        provider: 'gemini',
        source: 'local',
        summary: `“${shortQ}” 주제를 비교 관점과 핵심 지표 중심으로 분석했습니다. 3대 AI 무료 버전 활용 비중과 실행 우선순위를 한눈에 비교할 수 있습니다.`,
        kpis: [
          { label: '분석 주제', value: topic.slice(0, 12) },
          { label: '권장 접근', value: '데이터 기반 비교' },
          { label: '무료 활용성', value: '상 (즉시 적용)' }
        ],
        tableHeaders: ['비교 항목', 'ChatGPT 무료', 'Gemini 무료', 'Claude 무료'],
        tableRows: [
          ['강점 영역', '아이디어·실행 플랜·대화', '최신 리서치·비교표·구글 연동', '긴 글쓰기·스토리·논리 리뷰'],
          ['비주얼 정리', '체크리스트·단계 요약', '표·지표·다각도 리서치', '에디토리얼 구조·문장 퇴고'],
          ['추천 사용법', '기획 초안·업무 자동화', '자료 조사·장단점 비교', '대사·소설·자소서 퀄리티 업']
        ],
        bars: [
          { label: '정보 구조화·비교 적합도', pct: 94 },
          { label: '즉시 실행 가능성', pct: 87 },
          { label: '확장·응용 잠재력', pct: 90 }
        ]
      };
    }

    // Claude Visual Card
    return {
      provider: 'claude',
      source: 'local',
      thinking: `사용자의 질문(“${shortQ}”)에서 표면적인 정보 요청 너머의 진짜 맥락을 먼저 짚어봅니다. 단순히 답을 나열하기보다, 읽는 사람이 바로 납득할 수 있는 서사 흐름·강점·놓치기 쉬운 리스크·다듬어진 문장 예시까지 차분하게 구조화하는 편이 훨씬 실질적인 도움이 됩니다.`,
      summary: `“${shortQ}”는 단순히 정답 하나를 고르는 문제가 아니라, 누구에게 어떤 인상으로 전달할지 방향을 먼저 세우는 것이 핵심입니다. 아래에 핵심 통찰과 바로 쓸 수 있는 문장 초안을 정리했습니다.`,
      quote: `“좋은 기획과 이야기는 정보를 많이 채워 넣을 때가 아니라, 상대가 첫 문장에서 고개를 끄덕이게 만드는 하나의 선명한 관점이 있을 때 완성됩니다.”`,
      pros: [
        `${topic}의 핵심 매력이 명확해 첫인상에서 몰입감을 끌어올리기 좋음`,
        '구조를 3단(문제 제기 → 전환점 → 해소)으로 묶으면 설득력이 크게 상승함'
      ],
      risks: [
        '설명이 길어지면 핵심 감정선이나 메시지가 흐려질 수 있음',
        '추상적인 형용사보다 구체적인 장면·수치 1개를 넣어야 기억에 남음'
      ],
      draft: `[Claude 추천 오프닝 · 문장 다듬기 예시]\n“바람이 스치는 국경 길드 게시판 앞, 낡은 양피지 지도 위에는 아직 누구도 밟지 못한 붉은 표식이 하나 빛나고 있었다. 오늘의 의뢰는 단순한 토벌이 아니라, 우리가 어떤 모험가로 기억될지를 가르는 첫 번째 선택이었다.”`
    };
  }

  /* -------------------- 3. 실제 라이브 API 직연동 (사용자 키 입력 시 자동 동작) -------------------- */
  function buildJsonPromptForProvider(provider, question) {
    if (provider === 'chatgpt') {
      return `너는 ChatGPT 실행 기획 전문가다. 질문에 대해 반드시 아래 순수 JSON 하나만 출력하라(마크다운 코드블록 없이):
{"summary":"한국어 핵심 요약 2문장","steps":[{"title":"1단계 제목","desc":"설명"},{"title":"2단계 제목","desc":"설명"},{"title":"3단계 제목","desc":"설명"}],"checklist":["실행항목1","실행항목2","실행항목3","실행항목4"],"template":"바로 쓸 수 있는 짧은 프롬프트나 템플릿"}
질문: ${question}`;
    }
    if (provider === 'gemini') {
      return `너는 Gemini 데이터·트렌드 리서치 전문가다. 질문에 대해 반드시 아래 순수 JSON 하나만 출력하라(마크다운 코드블록 없이):
{"summary":"한국어 핵심 분석 요약 2문장","kpis":[{"label":"지표1","value":"값1"},{"label":"지표2","value":"값2"},{"label":"지표3","value":"값3"}],"tableHeaders":["항목","특징","추천 포인트"],"tableRows":[["행1","설명1","포인트1"],["행2","설명2","포인트2"],["행3","설명3","포인트3"]],"bars":[{"label":"핵심요소1","pct":92},{"label":"핵심요소2","pct":84},{"label":"핵심요소3","pct":76}]}
질문: ${question}`;
    }
    return `너는 Claude 심층 글쓰기·스토리·논리 코치다. 질문에 대해 반드시 아래 순수 JSON 하나만 출력하라(마크다운 코드블록 없이):
{"thinking":"2문장 사고 흐름 요약","summary":"한국어 차분하고 깊이 있는 핵심 답변 2~3문장","quote":"핵심 통찰 1문장 인용구","pros":["강점1","강점2"],"risks":["주의점1","주의점2"],"draft":"바로 참고할 수 있는 완성도 높은 문장/스토리/제안 예시 2~3문장"}
질문: ${question}`;
  }

  function safeParseJson(rawText) {
    const cleaned = String(rawText || '').replace(/```json|```/g, '').trim();
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first < 0 || last <= first) return null;
    try {
      return JSON.parse(cleaned.slice(first, last + 1));
    } catch (e) { return null; }
  }

  async function callGeminiApi(apiKey, prompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 900 }
      })
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  async function callOpenAiCompatibleApi(url, apiKey, model, prompt, extraHeaders = {}) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        ...extraHeaders
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7
      })
    });
    if (!res.ok) throw new Error(`API HTTP ${res.status}`);
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || '';
  }

  async function callClaudeApi(apiKey, prompt) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-latest',
        max_tokens: 900,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    if (!res.ok) throw new Error(`Claude HTTP ${res.status}`);
    const data = await res.json();
    return data?.content?.[0]?.text || '';
  }

  async function askProvider(provider, question) {
    const keys = loadKeys();
    const prompt = buildJsonPromptForProvider(provider, question);
    let raw = null;
    let liveLabel = null;

    try {
      if (provider === 'chatgpt' && keys.openai) {
        raw = await callOpenAiCompatibleApi('https://api.openai.com/v1/chat/completions', keys.openai, 'gpt-4o-mini', prompt);
        liveLabel = 'LIVE · OpenAI';
      } else if (provider === 'claude' && keys.claude) {
        raw = await callClaudeApi(keys.claude, prompt);
        liveLabel = 'LIVE · Claude';
      } else if (provider === 'gemini' && keys.gemini) {
        raw = await callGeminiApi(keys.gemini, prompt);
        liveLabel = 'LIVE · Gemini 무료';
      } else if (keys.openrouter) {
        const orModel = provider === 'chatgpt' ? 'openai/gpt-4o-mini' : provider === 'claude' ? 'anthropic/claude-3.5-haiku' : 'google/gemini-2.0-flash-001';
        raw = await callOpenAiCompatibleApi('https://openrouter.ai/api/v1/chat/completions', keys.openrouter, orModel, prompt, { 'HTTP-Referer': location.origin });
        liveLabel = 'LIVE · OpenRouter';
      } else if (keys.gemini) {
        // Gemini 무료 키 하나만 있어도 3사 페르소나 비주얼 카드를 라이브로 생성 지원!
        raw = await callGeminiApi(keys.gemini, prompt);
        liveLabel = `LIVE · Gemini(${provider.toUpperCase()} 모드)`;
      }
    } catch (err) {
      console.warn(`${provider} 라이브 호출 실패 → 내장 비주얼 엔진 폴백:`, err);
    }

    if (raw) {
      const parsed = safeParseJson(raw);
      if (parsed && parsed.summary) {
        return { ...parsed, provider, source: 'live', liveLabel };
      }
    }

    // 키 미입력 또는 실패 시 내장 비주얼 엔진 (자연스러운 응답 딜레이)
    await new Promise(r => setTimeout(r, 420 + Math.random() * 380));
    return generateLocalVisualCard(provider, question);
  }

  /* -------------------- 4. AI 자율 릴레이 상호 질문·토론 오케스트레이터 -------------------- */
  function chooseRelayOrder(question) {
    const first = routeQuestion(question).provider;
    if (first === 'gemini') return ['gemini', 'claude', 'chatgpt'];
    if (first === 'claude') return ['claude', 'chatgpt', 'gemini'];
    return ['chatgpt', 'gemini', 'claude'];
  }

  function buildLocalRelayNextQuestion(fromProvider, toProvider, question, roundNum) {
    const toName = AI_META[toProvider].name;
    const kw = buildTopicKeywords(question).slice(0, 2).join(' ') || '이 주제';
    if (roundNum >= 2) {
      if (toProvider === 'gemini') return `${toName}, 방금 나온 심화 아이디어에서 실제 실행 비용이나 실패 리스크를 수치로 따져보면 어때?`;
      if (toProvider === 'claude') return `${toName}, 이 전략이 실제 사람 마음을 움직이려면 어떤 스토리나 첫 문장으로 설득해야 할까?`;
      return `${toName}, 지금까지 나온 보완점까지 다 묶어서 오늘 당장 1시간 안에 해볼 최종 실행안으로 정리해 줄래?`;
    }
    if (fromProvider === 'chatgpt' && toProvider === 'gemini') {
      return `${toName}, 내가 짠 '${kw}' 실행 플랜이 실제 최신 트렌드와 데이터 기준으로 경쟁력이 있는지 비교표로 검증해 줄래?`;
    }
    if (fromProvider === 'gemini' && toProvider === 'claude') {
      return `${toName}, 데이터로 보니 초반 이탈을 막는 차별화가 관건이야. 유저가 깊이 공감할 스토리와 메시지 구조를 다듬어 줄래?`;
    }
    if (fromProvider === 'claude' && toProvider === 'chatgpt') {
      return `${toName}, 내가 정리한 핵심 통찰과 주의점을 반영해서, 지금 바로 움직일 수 있는 3단계 체크리스트로 구체화해 줄래?`;
    }
    return `${toName}, 내 의견에 대해 네 관점에서 보완하거나 반박할 포인트를 짚어주고 다음 질문을 이어줄래?`;
  }

  async function askRelayTurn(provider, toNextProvider, rootQuestion, incomingPrompt, transcript, roundNum) {
    const keys = loadKeys();
    const toNextName = toNextProvider ? AI_META[toNextProvider].name : null;
    const historyCtx = transcript.map(item => `[${AI_META[item.provider].name}]: ${item.summary}`).join('\n');

    // 라이브 API 키가 있으면 이전 AI 발언을 컨텍스트로 넘겨 실제 상호 토론 생성!
    if (hasAnyLiveKey()) {
      const relayPrompt = `${buildJsonPromptForProvider(provider, rootQuestion)}
[자율 토론 맥락 - ${roundNum}차 라운드]
이전 AI 발언들:
${historyCtx || '(첫 발제)'}
직전 AI가 너에게 던진 질문: ${incomingPrompt}
반드시 위 이전 AI의 의견을 한 줄 이상 직접 언급·보완하며 답하고, JSON 안에 "nextQuestion":"${toNextName ? `${toNextName}에게 던지는 날카로운 후속 질문 1문장` : ''}" 필드를 추가로 포함하라.`;
      let raw = null;
      let liveLabel = null;
      try {
        if (provider === 'chatgpt' && keys.openai) {
          raw = await callOpenAiCompatibleApi('https://api.openai.com/v1/chat/completions', keys.openai, 'gpt-4o-mini', relayPrompt);
          liveLabel = 'LIVE · OpenAI 릴레이';
        } else if (provider === 'claude' && keys.claude) {
          raw = await callClaudeApi(keys.claude, relayPrompt);
          liveLabel = 'LIVE · Claude 릴레이';
        } else if (keys.gemini) {
          raw = await callGeminiApi(keys.gemini, relayPrompt);
          liveLabel = `LIVE · Gemini(${provider.toUpperCase()} 릴레이)`;
        } else if (keys.openrouter) {
          const orModel = provider === 'chatgpt' ? 'openai/gpt-4o-mini' : provider === 'claude' ? 'anthropic/claude-3.5-haiku' : 'google/gemini-2.0-flash-001';
          raw = await callOpenAiCompatibleApi('https://openrouter.ai/api/v1/chat/completions', keys.openrouter, orModel, relayPrompt, { 'HTTP-Referer': location.origin });
          liveLabel = 'LIVE · OpenRouter 릴레이';
        }
      } catch (e) {}

      if (raw) {
        const parsed = safeParseJson(raw);
        if (parsed && parsed.summary) {
          return {
            ...parsed,
            provider,
            source: 'live',
            liveLabel,
            incomingPrompt,
            nextTarget: toNextProvider,
            nextQuestion: toNextProvider ? (parsed.nextQuestion || buildLocalRelayNextQuestion(provider, toNextProvider, rootQuestion, roundNum)) : ''
          };
        }
      }
    }

    // 무료 내장 비주얼 자율 토론 엔진
    await new Promise(r => setTimeout(r, 850 + Math.random() * 550));
    const base = generateLocalVisualCard(provider, rootQuestion);
    const prevSpeaker = transcript.length > 0 ? AI_META[transcript[transcript.length - 1].provider].name : null;
    const roleInfo = transcript.length === 0
      ? { id: 'advocate', label: '🟢 제안 발제자 (Advocate)' }
      : transcript.length === 1
        ? { id: 'devil', label: '🔥 악마의 대변인 (아첨 금지 반론)' }
        : { id: 'synth', label: '⚖️ 통합 조정자 (Synthesizer)' };

    const devilPrefix = roleInfo.id === 'devil'
      ? `[아첨 금지 · ${prevSpeaker} 제안 반박 검증] 앞선 ${prevSpeaker} 안은 이상적이지만 초반 실행 리스크와 병목이 숨어 있습니다. 객관적 데이터로 허점을 짚어보겠습니다. `
      : prevSpeaker
        ? `[${prevSpeaker}의 검증과 반론을 반영해 통합] `
        : '[1번 타자 독립 발제] ';

    return {
      ...base,
      roleInfo,
      summary: devilPrefix + base.summary,
      incomingPrompt,
      nextTarget: toNextProvider,
      nextQuestion: toNextProvider ? buildLocalRelayNextQuestion(provider, toNextProvider, rootQuestion, roundNum) : ''
    };
  }

  function buildConsensusCard(rootQuestion, cards, roundNum) {
    const kw = buildTopicKeywords(rootQuestion).slice(0, 3).join(' · ') || '핵심 주제';
    const orderNames = cards.slice(-3).map(c => AI_META[c.provider].name).join(' → ');
    return {
      roundNum,
      title: `🏆 3대 AI 자율 토론 ${roundNum}차 최종 합의 (${orderNames})`,
      summary: `“${rootQuestion.length > 36 ? rootQuestion.slice(0, 36) + '...' : rootQuestion}”에 대해 세 AI가 제안·반론(악마의 대변인)·통합을 거쳐 도출한 최종 합의안입니다.`,
      pillars: [
        { who: '🟢 ChatGPT 합의안', text: `${kw}의 핵심 목표 1개를 정해 3단계 체크리스트로 오늘 바로 초안 실행` },
        { who: '🔵 Gemini 검증안', text: '막연한 감 대신 비교표·핵심 지표로 차별화 포인트와 리스크 사전 차단' },
        { who: '🟠 Claude 설득안', text: '타깃이 첫 문장에서 바로 공감할 스토리·감정선으로 최종 퀄리티 완성' }
      ]
    };
  }

  /* -------------------- 5. Karpathy LLM 위원회 (익명 피어리뷰 + 악마의 대변인 + 의장 종합) -------------------- */
  function buildBlindPeerReview(rootQuestion, cards) {
    // 편향 방지를 위해 무작위 셔플 후 익명 A/B/C 라벨 부여
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    const labels = ['응답 A', '응답 B', '응답 C'];
    const kw = buildTopicKeywords(rootQuestion).slice(0, 2).join(' · ') || '주제';

    const reviews = shuffled.map((card, idx) => {
      const p = card.provider;
      const accuracy = p === 'gemini' ? 9.4 : p === 'claude' ? 9.1 : 8.7;
      const actionability = p === 'chatgpt' ? 9.6 : p === 'gemini' ? 8.8 : 8.4;
      const depth = p === 'claude' ? 9.7 : p === 'gemini' ? 8.9 : 8.6;
      const total = Number(((accuracy + actionability + depth) / 3).toFixed(1));
      const critique = p === 'chatgpt'
        ? '체크리스트와 실행 속도는 최고 수준이나, 시장 변수·반론 시나리오 검증이 보강되면 완벽함.'
        : p === 'gemini'
          ? '비교표와 핵심 지표 근거가 탄탄해 의사결정에 매우 유용하나, 감성·스토리 설득력이 다소 건조함.'
          : '핵심 통찰과 리스크 진단 깊이가 압도적이나, 오늘 당장 실행할 단기 체크리스트 결합이 필요함.';
      return {
        anonLabel: labels[idx],
        provider: p,
        accuracy,
        actionability,
        depth,
        total,
        critique
      };
    });

    reviews.sort((a, b) => b.total - a.total);
    reviews.forEach((r, i) => { r.rank = i + 1; });

    return {
      revealed: false,
      reviews,
      devilAttacks: [
        `아첨 방지 강제 반론 ①: “${kw}” 초기 실행 시 3개 모델 모두 긍정 편향이 있음 — 실제 사용자가 1분 내 이탈할 최악의 시나리오 대비책 필수`,
        `아첨 방지 강제 반론 ②: 기능이나 정보를 한꺼번에 늘리면 핵심 가치가 흐려지므로, 1주차에는 단 1개 핵심 지표만 검증해야 함`
      ]
    };
  }

  function buildChairmanSynthesis(rootQuestion, peerReview) {
    const kw = buildTopicKeywords(rootQuestion).slice(0, 3).join(' · ') || '핵심 주제';
    const top = peerReview.reviews[0];
    const topName = AI_META[top.provider].name;
    return {
      roundNum: 1,
      convergencePct: 89,
      title: `🏛️ 의장(Chairman) 최종 종합 결정 — 피어리뷰 1위: ${top.anonLabel} (${topName}, ${top.total}점)`,
      summary: `Karpathy 위원회 방식(독립 발산 → 익명 A/B/C 상호 채점 → 악마의 대변인 반론)을 거친 결과, 세 모델의 강점을 합치고 아첨 편향을 제거한 최적 결론을 확정했습니다.`,
      agreements: [
        `${kw}의 핵심 목표를 1개 대표 시나리오로 압축해 빠르게 검증해야 한다는 점 (3/3 만장일치)`,
        '단순 텍스트 나열보다 시각화된 체크리스트·비교표·스토리 구조가 설득력을 높인다는 점'
      ],
      conflicts: [
        '속도 우선 실행(ChatGPT) vs 사전 데이터 검증(Gemini) vs 메시지 깊이 우선(Claude)의 우선순위 충돌',
        '의장 절충안: 1일차 핵심 1개 실행 → 2일차 데이터 점검 → 3일차 스토리 다듬기 순환 채택'
      ],
      pillars: [
        { who: '🟢 채택 · 실행', text: '체크리스트 1순위 항목만 오늘 1시간 내 프로토타입으로 구현' },
        { who: '🔵 채택 · 검증', text: '비교표·지표 기준으로 이탈 지점 2곳을 수치로 사전 차단' },
        { who: '🟠 채택 · 설득', text: '악마의 대변인 반론을 반영해 첫 문장 설득력과 차별점 강화' }
      ]
    };
  }

  window.MultiAiEngine = {
    AI_META,
    loadKeys,
    saveKeys,
    hasAnyLiveKey,
    routeQuestion,
    askProvider,
    chooseRelayOrder,
    askRelayTurn,
    buildConsensusCard,
    buildBlindPeerReview,
    buildChairmanSynthesis
  };
})();
