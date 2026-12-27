import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {boot,K} from '../site/play/sim.js'
import {Archive,key} from '../site/play/archive.js'
const wasm=readFileSync(new URL('../site/play/game.wasm',import.meta.url))
const local=()=>{
  const data=new Map()
  return ()=>({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
}

test('active relay resumes in a new instance with settings and a running clock', async()=>{
  const store=local()
  const one=await boot(wasm)
  const a=new Archive(one,store)
  a.settings.assist=2
  a.settings.mute=true
  assert.ok(one.start(0,0,2))
  for(let k=0;k<1500&&one.run.checkpoint<2;k++)one.step(K.ROPE)
  assert.equal(one.run.checkpoint,2)
  a.remember();a.flush()
  const two=await boot(wasm)
  const b=new Archive(two,store)
  assert.ok(b.settings.mute)
  assert.ok(b.resume())
  assert.equal(two.run.x,2*K.SPAN)
  assert.equal(two.run.time,one.run.time)
  assert.equal(two.run.hook,-1)
  for(let k=0;k<3000&&two.run.status!==2;k++)two.step(K.ROPE)
  assert.equal(two.book.served,1)
  b.remember();b.flush()
  const c=new Archive(await boot(wasm),store)
  assert.equal(c.sim.book.served,1)
  assert.equal(c.pending,null)
  assert.ok(c.sim.book.tools&1)
  assert.equal(c.sim.book.stamps,two.book.stamps)
})

test('bad saves leave a way to play',async()=>{
  const store=local()
  for (const raw of ['null','{','{}',JSON.stringify({version:1,
      book:{served:254,tools:63,spools:7,weave:[6,6,1,2],ending:1,stamps:'oops'},
      pending:{route:7,checkpoint:8},options:{dye:5,assist:-4}})]){
    store().setItem(key,raw)
    const a=new Archive(await boot(wasm),store)
    assert.equal(a.sim.book.served,0)
    assert.equal(a.sim.book.spools,0)
    assert.equal(a.sim.book.tools,0)
    assert.ok(!a.resume())
    assert.ok(a.sim.start(0))
    assert.equal(a.settings.dye,0)
  }
})

test('storage exceptions are tolerated in memory',async()=>{
  const a=new Archive(await boot(wasm),()=>{throw Error('denied')})
  assert.equal(a.available,false)
  assert.ok(a.sim.start(0))
  a.sim.step(1)
  a.remember();a.flush()
  assert.ok(a.resume())
})

test('an older page cannot overwrite a delivery in another tab',async()=>{
  const store=local()
  const one=new Archive(await boot(wasm),store)
  const two=new Archive(await boot(wasm),store)
  assert.ok(two.sim.start(0,0,2))
  for(let k=0;k<4000&&two.sim.run.status!==2;k++)two.sim.step(K.ROPE)
  assert.equal(two.sim.book.served,1)
  two.remember()
  two.flush()
  const latest=store().getItem(key)
  one.flush()
  assert.ok(one.moved)
  assert.equal(store().getItem(key),latest)
  const reloaded=new Archive(await boot(wasm),store)
  assert.equal(reloaded.sim.book.served,1)
  assert.equal(reloaded.sim.book.stamps,two.sim.book.stamps)
})
