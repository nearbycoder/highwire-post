// Fresh, single-button journey driven from ordinary controls with a paced
// animation clock. Exercise the archive on both sides of every story lock.
// The separate journey.mjs pilot measures actual elapsed time.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium,firefox,webkit} from 'playwright'
import {session,start,act,ledger,screen,shot,waitFor} from './browser-lib.mjs'
import {inspect} from './inspect.mjs'

const engine=process.argv[2]||'chromium'
const width=+(process.argv[3]||390),height=+(process.argv[4]||844)
const browser={chromium,firefox,webkit}[engine]
assert.ok(browser,'Choose chromium, firefox or webkit')
const {root,newPage,close}=await session({browser})
const p=await newPage({clock:true,viewport:{width,height},hasTouch:true,
  reducedMotion:'reduce',...(engine==='firefox'?{}:{isMobile:true})})
const next=command=>act(p,command)
const frames=(n,ms=100)=>p.evaluate(([n,ms])=>{for(let j=0;j<n;j++)window.advanceFrame(ms)},[n,ms])
const tag='trip-'+engine+'-'+width+'x'+height
const report=[]
const check=async(name,shotName=name)=>{
  assert.equal(await screen(p),name)
  await frames(1)
  await p.evaluate(()=>document.fonts.ready)
  await shot(p,shotName,tag)
  const overflow=await p.locator('#menu').evaluate(n=>n.scrollWidth-n.clientWidth)
  if(overflow>2)report.push([name,'overflow',overflow])
  if(!process.env.NO_AXE){
    const found=await inspect(p)
    for(const [what,items] of found)report.push([name,what,items])
  }
  console.log(name,'checked',report.length,'issues so far')
}
async function reload(where) {
  await p.reload()
  await waitFor(p,'title')
  await next('continue')
  assert.equal(await screen(p),where)
}
async function deliver(id,job=0) {
  assert.equal(await screen(p),'flight')
  await p.keyboard.down('Space')
  for(let j=0;j<35;j++){
    await frames(35)
    if((await screen(p))==='delivered')break
  }
  await p.keyboard.up('Space')
  const b=await ledger(p)
  assert.equal(await screen(p),'delivered')
  assert.ok(b.book.served&(1<<id))
  assert.equal(b.pending,null)
  if(job)assert.ok(b.book.seals[id]&(1<<(job-1)))
  if(!job&&id===0){
    await p.locator('#caption').waitFor({state:'visible'})
    await check('delivered','first-letter')
    const btn=p.locator('[data-do=atlas]')
    const {y,height:buttonHeight}=await btn.boundingBox()
    const caption=await p.locator('#caption').boundingBox()
    const menu=await p.locator('#menu').boundingBox()
    assert.ok(menu.y+menu.height<=caption.y+1,'Caption covers scrollable content')
    if(height>=568)assert.ok(y+buttonHeight<=caption.y,'First receipt actions should fit above Nell')
    await frames(65)
    assert.ok(await p.locator('#caption').isHidden())
    assert.ok(Math.abs(y-(await btn.boundingBox()).y)<2,'Button jumped when the caption ended')
  }
}
try{
  await start(p,root+'play/')
  await next('manual')
  await check('manual')
  await next('back')
  await next('settings')
  await check('settings')
  await next('assist:2')
  await next('toggle:eco')
  await next('toggle:mute')
  await next('back')
  await next('continue')
  await deliver(0)
  await next('atlas')
  await check('atlas','first-branch')
  await next('album')
  await check('album','first-note')
  await next('back')
  await next('kit')
  await check('kit')
  await next('back')
  await next('depot')
  await next('chooseOffice:0')
  await next('expand')
  assert.equal((await ledger(p)).book.depot[0],1)
  await check('depot')
  await next('back')
  for(const id of [1,3,2,4,5,6]) {
    await next('pick:'+id)
    await next('launch')
    await deliver(id)
    if(id<6)await next('atlas')
  }
  await next('braid')
  await check('braid')
  for(const i of [6,4,1])await next('weave:'+i)
  await next('unwind')
  await reload('atlas')
  await next('pick:7')
  await next('braid')
  assert.equal((await ledger(p)).book.spools,2)
  for(const i of [2,0,3,1,5])await next('weave:'+i)
  await check('braid','seven-lines')
  await next('launch')
  await p.keyboard.down('Space')
  await frames(174)
  await p.keyboard.up('Space')
  await next('pause')
  assert.ok((await ledger(p)).pending.checkpoint>1)
  await reload('flight')
  await check('flight','resumed')
  await deliver(7)
  await check('delivered','sea-letter')
  await reload('reply')
  await check('reply')
  await next('handOver')
  await reload('homecoming')
  await next('lamp')
  assert.ok(await p.locator('.lamplight').isVisible())
  await check('homecoming')
  await next('credits')
  await reload('credits')
  await check('credits')
  await next('postcard')
  await p.waitForSelector('[data-do=postmark]:enabled')
  await check('postcard')
  assert.deepEqual((await ledger(p)).book.rescue,[6,4,2,0,3,1,5])
  await next('postmark')
  const save=p.locator('.card-press a[download]')
  await save.waitFor()
  await frames(5)
  await shot(p,'stamped',tag)
  const pendingFile=p.waitForEvent('download')
  await save.click()
  const download=await pendingFile
  const path=await download.path()
  const png=await readFile(path)
  assert.equal(png.subarray(1,4).toString(),'PNG')
  assert.equal(png.readUInt32BE(16),1680)
  assert.equal(png.readUInt32BE(20),1050)
  if(process.env.CAPTURE)await download.saveAs(process.env.CAPTURE+'/'+tag+'/card.png')
  await next('back')
  await next('openExpress')
  await check('express')
  const b=(await ledger(p)).book
  assert.equal(b.ending,1)
  assert.equal(b.served,255)
  assert.equal(b.tools,1)
  await next('launch:2')
  await deliver(0,2)
  await next('express')
  await next('atlas')
  await check('atlas','connected')
  await next('ledger')
  await check('ledger')
  await next('album')
  await check('album','archive')
  await next('reread')
  await next('album')
  await next('replayCredits')
  await next('atlas')
  assert.equal((await ledger(p)).book.ending,1)
  assert.equal(await screen(p),'atlas')
  console.log(tag,'Guided, seven strands, relay recovery, letter, lamp, credits and Night bells passed')
  for(const [page,rule,items] of report){
    console.log(page,rule,typeof items==='number'?items:JSON.stringify(items.slice(0,4)))
  }
  assert.equal(report.length,0)
} catch(err){
  console.error(err)
  await shot(p,'failure',tag)
  process.exitCode=1
} finally {await close()}
