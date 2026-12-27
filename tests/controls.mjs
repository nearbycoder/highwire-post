// A single input family from the title to a successful Express delivery.
// No authored checkpoints, prefilled saves or clicks on behalf of the pad.
import assert from 'node:assert/strict'
import {session,start,ledger,screen,shot} from './browser-lib.mjs'

const {root,newPage,close}=await session()
const bindings=['keys','mouse','touch','pad']
const only=process.argv[2]
if(only)assert.ok(bindings.includes(only))

async function trip(kind) {
  const pad=kind==='pad',keys=kind==='keys',touch=kind==='touch'
  const p=await newPage({clock:true,pad,reducedMotion:'reduce',
    ...(touch?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:{})})
  const cdp=touch?await p.context().newCDPSession(p):null
  const frames=(n=1,dt=100)=>p.evaluate(([n,dt])=>{
    for(let i=0;i<n;i++)window.advanceFrame(dt)
  },[n,dt])
  const pressPad=(index,on)=>p.evaluate(([index,on])=>{
    const button=navigator.getGamepads()[0].buttons[index]
    button.pressed=on
    button.value=+on
    window.advanceFrame(28)
  },[index,on])
  const key=async(code,n)=>{
    if(keys)await p.keyboard.press(code)
    else{await pressPad(n,true);await pressPad(n,false)}
  }
  const select=async id=>{
    const command=p.locator('[data-do="'+id+'"]:visible').first()
    await command.waitFor()
    assert.ok(await command.isEnabled(),kind+' disabled '+id)
    if(keys||pad) {
      let attempts=40
      const focused=()=>p.evaluate(()=>document.activeElement?.dataset.do)
      while(await focused()!==id&&attempts-->0)await key('ArrowDown',13)
      assert.equal(await focused(),id,kind+' could not reach '+id)
      await key('Enter',0)
    }else if(touch)await command.tap()
    else await command.click()
    await frames(1,22)
  }
  const input=async on=>{
    if(pad)await pressPad(0,on)
    else if(keys)await p.keyboard[on?'down':'up']('Space')
    else if(touch){
      if(!on)return cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      const b=await p.locator('.pad.p1').boundingBox()
      const point={x:b.x+b.width/2,y:b.y+b.height/2,id:0,radiusX:5,radiusY:5,force:.75}
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
    }else{
      if(on)await p.mouse.move(390,330)
      await p.mouse[on?'down':'up']()
    }
  }
  const expect=async name=>assert.equal(await screen(p),name,kind+' expected '+name)
  const fly=async id=>{
    await expect('flight')
    await input(true)
    for(let t=0;t<35&&await screen(p)==='flight';t++)await frames(34)
    await input(false)
    await frames(2)
    await expect('delivered')
    assert.ok((await ledger(p)).book.served&(1<<id))
  }
  try{
    await start(p,root+'play/')
    await select('settings')
    await select('assist:2')
    await select('toggle:eco')
    await select('toggle:mute')
    await select('back')
    await select('continue')
    await input(true);await frames(7);await input(false)
    if(keys||pad)await key('Escape',9)
    else await select('pause')
    await expect('pause')
    await select('resume')
    await expect('flight')
    if(keys||pad)await key('r',8)
    else{await select('pause');await select('retry')}
    assert.equal(await p.locator('#watch').innerText(),'0:00.00')
    await fly(0)
    await select('atlas')
    await select('kit')
    await select('fit:1')
    await select('back')
    assert.ok((await ledger(p)).book.tools&2)
    for(const id of [1,2,4,3,5,6]){
      await select('pick:'+id)
      await select('launch')
      await fly(id)
      if(id===6)break
      await select('atlas')
      if(id===4){
        await select('depot')
        await select('chooseOffice:2')
        await select('expand')
        assert.equal((await ledger(p)).book.depot[2],1)
        await select('back')
      }
    }
    await select('braid')
    for(const id of [4,6,1,2,5,0,3])await select('weave:'+id)
    await select('launch')
    await fly(7)
    await select('reply')
    await select('handOver')
    await select('lamp')
    assert.ok(await p.locator('.lamplight').isVisible())
    await select('credits')
    await expect('credits')
    await shot(p,kind+'-credits','controls')
    await select('openExpress')
    await select('launch:2')
    await fly(0)
    const {book}=await ledger(p)
    assert.equal(book.ending,1)
    assert.equal(book.served,255)
    assert.deepEqual(book.rescue,[4,6,1,2,5,0,3])
    assert.equal(book.seals[0],2)
    assert.equal(await p.evaluate(()=>document.body.dataset.device),kind)
    await shot(p,kind+'-seal','controls')
    console.log(kind,'alone passed pause, resume, retry, upgrades, all routes, reply, lamp, credits and Express')
  }catch(err){
    console.error(kind,await screen(p),(await p.locator('body').innerText()).slice(0,280))
    await shot(p,kind+'-error','controls')
    throw err
  }finally{await p.close()}
}
try{
  for(const kind of only?[only]:bindings)await trip(kind)
}finally{await close()}
