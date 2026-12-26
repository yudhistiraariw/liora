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
import { pastry } from './treats.mjs'
import { horizon, sea } from './water.mjs'
import { windows, glassPanes } from '../public/views.js'

const seafoam = palette('25404a 3e5855 527567 638c79 7fa58a 9bb697 b9cd9e d6dba5')
const oak = palette('3f2734 623736 854939 a46047 bf7e56 db9b6e eeb67c ffd698')
const cloth = palette('6f393e 964549 bb5b55 d37161 e89372 f3ac82 ffcb9a ffe6b2')
const glass = palette('244046 2e515e 426f78 58989a 86b8ad aed7b8 dbf2ce f7f7e1')

function boards(g, top, a = seafoam) {
  const { dice, r, rect, pick } = g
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
function bed(g, x, y, quilt = R, stitch = cloth, cat = true) {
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
  rect(x + 2, y + 36, 73, 59, quilt[4], quilt[0], quilt[6], quilt[2])
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 7; i++) {
      const u = x + 4 + i * 10,
        v = y + 40 + j * 10
      if ((j + i) % 2) r(stitch[4], u, v, 10, 10)
      else {
        r(R[5], u, v, 10, 10)
        flower(u + 5, v + 5, C, 1)
      }
      r(R[6], u, v, 9)
      r(R[6], u, v, 1, 9)
    }
  rect(x + 1, y + 33, 75, 11, quilt[5], quilt[2], quilt[7], quilt[3])
  for (let u = 5; u < 75; u += 6) r(C[7], x + u, y + 40, 3, 2)
  plank(x, y + 92, 77, 10, oak)
  for (const u of [x - 1, x + 71]) {
    beam(u, y + 86, 7, 20, oak, 3)
    rect(u - 1, y + 85, 9, 6, oak[4], W[0], oak[6], oak[2])
  }
  if (cat) g.cat(x + 33, y + 61, true)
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

// Shared cutaway frontage and glazed windows for public interiors.
const maple = palette('482b33 653939 854a39 a86146 c47f54 d69965 e7b477 ffd89c')
const parquet = palette('332335 51303a 683c3b 8c5041 aa6a4b c88559 e5ac74 ffc889')
export function inside(mode, name, floor = seafoam) {
  const g = stage(480, 320, mode, true)
  const { r, rect, plank, beam, night, rain, lit, l, shine } = g
  boards(g, 104, floor)
  wall(g, 111)
  for (const x of [0, 464]) {
    beam(x, 0, 16, 320, oak)
    beam(x + 3, 12, 10, 280, oak, 2)
  }
  for (const [x, y, w, h] of glassPanes[name]) {
    rect(x - 3, y - 3, w + 6, h + 6, oak[3], oak[0], oak[5], oak[1])
    const a = night ? S : rain ? glass : C
    r(night ? S[1] : rain ? glass[3] : lit('I'), x, y, w, h)
    const lower = y > 55
    for (let i = 0; i < 4; i++) r(a[(night || rain ? 2 : 4) + i], x, y + (lower ? 4 : 12) + i * 3, w, 3)
    r(lower ? M[night ? 2 : 4] : a[5], x, y + (lower ? 5 : 20), w, lower ? 20 : 5)
    if (lower)
      for (let i = 0; i < 5; i++) g.oval(M[(i % 2) + (night ? 1 : 3)], x + 2 + i * 3, y + 9 + Math.floor(Math.sin(i * 5) * 4), 3, 5)
    if (!rain) for (let i = 0; i < 2; i++) l(night ? S[3] : C[7], x + 3 + i * 4, y + 11, x + 10 + i * 4, y + 4)
    if (!night && !rain) shine(x + 9, y + 23, 32, 52, 0.26)
  }
  for (const [u, w] of [
    [0, 192],
    [288, 192],
  ]) {
    plank(u, 302, w, 11, oak, 4)
    r(W[0], u, 313, w, 7)
    beam(u === 0 ? 184 : 287, 293, 9, 23, oak)
  }
  // The threshold opens towards the player so the exit stays in view on phones.
  rug(g, 200, 252, 80, 68, cloth)
  for (let j = 0; j < 3; j++) {
    const v = 271 + j * 7
    l(oak[3], 234, v, 240, v + 4, 246, v)
    l(oak[4], 234, v + 1, 240, v + 5, 246, v + 1)
  }
  plank(193, 305, 94, 7, oak, 3)
  plank(193, 312, 94, 8, oak, 4)
  for (const x of [15, 465]) g.lamp(x, 192)
  return g
}
function wallFlowers(g, x, y) {
  const { rect, tuft, flower, drape, pick, dice } = g
  rect(x, y, 64, 9, oak[4], W[0], oak[6], W[2])
  for (let i = 0; i < 7; i++) tuft(x + 4 + i * 9, y - 2, 7, 4)
  for (let i = 0; i < 26; i++) flower(x + 1 + dice(63), y - 2 - dice(6), pick([C, R, V]), 1 + dice(2))
  for (const dx of [0, 31, 57]) drape(x + dx, y, 6 + dice(9))
}
function bouquetTub(g, x, y, a, clay = glass) {
  const { l, r, flower, oval, p, shadow, dice } = g
  shadow(x, y, 13, 3)
  for (let i = 0; i < 12; i++) {
    const u = x - 12 + dice(25),
      v = y - 17 - dice(11)
    l(L[1], x, y - 10, u, v)
    p(L[2], u - 3, v, u, v - 5, u + 4, v - 2, u + 2, v + 5)
    l(L[5], u, v - 3, u + 1, v + 1)
  }
  for (let j = 0; j < 10; j++) {
    const u = x - 11 + dice(23),
      v = y - 32 + dice(13)
    if (a === R) {
      oval(R[1], u, v, 4, 4)
      oval(R[3], u, v - 1, 3, 3)
      r(R[5], u - 2, v - 3, 4)
      r(R[6], u - 2, v - 2, 1, 2)
      r(R[1], u, v - 1, 2)
      r(R[5], u + 2, v + 1, 1, 2)
    } else if (a === Y) {
      flower(u, v, Y, 3)
      oval(oak[1], u, v, 2, 2)
      r(oak[4], u - 1, v - 1, 2)
    } else flower(u, v, a, 2 + dice(2))
  }
  g.pot(x, y, 2, clay)
  r(clay[6], x - 5, y - 6, 11)
  r(clay[5], x - 4, y - 4, 9)
}
function floristSprite(g, x, y) {
  // Copper curls, flower pin, linen sleeves and a moss apron.
  g.at(x - 15, y - 43, () => {
    g.stamp(0, 0, [
      '..........bbbbbbbb............',
      '.........beeffeeedb...........',
      '........beffffeeedcb..........',
      '........befeedeeddcb..........',
      '........beddccccdccb..........',
      '.......bbcccccccccbb..........',
      '.....bbdddddddddddddbb........',
      '....bdeeeffffeeedeedddb.......',
      '...bdefffeeeeeeeeeeedddb......',
      '...beffeeeeeeedddeeeeeddb.....',
      '..beeeeedeeedddccddeeeddcb....',
      '..beeeeddeeddccsscdeeeedcb....',
      '..beeeeddeddcssssscdfeedcb....',
      '.beeeeddeddcsSSSSSscdeeedcb...',
      '.bdeeddcdcsSSSSSSSSSscdedcb...',
      '.bddddcssSSSSSSSSSSSSscddcb...',
      '.bdddcsSSScccSSSSScccSscdcb...',
      '.bdcdcsSSSSSSSSSSSSSSSScccb...',
      '.bcccbsSSSkwSSSSSSkwSSSbbcb...',
      '.bccbssSSSkkSSSSSSkkSSSssbb...',
      '..bcbssSSSkkSSSSSSkkSSSssb....',
      '...bcbsspppSSSSSSSSSpppsbb....',
      '...bccbspppSSSSSSSSSpppscb....',
      '...bcccbsSSSSbSSSbSSSSsbcb....',
      '....bbbcbssSSSbbbSSSssbcb.....',
      '......bcbcbssssssssbccbb......',
      '......bbbbwbbbssbbbwwbb.......',
      '.....bwwwwTwwwbbwwwTwwwb......',
      '....bwwwwwTwwYYFwwwTwwwwb.....',
      '....bwwwwwTwwFFYwwwTwwwwb.....',
      '...bwwiwwbTwwYYFwwwTbwwiwb....',
      '...biwiwibGTTTTTTTTGbwiwwb....',
      '...biiiwibGAGGGGGGAGbwiiib....',
      '...biiiibTGGGGGGGGGGTbiiib....',
      '...biiiibTGGAAGGAAGGTbiiib....',
      '....bsssbTGGGGGGGGGGTbssb.....',
      '....bsssbTGGGGGGGGGGTbssb.....',
      '....bbbbtTTTTTTTTTTTTtbbb.....',
    ])
    g.flower(23, 12, C, 3)
    g.flower(25, 16, Y, 1)
  })
  g.shine(x, y - 18, 48, 48, g.night ? 0.85 : 0.12)
}
function register(g, x, y) {
  const { rect, r } = g
  rect(x - 12, y - 12, 25, 14, M[3], W[0], M[5], M[1])
  rect(x - 10, y - 22, 21, 12, M[3], W[0], M[5], M[1])
  rect(x - 7, y - 20, 15, 6, Y[6], W[1])
  for (let i = 0; i < 4; i++) r(W[3], x - 5 + i * 3, y - 18, 2, 3)
  r(W[0], x - 10, y - 8, 21, 6)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) r(i === 5 ? R[4] : C[6], x - 9 + i * 3, y - 8 + j * 3, 2, 2)
  r(Y[4], x - 3, y, 7)
}
export function florist(mode) {
  const g = inside(mode, 'florist')
  const { r, rect, l, beam, plank, plant, flower, tuft, drape, lamp, shine, shadow, p, night } = g
  for (const x of [46, 137, 337, 426]) beam(x, 8, 8, 111)
  for (const x of [63, 353]) wallFlowers(g, x, 92)
  for (const x of [32, 144, 332, 446]) hanging(g, x, 12, 24, x < 240 ? R : V)
  // Suspended garlands over the central alcove.
  rect(162, 18, 156, 91, M[4], W[1], M[6], M[2])
  for (let i = 0; i < 18; i++) r(M[3], 166 + i * 9, 21, 1, 81)
  for (const x of [157, 316]) beam(x, 10, 8, 101)
  for (let i = 0; i < 15; i++) {
    const u = 162 + i * 11,
      v = 24 + Math.round(Math.sin((i * Math.PI) / 14) * 13)
    tuft(u, v, 9, 6)
    flower(u - 3, v - 2, i % 2 ? V : C, 2)
    flower(u + 3, v + 1, R, 1)
    if (i % 3 === 0) drape(u - 3, v, 11, V)
  }
  for (const x of [185, 294]) {
    r(W[1], x, 13, 2, 46)
    lamp(x, 65, 2)
    shine(x, 114, 55, 60, night ? 0.9 : 0.15)
  }
  for (const [x, h] of [
    [24, 128],
    [385, 128],
  ]) {
    cabinet(g, x, h, 70, 1)
    jars(g, x + 4, h - 31, 3)
    plant(x + 50, h - 30, null, 1, M)
  }
  plank(183, 83, 114, 6, oak)
  for (const x of [192, 211, 271, 287]) plant(x, 82, x === 271 ? V : null, 1, M)
  floristSprite(g, 240, 124)
  // Counter with slatted display and two open compartments.
  shadow(240, 164, 85, 7)
  rect(155, 118, 170, 44, M[3], W[0], M[5], M[1])
  for (let j = 0; j < 18; j++) r(M[2], 158 + j * 9, 137, 1, 24)
  for (const x of [160, 273]) {
    rect(x, 140, 47, 18, W[1], W[0], M[5], M[1])
    jars(g, x + 3, 156, 4)
  }
  rect(216, 139, 48, 20, W[2], W[0], Y[5], W[1])
  for (const u of [-1, 1]) {
    l(M[5], 240, 152, 240 + u * 9, 149, 240 + u * 17, 150)
    flower(240 + u * 14, 148, V, 1)
  }
  flower(240, 148, C, 3)
  plank(151, 116, 178, 22, oak, 5)
  plank(153, 158, 174, 6, oak, 3)
  register(g, 192, 130)
  bouquetTub(g, 308, 127, V, M)
  rect(220, 119, 16, 12, C[7], W[1], C[5])
  for (let j = 0; j < 3; j++) r(C[3], 223, 121 + 3 * j, 10)
  r(M[0], 239, 123, 2, 9)
  l(W[1], 254, 125, 273, 128)
  l(W[1], 266, 128, 273, 124)
  flower(255, 126, R, 3)
  flower(262, 122, C, 2)
  r(R[3], 267, 125, 3, 5)
  // Stepped stands leave the central aisle open all the way to the till.
  for (const [i, x] of [22, 358].entries()) {
    table(g, x, 141, 100, 24)
    for (let j = 0; j < 3; j++) bouquetTub(g, x + 17 + j * 32, 155, [R, C, Y, V, R, C][i * 3 + j], j % 2 ? M : glass)
    for (const j of [0, 1]) plant(x + 28 + 41 * j, 198, [V, Y, R, V][i * 2 + j], 2, j ? oak : C)
    table(g, x + 7, 249, 92, 22)
    for (let j = 0; j < 3; j++) bouquetTub(g, x + 22 + j * 30, 262, [Y, V, C, C, Y, R][i * 3 + j])
  }
  for (const [x, a] of [
    [135, R],
    [345, C],
  ]) {
    plant(x, 149, a, 2, glass)
    plant(x, 290, null, 2)
  }
  for (const u of [25, 82, 392, 451]) plant(u, 301, null, 1, oak)
  for (const x of [160, 319]) {
    table(g, x - 13, 277, 26, 12)
    lampshade(g, x, 285)
  }
  rug(g, 168, 185, 144, 61, M)
  for (const u of [0, 1])
    for (let j = 0; j < 3; j++) {
      const x = 183 + (u ? 91 : 0) + j * 11
      flower(x, 215, j === 1 ? R : Y, 2)
    }
  for (const [i, x] of [65, 414].entries()) {
    shadow(x, 226, 19, 6)
    if (i) watering(g, x, 225)
    else g.cat(x, 226, true)
  }
  if (night) shine(240, 179, 93, 73, 0.58)
  return g.finish()
}

