// Use Web Audio's own decoder and the actual distribution URLs. Check
// every voice length and every playable slice of the gear recording.
import assert from 'node:assert/strict'
import {chromium,firefox,webkit} from 'playwright'
import {session,start} from './browser-lib.mjs'
import {voices} from '../site/play/captions.js'
import {effects} from '../site/play/cues.js'

const engine=process.argv[2]||'chromium'
const selected={chromium,firefox,webkit}[engine]
assert.ok(selected,'Choose chromium, firefox or webkit')
const {newPage,root,close}=await session({browser:selected})
try{
  const p=await newPage()
  await start(p,root+'play/')
  const clips=[
    ...Object.values(voices),
    ...Object.entries({ink:60.38,braid:91.97,ribbon:81.94,sundown:45,gear:34.883})
      .map(([name,duration])=>({file:'../audio/'+name+'.mp3',duration}))
  ]
  const result=await p.evaluate(async({clips,effects})=>{
    const context=new OfflineAudioContext(2,48000,48000)
    const checked=[]
    for(const {file,duration} of clips){
      const response=await fetch(file)
      if(!response.ok)throw Error(file+' status '+response.status)
      const audio=await context.decodeAudioData(await response.arrayBuffer())
      if(Math.abs(audio.duration-duration)>.12)throw Error(file+' duration '+audio.duration)
      const pcm=audio.getChannelData(0)
      const segments=file.endsWith('/gear.mp3')?effects:{[file]:[0,audio.duration]}
      for(const [name,[offset,length]] of Object.entries(segments)){
        const start=Math.floor(offset*audio.sampleRate)
        const end=Math.ceil((offset+length)*audio.sampleRate)
        if(!pcm.subarray(start,end).some(v=>Math.abs(v)>.005))throw Error(name+' silent or missing')
        checked.push(name)
      }
    }
    return checked
  },{clips,effects})
  assert.equal(result.length,Object.keys(voices).length+Object.keys(effects).length+4)
  console.log(engine,root,clips.length,'files decoded,',result.length,'voice, score and effect checks passed')
}finally{await close()}
