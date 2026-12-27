import {gradient,mod,noise,rect,box,circle,oval,poly,path,line,glow,star,surface,tau} from './paint.js'

// Seven mid-distance pieces of working architecture. Stonework, tiles and
// tracery are drawn once. Wheels, bells, lenses and lamplight have pivots.
const dark='#263653',umber='#775445',shade='#795652',iron='#28596c',teal='#378789',
  brass='#dfa73e',bright='#ffe29b',stone='#f9d099',wood='#a45c3d',rose='#c65741',milk='#fff0c2'

function sill(g,x,y,w) {
  box(g,x,y,w,9,2,wood,shade,2)
  rect(g,x+1,y+1,w-2,2,bright)
  line(g,[x+1,y+11,x+w-1,y+11],dark,2)
}
function windowpane(g,x,y,w,h,night) {
  box(g,x-3,y-4,w+6,h+9,[w*.62,w*.62,2,2],umber,shade,2)
  box(g,x,y,w,h,[w*.5,w*.5,1,1],night?bright:iron,dark,1.5)
  line(g,[x+1,y+h*.48,x+w-1,y+h*.48],wood,2)
  line(g,[x+w*.5,y,x+w*.5,y+h],wood,2)
  rect(g,x-1,y+h-1,w+2,3,brass)
  if(night)glow(g,x+w/2,y+h/2,w*1.35,'#ff9d277c')
}
function wall(g,x,y,w,h,night,n=3) {
  rect(g,x,y,w,h,gradient(g,x,0,x+w,0,[[0,wood],[.16,stone],[.66,'#f1b577'],[1,'#a35d42']]))
  rect(g,x+w-12,y,12,h,'#75464399')
  for(let j=0;j<95;j++) {
    const a=x+noise(j*11.13)*w,b=y+noise(j*11.13+3)*h
    rect(g,a,b,5+noise(j*71)*9,3,j%3?'#8e483d40':'#fff6c357')
  }
  for(let level=0;level<h-20;level+=84){
    sill(g,x-5,y+level,w+10)
    for(let k=0;k<n;k++)
      windowpane(g,x+w*(k+.5)/n-8,y+level+23,16,30,night)
  }
}
function hat(g,x,y,w,h,c=rose){
  g.save();g.translate(x,y)
  poly(g,[-w/2,0,-w*.22,-h*.35,0,-h,w*.19,-h*.38,w/2,0],c,shade,2)
  poly(g,[-w/2,0,-w*.22,-h*.35,0,-h,-w*.085,-h*.31,-w*.2,0],'#ffbc5a9c')
  poly(g,[w*.18,0,w*.05,-h*.45,0,-h,w*.19,-h*.38,w/2,0],'#60384177')
  for(let j=0;j<12;j++){
    const k=(j+.4)/12
    const dx=w*.48*Math.pow(k,1.51)
    line(g,[-dx,(k-1)*h,0,(k-1)*h+4,dx,(k-1)*h],'#8e453a88',1.5)
  }
  line(g,[0,-h+1,0,-h-35],dark,3)
  circle(g,0,-h,5,brass,shade)
  poly(g,[1,-h-33,36,-h-28,22,-h-24,36,-h-15,1,-h-19],brass,wood)
  g.restore()
}

function foundation(g,night,kind) {
  for(let j=0;j<9;j++){
    const x=-185+j*40,y=50+noise(4+j*58)*105
    const c=[iron,teal,night?'#3c496b':'#597685','#2f535c'][j%4]
    poly(g,[x-49,y+79,x-10,y,x+18,y+55,x+61,y+66,x+35,950,x-43,950],c,iron,1)
    poly(g,[x-10,y,x+13,y+79,x-5,610,x-14,y+121,x-35,y+70],'#eac18e55')
    for(let q=0;q<4;q++) {
      const dx=x+q*10-18,yp=y+noise(3+j*22+q)*29
      line(g,[dx,yp+22,dx,yp-22],umber,2)
      for(let t=0;t<3;t++)poly(g,[dx-10,yp+t*12,dx,yp-23+t*8,dx+12,yp+t*12],iron)
    }
  }
  for(let wing=0;wing<2;wing++){
    const y=wing?31:12
    const x=wing?73:-169
    wall(g,x,y,96,190,night,3)
    poly(g,[x-11,y+4,x+34,y-52,x+77,y-52,x+109,y+4],kind%2?teal:rose,shade,3)
    line(g,[x-10,y+1,x+34,y-52,x+78,y-52],bright,3)
    box(g,x+62,y-63,13,35,1,shade,wood)
  }
}

