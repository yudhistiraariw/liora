// Original Liora score. A digit is a scale degree (0 = tonic), each cell an eighth note.
// Dashes sustain the previous note. Dots leave space between phrases.
const pieces = {
  boathouse: [76, 'harp', '0-4.2--4 6--2.4-2 3-5.7-53 4---.12- 1-5.3-57 9--7.5-2 3-21.4-2 0----...'],
  bakery: [86, 'harp', '2-4-52-0 1--0.124 5-64.2-1 0---..24 6-52-4-5 3-21.2-- 4--5.421 0----...'],
  plaza: [92, 'reed', '4-6-74-2 3--2.012 3-5-64-2 1---..12 4-6-789- 7-5-432- 3-2-1-21 0----...'],
  hall: [74, 'harp', '0---247- 5---4-2- 1-24-542 3---..1- 0-2-7-54 6--4-2-- 3---21-2 0----...'],
  cottage: [78, 'felt', '4---2-1- 0---.24- 3-4-542- 1---..01 2-4-7-6- 5-4-2-4- 3--2-1-- 0----...'],
  town: [88, 'reed', '4-2-1-2- 4--5764. 5-2-012- 1---..12 3-5-9875 4--2124. 3-201-6- 4---..2.'],
  shop: [93, 'bell', '2.4.7-64 6-42.12. 3.5.2-10 1-----.. 3.5.7-89 7-4.2--. 3.5.4-31 2-----..'],
  room: [68, 'felt', '2---4-7- 6--42--- 5---320- 1-----.. .3257--5 4---1-2- 3--201-- 0-----..'],
  desk: [72, 'harp', '7--45-2- 4---.1-2 3-5-7--5 4-----.. 5---2-1- 2--4.76- 5-2-1--2 0-----..'],
  coast: [77, 'reed', '4---7-9- 8--7642- .3575--2 4-----.. 3--57-89 7---4--2 3--2101- 0-----..'],
  ride: [106, 'harp', '024.7-4. 216.4.2. 357-5-3. 4--6.8-6 579-8-7. 42.4.1-2 35.34-1. 0---.12.'],
}
export const musicPlaces = Object.keys(pieces)
const chords = [0, 2, 3, 4, 1, 5, 3, 0, 5, 2, 3, 0, 1, 5, 4, 0]
const answer = '5-427--4 2---.12- 3--579-7 4-----.. 5--2310- 2--457-4 1---.21- 0-----..'.split(' ')
const drizzle = '2--47--- 4---2--1 0---.32- 1-----.. 3--52--- 4---2-4- .3210-1- 0-----..'.split(' ')
const scale = [0, 2, 4, 5, 7, 9, 11]
const pitch = (root, d) => root + 12 * Math.floor(d / 7) + scale[((d % 7) + 7) % 7]

export function arrangement(scene, screen, sky) {
  let place = scene === 'florist' ? 'shop' : scene === 'strand' ? 'coast' : scene
  if (screen === 'ride') place = 'ride'
  else if (screen === 'shop') place = 'shop'
  else if (screen === 'coast' || screen === 'reward') place = 'coast'
  else if (['see', 'ritual', 'opening', 'moment', 'care', 'place'].includes(screen)) place = 'desk'
  const [tempo, voice, line] = pieces[place]
  const dark = sky.phase === 'night'
  const wet = sky.rain
  const hazy = ['cloud', 'snow', 'mist'].includes(sky.weather)
  const root = { day: 62, dawn: 60, dusk: 59, night: 57 }[sky.phase]
  const bpm =
    tempo +
    (dark ? -10 : sky.phase === 'dawn' ? 4 : sky.phase === 'dusk' ? -6 : 0) -
    (wet ? 9 : hazy ? 4 : 0)
  const lead = wet ? 'felt' : dark ? 'bell' : hazy ? 'harp' : voice
  return {
    key: [place, sky.phase, sky.weather].join('/'),
    place,
    root,
    bpm,
    dark,
    wet,
    hazy,
    lead,
    tune: line.split(' '),
    inside: ['desk', 'room', 'shop', 'hall', 'cottage', 'bakery', 'boathouse'].includes(place),
    storm: sky.weather === 'storm',
    phase: sky.phase,
  }
}

