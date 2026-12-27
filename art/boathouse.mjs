// Maritime joinery uses the same timber and brass as the village shops.
import { inside } from './interior.mjs'
import {
  stage,
  palette,
  wood as W,
  cream as C,
  mint as M,
  slate as S,
  rose as R,
  glow as Y,
  lilac as V,
  tint,
} from './scene.mjs'
import { horizon, sea } from './water.mjs'
import { glassPanes } from '../public/views.js'

const seaBlue = palette('212438 2c3449 35475c 45617a 5d8193 88a7ab adc5bc d3e0c6')
const driftwood = palette('332332 52323a 73433e 925447 b87555 d79968 efba80 ffdb9d')

// The gold fish on the hanging sign also appears on Darmo's counter.
function fishSign(g, x, y) {
  const { r, l, p, oval } = g
  g.at(x, y, () => {
    p('k', 4, 0, 13, -5, 11, 0, 13, 5)
    p(Y[4], 6, 0, 11, -3, 10, 0, 11, 3)
    p(W[0], -4, -3, -1, -7, 4, -4, 4, 3, 0, 6, -4, 4)
    oval(W[0], -2, 0, 9, 5)
    oval(Y[3], -2, 0, 8, 4)
    oval(Y[5], -3, -1, 7, 3)
    l(C[7], -8, -2, -5, -3, -2, -3)
    r(W[0], -7, -1, 2, 2)
    l(W[4], -3, -2, -2, 0, -3, 2)
    l(Y[6], 0, -1, 2, 0, 1, 1)
  })
}

function barrel(g, x, y) {
  const { r, oval, shadow } = g
  shadow(x + 2, y, 13, 4)
  oval(W[0], x, y - 1, 10, 4)
  r(W[0], x - 11, y - 19, 23, 19)
  for (let i = -10; i < 11; i++) {
    const v = W[i % 4 === 0 ? 2 : i < -7 ? 3 : i < 1 ? 5 : i < 7 ? 4 : 3]
    r(v, x + i, y - 17, 1, 18 - Math.floor(Math.abs(i) / 7))
  }
  for (const i of [6, 15]) {
    r(S[1], x - 11, y - i, 23, 4)
    r(S[3], x - 10, y - i + 1, 21, 2)
    r(S[5], x - 6, y - i + 1, 6)
    r(C[4], x + 5, y - i + 1)
  }
  oval(W[0], x, y - 19, 11, 4)
  oval(W[5], x, y - 19, 10, 3)
  oval(W[1], x, y - 19, 8, 2)
}

function lifebuoy(g, x, y, size = 12) {
  // Preserve the view of the siding through the hole.
  for (let i = -size; i <= size; i++)
    for (let j = -size; j <= size; j++) {
      const d = Math.hypot(i, j) / size
      if (d < 0.47 || d > 1) continue
      const a = Math.min(Math.abs(i), Math.abs(j)) < size * 0.31 ? R : C
      const shade = d > 0.91 || d < 0.53 ? W[0] : a[i + j > 4 ? 3 : d > 0.78 ? 5 : 6]
      g.r(shade, x + i, y + j)
    }
}

