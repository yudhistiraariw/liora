import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { existsSync, readFileSync } from 'node:fs'
import worker from '../online/worker.mjs'
import {
  apply,
  careTools,
  coinsOf,
  emptyGame,
  grow,
  hour,
  parseHeld,
  projectState,
} from '../public/game.js'
import { chooseFish, fish, fishingBook, petAt, rods, rollFish } from '../public/companions.js'
import {
  atSpot,
  bagDialog,
  canTravel,
  chosenFish,
  hotbarSlots,
  passages,
  renderHotbar,
  restoreHeld,
} from '../public/bag.js'
import { arrival, spots } from '../public/layout.js'
import { journal, petRoom } from '../public/shore.js'

function workerFixture(t) {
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
    assert.equal(response.status, status, body.type + ':' + (body.action?.type ?? ''))
    return response.json()
  }
}

test('v12 · Save v11 lama mempertahankan rekor pancing dengan kantong awal kosong dan tiga tier joran berbobot 100%', () => {
  for (let tier = 0; tier < rods.length; tier++) {
    assert.equal(
      rods[tier].weights.reduce((a, b) => a + b, 0),
      100,
    )
    const bins = fish.map(() => 0)
    for (let i = 0; i < 100; i++) bins[chooseFish((i + 0.5) / 100, tier)]++
    assert.deepEqual(bins, rods[tier].weights)
  }
  assert.equal(rollFish(2, 0.99), 5)

  // Save lama v11 hanya menyimpan total, counts dan last (tanpa bag, rod, sales, receiverCoins, careTool).
  const legacy = {
    coins: 25,
    gifts: [],
    trips: 2,
    version: 7,
    anglers: {
      sender: { total: 4, counts: [2, 1, 0, 1, 0, 0], last: 3 },
      receiver: { total: 1, counts: [0, 0, 1, 0, 0, 0], last: 2 },
    },
  }
  const sb = fishingBook(legacy, 'sender')
  assert.equal(sb.total, 4)
  assert.deepEqual(sb.counts, [2, 1, 0, 1, 0, 0])
  assert.deepEqual(sb.bag, [0, 0, 0, 0, 0, 0])
  assert.equal(sb.rod, 0)
  assert.equal(sb.sales, 0)
  assert.equal(coinsOf(legacy, 'sender'), 25)
  assert.equal(coinsOf(legacy, 'receiver'), 0)

  // Tangkapan baru menambah rekor lama sekaligus mengisi kantong.
  apply(legacy, 'sender', { type: 'fish', round: 4, fish: 5, scene: 'strand' })
  assert.deepEqual(fishingBook(legacy, 'sender').counts, [2, 1, 0, 1, 0, 1])
  assert.deepEqual(fishingBook(legacy, 'sender').bag, [0, 0, 0, 0, 0, 1])
  assert.throws(() => apply(legacy, 'sender', { type: 'fish', round: 5, fish: 0, scene: 'boathouse' }))
  assert.throws(() => apply(legacy, 'sender', { type: 'fish', round: 5, fish: 9, scene: 'strand' }))
})

