import {icon,stamp,brand,wing,coffee} from '../marks.js'
import {routes,notes,kit,jobs,office,clock,two,number,target,assistNames,assistNotes,dyes,fullText} from './post.js'
import {voices} from './captions.js'
import {count,dyeSteps} from './archive.js'
import {silks} from './courier.js'
import {threads} from './postcard.js'

const action=(doit,label,pic='',style='',focus=false,disabled=false)=>`<button class="cta ${style}" data-do="${doit}"${focus?' autofocus':''}${disabled?' disabled':''}>${pic?icon(pic,pic==='play'):''}${label}</button>`
const tiny=(doit,pic,label='')=>`<button class="tiny" data-do="${doit}">${icon(pic)}${label}</button>`
const round=(doit,pic,label)=>`<button class="round" data-do="${doit}" aria-label="${label}" title="${label}">${icon(pic)}</button>`
const chip=(name,done)=>`<span class="chip ${done?'done':''}">${icon(done?'check':'star')}${name}</span>`
const has=(mask,i)=>!!(mask & 1<<i)
const wallet=()=>`<span class="wallet" aria-label="Postage balance">${icon('stamp')}<b data-wallet>0</b><span> stamps</span></span>`
const voice=(name,extra='')=>name?`<button class="hear" data-do="listen:${name}" title="Replay Nell’s line">${icon('sound')}${extra||'Nell'}</button>`:''
const kicker=text=>`<div class="label kicker">${text}</div>`
const badge=id=>`<span class="seal label"><b>Mountain<br>Post</b><i>★ ${two(id+1)} ★</i></span>`
const rankNames=['No falls','In time','All stamps']
const numberMarks=(acc,n)=>acc+count(n)
const guide=`<div class="menu-note label"><span class="pad-only">D-pad to move · A to select · B back</span><span class="keys-only">↑ ↓ to move · Enter to select · Esc back</span></div>`

function top(h,title,iconName,side='') {
  return `<div class="page-top">
    <div class="back">${round('back','prev','Back')}<h1>${iconName?icon(iconName):''}${title}</h1></div>
    <div class="actions">${side}${wallet()}${h.page==='settings'?'':round('settings','settings','Settings')}</div>
  </div>`
}

function title(h) {
  const b=h.sim.book,p=h.archive.pending
  const ready=has(b.served,7)&&!b.ending
  const dispatch=h.archive.epilogue?'Read the reply':ready?'Open the letter':p?'Resume delivery':b.served?'Open route atlas':'Take the mail'
  const pending=p?`<span class="continue">${routes[p.route].title} · Relay ${p.checkpoint+1}</span>`:''
  const service=`<div class="service-summary">${has(b.served,0)?`${icon('train')} ${count(b.served)} / 8 lines &nbsp; · &nbsp; ${wallet()}`:'A downhill postal adventure'}</div>`
  const note=!h.archive.available?'Storage is blocked. Your route lasts until you close this page.':
    h.archive.corrupt?'This browser’s damaged postbook was reset.':h.archive.arrivals?'While you were away, the trolleys earned '+h.archive.arrivals+' stamps.':''
  return `<div class="title-bg"></div>
  <div class="title-float">${round('mute',h.s.mute?'mute':'sound',h.s.mute?'Unmute':'Mute')+' '+round('full','expand','Toggle full screen')}</div>
  <div class="title-stack">
    <div class="title-letter letter paper">
      <div class="mast label"><span>Alpine</span>${wing}<span>Service</span></div>
      <h1 class="logotype">${brand}</h1>
      ${service}
      <div class="title-play">
        ${action('continue',dispatch,'play','',true)}
        ${pending}
      </div>
      <div class="front-options">
        ${tiny(b.served||p?'atlas':'assist',b.served||p?'map':'cast',b.served||p?'Atlas':assistNames[h.s.assist])}
        ${tiny('manual','book','How to play')}
        ${tiny('settings','settings','Settings')}
      </div>
      ${note?`<div class="return-note">${note}</div>`:''}
    </div>
    <div class="title-footer"><a href="../">${icon('prev')} Game site</a>${coffee}</div>
  </div>`
}

