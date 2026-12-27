import { K } from './sim.js'
import { clamp, cream, honey, ink, navy, red, circle, gradient, envelope, glow, line, mod, noise, oval, poly, rect, star, motion, grade, mix } from './paint.js'
import { Courier } from './courier.js'
import { Towns } from './towns.js'
import { Valley, loadArt } from './valley.js'
import { braid, cable, flag, lift, marker, signal, wind } from './mechanisms.js'

class Trails {
  constructor() {this.dust=[];this.echo=[];this.sweep=[]}
  burst(x,y,n,kind='spark',speed=1) {
    for(let j=0;j<n;j++){
      const alpha=Math.random()*Math.PI*2,power=65+Math.random()*185
      const life=kind==='paper'?.62+Math.random()*.27:.16+Math.random()*.36
      this.dust.push({x,y,vx:(Math.cos(alpha)*power-46)*speed,
        vy:(Math.sin(alpha)*power-77)*speed,life,ttl:life,kind,
        r:2+Math.random()*3,a:alpha,color:[honey,'#fffdcc','#fb812a','#fffde3'][j%4]})
    }
    if(this.dust.length>146)this.dust.splice(0,this.dust.length-146)
  }
  ripple(x,y,color,rad=48) {this.sweep.push({x,y,color,rad,life:.32})}
  update(dt) {
    for(const d of this.dust){
      d.x+=d.vx*dt;d.y+=d.vy*dt
      d.vy+=dt*(d.kind==='paper'?261:516)
      d.vx-=d.vx*dt*1.8;d.a+=dt*5;d.ttl-=dt
    }
    this.dust=this.dust.filter(d=>d.ttl>0)
    for(const ring of this.sweep)ring.life-=dt
    this.sweep=this.sweep.filter(d=>d.life>0)
  }
  render(g,r) {
    for(const p of this.sweep){
      const x=1-p.life/.32
      g.globalAlpha=1-x
      circle(g,p.x,p.y,8+p.rad*x,null,p.color,5-x*4)
    }
    for(const p of this.dust) {
      const sz=clamp(p.ttl/p.life*2.2,.1,1)
      g.globalAlpha=sz
      if(p.kind==='paper') envelope(g,p.x,p.y,.55*sz,p.a)
      else if(p.kind==='puff')oval(g,p.x,p.y,11*sz,7*sz,'#fff5d985')
      else if(p.kind==='spark')star(g,p.x,p.y,p.r*sz,p.color)
      else line(g,[p.x,p.y,p.x-p.vx*.035,p.y-p.vy*.035],p.color,2)
    }
    g.globalAlpha=1
  }
}

