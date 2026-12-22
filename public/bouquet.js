// Adapted from the language of roses. The original array retains removed stems,
// so keeping or releasing a wilted flower never changes the sender's message.
export const messages = [
  ['Cinta pada pandangan pertama', 'Di antara banyak wajah, mataku berhenti padamu.'],
  ['Saling mencintai', 'Dua hati di dua kota, sama-sama memilih untuk tinggal.'],
  ['Aku cinta kamu', 'Satu tangkai untuk setiap kata yang ingin kuucapkan.'],
  ['Percaya satu sama lain', 'Meski tak selalu tahu kabarmu, aku percaya pada kita.'],
  ['Aku mengagumimu', 'Aku melihat usahamu, bahkan pada hari yang terasa biasa bagimu.'],
  ['Aku ingin menjadi milikmu', 'Di mana pun aku berada, hatiku ingin pulang kepadamu.'],
  ['Terpikat padamu', 'Namamu masih membuatku tersenyum di depan layar.'],
  ['Aku mendukungmu', 'Saat langkahmu terasa berat, ada aku di sisimu.'],
  ['Bersama selamanya', 'Kuharap suatu hari, jarak tinggal cerita yang kita kenang.'],
  [
    'Sempurna di mataku',
    'Di hari ketika kamu meragukan dirimu, kuharap kamu bisa melihat dirimu lewat mataku.',
  ],
  ['Hanya kamu', 'Kalau boleh memilih lagi, aku tetap memilihmu.'],
  ['Sepenuh hati', 'Kutitipkan seluruh hatiku dalam selusin bunga ini.'],
]
export const maxStems = messages.length
export function byCount({ stems, sentCount, kind }) {
  const count = sentCount ?? stems.length
  if (kind || !Number.isInteger(count) || count < 1 || count > maxStems) return null
  const [meaning, line] = messages[count - 1]
  return { count, meaning, line }
}
// Positions are percentages of the canvas. Leave room for the wrapper at the base.
const small = [
  [50, 26],
  [30, 37],
  [70, 37],
  [50, 48],
  [25, 17],
  [75, 17],
]
const medium = [
  [50, 31],
  [29, 35],
  [71, 35],
  [27, 18],
  [73, 18],
  [50, 15],
]
const large = [
  [42, 15],
  [58, 15],
  [25, 20],
  [75, 20],
  [17, 36],
  [33, 34],
  [50, 31],
  [67, 34],
  [83, 36],
]
const front = [
  [32, 49],
  [50, 48],
  [68, 49],
]
const pair = [
  [40, 48],
  [60, 48],
]
const candidates = [...small, ...medium, ...large, ...front, ...pair]
export function layout(stems) {
  const n = stems.length
  const pattern =
    n <= 6
      ? small
      : [
          ...(n <= 9 ? medium : large),
          ...([7, 10].includes(n) ? [front[1]] : [8, 11].includes(n) ? pair : front),
        ]
  stems.forEach((s, i) => {
    ;[s.x, s.y] = pattern[i]
  })
}
export function appendStem(stems, f, custom = false) {
  if (stems.length >= maxStems) return false
  const stem = { f, bloom: 0 }
  if (custom) {
    const gap = ([x, y]) => Math.min(...stems.map((s) => Math.hypot(x - s.x, y - s.y)))
    const [x, y] = candidates.reduce((best, p) => (gap(p) > gap(best) ? p : best))
    Object.assign(stem, { x, y })
  }
  stems.push(stem)
  if (!custom) layout(stems)
  return true
}
