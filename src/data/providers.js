// Imports are public, finished games only. Never interpolate player names into HTML.
let provider = 'chess'
let request = 0
let player = ''
let until
let activeFetch

function resetList() {
  request++
  activeFetch?.abort()
  set('msg', '')
  set('games', '')
  $('more').hidden = $('month').hidden = true
  $('month').replaceChildren()
  $('find').disabled = false
}

const providerNames = { chess: 'Chess.com', lichess: 'Lichess', pgn: 'PGN' }
const users = { chess: '', lichess: '' }

for (const tab of document.querySelectorAll('[data-source]')) {
  tab.onclick = () => {
    users[provider] = $('user').value
    provider = tab.dataset.source
    resetList()

    for (const item of document.querySelectorAll('[data-source]')) {
      item.setAttribute('aria-pressed', String(item === tab))
    }

    $('pgntab').hidden = provider !== 'pgn'
    $('lookup').hidden = provider === 'pgn'
    set('userLabel', provider === 'lichess' ? 'Lichess username or game URL' : 'Chess.com username')
    $('user').value = users[provider] || ''
    $('user').placeholder = provider === 'lichess' ? 'Username or lichess.org game link' : 'Enter username'
    $(provider === 'pgn' ? 'pgn' : 'user').focus()
  }
}

function addGame(raw, username, description, meta = {}) {
  const button = document.createElement('button')
  const tag = name => raw.match(new RegExp(`^\\[${name} "([^"]*)"\\]`, 'm'))?.[1] || ''
  const title = document.createElement('span')
  const details = document.createElement('small')

  title.textContent = `${tag('White') || 'White'} vs ${tag('Black') || 'Black'}`
  details.textContent = [tag('Result'), description, tag('Date')].filter(Boolean).join('  ·  ')
  button.append(title, details)
  button.onclick = () => loadGame(raw, false, username, meta)
  $('games').append(button)
}

const avatarCache = new Map()
const lichessCache = new Map()

const lichessFlairUrl = flair => (flair ? `https://lichess1.org/assets/flair/img/${flair}.webp` : '')

async function fetchChessComAvatar(username) {
  const key = username?.trim().toLowerCase()
  if (!key || !/^[a-z0-9_-]{1,50}$/.test(key)) return ''
  if (avatarCache.has(key)) return avatarCache.get(key)

  const promise = fetch(`https://api.chess.com/pub/player/${encodeURIComponent(key)}`)
    .then(res => (res.ok ? res.json() : null))
    .then(data => (typeof data?.avatar === 'string' ? data.avatar : ''))
    .catch(() => '')

  avatarCache.set(key, promise)
  return promise
}

async function fetchLichessProfile(username) {
  const key = username?.trim().toLowerCase()
  if (!key || !/^[a-z0-9_-]{1,50}$/.test(key)) return { avatar: '', title: '' }
  if (lichessCache.has(key)) return lichessCache.get(key)

  const promise = fetch(`https://lichess.org/api/user/${encodeURIComponent(key)}`, {
    headers: { Accept: 'application/json' }
  })
    .then(res => (res.ok ? res.json() : null))
    .then(data => ({
      avatar: lichessFlairUrl(data?.flair),
      title: typeof data?.title === 'string' ? data.title : ''
    }))
    .catch(() => ({ avatar: '', title: '' }))

  lichessCache.set(key, promise)
  return promise
}

async function hydrateAvatars(targetGame) {
  const site = targetGame.tags?.Site || ''

  if (targetGame.fromChessCom || /chess\.com/i.test(site)) {
    const [whiteAvatar, blackAvatar] = await Promise.all([
      fetchChessComAvatar(targetGame.tags?.White),
      fetchChessComAvatar(targetGame.tags?.Black)
    ])
    if (game !== targetGame) return
    targetGame.avatars = { White: whiteAvatar, Black: blackAvatar }
    drawPlayers(targetGame.positions[index])
    return
  }

  if (targetGame.fromLichess || /lichess\.org/i.test(site)) {
    const needWhite = !targetGame.avatars?.White
    const needBlack = !targetGame.avatars?.Black
    if (!needWhite && !needBlack) return

    const [w, b] = await Promise.all([
      needWhite ? fetchLichessProfile(targetGame.tags?.White) : null,
      needBlack ? fetchLichessProfile(targetGame.tags?.Black) : null
    ])
    if (game !== targetGame) return
    targetGame.avatars = {
      White: targetGame.avatars?.White || w?.avatar || '',
      Black: targetGame.avatars?.Black || b?.avatar || ''
    }
    targetGame.titles = {
      White: targetGame.titles?.White || w?.title || '',
      Black: targetGame.titles?.Black || b?.title || ''
    }
    drawPlayers(targetGame.positions[index])
  }
}

async function fetchGameData(path, signal, accept = 'application/json') {
  const res = await fetch(path, { headers: { Accept: accept }, signal })
  if (!res.ok) {
    throw Error(
      res.status === 404
        ? 'Player or game not found.'
        : res.status === 429
          ? 'Too many requests. Please wait one minute.'
          : 'Game archive unavailable. Try a PGN file.'
    )
  }
  return accept === 'application/json' ? res.json() : res.text()
}

