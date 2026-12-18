param([switch]$Test,[switch]$Data)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$fx="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319"
$meta="$env:WINDIR\System32\WinMetadata"
$runtime=Get-ChildItem "$env:WINDIR\Microsoft.NET\assembly\GAC_MSIL\System.Runtime\*\System.Runtime.dll" | Select-Object -First 1 -ExpandProperty FullName
$dep='build\deps'
New-Item -ItemType Directory -Force -Path dist\ui,dist\licenses | Out-Null
if($Data -or !(Test-Path dist\ui\data.js)){
    if(Test-Path build\data\master\global.json) { node .\catalog.js; if($LASTEXITCODE){throw 'Data preparation failed'} }
}
Copy-Item "$dep\lib\net462\*.dll","$dep\runtimes\win-x64\native\WebView2Loader.dll" -Destination dist
Copy-Item "$dep\LICENSE.txt" dist\licenses\WebView2.txt
Copy-Item build\data\GPL-3.0.txt dist\licenses
Copy-Item src\*.js,src\*.html,src\*.css,src\*.svg -Destination dist\ui
$refs = @("System.Windows.Forms.dll","System.Drawing.dll","System.Web.Extensions.dll","$fx\System.Runtime.WindowsRuntime.dll","$fx\System.Runtime.InteropServices.WindowsRuntime.dll",$runtime,"dist\Microsoft.Web.WebView2.Core.dll","dist\Microsoft.Web.WebView2.WinForms.dll")
$refs+=@("Foundation","Media","Globalization","Storage","Graphics") | ForEach-Object {"$meta\Windows.$_.winmd"}
$flags=$refs|ForEach-Object {"/r:$_"}
if($Test){$flags+='/define:TEST'}
if(Test-Path src\app.ico){$flags+='/win32icon:src\app.ico'}
if(Test-Path src\app.manifest){$flags+='/win32manifest:src\app.manifest'}
if($Test -and (Test-Path build\fixtures)){Copy-Item build\fixtures dist\ui -Recurse -Force}
$target=if($Test){'exe'}else{'winexe'}
$name=if($Test){'PacewiseTest'}else{'Pacewise'}
& "$fx\csc.exe" /nologo /optimize+ /platform:x64 /target:$target /out:dist\$name.exe $flags src\Host.cs
if($LASTEXITCODE){throw 'Compilation failed'}
Write-Output "Built dist\$name.exe"



