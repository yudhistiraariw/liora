// Liora's launcher. Use the same white lily as the florist.
import { flowerSheet } from './blossoms.mjs'
import { sheet } from './ink.mjs'
const icon = sheet(224, 224)
const lily = flowerSheet(2)
  .data.slice(0, 160)
  .map((r) => r.slice(0, 160))
icon.ellipse('k', 112, 112, 111, 111)
icon.ellipse('O', 112, 112, 106, 106)
icon.ellipse('Y', 112, 110, 104, 103)
icon.ellipse('g', 112, 111, 99, 99)
icon.ellipse('t', 112, 106, 96, 92)
for (const [x, y] of [
  [37, 91],
  [145, 42],
  [86, 41],
  [182, 123],
  [51, 167],
  [157, 183],
]) {
  icon.ellipse('Y', x, y, 2, 7)
  icon.ellipse('w', x, y, 5, 2)
}
for (const flip of [false, true])
  icon.at(
    flip ? 224 : 0,
    0,
    () => {
      icon.p('g', 102, 181, 75, 184, 45, 161, 35, 127, 81, 139)
      icon.p('A', 101, 178, 76, 177, 49, 159, 39, 132, 69, 142)
      icon.p('G', 101, 178, 70, 146, 42, 133)
      icon.l('L', 48, 142, 81, 170)
    },
    flip,
  )
icon.put({ data: lily }, 32, 28)
icon.save(new URL('../android/res/drawable/liora.png', import.meta.url))
