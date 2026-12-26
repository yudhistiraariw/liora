import { bagDialog, canTravel, chosenFish, renderHotbar } from './bag.js'
import { inspectBoathouse, saleAction, saleOffer, toolShop } from './boathouse.js'
import { fishing, journal, feedMenu, petRoom, playWithCat } from './shore.js'
import { care, fishingBook, petAt } from './companions.js'
import { villagePlaces, district, homes, worldSize } from './district.js'
import { face, moods } from './faces.js'
import { Music, arrangement } from './music.js'
import { visitor } from './visitor.js'
import { walk } from './walk.js'
import { climate, watchWeather, chooseWeather, renderWeatherStatus } from './climate.js'
import { careOptions, startCare } from './care.js'
import { beach, frames, beachReward } from './coast.js'
import { tool, frameNames } from './art.js'
import { animateScenery, rainLayer } from './weather.js'
import { byCount, messages, maxStems, layout, appendStem } from './bouquet.js'
import { flowers, places, formats } from './flowers.js'
import { emptyGame, apply, price, clamp, active, stage, grow, growthArt, coinsOf } from './game.js'
import { loadPicture, sprite, blossom, money, icon, paint, headPoint, photo } from './art.js'

const $ = (sel) => document.querySelector(sel)
const world = $('#world')
const hud = $('#hud')
const overlay = $('#overlay')
const air = $('#air')
const textButton = (act, label, style = '') =>
  '<button class="btn ' + style + '" data-act="' + act + '">' + label + '</button>'
const wayIcon = (id) =>
  typeof id === 'number'
    ? sprite(id)
    : '<i aria-hidden="true" class="sprite way-icon ' + id + '-icon"></i>'
const box = (act, id, label = '', style = '') =>
  '<button class="tile ' + style + '" data-act="' + act + '">' + wayIcon(id) + label + '</button>'
const square = (act, name, title) =>
  '<button class="tile square" aria-label="' +
  title +
  '" data-act="' +
  act +
  '">' +
  icon(name) +
  '</button>'
const chip = (act, label, selected = false) =>
  '<button class="chip ' +
  (selected ? 'selected' : '') +
  '" data-act="' +
  act +
  '">' +
  label +
  '</button>'
const get = (k, fallback) => JSON.parse(localStorage.getItem('liora.' + k) || 'null') ?? fallback
const set = (k, v) => localStorage.setItem('liora.' + k, JSON.stringify(v))
const randomId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
let account = get('account', null)
let paired = !!account && get('online', false)
let state = paired ? emptyGame() : get('solo', emptyGame())
let role = paired ? account.role : get('role', 'sender')
let scene = role === 'sender' ? 'town' : 'room'
let sound = get('sound', true)
const audio = new Music(sound, get('levels', {}))
let offset = 0
let busy = false
let toastTimer,
  ride,
  screen = '',
  current,
  chosen = -1,
  page = 0,
  draft,
  lastMinute
const localFile = location.protocol === 'file:'
const android = location.pathname === '/app/index.html'
document.documentElement.classList.toggle('android', android)
const lightMode = () => get('light', android)
document.documentElement.classList.toggle('light-mode', lightMode())
let draftKind = 0,
  variety = 0,
  stems = []
const now = () => Date.now() + offset
const isNight = () => climate().night
const activity = () => ({ state, dialog, button: textButton, chime, receiver: !sender(), perform })
const giftById = (id) => state.gifts.find((g) => g.id === id)
const currentGift = () => grow(structuredClone(giftById(current)), now())
const received = () => state.gifts.filter((g) => g.opened && g.stems.some(active))
const sealed = () => state.gifts.filter((g) => !g.opened)
const sender = () => role === 'sender'
const roleName = () => (sender() ? 'Pengirim' : 'Penerima')
const solo = () => !paired
const galleryId = () => (paired ? account.token : 'solo')

function toast(text) {
  const el = $('#toast')
  el.textContent = text
  el.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800)
}
const chime = (notes = [659, 880]) => audio.chime(notes)
const updateMusic = () => audio.update(arrangement(scene, screen, climate()))
function mixer() {
  const levels = [
    ['music', 'Musik'],
    ['rain', 'Hujan & percikan'],
    ['effects', 'Efek permainan'],
  ]
  dialog(
    'mixer',
    'Musik dan suara',
    '<div class="stack mixer">' +
      textButton(
        'sound',
        icon(sound ? 'sound' : 'mute', 24) + (sound ? 'Suara aktif' : 'Suara mati'),
        sound ? 'gold' : '',
      ) +
      levels
        .map(
          ([key, title]) =>
            '<label>' +
            title +
            '<output>' +
            audio.levels[key] +
            '%</output><input type="range" aria-label="' +
            title +
            '" data-level="' +
            key +
            '" min="0" max="100" value="' +
            audio.levels[key] +
            '"></label>',
        )
        .join('') +
      '<p class="small">Musik berubah mengikuti tempat, waktu, dan cuaca. Suara hujan terdengar lebih pelan di dalam ruangan.</p>' +
      textButton('close', 'Selesai', 'gold') +
      '</div>',
    'menu',
  )
  overlay.querySelectorAll('[data-level]').forEach((input) => {
    input.oninput = () => {
      input.previousElementSibling.textContent = input.value + '%'
      audio.levels[input.dataset.level] = input.valueAsNumber
      set('levels', audio.levels)
      audio.volume()
    }
    input.onchange = () => {
      if (input.dataset.level === 'effects') chime()
    }
  })
}
let expression = null,
  expiry
function express(index) {
  clearTimeout(expiry)
  expression = index
  walking?.express(index)
  if (index !== null) {
    expiry = setTimeout(() => express(null), 4600)
    chime(
      [
        [523, 659, 784],
        [659, 988, 1319],
        [880, 1175],
        [494, 392, 330],
        [784, 1175],
        [392, 294],
      ][index],
    )
  }
  drawHUD()
  if (paired) sharePosition(true)
}
function reactions() {
  dialog(
    'emotes',
    'Ekspresi',
    '<div class="stack textcenter"><div class="emote-grid">' +
      moods
        .map(
          (label, i) =>
            '<button class="inset" data-act="emote:' +
            i +
            '">' +
            face(role, i) +
            label +
            '</button>',
        )
        .join('') +
      '</div><p class="small">Pasanganmu bisa melihatnya di tempat yang sama. Ekspresi hilang saat kamu berjalan.</p></div>',
  )
}
async function api(body) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  let response
  try {
    response = await fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
  } catch {
    throw new Error('Belum bisa terhubung. Cek internet lalu coba lagi.')
  } finally {
    clearTimeout(timer)
  }
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw new Error('Server pasangan belum tersedia.')
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}
function sync(data) {
  if (!paired || account.token !== data.token || data.game.version < state.version) return
  if (account.code !== data.code) {
    account.code = data.code
    set('account', account)
  }
  offset = data.now - Date.now()
  state = data.game
}
async function mutate(action) {
  if (paired) {
    sync(await api({ type: 'action', token: account.token, action }))
  } else {
    const next = get('solo', emptyGame())
    apply(next, role, action)
    set('solo', next)
    state = next
  }
  drawHUD()
}

let castSession,
  beforeCastHeld = null,
  pinnedFish = null,
  bagTab = 'pocket'
let held = null
function hold(item, redraw = true) {
  held = item
  if (item?.kind === 'fish') pinnedFish = item.id
  walking?.hold(held)
  if (redraw) drawHUD()
  if (paired) sharePosition(true)
}
function releaseEmptySlot() {
  const book = fishingBook(state, role)
  if (pinnedFish !== null && !book.bag[pinnedFish]) pinnedFish = null
  if (held?.kind === 'fish' && !book.bag[held.id]) hold(null, false)
  else if (held?.kind === 'rod' && held.tier !== book.rod) hold({ kind: 'rod', tier: book.rod }, false)
  else if (held?.kind === 'care') {
    if (role !== 'receiver') hold(null, false)
    else if (held.tier !== (state.careTool ?? 0)) hold({ kind: 'care', tier: state.careTool ?? 0 }, false)
  }
}
const shoreActivity = () => ({
  state,
  role,
  dialog,
  button: textButton,
  chip,
  now: now(),
  held,
  scene,
  perform,
  chime,
})
function openBag(tab = bagTab) {
  bagTab = tab === 'book' ? 'book' : 'pocket'
  return bagDialog({ ...shoreActivity(), tab: bagTab })
}
function endFishing(keepHeld = false) {
  if (!castSession) return
  castSession.stop()
  castSession = null
  $('#game').classList.remove('casting')
  const restore = beforeCastHeld
  beforeCastHeld = null
  if (!keepHeld && held?.kind === 'rod') {
    if (restore?.kind === 'rod') {
      hold({ kind: 'rod', tier: fishingBook(state, role).rod }, false)
    } else if (restore?.kind === 'fish' && fishingBook(state, role).bag[restore.id]) {
      hold(restore, false)
    } else if (restore?.kind === 'care' && role === 'receiver') {
      hold({ kind: 'care', tier: state.careTool ?? 0 }, false)
    } else {
      hold(null, false)
    }
  }
}
async function saveFish(action) {
  busy = true
  try {
    if (fishingBook(state, role).total === action.round) await mutate(action)
    const book = fishingBook(state, role)
    if (book.total !== action.round + 1 || book.last !== action.fish)
      throw Error('Ronde sudah berubah. Periksa Buku Pancing.')
    return book
  } finally {
    busy = false
  }
}

function castAtDock() {
  const prev = castSession ? beforeCastHeld : held ? { ...held } : null
  endFishing(true)
  beforeCastHeld = prev
  walking.reset()
  express(null)
  screen = 'fishing'
  world.inert = hud.inert = true
  $('#game').classList.add('casting')
  walking.faceSea()
  hold({ kind: 'rod', tier: fishingBook(state, role).rod }, false)
  castSession = fishing({ ...shoreActivity(), overlay, save: saveFish })
  castSession.attach(walking.map)
}

