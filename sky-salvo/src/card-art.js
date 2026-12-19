import { makeGate, surface, shape, star, gradient, oval } from './paint.js'
import { mountBadge } from './turrets.js'

// Match the icons above the cannon to the ones offered in the draft.
// Multi-part symbols are drawn once, never in the flight loop.
const badges={
  A02:'icon0',A07:'burst2',A08:'burst1',A10:'icon7',
  B04:'aim',B05:'aim',B06:'aegis',B07:'fracture',B08:'aim',B09:'enemy',B10:'enemy',B11:'crest1',B12:'meteorite',
  C01:'pair',C02:'pair',C03:'gold',C04:'jade',C05:'aim',C06:'pair',C07:'gold',C08:'jade',C09:'pair',C10:'pair',C11:'icon0',C12:'pair',
  D01:'add',D02:'add',D03:'echo',D04:'echo',D05:'blaze',D06:'blaze',D07:'warp',D08:'warp',D09:'drill',
  D10:'pair',D11:'aegis',D12:'icon7',
  E04:'icon5',E05:'icon3',E06:'ruby',E07:'ruby',E08:'ruby',E09:'ruby',E10:'crystal',E11:'crystal',
  H07:'crest3',H08:'icon3',H11:'lunar',H12:'icon5',
  I01:1,I02:9,I03:17,I04:'icon5',I05:9,I06:17,I08:'pair',I09:'icon5',I11:'aim',I12:'icon7',
  J02:'icon6',J03:'icon6',J05:'aegis',J07:'crest1',J08:'icon6',J09:'both',J10:'aegis',J12:'aegis',
  K03:'aegis',K05:'icon5',K06:'icon6',K09:'electric',K10:'breach',K12:'icon3',
  L01:'icon0',L02:'burst2',L03:'pair',L04:'burst1',L05:'ruby',L06:'drilled',L07:'icon2',L08:'stars',L09:'evo4',L10:17,L11:'icon5',L12:'icon0'
}
const pairs={both:[5,6],electric:[2,7],breach:[1,4],drilled:[1,0],stars:[4,2]}
const gates={gold:'×',jade:'×',echo:'×2',add:'+',warp:'↕',drill:'»',blaze:'',lunar:''}
const cache=new Map()
function draw(key,c,art){
  c.lineJoin='round'
  if(key in pairs){
    const [a,b]=pairs[key]
    c.drawImage(art['icon'+a],0,5,66,66)
    c.drawImage(art['icon'+b],35,33,65,65)
  }else if(key==='pair'||key in gates){
    const gate=(type,x,y,size,angle=0)=>{
      c.save()
      c.translate(x,y)
      c.rotate(angle)
      const sprite=makeGate({type,h:118,factor:2},gates[type])
      c.drawImage(sprite,0,41,296,358,-size*.415,-size/2,size*.83,size)
      c.restore()
    }
    if(key==='pair'){
      gate('gold',31,40,75,-.15)
      gate('jade',69,60,75,.15)
    }else gate(key,50,50,109)
  }else if(key==='crystal'||key==='ruby'){
    const blue=key==='crystal'
    const color=blue?'#00a7ff':'#ff4225',light=blue?'#84fdff':'#ffdb52'
    star(c,50,50,43,8,color,0,.71,'#1b2b59',4)
    shape(c,[18,48,50,4,82,48,50,96],gradient(c,4,96,'#fff',light,color,blue?'#1e26dc':'#9a0d3c'),'#171c4a',5)
    shape(c,[20,48,50,7,80,48,50,93],null,light,4)
    shape(c,[22,48,50,10,50,65],'#ffffdb')
    shape(c,[21,48,50,65,50,91],'#ffffff70')
    star(c,66,31,16,4,'#ffffff',0,.26)
  }else if(key==='enemy'){
    c.drawImage(art.captain1,1,2,91,91)
    c.drawImage(art.icon6,46,53,54,47)
  }else if(key==='aim'){
    for(const [r,fill] of [[40,'#ffda78'],[33,'#e62823'],[24,'#fff6be'],[13,'#e62823']])
      oval(c,50,50,r,r,fill,r===40?'#1f153b':null,5)
    c.drawImage(art.icon0,0,31,64,65)
  }
}

export function perkImage(card,art){
  const key=badges[card.id]
  if(!key)return art['icon'+card.icon].src
  if(typeof key==='number')return mountBadge(key,art)
  if(art[key])return art[key].src
  if(!cache.has(key)){
    const c=surface(150,150)
    c.scale(1.5,1.5)
    draw(key,c,art)
    cache.set(key,c.canvas.toDataURL())
  }
  return cache.get(key)
}
