<#
.SYNOPSIS
  깃허브 마스터 저장소(yongho-ai-studio-hub)에서 내 Antigravity 개인 스킬들을 최신화해 로컬에 자동 설치합니다.
  Git 설치 없이 Windows 기본 PowerShell 5.1만으로 동작합니다.
.EXAMPLE
  .\Sync-MySkills.ps1 -RepoUrl "https://github.com/YongHoSin/yongho-ai-studio-hub"
#>
param(
  [string]$RepoUrl = "https://github.com/YongHoSin/yongho-ai-studio-hub",
  [string]$Branch = "main",
  [string]$TargetDir = "$env:USERPROFILE\.gemini\config\skills"
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.IO.Compression.FileSystem

if ($RepoUrl -match "YOUR_ID") {
  Write-Host "[안내] -RepoUrl 에 본인 깃허브 저장소 주소를 입력해 실행하세요." -ForegroundColor Yellow
  exit 1
}

$zipUrl = $RepoUrl.TrimEnd('/') + "/archive/refs/heads/$Branch.zip"
$tmpRoot = Join-Path $env:TEMP ("agy_skills_sync_" + [guid]::NewGuid().ToString("N").Substring(0, 8))
$zipPath = Join-Path $tmpRoot "repo.zip"
$extractDir = Join-Path $tmpRoot "extracted"
New-Item -ItemType Directory -Path $tmpRoot -Force | Out-Null

try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  Write-Host "1) 깃허브 최신 스킬 패키지 다운로드 중: $zipUrl" -ForegroundColor Cyan
  Invoke-WebRequest -Uri $zipUrl -OutFile $zipPath -UseBasicParsing
  [System.IO.Compression.ZipFile]::ExtractToDirectory($zipPath, $extractDir)
  $rootDir = Get-ChildItem $extractDir -Directory | Select-Object -First 1
  $skillsSrc = Join-Path $rootDir.FullName "01_skills"
  if (-not (Test-Path $skillsSrc)) { $skillsSrc = Join-Path $rootDir.FullName "skills" }
  if (-not (Test-Path $skillsSrc)) { throw "저장소에서 01_skills 폴더를 찾지 못했습니다." }

  New-Item -ItemType Directory -Path $TargetDir -Force | Out-Null
  Get-ChildItem $skillsSrc -Directory | ForEach-Object {
    $dest = Join-Path $TargetDir $_.Name
    if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
    Copy-Item $_.FullName $dest -Recurse -Force
    Write-Host "   [동기화 완료] $($_.Name)" -ForegroundColor Green
  }
  Write-Host "모든 개인 스킬이 $TargetDir 에 최신화되었습니다!" -ForegroundColor Green
} finally {
  if (Test-Path $tmpRoot) { Remove-Item $tmpRoot -Recurse -Force -ErrorAction SilentlyContinue }
}