test('v12 · Jual ikan terpisah dompet per peran, rekor buku tetap utuh dan transaksi ganda ditolak', () => {
  const state = emptyGame()
  // Pengirim menangkap 2 Teri Perak (4) & 1 Koi Bintang (60).
  apply(state, 'sender', { type: 'fish', round: 0, fish: 0, scene: 'strand' })
  apply(state, 'sender', { type: 'fish', round: 1, fish: 0, scene: 'strand' })
  apply(state, 'sender', { type: 'fish', round: 2, fish: 5, scene: 'strand' })
  // Penerima menangkap 1 Pari Bulan (32) & 1 Ikan Kupu Senja (18).
  apply(state, 'receiver', { type: 'fish', round: 0, fish: 4, scene: 'strand' })
  apply(state, 'receiver', { type: 'fish', round: 1, fish: 3, scene: 'strand' })

  // Di luar pondok ditolak.
  assert.throws(() =>
    apply(state, 'sender', { type: 'sellFish', scene: 'strand', sale: 0, fish: 0, count: 1 }),
  )
  // Jual 1 Teri Perak (4 koin) untuk pengirim.
  apply(state, 'sender', { type: 'sellFish', scene: 'boathouse', sale: 0, fish: 0, count: 1 })
  assert.equal(coinsOf(state, 'sender'), 4)
  assert.equal(coinsOf(state, 'receiver'), 0)
  assert.deepEqual(fishingBook(state, 'sender').bag, [1, 0, 0, 0, 0, 1])
  assert.deepEqual(fishingBook(state, 'sender').counts, [2, 0, 0, 0, 0, 1])

  // Transaksi ganda dengan nomor sale sama ditolak tanpa mengubah saldo/kantong.
  assert.throws(() =>
    apply(state, 'sender', { type: 'sellFish', scene: 'boathouse', sale: 0, fish: 0, count: 1 }),
  )
  assert.equal(coinsOf(state, 'sender'), 4)

  // Stok kurang atau jumlah tidak valid ditolak.
  assert.throws(() =>
    apply(state, 'sender', { type: 'sellFish', scene: 'boathouse', sale: 1, fish: 0, count: 2 }),
  )
  assert.throws(() =>
    apply(state, 'sender', { type: 'sellFish', scene: 'boathouse', sale: 1, fish: 0, count: 0 }),
  )

  // Jual semua sisa pengirim: 1 Teri (4) + 1 Koi Bintang (60) = +64 -> 68 koin.
  apply(state, 'sender', { type: 'sellFish', scene: 'boathouse', sale: 1, all: true })
  assert.equal(coinsOf(state, 'sender'), 68)
  assert.deepEqual(fishingBook(state, 'sender').bag, [0, 0, 0, 0, 0, 0])
  assert.deepEqual(fishingBook(state, 'sender').counts, [2, 0, 0, 0, 0, 1])
  assert.throws(() =>
    apply(state, 'sender', { type: 'sellFish', scene: 'boathouse', sale: 2, all: true }),
  )

  // Jual semua penerima masuk ke receiverCoins (32 + 18 = 50), tidak menyentuh coins pengirim.
  apply(state, 'receiver', { type: 'sellFish', scene: 'boathouse', sale: 0, all: true })
  assert.equal(coinsOf(state, 'receiver'), 50)
  assert.equal(coinsOf(state, 'sender'), 68)
  assert.deepEqual(fishingBook(state, 'receiver').counts, [0, 0, 0, 1, 1, 0])
  assert.deepEqual(fishingBook(state, 'receiver').bag, [0, 0, 0, 0, 0, 0])
})

test('v12 · Upgrade joran bertahap per peran di Pondok Pancing dan menolak lompatan atau klik ganda', () => {
  const state = emptyGame()
  state.coins = 140
  state.receiverCoins = 39

  // Penerima kurang 1 koin untuk tier 1 (40) -> ditolak tanpa memotong saldo.
  assert.throws(() => apply(state, 'receiver', { type: 'upgradeRod', scene: 'boathouse', tier: 1 }))
  assert.equal(state.receiverCoins, 39)
  assert.equal(fishingBook(state, 'receiver').rod, 0)

  // Pengirim tidak boleh upgrade di luar pondok atau melompat ke tier 2.
  assert.throws(() => apply(state, 'sender', { type: 'upgradeRod', scene: 'strand', tier: 1 }))
  assert.throws(() => apply(state, 'sender', { type: 'upgradeRod', scene: 'boathouse', tier: 2 }))
  assert.equal(state.coins, 140)

  // Upgrade 0 -> 1 (40 koin) sukses, klik ganda tier 1 ditolak.
  apply(state, 'sender', { type: 'upgradeRod', scene: 'boathouse', tier: 1 })
  assert.equal(state.coins, 100)
  assert.equal(fishingBook(state, 'sender').rod, 1)
  assert.throws(() => apply(state, 'sender', { type: 'upgradeRod', scene: 'boathouse', tier: 1 }))

  // Upgrade 1 -> 2 (95 koin) sukses -> sisa 5 koin; tier 3 ditolak.
  apply(state, 'sender', { type: 'upgradeRod', scene: 'boathouse', tier: 2 })
  assert.equal(state.coins, 5)
  assert.equal(fishingBook(state, 'sender').rod, 2)
  assert.throws(() => apply(state, 'sender', { type: 'upgradeRod', scene: 'boathouse', tier: 3 }))
  assert.equal(fishingBook(state, 'receiver').rod, 0)
})

