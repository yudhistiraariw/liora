import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emptyGame, apply, hour, grow } from '../public/game.js'

const id = '09eabbccef009afe'
const t = Date.UTC(2026, 0, 1, 6)
function giftGame(kind = 0) {
  const game = emptyGame()
  apply(game, 'sender', { type: 'pay', trip: 0, tip: 0 }, t)
  apply(game, 'sender', { type: 'send', scene: 'florist', kind, id, stems: [{ f: 0, x: 50, y: 25 }] }, t)
  return game
}
const open = (game) => apply(game, 'receiver', { type: 'open', zone: 0, id }, t)
test('Buket tersegel tidak menua dan bisa dipindahkan dari bungkus ke vas', () => {
  const game = giftGame()
  const gift = game.gifts[0]
  assert.equal(grow(gift, t + 90 * hour).water, 35)
  open(game)
  assert.equal(gift.packed, true)
  assert.throws(() => apply(game, 'sender', { type: 'care', id }, t))
  apply(game, 'receiver', { type: 'care', id }, t + hour)
  assert.equal(gift.packed, false)
  assert.equal(gift.water, 96)
  assert.equal(gift.stale, 0)
  assert.equal(gift.stems[0].wear, 1)
})
test('Buket v2 yang sudah dibuka tetap di vas. Buket lama yang belum dibuka bisa dibuka bungkusnya', () => {
  const game = giftGame()
  const g = game.gifts[0]
  delete g.packed
  g.water = 96
  open(game)
  assert.equal(g.packed, true)
  delete g.packed
  g.water = 73
  open(game)
  assert.equal(g.water, 73)
  assert.ok(!g.packed)
})
test('Pengirim tidak bisa mengambil hadiah. Satu putaran dihitung sekali. Bingkai punya ambang kelopak.', () => {
  const game = emptyGame()
  const rain = { type: 'collect', rain: true, round: 0 }
  assert.throws(() => apply(game, 'sender', rain))
  apply(game, 'receiver', rain)
  assert.equal(game.dew, 1)
  assert.equal(game.petals, 12)
  assert.throws(() => apply(game, 'receiver', rain))
  const unlock = { type: 'frame', index: 2 }
  assert.throws(() => apply(game, 'receiver', unlock))
  apply(game, 'receiver', { type: 'collect', rain: false, round: 1 })
  apply(game, 'receiver', unlock)
  assert.equal(game.frame, 2)
  assert.equal(game.petals, 18)
  assert.equal(game.dew, 1)
  for (let round = 2; round < 9; round++) apply(game, 'receiver', { ...rain, round })
  assert.equal(game.dew, 5)
})
for (const kind of [1, 2]) {
  test('Embun mengurangi penguapan selama 12 jam untuk ' + (kind === 1 ? 'vas' : 'pot'), () => {
    const game = giftGame(kind)
    open(game)
    const g = game.gifts[0]
    const baseline = structuredClone(g)
    game.dew = 2
    apply(game, 'receiver', { type: 'dew', id }, t)
    assert.throws(() => apply(structuredClone(game), 'receiver', { type: 'dew', id }, t + hour))
    assert.equal(game.dew, 1)
    const start = g.water
    grow(g, t + 12 * hour)
    grow(baseline, t + 12 * hour)
    assert(Math.abs((start - g.water) * 2 - (start - baseline.water)) < 1e-7)
    const extra = g.water - baseline.water
    grow(g, t + 24 * hour)
    grow(baseline, t + 24 * hour)
    assert(Math.abs(g.water - baseline.water - extra) < 1e-7)
    assert.equal(g.stems[0].wear, 24)
  })
}
test('Hujan, kondisi mendung dan pergantian fase mengikuti data kota dan jam perangkat', async () => {
  const data = {
    'liora.location': '{"name":"Bandung"}',
    'liora.weather': JSON.stringify({ at: Date.now(), sunrise: 349, sunset: 1090, weather: 'rain' }),
  }
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: (key) => data[key] },
    configurable: true,
  })
  const { condition, climate } = await import('../public/climate.js')
  assert.equal(condition({ weather_code: 63 }), 'rain')
  assert.equal(condition({ weather_code: 3, showers: 0.5 }), 'rain')
  assert.equal(condition({ weather_code: 3 }), 'cloud')
  assert.equal(condition({ weather_code: 85, precipitation: 1 }), 'snow')
  assert.equal(condition({ weather_code: 95 }), 'storm')
  assert.equal(climate(new Date(2026, 0, 1, 5, 48)).night, true)
  assert.equal(climate(new Date(2026, 0, 1, 5, 49)).phase, 'dawn')
  assert.equal(climate(new Date(2026, 0, 1, 12)).rain, true)
  assert.equal(climate(new Date(2026, 0, 1, 18, 8)).phase, 'dusk')
  assert.equal(climate(new Date(2026, 0, 1, 18, 10)).night, true)
  delete globalThis.localStorage
})
