// Shared by the offline game and the online worker. Counts keep the save bounded.
export const fish = [
  { name: 'Teri Perak', rarity: 'Umum', weight: 38 },
  { name: 'Belanak Pasir', rarity: 'Umum', weight: 29 },
  { name: 'Kakap Koral', rarity: 'Tak biasa', weight: 18 },
  { name: 'Ikan Kupu Senja', rarity: 'Langka', weight: 10 },
  { name: 'Pari Bulan', rarity: 'Epik', weight: 4 },
  { name: 'Koi Bintang', rarity: 'Legendaris', weight: 1 },
]

export const care = {
  eat: { label: 'Beri makan', stat: 'Kenyang', rate: 2, frame: 1 },
  wash: { label: 'Mandikan', stat: 'Bersih', rate: 1.5, frame: 2 },
  play: { label: 'Ajak main', stat: 'Senang', rate: 2.5, frame: 3 },
  rest: { label: 'Tidurkan', stat: 'Energi', rate: 1, frame: 4 },
}

export function fishingBook(state, role) {
  return state.anglers?.[role] ?? { total: 0, counts: fish.map(() => 0), last: null }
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

export function chooseFish(roll) {
  let percentile = roll * 100
  for (let i = 0; i < fish.length; i++) {
    percentile -= fish[i].weight
    if (percentile < 0) return i
  }
  return fish.length - 1
}

export function saveCatch(state, role, action) {
  const book = fishingBook(state, role)
  if (action.round !== book.total) throw Error('Tangkapan sudah tercatat. Buka buku pancing.')
  const index = chooseFish(Math.random())
  const counts = [...book.counts]
  counts[index]++
  state.anglers ??= {}
  state.anglers[role] = { total: book.total + 1, counts, last: index }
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
