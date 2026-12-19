param(
    [Parameter(Mandatory)][string]$Source,
    [Parameter(Mandatory)][string]$Destination,
    [string]$Compiler = "makensis.exe"
)
$ErrorActionPreference = 'Stop'
$inputDir = (Resolve-Path -LiteralPath $Source).Path
$target = [IO.Path]::GetFullPath($Destination)
if ([IO.Path]::GetExtension($target) -ne '.exe') { throw 'Expected an .exe output path' }
foreach ($name in @('第十三声.exe','玩法说明.txt','Godot-Notices.txt','LICENSES.md',
    'OFL-MaShanZheng.txt','OFL-NotoSansSC.txt','OFL-NotoSerifSC.txt',
    'libwebrtc_native.windows.template_release.x86_64.dll','licenses\LICENSE.webrtc-native')) {
    if (!(Test-Path -LiteralPath (Join-Path $inputDir $name) -PathType Leaf)) { throw "Missing $name" }
}
& $Compiler /V3 /INPUTCHARSET UTF8 "/DSOURCE=$inputDir" "/DDEST=$target" (Join-Path $PSScriptRoot "nightbell.nsi")
if ($LASTEXITCODE -ne 0) { throw "makensis failed with $LASTEXITCODE" }
$hash = (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText("$target.sha256", $hash + [char]10, [Text.Encoding]::ASCII)
Write-Output $hash
