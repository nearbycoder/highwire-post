import {icon,stamp,wing} from './marks.js'
import {postmarks,fileMark} from './souvenir.js'
import {effects} from './play/cues.js'

const $=sel=>document.querySelector(sel)
const all=sel=>[...document.querySelectorAll(sel)]
for(const node of all('[data-icon]'))node.outerHTML=icon(node.dataset.icon,node.hasAttribute('data-fill'))
for(const node of all('[data-wing]'))node.outerHTML=wing
for(const node of all('[data-stamp]'))node.outerHTML=stamp(+node.dataset.stamp)

const gallery=[
  ['flight','Catch the <i>next ring.</i>','Cast saffron silk and let gravity take you. Kick at the bottom, release on the rise and sling a parcel clean over the chimneys.',
  'The Baker’s Mile, Bellwether','Pip swings over the rooftops on the way to Bellwether.'],
  ['chimes','Take the <i>high road.</i>','Reel up into a tailwind for a faster crossing. Or grind a rail down to the next roof and vault clear of the bell tower.',
  'Chime Steps, Blueglass','Pip flies over a gap at sunset with a five-swing chain.'],
  ['coach','Run the <i>mail line.</i>','Leave a working cable on every route. Ride your trolleys, power the lifts and spend fares on new coaches and flywheels.',
  'First-class passenger, Bellwether','Pip rides on a mail trolley. A goat sits in the second car.'],
  ['frost','Read the <i>returns.</i>','Nell has been writing every day. Now the letters are coming back with sea salt under the flaps. Where has the highest town gone?',
  'The Frost Line, Blueglass','Under a crescent moon, Pip reels high above the town telescope.'],
]
const tabs=$('#tabs')
let current=0
for(const [i,item] of gallery.entries()) {
  const dot=document.createElement('button')
  dot.setAttribute('aria-label','Show '+item[3])
  dot.setAttribute('aria-pressed',i===0)
  dot.onclick=()=>setImage(i)
  tabs.append(dot)
}
function setImage(i) {
  current=(i+gallery.length)%gallery.length
  const [name,title,body,label,alt]=gallery[current]
  $('#index').textContent=String(current+1).padStart(2,'0')
  $('#scene-title').innerHTML=title
  $('#scene-detail').textContent=body
  $('#photo-label').textContent=label
  $('#screenshot').src='media/'+name+'.webp'
  $('#screenshot').alt=alt
  for(const [j,child] of [...tabs.children].entries())child.setAttribute('aria-pressed',j===current)
}
$('#prev').onclick=()=>setImage(current-1)
$('#next').onclick=()=>setImage(current+1)
const viewer=$('#viewer'),movie=viewer.querySelector('video'),photo=viewer.querySelector('img')
let openedFilm=false
function openMedia(video,play=true) {
  movie.hidden=!video
  photo.hidden=video
  viewer.querySelector('.transcript').hidden=!video
  if(!video){
    photo.src=$('#screenshot').src
    photo.alt=$('#screenshot').alt
  }
  $('#media-title').textContent=video?'Highwire Post · Official trailer':gallery[current][3]
  viewer.showModal()
  if(video){
    // WebKit may ignore the default attribute when system captions are off.
    // Start captioned once, then keep the viewer’s own choice on reopening.
    if(!openedFilm&&movie.textTracks[0])movie.textTracks[0].mode='showing'
    openedFilm=true
    if(play)movie.play().catch(()=>{})
  }
}
for(const el of all('[data-watch]'))el.onclick=e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||!viewer.showModal)return
  e.preventDefault();openMedia(true)
}
$('#enlarge').onclick=()=>openMedia(false)
viewer.querySelector('.close').onclick=()=>viewer.close()
viewer.onclose=()=>{
  movie.pause()
  if(location.hash==='#trailer'){
    history.replaceState(history.state,'',location.pathname+location.search)
    $('.hero [data-watch]').focus({preventScroll:true})
  }
}
// A shared trailer link opens the captioned player. The visitor starts
// playback, so following a link never starts sound unexpectedly.
function sharedLink(){
  if(location.hash==='#trailer'&&viewer.showModal&&!viewer.open)openMedia(true,false)
}
sharedLink()
window.addEventListener('hashchange',sharedLink)
viewer.addEventListener('click',e=>{
  if(e.target!==viewer)return
  const bounds=viewer.getBoundingClientRect()
  if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)viewer.close()
})
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  if(!viewer.open&&!e.target.closest('#journey'))return
  if(viewer.open&&!movie.hidden)return
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return
  e.preventDefault();setImage(current+(e.key==='ArrowRight'?1:-1))
  if(viewer.open){
    photo.src=$('#screenshot').src;photo.alt=$('#screenshot').alt
    $('#media-title').textContent=gallery[current][3]
  }
})

