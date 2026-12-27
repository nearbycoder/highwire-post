// Chromium input/viewport integration tests, entirely through public controls.
// Optional CAPTURE=.studio/qa writes review frames. Use QA_ROOT for deployment.
import assert from 'node:assert/strict'
import {session,start,act,ledger,screen,shot,padPress,waitFor} from './browser-lib.mjs'

const {root,newPage,browser,errors,close}=await session()
const url=root+'play/'
const check=async(p,name)=>assert.equal(await screen(p),name)
const shown=async(p,key)=>assert.ok(await p.locator(key).first().isVisible(),key)
const shotAfter=async(p,tag)=>{
  if(!process.env.CAPTURE)return
  await p.waitForTimeout(360);await shot(p,tag)
}
async function inside(p,selector){
  const offenders=await p.evaluate(selector=>[...document.querySelectorAll(selector)].flatMap(el=>{
    const r=el.getBoundingClientRect()
    return r.width&& (r.right>innerWidth+1 ||r.left< -1||r.bottom>innerHeight+1||r.top< -1)?
      [[el.id||el.className,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]]:[]
  }),selector)
  assert.deepEqual(offenders,[])
}
const focusCommand=p=>p.evaluate(()=>document.activeElement?.dataset.do)
async function moveTo(p,doit,next) {
  let i=0
  while(await focusCommand(p)!==doit&&i++<50)await next()
  assert.equal(await focusCommand(p),doit)
}

async function keys(){
  const p=await newPage()
  await start(p,url)
  const press=k=>p.keyboard.press(k)
  await press('Enter');await check(p,'flight')
  await p.keyboard.down('Space');await p.waitForTimeout(460)
  await p.keyboard.press('x')
  await p.keyboard.up('Space')
  await p.keyboard.down('w');await p.waitForTimeout(150);await p.keyboard.up('w')
  assert.notEqual(await p.locator('#watch').innerText(),'0:00.00')
  await press('Escape');await check(p,'pause')
  await shotAfter(p,'pause')
  await moveTo(p,'settings',()=>press('ArrowDown'))
  await press('Enter')
  await check(p,'settings')
  await press('ArrowRight');await press('Enter')
  assert.equal((await ledger(p)).options.assist,1)
  await press('m');assert.equal((await ledger(p)).options.mute,true)
  await press('Escape');await press('Escape');await check(p,'flight')
  await press('r');await check(p,'flight');assert.equal(await p.locator('#watch').innerText(),'0:00.00')
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await check(p,'pause')
  await p.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await press('p');await check(p,'flight')
  await p.reload()
  await waitFor(p,'title');await shown(p,'[data-do=continue]')
  await press('Enter');await check(p,'flight')
  await p.close()
  console.log('Keyboard, blur, settings and resume passed')
}

async function mouse(){
  const p=await newPage({clock:true})
  await start(p,url)
  // Public controls are used even when the test controls frame pacing.
  const step=(n=1,ms=50)=>p.evaluate(([n,ms])=>{
    for(let i=0;i<n;i++)window.advanceFrame(ms)
  },[n,ms])
  await act(p,'settings');await act(p,'assist:2');await act(p,'back')
  await act(p,'continue');await check(p,'flight')
  await p.mouse.move(450,350);await p.mouse.down();await step(5)
  await p.mouse.down({button:'right'});await step()
  await shown(p,'.pad.p2.held')
  await p.mouse.up({button:'right'});await step()
  await shown(p,'.pad.p1.held')
  await p.mouse.down({button:'middle'});await step();await shown(p,'.pad.p4.held')
  await p.mouse.up({button:'middle'});await p.mouse.up()
  await act(p,'pause');await act(p,'retry')
  await p.mouse.move(340,320);await p.mouse.down()
  await step(122)
  await act(p,'pause')
  const post=(await ledger(p)).pending
  assert.ok(post.checkpoint>0)
  await p.reload();await waitFor(p,'title')
  await act(p,'continue')
  await step()
  assert.equal(await p.locator('#intro>b').innerText(),'Relay '+(post.checkpoint+1)+' of 4')
  await p.mouse.move(360,380);await p.mouse.down();await step(400,90);await p.mouse.up()
  await check(p,'delivered')
  assert.ok((await ledger(p)).book.served)
  await act(p,'atlas')
  await act(p,'kit');await act(p,'fit:1')
  assert.ok((await ledger(p)).book.tools&2)
  await act(p,'back');await act(p,'pick:0');await act(p,'launch')
  await p.mouse.move(360,360);await p.mouse.down({button:'middle'});await step(4)
  assert.equal(await p.locator('#combo').innerText(),'Trolley')
  await p.mouse.up({button:'middle'})
  await shot(p,'trolley')
  await act(p,'pause');await act(p,'resume')
  await step(10);await check(p,'flight')
  await p.close()
  console.log('Mouse chords, purchase, trolley and mid-route reload passed')
}

