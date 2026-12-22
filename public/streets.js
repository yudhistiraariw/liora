// The large village consists of overlapping walkable lanes. Each intersection
// provides a waypoint. Endpoints in the same open space never need a detour.
const networks = new WeakMap()
const distance = ([x, y], [u, v]) => Math.hypot(x - u, y - v)
const contains = ([x, y], [a, b, c, d]) => x >= a && x <= c && y >= b && y <= d

export function nearestStreet(p, lanes) {
  // Most joystick updates are inside a lane. Project only at a boundary.
  for (const rect of lanes) if (contains(p, rect)) return p
  let best,
    shortest = Infinity
  for (const rect of lanes) {
    const [a, b, c, d] = rect
    const point = [Math.max(a, Math.min(c, p[0])), Math.max(b, Math.min(d, p[1]))]
    const delta = distance(p, point)
    if (delta < shortest) {
      shortest = delta
      best = point
    }
  }
  return best
}
function junctions(lanes) {
  if (networks.has(lanes)) return networks.get(lanes)
  const nodes = []
  for (let i = 0; i < lanes.length; i++) {
    const [a, b, c, d] = lanes[i]
    for (let j = 0; j < i; j++) {
      const [e, f, g, h] = lanes[j]
      const left = Math.max(a, e),
        top = Math.max(b, f),
        right = Math.min(c, g),
        bottom = Math.min(d, h)
      if (left <= right && top <= bottom) nodes.push([(left + right) / 2, (top + bottom) / 2])
    }
  }
  const links = nodes.map((p) =>
    nodes.flatMap((q, j) => (lanes.some((r) => contains(p, r) && contains(q, r)) ? [j] : [])),
  )
  const network = { nodes, links }
  networks.set(lanes, network)
  return network
}

// Clip a straight walk against every lane. Its intervals must cover the entire segment.
export function straightWalk(start, end, lanes) {
  const spans = []
  for (const rect of lanes) {
    let enter = 0,
      exit = 1
    for (let k = 0; k < 2; k++) {
      const step = end[k] - start[k]
      if (step === 0) {
        if (start[k] < rect[k] || start[k] > rect[k + 2]) exit = -1
        continue
      }
      const a = (rect[k] - start[k]) / step,
        b = (rect[k + 2] - start[k]) / step
      enter = Math.max(enter, Math.min(a, b))
      exit = Math.min(exit, Math.max(a, b))
    }
    if (enter <= exit) spans.push([enter, exit])
  }
  let covered = 0
  for (const [enter, exit] of spans.sort((a, b) => a[0] - b[0])) {
    if (enter > covered + 1e-9) return false
    covered = Math.max(covered, exit)
    if (covered >= 1) return true
  }
  return false
}

export function streetRoute(from, to, lanes) {
  const goal = nearestStreet(to, lanes)
  if (straightWalk(from, goal, lanes)) return [goal]
  const { nodes, links } = junctions(lanes)
  const points = [...nodes, from, goal],
    start = nodes.length,
    end = start + 1
  const shared = (p, q) => lanes.some((r) => contains(p, r) && contains(q, r))
  const dist = points.map(() => Infinity),
    previous = [],
    pending = new Set(points.keys())
  dist[start] = 0
  while (pending.size) {
    let i
    for (const j of pending) if (i === undefined || dist[j] < dist[i]) i = j
    if (i === end || !Number.isFinite(dist[i])) break
    pending.delete(i)
    const adjacent = i === start ? nodes.flatMap((p, j) => (shared(p, from) ? [j] : [])) : links[i]
    for (const j of shared(points[i], goal) ? [...adjacent, end] : adjacent) {
      const next = dist[i] + distance(points[i], points[j])
      if (next < dist[j]) {
        dist[j] = next
        previous[j] = i
      }
    }
  }
  if (!Number.isFinite(dist[end])) return [from]
  const path = []
  for (let j = end; j !== start; j = previous[j]) path.unshift(points[j])
  const result = []
  for (let cursor = from, i = 0; i < path.length; ) {
    let j = path.length - 1
    while (j > i && !straightWalk(cursor, path[j], lanes)) j--
    cursor = path[j]
    result.push(cursor)
    i = j + 1
  }
  return result
}