test('v12 · Memberi makan Miso pakai ikan mengurangi kantong, menjaga rekor buku dan mencegah aksi ganda', () => {
  const state = emptyGame()
  apply(state, 'sender', { type: 'fish', round: 0, fish: 0, scene: 'strand' })
  apply(state, 'receiver', { type: 'fish', round: 0, fish: 4, scene: 'strand' })

  // Mulai perawatan di jam 1 lalu tunggu 20 jam agar stat turun cukup dalam untuk verifikasi bonus.
  apply(state, 'sender', { type: 'tend', task: 'rest', turn: 0 }, hour)
  const before = petAt(state, 21 * hour)

  // Tidak boleh memberi makan dari dalam pondok atau ikan yang tidak dimiliki.
  assert.throws(() =>
    apply(state, 'sender', { type: 'feedFish', scene: 'boathouse', fish: 0, turn: 1 }, 21 * hour),
  )
  assert.throws(() =>
    apply(state, 'sender', { type: 'feedFish', scene: 'strand', fish: 3, turn: 1 }, 21 * hour),
  )

  // Pengirim suapi Teri Perak (+38 eat, +12 play), turn berbagi urutan dengan tend.
  apply(state, 'sender', { type: 'feedFish', scene: 'strand', fish: 0, turn: 1 }, 21 * hour)
  assert.equal(fishingBook(state, 'sender').bag[0], 0)
  assert.equal(fishingBook(state, 'sender').counts[0], 1)
  assert.equal(state.cat.levels.eat, Math.min(100, before.levels.eat + 38))
  assert.equal(state.cat.levels.play, Math.min(100, before.levels.play + 12))
  assert.deepEqual(state.cat.last, { task: 'eat', role: 'sender', at: 21 * hour, fish: 0 })

  // Pengulangan turn yang sama ditolak.
  assert.throws(() =>
    apply(state, 'sender', { type: 'feedFish', scene: 'strand', fish: 0, turn: 1 }, 21 * hour),
  )

  // Penerima suapi Pari Bulan (Epik: +50 eat, +22 play) dari kamar.
  const beforeR = petAt(state, 41 * hour)
  apply(state, 'receiver', { type: 'feedFish', scene: 'room', fish: 4, turn: 0 }, 41 * hour)
  assert.equal(fishingBook(state, 'receiver').bag[4], 0)
  assert.equal(fishingBook(state, 'receiver').counts[4], 1)
  assert.equal(state.cat.levels.eat, Math.min(100, beforeR.levels.eat + 50))
  assert.equal(state.cat.levels.play, Math.min(100, beforeR.levels.play + 22))
  assert.deepEqual(state.cat.last, { task: 'eat', role: 'receiver', at: 41 * hour, fish: 4 })
})

