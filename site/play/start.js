import {boot,K} from './sim.js'
import {makeCard} from './postcard.js'
import {Archive,count,key} from './archive.js'
import {assistNames,clock,notes,routes,jobs,kit,office,dyes} from './post.js'
import {Sound} from './sound.js'
import {voices} from './captions.js'
import {HUD} from './hud.js'
import {World} from './world.js'
import {Input} from './input.js'
import {screens,updateFigures,moveCars} from './paper.js'
import {icon} from '../marks.js'
import {postmarks} from '../souvenir.js'

const $=sel=>document.querySelector(sel)
const smooth=(a,b,t)=>a+(b-a)*t
const elapsed=r=>r.time+r.penalty

class PostOffice {
  constructor(sim) {
    this.sim=sim
    this.r=sim.run
    this.b=sim.book
    this.menu=$('#menu')
    this.scene=$('#scene')
    this.archive=new Archive(sim,()=>window.localStorage,matchMedia('(prefers-reduced-motion:reduce)').matches)
    this.s=this.archive.settings
    if(location.hash==='#airmail' && (this.archive.airmail||!this.archive.available)){
      this.archive.airmail=true
      this.s.dye=5
      this.newScarf=true
      history.replaceState(null,'',location.pathname+location.search)
    }
    window.addEventListener('storage',event=>{
      if(!event.key||event.key===key)this.archive.changed()
      if(postmarks()===7 && !this.archive.airmail){
        this.archive.airmail=true
        if(this.page==='kit')this.refresh()
        this.toast('Air Mail scarf in your outfit!')
      }
    })
    this.page='loading'
    this.stack=[]
    this.id=this.archive.selection
    this.officeId=this.id
    this.job=1
    this.letter=0
    this.lamp=false
    this.reread=false
    this.world=new World(this.scene.querySelector('canvas'),sim)
    this.hud=new HUD(sim,this.s)
    this.input=new Input(this)
    this.sound=new Sound(this.s,str=>this.caption(str))
    this.wasAway=0
    this.lastService=0
    this.toasting=0
    this.counter=0
    this.wait=0
    this.acc=0
    this.frameBudget=0
    this.sinceSave=0
    this.carTime=0
    this.isReady=false
    document.addEventListener('click',e=>{
      const element=e.target.closest('[data-do]')
      if(!element||element.disabled)return
      this.unlock()
      const [cmd,value]=element.dataset.do.split(':')
      this.command(cmd,value,element)
    })
    this.menu.addEventListener('input',e=>{
      const name=e.target.dataset.setting
      if(!['music','voice','sound'].includes(name))return
      this.s[name]=e.target.valueAsNumber/100
      e.target.nextElementSibling.textContent=e.target.value+'%'
      this.sound.apply()
      this.archive.flush()
    })
    window.addEventListener('resize',()=>{
      if(this.scene.hidden || !this.world.settings)return
      this.world.resize(this.s.eco)
      this.world.draw(0)
    })
  }
  async start(){
    await this.world.ready
    this.isReady=true
    this.show('title')
    if(this.newScarf)this.toast('Air Mail scarf tied. Ready for the post!',3)
    this.last=performance.now()
    this.loop=this.loop.bind(this)
    requestAnimationFrame(this.loop)
  }
  unlock(){this.sound.unlock()}
  menuOpen(){return !this.menu.hidden && this.isReady}
  live(){return this.page==='flight'}
  caption(str) {
    const el=$('#caption')
    el.hidden=!str
    document.body.classList.toggle('talking',!!str)
    el.querySelector('span').textContent=str
  }
  toast(msg,seconds=2.5) {
    const el=$('#toast')
    el.textContent=msg
    el.hidden=false
    this.toasting=seconds
  }
  announce(str){$('#announce').textContent=str}
  speak(key) {
    if(!key)return
    if(this.s.captions&&this.menuOpen())this.menu.classList.add('reading')
    this.sound.speak(key)
  }
  sayOnce(key) {
    if(this.heard?.has(key))return
    ;(this.heard??=new Set()).add(key)
    this.speak(key)
  }
  mute() {
    this.s.mute=!this.s.mute
    this.sound.apply()
    this.hud.sound()
    if(this.page==='settings')this.refresh('toggle:mute')
    if(this.page==='title'){
      const btn=this.menu.querySelector('[data-do="mute"]')
      btn.innerHTML=icon(this.s.mute?'mute':'sound')
      btn.title=this.s.mute?'Unmute':'Mute'
      btn.setAttribute('aria-label',btn.title)
    }
    if(!this.s.mute)this.sound.fx('clip',.45)
    this.announce(this.s.mute?'Muted':'Sound on')
    this.archive.flush()
  }
  hint() {
    this.s.hints=!this.s.hints
    this.toast(this.s.hints?'Extra prompts on':'Extra prompts off',1)
    this.archive.flush()
  }
  apply() {
    document.body.classList.toggle('less',this.s.less)
    this.sound.apply()
    if(this.sound.spoken)this.caption(this.s.captions?voices[this.sound.spoken].text:'')
    if(this.world.settings && !this.scene.hidden){
      this.sim.assist(this.s.assist)
      this.hud.refresh()
      this.world.resize(this.s.eco)
      this.world.draw(0)
    }
    this.archive.flush()
  }
  render(focus='',keep=false) {
    const menu=this.menu
    const position=keep?menu.scrollTop:0
    this.card?.close()
    this.card=null
    menu.innerHTML=screens[this.page](this)
    menu.dataset.page=this.page
    document.body.dataset.page=this.page
    if(this.s.captions&&this.menu.querySelector('[data-do^="listen:"]'))this.menu.classList.add('reading')
    updateFigures(this)
    if(this.page==='atlas')moveCars(menu,this.sim,this.s.less)
    if(this.page==='postcard')this.card=makeCard(this)
    const chosen=focus&&[...menu.querySelectorAll('[data-do]')].find(b=>b.dataset.do===focus&&!b.disabled)
    const preferred=chosen||menu.querySelector('[autofocus]')||menu.querySelector('button:not(:disabled)')
    if(preferred)preferred.focus({preventScroll:true})
    menu.scrollTop=position
    if(this.input.kind==='pad'&&preferred)this.input.focus(preferred)
  }
  refresh(focus) {
    this.render(focus||document.activeElement?.dataset.do,true)
  }
  show(name,stack=[],focus='') {
    this.input.clear()
    this.page=name
    this.menu.classList.toggle('reading',this.s.captions&&!!(this.sound.spoken||this.sound.incoming))
    this.stack=stack
    this.menu.hidden=false
    this.hud.root.hidden=true
    this.scene.hidden=!(name==='delivered'||name==='pause'||stack.some(s=>['pause','delivered'].includes(s.page)))
    document.body.dataset.backdrop=this.scene.hidden?'desk':'scene'
    this.sound.breeze(false)
    this.sound.pause(name==='pause'||stack.some(s=>s.page==='pause'))
    if(this.scene.hidden)this.sound.score('ink')
    this.archive.selection=this.id
    if(this.archive.epilogue&&['atlas','express'].includes(name))this.archive.epilogue=''
    this.apply()
    this.render(focus)
    this.announce(this.menu.querySelector('h1')?.textContent||name)
  }
  visit(name) {
    // Return where the player was reading, even after a nested menu.
    const path=[...this.stack,{page:this.page,focus:document.activeElement?.dataset.do}]
    const prior=path.findIndex(s=>s.page===name)
    this.show(name,prior<0?path:path.slice(0,prior))
  }
  back() {
    if(!this.isReady||this.page==='moved')return
    if(this.live()){this.pause();return}
    if(this.page==='arrival')return
    this.sound.fx('clip',.35,.9)
    if(this.page==='pause'){this.unpause();return}
    if(this.stack.length) {
      const back=this.stack.at(-1)
      this.show(back.page,this.stack.slice(0,-1),back.focus)
      return
    }
    if(this.page==='title')return
    if(this.page==='atlas'){this.show('title');return}
    if(this.page==='homecoming'&&!this.reread){this.command('credits');return}
    if(this.page==='reply'){this.show('title');return}
    this.atlas()
  }
  nextId(){
    const next=routes.findIndex((_,i)=>this.sim.open(i)&&!(this.b.served & 1<<i))
    return next<0?this.id:next
  }
  atlas(pickNext=false){
    if(this.b.served===255&&!this.b.ending){this.show('reply');return}
    if(pickNext)this.id=this.nextId()
    this.show('atlas')
    if(this.b.served===1)this.sayOnce('spring')
  }
  async full() {
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
      else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen()
      else this.toast('This browser uses its own full-screen controls.')
    }catch{this.toast('Full screen is unavailable in this view.')}
  }
  command(cmd,v,source){
    const n=Number(v),s=this.s,b=this.b
    if(cmd==='reload'){location.reload();return}
    if(cmd==='mute'){this.mute();return}
    if(cmd==='pause'){this.pause();return}
    if(cmd==='full'){this.full();return}
    if(cmd==='back'){this.back();return}
    if(cmd==='listen'){this.speak(v);return}
    if(cmd==='postmark'){
      this.sound.fx('seal',.72)
      this.card?.stamp()
      return
    }
    if(cmd==='lamp'){
      this.lamp=!this.lamp
      this.sound.fx('ding',.5,this.lamp?1.35:.9)
      source.setAttribute('aria-pressed',this.lamp)
      this.menu.querySelector('.lamplight').hidden=!this.lamp
      return
    }
    this.sound.fx(cmd==='weave'||cmd==='handOver'?'seal':'clip',.38,1+Math.random()*.14)
    switch(cmd) {
      case 'continue':
        if(this.archive.epilogue){this.reread=false;this.show(this.archive.epilogue)}
        else if(b.served===255&&!b.ending)this.show('reply')
        else if(this.archive.pending)this.resumeSaved()
        else if(b.served)this.atlas()
        else this.launch(0)
        break
      case 'title':this.show('title');break
      case 'atlas':this.atlas(this.page==='delivered'&&!!this.r.first);break
      case 'next':
      case 'pick':
        this.id=cmd==='next'?this.nextId():n
        this.archive.selection=this.id
        this.archive.flush()
        this.refresh('pick:'+this.id)
        break
      case 'launch':this.launch(this.id,n||0);break
      case 'resumeSaved':this.resumeSaved();break
      case 'retry':this.retry();break
      case 'resume':this.unpause();break
      case 'settings': case 'manual': case 'kit':this.visit(cmd);break
      case 'ledger':this.visit('ledger');break
      case 'postcard':
        if(b.ending)this.visit('postcard')
        break
      case 'line':this.id=n;this.atlas();break
      case 'assist':
        s.assist=v===undefined?(s.assist+1)%3:n
        this.apply();this.refresh()
        if(this.page==='title')this.toast(assistNames[s.assist]+[' · Full speed',' · Slower, easier catches',' · Hold Cast for automatic swings'][s.assist])
        break
      case 'toggle':
        if(v==='mute'){this.mute();break}
        if(typeof s[v]==='boolean')s[v]=!s[v]
        this.apply();this.refresh()
        break
      case 'dye':
        s.dye=n
        this.toast(dyes[n]+' scarf tied.')
        this.apply();this.refresh()
        break
      case 'fit':
        if(this.sim.fit(n)){
          this.sound.fx('seal',.53)
          this.toast(kit[n][0]+' fitted.')
          this.archive.flush();this.refresh('fit:'+(n+1))
        }
        break
      case 'depot':
        this.officeId=(b.served&1<<this.id)?this.id:Math.max(0,Math.floor(Math.log2(b.served||1)))
        this.visit('depot')
        break
      case 'chooseOffice':
        this.officeId=n
        this.refresh('chooseOffice:'+n)
        break
      case 'expand':
        if(this.sim.expand(this.officeId)){
          this.toast(office[b.depot[this.officeId]-1][0]+' fitted to '+routes[this.officeId].title+'.')
          this.sound.fx('seal',.5)
          this.archive.flush()
          this.refresh('expand')
        }
        break
      case 'officeJobs':this.id=this.officeId;this.show('express');break
      case 'officePlay':this.launch(this.officeId);break
      case 'express':this.show('express');break
      case 'album':this.letter=Math.min(6,Math.max(0,count(b.served)-1));this.show('album');break
      case 'read':this.letter=n;this.refresh('read:'+n);break
      case 'reread':this.reread=true;this.show('homecoming');this.speak('wrote');break
      case 'braid':this.id=7;this.show('braid');this.speak('twist');break
      case 'weave':
        if(this.sim.weave(n)){
          if(this.archive.pending?.route===7)this.archive.pending=null
          this.archive.flush()
          this.refresh()
          if(b.spools===7)this.speak('reply')
        }
        break
      case 'unwind':
        this.sim.unwind()
        if(this.archive.pending?.route===7)this.archive.pending=null
        this.archive.flush();this.refresh()
        break
      case 'reply':this.show('reply');this.speak('reply');break
      case 'handOver':
        if(this.sim.finish()){
          this.reread=false
          this.archive.epilogue='homecoming'
          this.show('homecoming')
          this.speak('wrote')
        }
        break
      case 'replayCredits':this.reread=true;this.show('credits');break
      case 'credits':this.archive.epilogue='credits';this.show('credits');this.speak('busy');break
      case 'openExpress':this.job=1;this.id=0;this.show('express');break
    }
  }

  launch(id,job=0) {
    if(!this.sim.start(id,job,this.s.assist)){this.atlas();return}
    this.fly(false)
  }
  resumeSaved() {
    if(this.archive.resume())this.fly(true)
    else this.atlas()
  }
  fly(resumed){
    this.toasting=0
    $('#toast').hidden=true
    const r=this.r
    this.id=r.route
    this.archive.epilogue=''
    this.job=r.express||1
    this.archive.selection=r.route
    this.archive.remember()
    this.archive.flush()
    this.archive.arrivals=0
    this.trail=this.archive.trail()
    this.recording=resumed&&r.time>0?null:[0,0]
    this.input.clear()
    this.stack=[]
    this.page='flight'
    document.body.dataset.page=this.page
    this.menu.hidden=true
    this.menu.innerHTML=''
    this.scene.hidden=false
    this.hud.build(this.input.kind)
    this.world.reset(this.s)
    this.world.draw(1/60)
    this.sound.hush()
    this.sound.pause(false)
    this.sound.score(r.route===7||r.route===5||r.express>0?'braid':'ribbon')
    this.sound.breeze(true)
    if(!this.b.served && !resumed)this.sayOnce('rule')
    this.acc=this.wait=this.frameBudget=0
    this.last=performance.now()
    this.announce(routes[r.route].title+'. Hold Cast to begin.')
  }
  retry(){
    if(!['delivered','pause','flight'].includes(this.page))return
    this.launch(this.r.route,this.r.express)
  }
  pause(){
    if(!this.live())return
    this.archive.remember()
    this.show('pause')
  }
  unpause() {
    if(this.page!=='pause')return
    this.toasting=0
    $('#toast').hidden=true
    this.menu.hidden=true
    this.menu.innerHTML=''
    this.page='flight'
    document.body.dataset.page='flight'
    this.scene.hidden=false
    this.hud.root.hidden=false
    this.world.resize(this.s.eco)
    this.trail=this.archive.trail()
    this.input.clear()
    this.last=performance.now()
    this.acc=this.frameBudget=0
    this.sound.pause(false)
    this.sound.breeze(true)
    this.announce('Resumed')
  }
  background(away) {
    if(away&&!this.wasAway){
      this.wasAway=Date.now()
      if(this.live())this.pause()
      this.sound.sleep(true)
      this.archive.flush()
    }else if(!away&&this.wasAway){
      this.service(Math.max(0,(Date.now()-this.wasAway)/1000))
      this.wasAway=0
      this.last=performance.now()
      this.sound.sleep(this.archive.moved)
      this.archive.flush()
    }
  }
  delivered() {
    this.page='arrival'
    this.wait=this.s.less?.42:1.35
    this.acc=0
    this.input.clear()
    this.sound.breeze(false)
    this.archive.record(this.recording)
    this.archive.remember()
    this.archive.flush()
    this.announce('Delivered to '+routes[this.id].to+' in '+clock(elapsed(this.r)))
  }
  receipt(){
    this.show('delivered')
    const n=count(this.b.served)
    if(this.r.first&&n<=7)this.speak(notes[n-1][0])
  }
  service(dt){
    const first=!this.b.fares
    const pay=this.sim.service(dt)
    if(pay){
      if(first&&!this.live()){
        this.toast('First fare paid. Hold Reel at blue lifts on your next run.',4)
        this.sound.fx('ding',.33)
      }
      this.archive.flush()
    }
    if(!this.menu.hidden)updateFigures(this)
  }
  loop(now) {
    requestAnimationFrame(this.loop)
    const raw=Math.max(0,(now-this.last)/1000)
    this.last=now
    if(this.wasAway)return
    if(this.archive.moved&&this.page!=='moved'){
      this.sound.hush()
      this.sound.sleep(true)
      this.show('moved')
      $('#toast').hidden=true
    }
    this.input.poll(now)
    if(this.page==='moved')return
    this.sound.tick(raw)
    this.lastService+=raw
    if(this.lastService>.25){this.service(this.lastService);this.lastService=0}
    this.sinceSave+=raw
    if(this.sinceSave>=5){
      this.sinceSave=0
      if(this.live())this.archive.remember()
      this.archive.flush()
    }
    if(this.toasting>0){
      this.toasting-=raw
      if(this.toasting<=0)$('#toast').hidden=true
    }
    if(this.page==='atlas'&&!this.s.less && now-this.carTime>75){
      this.carTime=now
      moveCars(this.menu,this.sim,false)
    }
    if(!this.live()&&this.page!=='arrival')return
    const dt=Math.min(.125,raw)
    this.frameBudget+=dt
    const r=this.r
    if(this.live()){
      // Wind the first few swings up to full tempo while the player learns.
      // All difficulty scales apply to wall time, never to the fixed step.
      const warmup=!this.b.served&&!this.s.assist?Math.min(1,.64+r.time*.082):1
      const scale=[warmup,.74,.82][this.s.assist]
      this.acc+=dt*scale
      while(this.acc>=K.DT&&this.live()){
        this.buttons=this.input.read()
        const ev=this.sim.step(this.buttons)
        this.acc-=K.DT
        if(ev){
          this.world.event(ev)
          this.hud.event(ev)
          this.sound.event(ev,r)
          if(ev&K.CHECK){this.archive.remember();this.archive.flush()}
          if(ev&K.DELIVER)this.delivered()
        }
        if(this.recording&&this.recording.length<14402&&r.status===1){
          const pair=Math.floor(elapsed(r)*20)*2
          while(this.recording.length<=pair && this.recording.length<14402)
            this.recording.push(Math.round(r.x),Math.round(r.y))
        }
      }
    } else {
      this.acc+=dt*(this.s.less?3:1)
      while(this.acc>=K.DT){
        const ev=this.sim.dock()
        if(ev){
          this.world.event(ev)
          this.sound.event(ev,r)
        }
        this.acc-=K.DT
      }
      this.wait-=dt
      if(this.wait<=0){this.receipt();return}
    }
    if(this.s.eco&&this.frameBudget<1/30-.001)return
    let ghost=null
    if(this.trail&&r.status===1){
      const t=elapsed(r)*20,j=Math.floor(t)*2,u=t%1,p=this.trail
      if(j+3<p.length)ghost={x:smooth(p[j],p[j+2],u),y:smooth(p[j+1],p[j+3],u)}
    }
    const step=this.frameBudget
    this.frameBudget=0
    this.hud.paint(step,this.buttons,ghost)
    this.world.draw(step,this.buttons,ghost)
    this.sound.motion(r,this.buttons)
  }
}

try{
  const sim=await boot()
  await new PostOffice(sim).start()
}catch(error){
  console.error(error)
  $('#loading').textContent='The post could not open. Check your connection, then reload.'
  const again=document.createElement('button')
  again.textContent='Reload'
  again.className='cta gold'
  again.onclick=()=>location.reload()
  $('#loading').after(again)
}
