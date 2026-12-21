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
import { sea, horizon } from './water.mjs'

const tile = palette('242339 323349 434359 565873 696e89 85889b acaab0 c4c6bd')
const terra = palette('402940 623346 87404a a8524d cb6b51 df8360 f3a278 ffbe89')
const soil = palette('5a4547 835849 9e7057 b7825f ca9a6b d9af7c e7c68d f0d39b')
const grass = palette('263a3d 345347 476c4b 5f844a 7f9f50 9eb555 bccc67 e2da7d')
const bay = palette('203049 20425a 25586c 2d7382 368e93 57afa8 88d6be d5f4d2')

function roof(g, x, y, w, h, a = tile) {
  const { rect, r, p, l, dice } = g
  p('k', x + 6, y, x + w - 6, y, x + w, y + h, x + w, y + h + 5, x, y + h + 5, x, y + h)
  r(W[2], x + 1, y + h + 1, w - 1, 4)
  r(W[4], x + 1, y + h + 2, w - 2)
  for (let j = 0; j < h; j += 5) {
    const yy = y + j
    const inset = 1 + Math.round(6 * (1 - j / h))
    r(a[1], x + inset, yy, w - 2 * inset, 6)
    for (let i = 0; i < w - 2 * inset - 5; i += 6) {
      const u = x + inset + i,
        v = dice(5) ? 3 : 2
      r(a[0], u, yy + 1, 6, 5)
      r(a[v], u, yy, 5, 4)
      r(a[v + 1], u + 1, yy + 4, 3)
      r(a[v + 1], u, yy + 1, 1, 3)
      r(a[v - 1], u + 4, yy, 1, 4)
      if (dice(3) === 0) r(a[5], u + 1, yy + 1, 2)
    }
  }
  for (const i of [0, 1]) {
    const sign = i ? -1 : 1,
      xx = i ? x + w : x
    for (let j = 0; j < 4; j++) l(a[[0, 5, 3, 1][j]], xx + 7 * sign + j * sign, y, xx + sign * j, y + h)
  }
  rect(x + 5, y - 3, w - 9, 5, a[3], a[0], a[5], a[1])
  for (let i = 0; i < w - 15; i += 10) r(a[1], x + 8 + i, y - 2, 1, 3)
  r(a[0], x - 1, y + h, w + 3)
  r(a[4], x, y + h - 1, w + 1)
}
function gable(g, x, y, w, h, a = tile) {
  const { r, p, l, rect } = g
  p(W[0], x - w, y + h, x, y, x + w, y + h)
  p(W[3], x - w + 5, y + h, x, y + 5, x + w - 5, y + h)
  for (let i = 10; i < h; i += 5) {
    const half = Math.floor(((i - 6) * w) / h)
    r(W[1], x - half, y + i, half * 2)
    r(W[4], x - half, y + i + 1, half * 2)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++)
      l([a[0], a[1], W[4], W[2], a[0], a[4], a[5], a[3], a[1], a[0]][i], x, y + 6 - i, x + (w + 3) * side, y + h + 7 - i)
    for (let j = 5; j < h; j += 7) {
      const u = x + Math.round((j * w) / h) * side
      l(a[0], u - side, y + j + 1, u + side, y + j - 2)
    }
    rect(x + w * side - 3, y + h + 4, 7, 5, W[3], 'k', W[5], W[1])
  }
  r(a[0], x - 1, y - 4, 3, 3)
}
function pane(g, x, y, w, h, trim = M) {
  const { rect, r, l, night, rain, lit, shine, dice } = g
  rect(x - 2, y - 2, w + 4, h + 5, W[3], W[0], W[4], W[1])
  rect(x, y, w, h, night ? lit(Y[4]) : rain ? S[4] : M[3], W[0])
  if (night) {
    r(lit(Y[5]), x + 1, y + 3, w - 2, h - 5)
    r(lit(Y[6]), x + 3, y + 4, w - 6, h - 6)
    shine(x + Math.floor(w / 2), y + Math.floor(h / 2), w * 1.25, h * 1.4, 0.82)
  } else {
    r(M[2], x + 1, y + 1, w - 2, 3)
    r(M[4], x + 1, y + 5, w - 2, h - 7)
    for (let i = 1; i < w; i += 7) l(M[6], x + i, y + 5, x + Math.min(w - 2, i + 4), y + 1)
  }
  const cols = Math.max(2, Math.round(w / 9))
  for (let i = 1; i < cols; i++) {
    const u = x + Math.round((w * i) / cols)
    r(W[1], u, y, 2, h)
    r(W[4], u, y + 1, 1, h - 2)
  }
  const mid = y + Math.floor(h * 0.46)
  r(W[1], x, mid, w, 2)
  r(W[4], x + 1, mid, w - 2)
  for (let i = 0; i < w - 6; i += 8) {
    const b = 2 + dice(4)
    r(trim[1], x + i + 3, y + h - b, 3, b)
    r(trim[2], x + i + 2, y + h - b - 2, 5, 3)
    r(trim[3], x + i + 3, y + h - b - 3, 2)
  }
  rect(x - 3, y + h, w + 6, 4, trim[3], W[0], trim[5])
}
export function door(g, x, y, w, h, trim = M, heart = false) {
  const { rect, r, l, p, stamp, shadow, shine, night } = g
  const u = x - Math.floor(w / 2),
    v = y - h
  rect(u - 4, v - 4, w + 8, h + 5, W[2], W[0], W[5], W[1])
  rect(u, v, w, h, trim[2], 'k', trim[4], trim[1])
  for (let i = 3; i < w - 1; i += 4) r(trim[3], u + i, v + 2, 1, h - 5)
  rect(u + 3, v + 3, w - 6, 16, trim[1], trim[0], trim[4], trim[0])
  if (heart)
    stamp(x - 5, v + 6, [
      '.www...www.',
      'wXXXw.wXXXw',
      'wXzwXwXXXXw',
      'wXXzXXXXXww',
      '.wXXXXXRRw.',
      '..wXXXRRw..',
      '...wXRRw...',
      '....wRw....',
      '.....w.....',
    ])
  else {
    rect(u + 5, v + 5, w - 10, 12, night ? Y[5] : M[5], W[0], night ? Y[4] : M[3])
    r(W[1], x, v + 5, 1, 12)
    r(W[1], u + 5, v + 10, w - 10)
  }
  rect(u + 3, y - 15, w - 6, 12, trim[3], trim[1], trim[4], trim[2])
  r(W[0], u + w - 5, y - 20, 4, 4)
  r(Y[4], u + w - 5, y - 20, 3, 3)
  r(Y[6], u + w - 5, y - 20)
  shadow(x, y + 10, Math.floor(w * 0.9), 4, 0.22)
  for (let i = 0; i < 3; i++) {
    const xx = u - 3 - i * 2
    rect(xx, y + i * 4, w + 6 + i * 4, 5, S[5], S[1], C[5], S[3])
    r(S[3], xx + 9 + i * 3, y + 1 + i * 4, 1, 2)
  }
  rect(u - 2, y - 2, w + 4, 3, W[4], W[0], W[6])
  if (night) shine(x, y + 10, 24, 19, 0.59)
}
function chimney(g, x, y) {
  const { rect, r } = g
  rect(x, y, 14, 33, S[3], S[0], S[5], S[1])
  for (let i = 1; i < 28; i += 4) {
    r(S[1], x + 1, y + i, 12)
    r(S[4], x + 1, y + i + 1, 8)
    r(S[2], x + (i % 8 === 1 ? 4 : 8), y + i + 1, 1, 3)
  }
  rect(x - 2, y - 2, 18, 6, S[3], S[0], S[5], S[1])
}
function daisy(g, x, y) {
  const { oval, r } = g
  for (const [i, j] of [
    [0, -4],
    [-4, -1],
    [4, -1],
    [-3, 3],
    [3, 3],
  ]) {
    oval(W[1], x + i, y + j, 3, 3)
    oval(C[7], x + i, y + j - 1, 2, 2)
  }
  oval(Y[1], x, y, 3, 3)
  oval(Y[4], x, y - 1, 2, 2)
  r(Y[6], x - 1, y - 2, 2)
}
function awning(g, x, y, w, trim) {
  const { r, p, l } = g
  r(W[0], x - 2, y + 11, w + 4, 8)
  for (let i = 0; i < w; i += 7) {
    const a = (i / 7) % 2 ? C : trim,
      u = x + i
    p(a[4], u + 2, y, u + 8, y, u + 6, y + 12, u, y + 12)
    l(a[5], u + 3, y, u + 1, y + 10)
    r(a[6], u, y + 10, 7)
    r(a[2], u, y + 12, 7, 3)
    r(a[3], u + 1, y + 14, 5, 2)
    r(a[5], u + 2, y + 14, 3)
  }
  r(W[0], x + 1, y - 1, w)
}
function building(g, cx, y, w, shop = false) {
  const { rect, r, plank, beam, shadow, plant, lamp, drape, bush, tuft, flower, shine, night } = g
  const x = cx - w / 2,
    top = y - 62,
    a = shop ? tile : terra
  shadow(cx + 9, y + 3, w / 2 + 15, 14, 0.35)
  rect(x, top, w, 64, C[4], W[0], C[5], W[2])
  for (let i = 2; i < 59; i += 6) plank(x + 1, top + i, w - 2, 6, shop ? W : C, shop ? 4 : 5)
  rect(x - 1, y - 7, w + 2, 10, S[3], S[1], S[5], S[2])
  for (let i = 0; i < w - 8; i += 9) {
    r(S[1], x + i + 2, y - 6, 1, 4)
    r(S[2], x + i + 5, y - 2, 1, 4)
    r(S[5], x + i + 2, y - 1, 4)
  }
  for (const u of [x + 1, cx - 23, cx + 17, x + w - 8]) beam(u, top + 3, 7, 57)
  if (shop) chimney(g, x + 16, y - 111)
  else chimney(g, x + w - 29, y - 116)
  roof(g, x - 8, y - 100, w + 15, 45, a)
  if (shop) {
    for (const u of [x + 27, x + w - 25]) {
      gable(g, u, y - 89, 16, 16, a)
      pane(g, u - 7, y - 78, 14, 11, W)
    }
  } else {
    gable(g, cx, y - 116, 40, 37, a)
    pane(g, cx - 11, y - 96, 22, 14, W)
    beam(cx - 22, y - 85, 5, 32)
    beam(cx + 17, y - 85, 5, 32)
    gable(g, cx, y - 77, 27, 24, a)
  }
  door(g, cx, y, shop ? 25 : 24, 43, shop ? M : tile, !shop)
  for (const side of [-1, 1]) {
    const u = side < 0 ? x + 11 : cx + 28,
      ww = w / 2 - 39
    pane(g, u, top + 23, ww, 24, W)
    if (shop) awning(g, u - 3, top + 10, 42, R)
    else {
      rect(u - 6, top + 21, 5, 27, M[2], M[0], M[4])
      rect(u + ww + 1, top + 21, 5, 27, M[2], M[0], M[4])
      for (let j = 0; j < 4; j++) {
        r(M[4], u - 5, top + 24 + j * 5, 3)
        r(M[4], u + ww + 2, top + 24 + j * 5, 3)
      }
    }
    const pos = u + Math.floor(ww / 2)
    rect(u - 1, y - 11, ww + 2, 8, W[3], W[0], W[5], W[1])
    tuft(pos, y - 13, Math.floor(ww / 2) + 2, 5)
    for (let j = 0; j < ww; j += 4) flower(u + j, y - 15 + g.dice(5), g.pick(shop ? [C, R, V] : [R, C]), 1)
    if (shop) {
      for (let j = 0; j < 3; j++) plant(u + 3 + j * 14, y + 6 + (j % 2) * 4, [Y, R, V][(j + (side > 0 ? 1 : 0)) % 3], 1, [W, M, C][j])
    } else bush(pos + side * 7, y + 7, 16, 8, side < 0 ? C : R)
    const edge = side < 0 ? x : x + w
    tuft(edge, y - 49, 9, 7)
    for (let i = 0; i < 4; i++) drape(edge - 6 + i * 4, y - 50, 9 + g.dice(16), i % 2 ? V : null)
    lamp(cx + side * 19, y - 24)
  }
  if (shop) {
    gable(g, cx, y - 111, 28, 27, tile)
    rect(cx - 13, y - 98, 27, 19, M[2], W[0], M[4], M[0])
    daisy(g, cx, y - 88)
    // Hand-lettered shop sign
    rect(cx - 24, y - 64, 49, 15, W[2], W[0], W[6], W[1])
    rect(cx - 22, y - 62, 45, 11, W[1], W[4])
    g.stamp(cx - 15, y - 60, [
      'wwww..w...w.w...w..wwww..www.',
      'w...w.w...w.ww..w.w.....w...w',
      'w...w.w...w.ww..w.w.....w...w',
      'wwww..w...w.w.w.w.w.www.wwwww',
      'w...w.w...w.w..ww.w...w.w...w',
      'w...w.w...w.w..ww.w...w.w...w',
      'wwww...www..w...w..www..w...w',
    ])
    r(Y[5], cx - 19, y - 57, 2, 2)
    r(Y[5], cx + 17, y - 57, 2, 2)
    if (night) shine(cx, y - 58, 39, 31, 0.93)
  }
}
function tree(g, x, y, size = 1, shade = 0) {
  const { shadow, tuft, beam, p, l, dice, oval } = g
  const s = (v) => Math.round(v * size)
  shadow(x + 3, y, s(25), s(8), 0.34)
  beam(x - s(5), y - s(33), s(11), s(32))
  for (const dir of [-1, 1]) {
    p(W[0], x + dir * s(5), y - 8, x + dir * s(10), y, x + dir * s(3), y - 1)
    l(W[3], x + dir * s(4), y - s(9), x + dir * s(7), y - 2)
  }
  oval(L[0], x, y - s(39), s(26), s(24))
  for (const [u, v, w, k] of [
    [0, 23, 15, -2],
    [15, 29, 14, -2],
    [-14, 29, 14, -1],
    [19, 42, 13, -1],
    [-19, 42, 13, 0],
    [3, 38, 17, -1],
    [10, 53, 14, 0],
    [-11, 51, 16, 0],
    [0, 60, 14, 1],
    [-9, 40, 9, 1],
  ]) {
    tuft(x + s(u), y - s(v), s(w), s(w * 0.88), L, shade + k)
  }
}
function fence(g, x, y, count) {
  const { beam, plank, shadow, r, flower } = g
  shadow(x + count * 5, y, count * 5, 3, 0.22)
  for (const h of [6, 12]) plank(x, y - h, count * 10, 5, W, 3)
  for (let i = 0; i <= count; i++) {
    const u = x + i * 10
    beam(u - 2, y - 16, 6, 18, W, 4)
    r(W[0], u - 1, y - 17, 4)
    r(W[5], u - 1, y - 16, 4)
    r(W[0], u, y - 11)
    r(W[0], u, y - 5)
    if (i % 3 === 0) flower(u + 4, y, C, 1)
  }
}
function streetlight(g, x, y) {
  const { shadow, r, l, beam, rect, lamp, shine, night } = g
  shadow(x, y, 10, 3)
  beam(x - 2, y - 48, 5, 49, W, 2)
  rect(x - 4, y - 7, 9, 8, S[2], 'k', S[4], S[1])
  rect(x - 3, y - 50, 22, 5, W[2], 'k', W[5])
  l('k', x + 3, y - 36, x + 11, y - 45)
  r(W[0], x + 14, y - 46, 2, 8)
  lamp(x + 15, y - 27)
  if (night) shine(x + 15, y + 1, 40, 20, 0.87)
}
function path(g, points, w) {
  const { r, oval, dice, pick } = g
  const spine = []
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [u, v] = points[i],
      dist = Math.ceil(Math.hypot(x - u, y - v))
    for (let j = 0; j < dist; j += 2) spine.push([Math.round(x + ((u - x) * j) / dist), Math.round(y + ((v - y) * j) / dist)])
  }
  for (const [x, y] of spine) oval(soil[3], x, y, w + dice(6), w - 4 + dice(5))
  for (const [x, y] of spine) oval(soil[5], x, y, w - 2 + dice(5), w - 6 + dice(5))
  for (const [x, y] of spine)
    for (let j = 0; j < w * 0.54; j++) {
      const dx = dice(w * 2 + 10) - w - 5,
        dy = dice(w * 2) - w
      const u = x + dx,
        v = y + dy
      if (g.data[v]?.[u] !== soil[5]) continue
      const a = pick([4, 4, 5, 6])
      r(soil[a], u, v, 1 + dice(4))
      if (!dice(7)) {
        r(soil[4], u, v, 4, 2)
        r(soil[6], u, v, 3)
      }
    }
}

