// Pak Darmo wears a sea-green cap, a red neckerchief and a brass hook pin.
// Same 32 × 48 world grid and 88 × 88 portrait grid as the two players.
import { sheet } from './ink.mjs'

function fisherman(frame) {
  const g = sheet(32, 48)
  const { r, stamp, at } = g
  stamp(6, 31, [
    '..kkkkkkkkkkkkkkk...',
    '..khhhhhmmhhhhhhk...',
    '..khhhhhhnhhhhhnk...',
    '...khhhhnknhhhnk....',
    '...knnnnkkknnnnk....',
    '...kmmmmk.kmmmmk....',
    '...kyYYyk.kyYYyk....',
    '...koyyyk.kyyyok....',
    '...koyyyk.kyyyok....',
    '...koyyyk.kyyyok....',
    '..koyYyyk.kyyYyok...',
    '.koyyyook.kooyyyok..',
    '.knnnnnnk.knnnnnnk..',
    '..kkkkkk...kkkkkk...',
  ])
  at(0, frame === 1 ? -1 : 0, () => {
    stamp(4, 20, [
      '......kkkkkkkkkkkk......',
      '....kkTTTtttttttTTkk....',
      '...kGGTkRRXXXXRRkTTTk...',
      '..kGGTtTRRXXXXRRTtTTtk..',
      '..kTTtktTRRXXRRTttktTk..',
      '.kGGTtkTTtgRRggtTtktTtk.',
      '.kTTttkGTYgggggYTtktTtk.',
      '.kTTttkTTtggtggtTtktTtk.',
      '.ktttgkTTtggtggtTtkgttk.',
      '.kggiikTTtgggggtTtkiigk.',
      '.kiiiikTTYeoeogYTtkiiik.',
      '..kasskTtteYYegtttksaqk.',
      '..kaqqktttgogogtttkaqqk.',
      '...kkktttgggggggtttkkk..',
      '.....kkkkkkkkkkkkkk.....',
    ])
    stamp(3, 2, [
      '.........kkkkkkkk.........',
      '.......kkGGAAAGGTkk.......',
      '.....kkGGGTTTTTTTTtkk.....',
      '....kGAGGTTTTTTTTTtttk....',
      '....kGGTtTTTTTTTTTYttk....',
      '...kGGTTtTTTTTTTYtYttgk...',
      '...kGTTTtTTTtttttYyttgk...',
      '...kttggggggggggggggggk...',
      '..kkkGAAAAAGGGGGGGTTTkkk..',
      '.kAGGGTTTTTTTTTTTTTTTttgk.',
      '.kTTtttttttgggggggggggggk.',
      '..kkkkkkkkkkkkkkkkkkkkkk..',
      '...kiwjqqqaaaaaaaaqqqjik..',
      '...kwiassssaaaaasssssijk..',
      '..kjiisiiiiissaaaiiiisijk.',
      '..kajssbbbbssaaasbbbbsjak.',
      '..kqiaaaasssauuaassaaaijk.',
      '...kjiqqqaqauuuuaqaqajik..',
      '....kiijiiwwqqwwiiijjik...',
      '....kjiiwwiibbiiwwiijjk...',
      '.....kjiiibwwwbiiiijjk....',
      '......kjiiibRbiiiijjk.....',
      '.......kkjiiiiiiijkk......',
      '.........kkkkkkkk.........',
    ])
    stamp(11, 26, ['RXXXXXXRRR', '..RRXRRR..', '....RR....'])
    for (const x of [11, 20]) {
      r('k', x, 17, 2, frame === 2 ? 1 : 2)
      if (frame !== 2) r('w', x, 17)
    }
  })
  return g
}

export function darmo() {
  const out = sheet(96, 48)
  for (let frame = 0; frame < 3; frame++) out.put(fisherman(frame), frame * 32, 0)
  return out
}

