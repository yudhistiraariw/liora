import test from 'node:test'
import assert from 'node:assert/strict'
import { floors, arrival, passage, spots } from '../public/layout.js'
import { worldSize, homes, villagePlaces } from '../public/district.js'
import { onFloor, route } from '../public/walk.js'
import { straightWalk } from '../public/streets.js'
import { unit } from '../public/views.js'

const floor = floors.plaza
const native = (x, y) => [x, y].map((v) => Math.round(v * unit))
const destination = (key) => spots.plaza.find((row) => row[0] === key).slice(4, 6)
test('Jalan selatan bukit terhubung ke gerbang utara desa untuk kedua peran', () => {
  for (const role of ['sender', 'receiver']) {
    const [x, y] = arrival('plaza', 'town', role)
    const [u, v] = arrival('town', 'plaza', role)
    assert(y < destination('hall')[1])
    assert(v > spots.town.find((row) => row[0] === 'cottage')[5])
    assert.equal(passage('plaza', [x, destination('town')[1]], -1), 'town')
    assert.equal(passage('plaza', [x, destination('town')[1]], 1), undefined)
    assert.equal(passage('town', [u, 271 * unit], 1), 'plaza')
    assert.equal(passage('plaza', [x, y], 1), undefined)
    assert.equal(passage('town', [u, v], -1), undefined)
  }
})

test('Peta mencakup enam rumah dan delapan tujuan yang berbeda, termasuk lapangan di luar batas lama', () => {
  const [width, height] = worldSize('plaza')
  assert.equal(width * height, 6.25 * 1536 * 1024)
  assert.equal(homes.length, 6)
  assert.equal(new Set(villagePlaces.map(([id]) => id)).size, 14)
  const field = destination('field')
  assert(field[0] > 1536 && field[1] > 1024)
  for (const [key] of villagePlaces) {
    const [x, y] = destination(key)
    assert(x > 0 && x < width && y > 0 && y < height)
    const path = route(field, [x, y], floor)
    assert.deepEqual(path.at(-1), [x, y])
    let start = field
    for (const end of path) {
      assert(straightWalk(start, end, floor.lanes), key)
      start = end
    }
  }
})

test('Jalur memutar menghindari bangunan, air mancur dan air kolam', () => {
  for (const p of [native(212, 165), native(600, 328), native(520, 628), native(132, 400)])
    assert.notDeepEqual(onFloor(p, floor), p)
  const north = native(600, 255),
    south = native(600, 414)
  assert(!straightWalk(north, south, floor.lanes))
  assert(route(north, south, floor).length >= 2)
  for (const dx of [-42, 42])
    for (const name of ['pond', 'fountain', 'field']) {
      const [x, y] = destination(name)
      assert.deepEqual(onFloor([x + dx, y], floor), [x + dx, y])
    }
})

test('Gerak vertikal di tengah dan selatan desa tidak menyentuh pintu di jalan utara', () => {
  for (const [x, y] of [
    [600, 282],
    [600, 464],
    [755, 649],
    [445, 490],
    [988, 490],
  ]) {
    const p = native(x, y)
    for (const dy of [-1, 1]) assert.equal(passage('plaza', p, dy), undefined)
  }
})
