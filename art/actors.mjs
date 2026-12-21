import { sheet } from './ink.mjs'

// The two heads are drawn on the same 32 px grid as the costumes.
// Shared fringe and profile silhouettes keep the face registered in every pose.
const fringe = [
  '..........kk............',
  '.........knnkk.kk.......',
  '......kkknhhhnknk.......',
  '....kkhhhhhnhhnhnkk.....',
  '...knhhmmhhhhnhhhnkkk...',
  '...khhmmhhnhhhhhhhhk....',
  '..knhmhhhhnhhhnhhhhnk...',
  '..khhnnhhnnhhhhnnhhnk...',
  '.knhhnnhnnnhmhhnnhhhk...',
  'knnhnnhmmnnhhhhhnnnhnkk.',
  '.knnhhhhnknnhhnnhhnnnk..',
  '.knnhhnkaaknnhhnnnhnnk..',
  'knnhnnkassaknnhknannnk..',
  '.knnkkaSSSsaknkaSSaknnk.',
  '.kknkSSSSSSsakSSSSSank..',
  '..knk..............kknk.',
  '...kk..............kk...',
]
const waves = [
  '..........kkkkk.........',
  '.......kkkddddckkk......',
  '.....kkdeeedddddcckk....',
  '....kddeeddddccddddck...',
  '...kdeeddddddccdddddck..',
  '..kdeedddcccdddccdddck..',
  '..kddddccddddddddccddck.',
  '.kcddddddeeeddcdedddcck.',
  '.kcdddefeedddcdddddcdck.',
  '.kcddeeddddccddccdcddck.',
  'kccddddddccdddcaacdddck.',
  '.kcdddddccdddcaSSacddck.',
  '.kcdcdcccccaaSSSSSaccdck',
  '.kccccaaSSSSSSSSSSSaccdk',
  '.kcdcaSSSSSSSSSSSSSaccdk',
  '.kcdck.............kcddk',
  '.kcdck.............kccdck',
]
const daisy = ['...kk..', '.kkwwkk', 'kwwwwLk', 'kiwYwwk', '.kwwik.', '.kwiGk.', '..kkk..']
const sideBoy = [
  '.......kk..kk.........',
  '......knnkkhk.........',
  '....kkhhhhhhnkkk......',
  '..kknhhhhhhhhhhnk.....',
  '..knnhhhmmhhhnhhnkk...',
  '.knhhhnmmhhhhhnhhnk...',
  '.knhhnhhhhhnnhhnnhnk..',
  'knnhnhhhnhhhnnhhhhhk..',
  '.knnhhhhhnhhhhnmmhhnkk',
  '.knnhhnhhmhhnhhhhhhnk.',
  'knnnhnhmmhhnnnhhhhnk..',
  '.knnnnnhhhnknnhhnnk...',
  '.knnnnnhhnkaaknnka....',
  '..knnnknnkassakna.....',
  '.knnnkaknkSSSSak......',
  '..knnk..k.............',
  '...knk................',
]
const sideGirl = [
  '.......kkkkkk.........',
  '.....kkdddddckkk......',
  '...kkdeeeddddddck.....',
  '..kddeedddddddddck....',
  '.kddeddccddddddddck...',
  '.kdddddddcccccdddck...',
  'kcdccdddddeeeeddddck..',
  'kccddddddefeddddedck..',
  'kcddeeeddddccdddeddck.',
  'kcdeedddddccdddccddck.',
  'kddcddddcccdcccaacddk.',
  'kdcddcdccccccaSSSack..',
  'kccdcddcccaSSSSSSSa...',
  'kcccddccaSSSSSSSSS....',
  'kcccdcckSSSSSSSSSS....',
  'kccdcdck..............',
  'kccddcck..............',
]

