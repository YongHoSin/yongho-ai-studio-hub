# Yongho AI Studio Hub (`yongho-ai-studio-hub`)

지금까지 제작한 **개인 Antigravity 스킬 · 마스터 상세 기획서 · 웹 프로토타입 2종**을 카테고리별로 통합 관리하고, 어느 PC에서든 필요할 때 즉시 가져다 쓰기 위한 마스터 아카이브입니다.

---

## 카테고리별 구성

| 폴더 | 카테고리 | 주요 내용 |
| :--- | :--- | :--- |
| **`01_skills/`** | 개인 스킬 9종 | `my-design-doc`, `shorts-game-ideation`, `warmachine-system-context`, `web-character-chat-pipeline`, `multi-ai-council-hub`, `github-skill-sync`, `webtoon-anime-illust-prompts`, `live2d-rigging-prompt-pipeline`, `character-chat-dialogue-quality` *(개인 주소 포함 스킬 제외)* |
| **`02_design_docs/`** | 마스터 기획서 | `AI_캐릭터챗_상세기획서_v1.0.md` (캐릭터 5~7인 · 상태 머신 · 보이스팩 · 데이터 테이블 · 로그 정의) |
| **`03_web_ai_character_chat/`** | AI 캐릭터챗 웹 체험판 | 정적 웹 완성본 v19 (6인 전원 디지털 애니 화풍 통일 · SillyTavern Lorebook/mes_example/Anti-Slop · Stanford 3요소 기억 스코어링 · Mem0 팩트 추출 · PAD 감정 관성 · AI 채널 스튜디오 통합 · 연동 AI 자동 탐색 + 무가입 무료 AI · Live2D AIUEO) — [라이브 데모](https://starlit-muffin-4020f3.netlify.app/) |
| **`04_web_multi_ai_studio/`** | AI 채널 스튜디오 | 멀티 AI 비주얼 허브 v4 (Karpathy LLM 위원회 3단계 · 익명 피어리뷰 · 악마의 대변인 · 자율 릴레이 토론 · 3사 비교) — [라이브 데모](https://animated-stroopwafel-fea765.netlify.app/) |

---

## 필요할 때 깃허브에서 바로 가져다 쓰기 (Git 불필요)

### 1. 내 스킬 전체를 로컬 Antigravity에 동기화
```powershell
powershell -ExecutionPolicy Bypass -File .\Sync-MySkills.ps1
```

### 2. 특정 카테고리 프로젝트만 골라서 내려받기
```powershell
powershell -ExecutionPolicy Bypass -File .\Pull-MyProject.ps1 -Category "03_web_ai_character_chat" -OutDir ".\character_chat"
```