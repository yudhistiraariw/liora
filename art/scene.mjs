// Scene brushes in the native grid. Repainting at a different time always uses
// the same seed, so branches, floorboards and even individual pebbles stay put.
import { sheet, colors } from './ink.mjs'
export const palette = (str) => str.split(' ').map((hex) => (colors[hex] = hex))
export const wood = palette('352535 583339 733f39 96503c b96c46 d88a52 eba867 ffcd87')
export const cream = palette('634049 966056 b98169 cd9a79 e7b489 f4d29d ffe6b5 fff3d8')
export const slate = palette('262338 343044 474055 5c5368 776a78 93858a b8a59a dcc9ae')
export const leaf = palette('172537 193740 204943 30614b 478056 699c59 98b859 c8d970')
export const mint = palette('20353e 24494c 386263 528071 6f9981 90b598 b8c99e dbe3b3')
export const rose = palette('4c293d 703444 97404d bb5360 d87069 ec9481 f8b599 ffd4ab')
export const lilac = palette('372948 563a61 754b7e a26899 c38cb5 e5b6c7 ffe0d5 fff6df')
export const glow = palette('843b35 bb4d31 e97036 f59c47 ffc458 fadc81 fff1ac fffbd9')
const channels = new Map()
function rgb(k) {
  if (!channels.has(k)) {
    const v = parseInt(colors[k], 16)
    channels.set(k, [v >>> 16, (v >> 8) & 255, v & 255])
  }
  return channels.get(k)
}
export function tint(key, target, k) {
  const a = rgb(key),
    b = rgb(target)
  const ch = (i) => Math.max(0, Math.min(255, Math.round(a[i] + (b[i] - a[i]) * k)))
  const hex = ((1 << 24) | (ch(0) << 16) | (ch(1) << 8) | ch(2)).toString(16).slice(1)
  colors[hex] = hex
  return hex
}

