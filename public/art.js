import { stage, active } from './game.js'
import { flowers } from './flowers.js'

export const images = {}
for (const name of ['flowers', 'icons', 'night', 'room', 'bike', 'street']) {
  const img = new Image()
  img.src = 'img/' + name + '.png'
  images[name] = img
}

export const sprite = (n, size, flower = false) =>
  '<span aria-hidden="true" class="' +
  (flower ? 'flower' : 'sprite') +
  '" style="--row:' +
  Math.floor(n / 3) +
  ';--col:' +
  (n % 3) +
  ';--size:' +
  size +
  'px"></span>'
export const blossom = (n, size) => sprite(n, size, true)
export const money = (n) => '<span class="coin">' + sprite(6, 25) + n + '</span>'
const pixels = {
  clock: [
    '.....aaaa.....',
    '...aabbbbaa...',
    '..abccccccba..',
    '.abccccccccba.',
    '.abcccaccccba.',
    'abccccacccccba',
    'abccccacccccba',
    'abccccaaccccba',
    'abccccccacccba',
    '.abccccccccba.',
    '.abccccccccba.',
    '..abccccccba..',
    '...aabbbbaa...',
    '.....aaaa.....',
  ],
  sound: [
    '...............',
    '.......a....a..',
    '......aa.....a.',
    '.....aba..a..a.',
    '....abba...a..a',
    '.aaaccba...a..a',
    '.accbcba....a.a',
    '.abbbcba....a.a',
    '.abbbbba....a.a',
    '.aaabbba...a..a',
    '....abba...a..a',
    '.....aba..a..a.',
    '......aa.....a.',
    '.......a....a..',
    '...............',
  ],
  mute: [
    '...............',
    '.......a.......',
    '......aa.......',
    '.....aba.......',
    '....abba.a...a.',
    '.aaaccba..a.a..',
    '.accbcba...a...',
    '.abbbcba..a.a..',
    '.abbbbba.a...a.',
    '.aaabbba.......',
    '....abba.......',
    '.....aba.......',
    '......aa.......',
    '.......a.......',
    '...............',
  ],
  gear: [
    '......aaaa......',
    '.....abbbba.....',
    '..aa.abbbba.aa..',
    '.abbaccccccabba.',
    '.acccccccccccca.',
    '..acccaaaaccca..',
    '.abcaa....aacba.',
    'aabca......acbaa',
    'abcca......accba',
    'abcca......accba',
    '.aacaa....aacaa.',
    '..abccaaaaccba..',
    '.abbbccccccbbba.',
    '.abaabbccbbaaba.',
    '..a..abbbba..a..',
    '.....aaaaaa.....',
  ],
}
export function icon(name, size = 28) {
  const pattern = pixels[name]
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = pattern.length
  const ctx = canvas.getContext('2d')
  pattern.forEach((row, y) =>
    [...row].forEach((k, x) => {
      if (k === '.') return
      ctx.fillStyle = { a: '#552c29', b: '#d5843f', c: name === 'clock' ? '#fffbe1' : '#ffcc71' }[k]
      ctx.fillRect(x, y, 1, 1)
    }),
  )
  return '<img alt="" class="icon" style="--size:' + size + 'px" src="' + canvas.toDataURL() + '">'
}

const dark = '#67372c'
function shape(ctx, points, fill, stroke = dark, width = 3) {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
}
function oval(ctx, x, y, w, h, color, border) {
  ctx.beginPath()
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  if (border) {
    ctx.strokeStyle = border
    ctx.lineWidth = 3
    ctx.stroke()
  }
}

function leaf(ctx, x, y, direction, wilt) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(direction, wilt ? -0.7 : 1)
  const edge = [
    [0, 0],
    [7, -18],
    [17, -25],
    [35, -30],
    [47, -30],
    [42, -15],
    [29, -4],
    [16, 0],
  ]
  shape(ctx, edge, wilt ? '#b49242' : '#8bb442', '#364729')
  shape(
    ctx,
    [
      [1, -1],
      [40, -25],
      [32, -11],
      [24, -5],
      [15, -2],
    ],
    wilt ? '#846037' : '#507a38',
    null,
  )
  ctx.restore()
}
export function headPoint(gift, s) {
  const droop = ['Layu', 'Terkulai'].includes(stage(gift, s))
  return { x: s.x * 3.6, y: s.y * 3.6 + (droop ? 16 : 0), droop }
}

