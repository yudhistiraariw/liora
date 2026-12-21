import {
  stage,
  palette,
  wood as W,
  cream as C,
  slate as S,
  mint as M,
  rose as R,
  lilac as V,
  glow as Y,
  leaf as L,
  tint,
} from './scene.mjs'
import { horizon, sea } from './water.mjs'
import { windows } from '../public/views.js'

const seafoam = palette('25404a 3e5855 527567 638c79 7fa58a 9bb697 b9cd9e d6dba5')
const oak = palette('3f2734 623736 854939 a46047 bf7e56 db9b6e eeb67c ffd698')
const cloth = palette('6f393e 964549 bb5b55 d37161 e89372 f3ac82 ffcb9a ffe6b2')
const glass = palette('244046 2e515e 426f78 58989a 86b8ad aed7b8 dbf2ce f7f7e1')

function boards(g, top) {
  const { dice, r, rect, pick } = g
  const a = seafoam
  for (let x = -5; x < 480; x += 15) {
    let y = top - dice(55)
    while (y < 320) {
      const h = 47 + dice(30),
        base = pick([3, 4, 4, 4])
      const key = tint(a[3], a[4], base === 3 ? 0.54 : 1)
      r(a[2], x, y, 15, h)
      r(key, x + 1, y + 1, 14, h - 1)
      r(tint(key, a[5], 0.47), x + 1, y + 1, 1, h - 1)
      r(a[3], x + 2, y + 1, 13)
      for (let i = 0; i < 8; i++) r(tint(key, pick([a[5], a[2]]), 0.33), x + 2 + dice(12), y + 2 + dice(h - 12), 1, 1 + dice(10))
      for (const n of [3, 12]) r(a[2], x + n, y + 3)
      y += h
    }
  }
}
function wall(g, h) {
  const { r, plank, beam, pick, dice } = g
  r(C[5], 0, 0, 480, h)
  for (let x = 0; x < 480; x += 8) {
    r(C[4], x, 8, 1, h - 32)
    r(C[6], x + 1, 8, 1, h - 32)
    for (let y = 22; y < h - 36; y += 20) {
      r(C[4], x + 4, y, 1, 3)
      r(C[4], x + 3, y + 1, 3)
      r(C[6], x + 4, y + 1)
    }
  }
  r(oak[2], 0, h - 34, 480, 34)
  for (let x = 1; x < 480; x += 11) {
    r(oak[3], x, h - 32, 10, 30)
    r(oak[4], x, h - 32, 1, 29)
    r(oak[2], x + dice(7) + 2, h - 12 - dice(14), 1, 4 + dice(4))
  }
  plank(0, h - 36, 480, 6, oak)
  plank(0, h - 6, 480, 7, oak, 3)
  r(W[0], 0, 0, 480, 17)
  plank(0, 3, 480, 12, oak, 2)
  plank(0, 12, 480, 5, oak)
  for (const x of [3, 465]) beam(x, 0, 12, h + 5, oak)
}
function rug(g, x, y, w, h, a) {
  const { rect, r, l, flower, dice, pick } = g
  // Woven edging, knotted tassels and paired sprigs.
  r(M[2], x + 1, y + 2, w + 1, h)
  for (let j = y + 3; j < y + h; j += 3) {
    r(C[2], x - 4, j, w + 8, 2)
    r(C[6], x - 4, j, w + 8)
  }
  rect(x, y, w, h, C[6], C[1], C[4], C[3])
  rect(x + 3, y + 3, w - 6, h - 6, C[5], a[3], a[5], a[4])
  rect(x + 7, y + 7, w - 14, h - 14, C[6], C[3])
  for (let i = 0; i < (w * h) / 28; i++) r(pick([C[5], C[7]]), x + 9 + dice(w - 20), y + 8 + dice(h - 16), 2)
  for (let i = x + 9; i < x + w - 8; i += 6) for (const v of [y + 5, y + h - 6]) r(a[3], i, v, 2)
  if (h < 50) return
  for (const u of [x + 17, x + w - 18])
    for (const v of [y + 16, y + h - 17]) {
      const k = u === x + 17 ? 1 : -1
      l(M[4], u, v, u + k * 8, v, u + k * 14, v - 3)
      r(M[5], u + k * 8, v - 2, 2, 2)
      r(M[5], u + k * 6, v + 1, 3, 2)
      flower(u, v, a, 3)
      flower(u + k * 15, v - 4, a, 1)
    }
}
function curtain(g, x, y, h, sign, big) {
  const { p, r, l } = g
  const s = big ? 2 : 1,
    a = cloth
  const waist = y + Math.floor(h * 0.63)
  for (let v = y; v <= y + h; v++) {
    const t = v < waist ? (waist - v) / (waist - y) : (v - waist) / (y + h - waist)
    const w = Math.round((9 + 8 * t * t) * s),
      u = x + sign * Math.round(2 * t * s)
    for (let i = 0; i < w; i++) {
      const index = Math.floor((i / w) * 9)
      const col = [1, 3, 5, 4, 2, 4, 6, 5, 3][index]
      r(i === 0 || i === w - 1 ? a[0] : a[col], u + sign * i, v)
      if (v === y + h || v === y + h - 4 * s || v === y + 4 * s) r(C[6], u + sign * i, v)
      if (i % (s * 4) === 1 && v % (s * 7) === 0) r(C[6], u + sign * i, v, s, s)
    }
  }
  const left = x + Math.min(0, sign * 10 * s)
  g.rect(left - 1, waist - s, 10 * s + 2, s * 3 + 2, Y[4], W[1], C[7], Y[2])
  l(W[2], x + sign * 8 * s, waist, x + sign * 9 * s, waist + 6 * s)
  r(Y[5], x + sign * 9 * s, waist + 5 * s, 2 * s, 3 * s)
}
function windowBay(g, name) {
  const { r, rect, plank, beam, night, rain, shine, oval, l } = g
  const { x, y, width: w, height: h, side, rail, panes, beacon, horizon: line } = windows[name]
  const big = name === 'desk',
    s = big ? 2 : 1
  const water = stage(w, h, g.mode)
  horizon(water, 0, 0, w, line - y)
  sea(water, 0, line - y, w, h - line + y, [beacon[0] - x, beacon[1] - y])
  const view = water.finish()
  rect(x - 9 * s, y - 8 * s, w + 18 * s, h + 17 * s, oak[2], 'k', oak[4], oak[1])
  rect(x - 4 * s, y - 4 * s, w + 8 * s, h + 8 * s, oak[4], oak[0], oak[5], oak[1])
  g.put(view, x, y)
  // Avoid casting interior lamplight onto the sea.
  for (const row of view.data) for (const c of row) g.lit(c)
  for (const v of [x + side, x + w - side - rail]) {
    beam(v, y - 1, rail, h + 2, oak, 3)
  }
  for (const column of panes) {
    for (const [left, top, width, height] of column) {
      for (let j = 0; j < height; j++)
        for (let i = 0; i < width; i++) {
          const key = g.data[top + j][left + i]
          const k = (i + j) % 31
          const reflect = !rain && (k < 3 || k === 6)
          r(g.lit(tint(key, night ? glass[3] : glass[7], reflect ? 0.34 : 0.1)), left + i, top + j)
        }
      if (top > y) plank(left, top - rail, width, rail, oak)
    }
  }
  plank(x - 20 * s, y - 6 * s, w + 40 * s, 4 * s, oak, 3)
  for (const [u, k] of [
    [x - 20 * s, 1],
    [x + w + 19 * s, -1],
  ]) {
    oval(W[1], u, y - 4 * s, 3 * s, 3 * s)
    oval(Y[4], u, y - 5 * s, 2 * s, 2 * s)
    curtain(g, u + k * s, y - 4 * s, h + 9 * s, k, big)
  }
  plank(x - 25 * s, y + h + 4 * s, w + 50 * s, 6 * s, oak, 5)
  if (!night && !rain) shine(x + w / 2, y + h - 4, 110 * s, 84 * s, 0.98)
}
function hanging(g, x, y, drop, a = V, s = 1) {
  const { l, r, p, tuft, flower, dice, drape } = g
  const v = y + drop
  l(W[0], x - 11 * s, v, x, y, x + 11 * s, v)
  r('k', x - 1, y - 2, 3, 4)
  r(Y[4], x, y)
  for (let i = 0; i < 7 * s; i++) {
    const w = 10 * s - Math.floor(i * 0.45)
    r(W[0], x - w, v + i, w * 2 + 1)
    r(oak[3], x - w + 1, v + i, w * 2 - 1)
    for (let j = x - w + 2; j < x + w; j += 3) r(oak[5], j + (i % 2), v + i)
  }
  r(W[1], x - 7 * s, v + 7 * s, 14 * s)
  tuft(x, v - 3 * s, 13 * s, 6 * s, L)
  for (let i = 0; i < 11; i++) flower(x + (dice(21) - 10) * s, v - (2 + dice(7)) * s, a, 1 + dice(s + 1))
  drape(x - 9 * s, v - 2 * s, 11 * s, a)
  drape(x + 10 * s, v - 3 * s, 16 * s)
}
function books(g, x, y, w, h = 14) {
  const { r, rect, dice, pick } = g
  let u = x
  while (u < x + w - 3) {
    const a = pick([R, M, V, oak, C, S]),
      bw = 4 + dice(3),
      bh = h - dice(4)
    rect(u, y - bh, bw + 1, bh, a[3], W[0], a[5], a[2])
    r(C[5], u + 1, y - bh + 3, bw - 1)
    if (dice(2)) r(a[6], u + 1, y - 3, bw - 2)
    u += bw
  }
}
function jars(g, x, y, n) {
  const { r, pick, rect, dice } = g
  for (let i = 0; i < n; i++) {
    const u = x + 10 * i,
      v = y - 7 - dice(3),
      a = pick([glass, V, R, Y, M])
    rect(u + 2, v - 3, 5, 4, a[4], W[0], a[7])
    rect(u, v, 9, y - v, a[3], W[0], a[6], a[2])
    r(C[6], u + 2, v + 3, 5, 3)
    r(a[3], u + 4, v + 4)
    r('w', u + 1, v + 1, 1, 3)
    r(oak[3], u + 2, v - 4, 5, 2)
  }
}
function cabinet(g, x, y, w, levels) {
  const { beam, plank, rect, r, shadow, plant, dice } = g
  const height = levels * 21 + 5
  shadow(x + Math.floor(w / 2), y, w / 2 + 3, 5)
  rect(x, y - height, w, height, oak[1], 'k', oak[3], oak[0])
  for (const u of [x, x + w - 5]) beam(u, y - height, 5, height, oak)
  for (let j = 0; j < levels; j++) {
    const v = y - 5 - 21 * j
    if (j === 0) {
      const half = Math.floor(w / 2)
      for (const u of [x + 5, x + half]) {
        rect(u, v - 15, half - 5, 15, oak[3], W[0], oak[5], oak[2])
        rect(u + Math.floor(w / 4) - 5, v - 10, 5, 4, Y[3], W[0], Y[5])
      }
    } else if (j % 2) books(g, x + 6, v, w - 13, 16)
    else jars(g, x + 8, v, Math.floor((w - 12) / 10))
    plank(x + 1, v, w - 2, 5, oak)
  }
  plank(x - 2, y - height - 4, w + 4, 9, oak)
}
function botanical(g, x, y, w, h, a) {
  const { rect, l, r, flower } = g
  rect(x + 1, y + 2, w, h, C[1], C[2])
  rect(x, y, w, h, C[7], W[0], oak[5], W[2])
  rect(x + 3, y + 3, w - 6, h - 6, C[6], C[2])
  const u = x + Math.floor(w / 2),
    v = y + Math.floor(h * 0.38)
  l(M[2], u, y + h - 6, u, v + 3)
  for (const k of [-1, 1]) {
    const z = v + Math.floor(h * 0.21) + (k === 1 ? 3 : 0)
    g.p(L[4], u, z + 2, u + 6 * k, z - 2, u + 4 * k, z + 2, u, z + 3)
    l(M[5], u, z + 2, u + 4 * k, z)
  }
  flower(u, v, a, Math.floor(w * 0.14))
}
function lampshade(g, x, y, s = 1) {
  const { p, l, r, oval, shine, lit, night } = g
  oval(W[0], x, y, 7 * s, 2 * s)
  oval(oak[5], x, y - s, 6 * s, s)
  r(W[0], x - 2 * s, y - 17 * s, 4 * s, 16 * s)
  r(Y[4], x - s, y - 12 * s, s, 11 * s)
  for (let i = 0; i <= 12 * s; i++) {
    const w = 5 * s + Math.round(i * 0.45)
    const v = y - 23 * s + i
    r(W[0], x - w, v, 2 * w + 1)
    if (i === 0) continue
    r(lit(Y[4]), x - w + 1, v, 2 * w - 1)
    r(lit(Y[6]), x - Math.floor(w * 0.63), v, w)
    r(lit(Y[7]), x - 2 * s, v, 3 * s)
  }
  r(oak[2], x - 10 * s, y - 11 * s, 21 * s)
  l(oak[1], x + 6 * s, y - 10 * s, x + 6 * s, y - 6 * s)
  r(Y[4], x + 5 * s, y - 6 * s, 2 * s, 2 * s)
  shine(x, y - 12 * s, 47 * s, 53 * s, night ? 1.36 : 0.46)
  shine(x, y + 13 * s, 33 * s, 25 * s, night ? 0.8 : 0.24)
}
function bed(g, x, y) {
  const { shadow, rect, r, l, beam, plank, flower, dice } = g
  shadow(x + 40, y + 101, 45, 8)
  rect(x, y, 76, 103, oak[3], W[0], oak[5], oak[1])
  rect(x + 4, y + 3, 68, 26, oak[2], W[0], oak[5], oak[1])
  for (let i = 0; i < 8; i++) beam(x + 6 + 8 * i, y + 5, 7, 17, oak, 3)
  plank(x - 2, y, 80, 6, oak, 4)
  rect(x + 3, y + 19, 71, 76, C[6], W[0], C[7], C[3])
  for (const u of [x + 7, x + 40]) {
    rect(u, y + 13, 29, 20, C[5], C[1], C[6], C[2])
    rect(u + 3, y + 2 + 13, 23, 15, C[7], C[4], C[6], C[5])
    r(C[5], u + 4, y + 16, 4)
    r(C[5], u + 23, y + 27, 2)
  }
  rect(x + 2, y + 36, 73, 59, R[4], R[0], R[6], R[2])
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 7; i++) {
      const u = x + 4 + i * 10,
        v = y + 40 + j * 10
      if ((j + i) % 2) r(cloth[4], u, v, 10, 10)
      else {
        r(R[5], u, v, 10, 10)
        flower(u + 5, v + 5, C, 1)
      }
      r(R[6], u, v, 9)
      r(R[6], u, v, 1, 9)
    }
  rect(x + 1, y + 33, 75, 11, R[5], R[2], R[7], R[3])
  for (let u = 5; u < 75; u += 6) r(C[7], x + u, y + 40, 3, 2)
  plank(x, y + 92, 77, 10, oak)
  for (const u of [x - 1, x + 71]) {
    beam(u, y + 86, 7, 20, oak, 3)
    rect(u - 1, y + 85, 9, 6, oak[4], W[0], oak[6], oak[2])
  }
  g.cat(x + 33, y + 61, true)
}
function table(g, x, y, w, h, s = 1) {
  const { plank, r, rect, beam, shadow, dice } = g
  const front = y + h
  shadow(x + w / 2, front + 17 * s, w / 2, 6 * s)
  for (const u of [x + 3 * s, x + w - 11 * s]) beam(u, front, 8 * s, 21 * s, oak, 3)
  rect(x + 3 * s, front, w - 6 * s, 16 * s, oak[2], oak[0], oak[3], oak[1])
  const n = w > 100 ? 3 : 1
  for (let i = 0; i < n; i++) {
    const width = Math.floor((w - 12 * s) / n),
      u = x + 6 * s + i * width
    rect(u, front + 2 * s, width, 12 * s, oak[3], oak[1], oak[4], oak[2])
    if (s > 1) {
      rect(u + 3 * s, front + 4 * s, width - 6 * s, 8 * s, oak[3], oak[2], oak[4], oak[1])
      r(oak[2], u + Math.floor(width / 2) - 6 * s, front + 8 * s, 12 * s, 3 * s)
    }
    rect(u + Math.floor(width / 2) - 4 * s, front + 6 * s, 8 * s, 4 * s, Y[3], oak[0], Y[5], Y[1])
  }
  rect(x, y, w, h + 3, oak[4], oak[0], oak[6], oak[2])
  for (let v = y + 2; v < front - 4; v += s === 3 ? 15 : 9 * s) {
    r(oak[3], x + 1, v, w - 2)
    r(oak[5], x + 1, v + 1, w - 2)
    for (let i = 0; i < w / 6; i++)
      r(dice(2) ? oak[5] : tint(oak[4], oak[3], 0.46), x + 2 + dice(w - 14), v + 2 + dice(Math.min(10, 5 * s)), dice(10) + 2)
  }
  plank(x - 1, front - 3, w + 2, 6, oak)
}
function piano(g, x, y) {
  const { rect, r, beam, plank } = g
  rect(x, y, 86, 48, oak[2], W[0], oak[4], W[1])
  rect(x + 4, y + 3, 78, 18, W[1], W[0], W[3], W[2])
  for (let i = 0; i < 19; i++) {
    const u = x + 5 + i * 4
    r(C[5], u, y + 23, 4, 11)
    r(C[7], u, y + 23, 3, 10)
    if (![2, 6].includes(i % 7)) r('k', u + 3, y + 23, 2, 6)
  }
  plank(x, y + 34, 86, 5, oak, 3)
  for (const u of [x, x + 81]) beam(u, y + 21, 5, 32, oak)
  plank(x - 1, y - 1, 88, 6, oak, 3)
  for (const u of [x + 27, x + 43]) {
    rect(u, y + 6, 16, 16, C[7], W[0], C[6], C[4])
    for (let j = 0; j < 4; j++) {
      r(C[2], u + 3, y + 8 + j * 3, 10)
      r(W[1], u + 3 + g.dice(9), y + 7 + j * 3, 2, 2)
    }
  }
}
function watering(g, x, y, s = 1) {
  const { r, rect, p, l } = g
  rect(x + 4 * s, y - 13 * s, 15 * s, 11 * s, M[3], M[0], M[5], M[2])
  rect(x + 7 * s, y - 11 * s, 9 * s, 7 * s, oak[4], M[0])
  p(M[0], x - 7 * s, y - 4 * s, x - 19 * s, y - 16 * s, x - 17 * s, y - 17 * s, x - 5 * s, y - 9 * s)
  l(M[5], x - 7 * s, y - 6 * s, x - 17 * s, y - 16 * s)
  l(M[0], x - 20 * s, y - 13 * s, x - 15 * s, y - 18 * s)
  rect(x - 8 * s, y - 14 * s, 18 * s, 15 * s, M[3], M[0], M[5], M[2])
  g.oval(M[0], x + s, y - 14 * s, 9 * s, 2 * s)
  g.oval(M[5], x + s, y - 14 * s, 8 * s, s)
  g.oval(M[1], x + s, y - 14 * s, 6 * s, s)
  r(M[4], x - 6 * s, y - 3 * s, 14 * s, s)
  r(M[2], x + 7 * s, y - 11 * s, 2 * s, 10 * s)
  r(M[4], x - 6 * s, y - 12 * s, s, 11 * s)
  g.flower(x + s, y - 7 * s, C, 2 * s)
}
export function bedroom(mode) {
  const g = stage(480, 320, mode, true)
  const { rect, r, p, l, plank, beam, plant, flower, drape, lamp, shine, shadow } = g
  boards(g, 114)
  wall(g, 118)
  for (const x of [70, 247, 394]) beam(x, 4, 9, 119, oak)
  for (const x of [0, 467]) beam(x, 0, 13, 320, oak)
  rug(g, 115, 179, 186, 78, cloth)
  rug(g, 409, 133, 51, 29, seafoam)
  flower(434, 147, cloth, 3)
  if (mode === 'day') {
    // Two strips of sun stretch through the window onto the floorboards.
    for (let v = 119; v < 238; v++)
      for (let u = 0; u < 118; u++) {
        const x = u + 100 - Math.floor((v - 118) * 0.44)
        if ((u > 17 && u < 22) || (u > 96 && u < 101) || (v > 189 && v < 195)) continue
        g.data[v][x] = tint(g.data[v][x], Y[6], 0.28 - (v - 119) * 0.001)
      }
  }
  windowBay(g, 'room')
  // Reading corner
  cabinet(g, 17, 153, 54, 4)
  plant(28, 60, V)
  books(g, 42, 59, 20)
  drape(61, 53, 25)
  plant(49, 190, R, 2, M)
  plant(27, 193, C)
  beam(17, 203, 5, 10)
  beam(57, 203, 5, 10)
  plank(12, 199, 55, 7, oak)
  for (const x of [21, 45]) plant(x, 199, x === 21 ? null : V)
  lamp(42, 30)
  // Table and wall decorations
  table(g, 85, 109, 156, 27)
  plant(92, 112, null, 1, M)
  plant(233, 112, C)
  hanging(g, 80, 12, 23, V)
  hanging(g, 247, 12, 18, cloth)
  botanical(g, 264, 31, 29, 36, R)
  botanical(g, 299, 25, 20, 27, V)
  table(g, 258, 106, 42, 19)
  lampshade(g, 273, 114)
  jars(g, 285, 117, 1)
  bed(g, 311, 72)
  // Brass clock, dried flowers and the front door.
  g.oval(W[0], 350, 40, 15, 15)
  g.oval(oak[3], 350, 40, 14, 14)
  g.oval(C[6], 350, 40, 11, 11)
  for (let i = 0; i < 12; i++)
    r(W[2], 350 + Math.round(Math.cos((i * Math.PI) / 6) * 9), 40 + Math.round(Math.sin((i * Math.PI) / 6) * 9), 2, 2)
  r(W[1], 349, 39, 3, 3)
  hanging(g, 387, 11, 30, C)
  rect(407, 35, 55, 91, oak[3], W[0], oak[5], oak[1])
  rect(412, 40, 45, 83, M[3], W[0], M[5], M[1])
  for (let x = 415; x < 456; x += 8) {
    r(M[2], x, 43, 1, 78)
    r(M[4], x + 1, 43, 1, 78)
  }
  rect(419, 46, 31, 24, glass[4], W[0], oak[5], W[2])
  for (let i = 0; i < 3; i++) l(glass[6], 424 + i * 7, 61, 429 + i * 7, 56)
  beam(433, 46, 3, 23, oak)
  plank(419, 57, 31, 3, oak)
  for (const x of [419, 436]) rect(x, 81, 14, 33, M[2], M[1], M[5], M[4])
  rect(450, 76, 5, 7, Y[4], oak[0], Y[6])
  plank(404, 33, 61, 8, oak)
  plank(405, 122, 59, 7, oak, 5)
  lamp(400, 69)
  plant(397, 161, null, 2)
  // Gardening supplies and music along the cutaway front wall.
  for (const x of [15, 465]) lamp(x, 232)
  cabinet(g, 405, 281, 59, 2)
  plant(415, 230, V)
  jars(g, 430, 229, 3)
  plant(385, 284, C, 2)
  plant(459, 245, R)
  piano(g, 18, 258)
  plant(29, 256, C)
  books(g, 45, 256, 28, 12)
  plant(94, 256)
  rect(103, 282, 34, 16, cloth[3], W[0], cloth[6], W[1])
  plank(104, 297, 32, 6, oak)
  plant(152, 308, V, 2)
  plant(174, 301, null)
  table(g, 305, 272, 68, 20)
  watering(g, 331, 286)
  jars(g, 352, 284, 1)
  for (const [x, w] of [
    [0, 188],
    [294, 186],
  ]) {
    plank(x, 306, w, 9, oak, 3)
    r(W[0], x, 315, w, 5)
    for (let i = 0; i < 3; i++) plant(x + 20 + i * 22, 307, [null, R, C][i])
  }
  rug(g, 201, 280, 80, 40, seafoam)
  for (const x of [221, 241, 261]) flower(x, 300, cloth, 3)
  if (g.night || g.rain) shine(173, 150, 102, 59, 0.32)
  return g.finish()
}

