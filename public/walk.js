import { showMark, pose, validMood } from './faces.js'
import { clamp } from './game.js'
import { animateScenery } from './weather.js'
import { worldSize } from './district.js'
import { nearestStreet, streetRoute } from './streets.js'
import { floors, spots, arrival, passage } from './layout.js'

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const keys = {
  ArrowLeft: [-1, 0],
  a: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
  ArrowUp: [0, -1],
  w: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
}
function nearestOnSegment([x, y], [ax, ay], [bx, by]) {
  const dx = bx - ax,
    dy = by - ay
  const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
  return [ax + t * dx, ay + t * dy]
}
function insideFloor(x, y, points) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i],
      b = points[j]
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0])
      inside = !inside
  }
  return inside
}
export function onFloor(p, points) {
  if (points.lanes) return nearestStreet(p, points.lanes)
  if (insideFloor(p[0], p[1], points)) return p
  let best,
    shortest = Infinity
  for (let i = 0; i < points.length; i++) {
    const near = nearestOnSegment(p, points[i], points[(i + 1) % points.length])
    const d = (p[0] - near[0]) ** 2 + (p[1] - near[1]) ** 2
    if (d < shortest) {
      best = near
      shortest = d
    }
  }
  return best
}
// Test one midpoint between each pair of polygon crossings, including boundary walks.
// No per-pixel route sampling on the input thread.
function straight(a, b, floor) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1]
  const cuts = [0, 1]
  for (let i = 0; i < floor.length; i++) {
    const u = floor[i],
      v = floor[(i + 1) % floor.length],
      x = v[0] - u[0],
      y = v[1] - u[1]
    const det = dx * y - dy * x
    if (Math.abs(det) < 1e-9) continue
    const ax = u[0] - a[0],
      ay = u[1] - a[1]
    const f = (ax * y - ay * x) / det,
      g = (ax * dy - ay * dx) / det
    if (f > 0 && f < 1 && g >= -1e-9 && g <= 1 + 1e-9) cuts.push(f)
  }
  cuts.sort((x, y) => x - y)
  for (let i = 1; i < cuts.length; i++) {
    if (cuts[i] - cuts[i - 1] < 1e-9) continue
    const t = (cuts[i - 1] + cuts[i]) * 0.5,
      p = [a[0] + dx * t, a[1] + dy * t]
    if (distance(p, onFloor(p, floor)) > 0.001) return false
  }
  return true
}
const visibility = new WeakMap()
// A visibility graph keeps tap-to-walk paths inside even the narrow side streets.
export function route(from, to, floor) {
  if (floor.lanes) return streetRoute(from, to, floor.lanes)
  const goal = onFloor(to, floor)
  if (straight(from, goal, floor)) return [goal]
  let links = visibility.get(floor)
  if (!links) {
    links = floor.map((p, i) => floor.slice(0, i).map((q) => straight(p, q, floor)))
    visibility.set(floor, links)
  }
  const path = [from, goal, ...floor]
  const cost = path.map(() => Infinity)
  const via = []
  const queue = new Set(path.keys())
  cost[0] = 0
  while (queue.size) {
    let i
    for (const k of queue) if (i === undefined || cost[k] < cost[i]) i = k
    if (i === 1) break
    queue.delete(i)
    const a = path[i]
    for (const j of queue) {
      const b = path[j],
        length = distance(a, b)
      if (cost[i] + length >= cost[j]) continue
      const clear =
        i >= 2 && j >= 2 ? links[Math.max(i, j) - 2][Math.min(i, j) - 2] : straight(a, b, floor)
      if (clear) {
        cost[j] = cost[i] + length
        via[j] = i
      }
    }
  }
  const steps = []
  for (let i = 1; i; i = via[i]) steps.unshift(path[i])
  return steps
}

