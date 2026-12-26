import { readFile } from 'node:fs/promises'
import { Mp3Encoder } from '@breezystack/lamejs'
import { FLACDecoder } from '@wasm-audio-decoders/flac'
import { maps } from './src/routes.js'

// As in Sky Salvo, encode the entire loop in one pass. A frame of music
// at either end keeps the wrap away from MP3 priming and final padding.
const rate = 48000, frame = 1152
const tracks = {
  home: ['home'], town: ['town-1', 'town-2'], harbor: ['harbor'],
  ridge: ['ridge'], rooftop: ['rooftop'], boss: ['boss'],
  ...Object.fromEntries(maps.filter(map => map.track).map(({ track }) => [track, [track]]))
}

async function encode(decoder, parts, media) {
  const sections = []
  for (const part of parts) {
    const input = await readFile('assets/music/' + part + '.flac')
    const { channelData, sampleRate, errors } = await decoder.decodeFile(input)
    if (errors.length || sampleRate !== rate || channelData.length !== 2) {
      throw new Error('Expected 48 kHz stereo FLAC for ' + part)
    }
    sections.push(channelData)
  }
  const size = sections.reduce((n, section) => n + section[0].length, 0)
  const [left, right] = [0, 1].map(side => {
    const samples = new Int16Array(size + 2 * frame)
    let i = frame
    for (const section of sections) {
      for (const value of section[side]) samples[i++] = Math.round(value * 32768)
    }
    samples.copyWithin(0, size, size + frame)
    samples.copyWithin(i, frame, 2 * frame)
    return samples
  })
  const encoder = new Mp3Encoder(2, rate, 160)
  const output = []
  for (let i = 0; i < left.length; i += frame) {
    output.push(encoder.encodeBuffer(left.subarray(i, i + frame), right.subarray(i, i + frame)))
  }
  output.push(encoder.flush())
  // Raw LAME frames have 576 samples of encoder and 529 of decoder delay.
  return { data: media.add('mp3', Buffer.concat(output.map(bytes => Buffer.from(bytes)))),
    start: (frame + 576 + 529) / rate, length: size / rate }
}

export async function soundtrack(media) {
  const decoder = new FLACDecoder()
  await decoder.ready
  const songs = {}
  try {
    for (const [name, parts] of Object.entries(tracks)) songs[name] = await encode(decoder, parts, media)
  } finally {
    decoder.free()
  }
  return songs
}
