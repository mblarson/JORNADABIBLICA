import {origins} from './world.js'
import {stops} from './route.js'
export const worldId='GEN-ORIGINS'
const stages=origins.stages
const ids=['GEN-BEGIN','GEN-FALL','GEN-FLOOD','GEN-COVENANT','GEN-BABEL']
const rewards=[...stages.map(s=>s.reward),origins.seal]
const rewardIds=['garden','seeds','rain','rainbow','tower','seal-origins']
const names=stages.flatMap(s=>s.chapters)
const chapterId=name=>'GEN.'+name.split(' ').at(-1)
export const empty=()=>({chapters:{},completed_stages:[],unlocked_stages:[ids[0]],rewards:[],travel:null})
const union=(a,b)=>[...new Set([...a,...b])].sort()
const newest=(a,b)=>!a?b:!b?a:a.clock>b.clock||a.clock===b.clock&&a.device>b.device?a:b
export function merge(a,b){
 const chapters={...a.chapters}
 for(const [id,v] of Object.entries(b.chapters))chapters[id]=newest(chapters[id],v)
 return {chapters,travel:newest(a.travel,b.travel),
  rewards:union(a.rewards,b.rewards),completed_stages:union(a.completed_stages,b.completed_stages),
  unlocked_stages:union(a.unlocked_stages,b.unlocked_stages)}
}
export function decode(doc){
 const read=names.filter(n=>doc.chapters[chapterId(n)]?.done)
 const unlocked=Math.max(0,...doc.unlocked_stages.map(id=>ids.indexOf(id)))
 const target=Math.max(0,Math.min(unlocked,ids.indexOf(doc.travel?.target)))
 const position=Math.max(0,Math.min(stops[unlocked],Number(doc.travel?.position)||0))
 return {read,unlocked,target,position,percent:Math.round(read.length*100/names.length),
  rewards:rewards.filter((_,i)=>doc.rewards.includes(rewardIds[i])||ids[i]&&doc.completed_stages.includes(ids[i]))}
}
// Registra apenas campos alterados. Ausência de marcação não equivale a desmarcar.
export function change(doc,previous,next,device,importing=false){
 const patch=empty()
 const clock=Math.max(Date.now(),1+(doc.travel?.clock||0),...Object.values(doc.chapters).map(v=>v.clock+1))
 for(const name of names){
  const done=next.read.includes(name)
  if(importing?!done:previous.read.includes(name)===done)continue
  patch.chapters[chapterId(name)]={done,clock,device}
 }
 patch.unlocked_stages=ids.slice(0,next.unlocked+1)
 rewards.forEach((key,i)=>{
  if(next.rewards.includes(key)){
   patch.rewards.push(rewardIds[i])
   if(ids[i])patch.completed_stages.push(ids[i])
  }
 })
 if(importing?!doc.travel&&(next.position||next.target):
    previous.target!==next.target||previous.position!==next.position){
  patch.travel={target:ids[next.target],position:next.position,clock,device}
 }
 return merge(doc,patch)
}
