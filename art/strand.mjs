// Generate Liora's shore, pet and catch journal with Node.js 24: node art/build-strand.mjs
import { landingHouse } from './boathouse.mjs'
import {
  stage,
  palette,
  wood as W,
  cream as C,
  slate as S,
  mint as M,
  leaf as L,
  rose as R,
  lilac as V,
  glow as Y,
} from './scene.mjs'
import { sea, horizon } from './water.mjs'

const sand = palette('946c66 bc917b d6ad86 e8c496 f0d0a1 f7deaf f9e5bf fff2cd')
const dune = palette('425044 58674b 737f53 939961 b1b573 cdc583 dfcf9f edddb9')
const surf = {
  day: palette('72c1b2 9fdac4 bce8cd e2f1ce fff8dc'),
  night: palette('36527a 435d80 5e738d 8592a2 bdb0a9'),
  rain: palette('687e89 7d939b 9baba9 b5c6c4 d4dcd1'),
  storm: palette('293e60 374966 435671 596984 82859d'),
}
const coastAt = (x) =>
  Math.round(142 + 6 * Math.sin(x / 38) + 9 * Math.sin(x / 93 + 0.3) + 1.5 * Math.sin(x / 12))

function shore(g) {
  const { r, l, pick, dice } = g
  const foam = surf[g.mode].map(g.lit)
  // Sky generation uses its own seed so weather changes cannot move rocks on the shore.
  const seaSky = stage(480, 163, g.mode)
  horizon(seaSky, 0, 0, 480, 29)
  sea(seaSky, 0, 29, 480, 134, [402, 14])
  const waterArt = seaSky.finish()
  g.put(waterArt)
  for (const color of new Set(waterArt.data.flat())) if (color !== '.') g.lit(color)
  // Tide lines part around two sandbars. The little pools mirror the wave contour.
  for (let x = 0; x < 480; x++) {
    const edge = coastAt(x)
    const wet = edge + 16 + Math.round(2 * Math.sin(x / 18))
    r(sand[5], x, edge, 1, 320 - edge)
    r(sand[3], x, edge, 1, wet - edge)
    r(sand[2], x, edge, 1, 3)
    for (let k = 0; k < 3; k++) {
      const yy =
        edge - k * (9 + Math.round(2 * Math.sin(x / 22 + k))) + Math.floor(Math.sin(x / 7) * 2)
      if (!k || Math.sin(x / 21 + k) > 0.1) {
        r(foam[1], x, yy - 2, 1, 4)
        r(foam[k ? 2 : 4], x, yy, 1, k ? 1 : 2)
        if ((x + 3 * k) % 29 < 7) r(foam[3], x, yy - 1)
      }
    }
  }
  for (let i = 0; i < 3700; i++) {
    const x = dice(480),
      y = coastAt(x) + 5 + dice(167)
    const wet = y < coastAt(x) + 16
    const color = wet ? pick([sand[2], sand[4], foam[2]]) : pick([sand[4], sand[6], sand[6]])
    r(color, x, y, 1 + dice(3), 1)
    if (i % 11 === 0) r(sand[3], x - 1, y + 1)
  }
  for (let i = 0; i < 72; i++) {
    const x = dice(480),
      y = coastAt(x) - 5 - dice(28)
    l(foam[2], x, y, x + 4, y + 1, x + 8, y)
    if (i % 3 === 0) r(foam[3], x + 1, y - 1, 2)
  }
}
function markerBuoy(g, x, y) {
  g.oval(M[3], x, y + 2, 6, 1)
  g.l(C[5], x - 7, y + 3, x - 4, y + 4, x + 4, y + 4)
  g.p(
    W[1],
    x - 4,
    y - 1,
    x - 3,
    y - 4,
    x - 1,
    y - 5,
    x + 2,
    y - 5,
    x + 4,
    y - 1,
    x + 2,
    y + 1,
    x - 3,
    y + 1,
  )
  g.r(R[4], x - 2, y - 4, 4, 5)
  g.r(C[6], x - 3, y - 2, 6, 2)
  g.r(W[1], x, y - 12, 1, 7)
  g.p(R[5], x + 1, y - 12, x + 5, y - 11, x + 1, y - 9)
}
function headland(g, side) {
  const { p, l, r, oval, dice, tuft, bush } = g
  for (let i = 0; i < 18; i++) {
    const u = dice(52) + Math.round(12 * Math.cos(i / 4)),
      x = side ? 479 - u : u
    const y = 80 + i * 5 + dice(3)
    const w = 5 + dice(11),
      h = 3 + dice(7)
    p(
      S[1],
      x - w,
      y + 1,
      x - w + 2,
      y - h,
      x - 3,
      y - h - 2,
      x + 3,
      y - h - 1,
      x + w,
      y - 2,
      x + w - 1,
      y + 2,
      x + 2,
      y + 4,
    )
    p(S[3], x - w + 1, y - 1, x - w + 3, y - h, x - 2, y - h - 1, x + 5, y - h + 1, x + 1, y - 1)
    l(S[5], x - w + 4, y - h + 1, x - 3, y - h, x, y - h + 1)
    r(S[2], x + 1, y, Math.max(2, w - 5))
    if (i < 11) l(surf[g.mode][2], x - w, y + 3, x - w + 4, y + 4, x + 4, y + 5)
    if (i % 4 === 2) tuft(x, y - h, 6 + dice(5), 3 + dice(3), dune)
  }
  bush(side ? 470 : 3, 158, 17, 11, V)
  oval(dune[1], side ? 479 : 0, 177, 16, 4)
}
function pier(g) {
  const { r, l, oval, rect, beam, plank, p } = g
  for (const x of [302, 341]) {
    for (const y of [98, 115, 151]) {
      beam(x, y, 4, 12, W, 2)
      r(M[3], x - 4, y + 13, 12)
    }
  }
  // Cross-head and narrow jetty, viewed at the same pitch as the village paths.
  rect(306, 94, 34, 86, W[2], W[0], W[5], W[1])
  for (let j = 0; j < 17; j++) plank(307, 95 + j * 5, 32, 5, W, 4 + (j % 2))
  rect(287, 88, 72, 18, W[2], W[0], W[4], W[1])
  for (let j = 0; j < 3; j++) plank(288, 89 + j * 5, 70, 5, W, 4 + (j % 2))
  for (const x of [297, 344])
    for (const y of [95, 122, 151]) {
      if (y !== 95) {
        l(W[1], x, y - 25, x + 1, y - 19, x + 1, y - 10, x, y - 3)
        l(C[3], x + 1, y - 24, x + 2, y - 17, x + 2, y - 10, x + 1, y - 3)
      }
      beam(x - 2, y - 10, 5, 13)
      rect(x - 3, y - 12, 7, 4, W[5], W[0], W[6])
      r(C[4], x - 2, y - 4, 5, 2)
    }
  g.lamp(346, 88)
  oval(W[0], 295, 97, 6, 3)
  oval(C[3], 295, 96, 5, 2)
  oval(W[2], 295, 96, 3, 1)
  l(C[3], 298, 96, 302, 98, 307, 98, 308, 102)
  p(M[0], 351, 95, 358, 95, 357, 102, 352, 102)
  r(M[4], 352, 96, 5, 4)
  r(M[6], 352, 96, 4)
  l(W[1], 351, 95, 352, 92, 355, 91, 357, 94)
}
function basket(g, x, y) {
  const { r, l, p, rect, oval, beam, plank, shadow, shine } = g
  shadow(x + 3, y + 1, 32, 5)
  for (let i = 0; i < 4; i++) plank(x - 28, y - 10 + i * 3, 57, 3, W, 3 + (i % 2))
  beam(x - 25, y - 36, 4, 36)
  beam(x + 21, y - 36, 4, 36)
  // Broad sage-and-cream awning, hand-stitched hem and hanging charms.
  for (let j = 0; j < 9; j++) {
    const u = x - 27 + j * 6
    p(j % 2 ? C[6] : M[4], u, y - 43, u + 6, y - 43, u + 8, y - 29, u + 1, y - 29)
    r(j % 2 ? C[3] : M[2], u + 1, y - 29, 7, 3)
    r(j % 2 ? C[5] : M[3], u + 2, y - 26, 5, 2)
  }
  l(W[1], x - 28, y - 29, x - 27, y - 43, x + 26, y - 43, x + 30, y - 29)
  r(W[7], x - 25, y - 42, 51)
  for (const [dx, h] of [
    [-20, 10],
    [16, 6],
  ]) {
    r(C[3], x + dx, y - 24, 1, h)
    g.flower(x + dx, y - 24 + h, V, 2)
  }
  oval(W[1], x, y - 5, 18, 7)
  oval(W[5], x, y - 6, 17, 6)
  oval(W[2], x, y - 7, 15, 4)
  oval(R[3], x, y - 7, 12, 3)
  r(R[6], x - 9, y - 8, 7)
  for (let i = -13; i <= 13; i += 4) {
    r(W[3], x + i, y - 4, 1, 4)
    r(C[4], x + i + 1, y - 3, 2)
  }
  g.lamp(x - 33, y - 5)
  r(W[1], x - 33, y - 17, 1, 6)
  rect(x + 20, y - 1, 7, 4, M[4], M[1], M[6])
  shine(x, y - 15, 25, 25, 0.16)
}
function grasses(g, x, y, s) {
  const { l, p } = g
  for (let i = 0; i < 7; i++) {
    const dx = (i - 3) * s,
      h = (2 + ((i * 11 + x) % 7)) * s
    p(dune[2 + (i % 2)], x + (i % 3), y, x + dx, y - h, x + dx + s, y - h + s, x + 2 * s, y)
    l(dune[5], x + 2 * s, y - 1, x + dx, y - h + 1)
  }
}
function shell(g, x, y, star) {
  if (star) {
    g.stamp(x, y, [
      '....e....',
      '...ef....',
      'feeefeeee',
      '.eeuufee.',
      '..effe...',
      '..eo.ef..',
      '.ee...e..',
    ])
  } else {
    g.stamp(x, y, ['..jjj...', '.jpPPj..', 'jppSwPj.', 'jPpSwPj.', '.jpwPj..', '..jjj...'])
  }
}
function skiff(g, x, y) {
  const { p, l, r, shadow } = g
  shadow(x + 3, y + 3, 30, 5)
  p(
    W[0],
    x - 30,
    y - 10,
    x - 22,
    y - 12,
    x + 13,
    y - 10,
    x + 29,
    y - 5,
    x + 23,
    y,
    x + 12,
    y + 4,
    x - 14,
    y + 4,
    x - 25,
    y,
  )
  p(
    M[3],
    x - 27,
    y - 9,
    x - 20,
    y - 10,
    x + 13,
    y - 8,
    x + 26,
    y - 5,
    x + 20,
    y,
    x + 11,
    y + 2,
    x - 12,
    y + 2,
    x - 23,
    y - 1,
  )
  l(C[4], x - 27, y - 9, x - 16, y - 7, x + 13, y - 6, x + 26, y - 5)
  l(M[1], x - 23, y - 6, x - 15, y - 3, x + 12, y - 2, x + 22, y - 4)
  l(M[5], x - 22, y - 5, x - 13, y - 2, x + 9, y - 1)
  p(
    W[2],
    x - 23,
    y - 10,
    x - 16,
    y - 12,
    x + 11,
    y - 10,
    x + 22,
    y - 7,
    x + 10,
    y - 7,
    x - 14,
    y - 8,
  )
  l(C[4], x - 8, y - 11, x - 12, y - 8)
  l(C[4], x + 9, y - 10, x + 6, y - 7)
  l(W[5], x - 33, y - 7, x + 8, y - 14, x + 12, y - 14)
  l(W[0], x - 35, y - 6, x - 28, y - 8, x - 26, y - 8)
  r(Y[6], x - 22, y - 3, 2)
  r(Y[6], x + 16, y - 3, 2)
}
function footprints(g) {
  // A light, irregular trail guides the eye from the dune steps towards the jetty.
  for (let i = 0; i < 26; i++) {
    const t = i / 25,
      x = Math.round(235 + t * 75 + 5 * Math.sin(t * 9)) + (i % 2 ? 2 : -2)
    const y = Math.round(289 - t * 103)
    const c = i % 4 === 1 ? sand[4] : sand[3]
    g.r(c, x, y, 2)
    g.r(c, x + 1, y - 2, 2)
    g.r(sand[6], x - 1, y + 1, 2)
  }
}
function dunes(g) {
  const { r, l, dice, tuft, bush } = g
  for (let i = 0; i < 480; i++) {
    const gap = Math.abs(i - 238)
    const y =
      290 + Math.round(6 * Math.sin(i / 20) + 5 * Math.cos(i / 49)) + Math.max(0, 28 - gap) * 2
    r(dune[4], i, y, 1, 320 - y)
    r(dune[6], i, y, 1, 2)
  }
  for (let i = 0; i < 104; i++) {
    const x = dice(480),
      y = 289 + dice(39)
    if (Math.abs(x - 238) < 31) continue
    grasses(g, x, y, 1)
    if (i % 4 === 0) tuft(x, y + 3, 5 + dice(7), 2 + dice(4), dune)
    if (i % 11 === 0) bush(x, y + 2, 6, 4, i % 2 ? V : C)
  }
  for (let i = 0; i < 5; i++) {
    const x = 210 - i * 24,
      y = 293 - i * 1
    g.beam(x - 2, y - 12, 4, 15)
    if (i < 4) l(C[1], x, y - 10, x - 11, y - 7, x - 24, y - 11)
  }
  for (let j = 0; j < 7; j++) g.plank(218 - j, 294 + 4 * j, 41 + 2 * j, 4, W, 4)
  g.beam(267, 266, 4, 32)
  g.p(W[0], 258, 266, 276, 266, 284, 270, 277, 275, 258, 275)
  g.p(W[4], 259, 267, 275, 267, 282, 270, 276, 273, 259, 273)
  g.stamp(264, 268, ['.www.', 'wwwww', '..w..', '..w..'])
  g.plant(276, 298, V, 1, M)
  g.lamp(209, 281)
  skiff(g, 49, 292)
}
export function strand(mode = 'day') {
  const g = stage(480, 320, mode)
  shore(g)
  markerBuoy(g, 198, 74)
  markerBuoy(g, 370, 60)
  if (!g.rain) {
    for (const [x, y] of [
      [85, 22],
      [96, 18],
      [230, 10],
    ])
      g.l(S[4], x - 3, y - 1, x - 1, y, x, y + 2, x + 2, y, x + 4, y - 1)
  }
  headland(g, 0)
  headland(g, 1)
  for (const [x, y, s] of [
    [53, 206, 0],
    [212, 180, 1],
    [383, 224, 0],
    [413, 267, 1],
    [157, 252, 0],
  ])
    shell(g, x, y, s)
  for (const [x, y, s] of [
    [29, 236, 2],
    [442, 207, 1],
    [462, 255, 2],
    [34, 273, 1],
  ])
    grasses(g, x, y, s)
  footprints(g)
  pier(g)
  landingHouse(g)
  basket(g, 224, 173)
  dunes(g)
  return g.finish()
}
