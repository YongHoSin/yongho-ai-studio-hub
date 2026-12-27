---
name: webtoon-anime-illust-prompts
description: >-
  한국 고화질 웹툰·로판·다크 판타지 미남·극장판 서브컬처 키비주얼 화풍의 AI 일러스트 프롬프트 설계, 표정 차분 일관성 유지,
  조명·보석 눈동자·섬세 선화 키워드 조합 및 Nano Banana·Midjourney(Niji)·NovelAI·SDXL 플랫폼별 레시피를 담은 전문 스킬.
  '일러스트 그려줘', '웹툰풍 프롬프트', '캐릭터 일러스트 갱신', '표정 차분 프롬프트', '로판 화풍', '키비주얼 프롬프트' 같은 요청에 반드시 사용한다.
---

# 고화질 웹툰·애니 키비주얼 일러스트 프롬프트 스킬

한국 인기 캐릭터챗·웹툰·서브컬처 게임(로판/다크 헌터/극장판 애니 키비주얼) 수준의 고밀도 일러스트를 안정적으로 뽑기 위한 실전 프롬프트 설계 표준이다.

---

## 1. 3대 핵심 레퍼런스 화풍 프리셋

| 프리셋 | 비주얼 특징 | 핵심 프롬프트 키워드 | 어울리는 캐릭터 |
| :--- | :--- | :--- | :--- |
| **A. 다크 웹툰 냉미남 (Action/Hunter)** | 날카로운 선화, 깊은 음영 대비, 흩날리는 흑발, 강렬하게 빛나는 적안/금안, 하이칼라 코트·금빛 자수·검광 | `Korean dark fantasy webtoon style, sharp crisp lineart, intense glowing crimson jewel eyes, windswept layered black hair, dramatic chiaroscuro rim lighting, high-collar obsidian coat with crimson lining, cinematic close-up` | 사냥꾼, 헌터, 흑막 공작, 냉미남 |
| **B. 로판·현대 로맨스 웹툰 (Pastel/Delicate)** | 극도로 얇고 섬세한 선화, 도자기 피부+복숭아빛 볼터치, 다층 보석 눈동자·흰 속눈썹, 풍성한 웨이브·프릴·귀걸이 | `High-end Korean romance webtoon illustration, ultra-delicate thin linework, porcelain skin with soft peach blush, sparkling multi-layered jewel eyes with fine eyelashes, luminous pastel glow, intricate wavy hair strands, ornate lace & silver jewelry` | 취준생, 여대생, 로판 영애, 미형 귀족 |
| **C. 극장판·가챠 키비주얼 (Backlit Sky)** | 강렬한 햇살 역광(림라이트), 바람에 투명하게 흩날리는 머리카락, 얼굴을 스치는 빛 산란, 선명한 하늘·구름·빛 입자 | `Top-tier gacha game key visual, cinematic anime film art, strong backlighting, glowing sunlight rim light tracing hair strands, translucent windswept hair, expressive luminous aqua/amber jewel eyes, floating light particles, dramatic sky depth` | 개척 탐험가, 판타지 모험가, 수인 소녀 |
| **D. 픽시브·라노벨 투명 햇살 디지털 애니 (Pixiv/NAI Clean Luminous)** | **가장 선호하는 청순·감성 화풍 (수채화 질감 제외).** 두꺼운 검정 윤곽선과 거친 수채화·종이 질감을 빼고, 빛에 녹아드는 극세사 깔끔한 컬러 선화 + 매끄러운 모던 디지털 셀·에어브러시 채색, 하얗게 번지는 화이트·스카이 햇살 역광(overexposed sunlit bloom), 볼·코끝의 부드러운 복숭아빛 에어브러시 홍조, 촉촉한 대형 유리구슬 눈동자, 여백 있는 일상 스냅샷 구도 | `Pixiv top-ranked modern digital anime illustration, clean smooth cel-shading with soft luminous airbrush glow, ultra-thin clean colored lineart, overexposed bright white sunlit backlighting, airy wispy hair strands glowing in sunlight, smooth translucent skin with soft rosy peach airbrush blush, oversized sparkling glass-jewel eyes with star catchlights, natural candid snapshot pose, clean bright airy background, light dust motes, NO watercolor texture, NO paper grain, NO painterly wash, NO sketchy rough ink, NO thick black outlines` | 청순 미소녀, 취준생, 여대생, 케리·레아·카엔·루이 전원 통일 화풍 |

---

## 2. 6블록 마스터 프롬프트 공식

모든 캐릭터 일러스트는 아래 **6개 블록 순서**로 조립한다. 앞쪽 2개 블록이 화풍과 퀄리티의 70%를 결정한다.

```text
[1. 화풍·렌더링 품질] + [2. 인물·종족·헤어·눈동자] + [3. 표정·시선·포즈]
+ [4. 의상·소품 디테일] + [5. 조명·림라이트·배경] + [6. 구도·비율·제외 규칙]
```

