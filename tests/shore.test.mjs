import test from 'node:test'
import assert from 'node:assert/strict'
import { fish, fishingBook, rods } from '../public/companions.js'
import { apply, emptyGame } from '../public/game.js'
import { advanceReel, depthAt, startReel } from '../public/angling.js'
import {
  bagSummary,
  greeting,
  inspectBoathouse,
  saleAction,
  saleOffer,
  toolShop,
} from '../public/boathouse.js'
import { feedMenu, journal } from '../public/shore.js'

// care.js imports the local weather settings for its canvas art.
globalThis.localStorage = { getItem: () => null }
const { wateringLevel, careOptions } = await import('../public/care.js')
delete globalThis.localStorage

test('Keenam ikan punya lintasan sendiri dan tidak keluar dari tabung', () => {
  const paths = fish.map(({ motion }) => {
    const path = Array.from({ length: 750 }, (_, n) => depthAt(motion, n / 20, 1))
    assert(path.every((value) => value > 0 && value < 1))
    assert(path.slice(1).every((value, i) => Math.abs(value - path[i]) < 0.075))
    return path.join(',')
  })
  assert.equal(new Set(paths).size, fish.length)
})

test('Bar awal 28%, pantulan, gravitasi, dan laju meteran konsisten pada 30–120 Hz', () => {
  for (const tier of rods.keys()) {
    const trace = [30, 60, 120].map((fps) => {
      const q = startReel(3, tier, 0)
      assert.equal(q.progress, 0.28)
      assert.equal(q.rod.bar, rods[tier].bar)
      const origin = q.bottom
      for (let t = 0; t < fps * 3; t++) {
        advanceReel(q, 1 / fps, t < fps / 3)
        if (t === fps / 3 - 1) assert(q.bottom > origin)
        assert(q.bottom >= 0 && q.bottom + q.rod.bar <= 1)
      }
      return q
    })
    assert.deepEqual(trace[0], trace[1])
    assert.deepEqual(trace[1], trace[2])
    assert.equal(trace[0].bottom, 0)
    const q = startReel(0, tier, 0)
    q.bottom = 0.001
    q.speed = -0.5
    advanceReel(q, 1 / 120, false)
    assert(q.speed > 0 && q.speed < 0.5)
    assert(q.progress < 0.28 || q.rod.bar > q.target)
    const before = q.time
    advanceReel(q, 10, false)
    assert(q.time - before <= 0.101)
  }
})

test('Semua spesies bisa ditangkap dengan setiap joran. Diam atau menahan terus membuat ikan lepas', () => {
  for (const tier of rods.keys())
    for (const index of fish.keys())
      for (const mode of ['hold', 'idle', 'follow']) {
        const q = startReel(index, tier, 1)
        for (let frame = 0; frame < 30 * 20 && q.progress > 0 && q.progress < 1; frame++) {
          const press =
            mode === 'follow'
              ? q.bottom + q.rod.bar / 2 + q.speed * 0.15 < q.target
              : mode === 'hold'
          advanceReel(q, 1 / 30, press)
        }
        assert.equal(q.progress, Number(mode === 'follow'), [tier, index, mode].join(' '))
        const final = { ...q }
        advanceReel(q, 1 / 30, true)
        assert.deepEqual(q, final)
      }
})

function view(state) {
  const ui = {
    state,
    role: 'receiver',
    now: 12345,
    button: (key, label) => '<button data-act="' + key + '">' + label + '</button>',
    dialog: (id, title, html) => {
      ui.html = html
    },
  }
  return ui
}

test('Harga di peti sesuai pembayaran dan jual semua tidak menghapus rekor Buku Pancing', () => {
  const state = emptyGame()
  const ui = view(state)
  for (const [round, index] of [1, 1, 1, 5].entries())
    apply(state, ui.role, { type: 'fish', scene: 'strand', round, fish: index })
  const book = () => fishingBook(state, ui.role)
  assert.deepEqual(bagSummary(book().bag), { count: 4, price: 78 })
  inspectBoathouse('fishChest', {}, ui.dialog, ui)
  assert.match(ui.html, /Jual semua · 78 koin/)
  apply(state, ui.role, saleAction('0-1-2'))
  assert.equal(state.receiverCoins, 12)
  assert.throws(() => apply(state, ui.role, saleAction('0-1-1')))
  saleOffer(ui, 'all')
  assert.match(ui.html, /Jual · 66 koin/)
  assert.match(ui.html, /sellFish:1-all-1/)
  apply(state, ui.role, saleAction('1-all-1'))
  assert.equal(state.receiverCoins, 78)
  assert.equal(state.coins, 0)
  assert.equal(book().total, 4)
  assert.equal(book().counts[1], 3)
  assert.equal(bagSummary(book().bag).count, 0)
  assert.throws(() => saleOffer(ui, 'all'))
  journal(ui)
  assert.match(ui.html, /Rekor 3/)
  assert.doesNotMatch(ui.html, /holdFish:/)
})

