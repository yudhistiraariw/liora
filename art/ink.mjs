// Liora character artwork. Coordinates are native pixels, with no smoothing.
// One small shared palette for the world sprites, dialogue portraits and courier.
import { writeFileSync } from 'node:fs'
import { deflateSync, crc32 } from 'node:zlib'

export const colors = {
  // Ink, deepest shadow, hair, glints
  k: '281f30',
  n: '353041',
  h: '454051',
  m: '5f5660',
  v: '8c7770',
  b: '4a2730',
  c: '71383a',
  d: '95473a',
  e: 'ba6544',
  f: 'db8c56',
  u: 'fbbd75',
  // Warm skin, freckles, ivory
  q: 'b96456',
  a: 'e29574',
  s: 'ffcb9c',
  S: 'ffe0b6',
  P: 'ffebcb',
  r: 'ef8774',
  p: 'f6ac8a',
  w: 'fff7dc',
  i: 'ead9b7',
  j: 'bc9d8c',
  l: '866275',
  // Spruce, lagoon, sea glass
  g: '1f3941',
  t: '265254',
  T: '337270',
  G: '57968a',
  A: '8bb99b',
  L: 'cce0af',
  // Honey and leather
  o: '8f4935',
  O: 'be6036',
  y: 'e58a36',
  Y: 'ffba44',
  F: 'ffe285',
  // Accents
  R: 'b83b4a',
  X: 'ec5d5c',
  z: 'ff9d8c',
  B: '4b8ba4',
  I: '81cde1',
  C: 'c0f8ef',
}

export function sheet(width, height) {
  const data = Array.from({ length: height }, () => Array(width).fill('.'))
  let ox = 0,
    oy = 0,
    dx = 1
  function at(x, y, draw, mirror = false) {
    const saved = [ox, oy, dx]
    ox += dx * x
    oy += y
    if (mirror) dx = -dx
    draw()
    ;[ox, oy, dx] = saved
  }
  function dot(col, x, y) {
    if (col !== '.' && !colors[col]) throw Error('Unknown ink ' + col)
    const row = data[oy + y]
    const xx = ox + dx * x
    if (row && xx >= 0 && xx < width) row[xx] = col
  }
  function r(col, x, y, w = 1, h = 1) {
    for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) dot(col, u, v)
  }
  function stamp(x, y, rows) {
    for (const [j, row] of rows.entries()) for (let i = 0; i < row.length; i++) if (row[i] !== '.') dot(row[i], x + i, y + j)
  }
  function l(col, x, y, ...path) {
    for (let i = 0; i < path.length; i += 2) {
      const u = path[i],
        v = path[i + 1]
      const count = Math.max(1, Math.abs(u - x), Math.abs(v - y))
      for (let j = 0; j <= count; j++) dot(col, x + Math.round(((u - x) * j) / count), y + Math.round(((v - y) * j) / count))
      x = u
      y = v
    }
  }
  // Fill between successive intersections, then ink the boundary.
  function p(col, ...path) {
    const ys = path.filter((_, i) => i % 2)
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const spans = []
      for (let i = 0; i < path.length; i += 2) {
        const j = (i + 2) % path.length
        if (path[i + 1] > y === path[j + 1] > y) continue
        spans.push(path[i] + ((y - path[i + 1]) * (path[j] - path[i])) / (path[j + 1] - path[i + 1]))
      }
      spans.sort((a, b) => a - b)
      for (let n = 0; n < spans.length; n += 2) for (let x = Math.ceil(spans[n]); x <= spans[n + 1]; x++) dot(col, x, y)
    }
    l(col, ...path, path[0], path[1])
  }
  function ellipse(col, x, y, rx, ry) {
    for (let j = -ry; j <= ry; j++) {
      const extent = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2))
      r(col, x - extent, y + j, extent * 2 + 1)
    }
  }
  function put(src, x = 0, y = 0) {
    src.data.forEach((row, j) =>
      row.forEach((c, i) => {
        if (c !== '.') dot(c, x + i, y + j)
      }),
    )
  }
  return { data, at, r, l, p, stamp, ellipse, put, save: (name, scale = 1) => writeFileSync(name, encode(data, scale)), png: () => encode(data, 1) }
}

// Emit an RGBA PNG with transparent unused pixels. Node 24 standard library only.
function encode(rows, scale) {
  const width = rows[0].length * scale,
    height = rows.length * scale
  const pixels = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const key = rows[Math.floor(y / scale)][Math.floor(x / scale)]
      if (key !== '.') pixels.writeUInt32BE(parseInt(colors[key] + 'ff', 16), y * (width * 4 + 1) + 1 + x * 4)
    }
  }
  const word = (n) => {
    const b = Buffer.alloc(4)
    b.writeUInt32BE(n)
    return b
  }
  const chunk = (type, bytes) => {
    const data = Buffer.concat([Buffer.from(type), bytes])
    return Buffer.concat([word(bytes.length), data, word(crc32(data))])
  }
  const header = Buffer.concat([word(width), word(height), Buffer.from([8, 6, 0, 0, 0])])
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header), chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))])
}
