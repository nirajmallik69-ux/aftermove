function notation(name) {
  return /^[KQRBN]/.test(name) ? piece(name[0], true) + name.slice(1) : name
}

function captures(state, white) {
  const count = (p, b) => b.filter(x => x === p).length
  const values = { p: 1, n: 3, b: 3, r: 5, q: 9 }
  let total = 0
  let html = ''

  for (const p of 'pnbrq') {
    const enemy = white ? p : p.toUpperCase()
    const own = white ? p.toUpperCase() : p
    const n = count(enemy, initial.b) - count(enemy, state.b)
    const other = count(own, initial.b) - count(own, state.b)
    html += piece(enemy).repeat(Math.max(0, n))
    total += (n - other) * values[p]
  }

  return html + (total > 0 ? `<span>+${total}</span>` : '')
}

function drawPlayers(state) {
  const stats = typeof gameStats === 'function' ? gameStats() : null

  for (const white of [true, false]) {
    const top = white === flipped
    const color = white ? 'White' : 'Black'
    const el = $(top ? 'top' : 'bottom')
    const name = game.tags[color] || color
    const title = game.titles?.[color] || game.tags[`${color}Title`] || ''
    const rawElo = game.tags[`${color}Elo`] || game.ratings?.[color] || ''
    const elo = /^\d+$/.test(String(rawElo).trim()) ? String(rawElo).trim() : ''
    const avatarUrl = game.avatars?.[color] || ''
    const statText = stats ? `${stats[color].accuracy}% · Rating ${stats[color].rating}` : ''
    const renderKey = `${title}|${name}|${elo}|${avatarUrl}|${top}|${statText}`

    if (el.dataset.renderKey !== renderKey) {
      el.dataset.renderKey = renderKey
      const settingsBtn = top
        ? `<button title="Board settings" data-do="settings">${icon('gear')}</button>`
        : ''
      const fallback = portrait(color.toLowerCase())
      const ratingBadge = statText ? `<span class="perf" title="Accuracy and estimated game rating">${statText}</span>` : ''

      el.innerHTML =
        `<div class="avatar">${fallback}</div>`
        + `<div class="details"><div class="name"></div><div class="caps"></div></div>`
        + ratingBadge
        + settingsBtn

      if (avatarUrl) {
        const avatarBox = el.querySelector('.avatar')
        const img = document.createElement('img')
        img.alt = ''
        img.decoding = 'async'
        img.src = avatarUrl
        img.onerror = () => { avatarBox.innerHTML = fallback }
        avatarBox.replaceChildren(img)
      }

      const nameEl = el.querySelector('.name')
      if (title) {
        const tag = document.createElement('span')
        tag.className = 'title-tag'
        tag.textContent = title
        nameEl.append(tag, ' ')
      }
      nameEl.append(document.createTextNode(name))
      if (elo) {
        const small = document.createElement('small')
        small.textContent = ` (${elo})`
        nameEl.append(small)
      }
    }

    el.querySelector('.caps').innerHTML = captures(state, white)
  }
}

function kingOutcomeBadge(state, squareIndex) {
  if (index !== game.moves.length || preview) return ''
  const pieceAt = state.b[squareIndex]
  if (pieceAt !== 'K' && pieceAt !== 'k') return ''
  const isWhite = pieceAt === 'K'
  const res = game.result
  if (!res || res === '*') return ''

  if (res === '1/2-1/2') {
    return '<span class="badge draw" title="Draw" aria-label="Draw">½</span>'
  }

  const won = (res === '1-0' && isWhite) || (res === '0-1' && !isWhite)
  if (won) {
    return '<span class="badge win" title="Winner" aria-label="Winner"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M3 18h18v2H3v-2zm0-2 2-9 4.5 4L12 5l2.5 6L19 7l2 9H3z"/></svg></span>'
  }

  const mated = check(state) && !legal(state).length
  return mated
    ? '<span class="badge loss" title="Checkmated" aria-label="Checkmated">#</span>'
    : '<span class="badge loss" title="Lost" aria-label="Lost">×</span>'
}

let lastBoard
let lastOrientation

