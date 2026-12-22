import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import worker from '../online/worker.mjs'

// Use the same SQL as the online server. Yield on each operation like the D1 binding.
function fixture(t) {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('../online/0000_pairs.sql', import.meta.url), 'utf8'))
  t.after(() => db.close())
  const env = {
    DB: {
      prepare(sql) {
        const stmt = db.prepare(sql)
        let args = []
        return {
          bind(...a) {
            args = a
            return this
          },
          async first() {
            return stmt.get(...args)
          },
          async run() {
            return stmt.run(...args)
          },
          async all() {
            return stmt.all(...args)
          },
        }
      },
    },
  }
  return async (body, status = 200) => {
    const req = new Request('https://liora.test/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const response = await worker.fetch(req, env)
    assert.equal(response.status, status, body.type)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    return response.json()
  }
}

test('Android · Satu kode hanya bisa ditukar oleh satu pasangan, token lain tidak dapat masuk', async (t) => {
  const post = fixture(t)
  const a = await post({ type: 'create' })
  assert.match(a.code, /^[0-9A-F]{10}$/)
  const b = await post({ type: 'join', code: a.code })
  assert.equal(b.role, 'receiver')
  assert.notEqual(b.token, a.token)
  assert.equal(b.code, null)
  await post({ type: 'join', code: a.code }, 400)
  await post({ type: 'read', token: a.code }, 401)
  await post({ type: 'read', token: '0'.repeat(48) }, 401)
  const state = await post({ type: 'read', token: a.token })
  assert.equal(state.code, null)
  assert(!JSON.stringify(state).includes(b.token))
  const c = await post({ type: 'create' })
  assert.equal(c.game.gifts.length, 0)
  assert.notEqual(c.token, a.token)
  await post({ type: 'action', token: b.token, action: { type: 'pay', trip: 0, tip: 5 } }, 400)
  await post({ type: 'action', token: a.token, action: { type: 'collect', round: 0, rain: true } }, 400)
  await post({ type: 'read', token: a.token, payload: 'x'.repeat(8300) }, 413)
})
test('Android · Transaksi serentak tidak menimpa progres, foto dan koleksi privat tidak dibagikan', async (t) => {
  const post = fixture(t)
  const a = await post({ type: 'create' })
  const b = await post({ type: 'join', code: a.code })
  const act = ({ token }, action, status) => post({ type: 'action', token, action }, status)
  const pay = { type: 'pay', trip: 0, tip: 5 }
  await Promise.all([act(a, pay), act(b, { type: 'collect', round: 0, rain: true })])
  await act(a, pay, 400)
  const id = 'abcdef0102030405'
  const send = { type: 'send', scene: 'florist', id, kind: 0, stems: [{ x: 50, y: 26, f: 9 }] }
  await act(a, send)
  await act(a, send, 400)
  const logged = await post({ type: 'read', token: b.token })
  assert.equal(logged.game.coins, 1)
  assert.equal(logged.game.dew, 1)
  assert.equal(logged.game.gifts[0].stems[0].f, 9)
  await act(b, { type: 'open', zone: 420, id })
  await act(b, { type: 'care', id })
  await act(b, { type: 'place', place: 2, id })
  const { game } = await post({ type: 'read', token: a.token })
  assert.equal(game.gifts[0].place, 2)
  assert.equal(game.gifts[0].sentCount, 1)
  assert.equal(game.gifts[0].packed, false)
  assert.equal(game.dew, undefined)
  assert.equal(game.petals, undefined)
})
test('Android · Posisi pasangan hanya muncul di lokasi yang sama dan hilang saat ia pergi', async (t) => {
  const post = fixture(t)
  const a = await post({ type: 'create' }),
    b = await post({ type: 'join', code: a.code })
  const ping = ({ token }, position) => post({ type: 'presence', token, position })
  const position = { p: [500, 500], facing: [1, true], scene: 'town', emote: 4 }
  await ping(a, position)
  assert.equal((await ping(b, { ...position, scene: 'room' })).partner, null)
  assert.equal((await ping(b, position)).partner.emote, 4)
  await ping(a, null)
  assert.equal((await ping(b, position)).partner, null)
  await post({ type: 'presence', token: a.token, position: { ...position, p: [-1, 2] } }, 400)
})
