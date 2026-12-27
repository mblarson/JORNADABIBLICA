// Native 44 × 64 pixel grid. Cache poses so the map only blits one bitmap.
const poses = new Map()
const ink='#100e17', orange='#ff7600', gold='#ffca00', white='#fffdf9'
function pose(frame, walking, cheering, shine) {
 const key = [frame,walking,cheering,shine].join('/')
 if (poses.has(key)) return poses.get(key)
 const sprite=document.createElement('canvas')
 sprite.width=48
 sprite.height=68
 const c=sprite.getContext('2d')
 c.translate(24,4)
 function box(color,x,y,w,h){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
 }
 // Scan at pixel centers to keep diagonals crisp at every game zoom.
 function shape(color,...points){
  const ys=points.filter((_,i)=>i%2)
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   const xs=[]
   for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
    const a=points[i+1], b=points[j+1]
    if((a>y)!==(b>y))xs.push(Math.round(points[i]+(y+.5-a)*(points[j]-points[i])/(b-a)))
   }
   xs.sort((a,b)=>a-b)
   for(let i=0;i<xs.length;i+=2)box(color,xs[i],y,xs[i+1]-xs[i],1)
  }
 }
 const stride=[0,3,5,3,0,-3,-5,-3][frame]
 const bob=walking?Math.abs(stride)>>1:frame>=4?1:0
 for(const side of [-1,1]){
  c.save()
  c.scale(side,1)
  const foot=walking?side*stride:0
  const lift=walking?Math.max(0,side*[4,3,0,-3,-4,-3,0,3][frame]):0
  shape(ink,2,40,6,40,8+foot,56-lift,4+foot,56-lift)
  c.translate(foot,-lift)
  if(walking && side===-1){ c.translate(14,0); c.scale(-1,1) }
  shape(ink,2,52,10,52,12,56,16,58,17,62,15,64,2,64,1,62)
  shape(orange,3,53,9,53,11,57,15,59,15,61,3,61)
  box(white,3,61,12,1)
  box(white,4,55,2,5)
  box(white,6,58,3,2)
  box(ink,7,54,3,1)
  box(ink,8,56,3,1)
  box(white,11,59,4,1)
  c.restore()
 }
 c.translate(0,-bob)
 for(const side of [-1,1]){
  c.save()
  c.scale(side,1)
  shape(ink,6,5,20,13,20,37,0,48,0,42,15,34,15,16,6,11)
  shape(orange,7,7,19,14,19,36,0,46,0,44,16,35,16,15,7,10)
  c.restore()
 }
 const tip=[-7,-5,-4,-5,-7,-8,-9,-8][frame]
 shape(ink,tip,0,tip+5,0,1,4,5,10,6,18,9,14,14,21,16,29,14,36,9,42,0,47,-10,42,-15,35,-16,27,-14,20,-10,15,-9,20,-5,14,-4,7)
 shape(orange,tip+2,2,tip+5,2,0,6,4,12,5,22,9,17,13,24,14,31,11,37,0,45,-9,40,-14,32,-13,23,-11,20,-9,24,-4,16,-2,9)
 shape(gold,tip+5,6,1,12,2,20,0,26,8,22,12,29,9,37,0,44,-10,38,-12,29,-7,24,-7,29,-2,20,0,14)
 shape(orange,-6,29,6,26,9,31,4,36,-4,36)
 // Smile, sunglasses and crossed gloves
 shape(ink,-7,29,6,29,3,33,0,34,-4,33)
 shape(white,-5,30,4,30,2,32,-2,32)
 box(ink,-2,34,4,1)
 box(ink,-15,22,30,2)
 for(const side of [-1,1]){
  c.save()
  c.scale(side,1)
  shape(ink,0,22,2,20,12,20,13,22,11,28,4,28,1,26)
  shape('#24232c',2,22,11,22,10,26,4,26)
  shape(shine?white:'#646572',7,22,9,22,6,26,4,26)
  if(cheering){
   shape(ink,6,35,12,34,19,27,22,30,14,39,6,40)
   box(ink,16,23,7,8)
   box(white,17,24,5,5)
   box(ink,19,24,1,2)
  }else{
   shape(ink,-3,38,10,36,13,33,15,35,13,40,6,42,-3,40)
   shape(ink,0,38,4,35,9,35,12,38,9,41,3,41)
   shape(white,0,38,4,36,8,36,10,38,8,40,4,40)
   box('#afacbc',6,39,1,1)
  }
  c.restore()
 }
 poses.set(key,sprite)
 return sprite
}

export function drawPenteca(c,t,walk,cheer){
 const frame=Math.floor(t*(walk?16:8))%8
 const image=pose(frame,!!walk,!!cheer,t%4>3.75)
 c.imageSmoothingEnabled=false
 c.drawImage(image,-48,-134,96,136)
}
