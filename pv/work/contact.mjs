import {createRequire} from 'node:module';const sharp=createRequire(new URL('../../dead-rush/package.json', import.meta.url))('sharp')
import {readdir} from 'node:fs/promises'
let [folder,cols,w,...ids]=process.argv.slice(2);w=Number(w);cols=Number(cols)
let paths=ids.length?ids.map(id=>id.padStart(4,'0')+'.jpg'):(await readdir(folder)).filter(p=>p.endsWith('jpg')).sort()
let h=Math.round(w*9/16)
let layers=await Promise.all(paths.map(async(p,i)=>({input:await sharp(folder+'/'+p).resize(w,h).toBuffer(),left:i%cols*w,top:Math.floor(i/cols)*h})))
await sharp({create:{width:w*cols,height:h*Math.ceil(paths.length/cols),channels:3,background:'black'}}).composite(layers).jpeg({quality:90}).toFile('contact.jpg')

