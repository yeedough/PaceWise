$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force build\refs | Out-Null
$cards=Get-Content build\data\support_hints.json -Raw -Encoding UTF8 | ConvertFrom-Json | Where-Object SupportServer -eq 'global'
$prefix='uma-musume-card-tracker-c2153563d9f2ce93d09d5715fb2867492dd2260b/images/supports'
$paths=$cards | ForEach-Object {"$prefix/$($_.SupportId).png"}
tar -xf build/data/cardrefs.tgz -C build/refs --strip-components 3 $paths
Add-Type -AssemblyName System.Drawing
$map=@{}
foreach ($c in $cards) {
    $id=$c.SupportId
    $path=Join-Path $PSScriptRoot "build\refs\$id.png"
    if(!(Test-Path $path)){Write-Warning "Missing $id";continue}
    $bitmap=[Drawing.Bitmap]::FromFile($path)
    $small=New-Object Drawing.Bitmap 10,12
    $g=[Drawing.Graphics]::FromImage($small)
    $g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($bitmap,0,0,10,12)
    $ch=foreach($y in 2..9){
        foreach($x in 1..8){
            $p=$small.GetPixel($x,$y)
            $p.R;$p.G;$p.B
        }
    }
    $map[[string]$id]=[Convert]::ToBase64String([byte[]]$ch)
    $bitmap.Dispose();$small.Dispose();$g.Dispose()
}
Write-Output "$($map.Count) portrait fingerprints"
"const Portraits="+(ConvertTo-Json $map -Compress)+";" | Set-Content src\portraits.js -Encoding utf8
