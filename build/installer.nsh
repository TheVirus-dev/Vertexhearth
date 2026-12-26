# Eigene Auswahlseite im Setup: Startmenü, Desktop-Symbol, Readme. Sprache wird beim Start gewählt
!ifndef BUILD_UNINSTALLER
  !include nsDialogs.nsh
  !include LogicLib.nsh
  Var mbStart
  Var mbDesk
  Var mbReadme
  Var mbStartBox
  Var mbDeskBox
  Var mbReadmeBox
  Var mbTitle
  Var mbSub
  Var mbStartText
  Var mbDeskText
  Var mbReadmeText

  !macro customInit
    # Vorgaben, auch für die stille Installation
    StrCpy $mbStart 1
    StrCpy $mbDesk 1
    StrCpy $mbReadme 0
  !macroend

  !macro customPageAfterChangeDir
    Page custom mbOptions mbOptionsLeave

    Function mbOptions
      ${If} ${isUpdated}
        Abort
      ${EndIf}
      ${If} $LANGUAGE == 1031
        StrCpy $mbTitle "Zusätzliche Optionen"
        StrCpy $mbSub "Was soll außerdem passieren?"
        StrCpy $mbStartText "Startmenü-Eintrag erstellen"
        StrCpy $mbDeskText "Desktop-Symbol erstellen"
        StrCpy $mbReadmeText "Readme (Anleitung) nach der Installation öffnen"
      ${Else}
        StrCpy $mbTitle "Additional options"
        StrCpy $mbSub "What else should happen?"
        StrCpy $mbStartText "Create Start menu entry"
        StrCpy $mbDeskText "Create desktop icon"
        StrCpy $mbReadmeText "Open Readme after installation"
      ${EndIf}
      !insertmacro MUI_HEADER_TEXT "$mbTitle" "$mbSub"
      nsDialogs::Create 1018
      Pop $0
      ${NSD_CreateCheckbox} 0 10u 100% 12u "$mbStartText"
      Pop $mbStartBox
      ${NSD_SetState} $mbStartBox $mbStart
      ${NSD_CreateCheckbox} 0 30u 100% 12u "$mbDeskText"
      Pop $mbDeskBox
      ${NSD_SetState} $mbDeskBox $mbDesk
      ${NSD_CreateCheckbox} 0 50u 100% 12u "$mbReadmeText"
      Pop $mbReadmeBox
      ${NSD_SetState} $mbReadmeBox $mbReadme
      nsDialogs::Show
    FunctionEnd

    Function mbOptionsLeave
      ${NSD_GetState} $mbStartBox $mbStart
      ${NSD_GetState} $mbDeskBox $mbDesk
      ${NSD_GetState} $mbReadmeBox $mbReadme
    FunctionEnd
  !macroend

  !macro customInstall
    # Umbenennung: alte Verknüpfungen ersetzen, bei stillem Update die Wahl des Nutzers behalten
    ${If} ${isUpdated}
      StrCpy $mbStart 0
      StrCpy $mbDesk 0
      ${If} ${FileExists} "$SMPROGRAMS\Meshboard.lnk"
      ${OrIf} ${FileExists} "$SMPROGRAMS\Vertexhearth.lnk"
        StrCpy $mbStart 1
      ${EndIf}
      ${If} ${FileExists} "$DESKTOP\Meshboard.lnk"
      ${OrIf} ${FileExists} "$DESKTOP\Vertexhearth.lnk"
        StrCpy $mbDesk 1
      ${EndIf}
    ${EndIf}
    Delete "$SMPROGRAMS\Meshboard.lnk"
    Delete "$DESKTOP\Meshboard.lnk"
    ${If} $mbStart == 1
      CreateShortCut "$SMPROGRAMS\Vertexhearth.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    ${EndIf}
    ${If} $mbDesk == 1
      CreateShortCut "$DESKTOP\Vertexhearth.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    ${EndIf}
    # Die gewählte Sprache an das Programm weitergeben (nicht beim Update überschreiben)
    ${IfNot} ${isUpdated}
      FileOpen $0 "$INSTDIR\lang.txt" w
      ${If} $LANGUAGE == 1031
        FileWrite $0 "de"
      ${Else}
        FileWrite $0 "en"
      ${EndIf}
      FileClose $0
    ${EndIf}
    ${If} $mbReadme == 1
      ${If} $LANGUAGE == 1031
        ExecShell "open" "$INSTDIR\Anleitung.txt"
      ${Else}
        ExecShell "open" "$INSTDIR\Readme.txt"
      ${EndIf}
    ${EndIf}
  !macroend
!endif

!macro customUnInstall
  ${IfNot} ${isUpdated}
    Delete "$DESKTOP\Vertexhearth.lnk"
    Delete "$SMPROGRAMS\Vertexhearth.lnk"
    Delete "$INSTDIR\lang.txt"
    Delete "$DESKTOP\Meshboard.lnk"
    Delete "$SMPROGRAMS\Meshboard.lnk"
  ${EndIf}
!macroend
