#define AppVersion "1.0.0-beta.1"
[Setup]
#ifdef TrustedBuild
SignTool=chitti
SignedUninstaller=yes
#endif
AppId=CHITTI.Desktop.PersonalStudent
AppName=CHITTI
AppPublisher=Amalakanti Siva Rama Surya Nandh
AppPublisherURL=https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI
AppVersion={#AppVersion}
VersionInfoVersion=1.0.0.1
DefaultDirName={localappdata}\Programs\CHITTI
DefaultGroupName=CHITTI
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
DisableWelcomePage=yes
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableReadyPage=yes
DisableFinishedPage=yes
UsePreviousAppDir=yes
UninstallDisplayIcon={app}\desktop\chitti.ico
SetupIconFile=..\desktop\chitti.ico
#ifdef TrustedBuild
OutputDir=..\work\pack\signed
#else
OutputDir=..\work\pack
#endif
OutputBaseFilename=CHITTI-Setup-1.0.0-beta.1-x64
Compression=lzma2/fast
SolidCompression=yes
WizardStyle=modern
CloseApplications=no
RestartApplications=no
AppMutex=CHITTI.Desktop.Running
[Files]
Source: "..\work\pack\payload\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{group}\CHITTI"; Filename: "{app}\runtime\pythonw.exe"; Parameters: """{app}\desktop\Chitti.pyw"""; WorkingDir: "{app}"; IconFilename: "{app}\desktop\chitti.ico"; AppUserModelID: "CHITTI.Companion.Desktop"
Name: "{autodesktop}\CHITTI"; Filename: "{app}\runtime\pythonw.exe"; Parameters: """{app}\desktop\Chitti.pyw"""; WorkingDir: "{app}"; IconFilename: "{app}\desktop\chitti.ico"; AppUserModelID: "CHITTI.Companion.Desktop"; Check: not WizardSilent
Name: "{group}\Floating robot"; Filename: "{app}\runtime\pythonw.exe"; Parameters: """{app}\desktop\Chitti.pyw"" --robot"; WorkingDir: "{app}"; IconFilename: "{app}\desktop\chitti.ico"
[Run]
Filename: "{app}\runtime\pythonw.exe"; Parameters: """{app}\desktop\Chitti.pyw"""; WorkingDir: "{app}"; Flags: nowait skipifsilent
