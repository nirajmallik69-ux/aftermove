const $ = id => document.getElementById(id)
const set = (id, text) => { $(id).textContent = text }

let game
let index = 0
let flipped = false
let preview = false
let results = []
let worker
let timer
let session = 0
let autoplay
let rawGame = ''
let audioCtx
let muted = false
let toastTimer

const notice = msg => {
  set('notice', msg)
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => set('notice', ''), 2600)
}

function remember(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else if (value !== undefined) localStorage.setItem(key, value)
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