// A quadratic with the same coordinates in SVG and CSS. The post cars
// get their phase directly from the ledger, even when the atlas reopens.
const towns=[[5,25],[21,43],[35,20],[32,70],[47,43],[62,65],[73,36],[91,58]]
const endIds=[1,2,3,4,4,5,6,7]
const startIds=[0,1,1,2,3,4,5,6]
const pins=[[18,40],[33,18],[31,74],[48,34],[47,57],[60,71],[73,35],[91,61]]
const linePoints=id=>{
  const [a,b]=towns[startIds[id]],[c,d]=towns[endIds[id]]
  return [a*10,b*5.7,(a+c)*5,(b+d)*2.85+38,c*10,d*5.7]
}
function drawing(h){
  const {sim,id}=h,b=sim.book
  const tracks=[],stops=[],controls=[]
  for(let i=0;i<routes.length;i++){
    const open=sim.open(i),built=has(b.served,i)
    const [x,y,a,d,x2,y2]=linePoints(i)
    const detail=b.depot[i]
    const path=`M${x} ${y} Q${a} ${d} ${x2} ${y2}`
    tracks.push(`<g class="track ${built?'built':open?'open':''} ${i===id?'selected':''}">
      <path d="${path}" class="casing"></path><path d="${path}" class="wire"></path>
      ${built?`<g data-car="${i}">
        ${detail>=1?`<rect x="-22" y="3" width="12" height="12" rx="2" fill="#277776" stroke="#112f41" stroke-width="2"/>`:''}
        <path d="M-7 -2h14M0 0v6" stroke="#113245" stroke-width="4" stroke-linecap="round"/>
        <rect x="-9" y="4" width="18" height="13" rx="2" fill="${detail>=2?'#ffc759':'#bd3a20'}" stroke="#122f48" stroke-width="2"/>
        <path d="M-7 6l7 5 7-5" stroke="#fff4cd" stroke-width="2" fill="none"/>
        ${detail>=3?'<circle cx="10" cy="5" r="4" fill="#fff49f" stroke="#192b44" stroke-width="2"/>':''}
        ${detail>=4?'<path d="M5 0v-19l14 6-14 5" stroke="#74261f" stroke-width="2" fill="#dc4428"/>':''}
      </g>`:''}
    </g>`)
    const [left,high]=pins[i]
    const state=built?'served':open?'open':'closed'
    const label='Line '+two(i+1)+' '+routes[i].title+', '+(built?'in service':open?'open':'locked')+
      (b.ending?', '+count(b.seals[i])+' express seals':'')
    controls.push(`<button data-do="pick:${i}" style="left:${left}%;top:${high}%" aria-label="${label}" aria-pressed="${i===id}" class="map-pin ${state}">
      ${open?two(i+1):icon('lock')}${built?'<i>'+icon('check')+'</i>':''}
      ${h.sim.book.ending?'<b aria-hidden="true">'+'★'.repeat(count(b.seals[i]))+'</b>':''}
    </button>`)
  }
  for(const [x,y] of towns)stops.push(`<circle cx="${x*10}" cy="${y*5.7}" r="6" fill="#fff2c9" stroke="#173347" stroke-width="4"/>`)
  return `<div class="atlas-drawing">
    <svg viewBox="0 0 1000 570" preserveAspectRatio="none" aria-hidden="true">${tracks.join('')}${stops.join('')}</svg>
    <span class="home-pin label">Starling</span>
    ${controls.join('')}
    <span class="atlas-inscription">The Upper Reaches</span>
  </div>`
}
function routeCard(h) {
  const {sim,id}=h,b=sim.book,route=routes[id]
  const open=sim.open(id),built=has(b.served,id)
  const active=h.archive.pending?.route===id
  const level=b.depot[id]
  const ok=has(b.favors,id)
  const first=sim.open(7)&&(!b.ending||b.spools!==7)&&id===7
  return `<article class="route-card paper letter" aria-live="polite">
     <div class="dispatch-head">
       <div>${kicker('Line '+two(id+1)+' &nbsp; · &nbsp; '+route.count+' spans')}<h2>${route.title}</h2></div>
       ${stamp(id)}
     </div>
     <div class="address">${route.from} ${icon('next')} ${open?route.to:'?'}</div>
     <p class="cargo">${!open?route.lock+'.':built?route.advice:route.cargo}</p>
     ${open?`<p class="mini-goal ${ok?'complete':''}">${icon(ok?'check':'star')} ${route.favor}${ok?'':' · +7'}</p>`:''}
     ${built?`<div class="logline">
       <div>${icon('tick')} ${clock(b.best[id])}</div><span>${icon('stamp')}${count(b.marks[id])}/3</span>
       <button data-do="depot">${icon('train')} Depot ${level}/4</button>
     </div>`:''}
     <div class="route-start">
       ${open?action(first?'braid':active?'resumeSaved':'launch',first?'Braid the lines':active?'Resume':built?'Ride again':'Take the mail',first?'cast':'play','',true):
          action('next','Find open mail','next','navy',true)}
       ${b.ending?action('express','Express','flag','navy'):active?action('launch','Restart','repeat','light'):''}
     </div>
     ${built&&id===7&&b.ending?tiny('braid','cast','Rebraid the crossing'):''}
    </article>`
}
function atlas(h) {
  const b=h.sim.book
  return `<div class="wide-page atlas-page">
    ${top(h,'Route atlas','',round('ledger','book','Service record'))}
    <div class="atlas-page-body">
      <div class="atlas-plate">
        <div class="folio-label label">
          <span>${icon('map')} ${count(b.served)} of 8 lines</span><span>${b.ending?b.seals.reduce(numberMarks,0)+' / 24 express seals':'Mountain post'}</span>
        </div>
        ${drawing(h)}
        <div class="map-tools">
          ${action('kit','Outfit','kit','light')}
          ${action('album','Letters','book','light')}
          ${action('depot','Depots','train','gold')}
        </div>
      </div>
      ${routeCard(h)}
    </div>
    <div class="map-foot">${tiny('manual','book','Field guide')}${guide}<div class="line-tally">${icon('train')} <span data-fares></span> in fares</div></div>
  </div>`
}
export function moveCars(menu,sim,less) {
  for(const el of menu.querySelectorAll('[data-car]')){
    const id=+el.dataset.car
    const [x,y,c,d,a,b]=linePoints(id)
    const t=less?.52:sim.book.transit[id],u=1-t
    el.setAttribute('transform',`translate(${x*u*u+2*u*t*c+a*t*t} ${y*u*u+2*u*t*d+b*t*t})`)
  }
}
function express(h) {
  const {sim,id}=h,b=sim.book,route=routes[id],seals=b.seals[id]
  const cards=jobs.slice(1).map(([name,pic,explanation],i)=>{
    const cleared=has(seals,i),best=b.express[i*8+id]
    return `<button class="job-card" data-do="launch:${i+1}" ${h.job===i+1?'autofocus':''}>
      <div class="job-symbol ${cleared?'earned':''}">${icon(cleared?'check':pic)}</div>
      <div><h2 class="subheading">${name}</h2><div class="label">${target(sim,id,i+1)}</div><p>${explanation}</p></div>
      <strong>${cleared?clock(best):'+56 '+icon('stamp')}</strong>${icon('next')}
    </button>`
  }).join('')
  return `<div class="sheet paper letter express">
    <div class="sheet-heading"><div>${kicker('Express · '+two(id+1))}<h1>${route.title}</h1></div>${stamp(id)}</div>
    <p>Win three seals on each line. Each first seal adds 56 stamps to your pay. Repeat for a faster time and a bonus.</p>
    <div class="jobs">${cards}</div>
    <div class="sheet-foot">${action('atlas','Route atlas','prev','light')}${wallet()}${action('depot','Depot','train','navy')}</div>
  </div>`
}

