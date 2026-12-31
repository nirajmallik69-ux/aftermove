// Keep the verified network in browser storage. A blob URL lets each new
// worker use the same bytes without a second HTTP download.
const builds = {
  full: {
    stem: 'stockfish-19-single',
    size: 99169054,
    hash: '991bede2f253ebb08ff01fcc48270f4b9c8e66b12d5bd5f8d6f52eb3e3b3a740'
  }
}

let warmWorker = null
let setupActive = false

function engineWorker(kind = 'full') {
  const build = builds[kind]
  if (warmWorker?.kind === kind) {
    const ready = warmWorker.worker
    warmWorker = null
    return ready
  }
  const hash = build.url ? `#${encodeURIComponent(build.url)}` : ''
  return new Worker(`./${build.stem}.js${hash}`)
}

async function installEngine(kind = 'full') {
  if (setupActive) return
  setupActive = true

  const build = builds[kind]
  const popup = $('install')
  const label = 'Stockfish 19'
  const path = new URL(`${build.stem}.wasm?v=19.0.2`, location.href).href

  let cache
  let probe
  let stored = false

  $('home').inert = true
  $('retryRow').hidden = true
  $('meter').hidden = false
  $('meter').value = 0
  set('percent', '0%')
  set('amount', 'Connecting…')
  set('installTitle', `Downloading ${label}`)
  set('installText', 'Keep this tab open. The engine runs on your device and can be reused for future reviews.')

  const controller = new AbortController()
  const abort = setTimeout(() => controller.abort(), 300000)

  try {
    let file
    try {
      cache = await caches.open('aftermove-engine-19.0.2')
      const hit = await cache.match(path)
      if (hit) {
        const saved = await hit.blob()
        if (saved.size === build.size) {
          file = saved
          stored = true
        }
      }
    } catch {}

    if (!file) {
      if (!popup.open) popup.showModal()
      const response = await fetch(path, { signal: controller.signal })
      if (!response.ok) throw Error('Download failed')

      const reader = response.body.getReader()
      const parts = []
      let loaded = 0

      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        parts.push(value)
        loaded += value.length
        const percentage = Math.min(99, Math.floor((100 * loaded) / build.size))
        $('meter').value = percentage
        set('percent', `${percentage}%`)
        set('amount', `${(loaded / 1048576).toFixed(1)} / ${(build.size / 1048576).toFixed(1)} MB`)
      }

      file = new Blob(parts, { type: 'application/wasm' })
      parts.length = 0
      set('amount', 'Verifying engine…')
      if (file.size !== build.size) throw Error('Incomplete download')

      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
      const hex = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('')
      if (hex !== build.hash) throw Error('Verification failed')

      if (cache) {
        try {
          await cache.put(path, new Response(file))
          stored = true
        } catch {}
      }
    }

    clearTimeout(abort)
    set('amount', 'Starting engine…')
    set('percent', '100%')
    $('meter').value = 100

    if (build.url) URL.revokeObjectURL(build.url)
    build.url = URL.createObjectURL(file)
    probe = engineWorker(kind)

    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(Error('Startup timed out')), 60000)
      probe.onerror = () => {
        clearTimeout(timeout)
        reject(Error('Startup failed'))
      }
      probe.onmessage = ({ data }) => {
        const line = String(data).trim()
        if (line === 'uciok') probe.postMessage('isready')
        if (line === 'readyok') {
          clearTimeout(timeout)
          resolve()
        }
      }
      probe.postMessage('uci')
    })

    probe.onmessage = probe.onerror = null
    warmWorker = { kind, worker: probe }
    set('readyLabel', `${label} ready${stored ? '' : ' · This session only'}`)
    $('home').inert = false
    popup.close()
  } catch {
    probe?.terminate()
    if (build.url) {
      URL.revokeObjectURL(build.url)
      delete build.url
    }
    try { await cache?.delete(path) } catch {}

    if (!popup.open) popup.showModal()
    set('installTitle', `Could not start ${label}`)
    set('installText', 'Check your connection and available memory, then retry.')
    set('amount', 'Setup interrupted')
    set('percent', '')
    $('meter').hidden = true
    $('retryRow').hidden = false
    $('retry').onclick = () => installEngine(kind)
  } finally {
    clearTimeout(abort)
    setupActive = false
  }
}

$('install').oncancel = e => e.preventDefault()

function startup() {
  $('bootKnight').innerHTML = piece('N', true)
  $('logoMark').innerHTML = icon('pawn')
  $('sourcePawn').innerHTML = icon('pawn')
  $('sourceKnight').innerHTML = piece('N', true)
  $('saved').hidden = !remember('savedGame')

  if ($('mode').value === 'local') {
    $('home').inert = false
    set('readyLabel', 'Basic offline analysis')
  } else {
    installEngine('full')
  }
}