function longHair(g, side, back, swing) {
  const { p, l, r } = g
  // prettier-ignore
  p('k',
    6, 11, 22, 7, 26, 14, 26, 22, 28 + swing, 26, 27 + swing, 26, 27 + swing, 30, 29 + swing, 31, 25 + swing, 32, 25, 34,
    21, 33, 19, 35, 9, 33, 5 + swing, 34, 6 + swing, 32, 2 + swing, 31, 4 + swing, 28, 3, 26, 5, 22,
  )
  // prettier-ignore
  p('b',
    7, 13, 23, 10, 25, 16, 25, 22, 26 + swing, 25, 25 + swing, 27, 26 + swing, 30, 23 + swing, 31, 24, 33, 20, 32,
    17, 34, 10, 32, 7 + swing, 32, 4 + swing, 30, 6, 26, 5, 24,
  )
  p('c', 7, 15, 12, 11, 9, 24, 11, 29, 7 + swing, 31, 8, 29, 5 + swing, 29, 7, 25, 6, 23)
  p('d', 7, 18, 9, 21, 8, 25, 6, 28, 8, 24)
  if (side) {
    // The locks on the far side stop at the shoulder in profile.
    p('.', 22, 20, 31, 17, 31, 36, 20, 36, 20, 29)
  } else {
    p('c', 24, 12, 24, 21, 26 + swing, 25, 23 + swing, 24, 25 + swing, 29, 22 + swing, 31, 22, 25, 20, 23)
    l('d', 24, 26, 25 + swing, 28, 24 + swing, 29)
  }
  if (back) {
    p('c', 6, 12, 25, 12, 24, 21, 22, 24, 24 + swing, 28, 20, 31, 20, 27, 17, 32, 11, 31, 12, 28, 9, 29, 8, 24)
    p('d', 6, 11, 24, 9, 24, 18, 22, 21, 23, 23, 19, 21, 18, 26, 16, 28, 16, 24, 13, 21, 13, 25, 11, 27, 11, 23, 8, 20)
    l('e', 8, 23, 10, 25)
    l('e', 17, 22, 18, 23)
    l('b', 16, 28, 18, 25, 18, 23)
    r('e', 22, 26, 2)
    l('b', 7, 16, 10, 20, 9, 22)
  }
}

