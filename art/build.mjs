// Rebuild with Node.js 24: node art/build.mjs
import { walkers } from './actors.mjs'
import { portraits } from './portraits.mjs'
import { marks } from './marks.mjs'
import { rider } from './courier.mjs'

const output = new URL('../public/img/', import.meta.url)
for (const [name, art] of [
  ['sender', walkers(false)],
  ['receiver', walkers(true)],
  ['portraits', portraits()],
  ['marks', marks()],
  ['rider', rider()],
])
  art.save(new URL(name + '.png', output))
