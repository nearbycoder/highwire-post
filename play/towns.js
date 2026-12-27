import { ink, navy, honey, cream, red, line, circle, rect, box, poly, path, oval, glow, gradient, mod, noise, surface, envelope, wing } from './paint.js'
import { resident } from './valley.js'
import { K } from './sim.js'
import { routes } from './post.js'

const darkWood='#4e2929', mahogany='#8b4630', amber='#dfa258'
const stone=['#d2b187','#e2c69c','#d3af7d','#be9c70']
const glass=['#fbb348','#fff4ba','#ef7128','#302d35']
const slate=['#204259','#1d3449','#315268','#2c465a','#172d43']

function flowers(g,x,y,w,seed){
  box(g,x,y,w,9,2,mahogany,darkWood)
  line(g,[x,y+1,x+w,y+1],amber,1.7)
  for(let i=0;i<w;i+=3){
    const r=noise(seed+i)
    oval(g,x+i,y-2-r*3,3,7,r>.5?'#20514b':'#427759',null,1,r*1.3)
    circle(g,x+i+1,y-r*12-1,1.9+r*1.1,i%4===0?'#ffbd38':i%3?'#dd361b':'#fb5134')
    circle(g,x+i+1,y-r*12-2,.91,cream)
  }
}

// Roof faces are baked once per distinct building. The silhouette and
// lip above it are the collision surface, with windows below street level.
function chalet(w,seed,frost,night) {
  const h=690
  return surface(w+28,h+18,g=>{
    g.translate(14,10)
    rect(g,3,51,w-6,h,night?'#60443d':'#c88249')
    const cols=Math.max(2,Math.round(w/99))
    const size=(w-14)/cols
    const plaster=stone[seed%4]
    for(let i=0;i<cols;i++){
      const x=7+i*size
      rect(g,x,68,size,h,plaster)
      for(let q=0;q<4;q++){
        const y=97+q*132, center=x+size/2
        const n=seed+i*71+q*59
        const lit=night||noise(n+6)>.48
        rect(g,x,y-29,5,132,darkWood)
        rect(g,x+4,y-29,2,132,mahogany)
        line(g,[x+6,y+84,x+size-1,y+16],mahogany,5.5)
        rect(g,x+7,y-20,size-8,6,mahogany)
        box(g,center-24,y-6,48,69,3,mahogany,darkWood,2)
        box(g,center-19,y-1,38,53,1,lit?glass[n%3]:'#295569',darkWood,2)
        rect(g,center-2,y-2,4,55,darkWood)
        rect(g,center-20,y+17,40,3,darkWood)
        if(lit) {
          rect(g,center-17,y+1,14,13,'#ffe19b')
          rect(g,center+4,y+20,13,30,'#ffdb74')
          glow(g,center,y+25,50,'#ffae4255')
        } else line(g,[center-17,y+11,center-9,y+2],'#779ea8',2)
        if(size>74){
          for(let side of [-1,1]){
            const at=center+side*31-6
            box(g,at,y,12,53,1,(seed%2)?'#6c3431':'#2c6261',darkWood,1.3)
            for(let j=7;j<52;j+=7)rect(g,at,y+j,11,1.8,'#29253288')
          }
        }
        rect(g,center-28,y+53,56,7,darkWood)
        rect(g,x,y+92,size,9,darkWood)
        rect(g,x,y+92,size,2,amber)
        if(noise(n+3)>.38)flowers(g,center-28,y+54,56,n)
        if(noise(n+92)>.62){
          for(let j=5;j<size;j+=9) {
            line(g,[x+j,y+53,x+j,y+93],darkWood,3.2)
            oval(g,x+j,y+72,3.5,6,mahogany)
          }
          rect(g,x,y+50,size,6,darkWood)
          rect(g,x,y+50,size,2,amber)
        }
      }
    }
    // Hand-set slates, a deep cornice and triangular timber brackets.
    poly(g,[-12,0,w+12,0,w,68,0,68],ink)
    for(let j=3;j>=0;j--)
      for(let x=-4+(j%2)*12;x<w-8;x+=24) {
        const y=j*13+1
        poly(g,[x,y,x+23,y,x+20,y+15,x+9,y+18,x-1,y+14],slate[Math.floor(noise(x+j+seed)*slate.length)],'#142c3d',1.4)
        line(g,[x,y+14,x+10,y+17,x+19,y+15],'#45617a',1.25)
      }
    rect(g,-2,59,w+4,10,darkWood)
    rect(g,-2,62,w+4,2,'#cc844d')
    for(let i=0;i<w-23;i+=33){
      poly(g,[i+4,67,i+21,67,i+6,84],darkWood)
      line(g,[i+5,68,i+12,68,i+6,75],mahogany,1.5)
    }
    rect(g,0,77,w,h,gradient(g,0,70,0,500,[[0,'#0928390a'],[.48,'#12304a77'],[1,'#112c42ed']]))
    if(night)rect(g,-4,12,w+8,h,'#1b254752')
    box(g,-12,-2,w+24,11,3,mahogany,ink,2.6)
    rect(g,-11,-2,w+22,4,honey)
    rect(g,-10,-2,w+20,1.7,cream)
    if(frost){
      box(g,-11,-5,w+22,7,2,'#daf4ef')
      for(let x=9;x<w;x+=29){
        poly(g,[x,-1,x+9,-1,x+5,3+noise(x+seed)*16],'#eaf8f1')
      }
    }
  })
}