function packageBox(g, x, y, s = 1) {
  const { rect, r, shadow } = g
  shadow(x, y, 12 * s, 3 * s)
  rect(x - 10 * s, y - 15 * s, 21 * s, 16 * s, oak[4], W[0], oak[6], oak[2])
  r(oak[5], x - 9 * s, y - 14 * s, 18 * s, 5 * s)
  r(oak[1], x - 9 * s, y - 10 * s, s * 19)
  r(C[6], x - s, y - 14 * s, 3 * s, 14 * s)
  r(C[5], x - 9 * s, y - 8 * s, 19 * s, 2 * s)
  rect(x + 3 * s, y - 5 * s, 5 * s, 4 * s, C[7], W[2])
  r(R[3], x - s, y - 8 * s, 3 * s, 3 * s)
}
function pinboard(g, x, y, w, h) {
  const { rect, r, pick, dice } = g
  rect(x, y, w, h, oak[3], W[0], oak[5], oak[1])
  rect(x + 4, y + 4, w - 8, h - 8, oak[4], W[1], oak[2])
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 4; i++) {
      const u = x + 8 + Math.floor(((w - 14) * i) / 4),
        v = y + 8 + j * Math.floor((h - 12) / 2) + dice(3)
      rect(u, v, Math.floor((w - 19) / 4), 17, pick([C[6], M[6], C[7], R[6]]), W[2])
      for (let k = 0; k < 3; k++) r(C[2], u + 3, v + 5 + k * 3, 4 + dice(5))
      r(R[2], u + 5, v - 1, 3, 3)
      r(R[5], u + 5, v - 1)
    }
}
function villageMap(g, x, y) {
  const { r, l, rect, oval, plank, p, tuft } = g
  rect(x, y, 105, 61, C[5], W[0], W[6], W[2])
  rect(x + 3, y + 3, 99, 55, M[5], oak[2])
  for (let i = 0; i < 10; i++) {
    oval(glass[3], x + 7, y + 6 + i * 5, 3 + (i % 4), 2)
    oval(M[3], x + 93, y + 6 + i * 5, 4, 2)
  }
  for (const offset of [-1, 0, 1]) {
    l(C[6], x + 26, y + 21 + offset, x + 78, y + 21 + offset)
    l(C[6], x + 26, y + 46 + offset, x + 78, y + 46 + offset)
    l(C[6], x + 52 + offset, y + 20, x + 52 + offset, y + 45)
  }
  for (const [i, u] of [30, 74].entries())
    for (const v of [17, 42]) {
      rect(x + u - 6, y + v - 6, 13, 9, C[6], W[0])
      p(i ? R[2] : M[1], x + u - 8, y + v - 5, x + u, y + v - 12, x + u + 8, y + v - 5)
      r(W[2], x + u - 2, y + v - 2, 4, 5)
    }
  g.flower(x + 52, y + 33, C, 3)
  plank(x - 1, y - 1, 107, 4, oak)
  plank(x - 1, y + 58, 107, 4, oak)
}
export function cottage(mode) {
  const g = inside(mode, 'cottage', maple)
  const { r, rect, l, oval, beam, plank, plant, drape, flower, lamp, shadow, shine, night } = g
  for (const u of [46, 164, 319, 446]) beam(u, 7, 9, 107)
  curtain(g, 49, 25, 68, 1, false)
  curtain(g, 167, 25, 68, -1, false)
  plank(50, 88, 117, 6, oak)
  plant(169, 99, null, 1, M)
  hanging(g, 45, 14, 20, C)
  botanical(g, 361, 30, 26, 35, Y)
  botanical(g, 395, 26, 24, 30, V)
  bed(g, 349, 74, M, seafoam, false)
  table(g, 300, 104, 37, 22)
  lampshade(g, 319, 114)
  plant(440, 183, null, 2, M)
  villageMap(g, 187, 28)
  table(g, 156, 112, 136, 26)
  // Courier helmet with brass fastenings, postcards and a pen.
  oval(W[0], 189, 122, 14, 7)
  oval(Y[1], 188, 117, 13, 12)
  oval(Y[3], 188, 115, 12, 10)
  oval(Y[4], 185, 112, 8, 6)
  r(W[1], 186, 118, 19, 9)
  r(S[2], 188, 119, 16, 6)
  r(S[5], 192, 120, 11, 2)
  g.flower(180, 116, C, 2)
  plank(188, 115, 20, 4, oak)
  for (const [x, y] of [
    [215, 116],
    [226, 119],
  ]) {
    rect(x, y, 16, 11, C[7], oak[1])
    l(oak[2], x + 1, y + 1, x + 8, y + 6, x + 15, y + 1)
    r(R[3], x + 7, y + 5, 3, 2)
  }
  r(M[1], 246, 118, 2, 12)
  r(Y[4], 246, 118, 2, 3)
  packageBox(g, 271, 128)
  plant(161, 122)
  cabinet(g, 20, 152, 67, 2)
  books(g, 31, 99, 22)
  plant(73, 98, C)
  for (const [x, y] of [
    [106, 132],
    [71, 176],
    [120, 166],
  ])
    packageBox(g, x, y, 2)
  packageBox(g, 89, 146)
  lamp(181, 68)
  lamp(296, 66)
  // Old radio and a blue canvas satchel with a buckled strap.
  table(g, 27, 227, 71, 28)
  rect(39, 223, 44, 24, M[2], W[0], M[4], M[1])
  for (let i = 0; i < 5; i++) r('k', 42, 227 + i * 3, 16)
  rect(63, 227, 17, 8, Y[5], W[1], Y[3])
  r(R[2], 71, 228, 1, 6)
  for (const u of [68, 76]) oval(C[5], u, 240, 2, 2)
  l(W[0], 76, 224, 90, 201)
  shadow(124, 273, 18, 4)
  rect(114, 241, 21, 17, W[4], W[0], W[5])
  rect(117, 244, 15, 11, maple[4], W[1])
  rect(106, 250, 36, 23, M[2], W[0], M[4], M[1])
  rect(105, 249, 38, 14, M[3], W[0], M[5], M[2])
  rect(121, 258, 6, 8, Y[4], W[0], Y[6])
  rug(g, 154, 178, 173, 66, seafoam)
  // Compass rose on the rug
  for (const d of [-1, 1]) {
    g.p(M[4], 240, 211, 240 + 18 * d, 211, 240, 207)
    g.p(M[3], 240, 211, 240 + 18 * d, 211, 240, 215)
    g.p(M[4], 240, 211, 240, 211 + 18 * d, 236, 211)
    g.p(M[3], 240, 211, 240, 211 + 18 * d, 244, 211)
  }
  oval(Y[3], 240, 211, 4, 4)
  oval(C[7], 240, 211, 3, 3)
  cabinet(g, 385, 291, 69, 2)
  books(g, 395, 239, 26, 11)
  plant(439, 238)
  for (const x of [43, 170, 313]) plant(x, 300, null, 2)
  packageBox(g, 354, 289, 2)
  g.cat(371, 208, true)
  if (night) shine(220, 120, 91, 94, 0.91)
  return g.finish()
}
export function hall(mode) {
  const g = inside(mode, 'hall', parquet)
  const { r, rect, beam, plank, plant, shadow, lamp, shine, night, flower, p, l } = g
  for (const x of [56, 168, 305, 416]) beam(x, 8, 10, 107)
  for (const x of [98, 322]) wallFlowers(g, x - 1, 91)
  for (const x of [35, 445]) {
    g.lamp(x, 63, 2)
    plant(x, 144, null, 2, M)
  }
  pinboard(g, 190, 27, 100, 61)
  for (const x of [179, 301]) {
    r(W[1], x, 10, 2, 58)
    lamp(x, 75, 2)
  }
  // The village colours hang behind the assembly desk.
  for (const x of [76, 397]) {
    p(W[1], x - 14, 20, x + 14, 20, x + 14, 80, x, 92, x - 14, 80)
    p(R[2], x - 11, 21, x + 11, 21, x + 11, 78, x, 88, x - 11, 78)
    r(Y[4], x - 9, 26, 1, 52)
    r(Y[4], x + 9, 26, 1, 52)
    flower(x, 52, C, 4)
    plank(x - 15, 19, 31, 6, oak)
  }
  table(g, 162, 105, 156, 31)
  for (const x of [181, 298]) lampshade(g, x, 122)
  books(g, 200, 125, 17)
  for (const x of [224, 240]) {
    rect(x, 110, 17, 17, C[6], W[1], C[7], C[3])
    for (let j = 0; j < 4; j++) r(C[2], x + 3, 114 + j * 3, 10)
  }
  r(S[0], 261, 112, 3, 14)
  r(Y[4], 261, 114, 3, 3)
  rug(g, 175, 163, 130, 82, R)
  rect(189, 174, 102, 60, R[2], W[2], R[5], R[1])
  rect(193, 178, 94, 52, R[3], Y[4])
  for (const v of [183, 224]) for (let i = 0; i < 8; i++) r(Y[4], 202 + 10 * i, v, 5, 2)
  for (const u of [-1, 1]) {
    l(Y[5], 240, 212, 240 + u * 22, 201, 240 + u * 24, 193)
    for (let j = 0; j < 3; j++) flower(240 + u * (12 + j * 5), 205 - j * 5, C, 1)
  }
  flower(240, 203, Y, 4)
  for (const x of [57, 350]) {
    for (const v of [180, 214, 248]) {
      shadow(x + 35, v + 5, 36, 6)
      for (const dx of [3, 62]) beam(x + dx, v - 10, 6, 19)
      plank(x, v - 14, 73, 14, oak, 4)
      plank(x - 1, v - 20, 75, 7, oak, 3)
      rect(x + 6, v - 10, 61, 8, R[3], W[1], R[4], R[1])
    }
    plant(x + 34, 150, null, 2)
    plant(x + 76, 150, C, 1)
  }
  for (const x of [26, 343]) {
    cabinet(g, x, 302, 103, 1)
    plant(x + 12, 272, V)
    books(g, x + 33, 271, 45)
    plant(x + 92, 272)
  }
  for (const x of [150, 330]) {
    beam(x - 2, 190, 5, 35)
    shadow(x, 226, 7, 3)
    lamp(x, 204)
  }
  if (night) shine(243, 127, 91, 104, 0.65)
  return g.finish()
}

