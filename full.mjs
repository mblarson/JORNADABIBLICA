import {chromium} from 'playwright'
import {worlds} from './library.js'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 p.on('pageerror',e=>console.error(e))
 await p.addInitScript(()=>localStorage.setItem('jb-prefs',JSON.stringify({music:0,fx:0,reduce:true})))
 await p.goto('http://localhost:3000')
 await p.click('#begin')
 await p.waitForTimeout(600)
 for(const w of worlds){
  await p.waitForFunction(t=>document.querySelector('#region').textContent===t,w.title)
  const count=await p.evaluate(async expected=>{
   const $=s=>document.querySelector(s)
   const until=async f=>{
    for(let i=0;i<300;i++){if(f())return;await new Promise(r=>requestAnimationFrame(r))}
    throw Error('Estado inesperado '+$('strong').textContent)
   }
   let n=0
   for(const title of expected){
    await until(()=>!$('#read').disabled&&$('strong').textContent===title)
    $('#read').click()
    if(!$('#panel').open||!$('#finish').disabled)throw Error(title)
    for(const box of document.querySelectorAll('#checks input')){box.click();n++}
    if($('#finish').disabled)throw Error(title)
    $('#finish').click()
   }
   await until(()=>$('#award').open)
   if($('#total').textContent!=='100%')throw Error('Percentual')
   $('#back').click()
   return n
  },w.stages.map(s=>s.title))
  assert.equal(count,Object.keys(w.keys).length)
  console.log(w.title,count)
 }
 await p.waitForSelector('#download')
 console.log('Jornada OK')
}finally{await b.close()}
