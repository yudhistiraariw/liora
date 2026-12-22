import test from 'node:test'
import assert from 'node:assert/strict'
import { arrangement, Music, trackName } from '../public/music.js'
import { precipitation } from '../public/weather.js'
import { onFloor, route } from '../public/walk.js'

const theme = (place, phase, weather, screen) =>
  arrangement(place, screen, { phase, weather, rain: ['storm', 'rain'].includes(weather) })

test('Tema Android mengikuti lokasi, cuaca, waktu dan aktivitas', () => {
  const variants = [
    ['dawn', 'clear', 'dawn'],
    ['day', 'clear', 'day'],
    ['dusk', 'clear', 'dusk'],
    ['night', 'clear', 'night'],
    ['day', 'cloud', 'cloud'],
    ['day', 'storm', 'rain'],
    ['night', 'rain', 'rainnight'],
  ]
  for (const [phase, weather, suffix] of variants) {
    assert.equal(trackName(theme('plaza', phase, weather)), 'plaza_' + suffix)
    assert.equal(trackName(theme('florist', phase, weather)), 'shop_' + suffix)
    assert.equal(trackName(theme('town', phase, weather, 'ride')), 'ride_' + suffix)
    assert.equal(trackName(theme('room', phase, weather, 'care')), 'desk_' + suffix)
  }
})

test('Pemutar Android menerima perubahan saja dan menghormati tombol suara', (t) => {
  const mixes = [],
    cues = []
  const bridge = { mix: (...a) => mixes.push(a), chime: (...a) => cues.push(a) }
  globalThis.window = { LioraAudio: bridge }
  globalThis.document = new EventTarget()
  t.after(() => {
    delete globalThis.document
    delete globalThis.window
  })
  const sound = new Music(true, { music: 41, rain: 100, effects: 55 })
  const a = theme('plaza', 'day', 'storm')
  sound.update(a)
  assert.equal(mixes.length, 0)
  document.dispatchEvent(new Event('pointerdown'))
  for (let i = 0; i < 120; i++) {
    sound.update({ ...a })
    sound.volume()
  }
  assert.deepEqual(mixes, [['plaza_rain', 41, 100, 55, false]])
  sound.update(theme('room', 'night', 'storm'))
  assert.deepEqual(mixes.at(-1), ['room_rainnight', 41, 78, 55, true])
  sound.chime([660, 880])
  sound.setSound(false)
  sound.chime([440])
  assert.deepEqual(cues, [
    [660, 0],
    [880, 85],
  ])
  assert.deepEqual(mixes.at(-1), ['room_rainnight', 0, 0, 0, true])
  sound.setSound(true)
  sound.update(theme('room', 'night', 'clear'))
  assert.deepEqual(mixes.at(-1), ['room_night', 41, 0, 55, true])
})

test('Badai tetap penuh di desa dengan maksimal tujuh panggilan stroke per gambar', () => {
  let strokes = 0,
    drops = 0,
    splashes = 0
  const ctx = {
    save() {},
    scale() {},
    beginPath() {},
    moveTo() {},
    restore() {},
    stroke() {
      strokes++
    },
    lineTo(x, y) {
      assert.ok(Number.isFinite(x + y))
      drops++
    },
    ellipse() {
      splashes++
    },
  }
  precipitation(ctx, 840, 560, 'clear', 1, 'plaza')
  assert.equal(strokes + drops + splashes, 0)
  precipitation(ctx, 840, 560, 'storm', 2, 'plaza')
  assert.ok(strokes > 0 && strokes <= 7)
  assert.ok(drops >= 1000 && splashes > 0)
})

test('Rute berulang mengitari celah sempit dan menjaga batas lantai', () => {
  const floor = [
    [0, 0],
    [100, 0],
    [100, 100],
    [51, 100],
    [51, 5],
    [50, 5],
    [50, 100],
    [0, 100],
  ]
  const a = [10, 95],
    b = [90, 95]
  assert.deepEqual(route(a, b, floor), [[50, 5], [51, 5], b])
  assert.deepEqual(route(b, a, floor), [[51, 5], [50, 5], a])
  assert.deepEqual(route(a, [10, -5], floor), [[10, 0]])
  assert.deepEqual(onFloor([50.7, 94], floor), [51, 94])
})
