// The atlas and game share one tiny souvenir. It is cosmetic, and the
// entire mountain post remains playable even with no browser storage.
export const passportKey='nearby.highwire-post.atlas.v1'
export function postmarks(storage=()=>window.localStorage) {
  try {
    const v=Number(storage().getItem(passportKey))
    if(Number.isInteger(v)&&v>=0&&v<=7)return v
  } catch {}
  return 0
}
export function fileMark(id,known=0,storage=()=>window.localStorage) {
  const value=known|postmarks(storage)|(1<<id)
  try{storage().setItem(passportKey,String(value))}catch{}
  return value
}
