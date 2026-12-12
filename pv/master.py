"""Write the original stereo mix to a seekable, sample-verified FLAC file."""
from pathlib import Path
import subprocess

from imageio_ffmpeg import get_ffmpeg_exe


def write_master(folder: Path, rate: int, samples) -> None:
    pcm = samples.astype('<i2').tobytes()
    destination = folder / 'soundtrack.flac'
    staging = folder / 'soundtrack.flac.tmp'
    ffmpeg = [get_ffmpeg_exe(), '-v', 'error', '-nostdin']
    subprocess.run([
        *ffmpeg, '-y', '-f', 's16le', '-ar', str(rate), '-ac', '2', '-i', 'pipe:0',
        '-c:a', 'flac', '-compression_level', '12', '-fflags', '+bitexact',
        '-f', 'flac', str(staging)
    ], input=pcm, check=True)
    decoded = subprocess.check_output([
        *ffmpeg, '-i', str(staging), '-f', 's16le', '-c:a', 'pcm_s16le', 'pipe:1'
    ])
    if decoded != pcm:
        raise ValueError('FLAC verification failed. The original master is unchanged.')
    staging.replace(destination)
