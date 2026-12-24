import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
 for(const [width,height] of [[390,844],[1366,768]]){
 const p=await b.newPage({viewport:{width,height}})
 await p.addInitScript(()=>{
 const native=CanvasRenderingContext2D.prototype.drawImage
 window.draws=0
 CanvasRenderingContext2D.prototype.drawImage=function(...args){
 if(this.canvas===document.querySelector('body>canvas')&&args[0].tagName==='IMG'&&(args.length===3||args[5]===0))window.draws++
 return native.apply(this,args)
 }
 })
 await p.goto('http://localhost:3000')
 await p.click('#begin')
 await p.waitForTimeout(800)
 const measure=()=>p.evaluate(async()=>{
  const a=performance.now(),n=window.draws
  await new Promise(r=>setTimeout(r,3000))
  return {fps:+((window.draws-n)*1000/(performance.now()-a)).toFixed(1),mapas:performance.getEntriesByType('resource').filter(r=>r.name.includes('/maps/')).length}
 })
 console.log(width,'Origens',await measure())
 await p.click('#atlas');await p.waitForSelector('#atlas:text("Região")')
 console.log(width,'Atlas',await measure())
 await p.close()
 }
}finally{await b.close()}
