import { care, fish, fishingBook, petAt } from './companions.js'

const fishArt = (index) =>
  '<span class="fish-art" aria-hidden="true" style="--fish:' + index + '"></span>'
const catArt = (frame) =>
  '<span class="cat-art" aria-hidden="true" style="--pose:' + frame + '"></span>'
const owner = (role) => (role === 'sender' ? 'Pengirim' : 'Penerima')

export function journal({ state, role, dialog, button }) {
  const book = fishingBook(state, role)
  const species = book.counts.filter((n) => n > 0).length
  dialog(
    'journalFish',
    'Buku pancing',
    `<div class="stack">
    <p class="textcenter">Koleksi ${owner(role)} · ${species}/6 jenis · ${book.total} tangkapan</p>
    <div class="fish-library">${fish
      .map(
        (f, i) => `<div class="fish-entry ${book.counts[i] ? '' : 'undiscovered'}">
      ${fishArt(i)}<b>${f.name}</b><small>${f.rarity} · ${book.counts[i]} ekor</small></div>`,
      )
      .join('')}</div>
    ${button('fishDock', 'Kembali memancing', 'gold')}</div>`,
  )
}

export function landing({ state, role, dialog, button }) {
  const book = fishingBook(state, role)
  const index = book.last
  dialog(
    'landed',
    'Ikan didapat!',
    `<div class="stack textcenter">
    <div class="catch-card rarity-${index}">${fishArt(index)}<b>${fish[index].name}</b>
    <span>${fish[index].rarity}</span></div><p>Sudah tercatat di buku pancingmu. Total jenis ini ${book.counts[index]} ekor.</p>
    ${button('fishDock', 'Lempar lagi', 'gold')}${button('journalFish', 'Buku pancing')}</div>`,
  )
}

export function petRoom({ state, role, dialog, button, now }) {
  const cat = petAt(state, now)
  const last = cat.last
  const recent = last && now - last.at < 6000
  const frame = recent ? care[last.task].frame : 0
  const captions = {
    eat: 'Miso mengunyah makanannya.',
    wash: 'Bulu Miso bersih kembali.',
    play: 'Miso mengejar bola benangnya!',
    rest: 'Miso meringkuk dan beristirahat.',
  }
  const summary = last
    ? (last.role === role ? 'Kamu' : 'Pasanganmu') + ' terakhir merawat Miso.'
    : 'Miso menunggu ditemani.'
  dialog(
    'pet',
    'Peliharaan kita',
    `<div class="stack pet-panel">
    <div class="cat-nook pose-${frame}">${catArt(frame)}<strong>Miso</strong></div>
    <p class="textcenter" aria-live="polite">${recent ? captions[last.task] : summary}</p>
    <div class="pet-stats">${Object.entries(care)
      .map(([key, d]) => {
        const level = Math.round(cat.levels[key])
        return `<div><label for="cat-${key}">${d.stat} <b>${level}%</b></label>
        <progress id="cat-${key}" max="100" value="${level}"></progress></div>`
      })
      .join('')}</div>
    <div class="pet-choices">${Object.entries(care)
      .map(([k, d]) => button('catTask:' + k, d.label))
      .join('')}</div>
    </div>`,
  )
}

