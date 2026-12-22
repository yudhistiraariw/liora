import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { flowers, flowerCell } from '../public/flowers.js'
import { maxStems, byCount, appendStem, layout } from '../public/bouquet.js'
import { apply, emptyGame, price, growthArt, hour } from '../public/game.js'
import { flowerSheet } from '../art/blossoms.mjs'

const id = 'abcdef0123456789'
const send = (stems, kind = 0) => ({ type: 'send', id, stems, kind, scene: 'florist' })
const game = () => ({ ...emptyGame(), coins: 500 })
const open = { type: 'open', id, zone: 420 }

test('Rak baru mempertahankan urutan sembilan pilihan lama dan menerima ketiga bentuk hadiah', () => {
  assert.equal(flowers.length, 24)
  assert.deepEqual(
    flowers.slice(0, 9).map((f) => f.name),
    [
      'Mawar merah',
      'Bunga matahari',
      'Tulip merah muda',
      'Hortensia merah muda',
      'Daisy putih',
      'Anemon ungu',
      'Hortensia biru',
      'Mawar merah muda persik',
      'Marigold jingga',
    ],
  )
  assert.equal(flowers[9].name, 'Lili putih')
  assert.equal(new Set(flowers.map((f) => f.name)).size, 24)
  assert.equal(new Set(flowers.map((f) => f.text)).size, 24)
  for (const [f, item] of flowers.entries()) {
    assert(item.meaning && item.text && item.source.startsWith('https://'))
    assert(
      item.price >= 8 &&
        item.price <= 15 &&
        item.days > 0 &&
        item.thirst > 0 &&
        [0, 1, 2].includes(item.light),
    )
    for (const kind of [0, 1, 2]) {
      const state = game()
      apply(state, 'sender', send([{ f, x: 50, y: 26 }], kind), hour)
      assert.equal(state.coins, 500 - item.price)
      const g = state.gifts[0]
      assert.equal(g.opened, 0)
      apply(state, 'receiver', open, 10 * hour)
      assert.equal(g.stems[0].wear, 0)
      assert.equal(!!byCount(g), kind === 0)
      assert.equal(growthArt(g, g.stems[0]), kind ? 'buds' : 'flowers')
      // Refill vases and unwrap bouquets. A moist pot does not need more water yet.
      apply(
        state,
        'receiver',
        kind === 2 ? { type: 'place', place: 1, id } : { type: 'care', id },
        23 * hour,
      )
      assert.equal(growthArt(g, g.stems[0]), kind ? 'opening' : 'flowers')
      apply(state, 'receiver', { type: 'place', place: 1, id }, 41 * hour)
      assert.equal(growthArt(g, g.stems[0]), 'flowers')
      assert(!g.stems[0].wilt)
    }
  }
})

test('45 gambar baru berbeda, tidak terpotong dan cocok dengan sumber seni dan posisi di rak', () => {
  const cells = new Set()
  const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8')
  const unpack = (b) => inflateSync(b.subarray(41, 41 + b.readUInt32BE(33)))
  for (const [age, stage] of ['buds', 'opening', 'flowers'].entries()) {
    const file = 'v9-' + stage + '.png'
    const png = readFileSync(new URL('../public/img/' + file, import.meta.url))
    const art = flowerSheet(age)
    assert(css.includes('url(img/' + file + ')'))
    assert.deepEqual(unpack(png), unpack(art.png()))
    for (let n = 0; n < 24; n++) {
      const frame = flowerCell(n, stage)
      if (n < 9) {
        assert.deepEqual(frame, { name: stage, columns: 3, row: Math.floor(n / 3), col: n % 3 })
        continue
      }
      assert.equal(frame.name + '.png', file)
      assert.equal(frame.columns, 5)
      assert.equal(frame.row * 5 + frame.col, n - 9)
      const x = frame.col * 160,
        y = frame.row * 160
      const cell = art.data.slice(y, y + 160).map((row) => row.slice(x, x + 160))
      assert(
        cell.every((row, y) => row.every((p, x) => p === '.' || (x > 0 && y > 0 && x < 159 && y < 159))),
      )
      assert(cell.flat().filter((p) => p !== '.').length > 500)
      cells.add(JSON.stringify(cell))
    }
  }
  assert.equal(cells.size, 45)
})

test('Dua belas jumlah punya pesan berbeda, termasuk buket campuran dan susunan manual', () => {
  const meanings = new Set(),
    stems = []
  assert.equal(maxStems, 12)
  assert.equal(byCount({ stems }), null)
  for (let i = 0; i < maxStems; i++) {
    assert(appendStem(stems, i + 8))
    const note = byCount({ stems })
    meanings.add(note.meaning)
    assert(note.line)
    assert.equal(note.count, i + 1)
    const state = game()
    apply(state, 'sender', send(stems))
    assert.equal(state.coins, 500 - price(stems))
    assert.deepEqual(byCount(state.gifts[0]), note)
    assert.equal(new Set(stems.map((s) => s.x + ',' + s.y)).size, i + 1)
  }
  assert.equal(meanings.size, 12)
  assert(!appendStem(stems, 1))
  stems.splice(2)
  stems[0].x = 73.5
  const before = structuredClone(stems)
  while (stems.length < 12) appendStem(stems, 9, true)
  assert.deepEqual(stems.slice(0, 2), before)
  assert.equal(new Set(stems.map((s) => s.x + ',' + s.y)).size, 12)
  const ids = stems.map((s) => s.f)
  layout(stems)
  assert.deepEqual(
    stems.map((s) => s.f),
    ids,
  )
  assert.notEqual(stems[0].x, 73.5)
})

test('Tangkai ke-13, jenis tak dikenal, kuncup ganda dan saldo kurang ditolak tanpa potongan koin', () => {
  const stem = { f: 9, x: 50, y: 26 }
  for (const action of [
    send(Array(13).fill(stem)),
    send([{ ...stem, f: 24 }]),
    send([stem, stem], 1),
    send([stem, stem], 2),
    send(Array(12).fill(stem)),
  ]) {
    const state = { ...game(), coins: 150 }
    const before = structuredClone(state)
    assert.throws(() => apply(state, 'sender', action))
    assert.deepEqual(state, before)
  }
})

test('Arti asli tetap sama setelah tangkai dipindah, disimpan atau dilepas, termasuk di sisi pengirim', () => {
  const state = game()
  const stems = []
  for (const f of [18, 18, 9]) appendStem(stems, f)
  apply(state, 'sender', send(stems), hour)
  apply(state, 'receiver', open, 2 * hour)
  const gift = state.gifts[0],
    note = byCount(gift)
  assert.equal(note.meaning, 'Aku cinta kamu')
  apply(state, 'receiver', { type: 'move', id, i: 0, x: 39, y: 40 }, 2 * hour)
  for (let j = 0; j <= 48; j += 12) apply(state, 'receiver', { type: 'care', id }, (j + 2) * hour)
  apply(state, 'receiver', { type: 'keep', id, i: 0 }, 51 * hour)
  apply(state, 'receiver', { type: 'discard', id, i: 1 }, 51 * hour)
  assert.deepEqual(byCount(gift), note)
  const filtered = gift.stems.filter((s) => !s.removed)
  assert.equal(filtered.length, 1)
  assert(!filtered[0].wilt)
  assert.deepEqual(byCount({ ...gift, stems: filtered, sentCount: 3 }), note)
})
