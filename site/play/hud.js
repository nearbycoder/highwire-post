import {K} from './sim.js'
import {clock,two,jobs,routes,target,assistNames} from './post.js'
import {icon} from '../marks.js'
import {count} from './archive.js'

const text=(el,value)=>{if(el.textContent!==String(value))el.textContent=value}
const deviceKeys={keys:['Space','X','W'],mouse:['Left','Right','Middle'],touch:['Hold','Tap','Hold'],pad:['A','X','Y']}
const pad=(bit,label,id)=>`<button type="button" class="pad p${bit}" data-key="${bit}" tabindex="-1">
  ${icon(id)}<span><strong>${label}</strong><kbd></kbd></span></button>`
const pauseButton=`<button class="round" aria-label="Pause" data-do="pause" title="Pause (Esc)" tabindex="-1">${icon('pause')}</button>`
const pop=(type,label)=>`<b class="${type}">${label}</b>`
const objective=(r,s)=>r.express?target(s,r.route,r.express):
  r.route===7?'Tie all 14 spans':routes[r.route].favor

export class HUD {
  constructor(sim,settings) {
    this.root=document.querySelector('#hud')
    this.settings=settings
    this.sim=sim
    this.kind='keys'
  }
  build(device) {
    const {run:r,course,book:b}=this.sim
    const id=r.route,route=routes[id],job=r.express
    const markers=Array.from({length:course.spans-1},(_,j)=>`<i style="left:${(j+1)*100/course.spans}%"></i>`).join('')
    this.root.innerHTML=`
    <div class="flight-top">
      <div class="clock-plate">
        <div class="line-no label">${two(id+1)}</div>
        <div><div class="label">${job?jobs[job][0]+' · ':''}${route.to}</div>
          <div class="clock" id="watch">0:00.00</div></div>
        <div class="timelimit">Par<b>${r.par}s</b></div>
      </div>
      <div class="meter-box">
        <div class="meter">
          <div class="trail"><span id="fill"></span>${markers}<div class="rival" hidden></div>
          <span id="pin">${icon('mail')}</span></div>${icon('flag',true)}
        </div>
        <div class="job">
          <b id="score"></b><i id="tally"></i>
        </div>
      </div>
      <div class="flight-buttons"><button data-do="mute" class="round" aria-label="Sound" title="Sound (M)" tabindex="-1"></button>${pauseButton}</div>
    </div>
    <div class="errand" id="errand">${icon(job?jobs[job][1]:id===7?'cast':'star')}<span></span></div>
    <div class="impact" id="impact"></div>
    <div class="info" id="intro">
      <b>${route.title}</b>
      <p></p>
      <div class="label">${job?jobs[job][0]+' · ':''}${objective(r,this.sim)}</div>
    </div>
    <div class="timing" id="timing">
      <div class="dial">
        <div id="good"></div><b></b><div id="needle"></div>
      </div>
      <strong id="cue"></strong>
    </div>
    <div class="inputs">${pad(1,'Cast','cast')}${pad(2,'Kick','vault')}${pad(4,'Reel','reel')}</div>
    <div class="hud-bottom">
      <span id="combo"></span>
      <span class="label mode-name">${assistNames[r.assist]}${r.assist===2?' · Hold cast':''}</span>
    </div>`
    for(const el of this.root.querySelectorAll('[id]'))this[el.id]=el
    this.postmark=this.root.querySelector('#tally')
    this.marks=-1
    this.rival=this.root.querySelector('.rival')
    this.posts=[...this.root.querySelectorAll('.trail i')]
    this.controls=[...this.root.querySelectorAll('.pad')]
    this.root.hidden=false
    this.tone=null
    this.notice=0
    this.miss=false
    this.shown=false
    this.device(device)
    this.refresh()
    this.paint(0,0,null)
  }
  sound() {
    const speaker=this.root.querySelector('[data-do="mute"]')
    if(!speaker)return
    speaker.innerHTML=icon(this.settings.mute?'mute':'sound')
    speaker.setAttribute('aria-label',this.settings.mute?'Unmute':'Mute')
  }
  refresh(){
    const {book:b,run:r}=this.sim
    const extra=((b.tools&4)?.089:0)+(r.assist>=1?.083:0)+(!r.route&&!r.express?.043:0)
    const lo=(r.express===1?.255:.172)-extra,hi=(r.express===1?.47:.559)+extra
    this.good.style.left=(lo+1)*50+'%'
    this.good.style.width=(hi-lo)*50+'%'
    text(this.root.querySelector('.mode-name'),assistNames[r.assist]+(r.assist===2?' · Hold cast':''))
    this.device(this.kind)
    this.sound()
  }
  device(type) {
    this.kind=type
    if(!this.controls)return
    const {book:b,run:r}=this.sim
    for(let i=0;i<3;i++)text(this.controls[i].querySelector('kbd'),deviceKeys[type][i])
    const hot=type==='touch'?'Cast':type==='keys'?'Space':type==='pad'?'A':'left click'
    const start=r.assist===2?'Hold '+hot+' to let the spool swing for you.':
      'Hold '+hot+' to swing. Release on the rise, then hold again.'
    const served=b.served&(1<<r.route)
    const learn=!r.route&&!r.express||r.assist===2
    const ride=!r.express&&served&&r.route<7?' Or tap Reel to board.':''
    const hint=r.express?jobs[r.express][2]:r.route===7?routes[7].advice:
      learn?start:routes[r.route].advice
    text(this.intro.querySelector('p'),hint+ride)
  }
  say(str,className='',seconds=.85) {
    this.impact.innerHTML=pop(className,str)
    this.notice=seconds
    this.impact.hidden=false
  }
  event(e) {
    const r=this.sim.run
    if(e&K.FRAY){this.miss=true;this.say('Untied · +2s','alert',1.4)}
    else if(e&K.MISS){this.miss=false;this.say('Back to post · +2s','alert',1.2)}
    else if(e&K.DELIVER)this.say('Delivered!','success',.94)
    else if(e&K.RESCUE)this.say('Lantern save!','success')
    else if(e&K.SKY_HIT)this.say('High gate!','success')
    else if(e&K.SKY_MISS)this.say('Below gate','alert')
    else if(e&K.STRAND)this.say('Knot '+r.secured+' / 14','success',.8)
    else if(e&K.TURBO)this.say('Flywheel!','perfect',.54)
    else if(e&K.SWEET)this.say('Perfect'+(r.chain>1?' ×'+r.chain:''),'perfect',.6)
    else if(e&K.LIFT)this.say('Lift!','perfect')
    else if(e&K.PICK)this.say('Stamp found','mark',.72)
    else if(e&K.RIDE)this.say('All aboard','perfect')
    else if(e&K.GRIND)this.say('Grind','speed',.58)
    else if(e&K.SPRING)this.say('Spring!','speed',.48)
    else if(e&K.BELL)this.say('Ding!','success',.43)
    else if(e&K.PUMP)this.say('Pump','speed',.32)
    else if(e&K.BOOST)this.say('Vault','speed',.32)
    else if(e&K.DROP && r.held && r.assist<2)this.say('Let go to recast','alert',.55)
    if(e&(K.MISS|K.FRAY|K.CHECK))this.shown=false
  }
  paint(dt,btn,ghost) {
    const {run:r,course,items,book:b}=this.sim
    this.notice-=dt
    if(this.notice<=0)this.impact.hidden=true
    const waiting=!r.status,first=!r.time
    const gauge=r.hook>=0&&r.status===1
    const rail=r.ground>=0&&items[r.ground].kind===K.RAIL
    const pump=gauge&&!r.pumped&&r.radius>-.56&&r.radius<.13
    const hints=this.settings.hints
    const guided=r.assist===2
    const length=course.spans
    if(!first&&!r.status&&!this.shown){
      const restart=this.miss?'Tie a knot in each span. Swing and release before the next flag.':
        r.falls>1&&!guided?'Try Guided in Settings for automatic swings. Or hold Cast to go again.':
        'Hold Cast to set off again. Your stamps are safe.'
      text(this.intro.querySelector('b'),'Relay '+(r.checkpoint+1)+' of '+length)
      text(this.intro.querySelector('p'),restart)
      this.shown=true
    }
    this.intro.hidden=!waiting
    this.timing.hidden=r.status===2||!!r.recovery||(!waiting&&!hints&&!gauge)
    let label,mode
    if(waiting) [label,mode]=['Hold to cast','ready']
    else if(guided)[label,mode]=[btn&1?'Guided':'Hold to cast','guided']
    else if(r.ride)[label,mode]=['Kick to leap','ride']
    else if(r.held)[label,mode]=['Let go','loose']
    else if(r.ideal)[label,mode]=['Release!','release']
    else if(gauge && r.radius>.52)[label,mode]=['Let go','loose']
    else if(pump)[label,mode]=['Pump','pump']
    else if(gauge)[label,mode]=['Swing','swing']
    else if(rail && !(btn&1))[label,mode]=['Vault or cast','rail']
    else [label,mode]=[btn&1?'Casting…':'Hold to cast','cast']
    text(this.cue,label)
    if(this.timing.dataset.cue!==mode)this.timing.dataset.cue=mode
    this.timing.classList.toggle('on',gauge&&!guided)
    if(gauge)this.needle.style.left=(r.radius+1)*50+'%'
    text(this.watch,clock(r.time+r.penalty))
    const pc=(Math.max(0,Math.min(1,r.x/r.finish))*100).toFixed(2)+'%'
    this.fill.style.width=pc
    this.pin.style.left=pc
    this.rival.hidden=!ghost
    if(ghost)this.rival.style.left=(ghost.x/r.finish)*100+'%'
    for(let i=0;i<this.posts.length;i++)this.posts[i].classList.toggle('past',i<r.checkpoint)
    if(r.pickups!==this.marks) {
      this.marks=r.pickups
      this.postmark.innerHTML=[0,1,2].map(i=>`<i class="${this.marks&(1<<i)?'found':''}">${icon('stamp')}</i>`).join('')
    }
    if(r.route===7){
      const source=b.weave[Math.floor(Math.min(13,r.checkpoint)/2)]
      text(this.score,r.secured+'/14 · '+routes[source].to)
    }else text(this.score,'Span '+Math.min(r.checkpoint+1,length)+' / '+length)
    const measured=this.sim.measure(),amount=this.sim.target()
    let task=routes[r.route].short+' '+measured+'/'+amount
    if(r.express===1)task=r.falls?'Fall · retry for seal':measured<=amount?'No falls · '+Math.max(0,amount-measured)+'s left':'Past par · retry'
    else if(r.express)task=(r.express===2?'Bells ':'High gates ')+measured+'/'+amount
    else if(r.route===1)task='Rail '+(measured/10).toFixed(1)+' / 1.2s'
    else if(r.route===7)task=r.secured>r.checkpoint?'Tied · '+r.secured:'Swing to tie'
    text(this.errand.querySelector('span'),task)
    this.errand.classList.toggle('done',r.express===1?!r.falls&&measured<=amount:
      !r.express&&r.route===7?r.secured>r.checkpoint:measured>=amount)
    const going=r.status===1
    const feedback=!going?'':r.ride?'Trolley':rail?'Grinding':r.hook>=0&&r.pumped?'Pumped':
      b.tools&1&&r.spring?'Spring ready':''
    text(this.combo,going?(r.chain>1?'×'+r.chain+(feedback?' · ':''):'')+feedback:'')
    for(const c of this.controls)c.classList.toggle('held',!!(+c.dataset.key&btn))
    this.controls[0].classList.toggle('let-go',mode==='release')
    this.controls[1].classList.toggle('pump',pump&&!guided)
  }
}
