import { unit } from './views.js'
import { homes, villagePlaces } from './district.js'
// Convert native pixels to world coordinates once.
// The path is defined at foot level. Leave space around lamps, beds and the bench.
const scale = (row) => row.map((n) => (typeof n === 'number' ? Math.round(n * unit) : n))
export const floors = {
  strand: [
    [36, 187],
    [90, 187],
    [90, 164],
    [122, 164],
    [122, 187],
    [258, 187],
    [271, 172],
    [310, 172],
    [310, 100],
    [334, 100],
    [334, 172],
    [448, 172],
    [448, 278],
    [44, 278],
    [36, 258],
  ].map(scale),
  boathouse: [
    [49, 184],
    [140, 184],
    [154, 172],
    [326, 172],
    [341, 184],
    [431, 184],
    [431, 224],
    [351, 224],
    [334, 248],
    [289, 259],
    [267, 259],
    [267, 280],
    [213, 280],
    [213, 259],
    [185, 259],
    [142, 239],
    [118, 205],
    [49, 205],
  ].map(scale),
  // Connected rectangles follow the streets and leave holes for the fountain, pond and buildings.
  plaza: {
    lanes: [
      [570, 99, 630, 258],
      [121, 237, 1080, 277],
      [85, 244, 1110, 270],
      [188, 213, 237, 258],
      [417, 216, 471, 258],
      [728, 216, 782, 258],
      [967, 213, 1015, 258],
      [488, 224, 710, 283],
      [511, 255, 689, 309],
      [515, 277, 565, 397],
      [635, 277, 685, 397],
      [516, 350, 684, 453],
      [466, 416, 734, 430],
      [536, 425, 664, 502],
      [86, 477, 1110, 510],
      [214, 260, 249, 716],
      [947, 260, 979, 500],
      [86, 698, 356, 726],
      [502, 504, 538, 585],
      [840, 488, 912, 590],
      [707, 566, 1043, 713],
      [722, 562, 1029, 715],
      [707, 553, 811, 584],
      [944, 554, 1045, 583],
      ...homes.map(([x, y]) => [x - 18, y + 14, x + 18, y + 58]),
    ].map(scale),
  },
  bakery: [
    [44, 158],
    [143, 158],
    [143, 171],
    [339, 171],
    [339, 158],
    [431, 158],
    [433, 177],
    [350, 177],
    [333, 199],
    [333, 241],
    [313, 254],
    [267, 259],
    [267, 280],
    [211, 280],
    [208, 259],
    [165, 247],
    [145, 234],
    [145, 191],
    [131, 178],
    [44, 178],
  ].map(scale),
  florist: [
    [122, 207],
    [148, 186],
    [156, 171],
    [324, 171],
    [338, 192],
    [368, 209],
    [389, 214],
    [381, 224],
    [333, 234],
    [331, 252],
    [273, 256],
    [267, 280],
    [212, 280],
    [206, 256],
    [151, 251],
    [145, 233],
    [91, 225],
    [90, 214],
  ].map(scale),
  hall: [
    [141, 160],
    [336, 160],
    [338, 190],
    [318, 202],
    [317, 238],
    [269, 254],
    [264, 281],
    [215, 281],
    [210, 254],
    [164, 244],
    [160, 200],
    [142, 186],
  ].map(scale),
  cottage: [
    [47, 194],
    [153, 186],
    [156, 166],
    [337, 166],
    [346, 188],
    [365, 194],
    [393, 192],
    [446, 195],
    [446, 222],
    [381, 223],
    [368, 242],
    [286, 249],
    [268, 280],
    [211, 280],
    [206, 260],
    [156, 244],
    [145, 225],
    [41, 208],
  ].map(scale),
  town: [
    [75, 129],
    [98, 136],
    [108, 154],
    [161, 156],
    [167, 175],
    [182, 175],
    [185, 159],
    [223, 159],
    [236, 155],
    [250, 159],
    [264, 174],
    [281, 174],
    [307, 163],
    [344, 166],
    [366, 182],
    [375, 180],
    [386, 168],
    [423, 166],
    [440, 190],
    [436, 227],
    [383, 237],
    [380, 207],
    [361, 207],
    [351, 209],
    [296, 209],
    [289, 239],
    [262, 249],
    [253, 278],
    [201, 278],
    [192, 255],
    [115, 251],
    [116, 216],
    [75, 191],
  ].map(scale),
  room: [
    [28, 220],
    [74, 213],
    [83, 162],
    [241, 162],
    [256, 151],
    [297, 151],
    [307, 184],
    [388, 184],
    [411, 169],
    [419, 136],
    [451, 136],
    [452, 209],
    [394, 214],
    [376, 241],
    [308, 251],
    [290, 277],
    [185, 277],
    [155, 257],
    [111, 239],
    [29, 238],
  ].map(scale),
}
// Action, label, center of tap area, walk destination, tap size and marker.
export const spots = {
  strand: [
    ['fishDock', 'Memancing di dermaga', 322, 111, 322, 124, 34, 54, 'coast'],
    ['boathouse', 'Masuk ke Pondok Pancing', 106, 135, 106, 167, 56, 72, 'north'],
    ['pet', 'Rawat Miso', 224, 172, 224, 201, 59, 47],
    ['coast', 'Cari kelopak atau embun', 421, 170, 408, 197, 48, 42, 'coast'],
    ['town', 'Kembali ke Bukit Liora', 238, 272, 238, 275, 70, 48, 'south'],
  ].map(scale),
  boathouse: [
    ['darmo', 'Sapa Pak Darmo', 240, 119, 240, 181, 150, 90],
    ['fishChest', 'Peti Jual Ikan', 89, 137, 89, 196, 92, 82],
    ['rodRack', 'Rak Joran', 391, 134, 391, 196, 91, 88],
    ['strand', 'Kembali ke Pantai Seruni', 240, 271, 240, 275, 79, 52, 'south'],
  ].map(scale),
  plaza: villagePlaces.map(([action, label, x, y, marker]) => {
    if (action === 'town')
      return scale([action, 'Naik ke Bukit Liora', x, 103, x, y, 75, 70, marker])
    if (action === 'fountain') return scale([action, label, x, y - 7, x, y + 33, 68, 54])
    if (action === 'pond') return scale([action, label, x, 580, x, 578, 64, 55])
    if (action === 'field') return scale([action, label, x, y, x, y, 48, 42])
    return scale([action, label, x, y - 24, x, y + 18, 56, 71, marker])
  }),
  bakery: [
    ['menuBread', 'Lihat etalase roti', 240, 127, 240, 179, 182, 81, 'bread'],
    ['cupLeft', 'Teh dan donat', 83, 196, 147, 202, 96, 69],
    ['cupRight', 'Teh dan kue', 398, 196, 330, 202, 96, 69],
    ['cat', 'Sapa kucing', 146, 265, 173, 237, 34, 25],
    ['plaza', 'Keluar ke desa', 240, 269, 240, 273, 79, 52, 'south'],
  ].map(scale),
  florist: [
    ['counter', 'Pilih bunga di kasir', 240, 126, 239, 176, 160, 77, 'shop'],
    ['blooms', 'Lihat rak bunga', 85, 162, 148, 204, 123, 76],
    ['buds', 'Lihat rak kuncup', 393, 162, 338, 207, 115, 77],
    ['cat', 'Sapa kucing', 65, 223, 109, 221, 35, 25],
    ['plaza', 'Keluar ke alun-alun', 240, 269, 240, 273, 79, 52, 'south'],
  ].map(scale),
  hall: [
    ['board', 'Baca papan desa', 240, 88, 240, 169, 135, 134, 'notice'],
    ['plaza', 'Keluar ke alun-alun', 240, 269, 240, 273, 79, 52, 'south'],
  ].map(scale),
  cottage: [
    ['journal', 'Buku pengiriman', 222, 130, 222, 171, 141, 58, 'book'],
    ['job', 'Ambil pesanan', 96, 141, 105, 190, 100, 76, 'job'],
    ['cat', 'Sapa kucing', 371, 205, 371, 220, 34, 25],
    ['town', 'Kembali ke area rumah', 240, 269, 240, 273, 79, 52, 'south'],
  ].map(scale),
  town: [
    ['strand', 'Jalan ke Pantai Seruni', 54, 132, 87, 146, 58, 39, 'coast'],
    ['cottage', 'Rumah pengirim', 236, 121, 236, 162, 49, 58, 'cottage'],
    ['plaza', 'Ke alun-alun desa', 245, 259, 222, 271, 95, 54, 'south'],
    ['job', 'Antar pesanan', 134, 134, 134, 161, 55, 38, 'job'],
    ['visit', 'Kunjungi kamar', 399, 126, 399, 173, 49, 54, 'home'],
    ['pair', 'Main berdua', 331, 143, 331, 174, 31, 42],
    ['cat', 'Sapa kucing', 270, 161, 270, 180, 28, 27],
  ].map(scale),
  room: [
    ['desk', 'Meja bunga', 163, 130, 163, 171, 156, 48, 'desk'],
    ['cat', 'Sapa kucing', 344, 129, 344, 190, 33, 30],
    ['town', 'Keluar ke area rumah', 434, 87, 434, 148, 52, 82, 'exit'],
  ].map(scale),
}

