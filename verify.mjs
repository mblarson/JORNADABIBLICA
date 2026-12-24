import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
async function run(mobile){
 const viewport=mobile?{width:390,height:844}:{width:1366,height:768}
 const p=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
 const name=mobile?'phone':'wide'
 p.on('pageerror',e=>console.error(e))
 p.setDefaultTimeout(17000)
 const click=selector=>mobile?p.tap(selector):p.click(selector)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('jornada:v2:origens')))
 await p.goto('http://localhost:3000');await click('#begin')
 await p.waitForTimeout(500)
 await p.screenshot({path:name+'.png'})
 assert(await p.isDisabled('#next'))
 const coords=mobile?[195,549]:[211,500]
 await (mobile?p.touchscreen.tap(...coords):p.mouse.click(...coords))
 for(let i=0;i<5;i++){
  if(i)await click('#read')
  await p.waitForSelector('#panel[open]')
  assert(await p.isDisabled('#finish'))
  const boxes=p.locator('input')
  assert.equal(await boxes.count(),[2,3,3,2,1][i])
  await boxes.first().check()
  if(!i){
   await p.reload();await click('#begin');await p.waitForTimeout(450);await click('#read')
   assert(await boxes.first().isChecked())
   assert(await p.isDisabled('#finish'))
   await p.waitForTimeout(350)
   await p.screenshot({path:name+'-panel.png'})
  }
  for(let j=1;j<await boxes.count();j++)await boxes.nth(j).check()
  await click('#finish')
  if(i===0){
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('jornada:v2:origens')).position>0)
   await p.reload();await click('#begin');await p.waitForTimeout(450)
  }
  await p.waitForSelector('#read:enabled')
  console.log(name,i,(await state()).percent)
  if(i===0){
   await click('#prev');await click('#read')
   await boxes.first().uncheck()
   await p.reload();await click('#begin');await p.waitForTimeout(450)
   assert(await p.isEnabled('#next'))
   await click('#read');assert(!await boxes.first().isChecked())
   await boxes.first().check();await click('#close');await click('#next')
  }
 }
 await p.waitForSelector('#award[open]')
 await p.waitForTimeout(500)
 await p.screenshot({path:name+'-award.png'})
 await p.keyboard.press('Escape')
 await p.reload();await click('#begin');await p.waitForTimeout(450)
 assert.equal((await state()).position,14)
 assert.equal((await state()).read.length,11)
 assert.equal((await state()).rewards.length,6)
 await click('#medal')
 await p.waitForSelector('#award[open]')
 await click('#back');await click('#read');await click('#finish');await click('#back');await p.waitForFunction(()=>document.querySelector('#region').textContent==='A Terra da Promessa');console.log(name,'OK')
}
try{await Promise.all([run(false),run(true)])}finally{await browser.close()}