function dialog(id, title, content, back = 'close', cls = '') {
  endFishing()
  if (screen !== id) $('#toast').classList.remove('show')
  walking?.reset()
  world.hidden = false
  air.hidden = false
  screen = id
  updateMusic()
  overlay.innerHTML =
    '<div class="veil"><section class="panel ' +
    cls +
    '" role="dialog" aria-modal="true" aria-labelledby="title">' +
    '<header><h1 id="title">' +
    title +
    '</h1><button aria-label="Tutup" class="close" data-act="' +
    back +
    '">×</button></header>' +
    '<div class="scroll">' +
    content +
    '</div></section></div>'
  world.inert = hud.inert = true
}
function close() {
  endFishing()
  $('#toast').classList.remove('show')
  if (ride) {
    cancelAnimationFrame(ride.frame)
    ride.stopEffects()
  }
  ride = null
  screen = ''
  world.hidden = false
  air.hidden = false
  overlay.innerHTML = ''
  world.inert = hud.inert = false
  drawScene()
}

function clock() {
  const stamp = new Date()
  return (
    String(stamp.getHours()).padStart(2, '0') + ':' + String(stamp.getMinutes()).padStart(2, '0')
  )
}
function drawHUD() {
  releaseEmptySlot()
  const town = scene === 'town'
  const sky = climate()
  const game = $('#game')
  if (game.dataset.phase !== sky.phase) game.dataset.phase = sky.phase
  if (game.dataset.weather !== sky.weather) game.dataset.weather = sky.weather
  const overcast = sky.overcast ? 'yes' : 'no'
  if (game.dataset.overcast !== overcast) game.dataset.overcast = overcast
  if (ride?.compact) ride.art = routeArt().src
  updateMusic()
  const weatherButton =
    '<button class="tile forecast" data-act="weather" aria-label="Cuaca lokal · ' +
    sky.label +
    '"><span class="sky-icon"></span>' +
    sky.label +
    '</button>'
  let outside =
    !sender() && scene === 'room'
      ? '<button class="tile outside" data-act="walk:town">' + sprite(2, 32) + 'Keluar</button>'
      : ''
  const balance = coinsOf(state, role)
  const tools =
    '<button aria-label="Dompet ' +
    balance +
    ' koin · Buka tas" class="tile cash" data-act="bag:pocket">' +
    sprite(6) +
    balance +
    '</button>' +
    square('sound', sound ? 'sound' : 'mute', sound ? 'Matikan suara' : 'Aktifkan suara') +
    square('menu', 'gear', 'Pengaturan')
  const profile =
    '<button class="tile profile" data-act="role">' +
    face(role, expression) +
    '<span class="name">' +
    roleName() +
    '<span class="clock">' +
    icon('clock', 16) +
    clock() +
    '</span></span><i class="arrow"></i></button>'
  const walkTo = (target, id, label, style = '') => box('walk:' + target, id, label, style)
  const toVillage = walkTo('plaza', 'hall', 'Ke Desa')
  const villageExit = walkTo('plaza', 'hall', 'Keluar')
  const homeExit = walkTo('town', 2, 'Keluar')
  let title = sender() ? 'Kamar Dia' : 'Kamarku'
  let actions = sender()
    ? homeExit + box('list', 7, 'Hadiahku')
    : box('list', 4, 'Hadiah' + (sealed().length ? ' (' + sealed().length + ')' : ''), 'gold') +
      box('flowers', 7, 'Bungaku') +
      box('gallery', 8, 'Galeri')
  if (town) {
    title = 'Bukit Liora'
    if (sender())
      outside = '<button class="tile outside beach-trip" data-act="walk:strand">Pantai</button>'
    actions =
      (sender()
        ? walkTo('job', 0, '<span>Antar<span class="long"> Pesanan</span></span>', 'gold')
        : walkTo('strand', 'rod', 'Pantai', 'gold')) +
      toVillage +
      walkTo('visit', 2, sender() ? 'Kamar' : 'Pulang')
  } else if (scene === 'plaza') {
    title = 'Desa Liora'
    actions =
      box('atlas', 'atlas', 'Peta Desa') +
      walkTo('florist', 1, 'Toko Bunga', 'gold') +
      walkTo('town', 2, 'Ke Bukit')
  } else if (scene === 'strand') {
    title = 'Pantai Seruni'
    outside = '<button class="tile outside" data-act="walk:boathouse">Pondok</button>'
    actions =
      walkTo('fishDock', 'rod', 'Mancing', 'gold') +
      walkTo('pet', 'kitty', 'Miso') +
      walkTo('town', 2, 'Ke Bukit')
  } else if (scene === 'boathouse') {
    title = 'Pondok Pancing'
    outside = '<button class="tile outside" data-act="walk:strand">Ke Pantai</button>'
    actions =
      walkTo('fishChest', 'chest', 'Peti') +
      walkTo('darmo', 'darmo', 'Sapa', 'gold') +
      walkTo('rodRack', 'rod', 'Joran')
  } else if (scene === 'florist') {
    title = 'Toko Bunga'
    actions =
      villageExit +
      walkTo('counter', 7, sender() ? 'Pilih Bunga' : 'Alat & Bingkai', 'gold') +
      box('browse', 'book', 'Arti Bunga')
  } else if (scene === 'bakery') {
    title = 'Toko Roti'
    actions =
      villageExit +
      walkTo('menuBread', 'bread', 'Cicipi', 'gold') +
      walkTo('cat', 'kitty', 'Sapa Kucing')
  } else if (scene === 'hall') {
    title = 'Balai Desa'
    actions = villageExit + walkTo('board', 'book', 'Papan Desa', 'gold') + box('pair', 4, 'Berdua')
  } else if (scene === 'cottage') {
    title = sender() ? 'Rumahku' : 'Rumah Dia'
    actions =
      homeExit +
      walkTo('journal', 'book', 'Hadiah') +
      (sender() ? walkTo('job', 0, 'Antar', 'gold') : '')
  } else if (scene === 'desk') title = 'Meja Bunga'
  if (scene === 'desk')
    actions =
      box('back-room', 2, 'Kamar') +
      (sender()
        ? box('list', 7, 'Hadiahku')
        : box('flowers', 7, 'Bungaku') + box('gallery', 8, 'Galeri'))
  hud.innerHTML =
    '<div class="head">' +
    profile +
    '<div class="tools">' +
    tools +
    '</div></div>' +
    weatherButton +
    (scene === 'desk'
      ? ''
      : '<button class="tile emotions" data-act="emotes" aria-label="Ekspresi" title="Ekspresi">' +
        face(role, expression ?? 0) +
        '</button>' +
        renderHotbar({ state, role, held, pinnedFish })) +
    outside +
    '<div class="sign"><i></i><i></i>' +
    title +
    '</div><nav class="dock">' +
    actions +
    '</nav>'
  lastMinute = clock()
}
let walking, sceneKey, stopDesk
function drawScene() {
  drawHUD()
  const night = isNight()
  const key = role + scene + night + (android && lightMode())
  if (key !== sceneKey) {
    walking?.destroy()
    walking = null
    stopDesk?.()
    sceneKey = key
    const from = world.dataset.scene
    world.dataset.scene = scene
    if (scene === 'desk') {
      world.innerHTML = '<div class="scenery room ' + (night ? 'night' : '') + '"></div>'
      stopDesk = animateScenery(world.firstElementChild, 'desk', night)
    } else {
      walking = walk(
        world,
        scene,
        role,
        night,
        (action) => {
          if (!busy && !screen) perform(action)
        },
        () => express(null),
        from,
      )
      walking.hold(held)
      if (scene === 'strand') {
        if (castSession) {
          walking.faceSea()
          castSession.attach(walking.map)
        }
        const basket = walking.map.querySelector('.landmark.pet')
        basket.innerHTML = '<span class="cat-art beach-cat" aria-hidden="true"></span>'
      }
      if (from && from !== scene) walking.map.classList.add('arriving')
      if (expression !== null) walking.express(expression)
    }
    air.innerHTML =
      scene === 'town' || scene === 'plaza'
        ? Array.from(
            { length: 18 },
            (_, i) =>
              '<i class="petal" style="--x:' +
              (((i * 47) % 110) - 12) +
              '%;--t:' +
              (8 + (i % 6)) +
              's;--d:-' +
              i * 1.317 +
              's"></i>',
          ).join('')
        : ''
  }
  if (scene !== 'room' && scene !== 'desk') return
  const gifts = received().sort((a, b) => a.place - b.place)
  page = clamp(page, 0, Math.max(0, Math.ceil(gifts.length / 3) - 1))
  const visible = gifts.slice(page * 3, page * 3 + 3)
  const pending = sealed().length && !sender()
  const desk = scene === 'desk'
  world.querySelectorAll('.table,.pages,.waiting,.message,.on-desk').forEach((el) => el.remove())
  const stand = document.createElement('div')
  stand.className = desk ? 'table' : 'on-desk'
  if (desk) world.append(stand)
  else {
    walking.map.append(stand)
    $('.landmark.desk').classList.toggle('has-plants', !!visible.length)
  }
  visible.forEach((g, i) => {
    const position =
      visible.length === 1
        ? [21, 50, 79][g.place]
        : visible.length === 2
          ? [28, 72][i]
          : [17, 50, 83][i]
    const el = document.createElement('button')
    el.className = 'vase'
    el.dataset.act = 'see:' + g.id
    el.setAttribute('aria-label', 'Lihat ' + formats[g.kind])
    el.style.left = position + '%'
    el.innerHTML = '<canvas width="360" height="360"></canvas>'
    stand.append(el)
    paint(el.firstElementChild, grow(structuredClone(g), now()))
  })
  if (!visible.length && !pending && desk) {
    const msg = sealed().length
      ? 'Hadiahmu menunggu dibuka.'
      : sender()
        ? 'Kirim bunga pertama untuknya.'
        : 'Bunga yang kamu terima akan tumbuh di sini.'
    world.insertAdjacentHTML(
      'beforeend',
      '<div class="message stack textcenter"><h2>' +
        msg +
        '</h2>' +
        (sender()
          ? textButton('back-room', 'Kembali ke kamar', 'gold')
          : solo()
            ? textButton('switch', 'Jadi pengirim', 'gold')
            : textButton('pair', 'Pasangan')) +
        '</div>',
    )
  }
  if (gifts.length > 3)
    world.insertAdjacentHTML(
      'beforeend',
      '<div class="pages center">' +
        chip('prev', '‹') +
        '<b>' +
        (page + 1) +
        ' / ' +
        Math.ceil(gifts.length / 3) +
        '</b>' +
        chip('next', '›') +
        '</div>',
    )
  if (pending)
    world.insertAdjacentHTML(
      'beforeend',
      '<button class="waiting tile gold" data-act="list">' +
        sprite(4, 50) +
        ' Hadiah baru</button>',
    )
}

