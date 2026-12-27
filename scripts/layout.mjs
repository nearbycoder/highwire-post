// Compile the deliberately small @repr(C) vocabulary in post/layout.blood
// into a read-only description for the zero-copy web host.
import { readFile, writeFile } from 'node:fs/promises'
const src = await readFile(new URL('../post/layout.blood', import.meta.url), 'utf8')
const align = (n, a) => Math.ceil(n / a) * a
const types = { f64: { size: 8, align: 8 }, i32: { size: 4, align: 4 } }
const rows = []
for (const [, name, body] of src.matchAll(/pub struct (\w+) \{\n([^]*?)\n\}/g)) {
  let size = 0
  let boundary = 1
  const fields = []
  for (const line of body.trim().split('\n')) {
    const m = line.trim().match(/^(\w+): \[?(\w+)(?:; (\d+)\])? = /)
    if (!m || !types[m[2]]) throw Error('Unknown Blood field ' + line)
    const [, field, type, count] = m
    const t = types[type]
    size = align(size, t.align)
    fields.push(`    ['${field}', '${type}', ${size}, ${count || 1}]`)
    size += t.size * (Number(count) || 1)
    boundary = Math.max(boundary, t.align)
  }
  size = align(size, boundary)
  types[name] = { size, align: boundary }
  rows.push(`  ${name}: { size: ${size}, fields: [\n${fields.join(',\n')}\n  ] }`)
}
const constants = {}
for (const file of ['lib', 'routes', 'silk']) {
  const text = await readFile(new URL(`../post/${file}.blood`, import.meta.url), 'utf8')
  for (const [, name, value] of text.matchAll(/pub const (\w+): \w+ = ([.\d]+)/g))
    constants[name] = Number(value)
}
const js = `// Generated from post/*.blood by scripts/layout.mjs. Do not edit by hand.
export const layout = {
${rows.join(',\n')}
}
export const K = Object.freeze(${JSON.stringify(constants, null, 2)})
`
await writeFile(new URL('../site/play/layout.js', import.meta.url), js)