function drawHead(ctx, gift, s, selected) {
  const { x, y, droop } = headPoint(gift, s)
  const scales = [1, 1.16, 0.94, 1.25, 0.95, 1, 1.24, 1, 1.02]
  const opening = gift.kind ? Math.min(1, 0.44 + s.bloom / 52) : 1
  const many = gift.stems.filter(active).length
  const radius = (many === 1 ? 57 : many < 5 ? 45 : 39) * scales[s.f]
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((x - 180) * 0.002 + (droop ? 0.55 : 0))
  if (selected) {
    for (const r of [radius + 10, radius + 4]) oval(ctx, 0, 0, r, r, '#fffbd777', '#fff8c1')
  }
  const old = s.wear / (flowers[s.f].days * 24 * (gift.kind === 2 ? 1.65 : 1))
  if (s.wilt) ctx.filter = 'sepia(.85) saturate(.6) brightness(.72)'
  else if (old > 0.7) ctx.filter = 'sepia(.34) saturate(.8)'
  const img = images.flowers
  const cut = img.width / 3
  const w = radius * opening * (s.wilt ? 0.72 : 1)
  const h = radius * (opening * 0.56 + 0.44) * (s.wilt ? 0.86 : 1)
  if (cut)
    ctx.drawImage(
      img,
      Math.floor((s.f % 3) * cut),
      Math.floor(s.f / 3) * cut,
      cut,
      cut,
      -w,
      -h,
      w * 2,
      h * 2,
    )
  if (opening < 0.8) {
    shape(
      ctx,
      [
        [-w, h * 0.1],
        [0, h * 0.75],
        [w, h * 0.1],
        [w * 0.6, h * 0.86],
        [0, h * 1.06],
        [-w * 0.65, h * 0.89],
      ],
      '#709b40',
      '#385039',
    )
  }
  ctx.restore()
}
function vessel(ctx, gift) {
  if (gift.kind === 2) {
    shape(
      ctx,
      [
        [110, 235],
        [250, 235],
        [235, 333],
        [125, 333],
      ],
      '#bc6241',
    )
    shape(
      ctx,
      [
        [119, 249],
        [218, 249],
        [206, 323],
        [131, 323],
      ],
      '#e88b56',
      null,
    )
    shape(
      ctx,
      [
        [103, 230],
        [257, 230],
        [257, 255],
        [103, 255],
      ],
      '#f2a368',
    )
    oval(ctx, 180, 230, 77, 12, '#ee995e', dark)
    oval(ctx, 180, 230, 67, 8, gift.water < 25 ? '#bf8957' : gift.water > 85 ? '#392632' : '#71442d')
    ctx.fillStyle = '#ffce8a'
    ctx.fillRect(114, 239, 18, 7)
    ctx.fillRect(136, 264, 10, 38)
    return
  }
  const outline = [
    [132, 215],
    [228, 215],
    [226, 234],
    [242, 255],
    [238, 319],
    [228, 332],
    [132, 332],
    [122, 319],
    [118, 255],
    [134, 234],
  ]
  shape(ctx, outline, '#c6f9ff69', '#405266', 4)
  ctx.save()
  ctx.clip()
  const level = 328 - gift.water * 0.94
  const cloudy = gift.stale > 55
  ctx.fillStyle = cloudy ? '#aca066ae' : '#4bc6db99'
  ctx.fillRect(110, level, 141, 130)
  oval(ctx, 180, level, 62, 6, cloudy ? '#ccbc8c' : '#a4f3f7a6')
  ctx.fillStyle = '#ffffffa1'
  ctx.fillRect(128, 260, 7, 30)
  ctx.fillRect(130, 294, 6, 11)
  ctx.fillRect(222, 258, 9, 49)
  ctx.fillRect(146, 320, 67, 5)
  ctx.restore()
  shape(
    ctx,
    [
      [129, 209],
      [231, 209],
      [231, 221],
      [129, 221],
    ],
    '#c6f5ffaf',
    '#415062',
  )
}

