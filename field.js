import {sound,step} from './sound.js'
import * as T from './node_modules/three/build/three.module.js'
const scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,150),r=new T.WebGLRenderer({alpha:true,antialias:true})
document.body.prepend(r.domElement)
cam.position.set(16.3,23,27.7);cam.lookAt(-.7,0,2.7)
scene.add(new T.HemisphereLight(0xfffaff,0xffe2bc,1.65))
const sun=new T.DirectionalLight(0xfff8de,2.02);sun.position.set(-9,16,7);scene.add(sun)
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFShadowMap
sun.castShadow=true
sun.shadow.intensity=.36
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:48})
sun.shadow.normalBias=.025
scene.fog=new T.Fog(0xb7ecff,42,61)
let seed=19,rand=()=> (seed=seed*16807%2147483647)/2147483647, pick=a=>a[Math.floor(rand()*a.length)]
let blocks=[]
const geo=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),dummy=new T.Object3D()
function box(x,y,z,w,h,d,c){blocks.push([x,y,z,w,h,d,c])}
const windForce={value:1},breeze={value:0},leaf=mat.clone()
leaf.onBeforeCompile=shader=>{
shader.uniforms.clockTime=breeze;shader.uniforms.windForce=windForce
shader.vertexShader='uniform float windForce;uniform float clockTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
#include <begin_vertex>
vec3 base=instanceMatrix[3].xyz;
vec3 worldBase=(modelMatrix*vec4(base,1.)).xyz;
float phase=clockTime*1.9+worldBase.x*.72+worldBase.z*.31;
float sway=sin(phase)+.3*sin(phase*2.2);
float height=max(0.,base.y+position.y*instanceMatrix[1].y);
transformed.x+=windForce*sway*height*(height<.4?.125:.035)/instanceMatrix[0].x;
`)}
function batch(material=mat){
let mesh=new T.InstancedMesh(geo,material,blocks.length)
blocks.forEach(([x,y,z,w,h,d,c],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(c))})
mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);blocks=[];return mesh}
const grass=[0x83bd38,0x89c539,0x86c337,0x87c438],wood=0x94512c
function river(z){return -8.8+Math.round(Math.sin(z*.56)*1.4)*.5}
let flowers=[]
for(let z=-22;z<=18;z++){
let a=river(z)
box(a,-.39,z,2.6,.4,1,0x47c4e3)
for(let i=0;i<4;i++)box(a+rand()*2-1,-.18,z+rand()-.5,rand()*.5,.015,.05,0xa1f3ff)
for(let [l,b] of [[-34,a-1.2],[a+1.2,34]]){
box((l+b)/2,-.65,z,b-l,1,1,0xb07b46);box((l+b)/2,-.1,z,b-l,.2,1,pick(grass))}
for(let j=0;j<84;j++){
let x=rand()*40-20,k=z+rand()-.5
if(Math.abs(x-a)<1.3||(x>-3.5&&x<5.8&&k>-1.45&&k<11))continue
box(x,.013,k,.13+rand()*.34,.025,.13,pick([0x84bb40,0xbcea65,0xd1ec72]))
if(rand()<.11){flowers.push([x,k])}
}}
batch()
for(let [x,k] of flowers){box(x,.11,k,.055,.22,.055,0x509536);box(x,.25,k,.15,.15,.15,pick([0xfffede,0xffc323,0xff7380]))}
function pine(x,z,h){
box(x,h*.22,z,h*.13,h*.44,h*.13,wood)
for(let i=0;i<5;i++){let w=h*(.56-i*.093);box(x,h*(.36+i*.145),z,w,h*.18,w,[0x267657,0x288856,0x3b9c51,0x63b946,0x94d649][i])}}
for(let i=0;i<160;i++)pine(rand()*46-23,-9-rand()*12,2+rand()*6)
for(let i=0;i<60;i++)pine((i%2?1:-1)*(i%2?9:11)+(i%2?1:-1)*rand()*6,rand()*22-10,2+rand()*4)
batch(leaf)
function fence(x,z,n,side=false){
for(let i=0;i<=n;i++){
let a=x+(side?0:i),b=z+(side?i:0)
box(a,.4,b,.18,.8,.18,0xc07b42);box(a,.82,b,.22,.1,.22,0xffce83)
if(i<n)for(let y of [.27,.6])box(a+(side?0:.5),y,b+(side?.5:0),side?.1:1,.14,side?1:.1,0xe7a85e)}}

// Farmhouse
const cream=0xffefbd,red=0xbc3824
function barn(x,z){
box(x,1,z,3,2,2.45,red)
for(let i=-7;i<=7;i++)box(x+i*.2,1,z+1.23,.17,2,.04,0xe3502d)
for(let i of [-1,1]){
box(x+i*1.48,1,z+1.24,.15,2,.14,cream)
box(x+i*.62,.76,z+1.3,.12,1.52,.12,cream)
box(x+1.52,1.12,z+i*.57,.09,.77,.72,cream)
box(x+1.58,1.12,z+i*.57,.06,.59,.55,0x5898b4)}
box(x,.73,z+1.26,1.18,1.46,.11,wood)
box(x,1.5,z+1.3,1.45,.16,.12,cream)
for(let i=-5;i<=5;i++)for(let j of [-1,1])box(x+.095*i,.75+j*i*.118,z+1.34,.14,.15,.06,cream)
for(let i=0;i<9;i++){
box(x,2+i*.15,z,3-i*.35,.18,2.45,red)
for(let j of [-1,1]){
let a=x+j*(1.65-i*.2)
box(a,2+i*.15,z,.29,.21,2.95,i%2?0x334659:0x405471)
box(a,2+i*.15,z+1.49,.28,.21,.13,cream)}}
box(x,2.4,z+1.24,.63,.55,.09,cream);box(x,2.4,z+1.3,.44,.4,.05,0x49322c)
box(x+.95,2.93,z-.65,.44,1,.46,wood);box(x+.95,3.45,z-.65,.6,.2,.61,cream)}
barn(-4.5,-3.9)
for(let z=-10;z<13;z+=.4)for(let x=-4.85;x<-3.6;x+=.4)box(x,.05,z,.41,.08,.41,pick([0xd49951,0xe3a95f,0xdca158]))
for(let x=-4;x<15;x+=.4)box(x,.05,-2.2,.41,.08,1.05,pick([0xd49951,0xe3a95f,0xdca158]))
fence(-7.6,0,2);fence(-7.6,4,2);fence(-7.6,0,4,true);fence(-5.6,0,4,true)
batch()
const sheep=[]
for(let i=0;i<3;i++){
box(0,.52,0,.85,.56,.65,0xfff9df);box(.43,.65,0,.4,.42,.46,0x53352a)
for(let j of [-1,1]){box(.64,.7,j*.13,.05,.08,.07,0xffffff)
for(let k of [-1,1])box(k*.28,.2,j*.21,.12,.4,.12,wood)}
sheep.push(batch())}
for(let x=-1;x<5;x+=.38)for(let z=-6.5;z<-3.2;z+=.38){
let a=((x-2)/2.8)**2+((z+5)/1.65)**2
if(a<1.22)box(x,a<1?.065:.11,z,.39,a<1?.1:.24,.39,a<1?pick([0x29bde7,0x36c8ee,0x4dd6f4]):pick([0xa89476,0xcdbb99]))}
batch()
const ducks=[]
for(let i=0;i<3;i++){
box(0,.25,0,.48,.28,.32,0xfff7d3);box(.18,.44,0,.25,.26,.25,0xfff7d3);box(.35,.43,0,.16,.09,.15,0xff9021)
for(let j of [-1,1]){
box(.25,.49,j*.13,.05,.05,.025,0x332313)
box(-.34,.14,j*.19,.21,.02,.04,0xb8faff)
box(-.53,.14,j*.25,.16,.02,.04,0xb8faff)}
ducks.push(batch())}
for(let [x,z] of [[-7,-4],[-1,-6],[5,-4],[8,3],[-7,7],[6,-7],[-6,12],[8,0]])pine(x,z,3+rand()*2)
batch(leaf)
fence(6,-1,12,true)
batch()
let trees=[],labels=[],width,offset,zoom=1
const petalGeometry=new T.SphereGeometry(1,10,7)
const bloomMaterial=new T.MeshLambertMaterial({flatShading:true,emissive:0x171114})
function flowersAtLevel(level,type){
 const bed=batch(),parts=[]
 const openAt=[5,7,6][type-3],age=(level-2)/13
 const up=new T.Vector3(0,1,0),point=(...xyz)=>new T.Vector3(...xyz)
 function oval(center,axis,w,h,d,color){
  let q=new T.Quaternion().setFromUnitVectors(up,axis.clone().normalize())
  parts.push([new T.Matrix4().compose(center,q,point(w,h,d)),color])
 }
 function stem(a,b,width,color){
  oval(a.clone().lerp(b,.5),b.clone().sub(a),width,a.distanceTo(b)*.55,width,color)
 }
 const positions=[[0,0],[-.79,-.77],[.79,.77],[-.79,.77],[.79,-.77]]
 for(let [k,[x,z]] of positions.entries()){
  if(level<4&&k>0)continue
  const growth=Math.min(1,age*1.25),size=(k===0?1.1:.87)*(.56+.44*age)
  const height=.19+growth*(type===3?1.36:.87)*(k===0?1.12:.86+rand()*.16)
  const root=point(x,.23,z),top=point(x,.23+height,z)
  const stage=level-openAt-(k%3)*.6
  const bloom=Math.min(1,Math.max(0,(stage+1)/(16-openAt)))
  const radial=(angle)=>point(Math.cos(angle),0,Math.sin(angle))
  if(type!==5)stem(root,top,.041,0x368137)
  for(let j=0;j<2+Math.floor(growth*4);j++){
   let dir=radial(j*2.4+k+.6),start=root.clone()
   if(type===3)start.y+=height*(.15+j*.102)
   else start.y+=.035
   dir.y=type===4?1.6:type===5?.65:.3
   let length=(.13+growth*.31)*(type===4?1.75:1)
   dir.normalize()
   oval(start.addScaledVector(dir,length*.48),dir,length*(type===5?.125:.29),length*.56,length*(type===3?.18:.1),[0x389342,0x6ab643,0x459e37][j%3])
  }
  if(type===5){
   for(let j=0;j<1+Math.floor(age*5);j++){
    let v=radial(j*2.4+k).multiplyScalar(j===0?0:.31+.12*rand())
    v.y=height*(j===0?1.12:.69+rand()*.29)
    let tip=root.clone().add(v)
    stem(root,tip,.024,0x407944)
    if(level<5)continue
    v.normalize()
    const rows=2+Math.floor(bloom*5)
    for(let r=0;r<rows;r++){
     let center=tip.clone().addScaledVector(v,r*.098*size)
     let radius=(1-r/rows*.48)*size
     for(let m=0;m<3;m++){
      let ray=radial(m*2.094+r*1.15)
      let pos=center.clone().addScaledVector(ray,.058*radius)
      ray.y=1.05
      oval(pos,ray,.068*radius,.108*radius,.067*radius,stage<0?0x688749:[0x6130bb,0x9546e4,0xb777ff,0xe0acff][Math.min(3,Math.floor(3*r/rows)+(m===1?1:0))])
     }
    }
   }
   continue
  }
  if(stage<0){
   if(level>=openAt-2)oval(top,up,.14*size,.24*size,.14*size,0x78ac36)
   continue
  }
  if(type===3){
   let normal=point(.4,.72,.6).normalize()
   let right=point(.83,0,-.55),vertical=normal.clone().cross(right)
   for(let j=0;j<16;j++){
    let a=j*Math.PI/8
    let dir=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(vertical,Math.sin(a))
    let center=top.clone().addScaledVector(dir,(.16+.17*bloom)*size)
    dir.addScaledVector(normal,.8*(1-bloom))
    oval(center,dir,.094*size,(.14+.096*bloom)*size,.088*size,j%2?0xffb309:0xffe32a)
   }
   oval(top.clone().addScaledVector(normal,.085*size),normal,.235*size,.093*size,.235*size,0x713413)
   oval(top.clone().addScaledVector(normal,.15*size),normal,.156*size,.05*size,.156*size,0x462017)
  }else{
   for(let j=0;j<6;j++){
    let ray=radial(j*Math.PI/3+k)
    let center=top.clone().addScaledVector(ray,(.095+.119*bloom)*size)
    center.y+=size*(j%2?.2:.24)
    ray.multiplyScalar(.1+bloom*(j%2?.68:.35));ray.y=1
    oval(center,ray,.18*size,.31*size,.152*size,[0xf12669,0xff79a0,0xff4387][j%3])
   }
   oval(top.clone().addScaledVector(up,.28*size),up,.12*size,.12*size,.12*size,0xffcf35)
  }
 }
 const blooms=new T.InstancedMesh(petalGeometry,bloomMaterial,parts.length)
 parts.forEach(([matrix,color],i)=>{blooms.setMatrixAt(i,matrix);blooms.setColorAt(i,new T.Color(color))})
 blooms.castShadow=true;bed.add(blooms);return bed
}

const fruitPixels=[
`.........gggg...
.......s.gllg...
.......sggg.....
...ooo..s.ooo...
..orrrroorrrro..
.orhhrrrrrrrrro.
.orhrrrrrrrrrdo.
.orrrrrrrrrrrdo.
.orrrrrrrrrrddo.
.orrrrrrrrrrddo.
..orrrrrrrrddo..
..orrrrrrrdddo..
...orrrrdd ddo...
....odddoddo....
.....ooo.oo.....`,
`......gggg......
......gllgg.s...
........gggs....
......oooo......
....oyyyyyyo....
...oyhhyyyyyo...
..oyhhyyyyyyro..
..oyhyyyyryyro..
.oyyyyyyyyyyrro.
.oyyyyryyyyrdro.
..oyyyyyyyrrro..
..oyyryyyrrrdo..
...oyyyrrrddo...
....orrrdddo....
......oooo......`,
`..ggg......ggg..
..gllgg..ggllg..
...ggglss lggg...
....oooggoo o....
..ooyyyodryyoo..
.oyhhyyrodrryyo.
.oyhyyyrodrrrro.
.oyyyyyrrodrrro.
.orryyrrrodrrdo.
..orrrrrrod ddo..
...orrrrorddo...
....orrrdddo....
.....orrddo.....
......oddo......
.......oo.......`
].map(pattern=>pattern.replaceAll(' ','').split('\n'))
const palettes=[
 [0x80172c,0xff3034,0xb70d25,0xff7054],
 [0x9c4109,0xff8512,0xe75a09,0xffbe14],
 [0xa43452,0xff7887,0xe74d6a,0xffb879]
].map(([o,r,d,y])=>({o,r,d,y,h:0xfff0b7,g:0x16592e,l:0x74ba35,s:0x643018}))
const pixelPaint=new T.MeshBasicMaterial()
function fruitTree(tree,type,level){
 const age=level-[10,11,12][type]
 if(age<0)return tree
 const face=cam.quaternion.clone(),front=new T.Vector3(0,0,1).applyQuaternion(face)
 const centers=[],bits=[],radius=.225+.115*age/(5-type)
 const project=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(face)
 const ray=new T.Raycaster()
 // Find the visible surface of the foliage at each fruit position.
 for(let [x,y] of [[-.62,.17],[.59,.15],[0,-.46],[0,.65],[-1,-.43],[1,-.4],[-.61,.79],[.65,.82]]){
  if(centers.length>=4+age)break
  let origin=project(x,y,6);origin.y+=.42+level*.126
  ray.set(origin,front.clone().negate())
  let hit=ray.intersectObject(tree,false)[0]
  if(!hit)continue
  let center=hit.point.addScaledVector(front,radius*.79)
  centers.push(center)
  const unit=radius/6.25
  fruitPixels[type].forEach((row,v)=>{
   for(let u=0;u<row.length;){
    let end=u+1
    while(row[end]===row[u])end++
    if(row[u]!=='.'){
     let pos=center.clone().add(project(((u+end)/2-8)*unit,(8.5-v)*unit,0))
     bits.push([new T.Matrix4().compose(pos,face,new T.Vector3((end-u+.015)*unit,1.015*unit,unit)),palettes[type][row[u]]])
    }
    u=end
   }
  })
 }
 const pixels=new T.InstancedMesh(geo,pixelPaint,bits.length)
 bits.forEach(([matrix,color],i)=>{pixels.setMatrixAt(i,matrix);pixels.setColorAt(i,new T.Color(color))})
 tree.add(pixels)
 return tree
}
function tree(l,i,type,locked,active){
seed=127+i*111
box(0,.06,0,2.87,.12,2.86,active?0xffea57:locked?0x719f30:0x723c20)
for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)
box(a*.39,.14,b*.39,.39,locked?.06:(a%2?.13:.22),.39,locked?pick([0x94c84b,0x97ca4f]):pick([0x945029,0xb96a36,0xa85b2c]))
if(!l)return batch()
if(l===1){box(0,.37,0,.43,.28,.31,0xf7be64);box(.09,.52,0,.23,.09,.21,cream);return batch(leaf)}
if(type>=3)return flowersAtLevel(l,type)
const h=.42+l*.126
box(0,h/2+.12,0,.09+l*.024,h,.09+l*.024,l<4?0x579531:wood)
let greens=[0x398539,0x5ca92d,0x80c82c,0xafe041]
if(l>=10)greens=[0x207440,0x329144,0x57af34,0x8ed441]
for(let j=0;j<1+Math.floor(l*.55);j++){
let t=j*2.4,d=j?(.24+l*.041):0,x=Math.cos(t)*d,z=Math.sin(t)*d,y=h+.22-(j?.15+j*.065:0)
if(j)for(let k=1;k<=4;k++)box(x*k/5,y-.35+k*.08,z*k/5,.17,.2,.17,l<4?0x529036:wood)
let s=.12+l*.015
for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-1;c<=1;c++){
if(a*a+b*b+c*c*2>4.9+rand()*2)continue
let X=x+a*s,Y=y+c*s,Z=z+b*s
box(X,Y,Z,s*1.01,s*1.01,s*1.01,greens[Math.min(3,c+1+Math.round(rand()))])
if(l>=[6,7,8][type]&&l<[10,11,12][type]&&b>=1&&rand()<.22&&c>=0){
box(X,Y+.06,Z+s*.62,.16,.17,.16,0xff97c8)
box(X,Y+.06,Z+s*.65,.29,.09,.13,0xffd4e3);box(X,Y+.06,Z+s*.99,.078,.078,.08,0xffcf20)
}
}}
return fruitTree(batch(leaf),type,l)}
export function plant(items,choose){
trees.forEach(m=>{scene.remove(m);m.children.forEach(child=>child.dispose());m.dispose()});trees=[];labels=[]
document.querySelector('#labels').replaceChildren()
let mobile=innerWidth<700,cols=mobile?2:4
items.forEach(({name,l,active,type,locked},i)=>{
let x=-2+i%3*3.12,z=Math.floor(i/3)*3.12
let m=tree(l,i,type,locked,active);trees.push(m);m.position.set(x,0,z)
let el=document.createElement('button');el.className='tag'+(active?' active':'');el.innerHTML=l?'<span>'+l+'</span>':'';if(type===5)el.classList.add("lavender");el.append(name);el.onclick=()=>choose(i);document.querySelector('#labels').append(el)
labels.push([el,new T.Vector3(x+(locked?0:.65),.28,z+(locked?0:1.05)),choose])})
resize()}
function draw(){
cam.updateProjectionMatrix();r.render(scene,cam)
labels.forEach(([e,v])=>{let p=v.clone().project(cam);e.style.left=(p.x+1)*50+'%';e.style.top=(1-p.y)*50+'%'})}
function resize(){
let w=innerWidth,h=innerHeight
width=Math.max(w<700?15:18,12.8*w/Math.max(160,h-(w<=850?210:170)))/zoom
offset=(w<=850?57:24)*width/w
cam.left=-width/2;cam.right=width/2;cam.top=width*h/w/2-offset;cam.bottom=-width*h/w/2-offset
r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(w,h);draw()}
export function scale(d){zoom=d?Math.min(1.65,Math.max(.68,zoom+d)):1;resize()}
r.domElement.onclick=e=>{
let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
let m=ray.intersectObjects(trees)[0]?.object
if(m?.parent?.isInstancedMesh)m=m.parent
if(m)labels[0][2](trees.indexOf(m))}
export function effect(i,water,up){
if(up)sound('up')
let m=trees[i],rect=labels[i][0].getBoundingClientRect()
gsap.from(m.scale,{y:.62,duration:.7,ease:'elastic.out(1,.4)',onUpdate:draw})
confetti({origin:{x:(rect.x+rect.width/2)/innerWidth,y:(rect.y-45)/innerHeight},particleCount:up?100:35,spread:76,startVelocity:up?34:19,ticks:65,gravity:.85,colors:up?undefined:water?['#189fff','#bbfaff','#ffffff']:['#ffbc25','#fff280','#93e740'],scalar:.78})}


const actor=new T.Group(),body=new T.Group(),legs=[],arms=[]
scene.add(actor);actor.add(body);actor.position.set(-4.25,0,-1.56)
function part(parent,x,y,z){
let mesh=batch();parent.add(mesh);mesh.position.set(x,y,z);return mesh}
for(let j of [-1,1]){
box(0,-.19,0,.21,.39,.23,0x22539a);box(0,-.39,.04,.22,.15,.31,0x663412)
legs.push(part(actor,j*.13,.46,0))
box(0,-.14,0,.16,.28,.21,0xf78026);box(0,-.35,0,.16,.19,.18,0xffba79)
arms.push(part(body,j*.33,.87,0))
box(j*.12,1.09,.25,.065,.09,.035,0x40251b)
part(body,0,0,0)}
box(0,.67,0,.49,.51,.38,0x3180ce);box(0,1.08,0,.49,.48,.48,0xffba79)
box(0,1.31,0,.97,.11,.9,0xffbe31);box(0,1.48,0,.57,.26,.57,0xffda56)
box(0,1.4,0,.59,.09,.59,0xb74522)
part(body,0,0,0)
box(0,0,0,.47,.39,.42,0x168ecb);box(0,.18,0,.51,.07,.46,0x62e6ff)
for(let j=0;j<5;j++)box(0,j*.06-.06,.26+j*.09,.11,.13,.13,0x48cbff)
box(0,.21,.69,.23,.21,.1,0xbdfaff)
const can=part(body,0,.85,.57)
box(0,0,0,.54,.49,.4,0xffedb6);box(0,.24,0,.62,.09,.44,0xa86525)
box(0,0,.21,.25,.22,.03,0x69b42e)
const sack=part(body,0,.85,.57)
can.visible=sack.visible=false
const stream=Array.from({length:26},()=>{box(0,0,0,.07,.1,.07,0xffffff);let drop=part(actor,0,0,0);drop.visible=false;return drop})
let busy=false,last=0,gust=0
const hens=[],grain=[]
for(let i=0;i<3;i++){
 const coat=[0xfff6d9,0xc96928,0xffcf55][i]
 box(0,.31,0,.46,.4,.35,coat)
 box(.19,.55,0,.28,.28,.28,coat)
 box(.18,.73,0,.15,.12,.1,0xea3424)
 box(.38,.53,0,.13,.08,.12,0xff9c15)
 box(-.25,.45,0,.13,.24,.22,0x513324)
 for(let sign of [-1,1]){
  box(.26,.59,.14*sign,.05,.055,.026,0x302921)
  box(0,.12,.1*sign,.06,.22,.06,0xff9224)
  box(-.03,.32,.18*sign,.26,.21,.06,i===0?0xe4d3b5:0xffa439)
 }
 hens.push(batch())
}
for(let i=0;i<16;i++){
 box(0,0,0,.073,.065,.073,0xffda48)
 let m=batch();m.visible=false;grain.push(m)
}
let route=[],activity='',previous='',pause=4,elapsed=0,drawTime=0,flock=0,swim=0
function rest(){
 route=[];activity='';pause=4;elapsed=0
 grain.forEach(m=>m.visible=false)
 body.rotation.set(0,0,0);body.position.y=0
 for(const limb of [...arms,...legs])limb.rotation.x=0
}
function wander(t,dt){
 const p=actor.position
 if(pause>0){pause-=dt;body.position.y=.023*Math.sin(t*2);body.rotation.y=.18*Math.sin(t);return}
 if(!activity){
  let options=['home','garden','ducks','hens'].filter(a=>a!==previous)
  activity=previous=options[Math.floor(Math.random()*options.length)]
  const x={home:-4.35,hens:-1.94,ducks:2,garden:-4.06}[activity]
  const z={home:-2.15,hens:-2.39,ducks:-2.88,garden:1+Math.random()*8}[activity]
  route=[[p.x,-1.56],[x,-1.56],[x,z]]
 }
 if(route.length){
  let [x,z]=route[0],dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz)
  if(len<=dt*2.65+.001){
   p.set(x,.11,z);route.shift();if(!route.length)sound(activity)
   for(const limb of [...arms,...legs])limb.rotation.x=0
   return
  }
  step();actor.rotation.y=Math.atan2(dx,dz)
  p.x+=dt*2.65*dx/len;p.z+=dt*2.65*dz/len
  p.y=.11+.075*Math.abs(Math.sin(t*9))
  legs.forEach((m,i)=>{m.rotation.x=.58*Math.sin(t*9+i*Math.PI);arms[i].rotation.x=-m.rotation.x*.72})
  return
 }
 elapsed+=dt
 const feed=activity==='ducks'||activity==='hens'
 actor.rotation.y=feed?Math.PI:activity==='home'?.52:1.56
 body.rotation.y=.29*Math.sin(elapsed*2.8)
 if(feed){
  const cycle=elapsed*1.25%1
  arms[1].rotation.x=-.52-1.45*Math.sin(cycle*Math.PI)
  arms[0].rotation.x=-1.1
  body.rotation.x=.19*Math.sin(cycle*Math.PI)
  grain.forEach((m,i)=>{
   const u=Math.max(0,(cycle-.25-i*.009)*1.72)
   m.visible=u>0&&u<1
   m.position.set(p.x-.22+(.22+Math.sin(i*17)*.86)*u,1.1*(1-u)+.58*Math.sin(u*Math.PI)+.14,p.z-.45-u*(.81+.37*Math.cos(i*5)))
  })
 }
 if(elapsed>(feed?4:2.6))rest()
}
function ambient(t){
 const dt=Math.min(.12,t-drawTime);drawTime=t
 if(!busy)wander(t,dt)
 const approach=1-Math.exp(-dt*2)
 flock+=((activity==='hens'&&!route.length?1:0)-flock)*approach
 swim+=((activity==='ducks'&&!route.length?1:0)-swim)*approach
 hens.forEach((m,i)=>{
  let a=t*1.3+i*2
  m.position.set(-2.54+.61*i+.13*Math.sin(a),.018*Math.abs(Math.sin(5*a)),-4.28+.23*Math.cos(a)+flock*.64)
  m.rotation.y=-1.57+.65*Math.sin(a)*(1-flock)
  m.rotation.z=-.58*Math.max(0,Math.sin(a*(flock>.5?5:2)))
 })
}

function life(ms){
requestAnimationFrame(life)
if(ms-last<32)return
last=ms
let t=ms*.001;breeze.value=t+gust*4;windForce.value=1+gust*4
trees.forEach((bed,i)=>{for(const part of bed.children)part.rotation.z=.037*Math.sin(t*1.8+i)+gust*.16*Math.sin(t*11+i)})
ambient(t)
ducks.forEach((duck,i)=>{
let a=t*.46+i*Math.PI*2/3
duck.position.set(2+1.86*Math.cos(a)*(1-swim)+(i-1)*.69*swim,.023*Math.sin(4*t+i),-5+.93*Math.sin(a)*(1-swim)+.97*swim)
duck.rotation.y=Math.atan2(-.93*Math.cos(a)*(1-swim)-swim,-1.86*Math.sin(a)*(1-swim));duck.rotation.z=-swim*.36*Math.max(0,Math.sin(7*t+i))})
sheep.forEach((m,i)=>{
let a=t*.76+i*2
m.position.set(-6.76+.22*Math.sin(a),.012*Math.abs(Math.sin(a*5)),.84+i*1.14+.15*Math.cos(a))
m.rotation.y=.62*Math.sin(a);m.rotation.z=-.14*Math.max(0,Math.sin(1.6*a))})

r.render(scene,cam)}
requestAnimationFrame(life)
export async function perform(i,water,crop){
busy=true;rest()
const {x,z}=trees[i].position,tx=x-1.56
let pos=actor.position
if(zoom>1){zoom=1;resize()}
const move=async (a,b)=>{
let dx=a-pos.x,dz=b-pos.z,len=Math.hypot(dx,dz)
if(len<.01)return
actor.rotation.y=Math.atan2(dx,dz)
await gsap.to(pos,{x:a,z:b,duration:len/6.3,ease:'none',onUpdate(){
step();let phase=(pos.x+pos.z)*4.9
pos.y=.13+Math.abs(Math.sin(phase))*.09
legs.forEach((leg,j)=>{leg.rotation.x=(j?1:-1)*.66*Math.sin(phase);arms[j].rotation.x=-leg.rotation.x*.74})}})}
if(Math.abs(pos.x-tx)>.1){
let lane=pos.z<=-1.55||pos.x< -3.7?-1.56:z+(pos.z>z?1.56:-1.56)
await move(pos.x,lane);await move(tx,lane)}
await move(tx,z+1.24)
pos.y=.12;actor.rotation.y=Math.PI/2+.47;body.rotation.y=0
legs.forEach(m=>m.rotation.x=0)
if(crop!==undefined)return gather(i,crop)
sound(water?'water':'feed')
let tool=water?can:sack
tool.visible=true
let state={v:0}
stream.forEach((m,j)=>m.setColorAt(0,new T.Color(water?(j%2?0x2ecfff:0xb4f9ff):(j%2?0xffc137:0x894019))))
stream.forEach(m=>m.instanceColor.needsUpdate=true)
await gsap.to(state,{v:1,duration:1.38,ease:'none',onUpdate(){
let v=state.v,bend=Math.min(1,v*5,(1-v)*6),wave=Math.sin(v*Math.PI*6)
arms[0].rotation.x=-bend*1.44;arms[1].rotation.x=-bend*(water?1.44:1.38+.73*wave)
body.rotation.x=bend*.13
tool.rotation.x=bend*(water?.68:.32+.19*wave)
tool.position.y=.85+bend*(water?.2:.09*wave)
stream.forEach((m,j)=>{
let t=(v-.18-j*.018)/.34
m.visible=t>=0&&t<=1
if(!m.visible)return
let spread=Math.sin(j*34)
m.position.set(spread*(water?.22:.76)*t,water?.66-.39*t*t:.95+.46*Math.sin(t*Math.PI)-.68*t,(water?1.19:.73)+t*(water?.42:1+Math.cos(j)*.56))
m.scale.y=water?1.5:.8
})}})
tool.visible=false;busy=false
}


function harvestProp(type){
 if(type<3){
  fruitPixels[type].forEach((row,y)=>[...row].forEach((p,x)=>{
   if(p!=='.')box((x-8)*.032,(8-y)*.032,0,.033,.033,.14,palettes[type][p])}))
 }else{
  for(let k=-1;k<=1;k++){
   let x=k*.18,y=.39-Math.abs(k)*.13
   box(x,0,0,.035,.68,.04,0x498839)
   for(let n=0;n<8;n++){
    let a=n*Math.PI/4
    box(x+.105*Math.cos(a),y+Math.sin(a)*(type===5?.21:.11),.02,.1,.13,.12,[0xffce14,0xff5595,0xb976ff][type-3])}
   box(x,y,.09,.14,.14,.1,[0x642f17,0xff94af,0x7836ba][type-3])
  }
  box(0,-.12,0,.47,.1,.13,0xf45135)
 }
 return part(actor,0,0,0)
}
async function gather(i,type){
 sound(type<3?'pick':'cut')
 const fruit=type<3,bed=trees[i],picked=harvestProp(type)
 picked.visible=false
 if(fruit){
  box(0,0,0,.66,.32,.46,0xb26727)
  box(0,.16,0,.72,.07,.52,0xffc363)
  for(let x of [-.22,0,.22])box(x,0,.24,.05,.3,.04,0xffb747)
 }else{
  for(let j of [-1,1]){
   box(j*.085,0,.04,.08,.1,.19,0xe33c24)
   box(j*.061,0,.29,.055,.05,.34,0xd8f3ff)}
 }
 const tool=part(actor,0,.69,.54)
 const state={t:0}
 await gsap.to(state,{t:1,duration:1.85,ease:'none',onUpdate(){
  let t=state.t,reach=Math.min(1,t*3.6,Math.max(0,(.84-t)*2.7)),lift=Math.min(1,Math.max(0,(t-.46)*2.5))
  let end=Math.min(1,(1-t)*7)
  body.rotation.x=reach*(fruit?.12:.76)
  body.position.y=fruit?.26*reach:-.14*reach
  arms[0].rotation.x=fruit?-1.3*end:-1.9*reach
  arms[1].rotation.x=fruit?-2.76*reach:-1.65*reach
  tool.position.set(fruit?-.24:.28,fruit?.67:.76-.43*reach,fruit?.53:.44+.55*reach)
  if(!fruit)tool.scale.x=1+.78*Math.sin(t*39)*reach
  picked.visible=t>.42
  picked.rotation.y=-1.3
  picked.position.set(.18-lift*.4,fruit?1.97-1.03*lift+.36*Math.sin(lift*Math.PI):.49+.79*lift,1.31-.78*lift)
  picked.scale.setScalar(end)
  tool.scale.y=end
  if(fruit)bed.children[0].position.x=.11*Math.sin(t*46)*reach
  else bed.children[0].scale.y=1-.97*lift
  if(t>.73)bed.scale.y=Math.max(.01,(1-t)/.27)
 }})
 for(let m of [tool,picked]){actor.remove(m);m.dispose()}
 arms.forEach(m=>m.rotation.x=0);body.rotation.x=body.position.y=0;busy=false
}
export async function storm(){
 sound('storm')
 busy=true;rest()
 const layer=document.createElement('canvas')
 layer.width=innerWidth;layer.height=innerHeight
 layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:50;width:100vw;height:100vh'
 document.body.append(layer)
 const ctx=layer.getContext('2d'),w=layer.width,h=layer.height
 const rain=Array.from({length:Math.ceil(w*h/1400)},()=>[Math.random()*w,Math.random()*h,Math.random()+.6])
 const power=sun.intensity,state={t:0}
 try{
 await gsap.to(state,{t:1,duration:3.3,ease:'none',onUpdate(){
  let t=state.t,g=Math.min(1,t*6,(1-t)*5)
  gust=g;sun.intensity=power*(1-.78*g)
  ctx.clearRect(0,0,w,h);ctx.globalAlpha=g
  let sky=ctx.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#071436ce');sky.addColorStop(1,'#18355342')
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#c2edffac';ctx.lineWidth=1.6;ctx.beginPath()
  for(let [a,b,v] of rain){
   let x=(a+t*1650*v)%(w+40)-20,y=(b+t*2550*v)%(h+40)-20
   ctx.moveTo(x,y);ctx.lineTo(x+11*v,y+17*v)}
  ctx.stroke()
  for(let [start,x] of [[.23,.29],[.64,.72]]){
   if(t<start||t>start+.09)continue
   ctx.globalAlpha=1-(t-start)/.09
   ctx.fillStyle='#cde9ff66';ctx.fillRect(0,0,w,h)
   ctx.strokeStyle='white';ctx.lineWidth=4;ctx.beginPath()
   ctx.moveTo(x*w,0);ctx.lineTo(x*w-65,h*.2);ctx.lineTo(x*w-23,h*.18);ctx.lineTo(x*w-106,h*.44);ctx.stroke()
  }
 }})
 }finally{busy=false;gust=0;sun.intensity=power;layer.remove()}
}
