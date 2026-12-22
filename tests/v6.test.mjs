import test from 'node:test'
import { inflateSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { village, lane, cove, plaza } from '../art/village.mjs'
import { bedroom, desk, florist, hall, cottage, bakery } from '../art/interior.mjs'
import { floors, spots, arrival } from '../public/layout.js'
import { onFloor, route } from '../public/walk.js'
import { windows, unit } from '../public/views.js'

test('Sepuluh lokasi memakai gambar piksel yang sesuai dengan sumbernya di setiap waktu dan cuaca', () => {
  const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8')
  for (const [name, paint] of Object.entries({
    town: village,
    plaza,
    bakery,
    florist,
    hall,
    cottage,
    room: bedroom,
    desk,
    street: lane,
    coast: cove,
  })) {
    const modes = new Set()
    for (const light of ['day', 'night', 'rain', 'storm']) {
      const file =
        (['plaza', 'bakery'].includes(name)
          ? 'v8-'
          : ['room', 'desk', 'street', 'coast'].includes(name)
            ? 'v6-'
            : 'v7-') +
        name +
        '-' +
        light +
        '.png'
      const png = readFileSync(new URL('../public/img/' + file, import.meta.url))
      assert(css.includes('url(img/' + file + ')'))
      const art = paint(light)
      assert(
        art.data.every((row) => row.every((pixel) => pixel !== '.')),
        file,
      )
      // PNG deflate output can differ across Node and zlib versions.
      assert.deepEqual(pixels(png), pixels(art.png()), file)
      modes.add(png.toString('base64'))
    }
    assert.equal(modes.size, 4)
  }
})

// ink.mjs emits an IHDR, a single IDAT, and an IEND.
function pixels(png) {
  assert.equal(png.toString('ascii', 37, 41), 'IDAT')
  return inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)))
}

test('Jalur menuju setiap objek berada di dalam area jalan', () => {
  for (const [scene, targets] of Object.entries(spots)) {
    const floor = floors[scene]
    const goals = targets.map((row) => row.slice(4, 6))
    const starts = new Map()
    for (const prev of ['', ...Object.keys(floors)]) {
      for (const role of ['sender', 'receiver']) {
        const p = arrival(scene, prev, role)
        starts.set(p.join(), p)
      }
    }
    for (const start of [...goals, ...starts.values()]) {
      assert.deepEqual(onFloor(start, floor), start)
      for (const goal of goals) {
        let [x, y] = start
        for (const [nx, ny] of route(start, goal, floor)) {
          const distance = Math.hypot(nx - x, ny - y)
          for (let d = 0; d < distance; d += 3) {
            const a = x + ((nx - x) * d) / distance,
              b = y + ((ny - y) * d) / distance
            const [u, v] = onFloor([a, b], floor)
            assert(Math.hypot(a - u, b - v) < 2.51, scene + ' ' + start + ' → ' + goal)
          }
          x = nx
          y = ny
        }
        assert.deepEqual([x, y], goal)
      }
    }
  }
})

test('Hujan hanya melewati bukaan dan enam panel kaca, perahu tetap di dalam jendela', () => {
  for (const w of Object.values(windows)) {
    const [x, y, width, h] = w.open
    assert.equal(w.panes.length, 2)
    for (const [i, column] of w.panes.entries()) {
      assert.equal(column.length, 3)
      let top = y
      for (const [u, v, pw, ph] of column) {
        assert.equal(v, top)
        assert.equal(i === 0 ? u + pw + w.rail : u - w.rail, i === 0 ? x : x + width)
        top += ph + w.rail
      }
      assert.equal(top - w.rail, y + h)
    }
    const [bx, by, s] = w.boat
    const margin = (42 + 30 * s) / unit
    assert(bx - margin > x && bx + margin < x + width)
    assert(by > w.horizon && by + 6 * s < y + h)
    assert(w.beacon[0] > x && w.beacon[0] < x + width)
  }
})