function roleDialog() {
  dialog(
    'role',
    'Pemain',
    '<div class="stack textcenter"><div>' +
      '<div class="character-card ' +
      role +
      '">' +
      face(role, expression) +
      '<span class="mini-walk" aria-hidden="true"></span></div>' +
      '</div><h2>' +
      roleName() +
      '</h2><p>' +
      (paired
        ? 'Kamu bermain dalam sesi pasangan.'
        : 'Coba dua peran di perangkat ini. Kirim bunga, lalu ganti peran untuk membuka hadiahnya.') +
      '</p>' +
      (solo() ? textButton('switch', 'Jadi ' + (sender() ? 'penerima' : 'pengirim'), 'gold') : '') +
      textButton('pair', sprite(4, 35) + ' Main berdua') +
      '</div>',
  )
}
function menu() {
  dialog(
    'menu',
    'Pengaturan',
    '<div class="stack">' +
      textButton('weather', 'Cuaca lokal') +
      textButton('role', 'Peran pemain') +
      textButton('pair', 'Main berdua') +
      textButton('mixer', 'Musik dan suara') +
      textButton('light', 'Mode ringan · ' + (lightMode() ? 'Aktif' : 'Nonaktif')) +
      textButton('guide', 'Cara bermain') +
      (android
        ? '<p class="small textcenter">Liora · Android 12.0.0</p>'
        : '<div class="center small"><a target="_blank" rel="noopener" href="' +
          (localFile ? 'public/' : '') +
          'karakter.html">Lembar karakter</a> · <a target="_blank" rel="noopener" href="' +
          (localFile ? 'public/' : '') +
          'pemandangan.html">Pemandangan</a></div>' +
          (localFile
            ? '<a href="Konsep.md">Catatan desain</a>'
            : '<div class="center small"><a href="/konsep" target="_blank">Catatan desain</a> · <a href="/unduh" download>Unduh proyek</a></div>')) +
      '</div>',
  )
}
function guide() {
  dialog(
    'guide',
    'Cara bermain',
    '<div class="stack"><h3>Jalan-jalan</h3><p>Ketuk jalan atau lantai untuk berjalan. Geser joystick kiri bawah, atau tekan WASD atau tombol panah. Setiap perpindahan tempat melewati pintu, gerbang, atau jalan setapak tanpa lompatan instan. Di Bukit Liora, pintu kuning menuju rumah pengirim, pintu hati menuju kamar penerima, jalur barat laut ke Pantai Seruni, dan jalan selatan ke Desa Liora. Di Desa Liora, Peta Desa membantu mengarahkan langkah ke tujuan. Tombol E membuka interaksi di dekatmu.</p>' +
      '<h3>1. Bilah alat & Tas</h3><p>Gunakan bilah alat di bawah layar untuk memegang joran, alat rawat bunga (penerima), atau ikan hasil tangkapan. Ketuk ikon Tas atau dompet koin di kanan atas untuk melihat Kantong dan Buku Pancing pribadimu. Pasangan di tempat yang sama bisa melihat benda yang sedang kamu pegang.</p>' +
      '<h3>2. Pantai Seruni & Pondok Pancing</h3><p>Di dermaga Pantai Seruni, lempar kail dan tunggu pelampung tenggelam lalu tarik. Tahan layar atau Spasi untuk menjaga ikan di zona hijau hingga penuh. Masuk ke Pondok Pancing di sisi barat pantai untuk menyapa Pak Darmo, menjual ikan di Peti Jual, dan meningkatkan joranmu.</p>' +
      '<h3>3. Miso, kucing bersama</h3><p>Sapa Miso di teras Pantai Seruni atau di rumah untuk merawatnya. Pegang ikan lalu sapa Miso untuk langsung menyuapinya dengan bonus kenyang dan senang lebih besar.</p>' +
      '<h3>4. Antar pesanan & kirim bunga</h3><p>Sebagai pengirim, dekati motor di Bukit Liora atau meja pesanan di rumahmu untuk mengantar pesanan. Koin dari kurir dan jual ikan bisa dipakai membeli bunga di Toko Bunga Desa Liora serta meningkatkan joran.</p>' +
      '<h3>5. Rawat bunga, alat rawat & kenangan</h3><p>Sebagai penerima, buka hadiah di kamar lalu rawat air, tanah, dan cahayanya. Koin hasil jual ikanmu bisa dipakai di kasir Toko Bunga untuk meningkatkan Alat Rawat hingga Embun Liora (membuka Rawat Ringkas dan penyiraman pot anti-tergenang). Saat hujan, kumpulkan kelopak dan embun di sisi timur Pantai Seruni.</p>' +
      '<h3>6. Ekspresi dan suara</h3><p>Ketuk wajah di kanan bawah untuk menunjukkan ekspresi ke pasangan di tempat yang sama. Atur volume musik, hujan, dan efek di Pengaturan.</p>' +
      textButton('close', 'Mengerti', 'gold') +
      '</div>',
    'menu',
  )
}
function pairDialog() {
  if (localFile)
    return dialog(
      'pair',
      'Main berdua',
      '<p>Mode ini perlu server bersama. Jalankan server sesuai petunjuk dalam Konsep.md, lalu buka alamat yang sama dari dua browser.</p>',
    )
  let text
  if (paired) {
    text = account.code
      ? '<p>Kirim kode sekali pakai ini hanya ke pasanganmu. Di HP kedua, buka <b>Main berdua</b> dan masukkan kodenya.</p><div class="inset code pixel">' +
        account.code +
        '</div>' +
        textButton('copy', 'Salin kode', 'gold')
      : '<h2>' +
        (offline ? 'Menyambungkan ulang…' : 'Sudah terhubung') +
        '</h2><p>Peranmu sebagai ' +
        roleName().toLowerCase() +
        '. Hadiah dan kondisi bunga tersimpan di server ini.</p>'
    text += textButton('leave', 'Buka permainan solo')
  } else if (account)
    text =
      '<p>Sesi pasanganmu tersimpan di perangkat ini.</p>' +
      textButton('resume', 'Lanjut main berdua', 'gold')
  else
    text =
      '<p>Satu orang membuat kode. Pasangannya memasukkan kode yang sama di HP kedua. Kalian bisa bermain dari kota yang berbeda.</p>' +
      textButton('create', 'Buat kode sebagai pengirim', 'gold') +
      '<div class="invite-divider">atau</div><label for="invite">Sudah punya kode dari pasangan?</label><input id="invite" maxlength="10" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Kode pasangan">' +
      textButton('join', 'Gabung sebagai penerima', 'rose') +
      (android ? chip('close', 'Main solo dulu') : '')
  dialog(
    'pair',
    android ? 'Liora · Main berdua' : 'Main berdua',
    '<div class="stack textcenter pairing"><div class="pair-art">' +
      face('sender', 0) +
      sprite(4, 65) +
      face('receiver', 1) +
      '</div>' +
      text +
      '<p class="subtle">Progres solo terpisah. Sesi dan foto tersimpan di perangkat ini. Menghapus data ' +
      (android ? 'aplikasi' : 'situs') +
      ' bisa menghilangkan aksesmu.</p></div>',
  )
}
async function connect(type) {
  const code = $('#invite')?.value.trim().toUpperCase()
  if (type === 'join' && !/^[0-9A-F]{10}$/.test(code))
    return toast('Masukkan 10 karakter kode pasangan.')
  const button = $('[data-act="' + type + '"]')
  const original = button?.textContent
  if (button) {
    button.disabled = true
    button.textContent = 'Menyambungkan…'
  }
  let data
  try {
    data = await api({
      type: type === 'resume' ? 'read' : type,
      token: account?.token,
      code,
    })
  } finally {
    if (button) {
      button.disabled = false
      button.textContent = original
    }
  }
  offline = false
  account = { token: data.token, role: data.role, code: data.code }
  set('account', account)
  role = data.role
  paired = true
  state = emptyGame()
  sync(data)
  set('online', true)
  changeRole()
  if (account.code) pairDialog()
  else if (type === 'join') toast('Kalian sudah terhubung!')
}
function changeRole() {
  held = null
  pinnedFish = null
  beforeCastHeld = null
  clearTimeout(expiry)
  expression = null
  scene = sender() ? 'town' : 'room'
  page = 0
  current = null
  customLayout = false
  stems = []
  draft = null
  close()
}

