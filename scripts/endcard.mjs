import {mkdir} from 'node:fs/promises'
import {session} from '../tests/browser-lib.mjs'
import {wing,stamp} from '../site/marks.js'

const path=(process.argv[2]||'.studio/film')+'/endcard'
const {root,newPage,close}=await session()
const p=await newPage()
try {
  await mkdir(path,{recursive:true})
  await p.route(root+'card',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Title card</title>'}))
  await p.goto(root+'card')
  await p.setContent(`<!doctype html>
   <html lang="en"><head><base href="${root}"><link href="type.css" rel="stylesheet">
    <style>
      body{position:relative;background:#fbebc5;width:1280px;height:720px;overflow:hidden}
      .poster{position:absolute;inset:0;background:radial-gradient(ellipse 60% 115% at 0 55%,#fff2cc 38%,#fff3d4d9 61%,#feefcd00 91%),url(media/cover.webp) 50% center/cover}
      .logo{position:absolute;top:97px;left:70px;transform:rotate(-5deg);width:553px;text-align:center;color:#123245}
      .emblem{display:flex;align-items:center;gap:24px;justify-content:center}
      .emblem:before,.emblem:after{content:"";width:112px;border-block:2px solid #b17226;height:4px}
      .emblem .wing{width:123px}
      h1{font-size:140px;line-height:.92;letter-spacing:-.062em;margin:10px -15%;font-weight:820;font-variation-settings:'opsz' 96;text-shadow:0 4px #ffe9b8,0 7px #c48a47}
      h1 i{display:block;color:#bb331e;font-size:182px;line-height:.98;letter-spacing:-.065em}
      .url{position:absolute;bottom:64px;left:68px;width:550px;text-align:center}
      .url p{font-size:25px;font-weight:740;color:#153247;margin-top:16px;letter-spacing:-.03em}
      .url b{display:inline-block;font:700 29px Barlow,sans-serif;color:#fffbe6;text-transform:uppercase;letter-spacing:.1em;background:#af351f;border-radius:3px;border:2px solid #a16a3e;padding:10px 37px;box-shadow:inset 0 0 0 3px #af351f,inset 0 0 0 4px #fbd879,0 3px 4px #59332330}
      .seal{position:absolute;right:61px;bottom:55px;transform:rotate(13deg);filter:drop-shadow(0 6px 5px #372b29aa)}
      .seal .stamp{width:146px}
      .cancel{position:absolute;color:#8c2615;bottom:0;left:-50px;width:110px;height:110px;border-radius:50%;border:6px double currentColor;display:grid;place-content:center;text-align:center;transform:rotate(-33deg);background:#f3e89942;mix-blend-mode:multiply}
      .cancel strong{border-block:2px solid currentColor;font:700 23px Barlow,sans-serif}
      .cancel i{font:700 17px Barlow,sans-serif}
    </style>
   </head>
   <body>
    <div class="poster"></div>
    <div class="logo"><div class="emblem">${wing}</div><h1>Highwire <i>Post</i></h1></div>
    <div class="url"><b>Play free in your browser</b><p>nearbycoder.github.io/highwire-post/</p></div>
    <div class="seal">${stamp(0)}<div class="cancel"><i>ALPINE</i><strong>AIR MAIL</strong><i>★ 08 ★</i></div></div>
   </body></html>`)
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(350)
  for(let n=0;n<65;n++){
    await p.evaluate(n=>{
      const el=key=>document.querySelector(key)
      const cue=(frame,duration)=>Math.min(1,Math.max(0,(n-frame)/duration))
      const t=cue(0,14),k=cue(10,13),s=cue(24,7)
      el('.logo').style.translate='0 '+Math.round(85*(1-t)**3)+'px'
      el('.logo').style.opacity=t
      el('.url').style.translate='0 '+Math.round(30*(1-k)**3)+'px'
      el('.url').style.opacity=k
      el('.seal').style.scale=1+.8*(1-s)**2-.045*Math.sin(s*Math.PI)
      el('.seal').style.opacity=s
    },n)
    await p.screenshot({path:path+'/'+String(n).padStart(4,'0')+'.jpg',type:'jpeg',quality:98})
  }
} finally {await close()}