function drawArrowSvg(move, color) {
  if (!move) return ''
  const xy = j => {
    const z = flipped ? 63 - j : j
    return [(z % 8) * 100 + 50, (z >> 3) * 100 + 50]
  }
  const [x0, y0] = xy(move.i)
  const [u, v] = xy(move.j)
  const dx = Math.abs(u - x0)
  const dy = Math.abs(v - y0)
  const isKnight = dx > 0 && dy > 0 && dx !== dy

  if (isKnight) {
    const vertical = dy > dx
    const ax = vertical ? x0 : u
    const ay = vertical ? v : y0
    const angle = (Math.atan2(v - ay, u - ax) * 180) / Math.PI
    const sx = vertical ? x0 : x0 + Math.sign(u - x0) * 22
    const sy = vertical ? y0 + Math.sign(v - y0) * 22 : y0
    const ex = u - Math.sign(u - ax) * 28
    const ey = v - Math.sign(v - ay) * 28
    const tipX = u - Math.sign(u - ax) * 6
    const tipY = v - Math.sign(v - ay) * 6

    return `<g opacity=".82" stroke="${color}" fill="${color}">`
      + `<path d="M${sx} ${sy}L${ax} ${ay}L${ex} ${ey}" fill="none" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="M0 0L-34 -24V24Z" stroke="none" transform="translate(${tipX} ${tipY}) rotate(${angle})"/></g>`
  }

  const dist = Math.hypot(u - x0, v - y0)
  if (!dist) return ''
  const ux = (u - x0) / dist
  const uy = (v - y0) / dist
  const angle = (Math.atan2(v - y0, u - x0) * 180) / Math.PI
  const sx = x0 + ux * 22
  const sy = y0 + uy * 22
  const ex = u - ux * 28
  const ey = v - uy * 28
  const tipX = u - ux * 6
  const tipY = v - uy * 6

  return `<g opacity=".82" stroke="${color}" fill="${color}">`
    + `<path d="M${sx} ${sy}L${ex} ${ey}" fill="none" stroke-width="20" stroke-linecap="round"/>`
    + `<path d="M0 0L-34 -24V24Z" stroke="none" transform="translate(${tipX} ${tipY}) rotate(${angle})"/></g>`
}

function drawBoard(state, move, threat, bestMove = null) {
  let html = ''

  for (let k = 0; k < 64; k++) {
    const j = flipped ? 63 - k : k
    const p = state.b[j]
    const isDark = (k % 8 + (k >> 3)) % 2
    const classes = [
      'cell',
      isDark ? 'dark' : '',
      move?.i === j ? 'from' : '',
      move?.j === j ? 'lit' : '',
      threat?.j === j ? 'target' : ''
    ].filter(Boolean).join(' ')

    const rankLabel = k % 8 ? '' : `<small>${sq(j)[1]}</small>`
    const fileLabel = k < 56 ? '' : `<small class="file">${sq(j)[0]}</small>`
    const kingBadge = kingOutcomeBadge(state, j)
    const moveBadge = kingBadge || (move?.j === j ? badge(index, preview) : '')

    html += `<div class="${classes}" data-square="${sq(j)}">${rankLabel}${fileLabel}${piece(p)}${moveBadge}</div>`
  }

  if (threat || bestMove) {
    html += `<svg id="arrow" viewBox="0 0 800 800">${drawArrowSvg(bestMove, '#81b64c')}${drawArrowSvg(threat, '#f66342')}</svg>`
  }

  const moving = $('board').querySelector('.moving')
  if (!moving || lastBoard !== state || lastOrientation !== flipped) {
    $('board').innerHTML = html
  } else {
    // Engine output arriving during a slide must not interrupt the move or lose its badge.
    const board = $('board')
    const animation = moving.getAnimations()[0]
    if (animation) {
      animation.finished
        .then(() => {
          if (moving.isConnected && lastBoard === state && lastOrientation === flipped) {
            board.innerHTML = html
          }
        })
        .catch(() => {})
    }
  }

  lastBoard = state
  lastOrientation = flipped
  drawPlayers(state)
}

// Look for a knight capture that would fork a queen and rook or give check with a second target.
function fork(state) {
  const hypothetical = { ...state, t: -state.t, ep: -1 }
  for (const m of legal(hypothetical)) {
    if (state.b[m.i].toLowerCase() !== 'n' || !state.b[m.j]) continue
    const targets = knight
      .map(([x, y]) => state.b[step(m.j, x, y)])
      .filter(p => side(p) === state.t)
      .map(p => p.toLowerCase())

    if (targets.includes('k') && (targets.includes('r') || targets.includes('q'))) return m
    if (targets.includes('r') && targets.includes('q')) return m
  }
}