const targets = ['biru', 'merah', 'kuning']
let target = 0
function job(repeat = false) {
  if (!repeat) target = Math.floor(Math.random() * 3)
  dialog(
    'job',
    'Antar Pesanan',
    '<div class="stack textcenter"><div>' +
      sprite(0, 102) +
      '</div><h2>Rumah berpagar ' +
      targets[target] +
      '</h2>' +
      '<p>Motor melaju otomatis. Ketuk <b>Rem</b> sedikit sebelum mencapai tanda panah di depan pagar ' +
      targets[target] +
      '.</p>' +
      '<div class="center inset">Upah ' +
      money(10) +
      ' + tip hingga ' +
      money(5) +
      '</div>' +
      textButton('start', 'Berangkat', 'gold') +
      '</div>',
  )
  routeArt()
    .decode()
    .catch(() => {})
}
function routeArt() {
  const { night, overcast } = climate()
  return loadPicture(
    'v6-street-' + (overcast ? (night ? 'storm' : 'rain') : night ? 'night' : 'day'),
  )
}
async function startRide() {
  await Promise.all([routeArt().decode(), loadPicture('rider').decode()])
  screen = 'ride'
  world.hidden = true
  air.hidden = true
  drawHUD()
  overlay.innerHTML =
    '<div class="road"><div class="street"></div><div class="lane"></div><div class="headlamp"></div><img alt="" class="bike" src="img/rider.png"><div class="route-tag">Pagar ' +
    targets[target] +
    '<div class="progress"><i></i></div></div><button class="btn gold brake" data-act="brake">Rem</button></div>'
  const road = $('.road')
  const compact = android && lightMode()
  const street = $('.street')
  road.classList.toggle('compact-road', compact)
  const stopRain = rainLayer(road, 'road')
  const speed = 0.37 + Math.random() * 0.07
  ride = {
    speed,
    street,
    compact,
    art: routeArt().src,
    progress: $('.progress i'),
    trip: state.trips,
    start: performance.now(),
    duration: 12 + Math.random() * 4,
    elapsed: 0,
  }
  const lane = $('.lane')
  for (let i = 0; i < 3; i++) {
    const key = (target + i + 1) % 3
    lane.insertAdjacentHTML(
      'beforeend',
      '<div class="gate gate' +
        key +
        '">' +
        '<i></i>'.repeat(7) +
        (key === target ? '<b></b>' : '') +
        '</div>',
    )
  }
  const currentRide = ride
  const resize = new ResizeObserver(([entry]) => {
    currentRide.width = entry.contentRect.width
    currentRide.height = entry.contentRect.height
  })
  currentRide.width = road.clientWidth
  currentRide.height = road.clientHeight
  resize.observe(road)
  currentRide.stopEffects = () => {
    resize.disconnect()
    stopRain()
  }
  ride.gates = [...lane.children]
  drive(performance.now())
}
function drive(t) {
  const stop = ride.stop
  let elapsed = Math.max(0, (t - ride.start) / 1000)
  if (stop != null) {
    const dt = Math.min(elapsed - stop, 1.4)
    elapsed = stop + dt - (dt * dt) / 2.8
  }
  ride.elapsed = elapsed
  const { width, height } = ride
  const unit = Math.min(height, width * 1.3)
  const targetX = width * 0.29 + (ride.duration - elapsed) * unit * ride.speed
  // Scroll the tiled street on the compositor, wrapping by exactly one tile.
  const period = height * (672 / 320)
  if (
    ride.period !== period ||
    ride.viewport !== width ||
    (ride.compact && ride.sky !== ride.art)
  ) {
    ride.viewport = width
    if (ride.compact) ride.sky = ride.art
    ride.period = period
    if (ride.compact) {
      const source = ride.art
      const tiles = Array.from({ length: Math.ceil(width / period) + 2 }, () => {
        const tile = new Image()
        tile.alt = ''
        tile.src = source
        tile.style.width = period + 'px'
        return tile
      })
      ride.street.replaceChildren(...tiles)
    }
    ride.street.style.width = 'calc(100% + ' + (period + 1) + 'px)'
  }
  const shift = targetX - height * (452 / 320)
  ride.street.style.transform =
    'translate3d(' + (shift - Math.ceil(shift / period) * period).toFixed(2) + 'px,0,0)'
  ride.progress.style.transform = 'scaleX(' + Math.min(elapsed / ride.duration, 1) + ')'
  ride.gates.forEach((gate, i) => {
    const x = targetX - (2 - i) * height * (336 / 320)
    gate.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)'
  })
  if ((stop != null && t - ride.start >= (stop + 1.4) * 1000) || elapsed >= ride.duration + 1) {
    const difference = Math.abs(ride.duration - elapsed)
    ride.tip = difference < 0.21 ? 5 : difference < 0.55 ? 2 : 0
    ride.finished = true
    finishRide()
    return
  }
  ride.frame = requestAnimationFrame(drive)
}
async function finishRide() {
  ride.stopEffects()
  const { tip, trip } = ride
  try {
    await mutate({ type: 'pay', tip, trip })
  } catch (e) {
    toast(e.message)
    dialog(
      'pay',
      'Ambil upah',
      '<div class="center">' + textButton('pay', 'Coba lagi', 'gold') + '</div>',
    )
    return
  }
  ride = null
  chime([523, 659, 784, 1047])
  dialog(
    'result',
    'Pesanan sampai!',
    '<div class="stack textcenter"><div>' +
      sprite(6, 82) +
      '</div><h2>' +
      (tip === 5
        ? 'Pas di depan rumah!'
        : tip
          ? 'Hampir tepat!'
          : 'Pelanggan sudah menerima bunga.') +
      '</h2><div class="inset stack"><div class="split">Upah dasar ' +
      money(10) +
      '</div><div class="split">Tip ' +
      money(tip) +
      '</div><div class="split"><b>Saldo sekarang</b>' +
      money(state.coins) +
      '</div></div>' +
      textButton('close', 'Selesai', 'gold') +
      textButton('job', 'Antar lagi') +
      '</div>',
  )
}
function brake() {
  if (!ride || ride.stop != null || ride.finished) return
  if (ride.duration - ride.elapsed > 2.1) {
    toast('Masih jauh. Tunggu tanda panah di pagar ' + targets[target] + '.')
    return
  }
  ride.stop = ride.elapsed
  $('#toast').classList.remove('show')
  $('.brake').disabled = true
  $('.brake').textContent = 'Mengerem…'
  chime([330, 247])
}

let customLayout = false
let guideBack = 'shop'
const giftDraft = () => ({ kind: draftKind, stems, water: draftKind === 2 ? 66 : 96, stale: 0 })
function story(f, link = false) {
  const item = flowers[f]
  return (
    '<div class="story"><h3>' +
    item.name +
    '</h3><div class="subtle">' +
    item.meaning +
    (item.birth ? ' · ' + item.birth : '') +
    '</div><p>' +
    item.text +
    '</p>' +
    (link
      ? '<a href="' +
        item.source +
        '" rel="noreferrer" target="_blank" class="small">Sumber makna</a>'
      : '') +
    '</div>'
  )
}
function atlas() {
  const [w, h] = worldSize('plaza')
  const dot = ([x, y], css = '') =>
    '<i class="plan-dot ' +
    css +
    '" style="left:' +
    (x * 100) / w +
    '%;top:' +
    (y * 100) / h +
    '%"></i>'
  const partner = walking.partnerPosition
  let buttons = '',
    pins = ''
  villagePlaces.forEach(([key, title, x, y], i) => {
    const number = key.startsWith('home') ? '' : '<b>' + (i + 1) + '</b>'
    const posY = key === 'pond' ? y + 31 : key === 'town' ? y - 30 : y - 58
    const action = 'data-act="walk:' + key + '"'
    pins +=
      '<button class="place-pin" ' +
      action +
      ' aria-label="' +
      title +
      '" style="left:' +
      (x * 100) / district.width +
      '%;top:' +
      (posY * 100) / district.height +
      '%">' +
      number +
      '</button>'
    if (number) buttons += '<button ' + action + '>' + number + title + '</button>'
  })
  dialog(
    'atlas',
    'Peta Desa',
    '<div class="village-plan">' +
      pins +
      dot(walking.position.p) +
      (partner ? dot(partner, 'partner') : '') +
      '</div>' +
      '<div class="map-key"><i class="plan-dot"></i> Kamu ' +
      (partner ? '<i class="plan-dot partner"></i> Pasangan' : '') +
      '</div><div class="way-list">' +
      buttons +
      '</div>' +
      '<p class="small textcenter">Ketuk tujuan atau atap rumah untuk berjalan ke sana.</p>',
    'close',
    'atlas',
  )
}
const treats = [
  ['Roti madu', 'Roti hangat dengan sedikit madu.'],
  ['Donat beri', 'Selai berinya asam manis!'],
  ['Kue stroberi', 'Krim lembut dan stroberi segar.'],
]
function breadMenu() {
  const items = treats
    .map(([name], i) => textButton('taste:' + i, '<i class="treat n' + i + '"></i>' + name))
    .join('')
  dialog(
    'bread',
    'Toko Roti',
    '<div class="stack pastries"><p class="textcenter">Baru matang! Pilih satu untuk dicicipi gratis.</p>' +
      items +
      '</div>',
  )
}

