// Board indices run from a8 (0) to h1 (63). Scores are in centipawns.
const files = 'abcdefgh'
const sq = i => files[i % 8] + (8 - (i >> 3))
const side = p => (!p ? 0 : p === p.toUpperCase() ? 1 : -1)

const initial = {
  b: [...'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'].map(p => (p === '.' ? '' : p)),
  t: 1,
  c: 'KQkq',
  ep: -1
}

const bishop = [[-1, -1], [-1, 1], [1, -1], [1, 1]]
const rook = [[0, 1], [0, -1], [1, 0], [-1, 0]]
const queen = rook.concat(bishop)
const knight = queen.slice(4).flatMap(([x, y]) => [[2 * x, y], [x, 2 * y]])

function step(i, x, y) {
  const j = i + x + y * 8
  return (i % 8) + x < 0 || (i % 8) + x > 7 || j < 0 || j > 63 ? -1 : j
}

function attacked(b, i, t) {
  for (const [x, y] of knight) {
    if (b[step(i, x, y)] === (t === 1 ? 'N' : 'n')) return true
  }
  for (const [x, y] of queen) {
    for (let j = step(i, x, y), d = 1; j >= 0; j = step(j, x, y), d++) {
      if (!b[j]) continue
      if (side(b[j]) === t) {
        const p = b[j].toLowerCase()
        if (p === 'q' || p === (x * y ? 'b' : 'r') || (d === 1 && (p === 'k' || (p === 'p' && x && y === t)))) {
          return true
        }
      }
      break
    }
  }
  return false
}

const check = s => attacked(s.b, s.b.indexOf(s.t === 1 ? 'K' : 'k'), -s.t)

function play(s, m) {
  const { i, j, p } = m
  const { t } = s
  let { c } = s
  const b = s.b.slice()
  const v = b[i].toLowerCase()

  if (v === 'p' && j === s.ep) b[j + t * 8] = ''
  if (v === 'k') {
    c = c.replace(t === 1 ? /[KQ]/g : /[kq]/g, '')
    if (Math.abs(i - j) === 2) {
      const r = j > i ? i + 3 : i - 4
      b[(i + j) / 2] = b[r]
      b[r] = ''
    }
  }

  for (const k of [i, j]) {
    if (k === 0 || k === 7 || k === 56 || k === 63) {
      c = c.replace({ 0: 'q', 7: 'k', 56: 'Q', 63: 'K' }[k], '')
    }
  }

  b[j] = p ? (t === 1 ? p : p.toLowerCase()) : b[i]
  b[i] = ''
  return { b, t: -t, c, ep: v === 'p' && Math.abs(i - j) === 16 ? (i + j) / 2 : -1 }
}

function legal(s) {
  const { b, t, c, ep } = s
  const out = []

  for (let i = 0; i < 64; i++) {
    if (side(b[i]) !== t) continue
    const v = b[i].toLowerCase()

    const add = (j, p = '') => {
      const m = { i, j, p }
      const n = play(s, m)
      if (!attacked(n.b, n.b.indexOf(t === 1 ? 'K' : 'k'), -t)) out.push(m)
    }

    if (v === 'p') {
      for (const x of [-1, 0, 1]) {
        const j = step(i, x, -t)
        if (j < 0 || (x ? side(b[j]) !== -t && j !== ep : !!b[j])) continue
        if (j < 8 || j >= 56) {
          for (const p of 'QRBN') add(j, p)
        } else {
          add(j)
        }
        if (!x && (i >> 3) === (t === 1 ? 6 : 1) && !b[j - 8 * t]) add(j - 8 * t)
      }
      continue
    }

    for (const [x, y] of { n: knight, b: bishop, r: rook, k: queen, q: queen }[v]) {
      for (let j = step(i, x, y); j >= 0 && side(b[j]) !== t; j = step(j, x, y)) {
        add(j)
        if (b[j] || v === 'n' || v === 'k') break
      }
    }

    if (v === 'k' && !check(s)) {
      for (const d of [-1, 1]) {
        const key = d === 1 ? 'K' : 'Q'
        if (
          c.includes(t === 1 ? key : key.toLowerCase())
          && !b[i + d]
          && !b[i + 2 * d]
          && (d === 1 || !b[i - 3])
          && !attacked(b, i + d, -t)
        ) {
          add(i + 2 * d)
        }
      }
    }
  }

  return out
}

