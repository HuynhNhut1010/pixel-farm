// Edit cost to change wallet deductions and growth to change plant XP.
const CARE = {
  water: { cost: 1, growth: 1, label: 'Water' },
  feed:  { cost: 5, growth: 5, label: 'Fertilize' }
}
import {sound,volume} from './sound.js'
import {plant,scale,effect,perform,storm} from './field.js'
lucide.createIcons()
const $=s=>document.querySelector(s),on=(id,f)=>$('#'+id).onclick=f,key='pixelGarden3',levels=[0,5,15,30,50,75,105,140,180,230,290,360,440,530,630],lv=p=>levels.filter(n=>p>=n).length
import {openFarm} from './cloud.js'
const storage=await openFarm(key, snapshot=>{data=JSON.parse(snapshot);render()})
let data=JSON.parse(storage.read()||'null')||{g:0,classes:[{name:'Class 5A • Demo',sel:5,students:['Minh Anh','Gia Bảo','Khánh Linh','Đức Huy','Ngọc Hà','Tuấn Kiệt','An Nhiên','Hoàng Nam'].map((name,i)=>({name,points:[120,250,48,165,70,315,95,200][i]}))}]}
const legacyLabels={"Oải hương": "Lavender", "Táo": "Apple", "Cam": "Orange", "Đào": "Peach", "Hướng dương": "Sunflower", "Tưới nước": "Water", "Bón phân": "Fertilize", "Mua đất": "Buy land", "Mua": "Buy", "Gieo": "Plant", "Thu hoạch": "Harvest", "Giáo viên thưởng": "Teacher award", "Bão · −5 tăng trưởng mỗi cây": "Storm · −5 XP per plant", "Đổi": "Exchange", "lấy hạt": "for a seed of", "quả": "fruit", "bông": "flower", "Kẹo dẻo": "Gummies", "Bánh quy": "Cookies", "Kẹo mút": "Lollipop", "Bánh gạo": "Rice crackers", "Sô-cô-la": "Chocolate"}
for(const cls of data.classes){
 if(cls.name==="Lớp 5A • Mẫu")cls.name="Class 5A • Demo"
 for(const rule of cls.rules||[])if(rule.gifts.join("|")==="Kẹo dẻo|Bánh quy|Sticker|Kẹo mút|Bánh gạo|Sô-cô-la")rule.gifts=rule.gifts.map(g=>legacyLabels[g]||g)
}
let c,s,start,timer
const dialog=$('dialog'),body=$('section')
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,1900)}
function btn(parent,label,f){let b=document.createElement('button');b.textContent=label;if(label.includes('Lavender'))b.classList.add('lavender');b.onclick=f;parent.append(b);return b}
function modal(title){dialog.close();$('h2').textContent=title;body.replaceChildren();dialog.showModal()}
function ask(title,val,fn){modal(title);let input=document.createElement('input');input.maxLength=60;input.value=val;body.append(input);let ok=btn(body,'Save',()=>{if(input.value.trim()){if(fn(input.value.trim())!==false)render()}});ok.className='green';input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(!e.repeat)ok.click()}};input.select();input.focus()}