// Close up at the very same desk. Clear a broad surface for up to three live bouquets.
export function desk(mode) {
  const g = stage(480, 320, mode, true)
  const { rect, r, plank, beam, plant, flower, drape, lamp, shine, shadow, l, p, oval } = g
  boards(g, 170)
  wall(g, 177)
  windowBay(g, 'desk')
  for (const x of [0, 466]) beam(x, 0, 14, 320, oak)
  botanical(g, 25, 32, 42, 51, R)
  botanical(g, 71, 52, 27, 36, V)
  cabinet(g, 390, 160, 70, 5)
  plant(403, 49, V, 2, M)
  books(g, 423, 47, 30, 23)
  drape(450, 24, 57)
  hanging(g, 102, 0, 27, V, 2)
  hanging(g, 373, 0, 27, C, 2)
  // Warm bed behind the table
  rect(10, 135, 78, 168, oak[3], W[0], oak[5], oak[1])
  plank(7, 129, 84, 9, oak)
  rect(13, 167, 69, 35, C[6], C[0], C[7], C[4])
  rect(17, 147, 60, 33, C[6], C[0], C[7], C[4])
  rect(21, 151, 52, 24, C[7], C[4], C[6], C[5])
  rect(11, 180, 72, 112, R[4], R[0], R[6], R[2])
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const x = 12 + j * 17,
        y = 187 + i * 20
      r((i + j) % 2 ? cloth[4] : R[5], x, y, 17, 20)
      l(R[6], x + 1, y + 19, x + 1, y, x + 16, y)
      if ((i + j) % 2) flower(x + 9, y + 10, C, 2)
    }
  plank(9, 283, 78, 11, oak)
  // A cushion by the window with a tabby asleep.
  g.at(-12, 0, () => {
    oval(R[1], 117, 167, 40, 9)
    oval(cloth[5], 116, 164, 39, 8)
    for (let i = 0; i < 5; i++) r(C[6], 92 + 11 * i, 169, 3, 2)
    oval(W[0], 126, 151, 24, 13)
    oval(oak[4], 126, 151, 23, 12)
    oval(oak[5], 124, 149, 20, 10)
    for (const u of [119, 127, 135]) p(W[3], u, 140, u + 5, 141, u + 2, 147)
    p(W[0], 91, 151, 91, 135, 103, 142, 111, 142, 121, 134, 120, 159, 113, 164, 97, 164)
    p(oak[5], 92, 151, 92, 138, 103, 144, 111, 144, 120, 137, 119, 159, 113, 163, 97, 163)
    for (const u of [97, 112]) {
      r(W[0], u, 153, 6)
      r(W[0], u + 1, 154, 4)
    }
    oval(C[7], 105, 160, 10, 4)
    r(R[4], 104, 157, 4, 2)
    r(W[2], 105, 159, 2)
    oval(C[6], 127, 162, 15, 4)
    oval(oak[4], 135, 161, 10, 4)
  })
  plant(362, 168, V, 2, M)
  table(g, 43, 176, 394, 84, 3)
  // A linen runner to the side and the watering can.
  for (let v = 179; v < 279; v++) {
    r(C[5], 383, v, 44)
    r(C[6], 386, v, 38)
    for (const x of [388, 391, 418, 421]) r(M[4], x, v)
    if (v % 11 < 3) r(C[4], 385, v, 40)
  }
  for (let x = 384; x < 426; x += 3) r(C[5], x, 279, 2, 4 + g.dice(6))
  watering(g, 394, 224, 2)
  table(g, 428, 175, 54, 39, 2)
  lampshade(g, 451, 188, 2)
  jars(g, 436, 211, 3)
  plant(64, 204, C, 2, M)
  books(g, 76, 215, 17, 14)
  for (const x of [53, 410]) plant(x, 320, null, 2)
  if (g.night || g.rain) shine(235, 220, 195, 95, 0.5)
  else shine(190, 200, 173, 63, 0.86)
  return g.finish()
}
