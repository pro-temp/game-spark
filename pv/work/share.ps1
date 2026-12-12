Set-Location -LiteralPath $PSScriptRoot
$ff=(Get-ChildItem libs/imageio_ffmpeg/binaries -Filter *.exe).FullName
& $ff -hide_banner -loglevel error -y -i '../Dead-Rush-Heroes.mp4' -vf 'fps=30,scale=1280:720:flags=lanczos,format=yuv420p' -c:v libx264 -threads:v 12 -preset medium -crf 19.5 -maxrate 3650k -bufsize 5800k -g 60 -profile:v high -level:v 3.1 -c:a copy -movflags +faststart '../Dead-Rush-Heroes-720p.mp4'
if ($LASTEXITCODE -ne 0){throw 'Transcode failed'}
.\check.ps1 -File '../Dead-Rush-Heroes-720p.mp4' | Select-String 'Duration|Stream #0:0|Audio:|frame=|Peak:|black_start|freeze_start|LUFS'
Get-ChildItem -LiteralPath .. -File | Select-Object Name,Length