test('v12 · Upgrade alat rawat penerima memperlambat penguapan/keruh, mendukung rawat ringkas dan anti-genangan pot', () => {
  const state = emptyGame()
  state.coins = 50
  state.receiverCoins = 160

  // Pengirim tidak bisa upgrade alat rawat; penerima harus di toko bunga.
  assert.throws(() => apply(state, 'sender', { type: 'upgradeCare', scene: 'florist', tier: 1 }))
  assert.throws(() => apply(state, 'receiver', { type: 'upgradeCare', scene: 'room', tier: 1 }))
  assert.throws(() => apply(state, 'receiver', { type: 'upgradeCare', scene: 'florist', tier: 2 }))

  // Kirim 1 buket & 1 pot lalu buka.
  const bouquetId = '1111111111111111'
  const potId = '2222222222222222'
  apply(state, 'sender', {
    type: 'send',
    scene: 'florist',
    id: bouquetId,
    kind: 0,
    stems: [{ x: 50, y: 26, f: 0 }],
  })
  apply(state, 'sender', {
    type: 'send',
    scene: 'florist',
    id: potId,
    kind: 2,
    stems: [{ x: 50, y: 26, f: 0 }],
  })
  apply(state, 'receiver', { type: 'open', id: bouquetId, zone: 420 }, hour)
  apply(state, 'receiver', { type: 'open', id: potId, zone: 420 }, hour)

  // Rawat ringkas ditolak sebelum tier 2.
  assert.throws(() =>
    apply(state, 'receiver', { type: 'care', id: potId, quick: true }, 2 * hour),
  )

  // Upgrade 0 -> 1 (45 koin) -> 2 (110 koin) memakai receiverCoins saja.
  apply(state, 'receiver', { type: 'upgradeCare', scene: 'florist', tier: 1 })
  assert.equal(state.careTool, 1)
  assert.equal(state.receiverCoins, 115)
  assert.throws(() => apply(state, 'receiver', { type: 'upgradeCare', scene: 'florist', tier: 1 }))

  apply(state, 'receiver', { type: 'upgradeCare', scene: 'florist', tier: 2 })
  assert.equal(state.careTool, 2)
  assert.equal(state.receiverCoins, 5)
  assert.equal(careTools[2].evap, 0.8)

  // Buket masih terbungkus -> rawat ringkas ditolak sampai bungkus dibuka.
  assert.throws(() =>
    apply(state, 'receiver', { type: 'care', id: bouquetId, quick: true }, 2 * hour),
  )
  apply(state, 'receiver', { type: 'care', id: bouquetId }, 2 * hour)
  assert.equal(state.gifts.find((g) => g.id === bouquetId).packed, false)
  // Setelah terbuka bungkusnya, rawat ringkas diperbolehkan.
  apply(state, 'receiver', { type: 'care', id: bouquetId, quick: true }, 10 * hour)

  // Pot dengan Embun Liora (tier 2): menyiram saat air 66 tidak meluap > 90 (berhenti aman di <= 82).
  apply(state, 'receiver', { type: 'care', id: potId, quick: true }, 2 * hour)
  const pot = state.gifts.find((g) => g.id === potId)
  assert.equal(pot.careTier, 2)
  assert.ok(pot.water >= 78 && pot.water <= 82)
  // Disiram lagi saat air 82 tidak menaikkan air jadi tergenang.
  apply(state, 'receiver', { type: 'care', id: potId, quick: true }, 2 * hour + 1000)
  assert.equal(pot.water, 82)

  // Bandingkan penguapan & kekeruhan selama 24 jam antara vas tier 0 vs tier 2.
  const baseVase = {
    id: 'a',
    kind: 1,
    opened: 1,
    last: 1,
    zone: 420,
    place: 1,
    packed: false,
    water: 96,
    stale: 0,
    stems: [{ f: 0, x: 50, y: 26, wear: 0, roots: 0, bloom: 0, wilt: false }],
  }
  const upgradedVase = structuredClone({ ...baseVase, careTier: 2 })
  grow(baseVase, 1 + 24 * hour)
  grow(upgradedVase, 1 + 24 * hour)
  assert.ok(upgradedVase.water > baseVase.water)
  assert.ok(upgradedVase.stale < baseVase.stale)
})

