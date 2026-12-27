// Shared canvas primitives. Paths stay in the artist's coordinate system
// so the courier, post office and mechanisms are sharp at every scale.
export const navy = '#102a40', ink = '#102435', honey = '#ffba32'
export const cream = '#fff0c9', red = '#d44829', teal = '#197679'
export const tau = 2*Math.PI
export const clamp = (v, a, b) => Math.min(Math.max(v,a),b)
export const mix = (a, b, t) => a+(b-a)*t
export const mod = (v,m) => ((v%m)+m)%m
export const noise = n => mod(Math.sin(n*96.724+107.29)*86475.7512, 1)
export const grade = x => x*.08

export function line(g, points, color, width=1) {
  g.beginPath()
  g.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.strokeStyle=color
  g.lineWidth=width
  g.stroke()
}
export function poly(g, points, color, edge, width=1.5) {
  g.beginPath()
  g.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.closePath()
  fill(g,color,edge,width)
}
export function fill(g,color,edge,width) {
  if (color) { g.fillStyle=color; g.fill() }
  if (edge) { g.strokeStyle=edge; g.lineWidth=width; g.stroke() }
}
export function oval(g,x,y,w,h,color,edge,width=1.5,rot=0) {
  g.beginPath()
  g.ellipse(x,y,w,h,rot,0,tau)
  fill(g,color,edge,width)
}
export function circle(g,x,y,r,color,edge,width=1.5) {
  g.beginPath()
  g.arc(x,y,r,0,tau)
  fill(g,color,edge,width)
}
export function rect(g,x,y,w,h,fill) { g.fillStyle=fill; g.fillRect(x,y,w,h) }
export function box(g,x,y,w,h,r,color,edge,width=1.5) {
  g.beginPath()
  g.roundRect(x,y,w,h,r)
  fill(g,color,edge,width)
}
const paths = new Map()
export function path(g,shape,color,edge,width=1.5) {
  if (!paths.has(shape)) paths.set(shape,new Path2D(shape))
  const p=paths.get(shape)
  if(color) { g.fillStyle=color; g.fill(p) }
  if(edge) { g.strokeStyle=edge; g.lineWidth=width; g.stroke(p) }
}
export function gradient(g,x,y,ex,ey,colors) {
  const grad=g.createLinearGradient(x,y,ex,ey)
  for (const [at,color] of colors) grad.addColorStop(at,color)
  return grad
}
export function glow(g,x,y,r,color) {
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color)
  grad.addColorStop(1,color.slice(0,7)+'00')
  rect(g,x-r,y-r,r*2,r*2,grad)
}
export function star(g,x,y,r,color) {
  poly(g,[x-r,y,x-r*.16,y-r*.16,x,y-r*1.4,x+r*.16,y-r*.16,x+r,y,x+r*.16,y+r*.16,x,y+r*1.4,x-r*.16,y+r*.16],color)
}
export function envelope(g,x,y,s,angle=0) {
  g.save()
  g.translate(x,y)
  g.rotate(angle)
  g.scale(s,s)
  box(g,-13,-8,26,16,1,'#fff4cb','#8b4528',1)
  line(g,[-12,7,0,-2,12,7],'#bf9054',1)
  poly(g,[-13,-8,0,2,13,-8],cream,'#ad7440',1.1)
  circle(g,0,1,2.6,red,'#8c2c1c',.7)
  circle(g,-.65,.2,.8,'#ffbd74')
  g.restore()
}

export function wing(g,x,y,size=1,flip=1,shade=honey) {
  g.save()
  g.translate(x,y)
  g.scale(size*flip,size)
  path(g,'M0 1 Q9 -6 27 -6 Q23 0 18 1 L21 1 Q17 6 12 6 L14 7 Q11 11 3 10 Z',shade,'#703d1f',1.5)
  path(g,'M4 2 L23 -4 L14 1 Z M4 5 L17 2 L10 5 Z M5 8 L11 7 L8 8 Z','#fff0ac')
  g.restore()
}
export function surface(w,h,draw) {
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil(w)
  canvas.height=Math.ceil(h)
  const g=canvas.getContext('2d')
  g.lineJoin=g.lineCap='round'
  draw(g,canvas.width,canvas.height)
  return canvas
}
export const motion = (k,dt) => 1-Math.exp(-k*dt)
