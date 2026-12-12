$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$ff=(Get-ChildItem libs/imageio_ffmpeg/binaries -Filter *.exe).FullName
& $ff -y -hide_banner -v warning -nostats -framerate 60 -i 'edit/%04d.jpg' -i soundtrack.flac -af 'volume=-2.7dB' -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd,format=yuv420p' -c:v libx264 -threads:v 14 -preset medium -crf 17.5 -maxrate 21M -bufsize 40M -g 120 -profile:v high -level:v 4.2 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart -metadata 'title=尸潮突围｜新英雄 霜翎 × 磐石' -metadata 'comment=DEAD RUSH • Hero Reveal' '../Dead-Rush-Heroes.mp4'
if($LASTEXITCODE -ne 0){throw "Encoding failed"}
Copy-Item -LiteralPath 'edit/1036.jpg' -Destination '../Dead-Rush-Heroes.jpg'
Get-ChildItem -LiteralPath .. -File | Select-Object Name,Length
