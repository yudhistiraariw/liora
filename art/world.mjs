import { village, lane, cove, plaza } from './village.mjs'
import { bedroom, desk, florist, cottage, hall, bakery } from './interior.mjs'

import { treats, catIcon } from './treats.mjs'
import { directions } from './directions.mjs'

const scenes = { town: village, room: bedroom, desk, street: lane, coast: cove, plaza, florist, cottage, hall, bakery }
for (const [name, paint] of Object.entries(scenes)) {
  const version = ['plaza', 'bakery'].includes(name) ? 'v8' : ['town', 'florist', 'cottage', 'hall'].includes(name) ? 'v7' : 'v6'
  for (const light of ['day', 'night', 'rain', 'storm']) {
    const file = version + '-' + name + '-' + light + '.png'
    const art = paint(light)
    if (art.data.some((row) => row.includes('.'))) throw Error('Missing pixels in ' + file)
    art.save(new URL('../public/img/' + file, import.meta.url))
  }
}
catIcon().save(new URL('../public/img/v8-cat.png', import.meta.url))
treats().save(new URL('../public/img/v8-treats.png', import.meta.url))
directions().save(new URL('../public/img/v7-directions.png', import.meta.url))
