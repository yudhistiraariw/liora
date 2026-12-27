import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { strand } from '../art/strand.mjs'
import { boathouse } from '../art/boathouse.mjs'
import { darmo, darmoPortrait } from '../art/npc.mjs'
import { chestIcon, equipment } from '../art/strand-sprites.mjs'
import { musicPlaces, arrangement, trackName } from '../public/music.js'
import { arrival, floors, passage, spots } from '../public/layout.js'
import { onFloor, route } from '../public/walk.js'
import { unit, glassPanes } from '../public/views.js'
import { inspectBoathouse } from '../public/boathouse.js'

// Compare the raw pixels from ink.mjs rather than relying on the local zlib version.
function checkAsset(name, source) {
  const png = readFileSync(new URL('../public/img/v12-' + name + '.png', import.meta.url))
  const pixels = (bytes) => inflateSync(bytes.subarray(41, 41 + bytes.readUInt32BE(33)))
  assert.equal(png.readUInt32BE(16), source.data[0].length)
  assert.equal(png.readUInt32BE(20), source.data.length)
  assert(pixels(png).equals(pixels(source.png())), name)
}

test('Pantai dan pondok memakai delapan latar tanpa piksel kosong yang cocok dengan generator', () => {
  for (const [name, draw] of Object.entries({ strand, boathouse })) {
    const variants = new Set()
    for (const mode of ['day', 'night', 'rain', 'storm']) {
      const art = draw(mode)
      assert.equal(art.data.length, 320)
      assert(art.data.every((row) => row.length === 480 && !row.includes('.')))
      checkAsset(name + '-' + mode, art)
      variants.add(art.png().toString('base64'))
    }
    assert.equal(variants.size, 4)
  }
})

test('Pak Darmo berkedip, enam ikon alat utuh dan setiap pose punya sel tersendiri', () => {
  for (const [name, art, w, h, frames] of [
    ['darmo', darmo(), 32, 48, 3],
    ['darmo-portrait', darmoPortrait(), 88, 88, 1],
    ['tools', equipment(), 48, 48, 6],
    ['chest', chestIcon(), 32, 32, 1],
  ]) {
    checkAsset(name, art)
    const cells = new Set()
    for (let y = 0; y < art.data.length; y += h) {
      for (let x = 0; x < art.data[0].length; x += w) {
        const cell = art.data.slice(y, y + h).map((row) => row.slice(x, x + w).join(''))
        assert(cell.join('').replaceAll('.', '').length > 120)
        assert(cell.every((row) => row.startsWith('.') && row.endsWith('.')))
        assert.equal(cell[0], '.'.repeat(w))
        if (name !== 'darmo-portrait') assert.equal(cell.at(-1), '.'.repeat(w))
        cells.add(cell.join('\n'))
      }
    }
    assert.equal(cells.size, frames)
  }
})

test('Pintu pondok dua arah, pemain kembali ke teras dan bisa berjalan ke setiap tujuan', () => {
  assert.deepEqual(
    spots.boathouse.map(([action]) => action),
    ['darmo', 'fishChest', 'rodRack', 'strand'],
  )
  for (const [scene, from, direction] of [
    ['strand', 'boathouse', -1],
    ['boathouse', 'strand', 1],
  ]) {
    const door = spots[scene].find(([key]) => key === from).slice(4, 6)
    assert.equal(passage(scene, door, direction), from)
    assert.equal(passage(scene, door, -direction), undefined)
    assert.notDeepEqual(arrival(scene, from, 'sender'), arrival(scene, from, 'receiver'))
    for (const role of ['sender', 'receiver']) {
      const start = arrival(scene, from, role)
      assert(Math.abs(door[0] - start[0]) < 15 * unit)
      assert((door[1] - start[1]) * direction > 20 * unit)
      assert.equal(passage(scene, start, direction), undefined)
      for (const spot of spots[scene]) {
        const target = spot.slice(4, 6)
        assert.deepEqual(onFloor(target, floors[scene]), target)
        assert.deepEqual(route(start, target, floors[scene]).at(-1), target)
      }
    }
  }
})

test('Kaca pondok mempunyai 16 panel terpisah tanpa bingkai kayu', () => {
  const panes = glassPanes.boathouse
  assert.equal(panes.length, 16)
  const pixels = new Set()
  for (const [x, y, w, h] of panes) {
    assert(x >= 0 && x + w <= 480 && y >= 0 && y + h < 100)
    for (let u = x; u < x + w; u++) for (let v = y; v < y + h; v++) pixels.add(v * 480 + u)
  }
  assert.equal(pixels.size, 16 * 18 * 25)
  assert(!pixels.has(55 * 480 + 68))
})

test('Musik pondok memakai harpa 76 BPM dan ketujuh variasi Android tersedia', () => {
  const native = readFileSync(new URL('../android/src/id/liora/bunga/GameAudio.java', import.meta.url), 'utf8')
  const allowed = new RegExp('^' + native.match(/SCORE = Pattern.compile\(\s*"([^"]+)"/)[1] + '$')
  const variants = new Set()
  for (const phase of ['day', 'night', 'dawn', 'dusk']) {
    for (const weather of ['clear', 'rain', 'cloud', 'storm']) {
      const sky = { phase, weather, rain: ['rain', 'storm'].includes(weather) }
      const a = arrangement('boathouse', '', sky)
      assert.equal(a.inside, true)
      if (phase === 'day' && weather === 'clear') {
        assert.equal(a.bpm, 76)
        assert.equal(a.lead, 'harp')
      }
      variants.add(trackName(a))
      for (const place of musicPlaces) assert.match(trackName(arrangement(place, '', sky)), allowed)
    }
  }
  assert.equal(variants.size, 7)
  assert.equal(musicPlaces.length * variants.size + 3, 80)
})

test('Latar pondok dan pantai baru dipakai di game, termasuk untuk malam berhujan', () => {
  const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8')
  for (const mode of ['day', 'night', 'rain', 'storm']) {
    for (const scene of ['strand', 'boathouse']) {
      assert(css.includes('--' + scene + '-art: url(img/v12-' + scene + '-' + mode + '.png)'))
    }
  }
  for (const sprite of ['darmo', 'chest', 'tools']) assert(css.includes('img/v12-' + sprite + '.png'))
})

test('Sapaan Pak Darmo mengikuti waktu dan cuaca. Rak memperlihatkan ketiga joran.', () => {
  const open = (action, sky) =>
    inspectBoathouse(action, sky, (id, title, html) => {
      assert.equal(id, action)
      return html
    })
  const lines = new Set()
  for (const sky of [
    { phase: 'dawn' },
    { phase: 'day' },
    { phase: 'dusk' },
    { night: true },
    { rain: true },
    { rain: true, weather: 'storm' },
  ]) {
    const line = open('darmo', sky)
    assert(line.includes('v12-darmo-portrait.png'))
    lines.add(line)
  }
  assert.equal(lines.size, 6)
  assert.match(open('fishChest', {}), /menimbang/)
  assert.equal(open('rodRack', {}).match(/rod-art/g).length, 3)
})