function meadow(g) {
  const { width, height, oval, r, dice, pick } = g
  r(grass[3], 0, 0, width, height)
  for (let i = 0; i < 670; i++) {
    const x = dice(width),
      y = dice(height),
      a = pick([3, 4, 4, 4, 5])
    oval(grass[a], x, y, 6 + dice(24), 5 + dice(12))
  }
  for (let i = 0; i < 9800; i++) {
    const x = dice(width),
      y = dice(height)
    const n = grass.indexOf(g.data[y][x])
    if (n < 2 || n > 5) continue
    const k = pick([-1, 1])
    r(grass[n + k], x, y, 1 + dice(3))
    if (!dice(5)) {
      r(grass[n - 1], x, y - 1, 1, 2)
      r(grass[n + 1], x + 1, y - 2)
      r(grass[n + 1], x - 1, y - 1)
    }
  }
  for (let i = 0; i < 260; i++) {
    const x = dice(width),
      y = dice(height)
    for (let j = 0; j < 2 + dice(4); j++) {
      const u = x + dice(9),
        v = y + dice(6)
      r(grass[2], u, v, 2, 2)
      r(grass[6], u, v + 1)
      if (!dice(5)) g.flower(u + 1, v - 1, pick([Y, C, R]), dice(2))
    }
  }
}
function dock(g) {
  const { r, l, rect, dice, plank, oval, beam, shadow, stamp } = g
  const bank = (y) => Math.round(60 + 10 * Math.sin(y / 22) + 4 * Math.cos(y / 7) - Math.max(0, y - 162) * 0.8)
  for (let y = 0; y < 266; y++) {
    const w = bank(y)
    if (w <= 0) continue
    r(bay[2], 0, y, w)
    r(bay[3], 0, y, w - 8)
    for (let j = 0; j < 3; j++) r(bay[g.pick([2, 4, 5])], dice(Math.max(1, w - 13)), y, 2 + dice(10))
    if (y % 3 === 0) r(bay[6], w - 5, y, 5)
  }
  for (let y = 1; y < 252; y += 7) {
    const x = bank(y)
    oval(S[0], x, y, 7, 6)
    oval(S[3], x, y - 1, 6, 5)
    oval(S[4], x + 1, y - 3, 5, 3)
    r(S[6], x - 1, y - 5, 4)
    r(L[2], x + 4, y - 4, 4, 2)
  }
  shadow(50, 144, 41, 7)
  for (let i = 0; i < 8; i++) beam(24 + i * 9, 119, 10, 26, W, 4)
  for (const y of [118, 144])
    for (const x of [25, 50, 77]) {
      beam(x - 2, y - 5, 6, 11)
      oval(W[0], x, y - 5, 4, 3)
      oval(W[5], x, y - 6, 3, 2)
      r(W[2], x - 1, y - 6, 3)
    }
  // Dinghy moored at the pier.
  g.p(W[0], 8, 111, 12, 105, 37, 105, 43, 111, 38, 117, 15, 117)
  g.p(W[4], 9, 111, 14, 106, 36, 106, 41, 111, 36, 114, 16, 114)
  rect(15, 107, 21, 7, W[1], W[3])
  for (const x of [20, 29]) beam(x, 106, 4, 9)
  l('i', 30, 112, 49, 121)
  stamp(40, 128, [
    '...ww....',
    '..wIIw...',
    '.wIwwIw..',
    '..www....',
    '...ww....',
    'w..ww..w.',
    'Iw.ww.wI.',
    '.wIwwIw..',
    '..wIIw...',
    '...ww....',
  ])
}
function scooter(g, x, y) {
  const { r, oval, l, p, shadow, rect } = g
  shadow(x, y, 24, 4)
  for (const u of [x - 13, x + 13]) {
    oval('k', u, y - 6, 6, 6)
    oval(S[2], u, y - 6, 5, 5)
    oval(C[4], u, y - 6, 3, 3)
    oval(S[2], u, y - 6, 2, 2)
  }
  p(
    'k',
    x - 21,
    y - 7,
    x - 18,
    y - 15,
    x - 9,
    y - 18,
    x - 2,
    y - 16,
    x + 3,
    y - 9,
    x + 6,
    y - 9,
    x + 9,
    y - 15,
    x + 7,
    y - 24,
    x + 12,
    y - 24,
    x + 17,
    y - 15,
    x + 20,
    y - 10,
    x + 12,
    y - 12,
    x + 6,
    y - 5,
    x - 19,
    y - 5,
  )
  p(
    'R',
    x - 20,
    y - 7,
    x - 16,
    y - 15,
    x - 4,
    y - 15,
    x + 2,
    y - 8,
    x + 6,
    y - 8,
    x + 10,
    y - 15,
    x + 9,
    y - 23,
    x + 11,
    y - 22,
    x + 16,
    y - 14,
    x + 12,
    y - 14,
    x + 5,
    y - 6,
  )
  oval('X', x - 10, y - 11, 7, 4)
  r('z', x - 14, y - 14, 8)
  r('b', x - 15, y - 10, 8)
  r('i', x - 16, y - 9, 7)
  rect(x - 17, y - 19, 17, 5, W[1], 'k', W[3])
  rect(x + 6, y - 26, 10, 6, 'R', 'k', 'X')
  r(Y[5], x + 13, y - 25, 3, 4)
  r('w', x + 15, y - 25, 1, 3)
  l('k', x + 10, y - 25, x + 6, y - 31)
  oval('k', x + 6, y - 31, 3, 3)
  oval('I', x + 6, y - 31, 2, 2)
  r('k', x + 2, y - 24, 7, 2)
}
function post(g, x, y) {
  const { r, rect, beam, shadow } = g
  shadow(x, y, 9, 3)
  beam(x - 3, y - 25, 6, 25)
  rect(x - 9, y - 33, 18, 17, R[2], 'k', R[4], R[1])
  rect(x - 11, y - 35, 21, 6, R[3], 'k', R[5], R[1])
  rect(x - 7, y - 28, 14, 4, 'k', W[1])
  g.stamp(x - 4, y - 24, ['wwwwwwwww', 'wswwwwwsw', 'wwswwwsww', 'wwwswswww', 'wwwwswwww', 'wwwwwwwww'])
  r('k', x + 8, y - 40, 2, 17)
  r(Y[4], x + 10, y - 40, 6, 4)
}
function camp(g, x, y) {
  const { shadow, oval, d, l, r, night } = g
  shadow(x, y, 23, 13)
  oval(W[0], x, y, 18, 9)
  for (let i = 0; i < 12; i++) {
    const u = x + Math.round(17 * Math.cos(i * 0.524)),
      v = y + Math.round(9 * Math.sin(i * 0.524))
    oval(S[1], u, v, 5, 4)
    oval(S[4], u, v - 1, 4, 3)
    r(S[6], u - 2, v - 3, 4)
  }
  for (const k of [-1, 1]) {
    for (let i = 3; i >= -2; i--) l([W[0], W[3], W[5], W[3], W[1], W[0]][i + 2], x + k * 11, y + i + 5, x - k * 11, y + i - 6)
  }
  if (!g.rain) g.shine(x, y, 58, 43, night ? 1.4 : 0.51)
}
export function village(mode) {
  const g = stage(480, 320, mode)
  const { r, rect, flower, pick, tuft, bush, plank, beam, dice, night, l, shadow } = g
  meadow(g)
  path(
    g,
    [
      [219, 321],
      [221, 276],
      [245, 237],
      [235, 201],
      [236, 147],
    ],
    19,
  )
  path(
    g,
    [
      [68, 133],
      [88, 159],
      [141, 188],
      [208, 195],
      [240, 209],
      [300, 194],
      [350, 203],
      [399, 183],
      [399, 148],
    ],
    14,
  )
  path(
    g,
    [
      [145, 189],
      [126, 227],
      [84, 240],
    ],
    10,
  )
  for (let i = 0; i < 128; i++) {
    const x = dice(478),
      y = dice(320)
    if (!soil.includes(g.data[y][x]) || dice(3)) continue
    r(soil[3], x, y, 6, 3)
    r(soil[6], x, y, 5, 2)
  }
  dock(g)
  for (let i = 0; i < 17; i++) tree(g, 65 + i * 27, 32 + dice(19), 1.5, -2)
  for (let i = 0; i < 13; i++) tree(g, 67 + i * 36, 64 + dice(22), 1.1, -1)
  tree(g, 106, 104, 1.18)
  tree(g, 317, 117, 1.17)
  tree(g, 474, 107, 1.3)
  for (let i = 0; i < 6; i++) bush(64 + i * 16, 105, 11, 9, [R, C, V][i % 3])
  fence(g, 83, 117, 7)
  fence(g, 292, 147, 6)
  courierHouse(g, 236, 143)
  building(g, 399, 150, 118, false)
  for (const [x, y] of [
    [151, 149],
    [313, 148],
    [459, 162],
  ])
    bush(x, y, 13, 10, V)
  // Tubs and stacked crates on the quay.
  for (const [x, y] of [
    [81, 113],
    [95, 118],
  ]) {
    rect(x, y, 15, 15, W[3], W[0], W[5], W[1])
    l(W[5], x + 1, y + 1, x + 13, y + 13)
    l(W[2], x + 2, y + 1, x + 13, y + 12)
  }
  scooter(g, 134, 148)
  g.cat(270, 169)
  post(g, 331, 161)
  fence(g, 355, 175, 2)
  fence(g, 424, 174, 4)
  streetlight(g, 175, 171)
  streetlight(g, 369, 200)
  for (let i = 0; i < 7; i++) {
    bush(104 + i * 13, 267 + dice(4), 10, 7, pick([R, C, V]))
    bush(288 + i * 14, 249 + dice(5), 10, 7, pick([Y, C, R]))
  }
  fence(g, 113, 277, 8)
  fence(g, 272, 265, 10)
  tree(g, 35, 223, 0.96)
  tree(g, 456, 223, 1.16)
  camp(g, 85, 238)
  waypost(g, 276, 245, false)
  // A low garden bench looks over the path.
  shadow(323, 241, 30, 6)
  for (const x of [300, 341]) beam(x, 216, 6, 28)
  plank(296, 217, 54, 7)
  plank(296, 225, 54, 5)
  plank(295, 231, 56, 8, W, 5)
  rect(332, 226, 10, 5, M[3], M[0], C[6])
  for (let i = 0; i < 17; i++) {
    const x = 12 + i * 32
    if (x < 175 || x > 264) tuft(x, 310 + dice(14), 24, 23, L, -1)
  }
  for (const [x, y, s] of [
    [24, 300, 1.48],
    [76, 337, 1.22],
    [148, 352, 1.35],
    [486, 297, 1.61],
    [429, 314, 1.26],
    [371, 354, 1.56],
    [306, 339, 1.1],
  ])
    tree(g, x, y, s)
  for (let i = 0; i < 22; i++) bush(pick([dice(175), 300 + dice(180)]), 283 + dice(57), 12, 10, pick([C, R, V, Y]))
  for (const [x, y] of [
    [51, 183],
    [190, 273],
    [442, 202],
    [369, 254],
  ])
    bush(x, y, 11, 8, C)
  return g.finish()
}

