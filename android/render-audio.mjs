// Bake the existing Liora score once at build time. All tails wrap around the
// bar boundary, so looping needs neither JavaScript timers nor a new decoder.
import { arrangement, scoreStep, makeSample } from '../public/music.js'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
const dest = process.argv[2]
if (!dest) throw Error('Specify a destination for Android audio.')
mkdirSync(dest, { recursive: true })
const hz = 22050
const sampleCache = {}
const buffers = {
  createBuffer(channels, length) {
    const samples = new Float32Array(length)
    return { getChannelData: () => samples }
  },
}
function encode(name, data) {
  let peak = 0
  for (const v of data) peak = Math.max(peak, Math.abs(v))
  if (!Number.isFinite(peak) || peak < 0.01) throw Error('Invalid sound ' + name)
  const gain = Math.min(1, 0.86 / peak)
  for (let k = 0; k < data.length; k++) data[k] *= gain
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'f32le',
      '-ar',
      String(hz),
      '-ac',
      '1',
      '-i',
      'pipe:0',
      '-c:a',
      'libvorbis',
      '-q:a',
      '0',
      join(dest, name + '.ogg'),
    ],
    { input: Buffer.from(data.buffer) },
  )
}
function track(place, phase, weather) {
  const a = arrangement(place, '', { phase, weather, rain: weather === 'rain' })
  const step = (30 * hz) / a.bpm
  const data = new Float32Array(Math.round(step * 256))
  for (let i = 0; i < 256; i++) {
    for (const [name, midi, level, length, offset] of scoreStep(a, i)) {
      const { buffer, base } = (sampleCache[name] ??= makeSample(buffers, name))
      const tone = buffer.getChannelData(0)
      const inc = (16000 / hz) * 2 ** ((midi - base) / 12)
      const start = Math.round((i + offset) * step)
      const end = length * step,
        decay = Math.exp(-1 / (hz * (name === 'strings' ? 0.32 : 0.092)))
      const duration = Math.min(Math.floor((tone.length - 1) / inc), Math.floor(end + hz * 1.6))
      let volume = level * 1.32
      for (let k = 0; k < duration; k++) {
        if (k > end) volume *= decay
        const x = k * inc,
          j = Math.floor(x)
        const value = tone[j] + (tone[j + 1] - tone[j]) * (x - j)
        data[(start + k) % data.length] += value * volume * Math.min(1, (duration - k) / 200)
      }
    }
  }
  const dry = data.slice()
  for (const [delay, amount] of [
    [0.057, 0.107],
    [0.098, 0.087],
    [0.141, 0.062],
    [0.228, 0.041],
    [0.325, 0.027],
    [0.417, 0.017],
  ]) {
    const n = Math.round(hz * delay)
    for (let j = 0; j < data.length; j++) data[(j + n) % data.length] += dry[j] * amount
  }
  return data
}
let seed = 9251
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function rain(inside) {
  const data = new Float32Array(18 * hz)
  const N = data.length
  let band = 0,
    low = 0
  for (let j = 0; j < N; j++) {
    band += (rand() * 2 - 1 - band) * (inside ? 0.34 : 0.76)
    low += (band - low) * 0.05
    data[j] = (band - low * 0.61) * 0.235 * (0.9 + 0.1 * Math.sin((4 * Math.PI * j) / N))
  }
  for (let i = 0; i < 3200; i++) {
    const start = Math.floor(rand() * N),
      pitch = (inside ? 520 : 790) + rand() * 970
    const decay = Math.exp(-(45 + rand() * 135) / hz)
    let value = rand() ** 3 * 0.28,
      ring = i % 42 === 1 ? 0.083 : 0
    for (let j = 0; j < 2400 && value > 0.00015; j++) {
      const t = j / hz
      data[(start + j) % N] +=
        value * (rand() * 2 - 1 + ring * 7 * Math.sin(2 * Math.PI * pitch * t * (1 + t * 4)))
      value *= decay
    }
  }
  // Crossfade the noise floor at the loop boundary.
  const fade = hz / 5
  for (let j = 0; j < fade; j++)
    data[j] =
      data[j] * Math.sin(((j / fade) * Math.PI) / 2) +
      data[N - fade + j] * Math.cos(((j / fade) * Math.PI) / 2)
  return data.slice(0, N - fade)
}
const bell = new Float32Array(Math.floor(0.43 * hz))
for (let j = 0; j < bell.length; j++) {
  const t = j / hz
  bell[j] =
    0.53 *
    Math.sin(2 * Math.PI * 660 * t) *
    Math.min(1, t / 0.006) *
    Math.exp(-15 * t) *
    Math.min(1, (bell.length - j) / 250)
}
encode('chime', bell)
encode('drizzle', rain(true))
encode('shower', rain(false))
for (const place of [
  'town',
  'plaza',
  'room',
  'cottage',
  'shop',
  'bakery',
  'hall',
  'desk',
  'ride',
  'coast',
]) {
  for (const variant of ['day', 'dawn', 'dusk', 'night', 'rain', 'rainnight', 'cloud']) {
    const rain = variant.startsWith('rain')
    const phase = variant.endsWith('night') ? 'night' : rain || variant === 'cloud' ? 'day' : variant
    encode(
      place + '_' + variant,
      track(place, phase, rain ? 'rain' : variant === 'cloud' ? 'cloud' : 'clear'),
    )
  }
  console.log('Audio ready · ' + place)
}