function trestle(w) {
  return surface(w+30,880,g=>{
    g.translate(15,13)
    const n=Math.max(1,Math.round((w-70)/263)), spacing=(w-70)/n
    for(let i=0;i<=n;i++){
      const x=35+i*spacing
      line(g,[x,7,x,880],'#153246',18)
      line(g,[x-6,8,x-6,880],'#825340',3)
      line(g,[x+4,8,x+4,880],'#476174',3)
      for(let j=0;j<7;j++){
        const y=25+j*139
        box(g,x-14,y,28,11,1,navy,ink,2)
        rect(g,x-12,y,25,2,'#b78051')
        circle(g,x-6,y+6,2,'#dfb277')
      }
      if(i<n){
        line(g,[x,40,x+spacing/2,149,x+spacing,40],navy,8)
        line(g,[x+1,37,x+spacing/2,145,x+spacing-1,37],'#805146',2.6)
        for(let j=0;j<3;j++){
          const y=162+j*220
          line(g,[x,y,x+spacing,y+220,x+spacing,y,x,y+220],navy,5)
          line(g,[x,y,x+spacing,y],ink,9)
          circle(g,x+spacing/2,y+110,6,'#8d6044',ink,2)
        }
      }
    }
    rect(g,-6,1,w+12,19,ink)
    for(let x=0;x<w-24;x+=26){
      line(g,[x,15,x+12,6,x+24,15],'#ad6536',3)
    }
    box(g,-8,15,w+16,6,2,'#4c3940',ink,2)
    box(g,-10,-4,w+20,10,3,'#b86727',ink,2)
    rect(g,-9,-4,w+18,4,'#ffbe34')
    rect(g,-7,-4,w+14,1.6,'#fffdd6')
    for(let i of [0,w]){
      circle(g,i,8,9,'#d59031',ink,2)
      circle(g,i,8,4,ink,cream,1)
    }
    for(let x=16;x<w-15;x+=87)rect(g,x,5,4,9,'#fad464')
  })
}

export function pennant(g,x,y,len,t,c=red,dir=1) {
  g.save()
  g.translate(x,y);g.scale(dir,1)
  const tip=Math.sin(t*6+x)*4
  const wave=Math.cos(t*5+y)*3
  poly(g,[0,0,len*.42,wave,len,tip+1,len*.72,tip+7,len,tip+14,len*.4,wave+14,0,14],c,ink,1.1)
  line(g,[4,2,len*.42,wave+2,len*.78,tip+3],'#fff1bb',1.4)
  g.restore()
}

