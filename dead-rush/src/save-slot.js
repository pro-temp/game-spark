import { saveText } from './copy.js'
import { heroes, canDeploy } from './heroes.js'
import { canStart } from './difficulty.js'
import { checkpointKey, checkpoint, parseCheckpoint, runLabel } from './checkpoint.js'
import { $ } from './hud.js'

// Only replace or remove the snapshot this run last wrote or loaded.
// A second tab can resume the same game and advance while this one is paused.
export class SaveSlot {
  constructor(prefs) {
    this.prefs=prefs
    this.active=null
    this.error=null
  }
  refresh(){
    let raw=null, data=null
    try{
      raw=localStorage.getItem(checkpointKey)
      if(raw)data=parseCheckpoint(raw)
    }catch(error){console.warn(saveText.read,error)}
    if(data&&(!canStart(data.game.run.difficulty,this.prefs)||!canDeploy(data.game.operator,this.prefs)))data=null
    $('resumeRun').hidden=!data
    $('resumeLabel').textContent=data?heroes[data.game.operator].name+' · '+runLabel(data.game):''
    return {raw,data}
  }
  clear(expected=this.active){
    if(expected===null)return true
    try{
      if(localStorage.getItem(checkpointKey)!==expected){this.refresh();return false}
      localStorage.removeItem(checkpointKey)
    }catch(error){
      console.warn(saveText.remove,error)
      alert(saveText.permissions)
      return false
    }
    this.active=null
    $('resumeRun').hidden=true
    return true
  }
  status(message,failed=false){
    this.error=failed?message:null
    const status=$('saveStatus')
    status.textContent=message
    status.toggleAttribute('data-failed',failed)
  }
  save(g){
    try{
      if(localStorage.getItem(checkpointKey)!==this.active){
        this.status(saveText.changed,true)
        return false
      }
      const raw=checkpoint(g)
      if(!parseCheckpoint(raw))throw Error(saveText.invalid)
      localStorage.setItem(checkpointKey,raw)
      this.active=raw
      this.status(saveText.saved)
      return true
    }catch(error){
      console.warn(saveText.failed,error)
      this.status(saveText.quota,true)
      return false
    }
  }

  loaded(raw) {
    this.active=raw
    this.status(saveText.loaded)
  }

  startNew(paused) {
    const {raw,data}=this.refresh()
    if(data){
      if(!confirm(saveText.overwrite(runLabel(data.game)))||!this.clear(raw))return false
    }else{
      if(paused&&!confirm(saveText.restart))return false
      this.active=raw
    }
    this.status(saveText.auto)
    return true
  }

  saveAndVerify(g) {
    if(!this.save(g)){alert(saveText.stay(this.error));return false}
    const {raw,data}=this.refresh()
    if(raw!==this.active||!data){alert(saveText.unreadable);return false}
    return true
  }

  confirmLeave(g) {
    const {raw,data}=this.refresh()
    const saved=raw===this.active&&data
    if(g.safePoint&&saved&&this.error===null)return true
    const msg=saved?saveText.leave(runLabel(data.game)):saveText.unsaved
    return confirm(msg)
  }

  changed(inDraft) {
    if(this.refresh().raw!==this.active&&inDraft)this.status(saveText.changed,true)
  }
}
