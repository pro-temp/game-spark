import { hud, dialogText, archiveText, treasureText, escapeHTML as esc } from '../copy.js'
import { levels } from '../content.js'
import { icon } from '../icons.js'
import { exportLog } from '../progress.js'
import { facilities } from '../harbor.js'
import { button, heading, close } from './markup.js'

function archiveStats(current,incoming){
  const a=archiveText
  const rows=[
    [a.story,log=>a.totals(log.stars.reduce((n,s)=>n+s,0),levels.length*3)],
    [a.stage,log=>hud.island(log.voyage.wave+1)],
    [a.engine,log=>log.voyage.rank],
    [a.gear,log=>facilities.reduce((n,f)=>n+log.port[f.key],0)],
    [dialogText.coin,log=>log.port.coins],
    [dialogText.dust,log=>log.voyage.dust],
    [dialogText.book,log=>a.totals(log.port.book.filter(Boolean).length,log.port.book.length)],
    [a.best,log=>log.best]
  ]
  if(current.port.treasureBest||incoming&&incoming.port.treasureBest)rows.push([treasureText.record,log=>log.port.treasureBest])
  const label=incoming===current.previous?a.backup:a.incoming
  return `<table class="archive-stats">
      ${incoming?`<thead><tr><td></td><th scope="col">${esc(a.current)}</th><th scope="col">${esc(label)}</th></tr></thead>`:''}
      <tbody>${rows.map(([name,value])=>`<tr><th scope="row">${esc(name)}</th><td>${esc(String(value(current)))}</td>
        ${incoming?`<td>${esc(String(value(incoming)))}</td>`:''}</tr>`).join('')}</tbody>
    </table>`
}

export function archive({log}){
  const a=archiveText
  const date=new Date().toISOString().slice(0,10)
  const filename=import.meta.DEV?a.devFilename(date):a.filename(date)
  return close()+heading(a.title)+`
      <p class="level-tip">${esc(log.writable?a.saved:a.session)}</p>
      ${archiveStats(log)}
      <p class="map-note">${esc(a.guide)}</p>
      <p class="warning" role="alert" hidden></p>
      <div class="actions">
        <a class="secondary" download="${esc(filename)}" href="data:application/json;charset=utf-8,${encodeURIComponent(exportLog(log))}">${icon('download')}${esc(a.save)}</a>
        ${button('choose-file',a.choose,'upload')}
        <input id="archive-file" type="file" accept=".json,application/json" aria-label="${esc(a.choose)}" hidden>
        ${button('close',dialogText.back,'check','primary')}
      </div>
      ${log.previous?`<button class="archive-undo" data-act="rollback">${icon('redo')}${esc(a.undo)}</button>`:''}`
}

export function review({log,incoming}){
  const a=archiveText
  return close()+heading(a.compare)+archiveStats(log,incoming)+`
      <p class="level-tip">${esc(log.writable?a.replace:a.volatile)}</p>
      <p class="warning" role="alert" hidden></p>
      <div class="actions">${button('close',a.cancel)}${button('restore',a.use,'check','primary')}</div>`
}
