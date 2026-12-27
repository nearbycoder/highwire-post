// A wall-clock, start-to-finish browser playthrough. No in-game memory,
// saved state or clock is modified. The pilot reads only the visible dial.
//   CAPTURE=.studio/qa node tests/journey.mjs novice|expert|guided
import assert from 'node:assert/strict'
import {session,start,act,ledger,screen,shot,waitFor,visible} from './browser-lib.mjs'

const style=process.argv[2]||'novice'
const novice=style==='novice',guided=style==='guided'
const {root,newPage,close}=await session()
const page=await newPage()
const snap=name=>shot(page,name,style)
const log=(what,data)=>console.log(Math.round((Date.now()-zero)/1000)+'s',what,JSON.stringify(data))
let zero=Date.now(),runs=[]
const read=async(words=12)=>{
  const ms=novice?Math.max(2200,words*234):guided?2400:640
  await page.waitForTimeout(ms)
}
async function play(id) {
  const t=Date.now()
  await waitFor(page,'flight')
  await snap(id+'-ready')
  await read(id===0?14:id===7?15:6)
  const past=await ledger(page)
  const start=Date.now()
  let frames=0,held=false,kick=false,rises=0,failures=0,letGo=0,pumpAt=0,ready=0,nextHold=0
  let lastCue='',shotN=0
  const hold=async(on,which='Space')=>on?page.keyboard.down(which):page.keyboard.up(which)
  while(Date.now()-start<210000){
    const [scene,cue,angle,clock,impact]=await page.evaluate(()=>[
      document.body.dataset.page,document.querySelector('#timing')?.dataset.cue,
      parseFloat(document.querySelector('#needle')?.style.left),document.querySelector('#watch')?.textContent,
      document.querySelector('#impact:not([hidden])')?.innerText||''])
    if(scene!=='flight')break
    const now=Date.now()
    if(cue==='release'&&lastCue!=='release'){
      rises++
      letGo=now+(novice?(78+(rises*47+id*17)%122):0)
    }
    if(cue==='pump'&&lastCue!=='pump')pumpAt=now
    if(cue==='ready'&&lastCue!=='ready'&&clock!=='0:00.00'){
      failures++;ready=now+(novice?450:0)
    }
    lastCue=cue
    let cast=held,boost=false
    if(guided)cast=true
    else if(cue==='ready')cast=now>=ready
    else if(cue==='loose'||cue==='release'&&(!novice?angle>=64:now>=letGo)){
      cast=false
      nextHold=now+(novice?178+(rises*53)%183:80)
    }else if(cue==='cast'||cue==='rail')cast=now>=nextHold
    if(cue==='pump'&&!novice&&!guided)boost=angle>=39
    if(cue==='pump'&&novice&&id>1&&rises%4===1)boost=now-pumpAt>60
    if(cast!==held){await hold(cast);held=cast}
    if(boost!==kick){await hold(boost,'x');kick=boost}
    if(shotN<3&&((cue==='pump'&&rises>1+shotN*3)||shotN===2&&impact.includes('Perfect'))){
      await snap(id+'-run-'+shotN++)
    }
    frames++
    await page.waitForTimeout(novice?23:10)
  }
  await hold(false);await hold(false,'x')
  await waitFor(page,'delivered')
  const result=await ledger(page),r=result.book
  await snap(id+'-receipt')
  assert.ok(r.served&1<<id)
  assert.ok(!result.pending)
  if(!id)assert.ok(r.tools&1)
  const stats={id,realSeconds:+((Date.now()-start)/1000).toFixed(2),best:+r.best[id].toFixed(2),
    rises,failures,frames,fares:r.fares,tools:r.tools,stamps:r.stamps,ribbons:r.ribbons[id],favor:!!(r.favors&1<<id)}
  log('delivery',stats)
  runs.push(stats)
  await read(32)
}
try {
  await start(page,root+'play/')
  await snap('title')
  zero=Date.now()
  if(guided){
    await act(page,'settings');await act(page,'assist:2');await act(page,'back')
  }
  if(novice){
    await act(page,'manual');await read(67);await snap('manual');await act(page,'back')
  }
  await act(page,'continue')
  const order=[0,2,4,1,3,5,6,7]
  for(const id of order){
    if(id===7){
      await act(page,'braid')
      await snap('braid')
      await read(28)
      for(const i of [0,5,3,2,4,6,1]){
        await act(page,'weave:'+i)
        await page.waitForTimeout(novice?740:240)
      }
      await snap('woven')
      await read(9)
      await act(page,'launch')
    }else if(id!==0){
      await act(page,'atlas');await read(8)
      if(id===2 || id===4 || id===3){
        await act(page,'kit')
        await snap('kit-'+id)
        await read(16)
        for(const tool of [1,2,5,3,4]){
          const btn=page.locator('[data-do="fit:'+tool+'"]')
          if(await btn.count()&&await btn.isEnabled())await btn.click()
        }
        await act(page,'back')
      }
      if(id===5 || id===6){
        await act(page,'depot')
        await read(18)
        await act(page,'chooseOffice:0')
        for(let i=0;i<2;i++){
          const btn=page.locator('[data-do=expand]')
          if(await btn.count()&&await btn.isEnabled())await btn.click()
        }
        await snap('depot-'+id)
        await act(page,'back')
      }
      await act(page,'pick:'+id)
      await snap('atlas-'+id)
      await read(16)
      await act(page,'launch')
    }
    await play(id)
  }
  await act(page,'reply');await snap('reply');await read(31)
  await act(page,'handOver')
  await act(page,'lamp');await snap('ending');await read(29)
  await act(page,'credits');await snap('credits');await read(34)
  await act(page,'openExpress');await snap('express')
  const done=await ledger(page)
  assert.equal(done.book.ending,1)
  assert.equal(done.book.served,255)
  assert.equal(await screen(page),'express')
  log('completed '+style,{wallSeconds:+((Date.now()-zero)/1000).toFixed(1),flightSeconds:+runs.reduce((n,a)=>n+a.realSeconds,0).toFixed(1),
    officialTimes:+runs.reduce((n,a)=>n+a.best,0).toFixed(2),fares:done.book.fares,stamps:done.book.stamps,
    depots:done.book.depot,tools:done.book.tools,favors:done.book.favors})
  await page.reload()
  await act(page,'continue')
  assert.equal(await screen(page),'atlas')
  assert.equal((await ledger(page)).book.ending,1)
} catch(error) {
  console.error(error)
  console.log((await visible(page)).slice(0,850))
  await snap('error')
  process.exitCode=1
} finally {await close()}
