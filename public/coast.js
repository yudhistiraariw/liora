import { clamp, frameCosts } from './game.js'
import { drawTool, tool, framePhoto, frameNames, plantReady, images } from './art.js'
import { climate } from './climate.js'
import { precipitation } from './weather.js'

export function frames({ dialog, state, button }) {
  const total = state.petals ?? 0
  dialog(
    'frames',
    'Bingkai bunga',
    `<div class="stack textcenter">
  <div class="center inset">${tool(4, 42)} ${total} kelopak ${tool(5, 32)} ${state.dew || 0}/5 embun</div>
  <p class="small">Pilih bingkai untuk foto berikutnya. Kumpulkan kelopak di tepi laut untuk membuka motif baru.</p>
  <div class="frame-grid">${frameNames
    .map(
      (
        name,
        i,
      ) => `<button class="inset ${i === (state.frame || 0) ? 'chosen' : ''}" data-act="frame:${i}" ${frameCosts[i] > total ? 'disabled' : ''}>
   <canvas width="300" height="300"></canvas>
   <b>${name}</b><small>${frameCosts[i] > total ? 'Butuh ' + (frameCosts[i] - total) + ' lagi' : i === (state.frame || 0) ? 'Terpasang' : 'Pakai'}</small></button>`,
    )
    .join('')}</div>
  ${button('coast', 'Ke tepi laut', 'gold')}</div>`,
  )
  const samples = document.querySelectorAll('.frame-grid canvas')
  Promise.all([plantReady, images.room.decode()])
    .then(() =>
      samples.forEach((el, i) => {
        const c = el.getContext('2d')
        c.drawImage(images.room, 315, 120, 880, 880, 0, 0, 300, 300)
        if (i) framePhoto(c, i)
      }),
    )
    .catch(() => {})
}
const sparkle = (c, x, y, r) => {
  c.fillStyle = '#fff6b6'
  c.fillRect(x - r, y - 1, r * 2, 2)
  c.fillRect(x - 1, y - r, 2, r * 2)
}

