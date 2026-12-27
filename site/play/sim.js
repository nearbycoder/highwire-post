import { layout, K } from './layout.js'
export { K }

// The game has one instance and holds three disjoint allocations for its life.
// Numeric arrays are kept in Blood's layout and copied only for a save.
function view(memory, ptr, name) {
  const data = { ptr }
  for (const [key, type, offset, count] of layout[name].fields) {
    const address = ptr + offset
    if (layout[type]) {
      data[key] = Array.from({length: count}, (_, i) => view(memory, address + i * layout[type].size, type))
    } else {
      const array = type === 'i32' ? Int32Array : Float64Array
      let v = new array(memory.buffer, address, count)
      const access = () => {
        if (!v.length) v = new array(memory.buffer, address, count)
        return v
      }
      if (count !== 1) Object.defineProperty(data, key, { get: access, enumerable: true })
      else Object.defineProperty(data, key, {
        enumerable: true,
        get: () => access()[0],
        set: value => { access()[0] = value }
      })
    }
  }
  return data
}

export async function boot(bytes) {
  if (!bytes) {
    const response = await fetch(new URL('game.wasm', import.meta.url))
    if (!response.ok) throw new Error('The post office could not load the game.')
    bytes = await response.arrayBuffer()
  }
  const {instance} = await WebAssembly.instantiate(bytes)
  const e = instance.exports
  e.__wasm_call_ctors?.()
  function allocate(name) {
    const size = layout[name].size
    const ptr = e.blood_alloc(size,16) >>> 0
    if (!ptr) throw Error('Allocation failed')
    new Uint8Array(e.memory.buffer, ptr, size).fill(0)
    return view(e.memory, ptr, name)
  }
  const book = allocate('Ledger'), run = allocate('Flight'), course = allocate('Course')
  const a = book.ptr, b = run.ptr, c = course.ptr
  const sim = {
    book, run, course, items: [],
    open: id => Boolean(e.hp_open(a, id)),
    price: e.hp_price, par: e.hp_par,
    fit: id => Boolean(e.hp_fit(a, id)),
    weave: id => Boolean(e.hp_weave(a, id)),
    unwind: () => Boolean(e.hp_unwind(a)),
    finish: () => Boolean(e.hp_finish(a)),
    service: seconds => e.hp_service(a, seconds),
    resume: relay => Boolean(e.hp_resume(a, b, c, relay)),
    assist: mode => e.hp_assist(b, mode),
    period: id => e.hp_period(a, id),
    speed: () => e.hp_speed(a),
    progress: () => e.hp_progress(b), goal: id => e.hp_goal(id),
    quote: id => e.hp_quote(a,id), permit: id => Boolean(e.hp_permit(a,id)),
    expand: id => Boolean(e.hp_expand(a,id)), target: () => e.hp_target(b),
    measure: () => e.hp_measure(b),
    wire: (id, x) => e.hp_wire(a, id, x),
    height: (p, t = run.time) => e.hp_height(p.ptr, t),
    dock: () => e.hp_dock(b,c),
    step: buttons => e.hp_step(a, b, c, buttons),
    start(id, express = false, assist = 0) {
      if (!e.hp_start(a, b, c, id, +express, assist)) return false
      sim.items = course.pieces.slice(0, course.count)
      return true
    },
  }
  return sim
}