// Two evenly spaced porches in a tile. Game gates line up with both doors.
export function lane(mode) {
  const width = 672
  const g = stage(width, 320, mode)
  const { r, dice, plank, pick, rect, bush, flower, tuft } = g
  horizon(g, 0, 0, width, 117)
  sea(g, 0, 117, width, 67, [546, 74])
  r(grass[3], 0, 174, width, 65)
  for (let i = 0; i < width; i += 6) tuft(i, 179, 10, 9 + dice(7), L, -1)
  for (let i = 0; i < width; i += 23) {
    rect(i, 188, 24, 34, S[4], S[1], S[6], S[2])
    r(S[2], i, 200, 23)
    r(S[3], i + 10, 201, 1, 8)
    r(S[5], i + 2, 193, 8)
  }
  r(soil[4], 0, 223, width, 97)
  for (let y = 223; y < 325; y += 9) {
    const c = y > 243 ? soil : S
    for (let x = dice(15) - 18; x < width; ) {
      const w = 13 + dice(17)
      r(c[3], x, y, w, 9)
      r(c[4], x, y, w - 1, 8)
      r(c[5], x + 2, y + 1, w - 4, 1)
      for (let j = 0; j < 5; j++) r(c[4 + dice(2)], x + 1 + dice(w - 5), y + 3 + dice(5), 3)
      x += w
    }
  }
  r(S[2], 0, 242, width, 4)
  r(S[5], 0, 241, width)
  for (const x of [116, 452]) {
    tree(g, x - 88, 208, 1.55)
    tree(g, x + 100, 213, 2.12)
    building(g, x, 217, x === 116 ? 124 : 150, x === 116)
    for (const side of [-1, 1]) for (let j = 0; j < 4; j++) bush(x + side * (74 + 20 * j), 225, 14, 9 + dice(5), pick([C, V, R]))
    streetlight(g, x + 112, 231)
  }
  for (let i = 0; i < 32; i++) bush(248 + dice(74), 212 + dice(14), 13, 9, pick([R, V, C]))
  fence(g, 248, 224, 6)
  // Wrap the tree canopy across the seam of the scrolling tile.
  for (let i = 0; i < 4; i++) bush(606 + i * 20, 226, 16, 11, pick([R, V, C]))
  // Mask the ends with one tree whose left half reappears at the right edge.
  const edge = stage(140, 236, mode)
  tree(edge, 70, 219, 2.38)
  // Overhanging branches interrupt clouds at the seam.
  for (const u of [0, width]) for (let j = 0; j < 3; j++) tuft(u, j * 24, 38 - j * 5, 27, L, -1)
  for (let j = 0; j < 236; j++) {
    for (let i = 0; i < 140; i++) {
      const key = edge.data[j][i]
      if (key !== '.') g.data[j][(width + i - 70) % width] = key
    }
  }
  return g.finish()
}
export function cove(mode) {
  const g = stage(320, 320, mode)
  const { r, dice, plank, beam, pick, rect, bush, flower, tuft, shadow } = g
  horizon(g, 0, 0, 320, 136)
  sea(g, 0, 136, 320, 184, [229, 79])
  for (const u of [0, 315]) {
    for (let j = 0; j < 10; j++) {
      const x = u + dice(40) - 20,
        y = 153 + dice(22)
      g.oval(S[1], x, y, 15, 8)
      g.oval(S[3], x - 1, y - 2, 13, 6)
      r(C[5], x - 8, y - 7, 8)
    }
  }
  for (let i = 0; i < 4; i++) tuft(286 + 13 * i, 135, 20, 17, L, -1)
  for (let i = 0; i < 8; i++) tuft(3 + dice(28), 155 + i * 3, 20 - i, 14, L)
  for (let i = 0; i < 8; i++) plank(38, 238 + i * 11, 247, 12, W, 3)
  for (const x of [50, 270]) {
    beam(x, 225, 12, 33)
    plank(x - 1, 222, 14, 7)
    g.lamp(x + 6, 221)
    for (let y = 257; y < 343; y += 15) bush(x === 50 ? x - 32 : x + 26, y, 32, 15, pick([R, C, V]))
  }
  for (let i = 0; i < 20; i++) tuft(i * 23, 322 + dice(12), 17, 15, L)
  // Just the overhanging branches reach into the view.
  for (const side of [0, 320]) {
    for (let j = 0; j < 5; j++) tuft(side + (side === 0 ? 1 : -1) * j * 15, 53 - 17 * j, 29, 28, L)
    g.drape(side === 0 ? 19 : 301, 56, 42, V)
  }
  return g.finish()
}

