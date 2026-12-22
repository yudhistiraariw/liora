import { stage, active, growthArt } from './game.js'
import { flowers, flowerCell } from './flowers.js'
import { climate } from './climate.js'
import { windowWeather } from './weather.js'

export const images = {}
const plantSheets = ['flowers', 'buds', 'opening', 'v9-flowers', 'v9-buds', 'v9-opening', 'goods']

export function loadPicture(name) {
  if (!images[name]) {
    const img = new Image()
    img.src = 'img/' + name + '.png'
    images[name] = img
  }
  return images[name]
}

export const sprite = (n, size) =>
  '<span aria-hidden="true" class="sprite" style="--row:' +
  Math.floor(n / 3) +
  ';--col:' +
  (n % 3) +
  ';--size:' +
  size +
  'px"></span>'
export function blossom(n, size, atlas) {
  const { name, row, col } = flowerCell(n, atlas)
  return `<span aria-hidden="true" class="flower ${name}" style="--row:${row};--col:${col};--size:${size}px"></span>`
}
let plantLoad
let plantsDecoded = false
const pendingPlants = new Map()
export function loadPlants() {
  plantLoad ??= Promise.all(plantSheets.map((name) => loadPicture(name).decode()))
    .then(() => {
      plantsDecoded = true
      for (const [canvas, draw] of pendingPlants) draw()
      pendingPlants.clear()
    })
    .catch((error) => {
      plantLoad = null
      pendingPlants.clear()
      throw error
    })
  return plantLoad
}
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
const iconSources = new Map()
function iconSource(name) {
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
  return canvas.toDataURL()
}
export function icon(name, size = 28) {
  if (!iconSources.has(name)) iconSources.set(name, iconSource(name))
  return (
    '<img alt="" class="icon" style="--size:' + size + 'px" src="' + iconSources.get(name) + '">'
  )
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

export function headPoint(gift, s) {
  const droop = ['Layu', 'Terkulai'].includes(stage(gift, s))
  const baseY = gift.kind ? 69 : s.y * 3.6
  return { x: s.x * 3.6, y: baseY + (droop ? 16 : 0), droop }
}

function drawHead(ctx, gift, s, selected) {
  const { x, y, droop } = headPoint(gift, s)
  const scales = [
    1, 1.16, 0.94, 1.25, 0.95, 1, 1.24, 1, 1.02, 1.05, 1.02, 1.06, 1.04, 1.1, 1.1, 1.06, 1.1, 1.05,
    1.03, 1.05, 1.14, 1.11, 1.04, 1.2,
  ]
  const many = gift.stems.filter(active).length
  const radius = Math.min(
    (many === 1 ? 63 : many < 5 ? 48 : many < 8 ? 40 : 33) * scales[s.f],
    x - 1,
    359 - x,
    y - 1,
  )
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((x - 180) * 0.002 + (droop ? 0.55 : 0))
  if (selected) {
    for (const r of [radius + 10, radius + 4]) oval(ctx, 0, 0, r, r, '#fffbd777', '#fff8c1')
  }
  const old = s.wear / (flowers[s.f].days * 24 * (gift.kind === 2 ? 1.65 : 1))
  if (s.wilt) ctx.filter = 'sepia(.85) saturate(.6) brightness(.72)'
  else if (old > 0.7) ctx.filter = 'sepia(.34) saturate(.8)'
  const frame = flowerCell(s.f, growthArt(gift, s))
  const img = images[frame.name]
  const cell = img.naturalWidth / frame.columns
  const r = radius * (s.wilt ? 0.8 : 1)
  if (cell) ctx.drawImage(img, frame.col * cell, frame.row * cell, cell, cell, -r, -r, 2 * r, 2 * r)
  ctx.restore()
}

function asset(ctx, source, dest) {
  const img = loadPicture('goods')
  if (img.naturalWidth) ctx.drawImage(img, ...source, ...dest)
}
function terracotta(ctx, gift) {
  asset(ctx, [667, 43, 518, 550], [94, 163, 172, 183])
  ctx.save()
  // The soil is inset within the rolled rim, above the painted daisy band.
  ctx.beginPath()
  ctx.ellipse(180, 196, 64, 11, 0, 0, 2 * Math.PI)
  ctx.clip()
  ctx.fillStyle = gift.water < 25 ? '#e9b57988' : gift.water > 90 ? '#6bacc099' : '#32151e5e'
  ctx.fillRect(105, 181, 148, 30)
  if (gift.water > 90) {
    ctx.fillStyle = '#e7f5fb'
    ctx.fillRect(139, 192, 18, 2)
    ctx.fillRect(208, 199, 15, 2)
  }
  ctx.restore()
}
export function glass(ctx, gift, depth = 1) {
  asset(ctx, [100, 7, 459, 596], [97, 149, 163, 201])
  ctx.save()
  // Match the cut-glass bulb. Keep the rim, ribbon and base clear of the water.
  const bulb = new Path2D(
    'M151 204 Q151 216 125 232 C91 263 111 305 143 318 Q182 331 216 318 C249 301 257 257 226 232 Q205 216 205 204Z',
  )
  ctx.clip(bulb)
  const y = 326 - gift.water * 1.12
  const cloudy = gift.stale > 55
  const water = ctx.createLinearGradient(112, 0, 238, 0)
  water.addColorStop(0, cloudy ? '#84705499' : '#1e8eaf95')
  water.addColorStop(0.43, cloudy ? '#a9895488' : '#42c5db69')
  water.addColorStop(1, cloudy ? '#837137ab' : '#006ba482')
  ctx.fillStyle = water
  ctx.fillRect(97, y, 175, 126)
  if (gift.water > 0) oval(ctx, 178, y, 84, 6, cloudy ? '#dac585af' : '#abf8ffa8')
  // Stems are visible through the water with a small optical shift.
  ctx.lineWidth = 3
  ctx.globalAlpha = 0.36
  ctx.strokeStyle = cloudy ? '#73672c' : '#306445'
  if (depth > 0)
    gift.stems.filter(active).forEach((s) => {
      ctx.beginPath()
      ctx.moveTo(179, 205)
      const shift = (50 - s.x) * 0.83
      const tip = 205 + 109 * depth
      if (tip > y) ctx.lineTo(179 + (shift * (y - 205)) / 110, y)
      ctx.lineTo(176 + shift * depth, tip)
      ctx.stroke()
    })
  ctx.restore()
  ctx.save()
  ctx.clip(
    new Path2D(
      'M137 188 L208 178 L202 200 L228 205 L245 249 L235 247 L227 256 L210 222 L204 267 L192 256 L168 271 L172 233 L182 218 L145 216 Z',
    ),
  )
  asset(ctx, [100, 7, 459, 596], [97, 149, 163, 201])
  ctx.restore()
}
// The glass rim sits in front of the stems. The stems enter inside the ellipse.
function atRim(ctx, gift) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(140, 147, 80, 21)
  ctx.clip()
  for (const s of gift.stems.filter(active)) stemLine(ctx, gift, s, 168)
  ctx.restore()
}
function tulipLeaves(ctx, base) {
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(180, base)
    ctx.scale(side, side === 1 ? 1 : 0.76)
    const blade = new Path2D('M0 0 Q2 -68 55 -109 Q40 -70 38 -46 Q31 -6 0 0')
    ctx.fillStyle = '#628d3d'
    ctx.strokeStyle = '#284123'
    ctx.lineWidth = 2
    ctx.stroke(blade)
    ctx.fill(blade)
    ctx.clip(blade)
    ctx.fillStyle = '#a0bb59'
    ctx.fill(new Path2D('M0 0 Q29 -69 54 -108 L11 -92 Z'))
    ctx.restore()
  }
}
export function wrapping(ctx, front) {
  ctx.save()
  if (front) {
    ctx.beginPath()
    ctx.moveTo(27, 111)
    ctx.lineTo(66, 129)
    ctx.lineTo(171, 185)
    ctx.lineTo(236, 161)
    ctx.lineTo(332, 122)
    ctx.lineTo(328, 355)
    ctx.lineTo(35, 355)
    ctx.clip()
  }
  asset(ctx, [26, 602, 593, 646], [39, 56, 282, 293])
  ctx.restore()
}

