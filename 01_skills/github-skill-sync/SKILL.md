---
name: github-skill-sync
description: >-
  사용자의 깃허브 개인 스킬 저장소에서 최신 스킬들을 자동으로 내려받아 로컬 Antigravity 설정 폴더
  (C:\Users\USER\.gemini\config\skills\)에 동기화하거나, 로컬에서 새로 만든·수정한 스킬을 깃허브 저장소로 백업할 때 사용한다.
  '깃허브에서 내 스킬 가져와', '내 스킬 동기화해줘', '깃에서 스킬 불러와서 써', '스킬 깃허브에 올려줘' 같은 요청에 활성화한다.
---

# 깃허브 개인 스킬 동기화 스킬 (GitHub SSOT)

사용자의 개인 스킬 원본을 깃허브 저장소에서 관리하고, 어느 PC에서 작업하든 최신 스킬을 내려받아 즉시 사용하는 표준 절차다.

## 1. 기본 설정
- **로컬 스킬 경로**: `C:\Users\USER\.gemini\config\skills\`
- **깃허브 저장소 주소**:
  - `GITHUB_SKILLS_REPO`: `https://github.com/YongHoSin/yongho-ai-studio-hub`
  - 기본 브랜치: `main`
- **보안·프라이버시 절대 규칙**:
  - 집 주소, 개인 연락처, API 키 등 사생활·민감 정보가 포함된 스킬(예: `my-figure-tour-taste`)은 **Public 저장소에 절대 업로드하지 않는다**. (업로드 전 자동 정규식 검사 필수)

## 2. 깃허브에서 내 스킬 가져와서 쓰기 (Pull / Sync)
사용자가 **"내 스킬 깃에서 가져와서 써줘"** 또는 **"스킬 동기화해줘"**라고 요청하면 아래 순서로 실행한다.

1. `GITHUB_SKILLS_REPO`의 `archive/refs/heads/main.zip`을 다운로드한다 (`git`이 없어도 PowerShell `Invoke-WebRequest` + `[System.IO.Compression.ZipFile]`로 동작, 네트워크가 필요하므로 필요 시 `BypassSandbox: true` 단일 명령으로 실행).
2. 압축을 임시 폴더에 풀고 `01_skills/` 하위 폴더들을 `C:\Users\USER\.gemini\config\skills\`로 복사(동기화)한다.
3. 동기화된 스킬 목록과 파일 크기를 확인해 사용자에게 보고한 뒤, 요청받은 본 작업에 해당 스킬의 `SKILL.md`를 읽어 바로 적용한다.

## 3. 새로 만든 스킬 깃허브에 올리기 (Push / Backup)
1. `C:\Users\USER\.gemini\config\skills\`에서 공개 허용 업무·기획·개발 스킬만 선별한다.
2. 민감 정보(API 키 패턴 `AIzaSy...`/`sk-...`, 전화번호, 집 주소 키워드) 0건 검사를 통과시킨다.
3. `git`이 설치되어 있으면 `git add && git commit && git push`, 없으면 `browser` 서브에이전트(또는 사용자 수동 업로드)로 깃허브 저장소에 반영한다.
