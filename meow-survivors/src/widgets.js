import { ui, page, escapeHTML as esc } from './copy.js'
import { cats, catIds, originalCats, specialCats } from './cats.js'
import { maps, roomTile, sideTrip } from './routes.js'
import { expansions } from './expansions.js'
import art from 'virtual:art'

export const $ = id => document.getElementById(id)
export const pic = (key, cls = '', lazy = false) => `<img class="${cls}" data-img="${key}" draggable="false" alt=""${lazy ? ' loading="lazy"' : ''}>`
export const images = {}

export function portrait(id, form) {
  const cat = specialCats[id]
  if (cat) return form ? cat.awakenedSprite : cat.sprite
  return id
}

export const catFrame = (hero, form, frame) =>
  specialCats[hero] ? portrait(hero, form) : (form || hero) + frame

export function fill(root) {
  for (const el of root.querySelectorAll('img[data-img]')) {
    const source = art[portrait(el.dataset.img)]
    if (!source) throw new Error('Unknown sprite ' + el.dataset.img)
    el.src = source
  }
}

const catSprites = id => [id, id + 0, id + 1, id + 2, id + 3]
const decoded = async id => {
  const img = new Image()
  img.src = art[id]
  await img.decode()
  images[id] = img
}

export async function loadArt() {
  fill(document)
  document.querySelector('link[rel="icon"]').href = art.tabby
  const deferred = new Set(['cover', 'bazaar', ...catIds.flatMap(catSprites),
    ...maps.flatMap(map => [map.art, ...(map.tiles || [map.tile])]),
    ...expansions.flatMap(pack => [pack.cover, ...pack.scenic, ...pack.combatArt, ...pack.artKeys]),
    roomTile, sideTrip.art, sideTrip.tile])
  await Promise.all(Object.keys(art).filter(id => !deferred.has(id)).map(decoded))
}

// An entrance can be created after the first bell, or already be present
// in a checkpoint. Crossing either portal happens inside a simulation step.
let stageTiles = new Set()
export async function loadStage(g) {
  const next = new Set(g.map.tiles || [g.map.tile])
  // An out-of-pack cat can carry a signature arm into town. Include the
  // checkpoint's attacks and rolls, even if the workshop switch changed.
  const gear = new Set(g.loot.arms)
  for (const hero of g.friends) gear.add(cats[hero].weapon)
  for (const cat of [g, ...g.members]) {
    for (const w of cat.arms) gear.add(w.id)
    for (const b of cat.shots) gear.add(b.kind)
    for (const z of cat.zones) gear.add(z.source)
  }
  for (const pack of expansions) {
    const local = g.map.pack === pack.id
    if (local) for (const id of pack.artKeys) next.add(id)
    if (local || pack.gear.some(id => gear.has(id))) for (const id of pack.combatArt) next.add(id)
  }
  if (g.room || !g.story && g.challenge !== 'watch' && g.sites.some(s => s.kind === 'tower' || s.kind === 'passage')) {
    next.add(roomTile)
  }
  if (g.dive || g.sites.some(s => s.kind === 'gate' && !s.done)) next.add(sideTrip.tile)
  for (const id of stageTiles) if (!next.has(id)) delete images[id]
  stageTiles = next
  await Promise.all([...next].filter(id => !images[id]).map(decoded))
}

// Menus load their own visible thumbnails through fill(). Keep only one
// four-cat party's animation frames alive for the canvas.
let party = []
export async function loadParty(g) {
  const next = [g.hero, ...g.members.map(m => m.hero), ...g.friends]
  for (const id of party) {
    if (!next.includes(id)) for (const name of catSprites(id)) delete images[name]
  }
  party = next
  await Promise.all(next.map(async id => {
    if (images[id]) return
    const names = catSprites(id)
    if (specialCats[id]) {
      // Only the aliases belong to this party. The enemy sprites stay in the shared cache.
      const image = images[portrait(id)]
      for (const name of names) images[name] = image
      return
    }
    if (!originalCats[id]) names.pop()
    await Promise.all(names.map(decoded))
    if (!originalCats[id]) images[id + 3] = images[id]
  }))
}

