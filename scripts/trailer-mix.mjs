// Assemble the trailer from the shipped performances. If uncompressed
// masters are available, use those for the final mix instead.
import {execFileSync,spawnSync} from 'node:child_process'
import {existsSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {voices} from '../site/play/captions.js'
import {effects} from '../site/play/cues.js'

const dir=process.argv[2]||'.studio/film'
mkdirSync(dir,{recursive:true})
const hz=48000,seats=2,duration=45
const buffer=new Float32Array(hz*seats*duration)
const pcm=['-ar',String(hz),'-f','f32le','-ac']
const ff=['-v','error','-nostdin','-y','-threads','2']
const read=(path,channels=1,start=0,seconds=duration)=>{
  const samples=execFileSync('ffmpeg',[...ff,'-i',path,'-ss',String(start),'-t',String(seconds),
    ...pcm,String(channels),'-'],{maxBuffer:hz*seats*4*50})
  return new Float32Array(samples.buffer,samples.byteOffset,samples.length/4)
}
const score=read(existsSync('.studio/sound/sundown.wav')?'.studio/sound/sundown.wav':'site/audio/sundown.mp3',2)
const acting=[
  [.32,'rule'],[6,'spring'],[11.05,'line'],[16.52,'goat'],
  [21.45,'sister'],[25.84,'gone'],[31.05,'twist'],[36.05,'reply']
]
const muteUnderVoice=acting.map(([time,key])=>[time,time+voices[key].duration-.24])
const clamp=n=>Math.max(0,Math.min(1,n))
const ease=n=>.5-.5*Math.cos(Math.PI*clamp(n))
for(let j=0;j<buffer.length;j+=seats) {
  const time=j/hz/seats
  let level=1.14
  for(const [start,end] of muteUnderVoice){
    const mask=ease((time-start+.32)/.32)*ease((end+.65-time)/.65)
    level=Math.min(level,1.14-.57*mask)
  }
  level*=ease(time/.035)*ease((45-time)/.44)
  for(let c=0;c<2;c++)buffer[j+c]=(score[j+c]||0)*level
}
const cache=new Map()
function place(key,sec,gain,pan=0,rate=1) {
  if(!cache.has(key)){
    const wav='.studio/mix/'+key+'.wav'
    const sound=existsSync(wav)?read(wav):voices[key]?read(resolve('site/play',voices[key].file)):
      read('site/audio/gear.mp3',1,...effects[key])
    cache.set(key,sound)
  }
  const s=cache.get(key),start=Math.round(hz*sec)
  for(let j=0;j*rate<s.length-1&&start+j<hz*duration;j++) {
    const n=j*rate,a=Math.trunc(n),mix=n-a
    const v=(s[a]*(1-mix)+s[a+1]*mix)*gain
    buffer[(j+start)*2]+=v*Math.sqrt(1-pan)
    buffer[(j+start)*2+1]+=v*Math.sqrt(1+pan)
  }
}
for(const [at,key] of acting)place(key,at,at>28?.88:.765)
const cues=[
  ['wind',.03,.115],['clip',.93,.22,-.12],['whoosh',1.71,.15,-.15],
  ['ding',2.54,.125,.15],['flick',3.14,.18,.15],['zip',4.96,.175,.1],
  ['ding',6.4,.12,.12],['stomp',6.89,.255,-.12],['wings',7.06,.155],
  ['grind',8.105,.32,-.22],['skid',9.28,.15,-.16],['stomp',10.24,.235,-.15],
  ['zip',10.36,.13,.08],['arrive',12.26,.195,.22],['shoe',12.85,.18,-.1],
  ['paper',13.36,.125,.18],['wire',15.98,.235,-.17],['ratchet',18.07,.145,.1],
  ['wire',18.76,.17,.18,1.16],['wings',20.72,.185,-.07],['wind',21.42,.16],
  ['flutter',22.71,.13,.17],['gust',26.44,.14,-.17],['wind',28.11,.16],
  ['paper',30.93,.115,.08],['clasp',34.62,.18,-.08],['whoosh',35.55,.225,-.17],
  ['zip',37.47,.128,.18],['flick',38.72,.12,-.07],['wings',39.75,.185,.12],
  ['seal',41.39,.46,.08],['ding',41.46,.105,.11]
]
for(const [j,frame] of [7,23,39,56,73,89,105].entries()){
  cues.push(['clip',(933+frame)/30,.138,(j-3)/10,.79+.07*j])
}
for(const cue of cues)place(...cue)
const input=Buffer.from(buffer.buffer)
const run=(af,output)=>spawnSync('ffmpeg',['-nostdin','-nostats','-hide_banner','-y',...pcm,'2','-i','-',
  '-af',af,'-ar',String(hz),...output],{input,encoding:'utf8'})
const filter='loudnorm=I=-16:TP=-1.7:LRA=9'
const pass=run(filter+':print_format=json',['-f','null','-'])
if(pass.status!==0)throw new Error(pass.stderr)
const stats=JSON.parse(pass.stderr.match(/\{[^}]+\}/)[0])
const measured=`:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true:print_format=summary`
const result=run(filter+measured,['-c:a','pcm_s24le',dir+'/master.wav'])
if(result.status!==0)throw new Error(result.stderr)
console.log(result.stderr.slice(-475))
