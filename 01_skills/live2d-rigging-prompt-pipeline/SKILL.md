---
name: live2d-rigging-prompt-pipeline
description: >-
  해외 Live2D·VTuber 커뮤니티(Civitai, Reddit r/Live2D, Booth, Live2D Cubism 공식 가이드) 기준의
  리깅 전용 AI 일러스트 프롬프트, PSD 파츠 분리(눈·입 AIUEO·머리카락 물리·인페인팅) 체크리스트,
  Cubism 4/5 리깅 및 웹(pixi-live2d-display) 연동까지 다루는 전문 스킬.
  '라이브2D 프롬프트', 'Live2D 일러스트', 'VTuber 모델 시트', 'PSD 파츠 분리', '리깅 준비', 'AIUEO 입모양' 같은 요청에 반드시 사용한다.
---

# Live2D 리깅 전용 프롬프트 & PSD 파이프라인 스킬 (Global Standard)

일반 키비주얼 일러스트는 포즈·역광·겹침 때문에 Live2D 리깅이 불가능하거나 막대한 수정 비용이 든다. 해외 Live2D 제작자(Civitai · Reddit `r/Live2D` · Booth · Live2D Cubism 공식 문서) 표준을 기반으로 **처음부터 리깅에 최적화된 AI 원화를 뽑고 PSD 파츠 분리 → Cubism 4/5 리깅 → 웹 배포**까지 연결하는 절차다.

---

## 1. Live2D 리깅 전용 AI 일러스트 마스터 프롬프트

### 핵심 구조 5대 절대 규칙 (위반 시 리깅 불가)
1. **완전 정면·대칭 (`front-facing, perfect symmetry, straight posture`)**: 반측면·기울어진 고개 금지 → XYZ 헤드 회전 메쉬 대칭 복사 가능
2. **무표정·닫힌 입 (`neutral expression, closed mouth, relaxed eyes`)**: 웃는 눈·벌린 입·윙크 금지 → 눈 깜빡임(`ParamEyeOpen`)과 AIUEO 립싱크 변형 기준점 확보
3. **팔·소품 겹침 금지 (`arms slightly away from body, A-pose, no hands near face, no overlapping limbs`)**: 손이 몸통·가슴·얼굴을 가리면 가려진 부위를 전부 새로 그려야 함
4. **깔끔한 플랫 셀 채색 + 단색 흰 배경 (`clean crisp cel-shading, flat even studio lighting, solid pure white background`)**: 강한 역광·드라마틱 그림자는 회전 시 조명이 깨지고 배경 누끼가 어려움
5. **명확한 의상 경계선 (`clear clothing boundaries, simple clean silhouette, no messy floating ribbons`)**

### A. 태그형 마스터 프롬프트 (Civitai · Illustrious XL · Animagine XL v3/v4 · Pony V6)
```text
Positive:
masterpiece, best quality, highres, official vtuber character design, 2d anime illustration,
clean crisp lineart, flat even cel-shading, soft studio lighting,
1girl/1boy, solo, full body (or upper body bust-up),
strict front-facing, perfect symmetry, straight upright posture, looking directly at viewer,
neutral expression, closed mouth, relaxed open eyes,
standing straight, A-pose, arms slightly away from body, open hands,
clear clothing lines, visible neck and shoulders, no hair covering eyes,
solid pure white background, simple clean background

Negative:
3d, cgi, photorealistic, lowres, bad anatomy, bad hands, extra limbs, blurry,
turned head, three-quarter view, profile, side view, tilted head, dynamic pose, action pose,
crossed arms, hands on face, holding props in front of chest,
winking, smiling, open mouth, teeth, tongue, dramatic backlighting, heavy cast shadows,
asymmetric clothes, complex background, gradient background, text, watermark, speech bubble
```
- **추천 생성 파라미터 (Civitai 기준)**:
  - Checkpoint: `Illustrious XL` 또는 `Animagine XL v3.1 / v4`
  - Sampler: `DPM++ 2M Karras` 또는 `Euler a` | Steps: `28~35` | CFG: `6.5~8.0` | Resolution: `832×1216` (전신/상반신)

### B. 자연어형 마스터 프롬프트 (Nano Banana / Midjourney / Flux)
```text
Create a Live2D Cubism rigging-ready VTuber model illustration of [CHARACTER DESCRIPTION].
Strict front-facing symmetrical view, upright straight posture, looking directly at the camera.
Neutral calm facial expression with gently closed mouth and evenly opened eyes (no winking, no teeth).
A-pose with both arms resting slightly away from the torso and nothing blocking the face, neck, or chest.
Crisp clean anime/webtoon lineart, even flat cel-shading with minimal cast shadows so lighting stays consistent during head turns.
Clear separation between front bangs, side hair, back hair, neck, and outfit collar.
Isolated on a solid pure white background (#FFFFFF). No text, no watermark, no background props.
```

---