export const clock = time => ui.clock({
  min: String(Math.floor(time / 60)).padStart(2, '0'), sec: String(Math.floor(time) % 60).padStart(2, '0')
})
export const quantity = (n, max) => ui.count({ n, max })
export const money = n => `<span class="money">${pic('coin')}${esc(n)}</span>`
export const note = text => text ? `<p class="explain">${esc(text)}</p>` : ''
export const stamp = (id, n = '', cls = '') => `<span class="stamp ${cls}">${pic(id)}${n === '' ? '' : `<b>${esc(n)}</b>`}</span>`
export const tag = (text, cls = '') => `<span class="tag ${cls}">${esc(text)}</span>`
export const key = (k, v) => `<div class="stat"><small>${esc(k)}</small><b>${esc(v)}</b></div>`
export const action = (id, text, cls = '', attrs = '') =>
  `<button type="button" class="${cls}" data-act="${id}" ${attrs}>${text}</button>`
export const tip = (text, focusable = true) =>
  `data-tip="${esc(text)}" title=""` + (focusable ? ` tabindex="0" role="img" aria-label="${esc(text)}"` : '')

const HOLD_MS = 320
const MOVE_SLOP = 10
const AUTO_HIDE_MS = 2200
let hintTarget = null, hintHold = 0, hintAuto = 0, hintSuppress = 0, suppressClick = false, hintPress = null, lastTouch = 0

const tipOf = node => node instanceof Element ? node.closest('[data-tip]') : null
const hoverPointer = e => e.pointerType === 'mouse' || (e.pointerType === 'pen' && e.buttons === 0)

function clearHintDisplay() {
  clearTimeout(hintAuto)
  hintAuto = 0
  if (hintTarget) {
    hintTarget.classList.remove('tip-active')
    hintTarget.removeAttribute('aria-describedby')
    hintTarget = null
  }
  const box = $('hint')
  if (box) box.hidden = true
}

export function hideHint() {
  clearTimeout(hintHold)
  hintHold = 0
  hintPress = null
  clearHintDisplay()
}

function showHint(el, touch) {
  const box = $('hint')
  const text = el.dataset.tip
  if (!box || !text || !el.isConnected) return hideHint()
  const rect = el.getBoundingClientRect()
  if (!rect.width && !rect.height) return hideHint()
  if (hintTarget && hintTarget !== el) clearHintDisplay()
  else clearTimeout(hintAuto)
  hintTarget = el
  el.classList.add('tip-active')
  el.setAttribute('aria-describedby', 'hint')
  box.textContent = text
  box.classList.remove('below')
  box.hidden = false
  const pad = 8, gap = touch ? 14 : 9
  const w = box.offsetWidth, h = box.offsetHeight
  const cx = rect.left + rect.width / 2
  const left = Math.max(pad, Math.min(innerWidth - w - pad, cx - w / 2))
  const above = rect.top - h - gap
  const below = above < pad && innerHeight - rect.bottom > rect.top
  const top = below ? Math.min(innerHeight - h - pad, rect.bottom + gap) : Math.max(pad, above)
  const inset = Math.min(w / 2, 10)
  const arrow = Math.max(inset, Math.min(w - inset, cx - left))
  box.classList.toggle('below', below)
  box.style.left = Math.round(left) + 'px'
  box.style.top = Math.round(top) + 'px'
  box.style.setProperty('--arrow', Math.round(arrow) + 'px')
}