async function touch(){
  const p=await newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2})
  await start(p,url)
  const tap=id=>p.locator('[data-do="'+id+'"]').first().tap()
  const cdp=await p.context().newCDPSession(p)
  const point=async(n)=>{
    const b=await p.locator('.p'+n).boundingBox()
    return {x:b.x+b.width/2,y:b.y+b.height/2,id:n,force:.8,radiusX:5,radiusY:5}
  }
  const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  await shotAfter(p,'touch-title')
  await tap('settings');await tap('toggle:less');await tap('toggle:eco');await tap('assist:2')
  const s=(await ledger(p)).options
  assert.ok(s.eco&&s.less&&s.assist===2)
  await shotAfter(p,'touch-settings')
  await tap('back');await tap('continue')
  await shown(p,'.p1');await shotAfter(p,'touch-ready')
  const first=await point(1),second=await point(4)
  await touch('touchStart',[first]);await p.waitForTimeout(200)
  await touch('touchStart',[first,second]);await p.waitForTimeout(130)
  await shown(p,'.pad.p1.held');await shown(p,'.pad.p4.held')
  await touch('touchEnd',[second]);await p.waitForTimeout(160)
  await shown(p,'.pad.p1.held')
  await touch('touchEnd',[])
  await tap('pause');await tap('resume');await tap('pause')
  await tap('retry')
  await p.setViewportSize({width:844,height:390})
  await shotAfter(p,'touch-landscape')
  await inside(p,'#intro,#timing,.pad,.flight-top .round,.clock-plate,.meter-box')
  const left=await point(1)
  await touch('touchStart',[left])
  await waitFor(p,'delivered',42000)
  await touch('touchEnd',[])
  await shotAfter(p,'touch-receipt')
  await tap('atlas');await shotAfter(p,'touch-atlas-wide')
  await p.setViewportSize({width:390,height:844});await shotAfter(p,'touch-atlas')
  await tap('kit');await tap('fit:1')
  assert.ok((await ledger(p)).book.tools&2)
  await tap('back');await tap('pick:2');await tap('launch');await check(p,'flight')
  await p.close()
  console.log('Real touch emulation, simultaneous inputs, rotation, delivery and purchase passed')
}

async function pad(){
  const p=await newPage({pad:true})
  await start(p,url)
  const key=n=>padPress(p,n)
  const go=async doIt=>{
    await moveTo(p,doIt,()=>key(13))
    await key(0)
  }
  await go('settings')
  await go('assist:2')
  assert.equal((await ledger(p)).options.assist,2)
  await key(1);await check(p,'title')
  await go('continue');await check(p,'flight')
  await key(0);await key(2);await key(3)
  await key(9);await check(p,'pause')
  await key(1);await check(p,'flight')
  await key(8);assert.equal(await p.locator('#watch').innerText(),'0:00.00')
  await padPress(p,0,22500)
  await waitFor(p,'delivered',12000)
  await go('atlas');await go('kit');await go('fit:1')
  assert.ok((await ledger(p)).book.tools&2)
  await key(1);await check(p,'atlas')
  await go('pick:2');await go('launch');await check(p,'flight')
  await p.close()
  console.log('Simulated gamepad, assist, pause, retry, delivery, upgrade and branching passed')
}

async function sizes(){
  const p=await newPage({storage:false})
  await start(p,url)
  await shown(p,'.return-note')
  const views=[[320,568],[360,640],[390,844],[430,932],[568,320],[667,375],[844,390],[915,412],[1024,768],[1366,768],[1920,1080]]
  await p.waitForTimeout(700)
  for(const [width,height] of views){
    await p.setViewportSize({width,height});await p.waitForTimeout(80)
    await shot(p,'title-'+width)
    await inside(p,'[data-do=continue],.front-options button')
  }
  await act(p,'continue')
  for(const [width,height] of views){
    await p.setViewportSize({width,height});await p.waitForTimeout(130)
    await shot(p,'hud-'+width)
    await inside(p,'#intro,#timing,.pad,.flight-top .round,.clock-plate,.meter-box')
  }
  await p.close()
  console.log('Blocked storage and all '+views.length+' viewports passed')
}
async function tabs(){
  const context=await browser.newContext({viewport:{width:320,height:568}})
  context.on('page',p=>p.on('pageerror',e=>errors.push(String(e))))
  const p=await context.newPage()
  await start(p,url)
  await act(p,'continue')
  await waitFor(p,'flight')
  await p.keyboard.down('Space')
  await p.waitForTimeout(600)
  await p.keyboard.up('Space')
  await act(p,'pause')
  const pending=(await ledger(p)).pending
  const next=await context.newPage()
  await start(next,url)
  await act(next,'settings')
  await act(next,'assist:1')
  await p.bringToFront()
  await waitFor(p,'moved')
  await shotAfter(p,'forwarded')
  await inside(p,'[data-do=reload]')
  await p.keyboard.press('Escape')
  await check(p,'moved')
  await p.keyboard.press('Enter')
  await waitFor(p,'title')
  const book=await ledger(p)
  assert.equal(book.options.assist,1)
  assert.deepEqual(book.pending,pending)
  await act(p,'continue')
  await waitFor(p,'flight')
  await next.bringToFront()
  await waitFor(next,'moved')
  await context.close()
  console.log('Two tabs protected the latest mail, settings and relay in both directions')
}
try {
  const checks={keys,mouse,touch,pad,sizes,tabs}
  for(const [name,run] of Object.entries(checks)) {
    if(!process.argv[2]||process.argv[2]===name)await run()
  }
} finally {await close()}
