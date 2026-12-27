import { effects } from './cues.js'
import { voices } from './captions.js'
import { K } from './sim.js'
import { clamp } from './paint.js'

// A self-hosted sound bank. Nothing is generated at run time.
// The captions clock is independent of Web Audio, including on mute.
export class Sound {
  constructor(settings,caption) {
    this.settings=settings
    this.caption=caption
    this.cache=new Map()
    this.nodes=new Map()
    this.token=0
    this.incoming=null
    this.spoken=null
    this.scoreName=''
    this.lastReel=-1
    this.ready=false
    this.paused=false
    this.suspended=false
  }
  unlock() {
    try {
      if(!this.ctx) {
        this.ctx=new (window.AudioContext||window.webkitAudioContext)()
        const output=this.ctx.createDynamicsCompressor()
        output.threshold.value=-10
        output.knee.value=6
        output.ratio.value=4
        output.attack.value=.007
        output.release.value=.17
        output.connect(this.ctx.destination)
        const fader=dest=>{
          const g=this.ctx.createGain()
          g.connect(dest)
          return g
        }
        this.master=fader(output)
        this.buses={music:fader(this.master),fx:fader(this.master),voice:fader(this.master)}
        this.ready=true
        this.apply()
        this.load('gear')
        this.load('rule')
        if(this.scoreName)this.score(this.scoreName,true)
      }
      if(!this.suspended && this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
    } catch { this.ready=false }
  }
  apply() {
    if(!this.ready)return
    const s=this.settings
    const set=(node,n)=>node.gain.setTargetAtTime(n,this.ctx.currentTime,.035)
    set(this.master,s.mute?0:.89)
    set(this.buses.music,s.music*.73*(this.spoken?.36:this.paused?.4:1))
    set(this.buses.fx,s.sound*.72*(this.spoken?.64:1))
    set(this.buses.voice,s.voice*.94)
  }
  async load(name) {
    if(!this.ready)return
    if(this.cache.has(name))return this.cache.get(name)
    const url=new URL(voices[name]?.file||('../audio/'+name+'.mp3'),import.meta.url)
    const request=fetch(url).then(response=>{
      if(!response.ok)throw Error('Missing recording')
      return response.arrayBuffer()
    }).then(bytes=>this.ctx.decodeAudioData(bytes)).catch(()=>{
      this.cache.delete(name)
      return null
    })
    this.cache.set(name,request)
    return request
  }
  source(data,bus,gain,rate=1) {
    const g=this.ctx.createGain()
    g.gain.value=gain;g.connect(this.buses[bus])
    const src=this.ctx.createBufferSource()
    src.buffer=data;src.playbackRate.value=rate;src.connect(g)
    return {g,src}
  }
  silence(id,time=.18) {
    const current=this.nodes.get(id)
    if(!current)return
    const now=this.ctx.currentTime
    current.g.gain.cancelScheduledValues(now)
    current.g.gain.setTargetAtTime(0,now,time*.28)
    try{current.src.stop(now+time)}catch{}
    this.nodes.delete(id)
  }
  async score(name,force=false) {
    if(!force && name===this.scoreName && this.nodes.has('music'))return
    this.scoreName=name
    if(!this.ready||!name)return
    const data=await this.load(name)
    if(!data||name!==this.scoreName)return
    this.silence('music',.82)
    const v=this.source(data,'music',0)
    v.g.gain.setTargetAtTime(name==='ink'?.77:name==='ribbon'?.78:.69,this.ctx.currentTime,.36)
    v.src.loop=true
    v.src.start(0)
    this.nodes.set('music',v)
  }
  async fx(label,gain=.6,rate=1,delay=0) {
    if(!this.ready||this.settings.mute||!effects[label]||this.suspended)return
    const clip=await this.load('gear')
    if(!clip||this.suspended||this.settings.mute)return
    const [at,len]=effects[label]
    const {src}=this.source(clip,'fx',gain,rate)
    src.start(this.ctx.currentTime+delay,at,len)
  }
  async breeze(on) {
    this.windy=on
    if(!on) {this.silence('air',.4);return}
    const data=await this.load('gear')
    if(!data||!this.windy || this.nodes.has('air'))return
    const n=this.source(data,'fx',0)
    const [a,len]=effects.wind
    n.src.loop=true
    n.src.loopStart=a+.2
    n.src.loopEnd=a+len-.42
    n.src.start(0,a)
    this.nodes.set('air',n)
  }
  motion(r,btn) {
    if(!this.ready)return
    const n=this.nodes.get('air')
    if(n){
      const speed=clamp((r.vx-260)/550,0,1)
      const gust=clamp(Math.abs(r.windY)/830,0,1)
      n.g.gain.setTargetAtTime(this.paused?0:.082+.17*speed+.17*gust,this.ctx.currentTime,.15)
      n.src.playbackRate.setTargetAtTime(.88+speed*.36,this.ctx.currentTime,.15)
    }
    if((btn&K.REEL)&&r.hook>=0&&r.length>142&&this.ctx.currentTime-this.lastReel>1.08){
      this.fx('ratchet',.29,1.39)
      this.lastReel=this.ctx.currentTime
    }
  }
  async speak(name) {
    if(!voices[name])return
    this.hush()
    const token=++this.token
    this.incoming=name
    const data=this.ready ? await Promise.race([this.load(name),new Promise(resolve=>setTimeout(resolve,850))]):null
    if(this.token!==token)return
    if(data && this.ready) {
      const n=this.source(data,'voice',1)
      n.src.start()
      this.nodes.set('speech',n)
    }
    this.incoming=null
    this.spoken=name
    this.seconds=Math.max(voices[name].duration,voices[name].text.length/16)
    this.caption(this.settings.captions?voices[name].text:'')
    this.apply()
  }
  hush() {
    ++this.token
    this.silence('speech',.09)
    this.incoming=null
    this.spoken=null
    this.caption('')
    this.apply()
  }
  tick(dt) {
    if(this.spoken&&!this.suspended){
      this.seconds-=dt
      if(this.seconds<=0)this.hush()
    }
  }
  sleep(value) {
    this.suspended=value
    if(!this.ready)return
    if(value)this.ctx.suspend().catch(()=>{})
    else this.ctx.resume().catch(()=>{})
  }
  pause(value) {
    this.paused=value
    this.apply()
    if(value)this.silence('air')
  }
  event(flags,r) {
    if(flags&K.CAST) {
      this.fx('clasp',.44,1.04+Math.random()*.2)
      this.fx('zip',.2,1.27+Math.min(.26,r.length/1500))
    }
    if(flags&K.DROP) {
      this.fx('flick',.295,1.17+Math.random()*.24)
      this.fx('whoosh',(flags&K.SWEET)?.31:.17,1+Math.min(.3,r.vx/2800))
      if(flags&K.SWEET)this.fx('ding',.23,1.35+Math.min(.6,r.chain*.059))
    }
    if(flags&K.PUMP)this.fx('flutter',.38,1.27+Math.random()*.21)
    if(flags&K.LAND)this.fx(r.impact>455?'stomp':'shoe',.45,1.06)
    if(flags&K.GRIND)this.fx('grind',.48,.84)
    if(flags&K.BOOST)this.fx('skid',.46,1.43)
    if(flags&K.SPRING)this.fx('wings',.32,1.64)
    if(flags&(K.LIFT|K.RESCUE|K.TURBO))this.fx('gust',.5,1.85)
    if(flags&K.PICK)this.fx('shower',.37,1.35)
    if(flags&K.BELL)this.fx('arrive',.43,1.21)
    if(flags&K.SKY_HIT)this.fx('ding',.49,.86)
    if(flags&K.STRAND)this.fx('seal',.5,.9)
    if(flags&K.RIDE)this.fx('wire',.46,.82)
    if(flags&K.CHECK)this.fx('clip',.29)
    if(flags&(K.MISS|K.FRAY))this.fx('gust',.35,1.8)
    if(flags&K.DELIVER){this.fx('arrive',.67);this.fx('paper',.49,1.15,.26)}
  }
}
