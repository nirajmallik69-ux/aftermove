const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { Script } = require('node:vm')
const { stage, verify } = require('./site.cjs')
const engine = require('./stockfish.json')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

// Catch missing references even when development happens on a case-insensitive disk.
function checkPath(rel) {
  let dir = root
  for (const segment of rel.split(path.sep).filter(Boolean)) {
    assert.ok(fs.readdirSync(dir).includes(segment), 'Missing or mis-cased path ' + rel)
    dir = path.join(dir, segment)
  }
}

for (const dir of ['.', 'docs', '.github', 'audio']) {
  for (const file of fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.md'))) {
    const md = read(path.join(dir, file))
    for (const [, link] of md.matchAll(/(?:\]\(|<img src=")([^)"\s]+)/g)) {
      if (/^https?:\/\//.test(link)) continue
      const [target, section] = link.split('#')
      const rel = path.join(dir, target || file)
      checkPath(rel)
      if (section) {
        const headings = [...read(rel).matchAll(/^#+ (.+)$/gm)]
        assert.ok(headings.some(([, title]) => title.toLowerCase().replaceAll(' ', '-') === section), link)
      }
    }
  }
}

const loader = read('src/engine/setup.js')
assert.ok(loader.includes(engine.version))
assert.ok(loader.includes(engine.files['stockfish-19-single.wasm']))
for (const file of Object.keys(engine.files)) {
  assert.match(engine.files[file], /^[a-f0-9]{64}$/)
  assert.throws(() => verify(Buffer.from('truncated'), file), /SHA-256 mismatch/)
}

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'aftermove-test-'))
try {
  const clean = path.join(scratch, 'clean')
  const files = stage(clean)
  const html = fs.readFileSync(path.join(clean, 'index.html'), 'utf8')
  assert.ok(!html.includes('data-recordings'))
  assert.ok(!fs.existsSync(path.join(clean, 'audio')))
  const scripts = []
  for (const [, url] of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g)) {
    const name = url.split('?')[0]
    assert.ok(files.includes(name), 'Missing build asset ' + name)
    checkPath(path.normalize(name))
    if (name.endsWith('.js')) scripts.push(name)
  }
  assert.equal(scripts.at(-1), 'src/app.js')
  new Script(scripts.map(read).join('\n'))
  new Script(read('src/engine/offline.js'))
  assert.ok(files.includes('src/engine/offline.js'))
  assert.ok(files.includes('styles/mobile.css'))
  assert.ok(!files.some(f => /^(scripts|docs|\.github)\//.test(f)))
  const hosted = path.join(scratch, 'hosted')
  const hostedFiles = stage(hosted, true)
  assert.ok(fs.readFileSync(path.join(hosted, 'index.html'), 'utf8').includes('data-recordings'))
  const cues = [...read('src/ui/audio.js').matchAll(/: '([\w-]+-[a-f0-9]{7})'/g)]
  assert.ok(cues.length > 0)
  for (const [, name] of cues) assert.ok(hostedFiles.includes('audio/' + name + '.mp3'), name)
} finally {
  fs.rmSync(scratch, { recursive: true, force: true })
}
console.log('Passed documentation, script, engine pin and distribution checks.')
