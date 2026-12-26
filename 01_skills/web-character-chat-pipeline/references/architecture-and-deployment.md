# 웹 캐릭터챗 프로토타입 아키텍처 · Live2D · 배포 레퍼런스

## 1. 파일 구조 (Flat 정적 웹 번들 표준)

서브폴더 업로드 제약(GitHub 웹 UI, Netlify Drop 등)과 상대 경로 오류를 원천 차단하기 위해 모든 정적 자산을 루트에 평탄 배치한다.

```text
<site_root>/
├── index.html          # 모바일 앱 셸 + 접이식 관리자 패널 + Live2D CDN 로드
├── styles.css          # 데스크톱 중앙 목업 + 모바일 100dvh 풀스크린 + 감정 톤 스타일
├── localBrain.js       # localStorage 영구 DB + 16의도 대화 엔진 + 6단계 감정·친밀도 + localApi()
├── live2dMotion.js     # 공식 Live2D Cubism 4 감정 표정 제어 + 원화 무왜곡 2D 파티클
├── app.js              # 탭 UI + 카톡 자연 템포 + 보이스/타이머 + 관리자 패널 토글
├── _redirects          # SPA 라우팅 폴백 (/* /index.html 200)
├── .nojekyll           # GitHub Pages 정적 파일 보호 마커 (1바이트 줄바꿈)
└── *.jpg / *.svg       # 3:4 고해상도 일본 애니풍 일러스트 및 아바타
```

---

## 2. 감정 · 친밀도 상태 전이 및 Live2D 파라미터 매핑

### 2.1 대화 의도 → 감정 · 친밀도 변화 규칙
| 대화 의도 | 감정 상태 | 친밀도 변화 | 설명 |
| :--- | :--- | :--- | :--- |
| `negative_hostile` (짜증·싫어·실망·거절 등) | `upset` | `-4xp` | 눈썹 찌푸림, 입꼬리 하강, 서늘한 배경 톤 + 빗방울 |
| `comfort` (우울·힘들어·슬퍼·아파·위기 등) | `sad` | `+5xp` | 팔자 눈썹, 고개 숙임, 감성 블루 톤 + 위로 대사 |
| `affection` (좋아해·예뻐·고마워·최고 등) | `shy` (Lv.1~2) / `love` (Lv.3+) | `+10xp` | 볼 홍조 최대, 수줍거나 환한 미소 + 하트 파티클 |
| `happy` / `banter` | `happy` (Lv.1~3) / `love` (Lv.4+) | `+8xp` | 눈웃음, 밝은 햇살 배경 톤 |
| 일반 대화 (`general`, `food`, `hobby` 등) | Lv.1 `neutral` / Lv.2~3 `happy` / Lv.4+ `love` | `+6xp` | 친밀도가 오를수록 평상시 기본 표정이 자연스럽게 기뻐짐 |

### 2.2 공식 Live2D Cubism 4 파라미터 제어표 (`beforeModelUpdate` 훅)
| 감정 | 공식 표정 후보 | `ParamBrowLY/RY` | `ParamBrowLAngle/RAngle` | `ParamEyeLSmile/RSmile` | `ParamMouthForm` | `ParamCheek` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `upset` | `F03`, `F07` | `-0.95` | `-0.85` | `0.00` | `-1.00` | `0.00` |
| `sad` | `F04`, `F08` | `-0.75` | `+0.85` | `0.00` | `-0.72` | `0.00` |
| `neutral` | `F01` | `0.00` | `0.00` | `+0.15` | `+0.18` | `0.00` |
| `happy` | `F05`, `F06` | `+0.35` | `+0.18` | `+0.75` | `+0.88` | `+0.42` |
| `shy` | `F02`, `F06` | `+0.22` | `+0.25` | `+0.68` | `+0.78` | `+1.00` |
| `love` | `F06`, `F05` | `+0.48` | `+0.22` | `+1.00` | `+1.00` | `+1.00` |

- **립싱크**: 음성 합성(`speechSynthesis`) 발화 중이거나 표정 전환 직후 `ParamMouthOpenY`를 사인파(`0.22 ~ 0.84`)로 실시간 구동한다.
- **자연 눈 깜빡임 보존**: `ParamEyeLOpen`/`ParamEyeROpen`은 모델 자체의 자동 깜빡임 값과 `Math.min(orig, target)`으로 합성해 깜빡임이 멈추지 않게 한다.

---

## 3. 검증된 공식 Live2D Cubism 4 CDN 구성

```html
<!-- 1. Live2D 공식 Cubism 4 Core -->
<script src="https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js"></script>
<!-- 2. PixiJS 6 -->
<script src="https://cdn.jsdelivr.net/npm/pixi.js@6.5.10/dist/browser/pixi.min.js"></script>
<!-- 3. pixi-live2d-display (Cubism 4 전용) -->
<script src="https://cdn.jsdelivr.net/npm/pixi-live2d-display@0.4.0/dist/cubism4.min.js"></script>
```

- 공식 샘플 모델 URL (캐릭터 성향·성별별 5종 매핑 + 다중 폴백):
  1. 차분한 여성 (`Haru`): `https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display/test/assets/haru/haru_greeter_t03.model3.json`
  2. 발랄한 여학생 (`Hiyori`): `https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Hiyori/Hiyori.model3.json`
  3. 차분한 남성 (`Natori`): `https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Natori/Natori.model3.json`
  4. 판타지 모험가/마법사 (`Mao`): `https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Mao/Mao.model3.json`
  5. 동물·마스코트/힐링 (`Wanko` / `Rice`): `https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@develop/Samples/Resources/Wanko/Wanko.model3.json`
- 상용 출시 시에는 각 캐릭터의 자체 제작 `.moc3` 경로로 1:1 교체한다.

---

## 4. Windows 환경 무의존 검증 및 배포 절차

1. **런타임 제약 대응**: Node.js나 Python이 없는 Windows PC에서는 PowerShell 5.1의 `[System.IO.Compression.ZipFile]::CreateFromDirectory`로 ZIP을 생성하고, `[System.Net.Sockets.TcpListener]` 백그라운드 잡 + Chrome `--headless=new --no-sandbox --enable-logging=stderr --dump-dom`으로 JS 콘솔 오류 0건을 자동 검증한다.
2. **샌드박스 ACL 주의**: 작업 중간 파일은 항상 `<ArtifactDir>\scratch\`에서 읽고 수정하며, 최종 완성본만 `d:\`의 새 배포 폴더로 원자적으로 복사한다.
3. **보안 게이트**: 배포 전 `Select-String`으로 `AIzaSy[A-Za-z0-9_-]{10,}` 패턴을 검사해 개인 API 키 유출 0건을 확인한다.
4. **Netlify Drop 배포 팁**:
   - 최초 배포: `https://app.netlify.com/drop` → **Upload your project → A zip or HTML file**로 단일 ZIP 업로드 → 프로젝트 개요에서 **Make public** 전환.
   - 업데이트 재배포: `https://app.netlify.com/projects/<site-name>/deploys`에서 같은 ZIP 업로드를 반복하면 **기존 공개 URL을 유지한 채** 즉시 새 버전이 반영된다.