export function landingHouse(g) {
  const { r, l, p, rect, beam, plank, oval, shadow, plant, shine, night, rain } = g
  const blue = seaBlue
  shadow(112, 169, 85, 10)
  // Salt-stained planks and the veranda, with a break in the railing at the door.
  for (let i = 0; i < 4; i++) plank(34, 151 + 5 * i, 145, 6, W, 3 + (i % 2))
  rect(38, 168, 137, 5, W[3], W[0], W[5])
  for (let j = 0; j < 3; j++) plank(86 - j, 166 + 5 * j, 41 + j * 2, 6, driftwood, 5)
  rect(43, 85, 127, 72, W[1])
  for (let j = 0; j < 9; j++) plank(44, 90 + j * 7, 125, 8, driftwood, j === 0 ? 2 : 4)
  for (const x of [41, 78, 127, 165]) beam(x, 91, 6, 67, W)
  for (const x of [52, 139]) {
    rect(x, 107, 20, 28, M[2], W[0], W[5], W[1])
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const u = x + 3 + i * 8,
          v = 110 + j * 11
        r(night || rain ? g.lit(Y[4 + j]) : blue[4 + j], u, v, 6, 9)
        l(night || rain ? g.lit(Y[7]) : blue[7], u + 1, v + 5, u + 4, v + 2)
      }
    plank(x - 3, 134, 26, 5)
    if (night || rain) shine(x + 10, 119, 25, 30, 0.72)
  }
  rect(89, 102, 36, 58, W[2], W[0], W[4], W[1])
  rect(92, 105, 30, 54, M[1], W[0])
  for (let i = 0; i < 5; i++) beam(93 + 5 * i, 107, 6, 51, M, 3)
  rect(91, 156, 32, 4, W[4], W[0], C[4])
  // A little brass porthole in the green door.
  for (const [s, key] of [
    [10, W[0]],
    [9, Y[3]],
    [8, Y[5]],
    [7, M[0]],
    [6, blue[3]],
  ])
    oval(key, 106, 121, s, s)
  l(blue[6], 102, 121, 106, 117)
  l(blue[5], 104, 124, 110, 118)
  r(C[7], 103, 120, 2)
  rect(113, 137, 5, 6, Y[3], W[0], Y[6])
  // Glazed slate tiles are staggered. Different courses catch different light.
  beam(144, 36, 13, 38, S, 2)
  for (let i = 0; i < 4; i++) r(S[4], 144, 42 + i * 5, 12)
  rect(141, 34, 19, 7, S[3], S[0], S[5], S[1])
  p(W[0], 25, 98, 44, 52, 167, 52, 185, 98, 182, 103, 30, 103)
  for (let j = 0; j < 7; j++) {
    const y = 55 + 6 * j,
      left = 45 - 3 * j,
      right = 166 + 3 * j
    for (let x = left + (j % 2) * 5 - 6; x < right; x += 10) {
      const u = Math.max(x, left),
        v = Math.min(x + 9, right)
      if (u >= v) continue
      const b = g.pick([2, 3, 3, 3, 4])
      r(blue[1], u, y, v - u + 1, 7)
      r(blue[b], u + 1, y, v - u, 5)
      r(blue[b + 1], u + 1, y + 4, v - u - 1)
      r(blue[b + 1], u + 2, y + 1, 2, 1)
      r(blue[b + 2], u + 2, y + 4, 3)
    }
  }
  rect(40, 49, 131, 7, blue[3], blue[0], blue[5], blue[1])
  plank(26, 97, 160, 6, W, 3)
  // Projecting gable and round loft window.
  p(W[0], 66, 100, 106, 60, 146, 100)
  for (let i = 0; i < 6; i++) plank(101 - i * 5, 69 + i * 5, 11 + i * 10, 6, W, 3)
  for (let i = 0; i < 6; i++)
    l([blue[0], blue[5], blue[4], blue[2], W[4], W[0]][i], 64, 97 + i, 106, 56 + i, 148, 97 + i)
  for (const [s, key] of [
    [9, W[0]],
    [8, W[5]],
    [7, W[0]],
    [6, night || rain ? g.lit(Y[5]) : blue[6]],
  ])
    oval(key, 106, 84, s, s)
  r(W[1], 106, 78, 1, 13)
  r(W[1], 100, 84, 13)
  shine(106, 84, 23, 24, night ? 0.93 : 0.18)
  // Sign swings from two pegs outside the eaves.
  for (const x of [152, 174]) l(W[1], x, 94, x, 107)
  rect(146, 105, 35, 20, blue[2], W[0], W[6], W[3])
  fishSign(g, 162, 115)
  for (const x of [80, 130]) {
    r(W[0], x, 101, 1, 11)
    g.lamp(x, 117)
  }
  for (const x of [37, 48, 53, 71, 139, 171]) g.drape(x, 98, 8 + g.dice(13), x % 2 ? V : null)
  for (const x of [36, 65, 146, 174]) beam(x, 151, 5, 21)
  for (const x of [35, 145]) plank(x, 150, 35, 6)
  lifebuoy(g, 54, 149, 10)
  barrel(g, 157, 163)
  g.plant(158, 145, V, 1, M)
  plant(79, 165, R, 1, W)
  g.bush(35, 176, 15, 9, C)
  g.bush(173, 173, 10, 6, R)
  g.stamp(78, 40, [
    '.......kkk....',
    '......kwwwk...',
    '......kwkwkYY.',
    '.....kwwwwk...',
    'kkkkkwwwwk....',
    '.khhmmwwik....',
    '..kijjjik.....',
    '...kkkkk......',
    '....y.y.......',
  ])
}

