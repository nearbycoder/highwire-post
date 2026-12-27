// The two branches may be delivered in either order. The returned letters
// are sorted by the evening shift, in the order the pouches come in.
export const routes=[
  {
    title:'The Baker’s Mile',from:'Starling',to:'Bellwether',count:4,
    cargo:'A packet of yeast for the bell ringer. The bakery opens at six, come rain or avalanche.',
    advice:'Hold to catch the next brass ring. Let go just as you swing up.',
    favor:'Chain 3 perfect releases',short:'Best chain',lock:'',
  },{
    title:'Trestle Run',from:'Bellwether',to:'Millturn',count:6,
    cargo:'A new tooth for the mill wheel. The old one’s in the mayor’s loaf.',
    advice:'Drop onto a rail for speed. Vault off the lip to skip a low ring.',
    favor:'Grind for 1.2 seconds in all',short:'Rail time',lock:'Deliver to Bellwether',
  },{
    title:'Window Boxes',from:'Bellwether',to:'Pinyon',count:6,
    cargo:'Rose hips for the glasshouse. You’ll smell the town long before you see it.',
    advice:'Follow the rising ribbons of wind. Brush the brass bells for a burst of speed.',
    favor:'Ring 2 brass bells',short:'Bells',lock:'Deliver to Bellwether',
  },{
    title:'Chime Steps',from:'Millturn',to:'Blueglass',count:7,
    cargo:'A tuning fork for the carillon. Someone’s been playing the hour a little flat.',
    advice:'Pump as you pass under the ring. Keep the chain going over the belfry.',
    favor:'Pump 5 swings',short:'Pumps',lock:'Deliver to Millturn',
  },{
    title:'The Frost Line',from:'Pinyon',to:'Blueglass',count:7,
    cargo:'A lens, packed in wool. The astronomers have turned their telescope downhill.',
    advice:'Hold Reel as you cast to take the high rings over the headwind.',
    favor:'Cross 3 midpoints high',short:'High spans',lock:'Deliver to Pinyon',
  },{
    title:'The Night Mail',from:'Blueglass',to:'Lamplight',count:8,
    cargo:'Two sacks of returned letters. An oil stain spreads slowly across the last one.',
    advice:'Moving rings can lift you as they rise. Take their speed with you.',
    favor:'Find 2 red stamps',short:'Stamps',lock:'Finish both roads to Blueglass',
  },{
    title:'Salt in the Post',from:'Lamplight',to:'Gull Point',count:9,
    cargo:'A sea chart for the lighthouse. Someone’s pencilled in a new island.',
    advice:'Cast early in gusts. A spring vault can pull you out of a downdraft.',
    favor:'Chain 7 perfect releases',short:'Best chain',lock:'Deliver to Lamplight',
  },{
    title:'The Long Reply',from:'Gull Point',to:'Highwater',count:14,
    cargo:'An envelope as thin as a leaf, addressed to Ruth in a painstaking hand.',
    advice:'Swing and release at least once in every span to tie the rescue line.',
    favor:'Tie all 14 spans without a fall',short:'Clean knots',lock:'Connect all 7 inland lines',
  },
]

export const notes=[
  ['line','The counter opens','Bellwether sends down a tray of hot rolls by trolley. Your permanent spring spool is fitted. Vault once in midair after every catch or landing.'],
  ['goat','Two fares, four hooves','Nell files the first ticket under “Livestock, travelling alone.” A bundle of undelivered letters has come down on the same car.'],
  ['return','Return to sender','They’re all for Highwater. The address hasn’t changed in fifty years, but the last carrier came home with an empty valley on his map.'],
  ['salt','A crust of salt','There’s sea salt under the flap, and a limp strand of green weed. Highwater sits two miles above the tide. At least, it used to.'],
  ['sister','One for every morning','Nell knows the handwriting. All winter she’s sent her sister Ruth the weather, the price of butter, a joke. She puts the kettle on twice.'],
  [null,'A question in the margin','At the bottom of the sack, a note from Ruth. “Come live above the lamp shop, Nell. I’ve put up a hook for your coat.” Nell folds it small. “I never did say yes.”'],
  ['gone','A light beyond the light','The keeper spots a row of lit windows beyond the reef. The summit has slipped its roots. Nell writes one line, seals it, and gives you all seven spools.'],
]

export const kit=[
  ['Spring spool','Vault once in midair. Each catch or landing winds it again.','vault'],
  ['Long cast','Reach 10% farther. Catch the next ring earlier, even over a gap.','cast'],
  ['Brass governor','Widen the perfect release window on every ring.','tick'],
  ['Twin ratchet','Reel in about 50% faster for a sharper ascent.','reel'],
  ['Clockwork drive','Cut every fare interval by 35% and speed up trolley rides.','train'],
  ['Gum Arabic','Collect red stamps from farther away.','stamp'],
]
export const office=[
  ['Second coach','Double the fare and put an extra car on the line.','train'],
  ['Flywheels','Powered rings launch you faster, even in the braid.','cast'],
  ['Signal lamps','A lantern catches the first fall of each run.','bell'],
  ['Crown service','Faster starts, stronger bells and 20% shorter fare intervals.','flag'],
]
export const jobs=[
  ['Regular','mail',''],
  ['Rush','tick','Beat the clock with no falls. The low road faces a headwind.'],
  ['Night bells','bell','Ring the low bells. Let go near the bottom and ride the rails.'],
  ['Sky mail','cloud','Cross the diamond gates above the gold tip. Hold Reel for the high road.'],
]
export const assistNames=['Classic','Breeze','Guided']
export const assistNotes=[
  'Full speed. You time each catch, pump and release.',
  'More reach, wider timing and a slower flight. You still choose when to let go.',
  'One button. Hold Cast to swing, pump and let go automatically. Works through the rescue.',
]
export const dyes=['Rowan','Juniper','Rosehip','Marigold','Bluebell','Air Mail']
export const two=n=>String(n).padStart(2,'0')
export const clock=t=>{
  const cs=Math.floor(t*100+1e-6)
  return Math.floor(cs/6000)+':'+two(Math.floor(cs/100)%60)+'.'+two(cs%100)
}
export const number=n=>n.toLocaleString('en-US')
export function target(sim,id,j){
  const spans=routes[id].count
  return [routes[id].favor,'No falls · '+sim.par(id,1)+' sec',Math.ceil(spans/2)+' bells',Math.ceil(.75*spans)+' high gates'][j]
}
export const fullText={
  cast:'Hold to cast and swing. Let go on the upswing, in the gold part of the dial. Hold again to catch the next ring.',
  kick:'Tap under a ring to pump. On a roof, rail or trolley, tap to vault. After the first delivery, try it in midair.',
  reel:'Hold on a swing to shorten the silk. Hold as you cast for high rings. Use alone at a served inland platform to board a trolley.',
}
