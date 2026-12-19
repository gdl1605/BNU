Unicode true
RequestExecutionLevel user
ManifestDPIAware true
SetCompressor /SOLID lzma
SetCompressorDictSize 32
!include "MUI2.nsh"
!include "x64.nsh"
!include "FileFunc.nsh"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\BNU.NightBell"
Name "第十三声"
OutFile "${DEST}"
InstallDir "$LOCALAPPDATA\Programs\NightBell"
BrandingText "京师校园夜巡   /   THE THIRTEENTH BELL"
VIProductVersion "1.1.0.0"
VIAddVersionKey "ProductName" "第十三声"
VIAddVersionKey "FileDescription" "第十三声 · Windows 联机版安装程序"
VIAddVersionKey "FileVersion" "1.1.0"
VIAddVersionKey "ProductVersion" "1.1.0"
VIAddVersionKey "LegalCopyright" "NightBell · BNU"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "安装《第十三声》"
!define MUI_WELCOMEPAGE_TEXT "京师校园夜巡  ·  Windows 64 位$\r$\n$\r$\n支持单人调查和 1–4 人联机。房主创建房间后，其他队员输入同一个六位房间码即可加入。$\r$\n$\r$\n游戏将安装到当前用户目录。请先退出正在运行的游戏，已有的本机档案会保留。"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\第十三声.exe"
!define MUI_FINISHPAGE_RUN_TEXT "启动《第十三声》"
!define MUI_FINISHPAGE_TEXT "从开始菜单打开《第十三声》，按 L 进入联机夜巡。首次游玩可先选择见习难度。"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "SimpChinese"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_OK|MB_ICONSTOP "本游戏需要 64 位 Windows。" /SD IDOK
    Abort
  ${EndIf}
  SetShellVarContext current
  SetRegView 64
FunctionEnd

Section "第十三声 · 游戏与联机组件" Main
  SectionIn RO
  SetOutPath "$INSTDIR"
  SetOverwrite on
  File "${SOURCE}\第十三声.exe"
  File "${SOURCE}\libwebrtc_native.windows.template_release.x86_64.dll"
  File "${SOURCE}\玩法说明.txt"
  File "${SOURCE}\LICENSES.md"
  File "${SOURCE}\Godot-Notices.txt"
  File "${SOURCE}\OFL-*.txt"
  SetOutPath "$INSTDIR\licenses"
  File "${SOURCE}\licenses\LICENSE.*"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateDirectory "$SMPROGRAMS\第十三声"
  CreateShortcut "$SMPROGRAMS\第十三声\第十三声.lnk" "$INSTDIR\第十三声.exe"
  CreateShortcut "$SMPROGRAMS\第十三声\玩法说明.lnk" "$INSTDIR\玩法说明.txt"
  WriteRegStr HKCU "${KEY}" "DisplayName" "第十三声"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "1.1.0"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\第十三声.exe,0"
  WriteRegStr HKCU "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${KEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegStr HKCU "${KEY}" "URLInfoAbout" "https://snapulse.cn/bnu/p/night-bell/"
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKCU "${KEY}" "EstimatedSize" "$0"
SectionEnd

Section "创建桌面快捷方式" Desktop
  CreateShortcut "$DESKTOP\第十三声.lnk" "$INSTDIR\第十三声.exe"
  WriteRegDWORD HKCU "${KEY}" "DesktopShortcut" 1
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${Main} "游戏主程序、房间码联机组件、开始菜单入口、玩法说明和第三方许可。"
  !insertmacro MUI_DESCRIPTION_TEXT ${Desktop} "在当前用户的桌面添加游戏入口。"
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  SetShellVarContext current
  SetRegView 64
  Delete "$INSTDIR\第十三声.exe"
  IfFileExists "$INSTDIR\第十三声.exe" 0 +3
    MessageBox MB_OK|MB_ICONSTOP "请退出游戏后重试卸载。" /SD IDOK
    Abort
  ReadRegDWORD $0 HKCU "${KEY}" "DesktopShortcut"
  StrCmp $0 1 0 +2
    Delete "$DESKTOP\第十三声.lnk"
  Delete "$SMPROGRAMS\第十三声\第十三声.lnk"
  Delete "$SMPROGRAMS\第十三声\玩法说明.lnk"
  RMDir "$SMPROGRAMS\第十三声"
  Delete "$INSTDIR\libwebrtc_native.windows.template_release.x86_64.dll"
  Delete "$INSTDIR\玩法说明.txt"
  Delete "$INSTDIR\LICENSES.md"
  Delete "$INSTDIR\Godot-Notices.txt"
  Delete "$INSTDIR\OFL-MaShanZheng.txt"
  Delete "$INSTDIR\OFL-NotoSansSC.txt"
  Delete "$INSTDIR\OFL-NotoSerifSC.txt"
  Delete "$INSTDIR\licenses\LICENSE.libdatachannel"
  Delete "$INSTDIR\licenses\LICENSE.libjuice"
  Delete "$INSTDIR\licenses\LICENSE.libsrtp"
  Delete "$INSTDIR\licenses\LICENSE.mbedtls"
  Delete "$INSTDIR\licenses\LICENSE.plog"
  Delete "$INSTDIR\licenses\LICENSE.usrsctp"
  Delete "$INSTDIR\licenses\LICENSE.webrtc-native"
  RMDir "$INSTDIR\licenses"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