// The courier's house has a copper roof, a yellow porch and a parcel crest.
const copper = palette('203342 26424a 2d5257 396a67 50887c 68a387 9abe92 e3d99f')
function courierHouse(g, x, y) {
  const { rect, r, beam, plank, l, shadow, tuft, plant, lamp, drape, night, shine } = g
  shadow(x, y + 4, 77, 10)
  rect(x - 68, y - 67, 136, 68, W[2], W[0])
  for (let j = 0; j < 10; j++) plank(x - 67, y - 63 + j * 6, 134, 6, W, 4)
  for (const dx of [-67, -27, 20, 61]) beam(x + dx, y - 57, 7, 58, W, 3)
  for (const dx of [-55, 34]) {
    pane(g, x + dx, y - 40, 22, 23)
    for (const u of [x + dx - 5, x + dx + 22]) {
      rect(u, y - 42, 6, 26, copper[4], W[0], copper[6], copper[2])
      for (let j = 0; j < 5; j++) r(copper[2], u + 1, y - 39 + j * 4, 4)
    }
  }
  chimney(g, 177, 32)
  roof(g, x - 75, y - 99, 149, 45, copper)
  gable(g, x, y - 114, 34, 33, copper)
  rect(x - 20, y - 91, 41, 41, W[3], W[0], W[5], W[1])
  pane(g, x - 11, y - 91, 22, 16)
  door(g, x, y, 26, 43, Y)
  for (const dx of [-1, 1]) {
    const u = x + dx * 21
    beam(u - 3, y - 52, 7, 56, W, 3)
    rect(u - 4, y - 4, 9, 9, S[3], W[0], C[3], S[2])
    lamp(u, y - 25)
    tuft(x + dx * 66, y - 50, 10, 8)
    drape(x + dx * 65, y - 48, 18, C)
    drape(x + dx * 71, y - 48, 27)
  }
  gable(g, x, y - 76, 29, 25, copper)
  g.stamp(x - 8, y - 63, [
    'bbbbbbbbbbbbbbbbb',
    'bwPPPPPPiPPPPPPib',
    'biwwPPPPiPPPPwwib',
    'biijwwPPiPPwwjiib',
    'biijjjwwiwwjjjiib',
    'biijjjjRRRjjjjiib',
    'biijjjjRXRjjjjiib',
    'biijjjjRRRjjjjiib',
    'biijjjjjjjjjjjiib',
    'bbbbbbbbbbbbbbbbb',
  ])
  if (night) shine(x, y - 57, 24, 21, 0.85)
  for (const u of [x - 54, x - 34, x + 42, x + 57]) {
    if (u < x) {
      rect(u - 7, y - 12, 16, 15, W[5], W[0], C[5], W[2])
      r(C[6], u - 1, y - 11, 3, 13)
      r(C[6], u - 6, y - 6, 14, 2)
      r(R[3], u - 2, y - 7, 5, 4)
    } else plant(u, y + 4, u === x + 42 ? null : Y, 1, M)
  }
}

