function pause() {
  clearInterval(autoplay)
  autoplay = null
  $('play').innerHTML = icon('play')
  $('play').title = 'Play'
}

function go(k, quiet = false, auto = false) {
  if (!auto) pause()
  const prior = index
  index = Math.max(0, Math.min(game.moves.length, k))
  preview = false
  draw(true)

  if (index !== prior && !quiet) {
    animateMove(prior, index)
    playStep(prior, index)
  }
  if (index === game.moves.length) pause()
}

$('play').onclick = () => {
  if (autoplay) return pause()
  if (index === game.moves.length) go(0, true)
  $('play').innerHTML = icon('pause')
  $('play').title = 'Pause'
  autoplay = setInterval(() => go(index + 1, false, true), 800)
}

$('advance').onclick = () => go(preview ? index : index === game.moves.length ? 0 : index + 1)

$('scores').onclick = $('moves').onclick = e => {
  const btn = e.target.closest('button')
  if (btn) {
    $('report').close()
    go(+btn.dataset.i)
  }
}

$('graph').onclick = e => {
  const rect = $('graph').getBoundingClientRect()
  const ply = Math.round(((e.clientX - rect.left) / $('graph').clientWidth) * game.moves.length)
  go(ply)
}

$('idea').onclick = () => {
  pause()
  const before = game.positions[index - 1]
  const m = game.moves[index - 1]
  const alt = before && results[index - 1]?.best
    ? legal(before).find(x => uci(x) === results[index - 1].best)
    : null
  if (!alt) return
  if (m && uci(alt) === uci(m)) {
    notice(`${san(before, alt, legal(before))} was already the best move`)
    return
  }
  preview = !preview
  draw()
  if (preview) animateMove(index - 1, index, alt)
  playCue('navigate')
}

$('flip').onclick = () => {
  flipped = !flipped
  draw()
}

$('jump').onclick = () => {
  const n = game.moves.length
  for (let j = 0; j < n; j++) {
    const k = ((index + j) % n) + 1
    if (flagged(k)) return go(k)
  }
  notice('No errors flagged yet')
}

$('first').onclick = () => go(0)
$('prev').onclick = () => go(index - 1)
$('next').onclick = () => go(index + 1)
$('last').onclick = () => go(game.moves.length)

document.onkeydown = e => {
  const inReview = !document.body.classList.contains('landing')
  const modalOpen = document.querySelector('dialog[open]')
  if (inReview && !modalOpen && e.target.tagName !== 'SELECT' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    go(index + (e.key === 'ArrowLeft' ? -1 : 1))
  }
}

document.onclick = e => {
  const btn = e.target.closest('button')
  if (!btn) return
  if (btn.hasAttribute('data-close') || btn.dataset.do) btn.closest('dialog')?.close()
  if (btn.dataset.do) $(btn.dataset.do).click()
  if (document.querySelector('dialog[open]')) pause()
}

$('settings').onclick = () => $('prefs').showModal()

$('stats').onclick = () => {
  $('report').showModal()
  if (results.length === game.positions.length) playResult()
}

$('share').onclick = () => {
  $('output').value = rawGame
  $('export').showModal()
}

$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(rawGame)
    set('copy', 'Copied')
    setTimeout(() => set('copy', 'Copy PGN'), 1800)
  } catch {
    $('output').select()
    set('copy', 'Use Ctrl+C')
  }
}

$('download').onclick = () => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([rawGame], { type: 'application/x-chess-pgn' }))
  a.download = 'Aftermove.pgn'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

function favorite() {
  const saved = rawGame === remember('savedGame')
  $('favorite').innerHTML = icon('heart', saved)
  $('favorite').style.color = saved ? '#ed7775' : ''
  $('favorite').title = saved ? 'Remove saved game' : 'Save game on this device'
  $('saved').hidden = !remember('savedGame')
}

$('favorite').onclick = () => {
  const prev = remember('savedGame')
  if (prev && prev !== rawGame && !confirm('Replace your saved game on this device?')) return
  remember('savedGame', prev === rawGame ? null : rawGame)
  favorite()
  notice(
    prev === rawGame
      ? 'Saved game removed'
      : remember('savedGame') === rawGame
        ? 'Saved on this device'
        : 'Storage unavailable'
  )
}

$('saved').onclick = () => loadGame(remember('savedGame'))