function villageBoard() {
  const date = new Date()
  const i =
    Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000) %
    flowers.length
  const day = date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
  dialog(
    'board',
    'Papan Desa',
    '<div class="stack textcenter"><div class="subtle">' +
      day +
      '</div><h2>Bunga hari ini</h2><div>' +
      blossom(i, 92) +
      '</div>' +
      story(i, true) +
      '<p class="small">Di jalan utara ada toko roti, balai, toko bunga dan kantor pos. Ikuti gerbang Bukit ke utara untuk pulang. Di selatan ada permukiman, kolam, dan lapangan.</p>' +
      textButton('close', 'Kembali ke balai', 'gold') +
      '</div>',
  )
}
const racks = [
  { first: 0, label: 'Klasik' },
  { first: 9, label: 'Rindu' },
  { first: 17, label: 'Janji' },
]
function flowerRack(selected, cmd, kind = 0) {
  const rack = racks.findLastIndex((r) => selected >= r.first)
  const tabs = racks.map(({ first, label }, i) => chip('rack:' + first, label, i === rack)).join('')
  const first = racks[rack].first
  const slots = flowers
    .slice(first, racks[rack + 1]?.first)
    .map((f, j) => {
      const i = first + j
      return `<button class="slot ${i === selected ? 'selected' : ''}" title="${f.name}" aria-label="${f.name}" data-act="${cmd}:${i}">${blossom(i, 44, kind ? 'buds' : 'flowers')}${cmd === 'pick' ? money(f.price) : ''}</button>`
    })
    .join('')
  return '<div class="row rack-tabs">' + tabs + '</div><div class="shelf">' + slots + '</div>'
}
function countNote(gift) {
  const note = byCount(gift)
  if (!note) return ''
  const label = gift.stems.filter(active).length < note.count ? 'Saat dikirim · ' : ''
  return `<div class="stem-note"><b>${label}${note.count} tangkai · ${note.meaning}</b><p>${note.line}</p></div>`
}
function countGuide(back) {
  guideBack = back
  const fill = back === 'shop' && !draftKind && sender()
  const help =
    stems.length === maxStems
      ? 'Buketmu sudah penuh. Ketuk Urungkan di meja rangkai untuk mengurangi jumlah tangkai.'
      : 'Pilih total tangkai untuk melengkapi buket dengan ' +
        flowers[variety].name.toLowerCase() +
        '. Harga di samping adalah total buket. Koin terpakai saat dikirim.'
  const options = messages
    .map(([title, line], i) => {
      const n = i + 1
      const label = `<b>${n}</b><span><strong>${title}</strong><small>${line}</small></span>`
      if (fill && n > stems.length)
        return `<button class="count-row" data-act="fillcount:${n}">${label}${money(price(stems) + (n - stems.length) * flowers[variety].price)}</button>`
      return (
        '<div class="count-row ' +
        (fill && n === stems.length ? 'current' : '') +
        '">' +
        label +
        '</div>'
      )
    })
    .join('')
  dialog(
    'counts',
    'Makna Tangkai',
    '<div class="stack small"><p>Di Liora, semua tangkai dalam satu buket dihitung bersama, termasuk bunga yang berbeda jenis. Maknanya terinspirasi dari tradisi memberi mawar dan bisa berbeda menurut budaya.</p>' +
      (fill ? '<p class="inset">' + help + '</p>' : '') +
      '<div class="count-list">' +
      options +
      '</div>' +
      '<p>Rujukan makna mawar · <a href="https://www.singaporeflorist.com.sg/blogs/news/number-rose-meaning" target="_blank" rel="noreferrer">Singapore Florist</a> dan <a href="https://www.floweradvisor.co.id/blogs/floral-stories/buket-bunga-mawar-merah" target="_blank" rel="noreferrer">FlowerAdvisor Indonesia</a></p>' +
      textButton('backcounts', 'Kembali', 'gold') +
      '</div>',
    'backcounts',
  )
}
function browse(index) {
  if (!flowers[index]) return
  dialog(
    'browse',
    'Arti Bunga',
    '<div class="stack">' +
      flowerRack(index, 'browse') +
      '<div class="textcenter">' +
      blossom(index, 90) +
      '</div>' +
      story(index, true) +
      chip('counts:' + index, 'Makna 1–' + maxStems + ' tangkai') +
      textButton('close', 'Kembali ke toko', 'gold') +
      '</div>',
  )
}
function shop() {
  if (!sender() || scene !== 'florist') return
  const item = flowers[variety]
  const formatsUI = formats.map((f, i) => chip('format:' + i, f, draftKind === i)).join('')
  const total = price(stems)
  const action =
    stems.length === 0
      ? 'Pilih bunga'
      : total > state.coins
        ? 'Kurang ' + (total - state.coins) + ' koin'
        : 'Kirim hadiah'
  const full = draftKind === 0 && stems.length >= maxStems
  const order =
    '<div class="stack catalog"><div class="format row">' +
    formatsUI +
    '</div>' +
    flowerRack(variety, 'pick', draftKind) +
    '<div class="flowerDetail">' +
    (draftKind
      ? '<div class="growth-strip">' +
        ['buds', 'opening', 'flowers']
          .map(
            (atlas, i) =>
              '<span>' +
              blossom(variety, 50, atlas) +
              ['Kuncup', 'Mulai mekar', 'Mekar'][i] +
              '</span>',
          )
          .join('') +
        '</div>'
      : '') +
    story(variety, true) +
    '</div>' +
    (!draftKind ? chip('counts:shop', 'Makna 1–' + maxStems + ' tangkai') : '') +
    '<button class="btn gold" data-act="add" ' +
    (full ? 'disabled' : '') +
    '>' +
    (full
      ? 'Buket penuh'
      : draftKind && stems.length
        ? 'Ganti bunga'
        : draftKind
          ? 'Pilih kuncup'
          : 'Tambah tangkai') +
    (full ? '' : ' ' + money(item.price)) +
    '</button></div>'
  const bench =
    '<div class="stack bench"><div class="split"><h2>' +
    formats[draftKind] +
    '</h2>' +
    (stems.length ? chip('backrack', 'Ke rak') : '') +
    '<span class="row small">Saldo ' +
    money(state.coins) +
    '</span></div>' +
    '<div class="worktop">' +
    (stems.length
      ? '<canvas class="plant" width="540" height="540" aria-label="Rangkaian"></canvas>'
      : '<div class="placeholder">' + sprite(7, 112) + '<b>Pilih bunga di rak</b></div>') +
    '</div>' +
    countNote(giftDraft()) +
    '<div class="split small"><span>' +
    (draftKind
      ? 'Satu kuncup untuk dirawat.'
      : stems.length
        ? 'Geser bunga untuk menata.'
        : 'Isi buket hingga ' + maxStems + ' tangkai.') +
    '</span>' +
    (stems.length && !draftKind ? chip('tidy', 'Tata rapi') : '') +
    (stems.length ? chip('undo', 'Urungkan') : '') +
    '</div>' +
    '<div class="split"><span class="row">Total ' +
    money(total) +
    '</span><button class="btn gold" ' +
    (!total || total > state.coins ? 'disabled' : '') +
    ' data-act="send">' +
    action +
    '</button></div>' +
    (total > state.coins
      ? '<p class="small subtle">Antar pesanan di Bukit Liora atau jual ikan di Pondok Pancing untuk menambah koin.</p>'
      : '') +
    '</div>'
  dialog('shop', 'Toko Bunga', '<div class="shop">' + order + bench + '</div>', 'close', 'wide')
  if (stems.length) {
    paint($('.plant'), giftDraft(), { wrap: draftKind === 0 })
    if (!draftKind) dragPlant(giftDraft(), true)
  }
}
function showDraft() {
  draft = null
  shop()
  if (innerWidth < 721 && stems.length) $('.scroll').scrollTop = $('.scroll').scrollHeight
}
async function sendGift() {
  draft ??= randomId()
  await mutate({ type: 'send', scene, id: draft, kind: draftKind, stems })
  customLayout = false
  stems = []
  draft = null
  chime([440, 554, 659, 880])
  dialog(
    'sent',
    'Hadiah terkirim',
    '<div class="stack textcenter"><div>' +
      sprite(4, 98) +
      '</div><p>Bungamu menunggu di kamar pasangan. Waktunya mulai berjalan saat hadiah dibuka.</p>' +
      (solo() ? textButton('switch', 'Jadi penerima', 'gold') : '') +
      textButton('close', 'Kembali ke toko', solo() ? '' : 'gold') +
      '</div>',
  )
}
function inbox(all = false) {
  const list = all ? received() : state.gifts.filter((g) => !g.opened || g.stems.some(active))
  const rows = list
    .map((g) => {
      const first = g.stems.find(active)
      const title =
        formats[g.kind] +
        ' · ' +
        (g.kind ? flowers[first.f].name : g.stems.filter(active).length + ' tangkai')
      const action = g.opened ? 'see:' + g.id : sender() ? 'pending' : 'open:' + g.id
      return (
        '<button data-act="' +
        action +
        '" class="inset split">' +
        (g.opened
          ? blossom(first.f, 52, growthArt(g, grow(structuredClone(g), now()).stems.find(active)))
          : sprite(4, 52)) +
        '<span class="grow">' +
        title +
        '<br><span class="subtle">' +
        (g.opened ? places[g.place] : sender() ? 'Menunggu dibuka' : 'Ketuk untuk membuka') +
        '</span></span>›</button>'
      )
    })
    .join('')
  dialog(
    'list',
    all ? 'Bungaku' : sender() ? 'Hadiahku' : 'Hadiah untukmu',
    '<div class="stack">' +
      (rows || '<p class="textcenter">Belum ada bunga di sini.</p>') +
      (!sender() ? textButton('keeps', 'Bunga kenangan') : '') +
      '</div>',
  )
}
async function openGift(id) {
  await mutate({ type: 'open', id, zone: -new Date().getTimezoneOffset() })
  current = id
  chosen = -1
  page = Math.floor(
    received()
      .sort((a, b) => a.place - b.place)
      .findIndex((g) => g.id === id) / 3,
  )
  drawScene()
  chime([523, 784, 988, 1047])
  const g = currentGift()
  const cards = [...new Set(g.stems.map((s) => s.f))]
    .map(
      (i) =>
        '<div class="row">' +
        blossom(
          i,
          53,
          growthArt(
            g,
            g.stems.find((s) => s.f === i),
          ),
        ) +
        story(i) +
        '</div>',
    )
    .join('')
  dialog(
    'opening',
    'Bunga untukmu',
    '<div class="stack opening"><canvas class="plant" width="540" height="540"></canvas>' +
      countNote(g) +
      cards +
      '<div class="wrap">' +
      textButton('photo', sprite(8, 32) + ' Foto') +
      textButton('see:' + id, 'Mulai merawat', 'gold') +
      '</div></div>',
  )
  paint($('.plant'), g, { wrap: g.kind === 0 })
}
function condition(g) {
  if (g.packed)
    return 'Masih terbungkus · ' + (g.water < 12 ? 'Segera masukkan ke vas' : 'Ada air sementara')
  if (g.kind === 2) {
    const wet = g.water > 90 ? 'Tanah tergenang' : g.water < 25 ? 'Tanah kering' : 'Tanah lembap'
    return wet + ' · ' + places[g.place]
  }
  return (
    (g.stale > 55 ? 'Air keruh' : 'Air jernih') +
    ' · ' +
    (g.water < 12 ? 'Hampir habis' : Math.round(g.water) + '%') +
    ' · ' +
    places[g.place]
  )
}
function inspect() {
  const g = currentGift()
  if (!g.stems.some(active)) return close()
  if (!g.stems[chosen] || !active(g.stems[chosen])) chosen = -1
  const stem = g.stems[chosen]
  const info = stem
    ? '<div class="inset stack">' +
      story(stem.f) +
      '<div class="split"><b>' +
      stage(g, stem) +
      '</b>' +
      chip('deselect', 'Tutup cerita') +
      '</div>' +
      (stem.wilt && !sender()
        ? '<div class="center">' +
          textButton('keep', 'Simpan', 'gold') +
          textButton('discard', 'Lepaskan') +
          '</div>'
        : '') +
      '</div>'
    : '<div class="small textcenter">Ketuk bunga untuk membaca maknanya.' +
      (!sender() && !g.kind ? ' Geser untuk menata ulang.' : '') +
      '</div>'
  const buttons = sender()
    ? ''
    : '<div class="wrap">' +
      textButton('caremenu', g.packed ? 'Buka buket' : 'Rawat', 'gold') +
      textButton('position', 'Pindah') +
      textButton('photo', sprite(8, 30) + ' Foto') +
      '</div>'
  dialog(
    'see',
    formats[g.kind],
    '<div class="stack inspect"><div class="worktop"><canvas class="plant" width="540" height="540"></canvas></div>' +
      '<div class="small textcenter">' +
      condition(g) +
      dewStatus(g) +
      '</div>' +
      buttons +
      (!sender() && !g.packed && g.stems.some((s) => active(s) && !s.wilt)
        ? chip(
            'moment',
            '✦ Potret ' +
              (['night', 'dusk'].includes(climate().phase) ? 'kunang-kunang' : 'kupu-kupu'),
          )
        : '') +
      info +
      countNote(g) +
      (g.stems.filter(active).length > 1
        ? '<div class="wrap">' +
          g.stems
            .map((s, i) =>
              active(s)
                ? '<button class="mini ' +
                  (i === chosen ? 'picked' : '') +
                  '" aria-label="Tangkai ' +
                  (i + 1) +
                  '" data-act="stem:' +
                  i +
                  '">' +
                  blossom(s.f, 34, growthArt(g, s)) +
                  '</button>'
                : '',
            )
            .join('') +
          '</div>'
        : '') +
      '</div>',
  )
  paint($('.plant'), g, { selected: chosen })
  dragPlant(g, false)
}
let dragging = false
function dragPlant(g, edit) {
  const canvas = $('.plant')
  const point = (e) => {
    const rect = canvas.getBoundingClientRect()
    return [((e.clientX - rect.x) * 360) / rect.width, ((e.clientY - rect.y) * 360) / rect.height]
  }
  let start, index, moved
  canvas.onpointerdown = (e) => {
    if (dragging || busy) return
    const [x, y] = point(e)
    let best = 72
    index = -1
    g.stems.forEach((s, i) => {
      if (!active(s)) return
      const p = headPoint(g, s)
      const distance = Math.hypot(p.x - x, p.y - y)
      if (distance <= best) {
        best = distance
        index = i
      }
    })
    if (index < 0) return
    canvas.setPointerCapture(e.pointerId)
    dragging = true
    start = [x, y]
    moved = false
  }
  canvas.onpointermove = (e) => {
    if (
      !canvas.hasPointerCapture(e.pointerId) ||
      !dragging ||
      (!edit && (sender() || g.kind !== 0))
    )
      return
    const [x, y] = point(e)
    if (Math.hypot(x - start[0], y - start[1]) < 5 && !moved) return
    moved = true
    if (edit) customLayout = true
    const s = g.stems[index]
    s.x = clamp(x / 3.6, 15, 85)
    s.y = clamp(y / 3.6, 15, 52)
    paint(canvas, g, { wrap: edit || g.packed, selected: index })
  }
  canvas.onpointercancel = () => {
    dragging = false
  }
  canvas.onpointerup = async (e) => {
    if (!dragging || !canvas.hasPointerCapture(e.pointerId)) return
    dragging = false
    if (edit) {
      draft = null
      paint(canvas, g, { wrap: true })
      return
    }
    if (moved) {
      const { x, y } = g.stems[index]
      busy = true
      try {
        await mutate({ type: 'move', id: current, i: index, x, y })
      } catch (e) {
        toast(e.message)
      } finally {
        busy = false
      }
      drawScene()
    } else chosen = chosen === index ? -1 : index
    inspect()
  }
}
function dewStatus(g) {
  return g.dewUntil > now()
    ? '<br>Embun aktif · ' + Math.ceil((g.dewUntil - now()) / 3600000) + ' jam tersisa'
    : ''
}
function careMenu() {
  const g = currentGift()
  const pot = g.kind === 2
  const spec = flowers[g.stems.find(active).f]
  if (!g.stems.some((s) => active(s) && !s.wilt))
    return toast('Ketuk tangkai layu untuk menyimpan atau melepasnya.')
  if (g.packed) return startCare(g, false, activity())
  dialog(
    'care',
    'Perawatan',
    '<div class="stack"><div class="inset textcenter">' +
      condition(g) +
      dewStatus(g) +
      '</div><p>' +
      (pot
        ? 'Periksa tanah sebelum menyiram. Biarkan kelebihan air keluar lewat lubang pot. Tanaman ini menyukai posisi ' +
          places[spec.light].toLowerCase() +
          '.'
        : (now() - (g.tended || g.opened) >= 86400000
            ? 'Sudah sehari, yuk ganti air. '
            : 'Air sebaiknya diganti setiap hari. ') +
          'Cuci vas dan potong sedikit ujung batang. Jauhkan dari panas langsung.') +
      '</p>' +
      careOptions(g, state.careTool, textButton) +
      textButton(
        'care',
        pot ? tool(3) + 'Cek & siram tanah' : tool(2) + 'Cuci vas & ganti air',
        'gold',
      ) +
      (pot && g.water > 74 ? textButton('drain', 'Tiriskan air berlebih') : '') +
      (state.dew && !(g.dewUntil > now())
        ? textButton('dew', tool(5, 30) + 'Gunakan embun (' + state.dew + ')') +
          '<p class="small">Penguapan berkurang separuh selama 12 jam.</p>'
        : !(g.dewUntil > now())
          ? '<p class="small">Saat hujan, kumpulkan embun di tepi laut untuk memperlambat penguapan.</p>'
          : '') +
      '</div>',
    'inspect',
  )
}
function position() {
  const g = currentGift()
  dialog(
    'place',
    'Pilih tempat',
    '<div class="stack"><p>Cahaya dan panas di tiap sisi meja berbeda.</p>' +
      places
        .map((p, i) =>
          textButton('place:' + i, p + (i === g.place ? ' ✓' : ''), i === g.place ? 'gold' : ''),
        )
        .join('') +
      '</div>',
    'inspect',
  )
}
function keeps() {
  const rows = state.gifts.flatMap((g) =>
    g.stems
      .filter((s) => s.removed === 'keep')
      .map((s) => '<div class="row">' + blossom(s.f, 55) + story(s.f) + '</div>'),
  )
  dialog(
    'keeps',
    'Bunga kenangan',
    '<div class="stack keeps">' +
      (rows.join('') ||
        '<p>Ketuk tangkai yang sudah layu lalu pilih Simpan untuk mengenangnya di sini.</p>') +
      '</div>',
    'flowers',
  )
}