function inventory(h){
  const {book:b}=h.sim
  const items=kit.map(([name,desc,pic],i)=>{
    const own=has(b.tools,i),price=h.sim.price(i)
    return `<div class="tool ${own?'fitted':''}">
      <div class="tool-medallion">${icon(pic)}</div>
      <div><h3>${name}</h3><p>${desc}</p></div>
      ${own?'<span class="owned">'+icon('check')+' Fitted</span>':
        i===0?'<b>Line 01</b>':purchase('fit:'+i,price,!!b.served,'Fit '+name)}
    </div>`
  }).join('')
  const scarves=dyes.map((name,i)=>{
    const available=i===5?h.archive.airmail:count(b.favors)>=dyeSteps[i]
    const caption=available?name:i===5?'Site atlas':dyeSteps[i]+' favors'
    const label=available?name+' scarf':caption+' to unlock the '+name+' scarf'
    return `<button data-do="dye:${i}" class="dye" aria-label="${label}" aria-pressed="${h.s.dye===i}"
       style="--dye:${silks[i][0]};--shade:${silks[i][1]}" ${available?'':'disabled'} title="${name}">
      <span>${h.s.dye===i?icon('check'):available?'':icon('lock')}</span>
      <small>${caption}</small>
    </button>`
  }).join('')
  return `<div class="wide-page workshop">
    ${top(h,'Courier’s outfit','kit')}
    <div class="workbench letter paper">
      <div class="workshop-intro"><h2>At the workbench</h2><p>Permanent tools for every line. The spring is a gift on your first delivery.</p></div>
      <div class="tools">${items}</div>
      <div class="scarves"><div><h3>Sunday scarves</h3><p>Help each town with its favor. ${count(b.favors)} / 8 done.</p></div>
      <div class="palette">${scarves}</div></div>
      <div class="sheet-foot">${action('back','Back','prev','navy',true)}${tiny('depot','train','View depots')}</div>
    </div>
  </div>`
}
function purchase(doit,price,allowed,label) {
  return `<button class="price" data-do="${doit}" data-price="${price}" aria-label="${label} for ${price} stamps" ${allowed?'':'data-locked'} disabled>
    ${icon('stamp')} ${price}
  </button>`
}
function depots(h){
  const {sim}=h,b=sim.book,id=h.officeId
  const built=has(b.served,id),level=b.depot[id],seals=count(b.seals[id])
  const list=routes.map((r,i)=>`<button data-do="chooseOffice:${i}" aria-pressed="${i===id}">
      <span class="label">${two(i+1)}</span> <span>${r.title}</span>
      <small class="visually-hidden">${has(b.served,i)?b.depot[i]+' of 4 fitted':'locked'}</small>
      <b aria-hidden="true">${has(b.served,i)?'◆'.repeat(b.depot[i])+'◇'.repeat(4-b.depot[i]):icon('lock')}</b>
    </button>`).join('')
  const levels=office.map(([name,note,pic],i)=>{
    const ready=level===i,own=level>i,cost=ready?sim.quote(id):0
    const permission=i>1&&seals<i-1?`${i-1} seal${i===3?'s':''}`:''
    return `<div class="stage ${own?'installed':''}">
      <div class="patch">${icon(pic)}</div><div><h3>${name}</h3><p>${note}</p></div>
      ${own?`<span class="complete">${icon('check')} Fitted</span>`:
        ready&&sim.permit(id)?purchase('expand',cost,true,'Build '+name):
        `<span class="permit">${icon('lock')} ${permission||(!built?'Delivery':'Tier '+i)}</span>`}
    </div>`
  }).join('')
  const row=`<div class="dispatch-head"><div>${kicker('Depot '+two(id+1)+' · '+(built?level+' of 4 fitted':'Not yet in service'))}<h2>${routes[id].title}</h2></div>${stamp(id)}</div>`
  return `<div class="wide-page depot">
    ${top(h,'Line depots','train')}
    <div class="depot-body">
      <div class="directory"><div class="folio-label label"><span>Service</span><span>Tier</span></div>
        <div class="stops">${list}</div>
      </div>
      <div class="office-card paper letter">
        ${row}
        <p class="service-status">${built?`<span>${icon('train')} <b data-next></b> to next fare</span><span>${level?2:1} ${icon('stamp')} every ${+sim.period(id).toFixed(1)}s</span><span data-trips></span>`:'Run this line to start earning fares and fitting track upgrades.'}</p>
        <div class="stages">${levels}</div>
        <p class="seal-info">${b.ending?'Express seals on this line · '+seals+'/3':'Express seals become available after the last delivery.'}</p>
        <div class="sheet-foot">${action('back','Back','prev','light',true)}
          ${built?action(b.ending?'officeJobs':'officePlay',b.ending?'Express jobs':'Ride the line',b.ending?'flag':'play','navy'):tiny('atlas','map','Route atlas')}
        </div>
      </div>
    </div>
  </div>`
}
function options(h){
  const s=h.s
  const active=i=>s.assist===i
  const button=(name,k)=>`<button class="switch" aria-pressed="${!!s[k]}" data-do="toggle:${k}"><span>${name}</span><b>${s[k]?'On':'Off'}</b></button>`
  const range=(name,k)=>`<label class="slider">${name}<input type="range" min="0" max="100" step="5" value="${Math.round(s[k]*100)}" data-setting="${k}"><output>${Math.round(s[k]*100)}%</output></label>`
  return `<div class="sheet paper letter settings">
    <div class="sheet-heading"><h1>Settings</h1>${round('back','close','Close settings')}</div>
    <div class="choice" role="group" aria-label="Flight assistance">
      ${assistNames.map((name,i)=>`<button aria-pressed="${active(i)}" data-do="assist:${i}" ${active(i)?'autofocus':''}>${name}</button>`).join('')}
    </div>
    <p class="assist-text">${assistNotes[s.assist]}</p>
    <div class="settings-body">
      <div><h2 class="subheading">Sound</h2>
        ${range('Music','music')+range('Effects','sound')+range('Voice','voice')+button('Mute all','mute')+button('Captions','captions')}</div>
      <div><h2 class="subheading">Flight</h2>
        ${button('Extra prompts','hints')+button('Best-time ghost','rival')+button('Reduce motion','less')+button('Low power · 30 fps','eco')}
        <button data-do="full" class="switch">Full screen ${icon('expand')}</button>
      </div>
    </div>
    <div class="sheet-foot">
      ${tiny('manual','book','How to play')}
      ${action('back','Done','check','navy')}
    </div>
  </div>`
}
function pause(h){
  const {run:r}=h.sim
  return `<div class="sheet letter paper pause-sheet">
    ${kicker(routes[r.route].title+' · Relay '+(r.checkpoint+1))}<h1>Off the clock</h1>
    <p>${r.express?jobs[r.express][2]:routes[r.route].advice}</p>
    <div class="pause-list">
      ${action('resume','Resume','play','',true)}
      ${action('retry','Retry route','repeat','light')}
      ${action('settings','Settings','settings','light')}
      ${action('manual','How to play','book','light')}
      ${action('atlas','Save at relay & open atlas','map','navy')}
    </div>
    <div class="sheet-foot">${tiny('title','mail','Title')+coffee}</div>
  </div>`
}
function manual(){
  const rows=[
    ['cast','Cast','Space','Left','A','Hold Cast',fullText.cast],
    ['vault','Kick','X','Right','X','Tap Kick',fullText.kick],
    ['reel','Reel','W / ↑','Middle','Y','Hold Reel',fullText.reel],
  ].map(([pic,name,key,mouse,pad,touch,note])=>`<div class="lesson">
    <h2 class="subheading">${icon(pic)} ${name}</h2><div class="bindings">
      <span>Keys <b>${key}</b></span><span>Mouse <b>${mouse}</b></span><span>Pad <b>${pad}</b></span><span>Touch <b>${touch}</b></span>
    </div><p>${note}</p></div>`).join('')
  return `<div class="sheet letter paper manual">
    <div class="sheet-heading"><div>${kicker('Mountain post · field guide')}<h1>How to play</h1></div>${round('back','close','Close guide')}</div>
    <p>Follow the mountain downhill. You move automatically. The goal is always to the right. No delivery is too late.</p>
    <div class="lessons">${rows}</div>
    <div class="guide-extra">
      <p><b>One button.</b> Choose Guided in Settings and hold Cast. Tap the buttons on screen with a finger or mouse. The open sky also casts.</p>
      <p><b>Race.</b> Release on gold, then recast. Take high rings for speed or land on rails for a safer line. Each fall costs two seconds. Par is optional.</p>
      <p><b>Work.</b> Red stamps, favors and trolley fares pay for upgrades. The first passenger powers lifts on later runs. Hold Reel as you pass one.</p>
      <p><b>Menus.</b> Arrows or D-pad to move, Enter or A to select. Esc, P, Start or B pauses or goes back. Retry with R or Select. M mutes. A white envelope races your best time.</p>
    </div>
    <div class="sheet-foot">${tiny('settings','settings','Settings')}${action('back','Got it','check','navy',true)}</div>
  </div>`
}

