// Portrait columns are neutral, six reactions, then the idle blink.
export const moods = ['Senang', 'Jatuh cinta', 'Cium', 'Sedih', 'Kaget', 'Ngantuk']
export const validMood = (index) => Number.isInteger(index) && index >= 0 && index < moods.length

export function face(role, index = null) {
  const active = validMood(index)
  const x = active ? ((index + 1) * 100) / 7 : 0
  return (
    '<span class="face ' +
    role +
    (active ? '' : ' resting') +
    '" aria-hidden="true" style="--fx:' +
    x +
    '%"></span>'
  )
}

// Rows 0..3 are down, right, up and left. Row 4 contains complete expressive
// poses, drawn on the same body. The second head overlay from v4 is gone.
export function pose(direction, flip, moving, phase, blink, index) {
  if (!moving && validMood(index)) return [index, 4]
  const row = direction === 1 && flip ? 3 : direction
  const col = moving ? 1 + (Math.floor(phase) % 4) : blink && row !== 2 ? 5 : 0
  return [col, row]
}

export function showMark(el, index) {
  el.querySelector('.reaction')?.remove()
  if (!validMood(index)) return
  const mark = document.createElement('span')
  mark.className = 'reaction'
  mark.dataset.index = index
  mark.role = 'img'
  mark.setAttribute('aria-label', moods[index])
  mark.style.backgroundPositionX = index * 20 + '%'
  el.append(mark)
}
