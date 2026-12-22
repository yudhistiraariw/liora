import { unit } from './views.js'

// Native pixel positions shared by the artist, navigation, map pins and weather effects.
export const district = { width: 1200, height: 800 }
export const worldSize = (scene) =>
  scene === 'plaza' ? [district.width * unit, district.height * unit] : [1536, 1024]
export const homes = [
  [132, 445, 'Rumah Melati', 'Pot melati putih berjajar rapi di bawah jendela.'],
  [339, 445, 'Rumah Anggrek', 'Anggrek ungu menjuntai di teras kayu.'],
  [866, 445, 'Rumah Surya', 'Bunga kuning menghadap ke arah lapangan.'],
  [1063, 445, 'Rumah Mawar', 'Mawar merah merambat di ujung pagar.'],
  [127, 665, 'Rumah Laut', 'Dari beranda ini, angin membawa aroma laut.'],
  [334, 665, 'Rumah Teratai', 'Ada jalan kecil ke kolam di samping rumah.'],
]
export const villagePlaces = [
  // action, label, native position of doorstep or point of interest, marker
  ['town', 'Bukit Liora', 600, 105, 'north'],
  ['bakery', 'Toko Roti', 212, 199, 'bread'],
  ['hall', 'Balai Desa', 445, 202, 'hall'],
  ['florist', 'Toko Bunga', 755, 202, 'shop'],
  ['post', 'Kantor Pos', 988, 199, 'mail'],
  ['fountain', 'Air Mancur', 600, 328],
  ['pond', 'Kolam Teratai', 520, 628],
  ['field', 'Lapangan', 876, 638],
  ...homes.map(([x, y, label], i) => ['home' + i, label, x, y]),
]