// Ink and paper sounds use two excerpts from the game's effect reel.
let reel,cutoff,serial=0
function sound(label) {
  if(!reel)reel=new Audio('audio/gear.mp3')
  const [offset,length]=effects[label]
  const id=++serial
  reel.pause();reel.volume=.4
  reel.currentTime=offset
  clearTimeout(cutoff)
  reel.play().then(()=>{
    if(id===serial)cutoff=setTimeout(()=>reel.pause(),length*1000)
  }).catch(()=>{})
}
const clues=[
  ['Clock tower','One town tells the whole valley what time it is. Where does the clock tower belong?'],
  ['Wild rose','The slopes around one village are pink with wild roses, even under the pines.'],
  ['Lighthouse','Which outpost keeps a lamp burning for boats in the fog? Follow the gulls.'],
]
const secrets=[
  ['Bellwether · 6 a.m.','The clock runs three minutes fast. The baker says people will wait for a bell, but never for a bun.'],
  ['Pinyon · 3 p.m.','Ruth sent a cutting for every windowsill. Nell still presses one flower each August, between the rates for lamps and livestock.'],
  ['Gull Point · Midnight','The keeper signals once to the ships and twice to the light moving slowly out to sea. Tonight it flashed back.'],
]
let mask=postmarks(),pick=0
const used=i=>!!(mask&1<<i)
const next=()=>[0,1,2].find(i=>!used(i))??-1
const picks=all('[data-pick]'),towns=all('[data-town]')
const imageFor=i=>[0,2,6][i]
const tell=(title,text)=>{$('#subject').textContent=title;$('#clue').textContent=text}
function showMarks(last=-1) {
  let n=0
  for(let i=0;i<3;i++){
    picks[i].disabled=used(i)
    picks[i].setAttribute('aria-pressed',i===pick)
    const el=towns[i]
    if(used(i)){
      n++
      el.setAttribute('aria-label','Posted '+secrets[i][0].split(' · ')[0]+'. Read the secret.')
      el.classList.add('posted')
      if(i===last)el.classList.add('marked')
      el.querySelector('span').innerHTML=stamp(imageFor(i))+'<i class="cancel">POSTED</i> '
    }
  }
  $('#total').textContent=n+' of 3'
  $('.gift').hidden=n!==3
  if(mask===7&&pick===-1)tell('Air Mail scarf earned!','Wear the red, cream and blue stripes on your next flight. Press a postmark to reread its secret.')
  else if(last<0&&pick>=0)tell(...clues[pick])
}
for(const [i,el] of picks.entries()){
  el.onclick=()=>{
    if(used(i))return
    pick=i
    showMarks()
    sound('clip')
  }
}
for(const [i,el] of towns.entries()){
  el.onclick=()=>{
    if(used(i)){tell(...secrets[i]);return}
    if(pick!==i){
      tell('Return to sender',clues[pick][1])
      sound('clip')
      return
    }
    mask=fileMark(i,mask)
    pick=next()
    showMarks(i)
    if(mask!==7)tell(...secrets[i])
    else tell('All three! Your scarf is ready.',secrets[i][1])
    sound('seal')
  }
}
pick=next()
showMarks()
function fold(open) {
  const m=$('#unfold')
  $('#fold').setAttribute('aria-expanded',open)
  $('#fold span').textContent=open?'Fold map':'Unfold map'
  $('#open-map').hidden=open
  m.hidden=!open
  m.classList.toggle('opening',open)
  sound('paper')
}
$('#fold').onclick=()=>fold($('#unfold').hidden)
$('#open-map').onclick=()=>{fold(true);$('#fold').focus({preventScroll:true})}

const practice=$('#practice')
const load=async()=>{
  try{
    const {teach}=await import('./practice.js')
    await teach(practice,$('#cast'),$('#feedback'))
  }catch{
    $('#feedback').textContent='Open the game to try a swing.'
    $('#cast').hidden=true
    practice.hidden=true
  }
}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){observer.disconnect();load()}
  },{rootMargin:'480px'})
  observer.observe(practice)
}else load()