export function initHints() {
  document.addEventListener('pointerover', e => {
    if (!hoverPointer(e)) return
    const el = tipOf(e.target)
    if (el && el !== hintTarget) showHint(el, false)
  })
  document.addEventListener('pointerout', e => {
    if (!hoverPointer(e) || !hintTarget) return
    if (tipOf(e.target) !== hintTarget) return
    const next = tipOf(e.relatedTarget)
    if (next === hintTarget) return
    if (next) showHint(next, false)
    else clearHintDisplay()
  })
  document.addEventListener('focusin', e => {
    const el = tipOf(e.target)
    if (el && el.matches(':focus-visible')) showHint(el, false)
  })
  document.addEventListener('focusout', e => {
    if (hintTarget && tipOf(e.target) === hintTarget) clearHintDisplay()
  })
  document.addEventListener('pointerdown', e => {
    suppressClick = false
    clearTimeout(hintSuppress)
    if (e.pointerType === 'mouse') return
    lastTouch = performance.now()
    if (!e.isPrimary) return hideHint()
    const el = tipOf(e.target)
    if (!el) {
      if (hintTarget) hideHint()
      return
    }
    const already = hintTarget === el
    if (hintTarget && !already) clearHintDisplay()
    clearTimeout(hintHold)
    clearTimeout(hintAuto)
    hintPress = { id: e.pointerId, el, x: e.clientX, y: e.clientY, held: false, already }
    hintHold = setTimeout(() => {
      if (!hintPress || hintPress.id !== e.pointerId || !hintPress.el.isConnected) return
      hintPress.held = true
      showHint(hintPress.el, true)
    }, HOLD_MS)
  }, { passive: true })
  document.addEventListener('pointermove', e => {
    if (!hintPress || e.pointerId !== hintPress.id) return
    if (!hintPress.held) {
      if (Math.hypot(e.clientX - hintPress.x, e.clientY - hintPress.y) > MOVE_SLOP) {
        clearTimeout(hintHold)
        hintHold = 0
        hintPress = null
      }
      return
    }
    const over = tipOf(document.elementFromPoint(e.clientX, e.clientY))
    if (over && over !== hintTarget) {
      hintPress.el = over
      showHint(over, true)
    }
  }, { passive: true })
  document.addEventListener('pointerup', e => {
    if (!hintPress || e.pointerId !== hintPress.id) return
    lastTouch = performance.now()
    const state = hintPress
    clearTimeout(hintHold)
    hintHold = 0
    hintPress = null
    if (state.held) {
      suppressClick = true
      clearTimeout(hintSuppress)
      hintSuppress = setTimeout(() => { suppressClick = false }, 400)
      hintAuto = setTimeout(clearHintDisplay, AUTO_HIDE_MS)
      return
    }
    if (!state.el.closest('button, a')) {
      if (state.already && hintTarget === state.el) clearHintDisplay()
      else {
        showHint(state.el, true)
        hintAuto = setTimeout(clearHintDisplay, AUTO_HIDE_MS)
      }
    }
  })
  document.addEventListener('pointercancel', e => {
    if (hintPress && e.pointerId === hintPress.id) hideHint()
  })
  document.addEventListener('click', e => {
    if (!suppressClick) return
    suppressClick = false
    clearTimeout(hintSuppress)
    e.preventDefault()
    e.stopPropagation()
  }, true)
  document.addEventListener('contextmenu', e => {
    if (hintPress || (tipOf(e.target) && performance.now() - lastTouch < 1000)) e.preventDefault()
  })
  document.addEventListener('scroll', hideHint, true)
  window.addEventListener('resize', hideHint)
  window.addEventListener('blur', hideHint)
  document.addEventListener('visibilitychange', () => { if (document.hidden) hideHint() })
}

const paths = {
  back: '<path d="m11 5-7 7 7 7M4 12h16"/>',
  next: '<path d="m6 5 7 7-7 7m9-14 7 7-7 7"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  check: '<path d="M4 13l5 5L20 6"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  lock: '<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/>',
  sound: '<path d="M4 9h3l5-5v16l-5-5H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>',
  mute: '<path d="M4 9h3l5-5v16l-5-5H4z" fill="currentColor"/><path d="m16 10 5 5m-5 0 5-5"/>',
  gear: '<path d="m9 3 .7-1h4.6l.9 2.8 1.9 1 2.8-.5 2.2 3.9-1.9 2.1v2.1l1.8 2-2.2 3.7-2.9-.5-1.8 1-.9 2.4h-4.5l-1-2.5-1.9-1-2.8.5-2.2-4 2-2v-2.2L2 9l2.2-3.8 2.9.6 1.7-1z"/><circle cx="12" cy="12" r="3.7"/>',
  help: '<path d="M7.5 7a4.6 4.6 0 1 1 7.2 4c-2.2 1.4-2.7 1.4-2.7 3.8m0 4.2v.4" stroke-width="3.5"/>',
  play: '<path d="M6 4v16l14-8Z" fill="currentColor"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
  roll: '<path d="M20 10a8.5 8.5 0 1 0-1 6M15 10h6V4"/>',
  paw: '<g stroke="none" fill="currentColor"><path d="M5 15c2-1.6 3.6-6 7-6s5.2 4.4 7 6c3 2.9 1.7 7.7-2.6 6.5C12 20 12 20 7.6 21.5 3.1 22.8 2 17.6 5 15Z"/><ellipse cx="8.2" cy="4.8" rx="2.6" ry="3.8" transform="rotate(-13 8 5)"/><ellipse cx="15.6" cy="4.8" rx="2.6" ry="3.8" transform="rotate(13 16 5)"/><ellipse cx="3.1" cy="10.3" rx="2.4" ry="3.4" transform="rotate(-25 3 10)"/><ellipse cx="20.8" cy="10.3" rx="2.4" ry="3.4" transform="rotate(25 21 10)"/></g>'
}
export const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true" class="icon">${paths[name]}</svg>`
export const round = (id, label, name) =>
  action(id, icon(name), 'round', `aria-label="${esc(label)}" title="${esc(label)}"`)

