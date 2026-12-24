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
 await p.waitForSelector('#login')
 await p.click('#login')
 assert.match(await p.innerText('#connection'),/offline/)
 assert(!await p.isVisible('#begin'))
 console.log('Sem sessão, o cache offline mantém o jogo bloqueado')
}finally{await b.close()}