function galleryStore(record) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('liora-gallery', 1)
    const fail = () =>
      reject(new Error('Galeri tidak bisa diakses. Periksa ruang penyimpanan browser.'))
    request.onerror = fail
    request.onupgradeneeded = () =>
      request.result
        .createObjectStore('photos', { keyPath: 'id', autoIncrement: true })
        .createIndex('owner', 'owner')
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction('photos', record ? 'readwrite' : 'readonly')
      const photos = tx.objectStore('photos')
      const result = record ? photos.add(record) : photos.index('owner').getAll(galleryId())
      tx.oncomplete = () => {
        db.close()
        resolve(result.result)
      }
      tx.onabort = fail
    }
  })
}
async function takePhoto() {
  if (sender()) return
  const g = currentGift()
  const image = await photo(
    g,
    isNight(),
    !!g.packed || (screen === 'opening' && g.kind === 0),
    state.frame || 0,
  )
  await galleryStore({ owner: galleryId(), time: Date.now(), image })
  chime([880, 1245])
  toast('Foto tersimpan di galeri pribadi.')
}
async function gallery(id) {
  if (sender()) return
  const photos = (await galleryStore()).reverse()
  const date = (p) =>
    new Date(p.time).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
  if (id) {
    const p = photos.find((p) => p.id === Number(id))
    dialog(
      'photo',
      'Kenangan',
      '<div class="stack textcenter"><img class="snap" alt="Foto bunga" src="' +
        p.image +
        '"><p>' +
        date(p) +
        '</p></div>',
      'gallery',
    )
    return
  }
  dialog(
    'gallery',
    'Galeri pribadi',
    '<div class="stack">' +
      (photos.length
        ? '<div class="album">' +
          photos
            .map(
              (p) =>
                '<button data-act="view:' +
                p.id +
                '"><img class="snap" alt="Foto bunga" src="' +
                p.image +
                '">' +
                date(p) +
                '</button>',
            )
            .join('') +
          '</div>'
        : '<p>Ketuk Foto saat membuka atau merawat bunga. Foto tersimpan di browser ini.</p>') +
      textButton('frames', 'Bingkai · ' + frameNames[state.frame || 0]) +
      textButton('keeps', 'Bunga kenangan') +
      '</div>',
  )
}