function mixNode(ctx, target, level) {
  const node = ctx.createGain()
  node.gain.value = level
  node.connect(target)
  return node
}
function glide(param, value, time, duration = 0.16) {
  param.cancelScheduledValues(time)
  param.setTargetAtTime(value, time, duration)
}
function noiseBuffer(ctx, seconds, stereo, decay = 0, rate = ctx.sampleRate) {
  const b = ctx.createBuffer(stereo ? 2 : 1, Math.floor(rate * seconds), rate)
  for (let i = 0; i < b.numberOfChannels; i++) {
    const a = b.getChannelData(i)
    for (let j = 0; j < a.length; j++)
      a[j] = (Math.random() * 2 - 1) * (decay ? (1 - j / a.length) ** decay : 1)
  }
  return b
}

// Additive partials, short attacks on wood and felt, longer on air and strings.
const instruments = {
  felt: [
    0.009,
    1.45,
    [
      [1, 0.74],
      [2.002, 0.23],
      [3.005, 0.13],
      [4.014, 0.05],
      [6.03, 0.023],
    ],
  ],
  harp: [
    0.005,
    0.85,
    [
      [1, 0.72],
      [2, 0.23],
      [3, 0.14],
      [4, 0.06],
      [5, 0.04],
      [7, 0.033],
    ],
  ],
  bell: [
    0.012,
    1.2,
    [
      [1, 0.78],
      [2.012, 0.13],
      [3.99, 0.13],
      [5.46, 0.04],
    ],
  ],
  reed: [
    0.087,
    2.5,
    [
      [1, 0.77],
      [2, 0.1],
      [3, 0.052],
      [4, 0.016],
    ],
  ],
  strings: [
    0.36,
    5,
    [
      [1, 0.4],
      [1.005, 0.34],
      [2, 0.12],
      [3.01, 0.04],
    ],
  ],
  bass: [
    0.024,
    0.94,
    [
      [1, 0.68],
      [2, 0.25],
      [3, 0.14],
      [4, 0.04],
    ],
  ],
}
export function makeSample(ctx, name) {
  const [attack, length, partials] = instruments[name]
  const base = name === 'bass' ? 45 : 64
  const hz = 440 * 2 ** ((base - 69) / 12)
  // Highest partial is below 2.4 kHz. A short low-rate sample keeps the
  // first touch cheap even on phones with a 48 or 96 kHz audio context.
  const rate = 16000
  const buffer = ctx.createBuffer(1, Math.floor(rate * 3.9), rate)
  const out = buffer.getChannelData(0)
  const step = (2 * Math.PI * hz) / rate
  for (const [ratio, weight] of partials) {
    const decay = Math.exp(-(1 + (ratio - 1) * 0.83) / (length * rate))
    // A damped sine recurrence avoids computing sin/exp per sample.
    const angle = step * ratio
    const feedback = 2 * Math.cos(angle) * decay
    const attenuation = decay * decay
    let prev = 0,
      value = weight * Math.sin(angle) * decay
    for (let n = 1; n < out.length; n++) {
      out[n] += value
      const next = feedback * value - attenuation * prev
      prev = value
      value = next
    }
  }
  for (let n = 0; n < out.length; n++) {
    const t = n / rate
    out[n] *= Math.min(1, t / attack) * Math.min(1, (3.9 - t) * 2)
  }
  return { buffer, base }
}