// Each cast lives only while its panel is open. Timing uses the same monotonic
// clock for both the visible needle and the tap result.
export function fishing({ state, role, dialog, button, perform, chime }) {
  const round = fishingBook(state, role).total
  dialog(
    'fishing',
    'Dermaga Seruni',
    `<div class="stack textcenter fishing-panel">
    <div class="fishing-water"><i class="bobber"></i></div>
    <b class="fish-instruction" aria-live="polite">Lempar kail dan amati pelampung.</b>
    <div class="reel-track" hidden><i class="reel-zone"></i><b class="reel-needle"></b></div>
    <button class="btn gold cast-button">Lempar kail</button>${button('journalFish', 'Buku pancing')}</div>`,
  )
  const panel = document.querySelector('.fishing-panel')
  const control = panel.querySelector('.cast-button')
  const message = panel.querySelector('.fish-instruction')
  const meter = panel.querySelector('.reel-track')
  const needle = meter.lastElementChild
  let phase = 'ready',
    timer,
    animation,
    start,
    hits = 0,
    left = 24
  const position = (t) => 50 - 48 * Math.cos(((t - start) * Math.PI) / 1100)
  const set = (step, text, label) => {
    phase = panel.dataset.phase = step
    message.textContent = text
    control.textContent = label
  }
  function reset(text) {
    clearTimeout(timer)
    cancelAnimationFrame(animation)
    hits = 0
    meter.hidden = true
    control.disabled = false
    set('ready', text, 'Lempar kail')
  }
  function tick(t) {
    if (phase !== 'reel' || !panel.isConnected) return
    needle.style.left = position(t) + '%'
    animation = requestAnimationFrame(tick)
  }
  function reel() {
    clearTimeout(timer)
    left = hits ? 48 : 24
    meter.firstElementChild.style.left = left + '%'
    meter.hidden = false
    start = performance.now()
    set('reel', 'Gulung saat penunjuk masuk zona hijau · ' + hits + '/2', 'Gulung')
    tick(start)
  }
  function tap() {
    if (phase === 'ready') {
      set('waiting', 'Tunggu sampai pelampung tenggelam…', 'Menunggu ikan…')
      control.disabled = true
      timer = setTimeout(
        () => {
          if (!panel.isConnected) return
          control.disabled = false
          set('bite', 'Pelampung tenggelam! Sentuh Tarik kail.', 'Tarik kail')
          chime([784, 988])
          timer = setTimeout(() => reset('Ikan sudah melepas umpan. Coba lagi.'), 3200)
        },
        1000 + Math.random() * 1700,
      )
    } else if (phase === 'bite') reel()
    else if (phase === 'reel') {
      const pos = position(performance.now())
      cancelAnimationFrame(animation)
      if (pos < left || pos > left + 32) return reset('Tali kendur dan ikan lolos. Coba lagi.')
      if (++hits < 2) {
        chime([784])
        reel()
        return
      }
      meter.hidden = true
      set('save', 'Ikan terangkat dari air!', 'Simpan tangkapan')
      save()
    } else if (phase === 'save') save()
  }
  async function save() {
    control.disabled = true
    await perform('landFish:' + round)
    if (panel.isConnected) control.disabled = false
  }
  control.onclick = tap
  const onVisibility = () => {
    if (document.hidden && ['waiting', 'bite', 'reel'].includes(phase))
      reset('Kail sudah diangkat. Lempar lagi saat siap.')
  }
  document.addEventListener('visibilitychange', onVisibility)
  return () => {
    clearTimeout(timer)
    cancelAnimationFrame(animation)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}
// Small care tasks use ordinary buttons so taps and keyboard controls work alike.
export function playWithCat({ role, state, dialog, button, perform }, task) {
  const games = {
    eat: [
      'Suapi Miso',
      'Ketuk tiga suapan untuk Miso.',
      ['Suapan pertama', 'Suapan kedua', 'Suapan terakhir'],
    ],
    wash: [
      'Mandikan Miso',
      'Pecahkan tiga gelembung untuk membilas bulunya.',
      ['Gelembung kiri', 'Gelembung kanan', 'Bilas'],
    ],
    play: [
      'Ajak Miso bermain',
      'Sentuh bola benang setiap kali berpindah.',
      ['Bola benang', 'Kejar lagi', 'Tangkap bola'],
    ],
    rest: [
      'Waktunya tidur',
      'Redupkan lampu lalu rapikan selimut Miso.',
      ['Redupkan lampu', 'Rapikan selimut'],
    ],
  }
  const [title, hint, steps] = games[task]
  const turn = petAt(state, Date.now()).turns[role] ?? 0
  dialog(
    'petTask',
    title,
    `<div class="stack textcenter"><div class="cat-nook care-stage care-${task}">
    ${catArt(0)}<button class="cat-target" aria-label="${steps[0]}"></button></div>
    <b>${hint}</b><span class="care-progress" aria-live="polite">0 / ${steps.length}</span>
    ${button('pet', 'Kembali ke Miso')}</div>`,
    'pet',
  )
  const stage = document.querySelector('.care-stage'),
    target = stage.querySelector('button')
  const progress = document.querySelector('.care-progress')
  let step = 0
  const places = [
    [17, 52],
    [79, 42],
    [33, 65],
  ]
  function place() {
    target.style.left = places[step][0] + '%'
    target.style.top = places[step][1] + '%'
    target.setAttribute('aria-label', steps[step])
  }
  place()
  target.onclick = async () => {
    if (step < steps.length) {
      step++
      progress.textContent = step + ' / ' + steps.length
      stage.querySelector('.cat-art').style.setProperty('--pose', care[task].frame)
      if (task === 'rest') stage.classList.add('sleeping')
    }
    if (step < steps.length) {
      place()
      return
    }
    target.disabled = true
    await perform('tend:' + task + '-' + turn)
    if (target.isConnected) {
      target.disabled = false
      target.setAttribute('aria-label', 'Coba simpan lagi')
      progress.textContent = 'Ketuk sekali lagi untuk menyimpan.'
    }
  }
}
