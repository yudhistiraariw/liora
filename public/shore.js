import { care, fish, fishingBook, petAt, rods, rollFish } from './companions.js'
import { advanceReel, startReel } from './angling.js'

export const fishArt = (index) =>
  '<span class="fish-art" aria-hidden="true" style="--fish:' + index + '"></span>'
const catArt = (frame) =>
  '<span class="cat-art" aria-hidden="true" style="--pose:' + frame + '"></span>'
const owner = (role) => (role === 'sender' ? 'Pengirim' : 'Penerima')

export function journal({ state, role, dialog, button, held, scene = 'strand' }) {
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
      ${fishArt(i)}<b>${f.name}</b><small>${f.rarity} · Rekor ${book.counts[i]}</small>
      <small>Kantong ${book.bag[i]} · ${f.price} koin/ekor</small>
      <small class="fish-note">${book.counts[i] ? f.note : 'Belum tertangkap di dermaga.'}</small>
      ${book.bag[i] ? button('holdFish:' + i, held?.kind === 'fish' && held.id === i ? 'Lepas' : 'Pegang') : ''}</div>`,
      )
      .join('')}</div>
    ${scene === 'strand' ? button('fishDock', 'Kembali memancing', 'gold') : button('close', 'Tutup', 'gold')}</div>`,
  )
}

export function feedMenu({ state, role, now, dialog, button }) {
  const { bag } = fishingBook(state, role)
  const turn = petAt(state, now).turns[role] ?? 0
  const rows = bag
    .map((n, i) =>
      n
        ? `<li>${fishArt(i)}
    <div><strong>${fish[i].name} ×${n}</strong><small>Kenyang +${fish[i].eat} · Senang +${fish[i].play}</small></div>
    ${button('feedFish:' + turn + '-' + i, 'Suapi')}</li>`
        : '',
    )
    .join('')
  dialog(
    'feedMenu',
    'Ikan untuk Miso',
    `<div class="stack">
    <p>${rows ? 'Satu suapan memakai satu ikan dari kantongmu.' : 'Kantong ikanmu kosong.'}</p><ul class="tool-list">${rows}</ul>
    ${button('pet', 'Kembali ke Miso')}</div>`,
    'pet',
  )
}

export function petRoom({ state, role, dialog, button, now, scene, held }) {
  const cat = petAt(state, now)
  const last = cat.last
  const recent = last && now - last.at < 6000
  const frame = recent ? care[last.task].frame : 0
  const book = fishingBook(state, role)
  const turn = cat.turns[role] ?? 0
  const nearMiso = ['strand', 'room', 'cottage'].includes(scene)
  const heldFish =
    nearMiso && held?.kind === 'fish' && book.bag[held.id] > 0 ? held.id : null
  const captions = {
    eat: fish[last?.fish]
      ? 'Miso menikmati ' + fish[last.fish].name + '!'
      : 'Miso mengunyah makanannya.',
    wash: 'Bulu Miso bersih kembali.',
    play: 'Miso mengejar bola benangnya!',
    rest: 'Miso meringkuk dan beristirahat.',
  }
  const actorLabel = last ? (last.role === role ? 'Kamu' : 'Pasanganmu') : ''
  const summary = last
    ? fish[last.fish]
      ? actorLabel + ' terakhir menyuapi Miso dengan ' + fish[last.fish].name + '.'
      : actorLabel + ' terakhir merawat Miso.'
    : 'Miso menunggu ditemani.'
  dialog(
    'pet',
    'Peliharaan kita',
    `<div class="stack pet-panel">
    <div class="cat-nook pose-${frame}">${catArt(frame)}<strong>Miso</strong></div>
    <p class="textcenter" aria-live="polite">${recent ? captions[last.task] : summary}</p>
    ${
      heldFish !== null
        ? button(
            'feedFish:' + turn + '-' + heldFish,
            'Suapi ' +
              fish[heldFish].name +
              ' (+' +
              fish[heldFish].eat +
              ' kenyang, +' +
              fish[heldFish].play +
              ' senang)',
            'gold',
          )
        : ''
    }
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
    ${
      nearMiso && book.bag.some(Boolean)
        ? button('feedMenu', heldFish !== null ? 'Pilih ikan lain dari kantong' : 'Suapi ikan dari kantong', heldFish !== null ? '' : 'gold')
        : ''
    }
    </div>`,
  )
}

