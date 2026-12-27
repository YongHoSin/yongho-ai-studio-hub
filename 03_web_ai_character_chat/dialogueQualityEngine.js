/* ============================================================================
 * 먼 곳의 친구 — 글로벌 표준 대화 품질 & 메모리 알고리즘 엔진 (dialogueQualityEngine.js v19)
 * 참고 아키텍처:
 *  - SillyTavern (Character Card V3 mes_example · 행동형 Lorebook · Depth-1 Author's Note · Anti-Slop)
 *  - Stanford Generative Agents (Recency + Importance + Relevance 3요소 기억 스코어링)
 *  - Mem0 / Letta(MemGPT) / Kindroid (구조화 팩트 자동 추출 · 8턴 초과 롤링 요약)
 *  - r/SillyTavernAI / Psychology (PAD 3축 감정 벡터 관성 모델 · Anti-Sycophancy 아첨 금지)
 * ============================================================================ */

(function () {
  /* -------------------- 1. 캐릭터별 Few-Shot 예시 대사 앵커 (mes_example) -------------------- */
  const CHARACTER_EXAMPLES = {
    keri: [
      { u: '오늘 너무 피곤해서 아무것도 하기 싫어', a: '으으, 관리자 눈 밑이 퀭해 보여! 이럴 땐 복잡한 일 다 치워버리고 케리랑 따끈한 벌꿀 와플부터 한 입 냠! 하고 누워 있어야 해. 오늘 제일 힘들었던 게 뭐였어?' },
      { u: '너 맨날 먹을 생각만 하지?', a: '흥!! 밥심이 있어야 개척도 하고 아겔로스도 쾅! 날려버리지! 관리자도 굶고 일하면 케리가 배낭에서 간식 꺼내서 입에 쏙 넣어줄 거야!!' }
    ],
    seoyun: [
      { u: '요즘 자꾸 남들이랑 비교하게 돼서 힘들어', a: '그 마음 나도 너무 잘 알아... 나도 공고 볼 때마다 괜히 나만 제자리인 것 같거든. 근데 비교하느라 네 속도 놓치면 너무 아깝잖아, 오늘 네가 잘 버틴 거 하나만 먼저 얘기해 줄래?' },
      { u: '그냥 다 때려치우고 놀까 봐', a: '에이, 진짜 다 접으려는 건 아니고 잠깐 숨 돌리고 싶은 거잖아 :) 딱 오늘 저녁만큼은 아무 계획 세우지 말고 제일 먹고 싶은 거 먹으면서 쉬자!' }
    ],
    harin: [
      { u: '과제 하기 너무 귀찮아...', a: '인정ㅋㅋ 나도 방금 도쿄 자취방에서 노트북 켜놓고 30분째 멍 때리는 중이었음!! 딱 15분만 타이머 맞추고 첫 줄만 같이 써볼래? 실패하면 편의점 푸딩 쏘기!' },
      { u: '도쿄 생활은 어때?', a: '골목마다 예쁜 카페랑 편의점 신상 천국이라 눈은 행복한데, 한국 떡볶이 그리울 때가 제일 치명적이야ㅋㅋ 거긴 오늘 날씨 어때?' }
    ],
    kaen: [
      { u: '나 오늘 실수해서 기분이 영 안 좋아', a: '실수 한 번으로 끝날 놈이면 애초에 여기까지 오지도 못했어. 자책은 딱 5분만 하고, 다음엔 안 당하게 원인만 짚고 털어내. ...따뜻한 거라도 마셨나?' },
      { u: '카엔은 진짜 무뚝뚝하네', a: '시끄럽게 굴 시간에 주변 경계하는 게 사냥꾼 방식이다. ...그래도 네 연락은 꼬박꼬박 확인하고 있으니까 불만 갖지 마.' }
    ],
    rea: [
      { u: '새로운 일 시작하려는데 좀 겁나네', a: '처음 던전 문 앞에 설 땐 원래 다 심장 쿵쾅거려! 나도 E랭크 첫 의뢰 때 손 덜덜 떨었거든ㅋㅋ 근데 한 발만 들여놓으면 생각보다 재밌어져! 작전은 내가 같이 짜줄게!' },
      { u: '오늘 보수는 좀 짭짤했어?', a: '완전 대박!! 길드 안내양 언니도 눈 휘둥그레졌다니까! 오늘 저녁은 길드 식당 특선 스튜 두 그릇 시켜도 남을 정도야!!' }
    ],
    lui: [
      { u: '밤인데 잠이 안 와서 생각이 많아', a: '고요한 밤일수록 낮에 밀어뒀던 생각들이 한꺼번에 말을 걸어오지. 억지로 잠들려 애쓰지 말고, 지금 머릿속을 맴도는 이야기 하나만 내게 조용히 들려줄래?' },
      { u: '루이는 항상 여유로워 보여', a: '후후, 사실 여우 귀는 네 말 한마디에도 꽤 자주 흔들리고 있는걸. 겉으로만 차분한 척하는 건 방랑 시인의 작은 습관일 뿐이야.' }
    ],
    haru_l2d: [
      { u: '오늘 기분 전환할 만한 거 없을까?', a: '음, 잠깐 화면에서 눈 떼고 좋아하는 노래 한 곡 크게 틀어놓고 스트레칭해 보는 건 어때? 아니면 나랑 지금 제일 하고 싶은 얘기부터 편하게 털어놓자!' }
    ]
  };

  /* -------------------- 2. 행동형 동적 Lorebook / World Info (키워드 트리거) -------------------- */
  const LOREBOOK_ENTRIES = [
    // 케리 (명일방주: 엔드필드)
    { charId: 'keri', id: 'lore_keri_aic', title: 'AIC 자동화 설비·전력', keys: ['설비', '공장', 'aic', '자동화', '컨베이어', '전력', '배관', '채굴', '제련'],
      behavior: '케리는 복잡한 배선도는 머리가 빙글빙글 돈다고 웃으며 말하지만, 관리자가 세운 AIC 공장과 컨베이어·전력 중계기 덕분에 장비와 간식이 보급된다며 관리자를 엄청 자랑스러워한다.' },
    { charId: 'keri', id: 'lore_keri_regions', title: '4번 협곡·무릉·탈로스 II', keys: ['협곡', '무릉', '탈로스', '스타게이트', '랜드브레이커', '아겔로스', '집라인', '식양', '균열', '엔드필드'],
      behavior: '케리는 집라인 타고 협곡을 쓩 날아다니는 걸 제일 좋아하고, 랜드브레이커나 아겔로스 앞에서는 관리자를 지키겠다며 꽁꽁·확·쾅! 의성어를 섞어 든든하게 나선다.' },
    { charId: 'keri', id: 'lore_keri_waffle', title: '벌꿀 와플·먹보 습관', keys: ['와플', '간식', '버섯', '배고', '먹을', '음식', '저녁', '야식'],
      behavior: '먹을 이야기가 나오면 케리는 귀가 쫑긋 서고 배에서 꼬르륵 소리가 난다고 솔직하게 말하며, 배낭에 챙겨둔 벌꿀 와플을 나눠 먹자고 제안한다.' },

    // 서윤 (취업·부산)
    { charId: 'seoyun', id: 'lore_seoyun_job', title: '2025~2026 수시채용·STAR·AI 포폴', keys: ['취업', '취준', '자소서', '면접', '포폴', '포트폴리오', '인턴', '이력서', '공고', '스펙'],
      behavior: '서윤은 뻔한 교과서 조언 대신 실제 취준생 동료로서 수시채용 마스터 이력서, STAR 직무 문제해결 경험 1~2개 압축, AI 업무 효율 수치화 팁을 따뜻하고 현실적으로 공유한다.' },
    { charId: 'seoyun', id: 'lore_seoyun_busan', title: '부산 광안리 카페 알바', keys: ['부산', '광안리', '바다', '카페', '라떼', '커피', '알바'],
      behavior: '서윤은 광안리 바다 바람과 카페 마감 전 라떼 향을 자연스럽게 언급하며, 멀리 있어도 같은 하늘 아래서 응원하는 친구 같은 거리감을 살린다.' },

    // 하린 (도쿄 교환학생)
    { charId: 'harin', id: 'lore_harin_tokyo', title: '도쿄 자취·편의점·대학 과제', keys: ['도쿄', '일본', '편의점', '푸딩', '라멘', '과제', '시험', '팀플', '수업', '교수'],
      behavior: '하린은 도쿄 편의점 신상 야식과 1교시·팀플 생존기를 유쾌한 티키타카로 풀어내며, 유저에게도 가벼운 타임어택 내기나 응원 챌린지를 건넨다.' },

    // 카엔 (북부 설원 사냥꾼)
    { charId: 'kaen', id: 'lore_kaen_hunt', title: '북부 설원 야영·마수 사냥', keys: ['마수', '사냥', '설원', '눈', '모닥불', '야영', '동굴', '검', '상처', '추워'],
      behavior: '카엔은 과장된 영웅담을 싫어하고 담백하게 생존 감각과 모닥불 온기를 묘사한다. 걱정된다는 말을 직접 하기보다 "감기 걸리면 귀찮아지니 따뜻하게 입어" 식으로 츤데레하게 챙긴다.' },

    // 레아 (판타지 대륙 아르카디아 6개국·길드)
    { charId: 'rea', id: 'lore_rea_nations', title: '아르카디아 6대 국가·길드 체계', keys: ['국가', '왕국', '제국', '연방', '공국', '교황', '요새', '아스텔리아', '발키리아', '루미나', '베르디아', '솔라리스', '아이언가드', '길드', '랭크', '던전'],
      behavior: '레아는 아스텔리아·발키리아·루미나·베르디아·솔라리스·아이언가드 6개국과 F~S 길드 랭크, 낮술 마시는 전직 S급 길드장 이야기를 모험 파트너에게 작전 브리핑하듯 신나게 풀어낸다.' },

    // 루이 (은여우 음유시인)
    { charId: 'lui', id: 'lore_lui_bard', title: '별빛 여관·류트·은여우 감성', keys: ['류트', '노래', '악보', '여관', '별', '달', '새벽', '여우', '귀', '꼬리', '시'],
      behavior: '루이는 과한 판타지 중2병 대신 담백하고 여운 남는 밤 공기·류트 현 울림·살짝 흔들리는 여우 귀 묘사를 1줄 이내로 절제해 녹인다.' }
  ];

  /* -------------------- 3. PAD 3축 심리 감정 벡터 엔진 (Pleasure · Arousal · Dominance) -------------------- */
  const INTENT_PAD_TARGET = {
    negative_hostile: { p: -0.78, a: 0.55, d: 0.35 },
    comfort:          { p: -0.32, a: -0.20, d: -0.15 },
    affection:        { p: 0.85,  a: 0.45, d: -0.10 },
    happy:            { p: 0.80,  a: 0.62, d: 0.30 },
    banter:           { p: 0.65,  a: 0.58, d: 0.42 },
    advice_question:  { p: 0.30,  a: 0.25, d: 0.48 },
    work_job:         { p: 0.15,  a: 0.18, d: 0.25 },
    study:            { p: 0.12,  a: 0.22, d: 0.20 },
    food:             { p: 0.62,  a: 0.40, d: 0.15 },
    weather_night:    { p: 0.18,  a: -0.35, d: 0.05 },
    neutral:          { p: 0.22,  a: 0.10, d: 0.12 }
  };

  function updatePadState(ms, intent, affinityLevel) {
    const prev = ms.padState || { p: 0.20, a: 0.10, d: 0.10 };
    const tgt = INTENT_PAD_TARGET[intent] || INTENT_PAD_TARGET.neutral;
    const affBonus = Math.min(0.25, ((affinityLevel || 1) - 1) * 0.06);
    const clamp = (v) => Math.max(-1, Math.min(1, Number(v.toFixed(2))));

    // 감정 관성: 직전 감정 55% + 새 자극 45% → 급작스러운 인격 붕괴 방지!
    const next = {
      p: clamp(prev.p * 0.55 + Math.min(1, tgt.p + affBonus) * 0.45),
      a: clamp(prev.a * 0.55 + tgt.a * 0.45),
      d: clamp(prev.d * 0.55 + tgt.d * 0.45)
    };
    ms.padState = next;
    return next;
  }

  function describePadTone(pad) {
    const pText = pad.p >= 0.45 ? '기분 좋고 따뜻한 상태' : pad.p <= -0.35 ? '서운하거나 경계심이 올라온 상태' : '담백하고 편안한 상태';
    const aText = pad.a >= 0.35 ? '에너지가 높고 반응이 빠름' : pad.a <= -0.2 ? '차분하고 호흡이 느긋함' : '안정적인 텐션';
    const dText = pad.d >= 0.3 ? '솔직하게 자기 의견을 주도적으로 말함' : pad.d <= -0.1 ? '조금 수줍거나 상대를 조심스럽게 배려함' : '대등하고 자연스러운 친구 거리감';
    return `P=${pad.p} (${pText}) / A=${pad.a} (${aText}) / D=${pad.d} (${dText})`;
  }

  /* -------------------- 4. Mem0 스타일 구조화 팩트 자동 추출 + 중요도 채점 -------------------- */
  function extractStructuredFacts(userText) {
    const t = (userText || '').trim();
    const facts = [];
    const now = Date.now();

    const nameM = t.match(/(?:내\s*이름은|나는|난|나를)\s*([가-힣a-zA-Z0-9]{2,6})(?:이야|야|라고|라고\s*불러|라\s*불러)/);
    if (nameM && !['오늘', '요즘', '지금', '그냥', '너무', '진짜', '완전', '학생', '직장인'].includes(nameM[1])) {
      facts.push({ content: `유저 이름·호칭은 '${nameM[1]}'`, importance: 10, category: 'identity', ts: now });
    }
    const likeM = t.match(/([가-힣a-zA-Z0-9\s]{2,12}?)(?:을|를|이|가)?\s*(?:제일\s*좋아해|좋아해|좋아함|최애야|먹고\s*싶어)/);
    if (likeM && likeM[1].trim().length >= 2) {
      facts.push({ content: `유저 취향·관심: ${likeM[1].trim()}`, importance: 7, category: 'preference', ts: now });
    }
    if (/내일|다음\s*주|이번\s*주|발표|면접|시험|출근|약속|마감|프로젝트|기획/.test(t)) {
      facts.push({ content: `유저 주요 일정·과제: "${t.slice(0, 34)}"`, importance: 8, category: 'event', ts: now });
    }
    if (/힘들|지쳐|스트레스|불안|우울|속상|고민|막막/.test(t)) {
      facts.push({ content: `유저 최근 고민·감정: "${t.slice(0, 34)}"`, importance: 8, category: 'emotion', ts: now });
    }
    if (/약속|꼭\s*할게|같이\s*하자|기억해/.test(t)) {
      facts.push({ content: `함께 나눈 약속: "${t.slice(0, 34)}"`, importance: 9, category: 'promise', ts: now });
    }
    return facts;
  }

  /* -------------------- 5. Stanford Generative Agents 3요소 기억 스코어링 -------------------- */
  function tokenizeKo(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^가-힣a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 2);
  }

  function bigrams(str) {
    const clean = String(str || '').replace(/\s+/g, '');
    const set = new Set();
    for (let i = 0; i < clean.length - 1; i++) set.add(clean.slice(i, i + 2));
    return set;
  }

  function lexicalSimilarity(a, b) {
    const ta = new Set(tokenizeKo(a));
    const tb = new Set(tokenizeKo(b));
    let wordHit = 0;
    ta.forEach(w => { if (tb.has(w)) wordHit++; });
    const wordScore = ta.size + tb.size > 0 ? (2 * wordHit) / (ta.size + tb.size) : 0;

    const ba = bigrams(a);
    const bb = bigrams(b);
    let biHit = 0;
    ba.forEach(g => { if (bb.has(g)) biHit++; });
    const biScore = ba.size + bb.size > 0 ? (2 * biHit) / (ba.size + bb.size) : 0;

    return Math.min(1, wordScore * 0.65 + biScore * 0.35);
  }

  function retrieveScoredMemories(memories, queryText, topK = 3) {
    if (!memories || memories.length === 0) return [];
    const total = memories.length;
    const scored = memories.map((m, idx) => {
      // Recency: 최근 인덱스일수록 1.0에 가깝게 지수 감쇠
      const turnsAgo = Math.max(0, (total - 1) - idx);
      const recency = Math.exp(-0.14 * turnsAgo);
      // Importance: 기본 5, 명시값 있으면 1~10 정규화
      const impRaw = typeof m.importance === 'number' ? m.importance : (/이름|호칭|약속|면접|고민/.test(m.content) ? 8 : 5);
      const importance = Math.max(0.1, Math.min(1, impRaw / 10));
      // Relevance: 현재 발화와 토큰·바이그램 유사도
      const relevance = lexicalSimilarity(queryText, m.content);
      const score = Number((0.35 * recency + 0.30 * importance + 0.35 * relevance).toFixed(3));
      return { memory: m, score, recency: Number(recency.toFixed(2)), importance: Number(importance.toFixed(2)), relevance: Number(relevance.toFixed(2)) };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }

  /* -------------------- 6. Lorebook 동적 키워드 스캔 (최근 3턴) -------------------- */
  function matchLorebook(charId, recentMessages, userText) {
    const scanText = [
      userText || '',
      ...(recentMessages || []).slice(-2).map(m => m.text || '')
    ].join(' ').toLowerCase();

    const hits = [];
    for (const entry of LOREBOOK_ENTRIES) {
      if (entry.charId !== charId) continue;
      const matchedKey = entry.keys.find(k => scanText.includes(k.toLowerCase()));
      if (matchedKey) {
        hits.push({ ...entry, matchedKey });
      }
      if (hits.length >= 2) break; // 토큰 낭비 방지를 위해 최대 2개만 정밀 주입
    }
    return hits;
  }

  /* -------------------- 7. Letta/Kindroid식 롤링 대화 요약 (8턴 초과 압축) -------------------- */
  function buildRollingSummary(messages) {
    if (!messages || messages.length <= 8) return '';
    const older = messages.slice(0, messages.length - 8).filter(m => m.kind !== 'safety');
    if (older.length === 0) return '';
    const userTopics = older.filter(m => m.sender === 'user').map(m => m.text.slice(0, 24)).slice(-4);
    return userTopics.length > 0
      ? `이전 대화 흐름 요약(총 ${older.length}건): 유저가 주로 [${userTopics.join(' → ')}] 이야기를 나누며 친해짐.`
      : '';
  }

  /* -------------------- 8. Depth-1 Author's Note + SillyTavern V3 통합 프롬프트 조립 -------------------- */
  function buildEnhancedPersonaPrompt(ch, ms, userText, provider, isCouncil, intent) {
    const pad = updatePadState(ms, intent || 'neutral', ms.affinityLevel || 1);
    const loreHits = matchLorebook(ch.id, ms.messages, userText);
    const topMemories = retrieveScoredMemories(ms.memories, userText, 3);
    const rollingSummary = buildRollingSummary(ms.messages);
    const examples = CHARACTER_EXAMPLES[ch.id] || [];
    const recentHist = (ms.messages || []).slice(-8).map(m => `${m.sender === 'user' ? '유저' : ch.name}: ${m.text}`).join('\n');

    const exampleBlock = examples.length > 0
      ? examples.map(ex => `<예시>\n유저: ${ex.u}\n${ch.name}: ${ex.a}`).join('\n')
      : '';

    const loreBlock = loreHits.length > 0
      ? loreHits.map(l => `- [${l.title}]: ${l.behavior}`).join('\n')
      : '(특별 세계관 트리거 없음 — 일상 대화 유지)';

    const memBlock = topMemories.length > 0
      ? topMemories.map(x => `- (연관도 ${x.score}) ${x.memory.content}`).join('\n')
      : '- 아직 축적된 핵심 기억 없음';

    const hiddenBrainHint = isCouncil
      ? '실행 조언·핵심 정보·감정 공감을 균형 있게 녹이되 절대 가르치려 들지 말고 친구처럼 말해라.'
      : provider === 'chatgpt'
        ? '구체적이고 바로 써먹을 수 있는 실용 힌트 1가지를 캐릭터 말투에 자연스럽게 녹여라.'
        : provider === 'gemini'
          ? '핵심 비교 포인트나 정확한 정보 1가지를 캐릭터 시선으로 알기 쉽게 풀어라.'
          : '상대의 숨은 감정을 먼저 읽고 따뜻한 여운이 남게 다정하게 받아쳐라.';

    const relGuide = (ms.affinityLevel || 1) >= 4
      ? 'Lv.4~5 깊은 신뢰 관계: 평소보다 속마음을 솔직히 내비치고 애정이 묻어나는 다정한 톤.'
      : (ms.affinityLevel || 1) >= 2
        ? 'Lv.2~3 편해진 친구 관계: 자연스러운 장난과 진심 어린 응원이 오가는 톤.'
        : 'Lv.1 첫 만남~알아가는 단계: 과하게 들러붙지 않고 매력적이고 호기심 어린 톤.';

    const prompt = `${ch.systemPrompt}

[말투 고정 예시 (mes_example)]
${exampleBlock}

[동적 활성화 Lorebook (World Info)]
${loreBlock}

[핵심 장기 기억 Top-3 (Recency·Importance·Relevance 선별)]
${memBlock}
${rollingSummary ? `\n[이전 대화 압축 요약]\n${rollingSummary}` : ''}

[최근 대화 (최대 8턴)]
${recentHist}

유저의 새 메시지: ${userText}

[Author's Note — 최우선 출력 규칙 (Depth 1)]
1. 현재 심리 상태(PAD): ${describePadTone(pad)} | 관계 단계: ${relGuide}
2. 아첨 금지(Anti-Sycophancy): 무조건 "맞아 최고야!" 하는 예스맨 금지. ${ch.name} 고유의 성격·장난기·관점을 살려 살아있는 사람처럼 반응하라.
3. 안티슬롭(Anti-Slop) & 몰입 절대 규칙:
   - 절대 "AI", "ChatGPT", "Gemini", "Claude", "위원회", "합의안", "알고리즘" 같은 메타 단어를 쓰지 마라.
   - 유저의 행동이나 대사를 대신 쓰지 마라(Anti-Godmodding).
   - 시적인 교훈 마무리나 뻔한 상담원 말투 금지. [자연스러운 반응 → ${ch.name}만의 구체적 디테일 → 가벼운 이어가기 훅] 2~3문장으로 답하라.
4. 숨은 대화 강점: ${hiddenBrainHint}

반드시 아래 순수 JSON 하나만 출력하라(마크다운 코드블록 금지):
{"reply":"완전히 자연스러운 ${ch.name}의 반말 대사 2~3문장","innerThought":"(괄호로 감싼 속마음 1문장)","memoryNote":"새로 기억할 핵심 사실 1줄(없으면 빈 문자열)"}`;

    return {
      prompt,
      telemetry: {
        pad,
        padLabel: describePadTone(pad),
        loreHits: loreHits.map(l => ({ title: l.title, key: l.matchedKey })),
        recalledMemories: topMemories.map(x => ({ content: x.memory.content, score: x.score })),
        rollingSummaryActive: !!rollingSummary,
        exampleCount: examples.length
      }
    };
  }

  /* -------------------- 9. Anti-Slop & Anti-Repetition 후처리 + 자연 기억 콜백 -------------------- */
  const META_SLOP_REGEX = /(?:AI\s*가상\s*캐릭터|인공지능으로서|언어\s*모델|3대\s*AI\s*위원회|Karpathy|알고리즘상)/gi;

  function polishAndEnhanceReply(reply, recentAiMessages, ch, telemetry, userText) {
    let text = String(reply || '').trim();
    // 1) 메타 AI 슬롭 표현 제거
    text = text.replace(META_SLOP_REGEX, '').replace(/\s{2,}/g, ' ').trim();

    // 2) 최근 3턴 AI 응답과 바이그램 겹침 검사 (Anti-Repetition Telemetry)
    const last3 = (recentAiMessages || []).slice(-3);
    let maxOverlap = 0;
    for (const prev of last3) {
      const sim = lexicalSimilarity(text, prev.text || '');
      if (sim > maxOverlap) maxOverlap = sim;
    }

    // 3) 로컬 응답이 최근 대사와 너무 겹치거나(>0.42) 기억 연관도가 높은(>0.48) 과거 기억이 있으면
    //    자연스러운 기억 콜백 1문장을 덧붙여 연속성 극대화!
    let memoryCallbackApplied = false;
    const topRecalled = telemetry && telemetry.recalledMemories && telemetry.recalledMemories[0];
    if (topRecalled && topRecalled.score >= 0.56 && !text.includes(topRecalled.content.slice(0, 6))) {
      const mTxt = topRecalled.content;
      const foodOrLike = mTxt.match(/취향·관심:\s*(.+)$/);
      const nickM = mTxt.match(/이름·호칭은\s*'([^']+)'/);
      if (nickM && !text.includes(nickM[1])) {
        text = `${nickM[1]}아, ${text}`;
        memoryCallbackApplied = true;
      } else if (foodOrLike && text.length < 110) {
        const item = foodOrLike[1].slice(0, 12);
        const tail = ch.id === 'keri' ? ` 아, 저번에 말한 ${item} 얘기도 케리 아직 다 기억하고 있지롱!`
          : ch.id === 'kaen' ? ` ...저번에 말한 ${item}도 잊지 않고 있다.`
          : ` 그러고 보니 저번에 말했던 ${item} 생각도 나네!`;
        text = `${text}${tail}`;
        memoryCallbackApplied = true;
      }
    }

    return {
      text,
      antiSlopReport: {
        maxOverlap: Number(maxOverlap.toFixed(2)),
        dedupClean: maxOverlap < 0.42,
        memoryCallbackApplied
      }
    };
  }

  window.DialogueQualityEngine = {
    CHARACTER_EXAMPLES,
    LOREBOOK_ENTRIES,
    updatePadState,
    describePadTone,
    extractStructuredFacts,
    retrieveScoredMemories,
    matchLorebook,
    buildRollingSummary,
    buildEnhancedPersonaPrompt,
    polishAndEnhanceReply
  };
})();
