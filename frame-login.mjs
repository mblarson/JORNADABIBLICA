import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const ctx=await browser.newContext()
 await ctx.route('https://**/auth/v1/authorize**',r=>r.fulfill({body:'OAuth',contentType:'text/plain'}))
 const p=await ctx.newPage()
 p.on('console',e=>{if(e.text().includes('Unsafe attempt')) console.log('Top navigation denied')})
 await p.goto('http://localhost:3000/')
 await p.setContent('<iframe sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" src="/celular.html"></iframe>')
 const game=p.frameLocator('iframe').frameLocator('iframe')
 await game.locator('#begin').click();await p.waitForTimeout(400)
 await game.locator('#accountTab').click({timeout:5000})
 await game.locator('#login').click()
 await p.waitForTimeout(900)
 console.log(await game.locator('#connection').innerText(),ctx.pages().length)
 if(process.argv.includes('--verify')){
  const url=new URL(ctx.pages().at(-1).url())
  if(url.pathname!='/auth/v1/authorize'||url.searchParams.get('provider')!=='google'||!url.searchParams.get('code_challenge')||url.searchParams.get('redirect_to')!=='http://localhost:3000/')throw Error('OAuth failed')
 }
}finally{await browser.close()}
