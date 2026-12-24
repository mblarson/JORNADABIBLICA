import '@fontsource/pixelify-sans/latin-700.css'
import './style.css'
import {stops,position,trail} from './route'
import {ambient,marker,pilgrim} from './sprites'

const $=s=>document.querySelector(s)
const canvas=$('canvas'),c=canvas.getContext('2d')
const art=new Image()
const pathLayer=document.createElement('canvas')
pathLayer.width=1672
pathLayer.height=941
let cachedLimit=-1
art.src=import.meta.env.BASE_URL+'origens.png'
import {origins} from './world'
import {account} from './account'
import {journey} from './progress'
import {effects,seal} from './effects'

const {stages}=origins
async function startGame(){
const store=await account(restore)
$('#accountTab').onclick=()=>$('#player').click()
$('#player').onkeydown=e=>{if(['Enter',' '].includes(e.key))$('#player').click()}
const game=journey(origins,store)
function restore(next){
 const moved=next.position!==state.position||next.target!==state.target
 Object.assign(state,next)
 if(moved){
  u=next.position
  index=target=next.target
  openOnArrival=false
  if(panel.open)panel.close()
 }
 if(panel.open){
  document.querySelectorAll('#checks input').forEach((box,i)=>{
   box.checked=state.read.includes(stages[index].chapters[i])
  })
  updatePanel()
 }
 hud()
}
const {state}=game
const panel=$('#panel'),award=$('#award'),toast=$('aside')
$('#badge').innerHTML=$('#medal').innerHTML=seal
let t=0,u=state.position,target=state.target,index=target,paused=false,last=performance.now(),dir=1
let camera=position(u),event=-1,start=-100,saved=0,openOnArrival=false,celebrate=false
camera[1]-=130
const busy=()=>u!==stops[target]||t-start<1.55
function resize(){
 canvas.width=innerWidth;canvas.height=innerHeight
 c.imageSmoothingEnabled=false
}
resize()
window.onresize=resize
function hud(){
 const current=stages[target]
 $('#total').textContent=state.percent+'%'
 $('#medal').hidden=!state.rewards.includes(origins.seal)
 $('strong').textContent=current.title
 $('#ref').textContent=current.reference.toUpperCase()+(busy()?'':' · LER')
 $('section').innerHTML=stages.map((_,i)=>'<i class="'+(game.earned(i)?(game.ready(i)?'on':'review'):'')+'"></i>').join('')
 $('#prev').disabled=busy()||target===0
 $('#next').disabled=busy()||target>=state.unlocked
 $('#read').disabled=busy()
 $('#reset').disabled=busy()||target===0
 $('#pause').innerHTML='<svg viewBox="0 0 16 16"><path d="'+(paused?'M3 1v14l11-7z':'M3 2h4v12H3zM10 2h4v12h-4z')+'"/></svg>'
 $('#pause').ariaLabel=paused?'Continuar':'Pausar'
}
function updatePanel(){
 const list=stages[index].chapters,n=game.count(list)
 const percent=Math.round(n/list.length*100)
 $('.meter span').style.width=percent+'%'
 $('#summary').textContent=n+' de '+list.length+' capítulos · '+percent+'%'
 $('#finish').disabled=!game.ready(index)
 $('#finish').textContent=game.earned(index)?'Concluir revisão':'Finalizar etapa'
 hud()
}
function read(){
 if(busy())return
 const stage=stages[index]
 $('#title').textContent=stage.title
 $('#reference').textContent=stage.reference.toUpperCase()
 $('#context').textContent=stage.context
 $('#checks').replaceChildren()
 for(const chapter of stage.chapters){
  const label=document.createElement('label'),box=document.createElement('input')
  box.type='checkbox'
  box.checked=state.read.includes(chapter)
  box.onchange=()=>{game.mark(index,chapter,box.checked);updatePanel()}
  label.append(box,chapter)
  $('#checks').append(label)
 }
 updatePanel()
 panel.showModal()
 panel.scrollTop=0
}
function persist(){
 state.position=u
 state.target=target
 game.save()
 saved=t
}
window.addEventListener('pagehide',persist)
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()})
function go(n,open=false){
 if(busy()||n<0||n>state.unlocked)return
 if(n===index)return read()
 target=n
 paused=false
 openOnArrival=open
 persist()
 hud()
}
$('#finish').onclick=()=>{
 const result=game.finish(index)
 if(!result)return
 panel.close()
 paused=false
 event=index
 start=t
 celebrate=result.complete
 target=state.target
 toast.textContent=result.complete?'Origens concluído!':result.fresh?'Etapa concluída!':'Revisão concluída!'
 if(game.earned(4)&&!result.complete){
  const pending=stages.findIndex((_,i)=>!game.ready(i))
  toast.textContent='Falta revisar '+stages[pending].reference
  target=pending
  openOnArrival=true
  persist()
 }
 toast.hidden=false
 hud()
}
$('#close').onclick=()=>panel.close()
$('#medal').onclick=()=>award.showModal()
$('#back').onclick=()=>award.close()
$('#read').onclick=read
$('#pause').onclick=()=>{paused=!paused;hud()}
$('#prev').onclick=()=>go(target-1)
$('#next').onclick=()=>go(target+1)
$('#reset').onclick=()=>go(0)
function hit(e){
 const p=new DOMPoint(e.offsetX,e.offsetY).matrixTransform(c.getTransform().inverse())
 return stops.findIndex((v,i)=>{
  const [x,y]=position(v)
  return i<=state.unlocked&&Math.abs(p.x-x)<65&&p.y>y-(i===index?180:60)&&p.y<y+55
 })
}
canvas.onclick=e=>go(hit(e),true)
canvas.onpointermove=e=>canvas.style.cursor=!busy()&&hit(e)>=0?'pointer':'default'
hud()
function frame(now){
 const dt=paused?0:Math.min(.08,(now-last)/1000)
 last=now;t+=dt
 const age=t-start
 if(age>=1.55&&!toast.hidden){
  toast.hidden=true
  hud()
  if(celebrate){award.showModal();celebrate=false}
 }
 let delta=age<1.55?0:stops[target]-u
 if(delta){
 const [x,y]=position(u),[a,b]=position(u+.001)
 const speed=dt*.135/Math.max(.055,Math.hypot(a-x,b-y))
 if(Math.abs(a-x)>.025)dir=Math.sign((a-x)*delta)
 u+=Math.sign(delta)*Math.min(speed,Math.abs(delta))
 if(Math.abs(stops[target]-u)<.0001){
  u=stops[target];index=target;delta=0
  persist();hud()
  if(openOnArrival){openOnArrival=false;read()}
 }else if(t-saved>.4)persist()
 }
 let [x,y]=position(u)
 let w=canvas.width,h=canvas.height,s=Math.max(h/941,w/1672,Math.min(w/480,h/(w>h?941:780)))
 const offset=(i,size,max,p)=>{
 camera[i]+=(p-camera[i])*(1-Math.exp(-dt*5))
 return Math.round(Math.max(size-max*s,Math.min(0,size/2-camera[i]*s)))
 }
 c.setTransform(s,0,0,s,offset(0,w,1672,x),offset(1,h,941,y-130))
 c.drawImage(art,0,0)
 ambient(c,t)
 effects(c,t,state.rewards,event,age,x,y)
 if(cachedLimit!==state.unlocked){
  cachedLimit=state.unlocked
  const layer=pathLayer.getContext('2d')
  layer.clearRect(0,0,1672,941)
  trail(layer,stops[cachedLimit])
 }
 c.drawImage(pathLayer,0,0)
 stops.forEach((v,i)=>marker(c,...position(v),game.earned(i)||i===index&&!delta,i===index&&!delta,i<=state.unlocked))
 pilgrim(c,x,y,t,delta,dir)
 requestAnimationFrame(frame)
}
art.decode().then(()=>requestAnimationFrame(frame))

}
startGame()
if(import.meta.env.PROD&&location.protocol!=='file:'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('/sw.js').catch(()=>console.warn('Cache offline indisponível'))
}
