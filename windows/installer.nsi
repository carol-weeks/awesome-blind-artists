; SPDX-License-Identifier: AGPL-3.0-or-later
Unicode true
!include "MUI2.nsh"
Name "Drawing With Sona"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Drawing With Sona"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define UKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SonaDrawing"
!define MUI_ICON "${SRC}/resources/app/icon.ico"
!insertmacro MUI_PAGE_LICENSE "${SRC}/LICENSE-SONA-DRAWING.txt"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\SonaDrawing.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Section
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\Drawing With Sona.lnk" "$INSTDIR\SonaDrawing.exe" "" "$INSTDIR\resources\app\icon.ico"
  CreateShortcut "$DESKTOP\Drawing With Sona.lnk" "$INSTDIR\SonaDrawing.exe" "" "$INSTDIR\resources\app\icon.ico"
  WriteRegStr HKCU "${UKEY}" "DisplayName" "Drawing With Sona"
  WriteRegStr HKCU "${UKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
  Delete "$SMPROGRAMS\Drawing With Sona.lnk"
  Delete "$DESKTOP\Drawing With Sona.lnk"
  RMDir /r "$LOCALAPPDATA\Programs\Drawing With Sona"
  DeleteRegKey HKCU "${UKEY}"
SectionEnd
