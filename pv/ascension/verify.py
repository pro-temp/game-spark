"""Decode final video and sound, then verify the frame count and loudness."""
from pathlib import Path
import subprocess
import re
import sys
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root/'.render'/'libs'))
from imageio_ffmpeg import get_ffmpeg_exe
for suffix,resolution in [('', '1920x1080'),('-720p','1280x720')]:
    video=root.parent/('Dead-Rush-Ascension'+suffix+'.mp4')
    p=subprocess.run([get_ffmpeg_exe(),'-hide_banner','-nostdin','-xerror','-i',str(video),
      '-map','0:v:0','-map','0:a:0','-af','ebur128=peak=true','-progress','pipe:1',
      '-nostats','-f','null','-'],text=True,capture_output=True,encoding='utf-8',errors='replace',check=True)
    video_info=next(s.strip() for s in p.stderr.splitlines() if 'Video: h264' in s)
    audio_info=next(s.strip() for s in p.stderr.splitlines() if 'Audio: aac' in s)
    count=int(re.findall(r'^frame=(\d+)',p.stdout,re.M)[-1])
    secs=int(re.findall(r'^out_time_us=(\d+)',p.stdout,re.M)[-1])/1e6
    loudness=float(re.findall(r'I:\s+([\d.-]+) LUFS',p.stderr)[-1])
    peak=float(re.findall(r'Peak:\s+([\d.-]+) dBFS',p.stderr)[-1])
    print(video.name,video.stat().st_size,'bytes',count,'frames',secs,'seconds',loudness,'LUFS',peak,'dBTP')
    print(video_info, audio_info,sep='\n')
    assert resolution in video_info and '60 fps' in video_info
    assert '48000 Hz, stereo' in audio_info and count==1824 and abs(secs-30.4)<.04
    assert peak<0 and -19<loudness<-11
