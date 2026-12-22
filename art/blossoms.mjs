// Botanical pixel sprites, drawn at their own resolution. Each petal uses a
// curved centreline and transverse ribs. Small clusters share a single stem.
import { sheet } from './ink.mjs'
import { palette, tint } from './scene.mjs'
import { pathToFileURL } from 'node:url'
const size = 160,
  rad = Math.PI / 180,
  { abs, cos, sin, round, max, min, pow } = Math
function ramp(stops) {
  const keys = palette(stops)
  return Array.from({ length: 41 }, (_, i) => {
    const t = (i * (keys.length - 1)) / 40,
      j = Math.min(keys.length - 2, Math.floor(t))
    return tint(keys[j], keys[j + 1], t - j)
  })
}
const pearl = ramp('4b3757 88738f b69da7 e2cdc0 f6ebd6 fffbfa ffffff'),
  leaf = ramp('1e2830 274329 567125 82a938 d1d854 f4efa0'),
  light = ramp('414338 839c57 c9d585 effecc fff6de fffff5'),
  pink = ramp('561035 9f245a dd4a87 ff82ab ffb4cf fff1e6'),
  rose = ramp('6f1234 a62238 e53f53 ff737d ffa995 ffe6cb'),
  coral = ramp('52132c a22433 de4226 f87638 ffab66 fff3ac'),
  cherry = ramp('300d28 7b0c33 be1536 ed2632 ff5a49 ff9a73'),
  lilac = ramp('291039 56226b 8d44ac b871d7 e8b4fd fff4fb'),
  violet = ramp('1a124b 362082 5f3fb7 956be8 bfaaff f9ebff'),
  blue = ramp('162553 244caa 437ae4 71a6fd c2e1ff f6fcff'),
  honey = ramp('752838 b14c13 e9880a ffbd13 ffe453 fffaca'),
  gold = ramp('481b31 832818 ce620e ff9c0e ffd843 fff398')
