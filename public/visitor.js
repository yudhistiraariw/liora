import { photoCanvas, headPoint } from './art.js'
import { active, clamp } from './game.js'
import { climate } from './climate.js'

// Local-only activity. The visitor and photo never change flower health.
function insect(ctx, x, y, t, night, rest, palette) {
  const wings = night
    ? ['..aaa..', '.abbba.', '.abbcca', '..abba.', '..aaa..']
    : [
        '......aa',
        '....aabba',
        '...abccba',
        '..abcddba',
        '.abcccba.',
        '.abbcba..',
        '..aaba...',
        '.abcba...',
        '.acdcba..',
        '..abba...',
        '...aa....',
      ]
  const colors = { a: '#502c42', b: palette, c: night ? '#dcf7ff' : '#ffed89', d: '#fffce8' }
  const opening = (rest ? 0.85 : 0.6) + (rest ? 0.12 : 0.37) * Math.sin(t * (rest ? 4 : 18))
  ctx.save()
  ctx.translate(x, y)
  if (night) {
    const glow = ctx.createRadialGradient(0, 12, 4, 0, 12, 72)
    glow.addColorStop(0, '#fff783dd')
    glow.addColorStop(1, '#ffbd3100')
    ctx.fillStyle = glow
    ctx.fillRect(-75, -66, 150, 150)
  }
  ctx.rotate(-0.25 + 0.28 * Math.sin(t * 2))
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side * opening, 1)
    wings.forEach((row, j) =>
      [...row].forEach((k, i) => {
        if (k !== '.') {
          ctx.fillStyle = colors[k]
          ctx.fillRect(i * 5, j * 5 - 28, 5.5, 5.5)
        }
      }),
    )
    ctx.restore()
  }
  ctx.fillStyle = colors.a
  for (const pos of [
    [-5, -14, 10, 31],
    [-10, -20, 6, 7],
    [4, -20, 6, 7],
    [-14, -24, 5, 5],
    [9, -24, 5, 5],
  ])
    ctx.fillRect(...pos)
  if (night) {
    ctx.fillStyle = '#fff880'
    ctx.fillRect(-6, 2, 12, 14)
    ctx.fillStyle = 'white'
    ctx.fillRect(-3, 7, 6, 6)
  }
  ctx.restore()
}

export async function visitor(g, { dialog, state, button, chime }, store) {
  const sky = climate()
  const night = sky.night || sky.phase === 'dusk'
  const name = night ? 'Kunang-kunang' : 'Kupu-kupu'
  const base = await photoCanvas(g, sky.night, !!g.packed, state.frame || 0)
  const stems = g.stems.filter((s) => active(s) && !s.wilt)
  if (!stems.length) return
  dialog(
    'moment',
    name + ' di jendela',
    `<div class="stack textcenter">
  <canvas id="moment" width="768" height="768"></canvas>
  <p class="small">Tunggu sampai ${name.toLowerCase()} hinggap di bunga, lalu potret. Kamu bisa mencoba lagi sesukamu.</p>
  <button class="btn gold" id="shutter">Menunggu…</button></div>`,
    'inspect',
  )
  const canvas = document.querySelector('#moment'),
    c = canvas.getContext('2d')
  const shutter = document.querySelector('#shutter')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let start = performance.now(),
    last = 0,
    rest = false,
    saving = false
  const colors = ['#ff9573', '#90caff', '#f5acdc', '#83ebbd']
  function render(ms) {
    if (!canvas.isConnected || saving) return
    if (ms - last < 32) {
      requestAnimationFrame(render)
      return
    }
    last = ms
    const t = reduce ? 3 : (ms - start) / 1000
    const turn = Math.floor(t / 5),
      cycle = t % 5
    const pt = headPoint(g, stems[turn % stems.length])
    const x = clamp(42 + 1.9 * pt.x + 46, 102, 653),
      y = clamp(1.9 * pt.y - 61, 83, 432)
    rest = cycle >= 2.2 && cycle < 4.45
    const distance = cycle < 2.2 ? 1 - cycle / 2.2 : Math.max(0, (cycle - 4.45) / 0.55)
    const u = distance * distance * (3 - 2 * distance)
    const dx = x + (640 - x) * u + 50 * Math.sin(u * 7)
    const dy = y + (434 - y) * u - 132 * Math.sin(u * Math.PI) + 4 * Math.cos(t * 4)
    c.drawImage(base, 0, 0)
    insect(c, dx, Math.max(56, dy), t, night, rest, night ? '#bcecff' : colors[turn % 4])
    if (shutter.disabled === rest || shutter.textContent === 'Menunggu…') {
      shutter.disabled = !rest
      shutter.textContent = rest ? 'Potret sekarang' : 'Menunggu hinggap…'
    }
    requestAnimationFrame(render)
  }
  shutter.onclick = async () => {
    if (!rest || saving) return
    saving = true
    shutter.disabled = true
    const image = canvas.toDataURL('image/jpeg', 0.92)
    try {
      await store(image)
      if (!canvas.isConnected) return
      chime([880, 1175, 1568])
      dialog(
        'moment-saved',
        'Momen tersimpan',
        '<div class="stack textcenter"><img class="snap" alt="Bunga bersama ' +
          name +
          '" src="' +
          image +
          '">' +
          button('gallery', 'Lihat galeri', 'gold') +
          button('inspect', 'Kembali ke bunga') +
          '</div>',
        'inspect',
      )
    } catch (err) {
      shutter.textContent = err.message
      saving = false
      requestAnimationFrame(render)
    }
  }
  shutter.disabled = true
  requestAnimationFrame(render)
}
