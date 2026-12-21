import { sheet } from './ink.mjs'

// One small sign of the emotion above the actor. Keep both faces visible.
export function marks() {
  const atlas = sheet(16 * 6, 16)
  const { at, stamp, l, r } = atlas
  const spark = (x, y) => stamp(x, y, ['..k..', '.kFk.', 'kFwFk', '.kFk.', '..k..'])
  const heart = (x, y) => stamp(x, y, ['.kkk..kkk.', 'kXXXkkXXXk', 'kzwXXXXXXk', 'kzXXXXXXRk', 'kXXXXXXRRk', '.kXXXXRRk.', '..kXXRRk..', '...kRRk...', '....kk....'])
  stamp(2, 2, [
    '.....kkkkkkk',
    '...kkFFYYYYk',
    '...kYYkkkkYk',
    '...kYk...kYk',
    '...kYk...kYk',
    '...kYk.kkkYk',
    '...kYkkGGAAk',
    '...kYkkGAAGk',
    '.kkkYk.kkkk.',
    'kGGAAk......',
    'kGAAGk......',
    '.kkkk.......',
  ])
  spark(0, 2)
  at(16, 0, () => {
    heart(3, 4)
    spark(11, 0)
  })
  at(32, 0, () => {
    heart(0, 5)
    stamp(10, 1, ['.k.k.', 'kXkXk', 'kXXRk', '.kRk.', '..k..'])
  })
  at(48, 0, () => {
    stamp(1, 1, ['....k....', '...kIk...', '...kIk...', '..kIICk..', '..kCIIk..', '.kCIIIIk.', 'kCIIIIIBk', 'kCIIIIIBk', 'kIIIIIBBk', '.kBBBBBk.', '..kkkkk..'])
    stamp(10, 6, ['..k..', '.kIk.', '.kIk.', 'kCIIB', 'kIIBk', '.kkk.'])
  })
  at(64, 0, () => {
    stamp(4, 0, [
      '.kkkkk.',
      'kFwwFFk',
      'kFYYYyk',
      'kFYYYyk',
      '.kYYYk.',
      '.kFYyk.',
      '..kyk..',
      '..kyk..',
      '..kkk..',
      '.......',
      '..kkk..',
      '.kFFYk.',
      '.kYYyk.',
      '..kkk..',
    ])
    l('k', 1, 4, 2, 7)
    l('k', 14, 4, 13, 7)
    r('Y', 0, 5, 1, 2)
    r('Y', 15, 5, 1, 2)
  })
  at(80, 0, () => {
    stamp(0, 7, ['kkkkkkk', 'kCCCCIk', 'kkkIIkk', '..kIk..', '.kIIkkk', 'kICCCCk', 'kkkkkkk'])
    stamp(8, 0, ['kkkkkkk', 'kwwwwCk', 'kkkkCkk', '..kCk..', '.kCkkkk', 'kCwwwwk', 'kkkkkkk'])
  })
  return atlas
}
