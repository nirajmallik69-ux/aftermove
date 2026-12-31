const signs = {
  book: ['Book', 'book', 'book'],
  brilliant: ['Brilliant', 'brilliant', '!!'],
  only: ['Great', 'only', '!'],
  best: ['Best', 'best', '★'],
  excellent: ['Excellent', 'great', '👍'],
  good: ['Good', 'good', '✓'],
  inexact: ['Inaccuracy', 'inexact', '?!'],
  warn: ['Mistake', 'warn', '?'],
  miss: ['Miss', 'miss', '×'],
  bad: ['Blunder', 'bad', '??']
}

// Expected points (win probability) from centipawns, matching Chess.com's scale.
function winProb(cp) {
  if (cp > 15000) return 1
  if (cp < -15000) return 0
  return 1 / (1 + Math.exp(-0.00368208 * cp))
}

// Classify move `i` using Stockfish evaluations before (`i - 1`) and after (`i`).
function grade(i) {
  const a = results[i - 1]
  const b = results[i]

  // Do not hide a mating move, a missed forced win, or a newly allowed forced mate behind Book.
  const forced = a && b && ((a.cp > 15000 && b.cp > -15000) || (a.cp >= -15000 && b.cp > 15000))
  const terminal = i === game.moves.length && game.terminal
  if (game.book?.[i] && !forced && !terminal) return signs.book
  if (!a || !b) return ['', '', '']
  if (b.annotation) return b.annotation

  const m = game.moves[i - 1]
  const before = game.positions[i - 1]
  const after = game.positions[i]
  const epLoss = Math.max(0, winProb(a.cp) - winProb(-b.cp))
  const value = p => values[p.toLowerCase()] || 0
  const price = value(before.b[m.i]) - value(before.b[m.j])

  // Check if the move sacrifices material (on the destination square or by leaving a piece hanging)
  const destSac = price >= 180
    && legal(after).some(x => x.j === m.j && value(after.b[x.i]) <= price)
  const hangingSac = legal(after).some(
    x => after.b[x.j]
      && side(after.b[x.j]) === before.t
      && value(after.b[x.j]) >= 300
      && value(after.b[x.i]) < value(after.b[x.j])
  )
  const isBrilliant = (a.best === uci(m) || epLoss <= 0.02)
    && !m.p
    && (destSac || hangingSac)
    && a.cp >= -150
    && (a.cp < 900 || b.cp < -15000)

  let verdict
  if (isBrilliant) {
    verdict = signs.brilliant
  } else if (a.best === uci(m)) {
    const oppBefore = results[i - 2]?.cp
    const swing = oppBefore !== undefined ? a.cp + oppBefore : 0
    const isGreat = swing >= 150 && a.cp >= -150 && a.cp < 600
    verdict = isGreat ? signs.only : signs.best
  } else if (a.cp > 15000 && b.cp > -15000) {
    // Only flag Miss if a quick mate (<= 3 moves) was missed or the advantage dropped below +5.00.
    if (-b.cp < -200) verdict = signs.bad
    else if (a.cp >= 29997 || -b.cp < 500) verdict = signs.miss
    else verdict = epLoss > 0.20 ? signs.bad : epLoss > 0.10 ? signs.warn : epLoss > 0.05 ? signs.inexact : epLoss > 0.02 ? signs.good : signs.excellent
  } else if (a.cp >= -15000 && b.cp > 15000) {
    verdict = signs.bad
  } else if (epLoss > 0.20) {
    verdict = signs.bad
  } else if (epLoss > 0.10) {
    verdict = signs.warn
  } else if (epLoss > 0.05) {
    verdict = signs.inexact
  } else if (epLoss > 0.02) {
    verdict = signs.good
  } else {
    verdict = signs.excellent
  }

  return (b.annotation = verdict)
}

const flagged = i => ['bad', 'warn', 'inexact', 'miss'].includes(grade(i)[1])

function gameStats() {
  if (!game || results.length < game.positions.length) return null
  const buckets = { White: [], Black: [] }

  for (let i = 1; i <= game.moves.length; i++) {
    const a = results[i - 1]
    const b = results[i]
    if (!a || !b) continue
    const epLoss = Math.max(0, winProb(a.cp) - winProb(-b.cp))
    const acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-4.354 * epLoss) - 3.1669))
    buckets[i % 2 === 1 ? 'White' : 'Black'].push(acc)
  }

  const numElo = c => {
    const v = game.tags[`${c}Elo`] || game.ratings?.[c] || ''
    return /^\d+$/.test(String(v).trim()) ? Number(String(v).trim()) : null
  }
  const wElo = numElo('White')
  const bElo = numElo('Black')
  const base = wElo && bElo ? (wElo + bElo) / 2 : (wElo || bElo || 1500)

  const out = {}
  for (const color of ['White', 'Black']) {
    const list = buckets[color]
    let accuracy = 100
    if (list.length) {
      const arith = list.reduce((s, x) => s + x, 0) / list.length
      const harm = list.length / list.reduce((s, x) => s + 1 / Math.max(10, x), 0)
      accuracy = 0.5 * arith + 0.5 * harm
    }
    const isWhite = color === 'White'
    const resultBonus = game.result === '1-0'
      ? (isWhite ? 120 : -180)
      : game.result === '0-1'
        ? (isWhite ? -180 : 120)
        : 0
    const rating = Math.max(
      100,
      Math.min(3200, Math.round((base + (accuracy - 75) * 12 + resultBonus) / 50) * 50)
    )
    out[color] = { accuracy: accuracy.toFixed(1), rating }
  }
  return out
}

function symbolBadge([label, cls, mark]) {
  if (!mark) return ''
  const artwork = cls === 'book'
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5Q6 3 11 6V20Q6 17 2 19ZM22 5Q18 3 13 6V20Q18 17 22 19Z" fill="#fff"/></svg>'
    : cls === 'best'
      ? icon('star')
      : cls === 'great'
        ? '<svg viewBox="0 0 24 24"><path fill="white" d="M2 10H6V21H2ZM8 10L13 3Q16 2 16 5L15 9H21Q23 9 22 13L20 20Q20 21 17 21H8Z"/></svg>'
        : cls === 'good'
          ? '<svg viewBox="0 0 24 24"><path d="M4 13L10 19L21 5" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/></svg>'
          : mark

  return `<span class="badge ${cls}" title="${label}" aria-label="${label}">${artwork}</span>`
}

function badge(i, alt = false) {
  return symbolBadge(alt ? signs.best : grade(i))
}

$('legend').innerHTML = Object.values(signs)
  .map(v => `<div>${symbolBadge(v)}${v[0]}</div>`)
  .join('')