// Draw one miniature panorama across both sets of panes. Only the rectangles
// used by the rain mask are copied, never the timber frames.
function seascape(g) {
  const sky = stage(480, 86, g.mode)
  horizon(sky, 0, 22, 480, 63)
  sea(sky, 0, 63, 480, 23, [402, 45])
  const view = sky.finish()
  for (const [x, y, w, h] of glassPanes.boathouse) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g.r(g.lit(view.data[j][i]), i, j)
    if (!g.rain) g.l(g.night ? seaBlue[4] : C[7], x + 2, y + 10, x + 8, y + 4)
  }
  for (const x of [44, 347]) {
    g.plank(x, 25, 89, 6)
    g.plank(x - 1, 88, 91, 7)
    if (!g.night && !g.rain) g.shine(x + 44, 102, 60, 70, 0.52)
  }
}

function wheel(g, x, y) {
  const { oval, r, l } = g
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4
    const u = x + Math.round(25 * Math.cos(a)),
      v = y + Math.round(25 * Math.sin(a))
    for (let n = -2; n <= 2; n++) l(W[0], x, y, u + n, v, u, v + n)
    oval(W[0], u, v, 3, 3)
    l(W[5], x, y, u, v)
    l(W[3], x + 1, y + 1, u + 1, v + 1)
    oval(W[5], u, v, 2, 2)
    r(C[6], u - 1, v - 1, 2)
  }
  for (let i = -21; i <= 21; i++)
    for (let j = -21; j <= 21; j++) {
      const d = Math.round(Math.hypot(i, j))
      if (d >= 15 && d < 21) r(W[[0, 3, 4, 5, 4, 0][d - 15]], x + i, y + j)
    }
  for (const [s, c] of [
    [8, W[0]],
    [7, W[5]],
    [6, W[3]],
    [4, Y[4]],
    [2, Y[1]],
  ])
    oval(c, x, y, s, s)
  r(Y[6], x - 2, y - 3, 3)
}

