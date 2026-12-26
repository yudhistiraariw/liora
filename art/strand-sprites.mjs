// Six native-resolution fish silhouettes and five poses of Liora's scarfed calico.
import { sheet } from './ink.mjs'
import {
  palette,
  cream as C,
  wood as W,
  slate as S,
  rose as R,
  glow as Y,
  mint as M,
  lilac as V,
} from './scene.mjs'

const silver = palette('303243 3d5262 547887 74a0a1 a9c6b0 d2dbbb f1ebcd fff8dc')
const gold = palette('392d43 665067 846681 b6867b dcaa76 f0ca8c f9e6a5 fff5cf')
const coral = palette('45293c 783745 a34e58 cd6660 e88a71 f6ad79 f6cf9c ffebc3')
const scales = (g, x, y, tint) => {
  g.l(tint, x, y, x + 1, y + 1, x + 3, y + 1)
  g.r(tint, x + 4, y)
}
function fishIcon(n) {
  const g = sheet(48, 48),
    { p, r, l, ellipse: o } = g
  if (n === 4) {
    // Broad ray seen from above, with one curled tip and a long trailing whip.
    p(
      V[0],
      2,
      17,
      8,
      18,
      15,
      18,
      21,
      14,
      23,
      10,
      25,
      10,
      30,
      15,
      33,
      15,
      42,
      9,
      45,
      7,
      43,
      15,
      38,
      21,
      35,
      27,
      28,
      30,
      25,
      30,
      20,
      28,
      15,
      29,
      9,
      25,
    )
    p(
      V[2],
      5,
      19,
      16,
      19,
      23,
      13,
      26,
      13,
      31,
      17,
      35,
      16,
      42,
      11,
      40,
      16,
      34,
      24,
      30,
      27,
      25,
      29,
      19,
      26,
      14,
      27,
      10,
      24,
    )
    p(V[3], 6, 19, 15, 20, 21, 17, 19, 23, 15, 25, 12, 24)
    p(V[4], 27, 17, 33, 18, 39, 15, 35, 20, 31, 21, 28, 25, 24, 26)
    l(V[1], 20, 24, 23, 29, 27, 32, 31, 32, 35, 34, 37, 37, 39, 38, 42, 37)
    l(V[3], 20, 24, 24, 29, 27, 31, 31, 31, 36, 33, 38, 36)
    for (const [x, y] of [
      [11, 21],
      [17, 23],
      [30, 22],
      [36, 17],
      [21, 18],
    ])
      r(V[6], x, y, 2)
    r(V[0], 22, 15, 2, 2)
    r(V[0], 27, 16, 2, 2)
    r(V[7], 22, 15)
    r(V[7], 27, 16)
    return g
  }
  if (n === 5) {
    // A gold comet koi curves diagonally, with a divided silk tail.
    p(
      W[0],
      6,
      37,
      7,
      29,
      12,
      24,
      17,
      21,
      17,
      17,
      21,
      10,
      27,
      6,
      31,
      6,
      34,
      9,
      35,
      14,
      32,
      20,
      28,
      23,
      31,
      28,
      24,
      27,
      20,
      25,
      17,
      28,
      20,
      34,
      20,
      38,
      16,
      36,
      12,
      31,
    )
    p(
      Y[3],
      8,
      34,
      9,
      29,
      14,
      25,
      20,
      21,
      19,
      17,
      22,
      11,
      28,
      7,
      31,
      8,
      33,
      10,
      33,
      15,
      30,
      20,
      26,
      22,
      27,
      25,
      22,
      24,
      18,
      25,
      15,
      29,
      17,
      33,
      18,
      35,
      13,
      29,
    )
    o(C[6], 27, 15, 5, 7)
    p(C[6], 23, 16, 23, 22, 17, 25, 19, 21)
    p(Y[2], 25, 9, 29, 8, 32, 10, 30, 12, 26, 12)
    p(Y[2], 24, 16, 27, 15, 29, 17, 27, 20, 25, 20)
    o(Y[4], 21, 22, 2, 2)
    p(V[4], 20, 15, 16, 13, 13, 14, 17, 17, 19, 22)
    p(C[7], 19, 16, 15, 14, 18, 18)
    l(C[6], 10, 31, 14, 27, 17, 26)
    r(W[0], 31, 11, 2, 2)
    r(C[7], 31, 11)
    l(C[6], 32, 8, 35, 7, 38, 7, 40, 9)
    for (const [x, y] of [
      [8, 17],
      [37, 24],
      [40, 32],
    ]) {
      r(Y[4], x - 2, y, 5)
      r(Y[5], x, y - 2, 1, 5)
      r(C[7], x, y)
    }
    return g
  }
  const a = [silver, M, coral, gold][n]
  const cy = [24, 24, 24, 23][n],
    rx = [14, 14, 13, 11][n],
    ry = [5, 8, 10, 12][n]
  const tailX = 25 - rx
  p(
    a[0],
    tailX + 3,
    cy - 2,
    tailX - 2,
    cy - 3,
    3,
    cy - 8,
    5,
    cy,
    2,
    cy + 8,
    tailX - 1,
    cy + 4,
    tailX + 3,
    cy + 2,
  )
  p(a[3], tailX + 1, cy, 5, cy - 5, 7, cy, 5, cy + 5)
  l(a[5], 5, cy - 5, tailX - 1, cy)
  l(a[2], 5, cy + 5, tailX - 1, cy + 1)
  p(
    a[1],
    15,
    cy - ry + 3,
    18,
    cy - ry - 4,
    23,
    cy - ry - 6,
    25,
    cy - ry + 1,
    29,
    cy - ry - 3,
    30,
    cy - ry + 3,
  )
  p(a[4], 17, cy - ry + 1, 20, cy - ry - 3, 22, cy - ry - 4, 23, cy - ry + 1)
  p(a[1], 23, cy + ry - 2, 20, cy + ry + 6, 26, cy + ry + 4, 31, cy + ry - 2)
  p(a[4], 24, cy + ry, 22, cy + ry + 3, 25, cy + ry + 2)
  o(a[1], 26, cy, rx, ry)
  o(a[3], 26, cy - 1, rx - 1, ry - 2)
  p(
    a[5],
    28 - rx,
    cy,
    22,
    cy + 1,
    31,
    cy,
    26 + rx - 1,
    cy - 1,
    26 + rx - 2,
    cy + 2,
    30,
    cy + ry - 2,
    23,
    cy + ry - 1,
    18,
    cy + ry - 3,
  )
  if (n === 0) {
    l(silver[7], 13, 24, 28, 23, 34, 23)
    r(silver[5], 19, 21, 10)
  }
  if (n === 1) {
    for (let j = 0; j < 3; j++) l(M[1 + j], 16, 21 + 3 * j, 22, 20 + 3 * j, 29, 20 + 3 * j)
  }
  if (n === 2) {
    for (let j = 0; j < 3; j++) {
      l(coral[1], 18 + 4 * j, 17, 20 + 4 * j, 20)
      r(coral[2], 21 + 4 * j, 21)
    }
  }
  if (n === 3) {
    for (const x of [20, 27, 33])
      p(
        V[1],
        x,
        cy - ry + 2,
        x + 2,
        cy - ry + 2,
        x + 4,
        cy + ry - 4,
        x + 1,
        cy + ry - 2,
        x - 1,
        cy + 5,
      )
    r(Y[6], 22, cy - 9, 3)
    r(R[3], 34, cy + 3, 4)
  }
  for (const [x, y] of [
    [18, cy],
    [24, cy - 3],
    [22, cy + 2],
  ]) {
    if (n !== 0) scales(g, x, y, a[5])
  }
  p(a[2], 29, cy + 2, 24, cy + 6, 24, cy + 3)
  l(a[0], 33, cy + 1, 32, cy + 3, 31, cy + 4)
  o(C[7], 34, cy - 2, 2, 2)
  r(a[0], 34, cy - 2, 2, 2)
  r(C[7], 34, cy - 3)
  r(a[1], 26 + rx - 2, cy + 1, 3)
  return g
}
export function school() {
  const row = sheet(288, 48)
  for (let i = 0; i < 6; i++) row.put(fishIcon(i), 48 * i, 0)
  return row
}
function petPose(n) {
  const g = sheet(64, 64),
    { r, l, p, ellipse: o } = g
  const ear = W[0],
    cream = C[6],
    ginger = W[5],
    grey = S[3]
  const playing = n === 3,
    rest = n === 4,
    eat = n === 1
  const lift = playing ? -4 : 0
  o('l', 32, 56, 21, 2)
  // Cream bib and a single dark hind paw identify the same cat in each pose.
  g.at(0, lift, () => {
    o(ear, 32, 45, 14, 11)
    o(ginger, 32, 44, 13, 10)
    o(C[3], 29, 46, 9, 8)
    o(cream, 29, 44, 8, 8)
    if (rest) {
      o(ear, 33, 49, 21, 8)
      o(ginger, 33, 48, 20, 7)
      o(cream, 36, 48, 14, 6)
    }
    p(ear, 40, 49, 46, 47, 49, 42, 50, 35, 53, 31, 56, 33, 55, 42, 52, 49, 48, 53, 41, 54)
    p(ginger, 42, 50, 48, 47, 51, 42, 52, 35, 54, 33, 54, 41, 51, 48, 47, 51, 43, 52)
    p(cream, 51, 38, 52, 35, 54, 33, 54, 37)
    l(W[2], 48, 46, 51, 47)
    l(W[2], 46, 49, 48, 50)
    for (const x of [23, 34]) {
      o(ear, x, 53, 5, 3)
      o(x === 34 ? grey : cream, x, 52, 4, 3)
      r(x === 34 ? S[5] : C[3], x - 2, 54, 1)
      r(x === 34 ? S[5] : C[3], x + 1, 54, 1)
    }
    const headX = rest ? -5 : eat ? -2 : 0,
      hy = rest ? 12 : eat ? 7 : 0
    g.at(headX, hy, () => {
      p(
        ear,
        14,
        32,
        16,
        25,
        15,
        12,
        18,
        11,
        26,
        17,
        30,
        16,
        34,
        17,
        40,
        11,
        43,
        12,
        44,
        25,
        46,
        30,
        46,
        33,
        49,
        34,
        45,
        36,
        45,
        38,
        39,
        42,
        25,
        43,
        18,
        40,
        13,
        38,
        15,
        36,
        11,
        34,
      )
      p(
        cream,
        16,
        32,
        18,
        25,
        17,
        14,
        19,
        14,
        25,
        19,
        32,
        18,
        35,
        20,
        40,
        14,
        42,
        14,
        42,
        25,
        44,
        30,
        44,
        33,
        46,
        34,
        42,
        36,
        43,
        37,
        38,
        40,
        25,
        41,
        19,
        39,
        15,
        37,
        17,
        35,
        14,
        34,
      )
      p(
        ginger,
        17,
        14,
        20,
        15,
        26,
        20,
        31,
        18,
        33,
        20,
        28,
        26,
        24,
        27,
        23,
        32,
        19,
        33,
        17,
        31,
        18,
        24,
      )
      p(grey, 34, 20, 40, 14, 42, 14, 42, 24, 44, 29, 40, 30, 37, 26)
      p(R[5], 18, 16, 24, 21, 19, 24)
      p(R[5], 37, 21, 41, 16, 41, 23)
      l(W[3], 23, 20, 25, 22)
      l(W[3], 26, 20, 28, 21)
      o(C[7], 24, 34, 5, 3)
      o(C[7], 35, 34, 5, 3)
      if (rest || eat || n === 2) {
        l(ear, 20, 30, 22, 31, 25, 30)
        l(ear, 33, 30, 35, 31, 38, 30)
      } else {
        for (const x of [23, 35]) {
          r(ear, x - 1, 28, 3, 4)
          r(M[4], x - 1, 31, 2)
          r(C[7], x - 1, 28)
        }
      }
      p(R[3], 27, 32, 31, 32, 29, 34)
      l(ear, 29, 34, 29, 35, 27, 36)
      l(ear, 29, 35, 31, 36)
      l(C[2], 19, 33, 10, 32)
      l(C[2], 19, 35, 11, 37)
      l(C[2], 38, 34, 47, 32)
      if (!rest) {
        l(M[1], 21, 41, 27, 43, 36, 42, 40, 40)
        l(M[4], 22, 40, 28, 42, 36, 41)
        p(M[2], 32, 42, 38, 41, 37, 45, 33, 47)
        r(Y[5], 28, 43, 3, 3)
        r(W[2], 29, 46)
      }
    })
  })
  if (eat) {
    p(M[0], 5, 48, 22, 48, 20, 55, 8, 55)
    p(M[4], 7, 50, 20, 50, 18, 53, 9, 53)
    o(W[1], 14, 48, 8, 3)
    o(W[4], 14, 47, 6, 2)
    r(Y[5], 12, 46, 2)
  } else if (n === 2) {
    for (const [x, y, s] of [
      [22, 14, 4],
      [27, 12, 4],
      [32, 14, 5],
      [36, 15, 3],
      [48, 23, 3],
      [12, 24, 3],
      [45, 12, 2],
    ]) {
      o('B', x, y, s, s)
      o('I', x, y - 1, s - 1, s - 1)
      r('w', x - 1, y - 2, 2)
    }
  } else if (playing) {
    o(W[1], 12, 51, 6, 6)
    o(V[3], 12, 50, 5, 5)
    l(V[6], 7, 49, 12, 47, 15, 47)
    l(V[5], 9, 53, 15, 49)
    l(V[2], 13, 54, 18, 55, 24, 58)
    l(C[3], 8, 39, 6, 42)
    l(C[3], 5, 42, 4, 44)
  } else if (rest) {
    for (const [x, y] of [
      [41, 21],
      [47, 15],
    ])
      l(M[3], x, y, x + 4, y, x, y + 4, x + 4, y + 4)
  }
  return g
}
export function petStrip() {
  const row = sheet(320, 64)
  for (let i = 0; i < 5; i++) row.put(petPose(i), 64 * i)
  return row
}