// Emotion is a small edit to the eyes, mouth and cheeks. No second head.
function expression(g, girl, mood) {
  const { r, l, at, stamp } = g
  const bright = girl ? 'Y' : 'A'
  for (let i = 0; i < 2; i++)
    at(
      i ? 31 : 0,
      0,
      () => {
        if ([0, 1, 2].includes(mood)) r('r', 8, 18, 5, 2)
        else r('p', 8, 18, 4)
        if (mood === 0) {
          l('k', 10, 17, 11, 16, 12, 16, 13, 17)
          if (girl) r('b', 9, 16)
        } else if (mood === 2 || mood === 6) {
          r('k', 10, 17, 4)
          r('k', 9, 16)
        } else if (mood === 5) {
          r('b', 10, 16, 4)
          r('c', 11, 17, 2)
          r('q', 10, 18, 3)
        } else if (mood === 1) {
          stamp(9, 14, ['.R.R.', 'RzXXX', 'RXXXR', '.RXR.', '..R..'])
        } else {
          const wide = mood === 4
          const y = wide ? 13 : 14
          if (girl) r('b', 9, y)
          r('k', 10, y, 4)
          r('k', 10, y, 3, 18 - y)
          r(girl ? 'o' : 'T', 11, 17, 2)
          r(bright, 11, 17)
          r('w', 10, y + 1)
          if (wide) {
            r('w', 10, 14, 1, 4)
            r('w', 13, 14, 1, 4)
            r('w', 11, 15)
          }
          if (mood === 3) {
            l('b', 10, 14, 12, 14, 13, 13)
            r('B', 10, 18, 2)
            r('I', 10, 19, 2, 2)
            r('C', 10, 19)
          }
        }
      },
      !!i,
    )
  if (mood === 0) {
    r('b', 14, 18, 4, 2)
    r('X', 15, 19, 2)
  } else if (mood === 2) stamp(15, 18, ['c.', '.b', 'c.'])
  else if (mood === 3) r('c', 14, 19, 4)
  else if (mood === 4 || mood === 5) r('b', 15, 18, 2, 2)
  else r(mood === 1 ? 'R' : 'q', 15, 19, 2)
}
export function head(g, girl, dir, mood = -1, swing = 0) {
  const { r, l, stamp, p } = g
  const back = dir === 2,
    side = dir === 1 || dir === 3
  if (back) {
    stamp(4, 1, (girl ? waves : fringe).slice(0, 11))
    if (!girl) {
      stamp(4, 9, [
        '.knnhhnnnhhhhnnhnhhnk..',
        'knnhnhhhnhnnhhhhhhhnkk.',
        '.knnhnnnnhhnnhhnnnnhnk.',
        '.knnnhhhhnnhhhnhhhhnnk.',
        'knnnnhmmhhhhhnnhhhhnnk.',
        '.knnnnhhhhnnnnnnhhnnnk.',
        '.kknnnnnnnhhnnnnnnnnkk.',
        '..knnnnnnnnnnnnnnnnnk..',
        '...knnnnnknnnnnknnnkk..',
        '..knknnnknnnnnnknnknk..',
        '....kknknnnnknnnknkk...',
        '......kkknnkkknkkk.....',
        '.........kk...k........',
      ])
      r('y', 6, 18, 1, 2)
    } else {
      longHair(g, false, true, swing)
      p('d', 6, 11, 8, 9, 13, 7, 21, 7, 24, 10, 24, 15, 11, 16)
      l('g', 6, 9, 11, 5, 19, 4, 23, 6, 25, 9)
      l('T', 6, 8, 11, 4, 19, 3, 23, 5, 25, 8)
      r('G', 11, 4, 4)
      r('A', 10, 5, 2)
      l('c', 14, 11, 13, 14, 14, 17)
      l('c', 23, 15, 22, 18)
      l('e', 6, 9, 9, 7, 12, 7, 13, 8)
      l('e', 16, 8, 19, 7, 23, 8, 24, 10)
      l('f', 8, 9, 10, 8)
      r('f', 12, 9, 2)
      l('c', 11, 12, 10, 15, 11, 17)
      l('c', 19, 11, 21, 14, 20, 17)
      l('e', 12, 18, 14, 19, 17, 19, 19, 18)
      r('g', 5, 10, 2, 3)
      r('i', 5, 10)
    }
    return
  }
  if (side) {
    p('k', 11, 10, 23, 9, 25, 12, 25, 16, 26, 17, 25, 18, 25, 20, 22, 22, 14, 22, 9, 16)
    p('a', 12, 12, 23, 10, 24, 16, 25, 17, 24, 18, 24, 20, 21, 21, 15, 21, 10, 16)
    p('S', 16, 13, 23, 12, 23, 16, 24, 17, 23, 18, 23, 20, 17, 20, 14, 16)
    stamp(5, 1, girl ? sideGirl : sideBoy)
    stamp(11, 15, ['kask', 'kasqk', '.kaa.', '..kk.'])
    if (!girl && dir === 1) {
      r('Y', 13, 18, 1, 2)
      r('F', 13, 18)
    }
    if (girl) {
      l('b', 15, 14, 16, 17, 15, 19, 16, 21)
      l('d', 14, 14, 15, 17, 14, 19)
      l('T', 13, 3, 10, 7, 10, 10)
      l('G', 14, 3, 11, 7, 11, 10)
      if (dir === 1) stamp(10, 8, daisy)
    }
    if (mood === 6) r('k', 20, 17, 3)
    else {
      r('k', 20, 15, 3, 4)
      r('w', 20, 16)
      r(girl ? 'y' : 'G', 21, 18)
    }
    r('r', 18, 18, 3)
    return
  }
  // Cheek and jaw outline
  p('k', 6, 10, 25, 10, 25, 17, 22, 20, 19, 22, 12, 22, 7, 19)
  p('a', 7, 11, 24, 10, 24, 17, 21, 20, 18, 21, 13, 21, 8, 18)
  p('S', 8, 12, 23, 11, 23, 17, 21, 19, 18, 20, 13, 20, 9, 18)
  r('S', 14, 21, 4)
  stamp(4, 1, girl ? waves : fringe)
  if (girl) {
    l('g', 10, 4, 13, 3, 19, 3, 23, 5, 25, 8)
    l('G', 11, 4, 13, 4, 15, 3, 18, 3, 22, 5, 24, 8)
    r('A', 13, 4, 3)
    stamp(21, 6, daisy)
    l('b', 8, 15, 8, 20, 9, 22, 8, 25)
    l('e', 7, 16, 7, 19, 8, 22)
    l('b', 23, 14, 23, 18, 22, 21, 23, 23)
    l('d', 24, 15, 24, 18, 23, 21)
  } else {
    r('a', 7, 17, 1, 2)
    r('a', 24, 17, 1, 2)
    r('k', 24, 19, 2)
    r('k', 24, 20, 1, 2)
    r('F', 24, 19)
    r('y', 24, 20)
    l('m', 8, 9, 10, 8)
    r('v', 11, 8)
    r('m', 15, 8, 2)
    r('m', 20, 9, 2)
  }
  expression(g, girl, mood)
}

