// Weather belongs to the device. Never send a player's location to the game server.
const minute = 60000
const read = (key) => JSON.parse(localStorage.getItem('liora.' + key) || 'null')
const save = (key, data) => localStorage.setItem('liora.' + key, JSON.stringify(data))
let place = read('location')
let report = read('weather')
let working = false,
  lastAttempt = 0,
  failed = false
let changed = () => {}
const fresh = () => place && report && report.at <= Date.now() && Date.now() - report.at < 30 * minute
const minutes = (time) => Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16))

export function climate(date = new Date()) {
  const data = fresh() ? report : null
  const sunrise = data?.sunrise ?? 360,
    sunset = data?.sunset ?? 1080
  const time = date.getHours() * 60 + date.getMinutes()
  const phase =
    time < sunrise || time >= sunset
      ? 'night'
      : time < sunrise + 60
        ? 'dawn'
        : time >= sunset - 60
          ? 'dusk'
          : 'day'
  const weather = data?.weather || 'unknown'
  const rain = ['rain', 'storm'].includes(weather)
  const label = {
    unknown: !place ? 'Cuaca' : working ? 'Mencari…' : 'Coba lagi',
    rain: 'Hujan',
    storm: 'Badai',
    cloud: 'Berawan',
    clear: 'Cerah',
    mist: 'Kabut',
    snow: 'Salju',
  }[weather]
  const overcast = rain || ['cloud', 'mist', 'snow'].includes(weather)
  return { phase, night: phase === 'night', rain, overcast, weather, label, place, data }
}

export function condition(current) {
  const code = current.weather_code
  if (!Number.isInteger(code)) throw Error('Data cuaca belum tersedia.')
  if (code >= 95) return 'storm'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'
  if (
    current.rain > 0 ||
    current.showers > 0 ||
    current.precipitation > 0 ||
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82)
  )
    return 'rain'
  if (code >= 45) return 'mist'
  return code >= 2 ? 'cloud' : 'clear'
}
async function request(url) {
  const ctrl = new AbortController()
  const timeout = setTimeout(() => ctrl.abort(), 11000)
  try {
    const resp = await fetch(url, {
      signal: ctrl.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
    })
    if (!resp.ok) throw Error()
    return await resp.json()
  } finally {
    clearTimeout(timeout)
  }
}
export async function updateWeather(force = false) {
  if (!place || working || document.hidden) return
  if (!force && Date.now() >= lastAttempt && Date.now() - lastAttempt < (failed ? 2 : 10) * minute)
    return
  const target = place
  lastAttempt = Date.now()
  working = true
  changed()
  try {
    const d = await request(
      'https://api.open-meteo.com/v1/forecast?latitude=' +
        target.lat +
        '&longitude=' +
        target.lon +
        '&current=weather_code,precipitation,rain,showers&daily=sunrise,sunset&timezone=auto&forecast_days=1',
    )
    if (place !== target) return
    const sunrise = d.daily?.sunrise?.[0],
      sunset = d.daily?.sunset?.[0]
    const sun = sunrise && sunset ? { sunrise: minutes(sunrise), sunset: minutes(sunset) } : {}
    report = { at: Date.now(), weather: condition(d.current), ...sun }
    failed = false
    save('weather', report)
  } catch {
    if (place === target) failed = true
  } finally {
    working = false
    changed()
    if (place !== target) updateWeather(true)
  }
}