export function scoreStep(a, step) {
  const measure = Math.floor(step / 8) % 32
  const beat = step % 8
  const bar = measure % 8
  const part = Math.floor(measure / 8)
  const degree = chords[measure % 16]
  const busy = ['town', 'plaza', 'ride', 'shop'].includes(a.place)
  const notes = []
  const put = (name, d, vol, length, delay = 0) =>
    notes.push([name, pitch(a.root, d), vol, length, delay])
  const arpeggio = a.wet
    ? [0, 4, 8, 4, 2, 4, 7, 4]
    : a.inside
      ? [0, 4, 8, 9, 2, 4, 7, 4]
      : [0, 2, 4, 7, 2, 4, 8, 4]
  const accent = beat === 0 || beat === 4
  if (!beat) {
    put('bass', degree - 14, 0.125, busy ? 3.4 : 5.8)
    if (!busy || a.dark || a.wet) {
      put('strings', degree - 7, 0.042, 7.6)
      put('strings', degree - 3, 0.036, 7.5, 0.07)
    }
  }
  if (beat === 4 && busy) put('bass', degree - 10, 0.086, 2.45)
  if (
    accent ||
    (!a.dark && !a.wet && (beat === 2 || beat === 6)) ||
    (!busy && [1, 5].includes(beat)) ||
    part === 2
  ) {
    const d = degree + arpeggio[beat] - 7
    put(a.inside ? 'harp' : 'felt', d, accent ? 0.083 : 0.05, 2.55, beat % 2 ? 0.045 : 0)
  }
  if (busy && !a.wet && !a.dark && (beat === 2 || beat === 6)) {
    for (const n of [2, 4, 7]) put('harp', degree + n - 7, 0.041, 1.4, n * 0.009)
  }
  // Four strains per cycle with a quieter instrumental bridge.
  const line = part === 3 ? answer : (a.wet || a.dark) && part === 1 ? drizzle : a.tune
  const cell = line[bar]
  if (/\d/.test(cell[beat]) && (part !== 2 || bar === 3 || bar >= 6)) {
    let dur = 1
    while (cell[beat + dur] === '-') dur++
    put(
      part === 1 ? (a.dark ? 'harp' : 'felt') : a.lead,
      +cell[beat],
      (accent ? 0.143 : 0.12) * (a.dark ? 0.83 : 1),
      dur * 0.97,
      beat % 2 ? 0.065 : 0.015,
    )
  }
  if (part === 2 && beat === 4 && bar % 2 === 0) put('bell', degree + 4, 0.073, 3.6)
  return notes
}

// A stereo patter made of many small impacts and a quieter wash. Accents are
// scheduled independently so the big drops never repeat on the music grid.
function shower(ctx) {
  const b = noiseBuffer(ctx, 5.7, true, 0, 24000)
  for (let channel = 0; channel < 2; channel++) {
    const data = b.getChannelData(channel)
    let low = 0,
      high = 0
    for (let i = 0; i < data.length; i++) {
      low += 0.05 * (data[i] - low)
      high += 0.74 * (data[i] - high)
      data[i] = (high - 0.61 * low) * (0.38 + 0.07 * Math.sin((i * 12.566) / data.length))
    }
    for (let j = 0; j < 1010; j++) {
      const start = Math.floor(Math.random() * data.length)
      const rate = 45 + Math.random() * 130
      let level = Math.random() ** 3 * 0.29
      const decay = Math.exp(-rate / b.sampleRate)
      let tone = 0
      for (let i = 0; i < (b.sampleRate * 4) / rate; i++) {
        tone += 0.81 * (Math.random() * 2 - 1 - tone)
        data[(i + start) % data.length] += tone * level
        level *= decay
      }
    }
  }
  return b
}

