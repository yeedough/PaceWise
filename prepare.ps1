param([switch]$Fixtures,[switch]$Portraits)
# Optional setup for a fresh source checkout. The packaged app never invokes this script.
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
function Get-PacewiseDependency([string]$Path,[string]$Sha256,[string]$Url) {
    if (!(Test-Path -LiteralPath $Path)) {
        curl.exe --fail --silent --show-error --location --max-time 300 --retry 2 --output $Path $Url
        if ($LASTEXITCODE) { throw "Download failed for $Path" }
    }
    if ((Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash -ne $Sha256) {
        throw "Hash mismatch for $Path. Inspect the pinned source before updating."
    }
}
New-Item -ItemType Directory -Force -Path build\data,build\deps | Out-Null
Get-PacewiseDependency build\deps\webview.zip CE932A5FC2E49A050839434EEC3D31F8FF0B7CB8E2FFCC79CB541B256F4B1F2B https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.4402.50/microsoft.web.webview2.1.0.4402.50.nupkg
Get-PacewiseDependency build\data\umatools.tgz B5D14FE4A355B5FE2E07B01744CD5B9CC4F271A78BE8719D01DE9C85E84338AF https://codeload.github.com/daftuyda/UmaTools/tar.gz/6be6272ebcc5c9b6e4901f594f0f531bf173c1a0
Get-PacewiseDependency build\data\GPL-3.0.txt 3972DC9744F6499F0F9B2DBF76696F2AE7AD8AF9B23DDE66D6AF86C9DFB36986 https://www.gnu.org/licenses/gpl-3.0.txt
tar -xf build/deps/webview.zip -C build/deps lib/net462/Microsoft.Web.WebView2.Core.dll lib/net462/Microsoft.Web.WebView2.WinForms.dll runtimes/win-x64/native/WebView2Loader.dll LICENSE.txt
if ($LASTEXITCODE) { throw 'WebView2 extraction failed' }
tar -xf build/data/umatools.tgz -C build/data --strip-components 3 '*/public/assets/master/global.json' '*/public/assets/support_thumbs/*.png' '*/public/assets/character_thumbs/*.png' '*/public/assets/support_hints.json' '*/public/assets/skills_all.json' '*/public/assets/uma_data.json'
if ($LASTEXITCODE) { throw 'Catalog extraction failed' }
if($Portraits){
    Get-PacewiseDependency build\data\cardrefs.tgz D9E551CF833B6E8C12554FCFC38914AC3D6ACF683FE3C7ED55DBB6F5F3DAC717 https://codeload.github.com/mikevskater/uma-musume-card-tracker/tar.gz/c2153563d9f2ce93d09d5715fb2867492dd2260b
    & .\fingerprints.ps1
}
if($Fixtures){
    New-Item -ItemType Directory -Force -Path build\fixtures | Out-Null
    Get-PacewiseDependency build\fixtures\stats.png 45B29B3AF7076BC02FBBE0B0F8D5371F45FDF3468569454B62D716FEA5156712 https://raw.githubusercontent.com/LegifyX/umalator-ocr/HEAD/data/test/2.png
    Get-PacewiseDependency build\fixtures\stats2.jpg D01191478299A8BAE9E21AB7F04AC34E144DD777179D3F115EF8F869ED62C4A5 https://raw.githubusercontent.com/LegifyX/umalator-ocr/HEAD/data/test/1.JPG
    Get-PacewiseDependency build\fixtures\deck.png 6E5154300C6775B6100F222F5FE34A859705063BDF0523FD30161037FD036914 https://raw.githubusercontent.com/Martin-Milbradt/uma-support-tracker/971d5523a95c586842e0b23a91910a81004d232f/tests/screenshots/sample1.png
    Get-PacewiseDependency build\fixtures\hello.png CE6D36CC6131AFA30E9B68A34EA1201B552C5489233CCF67BE9EE530D44F3F41 https://raw.githubusercontent.com/Martin-Milbradt/uma-support-tracker/971d5523a95c586842e0b23a91910a81004d232f/tests/thumbnails/light-hello-2lb.png
    Get-PacewiseDependency build\fixtures\career-home.webp C30BD737D134352E23B71896EF5F76BC7F7FF2A8367CB720513E1488063D9730 https://mihonostudios.com/guides/player/shots/career-home.webp
    Get-PacewiseDependency build\fixtures\skill-shop.webp 5A2164A8655FE816011A7DB54995C77CBF310A3614078D39D36909C84FB62B70 https://mihonostudios.com/guides/player/shots/skill-shop.webp
    Get-PacewiseDependency build\fixtures\sparks.webp 4F1CD65600E878D7AEE473F2BB3769EDEC0A9D45978DE45C0E280C2D40566067 https://uma-reference.b-cdn.net/guide-images/image-17.webp
}
Write-Output 'Dependencies verified.'
