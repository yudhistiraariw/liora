import { feedFish, fish, rods, saveCatch, sellFish, tendCat, upgradeRod } from './companions.js'
import { flowers } from './flowers.js'
import { maxStems } from './bouquet.js'

export const emptyGame = () => ({ coins: 0, gifts: [], trips: 0, version: 0 })
export const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
export const price = (stems) => stems.reduce((sum, stem) => sum + flowers[stem.f].price, 0)
export const active = (stem) => !stem.removed
export const hour = 3600000
export const frameCosts = [0, 6, 18, 36]
export const careTools = [
  { name: 'Alat Rawat Sederhana', price: 0, evap: 1, stale: 1, speed: 1 },
  { name: 'Alat Rawat Tembaga', price: 45, evap: 0.9, stale: 0.8, speed: 1.35 },
  { name: 'Alat Rawat Embun Liora', price: 110, evap: 0.8, stale: 0.65, speed: 1.6 },
]
export const coinsOf = (state, role) =>
  role === 'receiver' ? (state.receiverCoins ?? 0) : (state.coins ?? 0)

function addCoins(state, role, delta) {
  if (role === 'receiver') state.receiverCoins = (state.receiverCoins ?? 0) + delta
  else state.coins = (state.coins ?? 0) + delta
}

function check(ok, message = 'Pilihan tidak tersedia.') {
  if (!ok) throw new Error(message)
}

function checkPoint({ x, y }) {
  check(Number.isFinite(x) && x >= 15 && x <= 85 && Number.isFinite(y) && y >= 15 && y <= 52)
}

// Filter a parsed game state before sending it to a player, keeping recipient upgrades and private
// inventories hidden from the other role while keeping flower freshness accurate.
export function projectState(game, role, now = Date.now()) {
  if (game.anglers) {
    delete game.anglers[role === 'sender' ? 'receiver' : 'sender']
    if (!Object.keys(game.anglers).length) delete game.anglers
  }
  if (role === 'sender') {
    for (const k of ['petals', 'dew', 'frame', 'rounds', 'receiverCoins', 'careTool'])
      delete game[k]
    for (const g of game.gifts) {
      if (g.opened && g.careTier) grow(g, now)
      delete g.careTier
      // Keep the original bouquet message without sharing the recipient's keepsakes.
      g.sentCount = g.stems.length
      g.stems = g.stems.filter((s) => !s.removed)
    }
  }
  return game
}

// Validate the transient held item sent through presence. Returns null when empty or undefined on error.
export function parseHeld(held, role) {
  if (held === undefined || held === null) return null
  if (typeof held !== 'object' || Array.isArray(held)) return undefined
  const keys = Object.keys(held)
  if (keys.length !== 2) return undefined
  if (held.kind === 'rod') {
    if (!Number.isInteger(held.tier) || held.tier < 0 || held.tier >= rods.length) return undefined
    return { kind: 'rod', tier: held.tier }
  }
  if (held.kind === 'fish') {
    if (!Number.isInteger(held.id) || held.id < 0 || held.id >= fish.length) return undefined
    return { kind: 'fish', id: held.id }
  }
  if (held.kind === 'care') {
    if (
      role !== 'receiver' ||
      !Number.isInteger(held.tier) ||
      held.tier < 0 ||
      held.tier >= careTools.length
    )
      return undefined
    return { kind: 'care', tier: held.tier }
  }
  return undefined
}

