import test from 'node:test'
import assert from 'node:assert/strict'
import { apply, emptyGame, hour } from '../public/game.js'
import { chooseFish, fish, fishingBook, petAt } from '../public/companions.js'
import { floors, spots, arrival } from '../public/layout.js'
import { route, onFloor } from '../public/walk.js'

test('Setiap ikan dapat diperoleh sesuai bobot dan buku pancing terpisah menurut peran', () => {
  const bins = fish.map(() => 0)
  for (let i = 0; i < 100; i++) bins[chooseFish((i + 0.5) / 100)]++
  assert.deepEqual(
    bins,
    fish.map((f) => f.weight),
  )
  const state = emptyGame()
  for (const role of ['sender', 'receiver']) {
    apply(state, role, { type: 'fish', round: 0 })
    assert.throws(() => apply(state, role, { type: 'fish', round: 0 }))
    assert.equal(
      fishingBook(state, role).counts.reduce((a, b) => a + b),
      1,
    )
  }
  assert.equal(state.version, 2)
})
test('Kedua peran merawat Miso yang sama setelah offline dan aksi ulang tidak menambah perawatan', () => {
  const state = emptyGame()
  apply(state, 'sender', { type: 'tend', task: 'eat', turn: 0 }, hour)
  const before = petAt(state, 2 * hour)
  apply(state, 'receiver', { type: 'tend', task: 'play', turn: 0 }, 2 * hour)
  assert.equal(state.cat.levels.eat, 90)
  assert.ok(state.cat.levels.play > before.levels.play)
  assert.ok(state.cat.levels.rest < before.levels.rest)
  assert.throws(() => apply(state, 'sender', { type: 'tend', task: 'eat', turn: 0 }))
  assert.equal(petAt(state, 1e6 * hour).levels.eat, 0)
  assert.equal(JSON.parse(JSON.stringify(state)).cat.last.role, 'receiver')
})
test('Dermaga, Miso dan jalan pulang dapat dicapai dari kedua titik kedatangan', () => {
  for (const role of ['sender', 'receiver']) {
    const start = arrival('strand', 'town', role)
    for (const spot of spots.strand) {
      const dest = spot.slice(4, 6)
      assert.deepEqual(onFloor(dest, floors.strand), dest)
      assert.deepEqual(route(start, dest, floors.strand).at(-1), dest)
    }
  }
})
