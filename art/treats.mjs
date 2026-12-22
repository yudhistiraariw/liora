import { stage, wood as W, cream as C, rose as R, glow as Y, mint as M } from './scene.mjs'
// Three pastries shared between the shop window, the counter and the menu.
export function pastry(g, x, y, n = 0) {
  const { oval, l, r, rect } = g
  if (n === 0) {
    for (let j = 0; j < 4; j++) oval([W[0], W[3], Y[3], Y[4]][j], x, y + (j < 2 ? 0 : -1), 12 - j, 8 - j)
    for (let i = -5; i < 7; i += 5) {
      l(W[4], x + i - 2, y + 1, x + i + 1, y - 4)
      l(C[6], x + i - 1, y + 2, x + i + 2, y - 3)
    }
  } else if (n === 1) {
    oval(W[0], x, y, 10, 8)
    oval(W[4], x, y, 9, 7)
    oval(R[3], x, y - 1, 9, 6)
    oval(R[5], x, y - 2, 9, 5)
    oval(R[2], x, y - 2, 4, 3)
    oval(W[0], x, y - 1, 3, 2)
    for (const [u, v] of [
      [-6, -4],
      [2, -5],
      [6, -2],
      [-5, 0],
      [2, 2],
    ])
      r(C[7], x + u, y + v, 2)
  } else {
    rect(x - 9, y - 5, 19, 13, C[6], W[0], C[7], W[4])
    r(R[4], x - 8, y + 1, 17, 2)
    r(C[7], x - 8, y - 4, 17, 3)
    oval(R[2], x, y - 7, 5, 4)
    oval(R[4], x, y - 8, 4, 3)
    r(C[7], x - 2, y - 9, 2)
    l(M[2], x - 3, y - 12, x, y - 10, x + 3, y - 12)
  }
}
export function catIcon() {
  const g = stage(20, 20, 'day')
  g.cat(10, 18)
  return g.finish()
}
export function treats() {
  const g = stage(128, 32, 'day')
  for (let j = 0; j < 3; j++) pastry(g, 16 + 32 * j, 17, j)
  const { r, rect, l, oval } = g
  for (let j = 0; j < 3; j++) {
    const x = 99 + j * 9,
      y = j === 1 ? 3 : 6
    rect(x, y, 10, 22, C[6], W[0], C[7], C[3])
    r(M[5], x + 1, y + 1, 8, 8)
    r(M[4], x + 1, y + 15, 8, 5)
  }
  l(W[4], 101, 17, 109, 14, 115, 18, 121, 13)
  oval(W[0], 118, 10, 5, 5)
  oval(R[3], 118, 10, 4, 4)
  oval(C[7], 118, 10, 2, 2)
  g.p(R[3], 115, 13, 121, 13, 118, 18)
  return g
}
