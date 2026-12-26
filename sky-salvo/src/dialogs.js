import { draftText, archiveText } from './copy.js'
import { el } from './hud.js'
import { importLog } from './progress.js'
import { pause, radio, help, map, expedition, galleon } from './dialogs/menus.js'
import { flags, port, book, entry } from './dialogs/harbor.js'
import { draft, tactics, armory, inventory, lab } from './dialogs/combat.js'
import { result } from './dialogs/results.js'
import { archive, review } from './dialogs/archive.js'

const views={
  pause, radio, help, map, expedition, galleon,
  flags, port, book, draft, tactics, armory, inventory, result, archive, review
}
if(import.meta.DEV)views.lab=lab

export class Dialogs {
  constructor(art,log) {
    this.art=art
    this.log=log
    this.node=el('dialog')
    this.stack=[]
  }
  get current() { return this.stack[this.stack.length-1] }

  clear() {
    this.incoming=null
    this.stack.length=0
    this.node.replaceChildren()
    this.node.className=''
    el('shade').hidden=true
    el('hud').inert=false
  }

  back() {
    if(this.current==='review')this.incoming=null
    if (this.stack.length===1) this.clear()
    else {
      this.stack.pop()
      this.draw()
    }
  }

  open(id,game) {
    this.game=game
    if(id==='draft')this.expanded=false
    if(id==='book')this.entryId=game.awakening===undefined?game.players[0].aim.ammo:game.awakening
    if(id==='map')this.page=game.mode==='story'?Math.floor(game.index/12):Math.floor(game.theme/3)
    this.stack.push(id)
    el('hud').inert=true
    el('shade').hidden=false
    this.draw()
  }

  draw() {
    const sameHand=this.current==='draft'&&this.shownCards===this.game.cards
    const y=sameHand?this.node.scrollTop:0
    this.node.className='dialog-'+this.current
    if(this.current==='draft'){
      this.node.classList.toggle('expanded',this.expanded)
      this.node.classList.toggle('dealt',!sameHand)
      this.shownCards=this.game.cards
    }
    this.node.innerHTML=views[this.current](this)
    if(this.current==='radio')this.previewSound()
    this.node.scrollTop=y
    this.node.setAttribute('tabindex','-1')
    this.node.focus({preventScroll:true})
  }

  toggleDetails(){
    this.expanded=!this.expanded
    this.node.classList.toggle('expanded',this.expanded)
    const button=this.node.querySelector('[data-act="explain"]')
    button.setAttribute('aria-expanded',this.expanded)
    button.lastElementChild.textContent=this.expanded?draftText.brief:draftText.details
    this.node.scrollTop=0
  }

  refresh(key,id){
    const y=this.node.scrollTop
    this.draw()
    this.node.scrollTop=y
    const target=this.node.querySelector('[data-act="'+key+'"]'+(id===undefined?'':'[data-n="'+id+'"]'))
    target.focus({preventScroll:true})
    target.classList.add('bought')
  }

  selectEntry(index){
    const tile=i=>this.node.querySelector('[data-act="entry"][data-n="'+i+'"]')
    tile(this.entryId).setAttribute('aria-pressed','false')
    this.entryId=index
    tile(index).setAttribute('aria-pressed','true')
    this.node.querySelector('.entry-detail').innerHTML=entry(this)
  }

  previewSound(){
    const muted=!this.log.sound||!this.log.soundVolume
    for(const button of this.node.querySelectorAll('[data-act^="listen-"]'))button.disabled=muted
    this.node.querySelector('.listen-note').hidden=!muted
  }

  archiveWarning(message){
    const node=this.node.querySelector('[role="alert"]')
    node.textContent=message
    node.hidden=false
    node.scrollIntoView({block:'nearest'})
  }

  async inspectFile(input){
    const file=input.files[0]
    if(!file)return
    input.value=''
    if(file.size>65536){this.archiveWarning(archiveText.invalid);return}
    const pick=this.node.querySelector('[data-act="choose-file"]')
    pick.disabled=true
    let contents
    try{contents=await file.text()}
    catch(error){
      if(input.isConnected)this.archiveWarning(archiveText.unreadable)
      return
    }finally{pick.disabled=false}
    if(!input.isConnected)return
    const saved=importLog(contents)
    if(!saved){this.archiveWarning(archiveText.invalid);return}
    this.compare(saved)
  }

  compare(saved){
    this.incoming=saved
    this.open('review',this.game)
  }
}