async function act(key, value) {
  const n = Number(value)
  if (
    expression !== null &&
    [
      'town',
      'visit',
      'desk',
      'back-room',
      'coast',
      'start',
      'plaza',
      'bakery',
      'strand',
      'boathouse',
      'hall',
      'florist',
      'cottage',
    ].includes(key)
  )
    express(null)
  if (
    ['format', 'pick', 'add', 'undo', 'send'].includes(key) &&
    (screen !== 'shop' || scene !== 'florist' || !sender())
  )
    return
  if (scene === 'plaza' && /^home[0-5]$/.test(key)) {
    const [, , label, detail] = homes[Number(key.slice(4))]
    return dialog(
      'plaque',
      label,
      '<div class="stack textcenter"><div>' +
        sprite(2, 78) +
        '</div><p>' +
        detail +
        '</p>' +
        textButton('close', 'Lanjut jalan', 'gold') +
        '</div>',
    )
  }
  switch (key) {
    case 'close':
      return close()
    case 'role':
      return roleDialog()
    case 'switch':
      if (paired) return
      role = sender() ? 'receiver' : 'sender'
      set('role', role)
      return changeRole()
    case 'atlas':
      if (scene === 'plaza') return atlas()
      return
    case 'walk':
      if (screen === 'atlas') close()
      return walking?.approach(value)
    case 'post':
      if (scene === 'plaza')
        return dialog(
          'post',
          'Kantor Pos',
          '<div class="stack textcenter"><div>' +
            sprite(4, 78) +
            '</div><p>Kotak surat kalian di Desa Liora.</p>' +
            textButton('list', sender() ? 'Hadiah terkirim' : 'Hadiah masuk', 'gold') +
            textButton('pair', 'Main berdua') +
            '</div>',
        )
      return
    case 'fountain':
      if (scene === 'plaza') {
        chime([659, 880, 1175])
        toast('Air mancur · Alun-alun Liora')
      }
      return
    case 'field':
      if (scene === 'plaza') toast('Lapangan Liora')
      return
    case 'pond':
      if (scene === 'plaza') toast('Dermaga Kolam Teratai')
      return
    case 'menuBread':
    case 'cupLeft':
    case 'cupRight':
      if (scene === 'bakery') return breadMenu()
      return
    case 'taste':
      if (scene !== 'bakery' || screen !== 'bread' || !treats[n]) return
      close()
      express(0)
      return toast(treats[n][1])
    case 'plaza':
      if (!canTravel(scene, 'plaza')) return
      scene = 'plaza'
      return close()
    case 'bakery':
    case 'hall':
    case 'florist':
      if (!canTravel(scene, key)) return
      scene = key
      if (key === 'florist') chime([784, 1047, 1319])
      return close()
    case 'cottage':
      if (!canTravel(scene, 'cottage')) return
      scene = 'cottage'
      return close()
    case 'board':
      if (scene === 'hall') return villageBoard()
      return
    case 'journal':
      if (scene === 'cottage') return inbox()
      return
    case 'desk':
      if (!canTravel(scene, 'desk')) return
      scene = 'desk'
      return close()
    case 'back-room':
      if (!canTravel(scene, 'room') || scene !== 'desk') return
      scene = 'room'
      return close()
    case 'visit':
      if (!canTravel(scene, 'room') || scene !== 'town') return
      scene = 'room'
      return close()
    case 'town':
      if (!canTravel(scene, 'town')) return
      scene = 'town'
      return close()
    case 'boathouse':
      if (!canTravel(scene, 'boathouse')) return
      scene = 'boathouse'
      return close()
    case 'bag':
      return openBag(value)
    case 'slot': {
      const book = fishingBook(state, role)
      if (value === 'rod') {
        hold(held?.kind === 'rod' ? null : { kind: 'rod', tier: book.rod })
      } else if (value === 'care') {
        if (sender()) return
        hold(held?.kind === 'care' ? null : { kind: 'care', tier: state.careTool ?? 0 })
      } else if (value === 'fish') {
        const fishId = chosenFish(book.bag, held, pinnedFish)
        if (fishId === null) return openBag('pocket')
        hold(held?.kind === 'fish' && held.id === fishId ? null : { kind: 'fish', id: fishId })
      } else return
      if (screen === 'bag') return openBag(bagTab)
      return
    }
    case 'offerFish':
      if (scene === 'boathouse' && screen === 'fishChest') return saleOffer(shoreActivity(), value)
      return
    case 'sellFish':
      if (scene !== 'boathouse' || screen !== 'sale') return
      await mutate(saleAction(value))
      inspectBoathouse('fishChest', climate(), dialog, shoreActivity())
      chime([784, 988])
      return toast('Ikan terjual. Koin masuk ke dompetmu.')
    case 'upgradeRod':
      if (scene !== 'boathouse' || screen !== 'rodRack') return
      await mutate({ type: 'upgradeRod', scene, tier: n })
      inspectBoathouse('rodRack', climate(), dialog, shoreActivity())
      return toast('Joran baru siap dipakai di dermaga.')
    case 'upgradeCare':
      if (scene !== 'florist' || sender() || screen !== 'toolShop') return
      await mutate({ type: 'upgradeCare', scene, tier: n })
      toolShop(shoreActivity())
      return toast('Alat baru aktif saat kamu merawat bunga.')
    case 'darmo':
    case 'fishChest':
    case 'rodRack':
      if (scene === 'boathouse') return inspectBoathouse(key, climate(), dialog, shoreActivity())
      return
    case 'strand':
      if (!canTravel(scene, 'strand')) return
      scene = 'strand'
      return close()
    case 'fishDock':
      if (scene !== 'strand') return
      return castAtDock()
    case 'holdFish': {
      if (!['fishing', 'journalFish', 'bag'].includes(screen) || !fishingBook(state, role).bag[n])
        return
      const next = held?.kind === 'fish' && held.id === n ? null : { kind: 'fish', id: n }
      if (screen === 'fishing') endFishing(true)
      hold(next)
      if (screen === 'bag') return openBag(bagTab)
      return close()
    }
    case 'feedMenu':
      if (screen === 'pet' && ['room', 'strand', 'cottage'].includes(scene))
        return feedMenu(shoreActivity())
      return
    case 'feedFish': {
      if (!['pet', 'feedMenu'].includes(screen) || !['room', 'strand', 'cottage'].includes(scene))
        return
      const [turn, fish] = value.split('-').map(Number)
      await mutate({ type: 'feedFish', scene, turn, fish })
      chime([659, 784])
      return petRoom(shoreActivity())
    }
    case 'journalFish':
      if (scene === 'strand') return journal(shoreActivity())
      return openBag('book')
    case 'pet':
      if (!['strand', 'room', 'cottage'].includes(scene)) return
      return petRoom(shoreActivity())
    case 'catTask':
      if (screen === 'pet' && Object.hasOwn(care, value)) return playWithCat(shoreActivity(), value)
      return
    case 'tend': {
      if (screen !== 'petTask') return
      const [task, sequence] = value.split('-')
      const turn = Number(sequence)
      if (!Object.hasOwn(care, task) || !Number.isInteger(turn)) return
      if ((petAt(state, now()).turns[role] ?? 0) === turn)
        await mutate({ type: 'tend', task, turn })
      chime([659, 784])
      return petRoom(shoreActivity())
    }
    case 'cat':
      if (scene === 'room' || scene === 'cottage') return petRoom(shoreActivity())
      chime([880, 784, 1047])
      return toast('Miaw! ♡')
    case 'guide':
      return guide()
    case 'pair':
      return pairDialog()
    case 'copy':
      try {
        await navigator.clipboard.writeText(account.code)
        toast('Kode disalin.')
      } catch {
        toast('Pilih teks kode untuk menyalinnya.')
      }
      return
    case 'leave':
      paired = false
      offset = 0
      state = get('solo', emptyGame())
      role = get('role', 'sender')
      set('online', false)
      return changeRole()
    case 'create':
    case 'join':
    case 'resume':
      return connect(key)
    case 'light': {
      const on = !lightMode()
      set('light', on)
      document.documentElement.classList.toggle('light-mode', on)
      return menu()
    }
    case 'weather':
      return chooseWeather(dialog)
    case 'coast':
      if (scene !== 'strand') return
      return beach(activity())
    case 'collect': {
      if (screen !== 'coast' || sender()) return
      const [kind, round] = value.split('-')
      const rain = kind === 'rain'
      if ((state.rounds || 0) > Number(round)) return beachReward(activity(), rain, false)
      const oldDew = state.dew || 0
      try {
        await mutate({ type: 'collect', rain, round: Number(round) })
      } catch (err) {
        const guide = $('#catch-guide')
        if (guide) guide.innerHTML = textButton('collect:' + value, 'Coba simpan lagi', 'gold')
        throw err
      }
      chime([659, 784, 988, 1319])
      return beachReward(activity(), rain, state.dew > oldDew)
    }
    case 'frames':
      if (!sender()) return frames(activity())
      return
    case 'frame':
      await mutate({ type: 'frame', index: n })
      frames(activity())
      return toast('Bingkai untuk foto berikutnya disimpan.')
    case 'menu':
      return menu()
    case 'emotes':
      if (walking) return reactions()
      return
    case 'emote':
      if (screen !== 'emotes' || !Number.isInteger(n) || !moods[n]) return
      close()
      return express(n)
    case 'mixer':
      return mixer()
    case 'sound':
      sound = !sound
      audio.setSound(sound)
      set('sound', sound)
      drawHUD()
      if (screen === 'mixer') mixer()
      if (sound) chime()
      return
    case 'job':
      if (!sender() || !['town', 'cottage'].includes(scene)) return
      return job()
    case 'start':
      if (!sender() || !['town', 'cottage'].includes(scene)) return
      return startRide()
    case 'pay':
      return finishRide()
    case 'brake':
      return brake()
    case 'browse':
      if (scene === 'florist') return browse(n || 0)
      return
    case 'counter':
    case 'blooms':
    case 'buds':
      if (scene !== 'florist') return
      if (!sender())
        return key === 'counter' ? toolShop(shoreActivity()) : browse(key === 'blooms' ? 0 : 2)
      if (!stems.length && key !== 'counter') draftKind = key === 'blooms' ? 0 : 1
      return shop()
    case 'format':
      if (n !== draftKind) {
        draftKind = n
        customLayout = false
        stems = []
        draft = null
      }
      return shop()
    case 'backrack':
      if (screen === 'shop') $('.scroll').scrollTop = 0
      return
    case 'rack':
      if (screen === 'browse') return browse(n)
      if (screen !== 'shop') return
      variety = n
      return shop()
    case 'pick':
      variety = n
      return shop()
    case 'counts':
      if (scene === 'florist' && (screen === 'shop' || screen === 'browse'))
        return countGuide(value)
      return
    case 'backcounts':
      return guideBack === 'shop' ? shop() : browse(Number(guideBack))
    case 'fillcount':
      if (
        screen !== 'counts' ||
        scene !== 'florist' ||
        !sender() ||
        draftKind ||
        guideBack !== 'shop' ||
        !Number.isInteger(n) ||
        n <= stems.length ||
        n > maxStems
      )
        return
      for (let i = stems.length; i < n; i++) appendStem(stems, variety, customLayout)
      return showDraft()
    case 'add':
      if (draftKind) stems = [{ x: 50, y: 26, f: variety, bloom: 0 }]
      else appendStem(stems, variety, customLayout)
      return showDraft()
    case 'tidy':
      customLayout = false
      layout(stems)
      return showDraft()
    case 'undo':
      stems.pop()
      if (!stems.length) customLayout = false
      if (!customLayout) layout(stems)
      return showDraft()
    case 'send':
      return sendGift()
    case 'prev':
      page--
      return drawScene()
    case 'next':
      page++
      return drawScene()
    case 'list':
      return inbox()
    case 'flowers':
      return inbox(true)
    case 'pending':
      return toast('Menunggu pasangan membuka hadiah.')
    case 'open':
      return openGift(value)
    case 'see':
      current = value
      chosen = -1
      return inspect()
    case 'stem':
      chosen = n
      return inspect()
    case 'deselect':
      chosen = -1
      return inspect()
    case 'inspect':
      return inspect()
    case 'caremenu':
      return careMenu()
    case 'position':
      return position()
    case 'discard':
      return dialog(
        'release',
        'Lepaskan bunga?',
        '<div class="stack"><p>Tangkai ini akan diangkat dari vas. Foto yang sudah kamu ambil tetap tersimpan.</p>' +
          textButton('release', 'Ya, lepaskan') +
          textButton('inspect', 'Kembali', 'gold') +
          '</div>',
        'inspect',
      )
    case 'care':
    case 'drain':
      if (!sender()) return startCare(currentGift(), key === 'drain', activity())
      return
    case 'quickCare':
    case 'savecare':
      if (key === 'quickCare') {
        if (screen !== 'care' || sender()) return
        await mutate({ type: 'care', id: current, quick: true })
      } else {
        if (screen !== 'ritual' || !['care', 'drain'].includes(value)) return
        await mutate({ type: value, id: current })
      }
      drawScene()
      inspect()
      chime([523, 659, 784, 1047])
      return toast(
        value === 'drain'
          ? 'Air berlebih ditiriskan.'
          : currentGift().kind === 2
            ? currentGift().water > 90
              ? 'Tanah tergenang. Buka Rawat untuk meniriskan.'
              : state.careTool === 2
                ? 'Kelembapan tanah terjaga.'
                : 'Tanah disiram.'
            : 'Bunga sudah di vas dengan air bersih.',
      )
    case 'dew':
    case 'place':
    case 'keep':
    case 'release':
      await mutate({ type: key === 'release' ? 'discard' : key, id: current, place: n, i: chosen })
      drawScene()
      inspect()
      return toast(
        {
          place: 'Bunga dipindahkan.',
          dew: 'Embun aktif selama 12 jam.',
          keep: 'Disimpan sebagai kenangan.',
          release: 'Tangkai sudah dilepaskan.',
        }[key],
      )
    case 'keeps':
      return keeps()
    case 'moment':
      if (!sender())
        return visitor(currentGift(), activity(), (image) =>
          galleryStore({ owner: galleryId(), time: Date.now(), image }),
        )
      return
    case 'photo':
      return takePhoto()
    case 'gallery':
    case 'view':
      return gallery(value)
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-act]')
  if (!button || busy || dragging) return
  perform(button.dataset.act)
})
async function perform(command) {
  const [key, value] = command.split(':')
  if (!['sound', 'emote'].includes(key)) chime([620])
  busy = true
  try {
    await act(key, value)
  } catch (e) {
    toast(e.message)
  } finally {
    busy = false
  }
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('.close')?.click()
  if (screen === 'ride' && e.code === 'Space') {
    e.preventDefault()
    brake()
  }
})