const positions = new Map()
function actor(role, p, partner = false) {
  const el = document.createElement('div')
  el.className = 'actor ' + role + (partner ? ' partner' : '')
  el.setAttribute('aria-label', role === 'sender' ? 'Pengirim' : 'Penerima')
  el.innerHTML = '<i></i><div class="avatar"></div>'
  const body = el.lastElementChild
  let direction = 0,
    flip = false,
    phase = 0,
    last = '',
    emotion = null
  let drawnX, drawnY, item, itemKey
  function hold(held) {
    const next = held ? held.kind + (held.id ?? held.tier) : ''
    if (itemKey === next) return
    itemKey = next
    item?.remove()
    if (!held) return
    item = document.createElement('span')
    item.className = 'held-item ' + { fish: 'fish-art', rod: 'rod-art', care: 'can-art' }[held.kind]
    item.setAttribute('aria-hidden', 'true')
    item.style.setProperty(held.kind === 'fish' ? '--fish' : '--tier', held.id ?? held.tier)
    el.append(item)
  }
  const blinkOffset = role === 'sender' ? 0 : 1540
  function express(value) {
    const index = validMood(value) ? value : null
    if (emotion === index) return
    emotion = index
    if (index !== null) {
      direction = 0
      flip = false
    }
    showMark(el, index)
  }
  function locate(next, dt, time = 0) {
    const dx = next[0] - p[0],
      dy = next[1] - p[1]
    const step = Math.hypot(dx, dy)
    const moving = step > 0.001
    if (moving) {
      direction = Math.abs(dx) > Math.abs(dy) * 0.8 ? 1 : dy < 0 ? 2 : 0
      flip = direction === 1 && dx < 0
      phase += Math.min(step, dt * 380) / 26
    }
    p = next
    const blink = (time + blinkOffset) % 4360 > 4210
    const [col, row] = pose(direction, flip, moving, phase, blink, emotion)
    const key = row * 6 + col
    if (key !== last) {
      body.style.backgroundPosition = col * 20 + '% ' + row * 25 + '%'
      body.classList.toggle('express', row === 4)
      el.dataset.look = row
      last = key
    }
    if (drawnX !== p[0] || drawnY !== p[1]) {
      drawnX = p[0]
      drawnY = p[1]
      el.style.transform = 'translate3d(' + drawnX.toFixed(2) + 'px,' + drawnY.toFixed(2) + 'px,0)'
    }
  }
  locate(p, 0)
  return {
    el,
    hold,
    locate,
    get pos() {
      return p
    },
    get facing() {
      return [direction, flip]
    },
    express,
    get reacting() {
      return emotion !== null
    },
    face(facing) {
      if (facing) {
        direction = facing[0]
        flip = facing[1]
      }
    },
  }
}
function stickControl(root, onMove, signal) {
  const stick = document.createElement('div')
  stick.className = 'joystick'
  stick.setAttribute('aria-label', 'Joystick jalan')
  stick.innerHTML = '<i></i><span></span>'
  root.append(stick)
  const knob = stick.lastElementChild
  let rect
  function reset() {
    rect = null
    knob.style.translate = '0 0'
    stick.classList.remove('active')
    onMove([0, 0])
  }
  function move(e) {
    rect ??= stick.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2,
      y = e.clientY - rect.top - rect.height / 2
    const limit = rect.width * 0.32
    const mag = Math.max(limit, Math.hypot(x, y))
    const dx = x / mag,
      dy = y / mag
    knob.style.translate = dx * limit + 'px ' + dy * limit + 'px'
    onMove([dx, dy])
  }
  stick.onpointerdown = (e) => {
    if (!e.isPrimary) return
    e.stopPropagation()
    rect = stick.getBoundingClientRect()
    stick.classList.add('active')
    stick.setPointerCapture(e.pointerId)
    move(e)
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) move(e)
  }
  stick.onlostpointercapture = reset
  window.addEventListener('blur', reset, { signal })
  return reset
}