function delivery(h) {
  const {sim}=h,r=sim.run,b=sim.book
  const id=r.route,route=routes[id],closing=id===7&&!b.ending
  const express=r.express,counter=count(b.served)
  const [line,title,blurb]=notes[counter-1]||[]
  const paid='+'+r.paid
  const measurement=express===1?(r.falls?'Fall recorded':r.seal?'In time':'Too late'):sim.measure()+' / '+sim.target()
  const heading=closing?'A light at sea':r.first?title:express?
     (r.seal===2?'Seal awarded!':r.seal?'Express delivered':'Mail delivered'):r.record?'Personal best!':'Signed for'
  const detail=closing?'Fourteen knots hold fast. On the steps above the lamp shop, a woman in a yellow shawl is looking for her glasses.':
    r.first?blurb:express?
      `${jobs[express][0]} · ${measurement}. ${r.seal?'Your seal is in the book. Each new one helps open another tier at the depot.':jobs[express][2]}`:
      r.favor?'A favor for '+route.to+' is complete. Seven extra stamps in the purse.':
        has(b.favors,id)?'A fresh load on the wire. The trolleys run on the route you made on your first crossing.':
        'For a local favor and seven extra stamps, try this on your next run. '+route.favor+'.'
  const primary=closing?action('reply','Take out the letter','mail','',true):!b.ending&&counter===7?
    action('braid','Braid the lines','cast','',true):action(express?'express':'atlas',express?'Express jobs':'Route atlas',express?'flag':'map','',true)
  return `<div class="sheet paper letter receipt">
    <div class="dispatch-head">
      <div>${kicker('Delivered to '+route.to+' · '+(express?jobs[express][0]:'Line&nbsp;'+two(id+1)))}<h1>${heading}</h1></div>
      <div class="print">${stamp(id)+badge(id)}</div>
    </div>
    <div class="story-text"><p>${detail}</p>${r.first?voice(line):''}</div>
    <div class="receipt-detail">
      <div class="receipt-score">
        <div><span class="label">${r.record?'New best':'Time'}</span><b>${clock(r.time+r.penalty)}</b></div>
        <div><span class="label">Chain</span><b>×${r.longest}</b></div>
        <div><span class="label">Falls</span><b>${r.falls}</b></div>
        <div><span class="label">Pay</span><b>${paid} ${icon('stamp')}</b></div>
      </div>
      <div class="awards">${rankNames.map((n,i)=>chip(i===2?count(r.pickups)+'/3 stamps':n,has(r.rank,i))).join('')}
      ${r.favor?chip('Favor +7',true):''}</div>
    </div>
    <div class="receipt-foot">
      ${primary}${!closing?action('retry','Again','repeat','light'):''}
      ${closing?'':tiny('kit','kit','Outfit')}
    </div>
  </div>`
}

