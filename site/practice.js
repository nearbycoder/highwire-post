import {boot,K} from './play/sim.js'
import {Courier} from './play/courier.js'
import {circle,ink,navy,honey,red,cream,line,star,wing,box} from './play/paint.js'

export async function teach(canvas,button,feedback) {
  const g=canvas.getContext('2d'),sim=await boot()
  const r=sim.run,hero=new Courier(),pivotX=422,pivotY=68
  const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches
  let pending=0,playing=false,down=false,timer=0,last=0,answer='',elapsed=0
  function paint(dt){
    g.clearRect(0,0,860,486)
    g.lineCap=g.lineJoin='round'
    g.save();g.translate(pivotX,pivotY)
    const arc=(rad,start,end,color,width)=>{
      g.beginPath();g.arc(0,0,rad,start,end);g.strokeStyle=color;g.lineWidth=width;g.stroke()
    }
    arc(288,.27,2.98,'#a8753990',2)
    for(let i=-12;i<=11;i++){
      const a=i*.095
      const x=Math.sin(a),y=Math.cos(a)
      line(g,[x*275,y*275,x*(i%3?282:292),y*(i%3?282:292)],'#94672f',2)
    }
    g.setLineDash([7,11]);arc(247,.31,2.61,'#1b445db8',3);g.setLineDash([])
    const start=Math.acos(.602),end=Math.acos(.129)
    arc(247,start,end,'#925130',19);arc(247,start,end,honey,14)
    for(const a of [start,end]){
      const x=Math.cos(a),y=Math.sin(a)
      line(g,[x*221,y*221,x*270,y*270],red,4)
    }
    line(g,[0,0,0,-73],navy,4)
    wing(g,20,-8,1.05,1,red)
    wing(g,-20,-8,1.05,-1,red)
    g.font='700 25px Barlow, sans-serif'
    g.textAlign='center';g.fillStyle=navy;g.fillText('CATCH',-282,66)
    g.fillStyle='#a2341c';g.fillText('LET GO',219,260)
    g.strokeStyle='#af5929';g.lineWidth=3
    g.beginPath();g.moveTo(212,270);g.quadraticCurveTo(187,297,143,253);g.stroke()
    line(g,[146,272,139,249,162,254],'#af5929',3)
    g.restore()
    g.save()
    const ax=pivotX-r.pivotX,ay=pivotY-r.pivotY
    g.translate(ax,ay)
    hero.advance(r,elapsed,dt,false,quiet)
    if(r.hook>=0){
      const points=[r.pivotX,r.pivotY,...hero.contact]
      line(g,points,navy,8);line(g,points,honey,4)
    }
    hero.draw(g,r,elapsed,0)
    g.restore()
    box(g,pivotX-9,pivotY-42,18,33,4,honey,navy,4)
    circle(g,pivotX,pivotY,30,navy,ink,5)
    circle(g,pivotX,pivotY,24,null,r.ideal?cream:honey,6)
    star(g,pivotX,pivotY,11,r.ideal?honey:cream)
    if(r.ideal)arcAt(g,pivotX,pivotY)
    button.classList.toggle('release',!!r.ideal)
  }
  function reset() {
    sim.start(0)
    sim.step(K.ROPE)
    hero.reset()
    elapsed=0
    timer=0
    paint(1/60)
  }
  function begin(){
    if(playing||down)return
    reset()
    playing=down=true
    button.classList.add('hold')
    feedback.textContent='Hold until you start to rise…'
    last=performance.now()
    pending=0
    answer=''
    requestAnimationFrame(run)
  }
  const release=()=>{down=false;button.classList.remove('hold')}
  function run(now){
    if(!playing)return
    const dt=Math.min(.07,(now-last)/1000)
    elapsed+=dt;last=now;pending+=dt*.48
    while(pending>=K.DT){
      pending-=K.DT
      if(!answer){
        const e=sim.step(down?K.ROPE:0)
        if(e&K.DROP){
          answer=e&K.SWEET?'Perfect release!':r.radius<.13?'Early. Wait for the upswing.':'Late. Try letting go sooner.'
          feedback.textContent=answer
          hero.event(e,r)
        }else if(r.ideal)feedback.textContent='Release now!'
      }else if(timer<.56)sim.step(0)
    }
    if(answer)timer+=dt
    paint(dt)
    if(timer>.86){
      playing=false
      reset();return
    }
    requestAnimationFrame(run)
  }
  button.addEventListener('pointerdown',e=>{
    if(e.button!==0)return
    e.preventDefault();button.setPointerCapture(e.pointerId);begin()
  })
  button.addEventListener('keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)begin()}
  })
  button.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')release()})
  button.addEventListener('contextmenu',e=>e.preventDefault())
  for(const type of ['pointerup','pointercancel','lostpointercapture','blur'])button.addEventListener(type,release)
  window.addEventListener('blur',release)
  button.disabled=false
  reset()
}
function arcAt(g,x,y) {
  g.strokeStyle='#a23b20'
  g.lineWidth=4
  g.beginPath();g.arc(x,y,40,0,Math.PI*2);g.stroke()
}