export class Towns {
  constructor(plates) {
    this.art=plates
    this.cache=new Map()
  }
  set(valley) {
    this.lights=valley.blue
    this.frost=valley.frost
    this.sea=valley.sea
    this.cache.clear()
    const village=this.art.stations
    if(village.naturalWidth) {
      this.street=surface(1320,528,(g,w,h)=>{
        g.drawImage(village,0,0,w,h)
        if(valley.blue||valley.gold){
          g.globalCompositeOperation='source-atop'
          rect(g,0,0,w,h,gradient(g,0,0,0,h,[
            [0,valley.blue?'#172f6687':'#ff5a2825'],
            [.74,valley.blue?'#5c4d6c21':'#ffa41d11'],[1,'#1742679d']]))
        }
      })
    }
  }
  deck(g,p,i,t,right) {
    const rail=p.kind===K.RAIL
    const w=Math.hypot(p.width,p.rise)
    const key=rail?'rail'+Math.round(w):'roof'+Math.round(w)+'-'+(i%4)
    if(!this.cache.has(key))this.cache.set(key,rail?trestle(w):chalet(w,i%4,this.frost,this.lights))
    const panel=this.cache.get(key)
    g.save()
    g.translate(p.x,p.y)
    g.rotate(Math.atan2(p.rise,p.width))
    if(rail) {
      g.drawImage(panel,-15,-13)
      if(this.lights){
        const n=Math.round(w/295)
        for(let j=0;j<=n;j++){
          const at=35+j*(w-70)/n
          lamp(g,at,39,t)
        }
      }
    } else {
      if(i>0 && p.width<780) {
        const spot=42+noise(i+16)*(w*.36)
        // A small stack with streaming smoke behind the roofline.
        box(g,spot,-46,28,50,2,'#b16b44',navy,2)
        for(let j=6;j<46;j+=11)line(g,[spot,-j,spot+27,-j],'#784338',1.7)
        box(g,spot-4,-52,36,8,1,ink,navy)
        rect(g,spot-3,-52,35,2,amber)
        for(let j=0;j<8;j++){
          const phase=mod(j*.125+t*.34,1)
          g.globalAlpha=.46*(1-phase)
          oval(g,spot+13-63*phase*phase,-52-phase*91,phase*17+3,phase*14+3,'#fff3df')
        }
        g.globalAlpha=1
        resident(g,spot+52,-3,1.12,t,i%10)
        if(i%3===0)resident(g,spot+87,-2,1.08,t,i%7+1)
      }
      g.drawImage(panel,-14,-10)
    }
    g.restore()
  }
  terminal(g,x,y,end,t,route,level=0) {
    g.save()
    g.translate(x,y)
    if(end)g.scale(-1,1)
    const name=routes[route][end?'to':'from']
    if(this.street) {
      const district=['Starling','Bellwether','Pinyon','Millturn','Blueglass','Lamplight','Gull Point','Highwater'].indexOf(name)
      const w=[1190,1280,930,1410,1040,923,1390,1630][district]
      g.save()
      g.translate(60,0)
      if([1,3,5,6].includes(district)){
        g.scale(-1,1)
        g.drawImage(this.street,0,-w*.282,w,w*.4)
      } else {
        g.drawImage(this.street,-w,-w*.282,w,w*.4)
      }
      g.restore()
      if(this.lights) {
        for(let i=0;i<8;i++)glow(g,-i*61-26,-61,47,'#ffb24b55')
      }
    }
    for(let i=0;i<9;i++){
      const p=-111-i*54
      resident(g,p,-3,1.35+noise(i+route)*.49,t,i+route,end||i%2===0)
    }
    // A brass pillar box and a little run of platform railing.
    for(let i=-450;i<-100;i+=22){
      line(g,[i,1,i,-28],ink,4)
      circle(g,i,-29,2.9,honey,ink,1)
    }
    line(g,[-460,-27,-102,-27],navy,5)
    line(g,[-460,-29,-102,-29],amber,1.4)
    g.save()
    g.translate(-245,-115)
    if(end)g.scale(-1,1)
    for(const post of [-68,68]) {
      box(g,post-4,-32,8,148,1,darkWood,ink,2)
      circle(g,post,-35,7,honey,ink,2)
    }
    box(g,-88,-26,176,46,5,navy,ink,3)
    box(g,-84,-22,168,38,3,null,'#e6b756',2)
    for(const pin of [-76,76])circle(g,pin,-3,2.6,honey,ink)
    g.fillStyle=cream
    g.textAlign='center'
    g.font='700 22px Barlow, sans-serif'
    g.fillText(name.toUpperCase(),0,5,135)
    g.restore()
    if(end) {
      box(g,-26,-55,47,55,5,red,ink,3)
      oval(g,-2,-55,25,8,'#e67b3d',ink,3)
      box(g,-20,-46,35,7,2,ink,honey)
      circle(g,-3,-21,10,navy,honey)
      envelope(g,-3,-21,.55)
    }
    line(g,[70,0,70,-170],ink,7)
    line(g,[69,0,69,-170],amber,2.3)
    circle(g,70,-173,7,honey,ink,2)
    pennant(g,70,-159,84,t,end?red:'#12617a')
    if(level>1)pennant(g,70,-133,65,t+1.7,'#dfa632')
    if(level>2)lamp(g,70,-78,t)
    if(level>3) {
      wing(g,70,-173,1.28); wing(g,70,-173,1.28,-1)
      circle(g,70,-173,12,red,ink,2)
      envelope(g,70,-173,.63)
    }
    g.restore()
  }
}

export function lamp(g,x,y,t) {
  glow(g,x,y,45,'#ffb03680')
  box(g,x-6,y-9,12,18,3,'#ffc648',ink,2)
  oval(g,x,y,3.5,7,'#fff6bf')
  poly(g,[x-9,y-7,x,y-16,x+9,y-7],navy,ink)
  circle(g,x,y+10,3,honey,ink)
  glow(g,x,y,17+2*Math.sin(t*5+x),'#ffc64f77')
}