const species=['🍎 Apple','🍊 Orange','🍑 Peach','🌻 Sunflower','🌷 Tulip','Lavender']
const prices=[3,5,7,2,3,4],land=[0,15,25,40,60,90,125,165,210,260,320,390],rates=[3,4,5,1,2,3]
function fresh(){return {slots:[0],plots:[null],seeds:[1,0,0,0,0,0],at:0}}
function init(a){
if(!a.farm){
a.farm=fresh()
if(a.points>0){a.farm.seeds[0]=0;a.farm.plots[0]={type:0,xp:(lv(a.points)-1)*3}}
a.earned=a.points
}
a.farm.stock??=species.map(()=>0)
a.farm.slots??=a.farm.plots.map((_,i)=>i)}
function level(p){return p?Math.min(15,1+Math.floor(p.xp/rates[p.type])):0}
function stage(p){
let l=level(p)
if(!p)return 'Empty plot'
if(l===1)return 'Seeds'
if(l===2)return 'Sprouting'
if(l===15)return 'Harvest'
if(p.type>=3)return l>=[5,7,6][p.type-3]?'Blooming':'Growing'
return l>=[10,11,12][p.type]?'Fruiting':l>=[6,7,8][p.type]?'Flowering':l>=4?'Branching':'Seedling'}
let f,plot
function trade(label,delta,change,silent=false){
if(s.points+delta<0){alert('Need another '+(-delta-s.points)+' points.');return false}
s.undo={farm:structuredClone(f),points:s.points,earned:s.earned}
change();s.points+=delta
if(delta>0)sound('award')
else if(label.startsWith('Buy land'))sound('land')
else if(label.startsWith('Buy')||label.startsWith('Exchange'))sound('buy')
else if(label.startsWith('Plant'))sound('seed')
else if(label.startsWith('Harvest'))sound('collect');if(delta>0)s.earned+=delta
;(s.log??=[]).unshift({label,delta,time:Date.now()})
render();if(!silent)toast(label+(delta?' · '+(delta>0?'+':'')+delta+' points':''));return true}
function historyLabel(label){
 return Object.entries(legacyLabels).reduce((text,[old,name])=>text.replaceAll(old,name),String(label).replaceAll('🪻 ',''))
}
function render(){
dialog.close();c=data.classes[data.g];c.rules??=rules();c.students.forEach(init);s=c.students[c.sel];f=s?.farm;plot=f?.plots[f.at]
try{storage.save(JSON.stringify(data))}catch{alert('Save failed. Please export a backup.')}
let g=$('#garden');g.replaceChildren();data.classes.forEach((a,i)=>g.add(new Option(a.name,i)));g.add(new Option('+ New class','new'));g.value=data.g
let farmer=$('#farmer');farmer.replaceChildren();c.students.forEach((a,i)=>farmer.add(new Option(a.name,i)));farmer.value=c.sel
farmer.onchange=()=>{c.sel=+farmer.value;render()}
$('#wallet').textContent=s?''+s.points+' points   ·   '+f.plots.length+'/12 plots':'No farmers yet'
$('#storm').disabled=!f?.plots.some(p=>p?.xp>0)
$('#rewards').disabled=$('#award').disabled=!s
plant(s?Array.from({length:land.length},(_,i)=>{
let j=f.slots.indexOf(i),p=f.plots[j],locked=j<0
return {name:locked?'+ '+land[f.plots.length]+' pts':p?species[p.type]:'＋ Plant',l:level(p),active:f.at===j,type:p?.type,locked}
}):[],i=>{
if(!f.slots.includes(i)){
let price=land[f.plots.length]
modal('Expand farm')
body.append('This plot costs '+price+' points. You have '+s.points+' points.')
btn(body,'Buy land · '+price+' points',()=>trade('Buy land',-price,()=>{f.slots.push(i);f.at=f.plots.push(null)-1})).disabled=s.points<price
return}
f.at=f.slots.indexOf(i);render();if(!plot)shop()
})
let info=$('#info');info.replaceChildren();document.querySelectorAll('footer button').forEach(b=>b.hidden=!s)
if(!s){btn(info,'+ Add first student',()=>$('#add').click());return}
let l=level(plot),rate=plot?rates[plot.type]:1
info.innerHTML='<b>'+(plot?species[plot.type]:'Plot '+(f.slots[f.at]+1))+'</b> '+(plot?'· Level '+l+'/15':'')+'<progress max="100" value="'+(l===15?100:plot?100*(plot.xp%rate)/rate:0)+'"></progress><small>'+stage(plot)+(plot&&l<15?' · '+(rate-plot.xp%rate)+' XP to next level':!plot?' · Choose a seed':' · Ready')+'</small>'
if(plot?.type===5)info.firstChild.classList.add('lavender')
$('#water').disabled=$('#feed').disabled=!plot||l===15
$('#shop').textContent=l===15?'Harvest':!plot?'Plant':'Seeds'
}
function shop(){
modal('Seed shop')
let note=document.createElement('small')
note.textContent='Balance: '+s.points+' pts. '+(plot?'Select an empty plot to plant. ':'')+Object.values(CARE).map(a=>a.label+' costs '+a.cost+' pts and adds '+a.growth+' XP.').join(' ')+' Harvest at level 15 for one fruit or flower. Exchange it for seeds or prizes in Rewards.'
body.append(note)
species.forEach((name,i)=>{
let row=document.createElement('div');row.className='row';body.append(row)
let buy=btn(row,name+' · Buy '+prices[i]+' pts',()=>{if(trade('Buy '+name,-prices[i],()=>f.seeds[i]++))shop()})
buy.disabled=s.points<prices[i]
let sow=btn(row,'Plant ('+f.seeds[i]+')',()=>trade('Plant '+name,0,()=>{f.seeds[i]--;f.plots[f.at]={type:i,xp:0}}))
sow.style.width='38%';sow.disabled=!!plot||!f.seeds[i];if(!sow.disabled)sow.className='green'
let detail=document.createElement('small');detail.textContent=rates[i]+' XP per level · '+(i<3?'Fruit at level '+(10+i):'Blooms at level '+[5,7,6][i-3]);body.append(detail)
})}
async function action(animation,apply){
 if(document.body.inert)return
 document.body.inert=true
 $('#toast').hidden=true
 try{await animation();apply()}finally{document.body.inert=false}
}
on('shop',()=>{
 if(level(plot)!==15)return shop()
 const i=plot.type
 return action(()=>perform(f.slots[f.at],false,i),()=>trade('Harvest '+species[i]+' · +1 '+unit(i),0,()=>{f.stock[i]++;f.plots[f.at]=null},true))
})
on('storm',()=>action(storm,()=>trade('Storm · −5 XP per plant',0,()=>{
 for(const crop of f.plots)if(crop)crop.xp=Math.max(0,crop.xp-5)
},true)))
on('award',()=>ask('Add points for '+s.name,'10',v=>{let n=Number(v);if(!Number.isSafeInteger(n)||n<=0||n>1000000){alert('Enter a whole number from 1 to 1,000,000.');return false}trade('Teacher award',n,()=>{})}))
async function care(id){
 const {cost,growth,label}=CARE[id]
 if(document.body.inert||!plot||level(plot)>=15)return
 if(s.points<cost)return alert('You need '+(cost-s.points)+' more points.')
 const before=level(plot),water=id==='water'
 await action(()=>perform(f.slots[f.at],water),()=>{
  if(trade(label+' +'+growth+' XP',-cost,()=>plot.xp+=growth))effect(f.slots[f.at],water,level(plot)>before)
 })
}
for(const [id,a] of Object.entries(CARE)){
 const button=$('#'+id)
 button.lastChild.textContent=' '+a.label+' · '+a.cost
 button.title='Spend '+a.cost+' pts for +'+a.growth+' growth XP'
 on(id,()=>care(id))
}
on('close',()=>dialog.close())
on('plus',()=>scale(.1));on('minus',()=>scale(-.1));on('home',()=>scale(0))
function create(){ask('Create class','',name=>data.g=data.classes.push({name,sel:0,students:[]})-1)}
$('#garden').onchange=e=>{let v=e.target.value;if(v==='new'){e.target.value=data.g;create()}else{data.g=+v;render()}}
on('add',()=>ask('Student name','',name=>c.sel=c.students.push({name,points:0})-1))
on('rank',()=>{modal('Leaderboard · '+c.name);[...c.students].sort((a,b)=>b.earned-a.earned).forEach((a,i)=>btn(body,(i+1)+'. '+a.name+' · '+a.earned+' points earned',()=>{c.sel=c.students.indexOf(a);render()}));if(!s)body.append('No students in this class yet.')})
on('edit',()=>{modal(s.name);btn(body,'Rename',()=>ask('Student name',s.name,n=>s.name=n))
if(s.undo)btn(body,'Undo last action',()=>{Object.assign(s,s.undo);delete s.undo;s.log.shift();sound('undo');render()})
btn(body,'Delete student',()=>{if(confirm('Delete '+s.name+' and all their points?')){c.students.splice(c.sel,1);c.sel=0;render()}})
for(let a of s.log||[]){let p=document.createElement('p');p.textContent=historyLabel(a.label)+' ('+a.delta+') · '+new Date(a.time).toLocaleString('en-US');body.append(p)}})
on('settings',()=>{modal('Farm settings');storage.controls(body,btn);btn(body,'🎁 Prize wheel settings',configure).className='yellow';btn(body,'New class',create);btn(body,'Rename class',()=>ask('Class name',c.name,n=>c.name=n))
btn(body,'Export JSON backup',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)]));a.download='VuonDiem.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)})
btn(body,'Import JSON as new classes',()=>{let input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=async()=>{try{
let raw=JSON.parse(await input.files[0].text()),list=(raw.classes||[raw.data||raw]).map(a=>({name:String(a.name||'Imported class'),sel:0,rules:rules(a.rules),students:a.students.map(b=>{if(typeof b.name!=='string'||!Number.isSafeInteger(b.points)||b.points<0)throw Error();if(b.farm){
let {plots,seeds,at,slots,stock}=b.farm
if(stock!==undefined&&(!Array.isArray(stock)||stock.length!==6||stock.some(x=>!Number.isSafeInteger(x)||x<0)))throw Error()
if(slots&&(!Array.isArray(slots)||slots.length!==plots.length||new Set(slots).size!==slots.length||slots.some(n=>!Number.isInteger(n)||n<0||n>=land.length)))throw Error()
if(!Array.isArray(plots)||plots.length>land.length||!Number.isInteger(at)||at<0||at>=plots.length||!Array.isArray(seeds)||seeds.length!==6||seeds.some(n=>!Number.isSafeInteger(n)||n<0)||plots.some(p=>p!==null&&(!Number.isInteger(p.type)||!species[p.type]||!Number.isSafeInteger(p.xp)||p.xp<0)))throw Error()}
return {name:b.name,points:b.points,farm:b.farm,earned:Number.isSafeInteger(b.earned)?b.earned:b.points,log:Array.isArray(b.log)?b.log.filter(x=>Number.isSafeInteger(x?.delta)):[]}})}))
if(!list.length)throw Error();data.g=data.classes.length;data.classes.push(...list);render()}catch{alert('Invalid file')}};input.click()})
if(data.classes.length>1)btn(body,'Delete current class',()=>{if(confirm('Delete the entire class '+c.name+'?')){data.classes.splice(data.g,1);data.g=0;render()}})
if(!storage.online)body.append('Data is saved in this browser. Export a backup before clearing browser data.')})
const defaultGifts=['Gummies','Cookies','Sticker','Lollipop','Rice crackers','Chocolate']
function rules(list){
if(list===undefined)return species.map(()=>({cost:5,gifts:[...defaultGifts]}))
if(!Array.isArray(list)||list.length!==6||list.some(x=>!Number.isSafeInteger(x.cost)||x.cost<1||x.cost>999||!Array.isArray(x.gifts)||x.gifts.length<2||x.gifts.length>12||x.gifts.some(g=>typeof g!=='string'||!g.trim()||g.length>40)))throw Error()
return list}
function element(parent,tag,text,cls){
let e=document.createElement(tag)
if(cls)e.className=cls
if(text!=null)e.textContent=text
parent.append(e);return e}
function selector(i,change){
let list=element(body,'select',null,'cropSelect')
list.setAttribute('aria-label','Crop')
species.forEach((name,j)=>list.add(new Option(name,j)))
list.value=i;list.onchange=()=>change(+list.value);return list}
function configure(){
modal('Prize wheel settings')
let draft=structuredClone(c.rules),idx=0
element(body,'small','Class '+c.name+' · Choose a crop to edit. Each slice has equal odds.')
selector(0,i=>{idx=i;load()})
let label=element(body,'label','Items of this crop per spin')
let count=element(label,'input');count.type='number';count.min=1;count.max=999
let names=element(body,'label','Prizes · 2–12 lines, up to 40 characters each')
let gifts=element(names,'textarea');gifts.rows=7
let status=element(body,'small','')
function load(){count.value=draft[idx].cost;gifts.value=draft[idx].gifts.join('\n');status.textContent=''}
function update(){draft[idx]={cost:Number(count.value),gifts:gifts.value.split('\n').map(x=>x.trim()).filter(Boolean)};status.textContent=''}
count.oninput=gifts.oninput=update;load()
btn(body,'Copy to all 6 crops',()=>{draft=species.map(()=>structuredClone(draft[idx]));status.textContent='Copied. Select Save to apply.'})
btn(body,'Save settings',()=>{
try{rules(draft)}catch{return status.textContent='Each crop needs 1–999 items per spin and 2–12 valid prize names.'}
sound('save');c.rules=draft;render();toast('Wheel saved for '+c.name)}).className='green'}
function unit(i,n=1){return i<3?'fruit':n===1?'flower':'flowers'}
function inventory(){
modal('Harvest inventory')
element(body,'small',s.name+' · Choose a crop to exchange for seeds or spin for a prize.')
species.forEach((name,i)=>{
let n=f.stock[i],cost=c.rules[i].cost
let b=btn(body,'',()=>wheel(i))
element(b,'b',name+' × '+n,i===5?'lavender':'')
element(b,'span',n>=cost?Math.floor(n/cost)+(n<2*cost?' spin ›':' spins ›'):n+' / '+cost+'  ›','balance')
if(n>=cost)b.classList.add('green')})
btn(body,'🎁 Prize history',historyGifts).className='yellow'}
function historyGifts(){
modal('Prizes for '+s.name)
btn(body,'‹ Harvest inventory',inventory)
let wins=(s.log||[]).filter(x=>x.win===true)
if(!wins.length)element(body,'p','No prizes yet.')
for(let a of wins){element(body,'b',historyLabel(a.label));element(body,'small',new Date(a.time).toLocaleString('en-US'))}}
function wheel(i){
modal('Lucky wheel')
let {cost,gifts}=c.rules[i],n=gifts.length,step=360/n
let back=btn(body,'‹ Inventory · '+species[i]+' × '+f.stock[i],inventory)
let holder=element(body,'div',null,'wheelFrame'),disc=element(holder,'div',null,'disc')
let colors=['#ffd468','#9be6bd','#ffae99','#9adbff','#ffeca2','#e4bcff']
disc.style.background='conic-gradient('+gifts.map((g,j)=>colors[j===n-1&&j%6===0?3:j%6]+' '+j*step+'deg '+(j+1)*step+'deg').join(',')+')'
gifts.forEach((g,j)=>{
let a=(j+.5)*step
let e=element(disc,'div',g.length>14?g.slice(0,12)+'…':g,'slice')
e.title=g;e.style.transform='rotate('+(a-90)+'deg)'
if(a>180)e.style.setProperty('--flip','180deg')
let name=element(e,'span',g.length>14?g.slice(0,12)+'…':g);e.firstChild.remove()})
element(holder,'div','★','hub')
let result=element(body,'div',s.name+' · '+cost+' '+unit(i,cost)+' per spin','prize')
result.setAttribute('aria-live','polite')
let spin=btn(body,'Spin now · '+cost+' '+unit(i,cost),()=>{
if(spin.disabled||f.stock[i]<cost)return
let j=Math.floor(Math.random()*n),gift=gifts[j]
let entry={label:species[i]+' · '+gift+' (−'+cost+' '+unit(i,cost)+')',delta:0,time:Date.now(),win:true}
let previous=s.undo
delete s.undo;f.stock[i]-=cost;(s.log??=[]).unshift(entry)
try{storage.save(JSON.stringify(data))}catch{
s.undo=previous;s.log.shift();f.stock[i]+=cost;result.textContent='Save failed. No items were deducted.';return}
back.disabled=spin.disabled=seed.disabled=$('#close').disabled=true
dialog.oncancel=e=>e.preventDefault()
result.textContent='Spinning…'
let angle=1800-(j+.5)*step
sound('spin');disc.animate([{transform:'rotate(0deg)'},{transform:'rotate('+angle+'deg)'}],{duration:3400,easing:'cubic-bezier(.13,.61,.19,1)',fill:'forwards'}).finished.then(()=>{
sound('prize');dialog.oncancel=null;$('#close').disabled=back.disabled=false
result.textContent='🎉 '+s.name+' won '+gift+'!'
back.textContent='‹ Inventory · '+species[i]+' × '+f.stock[i]
spin.remove();seed.remove()
btn(body,'View prize history',historyGifts).className='yellow'
if(f.stock[i]>=cost)btn(body,'Back to wheel',()=>wheel(i))})})
spin.className='yellow';spin.disabled=f.stock[i]<cost
if(spin.disabled)spin.textContent='Need '+(cost-f.stock[i])+' '+unit(i)+' to spin'
let seed=btn(body,'Exchange 1 '+unit(i)+' for 1 seed · You have '+f.seeds[i]+' seeds',()=>{
if(f.stock[i]&&trade('Exchange 1 '+unit(i)+' for a seed of '+species[i],0,()=>{f.stock[i]--;f.seeds[i]++}))wheel(i)})
seed.disabled=!f.stock[i]
let all=element(body,'details');element(all,'summary','Prize list');gifts.forEach(g=>element(all,'p',g))}
on('rewards',inventory)

window.onresize=()=>{if(!dialog.open)render()};render()

function audioIcon(){
 $('#audio').innerHTML='<i data-lucide="'+(volume(0)||volume(1)?'volume-2':'volume-x')+'"></i>'
 lucide.createIcons()
}
on('audio',()=>{
 modal('Audio')
 for(const [i,name] of ['Music','Sound effects'].entries()){
  const label=element(body,'label'),caption=element(label,'span'),input=element(label,'input')
  input.type='range';input.min=0;input.max=100;input.value=volume(i)
  input.style.cssText='display:block;width:100%;margin:14px 0 22px;accent-color:#448444;box-shadow:none;padding:0'
  function show(){caption.textContent=name+' · '+input.value+'%'}
  input.oninput=()=>{volume(i,input.value);show();audioIcon()}
  input.onchange=()=>sound('save')
  show()
 }
 btn(body,'Mute both',()=>{volume(0,0);volume(1,0);audioIcon();dialog.close()})
 btn(body,'Restore defaults',()=>{volume(0,32);volume(1,60);audioIcon();sound('save');dialog.close()}).className='green'
})
audioIcon()
