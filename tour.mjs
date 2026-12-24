import {chromium} from 'playwright'
import {worlds} from './library.js'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('screens',{recursive:true})
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const errors=[]
try{
for(const [name,width,height] of [['mobile',390,844],['desktop',1366,768]]){
 const p=await b.newPage({viewport:{width,height},isMobile:name==='mobile',hasTouch:name==='mobile'})
 p.setDefaultTimeout(4500)
 p.on('pageerror',e=>{errors.push(e.message);if(errors.length<4)console.log(e.message)})
 await p.goto('http://localhost:3000')
 const click=id=>name==='mobile'?p.tap('#'+id):p.click('#'+id)
 const shot=async id=>{await p.waitForTimeout(510);await p.screenshot({path:'screens/'+name+id+'.png'})}
 await shot('home')
 await click('explore');await shot('atlas')
 await click('read');await p.waitForSelector('#atlas:text("Mapa")')
 await click('read');await p.check('#checks input');await p.check('#checks label:nth-child(2) input');await click('finish')
 await p.waitForTimeout(2000);await click('skip');await p.waitForSelector('#read:enabled')
 assert.equal(await p.innerText('strong'),'A queda da humanidade')
 await p.addInitScript(worlds=>{
  for(const w of worlds){
   const state={read:Object.keys(w.keys),unlocked:w.stages.length-1,target:0,position:0,percent:100,rewards:[...w.stages.map(s=>s.reward),w.seal],dates:{}}
   localStorage.setItem('jornada:v2:'+(w.i?w.id:'origens'),JSON.stringify(state))
  }
 },worlds)
 await p.reload();await click('explore')
 for(let i=0;i<14;i++){
  if(i)await click('next')
  await click('read')
  await p.waitForSelector('#atlas:text("Mapa")')
  assert.equal(await p.innerText('#region'),worlds[i].title)
  await shot(String(i+1).padStart(2,'0'))
  await click('read');await p.waitForSelector('#panel[open]');await click('close')
  if(i<13){await click('atlas');await p.waitForSelector('#atlas:text("Região")')}
 }
 await click('menu');await shot('journal');await click('end');await p.click('#book button')
 await p.waitForSelector('#download')
 const dl=p.waitForEvent('download');await click('download');assert.equal((await dl).suggestedFilename(),'Jornada-Biblica.png')
 console.log(name,'OK')
 await p.close()
}
assert.deepEqual(errors,[])
}finally{await b.close()}
