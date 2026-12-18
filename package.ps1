# Make an x64 folder that needs no development tools.
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
& .\build.ps1 -Data
New-Item -ItemType Directory -Force -Path Pacewise\ui,Pacewise\licenses | Out-Null
Copy-Item dist\Pacewise.exe,dist\WebView2Loader.dll,dist\Microsoft.Web.WebView2.Core.dll,dist\Microsoft.Web.WebView2.WinForms.dll -Destination Pacewise
Copy-Item dist\licenses\*.txt -Destination Pacewise\licenses
Copy-Item THIRD_PARTY.md -Destination Pacewise\licenses
Copy-Item -LiteralPath packaging\QUICKSTART.txt -Destination Pacewise
Copy-Item dist\ui\*.js,dist\ui\*.css,dist\ui\*.html,dist\ui\*.svg -Destination Pacewise\ui
Copy-Item dist\ui\cards,dist\ui\umas -Destination Pacewise\ui -Recurse -Force
if((Get-ChildItem Pacewise\ui\cards -File).Count -ne 279 -or (Get-ChildItem Pacewise\ui\umas -File).Count -ne 119) {throw 'Check the catalog and thumbnail counts.'}
if(Test-Path Pacewise\ui\fixtures){throw 'Test files are outside the release allowlist.'}
Compress-Archive -LiteralPath Pacewise -DestinationPath Pacewise-Windows-x64.zip -Force
Get-Item Pacewise\Pacewise.exe,Pacewise-Windows-x64.zip | Select-Object FullName,Length