// Each icon occupies one 48px cell, just like an entry in the fishing book.
// The actual shaft and the fine line remain separated even at hotbar size.
function rod(g, tier) {
  const { l, r, p, ellipse: o, stamp } = g
  const [wood, glint, metal] = [
    ['y', 'F', 'u'],
    ['d', 'f', 'Y'],
    ['T', 'I', 'F'],
  ][tier]
  for (const dx of [-1, 0, 1, 2]) l('k', 10 + dx, 36, 23 + dx, 17, 32 + dx, 9, 39 + dx, 5)
  l(wood, 10, 36, 23, 17, 32, 9, 39, 5)
  l(glint, 11, 36, 24, 17, 33, 9, 39, 5)
  for (const [x, y] of [
    [17, 26],
    [23, 17],
    [32, 9],
    [39, 5],
  ]) {
    l('b', x - 1, y, x + 2, y + 2, x + 4, y)
    l(metal, x - 1, y - 1, x + 1, y, x + 1, y + 1)
  }
  if (tier === 0) {
    for (const [x, y] of [
      [22, 17],
      [26, 13],
    ]) {
      l('g', x, y, x - 3, y - 4, x - 2, y + 1)
      l('A', x - 2, y - 2, x - 1, y)
    }
  }
  l('h', 41, 6, 40, 24, 38, 33)
  l('w', 42, 7, 41, 23, 39, 31)
  stamp(34, 31, [
    '....k....',
    '...kik...',
    '..kiwik..',
    '.kiwwwik.',
    '.kwwwwwk.',
    '.kXXXXXk.',
    '..kRXRk..',
    '...kkk...',
    '....k....',
    '..h.k....',
    '..hkh....',
  ])
  p('k', 2, 41, 12, 27, 17, 30, 7, 46, 3, 44)
  p('c', 4, 41, 12, 29, 15, 31, 7, 44)
  l('f', 4, 41, 12, 30)
  for (const i of [0, 3, 6]) l(i === 3 ? 'o' : metal, 4 + i, 39 - i, 8 + i, 42 - i)
  const radius = 4 + tier
  o('k', 18, 31, radius + 1, radius + 1)
  o(wood, 18, 31, radius, radius)
  o(metal, 17, 30, radius - 1, radius - 1)
  o('n', 18, 31, radius - 2, radius - 2)
  o(tier === 2 ? 'I' : 'j', 18, 31, radius - 3, radius - 3)
  l('k', 18, 31, 23, 36, 26, 36)
  r('k', 24, 34, 4, 4)
  r(wood, 25, 35, 2, 2)
  if (tier === 1) stamp(21, 18, ['.kk....', 'kXYkk..', '.kRXk..', '..kkXk.', '....kk.'])
  if (tier === 2) {
    stamp(13, 26, [
      '.....k.....',
      '....kFk....',
      '....kYk....',
      '.kkkYFYkkk.',
      'kYFFwwFFFYk',
      '.kkYFwFYkk.',
      '...kYFYk...',
      '...kYkYk...',
      '..kFk.kFk..',
      '..kk...kk..',
    ])
    stamp(13, 6, ['...Y...', '...F...', '..FwF..', 'YFwwwFY', '..FwF..', '...F...', '...Y...'])
    stamp(29, 21, ['..I..', '..C..', 'ICwCI', '..C..', '..I..'])
  }
}

