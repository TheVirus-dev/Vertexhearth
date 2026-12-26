# Eigene Auswahlseite im Setup: Desktop-Symbol und Anleitung
!ifndef BUILD_UNINSTALLER
  !include nsDialogs.nsh
  !include LogicLib.nsh
  Var mbDesk
  Var mbReadme
  Var mbDeskBox
  Var mbReadmeBox

  !macro customInit
    # Vorgaben, auch für die stille Installation
    StrCpy $mbDesk 1
    StrCpy $mbReadme 0
  !macroend

  !macro customPageAfterChangeDir
    Page custom mbOptions mbOptionsLeave

    Function mbOptions
      ${If} ${isUpdated}
        Abort
      ${EndIf}
      !insertmacro MUI_HEADER_TEXT "Zusätzliche Optionen" "Was soll außerdem passieren?"
      nsDialogs::Create 1018
      Pop $0
      ${NSD_CreateCheckbox} 0 10u 100% 12u "Desktop-Symbol erstellen"
      Pop $mbDeskBox
      ${NSD_SetState} $mbDeskBox $mbDesk
      ${NSD_CreateCheckbox} 0 30u 100% 12u "Anleitung nach der Installation öffnen"
      Pop $mbReadmeBox
      ${NSD_SetState} $mbReadmeBox $mbReadme
      nsDialogs::Show
    FunctionEnd

    Function mbOptionsLeave
      ${NSD_GetState} $mbDeskBox $mbDesk
      ${NSD_GetState} $mbReadmeBox $mbReadme
    FunctionEnd
  !macroend

  !macro customInstall
    ${If} $mbDesk == 1
      CreateShortCut "$DESKTOP\Meshboard.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    ${EndIf}
    ${If} $mbReadme == 1
      ExecShell "open" "$INSTDIR\Anleitung.txt"
    ${EndIf}
  !macroend
!endif

!macro customUnInstall
  ${IfNot} ${isUpdated}
    Delete "$DESKTOP\Meshboard.lnk"
  ${EndIf}
!macroend
