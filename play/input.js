import { K } from './sim.js'

const keyBits={
  Space:K.ROPE,KeyA:K.ROPE,KeyZ:K.ROPE,
  KeyX:K.KICK,KeyD:K.KICK,ShiftLeft:K.KICK,ShiftRight:K.KICK,
  KeyW:K.REEL,ArrowUp:K.REEL,KeyC:K.REEL,
}
const arrows=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
const numMask=mask=>mask&7

// Keep separate press sources. Lifting a second finger, releasing Shift,
// or setting down a controller should never sever a held line.
export class Input {
  constructor(host){
    this.host=host
    this.buttons=new Map()
    this.pads=new Map()
    this.kind=matchMedia('(pointer:coarse)').matches?'touch':'keys'
    document.body.dataset.device=this.kind
    this.keyRepeats=0
    this.latched=0
    this.gamepadBlock=0
    this.install()
  }
  device(type) {
    if(this.kind===type)return
    this.kind=type
    document.body.dataset.device=type
    this.host.hud?.device(type)
  }
  set(source,value) {
    if(!value){this.buttons.delete(source);return}
    const was=this.buttons.get(source)||0
    this.buttons.set(source,numMask(value))
    this.latched|=numMask(value)&~was
  }
  read(){
    let m=this.latched
    this.latched=0
    for(const a of this.buttons.values())m|=a
    return m
  }
  clear() {
    this.buttons.clear()
    this.latched=0
    this.gamepadBlock=7
  }
  install() {
    const h=this.host,scene=document.querySelector('#scene')
    window.addEventListener('contextmenu',e=>{if(scene.contains(e.target))e.preventDefault()})
    window.addEventListener('pointerdown',e=>{
      const type=e.pointerType==='touch'||e.pointerType==='pen'?'touch':'mouse'
      this.device(type);h.unlock()
      if(!h.live()||!scene.contains(e.target))return
      if(e.target.closest('[data-do]'))return
      let value=Number(e.target.closest('[data-key]')?.dataset.key)
      if(!value)value=type==='mouse'?e.buttons:K.ROPE
      e.preventDefault()
      e.target.closest('button,canvas')?.setPointerCapture(e.pointerId)
      this.set('ptr'+e.pointerId,value)
    },{passive:false})
    // Pointer Events only issue one down per mouse. A chord changes buttons
    // through pointermove, including when a second button is released.
    window.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||!h.live()||!this.buttons.has('ptr'+e.pointerId))return
      const over=Number(e.target.closest?.('[data-key]')?.dataset.key)
      this.set('ptr'+e.pointerId,over && e.buttons===1?over:e.buttons)
    })
    const release=e=>this.set('ptr'+e.pointerId,0)
    for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,release,true)
    document.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return
      const code=e.code
      this.device('keys')
      if(!e.repeat)h.unlock()
      if(code==='KeyM'){e.preventDefault();if(!e.repeat)h.mute();return}
      if(['Escape','KeyP'].includes(code)){
        e.preventDefault()
        if(!e.repeat)h.back()
        return
      }
      if(h.live()){
        if(code==='KeyR'){e.preventDefault();if(!e.repeat)h.retry();return}
        if(code==='Tab'){e.preventDefault();h.pause();return}
        if(code==='KeyH'){e.preventDefault();if(!e.repeat)h.hint();return}
        const bit=keyBits[code]
        if(!bit)return
        e.preventDefault()
        if(!e.repeat)this.set('key'+code,bit)
      } else if(h.menuOpen()){
        const range=e.target.matches('input[type=range]')
        if(arrows.includes(code)){
          if(range&&(code==='ArrowLeft'||code==='ArrowRight'))return
          e.preventDefault()
          this.move(code.slice(5))
        }else if(code==='Space'||code==='Enter'||code==='NumpadEnter'){
          e.preventDefault()
          if(!e.repeat)this.confirm()
        }
      }
    })
    window.addEventListener('keyup',e=>this.set('key'+e.code,0))
    window.addEventListener('blur',()=>{this.clear();h.background(true)})
    window.addEventListener('focus',()=>h.background(document.hidden))
    document.addEventListener('visibilitychange',()=>h.background(document.hidden))
    window.addEventListener('pagehide',()=>h.background(true))
    window.addEventListener('pageshow',()=>h.background(document.hidden))
    window.addEventListener('gamepaddisconnected',e=>{
      this.pads.delete(e.gamepad.index)
      this.set('pad'+e.gamepad.index,0)
      if(this.kind==='pad'&&h.live())h.pause()
    })
  }
  elements() {
    return [...document.querySelectorAll('#menu button:not(:disabled),#menu a[href],#menu summary,#menu input:not(:disabled)')]
      .filter(e=>e.getClientRects().length)
  }
  focus(el) {
    if(!el)return
    el.focus({preventScroll:true})
    el.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  confirm(){
    const controls=this.elements()
    const pick=controls.includes(document.activeElement)?document.activeElement:
      controls.find(b=>b.hasAttribute('autofocus'))||controls[0]
    if(!pick)return
    if(pick.matches('input')){this.focus(pick);return}
    pick.click()
  }
  move(direction) {
    const controls=this.elements()
    const active=document.activeElement,index=controls.indexOf(active)
    const horizontal=direction==='Left'||direction==='Right'
    const sign=direction==='Down'||direction==='Right'?1:-1
    if(index===-1){this.focus(controls[0]);return}
    if(horizontal && active.matches('input[type=range]')){
      active.valueAsNumber+=sign*Number(active.step)
      active.dispatchEvent(new Event('input',{bubbles:true}))
      return
    }
    // Along a row choose the nearest neighbour. Vertical travel always
    // follows content order, so every item is reachable on a short screen.
    if(horizontal){
      const rect=active.getBoundingClientRect()
      const row=controls.filter(b=>{
        const q=b.getBoundingClientRect()
        return sign*(q.left-rect.left)>6&&Math.abs(q.top+q.height/2-rect.top-rect.height/2)<Math.max(17,q.height*.46)
      })
      row.sort((a,b)=>sign*(a.getBoundingClientRect().left-b.getBoundingClientRect().left))
      if(row.length){this.focus(row[0]);return}
    }
    this.focus(controls[(index+sign+controls.length)%controls.length])
  }
  poll(now) {
    let connected
    try{connected=navigator.getGamepads?.()}catch{return}
    if(!connected||document.hidden)return
    const h=this.host
    for(const pad of connected){
      if(!pad?.connected)continue
      const btn=n=>pad.buttons[n]?.pressed||pad.buttons[n]?.value>.55
      const axis=n=>pad.axes[n]||0
      const bits=(btn(0)||btn(7)?1:0)|(btn(2)||btn(4)?2:0)|(btn(3)||btn(5)||btn(6)?4:0)
      const back=btn(1),pause=btn(9),again=btn(8),mute=btn(10)
      const dir=btn(12)||axis(1)<-.58?'Up':btn(13)||axis(1)>.58?'Down':
        btn(14)||axis(0)<-.58?'Left':btn(15)||axis(0)>.58?'Right':''
      const old=this.pads.get(pad.index)||{bits:0,dir:''}
      this.pads.set(pad.index,{bits,back,pause,again,mute,dir})
      const start=bits&~old.bits
      if(start||back&&!old.back||pause&&!old.pause||again&&!old.again||dir!==old.dir||mute&&!old.mute){
        this.device('pad')
        h.unlock()
      }
      this.gamepadBlock&=bits
      if(mute&&!old.mute)h.mute()
      if(pause&&!old.pause||back&&!old.back){h.back();continue}
      if(h.live()){
        if(again&&!old.again){h.retry();continue}
        this.set('pad'+pad.index,bits&~this.gamepadBlock)
      }else if(h.menuOpen()){
        if(start&1)this.confirm()
        else if(dir&&(dir!==old.dir||now>this.keyRepeats)){
          this.move(dir)
          this.keyRepeats=now+(dir===old.dir?135:370)
        }
      }
    }
  }
}