function counter(g) {
  const { plank, r, l, rect, beam, plant, oval, shadow, shine } = g
  // Painted tongue-and-groove wall, wheel, brass lanterns and signal flags.
  for (let i = 0; i < 17; i++) beam(155 + i * 10, 16, 11, 96, seaBlue, 3)
  for (const x of [149, 323]) beam(x, 2, 8, 115)
  for (const x of [174, 306]) {
    r(W[0], x, 13, 1, 36)
    g.lamp(x, 62, 2)
  }
  wheel(g, 240, 44)
  for (const x of [156, 271]) {
    l(W[0], x, 14, x + 14, 22, x + 34, 24, x + 52, 15)
    for (let i = 0; i < 5; i++) {
      const u = x + 2 + 10 * i,
        v = 16 + [2, 6, 8, 7, 2][i]
      g.p(W[0], u, v, u + 8, v + 2, u + 3, v + 11)
      g.p([R, C, M, Y, R][i][5], u + 1, v + 1, u + 7, v + 2, u + 3, v + 9)
    }
  }
  shadow(240, 163, 94, 8)
  rect(160, 124, 161, 41, W[2], W[0], W[5], W[1])
  for (let i = 0; i < 5; i++) {
    const x = 166 + i * 30
    rect(x, 132, 29, 28, M[2], W[0], M[4], W[1])
    rect(x + 3, 135, 23, 21, M[3], M[1], M[4], M[2])
    for (const y of [137, 153]) r(Y[4], x + 5, y, 2)
  }
  rect(216, 133, 49, 26, seaBlue[2], W[0], Y[4], W[3])
  fishSign(g, 240, 146)
  plank(158, 159, 165, 6)
  for (let i = 0; i < 3; i++) plank(154, 111 + i * 6, 173, 7, driftwood, 5)
  rect(154, 128, 173, 5, W[3], W[0], W[6])
  plant(167, 121, R, 1, M)
  // An open ledger, a red bookmark, ink bottle and quill.
  rect(194, 112, 27, 13, W[0], W[1])
  for (const x of [195, 208]) {
    rect(x, 110, 13, 14, C[6], C[1], C[7], C[4])
    for (let i = 0; i < 4; i++) r(C[3], x + 3, 113 + 2 * i, 5 + g.dice(4))
  }
  r(R[3], 209, 119, 2, 7)
  rect(184, 115, 8, 8, seaBlue[3], W[1], seaBlue[6])
  l(W[1], 187, 116, 181, 104)
  l(C[7], 185, 111, 181, 108, 180, 103, 184, 106, 185, 111)
  // Brass service bell.
  oval(W[0], 270, 120, 9, 3)
  oval(Y[2], 270, 118, 7, 4)
  oval(Y[4], 270, 117, 6, 4)
  r(Y[7], 267, 115, 2, 2)
  rect(268, 110, 5, 4, Y[4], W[0], Y[6])
  g.plant(308, 118, V, 2, seaBlue)
  shine(239, 104, 80, 93, g.night ? 0.94 : 0.16)
}

function catchBox(g) {
  const { rect, plank, beam, l, r, oval, shadow, shine } = g
  shadow(89, 177, 48, 7)
  // Aqua lining, crushed ice and a row of fresh fish.
  rect(46, 120, 85, 57, driftwood[3], W[0], W[5], W[1])
  for (let i = 0; i < 3; i++) plank(47, 150 + i * 8, 83, 9, driftwood, 4)
  rect(44, 120, 89, 32, M[2], W[0], C[4], W[3])
  rect(48, 123, 81, 26, seaBlue[5], W[0], seaBlue[3], M[6])
  for (let i = 0; i < 160; i++)
    r(g.pick(['I', 'C', 'w', seaBlue[6]]), 50 + g.dice(74), 125 + g.dice(21), 2 + g.dice(3), 2)
  for (let i = 0; i < 3; i++) {
    const x = 54 + 24 * i
    g.at(x, 126, () =>
      g.stamp(
        0,
        0,
        [
          '............kkkk..',
          '.........kkkwwik..',
          '.......kkGGwkwik..',
          '......kGGGwwwwik..',
          '.....kGGAwwwwik...',
          '....kGAGwwiiik....',
          '....kGGwwijkk.....',
          '....kGwijkk.......',
          '...kGwijk.........',
          '..kBGwik..........',
          '.kBBkik...........',
          'kBGGkk............',
          'kkkkBk............',
          '...kBk............',
          '...kkk............',
        ].map((row) => (i === 1 ? row.replaceAll('G', 'X').replaceAll('B', 'R').replaceAll('A', 'u') : row)),
      ),
    )
  }
  for (const x of [51, 118]) {
    beam(x, 150, 8, 27, S, 3)
    for (const y of [154, 171]) r(Y[4], x + 3, y, 2, 2)
  }
  rect(72, 152, 34, 22, M[1], W[0], Y[4], W[2])
  for (const [s, c] of [
    [9, W[0]],
    [8, Y[4]],
    [6, Y[2]],
    [5, Y[4]],
  ])
    oval(c, 89, 162, s, s)
  l(Y[6], 85, 158, 88, 156, 91, 156)
  r(W[3], 88, 159, 2, 7)
  shine(90, 147, 57, 58, g.night ? 0.74 : 0.1)
}