function belfry(g,id,night) {
  wall(g,-65,-45,130,360,night)
  if(id===0) {
    circle(g,0,-72,57,brass,dark,5)
    circle(g,0,-72,49,milk,umber,2)
    for(let k=0;k<12;k++) {
      const theta=k*tau/12
      line(g,[Math.cos(theta)*38,-72+Math.sin(theta)*38,Math.cos(theta)*44,-72+Math.sin(theta)*44],shade,k%3?2:5)
    }
    line(g,[-26,-58,0,-72,1,-107],dark,4)
    circle(g,0,-72,5,brass,dark)
    poly(g,[-65,-84,-65,-168,-1,-224,64,-168,64,-84,39,-118,-42,-118],wood,shade,2)
    windowpane(g,-35,-173,23,36,night)
    windowpane(g,12,-173,23,36,night)
    sill(g,-71,-133,142)
    hat(g,0,-174,173,133)
  }else{
    box(g,-64,-197,128,160,1,stone,umber,3)
    box(g,-51,-178,102,133,[52,52,0,0],dark,wood,5)
    rect(g,-69,-60,138,19,wood)
    for(let j=0;j<12;j++)rect(g,-57+j*10,-60,3,18,bright)
    sill(g,-77,-44,154)
    sill(g,-75,-197,150)
    hat(g,0,-195,171,124,teal)
  }
}
function swingBell(g,t){
  g.save()
  g.translate(0,-160);g.rotate(Math.sin(t*2.2)*.29)
  line(g,[0,-8,0,65],wood,9)
  circle(g,0,68,9,brass,umber,3)
  path(g,'M-36 62 Q-19 55 -22 30 C-22 2 22 2 22 30 Q18 55 36 62Z',brass,shade,3)
  oval(g,0,62,36,6,'#986040',bright,2)
  path(g,'M-17 31 Q-13 16 1 16 M-24 51 H22 M-22 47H20',null,bright,3)
  g.restore()
}
function kiln(g,night){
  wall(g,-94,-103,188,341,night,5)
  poly(g,[-114,-103,-64,-166,50,-166,117,-103],rose,umber,3)
  poly(g,[-92,-98,0,-193,88,-98],stone,umber,4)
  line(g,[-107,-97,-1,-203,102,-97],wood,11)
  line(g,[-107,-98,-1,-203,102,-98],bright,3)
  windowpane(g,-14,-162,28,41,night)
  for(let i=0;i<3;i++){
    const x=-88+i*88
    line(g,[x,-99,x,192],wood,8)
  }
  for(let j=0;j<12;j++)line(g,[-183+j*33,101,-183+j*33,144],dark,4)
  line(g,[-185,101,187,101],wood,6)
  sill(g,-199,141,398)
  const spray=gradient(g,-101,80,-101,376,[[0,'#d3f0f3'],[1,'#1c83a005']])
  rect(g,-177,153,76,224,spray)
}
function wheel(g,t){
  g.save();g.translate(-26,33);g.rotate(t*.59)
  for(const [r,color,width] of [[99,dark,12],[97,wood,9],[87,brass,4],[53,'#703d33',7],[22,brass,7]]){
    circle(g,0,0,r,null,color,width)
  }
  for(let i=0;i<20;i++){
    g.rotate(tau/20)
    line(g,[0,19,0,95],umber,i%2?5:8)
    line(g,[2,19,2,95],brass,2)
    box(g,-10,-109,22,10,1,wood,dark)
    line(g,[-10,-108,9,-108],bright,2)
  }
  circle(g,0,0,16,dark,brass,6)
  circle(g,0,0,5,bright)
  g.restore()
  for(let i=0;i<17;i++){
    const p=mod(t*.83+i/17,1)
    const x=-106-noise(7+i*116)*69,y=151+p*218
    line(g,[x,y,x,y+6+p*23],'#eeffffb0',1.5)
    circle(g,-51-69*p,136-153*p*(1-p)+noise(151+i)*29,3.3-p*2,'#fffde79e')
  }
}
function flower(g,x,y,r,k){
  for(let i=0;i<6;i++){
    const a=i*tau/6
    circle(g,x+Math.cos(a)*r*.69,y+Math.sin(a)*r*.69,r*.56,k%2?'#fd9560':'#d54a3c')
  }
  circle(g,x,y,r*.51,bright)
}
function greenhouse(g,night){
  wall(g,-136,28,272,212,night,6)
  const glass=gradient(g,-128,-100,139,59,[[0,'#ffe9be'],[.42,'#96d3bf'],[1,'#398489']])
  path(g,'M-135 38V-19A135 135 0 0 1 135 -19V38Z',glass,iron,5)
  for(let i=0;i<3;i++){
    g.beginPath();g.ellipse(0,-19,35+i*32,134,0,Math.PI,tau);g.strokeStyle=iron;g.lineWidth=3;g.stroke()
    const x=35+i*32
    line(g,[-x,-19,-x,38],iron,3)
    line(g,[x,-19,x,38],iron,3)
  }
  for(let j=0;j<3;j++){
    const at=-19-45*j,dx=Math.sqrt(135*135-45*45*j*j)
    line(g,[-dx,at,dx,at],iron,4)
    line(g,[-dx,at-2,dx,at-2],bright,1)
  }
  box(g,-27,-186,54,37,1,glass,iron,4)
  hat(g,0,-186,79,64,teal)
  for(let j=0;j<6;j++){
    const x=-118+42*j
    line(g,[x,40,x+8,-9],iron,6)
    oval(g,x+7,21,27,13,'#437457',null,0,-.9)
  }
  sill(g,-148,31,296)
  for(let k=0;k<162;k++){
    const x=-137+noise(k*18)*277
    const y=25-Math.abs(x)*.29+24*Math.sin(8*x)+noise(k*41.8)*32
    if(k<94)oval(g,x,y,11,8,k%2?'#396556':'#7c9136',null,0,k)
    else flower(g,x,y,3+noise(111*k)*4,k)
  }
}

