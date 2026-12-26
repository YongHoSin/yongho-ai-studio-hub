<#
.SYNOPSIS
  깃허브 마스터 저장소에서 원하는 카테고리(전체/스킬/기획서/캐릭터챗/멀티AI스튜디오)를 내려받습니다.
.EXAMPLE
  .\Pull-MyProject.ps1 -RepoUrl "https://github.com/YongHoSin/yongho-ai-studio-hub" -Category "03_web_ai_character_chat" -OutDir "D:\work_chat"
#>
param(
  [string]$RepoUrl = "https://github.com/YongHoSin/yongho-ai-studio-hub",
  [ValidateSet("all","01_skills","02_design_docs","03_web_ai_character_chat","04_web_multi_ai_studio")]
  [string]$Category = "all",
  [string]$OutDir = ".\pulled_workspace",
  [string]$Branch = "main"
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.IO.Compression.FileSystem

if ($RepoUrl -match "YOUR_ID") { Write-Host "[안내] -RepoUrl 을 지정해 주세요." -ForegroundColor Yellow; exit 1 }
$zipUrl = $RepoUrl.TrimEnd('/') + "/archive/refs/heads/$Branch.zip"
$tmpRoot = Join-Path $env:TEMP ("agy_pull_" + [guid]::NewGuid().ToString("N").Substring(0, 8))
$zipPath = Join-Path $tmpRoot "repo.zip"
$extractDir = Join-Path $tmpRoot "extracted"
New-Item -ItemType Directory -Path $tmpRoot -Force | Out-Null

try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  Invoke-WebRequest -Uri $zipUrl -OutFile $zipPath -UseBasicParsing
  [System.IO.Compression.ZipFile]::ExtractToDirectory($zipPath, $extractDir)
  $rootDir = Get-ChildItem $extractDir -Directory | Select-Object -First 1
  $srcPath = if ($Category -eq "all") { $rootDir.FullName } else { Join-Path $rootDir.FullName $Category }
  New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
  Copy-Item "$srcPath\*" $OutDir -Recurse -Force
  Write-Host "다운로드 완료: $Category -> $OutDir" -ForegroundColor Green
} finally {
  if (Test-Path $tmpRoot) { Remove-Item $tmpRoot -Recurse -Force -ErrorAction SilentlyContinue }
}