function rodRack(g) {
  const { rect, r, l, oval, plank, beam, shadow, shine } = g
  shadow(390, 177, 46, 6)
  rect(352, 100, 78, 75, M[1], W[0], W[5], W[1])
  for (let i = 0; i < 7; i++) beam(354 + i * 10, 102, 11, 66, M, 2)
  for (const x of [350, 424]) beam(x, 99, 8, 78)
  for (const y of [96, 133, 167]) plank(348, y, 86, 10, driftwood)
  for (let j = 0; j < 3; j++) {
    const x = 366 + 23 * j
    const rod = [Y[4], W[5], 'I'][j],
      reel = [C[4], Y[3], Y[5]][j]
    for (const dx of [-1, 0, 1, 2]) l(W[0], x + dx, 164, x + dx + 3, 114, x + dx + 8, 89)
    l(rod, x, 162, x + 3, 114, x + 8, 89)
    l(C[6], x + 1, 142, x + 4, 114, x + 9, 89)
    l(C[5], x + 9, 90, x + 13, 119)
    r(R[4], x + 12, 119, 3, 5)
    r(C[7], x + 12, 120, 3, 2)
    for (const [dx, y] of [
      [3, 115],
      [5, 103],
      [8, 89],
    ])
      r(W[0], x + dx - 1, y, 5, 2)
    rect(x - 3, 144, 7, 24, W[2], W[0], W[5], W[1])
    for (const y of [146, 159, 164]) r(reel, x - 2, y, 5, 2)
    for (const [s, c] of [
      [6, W[0]],
      [5, reel],
      [3, seaBlue[1]],
      [1, rod],
    ])
      oval(c, x + 5, 147, s, s)
    l(S[1], x + 5, 147, x + 9, 152, x + 12, 152)
    r(reel, x + 11, 151, 2, 2)
    if (j === 2) g.stamp(x - 1, 124, ['...Y...', '..YFY..', 'YYFwFYY', '..YFY..', '...Y...'])
  }
  shine(393, 134, 55, 68, g.night ? 0.74 : 0.14)
}

// A woven shoal, little crests and a compass rose mark the open walking space.
function rug(g) {
  const { r, rect, l, oval } = g
  for (let y = 182; y < 245; y += 3) {
    r(W[1], 147, y, 186, 2)
    r(C[4], 147, y, 186)
  }
  rect(152, 179, 176, 69, seaBlue[3], W[0], C[5], W[2])
  rect(156, 183, 168, 61, M[3], seaBlue[6], M[1], M[1])
  rect(161, 188, 158, 51, M[4], C[4], M[5], M[3])
  for (let i = 0; i < 165; i++) r(M[g.dice(2) ? 3 : 5], 164 + g.dice(150), 191 + g.dice(45), 2)
  for (const y of [185, 240]) for (let x = 160; x < 321; x += 7) r(C[5], x, y, 3, 2)
  for (let i = 0; i < 5; i++) {
    const y = 194 + 9 * i
    for (const x of [157, 320]) r(C[5], x, y, 3, 4)
    for (const x of [171, 187, 203, 262, 278, 294]) l(M[i % 2 ? 3 : 5], x, y, x + 4, y - 2, x + 8, y, x + 12, y)
  }
  oval(M[3], 240, 213, 21, 18)
  oval(M[4], 240, 213, 19, 16)
  for (const d of [-1, 1]) {
    g.p(C[5], 240, 213, 240 + 26 * d, 213, 240 + 5 * d, 208)
    g.p(M[2], 240, 213, 240 + 26 * d, 213, 240 + 5 * d, 218)
    g.p(C[6], 240, 213, 240, 213 + 21 * d, 235, 213 + 4 * d)
    g.p(M[2], 240, 213, 240, 213 + 21 * d, 245, 213 + 4 * d)
  }
  oval(W[2], 240, 213, 5, 5)
  oval(Y[4], 240, 213, 4, 4)
  oval(C[6], 239, 212, 2, 2)
}

