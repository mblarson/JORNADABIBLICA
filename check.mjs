import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const p=await b.newPage({viewport:{width:1366,height:768}})
p.on('pageerror',console.error)
await p.setContent((await import('node:fs')).readFileSync('Origens.html','utf8'))
await p.waitForTimeout(550)
await p.screenshot({path:'desktop.png'})
await p.setViewportSize({width:390,height:844})
await p.screenshot({path:'mobile.png'})
await p.click('#pause')
await p.click('#reset')
await p.evaluate(()=>{let old=window.requestAnimationFrame;window.requestAnimationFrame=f=>old(t=>f(t*6))})
for(let i=0;i<5;i++){
await p.waitForFunction(i=>document.querySelectorAll('.on').length===i+1,i)
console.log(await p.innerText('strong'))
}
await p.screenshot({path:'babel.png'})
await b.close()
