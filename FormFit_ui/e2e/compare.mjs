import { chromium } from 'playwright-core'
import { createRequire } from 'node:module'
import fs from 'node:fs'
const browser=await chromium.launch()
fs.mkdirSync('test-results',{recursive:true})
for(const site of ['form-fit-blue','resize-photo-seven']){
 const origin='https://'+site+'.vercel.app'
 const p=await browser.newPage()
 const data={}
 try{
 await p.goto(origin,{waitUntil:'domcontentloaded',timeout:45000})
 await p.waitForTimeout(2500)
 data.head=await p.evaluate(()=>({
 title:document.title,description:!!document.querySelector('meta[name=description]')?.content,
 canonical:document.querySelector('link[rel=canonical]')?.href,h1:document.querySelectorAll('h1').length,
 manifest:document.querySelector('link[rel=manifest]')?.href,sw:!!navigator.serviceWorker.controller,
 search:document.querySelectorAll('input[type=search]').length,links:document.links.length,
 jsBytes:performance.getEntriesByType('resource').filter(r=>r.initiatorType==='script'&&r.name.startsWith(location.origin)).reduce((n,r)=>n+r.encodedBodySize,0)
 }))
 data.widths={}
 for(const width of [320,390,768,1024,1440,1920]){
 await p.setViewportSize({width,height:850});await p.waitForTimeout(200)
 data.widths[width]=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 }
 try{
 await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
 data.axe=await p.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.length]))
 }catch{data.axe='unverified'}
 await p.context().setOffline(true)
 try{
 await p.reload({waitUntil:'domcontentloaded',timeout:9000})
 await p.waitForTimeout(800)
 data.offline=(await p.locator('body').innerText()).slice(0,60)
 }catch{data.offline='reload failed'}
 await p.context().setOffline(false)
 if(site==='form-fit-blue'){
 await p.goto(origin+'/articles',{waitUntil:'domcontentloaded'})
 await p.locator('h1').first().waitFor()
 data.articles=await p.locator('h1').first().innerText()
 }
 }catch(e){data.error=e.message.slice(0,120)}
 console.log(site,JSON.stringify(data))
 fs.writeFileSync('test-results/'+site+'-comparison.json',JSON.stringify(data,null,2))
 await p.context().close()
}
await browser.close()
