import {build} from '../../dead-rush/node_modules/esbuild/lib/main.js'
import {pathToFileURL} from 'node:url'
await build({entryPoints:['shoot.js'],bundle:true,target:'es2021',outfile:'shoot.pack.js',plugins:[{ name:'textures',setup(b){b.onLoad({filter:/\.webp$/},({path})=>({loader:'text',contents:pathToFileURL(path).href}))}}]})