async function browse(first = true) {
  if (first) {
    resetList()
    player = $('user').value.trim().toLowerCase()
    until = null
  }

  const id = ++request
  activeFetch?.abort()
  const abort = activeFetch = new AbortController()
  const signal = abort.signal
  const timeout = setTimeout(() => abort.abort(), 30000)

  $('find').disabled = true
  $('more').hidden = true
  set('msg', 'Finding completed games…')
  if (first || provider === 'chess') set('games', '')

  try {
    const query = $('user').value.trim()
    if (provider === 'lichess' && /^https?:\/\/(www\.)?lichess\.org\//i.test(query)) {
      const match = new URL(query).pathname.match(
        /^\/(?:game\/export\/)?([a-zA-Z0-9]{8})(?:[a-zA-Z0-9]{4})?(?:\/(?:white|black))?\/?$/
      )
      if (!match) throw Error('Enter a Lichess game link or username.')
      const g = await fetchGameData(
        `https://lichess.org/game/export/${match[1]}?evals=false&clocks=false&pgnInJson=true`,
        signal,
        'application/json'
      )
      if (id !== request) return
      if (g.variant !== 'standard') throw Error('Choose a standard Lichess game.')
      if (!g.pgn || ['started', 'created', 'aborted'].includes(g.status)) {
        throw Error('Choose a finished Lichess game.')
      }
      set('msg', '')
      loadGame(g.pgn, false, '', {
        fromLichess: true,
        ratings: { White: g.players?.white?.rating, Black: g.players?.black?.rating },
        avatars: {
          White: lichessFlairUrl(g.players?.white?.user?.flair),
          Black: lichessFlairUrl(g.players?.black?.user?.flair)
        },
        titles: {
          White: g.players?.white?.user?.title || '',
          Black: g.players?.black?.user?.title || ''
        }
      })
      return
    }

    if (!/^[a-z0-9_-]{1,50}$/.test(player)) throw Error('Enter a valid username.')

    if (provider === 'chess') {
      const base = `https://api.chess.com/pub/player/${encodeURIComponent(player)}/games/`
      if (first) {
        const { archives } = await fetchGameData(`${base}archives`, signal)
        if (id !== request) return
        for (const item of archives.reverse()) {
          const date = item.slice(-7)
          if (/^\d{4}\/\d{2}$/.test(date)) $('month').add(new Option(date, date))
        }
        if (!$('month').value) throw Error('No public games found.')
        $('month').hidden = false
      }
      const { games } = await fetchGameData(base + $('month').value, signal)
      if (id !== request) return
      for (const g of games.reverse()) {
        if (g.rules === 'chess' && g.pgn && g.end_time) {
          addGame(g.pgn, player, g.time_class, {
            fromChessCom: true,
            ratings: { White: g.white?.rating, Black: g.black?.rating }
          })
        }
      }
    } else {
      let endpoint = `https://lichess.org/api/games/user/${encodeURIComponent(player)}?max=20&finished=true&ongoing=false&evals=false&clocks=false&pgnInJson=true`
      if (until) endpoint += `&until=${until}`
      const data = await fetchGameData(endpoint, signal, 'application/x-ndjson')
      if (id !== request) return
      const list = data.split('\n').filter(t => t.trim()).map(t => JSON.parse(t))
      for (const g of list) {
        if (g.variant === 'standard' && g.pgn && !['started', 'created', 'aborted'].includes(g.status)) {
          addGame(g.pgn, player, g.speed, {
            fromLichess: true,
            ratings: { White: g.players?.white?.rating, Black: g.players?.black?.rating },
            avatars: {
              White: lichessFlairUrl(g.players?.white?.user?.flair),
              Black: lichessFlairUrl(g.players?.black?.user?.flair)
            },
            titles: {
              White: g.players?.white?.user?.title || '',
              Black: g.players?.black?.user?.title || ''
            }
          })
        }
      }
      until = list.at(-1)?.createdAt - 1
      $('more').hidden = list.length < 20 || !Number.isFinite(until)
    }

    set('msg', $('games').children.length ? '' : 'No completed standard games in this selection.')
  } catch (err) {
    if (id === request) {
      set('msg', err.name === 'Error' ? err.message : `Could not reach ${providerNames[provider]}. Try importing a PGN instead.`)
    }
  } finally {
    clearTimeout(timeout)
    if (id === request) $('find').disabled = false
  }
}

$('month').onchange = $('more').onclick = () => browse(false)
$('lookup').onsubmit = e => {
  e.preventDefault()
  browse()
}
$('paste').onclick = () => loadGame($('pgn').value)
$('file').onchange = async e => {
  const file = e.target.files[0]
  if (!file) return
  if (file.size > 2000000) return set('msg', 'Choose a single game under 2 MB.')
  $('pgn').value = await file.text()
  set('fileLabel', file.name)
  set('msg', '')
}
