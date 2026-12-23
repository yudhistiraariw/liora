import { worldSize } from './district.js'
import { unit, windows, glassPanes } from './views.js'

const scaled = (points) => points.map((row) => row.map((n) => n * unit))
function interiorView(scene, vines) {
  const {
    open: [x, y, w, h],
    horizon,
    beacon: [bx, by],
    boat: [u, v, s],
  } = windows[scene]
  return {
    water: scaled([
      [x, horizon + 1],
      [bx - (scene === 'desk' ? 25 : 13), horizon + 1],
      [bx, horizon + 10],
      [x + w, horizon + 10],
      [x + w, y + h],
      [x, y + h],
    ]),
    sky: scaled([
      [x, y],
      [x + w, y],
      [x + w, by - 8],
      [x, by + 5],
    ]),
    boat: [u * unit, v * unit, s],
    vines: scaled(vines),
  }
}
const views = {
  plaza: {
    vines: scaled([
      [680, 153, 19],
      [826, 153, 15],
    ]),
  },
  florist: {
    vines: scaled([
      [149, 36, 20],
      [168, 24, 21],
      [303, 28, 21],
      [345, 36, 18],
    ]),
  },
  cottage: { vines: scaled([[35, 33, 19]]) },
  hall: { vines: [] },
  bakery: { vines: [] },
  room: interiorView('room', [
    [72, 35, 22],
    [240, 31, 18],
    [396, 41, 22],
    [57, 54, 19],
  ]),
  desk: interiorView('desk', [
    [86, 30, 45],
    [121, 26, 33],
    [361, 29, 42],
    [390, 26, 31],
    [445, 37, 27],
  ]),
  town: {
    water: scaled([
      [0, 0],
      [20, 0],
      [40, 17],
      [30, 44],
      [47, 77],
      [37, 101],
      [0, 102],
    ]),
    vines: scaled([
      [169, 94, 16],
      [303, 96, 23],
      [342, 102, 16],
      [459, 101, 20],
    ]),
  },
}
const tau = Math.PI * 2
const sin = Math.sin
function area(ctx, points) {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.closePath()
}
function shape(ctx, points, color) {
  area(ctx, points)
  ctx.fillStyle = color
  ctx.fill()
}
function water(ctx, view, night, t) {
  ctx.save()
  area(ctx, view.water)
  ctx.clip()
  const xs = view.water.map((p) => p[0]),
    ys = view.water.map((p) => p[1])
  const x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y
  const opacity = ctx.globalAlpha
  const period = w + 40
  for (let i = 0; i < 128; i++) {
    const z = (i * 37.2) % h
    const dx = x - 20 + ((i * 71.7 + t * (4 + z * 0.12)) % period)
    const dy = y + z + sin(t * 2 + i + dx * 0.02) * 1.8
    const wave = sin(t * 2.3 + i * 153)
    ctx.globalAlpha = opacity * (0.1 + 0.55 * (wave + 1) * 0.5)
    ctx.fillStyle = i % 3 ? (night ? '#9eb6ff' : '#d7ffff') : night ? '#0f2771' : '#1d83b5'
    ctx.fillRect(dx, dy, 4 + (1 + wave) * 7, 2)
    if (wave > 0.88 && i % 6 === 0) {
      ctx.fillStyle = '#fffddd'
      ctx.fillRect(dx, dy - 4, 2, 10)
      ctx.fillRect(dx - 4, dy, 10, 2)
    }
  }
  ctx.restore()
}
function sailboat(ctx, [ox, oy, scale], night, t) {
  const x = ox + 42 * sin(t * 0.16)
  const y = oy + 2.8 * sin(t * 2.6) + sin(t * 1.35)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.fillStyle = night ? '#acc8ff99' : '#eaffffcc'
  for (let i = 0; i < 5; i++)
    ctx.fillRect(-18 + i * 2 + 4 * sin(i + t * 2), 4 + i * 3, 34 - i * 5, 1.7)
  ctx.rotate(0.069 * sin(t * 2.6 + 0.6) + 0.028 * sin(t * 1.4))
  shape(
    ctx,
    [
      [-29, -6],
      [30, -7],
      [19, 3],
      [-18, 3],
    ],
    night ? '#201740' : '#784039',
  )
  shape(
    ctx,
    [
      [-26, -6],
      [28, -7],
      [23, -3],
      [-24, -2],
    ],
    '#ffd080',
  )
  ctx.fillStyle = '#62374a'
  ctx.fillRect(-2, -46, 3, 41)
  const wind = sin(t * 2.5) * 2
  shape(
    ctx,
    [
      [-4, -41],
      [-4, -11],
      [-23, -11],
      [-16 + wind, -29],
    ],
    night ? '#a3a7e2' : '#fff8c6',
  )
  shape(
    ctx,
    [
      [2, -36],
      [21 + wind, -13],
      [2, -11],
    ],
    night ? '#e6d6e3' : '#fffef9',
  )
  shape(
    ctx,
    [
      [0, -47],
      [16, -45 + wind],
      [0, -40],
    ],
    '#f66753',
  )
  ctx.fillStyle = '#ffdc7d'
  ctx.fillRect(6, -10, 5, 4)
  ctx.restore()
}
function nightSky(ctx, sky, t) {
  ctx.save()
  area(ctx, sky)
  ctx.clip()
  const left = sky[0][0],
    right = sky[1][0]
  const w = right - left,
    top = sky[0][1],
    h = sky[3][1] - top
  for (let i = 0; i < 24; i++) {
    const x = left + ((i * 153.05) % w),
      y = top + ((i * 71.51) % h)
    ctx.globalAlpha = 0.48 + 0.48 * sin(t * 2 + i * 69)
    ctx.fillStyle = '#ffefba'
    ctx.fillRect(x, y, 3, 3)
    if (i % 5 === 0) {
      ctx.fillRect(x - 3, y, 9, 2)
      ctx.fillRect(x, y - 3, 2, 9)
    }
  }
  const k = (t + 3.2) % 5.5
  if (k < 1.18) {
    for (let i = 0; i < 34; i++) {
      const x = right - 20 - w * (k * 0.92) + i * 3.7
      const y = top + k * h * 0.78 - i * 1.7
      ctx.fillStyle = i < 3 ? '#fffadd' : '#b7dbff'
      ctx.globalAlpha = (1 - i / 34) ** 1.6 * Math.min(1, k * 6, (1.18 - k) * 5)
      ctx.fillRect(x, y, i < 3 ? 6 : 4, i < 3 ? 5 : 2.5)
    }
  }
  ctx.restore()
}
function vine(ctx, [ox, oy, height], night, t, index) {
  const light = night ? ['#443966', '#7b7398', '#a09789'] : ['#486028', '#81a533', '#cfdf58']
  const count = Math.floor(height / 13)
  const gust = sin(t * 1.8 + index * 0.7) * 0.18 + 0.18 * sin(t * 0.7 + ox * 0.008)
  let x = ox,
    y = oy
  ctx.save()
  for (let j = 0; j < count; j++) {
    const direction = j % 2 === 0 ? 1 : -1
    const angle = (gust * (j + 1)) / count + 0.09 * sin(j * 0.83 + t * 2)
    ctx.beginPath()
    ctx.moveTo(x, y)
    x += 13 * sin(angle)
    y += 13 * Math.cos(angle)
    ctx.lineTo(x, y)
    ctx.strokeStyle = light[0]
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(direction * (1 - j * 0.022), 1 - j * 0.022)
    ctx.rotate(0.23 * sin(t * 1.8 - j * 0.4 + index) + angle)
    shape(
      ctx,
      [
        [0, 0],
        [5, -5],
        [15, -2],
        [20, 13],
        [18, 18],
        [4, 11],
      ],
      light[0],
    )
    shape(
      ctx,
      [
        [1, 0],
        [5, -3],
        [14, 0],
        [18, 13],
        [6, 7],
      ],
      light[1],
    )
    shape(
      ctx,
      [
        [5, 0],
        [12, 0],
        [15, 6],
      ],
      light[2],
    )
    ctx.restore()
  }
  ctx.restore()
}
function clockHands(ctx, x = 350.5, y = 40.5) {
  const now = new Date(),
    minutes = now.getMinutes()
  ctx.save()
  ctx.translate(x * unit, y * unit)
  ctx.fillStyle = '#492536'
  for (const [value, length] of [
    [now.getHours() / 12 + minutes / 720, 5],
    [minutes / 60, 8],
  ]) {
    for (let i = 1; i <= length; i++)
      ctx.fillRect(
        Math.round(sin(tau * value) * i) * unit - 2,
        -Math.round(Math.cos(tau * value) * i) * unit - 2,
        4,
        4,
      )
  }
  ctx.restore()
}
function villageDetails(ctx, t, weather, section = 'all') {
  ctx.save()
  ctx.scale(unit, unit)
  const wet = ['rain', 'storm', 'snow'].includes(weather)
  // Chimney puffs drift with the breeze, even when the campfire is out.
  const chimneys = [
    [184, 30],
    [436, 32],
  ]
  for (const [x, y] of chimneys) {
    if (section !== 'all' && section !== x) continue
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.22 + i * 0.2 + x) % 1
      ctx.globalAlpha = 0.48 * (1 - k)
      ctx.fillStyle = '#ffe6d0'
      const w = Math.round(2 + k * 8),
        u = x + Math.round(k * 13 + 2 * sin(t * 1.7 + k * 5)),
        v = y - Math.round(30 * k)
      ctx.fillRect(u - 1, v - w + 1, w + 2, w - 1)
      ctx.fillRect(u, v - w, w, w + 1)
    }
  }
  ctx.globalAlpha = 1
  if (!wet && (section === 'all' || section === 'fire')) {
    const phase = Math.floor(9 * t)
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = ['#e84931', '#ff972b', '#fff7a5'][layer]
      const height = 18 - layer * 5 + Math.round(3 * sin(phase + layer))
      for (let i = 0; i < height; i++) {
        const k = i / height,
          w = Math.round((8 - layer * 2) * (1 - k * k) * (0.78 + 0.22 * sin(phase * 0.7 + k * 6)))
        const x = 85 + Math.round(k * 4 * sin(k * 7 - phase * 0.68))
        ctx.fillRect(x - w, 235 - i, 2 * w + 1, 1)
      }
    }
    for (let i = 0; i < 7; i++) {
      const age = (i * 0.17 + t * 0.55) % 1
      ctx.globalAlpha = 1 - age
      ctx.fillStyle = i % 2 ? '#ffe584' : '#ff803b'
      ctx.fillRect(85 + Math.round(9 * sin(i + age * 3)), 228 - Math.round(23 * age), 1, 2)
    }
  }
  ctx.restore()
}
function plazaDetails(ctx, t, section = 'all') {
  if (section === 'all' || section === 'clock') clockHands(ctx, 445, 104)
  ctx.save()
  ctx.scale(unit, unit)
  if (section === 'all' || section === 'fountain')
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 12; j++) {
        const u = (j / 12 + t * 1.2) % 1
        ctx.fillStyle = j % 2 ? '#dbfff6' : '#73cbd8'
        ctx.fillRect(
          600 + sign * Math.round(5 + 14 * Math.sin(u * 1.58)),
          Math.round(302 - 14 * u + 38 * u * u),
          1,
          2,
        )
      }
      const k = (t * 2 + sign * 0.27) % 1
      ctx.globalAlpha = 0.95 - k * 0.7
      ctx.fillRect(600 + sign * 19 - k * 4, 328, 2 + k * 7, 1)
      ctx.globalAlpha = 1
    }
  if (section === 'all' || section === 'pond')
    for (let j = 0; j < 18; j++) {
      const x = 451 + ((j * 59) % 144),
        y = 610 + ((j * 23) % 58)
      ctx.fillStyle = 'rgba(202,255,239,' + (0.36 + 0.3 * Math.sin(t * 2 + j)) + ')'
      ctx.fillRect(x + Math.round(Math.sin(t + j) * 4), y, 6 + (j % 4), 1)
    }
  ctx.restore()
}
function oven(ctx, t) {
  ctx.save()
  ctx.scale(unit, unit)
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#ffcd62' : '#f48248'
    const h = 6 + Math.round(Math.sin(i * 19 + t * 6) * 4)
    ctx.fillRect(223 + i * 4, 87 - h, 3, h)
  }
  for (const x of [108, 424])
    for (let i = 0; i < 6; i++) {
      const f = (i / 6 + t * 0.58) % 1
      ctx.fillStyle = 'rgba(255,246,225,' + (1 - f) * 0.82 + ')'
      ctx.fillRect(x + Math.round(2 * Math.sin(t * 4 + f * 6)), 181 - 16 * f, 2, 3)
    }
  ctx.restore()
}
// Bounds in the native pixel grid. Avoid clearing an entire village or
// uploading a full-screen texture to animate a clock or a few leaves.
const sceneBounds = {
  town: [0, 0, 480, 245],
  plaza: [416, 78, 440, 610],
  bakery: [98, 68, 345, 128],
  cottage: [16, 16, 44, 58],
  florist: [126, 8, 244, 72],
  room: [28, 8, 401, 106],
  desk: [60, 0, 418, 164],
}
function sliceLayer(canvas, scene, [x, y, w, h], density) {
  const [worldW, worldH] = worldSize(scene)
  canvas.width = Math.ceil(w * density)
  canvas.height = Math.ceil(h * density)
  Object.assign(canvas.style, {
    left: ((x * unit) / worldW) * 100 + '%',
    top: ((y * unit) / worldH) * 100 + '%',
    width: ((w * unit) / worldW) * 100 + '%',
    height: ((h * unit) / worldH) * 100 + '%',
  })
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width / (w * unit), canvas.height / (h * unit))
  ctx.translate(-x * unit, -y * unit)
  return ctx
}
function outdoorDetails(parent, scene, night) {
  const root = parent.parentElement
  const view = views[scene]
  const game = document.querySelector('#game')
  const patches = new Map()
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) patches.get(entry.target).visible = entry.isIntersecting
    },
    { root },
  )
  function patch(bounds, paint) {
    const canvas = document.createElement('canvas')
    canvas.className = 'weather detail-patch'
    parent.prepend(canvas)
    const ctx = sliceLayer(canvas, scene, bounds, 1)
    patches.set(canvas, { ctx, bounds, paint, visible: true })
    observer.observe(canvas)
  }
  if (scene === 'town') {
    patch([0, 0, 48, 103], (c, t, weather, cloudy) => {
      c.globalAlpha = cloudy ? 0.24 : 1
      water(c, view, night || cloudy, t)
    })
    for (const x of [184, 436]) {
      patch([x - 12, 0, 48, 42], (c, t, w) => villageDetails(c, t, w, x))
    }
    patch([73, 197, 31, 41], (c, t, w) => villageDetails(c, t, w, 'fire'))
  } else {
    patch([433, 92, 25, 25], (c) => plazaDetails(c, 0, 'clock'))
    patch([571, 285, 60, 49], (c, t) => plazaDetails(c, t, 'fountain'))
    patch([445, 603, 166, 75], (c, t) => plazaDetails(c, t, 'pond'))
  }
  view.vines.forEach((v, i) => {
    const [x, y, h] = v.map((n) => n / unit)
    patch([x - h, y - 5, 2 * h + 5, h + 12], (c, t) => vine(c, v, night, t, i))
  })
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let timer
  function update() {
    if (!root.inert && !document.hidden && !root.hidden) {
      const t = reduce.matches ? 0 : performance.now() / 1000
      const { weather, overcast } = game.dataset
      for (const {
        ctx,
        bounds: [x, y, w, h],
        paint,
        visible,
      } of patches.values()) {
        if (!visible) continue
        ctx.save()
        ctx.clearRect(x * unit, y * unit, w * unit, h * unit)
        paint(ctx, t, weather, overcast === 'yes')
        ctx.restore()
      }
    }
    timer = setTimeout(
      update,
      root.inert || document.hidden || reduce.matches
        ? 600
        : parent.classList.contains('moving')
          ? 180
          : 110,
    )
  }
  update()
  return () => {
    clearTimeout(timer)
    observer.disconnect()
  }
}

