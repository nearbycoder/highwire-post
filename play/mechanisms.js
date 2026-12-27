import {K} from './sim.js'
import { honey, ink, navy, cream, teal, red, gradient, box, circle, envelope, oval, glow, line, mix, mod, noise, path, poly, rect, star, tau, wing, grade } from './paint.js'
import { resident } from './valley.js'
import { lamp, pennant } from './towns.js'

export const localInk=['#c64227','#be6428','#b43d63','#376e66','#4753a2','#75407d','#267381','#b34b23']

export function carriage(g,x,y,t,id,level,angle=0,scale=1,medals=0) {
  g.save()
  g.translate(x,y);g.scale(scale,scale);g.rotate(angle)
  // Running pulley and suspension.
  for(const s of [-1,1]){
    line(g,[s*9,1,0,15],ink,4.5)
    circle(g,s*9,-4,6.2,'#db8d30',ink,2)
    circle(g,s*9,-4,2.75,navy,cream,1)
  }
  rect(g,-14,2,28,4,navy)
  g.rotate(-angle+Math.sin(t*2.8+id)*.035)
  box(g,-4,8,8,13,2,'#bf742d',ink,2)
  if(level>=1) {
    line(g,[-25,47,-69,36],navy,3.5)
    line(g,[-62,36,-62,-5],ink,3)
    circle(g,-62,-5,5,honey,ink,2)
    resident(g,-62,54,1.16,t,(id+6)%8)
    box(g,-81,48,39,16,2,localInk[id],ink,2)
    line(g,[-80,51,-44,51],honey,2)
  }
  box(g,-29,23,58,47,7,localInk[id],ink,2.8)
  box(g,-27,22,54,27,2,'#ab6529',ink,2)
  for(let i=-1;i<=1;i++)box(g,i*17-7,26,14,18,1,'#ffe5a3',ink,1.8)
  line(g,[-27,49,27,49],honey,3)
  line(g,[-27,66,27,66],honey,2)
  box(g,-33,17,66,8,2,honey,ink,2.3)
  rect(g,-29,17,58,2.4,cream)
  wing(g,7,55,.52);wing(g,-7,55,.52,-1)
  envelope(g,0,57,.7)
  if(level>=2) {
    wing(g,-27,22,.74,-1)
    circle(g,-23,18,5,'#1f8e8d',cream,2)
  }
  if(level>=3)lamp(g,31,45,t)
  if(level>=4) {
    poly(g,[-12,13,-12,2,-4,9,0,-2,5,9,13,2,11,13],honey,ink,1.7)
    line(g,[-25,69,-21,77,21,77,25,69],ink,3)
    if(medals===7)star(g,0,36,8,red)
  }
  g.restore()
}

function wheel(g,x,y,r,a,hot=false) {
  g.save()
  g.translate(x,y);g.rotate(a)
  const color=hot?'#fff9b5':'#e39a40'
  circle(g,0,0,r,ink,'#63371e',1)
  for(let j=0;j<6;j++){
    g.rotate(tau/6)
    box(g,-2.7,-r-2.5,5.4,6,1,color,ink,1)
    line(g,[0,0,0,-r+1],color,1.9)
  }
  circle(g,0,0,r-1,null,honey,2.4)
  circle(g,0,0,r*.42,hot?'#f25e2e':'#226374',ink,1.7)
  circle(g,0,0,r*.16,cream)
  g.restore()
}

