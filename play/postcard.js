// The card never leaves the device. Its seven columns are the actual
// strands the player tied together, followed by their crossing to Highwater.
import {clock,routes,two} from './post.js'
import {count} from './archive.js'
import {box,circle,cream,line,navy,noise,rect,star} from './paint.js'

const red='#ac301f',warm='#8a582b',gold='#dfa240',green='#0c635e'
export const threads=['#b42b19','#156d78','#b26911','#8e3450','#367e66','#524388','#21527c','#193f69']
const sum=(arr,f=x=>x)=>arr.reduce((t,x)=>t+f(x),0)

export function record(b){
  const order=[...b.rescue]
  const seals=sum(b.seals,count),levels=sum(b.depot),favors=count(b.favors)
  const crown=seals===24&&levels===32
  return {order:[...order,7],seals,levels,favors,crown,time:clock(sum(b.best))}
}

function image(file) {
  const i=new Image()
  i.src=new URL('../art/'+file+'.webp',import.meta.url)
  return i.decode().then(()=>i)
}

function press(g,data,plates,marked) {
  const {b,stats}=data
  const [photo,stamps]=plates
  const pen=(s,x,y,font,color=navy,align='left',maxWidth=1650,tracking=0)=>{
    g.fillStyle=color
    g.font=font
    g.textAlign=align
    if('letterSpacing' in g)g.letterSpacing=tracking+'px'
    g.fillText(s,x,y,maxWidth)
  }
  const label=(s,x,y,size,color,align='left',maxWidth,tracking=2)=>
    pen(s.toUpperCase(),x,y,`700 ${size}px Barlow,sans-serif`,color,align,maxWidth,tracking)
  const ticket=(id,x,y,size,tilt)=>{
    const w=stamps.naturalWidth/4,h=stamps.naturalHeight/2
    g.save()
    g.translate(x,y);g.rotate(tilt)
    g.shadowColor='#3218127a';g.shadowOffsetY=4;g.shadowBlur=6
    g.drawImage(stamps,id%4*w,Math.floor(id/4)*h,w,h,-size/2,-size/2,size,size)
    g.restore()
  }
  const rule=(y,x=63,w=1554,color='#9b6237',weight=2)=>line(g,[x,y,x+w,y],color,weight)
  g.save()
  const stock=g.createLinearGradient(60,80,1650,1100)
  stock.addColorStop(0,'#f6dfaa');stock.addColorStop(.37,'#fff6d9');stock.addColorStop(1,'#f0d29c')
  rect(g,0,0,1680,1050,stock)
  for(let j=0;j<2;j++){
    g.save();g.translate(0,j?1031:0)
    g.transform(1,0,-.6,1,0,0)
    for(let i=0;i<37;i++)rect(g,i*48,0,26,19,i%2?navy:red)
    g.restore()
  }
  for(let n=0;n<18000;n++){
    const a=noise(n+7)
    rect(g,noise(n*3)*1680,noise(n*3+1)*1050,a*2.6,a*1.8,n%2?'#7e4b1c13':'#fffbed55')
  }
  box(g,26,36,1628,977,1,null,'#95663e',2)
  box(g,32,42,1616,965,1,null,'#95663e9c',1)
  box(g,62,70,869,490,0,null,navy,8)
  g.drawImage(photo,62,70,869,490)
  rect(g,62,501,409,59,navy)
  label('Highwire Post',84,541,31,cream,'left',240,4)
  line(g,[325,530,354,530],gold,3)
  label('Nº 08',377,541,30,cream)
  line(g,[961,68,961,556],'#bb8653',2)
  label(stats.crown?'Crown service':'First post home',999,99,26,red,'left',380,4)
  pen('Highwater',995,180,'800 65px Fraunces,serif',navy,'left',335,-3)
  ticket(7,1519,158,173,.079)
  const note=['Dear Pip,','The new office opens at six. At half','past, the tide moves the front step.','Thank you for bringing us the post.']
  for(let j=0;j<note.length;j++){
    const y=260+j*58
    rule(y+9,993,618,'#9e774b6b',1.5)
    pen(note[j],1000,y,'italic 550 36px Fraunces,serif',navy,'left',608,-.8)
  }
  pen('Nell & Ruth',1292,529,'italic 720 54px Fraunces,serif',red,'left',290,-2)
  rule(592);rule(598)
  label('Rescue line',70,646,28,red,'left',170,3)
  const values=[['Best total',stats.time],['Favors',stats.favors+' / 8'],['Express',stats.seals+' / 24'],['Depot tiers',stats.levels+' / 32']]
  for(const [j,[title,value]] of values.entries()){
    const x=370+j*317
    label(title,x,644,24,warm,'left',148,2.5)
    pen(value,x+260,646,'770 29px Figtree,sans-serif',navy,'right',116,-.6)
  }
  for(const [i,id] of stats.order.entries()){
    const x=157+i*195,n=routes[id].count,col=threads[id]
    ticket(id,x,748,147,[-.04,.017,.064,-.02,.02,-.049,.029,-.03][i])
    const name=routes[id].title.replace(/^The /,'')
    pen(name,x,854,'735 23px Fraunces,serif',navy,'center',179,-.5)
    const points=[]
    for(let j=0;j<=n;j++){
      const px=x-73+j*146/n,py=j&&b.line[id]&(1<<(j-1))?872:893
      points.push(px,py)
    }
    line(g,points,col,3)
    for(let j=0;j<points.length;j+=2)circle(g,points[j],points[j+1],3.4,col)
    for(let j=0;j<3;j++)star(g,x+(j-1)*25,920,10,b.seals[id]&(1<<j)?red:'#b2996c')
  }
  rule(941)
  label('Alpine mail service',65,982,23,warm,'left',370,3)
  label('Nearbycoder',840,982,23,navy,'center',270,4)
  pen('nearbycoder.github.io/highwire-post/',1616,982,'640 23px Figtree,sans-serif',warm,'right',448)
  if(marked){
    g.save();g.translate(1450,166);g.rotate(-.215)
    g.globalAlpha=.92
    const dye=stats.crown?green:red
    circle(g,0,0,88,'#f6deb18a',dye,6)
    circle(g,0,0,80,null,dye,2.5)
    for(const y of [-20,20])line(g,[-81,y,81,y],dye,3)
    label('Post',0,-36,25,dye,'center',98,4)
    label(stats.crown?'Crown':'Delivered',0,10,27,dye,'center',148,1.5)
    label('Paid',0,57,25,dye,'center',96,4)
    for(let j=0;j<3;j++){
      g.beginPath();g.moveTo(91,-13+j*17)
      g.bezierCurveTo(117,-36+j*17,139,-1+j*17,161,-21+j*17)
      g.strokeStyle=dye;g.lineWidth=4;g.stroke()
    }
    g.restore()
  }
  g.restore()
}

