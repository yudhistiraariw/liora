// Local water and plant layers use the same 1536 × 1024 coordinates as the map.
const views = {
  room: {
    water: [
      [258, 214],
      [411, 214],
      [402, 237],
      [513, 238],
      [483, 268],
      [398, 299],
      [269, 290],
      [258, 284],
    ],
    sky: [
      [260, 151],
      [562, 44],
      [560, 145],
      [463, 163],
      [314, 192],
      [260, 176],
    ],
    boat: [373, 261, 1],
    vines: [
      [330, 97, 62],
      [531, 46, 54],
      [666, 188, 92],
      [821, 142, 158],
      [1085, 64, 60],
      [173, 314, 125],
    ],
  },
  desk: {
    water: [
      [558, 330],
      [791, 330],
      [838, 381],
      [936, 395],
      [941, 421],
      [712, 423],
      [572, 443],
    ],
    sky: [
      [560, 37],
      [962, 25],
      [919, 238],
      [736, 286],
      [572, 245],
    ],
    boat: [781, 404, 1.2],
    vines: [
      [508, 36, 170],
      [672, 0, 100],
      [901, 0, 84],
      [1129, 61, 186],
      [1226, 282, 109],
    ],
  },
  town: {
    water: [
      [3, 3],
      [366, 2],
      [309, 111],
      [347, 126],
      [220, 216],
      [116, 235],
      [22, 112],
    ],
    vines: [
      [401, 78, 95],
      [543, 121, 95],
      [980, 154, 79],
      [1111, 50, 124],
      [1368, 45, 114],
    ],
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
  const period = w + 40
  for (let i = 0; i < 128; i++) {
    const z = (i * 37.2) % h
    const dx = x - 20 + ((i * 71.7 + t * (4 + z * 0.12)) % period)
    const dy = y + z + sin(t * 2 + i + dx * 0.02) * 1.8
    const wave = sin(t * 2.3 + i * 153)
    ctx.globalAlpha = 0.1 + 0.55 * (wave + 1) * 0.5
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
  for (let i = 0; i < 5; i++) ctx.fillRect(-18 + i * 2 + 4 * sin(i + t * 2), 4 + i * 3, 34 - i * 5, 1.7)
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
  const w = right - left
  for (let i = 0; i < 48; i++) {
    const x = left + ((i * 153.05) % w),
      y = 48 + ((i * 71.51) % 175)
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
      const y = 50 + k * 130 - i * 1.7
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
export function animateScenery(parent, scene, night) {
  const stopRain = rainLayer(parent, scene)
  const view = views[scene]
  const canvas = document.createElement('canvas')
  canvas.className = 'weather'
  canvas.width = 768
  canvas.height = 256
  parent.prepend(canvas)
  const ctx = canvas.getContext('2d')
  ctx.scale(0.5, 0.5)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let id,
    previous = -100
  function render(ms) {
    if (ms - previous > 48 && !document.hidden && !parent.closest('[inert]')) {
      const t = ms / 1000
      ctx.clearRect(0, 0, 1536, 512)
      water(ctx, view, night, t)
      if (view.boat) sailboat(ctx, view.boat, night, t)
      if (
        night &&
        view.sky &&
        !['rain', 'storm', 'snow', 'mist', 'cloud'].includes(
          document.querySelector('#game').dataset.weather,
        )
      )
        nightSky(ctx, view.sky, t)
      view.vines.forEach((v, i) => vine(ctx, v, night, t, i))
      previous = ms
    }
    if (!reduce.matches) id = requestAnimationFrame(render)
  }
  render(performance.now())
  return () => {
    stopRain()
    cancelAnimationFrame(id)
  }
}

// A separate precipitation layer keeps raindrops in front of people outside
// and behind the window frame indoors.
const windows = {
  room: [
    [259, 150],
    [560, 45],
    [560, 251],
    [258, 349],
  ],
  desk: [
    [554, 22],
    [960, 22],
    [965, 448],
    [560, 470],
  ],
}
export function precipitation(ctx, width, height, weather, t, street = false) {
  const snow = weather === 'snow'
  if (!snow && !['rain', 'storm'].includes(weather)) return
  const count = weather === 'storm' ? 480 : snow ? 125 : 290
  ctx.save()
  ctx.scale(width / 1536, height / 1024)
  ctx.lineWidth = 2
  for (let i = 0; i < count; i++) {
    const speed = 420 + ((i * 197) % 530)
    let y = ((i * 546.31 + speed * t * (snow ? 0.11 : 1)) % 1074) - 20
    let x = (i * 123.17 + 1580 - (snow ? 20 * sin(t + i) : y * 0.22)) % 1580
    ctx.globalAlpha = 0.23 + (0.48 * ((i * 79) % 31)) / 31
    if (snow) {
      ctx.fillStyle = '#fff'
      ctx.fillRect(x, y, 6, 6)
    } else {
      const h = 12 + ((i * 23) % 24)
      ctx.strokeStyle = i % 5 ? '#ddf8ff' : '#84c2f6'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x - 0.22 * h, y + h)
      ctx.stroke()
    }
    if (street && !snow && i % 6 === 1) {
      const life = (t * 2.3 + i * 7.39) % 1
      ctx.globalAlpha = (1 - life) * 0.8
      ctx.strokeStyle = '#e2f6ff'
      ctx.beginPath()
      ctx.ellipse(
        270 + ((i * 571) % 940),
        538 + ((i * 353) % 234),
        life * 17 + 1,
        life * 5 + 1,
        0,
        0,
        tau,
      )
      ctx.stroke()
    }
  }
  ctx.restore()
}

export function rainLayer(parent, scene) {
  const canvas = document.createElement('canvas')
  canvas.className = 'downpour'
  canvas.width = 768
  canvas.height = 512
  parent.append(canvas)
  const ctx = canvas.getContext('2d')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const game = document.querySelector('#game')
  let last = -Infinity,
    old = '',
    id
  function draw(ms) {
    const sky = game.dataset.weather
    const wet = ['rain', 'storm', 'snow'].includes(sky)
    if (
      old !== sky ||
      (wet && ms - last > 40 && !reduce.matches && !document.hidden && !parent.closest('[inert]'))
    ) {
      old = sky
      last = ms
      ctx.clearRect(0, 0, 768, 512)
      if (wet) {
        ctx.save()
        ctx.scale(0.5, 0.5)
        if (windows[scene]) {
          area(ctx, windows[scene])
          ctx.clip()
          ctx.fillStyle = '#293b6466'
          ctx.fillRect(0, 0, 1536, 512)
        }
        precipitation(ctx, 1536, 1024, sky, ms / 1000, scene === 'town')
        ctx.restore()
      }
    }
    if (parent.isConnected) id = requestAnimationFrame(draw)
  }
  draw(performance.now())
  return () => cancelAnimationFrame(id)
}
