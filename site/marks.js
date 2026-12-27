// Small original linocut motifs used on the atlas, tickets and controls.
const paths={
  sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 5q6 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
  settings:'M4 7h6m4 0h6M4 17h11m4 0h1 M14 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0m5 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  play:'M6 4v16l14-8Z',
  pause:'M8 5v14M16 5v14',
  next:'M3 12h17m-7-7 7 7-7 7',
  prev:'M21 12H4m7-7-7 7 7 7',
  close:'M5 5l14 14m0-14L5 19',
  mail:'M3 5h18v14H3zM3 6l9 7 9-7M3 18l6-6m12 6-6-6',
  vault:'M4 16Q4 3 17 8m-3-5 4 5-5 4M2 20h19',
  reel:'M3 17q4 4 9 0t9 0M12 13V3m-5 5 5-5 5 5',
  cast:'M7 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M7 8v7a6 6 0 0 0 12 0v-4l-4 4',
  repeat:'M4 11a8 8 0 1 1 1.8 6M4 5v6h6',
  kit:'M3 8h18v12H3zM9 8V4h6v4M3 11l9 3 9-3m-9 2v3',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16',
  stamp:'M4 3h16q-2 2 0 4-2 2 0 4-2 2 0 4-2 2 0 6H4q2-4 0-6 2-2 0-4 2-2 0-4 2-2 0-4ZM9 8h6v8H9z',
  check:'M4 12l5 5 11-12',
  tick:'M12 5a8.5 8.5 0 1 0 .1 0M12 9v5l3 1m-5-13h4m-2 0v3m7 2 1-2',
  flag:'M5 21V4q3-2 7 0t7 0v10q-3 2-7 0t-7 0',
  bell:'M4 17l2-4V9a6 6 0 1 1 12 0v4l2 4H4zm6 3q2 2 4 0M12 2v1',
  cloud:'M17 18H7a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5 3.8 3.8 0 0 1-1 7.5Z',
  star:'M12 2l2.7 6.3L22 9l-5.4 5 1.6 7-6.2-3.7L5.8 21l1.6-7L2 9l7.3-.7z',
  lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4m-4 4v2',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  cup:'M3 8h14v5q0 6-7 6t-7-6ZM17 9h2a3 3 0 0 1 0 6h-2M3 22h14M7 2v2m5-2v2',
  train:'M2 4h20M7 4l3 4h4l3-4M4 9h16v11H4zM4 15h16m-8-6v6',
  needle:'M12 2a10 10 0 1 0 .01 0M8 16l2-6 6-2-2 6Z',
  down:'M4 9l8 8 8-8',
  plus:'M4 12h16m-8-8v16',
  minus:'M4 12h16',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  drop:'M3 6h18M6 6q0 5 6 9l2 4M10 10l3-4m3 5 4-2M4 14l-2 2',
  video:'M3 4h18v16H3zM10 9l5 3-5 3z',
  coffee:'M4 6h14l-2 15H6zM3 6h16M5 3h12',
}
export function icon(name,fill=false) {
  return '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(name==='pause'?4:1.95)+'" fill="'+(fill?'currentColor':'none')+'"><path d="'+paths[name]+'"/></svg>'
}
export function stamp(id) {
  return '<i class="stamp" style="--sx:'+(id%4)*100/3+'%;--sy:'+Math.floor(id/4)*100+'%" aria-hidden="true"></i>'
}
export const wing='<svg viewBox="0 0 116 50" class="wing" aria-hidden="true" fill="currentColor"><path d="M2 4q21 6 41 6l-7 8Q11 19 2 4m7 12q11 5 27 5v7Q17 28 9 16m11 12q7 3 16 3v5q-10 0-16-8M114 4q-21 6-41 6l7 8q25 1 34-14m-7 12q-11 5-27 5v7q19 0 27-12M96 28q-7 3-16 3v5q10 0 16-8"/><rect x="36" y="11" width="44" height="30" rx="3" fill="#fff8dc" stroke="currentColor" stroke-width="3"/><path d="M37 12l21 16 21-16M37 40l15-15m27 15L64 25" stroke="currentColor" stroke-width="2.5" fill="none"/><circle cx="58" cy="27" r="5" fill="#c83d20"/></svg>'
export const coffee='<a class="coffee" href="https://buymeacoffee.com/nearbycoder" target="_blank" rel="noopener noreferrer">'+icon('cup')+' Buy Me a Coffee</a>'
export const brand='<span class="brand">Highwire <em>Post</em></span>'