// Only the line and float live in map coordinates. The controls stay at thumb
// height and the fishing tube stays readable at every camera scale.
export function fishing({ state, role, button, perform, chime, overlay, save }) {
  const { total: round, rod: tier } = fishingBook(state, role)
  const rod = rods[tier]
  overlay.innerHTML = `<section class="angling" aria-label="Memancing di dermaga" data-cast="ready">
    <header><div class="tile rod-name"><i class="rod-art" style="--tier:${tier}"></i>${rod.name}</div>
    <button class="close" aria-label="Berhenti memancing" data-act="close">×</button></header>
    <div class="reel-gauge" aria-hidden="true">
      <div class="rod-side"><i class="rod-art" style="--tier:${tier}"></i><i class="spool"></i></div>
      <div class="fish-tube"><div class="tube-depth">
        <div class="reel-zone" style="--height:${rod.bar * 100}%"></div>
        <div class="reel-fish">${fishArt(0)}</div>
      </div></div>
      <div class="catch-depth"><i></i></div>
      <b class="reel-percent"></b>
    </div>
    <div class="cast-hud">
      <div class="fish-instruction" role="status"></div>
      <div class="cast-actions"><button class="btn gold cast-button">Lempar kail</button>
      ${button('journalFish', 'Buku pancing')}</div>
    </div>
  </section>`
  const panel = overlay.firstElementChild
  const el = (selector) => panel.querySelector(selector)
  const control = el('.cast-button')
  const close = el('.close')
  const message = el('.fish-instruction')
  const gauge = el('.reel-gauge')
  const zone = el('.reel-zone')
  const target = el('.reel-fish')
  const fill = el('.catch-depth i')
  const percent = el('.reel-percent')
  const rig = document.createElement('div')
  rig.className = 'cast-rig'
  rig.dataset.tier = tier
  rig.setAttribute('aria-hidden', 'true')
  rig.innerHTML = `<svg width="224" height="208" viewBox="0 0 224 208" fill="none" stroke-linecap="round">
    <path class="cast-line" d="M 121 34 Q 54 36 28 112" stroke="#fff9dc" stroke-width="3"/>
    <path d="M 208 157 Q 173 56 121 34" stroke="#39212b" stroke-width="10"/>
    <path d="M 208 157 Q 173 56 121 34" stroke="var(--shaft)" stroke-width="5"/>
    <path d="M 199 126 L 191 130 M 175 81 L 168 87 M 128 32 L 123 41" stroke="#fff098" stroke-width="6"/>
    <circle cx="186" cy="132" r="12" fill="#ffc864" stroke="#422733" stroke-width="5"/>
    <circle cx="186" cy="132" r="5" fill="#955547"/>
  </svg><i class="cast-float"><b>!</b></i>`
  const controller = new AbortController()
  const { signal } = controller
  let phase,
    index,
    timer,
    frame,
    previous,
    reel,
    pointer,
    space = false
  function grip() {
    return pointer != null || space
  }
  function release() {
    pointer = null
    space = false
    panel.classList.remove('pulling')
  }
  function set(next, text, label) {
    phase = panel.dataset.cast = rig.dataset.cast = next
    message.textContent = text
    control.textContent = label
    control.disabled = next === 'waiting' || next === 'saving'
    close.disabled = next === 'saving'
  }
  function reset(text) {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    release()
    set('ready', text, 'Lempar kail')
  }
  function draw() {
    zone.style.transform = 'translate3d(0,-' + (reel.bottom * 100).toFixed(3) + '%,0)'
    target.style.transform = 'translate3d(0,-' + (reel.target * 100).toFixed(3) + '%,0)'
    fill.style.transform = 'scaleY(' + reel.progress.toFixed(4) + ')'
    const value = Math.floor(reel.progress * 100) + '%'
    if (percent.textContent !== value) percent.textContent = value
    const grade = reel.progress < 0.35 ? 'low' : reel.progress < 0.7 ? 'mid' : 'high'
    if (gauge.dataset.grade !== grade) gauge.dataset.grade = grade
    gauge.classList.toggle('tracking', reel.inside)
  }
  async function land() {
    release()
    set('saving', 'Ikan terangkat dari air!', 'Menyimpan…')
    const jump = document.createElement('div')
    jump.className = 'fish-jump'
    jump.innerHTML = fishArt(index)
    jump.addEventListener('animationend', () => jump.remove(), { once: true })
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) rig.append(jump)
    try {
      const book = await save({ type: 'fish', scene: 'strand', round, fish: index })
      if (signal.aborted) return
      chime([659, 784, 1047])
      set('landed', '', 'Lempar lagi')
      const item = fish[index]
      message.innerHTML = `<div class="caught rarity-${index}">${fishArt(index)}
        <div><strong>${item.name}</strong><span>${item.rarity} · ${item.price} koin</span>
        <small>Kantong ${book.bag[index]} · Buku ${book.counts[index]}</small></div></div>`
      control.insertAdjacentHTML('afterend', button('holdFish:' + index, 'Pegang'))
    } catch (error) {
      if (!signal.aborted) set('retry', error.message, 'Simpan lagi')
    }
  }
  function tick(time) {
    if (phase !== 'reel') return
    const progress = advanceReel(reel, (time - previous) / 1000, grip())
    previous = time
    draw()
    if (progress >= 1) return void land()
    if (progress <= 0) return reset('Ikan lolos. Tahan untuk naik, lepas untuk turun.')
    frame = requestAnimationFrame(tick)
  }
  function cast() {
    if (phase === 'ready') {
      set('waiting', 'Perhatikan pelampung di sebelah kiri dermaga.', 'Menunggu…')
      timer = setTimeout(
        () => {
          index = rollFish(tier)
          set('bite', 'Ada yang menyambar! Segera tarik kail.', 'Tarik!')
          chime([784, 988])
          timer = setTimeout(() => reset('Umpannya terlepas. Coba lempar lagi.'), 3300)
        },
        1300 + Math.random() * 2200,
      )
    } else if (phase === 'bite') {
      clearTimeout(timer)
      reel = startReel(index, tier)
      target.firstElementChild.style.setProperty('--fish', index)
      set(
        'reel',
        'Jaga ikan di zona hijau. Tahan untuk naik, lepas untuk turun.',
        'Tahan untuk naik',
      )
      draw()
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    } else if (phase === 'retry') void land()
    else if (phase === 'landed') perform('fishDock')
  }
  control.onclick = cast
  panel.onpointerdown = (event) => {
    if (phase !== 'reel' || !event.isPrimary || event.button !== 0 || close.contains(event.target))
      return
    event.preventDefault()
    panel.setPointerCapture(event.pointerId)
    pointer = event.pointerId
    panel.classList.add('pulling')
  }
  panel.onpointerup =
    panel.onpointercancel =
    panel.onlostpointercapture =
      (event) => {
        if (pointer !== event.pointerId) return
        pointer = null
        panel.classList.toggle('pulling', grip())
      }
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.code !== 'Space' || event.target === close || event.target.closest?.('[data-act]'))
        return
      event.preventDefault()
      if (event.repeat) return
      if (phase !== 'reel') return cast()
      space = true
      panel.classList.add('pulling')
    },
    { signal },
  )
  document.addEventListener(
    'keyup',
    (event) => {
      if (event.code !== 'Space') return
      space = false
      panel.classList.toggle('pulling', grip())
    },
    { signal },
  )
  window.addEventListener('blur', release, { signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden && ['waiting', 'bite', 'reel'].includes(phase))
        reset('Kail sudah diangkat. Lempar lagi saat siap.')
    },
    { signal },
  )
  reset('Saat pelampung tenggelam, tarik kailmu.')
  control.focus({ preventScroll: true })
  return {
    attach(map) {
      map.querySelector('.actor:not(.partner)').append(rig)
    },
    stop() {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      controller.abort()
      rig.remove()
      panel.remove()
    },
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
