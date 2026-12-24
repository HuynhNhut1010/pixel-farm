let ctx,noise,buses,next,beat=0
const volumes=JSON.parse(localStorage.getItem('gardenSound')||'null')||[32,60]
export function volume(i,value){
 if(value!==undefined){
  volumes[i]=Number(value)
  localStorage.setItem('gardenSound',JSON.stringify(volumes))
  if(ctx)buses[i].gain.setTargetAtTime(volumes[i]/100,ctx.currentTime,.02)
 }
 return volumes[i]
}
function connect(){
 if(!window.AudioContext||document.hidden)return
 if(!ctx){
  ctx=new AudioContext()
  buses=volumes.map(v=>{let g=ctx.createGain();g.gain.value=v/100;g.connect(ctx.destination);return g})
  noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
  let samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  next=ctx.currentTime+.12;music();setInterval(music,120)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,connect,true)
document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():connect()})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b&&!b.disabled)sound(b.classList.contains('tag')?'plot':'click')
},true)
document.addEventListener('change',e=>{if(e.target.matches('select'))sound('plot')},true)
function play(hz,duration,level,delay=0,end=hz,wave='sine',bus=1,attack=.009){
 const t=ctx.currentTime+delay,amp=ctx.createGain(),rustle=wave==='noise'
 const src=rustle?ctx.createBufferSource():ctx.createOscillator()
 let pitch
 if(rustle){
  const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.75
  src.buffer=noise;src.connect(filter).connect(amp);pitch=filter.frequency
 }else{src.type=wave;src.connect(amp);pitch=src.frequency}
 pitch.setValueAtTime(hz,t);pitch.exponentialRampToValueAtTime(end,t+duration)
 amp.gain.setValueAtTime(.00001,t);amp.gain.linearRampToValueAtTime(level,t+attack)
 amp.gain.exponentialRampToValueAtTime(.00001,t+duration)
 amp.connect(buses[bus]);src.start(t);src.stop(t+duration+.01)
}
const chords=[[41,53,57,60,64],[43,55,59,62,69],[40,52,55,59,62],[45,52,57,60,67],[38,53,57,60,64],[43,53,57,59,62],[36,52,55,59,62],[36,52,57,60,67]]
const tune=[76,79,81,79,74,71,72,76,76,74,71,67,69,72,76,79,77,76,72,69,71,74,79,81,79,76,74,72,67,69,72,76]
const hz=n=>440*2**((n-69)/12)
function music(){
 if(ctx.state==='closed'||document.hidden)return
 if(next<ctx.currentTime)next=ctx.currentTime+.04
 while(next<ctx.currentTime+.55){
  const d=next-ctx.currentTime,k=beat%8,bar=Math.floor(beat/8)%8,c=chords[bar]
  if(volumes[0]){
   if(!k){
    c.forEach((note,i)=>play(hz(note),i?4.8:3.5,i?.066:.14,d+i*.043,hz(note),'sine',0,.11))
   }
   if(k===4)play(hz(c[0]+7),1.9,.08,d,hz(c[0]+7),'sine',0,.04)
   if([0,3,5,6].includes(k)&&!(k===6&&bar%2)){
    const f=hz(tune[4*bar+[0,3,5,6].indexOf(k)]-(beat%128>=64?12:0))
    play(f,2.5,.094,d,f,'sine',0,.025)
    play(f*2,.81,.018,d,f*2,'sine',0,.018)
    play(f,1.6,.022,d+.6,f,'sine',0,.035)
   }
   if(k===0||k===4)play(98,.4,.083,d,48,'sine',0)
   if(k%2)play(5200,.15,.013,d+.028,3300,'noise',0)
   if(k%4===2)play(1350,.32,.026,d,740,'noise',0)
  }
  beat++;next+=.4
 }
}
const notes={plot:[64,71],buy:[79,84],land:[60,64,67,72],seed:[60,67],award:[72,76,79,84],up:[67,72,76,79,84],prize:[72,76,79,84,88,91],undo:[72,67,60],save:[67,76],collect:[76,79,84]}
export function sound(id){
 if(!ctx||document.hidden||!volumes[1])return
 if(notes[id])notes[id].forEach((n,i)=>play(hz(n),.64,.112,i*.092))
 const air=(f,t,g,d=0)=>play(f,t,g,d,f*.6,'noise')
 switch(id){
 case 'click':play(580,.093,.085,0,370);break
 case 'step':air(410,.14,.085);break
 case 'seed':case 'land':air(420,.48,.24);break
 case 'water':
  air(2900,1.25,.12,.2)
  for(let i=0;i<13;i++)play(380+Math.random()*420,.16,.049,.24+.057*i,1200)
  break
 case 'feed':for(let i=0;i<14;i++)air(900+Math.random()*2400,.19,.12,.24+i*.052);break
 case 'pick':air(1500,.51,.13,.32);play(410,.21,.18,.76,930);air(340,.28,.23,1.46);break
 case 'cut':for(let d of [.45,.72]){air(5400,.17,.24,d);play(1560,.08,.075,d+.03,680)}air(2100,.5,.1,1);break
 case 'storm':
  play(620,3.4,.41,0,1400,'noise',1,1.1)
  play(3600,3.2,.12,0,1700,'noise',1,.64)
  for(let d of [.78,2.13]){air(140,1.54,.81,d);play(99,1.25,.28,d,38,'triangle')}
  break
 case 'spin':for(let j=0;j<32;j++)play(1020,.065,.084,.04*j+.002*j*j,540);break
 case 'hens':case 'ducks':
  for(let j=0;j<3;j++){
   let f=id==='hens'?740:340
   play(f,.23,.048,j*.29,f*.57,'triangle');air(f*2,.2,.043,j*.29)
  }break
 }
}
let lastStep=0
export function step(){
 let now=performance.now()
 if(now-lastStep>290){sound('step');lastStep=now}
}