function select(next) {
  place = next
  report = null
  failed = false
  save('location', place)
  save('weather', null)
  changed()
  if (place) updateWeather(true)
}
export function watchWeather(fn) {
  changed = fn
  updateWeather()
  setInterval(() => updateWeather(), minute)
  document.addEventListener('visibilitychange', () => updateWeather())
  window.addEventListener('online', () => updateWeather(true))
}
function coordinates(name, lat, lon) {
  // Roughly one-kilometre accuracy. The original GPS reading is discarded.
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw Error()
  return { name, lat: +lat.toFixed(2), lon: +lon.toFixed(2) }
}
export function renderWeatherStatus() {
  const row = document.querySelector('#weather-status')
  if (!row) return
  const { label, phase, data } = climate()
  const period = { day: 'Siang', night: 'Malam', dawn: 'Pagi', dusk: 'Senja' }[phase]
  const stamp = data
    ? new Date(data.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    : ''
  row.querySelector('h2').textContent = place?.name || 'Jam lokal · ' + period
  row.querySelector('p').textContent = !place
    ? 'Pilih kotamu untuk mengikuti cuaca setempat.'
    : working
      ? 'Mengambil cuaca…'
      : data
        ? label + ' · ' + period + ' · Diperbarui ' + stamp + (failed ? ' (data terakhir)' : '')
        : 'Cuaca belum tersedia. Cek internet atau coba lagi. Jam lokal tetap berjalan.'
  row.querySelector('.wrap').hidden = !place
  row.querySelector('button').disabled = working
}
export function chooseWeather(dialog) {
  dialog(
    'weather',
    'Cuaca di kotamu',
    `<div class="stack">
  <div id="weather-status" class="stack inset textcenter" aria-live="polite">
    <h2></h2><p></p><div class="wrap"><button class="chip">Perbarui</button><button class="chip">Hapus lokasi</button></div>
  </div>
  <form id="city-form" class="stack">
    <label for="city">Cari nama kota</label>
    <div class="row"><input id="city" type="search" required minlength="2" maxlength="80" placeholder="Misalnya Bandung" autocomplete="off"><button class="btn gold">Cari</button></div>
    <div id="city-results" class="stack" aria-live="polite"></div>
    <button type="button" id="gps" class="btn">Gunakan lokasi HP</button>
  </form>
  <p class="small">Saat hujan, penerima bisa menampung embun di tepi laut. Cuaca diperiksa tiap 10 menit selama bermain.</p>
  <p class="subtle">Nama kota atau koordinat yang dibulatkan dikirim ke <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>. Lokasi tersimpan di browser ini dan tidak dibagikan ke pasangan. Perkiraan bisa berbeda dari cuaca di rumahmu.</p></div>`,
  )
  const form = document.querySelector('#city-form'),
    results = form.querySelector('#city-results')
  const [retry, remove] = document.querySelectorAll('#weather-status button')
  let attempt = 0
  retry.onclick = () => updateWeather(true)
  remove.onclick = () => {
    attempt++
    results.textContent = ''
    select(null)
  }
  const pick = (el, n) => {
    if (form.isConnected && n === attempt) {
      attempt++
      select(el)
      results.textContent = ''
      form.reset()
    }
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    const name = form.querySelector('input').value.trim()
    const n = ++attempt
    results.textContent = 'Mencari kota…'
    try {
      const d = await request(
        'https://geocoding-api.open-meteo.com/v1/search?name=' +
          encodeURIComponent(name) +
          '&count=5&language=id',
      )
      if (n !== attempt) return
      results.textContent = d.results?.length ? '' : 'Kota belum ditemukan. Coba nama lain.'
      for (const r of d.results || []) {
        const value = coordinates(
          Array.from(new Set([r.name, r.admin1, r.country].filter(Boolean))).join(', '),
          r.latitude,
          r.longitude,
        )
        const b = document.createElement('button')
        b.type = 'button'
        b.className = 'chip'
        b.textContent = value.name
        b.onclick = () => pick(value, n)
        results.append(b)
      }
    } catch {
      if (n === attempt) results.textContent = 'Pencarian gagal. Periksa koneksi dan coba lagi.'
    }
  }
  form.querySelector('#gps').onclick = () => {
    const n = ++attempt
    const fail = () => {
      if (n === attempt) results.textContent = 'Lokasi tidak tersedia. Cari kota secara manual.'
    }
    if (!navigator.geolocation) return fail()
    results.textContent = 'Menunggu izin lokasi…'
    navigator.geolocation.getCurrentPosition(
      (p) => pick(coordinates('Sekitar kamu', p.coords.latitude, p.coords.longitude), n),
      fail,
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
    )
  }
  renderWeatherStatus()
}
