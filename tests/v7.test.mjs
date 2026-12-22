import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emptyGame, apply } from '../public/game.js'
import { arrival, floors, passage, spots } from '../public/layout.js'
import { glassPanes } from '../public/views.js'

test('Toko hanya bisa dimasuki dari alun-alun dan rak serta kasir hanya ada di dalam toko', () => {
  for (const [scene, rows] of Object.entries(spots)) {
    const actions = rows.map(([action]) => action)
    for (const name of ['hall', 'florist']) assert.equal(actions.includes(name), scene === 'plaza')
    for (const name of ['counter', 'blooms', 'buds'])
      assert.equal(actions.includes(name), scene === 'florist')
    assert.equal(actions.includes('cottage'), scene === 'town')
    assert(!actions.includes('shop'))
  }
})

test('Jalan dua arah, pintu dan joystick memindahkan pemain hanya saat menuju pintu keluar', () => {
  for (const [scene, action, y] of [
    ['town', 'plaza', 1],
    ['plaza', 'town', -1],
    ['plaza', 'bakery', -1],
    ['bakery', 'plaza', 1],
    ['town', 'visit', -1],
    ['room', 'town', -1],
    ['town', 'cottage', -1],
    ['cottage', 'town', 1],
    ['plaza', 'hall', -1],
    ['hall', 'plaza', 1],
    ['plaza', 'florist', -1],
    ['florist', 'plaza', 1],
  ]) {
    const goal = spots[scene].find((row) => row[0] === action).slice(4, 6)
    assert.equal(passage(scene, goal, y), action)
    assert.equal(passage(scene, goal, -y), undefined)
    assert.equal(passage(scene, goal, 0), undefined)
    const dest = action === 'visit' ? 'room' : action
    const start = arrival(dest, scene, 'sender')
    assert.notDeepEqual(start, arrival(dest, scene, 'receiver'))
    for (const dy of [-1, 1]) assert.equal(passage(dest, start, dy), undefined)
  }
})
test('Kedua pemain bisa masuk lagi dengan berjalan lurus setelah keluar dari bangunan', () => {
  for (const [scene, from, action] of [
    ['plaza', 'florist', 'florist'],
    ['plaza', 'hall', 'hall'],
    ['plaza', 'bakery', 'bakery'],
    ['town', 'cottage', 'cottage'],
    ['town', 'room', 'visit'],
  ]) {
    const y = spots[scene].find((row) => row[0] === action)[5]
    for (const role of ['receiver', 'sender']) {
      const [x] = arrival(scene, from, role)
      assert.equal(passage(scene, [x, y], -1), action)
    }
  }
})

test('Pembelian hanya untuk pengirim di toko, penolakan tidak menghabiskan koin', () => {
  const game = emptyGame()
  apply(game, 'sender', { type: 'pay', trip: 0, tip: 5 })
  const copy = structuredClone(game)
  const order = { type: 'send', id: 'b034aaf5ba740011', kind: 0, stems: [{ f: 0, x: 50, y: 25 }] }
  for (const scene of [undefined, 'desk', ...Object.keys(floors).filter((s) => s !== 'florist')]) {
    assert.throws(() => apply(game, 'sender', { ...order, scene }), /Masuk ke toko/)
  }
  const inside = { ...order, scene: 'florist' }
  assert.throws(() => apply(game, 'receiver', inside), /pasanganmu/)
  assert.deepEqual(game, copy)
  apply(game, 'sender', inside)
  assert(game.coins < copy.coins)
  assert.equal(game.gifts.length, 1)
  assert.equal(game.gifts[0].opened, 0)
})

test('Kaca setiap ruangan baru terbagi menjadi panel terpisah di dinding belakang', () => {
  for (const name of ['cottage', 'hall', 'florist', 'bakery']) {
    const pixels = new Set()
    for (const [x, y, w, h] of glassPanes[name]) {
      assert(x >= 0 && x + w <= 480 && y >= 0 && y + h < 100)
      for (let j = y; j < y + h; j++)
        for (let i = x; i < x + w; i++) {
          const id = j * 480 + i
          assert(!pixels.has(id))
          pixels.add(id)
        }
    }
    assert(pixels.size > 0)
  }
})