export function makeCard(h) {
  const canvas=h.menu.querySelector('#souvenir')
  const button=h.menu.querySelector('[data-do=postmark]')
  const save=h.menu.querySelector('[download]')
  const status=h.menu.querySelector('.postcard-status')
  const data={b:h.b,stats:record(h.b)}
  const context=canvas.getContext('2d')
  const text=data.stats.order.map(i=>routes[i].title).join(', ')
  canvas.setAttribute('aria-label','Card signed by Nell and Ruth. '+text+'. Best total '+data.stats.time+
    '. '+data.stats.seals+' Express seals. Each graph shows the heights of your first crossing.')
  const loaded=Promise.all([image('homecoming'),image('stamps'),
    document.fonts.load('italic 720 54px Fraunces'),document.fonts.load('800 65px Fraunces'),document.fonts.ready])
  let url=''
  const paint=(plates,stamped)=>press(context,data,plates,stamped)
  loaded.then(plates=>{
    if(!canvas.isConnected)return
    paint(plates,false)
    button.disabled=false
    status.textContent='Your first braid and the heights you flew. Red stars mark Express seals.'
    if(h.input.kind!=='mouse'&&h.input.kind!=='touch')h.input.focus(button)
  }).catch(()=>{status.textContent='The card could not load. Try opening it again.'})
  return {
    async stamp(){
      button.disabled=true
      paint(await loaded,true)
      canvas.classList.add('stamped')
      canvas.toBlob(blob=>{
        if(!canvas.isConnected)return
        if(!blob){
          button.disabled=false;status.textContent='The stamp missed. Try again.';return
        }
        url=URL.createObjectURL(blob)
        save.href=url
        button.hidden=true;save.hidden=false
        status.textContent='Postage paid. Keep a copy on your device.'
        if(h.input.kind!=='mouse'&&h.input.kind!=='touch')h.input.focus(save)
        h.announce('Postcard stamped. Save a PNG copy or go back.')
      },'image/png')
    },
    close(){if(url)URL.revokeObjectURL(url)}
  }
}
