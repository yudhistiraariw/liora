// Run from any directory with Node.js 24.
import { strand } from './strand.mjs'
import { school, petStrip, equipment, chestIcon } from './strand-sprites.mjs'
import { boathouse } from './boathouse.mjs'
import { darmo, darmoPortrait } from './npc.mjs'
const out = new URL('../public/img/', import.meta.url)
for (const mode of ['day', 'night', 'rain', 'storm']) {
  strand(mode).save(new URL('v12-strand-' + mode + '.png', out))
  boathouse(mode).save(new URL('v12-boathouse-' + mode + '.png', out))
}
darmo().save(new URL('v12-darmo.png', out))
darmoPortrait().save(new URL('v12-darmo-portrait.png', out))
equipment().save(new URL('v12-tools.png', out))
chestIcon().save(new URL('v12-chest.png', out))
school().save(new URL('v11-fish.png', out))
petStrip().save(new URL('v11-pet.png', out))
