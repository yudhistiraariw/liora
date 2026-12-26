import { fish, fishingBook, rods } from './companions.js'
import { careTools, coinsOf } from './game.js'
import { fishArt } from './shore.js'

const tales = [
  'Teri kecil suka datang bergerombol. Coba tengok air di bawah papan dermaga.',
  'Belanak Pasir berenang dekat pantai. Dulu Bapak sering melihatnya saat mencari kerang.',
  'Kakap Koral itu lincah. Saat ia berbalik, kendurkan sedikit tarikanmu.',
  'Ikan Kupu Senja! Warna siripnya mengingatkan Bapak pada langit sore di tanjung.',
  'Pari Bulan itu seperti layang-layang di bawah air. Jarang sekali ia mampir ke dermaga.',
  'Koi Bintang! Orang Seruni bilang, kalau melihatnya, titipkan satu harapan untuk orang yang jauh.',
]

export function greeting(sky, held, rod = 0) {
  if (held?.kind === 'fish' && tales[held.id]) return tales[held.id]
  if (sky.weather === 'storm')
    return 'Biar ombaknya reda dulu. Duduklah di sini, Bapak baru menyeduh teh.'
  if (sky.rain)
    return 'Dengar hujan di atap itu? Dulu, suara itu yang menemaniku menunggu surat dari seberang.'
  if (rod === 2)
    return 'Bintang Seruni itu buatan tangan Bapak. Benangnya kuat, tapi sentuhanmu tetap harus lembut.'
  if (rod === 1)
    return 'Kayu Halus enak dipakai, ya? Kalau ikan menyelam, lepaskan gulungan sebentar.'
  if (sky.night)
    return 'Lampu di tanjung itu berkedip untuk semua yang sedang mencari jalan pulang. Kamu juga, ya.'
  if (sky.phase === 'dawn')
    return 'Pagi sekali kamu datang! Coba lihat ujung dermaga. Teri perak suka berkumpul di sana.'
  if (sky.phase === 'dusk')
    return 'Menjelang senja, ada ikan yang warnanya seperti langit sore. Pernah melihatnya?'
  return 'Selamat datang di Pondok Pancing Seruni. Kalau rindu seseorang, Bapak suka duduk di dermaga. Laut terasa lebih kecil dari sana.'
}

const line = (text) =>
  `<div class="darmo-line"><img alt="Pak Darmo" src="img/v12-darmo-portrait.png"><p>${text}</p></div>`
const wallet = (balance) => `<span class="wallet">${balance} koin</span>`
const button = (key, text, disabled = false) =>
  `<button class="btn gold" data-act="${key}" ${disabled ? 'disabled' : ''}>${text}</button>`

function compareTools(current, balance, isRod) {
  const list = isRod ? rods : careTools
  const next = list[current + 1]
  const rows = list
    .map((item, tier) => {
      const title = item.name.replace(/^(Joran|Alat Rawat) /, '')
      const description = isRod
        ? 'Zona hijau ' +
          Math.round(item.bar * 100) +
          '% · Langka atau lebih tinggi ' +
          item.weights.slice(3).reduce((sum, n) => sum + n, 0) +
          '%'
        : [
            'Langkah biasa',
            'Gerakan 35% lebih cepat dan indikator air',
            'Rawat Ringkas dan siram otomatis berhenti',
          ][tier]
      const price =
        tier === current ? 'Dipakai' : tier < current ? 'Dimiliki' : item.price + ' koin'
      return `<li class="${tier === current ? 'equipped' : ''}">
      <i class="${isRod ? 'rod-art' : 'can-art'}" style="--tier:${tier}"></i>
      <div><strong>${title}</strong><small>${description}</small></div><b>${price}</b></li>`
    })
    .join('')
  const buy = next
    ? button(
        (isRod ? 'upgradeRod:' : 'upgradeCare:') + (current + 1),
        balance < next.price
          ? 'Kurang ' + (next.price - balance) + ' koin'
          : 'Tingkatkan · ' + next.price + ' koin',
        balance < next.price,
      )
    : '<p class="textcenter">Tingkat tertinggi sudah tercapai.</p>'
  return `<div class="stack"><div class="split"><b>Dompetmu</b>${wallet(balance)}</div>
    <ol class="tool-list">${rows}</ol>${buy}</div>`
}

