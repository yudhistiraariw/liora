import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arrangement, scoreStep } from '../public/music.js'
import { face, moods } from '../public/faces.js'

const locations = [
  ['town', '', 'town', false],
  ['florist', '', 'shop', true],
  ['plaza', '', 'plaza', false],
  ['boathouse', '', 'boathouse', true],
  ['bakery', '', 'bakery', true],
  ['cottage', '', 'cottage', true],
  ['hall', '', 'hall', true],
  ['room', '', 'room', true],
  ['desk', '', 'desk', true],
  ['town', 'coast', 'coast', false],
  ['town', 'ride', 'ride', false],
]
const sky = (phase, weather) => ({ phase, weather, rain: weather === 'rain' || weather === 'storm' })
test('Musik tiap lokasi punya melodi sendiri dan mengikuti cuaca serta jam setempat', () => {
  const tunes = new Set()
  for (const [scene, screen, place, inside] of locations) {
    const theme = (phase, weather) => arrangement(scene, screen, sky(phase, weather))
    const day = theme('day', 'clear')
    tunes.add(day.tune.join(''))
    assert.equal(day.place, place)
    assert.equal(day.inside, inside)
    assert(day.bpm > theme('day', 'cloud').bpm)
    assert(day.bpm > theme('day', 'rain').bpm)
    assert(day.bpm > theme('night', 'clear').bpm)
    assert.equal(theme('night', 'storm').storm, true)
    assert.equal(theme('night', 'rain').wet, true)
    assert.equal(theme('night', 'cloud').wet, false)
    assert.equal(theme('day', 'rain').lead, 'felt')
    assert.equal(theme('night', 'clear').lead, 'bell')
  }
  assert.equal(tunes.size, locations.length)
  for (const screen of ['ritual', 'opening', 'see', 'moment', 'care', 'place']) {
    assert.equal(arrangement('town', screen, sky('night', 'storm')).place, 'desk')
  }
  assert.equal(arrangement('room', 'mixer', sky('day', 'rain')).place, 'room')
})
test('Setiap aransemen punya 32 birama yang bisa diulang tanpa nilai nada atau durasi rusak', () => {
  for (const [scene, screen] of locations) {
    for (const phase of ['day', 'dawn', 'dusk', 'night']) {
      for (const weather of ['clear', 'rain', 'storm', 'mist', 'snow', 'cloud', 'unknown']) {
        const a = arrangement(scene, screen, sky(phase, weather))
        assert(a.bpm > 0)
        assert.equal(a.tune.length, 8)
        for (const bar of a.tune) assert.match(bar, /^[0-9.-]{8}$/)
        for (let n = 0; n < 256; n++) {
          for (const [voice, pitch, gain, length, offset] of scoreStep(a, n)) {
            assert(['bell', 'bass', 'harp', 'felt', 'strings', 'reed'].includes(voice))
            assert(Number.isInteger(pitch) && pitch >= 24 && pitch <= 96)
            assert(gain > 0 && gain < 1 && length > 0 && length <= 8 && offset >= 0 && offset < 1)
          }
        }
        assert.deepEqual(scoreStep(a, 0), scoreStep(a, 256))
      }
    }
  }
})
test('Pengirim dan penerima masing-masing punya enam wajah berbeda', () => {
  const unique = new Set()
  for (const role of ['sender', 'receiver']) moods.forEach((_, n) => unique.add(face(role, n)))
  assert.equal(moods.length, 6)
  assert.equal(unique.size, 12)
})
test('Langit hujan dan badai tetap mendung baik saat siang maupun malam', async () => {
  const data = { 'liora.location': '{"name":"Bandung"}' }
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: (key) => data[key] },
    configurable: true,
  })
  try {
    for (const weather of ['clear', 'rain', 'storm', 'cloud', 'mist', 'snow']) {
      data['liora.weather'] = JSON.stringify({ at: Date.now(), weather })
      const { climate } = await import('../public/climate.js?' + weather)
      for (const hour of [2, 12]) {
        const current = climate(new Date(2026, 0, 1, hour, 59))
        assert.equal(current.night, hour === 2)
        assert.equal(current.overcast, weather !== 'clear')
        assert.equal(current.rain, weather === 'storm' || weather === 'rain')
        const music = arrangement('town', 'ride', current)
        assert.equal(music.wet, current.rain)
        assert.equal(music.dark, current.night)
      }
    }
  } finally {
    delete globalThis.localStorage
  }
})
