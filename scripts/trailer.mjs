// Frame-accurate cut from actual moving browser captures. All source clips
// run at 30 fps. The outgoing shot supplies any dissolve handles.
import {existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const dir=process.argv[2]||'.studio/film'
const target=process.argv[3]||'site/media/trailer-720.mp4'
const fps=30,total=45*fps,seconds=frames=>(frames/fps).toFixed(6)
function push(x,y,base,delta,duration) {
  const move=`${base}+(${delta})*(.5-.5*cos(PI*min(on/${duration},1)))`
  return `scale=2560:1440:flags=bicubic,zoompan=z='${move}':x='(iw-iw/zoom)*${x}':y='(ih-ih/zoom)*${y}':d=1:s=1280x720:fps=${fps}`
}
// Start frame, shot, first source frame, dissolve length, framing, transition.
const cuts=[
  [   0,'first',    0, 0, push(.295,.535,1.41,-.41,145)],
  [ 159,'garden',  25, 0],
  [ 239,'rail',     7, 0, 'crop=864:486:128:177'],
  [ 328,'first',  426, 0],
  [ 404,'atlas',    0, 4, 'crop=640:360:92:169'],
  [ 480,'trolley', 20, 8, push(.15,.55,1.44,.51,132)],
  [ 635,'frost',  109,12],
  [ 710,'night',  101, 0, 'crop=1008:567:100:68'],
  [ 787,'salt',    99, 9],
  [ 873,'sea',     77, 9, 'crop=720:405:555:160'],
  [ 933,'weave',    0, 7, 'crop=1104:621:88:0'],
  [1069,'sea',    222, 6],
  [1214,'endcard',  0,11,'','fadewhite']
]
const args=[],graph=[]
for(const [i,[at,name,first,fade,framing='',kind='fade']] of cuts.entries()){
  const frames=(cuts[i+1]?.[0]??total)-at+(cuts[i+1]?.[3]||0)
  const last=name==='endcard'?64:first+frames-1
  if(!existsSync(`${dir}/${name}/${String(last).padStart(4,'0')}.jpg`))throw Error(`Shot ${name} needs frame ${last}`)
  args.push('-threads','1','-framerate',String(fps),'-start_number',String(first),'-i',`${dir}/${name}/%04d.jpg`)
  const steps=['format=yuvj444p',framing,'scale=1280:720:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709',
    'format=yuv444p','setsar=1',name==='endcard'?'tpad=stop_mode=clone:stop_duration=4.5':'',
    `trim=end_frame=${frames}`,'setpts=PTS-STARTPTS','settb=1/30',i?'':'fade=t=in:nb_frames=6']
  graph.push(`[${i}:v]${steps.filter(Boolean).join(',')}[shot${i}]`)
  if(i===0){graph.push('[shot0]null[cut0]');continue}
  const transition=fade?`xfade=transition=${kind}:duration=${seconds(fade)}:offset=${seconds(at)}`:
    'concat=n=2:v=1:a=0'
  graph.push(`[cut${i-1}][shot${i}]${transition},settb=1/30,setpts=N[cut${i}]`)
}
graph.push(`[cut${cuts.length-1}]fade=t=out:start_frame=1334:nb_frames=15,format=yuv420p[out]`)
execFileSync('ffmpeg',['-nostdin','-v','error','-y','-stats','-filter_complex_threads','3',
  ...args,'-i',dir+'/master.wav','-filter_complex',graph.join(';'),'-map','[out]','-map',`${cuts.length}:a`,
  '-c:v','libx264','-threads','5','-crf','20','-preset','slow','-profile:v','high','-level:v','3.1',
  '-r','30','-g','60','-maxrate','7200k','-bufsize','9000k','-colorspace','bt709',
  '-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-ar','48000','-ac','2',
  '-movflags','+faststart','-map_metadata','-1','-t','45',target],{stdio:'inherit'})
