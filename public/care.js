import { paint, glass, wrapping, drawTool, loadPicture } from './art.js'
import { active, clamp, careTools } from './game.js'
import { places, flowers } from './flowers.js'

const tips = {
  unwrap: ['Buka buket', 'Tarik kertas dan pita ke bawah agar tangkai terlepas.', 'Tarik bungkus'],
  trim: [
    'Gunting tangkai',
    'Usap garis putus-putus ke kiri untuk memotong ujung batang sekitar 2 cm.',
    'Gunting',
  ],
  wipe: ['Cuci vas', 'Gosok vas dengan spons sampai bersih. Air lama sudah dibuang.', 'Gosok vas'],
  fill: ['Isi air bersih', 'Tekan dan tahan untuk menuang air sampai tanda biru.', 'Tuang air'],
  lower: [
    'Masukkan bunga',
    'Geser bunga ke bawah sampai ujung batang terendam. Jaga daun tetap di atas air.',
    'Turunkan bunga',
  ],
  soil: ['Periksa tanah', 'Sentuh permukaan tanah untuk memeriksa kelembapannya.', 'Cek tanah'],
  water: [
    'Siram merata',
    'Tahan di sisi tanah yang bertanda, lalu pindah ke sisi lainnya.',
    'Siram sisi ini',
  ],
  drain: [
    'Tiriskan pot',
    'Geser ke samping untuk memiringkan pot dan meniriskan air.',
    'Miringkan pot',
  ],
}
function shine(c, x, y, t) {
  for (let i = 0; i < 8; i++) {
    const k = (i * 0.253 + t) % 1
    const a = i * 2.4,
      r = 48 + k * 46
    const px = x + Math.cos(a) * r,
      py = y + Math.sin(a) * r
    const n = 7 * Math.sin(k * Math.PI)
    c.fillStyle = '#fffce0'
    c.fillRect(px - n, py - 1, n * 2, 3)
    c.fillRect(px - 1, py - n, 3, n * 2)
  }
}
function line(c, x1, y1, x2, y2, color, width) {
  c.beginPath()
  c.moveTo(x1, y1)
  c.lineTo(x2, y2)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function circle(c, x, y, r, color, border) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
  if (border) {
    c.strokeStyle = border
    c.lineWidth = 2
    c.stroke()
  }
}
function stream(c, x, y, x2, y2, t, spray = false) {
  for (let i = 0; i < (spray ? 5 : 3); i++) {
    const spread = (i - (spray ? 2 : 1)) * (spray ? 8 : 2)
    const n = spray ? 9 : 22
    for (let j = 0; j < n; j++) {
      const u = (t * 1.55 + j / n + i * 0.23) % 1
      const px = x + (x2 - x) * u + spread * u
      const py = y + (y2 - y) * u * u
      c.fillStyle = i % 2 ? '#acf6ff' : '#54c7f8'
      c.fillRect(px - 2, py, 4, 6)
    }
  }
  for (let i = 0; i < 6; i++) {
    const f = (t * 2.9 + i * 0.23) % 1
    circle(c, x2 + f * (i % 2 ? -1 : 1) * (14 + i * 3), y2 - 10 * Math.sin(f * 3.14), 2, '#c1f6ff')
  }
}
function hint(c, x, y, d, t) {
  c.save()
  c.translate(x, y)
  c.rotate(d)
  const dx = Math.sin(t * 4) * 6
  c.translate(dx, 0)
  for (const [w, color] of [
    [12, '#914327'],
    [7, '#fff5bf'],
  ]) {
    c.lineCap = 'round'
    line(c, -19, 0, 17, 0, color, w)
    line(c, 6, -11, 17, 0, color, w)
    line(c, 6, 11, 17, 0, color, w)
  }
  c.restore()
}
function bareStems(c, g, progress) {
  const list = g.stems.filter(active)
  list.forEach((s, i) => {
    const x = 180 + (i - (list.length - 1) / 2) * 9
    const root = 180 + (s.x - 50) * 0.245
    const clipped = progress > 0 && x >= 240 - 120 * progress
    const y = clipped ? 294 : 323
    for (const [col, w] of [
      ['#3b4726', 8],
      ['#7da445', 5],
    ]) {
      line(c, root, 219, x, y, col, w)
      if (clipped) line(c, x - 3, 311 + progress * 27, x - 11, 335 + progress * 27, col, w)
    }
  })
}
// Project the next watering without changing the save or counting time twice.
export function wateringLevel(water, tier) {
  if (tier < 2) return Math.min(water + 32, 100)
  return water > 82 ? water : clamp(water + 32, 78, 82)
}