function waypost(g, x, y, home) {
  const { beam, rect, r, p, shadow, l } = g
  shadow(x, y, 13, 3)
  beam(x - 3, y - 26, 6, 27)
  rect(x - 15, y - 28, 31, 17, W[3], W[0], W[5], W[1])
  rect(x - 13, y - 26, 27, 13, M[2], W[0])
  if (home) {
    p('i', x - 11, y - 21, x - 6, y - 25, x - 1, y - 21)
    r('i', x - 10, y - 21, 9, 6)
    r(W[1], x - 7, y - 19, 3, 4)
  } else {
    p(Y[5], x - 11, y - 22, x - 6, y - 25, x - 1, y - 22)
    for (const u of [x - 10, x - 7, x - 4]) r(C[6], u, y - 21, 2, 5)
    r(Y[5], x - 11, y - 16, 11)
  }
  for (let j = 0; j < 2; j++) {
    r('w', x + 5 + j, y - 24, 1, 8)
    l('w', x + 1 + j, y - 20, x + 5 + j, y - 16, x + 9 + j, y - 20)
  }
}

function townHall(g, x, y) {
  const { r, rect, beam, plank, l, p, oval, shadow, shine, night, plant, lamp, bush, lit } = g
  shadow(x, y, 82, 15)
  rect(x - 71, y - 75, 142, 77, C[5], W[0], C[7], C[3])
  for (let dx = -70; dx < 70; dx += 9) {
    r(C[4], x + dx, y - 64, 1, 62)
    r(C[6], x + dx + 1, y - 64, 1, 62)
  }
  for (let v = y - 13; v < y + 3; v += 5) for (let i = 0; i < 13; i++) rect(x - 71 + i * 11, v, 12, 6, S[5], S[2], S[6], S[4])
  for (const dx of [-72, -31, 24, 65]) beam(x + dx, y - 66, 7, 69, W, 3)
  roof(g, x - 79, y - 103, 158, 43, tile)
  for (const sign of [-1, 1]) {
    const u = x + sign * 48
    pane(g, u - 11, y - 48, 22, 30)
    rect(u - 14, y - 55, 29, 6, W[4], W[0], W[6])
    for (const j of [-1, 1]) beam(u + j * 14 - 2, y - 49, 5, 36, W, 3)
    bush(u, y + 6, 19, 9, sign === 1 ? V : C)
    gable(g, u, y - 96, 14, 15, tile)
    pane(g, u - 6, y - 86, 12, 10)
  }
  rect(x - 21, y - 118, 43, 62, W[3], W[0], W[5], W[1])
  for (let j = 0; j < 9; j++) plank(x - 20, y - 117 + j * 6, 41, 6, W, 3)
  for (const dx of [-22, 17]) beam(x + dx, y - 118, 6, 59)
  gable(g, x, y - 135, 27, 23, tile)
  r(W[0], x - 1, y - 151, 3, 15)
  p(R[2], x + 1, y - 150, x + 20, y - 148, x + 15, y - 144, x + 20, y - 140, x + 1, y - 141)
  r(R[5], x + 2, y - 149, 9)
  oval(Y[4], x, y - 151, 2, 2)
  oval(W[0], x, y - 98, 15, 15)
  oval(Y[3], x, y - 98, 14, 14)
  oval(W[1], x, y - 98, 13, 13)
  oval(night ? lit(Y[6]) : C[7], x, y - 98, 12, 12)
  for (let i = 0; i < 12; i++)
    r(W[1], x + Math.round(Math.cos((i * Math.PI) / 6) * 10), y - 98 + Math.round(Math.sin((i * Math.PI) / 6) * 10), 1, 2)
  if (night) shine(x, y - 98, 38, 42, 1)
  for (let j = 0; j < 5; j++) rect(x - 23 - 2 * j, y + 2 * j, 47 + 4 * j, 5, S[5], S[1], S[7], S[3])
  door(g, x, y, 32, 42, R)
  r(W[0], x, y - 40, 1, 38)
  r(Y[4], x - 4, y - 20, 3, 3)
  r(Y[4], x + 2, y - 20, 3, 3)
  for (const d of [-1, 1]) {
    const u = x + d * 27
    rect(u - 4, y - 60, 9, 62, C[5], W[0], C[7], C[3])
    r(C[3], u + 1, y - 54, 1, 48)
    for (const v of [y - 7, y - 57]) rect(u - 6, v, 13, 7, W[4], W[0], C[6], W[1])
    lamp(u, y - 28)
    plant(u + d * 9, y + 10, null, 1, M)
  }
  gable(g, x, y - 80, 35, 24, tile)
  rect(x - 30, y - 65, 61, 17, W[3], W[0], Y[4], W[1])
  rect(x - 28, y - 63, 57, 13, W[1], Y[3])
  const glyphs = { B: 'e99e99e', A: '699f999', L: '888888f', I: 'e44444e', D: 'e99999e', E: 'f88e88f', S: '788611e' }
  let u = x - 24
  for (const letter of 'BALAI DESA') {
    if (letter !== ' ')
      for (const [j, hex] of [...glyphs[letter]].entries())
        for (let k = 0; k < 4; k++) if (parseInt(hex, 16) & (8 >> k)) r('w', u + k, y - 60 + j)
    u += 5
  }
  if (night) shine(x, y - 51, 55, 20, 0.94)
}
function fountain(g, x, y) {
  const { oval, r, shadow, rect, l } = g
  shadow(x, y + 9, 32, 9)
  oval(S[1], x, y + 4, 27, 11)
  oval(S[4], x, y + 3, 26, 10)
  for (let i = -24; i < 26; i += 6) r(S[2], x + i, y + 2, 1, Math.round(11 * Math.sqrt(1 - (i / 26) ** 2)))
  oval(S[2], x, y, 28, 10)
  oval(S[7], x, y, 27, 9)
  oval(bay[2], x, y, 24, 8)
  oval(bay[4], x, y + 1, 23, 6)
  for (let j = 0; j < 22; j++) r(bay[g.pick([3, 5, 6])], x - 18 + g.dice(36), y - 3 + g.dice(8), 3)
  oval(S[1], x, y, 10, 4)
  oval(S[6], x, y - 1, 9, 3)
  rect(x - 4, y - 20, 9, 20, S[4], S[1], S[6], S[3])
  oval(S[1], x, y - 15, 10, 5)
  oval(S[4], x, y - 16, 11, 5)
  oval(S[2], x, y - 19, 14, 5)
  oval(C[6], x, y - 19, 13, 4)
  oval(bay[5], x, y - 19, 11, 3)
  r(S[1], x - 3, y - 28, 7, 10)
  oval(Y[3], x, y - 28, 5, 5)
  oval(Y[5], x - 1, y - 29, 3, 3)
  r(C[7], x - 2, y - 30, 2)
  for (const d of [-1, 1]) l(bay[6], x + d * 4, y - 26, x + d * 10, y - 29, x + d * 15, y - 27, x + d * 18, y - 20, x + d * 19, y)
}
export function plaza(mode) {
  const g = stage(480, 320, mode)
  const { r, pick, dice, plank, bush, tuft, shadow, beam, shine, night, l } = g
  meadow(g)
  path(
    g,
    [
      [240, 329],
      [238, 246],
      [237, 192],
    ],
    25,
  )
  path(
    g,
    [
      [62, 198],
      [151, 206],
      [229, 205],
      [331, 196],
      [430, 195],
    ],
    21,
  )
  // Cobblestones set into a broad oval around the fountain.
  for (let j = -11; j <= 11; j++) {
    const span = Math.round(191 * Math.sqrt(1 - (j / 11.5) ** 2))
    for (let i = -span; i < span; ) {
      const w = 8 + dice(6),
        u = 237 + i,
        v = 199 + j * 6
      const a = pick([C[4], C[5], C[4], C[5], S[6]])
      r(C[2], u, v, w, 6)
      r(a, u, v, w - 1, 5)
      r(C[6], u + 1, v, w - 3)
      r(C[3], u, v)
      r(C[3], u + w - 2, v + 4)
      if (!dice(3)) r(C[3], u + 2 + dice(4), v + 2, 2)
      i += w
    }
  }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 16; i++) tree(g, i * 34 + dice(9), 27 + j * 28 + dice(15), 1.33, j - 2)
  for (const x of [11, 47, 437, 479]) tree(g, x, 172, 1.68)
  tree(g, 231, 106, 1.54)
  townHall(g, 136, 158)
  building(g, 336, 154, 150, true)
  for (const i of [0, 1]) for (let j = 0; j < 3; j++) bush((i ? 421 : 18) + j * 18, 181, 17, 12, pick([R, V, C]))
  for (const x of [62, 405]) streetlight(g, x, 209)
  for (let j = 0; j < 4; j++) {
    bush(206 + j * 17, 139, 12, 9, j % 2 ? V : R)
    bush(210 + j * 16, 151, 11, 8, j % 2 ? C : Y)
  }
  fountain(g, 235, 161)
  for (const x of [98, 324]) {
    shadow(x + 25, 244, 30, 5)
    for (const u of [x + 3, x + 42]) beam(u, 218, 5, 27)
    for (const j of [0, 1, 2]) plank(x, 217 + j * 8, 52, 7, W, 4)
  }
  for (let i = 0; i < 11; i++) {
    bush(53 + i * 14, 264 + dice(8), 12, 9, pick([R, C, Y]))
    bush(287 + i * 14, 264 + dice(8), 12, 9, pick([V, C, R]))
  }
  fence(g, 65, 284, 13)
  fence(g, 286, 284, 13)
  for (const x of [17, 447]) tree(g, x, 283, 1.75)
  for (const x of [8, 68, 127, 162, 314, 370, 435, 470]) tree(g, x, 349, 1.29)
  waypost(g, 272, 246, true)
  for (const x of [188, 307]) streetlight(g, x, 275)
  for (const x of [17, 437]) for (let i = 0; i < 4; i++) tuft(x + 14 * i, 305 + dice(15), 17, 16)
  if (night) shine(235, 166, 49, 40, 0.59)
  return g.finish()
}
