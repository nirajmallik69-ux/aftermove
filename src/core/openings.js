/**
 * Build a position key (piece placement, turn, castling, legal en passant).
 * Ignores the halfmove counter so transpositions match across move orders.
 */
function openingKey(state) {
  const hasEpCapture = state.ep >= 0
    && legal(state).some(m => m.j === state.ep && state.b[m.i].toLowerCase() === 'p')
  const ep = hasEpCapture ? sq(state.ep) : '-'
  const board = state.b.map(p => p || '.').join('').replace(/\.+/g, g => g.length)
  return `${board}/${state.t}/${state.c}/${ep}`
}

function classifyOpening(parsed) {
  const matches = [null]
  let current = ''

  for (let i = 1; i < parsed.positions.length; i++) {
    const entry = openingPositions[openingKey(parsed.positions[i])]
    if (!entry || i > entry[0]) {
      matches.push(null)
      current = ''
      continue
    }
    const [, eco, name] = entry
    if (name) current = `${eco} · ${name}`
    matches.push(current || 'Known opening position')
  }

  return matches
}
