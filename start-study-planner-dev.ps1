$ProjectPath = Split-Path -Parent $MyInvocation.MyCommand.Path

$portInUse = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($portInUse) {
  exit 0
}

Start-Process powershell `
  -WindowStyle Minimized `
  -ArgumentList @(
    "-NoExit",
    "-ExecutionPolicy",
    "Bypass",
    "-Command",
    "cd `"$ProjectPath`"; npm run dev"
  )