export function bakery(mode) {
  const terraOven = palette('3b2430 633033 844039 a05342 ca744f e79a6c f5bb91 fde4c1')
  const g = inside(mode, 'bakery', parquet)
  const { plank, beam, r, l, oval, rect, shine, lamp, plant, night } = g
  for (const x of [34, 129, 343, 437]) beam(x, 6, 8, 109, oak)
  for (const x of [46, 130, 349, 433]) hanging(g, x, 12, 30, x < 200 ? Y : R)
  // Masonry oven with brass hatch and three copper pans.
  rect(198, 0, 84, 109, terraOven[3], W[0], W[5], W[1])
  for (let j = 0; j < 12; j++)
    for (let k = 0; k < 5; k++) {
      const x = 200 + k * 16
      r(terraOven[2], x, 8 + j * 8, 16)
      r(terraOven[1], x + 8 * (j % 2), j * 8, 1, 8)
      r(terraOven[4], x + 2, j * 8 + 2, 6)
    }
  oval(W[1], 240, 73, 34, 32)
  oval(C[4], 240, 73, 32, 30)
  oval(W[0], 240, 74, 28, 26)
  rect(212, 70, 57, 25, W[0], W[0])
  for (let j = 0; j < 20; j++) {
    const h = g.dice(12) + 5
    r(Y[2], 220 + 2 * j, 88 - h, 2, h)
    r(Y[4], 220 + 2 * j, 95 - h, 2, h - 4)
  }
  plank(202, 88, 76, 9, oak)
  g.p(W[1], 202, 48, 216, 17, 265, 17, 278, 48)
  g.p(M[3], 205, 46, 218, 19, 263, 19, 275, 46)
  rect(200, 41, 81, 8, M[3], M[0], M[5], M[1])
  for (const x of [214, 265]) r(Y[4], x, 44, 3, 2)
  shine(240, 76, 39, 39, 0.99)
  for (const x of [145, 288]) {
    for (let j = 0; j < 2; j++) {
      const y = j * 24 + 53
      plank(x, y, 47, 6)
      jars(g, x + 3, y - 1, 4)
    }
  }
  for (const x of [185, 295]) {
    r(W[1], x, 3, 2, 54)
    lamp(x, 68, 2)
  }
  // Pastry case, tags, paper bag and till.
  for (const x of [34, 344]) {
    cabinet(g, x, 139, 102, 2)
    for (let j = 0; j < 3; j++) pastry(g, x + 21 + 30 * j, 88, j)
    plant(x + 52, 139, Y, 1, M)
  }
  g.shadow(240, 161, 99, 10)
  rect(145, 110, 190, 55, W[4], W[0], W[6], W[2])
  plank(142, 107, 196, 17, oak, 5)
  register(g, 166, 119)
  for (let j = 0; j < 3; j++) {
    const x = 197 + j * 43
    oval(W[0], x, 117, 17, 6)
    oval(C[6], x, 116, 16, 5)
    pastry(g, x, 113, j)
    rect(x - 8, 121, 17, 8, C[7], W[1])
    r(W[4], x - 4, 124, 9, 2)
  }
  for (let i = 0; i < 4; i++) {
    const x = 149 + i * 46
    rect(x, 131, 44, 29, W[1], W[0], C[4], W[2])
    for (let j = 0; j < 2; j++) pastry(g, x + 13 + j * 18, 147 + j * 3, i % 3)
    r(C[5], x + 3, 134, 29)
    l(C[6], x + 9, 134, x + 4, 139)
  }
  plant(319, 118, R, 1, M)
  rug(g, 153, 181, 174, 58, cloth)
  for (const x of [82, 398]) {
    for (const u of [x - 32, x + 32]) {
      g.shadow(u, 247, 14, 5)
      for (const i of [-9, 7]) beam(u + i, 229, 4, 19)
      rect(u - 11, 222, 23, 17, terraOven[4], W[0], R[6], R[2])
    }
    table(g, x - 45, 180, 90, 31)
    for (let j = 0; j < 5; j++) for (let i = 0; i < 10; i++) r((i + j) % 2 ? C[6] : R[5], x - 30 + i * 6, 181 + j * 6, 6, 6)
    oval(W[1], x, 198, 17, 9)
    oval(C[7], x, 197, 16, 8)
    pastry(g, x, 194, x < 200 ? 1 : 2)
    oval(W[1], x + 27, 193, 7, 5)
    rect(x + 20, 183, 12, 12, M[5], M[0], C[7], M[2])
    oval(C[6], x + 26, 184, 6, 3)
    oval(W[2], x + 26, 184, 5, 2)
    g.lamp(x, 148)
    shine(x, 190, 53, 47, night ? 0.83 : 0.16)
    plant(x, 289, null, 2, M)
  }
  g.cat(146, 265, true)
  return g.finish()
}
