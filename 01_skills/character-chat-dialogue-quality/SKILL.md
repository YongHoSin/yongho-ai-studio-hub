---
name: character-chat-dialogue-quality
description: >-
  SillyTavern(GitHub), Stanford Generative Agents, Mem0, Letta(MemGPT), Character.AI, Kindroid, Nomi 등
  해외 최상위 AI 캐릭터챗·롤플레이 오픈소스 및 상용 아키텍처를 기반으로 대화 품질, 장기 기억 회상, 감정 관성(PAD 모델),
  Lorebook 동적 지식 주입, 아첨 금지(Anti-Sycophancy), AI 상투어 제거(Anti-Slop) 알고리즘을 설계·구현·평가하는 전문 스킬.
  '대화 품질 높여줘', '대화 알고리즘 강화', '캐릭터 말투 자연스럽게', '기억력 개선', 'Lorebook 설계', 'PAD 감정 모델', '안티슬롭' 같은 요청에 반드시 사용한다.
---

# AI 캐릭터챗 대화 품질 · 메모리 알고리즘 고도화 스킬 (Global Standard)

단순 프롬프트 기반 챗봇의 한계(예스맨 아첨, 20턴 이후 기억 상실, 상투적 AI 말투 반복, 세계관 과다 주입에 따른 컨텍스트 희석)를 해결하기 위해, 해외 주요 오픈소스·상용 서비스의 검증된 6대 핵심 알고리즘을 통합 적용하는 표준 설계서다.

---

## 1. 글로벌 레퍼런스 벤치마크 비교

| 플랫폼 / 논문 / GitHub | 핵심 강점 | 핵심 알고리즘 메커니즘 | 본 프로젝트 적용 포인트 |
| :--- | :--- | :--- | :--- |
| **SillyTavern** (`Character Card V2/V3`, `Frankkie`, `SloppySeconds`) | 말투 일관성 · 문체 품질 · 세계관 효율 | `mes_example`(예시 대사 앵커), 키워드 트리거 `Lorebook / World Info`, Depth-1 `Author's Note`, `Anti-Slop` 금지어/반복 억제 | 캐릭터별 예시 대사 2~3개 고정 + 행동형 Lorebook + 프롬프트 최하단 `Author's Note` 주입 |
| **Stanford Generative Agents** (`StanfordHCI/generative_agents`) | 인간다운 기억 회상 우선순위 | 메모리 스트림 3요소 스코어링: `Score = w₁·Recency + w₂·Importance + w₃·Relevance` | 최근성 감쇠 + 중요도(1~10) + 현재 발화 키워드/바이그램 연관도 합산 Top-3 회상 |
| **Mem0** (`mem0ai/mem0`) | 대화 중 자동 사실 추출·갱신 | 턴마다 구조화 팩트(이름·취향·약속·일정) 자동 추출, 중복/충돌 해소, 멀티 시그널 검색 | 유저 발화에서 핵심 팩트 자동 추출·중요도 부여·중복 병합 |
| **Letta (구 MemGPT)** (`letta-ai/letta`) | 긴 대화 컨텍스트 유지 | OS 가상 메모리 비유: `Core Memory(RAM)` + `Recall(단기)` + `Archival(장기)` | 8턴 초과 오래된 대화를 롤링 요약(`Rolling Summary`)으로 압축해 망각 방지 |
| **Kindroid / Nomi** | 장기 관계 몰입 · 투명한 상태 | `Key Memories`(고정 핵심 기억) + 롤링 요약 + `Mind Map`(시각화된 관계/기억 상태) | 관리자 패널에서 현재 회상 기억·Lorebook 히트·PAD 감정 벡터를 실시간 투명화 |
| **r/SillyTavernAI · r/LocalLLaMA** | 살아있는 인격 · 감정 연속성 | **PAD 심리 감정 벡터**(`Pleasure·Arousal·Dominance`, `-1~+1`) + **Anti-Sycophancy**(아첨 금지) | 감정이 1턴 만에 급변하지 않도록 관성(`0.55·prev + 0.45·target`) 적용 + 캐릭터 주체성 유지 |

---

## 2. 6대 핵심 대화 품질 알고리즘 설계 규칙

### ① 행동 기반 페르소나 + `mes_example` (예시 대사 앵커)
- "다정하다", "활발하다" 같은 추상 형용사만 나열하지 않고 **구체적 행동 규칙**("유저가 힘들다고 하면 조언부터 하지 말고 먼저 감정을 받아준 뒤 가벼운 제안을 건넨다")으로 작성한다.
- 캐릭터별 **예시 대사(`mes_example`) 2~3세트**(평상시 / 고민 상담 / 장난·티키타카)를 프롬프트에 포함해 문장 길이·어미·의성어·시점을 LLM에 정확히 고정한다.
- **Anti-Godmodding**: 유저의 대사·행동·속마음을 AI가 대신 쓰지 않도록 명시한다.

### ② 행동형 동적 `Lorebook / World Info` (키워드 트리거 주입)
- 세계관 설정 전체를 매 턴 시스템 프롬프트에 박아두면 토큰이 낭비되고 핵심 지시가 희석된다.
- 최근 **3턴**의 텍스트를 스캔해 정밀 키워드가 걸릴 때만 최대 **2개 엔트리**만 동적 주입한다.
- 엔트리는 백과사전 문체가 아니라 **캐릭터가 그 키워드를 들었을 때 어떻게 반응·설명해야 하는지 행동 지침형**으로 쓴다.

