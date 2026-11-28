$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$electronExe = Join-Path $root 'node_modules\electron\dist\electron.exe'
$iconPath = Join-Path $root 'assets\spotideck.ico'
$lnkPath = Join-Path $root 'SPOTIDECK.lnk'
$oldLnk = Join-Path $root 'SYNTH-DECK.lnk'
$oldBat = Join-Path $root 'SYNTH-DECK.bat'

if (-not (Test-Path $electronExe)) {
  throw "electron.exe bulunamadi: $electronExe"
}

$wsh = New-Object -ComObject WScript.Shell
$shortcut = $wsh.CreateShortcut($lnkPath)
$shortcut.TargetPath = $electronExe
$shortcut.Arguments = '.'
$shortcut.WorkingDirectory = $root
$shortcut.Description = 'SPOTIDECK — Türüne Göre Şekil Değiştiren Spotify Gadget'
if (Test-Path $iconPath) {
  $shortcut.IconLocation = "$iconPath,0"
}
$shortcut.Save()

if (Test-Path $oldLnk) { Remove-Item $oldLnk -Force }
if (Test-Path $oldBat) { Remove-Item $oldBat -Force }

Write-Output "Created direct shortcut: $lnkPath"