function leg(g, girl, dir, side, phase) {
  const { at, p, l, r, stamp } = g
  const profile = dir === 1 || dir === 3
  const far = side === 1
  const rear = dir === 2
  const advance = phase * (far ? -1 : 1)
  const front = rear ? -advance : advance
  const kick = profile ? advance * ((far && advance < 0) || (!far && advance > 0) ? 8 : 5) : 0
  const dy = profile ? (far && advance === 0 ? -1 : 0) : front < 0 ? -3 : 0
  const shade = profile && far
  at(
    profile ? (far ? 2 : -2) : far ? 31 : 0,
    0,
    () => {
      const hip = profile ? 15 : 12
      const ankle = hip + kick
      const knee = hip + (profile ? Math.round(kick * 0.43) : 0)
      const toe = ankle + (profile ? 2 : -1)
      const end = 42 + dy
      p('k', hip - 3, 32, hip + 3, 32, knee + 3, 38, ankle + 3, end + 2, ankle - 2, end + 2, knee - 2, 38)
      p(shade ? 'n' : 'h', hip - 2, 33, hip + 2, 33, knee + 2, 38, ankle + 2, end + 1, ankle - 1, end + 1, knee - 1, 38)
      l('n', hip + 2, 35, knee + 1, 38, ankle + 2, end)
      if (girl) {
        r(shade ? 'j' : 'i', ankle - 1, end - 1, 4, 2)
        r(shade ? 'i' : 'w', ankle - 1, end - 1, 2)
      } else if (!shade) {
        l('m', hip - 1, 35, knee - 1, 37, knee + 1, 37)
        r('m', ankle - 1, end - 1, 2)
      }
      if (profile && advance < 0 && !girl) {
        stamp(ankle - 3, end - 1, ['.kkkkk..', 'kgggtk..', 'kgTTGk..', 'kiggTkk.', '.kkgiwik', '...kkikk', '.....kk.'])
      } else if (profile) {
        stamp(
          toe - 4,
          end,
          girl ? ['kkkkk...', 'keddck..', 'kdcddkk.', 'kccdddek', 'kbbbbbbk', '.kkkkkk.'] : ['kkkkk...', 'kTTggk..', 'kgTiiik.', 'kgggggik', 'kiiiiiik', '.kkkkkk.'],
        )
      } else if (rear && front < 0) {
        stamp(ankle - 2, end, ['.kkkk.', 'kbbbbk', 'koiiok', 'kkbbkk', 'kbccbk', 'kbbbbk', '.kkkk.'])
      } else {
        stamp(
          ankle - 3,
          end,
          girl ? ['.kkkkk.', '.kdedk.', '.kddck.', 'kedddck', 'kbbbbbk', '.kkkkk.'] : ['.kkkkk.', '.kGgtk.', '.kgggk.', 'kwwttgk', 'kiiiiik', '.kkkkk.'],
        )
      }
    },
    !profile && far,
  )
}