function refresh() {
  if (!ride) {
    drawScene()
    if (screen === 'see') inspect()
    if (screen === 'list') inbox()
    if (screen === 'shop') shop()
    if (screen === 'pair' && paired) pairDialog()
    if (screen === 'pet') petRoom(shoreActivity())
    if (screen === 'feedMenu') feedMenu(shoreActivity())
    if (screen === 'journalFish') journal(shoreActivity())
    if (screen === 'bag') openBag(bagTab)
    if (screen === 'toolShop') toolShop(shoreActivity())
    if (screen === 'rodRack' || screen === 'fishChest')
      inspectBoathouse(screen, climate(), dialog, shoreActivity())
    // A sale on another tab or device must not silently change this quote.
    if (
      screen === 'sale' &&
      $('.sale-item').dataset.stock !== fishingBook(state, role).bag.join(',')
    ) {
      inspectBoathouse('fishChest', climate(), dialog, shoreActivity())
      toast('Isi kantong berubah. Periksa lagi sebelum menjual.')
    }
  }
}
let polling = false,
  offline = false
async function poll() {
  if (!paired || busy || polling || dragging || document.hidden) return
  polling = true
  try {
    const data = await api({ type: 'read', token: account.token })
    if (!paired || busy || account.token !== data.token) return
    const changed = data.game.version !== state.version || account.code !== data.code
    sync(data)
    const restored = offline
    offline = false
    if (changed || restored) refresh()
  } catch {
    if (!offline) {
      offline = true
      toast('Sambungan terputus. Mencoba lagi…')
      if (screen === 'pair' && paired) pairDialog()
    }
  } finally {
    polling = false
  }
}
window.addEventListener('storage', (e) => {
  if (e.key === 'liora.solo' && !paired) {
    state = get('solo', emptyGame())
    refresh()
  }
})
setInterval(() => {
  if (clock() !== lastMinute && !busy && !dragging) {
    drawScene()
    if (screen === 'see') inspect()
    if (screen === 'weather') renderWeatherStatus()
  }
  poll()
}, 1800)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (!busy && !dragging) refresh()
    poll()
  }
})
drawScene()
if (android && !account && !get('welcomed', false)) {
  pairDialog()
  set('welcomed', true)
} else if (android && paired && account.code) pairDialog()
window.addEventListener('online', poll)
watchWeather(() => {
  drawScene()
  if (screen === 'weather') renderWeatherStatus()
})
poll()

// Send only transient coordinates, independently of saves and gallery data.
let visitingToken,
  sharing = false,
  pendingChange = false
async function sharePosition(urgent = false) {
  if (sharing) {
    if (urgent === true) pendingChange = true
    return
  }
  const here = paired && scene !== 'desk' && !document.hidden && !account.code
  if (!here && !visitingToken) return
  const token = here ? account.token : visitingToken
  const player = walking
  sharing = true
  try {
    const data = await api({
      type: 'presence',
      token,
      position: here ? { ...player.position, emote: expression, held } : null,
    })
    visitingToken = here ? token : null
    if (here && player === walking) player.partner(data.partner)
  } catch {
    player?.partner(null)
  } finally {
    sharing = false
    if (pendingChange) {
      pendingChange = false
      sharePosition()
    }
  }
}
setInterval(sharePosition, android ? 950 : 330)
document.addEventListener('visibilitychange', sharePosition)
