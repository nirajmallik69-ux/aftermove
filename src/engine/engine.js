let workers = []

function stop() {
  session++
  clearTimeout(timer)
  workers.forEach(w => {
    clearTimeout(w._timer)
    w.terminate()
  })
  workers = []
  worker = null
  set('run', 'Review')
  if ($('analyzing')?.open) $('analyzing').close()
}

function workerCount(mode) {
  if (mode === 'local') return 1
  const cores = navigator.hardwareConcurrency || 4
  const mem = navigator.deviceMemory
  const cap = mem && mem <= 4 ? 2 : 4
  return Math.min(cap, Math.max(2, cores - 1))
}

async function review() {
  const mode = $('mode').value
  const local = mode === 'local'
  const full = !local
  const depth = Number(mode)
  const engine = local ? 'Offline' : 'Stockfish 19 Full'
  const loading = full
    ? (builds.full.url ? 'Starting Stockfish 19…' : 'Loading full Stockfish 19 (95 MB)…')
    : 'Starting offline search…'

  const status = msg => {
    set('status', msg)
    set('reviewState', msg)
    set('analyzeStatus', msg)
  }

  stop()
  const id = session
  results = []
  preview = false
  set('run', 'Stop')
  status(loading)
  draw()
  $('reviewState').hidden = false
  $('analyzePiece').innerHTML = piece('N', true)
  $('analyzeMeter').max = game.positions.length
  $('analyzeMeter').value = 0
  if (!$('analyzing').open) $('analyzing').showModal()

  const total = game.positions.length
  const poolSize = Math.min(workerCount(mode), Math.max(1, total))
  const baseBudget = depth <= 14 ? 250 : depth <= 18 ? 450 : depth <= 22 ? 800 : 1300
  const activePositions = game.positions.filter(s => legal(s).length > 1).length
  const targetTotalMs = depth <= 18 ? 25000 : depth <= 22 ? 42000 : 65000
  const moveBudget = Math.min(
    baseBudget,
    Math.max(120, Math.floor((targetTotalMs * poolSize) / Math.max(1, activePositions)))
  )
  const hashMb = poolSize > 2 ? 16 : 32

  const pending = new Map()
  const retryQueue = []
  let nextFlush = 0
  let nextTask = 0
  let doneCount = 0
  let activeWorkers = 0

  function flush() {
    while (pending.has(nextFlush)) {
      results.push(pending.get(nextFlush))
      pending.delete(nextFlush)
      nextFlush++
    }
  }

  function complete(k, res) {
    pending.set(k, res)
    doneCount++
    flush()
    status(`${engine}${local ? '' : ` · Depth ${depth}`} · ${doneCount}/${total}`)
    draw()
    $('progress').value = doneCount
    $('analyzeMeter').value = doneCount
    if (doneCount >= total) {
      stop()
      $('reviewState').hidden = true
      draw()
    }
  }

  function fail(w) {
    if (id !== session) return
    if (w) {
      clearTimeout(w._timer)
      w.terminate()
      const idx = workers.indexOf(w)
      if (idx !== -1) workers.splice(idx, 1)
      activeWorkers--
      if (activeWorkers > 0) {
        if (w._task !== undefined) retryQueue.push(w._task)
        return
      }
    }
    stop()
    status(`${engine} stopped. Tap to retry in settings.`)
    draw()
  }

  function takeNext() {
    if (retryQueue.length) {
      const k = retryQueue.shift()
      const s = game.positions[k]
      return { k, s, moves: legal(s) }
    }
    while (nextTask < total) {
      const k = nextTask++
      const s = game.positions[k]
      const moves = legal(s)
      if (!moves.length) {
        complete(k, { cp: check(s) ? -30000 : 0 })
        continue
      }
      return { k, s, moves }
    }
    return null
  }

  function dispatch(w) {
    if (id !== session) return
    clearTimeout(w._timer)
    w._task = undefined

    const task = takeNext()
    if (!task) return

    const { k, s, moves } = task
    w._task = k

    if (local) {
      w._timer = setTimeout(() => fail(w), 60000)
      w.postMessage(s)
      return
    }

    const fast = moves.length === 1 || (game.book?.[k] && game.book?.[k + 1])
    const searchDepth = fast ? Math.min(depth, 10) : depth
    const ms = fast ? 60 : moveBudget

    w._cp = undefined
    w._stopped = false

    // Cap per-position search time with UCI movetime and a fallback stop timer.
    w._timer = setTimeout(() => {
      if (id !== session || w._task !== k || w._stopped) return
      w._stopped = true
      w.postMessage('stop')
      w._timer = setTimeout(() => fail(w), 10000)
    }, Math.max(ms + 1500, 3500))

    const moveList = k ? ` moves ${game.moves.slice(0, k).map(uci).join(' ')}` : ''
    w.postMessage(`position startpos${moveList}`)
    w.postMessage(`go depth ${searchDepth} movetime ${ms}`)
  }

  try {
    for (let slot = 0; slot < poolSize; slot++) {
      const w = local ? new Worker('./src/engine/offline.js') : engineWorker('full')
      workers.push(w)
      activeWorkers++
      if (slot === 0) worker = w

      w.onerror = () => fail(w)
      w.onmessage = ({ data }) => {
        if (id !== session) return
        if (local) {
          const k = w._task
          complete(k, data)
          dispatch(w)
          return
        }

        const line = String(data).trim()
        if (line === 'uciok') {
          w.postMessage('setoption name UCI_LimitStrength value false')
          w.postMessage('setoption name Skill Level value 20')
          if (full) w.postMessage(`setoption name Hash value ${hashMb}`)
          w.postMessage('isready')
          return
        }

        if (line === 'readyok') {
          dispatch(w)
          return
        }

        const match = line.match(/score (cp|mate) (-?\d+)/)
        if (match) {
          const val = +match[2]
          w._cp = match[1] === 'cp' ? val : Math.sign(val) * (30000 - Math.abs(val))
        }

        if (line.startsWith('bestmove ')) {
          clearTimeout(w._timer)
          const k = w._task
          if (w._cp === undefined) return fail(w)
          complete(k, { cp: w._cp, best: line.split(' ')[1] })
          dispatch(w)
        }
      }

      w._timer = setTimeout(() => fail(w), full ? 300000 : 60000)
      if (local) dispatch(w)
      else w.postMessage('uci')
    }
  } catch {
    fail()
  }
}

$('analyzeStop').onclick = () => {
  stop()
  set('status', 'Stopped')
  $('reviewState').hidden = true
  draw()
}
$('analyzing').oncancel = e => e.preventDefault()

$('run').onclick = () => {
  if ($('run').textContent === 'Stop') {
    stop()
    set('status', 'Stopped')
    $('reviewState').hidden = true
    draw()
  } else {
    review()
  }
}

if (['14', '18', '22', '24', 'local'].includes(remember('reviewMode'))) {
  $('mode').value = remember('reviewMode')
}

$('mode').onchange = () => {
  remember('reviewMode', $('mode').value)
  if (game) review()
}