export class World {
  constructor(canvas,sim) {
    this.canvas=canvas
    this.g=canvas.getContext('2d',{alpha:false})
    this.sim=sim
    const art=loadArt()
    this.ready=Promise.all(Object.values(art).map(i=>i.decode()))
    this.valley=new Valley(art)
    this.towns=new Towns(art)
    this.courier=new Courier()
    this.t=0
    this.resize()
  }
  resize(eco=false) {
    const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight
    const dpr=Math.min(eco?1:2,devicePixelRatio,Math.sqrt((eco?1170000:3310000)/(w*h)))
    this.canvas.width=Math.ceil(w*dpr)
    this.canvas.height=Math.ceil(h*dpr)
    const scale=Math.min(w/690,Math.max(w/1500,h/779))
    this.w=w/scale
    this.h=h/scale
    this.px=this.canvas.width/this.w
    this.g.imageSmoothingQuality='medium'
    this.g.lineCap=this.g.lineJoin='round'
  }
  reset(settings) {
    const {run:r}=this.sim
    this.valley.set(r.route,r.express,r.finish)
    this.towns.set(this.valley)
    this.courier.reset()
    this.trails=new Trails()
    this.kickX=this.kickY=this.flash=0
    this.center=r.x
    this.vertical=grade(r.x)
    this.past=[]
    this.hadMiss=false
    this.snap=true
    this.lastT=this.t
    this.settings=settings
    this.resize(settings.eco)
    this.courier.advance(r,this.t,1/60,false,settings.less)
  }
  event(ev) {
    const r=this.sim.run
    const less=this.settings.less
    const dust=this.trails
    this.courier.event(ev,r)
    if(ev & (K.MISS|K.FRAY))this.hadMiss=true
    if(less)return
    if(ev&K.CAST) {
      dust.ripple(r.pivotX,r.pivotY,cream,37)
      dust.burst(r.pivotX,r.pivotY,6,'spark',.52)
      this.kickY=-2
    }
    if(ev&K.DROP) {
      dust.ripple(r.pivotX,r.pivotY,honey)
      if(ev&K.SWEET) {
        this.flash=.27;this.kickX=-4
        dust.burst(r.x-10,r.y-36,12)
      }
    }
    if(ev&K.LAND) {
      this.kickY=Math.min(9,r.impact*.015)
      dust.burst(r.x,r.y,ev&K.GRIND?16:10,ev&K.GRIND?'metal':'puff',.54)
      dust.ripple(r.x,r.y,cream,26)
    }
    if(ev&(K.PICK|K.BELL|K.STRAND|K.RESCUE|K.TURBO|K.SKY_HIT)) {
      dust.burst(r.x,r.y-39,15)
      dust.ripple(r.x,r.y-39,cream,75)
    }
    if(ev&(K.LIFT|K.SPRING|K.BOOST|K.PUMP)){
      dust.ripple(r.x,r.y-4,honey,49)
      dust.burst(r.x,r.y,9,'metal',.81)
      this.kickX=-2;this.kickY=3
    }
    if(ev&K.LAND&&r.status===2) {
      dust.burst(r.x+30,r.y-47,19,'paper',1.3)
      dust.burst(r.x+35,r.y-90,35,'spark',1.6)
    }
  }
  draw(dt,buttons=0,ghost=null) {
    const {sim,g,w,h,settings:s}=this
    const {run:r,items}=sim
    const resting=r.status===0
    if(r.recovery===0 && this.hadMiss) {
      this.courier.reset()
      this.snap=true
      this.hadMiss=false
      this.past=[]
      this.trails=new Trails()
    }
    this.t+=dt
    const time=s.less?0:this.t
    const playing=r.status===1
    const rail=r.ground>=0 && items[r.ground].kind===K.RAIL
    const onScreen=r.x
    const slot=w>=880?.302:.29
    // The forward view follows displacement, avoiding whiplash while
    // velocity reverses on a swing. The horizon follows the local grade.
    const chase=onScreen+(!playing||s.less?0:clamp((r.vx-490)*.059,-27,32))
    this.center=mix(this.center,chase,this.snap||s.less?1:motion(24,dt))
    const follow=grade(r.x)+clamp((r.y-grade(r.x)-13)*(s.less?.68:.48),-365,155)
    this.vertical=mix(this.vertical,follow,this.snap?1:motion(s.less?9:6.7,dt))
    this.snap=false
    const jolt=s.less?0:Math.cos(this.t*71)
    const left=this.center-w*slot+jolt*this.kickX
    let top=this.vertical-h*(h>w?.505:.604)+jolt*this.kickY
    if (h<630)top-=10
    this.left=left;this.top=top
    this.kickX*=Math.exp(-dt*20);this.kickY*=Math.exp(-dt*20)
    this.flash=Math.max(0,this.flash-dt)
    this.courier.advance(r,time,dt,rail,s.less)
    this.trails.update(dt)
    if(!s.less && rail && playing && this.t-this.lastT>.026) {
      this.trails.burst(r.x-13,r.y,2,'metal',.69)
      this.lastT=this.t
    }
    const right=left+w
    const visible=items.filter(p=>p.x+p.width>=left-168 && p.x<=right+156)
    const ratio=this.px
    g.setTransform(ratio,0,0,ratio,0,0)
    this.valley.backdrop(g,w,h,left,top,time,s)
    g.save()
    g.translate(-left,-top)
    for(const p of visible)if(p.kind===K.GUST)wind(g,p,time,top,h,s.less)
    if(r.route===7){
      const threads=[]
      for(const p of items)if(p.kind===K.THREAD && p.x>left-750&&p.x<right+750)
        threads.push({x:p.x,y:sim.height(p)-22})
      braid(g,threads,time,r,s.less)
    }
    if(left<154)this.towns.terminal(g,0,0,false,time,r.route,r.office)
    if(right>r.finish-280)this.towns.terminal(g,r.finish+311,grade(r.finish)+135,true,time,r.route,r.office)
    cable(g,sim,r,left,w,time)
    for(const p of visible) {
      if(p.kind===K.STATION && p.key)flag(g,p,time,p.key<=r.checkpoint,p.key===r.checkpoint+1,r.route===7)
      if(p.kind===K.ELEVATOR)lift(g,p,time,r.rampX===p.x)
    }
    for(let i=0;i<items.length;i++){
      const p=items[i]
      if((p.kind!==K.RAIL && p.kind!==K.ROOF)||p.x+p.width<left-208 || p.x>right+75)continue
      this.towns.deck(g,p,i,time,right)
    }
    // When flying on the high route the camera may see the hanging rail
    // supports from underneath. Soft ground haze keeps them in the back.
    rect(g,left,top+h*.77,w,h*.24,gradient(g,0,top+h*.77,0,top+h,[[0,'#19314b00'],[1,'#142c44b4']]))
    for(let i=0;i<items.length;i++){
      const p=items[i]
      if(p.x<left-75||p.x>right+85)continue
      if(p.kind===K.RING||p.kind===K.HIGH||p.kind===K.WANDER||p.kind===K.THREAD) {
        const state=r.hook===i?2:r.hook<0 && r.next===i?1:0
        marker(g,p,sim.height(p),time,state,p.kind===K.HIGH||p.y-grade(p.x)<-330,r)
      } else if(p.kind===K.MARK && !(r.pickups & 1<<p.key))signal(g,p,time,r.express)
      else if(p.kind===K.CHIME && !(r.bells & 1<<p.key))signal(g,p,time,r.express)
    }
    if(r.express===3)for(let i=0;i<sim.course.spans;i++) {
      const x=(i+.5)*K.SPAN, y=grade(x)-K.SKY_HEIGHT
      if(x<left-55||x>right+55)continue
      const won=!!(r.path & 1<<i)
      const late=r.x>x&&!won
      g.save();g.setLineDash([7,9]);line(g,[x,y,x,y-380],won?cream:late?red:'#ffe57da8',3);g.restore()
      poly(g,[x-14,y,x,y-15,x+14,y,x,y+15],won?'#26877b':late?red:honey,ink,2)
      star(g,x,y-2,9,cream)
    }
    if(ghost && playing) {
      const x=ghost.x,y=ghost.y
      g.globalAlpha=.5
      g.setLineDash([3,6]);line(g,[x,y-68,x,y+3],cream,2);g.setLineDash([])
      envelope(g,x,y-38,.92)
      g.globalAlpha=1
    }
    this.courierLayer(r,g,buttons,resting,dt,time)
    if(r.status===2 && r.coast>.76 && r.coast<1.24 && !s.less) {
      const k=(r.coast-.76)/.48
      envelope(g,mix(r.x+18,r.finish+311,k),mix(r.y-48,grade(r.finish)+91,k)-149*k*(1-k),1.15-.42*k,.42-k*.66)
    }
    g.restore()
    this.valley.weather(g,w,h,left,top,time,s)
    if(this.flash>0 && !s.less) {
      g.globalAlpha=this.flash*1.94
      for(let i=0;i<19;i++){
        const x=mod(noise(i+10)*w-this.t*(1000+i*54),w),y=i*h/19
        if(Math.abs(y-(r.y-top))<57)continue
        line(g,[x,y,x+51+noise(i+18)*110,y-r.vy*.02],cream,1.5)
      }
      g.globalAlpha=1
    }
  }
  courierLayer(r,g,buttons,resting,dt,time) {
    const c=this.courier
    const s=this.settings
    if(!s.less && r.status===1 && dt>0 && r.recovery===0) {
      this.past.unshift([r.x,r.y-27])
      if(this.past.length>15)this.past.pop()
    }
    if(this.past.length>1 && !s.less && r.vx>450 && !r.recovery) {
      const a=this.past
      for(let i=1;i<a.length;i++) {
        const rate=1-i/a.length
        line(g,[...a[i-1],...a[i]],this.flash>0?'#fff4a884':'#fffdea51',rate*6)
      }
    }
    if(resting && !r.time && r.next>=0) {
      const p=this.sim.items[r.next]
      g.save()
      g.setLineDash([4,9])
      g.lineDashOffset=-time*13
      line(g,[c.x+12,c.y,p.x,this.sim.height(p)],navy+'ba',2.7)
      g.restore()
    }
    const magnify=1.17
    const hand=[r.x+(c.contact[0]-r.x)*magnify,r.y+(c.contact[1]-r.y)*magnify]
    if(r.hook>=0) {
      const rope=[...hand,r.pivotX,r.pivotY]
      const ideal=r.ideal===1
      line(g,rope,'#533322',ideal?8:6)
      line(g,rope,ideal?'#ffb000':'#ed870e',ideal?6:4.7)
      line(g,rope,ideal?'#fffcd9':'#fff992',ideal?3.8:2)
      const point=mod(r.ropeTime*(buttons&K.REEL?3:1.48),1)
      star(g,mix(hand[0],r.pivotX,point),mix(hand[1],r.pivotY,point),ideal?8:4,cream)
      if (ideal && !s.less)glow(g,c.x,c.y,58,'#ffcd3580')
    }
    if(r.ground>=0)oval(g,r.x,r.y,26,4.4,'#1021349e')
    if(!r.recovery) {
      g.save()
      g.translate(r.x,r.y)
      g.scale(magnify,magnify)
      g.translate(-r.x,-r.y)
      c.draw(g,r,time,s.dye)
      g.restore()
    }
    this.trails.render(g,r)
  }
}
