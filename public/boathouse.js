// The displays are read-only. Inventory and purchases belong to the economy and shop packages.
export function greeting(sky) {
  if (sky.weather === 'storm') return 'Biar ombaknya reda dulu. Duduklah di sini, Bapak baru menyeduh teh.'
  if (sky.rain) return 'Dengar hujan di atap itu? Dulu, suara itu yang menemaniku menunggu surat dari seberang.'
  if (sky.night)
    return 'Lampu di tanjung itu berkedip untuk semua yang sedang mencari jalan pulang. Kamu juga, ya.'
  if (sky.phase === 'dawn')
    return 'Pagi sekali kamu datang! Coba lihat ujung dermaga. Teri perak suka berkumpul di sana.'
  if (sky.phase === 'dusk')
    return 'Menjelang senja, ada ikan yang warnanya seperti langit sore. Pernah melihatnya?'
  return 'Selamat datang di Pondok Pancing Seruni. Kalau rindu seseorang, Bapak suka duduk di dermaga. Laut terasa lebih kecil dari sana.'
}

export function inspectBoathouse(action, sky, dialog) {
  if (action === 'rodRack') {
    const rods = ['Bambu', 'Kayu Halus', 'Bintang Seruni']
    return dialog(
      action,
      'Rak Joran',
      '<div class="display-rods">' +
        rods.map((name, i) => `<div><i class="rod-art" style="--tier:${i}"></i>${name}</div>`).join('') +
        '</div>',
    )
  }
  const chest = action === 'fishChest'
  const line = chest
    ? 'Ikan segar disimpan di atas es. Lihat tanda koin di peti ini? Di sinilah Bapak menimbang hasil tangkapan para pemancing.'
    : greeting(sky)
  return dialog(
    action,
    chest ? 'Peti Jual Ikan' : 'Pak Darmo',
    `<div class="darmo-line"><img alt="Pak Darmo" src="img/v12-darmo-portrait.png"><p>${line}</p></div>`,
  )
}
