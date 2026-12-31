const SAMPLE_PGN = [
  '[Event "Aftermove demonstration"]',
  '[White "White"]',
  '[Black "Black"]',
  '[Result "*"]',
  '',
  '1. e4 d5 2. Nf3 dxe4 3. Ng5 Nf6 4. d3 exd3 5. Bxd3 e6 6. Nc3 Bb4 7. O-O O-O 8. Qe2 h6 9. Nge4 Nbd7 10. Rd1 b6 11. Bf4 Bb7 12. Nxf6+ Nxf6 13. Bh7+ Kxh7 14. Rxd8 Raxd8 15. Bxc7 Rd7 16. Be5 Rfd8 17. h3 Rd2 18. Qe3 Bc5 19. Qg3 Bxf2+ 20. Qxf2 Rxf2 21. Kxf2 *'
].join('\n')

function loadGame(raw, sample = false, user = '', meta = {}) {
  try {
    const parsed = parse(raw)
    parsed.book = classifyOpening(parsed)
    parsed.terminal = !legal(parsed.positions.at(-1)).length
    parsed.ratings = meta.ratings || {}
    parsed.fromChessCom = !!meta.fromChessCom
    parsed.fromLichess = !!meta.fromLichess
    parsed.avatars = meta.avatars || {}
    parsed.titles = meta.titles || {}

    stop()
    results = []
    game = parsed
    rawGame = raw
    favorite()
    flipped = sample || (!!user && game.tags.Black?.toLowerCase() === user.toLowerCase())

    showReview()
    go(sample ? 9 : 0, true)
    hydrateAvatars(parsed)
    review()
  } catch (err) {
    set('msg', err.message)
  }
}

function showReview() {
  document.body.classList.remove('landing')
  $('returnGame').hidden = false
  window.scrollTo(0, 0)
}

function home() {
  pause()
  document.body.classList.add('landing')
  $('saved').hidden = !remember('savedGame')
  window.scrollTo(0, 0)
}

$('returnGame').onclick = () => {
  showReview()
  draw(true)
}
$('open').onclick = home
$('about').onclick = () => $('info').showModal()
$('sample').onclick = () => loadGame(SAMPLE_PGN, true)

startup()
