import { readFile, readdir } from 'node:fs/promises'
import { FLACDecoder } from '@wasm-audio-decoders/flac'
import { Mp3Encoder } from '@breezystack/lamejs'

const root='assets/audio/'

// Reassemble the lossless sections before encoding. Wrap the song with a
// frame from each end so the loop points are well inside the decoded stream.
async function music(files,media) {
  const rate=44100
  const encoder=new Mp3Encoder(2,rate,128)
  const parts=[]
  const decoder=new FLACDecoder()
  await decoder.ready
  try {
    for(const file of files){
      const {channelData,sampleRate,errors}=await decoder.decodeFile(await readFile(root+file))
      if(errors.length || sampleRate!==rate || channelData.length!==2)throw Error('配乐格式有误 '+file)
      parts.push(channelData)
    }
  } finally { decoder.free() }
  const frames=parts.reduce((n,p)=>n+p[0].length,0)
  const pad=1152
  const pcm=[0,1].map(side=>{
    const samples=new Int16Array(frames+2*pad)
    let i=pad
    for(const part of parts)for(const value of part[side])samples[i++]=Math.round(value*32768)
    samples.copyWithin(0,frames,frames+pad)
    samples.copyWithin(i,pad,pad*2)
    return samples
  })
  const output=[]
  for(let i=0;i<pcm[0].length;i+=pad){
    output.push(encoder.encodeBuffer(pcm[0].subarray(i,i+pad),pcm[1].subarray(i,i+pad)))
  }
  output.push(encoder.flush())
  // Raw LAME frames have 576 encoder and 529 decoder samples of delay.
  return {data:media.add('mp3',Buffer.concat(output.map(chunk=>Buffer.from(chunk)))),
    start:(pad+1105)/rate,length:frames/rate}
}

export async function soundtrack(media){
  const files=(await readdir(root)).filter(file=>file.endsWith('.flac')).sort()
  const clips={},tracks={}
  for(const file of files){
    if(!file.includes('-'))clips[file.slice(0,-5)]=media.add('flac',await readFile(root+file))
  }
  for(const name of ['voyage','hope','pursuit']){
    tracks[name]=await music(files.filter(file=>file.startsWith(name+'-')),media)
  }
  return {clips,tracks}
}
