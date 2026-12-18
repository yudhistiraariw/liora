// Reactions travel with transient map presence. There is no saved message history.
export const moods = ['Senang', 'Jatuh cinta', 'Cium', 'Sedih', 'Kaget', 'Ngantuk']
export function face(role, index) {
  const n = index + (role === 'sender' ? 0 : 6)
  return (
    '<span class="face" aria-hidden="true" style="--fx:' +
    (n % 3) * 50 +
    '%;--fy:' +
    (Math.floor(n / 3) * 100) / 3 +
    '%"></span>'
  )
}
export function showFace(el, role, index) {
  const old = el.querySelector('.reaction')
  if (old && old.dataset.index === String(index)) return
  old?.remove()
  el.querySelector('.avatar .face')?.remove()
  if (!Number.isInteger(index) || !moods[index]) return
  const bubble = document.createElement('div')
  bubble.className = 'reaction'
  bubble.dataset.index = index
  bubble.role = 'img'
  bubble.setAttribute('aria-label', moods[index])
  bubble.innerHTML = face(role, index)
  el.querySelector('.avatar').innerHTML = face(role, index)
  el.append(bubble)
}
