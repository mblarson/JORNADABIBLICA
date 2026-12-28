const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2})

export function readingProgress(read,total){
 const percent=100*read/total
 return {percent,label:number.format(percent)+'%',count:number.format(read)+' de '+number.format(total)+' capítulos'}
}

export function mountProgress(containers,total){
 const bars=Array.from(containers,box=>{
  box.innerHTML='<div class="journey-stats"><span>Bíblia</span><span class="chapters"></span><b></b></div><div class="journey-track" role="progressbar" aria-label="Leitura da Bíblia" aria-valuemin="0" aria-valuemax="100"><div class="journey-fill"></div></div>'
  return {box,track:box.querySelector('.journey-track'),fill:box.querySelector('.journey-fill'),count:box.querySelector('.chapters'),label:box.querySelector('b')}
 })
 let previous
 return (read,reduce)=>{
  if(previous===read)return
  const initial=previous===undefined
  previous=read
  const {percent,label,count}=readingProgress(read,total)
  const animate=!reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  for(const {box,track,fill,count:chapters,label:badge} of bars){
   badge.textContent=label
   chapters.textContent=count
   track.setAttribute('aria-valuenow',String(Number(percent.toFixed(2))))
   track.setAttribute('aria-valuetext',label+' · '+count)
   box.classList.toggle('complete',read===total)
   fill.style.transitionDuration=animate?'520ms':'0ms'
   fill.style.width=percent+'%'
   if(animate&&box.getClientRects().length){
    if(initial&&read)fill.animate([{width:'0%'},{width:percent+'%'}],{duration:780,easing:'ease-out'})
    else if(read){
     fill.getAnimations().filter(a=>a.id==='shine').forEach(a=>a.cancel())
     fill.animate([{filter:'brightness(1)'},{filter:'brightness(1.55)'},{filter:'brightness(1)'}],{id:'shine',duration:500})
    }
    badge.getAnimations().forEach(animation=>animation.cancel())
    badge.animate([{transform:'scale(1)'},{transform:'scale(1.15)',color:'#fff'},{transform:'scale(1)'}],{duration:420})
   }
  }
 }
}
