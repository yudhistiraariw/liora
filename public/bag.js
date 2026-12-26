import { fish, fishingBook, rods } from './companions.js'
import { careTools, coinsOf } from './game.js'
import { spots } from './layout.js'
import { fishArt } from './shore.js'
import { bagSummary } from './boathouse.js'

const owner = (role) => (role === 'sender' ? 'Pengirim' : 'Penerima')

// Every scene change must follow a physical door, gate, path or desk zoom.
export const passages = {
  town: ['cottage', 'room', 'plaza', 'strand'],
  cottage: ['town'],
  room: ['town', 'desk'],
  desk: ['room'],
  plaza: ['town', 'florist', 'bakery', 'hall'],
  florist: ['plaza'],
  bakery: ['plaza'],
  hall: ['plaza'],
  strand: ['town', 'boathouse'],
  boathouse: ['strand'],
}

export const canTravel = (from, to) => !!passages[from]?.includes(to)

export function atSpot(pos, scene, action, limit = 44) {
  const spot = spots[scene]?.find(([key]) => key === action)
  if (!spot || !Array.isArray(pos) || pos.length !== 2) return false
  return Math.hypot(pos[0] - spot[4], pos[1] - spot[5]) <= limit
}

export function restoreHeld(previous, state, role) {
  if (!previous) return null
  const book = fishingBook(state, role)
  if (previous.kind === 'rod') return { kind: 'rod', tier: book.rod }
  if (previous.kind === 'fish' && book.bag[previous.id] > 0) return { kind: 'fish', id: previous.id }
  if (previous.kind === 'care' && role === 'receiver')
    return { kind: 'care', tier: state.careTool ?? 0 }
  return null
}

export function chosenFish(bag, held, pinned = null) {
  if (held?.kind === 'fish' && bag[held.id] > 0) return held.id
  if (Number.isInteger(pinned) && bag[pinned] > 0) return pinned
  const first = bag.findIndex((n) => n > 0)
  return first >= 0 ? first : null
}

export function hotbarSlots({ state, role, held = null, pinnedFish = null }) {
  const book = fishingBook(state, role)
  const summary = bagSummary(book.bag)
  const fishId = chosenFish(book.bag, held, pinnedFish)
  const careTier = state.careTool ?? 0
  const slots = [
    {
      key: 'rod',
      act: 'slot:rod',
      active: held?.kind === 'rod',
      label: rods[book.rod].name,
      art: `<i class="rod-art" aria-hidden="true" style="--tier:${book.rod}"></i>`,
    },
  ]
  if (role === 'receiver') {
    slots.push({
      key: 'care',
      act: 'slot:care',
      active: held?.kind === 'care',
      label: careTools[careTier].name,
      art: `<i class="can-art" aria-hidden="true" style="--tier:${careTier}"></i>`,
    })
  }
  slots.push(
    fishId !== null
      ? {
          key: 'fish',
          act: 'slot:fish',
          active: held?.kind === 'fish' && held.id === fishId,
          label: fish[fishId].name + ' (' + book.bag[fishId] + ')',
          art: fishArt(fishId),
          count: book.bag[fishId],
        }
      : {
          key: 'fish',
          act: 'bag:pocket',
          active: false,
          empty: true,
          label: 'Kantong ikan kosong',
          art: '<span class="slot-empty" aria-hidden="true"></span>',
        },
  )
  slots.push({
    key: 'bag',
    act: 'bag:pocket',
    active: false,
    label: 'Tas & Buku Pancing',
    art: '<i class="way-icon bag-icon" aria-hidden="true"></i>',
    count: summary.count || null,
  })
  return slots
}

export function renderHotbar(context) {
  const items = hotbarSlots(context)
    .map(
      (slot) =>
        `<button class="slot-btn ${slot.active ? 'active' : ''} ${slot.empty ? 'empty' : ''}" ` +
        `data-act="${slot.act}" aria-label="${slot.label}" title="${slot.label}" ` +
        `${slot.key === 'bag' ? '' : `aria-pressed="${slot.active ? 'true' : 'false'}"`}>` +
        `${slot.art}${slot.count ? `<em class="slot-count">${slot.count}</em>` : ''}</button>`,
    )
    .join('')
  return `<div class="hotbar" role="toolbar" aria-label="Bilah alat dan tas">${items}</div>`
}