const uci = m => sq(m.i) + sq(m.j) + m.p.toLowerCase()

function san(s, m, list) {
  const { i, j, p } = m
  const v = s.b[i].toUpperCase()
  const cap = s.b[j] || (v === 'P' && s.ep === j)
  if (v === 'K' && Math.abs(i - j) === 2) return j > i ? 'O-O' : 'O-O-O'

  const ambig = list.filter(x => x.i !== i && x.j === j && s.b[x.i] === s.b[i])
  const dis = !ambig.length
    ? ''
    : ambig.every(x => x.i % 8 !== i % 8)
      ? sq(i)[0]
      : ambig.every(x => (x.i >> 3) !== (i >> 3))
        ? sq(i)[1]
        : sq(i)

  return (v === 'P' ? (cap ? sq(i)[0] : '') : v + dis) + (cap ? 'x' : '') + sq(j) + (p ? `=${p}` : '')
}

function parse(raw) {
  const tags = Object.fromEntries(
    [...raw.matchAll(/^\s*\[(\w+)\s+"(.*)"\s*\]\s*$/gm)].map(m => [m[1], m[2]])
  )
  if (tags.FEN && !tags.FEN.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - ')) {
    throw Error('Choose a standard game from the starting position.')
  }

  let body = raw
    .replace(/^\s*\[.*\]\s*$/gm, ' ')
    .replace(/\{[^}]*\}|;[^\n]*|\$\d+|\d+\.+/g, ' ')
  while (/\([^()]*\)/.test(body)) body = body.replace(/\([^()]*\)/g, ' ')

  const positions = [initial]
  const moves = []
  const names = []
  let result = tags.Result || '*'

  for (const token of body.trim().split(/\s+/)) {
    if (['1-0', '0-1', '1/2-1/2', '*'].includes(token)) {
      result = token
      break
    }
    const key = token.replace(/[+#!?]/g, '').replace(/0/g, 'O')
    if (!key) continue
    const s = positions.at(-1)
    const list = legal(s)
    const m = list.find(x => san(s, x, list) === key)
    if (!m) {
      throw Error(`Cannot read ${token.slice(0, 24)} on move ${1 + Math.floor(moves.length / 2)}. Use one standard PGN.`)
    }
    moves.push(m)
    positions.push(play(s, m))
    names.push(token.replace(/[!?]/g, ''))
  }

  if (!moves.length) throw Error('Paste a completed game first.')
  return { positions, moves, names, tags, result }
}

const values = { p: 100, n: 320, b: 335, r: 500, q: 900, k: 0 }

function score(s) {
  let total = 0
  s.b.forEach((p, i) => {
    if (!p) return
    const v = p.toLowerCase()
    const center = 7 - Math.abs((i % 8) - 3.5) - Math.abs((i >> 3) - 3.5)
    const positional = { p: 4, n: 8, b: 4, q: 1, r: 0, k: -4 }[v]
    const advance = v === 'p' ? 5 * (side(p) > 0 ? 6 - (i >> 3) : (i >> 3) - 1) : 0
    total += side(p) * (values[v] + center * positional + advance)
  })
  return total * s.t
}

function search(s, d, alpha = -50000, beta = 50000) {
  let l = legal(s)
  if (!l.length) return { cp: check(s) ? -30000 - d : 0 }

  let best
  let cp = -50000

  if (d <= 0) {
    cp = score(s)
    if (d <= -2 || cp >= beta) return { cp }
    if (!check(s)) l = l.filter(m => s.b[m.j] || m.p)
    else cp = -50000
  }

  l.sort((a, b) => Number(!!s.b[b.j]) - Number(!!s.b[a.j]))

  for (const m of l) {
    const value = -search(play(s, m), d - 1, -beta, -alpha).cp
    if (value > cp) {
      cp = value
      best = m
    }
    alpha = Math.max(cp, alpha)
    if (alpha >= beta) break
  }

  return { cp, best: best && uci(best) }
}
