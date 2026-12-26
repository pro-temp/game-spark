// Directly opening an exported lobby must not require an HTTP server.
// Each card already points to its self-contained file for downloads.
if (location.protocol === 'file:') {
  for (const game of document.querySelectorAll('article.game')) {
    const offline = game.querySelector('a[download]').href
    for (const link of game.querySelectorAll('a.launch, a.demo')) link.href = offline + link.hash
  }
}

const cinema = document.querySelector('#cinema')
const film = cinema.querySelector('video')
const title = cinema.querySelector('#film-name')
const download = cinema.querySelector('#film-download')
for (const preview of document.querySelectorAll('.watch')) {
  preview.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !cinema.showModal) return
    event.preventDefault()
    const game = preview.closest('article').querySelector('h2').textContent
    title.textContent = game + ' · ' + preview.textContent
    download.href = preview.href
    const remote = document.createElement('source')
    remote.src = preview.href
    remote.onerror = () => { title.textContent = game + ' · 视频暂时无法播放' }
    // A local export is optional. A fresh clone can still play the release.
    if (location.protocol === 'file:' && preview.dataset.local) {
      const local = document.createElement('source')
      local.src = preview.dataset.local
      film.append(local)
    }
    film.append(remote)
    cinema.showModal()
    film.play().catch(error => {
      // The browser can require a tap on the native play control.
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
        title.textContent = game + ' · 视频加载失败，请稍后重试'
      }
    })
  })
}
cinema.addEventListener('close', () => {
  film.pause()
  film.replaceChildren()
  film.load()
})
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
}

const share = document.querySelector('#share')
const notice = document.querySelector('.notice')
const copy = document.querySelector('#copy')
const field = copy.querySelector('input')
let hideNotice
if (location.protocol === 'https:' || location.hostname === 'localhost') {
  share.hidden = false
  share.addEventListener('click', async () => {
    const link = new URL('./', location.href).href
    try {
      await navigator.clipboard.writeText(link)
      notice.textContent = '已复制游戏大厅链接'
      clearTimeout(hideNotice)
      hideNotice = setTimeout(() => { notice.textContent = '' }, 2200)
    } catch {
      // Clipboard permission may be disabled in an in-app browser.
      field.value = link
      copy.showModal()
      field.select()
    }
  })
}
