param([string]$Godot="godot",[int]$Seats=4,[string]$RunId=[guid]::NewGuid().ToString("N"),[switch]$Visual,[string]$Logs="")
$ErrorActionPreference="Stop"
$project=Split-Path -Parent $PSScriptRoot
if(!$Logs){$Logs=Join-Path $project "captures"}
$Logs=[IO.Path]::GetFullPath($Logs)
New-Item -ItemType Directory -Force $Logs | Out-Null
$processes=@()
for($seat=0; $seat -lt $Seats; $seat++){
    $display=if($Visual){"--windowed --position 3250,180 --resolution 1280x720"}else{"--headless"}
    $argsList="--path `"$project`" --audio-driver Dummy --max-fps 60 $display --script res://tests/coop_test.gd -- $seat $Seats $RunId `"$Logs`""
    $processes+=Start-Process -WindowStyle Hidden -FilePath $Godot -ArgumentList $argsList -PassThru -RedirectStandardOutput "$Logs/seat-$seat.log" -RedirectStandardError "$Logs/seat-$seat.err"
    if($seat -eq 0){Start-Sleep -Milliseconds 1250}
}
$failed=$false
for($seat=0; $seat -lt $Seats; $seat++){
    $p=$processes[$seat]
    if(!$p.WaitForExit(99000)){$p.Kill(); $failed=$true}
    Get-Content "$Logs/seat-$seat.log" -Encoding utf8 | Select-Object -Last 8
    Get-Content "$Logs/seat-$seat.err" -Encoding utf8 | Select-Object -First 14
    if($p.ExitCode -ne 0 -or !(Select-String -Path "$Logs/seat-$seat.log" -Pattern '^PASS ') -or (Select-String -Path "$Logs/seat-$seat.err" -Pattern 'ERROR:')){$failed=$true}
}
if($failed){throw "Co-op test failed"}