// Integrate from the last action, never from the last render.
// Time is shared. Light exposure uses the recipient's offset at opening.
export function grow(gift, now) {
  if (!gift.opened || now <= gift.last) return gift
  const pot = gift.kind === 2
  const tier = careTools[gift.careTier ?? 0] ?? careTools[0]
  const stems = gift.stems.filter(active)
  const thirst = stems.reduce((sum, s) => sum + flowers[s.f].thirst, 0)
  const end = Math.min(now, gift.last + 90 * 24 * hour)
  while (gift.last < end && stems.length) {
    const cooling = gift.dewUntil > gift.last
    const dt = Math.min(1, ((cooling ? Math.min(end, gift.dewUntil) : end) - gift.last) / hour)
    const time = (gift.last / hour + gift.zone / 60) % 24
    const daylight = time >= 6 && time < 18
    const bright = daylight && gift.place === 2
    const heat = daylight ? [0.8, 1, 1.9][gift.place] : 0.62
    const use = pot ? 0.83 * thirst : 0.8 + 0.15 * thirst
    gift.water = Math.max(0, gift.water - dt * heat * use * tier.evap * (cooling ? 0.5 : 1))
    gift.stale += dt * heat * tier.stale
    for (const s of stems) {
      const spec = flowers[s.f]
      const dry = gift.water < (pot ? 19 : 7)
      const rot = pot && gift.water > 90
      const dirty = !pot && gift.stale > 55
      const poorLight = pot && daylight && (gift.place === 0 || (bright && spec.light === 1))
      const stress =
        (dry ? 6 : 0) +
        (dirty ? 0.9 : 0) +
        (rot ? 2 : 0) +
        (poorLight ? 1 : 0) +
        (bright && !pot ? 1.3 : 0)
      s.wear += dt * (1 + stress)
      if (pot) s.roots = clamp(s.roots + dt * (stress ? stress : -0.45), 0, 200)
      if (!dry && !poorLight && !rot && !dirty) s.bloom += dt
      if (s.wear >= spec.days * 24 * (pot ? 1.65 : 1) || s.roots >= 200) s.wilt = true
    }
    gift.last += dt * hour
  }
  gift.last = now
  return gift
}

export function growthArt(gift, s) {
  if (!gift.kind || s.bloom >= 30) return 'flowers'
  return s.bloom < 12 ? 'buds' : 'opening'
}

export function stage(gift, s) {
  if (s.wilt) return 'Layu'
  if (gift.water <= (gift.kind === 2 ? 19 : 7)) return 'Terkulai'
  return { buds: 'Kuncup', opening: 'Mulai terbuka', flowers: 'Mekar' }[growthArt(gift, s)]
}

