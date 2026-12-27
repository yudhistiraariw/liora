// Shared by the offline game and the online worker. Counts and bag keep the save bounded.
export const fish = [
  {
    name: 'Teri Perak',
    rarity: 'Umum',
    weight: 38,
    price: 4,
    eat: 38,
    play: 12,
    motion: 'calm',
    note: 'Bergerombol dekat papan dermaga saat air tenang.',
  },
  {
    name: 'Belanak Pasir',
    rarity: 'Umum',
    weight: 29,
    price: 6,
    eat: 38,
    play: 12,
    motion: 'gentle',
    note: 'Berenang santai menyusuri bibir pasir pantai.',
  },
  {
    name: 'Kakap Koral',
    rarity: 'Tak biasa',
    weight: 18,
    price: 10,
    eat: 38,
    play: 12,
    motion: 'lively',
    note: 'Lincah berbalik di sela karang dekat dermaga.',
  },
  {
    name: 'Ikan Kupu Senja',
    rarity: 'Langka',
    weight: 10,
    price: 18,
    eat: 50,
    play: 22,
    motion: 'dart',
    note: 'Siripnya berkilau lembut bagai langit sore.',
  },
  {
    name: 'Pari Bulan',
    rarity: 'Epik',
    weight: 4,
    price: 32,
    eat: 50,
    play: 22,
    motion: 'glide',
    note: 'Meluncur tenang seperti layang-layang di bawah ombak.',
  },
  {
    name: 'Koi Bintang',
    rarity: 'Legendaris',
    weight: 1,
    price: 60,
    eat: 50,
    play: 22,
    motion: 'star',
    note: 'Pembawa harapan bagi dua hati yang terpisah jarak.',
  },
]

export const rods = [
  {
    name: 'Joran Bambu',
    price: 0,
    bar: 0.28,
    decay: 1,
    bounce: 0.45,
    weights: [38, 29, 18, 10, 4, 1],
  },
  {
    name: 'Joran Kayu Halus',
    price: 40,
    bar: 0.36,
    decay: 0.82,
    bounce: 0.3,
    weights: [32, 27, 20, 13, 6, 2],
  },
  {
    name: 'Joran Bintang Seruni',
    price: 95,
    bar: 0.44,
    decay: 0.65,
    bounce: 0.18,
    weights: [26, 24, 22, 15, 9, 4],
  },
]

export const care = {
  eat: { label: 'Beri makan', stat: 'Kenyang', rate: 2, frame: 1 },
  wash: { label: 'Mandikan', stat: 'Bersih', rate: 1.5, frame: 2 },
  play: { label: 'Ajak main', stat: 'Senang', rate: 2.5, frame: 3 },
  rest: { label: 'Tidurkan', stat: 'Energi', rate: 1, frame: 4 },
}

const emptyCounts = () => fish.map(() => 0)
const cleanSlots = (list) =>
  Array.isArray(list) && list.length === fish.length
    ? list.map((n) => (Number.isInteger(n) && n >= 0 ? n : 0))
    : emptyCounts()

export function fishingBook(state, role) {
  const saved = state.anglers?.[role]
  return {
    total: Number.isInteger(saved?.total) && saved.total >= 0 ? saved.total : 0,
    counts: cleanSlots(saved?.counts),
    // v11 saves keep lifetime counts while starting with an empty bag.
    bag: cleanSlots(saved?.bag),
    rod: Number.isInteger(saved?.rod) && saved.rod >= 0 && saved.rod < rods.length ? saved.rod : 0,
    sales: Number.isInteger(saved?.sales) && saved.sales >= 0 ? saved.sales : 0,
    last: saved?.last ?? null,
  }
}

export function petAt(state, now) {
  const previous = state.cat
  const hours = Math.max(0, (now - (previous?.at ?? now)) / 3600000)
  const levels = {}
  for (const [key, item] of Object.entries(care)) {
    levels[key] = Math.max(0, (previous?.levels[key] ?? 65) - hours * item.rate)
  }
  return { at: now, levels, last: previous?.last ?? null, turns: { ...previous?.turns } }
}

export function chooseFish(roll, rod = 0) {
  const weights = (rods[rod] ?? rods[0]).weights
  let percentile = roll * 100
  for (let i = 0; i < weights.length; i++) {
    percentile -= weights[i]
    if (percentile < 0) return i
  }
  return weights.length - 1
}

export function rollFish(rod = 0, roll = Math.random()) {
  return chooseFish(roll, rod)
}

