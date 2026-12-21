import { palette, tint, wood as W, cream as C, glow as Y, leaf as L, slate as S, rose as R } from './scene.mjs'

const skies = {
  day: palette('63afcd 85cddd bce3de fff1ca fff9db f2dcbf 92b3aa 659a92 498382'),
  rain: palette('526781 6b8399 97a7b5 b2bdbb 8c99a8 57697f 5b7287 4d657a 3d566b'),
  night: palette('1c2046 31335c 4f5285 97789a 575880 36375f 474066 38395d 252c4e'),
  storm: palette('10162c 202842 393954 66566f 454966 212644 30304a 20233c 151e37'),
}
const oceans = {
  day: palette('4084a1 4498aa 4aafba 72cbbf ade8d0 fffbdc'),
  rain: palette('435b78 506c83 55768e 608395 8eacbb d7dde0'),
  night: palette('212c51 233760 2b4672 425989 777ba0 fbcd94'),
  storm: palette('111e39 182442 212f56 303f67 404d6d 7e87a1'),
}
// The miniature seascape and the coast share the same horizon and lighthouse.
export function horizon(g, x, y, w, bottom) {
  const { r, oval, lit, pick, dice, mode, rain, night } = g
  const a = skies[mode].map(lit),
    h = bottom - y
  for (let i = 0; i < 16; i++) {
    const c = (i * 3) / 16,
      n = Math.floor(c)
    r(lit(tint(a[n], a[n + 1], c - n)), x, y + Math.floor((h * i) / 16), w, Math.ceil(h / 16))
  }
  const s = Math.max(1, Math.round(h / 40))
  const sun = x + Math.round(w * 0.38),
    v = y + Math.round(h * 0.35)
  if (!rain) {
    oval(lit(Y[6]), sun, v, 5 * s, 5 * s)
    if (night) oval(lit(a[1]), sun + 2 * s, v - 2 * s, 4 * s, 4 * s)
  }
  for (let i = 0; i < w / 22; i++) {
    const cx = x + dice(w),
      cy = y + Math.floor(h * (0.12 + dice(68) * 0.01))
    const radius = (3 + dice(5)) * s
    for (let j = 0; j < 4; j++) {
      const u = cx + dice(16) * s - 8 * s,
        t = radius - dice(3) * s
      if (Math.abs(cx - sun) < 10 * s && !rain) continue
      const offset = Math.round(Math.sin(j) * s * 2)
      oval(a[5], u, cy + offset, t + 3 * s, Math.ceil(t * 0.65))
      oval(a[4], u - s, cy + offset - s, t + 2 * s, Math.ceil(t * 0.68))
      r(a[5], u - 2 * t, cy + 2 * s, t * 4, 2)
      r(a[4], u - 3 * t, cy + 2 * s - 1, t * 5)
    }
  }
  for (let n = 0; n < 3; n++) {
    for (let i = 0; i < w; i++) {
      const f = i / w
      const d = Math.sin(f * 19 + n * 8) * 0.06 + Math.sin(f * 53 + n * 4) * 0.025 + Math.abs(f - 0.53) * 0.46
      const v = Math.max(0, Math.floor(h * (d + 0.07 - n * 0.06)) + dice(2))
      r(a[6 + n], x + i, bottom - v, 1, v + 1)
    }
  }
}

export function sea(g, x, y, w, h, beacon) {
  const { r, l, oval, lit, pick, dice, mode, rain, night, p } = g
  const a = oceans[mode].map(lit)
  for (let i = 0; i < h; i++) r(a[Math.floor((i / h) * 4)], x, y + i, w)
  for (let i = 0; i < w * h * 0.051; i++) {
    const u = dice(w),
      v = dice(h)
    const reflection = Math.abs(u - w * 0.38) < v * 0.23 + dice(4)
    const c = reflection && !rain ? a[5] : a[Math.min(4, Math.max(0, Math.floor((v / h) * 3) + dice(4) - 1))]
    r(c, x + u, y + v, 1 + dice(6))
  }
  r(a[4], x, y, w)
  if (!beacon) return
  const [bx, by] = beacon
  const s = Math.max(1, Math.round((y - by) / 17))
  const bg = y + 2 * s
  p(S[2], bx - 13 * s, bg, bx - 4 * s, y - 5 * s, bx + 10 * s, y - 5 * s, x + w, y - 1 * s, x + w, bg + 3 * s)
  for (let i = 0; i < (x + w - bx) / s; i++) {
    const u = bx - 8 * s + dice(x + w - bx + 6 * s),
      v = y - 2 * s + dice(5) * s
    oval(pick([L[1], L[3], L[4]]), u, v, 3 * s, 2 * s)
    r(a[4], u, bg + 3 * s + dice(2), 3 * s)
  }
  for (let j = 0; j < 3; j++) {
    const u = bx + (6 + 7 * j) * s,
      v = y - s + dice(3) * s
    r(C[4], u, v - 2 * s, 5 * s, 3 * s)
    p(R[2], u - s, v - 2 * s, u + 2 * s, v - 5 * s, u + 5 * s, v - 2 * s)
    r(night ? lit(Y[5]) : W[1], u + s, v - s, s, s)
  }
  p(S[1], bx - 2 * s, by + 2 * s, bx + 2 * s, by + 2 * s, bx + 4 * s, y, bx - 4 * s, y)
  p(C[6], bx - s, by + 2 * s, bx + s, by + 2 * s, bx + 3 * s, y - s, bx - 3 * s, y - s)
  r(C[2], bx + s, by + 4 * s, s, y - by - 4 * s)
  r(R[3], bx - 2 * s, by + 7 * s, 5 * s, 3 * s)
  r(W[0], bx - 3 * s, by - 2 * s, 6 * s + 1, 5 * s)
  r(lit(Y[5]), bx - 2 * s, by - s, 4 * s + 1, 2 * s)
  r(lit(Y[7]), bx - s, by - s, 2 * s, 2 * s)
  r(W[1], bx - 4 * s, by + 2 * s, 8 * s + 1, s)
  p(R[2], bx - 4 * s, by - 2 * s, bx, by - 6 * s, bx + 4 * s, by - 2 * s)
  l(R[4], bx - 2 * s, by - 3 * s, bx, by - 5 * s, bx + 2 * s, by - 3 * s)
  r(S[0], bx, by - 7 * s, 1, 2 * s)
}