// Enter on the walking side of each door. A time-of-day repaint keeps the current position.
export function arrival(scene, from, role) {
  const receiver = role === 'receiver'
  const offset = receiver ? 12 : -12
  if (scene === 'strand') {
    if (from === 'boathouse') return scale([106 + offset, 204])
    return scale([238 + offset, 236])
  }
  if (scene === 'town') {
    if (from === 'strand') return scale([92 + offset, 150])
    if (from === 'plaza') return scale([226 + offset, 220])
    if (from === 'cottage') return scale([236 + offset, 190])
    if (from === 'room') return scale([399 + offset, 192])
    return receiver ? [865, 682] : [760, 670]
  }
  if (scene === 'plaza') {
    const door = villagePlaces.find(
      ([key]) => key === from && ['bakery', 'hall', 'florist'].includes(key),
    )
    if (door) return scale([door[2] + offset, door[3] + 44])
    return scale([600 + offset, 178])
  }
  if (scene === 'room') return receiver ? [599, 700] : [807, 685]
  return scale([240 + offset, 222])
}

// Walking through the bottom of an aisle or up to a door also works with the stick.
export function passage(scene, p, vertical) {
  if (Math.abs(vertical) < 0.4) return
  for (const spot of spots[scene]) {
    const action = spot[0],
      tx = spot[4],
      ty = spot[5],
      marker = spot[8]
    const down = marker === 'south'
    if (
      !down &&
      !['hall', 'cottage', 'home', 'exit', 'north'].includes(marker) &&
      !['florist', 'bakery'].includes(action)
    )
      continue
    if (down !== vertical > 0) continue
    if (Math.abs(p[0] - tx) > (down || marker === 'north' ? 78 : 48)) continue
    if (Math.abs(p[1] - ty) > 72) continue
    if (down ? p[1] >= ty - 17 : p[1] <= ty + 3) return action
  }
}