export function marker(g,p,y,t,state,high,extra) {
  g.save()
  g.translate(p.x,y)
  const active=state===2, target=state===1, powered=p.value>0
  const atSea=p.kind===K.THREAD
  const bright=active||target||powered
  const trim=high?'#51d9c3':honey
  if(!atSea) {
    const top=-930
    line(g,[-.9,top,-.9,-24],'#254055a6',2.9)
    line(g,[-1.6,top,-1.6,-24],'#ffedd898',.95)
    for(let i=0;i<3;i++)line(g,[-3,-38-i*5,3,-36-i*5],ink,1.9)
    if(p.kind===K.WANDER){
      box(g,-7,-72,14,26,2,navy,ink,2)
      line(g,[0,-66,0,-52],honey,3)
      circle(g,0,-65,2.7,cream)
    }
    if(!high) pennant(g,0,-63,37,t+p.x,red,-1)
  }
  if(active || target){
    glow(g,0,2,59,active?'#ffdc619b':'#fffdc984')
    circle(g,0,0,32+Math.sin(t*6)*1.4,null,'#ffffd8',2)
    if(target) {
      g.save()
      g.setLineDash([6,6])
      g.lineDashOffset=-t*10
      circle(g,0,0,36+Math.sin(t*6)*1.4,null,'#15435b',1.8)
      g.restore()
    }
  }
  if(high||powered) {
    wing(g,14,-8,powered?.92:.69,1,trim)
    wing(g,-14,-8,powered?.92:.69,-1,trim)
  }
  box(g,-7,-31,14,14,3,'#b96c24',ink,2.6)
  circle(g,0,-25,4.3,cream,ink,2)
  // Open, brass-edged ring, dark inner race and a polished gate.
  circle(g,0,0,18.5,active?'#184858':'#142f44',ink,4.5)
  circle(g,0,0,17.3,null,'#af5b17',5.6)
  circle(g,0,-.5,16.5,null,trim,4)
  g.beginPath();g.arc(0,0,17.4,3.4,5.95)
  g.strokeStyle=cream;g.lineWidth=1.85;g.stroke()
  if(powered||atSea) {
    if(atSea&&!powered)circle(g,0,0,11,localInk[p.key],cream,1)
    wheel(g,0,0,10,t*(active?6:2),active||powered)
  } else if(high){
    line(g,[-6,3,0,-4,6,3],cream,3.4)
  } else if(bright){
    star(g,0,0,8,cream)
  } else circle(g,0,0,4,'#ffdd80')
  if(extra && active) {
    // Sweeping hand crosses the white portion on the upstroke.
    g.beginPath();g.arc(0,0,42,Math.PI/2-.60,Math.PI/2-.15)
    g.lineWidth=8.6;g.strokeStyle=ink;g.stroke()
    g.lineWidth=5.2;g.strokeStyle=extra.ideal?'#ffffe2':'#ffcb39';g.stroke()
    const k=extra.radius
    circle(g,k*42,Math.sqrt(Math.max(0,1-k*k))*42,4.2,cream,ink,2)
  }
  g.restore()
}

export function signal(g,p,t,kind) {
  const x=p.x,y=p.y+5*Math.sin(t*3+p.key)
  if(p.kind===K.MARK){
    g.save();g.translate(x,y);g.rotate(Math.sin(t*2+x)*.12-.1)
    glow(g,0,0,41,'#fff7aab0')
    box(g,-18,-22,36,44,2,cream,ink,2.2)
    for(let side of [-1,1]){
      for(let y=-16;y<21;y+=7) circle(g,side*18,y,2,ink)
      for(let x=-12;x<16;x+=8) circle(g,x,side*22,1.84,ink)
    }
    rect(g,-14,-18,28,36,red)
    line(g,[-11,-11,11,-11],cream,1.9)
    line(g,[-11,12,11,12],cream,1.9)
    envelope(g,0,0,.91,-.02)
    star(g,17,-22,4+Math.sin(6*t)*3,'#fffdeb')
    g.restore()
  } else {
    const night=kind===2
    g.save();g.translate(x,y)
    if(night) {
      glow(g,0,0,72,'#fee25384')
      g.setLineDash([4,8]);circle(g,0,0,44,null,'#ffe192',2);g.setLineDash([])
      g.scale(1.32,1.32)
    }
    g.rotate(.15*Math.cos(t*5))
    circle(g,0,-12,4,honey,ink,2)
    circle(g,0,10,4.7,'#bd5721',ink,2)
    path(g,'M-13 7 Q-10 4 -10 -2 A10 10 0 0 1 10 -2 Q10 4 13 7 L13 10 L-13 10Z',honey,ink,2.2)
    path(g,'M-7 4 L-6 -4 Q-4 -9 0 -8 L-1 3 Z','#fff3b5')
    line(g,[-11,6,11,6],'#963b1b',1.4)
    star(g,13,-12,3.5,cream)
    g.restore()
  }
}

export function wind(g,p,t,top,h,less) {
  const up=p.rise<-460
  const x=p.x,y0=p.y
  const sign=p.value>0?1:-1
  rect(g,x,top,p.width,h,gradient(g,x,top,x+p.width,top,[[0,'#fffbe300'],[.26,'#fffeef1c'],[.72,'#ffffd829'],[1,'#fffbe300']]))
  for(let j=0;j<(less?6:21);j++) {
    g.globalAlpha=.22+noise(j+103)*.44
    const a=mod(j*.751+sign*t*(less?0:.34),1)
    const b=mod(j*.431+t*(less?0:p.rise*.00052),1)
    const x1=x+18+a*(p.width-35),y=y0-304+b*561
    if(up){
      line(g,[x1,y+23,x1+sign*6,y-14,x1+sign*8,y-48],'#fffedb',2)
      if(j%3===0)line(g,[x1+sign*8-7,y-38,x1+sign*8,y-48,x1+sign*8+6,y-38],cream,2.4)
    } else {
      line(g,[x1-sign*29,y,x1+sign*10,y-4,x1+sign*31,y-2],'#fffedb',1.65)
      if(j%4===0)line(g,[x1+sign*20,y-10,x1+sign*31,y-2,x1+sign*20,y+3],cream,2.1)
    }
  }
  g.globalAlpha=1
  // Bicolour wind streamers are visible even without motion.
  g.save()
  g.translate(x+11,y0-65)
  g.rotate(up?-Math.PI/2:sign<0?Math.PI:0)
  for(let i=0;i<3;i++){
    const u=13*i
    line(g,[u,-9,u+8,0,u,9],navy,6)
    line(g,[u,-9,u+8,0,u,9],i===1?cream:honey,3)
  }
  g.restore()
}