function wrapping(ctx) {
  shape(
    ctx,
    [
      [62, 152],
      [169, 223],
      [295, 144],
      [199, 334],
      [155, 334],
    ],
    '#e1a265',
  )
  shape(
    ctx,
    [
      [73, 172],
      [220, 246],
      [195, 329],
      [165, 329],
    ],
    '#fff0c7',
  )
  shape(
    ctx,
    [
      [287, 156],
      [148, 239],
      [166, 331],
      [196, 331],
    ],
    '#ffcc89',
  )
  shape(
    ctx,
    [
      [170, 274],
      [135, 306],
      [148, 305],
      [153, 318],
      [186, 272],
      [207, 314],
      [215, 303],
      [232, 306],
      [195, 268],
    ],
    '#d63b51',
  )
  for (const side of [1, -1]) {
    ctx.save()
    ctx.translate(180, 263)
    ctx.scale(side, 1)
    shape(
      ctx,
      [
        [0, 0],
        [38, -26],
        [56, -22],
        [54, 12],
        [41, 17],
        [0, 9],
      ],
      '#fc6571',
    )
    shape(
      ctx,
      [
        [5, 4],
        [39, -6],
        [44, 9],
        [25, 8],
      ],
      '#ce3853',
      null,
    )
    ctx.restore()
  }
  oval(ctx, 180, 266, 13, 13, '#fa8582', dark)
}

export function paint(canvas, gift, { wrap = false, selected = -1 } = {}) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  ctx.setTransform(canvas.width / 360, 0, 0, canvas.height / 360, 0, 0)
  ctx.clearRect(0, 0, 360, 360)
  oval(ctx, 180, 331, 92, 13, '#642f2455')
  if (wrap)
    shape(
      ctx,
      [
        [37, 125],
        [92, 64],
        [134, 85],
        [184, 45],
        [249, 80],
        [279, 70],
        [320, 142],
        [185, 305],
      ],
      '#ffdc99',
    )
  const pot = gift.kind === 2
  if (pot) vessel(ctx, gift)
  gift.stems.forEach((s, i) => {
    if (!active(s)) return
    const { x, y } = headPoint(gift, s)
    const end = pot ? 229 : 313
    const base = 180 + (180 - x) * 0.27
    const middle = 180 + (x - 180) * 0.12
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(middle, 210)
    ctx.lineTo(pot ? middle : base, end)
    ctx.strokeStyle = '#33482d'
    ctx.lineWidth = 7
    ctx.stroke()
    ctx.strokeStyle = s.wilt ? '#b78b51' : '#88ad45'
    ctx.lineWidth = 3
    ctx.stroke()
    leaf(ctx, (x + middle) / 2, (y + 210) / 2, x > 180 ? 1 : -1, s.wilt)
    leaf(ctx, middle, 203 - i * 5, x > 180 ? -1 : 1, s.wilt)
  })
  if (wrap) wrapping(ctx)
  else if (!pot) vessel(ctx, gift)
  const order = gift.stems.map((s, i) => i).sort((a, b) => gift.stems[a].y - gift.stems[b].y)
  for (const i of order) {
    const s = gift.stems[i]
    if (active(s) && i !== selected) drawHead(ctx, gift, s, false)
  }
  if (gift.stems[selected] && active(gift.stems[selected]))
    drawHead(ctx, gift, gift.stems[selected], true)
}
export async function photo(gift, night, wrap) {
  const background = night ? images.night : images.room
  await Promise.all([background.decode(), images.flowers.decode()])
  const canvas = document.createElement('canvas')
  const plant = document.createElement('canvas')
  plant.width = plant.height = canvas.width = canvas.height = 768
  const ctx = canvas.getContext('2d')
  ctx.drawImage(background, 341, 130, 854, 854, 0, 0, 768, 768)
  paint(plant, gift, { wrap })
  ctx.drawImage(plant, 42, -5, 684, 684)
  return canvas.toDataURL('image/jpeg', 0.9)
}
