import { createServer } from 'node:http'
import { statSync, existsSync, mkdirSync } from 'node:fs'
import { createReadStream } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { extname, resolve } from 'node:path'
import { randomBytes } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { worldSize } from './public/district.js'
import { floors } from './public/layout.js'
import { apply, emptyGame } from './public/game.js'

const base = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(base, 'public')
const data = resolve(base, 'data')
mkdirSync(data, { recursive: true })
const db = new DatabaseSync(resolve(data, 'liora.sqlite'))
db.exec(
  'CREATE TABLE IF NOT EXISTS pairs(sender TEXT PRIMARY KEY, receiver TEXT UNIQUE, code TEXT UNIQUE, game TEXT NOT NULL)',
)
const lookup = db.prepare('SELECT * FROM pairs WHERE sender=? OR receiver=?')
const join = db.prepare('UPDATE pairs SET receiver=?,code=NULL WHERE code=? RETURNING *')
const create = db.prepare('INSERT INTO pairs(sender,code,game) VALUES(?,?,?) RETURNING *')
const save = db.prepare('UPDATE pairs SET game=? WHERE sender=?')
const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
  '.md': 'text/plain',
  '.txt': 'text/plain',
}

// Keep presence transient. Reading flower state must never move either player.
const visitors = new Map()
function sharePresence(pair, role, position) {
  const now = Date.now()
  let room = visitors.get(pair.sender)
  if (!room) {
    room = {}
    visitors.set(pair.sender, room)
  }
  if (position) {
    const { p, facing, scene = 'room', emote = null } = position
    if (
      typeof scene !== 'string' ||
      !Object.hasOwn(floors, scene) ||
      (emote !== null && (!Number.isInteger(emote) || emote < 0 || emote >= 6)) ||
      !Array.isArray(p) ||
      p.length !== 2 ||
      !p.every(Number.isFinite) ||
      p[0] < 0 ||
      p[0] > worldSize(scene)[0] ||
      p[1] < 0 ||
      p[1] > worldSize(scene)[1] ||
      !Array.isArray(facing) ||
      ![0, 1, 2].includes(facing[0]) ||
      typeof facing[1] !== 'boolean'
    )
      throw new Error('Posisi tidak valid.')
    room[role] = { scene, p, emote, facing: [facing[0], facing[1]], time: now }
  } else delete room[role]
  const other = room[role === 'sender' ? 'receiver' : 'sender']
  return {
    partner: other && other.scene === room[role]?.scene && now - other.time < 3200 ? other : null,
  }
}
setInterval(() => {
  for (const [id, room] of visitors) {
    if (Object.values(room).every((entry) => Date.now() - entry.time > 5000)) visitors.delete(id)
  }
}, 30000).unref()

function api(body) {
  const { type, token, action, code } = body
  let key = token
  let pair
  if (type === 'create' || type === 'join') {
    key = randomBytes(24).toString('hex')
    if (type === 'create') {
      pair = create.get(key, randomBytes(5).toString('hex').toUpperCase(), JSON.stringify(emptyGame()))
    } else {
      pair = typeof code === 'string' && join.get(key, code)
      if (!pair) throw new Error('Kode salah atau sudah digunakan.')
    }
  } else {
    if (typeof key === 'string') pair = lookup.get(key, key)
    if (!pair) throw new Error('Sesi pasangan tidak ditemukan.')
  }
  const role = pair.sender === key ? 'sender' : 'receiver'
  if (type === 'presence') return sharePresence(pair, role, body.position)
  const game = JSON.parse(pair.game)
  if (type === 'action') {
    apply(game, role, action)
    save.run(JSON.stringify(game), pair.sender)
  }
  if (role === 'sender') {
    for (const k of ['petals', 'dew', 'frame', 'rounds']) delete game[k]
    for (const g of game.gifts) {
      // Keep the original bouquet message without sharing the recipient's keepsakes.
      g.sentCount = g.stems.length
      g.stems = g.stems.filter((s) => !s.removed)
    }
  }
  return { token: key, role, code: pair.code, game, now: Date.now() }
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (url.pathname === '/api' && req.method === 'POST') {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    try {
      if (req.headers['content-type'] !== 'application/json') throw new Error('Format tidak sesuai.')
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 8192) throw new Error('Pesan terlalu panjang.')
      }
      res.end(JSON.stringify(api(JSON.parse(body))))
    } catch (error) {
      res.statusCode = 400
      res.end(JSON.stringify({ error: error.message }))
    }
    return
  }
  let file = resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname))
  if (url.pathname === '/unduh') file = resolve(base, 'Liora.zip')
  if (url.pathname === '/konsep') file = resolve(base, 'Konsep.md')
  if (
    (!file.startsWith(root + '/') && !['/unduh', '/konsep'].includes(url.pathname)) ||
    !existsSync(file) ||
    !statSync(file).isFile()
  ) {
    res.writeHead(404).end()
    return
  }
  const ext = extname(file)
  res.setHeader(
    'Content-Type',
    (types[ext] || 'application/octet-stream') +
      (types[ext]?.startsWith('text') ? '; charset=utf-8' : ''),
  )
  res.setHeader('Cache-Control', ['.png', '.woff2'].includes(ext) ? 'max-age=86400' : 'no-cache')
  if (ext === '.zip') res.setHeader('Content-Disposition', 'attachment; filename="Liora.zip"')
  res.setHeader('Content-Length', statSync(file).size)
  createReadStream(file).pipe(res)
}

createServer(handle).listen(Number(process.env.PORT || 3000), '0.0.0.0')