function planetarium(g,night){
  wall(g,-113,-25,226,248,night,5)
  path(g,'M-119 -25A119 113 0 0 1 119 -25Z',gradient(g,-107,-83,98,-70,[[0,teal],[.28,'#72c0aa'],[.6,iron],[1,dark]]),dark,4)
  for(let j=0;j<4;j++){
    g.beginPath();g.ellipse(0,-25,30+23*j,113,0,Math.PI,tau);g.strokeStyle='#2539539c';g.lineWidth=3;g.stroke()
  }
  path(g,'M-31 -132 Q0 -147 34 -132L63 -25H-52Z',dark,iron,3)
  sill(g,-126,-28,252)
  for(let i=0;i<13;i++)circle(g,i*19-114,-23,2,bright)
  circle(g,0,-73,33,umber,brass,4)
}
function telescope(g,t){
  g.save()
  g.translate(1,-73)
  g.rotate(-.62+.17*Math.sin(t*.65))
  box(g,-87,-11,119,22,2,brass,dark,2)
  box(g,-45,-20,82,40,1,iron,dark,3)
  box(g,4,-27,133,54,3,brass,dark,3)
  rect(g,8,-20,125,12,bright)
  rect(g,8,12,125,10,wood)
  for(let i=0;i<3;i++)box(g,14+i*49,-29,8,58,2,wood,dark,2)
  oval(g,139,0,15,32,iron,dark,3)
  oval(g,142,0,8,26,'#78cabd',bright,3)
  star(g,145,-13,4+Math.sin(t*2)*3,milk)
  g.restore()
  circle(g,0,-73,12,brass,umber,4);circle(g,0,-73,5,milk)
}
function beacon(g,night,id) {
  const color=id===6?milk:teal
  poly(g,[-94,260,-48,-139,48,-139,94,260],color,shade,3)
  for(let j=0;j<4;j++){
    const wid=51+j*10,y=-130+87*j
    poly(g,[-wid,y,wid,y,wid+6,y+41,-wid-6,y+41],id===6?rose:iron)
    windowpane(g,-11,y+25,22,38,night)
  }
  poly(g,[23,-134,48,-134,93,260,62,260],'#6b374c5e')
  box(g,-49,-230,98,89,5,brass,dark,4)
  for(let k=0;k<5;k++)box(g,-47+k*19,-217,19,68,5,k%2?bright:'#ffcd62',umber,2)
  sill(g,-70,-144,140)
  line(g,[-67,-170,67,-170],dark,3)
  for(let i=-66;i<=66;i+=11)rect(g,i,-170,3,26,dark)
  hat(g,0,-234,131,54,id===6?rose:teal)
}
function light(g,t,id) {
  if(id===6){
    g.save()
    g.translate(0,-184)
    g.rotate(-.05+.23*Math.sin(t*.8))
    const x=720*Math.cos(t*1.12)
    poly(g,[0,-6,x,-112,x,84,0,6],gradient(g,0,0,x||1,0,[[0,'#fff9baaf'],[1,'#ffefa400']]))
    g.restore()
  }
  glow(g,0,-183,93+16*Math.sin(t*3.75),'#ffbe2b9f')
  glow(g,8,-183,41,'#fff8b9e8')
  if(id===5){
    for(let i=0;i<5;i++){
      const x=(i-2)*91
      const y=-126+47*Math.cos(i*2.8+t*.7)
      line(g,[0,-245,x,y],dark,1.4)
      glow(g,x,y,60,'#ffad3296')
      box(g,x-10,y-2,20,33,3,brass,dark,3)
      box(g,x-6,y+3,12,22,2,bright)
      star(g,x,y+13,6+Math.sin(t*2+i)*2,milk)
    }
  }
}

