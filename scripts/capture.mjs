// Make camera originals for the trailer and site, using the shipped game.
// Launch with node scripts/capture.mjs .studio/film. No save is supplied.
// The only time override is the frame clock in browser-lib. Keys, receipts,
// purchases, options and the sequence of seven spools all go through the UI.
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {session,start,screen,act,ledger,waitFor} from '../tests/browser-lib.mjs'

const out=process.argv[2]||'.studio/film'
const fps=30
const {root,newPage,close}=await session()
const p=await newPage({clock:true})
const pad=n=>String(n).padStart(4,'0')
const get=async sel=>p.locator(sel).first()
const folder=async name=>mkdir(out+'/'+name,{recursive:true})
const shot=async name=>p.screenshot({path:out+'/photos/'+name+'.png'})
const click=id=>act(p,id)
const waitReady=async(ms=100)=>{
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(ms)
}
const tick=async(n=1)=>p.evaluate(([n,rate])=>{
  for(let i=0;i<n;i++)window.advanceFrame(1000/rate)
},[n,fps])
const settle=async n=>{
  await tick(n)
  await waitReady(300)
}

async function menuFrames(name,n,buttons=[]){
  await folder(name)
  const selections=new Map(buttons)
  for(let j=0;j<n;j++) {
    if(selections.has(j))await click(selections.get(j))
    await tick()
    const data=await p.screenshot({type:'jpeg',quality:96})
    await writeFile(out+'/'+name+'/'+pad(j)+'.jpg',data)
  }
}

// Read back only the public image and the controls that are being shown
// to the player. An alpha-free canvas gives a clean camera negative.
async function camera(capture=true,frames=1) {
  return p.evaluate(([capture,ms,frames])=>{
    for(let i=0;i<frames;i++)window.advanceFrame(ms)
    const text=sel=>document.querySelector(sel)?.textContent
    const el=document.querySelector('#impact')
    const cue=document.querySelector('#timing')?.dataset.cue
    const dial=parseFloat(document.querySelector('#needle')?.style.left||'0')
    const state=document.body.dataset.page
    const event=el&&!el.hidden?el.textContent:''
    const image=capture&&state==='flight'?document.querySelector('canvas').toDataURL('image/jpeg',.97).slice(23):''
    return {state,event,dial,cue,image,job:text('#score'),clock:text('#watch')}
  },[capture,1000/fps,frames])
}
let held=0
async function press(keys) {
  for(const [mask,k] of [[1,'Space'],[2,'x'],[4,'w']]){
    if((held^keys)&mask)await p.keyboard[keys&mask?'down':'up'](k)
  }
  held=keys
}
function drive({cue,dial},reel=false){
  if(cue==='loose'||cue==='release'&&dial>=65)return 0
  if(cue==='pump'&&dial>=38)return reel?5:3
  return reel?5:1
}