export function paint(canvas, gift, { wrap = !!gift.packed, selected = -1, bare = false } = {}) {
  if (!canvas) return
  if (!plantsDecoded) {
    // Keep the latest composition if a bouquet is rearranged during loading.
    pendingPlants.set(canvas, () => paint(canvas, gift, { wrap, selected, bare }))
    loadPlants().catch(() => {})
    return
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(canvas.width / 360, 0, 0, canvas.height / 360, 0, 0)
  ctx.clearRect(0, 0, 360, 360)
  if (!bare) oval(ctx, 180, 339, wrap ? 81 : 93, 13, '#672e2359')
  const pot = gift.kind === 2
  if (wrap) wrapping(ctx, false)
  if (pot) terracotta(ctx, gift)
  const base = wrap || bare ? 225 : pot ? 196 : 168
  const living = gift.stems.filter(active)
  const count = living.length
  const order = gift.stems.map((s, i) => i).sort((a, b) => gift.stems[a].y - gift.stems[b].y)
  for (const s of living) stemLine(ctx, gift, s, base)
  ctx.save()
  if (living.every((s) => s.wilt)) ctx.filter = 'sepia(.88) brightness(.75)'
  const width = wrap ? 230 : pot ? 160 : count > 1 ? 198 : 112
  const height = wrap ? 149 : pot ? 102 : count > 1 ? 103 : 52
  if (count === 1 && living[0].f === 2 && !wrap) tulipLeaves(ctx, base)
  else asset(ctx, [622, 607, 621, 639], [180 - width / 2, base - height, width, height])
  ctx.restore()
  if (wrap) wrapping(ctx, true)
  else if (!pot && !bare) {
    glass(ctx, gift)
    atRim(ctx, gift)
  }
  for (const i of order) {
    const s = gift.stems[i]
    if (active(s) && i !== selected) drawHead(ctx, gift, s, false)
  }
  if (gift.stems[selected] && active(gift.stems[selected]))
    drawHead(ctx, gift, gift.stems[selected], true)
}
function stemLine(ctx, gift, s, base) {
  const { x, y } = headPoint(gift, s)
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo((x + 180) * 0.5, y + (base - y) * 0.33, 180 + (x - 180) * 0.068, base)
  ctx.lineWidth = 7
  ctx.strokeStyle = '#283a21'
  ctx.stroke()
  ctx.lineWidth = 4
  ctx.strokeStyle = s.wilt ? '#977147' : '#7da346'
  ctx.stroke()
}
export async function photo(gift, night, wrap, frame = 0) {
  const canvas = await photoCanvas(gift, night, wrap, frame)
  return canvas.toDataURL('image/jpeg', 0.9)
}
export async function photoCanvas(gift, night, wrap, frame = 0) {
  const sky = climate()
  const background = loadPicture(
    'v6-desk-' + (sky.overcast ? (night ? 'storm' : 'rain') : night ? 'night' : 'day'),
  )
  await Promise.all([background.decode(), loadPlants()])
  const canvas = document.createElement('canvas')
  const plant = document.createElement('canvas')
  plant.width = plant.height = canvas.width = canvas.height = 768
  const ctx = canvas.getContext('2d')
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.scale(768 / 854, 768 / 854)
  ctx.translate(-341, -130)
  ctx.drawImage(background, 0, 0, 1536, 1024)
  if (sky.overcast) {
    ctx.fillStyle = '#29366915'
    ctx.fillRect(0, 0, 1536, 1024)
    windowWeather(ctx, 'desk', sky, performance.now() / 1000)
  } else if (sky.phase === 'dawn' || sky.phase === 'dusk') {
    ctx.fillStyle = sky.phase === 'dawn' ? '#ffbcaa50' : '#fc784658'
    ctx.fillRect(0, 0, 1536, 1024)
  }
  ctx.restore()
  paint(plant, gift, { wrap })
  ctx.drawImage(plant, 42, -5, 684, 684)
  if (frame) framePhoto(ctx, frame)
  return canvas
}
export function tool(index, size = 36) {
  return (
    '<span aria-hidden="true" class="tool" style="--size:' +
    size +
    'px;--col:' +
    (index % 3) +
    ';--row:' +
    Math.floor(index / 3) +
    '"></span>'
  )
}
export function drawTool(ctx, index, x, y, size, rotation = 0) {
  const img = loadPicture('caretools')
  if (!img.naturalWidth) return
  const w = img.naturalWidth / 3
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.drawImage(
    img,
    (index % 3) * w,
    Math.floor(index / 3) * w,
    w,
    w,
    -size / 2,
    -size / 2,
    size,
    size,
  )
  ctx.restore()
}
export const frameNames = ['Tanpa bingkai', 'Rona persik', 'Pagi di pesisir', 'Rasi bunga']
export function framePhoto(ctx, index) {
  const c = ctx.canvas
  const [color, accent, f] = [
    [],
    ['#ffeac5', '#db7380', 7],
    ['#d1ffff', '#5492c6', 6],
    ['#302963', '#ffe893', 5],
  ][index]
  ctx.save()
  ctx.scale(c.width / 768, c.height / 768)
  ctx.strokeStyle = color
  ctx.lineWidth = 42
  ctx.strokeRect(0, 0, 768, 768)
  ctx.lineWidth = 6
  ctx.strokeStyle = accent
  ctx.strokeRect(9, 9, 750, 750)
  ctx.strokeRect(23, 23, 722, 722)
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = accent
    for (let j = 0; j < 10; j++) {
      const x = 132 + 56 * j
      ctx.fillRect(x - 3, 8, 6, 15)
      ctx.fillRect(x - 7, 13, 14, 5)
    }
    const cell = images.flowers.naturalWidth / 3
    for (const [x, y, r] of [
      [100, 28, 32],
      [28, 100, 32],
      [45, 45, 54],
    ]) {
      if (cell)
        ctx.drawImage(
          images.flowers,
          (f % 3) * cell,
          Math.floor(f / 3) * cell,
          cell,
          cell,
          x - r,
          y - r,
          r * 2,
          r * 2,
        )
    }
    ctx.translate(768, 0)
    ctx.rotate(Math.PI / 2)
  }
  ctx.restore()
}
