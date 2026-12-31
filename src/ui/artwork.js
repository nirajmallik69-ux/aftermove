const shapes = {
  p: 'M24 84Q24 73 34 68Q44 63 44 53L38 51L36 46L42 44A14 14 0 1 1 58 44L64 46L62 51L56 53Q56 63 66 68Q76 73 76 84Z',
  r: 'M22 89Q22 74 30 73L35 71L32 42L26 39L23 20L34 18L35 28L44 28L44 17H56V28H65L66 18L77 20L74 39L68 42L65 71L70 73Q78 74 78 89Z M32 42Q50 38 68 42 M30 73Q50 69 70 73',
  n: 'M22 89L23 78Q24 74 31 73Q32 66 46 58Q56 52 54 42L42 48L33 59L22 59L14 53L26 38L33 24L43 20L47 10L58 18Q90 26 77 65L74 73Q80 75 80 89Z M31 73Q56 71 74 73',
  b: 'M21 89Q21 73 32 72L37 70L40 56Q19 41 44 22A7 7 0 1 1 56 22Q81 41 60 56L63 70L68 72Q79 73 79 89Z M40 56Q50 58 60 56M32 72Q50 69 68 72',
  q: 'M21 89Q21 75 31 73L14 45A7 7 0 1 1 23 40L38 54L32 27A8 8 0 1 1 41 25L50 51L59 25A8 8 0 1 1 68 27L62 54L77 40A7 7 0 1 1 86 45L69 73Q79 75 79 89Z M31 73Q50 69 69 73',
  k: 'M22 89Q22 75 32 73L16 54Q5 35 25 33Q37 32 46 40L45 26H36V16H45V9H55V16H64V26H55L54 40Q63 32 75 33Q95 35 84 54L68 73Q78 75 78 89Z M32 73Q50 69 68 73 M42 47Q29 40 29 48Q29 53 42 62Z M58 47Q71 40 71 48Q71 53 58 62Z'
}

const shadows = {
  p: 'M54 20Q69 36 51 43Q70 39 60 25ZM51 54Q51 78 68 77Q57 70 54 54Z',
  k: 'M63 36Q93 34 60 70L67 71L83 52Q94 30 63 36Z',
  q: 'M79 44L60 70L67 71L84 45Z',
  b: 'M56 25Q67 44 52 55Q80 50 56 25Z',
  n: 'M60 22Q81 45 52 70L72 71Q89 33 60 22Z',
  r: 'M56 42L57 69L63 69L66 42Z'
}

function piece(p, mono = false) {
  if (!p) return ''
  const white = side(p) > 0
  const v = p.toLowerCase()
  const edge = mono ? 'none' : white ? '#454442' : '#242321'
  const body = mono ? 'currentColor' : white ? '#fbfbfb' : '#555452'
  const shade = mono
    ? ''
    : `<path fill="${white ? '#dedede' : '#3b3a39'}" d="${shadows[v]}"/>`
  const detail = v === 'n'
    ? `<path d="M36 33Q38 27 44 28Q44 33 36 33" fill="${mono ? '#292826' : '#242321'}"/>`
    : v === 'b'
      ? `<path d="M59 26L49 44" stroke="${mono ? '#292826' : '#333'}" stroke-width="3.2" stroke-linecap="round"/>`
      : ''

  return `<svg aria-hidden="true" class="piece" viewBox="0 0 100 100"><path d="${shapes[v]}" fill="${body}" fill-rule="evenodd" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/>${shade}${detail}</svg>`
}

const icons = {
  back: 'M19 12H5M12 5L5 12L12 19',
  forward: 'M5 12H19M12 5L19 12L12 19',
  first: 'M5 4V20M18 5L11 12L18 19',
  last: 'M19 4V20M6 5L13 12L6 19',
  prev: 'M15 5L8 12L15 19',
  next: 'M9 5L16 12L9 19',
  play: 'M6 4V20L19 12Z',
  pause: 'M8 5V19M16 5V19',
  heart: 'M12 21L3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z',
  sound: 'M2 9H6L11 5V19L6 15H2ZM15 9Q18 12 15 15M18 5Q25 12 18 19',
  mute: 'M2 9H6L11 5V19L6 15H2ZM16 9L22 15M16 15L22 9',
  search: 'M17 17L22 22M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5',
  star: 'M12 2L15 9L23 9L17 14L19 22L12 17.5L5 22L7 14L1 9L9 9Z',
  share: 'M6 12L18 5M6 12L18 19M6 12h.1M18 5h.1M18 19h.1',
  gear: 'M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5M18.5 12A6.5 6.5 0 1 1 5.5 12A6.5 6.5 0 1 1 18.5 12',
  flip: 'M4 10Q6 2 17 6L20 8M20 3V8H15M20 14Q18 22 7 18L4 16M4 21V16H9',
  help: 'M9 8Q12 3 15 8Q16 11 12 12V14M12 18V18.1M22 12A10 10 0 1 0 2 12A10 10 0 1 0 22 12',
  folder: 'M2 19V5H9L12 8H22L20 19ZM2 19L6 11H22',
  board: 'M3 3H21V21H3ZM4 4H12V12H4ZM12 12H20V20H12Z',
  chart: 'M4 20V13M12 20V5M20 20V10',
  lamp: 'M9 17Q9 15 7 13A7 7 0 1 1 17 13Q15 15 15 17ZM10 21H14',
  diamond: 'M2 9L6 4H18L22 9L12 21ZM2 9H22M8 9L12 21L16 9L12 4Z',
  chip: 'M5 5H19V19H5ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22'
}
icons.zoom = `${icons.search}M7 10.5H14M10.5 7V14`