export function animateScenery(parent, scene, night) {
  const stopRain = rainLayer(parent, scene)
  if (smallOutdoor(scene)) {
    // A directly composited image retains the original 480/1200-pixel texture
    // as the map scrolls on high-DPR phones.
    const background = new Image()
    background.alt = ''
    background.className = 'outdoor-art'
    const game = document.querySelector('#game')
    function updateArt() {
      const dark = game.dataset.phase === 'night'
      const suffix =
        game.dataset.overcast === 'yes' ? (dark ? 'storm' : 'rain') : dark ? 'night' : 'day'
      background.src = 'img/' + (scene === 'town' ? 'v7-town-' : 'v8-plaza-') + suffix + '.png'
    }
    updateArt()
    parent.prepend(background)
    parent.classList.add('compact-map')
    const observer = new MutationObserver(updateArt)
    observer.observe(game, { attributes: true, attributeFilter: ['data-phase', 'data-overcast'] })
    const stopDetails = outdoorDetails(parent, scene, night)
    return () => {
      observer.disconnect()
      stopDetails()
      stopRain()
    }
  }
  const view = views[scene]
  if (!sceneBounds[scene]) return stopRain
  const canvas = document.createElement('canvas')
  canvas.className = 'weather'
  const [worldW, worldH] = worldSize(scene)
  parent.prepend(canvas)
  const ctx = sliceLayer(canvas, scene, sceneBounds[scene], scene === 'plaza' ? 1 : 1.5)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const game = document.querySelector('#game')
  let id,
    previous = -100,
    lastWeather = '',
    minute = -1
  function render(ms) {
    const { weather, overcast } = game.dataset
    const currentMinute = Math.floor(Date.now() / 60000)
    const update = reduce.matches
      ? previous < 0 ||
        lastWeather !== weather ||
        (['plaza', 'room'].includes(scene) && minute !== currentMinute)
      : ms - previous >=
        (parent.classList.contains('moving') &&
        document.documentElement.classList.contains('light-mode')
          ? 145
          : 78)
    if (update && !document.hidden && !parent.closest('[inert]')) {
      const t = reduce.matches ? 0 : ms / 1000
      ctx.clearRect(0, 0, worldW, worldH)
      const cloudy = overcast === 'yes'
      ctx.save()
      if (cloudy) ctx.globalAlpha = 0.24
      if (view.water) water(ctx, view, night || cloudy, t)
      ctx.restore()
      if (view.boat) sailboat(ctx, view.boat, night || cloudy, t)
      if (night && view.sky && !cloudy) nightSky(ctx, view.sky, t)
      view.vines.forEach((v, i) => vine(ctx, v, night, t, i))
      if (scene === 'town') villageDetails(ctx, t, weather)
      if (scene === 'room') clockHands(ctx)
      if (scene === 'plaza') plazaDetails(ctx, t)
      if (scene === 'bakery') oven(ctx, t)
      previous = ms
      lastWeather = weather
      minute = currentMinute
    }
    if (parent.isConnected) id = requestAnimationFrame(render)
  }
  render(performance.now())
  return () => {
    stopRain()
    cancelAnimationFrame(id)
  }
}