export function stage(width, height, mode, indoor = false) {
  const art = sheet(width, height)
  const { data, r, ellipse: oval, l, p, stamp } = art
  const night = mode === 'night' || mode === 'storm',
    rain = mode === 'rain' || mode === 'storm'
  let seed = 190325
  const dice = (n = 2) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * n)
  }
  const pick = (a) => a[dice(a.length)]
  const d = (key, x, y, w, h) => r(key, Math.round(x), Math.round(y), w, h)
  const rect = (x, y, w, h, fill, edge = 'k', hi, lo) => {
    r(edge, x, y, w, h)
    r(fill, x + 1, y + 1, w - 2, h - 2)
    if (hi) {
      r(hi, x + 1, y + 1, w - 2)
      r(hi, x + 1, y + 1, 1, h - 2)
    }
    if (lo) {
      r(lo, x + 1, y + h - 2, w - 2)
      r(lo, x + w - 2, y + 2, 1, h - 3)
    }
  }
  const shadow = (x, y, w, h, opacity = 0.28) => {
    for (let v = -h; v <= h; v++) {
      const dx = Math.round(w * Math.sqrt(1 - (v / h) ** 2))
      const row = data[y + v]
      if (!row) continue
      for (let xx = Math.max(0, x - dx); xx <= Math.min(width - 1, x + dx); xx++) {
        if (row[xx] !== '.') row[xx] = tint(row[xx], 'k', opacity)
      }
    }
  }
  const light = new Float32Array(width * height)
  const shine = (x, y, rx, ry, power = 1) => {
    for (let j = Math.max(0, Math.floor(y - ry)); j < Math.min(height, y + ry); j++) {
      for (let i = Math.max(0, Math.floor(x - rx)); i < Math.min(width, x + rx); i++) {
        const val = 1 - ((j - y) / ry) ** 2 - ((i - x) / rx) ** 2
        if (val > 0) light[j * width + i] += val * val * power
      }
    }
  }
  const protect = new Set()
  const lit = (key) => {
    protect.add(key)
    return key
  }
  function finish() {
    const memo = new Map()
    const [navy, wet, purple] = palette('101430 425573 292343')
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const raw = data[y][x]
        if (raw === '.' || protect.has(raw)) continue
        const level = Math.min(24, Math.round(light[y * width + x] * 17))
        const id = raw + '/' + level
        if (!memo.has(id)) {
          const strength = level / 17
          const ambient = night ? (indoor ? 0.57 : 0.65) + (rain ? 0.06 : 0) : rain ? (indoor ? 0.16 : 0.26) : 0
          let result = tint(raw, night ? (indoor ? purple : navy) : wet, ambient * Math.max(0.07, 1 - strength))
          if (strength) result = tint(result, night || rain ? glow[3] : cream[7], strength * (night ? 0.24 : rain ? 0.16 : 0.25))
          memo.set(id, result)
        }
        data[y][x] = memo.get(id)
      }
    return art
  }
  function plank(x, y, w, h, a = wood, base = 4) {
    const c = a[base]
    r(a[1], x, y, w, h)
    r(c, x, y + 1, w, h - 2)
    r(a[base + 1], x, y + 1, w)
    r(a[base - 1], x, y + h - 2, w)
    for (let i = 0; i < w / 8; i++)
      r(a[base + pick([-1, 1])], x + dice(Math.max(1, w - 6)), y + 2 + dice(Math.max(1, h - 4)), 1 + dice(Math.min(w, 6)))
    if (w > 10) {
      r(a[2], x + 2, y + 2)
      r(a[2], x + w - 3, y + 2)
    }
  }
  function beam(x, y, w, h, a = wood, base = 3) {
    rect(x, y, w, h, a[base], a[0], a[base + 2], a[1])
    for (let i = 0; i < h / 8; i++) r(a[base + 1], x + 2 + dice(Math.max(1, w - 4)), y + 2 + dice(Math.max(1, h - 8)), 1, 2 + dice(4))
  }
  function flower(x, y, a, size = 1) {
    if (size === 0) {
      r(a[3], x - 1, y, 3)
      r(a[6], x, y - 1, 1, 2)
      return
    }
    if (size === 1) {
      r(a[2], x - 1, y, 3, 2)
      r(a[3], x, y - 1, 1, 4)
      r(a[6], x - 1, y, 3)
      r(a[7], x, y - 1, 1, 3)
      r(glow[3], x, y)
    } else {
      oval(a[2], x, y + 1, size, size)
      for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        oval(a[dy < 0 ? 6 : 4], x + dx, y + dy, size - 1, size - 1)
      r(a[7], x - size + 1, y - 1, 2)
      r(a[6], x + 1, y + 1, 2)
      r(glow[2], x - 1, y - 1, 3, 3)
      r(glow[5], x - 1, y - 1, 2, 2)
    }
  }
  // Foliage clusters grow from a shadow bank into a broken sunlit top.
  function tuft(x, y, w, h, a = leaf, tone = 0) {
    const col = (i) => a[Math.min(7, Math.max(0, i + tone))]
    oval(col(0), x, y, w, h)
    oval(col(2), x - 1, y - 1, w - 1, h - 1)
    oval(col(3), x - 1, y - Math.round(h * 0.26), w - 2, Math.max(1, Math.round(h * 0.64)))
    for (let i = 0; i < w * h * 0.42 + 12; i++) {
      const dx = dice(w * 2) - w,
        dy = dice(h * 2) - h
      if ((dx / w) ** 2 + (dy / h) ** 2 > 1) continue
      const u = x + dx,
        v = y + dy
      const s = Math.max(1, Math.min(6, Math.round(3.4 - ((0.5 * dx) / w + dy / h) * 2) + dice(2)))
      r(col(s - 2), u - 1, v, 3, 2)
      r(col(s), u, v - 1, 2)
      r(col(s - 1), u - 1, v, 2)
      if (dice(4) === 0) r(col(s + 1), u, v - 2)
    }
  }
  function bush(x, y, w, h, a = rose) {
    shadow(x + 2, y, w + 2, 3)
    tuft(x, y - h, w, h)
    if (a) for (let i = 0; i < w / 2; i++) flower(x + dice(w * 2 - 3) - w + 2, y - h * 2 + dice(h + 1), a, dice(4) === 0 ? 2 : 1)
  }
  function pot(x, y, s = 1, a = wood) {
    const w = 5 * s,
      h = 7 * s
    shadow(x + 1, y, w + 1, 2 * s)
    p('k', x - w, y - h, x + w, y - h, x + w - s - 1, y, x - w + s + 1, y)
    p(a[3], x - w + 1, y - h + 2, x + w - 1, y - h + 2, x + w - s - 2, y - 1, x - w + s + 2, y - 1)
    r(a[5], x - w + s + 2, y - h + 3, 2 * s, h - 5)
    r(a[2], x + w - s - 2, y - h + 3, s, h - 4)
    rect(x - w - 1, y - h - 1, 2 * w + 3, s + 3, a[4], 'k', a[6], a[2])
    r(a[0], x - w + 1, y - h - 1, w * 2 - 1)
  }
  function plant(x, y, petals = null, s = 1, clay = wood) {
    pot(x, y, s, clay)
    const base = y - 7 * s - 1
    for (let i = 0; i < 8; i++) {
      const dx = dice(13) - 6,
        dy = dice(7) + 3
      const u = x + dx * s,
        v = base - dy * s
      l(leaf[1], x, base, u, v)
      const j = i % 3
      p(leaf[1], u - 3 * s, v - s, u, v - 3 * s, u + 2 * s, v, u, v + 4 * s)
      p(leaf[3 + j], u - 2 * s, v - s, u, v - 2 * s, u + s, v, u, v + 2 * s)
      r(leaf[5 + j], u - s, v - s, s, s)
    }
    if (petals) for (let i = 0; i < 5; i++) flower(x + (dice(13) - 6) * s, base - (6 + dice(6)) * s, petals, s === 2 ? 3 : dice(2) + 1)
  }
  function drape(x, y, h, a = null) {
    let u = x
    for (let i = 0; i < h; i++) {
      u += dice(3) - 1
      r(leaf[1], u, y + i, 1, 2)
      if (i % 3 === 0) {
        const sign = i % 2 ? 1 : -1
        const v = y + i
        p(leaf[1], u, v, u + 4 * sign, v - 1, u + 3 * sign, v + 4, u + sign, v + 2)
        l(leaf[pick([4, 5, 6])], u + sign, v, u + 3 * sign, v + 1, u + 3 * sign, v + 2)
        if (a && dice(3) === 0) flower(u - 2 * sign, v, a, 1)
      }
    }
  }
  function cat(x, y, sleep = false) {
    shadow(x, y, 10, 3)
    const rows = sleep
      ? [
          '..b.....b..........',
          '..bo...ob..bbbbb...',
          '..bybbbybbbyuuuybb.',
          '.byuyoyuuyyyooyyyob',
          '.bouuuuuuuuuuyoyyob',
          '.bsbbssbbsuuuuuyobb',
          '.bssswcswwwwwwyyubb',
          '..bbwiwwwbbbyuuobb.',
          '....bbbbbboooobb...',
        ]
      : [
          '...b.......b......',
          '...byb...byb......',
          '...bapyyypab......',
          '..byuyoyoyuub.....',
          '..bouuuuuuyob.....',
          '..bsksswskwsb...bb',
          '..bskwwwskwsb..byb',
          '..bwwwcwwwwwb.byub',
          '...bswwwwwsb..byb.',
          '...bbywwwyybb.buyb',
          '...byywwwwuybbbyyb',
          '...bowwwwwuyubyyob',
          '...bywwwwwyouboob.',
          '...bswwwwsyyubbb..',
          '...bwiwbwibwwb....',
          '....bbb.bbbbb.....',
        ]
    stamp(x - 9, y - rows.length, rows)
  }
  function lamp(x, y, scale = 1) {
    const s = scale
    rect(x - 4 * s, y - 6 * s, 8 * s + 1, 8 * s, wood[0], 'k', wood[4], wood[1])
    rect(x - 3 * s, y - 5 * s, 6 * s + 1, 6 * s, lit(glow[5]), wood[0], lit(glow[4]), lit(glow[3]))
    r(lit(glow[7]), x - s, y - 4 * s, 2 * s, 4 * s)
    p('k', x - 5 * s, y - 6 * s, x, y - 10 * s, x + 5 * s, y - 6 * s)
    l(wood[4], x - 3 * s, y - 7 * s, x, y - 9 * s, x + 3 * s, y - 7 * s)
    r('k', x - 1, y - 11 * s, 3, 2)
    shine(x, y - 2 * s, 23 * s, 25 * s, night ? 1.15 : rain ? 0.66 : 0.26)
  }
  return {
    ...art,
    d,
    rect,
    oval,
    dice,
    pick,
    width,
    height,
    mode,
    night,
    rain,
    shadow,
    shine,
    lit,
    finish,
    plank,
    beam,
    flower,
    tuft,
    bush,
    pot,
    plant,
    drape,
    cat,
    lamp,
  }
}