function icon(k, fill = false) {
  if (k === 'pawn') {
    return '<svg viewBox="0 0 32 40"><path fill="#699941" d="M1 37Q0 31 6 29L11 17Q4 13 12 12A7 7 0 1 1 20 12Q28 13 21 17L26 29Q32 31 31 37Q16 40 1 37"/><path fill="#98c95b" d="M3 34L10 29L14 17H17L16 29L27 33Z"/><circle cx="14" cy="5" r="3" fill="#c2e389"/></svg>'
  }

  const width = /first|last|prev|next|gear|pause|chart/.test(k)
    ? 3.6
    : /back|forward/.test(k)
      ? 3
      : 2.25
  const filled = fill || ['play', 'star', 'board', 'folder', 'lamp'].includes(k)
    ? 'currentColor'
    : 'none'
  const dots = k === 'share'
    ? '<g fill="currentColor"><circle cx="5" cy="12" r="4"/><circle cx="18" cy="5" r="4"/><circle cx="18" cy="19" r="4"/></g>'
    : ''

  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${filled}" fill-rule="evenodd" d="${icons[k]}" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>`
}

function portrait(kind) {
  const coach = kind === 'coach'
  const coat = coach ? '#3d4c52' : kind === 'white' ? '#a62332' : '#405d7a'
  const hair = coach ? '#69472d' : kind === 'white' ? '#271b18' : '#bed2dd'
  const detail = kind === 'black'
    ? '<path fill="#2d4354" d="M28 24L82 19V33L30 40Z"/>'
    : '<path fill="#fff" d="M50 66Q60 62 70 66Q60 72 50 66"/><path stroke="#b4b2aa" stroke-width="2" fill="#ffffff20" d="M36 42H56L55 52H38ZM64 42H84L82 52H65ZM56 44H64"/>'

  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <path fill="${coat}" d="M0 120Q2 100 18 96L43 88H77L102 96Q118 100 120 120"/>
    <path fill="#243238" d="M40 88L54 107H67L80 88Z"/>
    <path fill="#f7f4e9" d="M41 84L34 91L46 103L51 95L60 104L70 95L75 103L86 91L79 84Z"/>
    <path fill="#bc845f" d="M47 75V94L60 103L73 94V75Z"/>
    <path fill="#d29d78" d="M33 43Q23 39 31 59L36 60Q38 81 60 86Q82 81 84 60L89 56Q96 39 86 43L85 23Q59 4 33 23Z"/>
    <path fill="#edba91" d="M36 30Q36 18 60 18L81 26V52Q80 72 60 79Q37 74 36 52Z"/>
    <path fill="${hair}" d="M32 50L30 24L27 22Q39 1 65 5Q96 6 88 48L84 51L80 32L72 20Q56 28 38 25L35 50Z"/>
    <path fill="#fff" opacity=".15" d="M30 21Q47 3 73 10Q64 22 30 21"/>
    <path fill="${kind === 'black' ? '#233545' : hair}" d="M34 47L43 61Q60 55 77 61L85 46L82 72L68 86H52L38 73Z"/>
    <path stroke="#50321f" stroke-width="3" d="M39 39L54 40M66 40L81 39"/>
    <path fill="#fff" d="M38 46Q45 41 54 46Q50 53 38 46M66 46Q74 41 82 46Q75 53 66 46"/>
    <circle cx="47" cy="46" r="2.6" fill="#382d24"/>
    <circle cx="73" cy="46" r="2.6" fill="#382d24"/>
    <path fill="#ba805b" d="M59 44L55 56L63 55Z"/>
    ${detail}
  </svg>`
}

const iconTones = {
  folder: '#edb270',
  board: '#fc7344',
  chart: '#50afe6',
  lamp: '#e5b34b',
  flip: '#83bf64',
  gear: '#999',
  help: '#a399c5',
  diamond: '#43c7ec',
  chip: '#86b749'
}

document.querySelectorAll('[data-icon]').forEach(el => {
  const k = el.dataset.icon
  el.style.setProperty('--t', iconTones[k] || '#999')
  el.insertAdjacentHTML('afterbegin', icon(k))
  if (el.title) el.setAttribute('aria-label', el.title)
})

$('coach').innerHTML = portrait('coach')
document.querySelector('aside h1').insertAdjacentHTML(
  'afterbegin',
  `<svg viewBox="0 0 30 30"><path d="M20 20L28 28" stroke="#999" stroke-width="4"/><circle cx="13" cy="13" r="11" fill="#83b54c" stroke="#ddd" stroke-width="3"/><path fill="white" transform="translate(5 5) scale(.67)" d="${icons.star}"/></svg>`
)
