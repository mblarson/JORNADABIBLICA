import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
async function review(mobile){
 const p=await b.newPage({viewport:mobile?{width:360,height:740}:{width:1366,height:768},isMobile:mobile,hasTouch:mobile})
 const click=s=>mobile?p.tap(s):p.click(s)
 await p.goto('http://localhost:3000')
 await p.addInitScript(()=>localStorage.setItem('jornada:v2:origens',JSON.stringify({read:Array.from({length:9},(_,i)=>'Gênesis '+(i+1)),rewards:['jardim','sementes','chuva','arco'],position:14,target:4,unlocked:4,percent:82})))
 await p.reload();await click('#begin');await p.waitForTimeout(450)
 await click('#read');await click('label');await click('#finish')
 await click('#pause')
 assert.equal(await p.getAttribute('#pause','aria-label'),'Continuar')
 assert(await p.isHidden('#medal'))
 await click('#pause')
 await p.waitForSelector('#panel[open]')
 assert.equal(await p.innerText('#title'),'Uma nova aliança')
 await click('label:last-child');await click('#finish')
 await p.waitForSelector('#award[open]')
 await p.keyboard.press('Escape')
 assert(await p.isEnabled('#next'))
 await click('#reset')
 await p.waitForSelector('#read:enabled')
 assert.equal(await p.innerText('strong'),'O princípio de tudo')
 assert.equal(await p.innerText('#total'),'100%')
 console.log(mobile?'mobile':'desktop','review OK')
}
try{await Promise.all([review(true),review(false)])}finally{await b.close()}