export function bagDialog({
  state,
  role,
  held = null,
  scene = '',
  dialog,
  button,
  chip,
  tab = 'pocket',
}) {
  const book = fishingBook(state, role)
  const balance = coinsOf(state, role)
  const summary = bagSummary(book.bag)
  const careTier = state.careTool ?? 0
  const tabs =
    '<div class="row bag-tabs">' +
    chip('bag:pocket', 'Kantong' + (summary.count ? ' (' + summary.count + ')' : ''), tab === 'pocket') +
    chip('bag:book', 'Buku Pancing', tab === 'book') +
    '</div>'
  const header = `<div class="split"><b>${owner(role)}</b><span class="wallet">${balance} koin</span></div>`

  if (tab === 'book') {
    const species = book.counts.filter((n) => n > 0).length
    const entries = fish
      .map(
        (f, i) => `<div class="fish-entry ${book.counts[i] ? '' : 'undiscovered'}">
      ${fishArt(i)}<b>${f.name}</b><small>${f.rarity} · Rekor ${book.counts[i]}</small>
      <small>Kantong ${book.bag[i]} · ${f.price} koin/ekor</small>
      <small class="fish-note">${book.counts[i] ? f.note : 'Belum tertangkap di dermaga.'}</small>
      ${
        book.bag[i]
          ? button('holdFish:' + i, held?.kind === 'fish' && held.id === i ? 'Lepas' : 'Pegang')
          : ''
      }</div>`,
      )
      .join('')
    const footer =
      scene === 'strand'
        ? button('fishDock', 'Ke dermaga', 'gold')
        : button('close', 'Tutup', 'gold')
    return dialog(
      'bag',
      'Tas & Buku',
      `<div class="stack">${tabs}${header}
      <p class="textcenter small">Koleksi ${owner(role)} · ${species}/6 jenis · ${book.total} tangkapan</p>
      <div class="fish-library">${entries}</div>${footer}</div>`,
    )
  }

  const gearRows = [
    `<li class="${held?.kind === 'rod' ? 'equipped' : ''}">
      <i class="rod-art" style="--tier:${book.rod}"></i>
      <div><strong>${rods[book.rod].name}</strong><small>Joran pancing · Tingkat ${book.rod + 1}/3</small></div>
      ${button('slot:rod', held?.kind === 'rod' ? 'Lepas' : 'Pegang')}</li>`,
  ]
  if (role === 'receiver') {
    gearRows.push(
      `<li class="${held?.kind === 'care' ? 'equipped' : ''}">
        <i class="can-art" style="--tier:${careTier}"></i>
        <div><strong>${careTools[careTier].name}</strong><small>Alat rawat bunga · Tingkat ${careTier + 1}/3</small></div>
        ${button('slot:care', held?.kind === 'care' ? 'Lepas' : 'Pegang')}</li>`,
    )
  }

  const fishRows = book.bag
    .map((qty, i) => {
      if (!qty) return ''
      const holding = held?.kind === 'fish' && held.id === i
      return `<li class="${holding ? 'equipped' : ''}">${fishArt(i)}
        <div><strong>${fish[i].name} ×${qty}</strong>
        <small>${fish[i].price} koin/ekor · Miso +${fish[i].eat} kenyang, +${fish[i].play} senang</small></div>
        ${button('holdFish:' + i, holding ? 'Lepas' : 'Pegang')}</li>`
    })
    .join('')

  const hint =
    scene === 'boathouse'
      ? 'Buka Peti Jual Ikan di pondok ini untuk menjual hasil tangkapanmu.'
      : ['strand', 'room', 'cottage'].includes(scene)
        ? 'Pegang ikan lalu sapa Miso untuk langsung menyuapinya, atau bawa ke Pondok Pancing untuk dijual.'
        : 'Bawa ikan ke Pantai Seruni untuk diberikan ke Miso atau dijual di Pondok Pancing.'

  const pouch =
    role === 'receiver'
      ? `<p class="small textcenter">Kelopak tersimpan: ${state.petals ?? 0} · Embun hujan: ${state.dew ?? 0}/5</p>`
      : ''

  return dialog(
    'bag',
    'Tas & Buku',
    `<div class="stack">${tabs}${header}
    <ul class="tool-list">${gearRows.join('')}</ul>
    ${pouch}
    <div class="split"><b>Kantong ikan · ${summary.count} ekor</b><span class="small">Nilai ${summary.price} koin</span></div>
    ${
      fishRows
        ? `<ul class="tool-list">${fishRows}</ul><p class="subtle">${hint}</p>`
        : '<p class="textcenter subtle">Kantong ikanmu masih kosong. Berjalanlah ke dermaga Pantai Seruni untuk memancing.</p>'
    }
    ${button('close', 'Tutup', 'gold')}</div>`,
  )
}
