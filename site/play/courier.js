import { K } from './sim.js'
import { ink, cream, honey, mix, motion, path, circle, oval, line, box, poly, wing, clamp } from './paint.js'

const skin = '#ba6040', light = '#ee9e60', dark = '#301e29'
const coat = '#175172', rim = '#ffca62'
export const silks = [
  ['#e44920','#84221d','#ff8845'], ['#078986','#053d51','#79f5cc'],
  ['#da2a6b','#7b183d','#ff91ad'], ['#ffb109','#b24613','#fff0a1'],
  ['#6160d2','#39326a','#e0beff'], ['#ffedd5','#792821','#ffbb41']
]

// The pose is evaluated against feet in world space. The scarf is a chain
// of short constrained segments, driven by air resistance and body motion.
export class Courier {
  constructor() { this.reset() }
  reset() {
    this.scarf=[]
    this.stride=this.squash=this.boost=this.snag=this.swell=0
    this.lean=this.hang=this.skate=this.kick=this.bob=this.palm=0
    this.x=this.y=this.angle=0
    this.contact=[0,0]
  }
  event(mask,r) {
    if(mask&K.LAND)this.squash=clamp(.24+r.impact/600,.35,1)
    if(mask&K.CAST)this.snag=1
    if(mask&(K.PUMP|K.BOOST|K.LIFT))this.kick=1
    if(mask&K.DROP)this.boost=1
    if(mask&K.SWEET)this.swell=1
  }
  advance(r,t,dt,rail=false,motionSafe=false) {
    const held=r.hook>=0, walking=r.ground>=0 && !rail, resting=!r.status || r.ride || r.status===2&&r.vx<10
    const rise = clamp(-r.vy/540,-1,1)
    const go=(key,val,rate=14)=>{this[key]=mix(this[key],val,motion(rate,dt))}
    go('snag',0,10);go('squash',0,11);go('boost',0,7);go('swell',0,5);go('kick',0,8)
    go('hang',+held,20);go('skate',+rail,22)
    go('palm',resting ? 0 : walking ? 1 : 0,19)
    const lean = resting ? .05 : held ? -.30-r.radius*.50+this.snag*.16 :
      rail ? .39 : walking ? .28 : .17 - rise*.53 - this.boost*.38
    go('lean',lean)
    if (!resting && walking) this.stride += dt*r.vx/21.5
    const bounce = motionSafe ? 0 : Math.sin(t*3.7)*1.6
    this.bob = this.squash*10 - this.palm*3*Math.abs(Math.sin(this.stride)) +
      (resting ? bounce : 0) + this.skate*5

    // The cape collar and the high hand are both computed from this pose.
    const co=Math.cos(this.lean), s=Math.sin(this.lean)
    this.x=r.x+s*20
    this.y=r.y - 27+this.bob - co*20
    if (held) this.angle=Math.atan2(r.pivotY-this.y, r.pivotX-this.x)
    const reachX=20+Math.cos(this.angle)*12
    const reachY=-Math.sqrt(38*38-reachX*reachX)
    this.contact=[this.x+reachX,this.y+reachY]
    const x=this.x-6, y=this.y-5
    if (!this.scarf.length || Math.abs(x-this.scarf[0].x)>160) {
      this.scarf=Array.from({length:20},(_,i)=>({x:x-i*7,y:y+i*.7,vx:0,vy:0}))
    }
    const scarf=this.scarf
    const steps=Math.max(1, Math.ceil(dt*100))
    for(let j=0;j<steps;j++) {
      const d=dt/steps
      scarf[0].x=mix(scarf[0].x,x,1/(steps-j))
      scarf[0].y=mix(scarf[0].y,y,1/(steps-j))
      for(let i=1;i<scarf.length;i++) {
        const q=scarf[i], prev=scarf[i-1]
        const tension=i/scarf.length
        const pulse=motionSafe?0:Math.sin(t*7-i*.52)*.34 + Math.sin(t*4-i*.3)*.22
        const stride=resting?6.1:7.8
        const wind=resting?-102:-160-(r.windX||0)*.1
        q.vx=mix(q.vx,wind,motion(6,d))
        q.vy=mix(q.vy,(resting?39:12)+pulse*(120+tension*130)+(r.windY||0)*.09,motion(12,d))
        const dx=Math.min(-2,q.x+q.vx*d-prev.x)
        const dy=q.y+q.vy*d-prev.y
        const a=clamp(Math.atan2(dy,-dx),-1.31,1.31)
        q.x=prev.x-stride*Math.cos(a)
        q.y=prev.y+stride*Math.sin(a)
      }
    }
  }
  ribbon(g,palette) {
    const a=[], b=[], shade=[]
    const scarf=this.scarf
    for(let i=0;i<scarf.length;i++){
      const q=scarf[i], next=scarf[Math.min(scarf.length-1,i+1)], prev=scarf[Math.max(0,i-1)]
      const dx=next.x-prev.x,dy=next.y-prev.y
      const width=(6.8-4.6*i/scarf.length)/(Math.hypot(dx,dy)||1)
      a.push(q.x-dy*width,q.y+dx*width)
      b.unshift(q.x+dy*width,q.y-dx*width)
      shade.push(q.x-dy*width*.6,q.y+dx*width*.6)
    }
    if(!scarf.length)return
    poly(g,[...a,...b],palette[0],palette[1],1.6)
    if(palette===silks[5]) {
      // Diagonal airmail bars deform with the upper and lower scarf edges.
      for(let i=0;i+6<a.length;i+=8){
        const j=b.length-i-4
        poly(g,[a[i],a[i+1],a[i+4],a[i+5],b[j-4],b[j-3],b[j],b[j+1]],i%16?'#164676':'#dc3622')
      }
    }
    line(g,shade,palette[2],1.6)
    const end=scarf.at(-1),u=scarf.at(-2)
    for(let i=-1;i<=1;i++)
      line(g,[end.x,end.y+i*2,end.x+(end.x-u.x)*1.55+i*3,end.y+(end.y-u.y)*.9+i*4],palette[0],1.25)
  }
  draw(g,r,t,dye=0) {
    const colors=silks[dye]||silks[0]
    const running=this.palm
    const stride=Math.sin(this.stride)
    const hang=this.hang, slide=this.skate
    const air = r.ground<0 && !r.ride && r.status ? 1 : 0
    const tailwind=clamp(r.vx/680,0,1)
    const seat=hang*.92+slide*.48+this.kick*.35+this.boost*.18
    const curl=Math.sin(t*10)*3
    this.ribbon(g,colors)
    g.save()
    g.translate(r.x,r.y-27+this.bob)
    const back=.04 - running*stride*.88 - air*.61 + hang*.94 + this.boost*.55 - slide*.70
    const front=.20 + running*stride*.88 + air*.21 + seat*.86 + this.boost*.26 + slide*.39
    // Far arm and legs articulate about the shoulder, hip, knee and ankle.
    g.save()
    g.translate(this.x-r.x,this.y-r.y+27-this.bob)
    const wrist = (r.hook>=0 ? this.angle : -.18+stride*running+slide*.98 + Math.sin(t*3)*.06)
    const free = r.hook>=0 ? 1 : air || slide ? .8 : .3
    const hand=[Math.cos(wrist)*33*free, Math.sin(wrist)*33*free+20*(1-free)]
    if(r.hook>=0){hand[0]=this.contact[0]-this.x;hand[1]=this.contact[1]-this.y}
    sleeve(g,hand[0],hand[1],r.hook>=0?-10:3,true)
    if(r.hook>=0) {
      circle(g,hand[0],hand[1],5.4,honey,ink,1.8)
      circle(g,hand[0],hand[1],2.2,'#633824')
    }
    g.restore()
    leg(g,-4,back, .18 + .78*air + Math.max(0,Math.cos(this.stride))*running*.85 + slide*.31, true,this.bob)
    g.save()
    g.rotate(this.lean)
    g.translate(0,-3)
    g.save()
    g.rotate(.4*tailwind+.12*Math.sin(12*t))
    path(g,'M-7 -18 Q-19 -7 -31 13 Q-22 12 -18 17 Q-7 17 5 1 Z','#112e4c',ink,2)
    path(g,'M-30 12 Q-19 6 -6 7 L-14 11 Z','#30607b')
    path(g,'M-29 13 Q-22 12 -18 16',null,rim,1.6)
    g.restore()
    g.restore()
    leg(g,4,front,.31+seat*.25+Math.max(0,-Math.cos(this.stride))*running*.82+slide*.3,false,this.bob)
    g.save()
    g.rotate(this.lean)
    // Postal tunic, piping, waist belt and cape.
    path(g,'M-7 -23 Q1 -28 9 -20 C12 -14 10 -6 15 5 Q-4 12 -17 5 L-9 -9 Z',coat,ink,2.2)
    path(g,'M-6 -18 Q-5 -7 -9 6 L-16 4 Z M6 -16 L11 3 L8 5 Z','#082c49')
    path(g,'M-16 4 Q-4 10 14 4 M4 -19 L6 6',null,rim,1.2)
    circle(g,7.6,-12,1.2,honey);circle(g,8,-6,1,honey)
    path(g,'M-12 -7 Q0 -3 12 -8 L13 -3 Q2 1 -14 -3 Z','#703629',ink,1)
    box(g,4,-6,5,4,.5,ink,honey,1.2)
    line(g,[8,-23,-10,-4],'#341e20',5.8)
    line(g,[8,-23,-10,-4],'#c46d37',3.4)
    line(g,[9,-22,-4,-8],'#f7b364',.9)
    // Head and cap counter-rotate to follow the route, not the torso.
    g.save()
    g.translate(1,-29)
    g.rotate(-this.lean*.54-(hang*.18))
    g.save();g.translate(-9,-2)
    g.rotate(tailwind*.28+curl*.027)
    path(g,'M0 -6 Q-8 -9 -13 -3 C-19 2 -20 -5 -25 -3 Q-23 4 -18 4 Q-14 11 -10 6 Q-5 12 -1 4 Z',dark,ink,1.3)
    path(g,'M-4 -4 Q-15 0 -18 1 M-5 0 Q-8 5 -12 4',null,'#744033',1.4)
    g.restore()
    oval(g,-1,-2,12.6,12.6,dark,ink,1.8)
    path(g,'M-5 -2 Q0 -12 10 -9 L12 -4 L15 0 L12 1 Q12 11 3 10 L-3 5 Z',skin,dark,1.6)
    path(g,'M0 -3 L9 -7 L11 -2 L14 0 L10 1 Q9 8 3 8 Q-1 6 0 -3',light)
    circle(g,7.7,-1,1.45,ink)
    path(g,'M4 -4 Q7 -6 10 -4 M6 4 Q9 6 11 3',null,dark,1.3)
    circle(g,-2,1,3.2,skin,dark,1)
    path(g,'M-12 3 Q-20 -13 -5 -17 Q8 -22 13 -9 Q7 -7 -2 -4 L-6 5 Z','#ee961b',ink,2)
    path(g,'M-12 -5 Q-10 -15 -2 -15 Q6 -16 8 -12 L-3 -9 Z',honey)
    path(g,'M-15 -6 L-3 -11 L11 -13 L12 -9 L-3 -7 L-14 -2 Z','#7e4122')
    oval(g,10,-11,5.1,4.8,navyLens,ink,2)
    oval(g,2,-10,6.1,5.2,navyLens,honey,2,-.2)
    line(g,[-1,-11,2,-13,4,-12],cream,1.4)
    line(g,[9,-13,11,-13],cream,1.2)
    path(g,'M7 -9 Q14 -11 17 -8 Q16 -6 7 -7 Z',honey,dark,1.2)
    wing(g,-6,-3,.39,-1,'#ffdb73')
    g.restore()
    path(g,'M-12 -23 Q-6 -18 11 -23 L13 -16 Q5 -11 -13 -15 Z',colors[0],colors[1],1.7)
    path(g,'M-11 -21 Q-4 -17 6 -20',null,colors[2],1.7)
    sleeve(g,-25*air-stride*running*15-7-slide*14, -9-hang*7+10*(1-air) - slide*11, 4, false)
    g.save()
    g.translate(-11,0)
    g.rotate(.24+Math.sin(t*8)*.08+this.squash*.32)
    box(g,-10,-6,19,16,3,'#783523',ink,1.9)
    path(g,'M-9 -7 L0 -11 L5 -6 L9 -9 L8 -3 L-9 -4 Z',cream,'#6d3a28',.8)
    path(g,'M-11 -6 L9 -6 L8 1 Q1 5 -10 2 Z','#bc5b22','#66301d',1)
    box(g,-3,-2,5,5,.6,'#7c3923',honey,1.6)
    line(g,[-9,7,6,7],'#d9873e',1)
    g.restore()
    g.restore()
    g.restore()
  }
}
const navyLens='#123552'
function sleeve(g,x,y,bend,far) {
  const start=far ? 0 : -7,sy=far ? 0 : -17
  const elbow=[(start+x)/2-bend,(sy+y)/2+3.5]
  const all=[start,sy,...elbow,x,y]
  line(g,all,ink,10.4)
  line(g,all,far ? '#173b54' : '#286586',7.4)
  line(g,[...elbow,x,y],far ? '#15476a' : coat,6.6)
  line(g,[mix(elbow[0],x,.73),mix(elbow[1],y,.73),x,y],cream,6.7)
  circle(g,x,y,3.9,'#a04625',dark,1.3)
}
function leg(g,hip,angle,bend,far,bob) {
  g.save();g.translate(hip,-2);g.rotate(-angle)
  const pants=far ? '#795444' : '#c38d53'
  path(g,'M-6 -4 L7 -4 L7 10 Q6 18 -4 16 L-7 11 Z',pants,ink,1.7)
  if(!far)path(g,'M6 -2 L4 10 L1 13 L4 0 Z','#e7bd7c')
  g.translate(0,12);g.rotate(bend)
  const n=Math.min(8,4+Math.max(0,bob)*.5)
  g.translate(0,2-n)
  box(g,-4.6,-2,9,13,2,pants,ink,1.6)
  line(g,[-4,7,4,7],cream,3)
  path(g,'M-5 8 L5 8 L6 12 Q14 12 13 18 L-5 18 Z',far ? '#502b26' : '#823727',ink,1.75)
  line(g,[-4,17,12,17],dark,2.4)
  line(g,[3,9,5,11,3,12,6,13],'#e5a150',1.1)
  g.restore()
}