export function careOptions(g, tier, button) {
  if (g.packed || !tier) return ''
  const preview = g.kind === 2 ? wateringLevel(g.water, tier) : null
  const indicator =
    preview === null
      ? ''
      : `<div class="soil-level">
    <span>Air ${Math.round(g.water)}% → ${Math.round(preview)}%</span>
    <div><i style="left:${preview}%"></i></div>
    <small>Zona aman 20–90%${preview > 90 ? ' · Risiko tergenang' : tier === 2 ? ' · Batas otomatis 82%' : ''}</small></div>`
  return (
    `<div class="care-equipment"><i class="can-art" style="--tier:${tier}"></i>
    <div><b>${careTools[tier].name}</b>${indicator}</div></div>` +
    (tier >= 2 ? button('quickCare', 'Rawat Ringkas', 'gold') : '')
  )
}

export function startCare(g, drain, { dialog, button, chime, state }) {
  const tier = state.careTool ?? 0
  const speed = careTools[tier].speed
  const can = tier > 0 ? loadPicture('v12-tools') : null
  const after = wateringLevel(g.water, tier)
  const pot = g.kind === 2
  const steps = drain
    ? ['drain']
    : pot
      ? ['soil', 'water']
      : g.packed
        ? ['unwrap', 'trim', 'fill', 'lower']
        : ['wipe', 'trim', 'fill', 'lower']
  dialog(
    'ritual',
    'Merawat bunga',
    `<div class="stack textcenter">
  <div class="step-line"></div>
  <div class="worktop touch-care"><canvas width="720" height="720" aria-label="Meja perawatan"></canvas></div>
  <div class="stack care-hint" aria-live="polite"><h2></h2><p></p></div>
  <div class="step-controls"></div></div>`,
    'inspect',
    'ritual',
  )
  const el = document.querySelector('.ritual')
  const canvas = el.querySelector('canvas')
  if (document.documentElement.classList.contains('light-mode')) canvas.width = canvas.height = 480
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width / 360, canvas.height / 360)
  const plant = document.createElement('canvas')
  plant.width = plant.height = 540
  paint(plant, g, { wrap: false, bare: !pot })
  const clean = { ...g, stems: [], water: 0, stale: 0 }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let i = 0,
    p = 0,
    last = performance.now(),
    transition = 0,
    auto = false,
    pressed,
    mouse = [230, 236]
  let step = steps[0]
  const controls = el.querySelector('.step-controls')
  // A drag ending on the canvas can suppress the next synthetic click in mobile browsers.
  // Handle a short tap once, preserving normal keyboard, mouse and scroll behavior.
  let tap
  controls.addEventListener(
    'touchstart',
    (e) => {
      tap = e.touches.length === 1 ? e.touches[0] : null
    },
    { passive: true },
  )
  controls.addEventListener(
    'touchend',
    (e) => {
      const b = e.target.closest('button')
      const end = e.changedTouches[0]
      if (!tap || !b || !end || !e.cancelable) return
      if (Math.hypot(end.clientX - tap.clientX, end.clientY - tap.clientY) > 10) return
      e.preventDefault()
      tap = null
      b.click()
    },
    { passive: false },
  )
  const thirsty = g.water < 25
  const wet = after > 90
  const preferred = places[flowers[g.stems.find(active).f].light].toLowerCase()
  const advice = pot
    ? drain
      ? 'Air berlebih sudah keluar.'
      : tier === 2 && wet
        ? 'Penyiram tidak menambah air. Tiriskan pot yang tergenang.'
        : wet
          ? 'Awas, tanah akan tergenang. Kamu bisa batal dan menyiram nanti.'
          : 'Letakkan pot di area ' + preferred + '.'
    : 'Ganti air setiap hari dan jauhkan vas dari sinar matahari langsung.'
  function describe() {
    const [title, instruction, label] = tips[step] || ['Siap disimpan', advice, 'Simpan perawatan']
    el.querySelector('.step-line').innerHTML = steps
      .map((_, n) => '<i class="' + (i > n ? 'done' : n === i ? 'here' : '') + '"></i>')
      .join('')
    el.querySelector('h2').textContent = title
    el.querySelector('p').textContent =
      (step === 'water'
        ? tier === 2
          ? wet
            ? 'Tiriskan dulu. '
            : 'Air berhenti otomatis di batas aman. '
          : wet
            ? 'Tanah masih basah. Menyiram lagi bisa membuatnya tergenang. '
            : thirsty
              ? 'Tanah kering. '
              : 'Tanah masih lembap. '
        : '') + instruction
    controls.innerHTML = step
      ? '<button class="btn gold step-go">' + label + '</button>'
      : button('savecare:' + (drain ? 'drain' : 'care'), label, 'gold')
    if (step)
      controls.firstElementChild.onclick = () => {
        if (transition || auto) return
        auto = true
      }
    if ((step === 'water' && !thirsty) || (!step && !drain && pot && wet)) {
      controls.insertAdjacentHTML('beforeend', button('inspect', 'Batal menyiram'))
    }
    canvas.dataset.step = step || 'save'
  }
  describe()
  function locate(e) {
    const rect = canvas.getBoundingClientRect()
    return [
      ((e.clientX - rect.left) * 360) / rect.width,
      ((e.clientY - rect.top) * 360) / rect.height,
    ]
  }
  canvas.onpointerdown = (e) => {
    if (transition || auto || !step || !e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    mouse = locate(e)
    pressed = { point: mouse, progress: p }
    if (step === 'soil' && mouse[1] >= 120 && mouse[1] < 265 && Math.abs(mouse[0] - 180) < 110)
      p = 1
  }
  canvas.onpointermove = (e) => {
    if (!pressed || !canvas.hasPointerCapture(e.pointerId) || transition) return
    const next = locate(e),
      [x, y] = next,
      [ox, oy] = pressed.point
    const initial = pressed.progress
    if (step === 'trim' && Math.abs(oy - 294) < 74)
      p = Math.max(p, initial + ((ox - x) * speed) / 103)
    if (step === 'drain') p = Math.max(p, initial + (Math.abs(x - ox) * speed) / 86)
    if (step === 'unwrap' || step === 'lower') p = Math.max(p, initial + ((y - oy) * speed) / 92)
    if (step === 'wipe' && Math.abs(x - 180) < 116 && y > 72)
      p += (Math.hypot(x - mouse[0], y - mouse[1]) * speed) / 350
    mouse = next
    p = clamp(p, 0, 1)
  }
  canvas.onlostpointercapture = () => {
    pressed = null
  }
  function gauge(level) {
    ctx.fillStyle = '#583638'
    ctx.fillRect(26, 329, 308, 19)
    ctx.fillStyle = '#df935f'
    ctx.fillRect(29, 332, 302, 13)
    ctx.fillStyle = '#79c883'
    ctx.fillRect(29 + 60, 332, 211, 13)
    ctx.fillStyle = '#6e2f31'
    const pos = 29 + level * 3
    ctx.fillRect(pos - 3, 325, 8, 27)
    ctx.fillStyle = '#fff5cf'
    ctx.fillRect(pos - 1, 327, 4, 23)
  }
  function draw(t) {
    const u = reduce ? 0 : t
    ctx.clearRect(0, 0, 360, 360)
    if (!step) {
      ctx.drawImage(plant, 0, 0, 360, 360)
      if (pot && tier && !drain) gauge(after)
      shine(ctx, 180, 142, u)
      return
    }
    if (step === 'unwrap' || step === 'trim') {
      const wrap = (front) => {
        if (step === 'unwrap') {
          ctx.save()
          ctx.translate(0, p * 310)
          wrapping(ctx, front)
          ctx.restore()
        }
      }
      wrap(false)
      bareStems(ctx, g, step === 'trim' ? p : 0)
      ctx.drawImage(plant, 0, 0, 360, 360)
      wrap(true)
      if (step === 'trim') {
        ctx.setLineDash([6, 5])
        line(ctx, 99, 294, 244, 294, '#80382e', 3)
        ctx.setLineDash([])
        drawTool(ctx, 0, 281 - p * 132, 291, 134, p * 0.08)
        if (!p) hint(ctx, 84, 294, Math.PI, u)
      } else if (!p) hint(ctx, 287, 248, Math.PI / 2, u)
    } else if (step === 'wipe' || step === 'fill') {
      ctx.save()
      ctx.translate(-50, -79)
      ctx.scale(1.26, 1.26)
      glass(ctx, { ...clean, water: step === 'fill' ? p * 96 : 0 })
      ctx.restore()
      if (step === 'wipe') {
        if (!pressed) mouse = [181 + 53 * Math.sin(u * 6), 230 + 47 * Math.cos(u * 3)]
        for (let j = 0; j < 18; j++) {
          const x = 179 + 61 * Math.sin(11 * j),
            y = 249 + 49 * Math.cos(j * 2)
          if (j / 18 >= p) circle(ctx, x, y, 5 + (j % 4), '#98644782')
          else circle(ctx, x, y - 46 * p, 6 + (j % 5), '#e8fcff95', '#fff')
        }
        drawTool(
          ctx,
          2,
          clamp(mouse[0], 74, 280),
          clamp(mouse[1], 109, 309),
          110,
          0.14 * Math.sin(6 * u),
        )
      } else {
        line(ctx, 213, 196, 294, 196, '#237598', 4)
        const pouring = !!(pressed || auto) && p < 1
        if (pouring) stream(ctx, 185, 65, 174, 318 - 122 * p, u)
        drawTool(ctx, 1, 248, 67, 132, pouring ? -0.8 : -0.24)
        if (!p) hint(ctx, 94, 95, Math.PI / 2, u)
      }
    } else if (pot) {
      const tilt = step === 'drain' ? p : 0
      ctx.save()
      ctx.translate(180, 280)
      ctx.rotate(tilt * 0.52)
      ctx.translate(-180, -280)
      ctx.drawImage(plant, 0, 0, 360, 360)
      ctx.restore()
      if (step === 'drain') {
        if (p > 0) stream(ctx, 230, 309, 269, 356, u, true)
        if (!p) hint(ctx, 281, 178, 0, u)
      } else if (step === 'soil') {
        for (const x of [132, 228])
          circle(ctx, x, 195, 12 + 2 * Math.sin(u * 5), '#fff8c463', '#fff5ac')
        hint(ctx, 125, 147, Math.PI / 2, u)
      } else if (step === 'water') {
        const side = p >= 0.5 ? 1 : -1,
          x = 180 + 47 * side
        circle(ctx, x, 197, 16, '#8edffa66', '#fff')
        ctx.save()
        ctx.translate(180, 0)
        ctx.scale(side, 1)
        if (can?.naturalWidth) {
          ctx.save()
          ctx.translate(111, 95)
          ctx.rotate(-0.65)
          ctx.imageSmoothingEnabled = false
          ctx.drawImage(can, tier * 48, 48, 48, 48, -57, -57, 114, 114)
          ctx.restore()
        } else drawTool(ctx, 3, 115, 106, 116, -0.53)
        ctx.restore()
        if ((auto || pressed) && after > g.water) stream(ctx, 180 + side * 65, 136, x, 194, u, true)
        if (p >= 0.5) shine(ctx, 128, 192, u)
      } else shine(ctx, 180, 158, u)
    } else {
      const f = step ? p : 1
      const y = -22 + 113 * f
      ctx.save()
      ctx.translate(54, y)
      ctx.scale(0.7, 0.7)
      bareStems(ctx, g, 0)
      ctx.drawImage(plant, 0, 0, 360, 360)
      ctx.restore()
      ctx.save()
      ctx.translate(54, 99)
      ctx.scale(0.7, 0.7)
      glass(ctx, { ...g, stale: 0, water: 96 }, clamp((f - 0.36) / 0.64, 0, 1))
      ctx.restore()
      if (!p && step) hint(ctx, 290, 135, Math.PI / 2, u)
      if (!step) shine(ctx, 180, 180, u)
    }
    if (pot && tier && !drain) gauge(step === 'water' ? g.water + (after - g.water) * p : g.water)
    if (transition) shine(ctx, 180, 243, u)
  }
  function tick(time) {
    if (!canvas.isConnected) return
    if (time - last < (pressed || auto || transition ? 15 : 32)) {
      requestAnimationFrame(tick)
      return
    }
    const dt = Math.min(0.05, (time - last) / 1000)
    last = time
    if (step && !transition) {
      const old = p
      const split = step === 'water'
      const side = old >= 0.5 ? 1 : -1
      const aim =
        pressed && Math.abs(mouse[0] - 180 - 47 * side) < 47 && Math.abs(mouse[1] - 196) < 70
      if (auto || (pressed && step === 'fill') || (aim && split)) {
        p = Math.min(1, p + dt * speed * (split ? 0.67 : step === 'fill' ? 0.72 : 1.55))
      }
      if (split && old < 0.5 && p >= 0.5) {
        p = 0.5
        auto = false
        chime([784])
        controls.firstElementChild.textContent = 'Siram sisi kanan'
      }
      if (old !== p) el.querySelector('.here')?.style.setProperty('--progress', 100 * p + '%')
      if (p >= 1) {
        transition = time + (reduce ? 60 : 370 / speed)
        chime([659, 880])
        auto = false
        pressed = null
      }
    }
    if (transition && time >= transition) {
      step = steps[++i]
      if (!step)
        paint(plant, {
          ...g,
          packed: false,
          stale: 0,
          water: drain ? Math.min(74, g.water) : pot ? after : 96,
        })
      transition = 0
      p = 0
      pressed = null
      describe()
    }
    draw(time / 1000)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