### ③ 3요소 기억 회상 알고리즘 (`Recency + Importance + Relevance`)
각 기억 항목은 `{ content, importance(1~10), createdAtMs, lastAccessedMs, tags[] }` 구조를 갖는다.
$$\text{Score} = 0.35 \times \text{Recency} + 0.30 \times \text{ImportanceNorm} + 0.35 \times \text{Relevance}$$
- **Recency**: 경과 시간/턴에 따른 지수 감쇠 (`exp(-0.08 * turnsAgo)`)
- **Importance**: 자동 중요도 채점 (이름/호칭=10, 주요 고민·약속·시험·면접=8, 취향·음식·취미=6, 일상 안부=3)
- **Relevance**: 현재 유저 메시지 및 직전 턴과 토큰/바이그램 겹침 비율
- 매 턴 상위 **Top-3** 기억만 선별 주입하고, 회상된 기억은 `lastAccessedMs`를 갱신해 자연스럽게 재강화한다.

### ④ PAD 3축 심리 감정 벡터 + 관성(Inertia) 엔진
- **P (Pleasure, -1.0 ~ +1.0)**: 기쁨·만족 vs 불쾌·슬픔
- **A (Arousal, -1.0 ~ +1.0)**: 들뜸·긴장·격앙 vs 차분·피곤·고요
- **D (Dominance, -1.0 ~ +1.0)**: 당당·주도적 vs 수줍·위축·의지
- **감정 관성 수식**: `nextPAD = prevPAD * 0.55 + targetPAD * 0.45` → 한 마디로 갑자기 감정이 180도 뒤집히는 부자연스러움을 방지하고, 서서히 풀리거나 깊어지는 인간적 감정선을 만든다.

### ⑤ Depth-1 `Author's Note` + Anti-Sycophancy (아첨 금지)
- LLM은 프롬프트 맨 끝(`depth = 1`, 유저 최신 발화 직전)에 놓인 지시에 가장 강하게 반응한다.
- 아래 동적 `Author's Note`를 매 턴 최하단에 주입한다:
  1. **현재 PAD 감정 벡터 & 호감도 단계(Lv.1~5) 말투 지침**
  2. **아첨 금지(Anti-Sycophancy)**: 무조건 맞장구치는 예스맨 금지. 캐릭터 고유의 성향·고집·장난기·관점을 유지하며, 필요하면 가볍게 반박하거나 다른 시각을 제시.
  3. **Show, Don't Tell & 3박자 대화 리듬**: 감정 단어를 설명하지 말고 말투·호흡으로 드러내며, `[공감/반응 → 캐릭터만의 시각·디테일 → 가벼운 이어가기 훅]` 2~3문장으로 마무리.

### ⑥ Anti-Slop & Anti-Repetition 후처리 필터
- **금지 메타/상투어 자동 정제**: `"AI로서"`, `"언어 모델"`, `"위원회"`, `"합의안"`, `"등골이 오싹"`, `"시간이 멈춘 듯"`, 시적인 교훈 마무리 문장 제거.
- **바이그램(2-gram) 반복 감지**: 최근 3턴 AI 대사와 2-gram 겹침률이 `0.38` 이상이면 동일 서두/후보군을 배제하고 신선한 문장 구조로 재선택한다.

---

## 3. 단계별 발전 로드맵 (웹 프로토타입 → 상용 서비스)

| 단계 | 적용 기술 | 비용 | 체감 대화 품질 효과 |
| :--- | :--- | :--- | :--- |
| **Phase 1 (클라이언트 즉시 적용)** | `dialogueQualityEngine.js` (Lorebook · 3요소 기억 스코어링 · PAD 벡터 · `mes_example` · 롤링 요약 · Anti-Slop/바이그램 중복 필터) | **0원** | 문맥 기억·말투 일관성·반복 방지 대폭 향상 |
| **Phase 2 (무료/저비용 클라우드)** | OpenRouter / Gemini 2.5 Flash-Lite + 구조화 JSON 추출(턴 종료 후 비동기 팩트·감정 업데이트) | 극저비용 | 진짜 생성형 LLM 자유 대화 + 장기 기억 자동 진화 |
| **Phase 3 (상용 프로덕션)** | PostgreSQL `pgvector` 임베딩 검색 + Mem0/Letta 하이브리드 그래프 메모리(Nomi Mind Map식) + 캐릭터별 LoRA/파인튜닝 | 스케일 과금 | 수주·수개월 뒤에도 약속·관계 변화를 기억하는 소울프렌드 수준 |

---

## 4. 대화 품질 5축 자체 점검 루브릭 (QA 기준)
1. **화제 정밀도 (Context Hit)**: 유저의 질문·감정·핵심 단어를 빠뜨리지 않고 직접 받아쳤는가?
2. **말투·시점 일관성 (Voice Lock)**: 20턴이 지나도 3인칭(케리), 츤데레 단문(카엔), 새벽 시적 반말(루이) 등 캐릭터 고유 어미가 유지되는가?
3. **기억 회상 자연스러움 (Memory Recall)**: 이전에 말한 이름·음식·고민을 기계적 나열이 아니라 대화 맥락에 맞게 자연스럽게 꺼내는가?
4. **비반복·비상투성 (Anti-Slop)**: 직전 3턴과 같은 서두/감탄사/교훈 마무리를 반복하지 않는가?
5. **주체성 (Anti-Sycophancy)**: 무조건 "맞아 최고야!"만 외치지 않고 캐릭터만의 관점·장난·솔직한 반응을 보이는가?