test('v12 · Server menyaring data privat penerima termasuk careTier dan memvalidasi presence.held per peran', async (t) => {
  const post = workerFixture(t)
  const a = await post({ type: 'create' })
  const b = await post({ type: 'join', code: a.code })
  const act = ({ token }, action, status = 200) => post({ type: 'action', token, action }, status)

  // Pengirim beli & kirim 1 pot, penerima mancing Koi Bintang (60), jual di pondok, upgrade alat rawat tier 1 (45), rawat pot.
  await act(a, { type: 'pay', trip: 0, tip: 5 })
  const id = '3333333333333333'
  await act(a, {
    type: 'send',
    scene: 'florist',
    id,
    kind: 2,
    stems: [{ x: 50, y: 26, f: 0 }],
  })
  await act(b, { type: 'fish', round: 0, fish: 5, scene: 'strand' })
  await act(b, { type: 'sellFish', scene: 'boathouse', sale: 0, all: true })
  await act(b, { type: 'upgradeCare', scene: 'florist', tier: 1 })
  await act(b, { type: 'open', id, zone: 420 })
  await act(b, { type: 'care', id })
  await act(a, { type: 'fish', round: 0, fish: 0, scene: 'strand' })

  // Respons pengirim tidak membocorkan receiverCoins, careTool, careTier hadiah, atau anglers.receiver.
  const senderView = await post({ type: 'read', token: a.token })
  assert.equal(senderView.game.receiverCoins, undefined)
  assert.equal(senderView.game.careTool, undefined)
  assert.equal(senderView.game.gifts[0].careTier, undefined)
  assert.equal(senderView.game.anglers?.receiver, undefined)
  assert.equal(senderView.game.anglers?.sender?.total, 1)

  // Respons penerima menyimpan saldo & alat rawatnya sendiri, tanpa anglers.sender.
  const receiverView = await post({ type: 'read', token: b.token })
  assert.equal(receiverView.game.receiverCoins, 15)
  assert.equal(receiverView.game.careTool, 1)
  assert.equal(receiverView.game.gifts[0].careTier, 1)
  assert.equal(receiverView.game.anglers?.sender, undefined)
  assert.equal(receiverView.game.anglers?.receiver?.total, 1)

  // Presence di boathouse dengan held item: pengirim boleh pegang joran/ikan, dilarang pegang alat rawat.
  const pos = { p: [500, 620], facing: [0, false], scene: 'boathouse', emote: null }
  await post({ type: 'presence', token: a.token, position: { ...pos, held: { kind: 'care', tier: 0 } } }, 400)
  await post({ type: 'presence', token: a.token, position: { ...pos, held: { kind: 'rod', tier: 9 } } }, 400)
  await post({ type: 'presence', token: a.token, position: { ...pos, held: { kind: 'fish', id: 6 } } }, 400)
  await post({ type: 'presence', token: a.token, position: { ...pos, held: { kind: 'rod', tier: 1, extra: 1 } } }, 400)

  // Kompatibilitas klien lama (tanpa field held) -> held tersimpan null.
  await post({ type: 'presence', token: a.token, position: pos })
  const seenLegacy = await post({
    type: 'presence',
    token: b.token,
    position: { ...pos, held: { kind: 'care', tier: 1 } },
  })
  assert.equal(seenLegacy.partner.held, null)

  // Pengirim melihat item yang dipegang penerima di lokasi sama; mengganti held langsung tersinkron.
  const seenCare = await post({
    type: 'presence',
    token: a.token,
    position: { ...pos, held: { kind: 'fish', id: 5 } },
  })
  assert.deepEqual(seenCare.partner.held, { kind: 'care', tier: 1 })
  const seenFish = await post({
    type: 'presence',
    token: b.token,
    position: { ...pos, held: { kind: 'rod', tier: 2 } },
  })
  assert.deepEqual(seenFish.partner.held, { kind: 'fish', id: 5 })
  const seenRod = await post({
    type: 'presence',
    token: a.token,
    position: { ...pos, held: null },
  })
  assert.deepEqual(seenRod.partner.held, { kind: 'rod', tier: 2 })

  // Helper parseHeld & projectState juga sinkron dengan server.mjs.
  assert.equal(parseHeld(undefined, 'sender'), null)
  assert.equal(parseHeld({ kind: 'care', tier: 1 }, 'sender'), undefined)
  assert.deepEqual(parseHeld({ kind: 'care', tier: 2 }, 'receiver'), { kind: 'care', tier: 2 })
  const projected = projectState(
    {
      coins: 10,
      receiverCoins: 99,
      careTool: 2,
      gifts: [
        {
          id: 'x',
          kind: 1,
          opened: 1,
          last: 1,
          zone: 420,
          place: 1,
          packed: false,
          water: 96,
          stale: 0,
          careTier: 2,
          stems: [{ f: 0, x: 50, y: 26, wear: 0, roots: 0, bloom: 0, wilt: false }],
        },
      ],
      anglers: { sender: { total: 1 }, receiver: { total: 2 } },
    },
    'sender',
    1 + 12 * hour,
  )
  assert.equal(projected.receiverCoins, undefined)
  assert.equal(projected.careTool, undefined)
  assert.equal(projected.gifts[0].careTier, undefined)
  assert.equal(projected.anglers.receiver, undefined)
  assert.ok(projected.gifts[0].water < 96)
})

