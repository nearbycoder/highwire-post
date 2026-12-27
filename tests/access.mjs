// Run without a remote accessibility service. Some canvas content and
// visual states still require human inspection, see docs/testing.md.
import {inspect} from './inspect.mjs'
import assert from 'node:assert/strict'
import {session,start,act,shot} from './browser-lib.mjs'
const {root,newPage,close}=await session()
const failures=[]
async function audit(page,name) {
  const violations=await inspect(page)
  console.log(name,violations.length,'violations')
  for(const [what,items] of violations){
    console.log(what)
    for(const [selector,why] of items.slice(0,5))console.log('  ',selector,why.replace(/\s+/g,' '))
    failures.push([name,what,items.length])
  }
}
try{
  for(const [width,height] of [[1280,800],[390,844]]){
    const p=await newPage({viewport:{width,height},hasTouch:width<480,reducedMotion:'reduce'})
    await p.goto(root)
    await p.locator('#practice').scrollIntoViewIfNeeded()
    await p.waitForSelector('#cast:not([disabled])')
    await p.getByRole('button',{name:'Hold to swing',exact:true}).waitFor()
    const targets=await p.locator('#tabs>button').evaluateAll(nodes=>nodes.map(n=>[n.offsetWidth,n.offsetHeight]))
    assert.equal(targets.length,4)
    for(const [w,h] of targets)assert.ok(w>=40&&h>=40)
    await audit(p,'Site '+width)
    await p.locator('#next').click()
    await shot(p,'notes-'+width,'access')
    await p.locator('[data-town="0"]').click()
    await p.locator('[data-town="1"]').click()
    await p.locator('[data-town="2"]').click()
    await audit(p,'Stamped '+width)
    await start(p,root+'play/')
    await audit(p,'Title '+width)
    await act(p,'continue')
    await audit(p,'Flight '+width)
    await act(p,'pause')
    await audit(p,'Pause '+width)
    await p.close()
  }
} finally {await close()}
assert.deepEqual(failures,[])
