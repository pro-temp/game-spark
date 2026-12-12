import { build } from '../../dead-rush/node_modules/esbuild/lib/main.js'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
const root=fileURLToPath(new URL('.',import.meta.url))
await mkdir(new URL('.render/',import.meta.url),{recursive:true})
await build({
  absWorkingDir:root,entryPoints:['trailer.js'],outfile:'.render/shoot.js',
  bundle:true,target:'es2021',
  nodePaths:[fileURLToPath(new URL('../../dead-rush/node_modules/',import.meta.url))],
  plugins:[{name:'film-textures',setup(b){
    b.onLoad({filter:/\.webp$/},({path})=>({loader:'text',contents:pathToFileURL(path).href}))
  }}]
})
await writeFile(new URL('.render/shoot.html',import.meta.url),'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><body style="margin:0;background:black"><script src="shoot.js"></script></body></html>')