function wateringCan(g, tier) {
  const { r, l, p, ellipse: o, stamp } = g
  const [lo, mid, hi, edge] = [
    ['t', 'T', 'G', 'L'],
    ['o', 'e', 'u', 'P'],
    ['B', 'I', 'C', 'w'],
  ][tier]
  // Hollow handles. Keep the rear one visible beyond the body.
  for (const [key, thick] of [
    ['k', 3],
    [mid, 1],
  ]) {
    for (let j = -thick; j <= thick; j++) {
      l(key, 18 + j, 23, 18 + j, 12, 21 + j, 8, 31 + j, 8, 34 + j, 12, 34 + j, 23)
      l(key, 20, 11 + j, 22, 8 + j, 30, 8 + j, 33, 11 + j)
      l(key, 34, 23 + j, 41, 22 + j, 43, 25 + j, 43, 31 + j, 41, 35 + j, 34, 36 + j)
      l(key, 43 + j, 25, 43 + j, 31)
    }
  }
  l(edge, 17, 18, 17, 12, 21, 7, 30, 7)
  l(hi, 38, 21, 41, 21, 44, 25, 44, 31)
  p('k', 2, 20, 8, 14, 11, 17, 11, 21, 21, 28, 20, 41, 7, 24, 4, 24)
  p(mid, 6, 21, 9, 18, 10, 22, 19, 28, 18, 37)
  l(hi, 9, 21, 18, 29)
  p('k', 1, 21, 7, 13, 11, 16, 5, 24)
  p(hi, 2, 21, 7, 15, 9, 16, 5, 22)
  for (let i = 0; i < 3; i++) r(lo, 4 + i * 2, 20 - i * 2)
  o('k', 26, 38, 13, 5)
  r('k', 13, 21, 27, 18)
  o('k', 26, 21, 13, 5)
  o(mid, 26, 37, 12, 5)
  r(mid, 14, 21, 25, 17)
  r(lo, 34, 22, 5, 17)
  l(lo, 15, 39, 21, 41, 32, 41, 37, 39)
  r(hi, 16, 24, 3, 14)
  r(edge, 16, 26, 1, 6)
  o(lo, 26, 22, 12, 4)
  o(tier ? 'Y' : hi, 26, 21, 12, 4)
  o('k', 26, 20, 10, 3)
  o('B', 26, 21, 9, 2)
  r('C', 20, 21, 6)
  for (const y of [25, 38]) l(tier ? 'Y' : hi, 14, y - 1, 19, y, 33, y, 38, y - 1)
  if (tier === 0)
    stamp(23, 28, [
      '.....g..',
      '....gLg.',
      '...gLLg.',
      'gg.gAg..',
      'gLggg...',
      '.gAg....',
      '..gg....',
      '...g....',
    ])
  if (tier === 1)
    stamp(21, 27, [
      '...bbb...',
      '..bXzXb..',
      'bbRXzXRbb',
      'bXzFFFXzb',
      'bXXFYFXXb',
      '.bRFFFRb.',
      '.bXzRXzb.',
      '.bRRbRRb.',
      '..bb.bb..',
    ])
  if (tier === 2) {
    stamp(21, 26, [
      '.....g.....',
      '....gCg....',
      '...gCwCg...',
      '..gCwCICg..',
      '.gCwCIIBBg.',
      '.gwwIIIBBg.',
      '.gCIIBBBBg.',
      '..gIBBBBg..',
      '...ggggg...',
    ])
    stamp(31, 5, ['...Y...', '...F...', '..FwF..', 'YFwwwFY', '..FwF..', '...F...', '...Y...'])
    stamp(7, 29, ['..I..', '..C..', 'ICwCI', '..C..', '..I..'])
  }
}

