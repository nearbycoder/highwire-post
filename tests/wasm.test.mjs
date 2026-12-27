import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { boot, K } from '../site/play/sim.js'

const bytes = readFileSync(new URL('../site/play/game.wasm', import.meta.url))
const make = () => boot(bytes)

// These pilots send only ordinary digital controls. They sample the same
// visible release and pump cues as a human, at a 30 Hz decision rate.
const pilot = r => {
  if (r.held || (r.hook >= 0 && (r.radius > .31 || r.vx < 0))) return 0
  if (r.hook >= 0 && !r.pumped && Math.abs(r.radius) < .22) return K.ROPE | K.KICK
  return K.ROPE
}

function play(game, controls, limit = 160) {
  const r = game.run
  let buttons = 0, events = 0
  for (let tick = 0; tick < 120*limit && r.status !== 2; tick++) {
    if (!(tick % 4)) buttons = controls(r, tick)
    const ev = game.step(buttons)
    events |= ev
    if (tick % 120 === 119) game.service(1)
    if (r.hook >= 0) {
      const distance = Math.hypot(r.x - r.pivotX, r.y - K.SHOULDER - r.pivotY)
      assert.ok(Math.abs(distance - r.length) < .00001)
    }
    assert.ok(Number.isFinite(r.x + r.y + r.vx + r.vy))
    assert.ok(r.x <= r.finish + 10)
  }
  assert.equal(r.status, 2, `Failed route ${r.route} at ${r.x}`)
  assert.ok(events & K.DELIVER)
  return events
}

test('standalone Wasm and C layouts work without imports', async () => {
  assert.deepEqual(WebAssembly.Module.imports(new WebAssembly.Module(bytes)), [])
  const g = await make()
  assert.equal(g.book.served, 0)
  assert.ok(g.start(0))
  assert.equal(g.run.finish, g.course.spans * K.SPAN)
  assert.equal(g.items.at(-1).kind, K.FINISH)
  assert.equal(g.items.at(-1).x, g.run.finish)
  assert.equal(g.step(K.ROPE), K.CAST)
  assert.equal(g.items[g.run.hook].kind, K.RING)
})

test('fresh dispatch through the return letter, express reruns and best times', async () => {
  const g = await make()
  assert.ok(!g.start(0,true))
  assert.ok(!g.open(1) && !g.open(7))
  assert.ok(!g.finish())
  for (const id of [0, 2, 4, 1, 3, 5, 6, 7]) {
    if (id === 7) {
      assert.ok(!g.start(id))
      for (const n of [5, 2, 3, 1, 4, 6, 0]) assert.ok(g.weave(n))
      assert.equal(g.book.spools, 7)
    }
    assert.ok(g.start(id))
    const events = play(g,pilot)
    assert.ok(events & K.PUMP)
    assert.ok(events & K.SWEET)
    if (id === 7) assert.equal(g.run.secured, 14)
    assert.ok(g.book.served & 1 << id)
    assert.ok(g.book.best[id] > 0)
    if (id === 0) assert.ok(g.book.tools & 1)
    for (let i=1;i<=5;i++) g.fit(i)
  }
  assert.equal(g.book.served, 255)
  assert.equal(g.book.tools, 63)
  assert.ok(g.book.fares > 0)
  assert.ok(g.finish())
  const standard = [...g.book.best]
  for (let id=0;id<8;id++) {
    assert.ok(g.start(id,true))
    play(g,pilot)
    assert.equal(g.run.first,0)
    assert.ok(g.book.express[id] > 0)
  }
  assert.deepEqual([...g.book.best],standard)
  assert.ok(g.book.gold)
})

test('guided one-button play can complete the rescue with no purchases', async () => {
  const g = await make()
  for (let i=0;i<8;i++) {
    if (i===7) for (let n=0;n<7;n++) g.weave(n)
    assert.ok(g.start(i,false,2))
    play(g,() => K.ROPE)
  }
  assert.ok(g.finish())
  assert.equal(g.book.tools, 1)
})

test('a slip returns to a playable checkpoint and has one penalty', async () => {
  const g = await make()
  g.start(0)
  const r = g.run
  for (let t=0; t<5000 && !r.falls; t++) g.step(t===0 ? 2 : 0)
  assert.equal(r.falls,1)
  for (let t=0;t<90;t++) g.step(0)
  assert.equal(r.status,0)
  assert.equal(r.penalty,2)
  assert.equal(r.x,r.checkpoint*K.SPAN)
  play(g,pilot)
  assert.ok(g.book.best[0] >= r.time + 2)
})

test('a paid line keeps its first path and a trolley carries the courier', async () => {
  const g = await make()
  g.start(0)
  play(g,pilot)
  const mask = g.book.line[0]
  assert.ok(g.service(26) >= 1)
  assert.ok(g.start(0))
  assert.ok(g.step(K.REEL) & K.RIDE)
  for (let k=0;k<300;k++)g.step(0)
  assert.ok(g.run.rideTime > 2)
  assert.ok(g.step(K.KICK) & K.BOOST)
  play(g,pilot)
  assert.equal(g.book.line[0],mask)
})