// Create the exact same glass rectangles as art/interior.mjs at map resolution.
function pathRect([x, y, w, h]) {
  return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'Z'
}
function windowMask({ open, panes, beacon, height }) {
  return {
    open: pathRect(scaled([open])[0]),
    panes: panes.map((side) => scaled(side).map(pathRect).join(' ')),
    bounds: scaled(panes.map(([[left, top, width]]) => [left, top, width, height])),
    beacon: scaled([beacon])[0],
  }
}
const masks = { desk: windowMask(windows.desk), room: windowMask(windows.room) }
for (const [scene, panes] of Object.entries(glassPanes)) {
  const bounds = scaled(panes)
  masks[scene] = { open: '', panes: bounds.map(pathRect), bounds }
}
const rand = (i) => {
  const x = Math.sin(i * 432.63 + 11) * 4756.234
  return x - Math.floor(x)
}
function droplets(ctx, [x, y, w, h], t) {
  ctx.save()
  ctx.fillStyle = '#a0cbf41c'
  ctx.fillRect(x, y, w, h)
  // Stationary beads and coalescing drops that creep, accelerate, then trail off.
  for (let i = 0; i < (w * h) / 283; i++) {
    const u = i + x
    const moving = i % 5 === 0
    const age = (rand(u + 4) + t * (moving ? 0.15 : 0.069) * (1 + rand(u))) % 1
    const f = age ** 2.1
    const px = x + w * rand(u * 5) + (moving ? 1.6 * sin(f * 21 + i) : 0)
    const py = y + h * ((rand(u * 7) + (moving ? f : 0.015 * age)) % 1)
    const r = moving ? 2.5 + rand(u) * 1.8 : 1.1 + rand(u) * 1.7
    ctx.globalAlpha = Math.min(1, age * 7, (1 - age) * 8) * (0.59 + rand(u + 1) * 0.41)
    if (moving) {
      ctx.strokeStyle = '#b9eaff75'
      ctx.lineWidth = 1.7
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.quadraticCurveTo(px - 2, py - 9, px + 1, py - 12 - 64 * f)
      ctx.stroke()
    }
    ctx.fillStyle = '#112944b0'
    ctx.beginPath()
    ctx.ellipse(px, py, r, r * 1.34, 0, 0, tau)
    ctx.fill()
    ctx.fillStyle = '#d6f6ff'
    ctx.fillRect(px - r * 0.6, py - r, Math.max(1.6, r), r * 0.74)
    ctx.fillStyle = '#abdfff'
    ctx.fillRect(px - 0.5 * r, py + 0.66 * r, r * 1.3, r * 0.57)
  }
  ctx.restore()
}