export function equipment() {
  const g = sheet(144, 96)
  for (let tier = 0; tier < 3; tier++) {
    g.at(tier * 48, 0, () => rod(g, tier))
    g.at(tier * 48, 48, () => wateringCan(g, tier))
  }
  return g
}

// Pocket-sized version of the ice box with the same brass coin as the front panel.
export function chestIcon() {
  const g = sheet(32, 32)
  const { r, stamp, ellipse: oval } = g
  stamp(2, 3, [
    '..kkkkkkkkkkkkkkkkkkkkkkkk..',
    '.kfuuuuuuuuuuuuuuuuuuuuuufk.',
    'kfeddddddddddddddddddddddefk',
    'kfoGTGTTTTTTTTTTTTTTTTTTTofk',
    'kfoTTTTTTTTTTTTTTTTTTTTTtofk',
    'kfoTtttttttttttttttttttttofk',
    'kdbbbbbbbbbbbbbbbbbbbbbbbbdk',
    'koIIIIICCCCIIIIIICCCIIIIIIok',
    'kofCCCCIIBIIICICXCIIIIICCaok',
    'kowwwIwBTIGGICXXzRXICIGCiwok',
    'koiCwCBGjwwwCXwwwiBICwwwCiok',
    'kdbbbbbbbbbbbbbbbbbbbbbbbbdk',
    'kfuuuuuuuuuuuuuuuuuuuuuuuufk',
    'keeejjheeeeeeeeeeeeeehjjeeek',
    'kdddjhnddddddddddddddhhjdddk',
    'kboonmnoooooooooooooonmnoobk',
    'kfeeYiheeeeeeeeeeeeeehYieeek',
    'keeejhheeeeeeeeeeeeeehhjeeek',
    'kdddjhnddddddddddddddnhjdddk',
    'kboonmnoooooooooooooonmnoobk',
    'kdedjhnddddddddddddddnhjdedk',
    'kboonmnoooooooooooooonmnoobk',
    '.kkkkkkkkkkkkkkkkkkkkkkkkkk.',
  ])
  for (const [radius, ink] of [[6, 'k'], [5, 'Y'], [4, 'o'], [3, 'Y']]) oval(ink, 15, 20, radius, radius)
  r('F', 13, 16, 4)
  r('o', 15, 18, 1, 5)
  return g
}