test('Pak Darmo mengenali ikan dan joran. Menu Miso memakai stok dan nomor giliran sendiri', () => {
  const ui = view(emptyGame())
  const greetings = fish.map((_, id) => greeting({ rain: true }, { kind: 'fish', id }, 2))
  assert.equal(new Set(greetings).size, fish.length)
  assert.match(greeting({}, null, 1), /Kayu Halus/)
  assert.match(greeting({}, null, 2), /Bintang Seruni/)
  apply(ui.state, ui.role, { type: 'fish', scene: 'strand', round: 0, fish: 4 })
  ui.held = { kind: 'fish', id: 4 }
  journal(ui)
  assert.match(ui.html, /holdFish:4">Lepas/)
  feedMenu(ui)
  assert.match(ui.html, /feedFish:0-4/)
  assert.match(ui.html, /Kenyang \+50 · Senang \+22/)
  apply(ui.state, ui.role, { type: 'feedFish', scene: 'strand', turn: 0, fish: 4 }, ui.now)
  feedMenu(ui)
  assert.doesNotMatch(ui.html, /feedFish:/)
  assert.equal(ui.state.cat.last.fish, 4)
})

test('Rak dan toko memeriksa dompet peran, menawarkan satu tingkat berikutnya, serta menjaga akses bingkai', () => {
  const ui = view({ ...emptyGame(), coins: 999 })
  inspectBoathouse('rodRack', {}, ui.dialog, ui)
  assert.match(ui.html, /upgradeRod:1" disabled>Kurang 40 koin/)
  assert.doesNotMatch(ui.html, /upgradeRod:2/)
  toolShop(ui)
  assert.match(ui.html, /upgradeCare:1" disabled>Kurang 45 koin/)
  ui.state.receiverCoins = 155
  for (const tier of [1, 2]) {
    toolShop(ui)
    assert(ui.html.includes('upgradeCare:' + tier))
    apply(ui.state, ui.role, { type: 'upgradeCare', tier, scene: 'florist' })
  }
  toolShop(ui)
  assert.doesNotMatch(ui.html, /upgradeCare:/)
  assert.match(ui.html, /frames/)
  assert.equal(ui.state.coins, 999)
})

test('Indikator tanah cocok dengan hasil simulasi dan Rawat Ringkas hanya muncul setelah buket dibuka', () => {
  const { button } = view(emptyGame())
  const id = 'deadbeef12345678'
  const now = 123456
  for (const tier of [0, 1, 2])
    for (const water of [0, 19, 45, 50, 59, 72, 82, 83, 90, 99, 100]) {
      const state = { ...emptyGame(), coins: 50, careTool: tier }
      apply(
        state,
        'sender',
        { type: 'send', scene: 'florist', id, kind: 2, stems: [{ x: 50, y: 26, f: 0 }] },
        now,
      )
      apply(state, 'receiver', { type: 'open', id, zone: 420 }, now)
      const pot = state.gifts[0]
      pot.water = water
      const menu = careOptions(pot, tier, button)
      const after = wateringLevel(water, tier)
      assert.equal(menu.includes('quickCare'), tier === 2)
      assert.equal(menu.includes('Zona aman'), tier > 0)
      assert.equal(menu.includes('Risiko tergenang'), tier > 0 && after > 90)
      apply(state, 'receiver', { type: 'care', id, quick: tier === 2 }, now)
      assert.equal(pot.water, after)
    }
  assert.equal(careOptions({ kind: 0, packed: true }, 2, button), '')
  const vase = careOptions({ kind: 0, packed: false }, 2, button)
  assert.match(vase, /quickCare/)
  assert.doesNotMatch(vase, /Zona aman/)
})