export function windowWeather(ctx, scene, sky, t) {
  const win = masks[scene]
  if (!win || !sky.overcast) return
  ctx.save()
  win.mask ??= new Path2D([win.open, ...win.panes].join(' '))
  ctx.clip(win.mask)
  const grad = ctx.createLinearGradient(0, 0, 0, scene === 'desk' ? 500 : 334)
  grad.addColorStop(0, sky.night ? '#04082549' : '#17285626')
  grad.addColorStop(1, sky.night ? '#1015422d' : '#485c820a')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1536, 525)
  if (sky.weather === 'storm') {
    ctx.fillStyle = '#12142f47'
    ctx.fillRect(0, 0, 1536, 525)
  }
  if (win.beacon) {
    const [x, y] = win.beacon
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 22)
    glow.addColorStop(0, '#ffefad')
    glow.addColorStop(0.24, '#ffb44977')
    glow.addColorStop(1, '#f19a3300')
    ctx.fillStyle = glow
    ctx.fillRect(x - 22, y - 22, 44, 44)
  }
  // Scale the rain to the exterior, not to the dimensions of the whole screen.
  ctx.save()
  ctx.translate(win.bounds[0][0] - 20, 0)
  precipitation(
    ctx,
    glassPanes[scene] ? 1350 : scene === 'desk' ? 780 : 540,
    scene === 'desk' ? 530 : 400,
    sky.weather,
    t,
  )
  ctx.restore()
  ctx.restore()
  if (sky.rain) {
    win.paths ??= win.panes.map((pane) => new Path2D(pane))
    win.paths.forEach((pane, i) => {
      ctx.save()
      ctx.clip(pane)
      droplets(ctx, win.bounds[i], t)
      ctx.restore()
    })
  }
}

