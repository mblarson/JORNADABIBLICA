import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const p=await browser.newPage({viewport:{width:390,height:844}})
p.setDefaultTimeout(9000)
p.on('pageerror',e=>console.error(e))
const base='http://localhost:3199/'
const user={id:'00000000-0000-4000-8000-000000000001',aud:'authenticated',email:'ana@example.org',user_metadata:{full_name:'Ana'}}
let oauth=false,logout=false,row
await p.route('https://jbtest.supabase.co/**',async route=>{
 const request=route.request(),url=new URL(request.url())
 const send=data=>route.fulfill({json:data,headers:{'access-control-allow-origin':'*'}})
 if(url.pathname.endsWith('authorize')){
  oauth=url.searchParams.get('provider')==='google'&&!!url.searchParams.get('code_challenge')
  return route.fulfill({status:302,headers:{location:base+'?code=mock'}})
 }
 if(url.pathname.endsWith('/token'))return send({user,access_token:'mock.token.value',refresh_token:'refresh',token_type:'bearer',expires_in:3600})
 if(url.pathname.endsWith('/user'))return send(user)
 if(url.pathname.endsWith('/logout')){logout=true;return send({})}
 if(url.pathname.endsWith('jb_worlds')){
  if(request.method()==='GET')return send(row?[row]:[])
  row={revision:1,...row,...request.postDataJSON()}
  return send([row])
 }
 return send([])
})
try{
 await p.goto(base)
 await p.click('#begin');await p.waitForTimeout(400)
 await p.click('#read');await p.check('#checks input');await p.click('#close')
 await p.click('#accountTab');await p.click('#login')
 await p.waitForFunction(()=>document.querySelector('#identity').textContent.includes('ana@'))
 assert(oauth)
 if(!await p.isVisible('#import'))await p.click('#accountTab')
 await p.click('#import')
 await p.waitForFunction(()=>document.querySelector('#import').hidden);await p.waitForTimeout(950)
 await p.waitForFunction(()=>document.querySelector('#connection').textContent==='Sincronizado')
 assert(row.chapters['GEN.1'].done)
 await p.reload()
 await p.click('#begin');await p.waitForTimeout(400)
 await p.waitForFunction(()=>document.querySelector('#total').textContent==='9%')
 await p.click('#accountTab')
 assert.equal(await p.innerText('#identity'),user.email)
 await p.click('#logout')
 await p.waitForFunction(()=>!document.querySelector('#login').hidden)
 assert(logout)
 console.log('OK Google PKCE simulado, importação, gravação, sessão, logout')
}finally{await browser.close()}
