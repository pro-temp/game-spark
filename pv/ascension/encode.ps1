$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$ffmpeg = (Get-ChildItem -LiteralPath .render/libs/imageio_ffmpeg/binaries -Filter '*.exe' -File | Select-Object -First 1).FullName
for ($i=0; $i -lt 1824; $i++) {
  $frame = '.render/frames/{0:D4}.jpg' -f $i
  if (!(Test-Path -LiteralPath $frame -PathType Leaf)) {throw "Missing frame $frame"}
}
function Export-AscensionMovie([string]$name, [int]$width, [int]$quality, [string]$rate, [string]$buffer, [string]$audioRate) {
  $file = ".render/$name.mp4"
  $vf = "scale=w=${width}:h=-2:in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd,format=yuv420p"
  & $ffmpeg -nostdin -y -loglevel error -framerate 60 -i '.render/frames/%04d.jpg' -i soundtrack.flac -map 0:v:0 -map 1:a:0 -t 30.4 -vf $vf -c:v libx264 -threads:v 10 -preset fast -crf $quality -maxrate $rate -bufsize $buffer -g 120 -profile:v high -level:v 4.2 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a $audioRate -ar 48000 -movflags +faststart -metadata 'title=尸潮突围 · 高阶觉醒' -metadata 'comment=Dead Rush • Ascension | 雷枭 · 赤鸾 · 夜冕' $file
  if ($LASTEXITCODE -ne 0) {throw "Encoding failed for $name"}
  & $ffmpeg -v error -xerror -nostdin -i $file -map 0:v:0 -map 0:a:0 -f null -
  if ($LASTEXITCODE -ne 0) {throw "Decoding failed for $name"}
  Copy-Item -LiteralPath $file -Destination "../$name.mp4"
  Get-Item -LiteralPath "../$name.mp4" | Select-Object Name,Length
}
Export-AscensionMovie 'Dead-Rush-Ascension' 1920 17 '24M' '40M' '256k'
Export-AscensionMovie 'Dead-Rush-Ascension-720p' 1280 22 '5400k' '9200k' '160k'
