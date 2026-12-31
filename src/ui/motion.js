// Chess.com-style snappy ease-out slide physics.
// Use the pre-move board for special moves, including en passant and castling.
function animateMove(prior, now, alternate = null) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (!alternate && Math.abs(prior - now) !== 1) return

  const reverse = prior > now
  const ply = Math.max(prior, now)
  const move = alternate || game.moves[ply - 1]
  const before = game.positions[ply - 1]
  if (!move || !before) return

  const cell = j => $('board').querySelector(`[data-square="${sq(j)}"]`)
  const duration = 180
  const dir = flipped ? -1 : 1

  function slide(i, j, promotion) {
    const from = reverse ? j : i
    const to = reverse ? i : j
    const node = cell(to).querySelector('.piece')
    if (!node || !node.animate) return

    const x = ((from % 8) - (to % 8)) * 100 * dir
    const y = ((from >> 3) - (to >> 3)) * 100 * dir
    const original = promotion ? node.innerHTML : null

    if (promotion && !reverse) {
      const template = document.createElement('div')
      template.innerHTML = piece(before.b[i])
      node.innerHTML = template.firstChild.innerHTML
    }

    node.classList.add('moving')
    const anim = node.animate(
      [{ transform: `translate(${x}%, ${y}%)` }, { transform: 'translate(0, 0)' }],
      { duration, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
    )
    anim.onfinish = () => {
      if (original) node.innerHTML = original
      node.classList.remove('moving')
    }
  }

  slide(move.i, move.j, move.p)

  const type = before.b[move.i].toLowerCase()
  if (type === 'k' && Math.abs(move.i - move.j) === 2) {
    slide(move.j > move.i ? move.i + 3 : move.i - 4, (move.i + move.j) / 2)
  }

  const captured = type === 'p' && move.j === before.ep ? move.j + 8 * before.t : move.j
  if (before.b[captured]) {
    if (reverse) {
      cell(captured).querySelector('.piece')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130 })
    } else {
      const ghost = document.createElement('div')
      ghost.className = 'ghost'
      ghost.innerHTML = piece(before.b[captured])
      cell(captured).append(ghost)
      ghost.animate(
        [{ opacity: 1 }, { opacity: 0, transform: 'scale(.82)' }],
        { duration: 110, easing: 'ease-out' }
      ).onfinish = () => ghost.remove()
    }
  }

  $('board').querySelector('.badge')?.animate(
    [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1)' }],
    { delay: 110, duration: 130, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' }
  )
}