export function saveCatch(state, role, action) {
  if (action.scene !== undefined && action.scene !== 'strand')
    throw Error('Memancing hanya bisa di dermaga Pantai Seruni.')
  const book = fishingBook(state, role)
  if (action.round !== book.total) throw Error('Tangkapan sudah tercatat. Buka buku pancing.')
  let index
  if (action.fish !== undefined) {
    if (!Number.isInteger(action.fish) || action.fish < 0 || action.fish >= fish.length)
      throw Error('Jenis ikan tidak dikenal.')
    index = action.fish
  } else {
    index = chooseFish(Math.random(), book.rod)
  }
  const counts = [...book.counts]
  const bag = [...book.bag]
  counts[index]++
  bag[index]++
  state.anglers ??= {}
  state.anglers[role] = {
    total: book.total + 1,
    counts,
    bag,
    rod: book.rod,
    sales: book.sales,
    last: index,
  }
}

export function sellFish(state, role, action, credit) {
  if (action.scene !== 'boathouse') throw Error('Masuk ke Pondok Pancing untuk menjual ikan.')
  const book = fishingBook(state, role)
  if (action.sale !== book.sales) throw Error('Penjualan ini sudah tercatat.')
  const bag = [...book.bag]
  let earned = 0
  if (action.all === true) {
    if (action.fish !== undefined || action.count !== undefined) throw Error('Pilihan penjualan tidak valid.')
    for (let i = 0; i < fish.length; i++) {
      earned += bag[i] * fish[i].price
      bag[i] = 0
    }
    if (earned <= 0) throw Error('Belum ada ikan di kantong untuk dijual.')
  } else {
    if (action.all !== undefined && action.all !== false) throw Error('Pilihan penjualan tidak valid.')
    const index = action.fish
    const count = action.count ?? 1
    if (!Number.isInteger(index) || index < 0 || index >= fish.length)
      throw Error('Pilih ikan dari kantongmu.')
    if (!Number.isInteger(count) || count < 1) throw Error('Jumlah ikan tidak valid.')
    if (bag[index] < count) throw Error('Ikan di kantong tidak cukup.')
    bag[index] -= count
    earned = count * fish[index].price
  }
  credit(earned)
  state.anglers ??= {}
  state.anglers[role] = {
    ...book,
    counts: [...book.counts],
    bag,
    sales: book.sales + 1,
  }
}

export function upgradeRod(state, role, action, balance, spend) {
  if (action.scene !== 'boathouse') throw Error('Masuk ke Pondok Pancing untuk meningkatkan joran.')
  const book = fishingBook(state, role)
  const next = book.rod + 1
  if (next >= rods.length) throw Error('Joranmu sudah di tingkat tertinggi.')
  if (action.tier !== next) throw Error('Tingkat joran tidak sesuai atau sudah ditingkatkan.')
  const cost = rods[next].price
  if (balance < cost) throw Error('Koin belum cukup untuk meningkatkan joran.')
  spend(cost)
  state.anglers ??= {}
  state.anglers[role] = {
    ...book,
    counts: [...book.counts],
    bag: [...book.bag],
    rod: next,
  }
}

export function feedFish(state, role, action, now) {
  if (!['strand', 'room', 'cottage'].includes(action.scene))
    throw Error('Dekati Miso untuk memberinya ikan.')
  const index = action.fish
  if (!Number.isInteger(index) || index < 0 || index >= fish.length)
    throw Error('Pilih ikan dari kantongmu.')
  const book = fishingBook(state, role)
  if (book.bag[index] < 1) throw Error('Ikan tersebut belum ada di kantongmu.')
  const pet = petAt(state, now)
  if (action.turn !== (pet.turns[role] ?? 0)) throw Error('Perawatan ini sudah tercatat.')
  const bag = [...book.bag]
  bag[index]--
  state.anglers ??= {}
  state.anglers[role] = {
    ...book,
    counts: [...book.counts],
    bag,
  }
  const catchSpec = fish[index]
  pet.levels.eat = Math.min(100, pet.levels.eat + catchSpec.eat)
  pet.levels.play = Math.min(100, pet.levels.play + catchSpec.play)
  pet.turns[role] = action.turn + 1
  pet.last = { task: 'eat', role, at: now, fish: index }
  state.cat = pet
}

export function tendCat(state, role, action, now) {
  if (!Object.hasOwn(care, action.task)) throw Error('Pilih cara merawat Miso.')
  const pet = petAt(state, now)
  if (action.turn !== (pet.turns[role] ?? 0)) throw Error('Perawatan ini sudah tercatat.')
  pet.levels[action.task] = Math.min(100, pet.levels[action.task] + 27)
  if (action.task === 'play') pet.levels.rest = Math.max(0, pet.levels.rest - 4)
  pet.turns[role] = action.turn + 1
  pet.last = { task: action.task, role, at: now }
  state.cat = pet
}