// The particle seed and visual depth of each drop never change while it falls.
const drops = Array.from({ length: 1320 }, (_, i) => ({
  u: rand(i + 825),
  v: rand(i + 91),
  speed: 420 + ((i * 197) % 530),
  height: 12 + ((i * 23) % 24),
}))
export function precipitation(ctx, width, height, weather, t, street = '') {
  const snow = weather === 'snow'
  if (!snow && !['rain', 'storm'].includes(weather)) return
  const road = street === 'road'
  const village = street === 'plaza'
  const [spanW, spanH] = worldSize(street)
  const count = Math.floor((weather === 'storm' ? 330 : snow ? 112 : 230) * (village ? 4 : 1))
  const lean = road ? 0.43 : 0.22
  ctx.save()
  ctx.scale(width / spanW, height / spanH)
  ctx.lineWidth = street ? 2.05 : 2.45
  // Four depths, four strokes instead of a path per raindrop.
  for (let depth = 0; depth < 4; depth++) {
    ctx.globalAlpha = 0.25 + depth * 0.122
    ctx.strokeStyle = depth === 1 ? '#8ecbf7' : '#ddf8ff'
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    for (let i = depth; i < count; i += 4) {
      const d = drops[i]
      const y = ((d.v * (spanH + 50) + d.speed * t * (snow ? 0.11 : 1)) % (spanH + 50)) - 20
      const x = ((d.u + 1) * (spanW + 44) - (snow ? 20 * sin(t + i) : y * lean)) % (spanW + 44)
      if (snow) ctx.fillRect(x, y, 6, 6)
      else {
        ctx.moveTo(x, y)
        ctx.lineTo(x - lean * d.height, y + d.height)
      }
    }
    if (!snow) ctx.stroke()
  }
  if (street && !snow) {
    ctx.strokeStyle = '#e2f6ff'
    for (let group = 0; group < 3; group++) {
      ctx.globalAlpha = 0.7 - group * 0.22
      ctx.beginPath()
      for (let i = 1; i < count; i += 9) {
        const life = (t * 2.3 + i * 7.39) % 1
        if (Math.floor(3 * life) !== group) continue
        const x = road
          ? (i * 571 + 1600 - ((t * 237) % 1600)) % 1600
          : village
            ? (100 + ((i * 571) % 1000)) * unit
            : 270 + ((i * 571) % 940)
        const y = road
          ? 808 + ((i * 151) % 221)
          : village
            ? ([237, 474, 251][Math.floor(i / 9) % 3] + ((i * 353) % 24)) * unit
            : 538 + ((i * 353) % 234)
        const radius = life * 17 + 1
        ctx.moveTo(x + radius, y)
        ctx.ellipse(x, y, radius, life * 5 + 1, 0, 0, tau)
      }
      ctx.stroke()
    }
  }
  ctx.restore()
}