export function beach({ dialog, state, button, chime, receiver, perform }) {
  const sky = climate()
  // The weather at the start of a round decides its reward.
  const rain = sky.rain
  dialog(
    'coast',
    rain ? 'Embun hujan' : 'Tepi laut',
    `<div class="stack textcenter">
    <div class="shore ${sky.phase} ${sky.weather}">
    <canvas tabindex="0" width="720" height="720" aria-label="Tepi laut. Gunakan panah kiri dan kanan untuk menggeser keranjang."></canvas>
    <div class="catch-score pixel">${receiver ? '0 / 6' : sky.data ? sky.label : sky.night ? 'Malam' : 'Liora'}</div>
    </div>
    <div id="catch-guide" class="stack">
    ${
      receiver
        ? `<p>${rain ? 'Tampung 6 tetes hujan' : 'Kumpulkan 6 kelopak'}. Geser keranjang atau ketuk langsung ${rain ? 'tetesnya' : 'kelopaknya'}.</p>
    <p class="small">${rain ? 'Hadiah hujan · 12 kelopak dan 1 embun untuk mengurangi penguapan selama 12 jam.' : 'Kumpulkan kelopak untuk menghias foto. Saat hujan, dapatkan dua kali lipat dan embun.'}</p>
    ${button('frames', tool(4, 33) + (state.petals || 0) + ' kelopak · Bingkai')}`
        : '<p>Pemandangan dari dermaga Liora.</p>' + button('close', 'Kembali ke kota', 'gold')
    }
    </div></div>`,
    'close',
    'beach',
  )
  const canvas = document.querySelector('.shore canvas'),
    ctx = canvas.getContext('2d')
  const counter = document.querySelector('.catch-score')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  ctx.scale(2, 2)
  const falls = [],
    glints = []
  let seconds = 0,
    last = performance.now(),
    next = 0,
    basket = 180,
    caught = 0,
    finished = false,
    bounce = -1
  function spawn(y) {
    const x = 35 + Math.random() * 290
    falls.push({
      base: x,
      x,
      y,
      drift: Math.random() * 6,
      speed: 68 + Math.random() * 45,
      variant: Math.random() < 0.5,
    })
  }
  if (receiver) for (let i = 0; i < 3; i++) spawn(40 + i * 72)
  function catchOne(item) {
    falls.splice(falls.indexOf(item), 1)
    glints.push({ x: item.x, y: item.y, time: seconds })
    chime([523 + 66 * caught])
    bounce = seconds
    counter.textContent = ++caught + ' / 6'
    if (caught === 6) {
      finished = true
      perform('collect:' + (rain ? 'rain' : 'petals') + '-' + (state.rounds || 0))
    }
  }
  function drag(e) {
    const r = canvas.getBoundingClientRect()
    const x = ((e.clientX - r.left) * 360) / r.width,
      y = ((e.clientY - r.top) * 360) / r.height
    basket = clamp(x, 32, 328)
    if (e.type === 'pointerdown') {
      const hit = falls.find((o) => Math.hypot(x - o.x, y - o.y) < 32)
      if (hit) catchOne(hit)
    }
  }
  canvas.onpointerdown = (e) => {
    if (finished || !receiver || !e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    drag(e)
  }
  canvas.onpointermove = (e) => {
    if (!finished && canvas.hasPointerCapture(e.pointerId)) drag(e)
  }
  canvas.onkeydown = (e) => {
    if (!receiver || finished) return
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      basket = clamp(basket + (e.key === 'ArrowLeft' ? -28 : 28), 32, 328)
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (falls.length) catchOne(falls[0])
    }
  }
  function render(now) {
    if (!canvas.isConnected || finished) return
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    seconds += dt
    ctx.clearRect(0, 0, 360, 360)
    if (!sky.night && !rain && ['clear', 'unknown'].includes(sky.weather)) {
      const h = sky.phase === 'day' ? 45 : 139
      ctx.save()
      ctx.fillStyle = '#fffbd8'
      ctx.shadowColor = '#fff2a3'
      ctx.shadowBlur = 41
      ctx.beginPath()
      ctx.arc(69, h, 18, 0, 2 * Math.PI)
      ctx.fill()
      ctx.restore()
    }
    const t = reduce ? 0 : seconds
    precipitation(ctx, 360, 360, sky.weather, t)
    for (let i = 0; i < 25; i++) {
      ctx.globalAlpha = 0.5 + 0.45 * Math.sin(t * 3 + i * 11)
      sparkle(ctx, 54 + ((i * 163.5) % 141), 199 + ((i * 18.3) % 61), 2.8)
    }
    ctx.globalAlpha = 1
    if (receiver) {
      if (seconds >= next) {
        if (falls.length < 5) spawn(-19)
        next = seconds + 0.77
      }
      for (const item of falls.slice()) {
        item.y += dt * item.speed * (reduce ? 0.53 : 1)
        item.x = item.base + (reduce ? 0 : (rain ? 5 : 22) * Math.sin(t * 2.1 + item.drift))
        if (item.y > 286 && item.y < 332 && Math.abs(item.x - basket) < 39) {
          catchOne(item)
          if (finished) return
          continue
        }
        if (item.y > 378) {
          falls.splice(falls.indexOf(item), 1)
          continue
        }
        ctx.save()
        ctx.translate(item.x, item.y)
        if (rain) drawTool(ctx, 5, 0, 0, 48)
        else {
          ctx.rotate(item.drift + t * 1.7)
          const leaf = new Path2D('M0 16 Q-22 4 -11 -12 Q-3 -18 0 -10 Q7 -19 13 -9 Q19 5 0 16Z')
          ctx.fillStyle = item.variant ? '#ff819e' : '#ffc05b'
          ctx.lineJoin = 'round'
          ctx.lineWidth = 5
          ctx.strokeStyle = '#fff9db'
          ctx.stroke(leaf)
          ctx.lineWidth = 2
          ctx.strokeStyle = '#9a3b41'
          ctx.stroke(leaf)
          ctx.fill(leaf)
          ctx.fillStyle = '#fff0d5'
          ctx.fillRect(-9, -10, 5, 7)
          ctx.fillRect(-7, -12, 5, 5)
        }
        ctx.restore()
      }
      for (const g of glints) {
        const age = seconds - g.time
        if (age > 0.42) continue
        for (let i = 0; i < 6; i++)
          sparkle(ctx, g.x + age * 80 * Math.cos(i), g.y + age * 80 * Math.sin(i), 6 - age * 14)
      }
      drawTool(ctx, 4, basket, 317 - Math.max(0, 1 - (seconds - bounce) * 4) * 12, 86)
    }
    requestAnimationFrame(render)
  }
  requestAnimationFrame(render)
}
export function beachReward({ dialog, state, button }, rain, bonus) {
  dialog(
    'reward',
    rain ? 'Hadiah hujan' : 'Keranjang penuh',
    `<div class="stack textcenter">
  <div>${tool(rain ? 5 : 4, 102)}</div>
  <h2>+${rain ? 12 : 6} kelopak${bonus ? ' · +1 embun' : ''}</h2>
  <p>${rain ? (bonus ? 'Buka Rawat di kamar dan gunakan embun untuk mengurangi penguapan selama 12 jam.' : 'Persediaan embun penuh. Gunakan embun di menu Rawat.') : 'Kelopakmu bisa membuka bingkai foto baru.'}</p>
  <div class="inset center">${tool(4, 38)} ${state.petals} kelopak ${tool(5, 32)} ${state.dew || 0}/5 embun</div>
  ${button('frames', 'Lihat bingkai', 'gold')}${button('coast', 'Main lagi')}${button('visit', 'Pulang ke kamar')}
  </div>`,
  )
}
