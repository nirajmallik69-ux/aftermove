muted = remember('muted') === 'yes'

function soundIcon() {
  $('sound').innerHTML = icon(muted ? 'mute' : 'sound')
  $('sound').title = muted ? 'Unmute moves' : 'Mute moves'
  set('toggleAudio', muted ? 'Sounds off' : 'Sounds on')
}

soundIcon()

// Original short wood impacts: excite damped resonances with a noise transient.
const clips = {}
const clipNames = {
  move: 'Move',
  capture: 'Capture',
  check: 'Check',
  castle: 'Castle',
  mate: 'Checkmate'
}

function clipStore(key, file) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('aftermove-audio', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('sounds')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('sounds', file === undefined ? 'readonly' : 'readwrite')
      const table = tx.objectStore('sounds')
      const req = file === undefined
        ? table.get(key)
        : file === null
          ? table.delete(key)
          : table.put(file, key)

      tx.oncomplete = () => {
        db.close()
        resolve(req.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}

function useClip(k, file) {
  if (clips[k]) {
    clips[k].pause()
    URL.revokeObjectURL(clips[k].src)
    delete clips[k]
  }
  if (file) clips[k] = new Audio(URL.createObjectURL(file))
  $(`label-${k}`).textContent = clipNames[k] + (file ? ' ✓' : '')
  $(`clear-${k}`).disabled = !file
}

$('clips').innerHTML = Object.keys(clipNames)
  .map(k => `<div class="row"><label id="label-${k}" for="clip-${k}">${clipNames[k]}</label><input type="file" accept="audio/*" id="clip-${k}"><button id="clear-${k}" disabled>Reset</button></div>`)
  .join('')

for (const k of Object.keys(clipNames)) {
  clipStore(k)
    .then(f => {
      if (f && !clips[k]) useClip(k, f)
    })
    .catch(() => {})

  const input = $(`clip-${k}`)
  input.onchange = async () => {
    const file = input.files[0]
    if (!file) return

    try {
      if (file.size > 2000000) throw Error()
      const ac = (audioCtx ??= new AudioContext())
      const decoded = await ac.decodeAudioData(await file.arrayBuffer())
      if (decoded.duration > 5) throw Error()
      useClip(k, file)
      tick({ move: 'e4', capture: 'exd5', check: 'Qh5+', castle: 'O-O', mate: 'Qh4#' }[k])
    } catch {
      input.value = ''
      return set('clipMsg', 'Choose a playable clip under 2 MB and 5 seconds.')
    }

    try {
      await clipStore(k, file)
      set('clipMsg', `${clipNames[k]} saved on this device.`)
    } catch {
      set('clipMsg', 'Available for this tab only.')
    }
  }

  $(`clear-${k}`).onclick = async () => {
    input.value = ''
    useClip(k, null)
    try {
      await clipStore(k, null)
      set('clipMsg', 'Default sound restored.')
    } catch {
      set('clipMsg', 'Could not clear browser storage.')
    }
  }
}

function tick(move = '', cue = 'move') {
  if (muted) return

  const clipKey = move.includes('#')
    ? 'mate'
    : move.includes('+')
      ? 'check'
      : move.includes('O-O')
        ? 'castle'
        : move.includes('x')
          ? 'capture'
          : 'move'
  const custom = clips[clipKey]
  if (custom) {
    custom.currentTime = 0
    custom.play().catch(() => notice('Unable to play clip'))
    return
  }

  if (cue !== 'effect' && playCue(cue)) return

  try {
    const ac = (audioCtx ??= new AudioContext())
    if (ac.state === 'suspended') ac.resume()

    const knock = (delay, freq, volume, decay) => {
      const start = ac.currentTime + delay
      const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * decay * 6), ac.sampleRate)
      const v = buf.getChannelData(0)

      for (let n = 0; n < v.length; n++) {
        const t = n / ac.sampleRate
        const x = t * freq * 6.283185
        v[n] = volume
          * Math.min(1, t * 1200)
          * ((Math.random() - 0.5) * 0.85 * Math.exp(-t * 360)
            + Math.exp(-t / decay) * (0.72 * Math.sin(x) + 0.29 * Math.sin(x * 1.57) + 0.21 * Math.sin(x * 2.91)))
      }

      const src = ac.createBufferSource()
      src.buffer = buf
      src.connect(ac.destination)
      src.start(start)
    }

    const capture = move.includes('x')
    const castle = move.includes('O-O')
    const isCheck = /[+#]/.test(move)
    const isMate = move.includes('#')

    if (capture) {
      knock(0, 720, 0.45, 0.016)
      knock(0.038, 250, 0.55, 0.026)
    } else if (castle) {
      knock(0, 360, 0.44, 0.02)
      knock(0.085, 440, 0.44, 0.022)
    } else {
      knock(0, index % 2 ? 386 : 342, 0.46, 0.02)
    }

    if (isCheck) knock(0.09, 980, 0.34, 0.055)
    if (isMate) knock(0.22, 520, 0.38, 0.08)
  } catch {
    notice('Audio unavailable in this browser')
  }
}

$('toggleAudio').onclick = $('sound').onclick = () => {
  muted = !muted
  if (muted) {
    [...Object.values(clips), ...Object.values(sounds)].forEach(clip => clip.pause())
  }
  remember('muted', muted ? 'yes' : 'no')
  soundIcon()
  if (!muted) tick()
}

// Supplied recordings; personal overrides in `clips` take precedence.
const soundNames = {
  move: 'move-self-618f465',
  navigate: 'takeaway-navigate-4f46772',
  correct: 'correct-c1411f4',
  blunder: 'blunder-5edeea1',
  brilliant: 'brilliant-84f659b',
  great: 'brilliant-b847134',
  tricky: 'tricky-ab80995',
  badResult: 'training-result-bad-f0b2ec2',
  goodResult: 'training-result-good-1437d1d',
  okResult: 'training-result-ok-72ffaa5'
}

const sounds = {}
let lastCue = null

function playCue(key) {
  if (muted || !soundNames[key] || !document.documentElement.hasAttribute('data-recordings')) return false
  const sound = (sounds[key] ??= new Audio(`audio/${soundNames[key]}.mp3`))
  if (lastCue) lastCue.pause()
  lastCue = sound
  sound.currentTime = 0
  sound.volume = 0.7
  sound.play().catch(e => {
    if (e.name !== 'AbortError') tick('', 'effect')
  })
  return true
}

function playStep(from, to) {
  const move = game.names[to - 1] || ''
  if (to < from || Math.abs(to - from) > 1) return playCue('navigate')
  const label = grade(to)[0]
  const cue = {
    Brilliant: 'brilliant',
    Great: 'great',
    Blunder: 'blunder'
  }[label]
  if (cue) {
    tick(move, cue)
    return
  }
  const special = /[x+#]|O-O/.test(move)
  tick(move, special ? 'effect' : 'move')
}

function playResult() {
  const sideMoves = game.moves.map((_, k) => k + 1).filter(j => j % 2 === (flipped ? 0 : 1))
  if (!sideMoves.length) return
  const fraction = sideMoves.filter(flagged).length / sideMoves.length
  playCue(fraction < 0.12 ? 'goodResult' : fraction > 0.33 ? 'badResult' : 'okResult')
}