### 필수 고화질 키워드 사전
- **선화/채색**: `delicate crisp lineart`, `cel-shading blended with soft painterly rendering`, `glossy painted hair strands`, `zero muddy AI blur`
- **눈동자(몰입감 핵심)**: `jewel-like multi-layered iris`, `reflective star catchlights`, `detailed delicate eyelashes`, `direct eye contact looking at viewer`
- **조명/입체감**: `cinematic rim lighting`, `golden hour / cool blue backlighting`, `volumetric light rays`, `soft light scattering across face`
- **구도(캐릭터챗/카드 최적화)**: `vertical 3:4 aspect ratio`, `bust-up close-up portrait`, `face centered in upper third` (모바일 카드·채팅 상단 배너 크롭 시 얼굴·눈이 정확히 중앙에 오도록 고정!)
- **절대 제외(네거티브)**: `no text, no watermark, no speech bubble, no UI frame, no signature, no extra fingers, no muddy plastic skin`

---

## 3. 플랫폼별 즉시 복붙 템플릿

### A. Nano Banana (`image-generator`) / 자연어형 모델
- 참고 이미지가 있으면 **참고 이미지의 선화·눈동자·조명 특징을 구체적 한국어/영어 문장으로 풀어쓰고** 파일 경로를 함께 전달한다.
- 비율(`세로 3:4`), 구도(`상반신 클로즈업, 정면 시선`), 소품 1개(와플·라떼·나침반·류트 등), 금지 항목(`텍스트·워터마크·말풍선 절대 금지`)을 마지막에 명시한다.

### B. Midjourney · Niji 6
```text
[Subject, hair, jewel eyes, expression, outfit, prop], [setting & atmosphere],
Korean webtoon illustration, delicate crisp lineart, cinematic rim lighting,
luminous jewel-like eyes, polished digital painting --ar 3:4 --niji 6
```
- **화풍 고정**: `--sref <기준이미지URL>` / **캐릭터 얼굴 고정**: `--oref <기준이미지URL>`

### C. NovelAI · SDXL · Illustrious XL (태그형)
```text
Positive: masterpiece, best quality, highres, korean webtoon style, delicate lineart,
cel-shading blended with soft painterly rendering, rim lighting, backlighting,
1girl/1boy, solo, upper body, looking at viewer, [hair/eyes/expression/outfit/bg]

Negative: lowres, bad anatomy, bad hands, extra digits, blurry, 3d render,
photorealistic, text, watermark, signature, speech bubble, muddy shading
```

---

## 4. 표정 차분 일관성 유지 규칙 (캐릭터챗 필수)

기존 대표 일러스트를 기준으로 `행복(happy)` · `속상(upset)` · `수줍(shy)` 차분을 뽑을 때 캐릭터 얼굴이 달라지지 않게 하려면:
1. **불변 앵커 명시**: 기준 원화 파일 경로를 입력하고 **"인물 얼굴형, 헤어스타일·머리색, 의상, 소품, 카메라 구도, 배경 구성을 100% 동일하게 유지"**를 첫 줄에 고정한다.
2. **변형 부위만 최소 지정**:
   - `happy/love`: 눈꼬리가 휘어지는 환한 미소, 볼 홍조 강화, 눈동자 반짝임 추가, 수인은 귀 쫑긋
   - `upset/sad`: 눈썹 팔자/찌푸림, 눈동자 하이라이트 축소 또는 물기, 입꼬리 살짝 내림, 수인은 귀 축 처짐, 조명 톤만 살짝 차분하게
3. **표정 시트(한 번에 4표정) 프롬프트**: `official gacha character expression sheet, multi-panel bust-up layout, strict character consistency, identical face hair and outfit, neutral / happy smile / shy blush / upset pout --ar 16:9`

---

## 5. 수인(퍼리/케모노미미) 미형 웹툰 튜닝 팁
- 과도한 동물화보다 **한국 로판·서브컬처 미형 비율**을 원할 때: `refined kemonomimi / handsome silver-fox ears blending seamlessly with silky layered hair, delicate fluffy ear fur texture, jewel eyes`
- 강아지 수인 활기찬 소녀: `fluffy upright/perky honey-brown dog ears, cute small fang smile, warm amber jewel eyes`

---

## 6. 프로젝트 대표 화풍 통일 기준 (프리셋 D · 수채화 질감 제외)
- **확정 기준 화풍**: **프리셋 D (픽시브·라노벨 투명 햇살 디지털 애니 — 수채화·종이 질감 완전 제외)** — 매끄러운 디지털 셀+에어브러시 발광 채색, 얇고 깔끔한 컬러 선화, 과노출 화이트·스카이 역광, 부드러운 복숭아빛 홍조, 대형 유리구슬 눈동자, 여백 있는 일상 스냅샷.
- **절대 제외**: `수채화 질감(watercolor), 종이 텍스처(paper grain), 거친 스케치 선, 두꺼운 검정 윤곽선`.
- **후속 통일 대상 (6인 전원)**: 케리 · 서윤 · 하린 · 카엔 · 레아 · 루이 (할당량 초기화 후 수채화 느낌 없는 매끄러운 디지털 애니 화풍으로 6명 전원 통일 → 웹 `v18` 패키징 및 깃허브 반영).
