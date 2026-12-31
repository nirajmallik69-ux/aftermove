// Run with: node scripts/review.test.cjs (no browser or third-party packages required)
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const root = path.join(__dirname, '..')
const source = f => fs.readFileSync(path.join(root, f), 'utf8')

const elements = new Map()
function get(id) {
  if (!elements.has(id)) elements.set(id, { querySelector: () => null })
  return elements.get(id)
}

const load = new Function(
  '$',
  'icon',
  'piece',
  [
    'let game, index, preview = false, flipped = false, results = []',
    ...[
      'src/core/chess.js',
      'src/core/opening-data.js',
      'src/core/openings.js',
      'src/core/grades.js',
      'src/ui/board.js'
    ].map(source),
    `drawPlayers = () => {}
    return {
      openingKey,
      initial,
      start(pgn) {
        game = parse(pgn)
        game.book = classifyOpening(game)
        game.terminal = !legal(game.positions.at(-1)).length
        results = []
        return game
      },
      grade,
      flagged,
      scores(values) {
        results = values.map(cp => ({ cp }))
      },
      render(i, flip) {
        index = i
        flipped = flip
        drawBoard(game.positions[i], game.moves[i - 1], null)
        return $('board').innerHTML
      }
    }`
  ].join('\n')
)

const api = load(get, () => '', () => '')

const spanish = api.start('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7')
assert.match(spanish.book[5], /C60.*Ruy Lopez/)
assert.deepEqual(spanish.moves.map((_, i) => api.grade(i + 1)[0]), Array(10).fill('Book'))

api.scores(Array(11).fill(10))
assert.equal(api.grade(1)[0], 'Book')
assert.equal(api.flagged(1), false)

function squares(i, flip, from, to) {
  const h = api.render(i, flip)
  const cell = square => h.split(`data-square="${square}"`)[0].split('<div class="').at(-1)
  assert.match(cell(from), /\bfrom\b/)
  assert.match(cell(to), /\blit\b/)
  assert.equal((h.match(/\bfrom\b/g) || []).length, 1)
}

for (const flip of [false, true]) {
  squares(1, flip, 'e2', 'e4')
  squares(2, flip, 'e7', 'e5')
  squares(9, flip, 'e1', 'g1')
  assert.doesNotMatch(api.render(0, flip), /\bfrom\b/)
}

assert.match(source('styles/review.css'), /\.cell\.from\s*\{\s*background:\s*#f6f68c/)
assert.match(source('styles/review.css'), /\.cell\.dark\.from\s*\{\s*background:\s*#bdcc55/)

const qgd = api.start('1. d4 d5 2. c4 e6 3. Nc3 Nf6').book[6]
assert.match(qgd, /Queen's Gambit Declined/)
assert.equal(api.start('1. d4 Nf6 2. c4 e6 3. Nc3 d5').book[6], qgd)
assert.match(api.start('1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6').book[10], /Najdorf/)
assert.notEqual(api.openingKey(api.initial), api.openingKey({ ...api.initial, c: '' }))
assert.equal(api.start('1. e4 e5 2. Ke2 Ke7 3. Ke1 Ke8').book[6], null)

api.start('1. f3 e5 2. g4 Qh4#')
api.scores([30, 70, -60, 29999, -30000])
assert.equal(api.grade(3)[0], 'Blunder')
assert.notEqual(api.grade(4)[0], 'Book')

console.log('Passed opening, transposition, mate, turn, castling and square tests.')
