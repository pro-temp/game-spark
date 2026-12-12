import { checkHistory, imagesChanged, inspectIndex } from './asset-policy.mjs'

const usage = [
  'node tools/assets.mjs check [--history]',
  'node tools/assets.mjs staged',
  'node tools/assets.mjs import <原图.png> <游戏/assets/文件.webp> [--replace]',
].join('\n')

async function main([command, ...args]) {
  if (command === '--help') return console.log(usage)
  if (command === 'import' && (args.length === 2 || (args.length === 3 && args[2] === '--replace'))) {
    const { importArtwork } = await import('./artwork.mjs')
    return importArtwork(args[0], args[1], args[2] === '--replace')
  }
  const history = command === 'check' && args.length === 1 && args[0] === '--history'
  if (!history && (args.length || !['staged', 'check'].includes(command))) throw new Error(usage)
  const { files, errors } = inspectIndex()
  if (history) errors.push(...checkHistory())
  if (errors.length) throw new Error(errors.join('\n'))
  console.log('素材预算与文件查重通过，共 %d 个暂存和已跟踪文件。', files.size)
  if (command === 'check' || imagesChanged()) {
    const { verifyImages } = await import('./artwork.mjs')
    await verifyImages(files)
  }
}

try {
  await main(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