const ink = (p, t) => p[max(0, min(40, round(t * 40)))]
function botany() {
  const g = sheet(size, size)
  const cast = (px, py, c) => g.r(c, round(px), round(py))
  const line = (x, y, u, v, p, t = 0.4, w = 1) => {
    for (let i = 0; i < w; i++) g.l(ink(p, t), round(x + i), round(y), round(u + i), round(v))
  }
  function ellipse(x, y, a, b, p, v = 0.6) {
    for (let j = -b; j <= b; j++)
      for (let i = -a; i <= a; i++) {
        const d = (i / a) ** 2 + (j / b) ** 2
        if (d > 1) continue
        cast(x + i, y + j, ink(p, v + 0.23 - 0.44 * d - 0.14 * (i / a + j / b) - (d > 0.87 ? 0.2 : 0)))
      }
  }
  // Angle zero points to the top. The petal width, folds, tip and flare can be
  // controlled separately to distinguish, for instance, a lily from a camellia.
  function petal(x, y, angle, len, w, p, opt = {}) {
    const { bend = 0, shape = 0.51, flare = 0, shade = 0, frill = 0, veins = 6, rib = 0, split = 0, spot = false } = opt
    const dx = sin(angle * rad),
      dy = -cos(angle * rad)
    const a = x + dx * len,
      b = y + dy * len
    const margin = w + abs(bend) + 4 + abs(frill)
    const lightSide = 0.06 * (-dx - dy)
    for (let j = Math.floor(min(b, y) - margin); j <= max(b, y) + margin; j++) {
      for (let i = Math.floor(min(a, x) - margin); i <= max(a, x) + margin; i++) {
        const dist = (i - x) * dx + (j - y) * dy
        if (dist < 0 || dist > len + frill + 1) continue
        const off = (j - y) * dx - (i - x) * dy - bend * sin((Math.PI * dist) / len)
        const k = off / w
        const wrinkles = (sin(k * 13 + angle) + cos(k * 28) + sin(k * 72 - angle) * 0.6) * 0.42
        const u = dist / (len + frill * wrinkles - split * Math.exp(-k * k * 12))
        if (u <= 0 || u >= 1) continue
        const breadth = w * pow(sin(u * Math.PI), shape) * (1 + flare * (u - 0.5))
        const q = off / breadth
        if (abs(q) > 1) continue
        const lines = sin(q * veins * 2.3 + 0.65 * u + angle)
        const veinsShade = 0.044 * lines + 0.026 * cos(q * veins * 4.7 + u * 2) + 0.02 * sin(i * 7.31 + j * 5.2)
        let value =
          0.22 + 0.58 * pow(u, 0.64) + 0.12 * sin(Math.PI * u) - 0.18 * q * q - 0.11 * q * (dx - dy) + lightSide + shade + veinsShade
        if (abs(q) < 0.065) value += rib
        const edge = min((1 - abs(q)) * breadth, (1 - u) * len)
        if (edge < 0.9) value -= 0.31
        else if (edge < 2.2) value += 0.13
        if (spot && u > 0.23 && u < 0.65 && abs(q) > 0.16 && abs(q) < 0.73 && sin(i * 10.71 + j * 41.87 + angle) > 0.962) value -= 0.4
        cast(i, j, ink(p, value))
      }
    }
  }
  function ring(x, y, n, len, w, p, phase = 0, opt = {}) {
    for (let i = 0; i < n; i++) {
      const theta = phase + (360 * i) / n
      petal(x, y, theta, len * (1 + 0.035 * cos(i * 2.36)), w, p, { ...opt, shade: (opt.shade || 0) + 0.04 * sin(i * 2.4) })
    }
  }
  function pollen(x, y, s, n = 30, p = gold) {
    ellipse(x, y, s, s, p)
    for (let i = 0; i < n; i++) {
      const t = i * 2.39996,
        r = Math.sqrt(i / n) * s * 0.92
      ellipse(x + cos(t) * r, y + sin(t) * r, 1, 1, p, 0.55 + (0.33 * (i % 3)) / 2)
    }
  }
  function filament(x, y, u, v, n = 1) {
    line(x, y, u, v, gold, 0.27, 3)
    line(x + 1, y, u + 1, v, honey, 0.9, 1)
    ellipse(u + 1, v, 2 + n, 2, gold, 0.3)
    line(u - n, v - 1, u + 1 + n, v - 1, honey, 0.68)
  }
  function stem(x, y, u, v, w = 3) {
    line(x, y, u, v, leaf, 0.13, w + 2)
    line(x + 1, y, u + 1, v, leaf, 0.59, w)
  }
  function bud(x, y, w, h, p, form = 0, part = 0) {
    // Overlapping sepals and folded seams, with a pointed or rounded terminal bud.
    const roundTip = [0.66, 0.34, 0.5, 0.35][form],
      base = y + 0.46 * h
    const bloomH = h * (part ? 1.06 : 1)
    ellipse(x, base - 3, w * 0.67, h * 0.13, leaf, 0.46)
    for (const s of [-1, 1]) petal(x, base, s * 32, 0.7 * h, w * 0.38, leaf, { shape: 0.85, bend: -s * 4, rib: 0.14 })
    petal(x, base, 0, bloomH, w, p, { shape: roundTip, flare: form === 0 ? -0.55 : 0.02, frill: form === 3 ? 4 : 0, rib: 0.085 })
    for (const s of [-1, 1]) {
      petal(x, base, 9 * s, h * (part ? 0.71 : 0.89), w * 0.58, p, {
        shape: roundTip,
        bend: s * w * 0.26,
        frill: form === 3 ? 4 : 0,
        shade: -0.05 * s,
      })
    }
    if (form !== 0) {
      for (const sign of [-1, 1])
        petal(x, base + 3, sign * 18, h * 0.62, w * 0.38, leaf, { shape: 0.84, bend: sign * w * 0.33, rib: 0.15 })
      petal(x, base + 3, -3, h * 0.44, w * 0.54, leaf, { shape: 0.89, rib: 0.17 })
    } else {
      petal(x, base - 1, -3, h * 0.83, w * 0.29, p, { shape: 0.6, bend: -w * 0.3, rib: 0.13 })
    }
  }
  function cup(x, y, w, h, p, n, frill = 0) {
    for (let j = -2; j <= 2; j++) {
      petal(x, y, j * 23, h * (1 - abs(j) * 0.09), w * 0.48, p, { bend: j * 3, shape: 0.33, flare: 0.52, frill, shade: -0.11 })
    }
    for (let j = -n; j <= n; j++) {
      const t = j / n
      petal(x, y + 2, 42 * t, h * (0.55 + 0.28 * abs(t)), w * 0.51, p, { bend: t * 11, shape: 0.42, flare: 0.18, frill, split: 2 })
    }
    for (const j of [-1, 0, 1]) petal(x, y + 3, j * 39, w * 0.77, w * 0.22, leaf, { shape: 0.83, bend: j * 6, rib: 0.16 })
  }
  function spray(type, age) {
    const points =
      type === 0
        ? [
            [0, 5],
            [-36, -18],
            [28, -31],
            [37, 20],
            [-29, 34],
            [-2, -40],
          ]
        : type === 1
          ? [
              [0, -24],
              [-27, 8],
              [26, 12],
            ]
          : [
              [-43, 6],
              [-23, -29],
              [4, -20],
              [28, -37],
              [48, 4],
              [-9, 13],
              [23, 26],
              [-46, -19],
              [18, -1],
              [-11, -46],
              [-28, 24],
              [40, -14],
              [-12, -7],
            ]
    const p = type === 0 ? blue : type === 1 ? pearl : light
    for (const [a, b] of points) {
      stem(79, 124, 79 + a, 81 + b, type === 2 ? 1 : 2)
      petal(79, 118, Math.sign(a || -1) * 56, 42, 7, leaf, { rib: 0.13 })
    }
    for (const [j, [a, b]] of points.entries()) {
      const x = 80 + a,
        y = 78 + b
      if (age === 0 || (age === 1 && j % 2 === 0)) {
        const scale = type === 0 ? 13 : type === 1 ? 17 : 7
        bud(x, y, scale * 0.8, scale * 2.12, type === 0 ? lilac : light, type === 1 ? 0 : 1)
      } else if (type === 0) {
        ring(x, y, 5, 25, 12, blue, 18 * j, { shape: 0.35, flare: 0.55, split: 1 })
        ring(x, y, 5, 10, 4, pearl, 18 * j)
        pollen(x, y, 5, 9, honey)
      } else if (type === 1) {
        ring(x, y, 8, 39, 12, pearl, 21 * j, { bend: 4, shape: 0.54, flare: 0.24 })
        ring(x, y, 5, 19, 7, light, j * 14)
        pollen(x, y, 4, 7, honey)
      } else {
        ring(x, y, 6, 12, 6, pearl, 19 * j, { shape: 0.43, flare: 0.41 })
        ring(x, y, 5, 7, 4, light)
        pollen(x, y, 2, 5)
      }
    }
  }
  function bells(age) {
    petal(80, 135, -24, 115, 21, leaf, { shape: 0.77, bend: -13, rib: 0.24 })
    petal(80, 135, 29, 95, 17, leaf, { shape: 0.85, bend: 6, rib: 0.15 })
    stem(79, 134, 73, 45, 4)
    stem(73, 45, 96, 16, 3)
    for (const [j, [x, y]] of [
      [102, 25],
      [70, 37],
      [113, 54],
      [52, 63],
      [101, 86],
      [61, 100],
    ].entries()) {
      const w = age === 0 ? 7 : age === 1 && j < 3 ? 9 : 15
      stem(76, max(30, y - 22), x, y - 16, 2)
      if (w < 10) ellipse(x, y - 6, w, 12, light)
      else {
        ellipse(x, y - 3, 13, 15, pearl)
        for (const k of [-1, 0, 1]) petal(x, y - 9, 180 + k * 29, 23, 7, pearl, { shape: 0.38, flare: 0.7, bend: k * 2 })
        ellipse(x, y + 9, 13, 4, pearl, 0.53)
        for (let i = -1; i <= 1; i++) ellipse(x + i * 8, y + 11, 4, 3, pearl, 0.78)
      }
    }
  }
  function calla(age) {
    const half = age === 1
    petal(79, 134, -11, 121, half ? 35 : 46, pearl, { bend: -16, shape: 0.83, flare: 0.32, rib: 0.13 })
    petal(80, 130, 28, 106, half ? 21 : 35, pearl, { bend: 12, shape: 0.63, shade: -0.15 })
    petal(80, 115, 0, 70, half ? 16 : 29, pearl, { shade: -0.29 })
    petal(79, 113, 4, 69, 7, honey, { shape: 0.3, rib: 0.17 })
    petal(78, 136, half ? 22 : 39, half ? 82 : 76, 22, light, { bend: 5, shape: 0.62, flare: 0.58 })
    petal(80, 136, half ? -12 : -25, half ? 105 : 82, 25, pearl, { bend: 15, shape: 0.63, flare: 0.46, rib: 0.07 })
  }

  function draw(id, age) {
    const hues = [pearl, pink, violet, pink, honey, rose, cherry, blue, pearl, cherry, lilac, pearl, light, coral, pearl]
    const color = hues[id]
    if (id === 7 || id === 11 || id === 14) return spray(id === 7 ? 0 : id === 11 ? 1 : 2, age)
    if (id === 12) return bells(age)
    if (age === 0) {
      const [w, h, shape] = [
        [23, 100, 0],
        [37, 69, 1],
        [20, 95, 0],
        [24, 82, 3],
        [21, 84, 0],
        [31, 70, 2],
        [35, 62, 3],
        [],
        [23, 97, 0],
        [27, 87, 2],
        [29, 63, 3],
        [],
        [],
        [32, 64, 1],
      ][id]
      bud(80, 80, w, h, color, shape)
      if ([1, 6, 10, 13].includes(id))
        for (let j = -2; j <= 2; j++) {
          petal(80, 110, j * 30, w * 1.26, w * 0.31, leaf, { shape: 0.73, bend: 4 * j, rib: 0.2 })
        }
      if (id === 4 || id === 3) petal(80, 119, 0, 55, 20, leaf, { shape: 0.54, flare: 0.16, rib: 0.2 })
      if (id === 8) petal(80, 125, 7, 91, 16, light, { bend: 8, shape: 0.66 })
      return
    }
    if (id === 8) return calla(age)
    if (age === 1) {
      if (id === 0) {
        petal(80, 126, -48, 78, 17, light, { bend: -10, shape: 0.77 })
        petal(80, 126, 51, 84, 17, pearl, { bend: 11, shape: 0.75 })
        for (const j of [-1, 1, 0])
          petal(80, 126, j * 20, 99 - abs(j) * 9, 21, pearl, { bend: 7 * j, rib: 0.13, shape: 0.72, spot: true })
        for (let i = -1; i <= 1; i++) filament(80, 96, 79 + i * 13, 52 - 6 * cos(i))
        petal(80, 126, 7, 55, 16, light, { shape: 0.62 })
      } else if (id === 2) {
        for (let j = -1; j <= 1; j++) petal(80, 126, j * 16, 99, 16, violet, { bend: j * 10, frill: 6 })
        for (let j of [-1, 1]) petal(80, 113, 78 * j, 58, 16, lilac, { bend: 14 * j, frill: 5 })
        petal(80, 81, 180, 46, 21, violet, { frill: 6 })
        petal(80, 81, 180, 26, 5, honey)
      } else if (id === 4) {
        ring(80, 85, 6, 47, 12, honey, 3, { shape: 0.75 })
        cup(80, 122, 36, 77, honey, 2, 3)
        ellipse(78, 58, 24, 13, gold)
        ellipse(78, 56, 16, 6, gold, 0.25)
      } else if (id === 6 || id === 10 || id === 13) {
        ring(80, 81, id === 6 ? 24 : 16, 50, id === 10 ? 7 : 10, color, 0, { shape: 0.41, flare: 0.45, bend: 6, shade: -0.19 })
        ring(80, 82, id === 6 ? 18 : 12, 34, id === 10 ? 8 : 11, color, 9, { shape: 0.36, flare: 0.62, bend: -5 })
        pollen(80, 80, 16, 46, id === 13 ? gold : honey)
        for (let j = -2; j <= 2; j++) petal(80, 128, j * 24, 44, 13, color, { bend: 5 * j, flare: 0.4 })
        for (let j of [-1, 1]) petal(80, 128, j * 48, 48, 11, leaf, { bend: 7 * j, rib: 0.16 })
      } else {
        cup(80, 120, id === 3 ? 42 : 51, id === 9 ? 97 : 86, color, id === 3 ? 5 : 3, id === 3 ? 10 : id === 1 ? 5 : 1)
        if (id === 9) filament(80, 98, 112, 40, 2)
      }
      return
    }
    // Open flowers have separate petal structures and reproductive parts.
    switch (id) {
      case 0:
        for (let j of [-1, 1]) petal(80, 87, j * 128, 68, 16, leaf, { rib: 0.13 })
        ring(80, 81, 3, 72, 21, pearl, 57, { shape: 0.79, bend: -6, rib: 0.16, spot: true, shade: -0.12 })
        ring(80, 81, 3, 73, 24, pearl, -3, { shape: 0.72, bend: 4, rib: 0.16, spot: true })
        ring(80, 81, 6, 33, 5, light, -3, { shape: 0.72, rib: 0.2 })
        for (const [x, y] of [
          [53, 58],
          [97, 49],
          [70, 47],
          [107, 68],
          [52, 86],
          [94, 89],
        ])
          filament(80, 81, x, y, 2)
        line(80, 81, 84, 42, leaf, 0.33, 3)
        ellipse(84, 42, 4, 3, leaf)
        break
      case 1:
        for (let j = 0; j < 5; j++)
          ring(80, 80, 9 - j, 68 - j * 10, 28 - j * 4, pink, 17 + j * 29, {
            shape: 0.33,
            flare: 0.6,
            bend: (j % 2 ? 1 : -1) * 7,
            frill: 6,
            split: 4,
            shade: -0.1 + j * 0.019,
          })
        pollen(80, 80, 11)
        ring(80, 80, 5, 19, 7, pink, 17, { frill: 4, bend: -3 })
        break
      case 2:
        for (let j = 0; j < 3; j++) {
          const a = 60 + j * 120
          petal(80, 80, a, 66, 26, violet, { shape: 0.54, flare: 0.96, frill: 7, shade: -0.06 })
          petal(80, 80, a, 44, 10, pearl, { flare: 0.6, frill: 4 })
          petal(80, 80, a, 32, 5, honey, { frill: 2 })
        }
        for (const a of [-27, 27, 0])
          petal(80, 81, a, 69 - abs(a) * 0.66, 19, violet, { bend: sin(a) * 9, shape: 0.42, flare: 0.6, frill: 5, rib: 0.18 })
        for (const a of [-70, 70]) petal(80, 82, a, 36, 9, lilac, { frill: 3, bend: 6 })
        petal(80, 80, 180, 22, 7, gold)
        break
      case 3:
        for (let j = 0; j < 5; j++)
          ring(80, 80, 13 - j, 61 - 10 * j, 16 - j * 2, pink, j * 17, {
            shape: 0.31,
            flare: 0.74,
            bend: j % 2 ? 5 : -4,
            frill: 10 - j,
            rib: 0.14,
            shade: 0.02 * j,
          })
        ring(80, 80, 5, 12, 5, pink, 20, { frill: 3 })
        break
      case 4:
        ring(80, 80, 6, 68, 23, honey, 6, { shape: 0.65, rib: 0.13, bend: 3 })
        ring(80, 82, 12, 33, 11, gold, 0, { flare: 0.55, frill: 3 })
        ellipse(80, 79, 26, 24, gold, 0.18)
        for (let j = 0; j < 30; j++) ellipse(80 + 26 * cos(j * 0.21), 77 + 23 * sin(j * 0.21), 4, 4, honey, 0.75)
        for (let j = 0; j < 6; j++) filament(80, 85, 79 + 11 * cos(j * 1.05), 75 + 11 * sin(j * 1.05))
        break
      case 5:
        for (let j = 0; j < 3; j++)
          ring(80, 80, 6, 67 - 15 * j, 29 - 5 * j, rose, j * 25, { shape: 0.38, flare: 0.62, split: 3, bend: 4, shade: 0.04 * j })
        for (let j = 0; j < 30; j++) filament(80, 85, 79 + 18 * cos(j * 2.4) * sin(j), 77 + 16 * sin(j * 2.4))
        pollen(80, 80, 9, 20, honey)
        break
      case 6:
        for (let j = 0; j < 6; j++)
          ring(80, 80, 28 - j * 3, 66 - j * 9, 6, cherry, j * 26, {
            shape: 0.37,
            flare: 0.47,
            bend: j % 2 ? 6 : -6,
            rib: 0.16,
            shade: j * 0.04,
          })
        pollen(80, 80, 8, 25, honey)
        break
      case 9:
        ring(80, 80, 5, 66, 35, cherry, 16, { shape: 0.4, flare: 0.81, frill: 6, bend: 8, veins: 11 })
        ring(80, 80, 5, 32, 16, cherry, 16, { shade: -0.45, shape: 0.64 })
        line(80, 80, 118, 33, cherry, 0.9, 6)
        for (let j = 0; j < 25; j++) ellipse(110 + 7 * cos(j * 2.4) + (j % 6), 46 + 9 * sin(j * 2.4), 2, 2, honey)
        for (let j = 0; j < 5; j++) filament(113, 46, 117 + j * 3, 30 + j * 2)
        break
      case 10:
        ring(80, 80, 20, 68, 8, violet, 9, { shape: 0.52, flare: 0.32, bend: 4 })
        ring(80, 80, 19, 61, 8, lilac, 0, { shape: 0.51, bend: -3, rib: 0.12 })
        ring(80, 80, 17, 42, 7, lilac, 4, { shade: 0.15 })
        pollen(80, 80, 21, 129)
        break
      case 13:
        for (let j = 0; j < 4; j++)
          ring(80, 80, 16 - j, 66 - j * 12, 12 - j, coral, j * 13, { shape: 0.44, flare: 0.47, split: 6, rib: 0.08 })
        ellipse(80, 80, 22, 22, gold, 0.2)
        for (let j = 0; j < 13; j++) ring(80 + 16 * cos(j * 0.483), 80 + 16 * sin(j * 0.483), 5, 6, 2, honey, j * 9, { shade: 0.16 })
        pollen(80, 80, 9, 21, gold)
    }
  }
  return { g, draw }
}
export function flowerSheet(age) {
  const atlas = sheet(5 * size, 3 * size)
  for (let id = 0; id < 15; id++) {
    const { g, draw } = botany()
    draw(id, age)
    const x = (id % 5) * size,
      y = Math.floor(id / 5) * size
    for (let j = 1; j < size - 1; j++)
      for (let i = 1; i < size - 1; i++)
        if (g.data[j][i] !== '.') {
          for (const [u, v] of [
            [0, -1],
            [0, 1],
            [-1, 0],
            [1, 0],
          ])
            if (g.data[j + v][i + u] === '.') atlas.r('k', x + i + u, y + j + v)
        }
    atlas.put(g, x, y)
  }
  return atlas
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  for (const [i, stage] of ['buds', 'opening', 'flowers'].entries())
    flowerSheet(i).save(new URL('../public/img/v9-' + stage + '.png', import.meta.url))
