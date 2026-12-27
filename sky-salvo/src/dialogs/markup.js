import { dialogText, hud, escapeHTML as esc } from '../copy.js'
import { icon } from '../icons.js'

export const button=(action,caption,symbol,theme='secondary')=>`
  <button class="${theme}" data-act="${action}">${symbol?icon(symbol):''}${esc(caption)}</button>`
export const heading=title=>'<h1 id="dialog-title">'+esc(title)+'</h1>'
export const close=()=>'<button class="close bead" data-act="close" aria-label="'+esc(dialogText.close)+'">'+icon('cross')+'</button>'
export const warning=log=>log.writable ? '' : '<p class="warning">'+esc(dialogText.storage)+'</p>'
export const stars=count=>'<div class="stars">'+[1,2,3].map(i=>'<i class="'+(count>=i?'lit':'')+'">'+icon('star')+'</i>').join('')+'</div>'
export const highlight=s=>esc(s).replace(/[+−×-]?\d+(?:[,.]\d+)*%?/g,n=>'<strong>'+n+'</strong>')
export const caption=(g)=>g.voyage?hud.island(g.index+1)+'　'+g.level.name:g.mode==='story' ? hud.level(g.index+1)+'　'+g.level.name : g.level.name

export function image(art,i){
  return '<img src="'+art['icon'+i].src+'" alt="">'
}
