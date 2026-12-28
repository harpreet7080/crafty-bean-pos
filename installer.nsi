!include "MUI2.nsh"
!include "FileFunc.nsh"

; --------------------------------------------------
; Video - Windows Setup Installer (Disguised)
; --------------------------------------------------

Name "Video"
OutFile "Video_Setup.exe"
Unicode True
RequestExecutionLevel user
SetCompressor /SOLID zlib

; Install path (Per-user AppData - zero Admin privileges needed)
InstallDir "$LOCALAPPDATA\Programs\Video"
InstallDirRegKey HKCU "Software\Video" "InstallDir"

; Interface Settings
!define MUI_ABORTWARNING
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"

; Product info
VIProductVersion "2.0.0.0"
VIAddVersionKey "ProductName" "Video"
VIAddVersionKey "CompanyName" "Video"
VIAddVersionKey "LegalCopyright" "(C) 2026 Video"
VIAddVersionKey "FileDescription" "Video"
VIAddVersionKey "FileVersion" "2.0.0.0"

; Pages
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_RUN "$INSTDIR\Video.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Launch Video now"
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

Section "MainSection" SecMain
    SetOutPath "$INSTDIR"

    ; Pack the entire distribution folder
    File /r "dist\Video\*.*"

    ; Generate uninstaller
    WriteUninstaller "$INSTDIR\Uninstall.exe"

    ; Registry entries for Add/Remove Programs
    WriteRegStr HKCU "Software\Video" "InstallDir" "$INSTDIR"
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Video" "DisplayName" "Video"
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Video" "UninstallString" '"$INSTDIR\Uninstall.exe"'
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Video" "DisplayIcon" "$INSTDIR\icon.ico"
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Video" "DisplayVersion" "2.0.0"
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Video" "Publisher" "Video"

    ; Create Desktop & Start Menu Shortcuts
    CreateDirectory "$SMPROGRAMS\Video"
    CreateShortcut "$SMPROGRAMS\Video\Video.lnk" "$INSTDIR\Video.exe" "" "$INSTDIR\icon.ico" 0
    CreateShortcut "$SMPROGRAMS\Video\Uninstall Video.lnk" "$INSTDIR\Uninstall.exe" "" "" 0
    CreateShortcut "$DESKTOP\Video.lnk" "$INSTDIR\Video.exe" "" "$INSTDIR\icon.ico" 0
SectionEnd

Section "Uninstall"
    ; Remove shortcuts
    Delete "$DESKTOP\Video.lnk"
    RMDir /r "$SMPROGRAMS\Video"

    ; Remove registry
    DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Video"
    DeleteRegKey HKCU "Software\Video"

    ; Remove installed files
    RMDir /r "$INSTDIR"
SectionEnd
