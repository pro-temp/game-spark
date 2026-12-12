"""Offline, fixed-clock capture for the original Ascension trailer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import base64
import subprocess
import time

root=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('--sample', type=int, nargs='+')
parser.add_argument('--width', type=int, default=1920)
parser.add_argument('--start',type=int,default=0)
parser.add_argument('--stop',type=int,default=1824)
args=parser.parse_args()
folder=root/'.render'/('sample' if args.sample else 'frames')
folder.mkdir(parents=True,exist_ok=True)
subprocess.run(['node','bundle.mjs'],cwd=root,check=True)
shots=args.sample or range(args.start,args.stop)
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True,args=['--allow-file-access-from-files','--enable-gpu','--disable-background-timer-throttling','--ignore-gpu-blocklist'])
    page=browser.new_page(viewport={'width':args.width,'height':round(args.width*9/16)})
    page.on('pageerror',lambda e:print('ERROR',e,flush=True))
    page.on('console',lambda m:print(m.type,m.text[:1200],flush=True))
    page.goto((root/'.render'/'shoot.html').as_uri())
    assert page.evaluate('window.ready')
    start=time.monotonic()
    for i,f in enumerate(shots):
        data=page.evaluate('(n)=>window.capture(n)',f)
        (folder/f'{f:04}.jpg').write_bytes(base64.b64decode(data))
        if args.sample or i%120==0:print(f,round(time.monotonic()-start,1),flush=True)
    browser.close()
    print('done',len(shots),round(time.monotonic()-start,1),flush=True)