export function darmoPortrait() {
  const g = sheet(88, 88)
  const { p, l, r, ellipse: o, stamp, at } = g
  // Oilskin shoulders and the folded neckerchief.
  p('k', 1, 87, 4, 79, 10, 74, 23, 69, 21, 64, 27, 58, 60, 58, 67, 64, 65, 69, 79, 75, 84, 80, 86, 87)
  p('t', 3, 87, 6, 80, 13, 75, 24, 71, 62, 70, 78, 76, 83, 81, 84, 87)
  p('T', 4, 87, 7, 80, 13, 76, 24, 72, 34, 87)
  p('G', 6, 83, 8, 79, 22, 73, 24, 75, 13, 78)
  p('g', 26, 71, 62, 69, 55, 87, 31, 87)
  p('b', 26, 65, 62, 63, 57, 75, 51, 80, 57, 86, 46, 87, 42, 81, 33, 79)
  p('R', 28, 67, 60, 67, 52, 77, 44, 80, 37, 77)
  p('X', 30, 70, 42, 76, 53, 74, 48, 77, 41, 78, 35, 76)
  p('X', 45, 80, 50, 79, 54, 85, 48, 84)
  for (const flip of [false, true])
    at(
      flip ? 87 : 0,
      0,
      () => {
        p('k', 20, 68, 22, 63, 29, 60, 40, 85, 39, 87, 20, 77, 24, 74)
        p('T', 22, 67, 24, 64, 29, 63, 38, 85, 23, 77, 27, 74)
        l('G', 22, 67, 27, 73, 24, 77, 34, 82)
        r('Y', 28, 76, 3, 3)
        r('F', 28, 76, 2)
        l('g', 12, 81, 15, 84, 15, 87)
        o('k', 17, 48, 5, 8)
        o('q', 17, 48, 4, 7)
        o('a', 16, 47, 3, 5)
        l('d', 15, 48, 15, 45, 17, 45, 18, 49, 16, 51)
      },
      flip,
    )
  // Silvery beard and sun-browned cheeks.
  o('k', 43, 43, 27, 31)
  o('l', 43, 43, 26, 30)
  o('j', 43, 44, 25, 28)
  p('i', 19, 41, 64, 36, 67, 53, 65, 59, 60, 65, 51, 71, 37, 71, 26, 64, 21, 57)
  p('w', 22, 52, 33, 61, 58, 60, 53, 65, 45, 68, 34, 66, 26, 61)
  p('q', 22, 32, 63, 31, 64, 49, 60, 54, 53, 57, 35, 57, 25, 53, 22, 47)
  p('a', 23, 36, 62, 34, 61, 49, 55, 54, 29, 54, 23, 47)
  p('s', 25, 39, 44, 37, 43, 50, 33, 52, 25, 48)
  p('s', 47, 38, 59, 38, 61, 47, 52, 49)
  for (const flip of [false, true])
    at(
      flip ? 87 : 0,
      0,
      () => {
        p('i', 16, 31, 24, 32, 23, 43, 20, 48, 17, 43, 15, 44)
        l('w', 17, 36, 18, 42, 20, 40, 21, 37)
        p('b', 24, 42, 27, 38, 33, 36, 39, 37, 38, 40, 32, 40)
        p('i', 24, 40, 26, 37, 32, 35, 39, 36, 37, 39, 30, 39)
        l('w', 27, 37, 32, 36, 37, 37)
        // Smiling eyes, smile lines and freckles.
        l('q', 26, 47, 29, 44, 35, 43, 38, 45)
        l('k', 27, 46, 31, 43, 35, 43, 38, 45)
        l('k', 29, 46, 31, 44, 35, 44, 37, 45)
        r('a', 31, 47, 5)
        r('r', 26, 49, 8, 2)
        r('d', 28, 49)
        r('d', 31, 50)
        l('q', 24, 46, 27, 47)
        p('j', 44, 54, 37, 52, 28, 57, 23, 56, 28, 62, 36, 62, 43, 58)
        p('w', 43, 54, 36, 53, 30, 56, 25, 57, 30, 60, 38, 59, 43, 56)
        l('i', 28, 58, 33, 58, 39, 55)
      },
      flip,
    )
  p('b', 35, 58, 52, 58, 47, 64, 42, 64)
  r('P', 38, 59, 11, 2)
  r('X', 41, 62, 6, 2)
  o('q', 43, 51, 6, 4)
  o('r', 42, 50, 5, 3)
  r('s', 40, 48, 4, 2)
  l('P', 34, 66, 39, 69, 39, 67, 44, 69, 51, 66)
  // Peaked cap with stitched panels and enamel pin.
  p('k', 14, 31, 13, 19, 18, 11, 24, 7, 35, 4, 50, 4, 62, 8, 70, 16, 73, 28, 70, 33, 27, 34)
  p('g', 15, 30, 14, 19, 19, 12, 25, 8, 36, 5, 49, 5, 61, 9, 69, 17, 71, 29)
  p('T', 16, 25, 15, 19, 20, 12, 30, 8, 40, 6, 52, 7, 63, 12, 66, 21, 61, 24)
  p('G', 16, 20, 22, 12, 32, 9, 41, 7, 30, 13, 26, 21)
  l('A', 21, 14, 27, 11, 31, 10)
  l('t', 27, 24, 31, 13, 38, 7)
  l('t', 55, 23, 54, 14, 50, 8)
  p('t', 17, 25, 25, 22, 45, 20, 70, 22, 69, 27, 42, 25, 23, 28)
  l('g', 15, 25, 28, 22, 50, 21, 69, 23)
  stamp(57, 12, [
    '.....bbb..',
    '....bYFYb.',
    '.....byb..',
    '......bYb.',
    '......bYb.',
    '..bbb.bYb.',
    '.bYFYbbYb.',
    '.bYbbbYyb.',
    '..bYFFyb..',
    '...bbbb...',
  ])
  p('k', 11, 33, 20, 26, 34, 23, 56, 23, 71, 27, 77, 33, 73, 36, 57, 34, 35, 34, 18, 37, 12, 36)
  p('g', 13, 33, 22, 27, 35, 24, 55, 24, 70, 28, 75, 33, 72, 34, 57, 32, 36, 32, 16, 35)
  p('T', 14, 32, 23, 27, 36, 25, 54, 25, 64, 27, 70, 31, 51, 29, 34, 30)
  l('G', 16, 31, 26, 27, 41, 25, 54, 25)
  l('A', 15, 32, 27, 29, 39, 28, 49, 28)
  return g
}
