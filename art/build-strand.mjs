// Run from any directory with Node.js 24.
import { strand } from './strand.mjs'
import { school, petStrip } from './strand-sprites.mjs'
const out = new URL('../public/img/', import.meta.url)
for (const mode of ['day', 'night', 'rain', 'storm'])
  strand(mode).save(new URL('v11-strand-' + mode + '.png', out))
school().save(new URL('v11-fish.png', out))
petStrip().save(new URL('v11-pet.png', out))