function scoreText(cp) {
  if (!Number.isFinite(cp)) return '…'
  if (Math.abs(cp) >= 30000) return 'Mate'
  if (Math.abs(cp) > 15000) return `${cp < 0 ? '−' : ''}M${Math.max(0, 30000 - Math.abs(cp))}`
  return `${cp > 0 ? '+' : ''}${(cp / 100).toFixed(2)}`
}

function drawEval(cp) {
  const h = Number.isFinite(cp) ? 50 + 47 * Math.tanh(cp / 400) : 50
  $('whitebar').style.height = `${h}%`
  $('bar').classList.toggle('rev', flipped)
  $('barval').style.cssText = `color:${cp < 0 ? '#fff' : '#333'};${(cp < 0) !== flipped ? 'top' : 'bottom'}:0`
  set(
    'barval',
    Number.isFinite(cp)
      ? Math.abs(cp) > 15000
        ? 'M'
        : (Math.abs(cp) / 100).toFixed(1)
      : ''
  )
  set('eval', scoreText(cp))
}

function drawGraph() {
  const x = k => (560 * k) / game.moves.length
  const y = k => 50 - 47 * Math.tanh((results[k].cp * game.positions[k].t) / 400)
  const pts = results.map((v, k) => `${x(k)},${y(k)}`)
  const poly = pts.length
    ? `<polygon fill="#fff" points="0,100 ${pts.join(' ')} ${x(pts.length - 1)},100"/>`
    : ''
  const dots = results
    .map((v, k) =>
      k && grade(k)[1] !== 'best'
        ? `<circle class="${grade(k)[1]}" cx="${x(k)}" cy="${y(k)}" r="4.6" style="fill:var(--tone)"/>`
        : ''
    )
    .join('')

  $('graph').innerHTML = `${poly}<path stroke="#888" d="M0 50H560"/><path stroke="#92bd59" stroke-width="3" d="M${x(index)} 0V100"/>${dots}`
}

function drawMoves(scroll) {
  const box = $('moves')
  const old = box.scrollTop
  let html = ''
  let errors = ''

  game.names.forEach((n, k) => {
    const j = k + 1
    const turn = Math.floor(k / 2) + 1
    if (k % 2 === 0) html += `<div class="turn"><small>${turn}.</small>`
    html += `<button class="${index === j ? 'on' : ''}" data-i="${j}" aria-label="${n}">${notation(n)}${badge(j)}</button>`
    if (k % 2 || j === game.names.length) html += '</div>'
    if (flagged(j)) {
      errors += `<button data-i="${j}">${badge(j)}${turn}${k % 2 ? '… ' : '. '}${n} · ${grade(j)[0]}</button>`
    }
  })

  box.innerHTML = html
  box.scrollTop = old
  if (scroll) {
    const active = box.querySelector('.on')
    box.scrollTop = active ? active.parentElement.offsetTop - box.firstElementChild.offsetTop : 0
  }

  $('scores').innerHTML = errors || '<p>No errors flagged so far.</p>'
  $('jump').disabled = !errors

  const bookCount = game.names.filter((_, k) => grade(k + 1)[0] === 'Book').length
  const flaggedCount = game.names.filter((_, k) => flagged(k + 1)).length
  const bestCount = game.names.filter((_, k) => ['Best', 'Brilliant', 'Great'].includes(grade(k + 1)[0])).length
  const stats = typeof gameStats === 'function' ? gameStats() : null
  const ratingLine = stats
    ? ` · White ${stats.White.accuracy}% (~${stats.White.rating}) · Black ${stats.Black.accuracy}% (~${stats.Black.rating})`
    : ''
  set('summary', `${bookCount} book moves · ${flaggedCount} flagged moves · ${bestCount} best moves · ${Math.max(0, results.length - 1)} of ${game.names.length} reviewed${ratingLine}`)
}