function pattern(id,b) {
  const n=routes[id].count
  const points=Array.from({length:n+1},(_,i)=>[i/n*94+3,i&&has(b.line[id],i-1)?4:21])
  const path=points.map(([x,y])=>x+','+y).join(' ')
  return `<svg class="path-print" aria-hidden="true" viewBox="0 0 100 27" stroke="currentColor" stroke-width="2"><polyline points="${path}" fill="none"/>${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="currentColor"/>`).join('')}</svg>`
}
function spoolArt(b) {
  const used=[...b.weave].slice(0,b.spools)
  const string=used.map((id,i)=>{
    const co=[]
    for(let k=0;k<=142;k++){
      const x=18+k*4,y=38+Math.sin((x-18)*.035+i*.8976)*16
      co.push((k?'L':'M')+x+' '+y.toFixed(1))
    }
    return `<path d="${co.join('')}" fill="none" stroke="${threads[id]}" stroke-width="5" stroke-linecap="round"/>`
  })
  return `<svg class="braided" viewBox="0 0 604 74" role="img" aria-label="${b.spools} of 7 strands in the rescue braid"><path d="M10 38h584" stroke="#b9975a" stroke-width="2" stroke-dasharray="4 7"/>${string.join('')}
    <path d="m17 12 2 50m566-50 2 50" stroke="#15384b" stroke-width="15" stroke-linecap="round"/>
    <path d="m17 17 2 40m566-40 2 40" stroke="#e6a431" stroke-width="9" stroke-linecap="round"/></svg>`
}
function braid(h) {
  const b=h.sim.book,n=b.spools
  const strands=routes.slice(0,7).map((r,id)=>{
    const at=[...b.weave].slice(0,n).indexOf(id)
    return `<button class="strand" data-do="weave:${id}" ${at>=0?'disabled':''} style="--thread:${threads[id]}">
      ${stamp(id)}<b>${r.title}</b>${pattern(id,b)}
      <span>${at>=0?two(at+1):icon('plus')}</span>
    </button>`
  }).join('')
  return `<div class="sheet letter paper braid">
    <div class="sheet-heading"><div>${kicker('Gull Point · The last dispatch')}<h1>Braid a rescue line</h1></div>${voice('twist')}</div>
    <p>Choose all seven lines in any order. Their actual high and low stretches shape the crossing. Each line makes two spans. Swing and release in each one to tie it fast.</p>
    ${spoolArt(b)}
    <div class="strands">${strands}
      <button class="undo" data-do="unwind" ${!n?'disabled':''}>${icon('repeat')} Undo last</button>
    </div>
    <div class="sheet-foot">
      ${tiny('atlas','map','Route atlas')}
      <b>${n} / 7</b>
      ${action('launch','To Highwater','play','',n===7,n!==7)}
    </div>
  </div>`
}
function reply() {
  return `<div class="sheet note paper letter">
    <div class="dispatch-head"><div>${kicker('Highwater · The lamp shop')}<h1>Dear Ruth,</h1></div>${stamp(7)}</div>
    <blockquote>Yes. I’d like very much to come.<br><br>May I bring the counter? I’ve stood behind it so long I rather think it’s holding me up.<br><br>All my love,<br><b>Nell</b></blockquote>
    <div class="sheet-foot">${voice('reply')}${action('handOver','Give Ruth the letter','mail','',true)}</div>
  </div>`
}
function homecoming(h) {
  return `<div class="homecoming">
    <div class="home-pic" role="img" aria-label="Pip hands a letter to a smiling Ruth outside the lamp shop in Highwater."><span class="label">Highwater · First post home</span></div>
    <div class="paper letter note">
      <div class="note-title"><div>${kicker('For Nell · by return')}<h1>Dear Nell,</h1></div>
        <button class="bathysphere" aria-pressed="${!!h.lamp}" aria-label="Light Ruth’s little yellow bathysphere" data-do="lamp" title="A doodle in the margin">
          <img src="../art/little-lamp.svg" alt=""></button>
      </div>
      <blockquote>The hook’s still free. I’ve set out two cups every morning since February.<br><br>Bring the whole post office.<br><br><b>Ruth</b></blockquote>
      <p class="lamplight" ${h.lamp?'':'hidden'}>P.S. I keep the big light for the boats, and a little one for the things that swim underneath.</p>
      <div class="sheet-foot">${voice('wrote')}${action(h.reread?'album':'credits',h.reread?'Back to letters':'The next morning','next','',true)}</div>
    </div>
  </div>`
}
function credits(h) {
  return `<div class="sheet credit paper letter">
    ${wing}<h1>${brand}</h1>
    <p>On Thursday the counter went up by trolley, followed by Nell, her coat, and a very opinionated goat.</p>
    <p>Ruth keeps the light. Nell runs the post. Twice a day, Highwater sends its new address.</p>
    <div class="credit-row">
      <div>${kicker('An original game by')}<b>nearbycoder</b></div>
      <div>${kicker('Courier')}<b>Pip</b></div>
      <div>${kicker('Dispatch')}<b>Postmaster Nell</b></div>
    </div>
    <p class="tools-credit">Made with Blood, WebAssembly and Codex. Art with OpenAI ImageGen. Music, sound and voices with OpenAI Sound.</p>
    <div class="afterword">
      <h2 class="subheading">Express service</h2>
      <p>24 optional contracts are ready. Beat the clock, ring the night bells and take the high road to fit out every depot.</p>
    </div>
    <div class="sheet-foot">${tiny('atlas','map','Route atlas')}${tiny('postcard','stamp','Postcard')}${action('openExpress','Open Express','flag','',true)}</div>
  </div>`
}
function album(h) {
  const b=h.sim.book,n=count(b.served),il=h.letter
  const list=notes.map(([line,title,blurb],i)=>`<button class="archive-entry" data-do="read:${i}" aria-pressed="${il===i}" ${i<n?'':'disabled'}>
      <span class="label">${two(i+1)}</span> ${i<n?title:'Still in the mail'} ${i<n?icon('mail'):icon('lock')}
    </button>`).join('')
  const [voiceId,title,copy]=notes[il]
  const post=n?`${kicker('Nell’s ledger · entry '+two(il+1))}<h2>${title}</h2><p>${copy}</p>${voice(voiceId,'Listen to Nell')}`:
    `${kicker('The first dispatch')}<h2>A word of advice</h2><p>${voices.rule.text}</p>${voice('rule','Listen to Nell')}`
  return `<div class="wide-page album">
    ${top(h,'Letters','book')}
    <div class="depot-body">
      <div class="directory">${list}
        <button class="archive-entry" data-do="reread" ${b.ending?'':'disabled'}><span class="label">08</span>${b.ending?'Ruth’s reply':'Still in the mail'} ${icon(b.ending?'mail':'lock')}</button>
      </div>
      <div class="letter paper entry">
        <div class="nell"></div><div class="entry-text">${post}</div>
        <div class="stamp-book">${routes.map((_,i)=>`<span class="${has(b.served,i)?'posted':''}">${stamp(i)}</span>`).join('')}</div>
        <div class="sheet-foot">${action('back','Back','prev','navy',true)}
          ${b.ending?tiny('postcard','stamp','Postcard')+tiny('replayCredits','star','Credits'):voice('rule','First rule')}
        </div>
      </div>
    </div>
  </div>`
}

function postcard(){
  return `<div class="card-press">
    <div class="page-top">
      <div class="back">${round('back','prev','Back')}<h1>A card from Highwater</h1></div>
    </div>
    <canvas id="souvenir" width="1680" height="1050" role="img" aria-label="Printing a card from Highwater"></canvas>
    <div class="press-foot">
      <p role="status" class="postcard-status">Mixing the postmaster’s ink…</p>
      ${action('postmark','Stamp the card','stamp','gold',false,true)}
      <a class="cta gold" download="highwire-post.png" hidden>${icon('down')} Save PNG</a>
    </div>
    <details><summary>Read the card</summary>
      <p>Dear Pip,</p><p>The new office opens at six. At half past, the tide moves the front step. Thank you for bringing us the post.</p><p>Nell &amp; Ruth</p>
    </details>
  </div>`
}

function moved(){
  return `<div class="sheet letter paper pause-sheet">
    ${kicker('Mountain post · Forwarded')}
    <div class="sheet-heading"><h1>The postbook changed</h1>${stamp(0)}</div>
    <p>Another tab updated your mail. This copy has paused to keep the latest delivery safe.</p>
    <div class="sheet-foot">${action('reload','Load latest save','repeat','',true)}</div>
  </div>`
}

export const screens={title,ledger,atlas,express,postcard,moved,kit:inventory,depot:depots,settings:options,pause,manual,
  delivered:delivery,braid,reply,homecoming,credits,album}
export function updateFigures(h) {
  const menu=h.menu,b=h.sim.book
  for(const out of menu.querySelectorAll('[data-wallet]'))out.textContent=number(b.stamps)
  for(const k of menu.querySelectorAll('[data-price]'))k.disabled=k.hasAttribute('data-locked')||b.stamps<+k.dataset.price
  const tally=menu.querySelector('[data-fares]')
  if(tally)tally.textContent=number(b.fares)
  const next=menu.querySelector('[data-next]')
  if(next){
    const i=h.officeId
    next.textContent=Math.ceil((1-b.transit[i])*h.sim.period(i))+'s'
    menu.querySelector('[data-trips]').textContent=number(b.trips[i])+' trips'
  }
}

// Everything the player can collect on one spread. Route buttons return
// straight to the corresponding ticket in the atlas.
export function ledger(h) {
  const b=h.b,ribbons=b.ribbons.reduce(numberMarks,0),marks=b.marks.reduce(numberMarks,0),
    seals=b.seals.reduce(numberMarks,0),levels=b.depot.reduce((a,b)=>a+b,0)
  const all=seals===24&&levels===32
  const rows=routes.map((r,i)=>{
    const done=has(b.served,i)
    const marks=count(b.marks[i]),stars=count(b.ribbons[i])
    return `<tr><th scope="row"><button data-do="line:${i}" ${i===h.id?'autofocus':''}>
      <span class="label">${two(i+1)}</span><b>${h.sim.open(i)?r.title:'Undelivered'}</b>
    </button></th>
      <td>${done?clock(b.best[i]):'—'}</td>
      <td title="Town favor">${has(b.favors,i)?icon('check'):'·'}</td>
      <td>${marks}<small>/3</small></td>
      <td>${stars}<small>/3</small></td>
      <td>${b.ending?count(b.seals[i])+'<small>/3</small>':icon('lock')}</td>
      <td>${b.depot[i]}<small>/4</small></td></tr>`
  }).join('')
  return `<div class="wide-page records">
    ${top(h,'Service record','book')}
    <div class="letter paper">
      <p>${all?'A wire to every window. Ruth sends a telegram. “Entire mountain connected. Stop. Please collect goat. Stop.”':
        'Select a line to open its ticket. Every delivery counts toward your collection.'}</p>
      <table><thead><tr><th>Line</th><th>Best</th><th>Favors</th><th>Marks</th><th>Stars</th><th>Seals</th><th>Tier</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><th>Totals</th><td>${count(b.served)===8?clock(b.best.reduce((a,b)=>a+b,0)):'—'}</td>
        <td>${count(b.favors)}<small>/8</small></td><td>${marks}<small>/24</small></td>
        <td>${ribbons}<small>/24</small></td><td>${seals}<small>/24</small></td><td>${levels}<small>/32</small></td></tr></tfoot></table>
      <p class="records-key">Marks are the three red stamps on each route. Stars reward a delivery without falls, beating par and collecting all three at once. Win seals in Express and spend stamps on depot tiers.</p>
      <div class="sheet-foot">${action('back','Back','prev','navy')}${tiny('album','mail','Letters')}${tiny('depot','train','Depots')}</div>
    </div>
  </div>`
}
