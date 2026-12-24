import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto('http://localhost:3000/')
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await p.context().setOffline(true)
 await p.reload()
 await p.click('#read')
 await p.check('input')
 await p.reload()
 await p.click('#read')
 assert(await p.isChecked('input'))
 console.log('Offline OK')
}finally{await b.close()}