function aquarium(g) {
  const { rect, l, r, oval, lit, plank, shine, p } = g
  rect(32, 214, 74, 67, W[2], W[0], W[4], W[1])
  for (const x of [36, 69]) {
    rect(x, 260, 32, 18, W[3], W[0], W[5], W[1])
    rect(x + 12, 264, 8, 4, Y[3], W[0], Y[5])
  }
  for (let i = 0; i < 4; i++) r(lit(tint(seaBlue[2 + i], M[4], 0.34)), 35, 217 + i * 9, 68, 9)
  for (let i = 0; i < 48; i++) oval(g.pick([M[2], C[3], C[5]]), 36 + g.dice(65), 251 - g.dice(3), 2, 1)
  for (const x of [39, 49, 86, 96])
    for (let i = -1; i < 2; i++) {
      const v = 226 + g.dice(16)
      p(M[1], x, 250, x + i * 6, v, x + 3, 242)
      l(M[5], x + 1, 249, x + i * 5, v + 3)
    }
  for (const [x, y] of [
    [51, 225],
    [69, 236],
  ]) {
    g.stamp(x, y, ['....YY....Y', '..YYYYY..YY', '.YYwYYXYYXY', '..YYXXX..YY', '...XX.....Y'])
    r(S[1], x + 2, y + 2)
    for (let i = 0; i < 3; i++) r('C', x - 2 - (i % 2) * 2, y - 2 * i)
  }
  r('I', 35, 218, 68)
  for (const x of [40, 76]) l(seaBlue[5], x, 232, x + 9, 221)
  plank(29, 211, 80, 6)
  plank(29, 253, 80, 7)
  shine(69, 234, 52, 44, 0.42)
}

export function boathouse(mode = 'day') {
  const g = inside(mode, 'boathouse', driftwood)
  const { r, l, rect, plant, beam, plank, oval, shadow, shine } = g
  seascape(g)
  for (const x of [32, 134, 338, 441]) {
    beam(x, 10, 8, 105)
    g.drape(x + 2, 16, 20 + g.dice(22), V)
  }
  for (const x of [62, 414]) g.drape(x, 14, 10, C)
  counter(g)
  // A painted lid tipped up against the wall.
  rect(47, 96, 84, 26, M[2], W[0], W[4], W[1])
  for (let j = 0; j < 2; j++) plank(49, 98 + j * 10, 80, 11, M, 3)
  fishSign(g, 89, 109)
  catchBox(g)
  rodRack(g)
  rug(g)
  aquarium(g)
  plant(48, 211, C, 1, M)
  plant(92, 212, R, 1, W)
  barrel(g, 118, 274)
  plant(122, 255, V, 1, M)
  // A coiled net and floats spilling over a stack of tackle crates.
  shadow(406, 279, 56, 7)
  for (const x of [361, 407]) {
    for (let i = 0; i < 4; i++) plank(x, 241 + i * 10, 45, 11, driftwood, 4)
    for (const u of [x, x + 39]) beam(u, 240, 7, 42)
    for (let i = 0; i < 5; i++) l(W[i === 1 ? 6 : 3], x + 6, 273 + i, x + 39, 242 + i)
  }
  for (let i = 0; i < 5; i++) {
    const u = 374 + i * 13
    l(C[2], u, 230, u + 8, 238, u + 4, 249, u, 253, u - 7, 246, u - 5, 238, u, 230)
    l(C[4], u - 6, 238, u + 5, 247, u + 3, 251, u - 6, 243, u + 2, 234)
    oval(R[2], u, 236, 4, 4)
    oval(R[5], u - 1, 235, 3, 3)
    r(C[6], u - 3, 234, 6)
  }
  barrel(g, 447, 268)
  plant(439, 249, Y, 2, M)
  lifebuoy(g, 412, 266, 15)
  for (const x of [159, 321]) {
    shadow(x + 1, 293, 21, 5)
    barrel(g, x, 292)
    plant(x, 273, x < 200 ? R : V, 1, M)
    g.lamp(x < 200 ? 179 : 301, 292)
  }
  for (const x of [110, 370]) {
    if (!g.night && !g.rain) shine(x, 183, 65, 90, 0.35)
  }
  return g.finish()
}
