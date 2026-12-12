from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, base64,time,subprocess
root=Path(__file__).parent
mode=sys.argv[1]
preview=len(sys.argv)>2 and sys.argv[2]=='test'
frames= list(range(90))+list(range(240,450))+list(range(600,930)) if mode=='shoot' else list(range(1110))
if preview:
 frames=list(map(int,sys.argv[3:])) if len(sys.argv)>3 else [0,26,49,59,60,76,89,240,270,286,300,332,345,375,390,414,425,444,600,628,647,692,705,748,764,781,809,818,851,870,900,908,916,929]
out=Path('test' if preview else mode)
out.mkdir(exist_ok=True)
if mode=='shoot':subprocess.run(['node','bundle.mjs'],check=True)
pagefile=mode+'.html'
Path(pagefile).write_text('<!doctype html><meta charset="utf-8"><script defer src="'+('shoot.pack' if mode=='shoot' else 'edit')+'.js"></script>')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=str(next((Path.home()/"AppData/Local/ms-playwright/chromium-1248").rglob("chrome.exe"))),headless=True,args=['--allow-file-access-from-files','--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1920,'height':1080})
 page.on('pageerror', lambda err:print('ERROR',err,flush=True))
 page.on('console', lambda msg:print(msg.text[:300],flush=True))
 page.goto((root/pagefile).as_uri())
 assert page.evaluate('window.ready')
 start=time.monotonic()
 for i,f in enumerate(frames):
  info,img=page.evaluate('(f)=>window.capture(f)',f)
  (out/f'{f:04}.jpg').write_bytes(base64.b64decode(img))
  if preview or i%90==0 or (info and info.get("events")):
   print(f,round(time.monotonic()-start,1), info,flush=True)
 browser.close()
print('done',round(time.monotonic()-start,1))

