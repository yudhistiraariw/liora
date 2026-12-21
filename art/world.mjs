import { village, lane, cove } from './village.mjs'
import { bedroom, desk } from './interior.mjs'
const scenes = { town: village, room: bedroom, desk, street: lane, coast: cove }
for (const [name, paint] of Object.entries(scenes)) {
  for (const light of ['day', 'night', 'rain', 'storm']) {
    const file = 'v6-' + name + '-' + light + '.png'
    const art = paint(light)
    if (art.data.some((row) => row.includes('.'))) throw Error('Missing pixels in ' + file)
    art.save(new URL('../public/img/' + file, import.meta.url))
  }
}
