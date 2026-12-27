import { Landmarks } from './landmarks.js'
import { cream, honey, ink, red, navy, line, circle, rect, box, poly, path, oval, glow, gradient, star, clamp, mod, noise, surface, grade } from './paint.js'

export const plateNames = ['alpenglow','vespers','saltwind','needles','stations','drift']
export function loadArt() {
  const plates={}
  for(const file of plateNames) {
    const img = new Image()
    img.src = new URL('../art/'+file+'.webp',import.meta.url)
    plates[file]=img
  }
  return plates
}

// Milky foreground banks and little mares' tails, built once per palette.
function cloud(color,under) {
  return surface(700,188,g=>{
    for(let layer=0;layer<2;layer++) {
      g.fillStyle = layer ? color : under
      g.beginPath()
      g.moveTo(0,138-layer*10)
      for(let k=0;k<=48;k++) {
        const x=k*14
        const amp=Math.sin(Math.PI*k/48)
        const h=(56+noise(k+70)*48 + Math.cos(k*.6)*26)*amp
        const y=143-h-layer*11
        g.quadraticCurveTo(x-12,y-25*amp,x+4,y+4)
      }
      g.quadraticCurveTo(636,165,188,159)
      g.closePath();g.fill()
    }
    for(let i=0;i<40;i++){
      const x=80+noise(i)*566
      oval(g,x,152+noise(i+20)*28,noise(i+59)*72,noise(i+177)*4,i%4?color:under)
    }
  })
}

function pine(g,x,y,h,tone,shine) {
  rect(g,x-1,y-h,2,h,tone)
  for(let i=0;i<5;i++){
    const w=h*(.082+.024*i), cy=y-h+i*h*.148
    poly(g,[x,cy,x-w*.77,cy+h*.22,x-w*.43,cy+h*.21,x-w,cy+h*.33,
      x-w*.26,cy+h*.29,x,cy+h*.315,x+w,cy+h*.29,x+w*.52,cy+h*.21,x+w*.75,cy+h*.22],tone)
    if(shine)poly(g,[x,cy,x-w*.74,cy+h*.21,x-w*.32,cy+h*.20,x-w*.98,cy+h*.32,x-w*.18,cy+h*.24],shine)
  }
}

function ridge(seed,dusk) {
  return surface(660,760,g=>{
    const root=dusk?'#233458':'#16415a', side=dusk?'#465582':'#2b6371',
      sun=dusk?'#8a7591':'#9fb195'
    const points=[]
    for(let k=0;k<=60;k++) {
      const x=k*11,b=Math.sin(Math.PI*k/60)
      const y=714-536*b-64*Math.sin(k*.35+seed)*b-noise(k+seed)*34
      points.push(x,y)
      if(b>.4) pine(g,x,y+7,19+noise(k*13+seed)*64,seed%2?root:side,sun)
    }
    poly(g,[...points,660,770,0,770],root)
    for(let i=2;i<58;i+=2) {
      const x=points[i*2],y=points[i*2+1]
      const len=noise(i*3+seed)*230+57
      poly(g,[x,y-1,x+11,points[i*2+3]-1,x+22,points[i*2+5],x-7,y+len*.56,x-6,y+len*.30,x-29,y+len],side)
      poly(g,[x,y-1,x+11,points[i*2+3]-1,x-20,y+len*.8,x-7,y+len*.2],i%6===0?sun:root)
    }
  })
}

function bird(g,x,y,s,t,luminous) {
  g.save()
  g.translate(x,y)
  g.scale(s,s)
  const y1=-3+Math.sin(t)*5
  g.beginPath();g.moveTo(-11,y1)
  g.quadraticCurveTo(-4,y1-1,0,1);g.quadraticCurveTo(4,y1-3,10,y1-2)
  g.quadraticCurveTo(5,y1+1,1,3);g.lineTo(-1,3)
  g.quadraticCurveTo(-5,y1+1,-11,y1)
  g.fillStyle=luminous?'#fbeec9':'#264659';g.fill()
  g.restore()
}

