Set oWS = CreateObject("WScript.Shell")
Set oFSO = CreateObject("Scripting.FileSystemObject")
sLinkFile = "C:\Users\PC\Desktop\Spotify POS.lnk"
Set oLink = oWS.CreateShortcut(sLinkFile)
oLink.TargetPath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
oLink.Arguments = "--user-data-dir=""" & oWS.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\SpotifyKiosk"" --kiosk-printing --app=""https://spotify0101.vercel.app"""
oLink.Description = "Spotify POS Silent Thermal Printing"
oLink.WorkingDirectory = "C:\Program Files\Google\Chrome\Application"
If oFSO.FileExists("C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\icon.ico") Then
    oLink.IconLocation = "C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\icon.ico,0"
End If
oLink.Save
