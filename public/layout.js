import { unit } from './views.js'
// Points on the 480 × 320 illustration are converted once to world coordinates.
// The path is defined at foot level. Leave space around lamps, beds and the bench.
const scale = (row) => row.map((n) => (typeof n === 'number' ? Math.round(n * unit) : n))
export const floors = {
  plaza: [
    [77, 183],
    [103, 172],
    [170, 172],
    [202, 184],
    [265, 184],
    [293, 171],
    [388, 171],
    [400, 190],
    [393, 209],
    [317, 211],
    [312, 235],
    [264, 238],
    [259, 277],
    [215, 277],
    [211, 243],
    [158, 243],
    [154, 211],
    [78, 211],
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
  plaza: [
    ['hall', 'Masuk balai desa', 136, 132, 136, 179, 59, 72, 'hall'],
    ['florist', 'Masuk toko bunga', 336, 129, 336, 178, 56, 71, 'shop'],
    ['town', 'Kembali ke area rumah', 243, 261, 239, 272, 89, 48, 'south'],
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
    ['coast', 'Tepi laut', 54, 132, 87, 146, 58, 39, 'coast'],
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
  if (scene === 'town') {
    if (from === 'plaza') return scale([226 + offset, 236])
    if (from === 'cottage') return scale([236 + offset, 190])
    if (from === 'room') return scale([399 + offset, 192])
    return receiver ? [865, 682] : [760, 670]
  }
  if (scene === 'plaza') {
    if (from === 'hall') return scale([136 + offset, 198])
    if (from === 'florist') return scale([336 + offset, 198])
    return scale([240 + offset, 220])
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
    if (!down && !['hall', 'cottage', 'home', 'exit'].includes(marker) && action !== 'florist') continue
    if (down !== vertical > 0) continue
    if (Math.abs(p[0] - tx) > (down ? 70 : 48)) continue
    if (down ? p[1] >= ty - 17 : p[1] <= ty + 3) return action
  }
}