export function resident(g,x,y,s,t,who=0,wave=true) {
  const clothes=['#9c2d22','#b2672b','#22547a','#1f7675','#ecac2e','#5c506d']
  const coat=clothes[Math.abs(who)%clothes.length], skin=['#d17947','#f0bc86','#86462d'][Math.abs(who)%3]
  g.save()
  g.translate(x,y);g.scale(s,s)
  const a=Math.sin(t*6+who)
  if(who%7===6) {
    // The goat is the line's most loyal passenger.
    for (let k=-1;k<2;k+=2)line(g,[k*7,-9,k*8,0],ink,2.8)
    oval(g,0,-13,13,7,'#fff6de','#51322b',1.4)
    line(g,[-10,-12,-14,-18],cream,3)
    oval(g,10,-19,6.3,7,'#fce5b5',ink,1.5)
    line(g,[8,-23,4,-29,7,-31],ink,2)
    line(g,[12,-23,10,-30,12,-32],ink,2)
    circle(g,12,-20,1.4,ink)
    line(g,[11,-12,10,-9],red,3)
    circle(g,9,-8,2.6,honey,ink,1)
    g.restore();return
  }
  line(g,[-4,0,-4,-15,3,-15,4,0],ink,4.2)
  g.translate(0,-14+a*.32)
  const x1=wave?10+a*4:9,y1=wave?-21+a*2:1
  line(g,[0,-7,8,-11,x1,y1],ink,5)
  line(g,[0,-7,8,-11,x1,y1],coat,3.6)
  circle(g,x1,y1,2.4,skin)
  poly(g,[-6,-9,5,-9,8,6,-9,6],coat,ink,1.6)
  circle(g,0,-15,6.7,skin,ink,1.6)
  oval(g,-2,-18,7,4.3,darkHair)
  if(who%3!==1) {
    oval(g,0,-19,7.6,4,coat,ink,1.4)
    line(g,[-6,-17,9,-17],ink,2.3)
  } else line(g,[-8,-20,8,-20],honey,3.5)
  circle(g,3,-14,1.05,ink)
  line(g,[-6,-8,5,-7],who%4?cream:'#f4552d',2.7)
  line(g,[-6,-4,-8,2],ink,2.2)
  g.restore()
}
const darkHair='#412732'