test('v12 · Hotbar menampilkan slot alat per peran, jumlah stok ikan dan status pegang aktif', () => {
  const state = emptyGame()
  state.careTool = 2
  apply(state, 'sender', { type: 'fish', round: 0, fish: 2, scene: 'strand' })
  apply(state, 'sender', { type: 'fish', round: 1, fish: 2, scene: 'strand' })
  apply(state, 'receiver', { type: 'fish', round: 0, fish: 5, scene: 'strand' })

  assert.equal(chosenFish([0, 0, 2, 0, 0, 0], null, null), 2)
  assert.equal(chosenFish([0, 1, 2, 0, 0, 0], null, 1), 1)
  assert.equal(chosenFish([0, 1, 2, 0, 0, 0], { kind: 'fish', id: 2 }, 1), 2)
  assert.equal(chosenFish([0, 0, 0, 0, 0, 0], null, 2), null)

  // Pengirim: 3 slot (joran, ikan, tas); Penerima: 4 slot (joran, alat rawat, ikan, tas).
  const senderSlots = hotbarSlots({ state, role: 'sender', held: { kind: 'fish', id: 2 } })
  assert.deepEqual(
    senderSlots.map((s) => s.key),
    ['rod', 'fish', 'bag'],
  )
  assert.equal(senderSlots[1].active, true)
  assert.equal(senderSlots[1].count, 2)

  const receiverSlots = hotbarSlots({ state, role: 'receiver', held: { kind: 'care', tier: 2 } })
  assert.deepEqual(
    receiverSlots.map((s) => s.key),
    ['rod', 'care', 'fish', 'bag'],
  )
  assert.equal(receiverSlots[1].active, true)
  assert.match(renderHotbar({ state, role: 'receiver', held: { kind: 'care', tier: 2 } }), /data-act="slot:care"/)
  assert.match(renderHotbar({ state, role: 'receiver', held: null }), /data-act="bag:pocket"/)
})