// Android streams complete loops from the APK. Only theme changes and short
// chime requests cross the bridge, never per-frame or per-beat callbacks.
export function trackName(a) {
  const mode = a.wet ? (a.dark ? 'rainnight' : 'rain') : a.hazy && a.phase === 'day' ? 'cloud' : a.phase
  return a.place + '_' + mode
}
class AndroidMusic {
  constructor(bridge, enabled, levels) {
    this.bridge = bridge
    this.enabled = enabled
    this.levels = { music: 65, rain: 63, effects: 65, ...levels }
    const begin = () => {
      this.started = true
      this.volume()
    }
    document.addEventListener('pointerdown', begin, { capture: true, once: true, passive: true })
    document.addEventListener('keydown', begin, { capture: true, once: true })
  }
  update(a) {
    if (this.theme?.key === a.key) return
    this.theme = a
    this.volume()
  }
  setSound(on) {
    this.enabled = on
    this.started = true
    this.volume()
  }
  volume() {
    const a = this.theme
    if (!a || !this.started) return
    const { music, rain, effects } = this.levels
    const wet = a.wet ? Math.round(rain * (a.storm ? 1 : 0.73) * (a.inside ? 0.78 : 1)) : 0
    const args = [
      trackName(a),
      this.enabled ? music : 0,
      this.enabled ? wet : 0,
      this.enabled ? effects : 0,
      a.inside,
    ]
    const key = args.join('/')
    if (key !== this.last) {
      this.bridge.mix(...args)
      this.last = key
    }
  }
  chime(notes) {
    if (!this.enabled || !this.levels.effects) return
    if (!this.started) {
      this.started = true
      this.volume()
    }
    notes.forEach((freq, i) => this.bridge.chime(Math.round(freq), i * 85))
  }
}
export class Music {
  constructor(enabled, levels) {
    if (window.LioraAudio?.mix && window.LioraAudio?.chime)
      return new AndroidMusic(window.LioraAudio, enabled, levels)
    this.enabled = enabled
    this.levels = { music: 65, rain: 63, effects: 65, ...levels }
    this.samples = {}
    const unlock = () => this.unlock()
    for (const type of ['pointerdown', 'touchend', 'keydown', 'click']) {
      document.addEventListener(type, unlock, { capture: true, passive: true })
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.ctx?.suspend().catch(() => {})
      else if (this.ctx && this.enabled) this.unlock()
    })
  }
  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!this.enabled || !AC || document.hidden || this.ctx?.state === 'running') return
    if (!this.ctx) {
      try {
        this.create(new AC())
      } catch {
        return
      }
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
  }
  create(ctx) {
    this.ctx = ctx
    this.master = mixNode(ctx, ctx.destination, 0.86)
    this.music = mixNode(ctx, this.master, 0)
    this.effects = mixNode(ctx, this.master, 0)
    this.reverb = ctx.createConvolver()
    this.reverb.buffer = noiseBuffer(ctx, 1.72, true, 3.3)
    this.reverb.connect(mixNode(ctx, this.music, 0.21))
    this.rain = mixNode(ctx, this.master, 0)
    this.glass = ctx.createBiquadFilter()
    this.glass.type = 'lowpass'
    this.glass.Q.value = -3
    this.glass.connect(this.rain)
    this.noise = noiseBuffer(ctx, 0.18, false, 4)
    this.nextDrop = 0
    this.change()
    setInterval(() => this.schedule(), 85)
  }
  setSound(on) {
    this.enabled = on
    if (on) this.unlock()
    this.volume()
  }
  volume() {
    if (!this.ctx) return
    const now = this.ctx.currentTime
    const a = this.theme
    glide(this.master.gain, this.enabled ? 0.86 : 0, now, 0.013)
    glide(this.effects.gain, this.levels.effects / 100, now, 0.025)
    glide(this.music.gain, this.levels.music / 100, now, 0.07)
    const strength = a?.storm ? 0.42 : 0.29
    glide(
      this.rain.gain,
      a?.wet ? (this.levels.rain / 100) * strength * (a.inside ? 0.78 : 1) : 0,
      now,
      0.17,
    )
    glide(this.glass.frequency, a?.inside ? 2650 : 8100, now)
    if (this.bed) this.bed.playbackRate.setTargetAtTime(a?.storm ? 1.18 : 1, now, 0.16)
  }
  update(next) {
    if (this.theme?.key === next.key) return
    this.theme = next
    if (this.ctx) this.change()
  }
  change() {
    const ctx = this.ctx
    if (!this.theme) return
    if (this.theme.wet && !this.bed) {
      this.bed = ctx.createBufferSource()
      this.bed.buffer = shower(ctx)
      this.bed.loop = true
      this.bed.connect(this.glass)
      this.bed.start()
    }
    this.volume()
    const time = ctx.currentTime
    if (this.track) {
      const old = this.track
      glide(old.gain, 0, time, 0.21)
      setTimeout(() => old.disconnect(), 1500)
    }
    this.track = mixNode(ctx, this.music, 0)
    this.track.connect(this.reverb)
    this.track.gain.setTargetAtTime(1, time, 0.19)
    this.step = 0
    this.next = time + 0.09
    this.schedule()
  }
  note([name, midi, level, length, offset], time, unit) {
    const ctx = this.ctx
    const { buffer, base } = (this.samples[name] ??= makeSample(ctx, name))
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.playbackRate.value = 2 ** ((midi - base) / 12)
    const gain = mixNode(ctx, this.track, level)
    const start = Math.max(ctx.currentTime + 0.005, time + unit * offset)
    const end = start + unit * length
    if (name === 'reed') {
      src.detune.setValueAtTime(0, start)
      // Slight vibrato on the longer flute notes.
      for (let k = 1; start + k * 0.052 < end; k++)
        src.detune.linearRampToValueAtTime((k % 2 ? 5 : -5) * Math.min(1, k / 7), start + k * 0.052)
    }
    gain.gain.setTargetAtTime(0, end, name === 'strings' ? 0.32 : 0.092)
    src.connect(gain)
    src.start(start)
    src.stop(end + 1.2)
  }
  splash(time) {
    const ctx = this.ctx
    const out = ctx.createStereoPanner()
    out.pan.value = Math.random() * 1.8 - 0.9
    out.connect(this.glass)
    const s = ctx.createBufferSource()
    s.buffer = this.noise
    s.playbackRate.value = 0.65 + Math.random() * 0.95
    s.connect(mixNode(ctx, out, 0.12 + Math.random() * 0.17))
    s.start(time)
    const ring = ctx.createOscillator()
    const hz = (this.theme.inside ? 550 : 800) + Math.random() * 900
    ring.frequency.setValueAtTime(hz, time)
    ring.frequency.exponentialRampToValueAtTime(hz * 1.56, time + 0.038)
    const vol = mixNode(ctx, out, 0.04 + Math.random() * 0.06)
    vol.gain.setTargetAtTime(0, time, 0.013)
    ring.connect(vol)
    ring.start(time)
    ring.stop(time + 0.11)
  }
  schedule() {
    const ctx = this.ctx,
      a = this.theme
    if (!a || !this.enabled || document.hidden || ctx.state !== 'running') return
    const time = ctx.currentTime
    const unit = 30 / a.bpm
    if (this.next < time - 0.12) this.next = time + 0.03
    while (this.next < time + 0.32) {
      if (this.levels.music > 0) {
        for (const tone of scoreStep(a, this.step)) this.note(tone, this.next, unit)
        if (a.place === 'ride' && !a.dark && this.step % 4 === 2) {
          const brush = ctx.createBufferSource()
          brush.buffer = this.noise
          brush.connect(mixNode(ctx, this.track, 0.024))
          brush.start(this.next)
        }
      }
      this.step = (this.step + 1) % 256
      this.next += unit
    }
    if (a.wet && this.levels.rain > 0) {
      this.nextDrop = Math.max(time, this.nextDrop)
      while (this.nextDrop < time + 0.25) {
        this.splash(this.nextDrop)
        this.nextDrop += (0.075 + Math.random() * 0.31) * (a.storm ? 0.54 : 1)
      }
    }
  }
  chime(notes) {
    this.unlock()
    const ctx = this.ctx
    if (!ctx || !this.enabled || !this.levels.effects) return
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = mixNode(ctx, this.effects, 0.0001)
      const start = ctx.currentTime + 0.085 * i
      osc.frequency.value = freq
      gain.gain.linearRampToValueAtTime(0.053, start + 0.006)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.37)
      osc.connect(gain)
      osc.start(start)
      osc.stop(start + 0.38)
    })
  }
}
