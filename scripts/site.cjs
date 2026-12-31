// Build the static site with built-in Node modules only.
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const { createHash } = require('node:crypto')
const { setTimeout: delay } = require('node:timers/promises')
const engine = require('./stockfish.json')
const root = path.resolve(__dirname, '..')
const output = path.join(root, 'dist')
const cache = path.join(root, '.cache', engine.version)

function verify(bytes, file) {
  const hash = createHash('sha256').update(bytes).digest('hex')
  if (hash !== engine.files[file]) throw Error('SHA-256 mismatch for ' + file)
  return bytes
}

async function download(file) {
  const cached = path.join(cache, file)
  if (fs.existsSync(cached)) return verify(fs.readFileSync(cached), file)
  const url = 'https://github.com/nmrugg/stockfish.js/releases/download/v' + engine.version + '/' + file
  console.log('Downloading', file)
  let bytes
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(180000) })
      if (!response.ok) throw Error(file + ' HTTP ' + response.status)
      bytes = Buffer.from(await response.arrayBuffer())
      break
    } catch (err) {
      if (attempt === 3) throw err
      await delay(attempt * 1000)
    }
  }
  verify(bytes, file)
  fs.mkdirSync(cache, { recursive: true })
  fs.writeFileSync(cached, bytes)
  return bytes
}

// Use the entry point as the asset list. Workers load outside the document.
function assets(html, recordings) {
  const files = ['LICENSE', 'THIRD_PARTY.md', 'src/engine/offline.js']
  for (const [, file] of html.matchAll(/(?:src|href)="((?:src|styles)\/[\w./-]+\.(?:js|css))(?:\?[^"]*)?"/g)) {
    if (file.split('/').includes('..')) throw Error('Unexpected path ' + file)
    files.push(file)
  }
  if (recordings) {
    for (const file of fs.readdirSync(path.join(root, 'audio'))) {
      if (/^[\w-]+\.mp3$/.test(file)) files.push('audio/' + file)
    }
  }
  return files
}

function stage(dir, recordings = false) {
  let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  if (!recordings) html = html.replace(' data-recordings', '')
  const files = assets(html, recordings)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), html)
  for (const file of files) {
    const dest = path.join(dir, file)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(path.join(root, file), dest)
  }
  return ['index.html', ...files]
}

function serve(dir, files) {
  const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
    '.mp3': 'audio/mpeg', '.wasm': 'application/wasm' }
  const server = http.createServer((req, res) => {
    const name = req.url.split('?')[0].slice(1) || 'index.html'
    if (!files.includes(name)) return res.writeHead(404).end()
    const file = path.join(dir, name)
    res.writeHead(200, {
      'Content-Type': mime[path.extname(name)] || 'text/plain',
      'Content-Length': fs.statSync(file).size,
      'Cache-Control': 'no-cache'
    })
    if (req.method === 'HEAD') return res.end()
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res)
  })
  server.listen(8000, '127.0.0.1', () => console.log('Open http://127.0.0.1:8000/'))
  return server
}

async function build() {
  const names = Object.keys(engine.files)
  const data = await Promise.all(names.map(download))
  // dist is generated. Never replace an unrelated directory or a symlink.
  if (fs.existsSync(output)) {
    if (!fs.lstatSync(output).isDirectory() || !fs.existsSync(path.join(output, '.aftermove-build'))) {
      throw Error('Move the existing dist path aside before building.')
    }
    fs.rmSync(output, { recursive: true })
  }
  fs.mkdirSync(output)
  fs.writeFileSync(path.join(output, '.aftermove-build'), '')
  const files = stage(output, process.argv.includes('--recordings'))
  names.forEach((file, i) => fs.writeFileSync(path.join(output, file), data[i]))
  console.log('Verified Stockfish.js ' + engine.version + ' and built dist/')
  if (process.argv.includes('--serve')) serve(output, [...files, ...names])
}

module.exports = { verify, stage, serve }
if (require.main === module) build().catch(err => {
  console.error(err.message, err.cause?.message || '')
  process.exitCode = 1
})