## 2. Live2D Cubism PSD 파츠 분리 표준 체크리스트 (6대 그룹)

AI가 뽑은 1장의 PNG/JPG를 리깅 가능한 `.psd`로 분리할 때 반드시 아래 **6대 그룹·가려진 영역 인페인팅**을 지켜야 한다.

### ① 얼굴 & 피부 베이스 (`Head_Base`)
- `Face_Skin`: 눈·눈썹·코·입이 **전부 지워진 깨끗한 피부**(앞머리 뒤 이마까지 완벽 인페인팅 필수!)
- `Nose` · `Ear_L` / `Ear_R` · `Blush_Cheek` (투명도 토글용)

### ② 눈 좌/우 각 7파츠 (`Eye_L`, `Eye_R` — 클리핑 마스크 필수)
- `Eyelash_Top` (깜빡임 핵심 굵은 라인) · `Eyelash_Bottom`
- `Iris` (윗눈꺼풀에 잘린 부분까지 **완전한 원형으로 채워 그리기**) · `Pupil` · `Highlights` (물리 반짝임용)
- `Sclera` (흰자 — 홍채/동공/하이라이트의 클리핑 마스크 기준) · `Eyelid_Skin` (눈 감을 때 덮이는 피부)

### ③ 눈썹 (`Brow_L`, `Brow_R`)
- 감정 표현(`ParamBrowLY/RY`, `ParamBrowLAngle/RAngle`)이 잘 보이도록 **앞머리 위 레이어** 또는 반투명 블렌딩 배치

### ④ 입 & AIUEO 모음 립싱크 (`Mouth`)
- `Lip_Upper` · `Lip_Lower` · `Mouth_Cavity` (입안 어두운 배경) · `Teeth_Upper/Lower` · `Tongue`
- **AIUEO 5모음 변형 기준**:
  - **A**: 세로로 크게 열림(치아·혀 노출) / **I**: 가로로 납작하게 벌어짐 / **U**: 작고 둥글게 오므림 / **E**: 중간 열림 / **O**: 세로 타원형

### ⑤ 머리카락 & 수인 귀/꼬리 (`Hair_Physics` — 4단 심도)
- `Hair_Front_Center / Left / Right` (앞머리 덩어리별 분리 → 독립 물리 흔들림)
- `Hair_Side_L / R` (볼 감싸는 옆머리 — 3D 고개 회전 입체감 핵심)
- `Hair_Back` (목·어깨·몸통 맨 뒤)
- `Ahoge` (바보털) · `Animal_Ear_L / R` · `Tail` (감정별 쫑긋/축 처짐/흔들림 물리)

### ⑥ 목·몸통·의상·관절 (`Body_Outfit`)
- `Neck` (옷깃 아래까지 이어지는 원기둥형 피부 + 턱 그림자)
- `Torso_Chest` · `Collar / Ribbon / Jacket` (호흡 `ParamBreath` 연동)
- `Arm_Upper / Arm_Lower / Hand` (관절 회전축이 원형으로 겹치게 인페인팅)

---

## 3. AI → Live2D 실전 제작 파이프라인 (4단계)

1. **원화 생성 (2K 이상)**: 위 Section 1 리깅 전용 프롬프트로 완전 정면·대칭·흰 배경 원화 생성 → 손·눈 비대칭만 인페인팅 보정.
2. **AI 파츠 분리 + 오클루전 인페인팅**:
   - 단순 배경 제거가 아니라 가려진 부위(앞머리 뒤 이마, 목 아래 쇄골, 눈 뒤 흰자, 팔 뒤 몸통)를 인페인팅으로 메워주는 레이어 분리 워크플로우(Photoshop/CSP + AI Layer Splitter 또는 ComfyUI SAM/Inpaint) 적용.
   - PSD 폴더 구조(`Head`, `Eye_L/R`, `Mouth`, `Hair`, `Body`) 정리 후 Export.
3. **Live2D Cubism Editor 4/5 리깅**:
   - 메쉬 자동 생성 + 눈/입/얼굴 윤곽 수동 정밀 메쉬 → 파라미터 바인딩(`ParamAngleX/Y/Z`, `ParamEyeLOpen/ROpen`, `ParamEyeBallX/Y`, `ParamMouthOpenY/Form`, `ParamBreath`, `ParamCheek`).
   - Physics Settings에서 앞머리·옆머리·귀·꼬리에 **Pendulum(진자) 물리** 연결 → `.moc3` + `.model3.json` + `.physics3.json` 내보내기.
4. **웹/캐릭터챗 연동 (`pixi-live2d-display`)**:
   - `live2dcubismcore.min.js` + `PixiJS 6` + `pixi-live2d-display/cubism4` 로드.
   - 감정/호감도/음성 립싱크는 `internalModel.on('beforeModelUpdate', ...)` 훅 안에서 파라미터를 주입해야 모션 재생에 덮어쓰이지 않고 실시간 반영된다.
