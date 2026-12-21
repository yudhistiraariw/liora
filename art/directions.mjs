import { stage, wood as W, cream as C, slate as S, mint as M, rose as R, glow as Y } from './scene.mjs'
export function directions() {
  const g = stage(96, 32, 'day')
  const { r, rect, l, p, oval, flower } = g
  // Town hall, courier house and open register, at the same scale as the world markers.
  for (const i of [0, 1]) {
    const a = i ? M : S,
      x = 16 + i * 32
    rect(x - 12, 14, 25, 15, C[5], W[0], C[7], W[3])
    p(W[0], x - 15, 17, x - 12, 8, x + 12, 8, x + 15, 17)
    p(a[3], x - 13, 16, x - 11, 9, x + 11, 9, x + 13, 16)
    for (let j = 0; j < 3; j++) r(a[4], x - 11, 10 + j * 2, 23)
    for (const d of [-1, 1]) {
      rect(x + 8 * d - 2, 19, 5, 6, Y[4], W[1], Y[6])
      flower(x + d * 12, 26, i ? C : R, 2)
    }
    rect(x - 5, 9, 11, 18, W[4], W[0], W[5], W[1])
    p(W[0], x - 7, 10, x, 2, x + 7, 10)
    p(a[4], x - 5, 9, x, 4, x + 5, 9)
    rect(x - 3, 18, 7, 10, i ? Y[3] : R[3], W[1], C[5], W[2])
    r(Y[6], x + 1, 22, 1, 2)
    rect(x - 6, 27, 13, 4, S[4], W[0], C[5])
    if (i) {
      rect(x - 4, 10, 9, 7, C[7], W[0])
      l(W[3], x - 3, 11, x, 14, x + 3, 11)
      r(R[3], x, 13, 2, 2)
    } else {
      oval(W[0], x, 12, 5, 5)
      oval(C[7], x, 12, 4, 4)
      l(W[1], x, 9, x, 12, x + 2, 13)
      r(W[0], x, 0, 1, 4)
      r(R[3], x + 1, 0, 6, 3)
    }
  }
  rect(66, 10, 29, 18, W[3], W[0], W[5], W[1])
  for (const x of [68, 80]) {
    rect(x, 6, 13, 19, C[6], W[0], C[7], C[4])
    for (let i = 0; i < 4; i++) r(C[3], x + 3, 10 + i * 3, 7)
  }
  r(R[3], 82, 19, 3, 10)
  flower(76, 14, R, 2)
  return g
}