export function heading(title, back = 'back', right = '') {
  return `<header class="head">${round(back, ui.back, 'back')}<h2>${esc(title)}</h2>${right}</header>`
}
export const label = text => `<div class="eyebrow">${esc(text)}</div>`
export const primary = (id, text, attrs = '') => action(id, `${esc(text)}${icon('next')}`, 'gold', attrs)
export const bookTabs = (ids, titles, current) =>
  `<div class="tabs">${ids.map((id, i) => action('tab', esc(titles[i]), current === id ? 'active' : '', `data-id="${id}"`)).join('')}</div>`

export function titleMark() {
  // Letter outlines and gradients follow the localized title. Keep the art text-free.
  const glyphs = [...page.title]
  const rows = [glyphs.slice(0, 2), glyphs.slice(2)]
  const letters = (row, line) => row.map((ch, i) => {
    const x = 300 + (i - (row.length - 1) * .5) * (line ? 157 : 186)
    const y = line ? 318 + (i === 1 ? 4 : 0) : 172
    const a = line ? (i - 1) * 3 : i ? 4 : -5
    return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${line ? 136 : 162}" transform="rotate(${a} ${x} ${y - 70})">${esc(ch)}</text>`
  }).join('')
  const twinkle = 'M0-23Q3-3 17 0Q3 3 0 23Q-3 3-17 0Q-3-3 0-23Z'
  return `<svg viewBox="0 0 600 440" aria-hidden="true">
    <defs>
      <linearGradient id="honey" x2="0" y2="1"><stop stop-color="#fffbc1"/><stop offset=".47" stop-color="#ffdb56"/><stop offset="1" stop-color="#ff9a20"/></linearGradient>
      <linearGradient id="snow" x2="0" y2="1"><stop stop-color="white"/><stop offset=".68" stop-color="#fff8dc"/><stop offset="1" stop-color="#ffdca8"/></linearGradient>
      <g id="line0">${letters(rows[0], 0)}</g>
      <g id="line1">${letters(rows[1], 1)}</g>
      <g id="all"><use href="#line0"/><use href="#line1"/></g>
      <g id="ear"><path d="M115 85Q112-19 138-2Q177 19 205 58L178 102Z" fill="#ffbf46" stroke="#411e32" stroke-width="13"/><path d="M133 61Q128 11 141 20L176 53Z" fill="#ff7b71"/></g>
    </defs>
    <g stroke-linejoin="round" transform="rotate(-5 300 221)">
      <use href="#ear"/><use href="#ear" transform="translate(600 0) scale(-1 1)"/>
      <g fill="none" stroke-linecap="round">
        <path d="M490 308Q587 302 555 194" stroke="#401c31" stroke-width="55"/>
        <path d="M490 308Q587 302 555 194" stroke="#ffb03a" stroke-width="35"/>
        <path d="M559 206l-6-16" stroke="#fff3c7" stroke-width="31"/>
        <path d="M555 235l20-7m-24 36 22-5" stroke="#ed7820" stroke-width="9"/>
      </g>
      <g class="game-name" stroke="#391c33" stroke-width="32" fill="#391c33">
        <use href="#all" y="14"/><use href="#all"/>
        <use href="#line0" y="7" fill="#bf4819" stroke="#bf4819" stroke-width="11"/>
        <use href="#line0" fill="url(#honey)" stroke="url(#honey)" stroke-width="3"/>
        <use href="#line1" y="8" fill="#dd7427" stroke="#dd7427" stroke-width="13"/>
        <use href="#line1" fill="url(#snow)" stroke="url(#snow)" stroke-width="2"/>
      </g>
      <g fill="#ffe14c" stroke="#492138" stroke-width="5">
        <path d="${twinkle}" transform="translate(74 111) scale(1.45)"/>
        <path d="${twinkle}" transform="translate(105 157) scale(.76)"/>
        <path d="${twinkle}" transform="translate(529 102) scale(1.25)"/>
      </g>
      <path d="M88 347Q300 331 514 347L500 383 512 407Q297 392 90 407L101 377Z" fill="#ee5141" stroke="#3c1d30" stroke-width="11"/>
      <path d="M104 352Q305 338 499 352" fill="none" stroke="#ff9c5a" stroke-width="5"/>
      <text x="300" y="386" text-anchor="middle" fill="#fff9da" font-size="31" font-weight="1000" letter-spacing="3.6" stroke="#fff9da" stroke-width="1">${esc(page.subtitle)}</text>
    </g></svg>`
}