function gameOutcome(state) {
  if (index !== game.moves.length || preview || !game.result || game.result === '*') return ''
  const white = game.tags.White || 'White'
  const black = game.tags.Black || 'Black'

  if (game.result === '1/2-1/2') {
    return !legal(state).length && !check(state) ? 'Draw by stalemate.' : 'Game drawn.'
  }

  const winner = game.result === '1-0' ? white : black
  if (!legal(state).length && check(state)) return `${winner} won by checkmate.`

  const term = game.tags.Termination || ''
  if (/time|forfeit/i.test(term)) return `${winner} won on time.`
  if (/resign/i.test(term)) return `${winner} won by resignation.`
  return `${winner} won.`
}

function draw(scroll = false) {
  const { positions, moves, names } = game
  const i = index
  let s = positions[i]
  let m = moves[i - 1]
  const a = results[i - 1]
  const r = results[i]
  const before = positions[i - 1]
  const list = a?.best ? legal(before) : []
  const best = list.find(x => uci(x) === a.best)
  const alternative = best && uci(best) !== uci(m)

  preview = !!(preview && alternative)
  if (preview) {
    s = play(before, best)
    m = best
  }

  const [label] = grade(i)
  const n = preview ? san(before, best, list) : names[i - 1]
  const loss = a && r ? Math.max(0, a.cp + r.cp) : 0
  const threat = i && !check(s) && !flagged(i) ? fork(s) : null
  const showBestArrow = !preview && best && (alternative && flagged(i))

  drawBoard(s, m, threat, showBestArrow ? best : null)
  drawEval(preview ? a.cp * before.t : r?.cp * s.t)

  const captureNames = { q: 'queen', b: 'bishop', n: 'knight', p: 'pawn', r: 'rook' }
  let message = ''

  const outcome = gameOutcome(s)
  if (!i) {
    message = 'Select Next to review the first move.'
  } else if (!legal(s).length) {
    message = outcome || (check(s)
      ? 'Checkmate. The king has no escape.'
      : 'Stalemate. There are no legal moves.')
  } else if (preview) {
    message = 'This is the engine’s preferred move.'
  } else if (label === 'Book') {
    message = game.book[i]
  } else if (!r) {
    message = $('run').textContent === 'Stop'
      ? 'Review in progress…'
      : 'Start a review in settings to evaluate this move.'
  } else if (flagged(i) && best) {
    const evalNote = loss > 15000
      ? 'The mate evaluation changed.'
      : `This loses about ${(loss / 100).toFixed(2)} pawns.`
    message = `${evalNote} Try ${san(before, best, list)}.`
  } else if (threat) {
    message = `They are threatening a knight fork on ${sq(threat.j)}.`
  } else if (check(s)) {
    message = 'Check! The opponent must respond to the attack on the king.'
  } else if (n.includes('O-O')) {
    message = 'Castling moves the king to safety and brings the rook into play.'
  } else if (n.includes('x')) {
    const capturedPiece = captureNames[before.b[m.j].toLowerCase() || 'p']
    message = `This captures the ${capturedPiece} on ${sq(m.j)}.`
  } else if (r?.best) {
    const replies = legal(s)
    const reply = replies.find(x => uci(x) === r.best)
    message = reply
      ? `The strongest reply here is ${san(s, reply, replies)}.`
      : 'Step forward to see the continuation.'
  } else {
    message = 'Step forward to see the continuation.'
  }

  if (outcome && legal(s).length) {
    message = message === 'Step forward to see the continuation.' ? outcome : `${outcome} ${message}`
  }

  const article = ['Blunder', 'Mistake', 'Miss'].includes(label)
    ? 'a '
    : label === 'Inaccuracy'
      ? 'an '
      : ''

  $('verdict').innerHTML = i
    ? `${badge(i, preview)}<span>${n}${
      preview
        ? ' is best'
        : label === 'Book'
          ? ' is a book move'
          : label
            ? ` is ${article}${label.toLowerCase()}`
            : ''
    }</span>`
    : 'Start position'

  set('advice', message)
  $('advice').title = message

  if (alternative && r && (label !== 'Book' || preview)) {
    const btn = document.createElement('button')
    btn.textContent = preview ? 'Return' : 'Show best'
    btn.onclick = () => $('idea').click()
    $('advice').append(' ', btn)
  }

  $('idea').disabled = !best
  $('advance').innerHTML = icon(preview ? 'back' : 'forward')
    + (preview ? 'Return to game' : i === moves.length ? 'Review again' : 'Next')

  drawGraph()
  drawMoves(scroll)
  $('progress').max = positions.length
  $('progress').value = results.length
}
