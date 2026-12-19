const drawings={
  archive:'<path d="M5 3h18l6 6v20H4V3Zm5 0v10h12V3m-12 26V18h13v11" stroke="currentColor" stroke-width="3" stroke-linejoin="round" fill="none"/>',
  download:'<path d="M16 3v17m-7-7 7 7 7-7M5 21v7h22v-7" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  upload:'<path d="M16 21V4M9 11l7-7 7 7M5 21v7h22v-7" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  map:'<path fill="#ffe395" stroke="#693c21" stroke-width="1.8" d="m2 7 9-4 10 4 9-4v22l-9 4-10-4-9 4Z"/><path fill="#e5a64b" d="M11 4v20l10 4V8Z"/><path fill="none" stroke="#8f4a22" stroke-width="2" stroke-dasharray="2 3" d="M6 22Q8 11 16 17T25 13"/><path stroke="#e93823" stroke-width="3" d="m21 9 6 6m0-6-6 6"/>',
  down:'<path d="m5 10 11 11L27 10Z"/>',
  pause:'<rect x="6" y="5" width="7.3" height="22" rx="2"/><rect x="19" y="5" width="7.3" height="22" rx="2"/>',
  fast:'<path d="m1 5 14 10V5l15 11-15 11V17L1 27Z"/>',
  play:'<path d="M8 4a2 2 0 0 1 3 0l17 11q1 1 0 2L11 28q-3 1-3-2Z"/>',
  heart:'<path stroke="#5e2032" stroke-width="2" fill="#ff3255" d="M16 29C13 27 2 20 2 11a7.8 7.8 0 0 1 14-5 7.8 7.8 0 0 1 14 5C30 20 19 27 16 29Z"/><path d="M5 12q0-7 7-6-4 1-5 6Z" fill="#ffcecf"/>',
  shield:'<path stroke="#1e4e8e" stroke-width="2" fill="#6aeeff" d="M16 2 3 7q-1 16 13 23Q30 23 29 7Z"/><path d="M16 6 7 10q0 11 9 15Z" fill="#277be4"/>',
  arc:'<g fill="none" stroke="currentColor" stroke-width="3.4"><path d="M3 24Q12-3 26 16"/><path d="m26 8 1 10-10-1"/></g><circle cx="4" cy="25" r="3"/>',
  reach:'<path d="m1 16 9-9v6h12V7l9 9-9 9v-6H10v6Z"/>',
  wind:'<g fill="none" stroke="currentColor" stroke-width="3"><path d="M3 10h11a4 4 0 1 0-4-4M2 16h22a5 5 0 1 0-5-5M6 22h12a4 4 0 1 1-4 4"/></g>',
  aim:'<g fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="16" cy="16" r="10"/><path d="M16 2v8m-14 6h8m6 6v8m6-14h8"/></g><circle cx="16" cy="16" r="3"/>',
  salvo:'<path d="M1 29 7 16l1 4L20 4l8 13-18 10 4-5Z" fill="#ffefd0" stroke="#8c370e" stroke-width="1.6"/><path fill="#ff6100" d="m5 25 11-15 5 8Z"/><circle cx="21" cy="11" r="9.1" fill="#293969" stroke="#501e2a" stroke-width="2"/><path d="M15 10q2-7 10-4-6 0-8 6Z" fill="#bed6f9"/><path d="M16 16q8 3 12-5-1 7-8 7Z" fill="#111b3b"/>',
  cross:'<path stroke="currentColor" stroke-width="5" d="m7 7 18 18M7 25 25 7"/>',
  redo:'<path d="M3 2v12h12L10 9a9 9 0 1 1-2 11H3a14 14 0 1 0 4-14Z"/>',
  arrow:'<path d="M3 13h14V5l12 11-12 11v-8H3Z"/>',
  star:'<path stroke="#8b4314" stroke-width="1.7" d="m16 2 4.4 8.7L30 12l-7.1 6.9 1.8 9.7L16 24l-8.7 4.6 1.8-9.7L2 12l9.6-1.3Z"/><path fill="#fff8be" d="m16 5 2 7-12 1 7-1Z"/>',
  lock:'<path fill="none" stroke="currentColor" stroke-width="4" d="M9 13V9a7 7 0 0 1 14 0v4"/><rect x="4" y="12" width="24" height="18" rx="4"/><path stroke="#435678" stroke-width="3" d="M16 19v4"/>',
  info:'<circle cx="16" cy="16" r="13" stroke="currentColor" stroke-width="3" fill="none"/><path stroke="currentColor" stroke-width="3.5" fill="none" d="M11 12q1-6 7-4t0 8q-2 1-2 3"/><circle cx="16" cy="24" r="1.8"/>',
  hand:'<path fill="#fff" stroke="#172747" stroke-width="1.75" d="M6 18Q2 13 6 12l5 4V5a2.5 2.5 0 0 1 5 0v7q3-3 5 0 3-1 4 2 4 0 3 5L24 29H12Z"/>',
  check:'<path fill="none" stroke="currentColor" stroke-width="5" d="m5 16 7 7L27 8"/>',
  compass:'<circle cx="16" cy="16" r="13" fill="#4388dc" stroke="#ffc150" stroke-width="3"/><path fill="#fff" d="m7 25 5-13 8 8Z"/><path fill="#ff5433" d="M25 7 12 12l8 8Z"/>',
  duo:'<circle cx="10" cy="10" r="6"/><circle cx="24" cy="12" r="5"/><path d="M1 27q0-10 9-10t9 10Zm20 0q0-5-3-7 12-5 13 7Z"/>'
}
export function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor" stroke-linejoin="round" stroke-linecap="round">'+drawings[name]+'</svg>'
}
export function drawIcons(scope) {
  for (const node of scope.querySelectorAll('[data-icon]')) node.innerHTML=icon(node.dataset.icon)
}
