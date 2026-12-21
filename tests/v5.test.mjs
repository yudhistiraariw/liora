import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { figure, walkers } from '../art/actors.mjs'
import { portrait, portraits } from '../art/portraits.mjs'
import { rider } from '../art/courier.mjs'
import { marks } from '../art/marks.mjs'
import { moods, pose } from '../public/faces.js'

test('Langkah pertama ke arah mana pun menggantikan pose ekspresi', () => {
  for (const [dir, flip, row] of [
    [0, false, 0],
    [1, false, 1],
    [2, false, 2],
    [1, true, 3],
  ]) {
    for (let i = 0; i < moods.length; i++) {
      assert.deepEqual(pose(dir, flip, false, 0, false, i), [i, 4])
      for (let step = 0; step < 8; step++) {
        assert.deepEqual(pose(dir, flip, true, step, false, i), [1 + (step % 4), row])
      }
      assert.deepEqual(pose(dir, flip, false, 0, false, null), [0, row])
      assert.deepEqual(pose(dir, flip, false, 0, true, null), [row === 2 ? 0 : 5, row])
    }
  }
})

test('Emote hanya mengubah detail wajah pada sprite dan potret yang sama', () => {
  for (const girl of [false, true]) {
    for (const [draw, x1, y1, x2, y2] of [
      [(mood) => figure(girl, 0, 0, mood), 8, 13, 23, 20],
      [(mood) => portrait(girl, mood), 12, 30, 75, 60],
    ]) {
      const neutral = draw(-1).data
      const unique = new Set()
      for (let i = -1; i < moods.length; i++) {
        const pixels = draw(i).data
        unique.add(pixels.map((row) => row.join('')).join(''))
        for (let y = 0; y < pixels.length; y++)
          for (let x = 0; x < pixels[y].length; x++) {
            if (x < x1 || x > x2 || y < y1 || y > y2) assert.equal(pixels[y][x], neutral[y][x])
          }
      }
      assert.equal(unique.size, 7)
    }
  }
})

test('Lembar karakter siap pakai sesuai dengan sumber piksel', () => {
  // ink.mjs emits a single IDAT after the header. Compare uncompressed
  // pixels so a different version of zlib can still rebuild the same art.
  const pixels = (png) => {
    const offset = png.indexOf('IDAT')
    const size = png.readUInt32BE(offset - 4)
    return inflateSync(png.subarray(offset + 4, offset + 4 + size))
  }
  for (const [file, design, w, h] of [
    ['sender', walkers(false), 192, 240],
    ['receiver', walkers(true), 192, 240],
    ['portraits', portraits(), 704, 176],
    ['marks', marks(), 96, 16],
    ['rider', rider(), 72, 64],
  ]) {
    const actual = readFileSync(new URL('../public/img/' + file + '.png', import.meta.url))
    assert.equal(actual.readUInt32BE(16), w)
    assert.equal(actual.readUInt32BE(20), h)
    assert(
      pixels(actual).equals(pixels(design.png())),
      file + ' perlu dibuat ulang dengan node art/build.mjs',
    )
  }
})
