import {createClient} from '@supabase/supabase-js'
import {replica,remote} from './sync.js'
import {localStore} from './storage.js'

const $=s=>document.querySelector(s)
const url=import.meta.env.VITE_SUPABASE_URL
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const guest=localStore('origens',warn)
function warn(){$('#warning').hidden=false}
const status=text=>$('#connection').textContent=text
function configured(){
 if(!url||!key||!url.startsWith('https://')||!key.startsWith('sb_publishable_')||key.includes('REPLACE_ME'))return false
 try{return new URL(url).origin===url.replace(/\/$/,'')}catch{return false}
}
export async function account(apply){
 const dialog=$('#account')
 $('#player').onclick=()=>dialog.showModal()
 $('#dismiss').onclick=()=>dialog.close()
 if(!configured()){
  status('Modo local · Supabase não configurado')
  return guest
 }
 const client=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}})
 const returning=new URLSearchParams(location.search).has('code')
 const {data:{session},error}=await client.auth.getSession()
 const user=session?.user
 let active=true
 client.auth.onAuthStateChange((event,next)=>{
  if(next?.user?.id!==user?.id){
   active=false
   setTimeout(()=>location.reload(),0)
  }
 })
 if(!user){
  status(error||location.search.includes('error=')?'Falha no login. Tente novamente.':'Progresso neste navegador')
  $('#login').hidden=false
  const login=$('#login')
  const standalone=new URL('/#entrar',location.origin)
  login.onclick=async()=>{
   if(self!==top){
    const tab=window.open('about:blank','_blank')
    if(tab){
     tab.opener=null
     tab.location.replace(standalone.href)
     status('Continue o login e a jornada na nova aba.')
    }else{
     status('A prévia bloqueou a nova aba. Abra o jogo no navegador para entrar.')
    }
    const link=document.createElement('a')
    link.href=standalone.href
    link.target='_blank'
    link.rel='noopener'
    link.textContent='Abrir login em outra aba'
    $('#connection').append(document.createElement('br'),link)
    return
   }
   if(!navigator.onLine)return status('Você está offline. Reconecte para entrar.')
   try{
    sessionStorage.setItem('jb-login-check','1')
    sessionStorage.removeItem('jb-login-check')
    localStorage.setItem('jb-login-check','1')
    localStorage.removeItem('jb-login-check')
   }catch{
    return status('Permita o armazenamento de dados deste site para entrar.')
   }
   login.disabled=true
   status('Abrindo o Google…')
   try{
    const {data,error}=await client.auth.signInWithOAuth({
     provider:'google',options:{redirectTo:location.origin+'/',skipBrowserRedirect:true}
    })
    if(error||!data.url)throw error
    location.assign(data.url)
   }catch{
    login.disabled=false
    status('Não foi possível iniciar o login do Google. Abra o jogo em uma aba normal e tente novamente.')
   }
  }
  if(self===top&&location.hash==='#entrar'){
   history.replaceState(null,'',location.pathname)
   if(!dialog.open)dialog.showModal()
   login.click()
  }
  return guest
 }
 $('#identity').textContent=user.email||user.id
 $('#logout').hidden=false
 $('#logout').onclick=async()=>{
  try{
   const {error}=await client.auth.signOut({scope:'local'})
   if(error)throw error
  }catch{status('Não foi possível sair. Reconecte e tente novamente.')}
 }
 const cache=localStore('cloud:'+new URL(url).host+':'+user.id+':origens',warn)
 const store=replica(remote(client,user),cache,crypto.randomUUID(),status,value=>{if(active)apply(value)})
 const sync=()=>{if(active)store.sync()}
 const imported=localStore('import:'+cache.key,warn)
 const local=guest.load()
 if(local&&imported.load()!==JSON.stringify(local)&&(local.read.length||local.rewards.length||local.unlocked)){
  $('#import').hidden=false
  if(returning&&!dialog.open)dialog.showModal()
  $('#import').onclick=()=>{
   if(!active)return
   store.importGuest(local)
   if(cache.load())imported.save(JSON.stringify(local))
   $('#import').hidden=true
   sync()
  }
 }
 $('#refresh').hidden=false
 $('#refresh').onclick=sync
 window.addEventListener('online',sync)
 window.addEventListener('offline',()=>status('Offline · sincronização pendente'))
 window.addEventListener('focus',sync)
 window.addEventListener('storage',e=>{
  if(active&&e.key===cache.key&&e.newValue)store.receive(JSON.parse(e.newValue))
 })
 setInterval(()=>{if(!document.hidden)sync()},15000)
 setTimeout(sync,0)
 return store
}