test('v12 · Dialog Tas & Buku serta petRoom sadar lokasi, bebas teleport dan mendukung suapi ikan di tangan', () => {
  const state = emptyGame()
  state.receiverCoins = 42
  apply(state, 'receiver', { type: 'fish', round: 0, fish: 5, scene: 'strand' })

  const ui = {
    state,
    role: 'receiver',
    now: 50000,
    held: { kind: 'fish', id: 5 },
    scene: 'plaza',
    button: (key, label) => '<button data-act="' + key + '">' + label + '</button>',
    chip: (key, label) => '<button data-act="' + key + '">' + label + '</button>',
    dialog: (id, title, html) => {
      ui.id = id
      ui.html = html
    },
  }

  // Di Desa (bukan pantai), Buku Pancing tidak menampilkan tombol kembali memancing (no teleport).
  bagDialog({ ...ui, tab: 'pocket' })
  assert.match(ui.html, /42 koin/)
  assert.match(ui.html, /Koi Bintang ×1/)
  assert.match(ui.html, /holdFish:5">Lepas/)

  bagDialog({ ...ui, tab: 'book' })
  assert.doesNotMatch(ui.html, /data-act="fishDock"/)
  journal(ui)
  assert.doesNotMatch(ui.html, /data-act="fishDock"/)

  // Di Pantai Seruni, tombol kembali memancing muncul kembali.
  bagDialog({ ...ui, scene: 'strand', tab: 'book' })
  assert.match(ui.html, /data-act="fishDock"/)

  // Di dekat Miso sambil memegang ikan, tombol langsung suapi ikan muncul.
  petRoom({ ...ui, scene: 'strand' })
  assert.match(ui.html, /data-act="feedFish:0-5">Suapi Koi Bintang/)
  apply(state, 'receiver', { type: 'feedFish', scene: 'strand', turn: 0, fish: 5 }, ui.now)
  petRoom({ ...ui, scene: 'strand', held: null, now: ui.now + 20000 })
  assert.match(ui.html, /Koi Bintang/)
})

test('v12 · Graf perpindahan fisik simetris dua arah dan melarang seluruh teleport lintas lokasi', () => {
  for (const [from, targets] of Object.entries(passages)) {
    for (const to of targets) {
      assert.equal(canTravel(from, to), true, from + ' -> ' + to)
      assert.equal(canTravel(to, from), true, to + ' -> ' + from)
    }
  }
  for (const [from, to] of [
    ['florist', 'room'],
    ['desk', 'plaza'],
    ['room', 'strand'],
    ['town', 'boathouse'],
    ['boathouse', 'town'],
    ['bakery', 'town'],
  ]) {
    assert.equal(canTravel(from, to), false, 'Teleport harus ditolak: ' + from + ' -> ' + to)
  }

  // Audit sumber kode: tidak ada pintasan Rawat Miso di Pengaturan, hujan pondok di z-index 0, aset v11-strand lama dibersihkan.
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8')
  const coast = readFileSync(new URL('../public/coast.js', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8')
  assert.doesNotMatch(app, /textButton\('pet', 'Rawat Miso'\)/)
  assert.doesNotMatch(app, /textButton\('strand', 'Pantai Seruni'\)/)
  assert.doesNotMatch(coast, /button\('visit', 'Pulang ke kamar'\)/)
  assert.doesNotMatch(coast, /button\('coast', 'Ke tepi laut'/)
  assert.match(css, /\.boathouse\)\s+\.downpour/)
  for (const mode of ['day', 'night', 'rain', 'storm']) {
    assert.equal(
      existsSync(new URL('../public/img/v11-strand-' + mode + '.png', import.meta.url)),
      false,
    )
  }
})

test('v12 · Regresi PR #7: melempar dari pasir/pondok wajib jalan ke dermaga dan Buku Pancing pulihkan pegangan', () => {
  const state = emptyGame()
  state.careTool = 2
  apply(state, 'sender', { type: 'fish', round: 0, fish: 2, scene: 'strand' })
  apply(state, 'receiver', { type: 'fish', round: 0, fish: 5, scene: 'strand' })

  // Bug 1: Posisi tiba dari Bukit maupun Pondok jauh dari titik dermaga; hanya titik dermaga yang valid.
  for (const from of ['town', 'boathouse']) {
    for (const role of ['sender', 'receiver']) {
      assert.equal(
        atSpot(arrival('strand', from, role), 'strand', 'fishDock'),
        false,
        from + ':' + role,
      )
    }
  }
  const dock = spots.strand.find(([k]) => k === 'fishDock')
  assert.equal(atSpot([dock[4], dock[5]], 'strand', 'fishDock'), true)

  // Bug 2: restoreHeld memulihkan ikan yang masih ada di kantong, melepas bila kosong, dan menghormati peran.
  assert.deepEqual(restoreHeld({ kind: 'fish', id: 2 }, state, 'sender'), { kind: 'fish', id: 2 })
  assert.equal(restoreHeld({ kind: 'fish', id: 0 }, state, 'sender'), null)
  assert.equal(restoreHeld({ kind: 'care', tier: 0 }, state, 'sender'), null)
  assert.deepEqual(restoreHeld({ kind: 'care', tier: 0 }, state, 'receiver'), { kind: 'care', tier: 2 })
  assert.deepEqual(restoreHeld({ kind: 'rod', tier: 0 }, state, 'sender'), { kind: 'rod', tier: 0 })

  // Setelah endFishing() memulihkan ikan di tangan, journal() menampilkan tombol Lepas (bukan Pegang).
  const restored = restoreHeld({ kind: 'fish', id: 2 }, state, 'sender')
  let rendered = ''
  journal({
    state,
    role: 'sender',
    held: restored,
    scene: 'strand',
    button: (key, label) => '<button data-act="' + key + '">' + label + '</button>',
    dialog: (_, __, html) => {
      rendered = html
    },
  })
  assert.match(rendered, /data-act="holdFish:2">Lepas/)

  // Audit urutan di app.js: fishDock wajib mendekati dermaga dulu; journalFish & openBag memanggil endFishing() dulu.
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8')
  assert.match(
    app,
    /case 'fishDock':[\s\S]*screen === 'bag' \|\| !atSpot\(walking\?\.position\?\.p, 'strand', 'fishDock'\)[\s\S]*close\(\)[\s\S]*walking\?\.approach\('fishDock'\)[\s\S]*return castAtDock\(\)/,
  )
  assert.match(
    app,
    /case 'journalFish':\s*endFishing\(\)\s*if \(scene === 'strand'\) return journal\(shoreActivity\(\)\)/,
  )
  assert.match(app, /function openBag\([^)]*\)\s*\{\s*endFishing\(\)/)
})

test('v12 · Polesan PR #7: deskripsi ikan di Buku Pancing, tombol pantai, hotbar mendatar & metadata Android v12', () => {
  const state = emptyGame()
  apply(state, 'receiver', { type: 'fish', round: 0, fish: 5, scene: 'strand' })

  for (const species of fish) {
    assert.equal(typeof species.note, 'string')
    assert.ok(species.note.length >= 20, species.name)
  }

  let bagHtml = ''
  bagDialog({
    state,
    role: 'receiver',
    held: null,
    scene: 'strand',
    tab: 'book',
    button: (key, label) => '<button data-act="' + key + '">' + label + '</button>',
    chip: (key, label) => '<button data-act="' + key + '">' + label + '</button>',
    dialog: (_, __, html) => {
      bagHtml = html
    },
  })
  assert.match(bagHtml, /Pembawa harapan bagi dua hati yang terpisah jarak/)
  assert.match(bagHtml, /Belum tertangkap di dermaga/)
  assert.match(bagHtml, /data-act="fishDock">Ke dermaga/)

  const coast = readFileSync(new URL('../public/coast.js', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8')
  const manifest = readFileSync(new URL('../android/AndroidManifest.xml', import.meta.url), 'utf8')
  const buildSh = readFileSync(new URL('../android/build.sh', import.meta.url), 'utf8')
  const androidReadme = readFileSync(new URL('../android/README.md', import.meta.url), 'utf8')

  assert.doesNotMatch(coast, /Kembali ke kota/)
  assert.match(coast, /Kembali ke pantai/)
  assert.match(
    css,
    /@media \(max-height: 600px\) and \(orientation: landscape\)\s*\{\s*\.hotbar\s*\{[\s\S]*left: var\(--space\);[\s\S]*top: 114px;[\s\S]*bottom: auto;/,
  )
  assert.match(manifest, /android:versionCode="14"/)
  assert.match(manifest, /android:versionName="12\.0\.0"/)
  assert.match(buildSh, /file=android\/build\/Liora-v12\.0\.apk/)
  assert.match(androidReadme, /kode versi 14/)
  assert.match(androidReadme, /Liora-v12\.0\.apk/)
})
