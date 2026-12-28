Set oWS = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
strCurDir = fso.GetParentFolderName(WScript.ScriptFullName)
sLinkFile = oWS.SpecialFolders("Desktop") & "\Spotify.lnk"
Set oLink = oWS.CreateShortcut(sLinkFile)
oLink.TargetPath = strCurDir & "\Launch_Spotify.bat"
oLink.WorkingDirectory = strCurDir
If fso.FileExists(strCurDir & "\icon.ico") Then
    oLink.IconLocation = strCurDir & "\icon.ico, 0"
End If
oLink.WindowStyle = 1
oLink.Description = "Spotify"
oLink.Save
MsgBox "Desktop shortcut 'Spotify' has been created on your Windows Desktop!", 64, "Spotify"
