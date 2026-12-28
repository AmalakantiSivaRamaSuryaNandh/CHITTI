# Run after staging a clean payload. Never export the private key.
param(
    [ValidatePattern('^[a-fA-F0-9]{40}$')][string]$Thumbprint,
    [ValidateSet('Combined','Personal','Student')][string]$Edition='Combined',
    [switch]$AuditOnly,
    [string]$VerifyFile
)
$ErrorActionPreference='Stop'
$payload = if ($Edition -eq 'Combined') { 'payload' } else { 'editions' }
$pack=Join-Path $PSScriptRoot '..\work\pack'
$tool=(Get-ChildItem "$([Environment]::GetFolderPath('ProgramFilesX86'))\Windows Kits\10\bin\*\x64\signtool.exe" -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1).FullName
if(!$tool){throw 'Windows SDK SignTool missing'}
function Confirm-Installer([string]$file) {
    $signature=Get-AuthenticodeSignature -LiteralPath $file
    if($signature.Status -ne 'Valid' -or !$signature.TimeStamperCertificate){throw "Installer needs a trusted timestamped signature. Status $($signature.Status)"}
    if($Thumbprint -and $signature.SignerCertificate.Thumbprint -ne $Thumbprint){throw 'Unexpected signer'}
    & $tool verify /pa /all /tw $file
    if($LASTEXITCODE){throw 'SignTool rejected installer'}
    $signature.SignerCertificate.Subject
}
if($VerifyFile){Confirm-Installer $VerifyFile;return}
if($AuditOnly){
    $files=Get-ChildItem (Join-Path $pack $payload) -Recurse -File -Include *.exe,*.dll,*.pyd,*.node
    if(!$files){throw 'No payload to audit'}
    $report=foreach($item in $files){
        $sig=Get-AuthenticodeSignature -LiteralPath $item.FullName
        [pscustomobject]@{File=$item.FullName;Status=$sig.Status;Publisher=$sig.SignerCertificate.Subject;SHA256=(Get-FileHash -LiteralPath $item.FullName).Hash}
    }
    $report|Export-Csv (Join-Path $pack 'native-signatures.csv') -NoTypeInformation
    $report|Group-Object Status|Select-Object Name,Count
    return
}
if(!$Thumbprint){throw 'Supply a trusted CurrentUser code signing certificate thumbprint'}
$cert=Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert | Where-Object {$_.Thumbprint -eq $Thumbprint -and $_.HasPrivateKey}
if(!$cert -or !$cert.Verify() -or $cert.Issuer -eq $cert.Subject){throw 'Missing or untrusted signing certificate'}
$sign='chitti=$q'+$tool+'$q sign /sha1 '+$Thumbprint+' /fd SHA256 /tr http://timestamp.digicert.com /td SHA256 $f'
$definitions = @('/DTrustedBuild')
$prefix = 'CHITTI'
if ($Edition -ne 'Combined') {
    $definitions += "/DEdition=$Edition"
    $prefix += "-$Edition"
}
& (Join-Path $pack 'compiler\ISCC.exe') @definitions "/S$sign" (Join-Path $PSScriptRoot 'installer.iss')
if($LASTEXITCODE){throw 'Signing or compilation failed'}
$exe=Join-Path $pack "signed\$prefix-Setup-1.0.0-beta.1-x64.exe"
Confirm-Installer $exe
(Get-FileHash $exe).Hash.ToLowerInvariant()+'  '+(Split-Path $exe -Leaf)|Set-Content "$exe.sha256" -Encoding ascii
