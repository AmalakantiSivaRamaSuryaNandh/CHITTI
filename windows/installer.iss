#define AppVersion "1.0.0-beta.1"
#ifdef Edition
#define Product "CHITTI " + Edition
#define Payload "editions"
#define Package "CHITTI-" + Edition
#define Identity Edition
#else
#define Product "CHITTI"
#define Payload "payload"
#define Package "CHITTI"
#define Identity "PersonalStudent"
#define Edition ""
#endif
[Setup]
#ifdef TrustedBuild
SignTool=chitti
SignedUninstaller=yes
#endif
AppId=CHITTI.Desktop.{#Identity}
AppName={#Product}
AppPublisher=Amalakanti Siva Rama Surya Nandh
AppPublisherURL=https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI
AppVersion={#AppVersion}
VersionInfoVersion=1.0.0.1
VersionInfoProductName=CHITTI
VersionInfoProductVersion=1.0.0.1
DefaultDirName={localappdata}\Programs\{#Product}
DefaultGroupName={#Product}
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
OutputBaseFilename={#Package}-Setup-1.0.0-beta.1-x64
Compression=lzma2/fast
SolidCompression=yes
WizardStyle=modern
CloseApplications=no
RestartApplications=no
AppMutex=CHITTI.Desktop.Running{#Edition}
[Files]
Source: "..\work\pack\{#Payload}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
#if Edition != ""
Source: "{#Edition}.txt"; DestDir: "{app}"; DestName: "edition.txt"; Flags: ignoreversion
#endif
[Icons]
Name: "{group}\{#Product}"; Filename: "{app}\runtime\pythonw.exe"; Parameters: """{app}\desktop\Chitti.pyw"""; WorkingDir: "{app}"; IconFilename: "{app}\desktop\chitti.ico"; AppUserModelID: "CHITTI.Companion.Desktop{#Edition}"
Name: "{autodesktop}\{#Product}"; Filename: "{app}\runtime\pythonw.exe"; Parameters: """{app}\desktop\Chitti.pyw"""; WorkingDir: "{app}"; IconFilename: "{app}\desktop\chitti.ico"; AppUserModelID: "CHITTI.Companion.Desktop{#Edition}"; Check: not WizardSilent
Name: "{group}\Floating robot"; Filename: "{app}\runtime\pythonw.exe"; Parameters: """{app}\desktop\Chitti.pyw"" --robot"; WorkingDir: "{app}"; IconFilename: "{app}\desktop\chitti.ico"
[Run]
Filename: "{app}\runtime\pythonw.exe"; Parameters: """{app}\desktop\Chitti.pyw"""; WorkingDir: "{app}"; Flags: nowait skipifsilent