export class Valley {
  constructor(plates) {
    this.art=plates
    this.cache = new Map()
  }
  set(id,job,finish) {
    this.id=id
    this.job=job
    this.finish=finish
    this.sea=id===7
    this.blue=job===2 || (job===0 && (id===4||id===5))
    this.gold=!this.blue && (this.sea||id===6||id===3)
    this.frost = id===4 || id===5 || job===2
    this.landmarks??=new Landmarks()
    this.landmarks.set(id,this.blue)
    const key=this.blue?'blue':this.gold?'warm':'sunny'
    if(!this.cache.has(key)) {
      const hues= this.blue?['#c2b4d4','#7e88b7']:this.gold?['#f4c394','#c6886d']:['#fff4d8','#bdc9c6']
      this.cache.set(key,{bank:cloud(...hues),mountain:ridge(id+1,this.blue)})
    }
    this.layers=this.cache.get(key)
  }
  backdrop(g,w,h,l,top,t,settings) {
    const a=this.art
    const cam=l+w*.32
    const altitude=top+h*.54-grade(cam)
    const img=this.blue?a.vespers:this.gold?a.saltwind:a.alpenglow
    const dist=cam*.042 + t*(settings.less?0:2.8)
    const bh=Math.max(h*1.12,w*.535), bw=bh*2.5
    const by=clamp((h-bh)*.5 - altitude*.082,h-bh,0)
    rect(g,0,0,w,h,this.blue?'#273d68':'#779dac')
    if(img.naturalWidth){
      // Keep one continuous painting from the platform to the box. A
      // repeated horizon would put two moons in the sky on wide screens.
      const opening=this.blue?.53:[.04,.16,.31,.13,.3,.2,.18,.018][this.id]
      const travel=settings.less?0:clamp(cam/this.finish,0,1)
      const position=opening+(.91-opening)*travel+.012*Math.sin(t*.128)
      g.drawImage(img,-(bw-w)*position,by,bw,bh)
    }
    if(this.id===1||this.id===2) rect(g,0,0,w,h,this.id===1?'#ca86301c':'#e88b9225')
    if(this.gold && !this.sea) {
      g.globalAlpha=.33
      g.drawImage(a.alpenglow,0,0,w,h)
      g.globalAlpha=1
    }
    if(this.blue && !settings.less)
      for(let i=0;i<22;i++){
        const x=mod(noise(i+801)*w-dist,w), y=noise(i+641)*h*.38
        star(g,x,y,Math.max(.1,Math.sin(t*1.45+i)*2.7),'#fff2b4')
      }
    const skyline=this.blue?'#465e86':this.gold?'#cb8f7d':'#6299a6'
    const mist=this.blue?'#adacca':this.gold?'#f3b984':'#fff0cb'
    const quality=!settings.eco
    const moving=settings.less?0:1
    // A far chain of silhouettes and a second, faster line of towns.
    for(let plane=0;plane<2;plane++){
      if(this.sea && plane===1)continue
      const step=plane ? 995 : 671
      const shift=(plane?.32:.143)*cam+this.id*116+375
      const start=Math.floor(shift/step)-1
      for(let i=start;i<=start+Math.ceil(w/step)+2;i++) {
        const n=31*i+105*plane+this.id*207
        const x=i*step-shift+noise(n)*step*.36
        const tw=(plane?364:238)*(noise(n+5)*.54+.78)
        if(x>w+tw||x<-tw)continue
        const y=h*(plane?.495:.451)+(noise(n+4)-.39)*h*.35 - altitude*(plane?.30:.16)
        if(!this.sea) {
          if(quality || !plane){
            g.globalAlpha=plane?.37:.28
            g.drawImage(this.layers.mountain,x-tw*.72,y+tw*.14,tw*1.7,tw*2.6+h*.27)
          }
          g.globalAlpha=plane?.70:.49
          if(a.needles.naturalWidth) {
            const index=mod(i+(plane?1:0)+this.id,4)
            const source=a.needles.width/4
            const th=Math.max(tw*2,h-y+20)
            g.drawImage(a.needles,index*source,0,source,a.needles.height,x-tw/2,y,tw,th)
            if(!settings.less && quality) {
              for(let j=0;j<8;j++){
                const k=mod(t*.26+j/8+i*.63,1)
                g.globalAlpha=(1-k)*.22
                oval(g,x-tw*.1-k*k*46,y+th*.145-k*65,3+k*15,3+k*8,mist)
              }
              if(this.blue)glow(g,x,y+th*.156,tw*.23,'#ffd4824e')
            }
          }
        }
        if(plane===0 && quality){
          g.globalAlpha=this.sea?.22:.43
          g.drawImage(this.layers.bank,x-tw*1.7,y+tw*.8,tw*2.2,tw*.5)
        }
        g.globalAlpha=1
      }
      if(!this.sea)rect(g,0,0,w,h,gradient(g,0,h*.26,0,h,[[0,skyline+'00'],[.48,skyline+'2c'],[1,skyline+'a6']]))
    }
    if(!this.sea) {
      const offset=cam*.46
      const at=h*.72 - altitude*.35
      g.globalAlpha=.76
      g.beginPath();g.moveTo(-12,at-52);g.quadraticCurveTo(w*.57,at+62,w+12,at-70)
      g.strokeStyle=this.blue?'#2a375e':'#355063';g.lineWidth=1.7;g.stroke()
      for(let i=0;i<3;i++){
        const x=mod((i+.4)*615-offset+t*38*moving,1845)
        if(x>w)continue
        const k=x/w,y=at-52+222*k-239*k*k
        line(g,[x,y,x,y+11],ink,2)
        box(g,x-11,y+10,22,16,3,i===1?honey:red,ink,1.4)
        rect(g,x-8,y+12,7,7,'#ffecaf');rect(g,x+1,y+12,7,7,'#ffe09b')
        line(g,[x-11,y+22,x+11,y+22],navy,1.5)
      }
      g.globalAlpha=1
    }
    this.landmarks.paint(g,w,h,cam,altitude,t,settings)
    // One deliberate layer of haze repays the contrast to interactive objects.
    rect(g,0,0,w,h,gradient(g,0,h*.12,0,h,[[0,mist+'00'],[.42,mist+(this.sea?'0a':'27')],[.85,skyline+'31'],[1,navy+'51']]))
    if(quality) {
      for(let j=0;j<3;j++){
        const d=cam*.29+t*8*moving
        const x=mod(j*831-d,2493)-462
        const y=h*.8+Math.sin(7*j)*70-altitude*.34
        g.globalAlpha=.27
        g.drawImage(this.layers.bank,x,y,805,198)
      }
      g.globalAlpha=.65
      const bx=mod(w*.7-cam*.21+58*t*moving,w+520)-183
      for(let i=0;i<6;i++){
        const size=.54+.37*noise(i*3+39)
        bird(g,bx-i*42,h*(.295+noise(i+688)*.11)+28*Math.sin(t*.65*moving+i/2),size,t*7*moving+i,this.blue||this.sea)
      }
      g.globalAlpha=1
    }
    if (this.sea) {
      const fraction=clamp(cam/31360,0,1)
      const size= w*(.185 + fraction*.18)
      const x=w*.78 + Math.sin(t*.08)*w*.039
      const y=h*.51 + Math.sin(t*.74)*9*moving - altitude*.12
      if(a.drift.naturalWidth) {
        g.globalAlpha=.59 + .36*fraction
        g.drawImage(a.drift,x-size/2,y-size*.395,size,size*.80)
        g.globalAlpha=1
      }
    }
  }
  weather(g,w,h,left,top,t,settings) {
    if (settings.less) return
    const b=this.frost?1:0
    const amount=settings.eco?22:b?96:48
    for(let i=0;i<amount;i++) {
      const z=noise(i+67)
      const x=mod(484*i+122*noise(i*4)-(left+t*(b?52:27))*(.44+z),w+38)-19
      const y=mod(noise(i+482)*h+t*(16+z*(b?55:22))+Math.cos(1.75*t+i)*11-top*.39,h+32)-16
      const alpha=.31+.36*z
      g.globalAlpha=alpha
      if(this.frost||this.sea) {
        if(b)circle(g,x,y,.65+1.48*z,'#fff6cd')
        else line(g,[x,y,x+10*z,y-5*z],'#ffecb1',1.3)
      } else {
        oval(g,x,y,1.2+z*2.2,1+z*.5,(this.id===2&&i%3)?'#ffb2a8':i%2?'#ffce63':'#fffbe8',null,1,Math.cos(i+t*3)*3)
      }
    }
    g.globalAlpha=1
  }
}
