// This endpoint only exchanges game data. Photos and weather locations stay on the device.
import { apply, emptyGame, parseHeld, projectState } from '../public/game.js'
import { floors } from '../public/layout.js'
import { worldSize } from '../public/district.js'

const randomId = (size) =>
  Array.from(crypto.getRandomValues(new Uint8Array(size)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
const validToken = (key) => typeof key === 'string' && /^[a-f0-9]{48}$/.test(key)
const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
}
const reply = (data, status = 200) => Response.json(data, { headers, status })
const fail = (error, status = 400) => reply({ error }, status)
const denied = () => fail('Sesi pasangan tidak ditemukan.', 401)
const columns = 'sender, receiver, code, game, revision'
function view(pair, key) {
  const role = pair.sender === key ? 'sender' : 'receiver'
  const now = Date.now()
  const game = projectState(JSON.parse(pair.game), role, now)
  return reply({ token: key, role, code: pair.code, game, now })
}

const sameHeld = (a, b) =>
  a === b || (!!a && !!b && a.kind === b.kind && a.tier === b.tier && a.id === b.id)

function positionOf(input, role) {
  const { scene, p, facing, emote = null, held: rawHeld = null } = input || {}
  const held = parseHeld(rawHeld, role)
  if (
    typeof scene !== 'string' ||
    !Object.hasOwn(floors, scene) ||
    held === undefined ||
    !Array.isArray(p) ||
    p.length !== 2 ||
    !p.every((v, i) => Number.isFinite(v) && v >= 0 && v <= worldSize(scene)[i]) ||
    !Array.isArray(facing) ||
    ![0, 1, 2].includes(facing[0]) ||
    typeof facing[1] !== 'boolean' ||
    (emote !== null && (!Number.isInteger(emote) || emote < 0 || emote >= 6))
  )
    return null
  return { scene, p, facing: [facing[0], facing[1]], emote, held, time: Date.now() }
}
async function presence(db, key, body) {
  // Store only the most recent in-game position, never a trail. Do not rewrite game saves.
  const pair = await db
    .prepare(
      'SELECT sender, receiver, sender_position, receiver_position FROM pairs WHERE sender=? OR receiver=?',
    )
    .bind(key, key)
    .first()
  if (!pair) return denied()
  const sender = key === pair.sender
  const role = sender ? 'sender' : 'receiver'
  const here = body.position === null ? null : positionOf(body.position, role)
  if (!here && body.position !== null) return fail('Posisi tidak valid.')
  if (!pair.receiver) return reply({ partner: null })
  const own = sender ? 'sender_position' : 'receiver_position'
  const other = JSON.parse((sender ? pair.receiver_position : pair.sender_position) || 'null')
  const last = JSON.parse(pair[own] || 'null')
  if (
    !here ||
    !last ||
    here.time - last.time > 2200 ||
    here.scene !== last.scene ||
    here.emote !== last.emote ||
    !sameHeld(here.held, last.held ?? null) ||
    here.p.some((v, i) => v !== last.p[i]) ||
    here.facing.some((v, i) => v !== last.facing[i])
  )
    await db
      .prepare('UPDATE pairs SET ' + own + '=? WHERE sender=?')
      .bind(here ? JSON.stringify(here) : null, pair.sender)
      .run()
  return reply({
    partner:
      here && other && other.scene === here.scene && Date.now() - other.time < 5500 ? other : null,
  })
}
async function api(db, body) {
  const { type, code, token, action } = body
  if (type === 'create') {
    const key = randomId(24)
    const invite = randomId(5).toUpperCase()
    const pair = await db
      .prepare('INSERT INTO pairs(sender,code,game) VALUES(?,?,?) RETURNING ' + columns)
      .bind(key, invite, JSON.stringify(emptyGame()))
      .first()
    return view(pair, key)
  }
  if (type === 'join') {
    if (typeof code !== 'string' || !/^[0-9A-F]{10}$/.test(code))
      return fail('Periksa 10 karakter kode pasangan.')
    const key = randomId(24)
    const pair = await db
      .prepare(
        'UPDATE pairs SET receiver=?,code=NULL WHERE code=? AND receiver IS NULL RETURNING ' + columns,
      )
      .bind(key, code)
      .first()
    return pair ? view(pair, key) : fail('Kode salah atau sudah digunakan.')
  }
  if (!validToken(token)) return denied()
  if (type === 'presence') return presence(db, token, body)
  if (type !== 'action' && type !== 'read') return fail('Permintaan tidak dikenal.')
  // Retry a concurrent edit against the latest state to preserve both players' changes.
  for (let tries = 0; tries < 4; tries++) {
    const pair = await db
      .prepare('SELECT ' + columns + ' FROM pairs WHERE sender=? OR receiver=?')
      .bind(token, token)
      .first()
    if (!pair) return denied()
    if (type === 'read') return view(pair, token)
    const state = JSON.parse(pair.game)
    const role = pair.sender === token ? 'sender' : 'receiver'
    try {
      apply(state, role, action)
    } catch (e) {
      return fail(e.constructor === Error ? e.message : 'Aksi tidak valid.')
    }
    const save = JSON.stringify(state)
    if (save.length > 900000) return fail('Ruang simpan pasangan sudah penuh.')
    const result = await db
      .prepare(
        'UPDATE pairs SET game=?,revision=revision+1 WHERE sender=? AND revision=? RETURNING ' + columns,
      )
      .bind(save, pair.sender, pair.revision)
      .first()
    if (result) return view(result, token)
  }
  return fail('Data baru saja berubah. Coba lagi.', 409)
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    try {
      if (request.method === 'GET' && (path === '/' || path === '/health')) {
        await env.DB.prepare('SELECT revision FROM pairs LIMIT 0').all()
        return reply({ game: 'Liora', status: 'online', version: 12 })
      }
      if (path !== '/api' || request.method !== 'POST') return fail('Gunakan aplikasi Liora.', 404)
      if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json')
        return fail('Gunakan JSON.', 415)
      if (Number(request.headers.get('Content-Length')) > 8192)
        return fail('Pesan terlalu panjang.', 413)
      const text = await request.text()
      if (text.length > 8192) return fail('Pesan terlalu panjang.', 413)
      let body
      try {
        body = JSON.parse(text)
      } catch {
        return fail('Pesan tidak valid.')
      }
      if (!body || typeof body !== 'object') return fail('Data tidak valid.')
      return await api(env.DB, body)
    } catch (err) {
      console.error('Liora API', err.name, err.message?.includes('no such table') ? 'schema' : 'storage')
      return fail('Server sedang sibuk. Coba beberapa saat lagi.', 503)
    }
  },
}
