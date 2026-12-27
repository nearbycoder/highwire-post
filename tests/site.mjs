import assert from 'node:assert/strict'
import {chromium,firefox,webkit} from 'playwright'
import {session,shot,ledger,act,waitFor} from './browser-lib.mjs'
import {passportKey} from '../site/souvenir.js'

const engine=process.argv[2]||'chromium'
const picked={chromium,firefox,webkit}[engine]
assert.ok(picked,'Choose chromium, firefox or webkit')
const {root,newPage,close}=await session({browser:picked})
const tag='site-'+engine
const snap=async(p,n)=>shot(p,n,tag)
const title=async p=>p.evaluate(async()=>{
  await document.fonts.ready
  await document.querySelector('.hero-art img').decode()
})
async function responsive(){
  const p=await newPage({reducedMotion:'reduce'})
  await p.goto(root)
  await title(p)
  const sizes=[[320,568],[360,640],[390,844],[430,932],[568,320],[690,725],
    [691,725],[768,1024],[844,390],[1024,768],[1366,768],[1600,960],[1920,1080]]
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height})
    await p.waitForFunction(w=>window.innerWidth===w,width)
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    const layout=await p.evaluate(()=>{
      const issues=[]
      const html=document.documentElement
      if(html.scrollWidth>innerWidth+1)issues.push('page '+html.scrollWidth+'px')
      const visible='nav a,.pitch,.hero-actions>a,.nav-play,#tabs>button,.town button,.tray button,#cast,.invitation .cta,footer a'
      for(const el of document.querySelectorAll(visible)){
        const b=el.getBoundingClientRect()
        if(b.width>0&&(b.x< -2||b.right>innerWidth+2))issues.push(el.outerHTML.slice(0,95))
      }
      for(const el of document.querySelectorAll('#tabs>button'))if(el.offsetWidth<40||el.offsetHeight<40)issues.push('small target')
      if(document.querySelector('.controls').scrollWidth>document.querySelector('.controls').clientWidth+1)issues.push('controls overflow')
      return issues
    })
    assert.deepEqual(layout,[],width+'px '+layout.join(', '))
    if([320,390,690,691,768,1024,1366,1920].includes(width))await snap(p,'home-'+width)
  }
  await p.close()
  console.log(engine,'landing page reflow',sizes.length,'sizes')
}
async function player(p,tag) {
  const video=p.locator('#viewer video')
  await p.locator('.hero [data-watch]').click()
  await p.waitForSelector('#viewer[open] video')
  await p.waitForFunction(()=>{
    const v=document.querySelector('video')
    return v.error||v.currentTime>.45&&v.textTracks[0]?.activeCues?.length
  },null,{timeout:20000})
  const data=await video.evaluate(v=>({
    error:v.error?.message||'',duration:v.duration,size:[v.videoWidth,v.videoHeight],
    showing:v.textTracks[0].mode,count:v.textTracks[0].cues?.length,
    line:v.textTracks[0].activeCues?.[0]?.text
  }))
  assert.equal(data.error,'')
  assert.ok(Math.abs(data.duration-45)<.1)
  assert.deepEqual(data.size,[1280,720])
  assert.equal(data.showing,'showing')
  assert.equal(data.count,18)
  assert.match(data.line,/First rule/)
  await snap(p,'film-'+tag)
  await video.evaluate(v=>{v.currentTime=26.46})
  await p.waitForFunction(()=>document.querySelector('video').textTracks[0].activeCues?.[0]?.text?.includes('drifted'))
  await p.keyboard.press('Escape')
  await p.waitForSelector('#viewer[open]',{state:'detached'})
  await p.waitForFunction(()=>document.querySelector('video').paused)
}
async function sharedTrailer() {
  const p=await newPage({viewport:{width:390,height:844}})
  await p.goto(root+'#trailer')
  const video=p.locator('#viewer[open] video')
  await video.waitFor()
  assert.ok(await video.evaluate(v=>v.paused&&v.textTracks[0]?.mode==='showing'))
  await p.locator('#viewer .close').click()
  await p.waitForURL(root)
  await p.waitForSelector('.hero [data-watch]:focus')
  await p.close()
  console.log(engine,'direct trailer link, captions, quiet start and return focus passed')
}
async function book(mobile=false,storage=true) {
  const tag=mobile?'phone':'wide'
  const p=await newPage({storage,reducedMotion:'reduce',viewport:mobile?{width:390,height:844}:{width:1366,height:850},
    ...(mobile?{hasTouch:true,...(engine==='firefox'?{}:{isMobile:true})}:{})})
  const press=sel=>p.locator(sel).first()[mobile?'tap':'click']()
  await p.goto(root);await title(p)
  if(storage)await player(p,tag)
  await press('#next')
  assert.equal(await p.locator('#index').innerText(),'02')
  await press('#enlarge')
  await p.locator('#viewer img').evaluate(el=>el.decode())
  await p.keyboard.press('ArrowRight')
  assert.match(await p.locator('#media-title').innerText(),/First-class/)
  await press('#viewer .close')
  await press('#tabs button:last-child')
  assert.equal(await p.locator('#index').innerText(),'04')
  await press('#fold')
  assert.equal(await p.locator('#fold').getAttribute('aria-expanded'),'false')
  await press('#open-map')
  await press('[data-town="1"]')
  assert.match(await p.locator('#subject').innerText(),/Return to sender/)
  for(const n of [2,0,1]){
    await press('[data-pick="'+n+'"]')
    await press('[data-town="'+n+'"]')
    if(n===2&&storage){
      assert.equal(await p.evaluate(key=>localStorage.getItem(key),passportKey),'4')
      await p.reload()
      assert.equal(await p.locator('#total').textContent(),'1 of 3')
    }
  }
  assert.equal(await p.locator('#total').textContent(),'3 of 3')
  await press('[data-town="1"]')
  assert.match(await p.locator('#clue').innerText(),/Ruth/)
  await snap(p,'stamped-'+tag)
  await p.locator('#practice').scrollIntoViewIfNeeded()
  const cast=p.getByRole('button',{name:'Hold to swing',exact:true})
  await p.waitForSelector('#cast:enabled')
  await cast.focus()
  await p.keyboard.down('Space')
  await p.waitForSelector('#cast.release')
  await p.keyboard.up('Space')
  await p.waitForFunction(()=>document.querySelector('#feedback').innerText.includes('Perfect'))
  await snap(p,'practice-'+tag)
  await press('.gift a')
  await waitFor(p,'title')
  assert.match(p.url(),/\/play\/$/)
  assert.match(await p.locator('#toast').textContent(),/Air Mail/)
  if(storage){
    assert.equal((await ledger(p)).options.dye,5)
    assert.equal((await ledger(p)).airmail,true)
  }
  await press('[data-do="continue"]')
  await waitFor(p,'flight')
  await p.waitForTimeout(200)
  await snap(p,'wearing-'+tag)
  await act(p,'pause')
  await waitFor(p,'pause')
  await p.close()
  console.log(engine,tag,'gallery, stamps, real practice, scarf and play passed',storage?'with video and captions':'with storage blocked')
}
try{
  await responsive()
  await sharedTrailer()
  await book()
  await book(true)
  await book(true,false)
} finally {await close()}
