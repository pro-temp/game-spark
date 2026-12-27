import { decodeSound } from '../../shared/media.ts'
import pylon from '../assets/call-pylon.flac'
import newt from '../assets/call-newt.flac'
import centipede from '../assets/call-centipede.flac'
import queen from '../assets/call-queen.flac'
import whale from '../assets/call-whale.flac'
import conductor from '../assets/call-conductor.flac'
import smelter from '../assets/call-smelter.flac'
import weaver from '../assets/call-weaver.flac'
import choir from '../assets/call-choir.flac'
import wolves from '../assets/call-wolves.flac'

// Use exactly the same lossless cues in the codex and live encounters.
// Decode just the selected clip. The game also runs directly from file://.
const calls=[pylon,newt,centipede,queen,whale,conductor,smelter,weaver,choir,wolves]
const cache=[]
export async function bossCall(ctx,index){
  if(!cache[index]){
    cache[index]=decodeSound(ctx,calls[index]).catch(error=>{
      // A failed online download must not poison later encounters.
      delete cache[index]
      throw error
    })
  }
  return cache[index]
}
