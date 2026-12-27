// Exhaustive ordering check for a freshly earned seven-line network.
// No direct writes to the save, ledger, physics or position.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {boot,K} from '../site/play/sim.js'

const g=await boot(readFileSync(new URL('../site/play/game.wasm',import.meta.url)))
let count=0,falls=0,slowest=0,quickest=Infinity
function oneButton(id) {
  assert.ok(g.start(id,0,2))
  for(let tick=1;tick<=120*130;tick++) {
    const e=g.step(K.ROPE)
    if(tick%120===0)g.service(1)
    if(e&K.DELIVER)return
  }
  assert.fail(`Line ${id+1} stuck at relay ${g.run.checkpoint+1}, order ${[...g.book.weave]}`)
}
function runOrders(left){
  if(left.length){
    for(const id of left) {
      assert.ok(g.weave(id))
      runOrders(left.filter(x=>x!==id))
      assert.ok(g.unwind())
    }
    return
  }
  oneButton(7)
  assert.equal(g.run.secured,14)
  slowest=Math.max(slowest,g.run.time)
  quickest=Math.min(quickest,g.run.time)
  falls+=g.run.falls
  count++
  if(count%720===0)console.log('Crossings',count,Number(quickest.toFixed(2)),Number(slowest.toFixed(2)),falls,'falls')
}
for(let id=0;id<7;id++)oneButton(id)
assert.equal(g.book.served,127)
assert.equal(g.book.tools,1)
runOrders([0,1,2,3,4,5,6])
assert.equal(count,5040)
assert.equal(falls,0)
assert.ok(g.finish())
console.log('Every braid order carried the reply using only Cast.')
