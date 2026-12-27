import { fish, rods } from './companions.js'

// One unit = the usable length of the fishing tube, bottom to top.
// Depth stops, seconds between them, fraction spent travelling and surface ripple.
const currents = {
  calm: [[0.32, 0.42, 0.31, 0.21, 0.39], 2.15, 1, 0.016],
  gentle: [[0.34, 0.62, 0.44, 0.23, 0.56], 1.95, 1, 0.02],
  lively: [[0.35, 0.69, 0.57, 0.17, 0.47], 1.83, 0.65, 0.025],
  dart: [[0.36, 0.79, 0.54, 0.14, 0.66, 0.41], 1.67, 0.52, 0.035],
  glide: [[0.33, 0.88, 0.25, 0.55, 0.17, 0.82], 1.54, 0.91, 0.036],
  star: [[0.34, 0.76, 0.15, 0.64, 0.9, 0.35, 0.12, 0.68], 1.45, 0.62, 0.045],
}

export function depthAt(motion, seconds, drift) {
  const [path, period, travel, ripple] = currents[motion]
  const t = seconds / period
  const step = Math.floor(t)
  const fraction = Math.min(1, (t - step) / travel)
  const blend = fraction * fraction * (3 - 2 * fraction)
  const start = path[step % path.length]
  const end = path[(step + 1) % path.length]
  return start + (end - start) * blend + ripple * Math.sin(4 * seconds + drift)
}

export function startReel(index, tier, drift = Math.random() * Math.PI * 2) {
  const motion = fish[index].motion
  const rod = rods[tier]
  return {
    motion,
    rod,
    drift,
    time: 0,
    speed: 0,
    progress: 0.28,
    edgeTime: 0,
    target: depthAt(motion, 0, drift),
    bottom: 0.34 - rod.bar / 2,
    inside: true,
  }
}

// Short substeps keep the same weight and bounce on 30, 60 and 120 Hz displays.
// Discard long interruptions instead of letting a dropped frame cost a catch.
export function advanceReel(reel, seconds, pressed) {
  const { rod } = reel
  const dt = Math.min(seconds, 0.1)
  const steps = Math.ceil(dt * 120)
  for (let i = 0; i < steps && reel.progress > 0 && reel.progress < 1; i++) {
    const h = dt / steps
    reel.time += h
    reel.speed += ((pressed ? 3.8 : -3.1) - reel.speed * 3.8) * h
    reel.bottom += reel.speed * h
    if (reel.bottom < 0) {
      reel.bottom = 0
      reel.speed = reel.speed < -0.1 ? -reel.speed * rod.bounce : 0
    } else if (reel.bottom + rod.bar > 1) {
      reel.bottom = 1 - rod.bar
      reel.speed = 0
    }
    // With the line pinned at either end, fish drift back to open water.
    // Ease both ways so releasing the line never teleports the fish.
    const atEdge = pressed ? reel.bottom + rod.bar >= 0.99 : reel.bottom <= 0.05
    reel.edgeTime = Math.max(0, Math.min(2, reel.edgeTime + (atEdge ? h : -2 * h)))
    const center = Math.max(0, reel.edgeTime - 1)
    const depth = depthAt(reel.motion, reel.time, reel.drift)
    reel.target = depth + (0.5 - depth) * center
    reel.inside = reel.target >= reel.bottom && reel.target <= reel.bottom + rod.bar
    const change = reel.inside ? 0.127 : -0.113 * rod.decay
    reel.progress = Math.max(0, Math.min(1, reel.progress + change * h))
  }
  return reel.progress
}
