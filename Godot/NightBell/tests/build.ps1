[CmdletBinding()]
param(
    [string]$Godot = "godot",
    [string]$OutputFolder = "",
    [switch]$Verify
)
$ErrorActionPreference = "Stop"
$Project = Split-Path -Parent $PSScriptRoot
$Engine = (Get-Command -Name $Godot -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
if ([string]::IsNullOrWhiteSpace($OutputFolder)) {
    $OutputFolder = Join-Path $Project 'exports\NightBell-Windows'
}
$Destination = [System.IO.Path]::GetFullPath($OutputFolder)
$Executable = Join-Path $Destination "第十三声.exe"
if ($Destination.TrimEnd('\') -eq $Project.TrimEnd('\')) {
    throw 'Choose an output directory separate from the project root.'
}

function Invoke-NightBellEngine {
    param ([string[]]$Arguments)
    & $Engine --headless --path $Project @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Godot exited with $LASTEXITCODE ($Arguments)" }
}

New-Item -ItemType Directory -Force -Path $Destination | Out-Null
Invoke-NightBellEngine -Arguments @("--import")
if ($Verify) {
    foreach ($test in @('font', 'save', 'campus', 'annex', 'investigation', 'game', 'disturbances', 'sound')) {
        Invoke-NightBellEngine -Arguments @('--audio-driver', 'Dummy', '--script', "res://tests/$($test)_test.gd")
    }
}
$Notice = Join-Path $Destination "Godot-Notices.txt"
Invoke-NightBellEngine -Arguments @('--script', 'res://tests/licenses.gd', '--', $Notice)
Invoke-NightBellEngine -Arguments @('--export-release', 'Windows Desktop', $Executable)
Copy-Item -LiteralPath (Join-Path $Project "LICENSES.md") -Destination $Destination -Force
Get-ChildItem -LiteralPath (Join-Path $Project "assets\type") -Filter 'OFL-*.txt' -File |
    Copy-Item -Destination $Destination -Force
$Rtc = Join-Path $Project 'addons/webrtc_native'
$Licenses = Join-Path $Destination 'licenses'
New-Item -ItemType Directory -Force -Path $Licenses | Out-Null
Get-ChildItem -LiteralPath $Rtc -Filter 'LICENSE.*' -File | Copy-Item -Destination $Licenses -Force
if (!(Test-Path (Join-Path $Destination "libwebrtc_native.windows.template_release.x86_64.dll"))) {
    throw "Missing WebRTC extension in export"
}
$Manual = [System.IO.File]::ReadAllText((Join-Path $Project "PLAY.md"))
[System.IO.File]::WriteAllText((Join-Path $Destination "玩法说明.txt"), $Manual, [System.Text.UTF8Encoding]::new($true))
Get-FileHash -Algorithm SHA256 -LiteralPath $Executable | Format-List Path,Hash
