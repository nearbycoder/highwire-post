import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {voices} from '../site/play/captions.js'
import {effects} from '../site/play/cues.js'
import {clock,routes} from '../site/play/post.js'
import {passportKey,fileMark,postmarks} from '../site/souvenir.js'

const dir=new URL('../site/',import.meta.url)
const read=path=>readFileSync(new URL(path,dir),'utf8')
test('the watch never shows a nonexistent centisecond or rolls over early',()=>{
  assert.equal(clock(0),'0:00.00')
  assert.equal(clock(.9999),'0:00.99')
  assert.equal(clock(59.999),'0:59.99')
  assert.equal(clock(120*(1/120)),'0:01.00')
  assert.equal(clock(7200*(1/120)),'1:00.00')
  let tick=0
  for(let i=0;i<36000;i++)tick+=1/120
  assert.equal(clock(tick),'5:00.00')
})
test('the stamps can be collected out of order or with storage denied',()=>{
  const frozen=()=>{throw Error('Off')}
  assert.equal(postmarks(frozen),0)
  assert.equal(fileMark(2,fileMark(0,0,frozen),frozen),5)
  const data=new Map()
  data.set(passportKey,'-1')
  const store=()=>({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
  assert.equal(postmarks(store),0)
  for(const i of [1,2,1,0])fileMark(i,0,store)
  assert.equal(postmarks(store),7)
})
test('the trailer captions are ordered and match the words of all eight takes',()=>{
  const [header,...cues]=read('media/trailer.vtt').trim().split(/\r?\n\r?\n/)
  assert.equal(header,'WEBVTT')
  let previous=0
  const time=cue=>cue.split(':').reduce((value,part)=>value*60+Number(part),0)
  const script=cues.map(cue=>{
    const [span,...caption]=cue.split('\n')
    const [a,b]=span.split(' --> ').map(time)
    assert.ok(a>=previous&&b>a&&b<=45&&caption.length>=1,span)
    previous=b
    return caption.join(' ').replace(/\[.*?\]/g,'').trim()
  }).filter(Boolean).join(' ')
  const keys=['rule','spring','line','goat','sister','gone','twist','reply']
  assert.equal(script,keys.map(k=>voices[k].text).join(' '))
  assert.equal(voices.rule.file,'../media/nell.mp3')
  assert.equal(voices.rule.text,'First rule of the mountain post. Always let go before the mountain.')
})
test('all dialogue, music, graphics and effects are local and present',()=>{
  assert.equal(routes.reduce((s,r)=>s+r.count,0),61)
  assert.equal(Object.keys(voices).length,12)
  assert.equal(Object.keys(effects).length,20)
  const paths=[
    ...Object.values(voices).map(v=>'play/'+v.file),
    ...['ink','ribbon','braid','sundown','gear'].map(k=>'audio/'+k+'.mp3'),
    ...['cover','flight','chimes','coach','frost'].map(k=>'media/'+k+'.webp'),
    'media/trailer-720.mp4','media/trailer.vtt','play/game.wasm'
  ]
  let previous=0
  for(const [at,length] of Object.values(effects)){
    assert.ok(at>=previous&&length>0)
    previous=at+length
  }
  const files=readdirSync(dir,{recursive:true})
  for(const file of files) {
    assert.ok(!/\.(wav|dat|env|log)$/i.test(file))
    if(!/\.(css|html)$/.test(file))continue
    const html=read(file)
    for(const match of html.matchAll(/(?:src="|poster="|url\(["']?)([^"')\s]+)/g)){
      const address=new URL(match[1],new URL(file,dir))
      assert.equal(address.protocol,'file:')
      assert.ok(existsSync(address),String(address))
    }
  }
  for(const path of paths)assert.ok(existsSync(new URL(path,dir)),path)
  const mp4=readFileSync(new URL('media/trailer-720.mp4',dir))
  const atoms=[]
  for(let pos=0;pos+8<=mp4.length;){
    const len=mp4.readUInt32BE(pos)
    assert.ok(len>=8&&pos+len<=mp4.length)
    atoms.push(mp4.toString('ascii',pos+4,pos+8))
    pos+=len
  }
  assert.ok(atoms.includes('moov')&&atoms.indexOf('moov')<atoms.indexOf('mdat'))
})