function sleeve(g, girl, x, y, shift, near = false) {
  const { p, l, r, stamp } = g
  const u = x + shift,
    v = y + 7
  p('k', x - 2, y, x + 2, y, x + 3, y + 3, u + 2, v, u + 2, v + 4, u + 1, v + 5, u - 2, v + 5, u - 3, v + 3, u - 3, v - 1, x - 3, y + 3)
  p(girl ? 'i' : 'y', x - 1, y + 1, x + 1, y + 1, x + 2, y + 3, u + 1, v + 1, u - 2, v + 1, x - 2, y + 3)
  l(girl ? 'w' : 'Y', x - 1, y + 2, x - 2, y + 3, u - 2, v - 1)
  l(girl ? 'j' : 'O', x + 1, y + 3, u + 1, v, u - 1, v - 1)
  r(girl ? 'i' : 'o', u - 2, v, 4, 2)
  r(girl ? 'w' : 'F', u - 2, v, 3)
  r('b', u - 2, v + 2, 4)
  stamp(u - 2, v + 3, ['aSSq', 'asak', '.kk.'])
  if (near && !girl) stamp(x - 2, y + 2, ['.gT', 'gGA', 'gg.'])
}
function body(g, girl, dir, phase) {
  const { at, r, p, l, stamp } = g
  const side = dir === 1 || dir === 3,
    back = dir === 2
  if (side) sleeve(g, girl, 18, 23, phase * 5)
  else {
    sleeve(g, girl, 8, 23 + (back ? phase : -phase), -Math.abs(phase))
    at(31, 0, () => sleeve(g, girl, 8, 23 + (back ? -phase : phase), -Math.abs(phase)), true)
  }
  if (girl) {
    p('k', 12, 21, 19, 21, 22, 24, 21, 30, 25, 37, 23, 39, 9, 39, 6, 37, 10, 30, 9, 25)
    p('g', 12, 22, 19, 22, 21, 24, 20, 30, 24, 37, 21, 38, 10, 38, 8, 37, 11, 30, 10, 25)
    p('T', 12, 24, 19, 24, 19, 30, 22, 36, 9, 36, 12, 30)
    l('G', 12, 32, 10, 36, 12, 36)
    l('G', 15, 32, 14, 36, 16, 36)
    l('g', 18, 31, 20, 36)
    l('A', 10, 37, 16, 37)
    r('G', 17, 37, 5)
    r('g', 11, 30, 10)
    r('G', 11, 29, 6)
    if (side) {
      l('i', 18, 22, 20, 26)
      r('O', 21, 24, 2, 3)
      r('Y', 21, 25)
    } else if (!back) {
      stamp(10, 21, ['TiiiaaaaiiiT', 'TwiiissiwiwT', 'TwwiissiiwwT', 'GTwiOOOoiwTg', 'GTToFyyyoTTg', 'GTTOyoyyOTTg', 'GTGoYtoYTTTg', 'GFTTTTTTTFYg'])
      r('F', 13, 31)
      r('F', 18, 31)
    }
  } else {
    p('k', 10, 21, 20, 21, 23, 24, 22, 33, 23, 35, 20, 36, 11, 36, 8, 35, 9, 25)
    p('O', 11, 22, 20, 22, 22, 24, 21, 31, 22, 34, 19, 35, 12, 35, 9, 34, 10, 25)
    p('y', 11, 23, 20, 23, 21, 25, 20, 32, 15, 33, 10, 32)
    p('Y', 11, 23, 15, 25, 14, 31, 10, 31)
    if (back) {
      stamp(11, 27, ['...AA....', '..AwA..G.', '..LA..AG.', '..TGAAG..', '...TGT...', '....T....'])
      l('b', 21, 23, 10, 31)
      l('e', 20, 23, 10, 30)
    } else if (side) {
      r('g', 20, 26, 2, 8)
      l('F', 18, 25, 19, 33)
      r('b', 11, 26, 3, 7)
      if (dir === 3) l('b', 19, 24, 12, 30)
    } else {
      stamp(12, 22, ['oiggggio', 'YiggggiY', 'FwgttgwY', 'YFTTTTFy', 'YFTGGTFy', 'yFTTGTYo', 'yFTGTGYo', 'yFTTTTyo', 'yFgttgyo', 'yFggggyo', 'oiggggio', 'orggggro'])
      l('k', 10, 23, 21, 31)
      l('b', 10, 24, 21, 32)
      l('e', 12, 25, 20, 31)
      r('F', 15, 27, 2)
      r('G', 17, 30)
    }
    if (back || side) {
      p('k', 9, 20, 18, 20, side ? 19 : 23, 23, 17, 27, 10, 25, 8, 22)
      p('j', 9, 21, 17, 21, side ? 18 : 22, 23, 17, 26, 11, 25)
      l('i', 10, 23, 15, 24, side ? 18 : 21, 23)
      r('w', 10, 22, 6)
    } else {
      stamp(8, 20, [
        '.kiiaaqqqqaaiik.',
        'kiiwiiaaaaiiwiik',
        'kiwwiiggggiiwwiik',
        'kiwiiiggggiiwiik',
        '.kjiiiggggiijkk.',
        '..kjiigttgiijk..',
        '...kwigttgiwk...',
        '....kigttgik....',
      ])
    }
    const bagX = back ? 6 : side ? 7 : 18
    if (!side || dir === 1) stamp(bagX, 29, ['.kkkkkk.', 'keddeddk', 'kfdddcdk', 'keeeyddk', 'kccoYcck', 'kdddbddk', 'kcdddcck', '.kkkkkk.'])
  }
  if (side) sleeve(g, girl, 15, 23, -phase * 5, true)
}

export function figure(girl, dir = 0, frame = 0, mood = -1) {
  const g = sheet(32, 48)
  const phase = [0, 1, 0, -1, 0, 0][frame]
  const bounce = frame === 2 || frame === 4 ? -1 : 0
  const side = dir === 1 || dir === 3
  g.at(
    dir === 3 ? 31 : 0,
    0,
    () => {
      leg(g, girl, dir, 1, phase)
      leg(g, girl, dir, 0, phase)
      g.at(0, bounce, () => {
        if (girl && dir !== 2) longHair(g, side, false, phase)
        body(g, girl, dir, phase)
        head(g, girl, dir, frame === 5 ? 6 : mood, phase)
      })
    },
    dir === 3,
  )
  return g
}
export function walkers(girl) {
  const out = sheet(32 * 6, 48 * 5)
  for (let col = 0; col < 6; col++) {
    for (let dir = 0; dir < 4; dir++) out.put(figure(girl, dir, col), 32 * col, dir * 48)
    out.put(figure(girl, 0, 0, col), 32 * col, 192)
  }
  return out
}