export function apply(state, role, action, now = Date.now()) {
  check(action && typeof action === 'object', 'Aksi tidak dikenal.')
  const { type, id } = action
  if (['fish', 'tend', 'sellFish', 'upgradeRod', 'feedFish'].includes(type)) {
    check(role === 'sender' || role === 'receiver')
    if (type === 'fish') saveCatch(state, role, action)
    else if (type === 'tend') tendCat(state, role, action, now)
    else if (type === 'sellFish') sellFish(state, role, action, (n) => addCoins(state, role, n))
    else if (type === 'upgradeRod')
      upgradeRod(state, role, action, coinsOf(state, role), (n) => addCoins(state, role, -n))
    else feedFish(state, role, action, now)
    state.version++
    return
  }
  check(role === (['pay', 'send'].includes(type) ? 'sender' : 'receiver'), 'Aksi ini milik pasanganmu.')
  if (type === 'pay') {
    check([0, 2, 5].includes(action.tip))
    check(action.trip === state.trips, 'Upah sudah diterima.')
    state.coins += 10 + action.tip
    state.trips++
  } else if (type === 'collect') {
    // Like courier tips, the mini-game result is determined on the player's device.
    check(
      action.round === (state.rounds ?? 0) && typeof action.rain === 'boolean',
      'Putaran sudah selesai.',
    )
    state.rounds = action.round + 1
    state.petals = (state.petals ?? 0) + (action.rain ? 12 : 6)
    if (action.rain) state.dew = Math.min(5, (state.dew ?? 0) + 1)
  } else if (type === 'frame') {
    check(Number.isInteger(action.index) && (state.petals ?? 0) >= frameCosts[action.index])
    state.frame = action.index
  } else if (type === 'upgradeCare') {
    check(action.scene === 'florist', 'Masuk ke toko bunga untuk meningkatkan alat rawat.')
    const current = state.careTool ?? 0
    const next = current + 1
    check(next < careTools.length, 'Alat rawatmu sudah di tingkat tertinggi.')
    check(action.tier === next, 'Tingkat alat rawat tidak sesuai atau sudah ditingkatkan.')
    const cost = careTools[next].price
    check(coinsOf(state, 'receiver') >= cost, 'Koin belum cukup untuk meningkatkan alat rawat.')
    addCoins(state, 'receiver', -cost)
    state.careTool = next
  } else if (type === 'send') {
    check(action.scene === 'florist', 'Masuk ke toko bunga di alun-alun lebih dulu.')
    const { kind, stems } = action
    check([0, 1, 2].includes(kind))
    check(Array.isArray(stems) && stems.length >= 1 && stems.length <= (kind === 0 ? maxStems : 1))
    check(typeof id === 'string' && /^[a-f0-9-]{16,40}$/.test(id))
    check(!state.gifts.some((g) => g.id === id), 'Hadiah ini sudah dikirim.')
    const clean = stems.map(({ f, x, y }) => {
      check(Number.isInteger(f) && !!flowers[f])
      checkPoint({ x, y })
      return { f, x, y, wear: 0, roots: 0, bloom: 0, wilt: false }
    })
    const total = price(clean)
    check(total <= state.coins, 'Koin belum cukup. Antar pesanan dulu, yuk.')
    state.coins -= total
    state.gifts.unshift({
      id,
      kind,
      stems: clean,
      opened: 0,
      place: 1,
      packed: kind === 0,
      water: kind === 2 ? 66 : kind === 0 ? 35 : 96,
      stale: 0,
    })
  } else {
    const gift = state.gifts.find((g) => g.id === id)
    check(gift, 'Hadiah belum sampai.')
    if (type === 'open') {
      if (gift.opened) return
      check(Number.isInteger(action.zone) && Math.abs(action.zone) <= 840)
      // Unopened bouquets from v2 still get the new unwrapping sequence.
      if (gift.kind === 0 && gift.packed === undefined) {
        gift.packed = true
        gift.water = 35
      }
      gift.opened = gift.last = now
      gift.zone = action.zone
    } else {
      check(gift.opened)
      grow(gift, now)
      const pot = gift.kind === 2
      const stem = gift.stems[action.i]
      switch (type) {
        case 'dew':
          check(state.dew > 0 && !gift.packed && gift.stems.some((s) => active(s) && !s.wilt))
          check(!(gift.dewUntil > now), 'Embun masih aktif.')
          gift.dewUntil = now + 12 * hour
          state.dew--
          break
        case 'care': {
          check(
            gift.stems.some((s) => active(s) && !s.wilt),
            'Bunga sudah layu.',
          )
          const toolTier = state.careTool ?? 0
          if (action.quick === true) {
            check(toolTier >= 2, 'Rawat ringkas tersedia mulai Alat Rawat Embun Liora.')
            check(!gift.packed, 'Buka bungkus buket terlebih dahulu.')
          }
          gift.packed = false
          gift.tended = now
          gift.stale = 0
          if (toolTier > 0) gift.careTier = Math.max(gift.careTier ?? 0, toolTier)
          gift.water = pot
            ? toolTier >= 2
              ? gift.water <= 82
                ? Math.min(Math.max(gift.water + 32, 78), 82)
                : gift.water
              : Math.min(gift.water + 32, 100)
            : 96
          break
        }
        case 'drain':
          check(pot)
          gift.water = Math.min(gift.water, 74)
          break
        case 'place':
          check([0, 1, 2].includes(action.place))
          gift.place = action.place
          break
        case 'move':
          check(gift.kind === 0 && stem && active(stem))
          checkPoint(action)
          stem.x = action.x
          stem.y = action.y
          break
        case 'keep':
        case 'discard':
          check(stem && stem.wilt && active(stem))
          stem.removed = type
          break
        default:
          throw new Error('Aksi tidak dikenal.')
      }
    }
  }
  state.version++
}