export function toolShop({ state, role, dialog, button }) {
  dialog(
    'toolShop',
    'Alat rawat bunga',
    compareTools(state.careTool ?? 0, coinsOf(state, role), false) +
      `<div class="shop-more">${button('frames', 'Pilih bingkai foto')}</div>`,
  )
}

export function bagSummary(bag) {
  return bag.reduce(
    (summary, n, i) => {
      summary.count += n
      summary.price += n * fish[i].price
      return summary
    },
    { count: 0, price: 0 },
  )
}

function chest(book, balance) {
  const summary = bagSummary(book.bag)
  const rows = book.bag
    .map((n, i) =>
      n
        ? `<li>${fishArt(i)}
    <div><strong>${fish[i].name} ×${n}</strong><small>${fish[i].price} koin per ekor</small></div>
    ${button('offerFish:' + i, 'Jual')}</li>`
        : '',
    )
    .join('')
  return `<div class="stack">
    <div class="split"><b>Kantong · ${summary.count} ekor</b>${wallet(balance)}</div>
    ${
      rows
        ? `<ul class="tool-list">${rows}</ul>
      <p class="subtle">Rekor di Buku Pancing tetap tersimpan. Sisakan ikan jika ingin menyuapi Miso.</p>
      ${button('offerFish:all', 'Jual semua · ' + summary.price + ' koin')}`
        : line(
            'Belum ada ikan di kantongmu. Bapak bisa menimbang hasil tangkapanmu setelah kamu memancing di dermaga.',
          )
    }</div>`
}

export function saleOffer({ state, role, dialog, button }, selection) {
  const { bag, sales } = fishingBook(state, role)
  const all = selection === 'all'
  const index = Number(selection)
  const total = bagSummary(bag)
  const available = all ? total.count : bag[index]
  if (!available) throw Error('Kantong sudah berubah. Periksa peti lagi.')
  const price = all ? total.price : fish[index].price
  const item = all ? 'Seluruh isi kantong' : fish[index].name
  dialog(
    'sale',
    'Konfirmasi penjualan',
    `<div class="stack textcenter">
      <div class="sale-item" data-stock="${bag.join(',')}">${all ? '<i class="way-icon chest-icon"></i>' : fishArt(index)}<b>${item}</b></div>
      ${
        all
          ? '<p>' + available + ' ekor. Semua ikan di kantongmu akan dijual.</p>'
          : `<label>Jumlah <input type="number" min="1" max="${available}" value="1" inputmode="numeric"> dari ${available}</label>`
      }
      ${button('sellFish:' + sales + '-' + selection + '-1', 'Jual · ' + price + ' koin', 'gold')}
      ${button('fishChest', 'Batal')}</div>`,
    'fishChest',
    'sale',
  )
  if (!all) {
    const input = document.querySelector('.sale input')
    const confirm = document.querySelector('.sale .gold')
    input.oninput = () => {
      const n = input.valueAsNumber
      confirm.disabled = !Number.isInteger(n) || n < 1 || n > available
      confirm.textContent = confirm.disabled ? 'Periksa jumlah' : 'Jual · ' + n * price + ' koin'
      confirm.dataset.act = 'sellFish:' + sales + '-' + index + '-' + n
    }
  }
}

export function saleAction(value) {
  const [sale, choice, count] = value.split('-')
  const action = { type: 'sellFish', scene: 'boathouse', sale: Number(sale) }
  return choice === 'all'
    ? { ...action, all: true }
    : { ...action, fish: Number(choice), count: Number(count) }
}

export function inspectBoathouse(action, sky, dialog, { state = {}, role = 'sender', held } = {}) {
  const book = fishingBook(state, role)
  const balance = coinsOf(state, role)
  if (action === 'rodRack')
    return dialog(action, 'Rak Joran', compareTools(book.rod, balance, true))
  if (action === 'fishChest') return dialog(action, 'Peti Jual Ikan', chest(book, balance))
  return dialog(action, 'Pak Darmo', line(greeting(sky, held, book.rod)))
}
