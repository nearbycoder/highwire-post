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
  assert.deepEqual([...g.book.rescue],[5,2,3,1,4,6,0])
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
  while(g.unwind())continue
  for(let j=0;j<7;j++)assert.ok(g.weave(j))
  assert.ok(g.start(7))
  play(g,pilot)
  assert.deepEqual([...g.book.rescue],[5,2,3,1,4,6,0])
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

test('raise local depots and win all 24 express seals through normal controls', async () => {
  const g = await make()
  const spend = () => {
    for (let level = 0; level < 4; level++)
      for(let id=0; id<8; id++) if(g.book.depot[id] === level) g.expand(id)
  }
  for (let id=0; id<8; id++) {
    if(id === 7) for(let j=0; j<7; j++) assert.ok(g.weave(j))
    assert.ok(g.start(id))
    play(g,pilot)
    for (let i=1; i<=5;i++) g.fit(i)
    spend()
  }
  assert.ok(g.finish())
  for (const job of [1, 2, 3]) {
    for (let id=0; id<8; id++) {
      assert.ok(g.start(id, job, job===2?2:0))
      const controls = job===1 ? pilot : (job===2 ? () => K.ROPE :
        r => r.held || (r.hook>=0 && (r.radius>.32 || r.vx<0)) ? 0 : K.ROPE|K.REEL)
      play(g, controls)
      assert.equal(g.run.seal,2,`Job ${job} on line ${id+1}: ${g.measure()} / ${g.target()}`)
      spend()
    }
  }
  assert.deepEqual([...g.book.seals],Array(8).fill(7))
  assert.equal(g.book.gold,255)
  assert.ok(g.book.depot.every(n => n >= 2))
  // Stamps keep coming for successful repeat work. No sleeping,
  // clock changes or out-of-band currencies to pay for the last upgrades.
  for(let n=0;n<32 && g.book.depot.some(level=>level<4);n++) {
    g.start(n%8,3,2)
    play(g,()=>K.ROPE)
    spend()
  }
  assert.deepEqual([...g.book.depot],Array(8).fill(4))
})

test('all town favors, 24 red marks and every regular delivery star are attainable', async()=>{
  const g=await make()
  for(let id=0;id<8;id++){
    if(id===7)for(const n of [0,2,3,4,6,5,1])assert.ok(g.weave(n))
    assert.ok(g.start(id))
    play(g,pilot)
    for(let tool=1;tool<=5;tool++)g.fit(tool)
  }
  assert.ok(g.finish())
  // Drop to the lower rails at Millturn. Vault the first roof gap,
  // then let gravity do the work and get the 1.2 second grind.
  g.start(1)
  play(g,(r,t)=>r.x<1920&&t<820?(t<16?K.ROPE:t===200?K.KICK:0):pilot(r))
  assert.equal(g.book.favors,255)
  // The second stamp sits low by design. Release earlier on approach,
  // let the courier fall a little, then climb to the third stamp.
  for(let id=0;id<8;id++){
    g.start(id)
    const middle=Math.floor(g.course.spans/2)*K.SPAN
    let castAt=0
    play(g,(r,t)=>{
      const low=r.x>middle-500&&r.x<middle+1050
      const light=id===6&&r.finish-r.x>2050
      const threshold=low?.055:light?.305:.31
      if(r.held||r.hook>=0&&(r.radius>threshold||r.vx<0)){
        castAt=t+(low?26:light?8:id===6?4:0)
        return 0
      }
      if(t<castAt)return 0
      if(low||light)return K.ROPE
      return pilot(r)
    })
    assert.equal(g.run.pickups,7,`Line ${id+1} marks`)
    assert.equal(g.run.rank,7,`Line ${id+1} stars`)
  }
})