export function walk(root, scene, role, night, trigger, onWalk, from) {
  const floor = floors[scene]
  const key = role + scene
  const start = arrival(scene, from, role)
  const repaint = scene === from || (from === 'desk' && scene === 'room')
  let p = repaint ? positions.get(key) || start : start
  positions.set(key, p)
  const controller = new AbortController(),
    signal = controller.signal
  root.innerHTML =
    '<div class="map ' + scene + (night ? ' night' : '') + '"><div class="target"></div></div>'
  const map = root.firstElementChild
  const [mapWidth, mapHeight] = worldSize(scene)
  map.style.width = mapWidth + 'px'
  map.style.height = mapHeight + 'px'
  const target = map.firstElementChild
  const local = actor(role, p)
  // Preserve the travel direction at the two ends of the hill road.
  if (scene === 'town' && from === 'plaza') local.face([2, false])
  local.el.style.zIndex = '2'
  map.append(local.el)
  const endWeather = animateScenery(map, scene, night)
  let peer, remote
  const buttons = spots[scene]
    .filter((s) => role !== 'receiver' || s[0] !== 'job')
    .map(([action, label, x, y, tx, ty, w, h, marker]) => {
      if (role === 'receiver' && action === 'counter') label = 'Pilih alat rawat atau bingkai'
      if (role === 'receiver' && action === 'journal') label = 'Buku hadiah'
      if (role === 'receiver' && action === 'visit') label = 'Pulang ke kamar'
      const el = document.createElement('button')
      el.className = 'landmark ' + action
      el.setAttribute('aria-label', label)
      el.title = label
      el.style.cssText =
        'left:' + (x - w / 2) + 'px;top:' + (y - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px'
      if (marker) {
        const symbols = {
          coast: '<i class="tool" style="--col:1;--row:1;--size:35px"></i>',
          job: '<i class="mark"></i>',
          shop: '<i class="flower" style="--col:1;--row:1;--size:34px"></i>',
          home: '<i class="pixel-heart"></i>',
          cottage: '<i class="way-icon cottage-icon"></i>',
          hall: '<i class="way-icon"></i>',
          north: '<i class="way-down"></i>',
          bread: '<i class="way-icon bread-icon"></i>',
          mail: '<i class="way-icon mail-icon"></i>',
          south: '<i class="way-down"></i>',
          notice: '<i class="way-icon book-icon"></i>',
          book: '<i class="way-icon book-icon"></i>',
          exit: '↑',
          desk: '<i class="magnify"></i>',
        }
        el.classList.add('marker-' + marker)
        el.innerHTML = '<div class="bubble">' + symbols[marker] + '</div>'
      }
      map.append(el)
      // Leave a place for the other player when meeting at a shared destination.
      const meet = scene === 'plaza' && ['field', 'pond', 'fountain'].includes(action)
      const goal = onFloor([tx + (meet ? (role === 'sender' ? -42 : 42) : 0), ty], floor)
      el.onclick = () => go(goal, action)
      return { el, goal, action }
    })
  let steps = [],
    action = null,
    joy = [0, 0],
    frame,
    prev = performance.now()
  let width,
    height,
    scale,
    lastX,
    lastY,
    nearStart = true
  const held = new Set()
  function cancel() {
    if (!steps.length && target.hidden) return
    steps = []
    action = null
    target.hidden = true
  }
  function go(point, act) {
    if (root.inert) return
    steps = route(p, point, floor)
    action = act
    const [x, y] = steps.at(-1)
    target.hidden = false
    target.style.left = x + 'px'
    target.style.top = y + 'px'
  }
  target.hidden = true
  const resetStick = stickControl(
    root,
    (move) => {
      joy = move
    },
    signal,
  )
  function reset() {
    held.clear()
    resetStick()
    cancel()
  }
  map.onpointerdown = (e) => {
    if (e.button !== 0 || e.target.closest('button')) return
    const rect = map.getBoundingClientRect()
    go([(e.clientX - rect.x) / scale, (e.clientY - rect.y) / scale], null)
  }
  function resize() {
    width = root.clientWidth
    height = root.clientHeight
    scale =
      scene === 'plaza'
        ? Math.max(width / 1920, height / 1360)
        : Math.max(width / mapWidth, height / mapHeight)
    lastX = lastY = undefined
    camera()
  }
  function camera() {
    const focus = scene === 'room' ? p[0] - Math.min((width / scale) * 0.14, 95) : p[0]
    const mapX = clamp(width / 2 - focus * scale, width - mapWidth * scale, 0)
    const mapY = clamp(
      height * (scene === 'plaza' ? 0.56 : 0.72) - p[1] * scale,
      height - mapHeight * scale,
      0,
    )
    if (lastX === mapX && lastY === mapY) return
    lastX = mapX
    lastY = mapY
    map.style.transform =
      'translate3d(' + mapX.toFixed(2) + 'px,' + mapY.toFixed(2) + 'px,0) scale(' + scale + ')'
  }
  const observer = new ResizeObserver(resize)
  observer.observe(root)
  resize()
  window.addEventListener('blur', reset, { signal })
  document.addEventListener(
    'keydown',
    (e) => {
      if (root.inert || e.altKey || e.metaKey || e.ctrlKey) return
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (keys[k]) {
        e.preventDefault()
        // After crossing a map boundary, wait for a fresh press before moving again.
        if (!e.repeat) held.add(k)
      } else if (k === 'e' && !e.repeat) {
        const near = buttons
          .filter((b) => b.el.classList.contains('near'))
          .sort((a, b) => distance(p, a.goal) - distance(p, b.goal))[0]
        if (near) near.el.click()
      }
    },
    { signal },
  )
  document.addEventListener(
    'keyup',
    (e) => held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key),
    { signal },
  )
  let moving = false
  function tick(t) {
    const dt = Math.max(0, Math.min(0.08, (t - prev) / 1000))
    prev = t
    if (!root.inert) {
      let [x, y] = joy
      for (const k of held) {
        x += keys[k][0]
        y += keys[k][1]
      }
      const length = Math.hypot(x, y)
      const speed = (scene === 'plaza' ? (steps.length && length <= 0.08 ? 518 : 413) : 320) * dt
      const old = p
      if (length > 0.08) {
        if (!target.hidden) cancel()
        const ratio = speed / Math.max(1, length)
        p = onFloor([p[0] + x * ratio, p[1] + y * ratio], floor)
      } else if (steps.length) {
        const goal = steps[0],
          d = distance(p, goal)
        if (d <= speed) {
          p = steps.shift()
        } else p = [p[0] + ((goal[0] - p[0]) * speed) / d, p[1] + ((goal[1] - p[1]) * speed) / d]
      }
      const shifted = old[0] !== p[0] || old[1] !== p[1]
      if (moving !== shifted) {
        moving = shifted
        map.classList.toggle('moving', moving)
      }
      if (nearStart || shifted) {
        nearStart = false
        positions.set(key, p)
        camera()
        for (const b of buttons) {
          const near = (p[0] - b.goal[0]) ** 2 + (p[1] - b.goal[1]) ** 2 < 110 ** 2
          if (near !== b.near) {
            b.near = near
            b.el.classList.toggle('near', near)
          }
        }
      }
      local.locate(p, dt, t)
      if (local.reacting && distance(old, p) > 0.001) onWalk()
      const crossing = length > 0.08 && passage(scene, p, y)
      if (crossing) trigger(crossing)
      else if (!steps.length && !target.hidden) {
        const done = action
        cancel()
        if (done) trigger(done)
      }
    }
    if (peer && remote) {
      const at = peer.pos
      const ratio = Math.min(1, dt * 7)
      const dest = remote.p
      const next =
        distance(at, dest) < 2
          ? dest
          : [at[0] + (dest[0] - at[0]) * ratio, at[1] + (dest[1] - at[1]) * ratio]
      if (next === dest) peer.face(remote.facing)
      // A new reaction may arrive while we are still interpolating the last step.
      peer.express(next === dest ? remote.emote : null)
      peer.locate(next, dt, t)
      const front = next[1] > p[1] ? '3' : '1'
      if (peer.el.style.zIndex !== front) peer.el.style.zIndex = front
    }
    if (!signal.aborted) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  return {
    map,
    reset,
    hold: local.hold,
    faceSea() {
      local.face([2, false])
      local.locate(p, 0)
    },
    approach(action) {
      const destination = buttons.find((b) => b.action === action)
      if (destination) go(destination.goal, action)
    },
    express(index) {
      local.express(index)
    },
    get partnerPosition() {
      return remote?.p
    },
    get position() {
      return { scene, p, facing: local.facing }
    },
    partner(data) {
      remote = data
      if (!data) {
        peer?.el.remove()
        peer = null
      } else if (!peer) {
        peer = actor(role === 'sender' ? 'receiver' : 'sender', data.p, true)
        map.append(peer.el)
      }
      peer?.hold(data?.held)
    },
    destroy() {
      controller.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
      endWeather()
    },
  }
}
