/* Usage: node scripts/build-book.cjs path-to-chess-openings
   Input: CC0 lichess-org/chess-openings @ 468fab651fdf9d85683f1536b60a90c069b45c32 */
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const source = rel => fs.readFileSync(path.join(root, rel), 'utf8')
const { parse, openingKey } = new Function(
  `${source('src/core/chess.js')}\n${source('src/core/openings.js')}\nreturn { parse, openingKey }`
)()

const table = Object.create(null)
let lines = 0

for (const volume of 'abcde') {
  const text = fs.readFileSync(path.join(process.argv[2], `${volume}.tsv`), 'utf8')
  for (const row of text.trim().split(/\r?\n/).slice(1)) {
    const [eco, name, pgn] = row.split('\t')
    if (!name || !pgn) throw Error(`Bad row: ${row}`)

    const game = parse(pgn)
    for (let i = 1; i < game.positions.length; i++) {
      const key = openingKey(game.positions[i])
      const entry = (table[key] ??= [i])
      entry[0] = Math.max(entry[0], i)
      if (i === game.moves.length && (!entry[2] || name.length < entry[2].length)) {
        entry[1] = eco
        entry[2] = name
      }
    }
    lines++
  }
}

const data = Object.fromEntries(
  Object.entries(table).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
)

fs.writeFileSync(
  path.join(root, 'src/core/opening-data.js'),
  `// Generated from lichess-org/chess-openings (CC0). See scripts/build-book.cjs.\nconst openingPositions=${JSON.stringify(data).replaceAll('],', '],\n')}\n`
)

console.log(lines, 'lines,', Object.keys(data).length, 'positions')