const history={}
async function shoot(name,{lead=0,mode='race',length=7,arrival=false,photos=true,stop=false}={}){
  await folder(name)
  await waitReady()
  const t0=Date.now()
  const log=history[name]=[]
  let prev='',last='',lastCue='',impact='',fetches=0,deadline=0,photoCount=0
  let state=await camera(false)
  if(photos)await shot(name+'-platform')
  for(let j=0;j<fps*105;j++) {
    const sec=j/fps
    let btn=0
    if(sec>=lead){
      const age=sec-lead
      if(mode==='ride'&&age<5.5)btn=age<.1?4:0
      else if(mode==='ride'&&age<5.6)btn=2
      else if(mode==='rail'&&age<2.51)btn=age<.16?1:0
      else if(mode==='rail'&&age<2.57)btn=2
      else if(mode==='rail'&&age<2.94)btn=0
      else if(mode==='sky')btn=drive(state,true)
      else if(mode==='trick'&&age>2.45&&age<2.53)btn=2
      else btn=drive(state,mode==='trick'&&age>=2.65)
    }
    await press(btn)
    // Keep a continuous sequence in coverage, followed by the finish
    // on selected routes. Off-camera play uses the same 30 Hz input pilot.
    const finish=arrival&&name==='first'&&sec>11
    const cover=sec<length||finish
    state=await camera(cover)
    if(state.state!=='flight')break
    const {event,cue,dial,job,clock}=state
    if(cover){
      await writeFile(out+'/'+name+'/'+pad(fetches)+'.jpg',Buffer.from(state.image,'base64'))
      if(cue!==lastCue||event!==impact||job!==last)log.push([fetches,clock,cue,event,job])
      fetches++
    }
    if(photos&&cue==='release'&&lastCue!=='release'&&sec>2.5&&photoCount<6){
      await shot(name+'-rise'+photoCount++)
    }
    if(photos&&event.startsWith('Perfect')&&!impact.startsWith('Perfect')&&sec>3&&deadline<4){
      await shot(name+'-jump'+deadline++)
    }
    if(photos&&mode==='ride'&&j===110)await shot(name+'-rider')
    if(photos&&mode==='rail'&&j===57)await shot(name+'-grind')
    if(photos&&mode==='sky'&&j===97)await shot(name+'-reel')
    if(photos&&name==='first'&&j===25)await shot(name+'-takeoff')
    if(stop && sec>=length)break
    lastCue=cue;last=job;impact=event
  }
  await press(0)
  if(!stop)await waitFor(p,'delivered')
  if(photos&&!stop){
    await settle(19)
    await shot(name+'-delivery')
  }
  await writeFile(out+'/takes.json',JSON.stringify(history,null,1))
  console.log(name,fetches,'frames',((Date.now()-t0)/1000).toFixed(1)+'s')
}
try {
  await folder('photos')
  await start(p,root+'play/')
  await waitReady(700)
  await tick(3);await shot('title')
  await click('continue')
  await shoot('first',{lead:.93,length:11.5,arrival:true})
  await click('atlas')
  await click('depot');await click('chooseOffice:0')
  const coach=await get('[data-do=expand]')
  assert.ok(await coach.isEnabled())
  await coach.click()
  await settle(105);await shot('coach')
  await click('back')
  await click('pick:0');await click('launch')
  await shoot('trolley',{mode:'ride',length:8,stop:true})
  await click('pause');await click('atlas')
  await click('pick:0');await click('launch')
  await shoot('rail',{mode:'rail',length:5,stop:true})
  await click('pause');await click('atlas')
  for(const [id,name,mode,length] of [[1,'mill','race',8],[2,'garden','trick',8],
    [3,'chimes','race',7],[4,'frost','sky',9],[5,'night','race',9],[6,'salt','race',10]]){
    await click('pick:'+id)
    await settle(165)
    await shot('line-'+id)
    if(id===5)await menuFrames('atlas',111)
    await click('launch')
    await shoot(name,{mode,length})
    if(id<6){
      await click('atlas');await click('kit')
      for(const i of [1,2,3,4,5]){
        const a=p.locator('[data-do="fit:'+i+'"]')
        if(await a.count()&&await a.isEnabled())await a.click()
      }
      await click('back')
    }
  }
  await click('braid')
  await settle(143)
  await menuFrames('weave',142,[[7,'weave:3'],[23,'weave:2'],[39,'weave:6'],[56,'weave:0'],
    [73,'weave:5'],[89,'weave:1'],[105,'weave:4']])
  await settle(144);await shot('braid')
  await click('launch')
  await shoot('sea',{mode:'race',length:13})
  await click('reply');await click('handOver');await settle(180);await shot('reply')
  await click('credits');await settle(160);await click('openExpress')
  await settle(10);await shot('express')
  await click('launch:3');await shoot('high',{mode:'sky',length:6,stop:true})
  assert.equal((await ledger(p)).book.ending,1)
  console.log('Camera roll complete')
} catch(e){
  console.error(e.message)
  console.error(await screen(p))
  console.error((await p.locator('body').innerText()).slice(0,600))
  await shot('failure')
  process.exitCode=1
} finally {await close()}