function miniature(id,night) {
  return surface(515,1030,g=>{
    g.translate(257,390)
    foundation(g,night,id)
    if(id===0||id===3)belfry(g,id,night)
    if(id===1)kiln(g,night)
    if(id===2)greenhouse(g,night)
    if(id===4)planetarium(g,night)
    if(id===5||id===6)beacon(g,night,id)
  })
}
export class Landmarks {
  set(id,night){
    this.id=id
    if(id!==7)this.image=miniature(id,night)
  }
  paint(g,w,h,cam,altitude,t,settings){
    const id=this.id
    if(id===7||!this.image)return
    const step=1840
    const offset=cam*.476-776-id*24
    for(let i=Math.floor((offset-250)/step);i<=(offset+w+280)/step;i++){
      const x=i*step-offset
      if(x< -305||x>w+305)continue
      g.save()
      const size=(.86+noise(i*6+id)*.25)*Math.min(1.2,w/1070)
      const y=h*(.663+noise(i*43+7)*.153)-altitude*.37
      const hiddenHeight=h-y-505*size
      if(hiddenHeight>0){
        g.globalAlpha=.48
        g.drawImage(this.image,0,869,515,159,x-size*257,y+size*452,size*515,h-y-size*452)
      }
      g.translate(x,y)
      g.scale(size,size)
      g.globalAlpha=.72
      g.drawImage(this.image,-257,-390)
      if(id===1)wheel(g,t)
      if(id===3)swingBell(g,t)
      if(id===4)telescope(g,t)
      if(id===6||id===5)light(g,t,id)
      if(!settings.eco&&id===2){
        for(let k=0;k<18;k++) {
          const p=mod(k/18+t*.21,1)
          const dx=-140+k*15-106*p
          oval(g,dx,28+Math.cos(k+t)*19-136*p,4,2.3,k%2?'#ff693c':'#ffdd87',null,0,k+t)
        }
      }
      if(id===0) {
        g.save();g.translate(0,-72);g.rotate(t*.6)
        line(g,[0,8,0,-39],rose,1.6)
        g.restore()
      }
      g.restore()
    }
  }
}
