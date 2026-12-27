import {layout} from './layout.js'
import {clamp} from './paint.js'
import {postmarks} from '../souvenir.js'

export const key='nearby.highwire-post.v1'
export const settings=(less=false)=>({
  assist:0, less, eco:false, captions:true, mute:false, hints:true, rival:true, dye:0,
  music:.74, sound:.8, voice:1,
})

const safe=(n,hi)=>Number.isFinite(n)?clamp(n,0,hi):0
const integer=(n,hi)=>Math.floor(safe(n,hi))
const flags=(n,mask)=>integer(n,mask)&mask
const riding=['time','penalty','railTime','rideTime','onWire','speedPeak','falls','casts',
  'vaults','pumps','lifts','clean','longest','path','pickups','bells','saved']
const small=['path','pickups','bells','saved']
const fields=layout.Ledger.fields.map(f=>f[0])
const max={best:86400,express:86400,transit:.999999,line:16383,trips:999999,ribbons:7,
  marks:7,depot:4,seals:7,rescue:6,served:255,stamps:999999,spools:7,tools:63,fares:9999999,ending:1,
  gold:255,favors:255}
export const count=n=>{let bits=0;for(;n;n>>>=1) bits+=n&1;return bits}
export const dyeSteps=[0,1,3,5,8,Infinity]

// The ledger is copied field by field. No pointers, raw memory, hook indices,
// input latches or live trolley references cross a reload.
function restoreLedger(sim,data) {
  const b=sim.book
  if(!data || !Number.isInteger(data.served))return
  for (const [name,type,,length] of layout.Ledger.fields) {
    if(name==='weave'||name==='spools')continue
    const read=x=>(type==='i32'?integer:safe)(x,max[name])
    if(length===1)b[name]=read(data[name])
    else for(let i=0;i<length;i++) b[name][i]=read(data[name]?.[i])
  }
  for(let id=0;id<8;id++){
    if(!sim.open(id))b.served&=~(1<<id)
    if(!(b.served & 1<<id)){
      for(const name of ['best','transit','line','trips','ribbons','marks','depot','seals']) b[name][id]=0
    }
  }
  b.ending=+(!!b.ending && b.served===255)
  if(b.served!==255)b.rescue.fill(0)
  b.favors&=b.served
  b.gold&=b.ending?b.served:0
  b.tools=b.served?b.tools|1:0
  for(let i=0;i<integer(data.spools,7);i++) {
    const id=data.weave?.[i]
    if(!Number.isInteger(id)||id<0||id>6||!sim.weave(id))break
  }
  if(b.served===255&&new Set(b.rescue).size!==7&&b.spools===7)b.rescue.set(b.weave)
}

function restoreSettings(s,data,b,airmail) {
  if(!data)return
  for(const k of Object.keys(s)) {
    if(typeof s[k]==='boolean'){
      if(typeof data[k]==='boolean')s[k]=data[k]
    } else if(Number.isFinite(data[k]))s[k]=safe(data[k],1)
  }
  s.assist=integer(data.assist,2)
  s.dye=integer(data.dye,5)
  if(dyeSteps[s.dye]>count(b.favors)&&!(s.dye===5&&airmail))s.dye=0
}

function relayFor(sim,saved) {
  const id=saved?.route,job=saved?.express
  if(!Number.isInteger(id)||id<0||id>7||!sim.open(id))return null
  if(!Number.isInteger(job)||job<0||job>3||(job&&!sim.book.ending))return null
  if(id===7 && sim.book.spools!==7)return null
  const data={route:id,express:job,checkpoint:integer(saved.checkpoint,13)}
  for(const k of riding) {
    const max=k==='pickups'?7:k==='saved'?1:small.includes(k)?16383:86400
    data[k]=safe(saved[k],max)
  }
  return data
}

export class Archive {
  constructor(sim,store=()=>window.localStorage,less=false) {
    this.store=store
    this.settings=settings(less)
    this.airmail=postmarks(store)===7
    this.sim=sim
    this.available=true
    this.pending=null
    this.selection=0
    this.epilogue=""
    this.arrivals=0
    this.corrupt=false
    this.moved=false
    let raw
    try{raw=store().getItem(key)}catch{this.available=false}
    this.saved=raw??null
    if(raw)try{
      const save=JSON.parse(raw)
      if(save.version!==1||!save.book)throw Error('Unknown edition')
      restoreLedger(sim,save.book)
      this.airmail=this.airmail||save.airmail===true
      restoreSettings(this.settings,save.options,sim.book,this.airmail)
      this.pending=relayFor(sim,save.pending)
      this.selection=integer(save.selection,7)
      if(sim.book.ending&&["homecoming","credits"].includes(save.epilogue))this.epilogue=save.epilogue
      this.arrivals=sim.service(safe((Date.now()-save.at)/1000,240))
    } catch {this.corrupt=true}
    this.flush()
  }
  // A second tab starts from the same book and can finish a delivery
  // while the original tab is asleep. Compare before writing, including
  // on pagehide, since a queued storage event may arrive after focus.
  changed(){
    try{
      if((this.store().getItem(key)??null)!==this.saved)this.moved=true
    }catch{}
    return this.moved
  }
  flush(){
    if(this.changed())return
    const book={}
    for(const k of fields) {
      const v=this.sim.book[k]
      book[k]=typeof v==='number'?v:[...v]
    }
    try{
      const next=JSON.stringify({version:1,book,options:this.settings,at:Date.now(),airmail:this.airmail,
          pending:this.pending,selection:this.selection,epilogue:this.epilogue})
      this.store().setItem(key,next)
      this.saved=next
      this.available=true
    }catch{this.available=false}
  }
  // Keep the last reached post, including accumulated time and fall penalties.
  remember() {
    const r=this.sim.run
    if(r.status===2){this.pending=null;return}
    this.pending={route:r.route,express:r.express,checkpoint:r.checkpoint}
    for(const k of riding)this.pending[k]=r[k]
  }
  resume() {
    const p=this.pending
    if(!p)return false
    if(!this.sim.start(p.route,p.express,this.settings.assist)||!this.sim.resume(p.checkpoint)){
      this.pending=null
      return false
    }
    for(const k of riding)this.sim.run[k]=p[k]
    return true
  }
  ghostKey() {
    const r=this.sim.run
    return key+'.trail.'+r.route+'.'+r.express
  }
  trail() {
    const r=this.sim.run,b=this.sim.book
    const best=r.express?b.express[(r.express-1)*8+r.route]:b.best[r.route]
    if(!best||!this.settings.rival)return null
    try{
      const data=JSON.parse(this.store().getItem(this.ghostKey()))
      if(data?.best!==best||!Array.isArray(data.path)||data.path.length>14402)return null
      if(!data.path.every(x=>Number.isFinite(x)&&Math.abs(x)<40000))return null
      return data.path
    }catch{return null}
  }
  record(path) {
    const r=this.sim.run
    if(!r.record||!path?.length||path.length>14402||this.changed())return
    try{this.store().setItem(this.ghostKey(),JSON.stringify({best:r.time+r.penalty,path}))}catch{}
  }
}
