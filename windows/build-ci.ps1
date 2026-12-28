# Clean Windows x64 checkout with Node and Python on PATH.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Set-Location "$PSScriptRoot\.."
$pack = Join-Path $PWD 'work\pack'
if (Test-Path $pack) { throw 'Build requires an empty work/pack staging area' }
New-Item -ItemType Directory -Path $pack | Out-Null

function Get-VerifiedFile($Url,$Name,$Digest) {
    $path = Join-Path $pack $Name
    Invoke-WebRequest $Url -OutFile $path -MaximumRetryCount 3
    if ((Get-FileHash $path).Hash -ne $Digest) { throw "Unexpected SHA256 for $Name" }
}
Get-VerifiedFile 'https://www.python.org/ftp/python/3.12.10/python-3.12.10-embed-amd64.zip' 'python.zip' '4acbed6dd1c744b0376e3b1cf57ce906f9dc9e95e68824584c8099a63025a3c3'
Get-VerifiedFile 'https://github.com/jrsoftware/issrc/releases/download/is-6_5_4/innosetup-6.5.4.exe' 'inno.exe' 'fa73bf47a4da250d185d07561c2bfda387e5e20db77e4570004cf6a133cc10b1'
Expand-Archive "$pack\python.zip" "$pack\python"
$compiler = Start-Process "$pack\inno.exe" -ArgumentList @('/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART','/CURRENTUSER',"/DIR=`"$pack\compiler`"") -WindowStyle Hidden -Wait -PassThru
if ($compiler.ExitCode) { throw 'Inno Setup installation failed' }
Copy-Item windows/licenses/*.txt $pack
python -m pip install --only-binary=:all: --no-deps --no-compile --require-hashes -r windows/qt.lock --target desktop/webengine
python -m pip install --only-binary=:all: --no-deps --no-compile --require-hashes -r windows/extras.lock --target "$pack\extra"
python windows/stage.py runtime server --editions
New-Item -ItemType Directory -Path "$pack/inventory" | Out-Null
npm sbom --sbom-format=cyclonedx --package-lock-only --omit=dev | Set-Content -Encoding utf8 "$pack/inventory/npm.cdx.json"
python windows/inventory.py
Copy-Item "$pack/editions/THIRD_PARTY_NOTICES.md" "$pack/inventory/"
Copy-Item "$pack/editions/NOTICE.txt" "$pack/inventory/"
foreach ($ed in 'Personal','Student') {
    & "$pack\compiler\ISCC.exe" /Q "/DEdition=$ed" windows/installer.iss
    $exe = Get-Item "$pack\CHITTI-$ed-Setup-1.0.0-beta.1-x64.exe"
    $digest = (Get-FileHash $exe.FullName).Hash.ToLowerInvariant()
    "$digest  $($exe.Name)" | Set-Content "$($exe.FullName).sha256" -Encoding ascii
    "$ed=$digest" >> $env:GITHUB_OUTPUT
    "$ed SHA-256 $digest" >> $env:GITHUB_STEP_SUMMARY
}