export function lift(g,p,t,used) {
  g.save();g.translate(p.x,p.y)
  line(g,[-24,-135,-24,490],navy,4)
  line(g,[24,-135,24,490],navy,4)
  line(g,[-26,-135,26,-135],ink,7)
  for(let x of [-24,24]) wheel(g,x,-135,10,t*1.8)
  const y=used?-122:5*Math.sin(t*2)
  box(g,-38,y-3,76,15,4,'#195c6a',ink,2.5)
  line(g,[-34,y,34,y],honey,4)
  line(g,[-18,y,0,y+23,18,y],navy,3)
  for(let i=0;i<2;i++){
    const a=y-26-i*14+Math.sin(t*4)*4
    line(g,[-13,a+7,0,a-3,13,a+7],ink,9)
    line(g,[-13,a+7,0,a-3,13,a+7],i?honey:cream,4.7)
  }
  g.restore()
}

export function flag(g,p,t,passed,current,sea) {
  const x=p.x, y=p.y+122
  if(sea && !p.key)return
  line(g,[x,y+144,x,y-198],navy,5)
  line(g,[x-1,y+144,x-1,y-198],honey,1.7)
  box(g,x-8,y+59,16,115,2,'#8c5438',ink)
  circle(g,x,y-198,6.2,honey,ink,2)
  const shade=passed?'#1a8780':sea?localInk[p.value]:red
  pennant(g,x,y-181,64,t,shade)
  g.save();g.translate(x,y-146)
  circle(g,0,0,19,cream,navy,3)
  circle(g,0,0,15,shade,cream,1.4)
  g.fillStyle='#fff6d0';g.textAlign='center';g.font='bold 19px Barlow, sans-serif'
  g.fillText(passed?'✓':String(p.key+1),0,6)
  if(current)glow(g,0,0,30,'#ffcf4540')
  g.restore()
}

export function cable(g,sim,r,l,w,t) {
  const id=r.route,level=r.office, book=sim.book
  if(!(book.served & 1<<id) || id===7)return
  const from=Math.max(0,l-90),to=Math.min(r.finish,l+w+90)
  const wires=[]
  for(let x=from;x<to;x+=27)wires.push(x,sim.wire(id,x))
  wires.push(to,sim.wire(id,to))
  line(g,wires,'#183744c9',5.8)
  line(g,wires,level>=4?'#ffd829':'#ffc23f',2.9)
  if(level>=3) {
    for(let x=Math.ceil(from/234)*234;x<to;x+=234) {
      const y=sim.wire(id,x)
      line(g,[x,y,x,y+14],ink,1.8)
      lamp(g,x,y+22,t)
    }
  }
  const travel=r.time*sim.speed()
  let start=travel+1680*Math.ceil((from-travel)/1680)
  for(let x=start;x<to;x+=1680) {
    const y=sim.wire(id,x)
    carriage(g,x,y,t,id,level,Math.atan2(sim.wire(id,x+6)-y,6),1,book.seals[id])
  }
}

export function braid(g,points,t,player,less) {
  if(points.length<2)return
  const strands=[[],[],[]]
  for(let j=1;j<points.length;j++) {
    const a=points[j-1],b=points[j],len=b.x-a.x
    for(let i=0;i<32;i++) {
      const k=i/32
      const x=a.x+len*k, y=mix(a.y,b.y,k)+89*k*(1-k)
      for(let q=0;q<3;q++)
        strands[q].push(x,y+4*Math.sin(x*.048+q*2.094-t*(less?0:7)))
    }
  }
  line(g,strands[0],ink,9)
  for(let j=0;j<3;j++)line(g,strands[j],[red,cream,honey][j],3.2)
  for(let j=1;j<points.length;j++){
    const a=points[j-1], b=points[j]
    const f=less?.34:mod(t*.5+j*.21,1)
    const x=mix(a.x,b.x,f)
    const y=mix(a.y,b.y,f)+89*f*(1-f)
    star(g,x,y,7,cream)
    if(x>player.x+625&&x<player.x+1190)wheel(g,x,y,14,t*3)
  }
}
