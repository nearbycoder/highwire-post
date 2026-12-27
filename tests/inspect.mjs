import {createRequire} from 'node:module'
const axePath=createRequire(import.meta.url).resolve('axe-core/axe.min.js')

export async function inspect(page){
  if(!(await page.evaluate(()=>!!window.axe)))await page.addScriptTag({path:axePath})
  await page.evaluate(()=>document.fonts.ready)
  const violations=await page.evaluate(async()=>{
    const result=await window.axe.run(document,{runOnly:{type:'tag',values:[
      'wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'
    ]},resultTypes:['violations']})
    return result.violations.map(v=>[v.id,v.nodes.map(n=>[n.target.join(' '),n.failureSummary])])
  })
  return violations
}
