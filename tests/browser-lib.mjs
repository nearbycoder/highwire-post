import {chromium} from 'playwright'
import {serve} from '../scripts/serve.mjs'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {key} from '../site/play/archive.js'

export async function session(opts={}) {
  const server=serve(0)
  await once(server,'listening')
  const root=process.env.QA_ROOT||'http://127.0.0.1:'+server.address().port+'/highwire-post/'
  const browser=await (opts.browser||chromium).launch({headless:true,args:opts.args,executablePath:process.env.QA_EXE})
  const errors=[]
  const newPage=async options=>{
    const page=await browser.newPage({viewport:{width:1280,height:720},...options})
    page.setDefaultTimeout(9000)
    page.on('pageerror',e=>{console.error('Page error',e);errors.push(String(e))})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    await page.addInitScript(({pad,storage,clock})=>{
      if(!storage)Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled')}})
      if(pad) {
        const gamepad={id:'Test pad',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
          buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
        navigator.getGamepads=()=>[gamepad]
      }
      if(clock){
        // Stop only the frame clock. The page still runs the production
        // Wasm, real input listeners, DOM, canvas and asset loaders.
        const callbacks=new Map()
        let seq=0,now=0
        window.requestAnimationFrame=f=>{callbacks.set(++seq,f);return seq}
        window.cancelAnimationFrame=id=>callbacks.delete(id)
        performance.now=()=>now
        window.advanceFrame=ms=>{
          now+=ms
          const entries=[...callbacks.values()]
          callbacks.clear()
          for(const callback of entries)callback(now)
        }
      }
    },{pad:!!options?.pad,storage:options?.storage!==false,clock:!!options?.clock})
    return page
  }
  return {root,newPage,errors,server,browser,async close(){
    await browser.close()
    server.close()
    assert.deepEqual(errors,[])
  }}
}

export const start=async(page,url)=>{
  await page.goto(url)
  await page.locator('#menu[data-page=title]').waitFor()
  await page.evaluate(()=>document.fonts.ready)
}
export const screen=page=>page.evaluate(()=>document.body.dataset.page)
export const waitFor=async(page,name,timeout=7000)=>{
  await page.waitForSelector('body[data-page="'+name+'"]',{timeout})
}
export const act=(page,command)=>page.locator('[data-do="'+command+'"]').first().click()
export const ledger=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
export const visible=page=>page.locator('body').innerText()
export async function shot(page,file,tag='browser') {
  if(!process.env.CAPTURE)return
  const path=process.env.CAPTURE+'/'+tag
  await mkdir(path,{recursive:true})
  await page.screenshot({path:path+'/'+file+'.png',timeout:12000})
}
export const padPress=async(page,n,duration=80)=>{
  const hit=on=>page.evaluate(([n,on])=>{
    const btn=navigator.getGamepads()[0].buttons[n]
    btn.value=Number(on);btn.pressed=on
  },[n,on])
  await hit(true)
  await page.waitForTimeout(duration)
  await hit(false)
  await page.waitForTimeout(80)
}
