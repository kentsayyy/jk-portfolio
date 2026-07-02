# Push portfolio + project repos to GitHub (kentsayyy)
# Prerequisite: create empty public repos on GitHub first (no README).
# See DEPLOY.md for the list and links.

$ErrorActionPreference = "Continue"

$repos = @(
  @{ Name = "jk-portfolio"; Path = "C:\Users\Jhon Kenneth\Projects\jk-portfolio" },
  @{ Name = "POSSystem"; Path = "C:\Users\Jhon Kenneth\source\repos\POSSystem" },
  @{ Name = "ChaosPendulum"; Path = "C:\Users\Jhon Kenneth\project" },
  @{ Name = "CameraApp"; Path = "C:\Users\Jhon Kenneth\CameraApp" },
  @{ Name = "EventOrchestrator"; Path = "C:\Users\Jhon Kenneth\High Precision Event Orchestrator" }
)

Write-Host "`n=== GitHub push helper ===" -ForegroundColor Cyan
Write-Host "Create repos first: https://github.com/new`n"

foreach ($repo in $repos) {
  if (-not (Test-Path $repo.Path)) {
    Write-Host "[SKIP] $($repo.Name) — folder not found" -ForegroundColor Yellow
    continue
  }

  Push-Location $repo.Path
  Write-Host "[PUSH] $($repo.Name) ..." -ForegroundColor Green
  git push -u origin master 2>&1
  if ($LASTEXITCODE -ne 0) {
    Write-Host "  -> Failed. Create https://github.com/kentsayyy/$($repo.Name) then run again.`n" -ForegroundColor Red
  } else {
    Write-Host "  -> OK`n" -ForegroundColor Green
  }
  Pop-Location
}

Write-Host "Done. Portfolio URL: https://github.com/kentsayyy/jk-portfolio"
