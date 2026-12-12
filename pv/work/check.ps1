param([string]$File = '../Dead-Rush-Heroes.mp4')
$ff=(Get-ChildItem libs/imageio_ffmpeg/binaries -Filter *.exe).FullName
& $ff -hide_banner -nostats -xerror -i $File -vf 'blackdetect=d=0.12:pix_th=0.10,freezedetect=n=-55dB:d=0.18' -af 'ebur128=peak=true:framelog=verbose' -f null - 2>&1 | ForEach-Object {$_.ToString()}
if ($LASTEXITCODE -ne 0){throw "Decode failed"}
if ($File.Contains("720p")) {return}
& $ff -v error -y -i $File -vf "select='eq(n,37)+eq(n,99)+eq(n,165)+eq(n,308)+eq(n,421)+eq(n,465)+eq(n,539)+eq(n,666)+eq(n,766)+eq(n,825)+eq(n,888)+eq(n,1036)',scale=496:280,tile=3x4" -frames:v 1 -q:v 2 verify.jpg