function smallOutdoor(scene) {
  return (
    ['town', 'plaza', 'road'].includes(scene) &&
    document.documentElement.matches('.android.light-mode')
  )
}

// The outdoor weather layer covers the phone viewport independently of map size and DPR.
// Bake two repeating fields once, then shift their origins to animate depth and wind.
function screenWeather(parent, scene) {
  const root = scene === 'road' ? parent : parent.parentElement
  const canvas = document.createElement('canvas')
  canvas.className = 'downpour screen-weather'
  root.append(canvas)
  const ctx = canvas.getContext('2d')
  const game = document.querySelector('#game')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let timer, fields, lastWeather
  function field(weather, depth) {
    const tile = document.createElement('canvas')
    tile.width = 137 + 42 * depth
    tile.height = 109 + 24 * depth
    const brush = tile.getContext('2d')
    brush.fillStyle = brush.strokeStyle = depth ? '#d4edff99' : '#cddff563'
    brush.lineWidth = depth ? 1 : 0.7
    brush.beginPath()
    const n = weather === 'storm' ? 31 : weather === 'snow' ? 12 : 18
    for (let i = 0; i < n; i++) {
      const x = 5 + rand(i + 455 + depth) * (tile.width - 10)
      const y = 1 + rand(i + 834 + depth) * (tile.height - 9)
      if (weather === 'snow') brush.fillRect(x, y, depth + 1, depth + 1)
      else {
        brush.moveTo(x, y)
        brush.lineTo(x - (scene === 'road' ? 3 : 1.4), y + 3 + depth * 3)
      }
    }
    brush.stroke()
    return { pattern: ctx.createPattern(tile, 'repeat'), width: tile.width, height: tile.height }
  }
  let viewportWidth = 1,
    viewportHeight = 1
  const splashes = Array.from({ length: scene === 'plaza' ? 145 : 36 }, (_, index) => {
    const i = 1 + index * 9
    if (scene === 'plaza')
      return [
        (100 + ((i * 571) % 1000)) * unit,
        ([237, 474, 251][index % 3] + ((i * 353) % 24)) * unit,
      ]
    return scene === 'town'
      ? [270 + ((i * 571) % 940), 538 + ((i * 353) % 234)]
      : [(i * 571) % 1600, 808 + ((i * 151) % 221)]
  })
  function wetGround(t) {
    const road = scene === 'road'
    const camera = road ? null : new DOMMatrixReadOnly(parent.style.transform || undefined)
    ctx.save()
    ctx.scale(canvas.width / viewportWidth, canvas.height / viewportHeight)
    if (!road) {
      ctx.translate(camera.e, camera.f)
      ctx.scale(camera.a, camera.d)
    } else ctx.scale(viewportWidth / 1600, viewportHeight / 1024)
    ctx.strokeStyle = '#e0f7ff91'
    ctx.lineWidth = 1.7
    ctx.beginPath()
    splashes.forEach(([x, y], i) => {
      if (road) x = (x + 1600 - ((t * 237) % 1600)) % 1600
      else if (
        x * camera.a + camera.e < -20 ||
        x * camera.a + camera.e > viewportWidth + 20 ||
        y * camera.d + camera.f < -10 ||
        y * camera.d + camera.f > viewportHeight + 10
      )
        return
      const age = (t * 2 + i * 0.383) % 1
      if (age > 0.75) return
      const radius = 1 + age * 14
      ctx.moveTo(x + radius, y)
      ctx.ellipse(x, y, radius, 1 + 3 * age, 0, 0, tau)
    })
    ctx.stroke()
    ctx.restore()
  }
  function draw() {
    clearTimeout(timer)
    const { weather } = game.dataset
    const wet = ['rain', 'storm', 'snow'].includes(weather)
    canvas.hidden = !wet
    if (!wet) return
    if (!root.inert && !root.hidden && !document.hidden && canvas.width && canvas.height) {
      if (weather !== lastWeather) {
        fields = [field(weather, 0), field(weather, 1)]
        lastWeather = weather
      }
      const t = reduce.matches ? 0 : performance.now() / 1000
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      fields.forEach(({ pattern, width, height }, i) => {
        const speed = weather === 'snow' ? 9 + i * 8 : 77 + i * 71
        const dx = -Math.floor(t * speed * (scene === 'road' ? 0.44 : 0.18)) % width
        const dy = Math.floor(t * speed) % height
        ctx.save()
        ctx.translate(dx, dy)
        ctx.fillStyle = pattern
        ctx.fillRect(-dx, -dy, canvas.width, canvas.height)
        ctx.restore()
      })
      if (weather !== 'snow') wetGround(t)
    }
    if (!reduce.matches) timer = setTimeout(draw, root.inert || document.hidden ? 500 : 83)
  }
  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    viewportWidth = Math.max(1, width)
    viewportHeight = Math.max(1, height)
    const scale = Math.min(0.5, 400 / Math.max(1, width, height))
    canvas.width = Math.max(1, Math.ceil(width * scale))
    canvas.height = Math.max(1, Math.ceil(height * scale))
    draw()
  })
  resize.observe(root)
  const observer = new MutationObserver(draw)
  observer.observe(game, { attributes: true, attributeFilter: ['data-weather'] })
  reduce.addEventListener('change', draw)
  draw()
  return () => {
    clearTimeout(timer)
    reduce.removeEventListener('change', draw)
    resize.disconnect()
    observer.disconnect()
    canvas.remove()
  }
}
export function rainLayer(parent, scene) {
  if (smallOutdoor(scene) || (scene === 'strand' && document.documentElement.matches('.android.light-mode'))) return screenWeather(parent, scene)
  const canvas = document.createElement('canvas')
  canvas.className = 'downpour'
  const indoor = !!masks[scene]
  parent.append(canvas)
  let ctx
  if (indoor) {
    const bounds = masks[scene].bounds
    const left = Math.min(...bounds.map((r) => r[0])) / unit
    const top = Math.min(...bounds.map((r) => r[1])) / unit
    const right = Math.max(...bounds.map((r) => r[0] + r[2])) / unit
    const bottom = Math.max(...bounds.map((r) => r[1] + r[3])) / unit
    ctx = sliceLayer(canvas, scene, [left, top, right - left, bottom - top], 2)
  } else {
    canvas.width = scene === 'plaza' ? 840 : 576
    canvas.height = scene === 'plaza' ? 560 : 384
    ctx = canvas.getContext('2d')
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const game = document.querySelector('#game')
  let last = -Infinity,
    old = '',
    id
  function draw(ms) {
    const { weather, phase, overcast } = game.dataset
    const sky = phase + weather
    const wet = ['rain', 'storm', 'snow'].includes(weather)
    if (
      old !== sky ||
      (wet &&
        ms - last >= (document.documentElement.classList.contains('light-mode') ? 63 : 48) &&
        !reduce.matches &&
        !document.hidden &&
        !parent.closest('[inert]'))
    ) {
      old = sky
      last = ms
      const needed = wet || (indoor && overcast === 'yes')
      canvas.hidden = !needed
      if (!needed) return
      ctx.clearRect(0, 0, indoor ? 1536 : canvas.width, indoor ? 1024 : canvas.height)
      if (indoor) {
        windowWeather(
          ctx,
          scene,
          {
            weather,
            overcast: overcast === 'yes',
            night: phase === 'night',
            rain: wet && weather !== 'snow',
          },
          ms / 1000,
        )
      } else if (wet) {
        precipitation(ctx, canvas.width, canvas.height, weather, ms / 1000, scene)
      }
    }
    if (wet && !reduce.matches && parent.isConnected) id = requestAnimationFrame(draw)
  }
  const reset = () => {
    cancelAnimationFrame(id)
    old = ''
    draw(performance.now())
  }
  // Dry weather needs no animation loop. Wake up on climate changes.
  const observer = new MutationObserver(() => {
    if (!parent.isConnected) {
      stop()
      return
    }
    if (old !== game.dataset.phase + game.dataset.weather) reset()
  })
  observer.observe(game, {
    attributes: true,
    attributeFilter: ['data-weather', 'data-phase', 'data-overcast'],
  })
  function stop() {
    observer.disconnect()
    cancelAnimationFrame(id)
  }
  draw(performance.now())
  return stop
}
