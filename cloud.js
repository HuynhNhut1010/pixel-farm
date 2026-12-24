import {config} from './cloud-config.js'

function download(raw){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
 a.download='PixelFarm-'+Date.now()+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function screen(title,html){
 const box=document.createElement('dialog')
 box.innerHTML='<h2>'+title+'</h2>'+html
 box.oncancel=e=>e.preventDefault()
 document.body.append(box)
 box.showModal()
 return box
}
function login(db){
 const box=screen('Teacher sign in',`
 <form><label>Email<input type=email autocomplete=username required></label>
 <label>Password<input type=password autocomplete=current-password minlength=8 required></label>
 <button class=green>Sign in</button><button value="new">Create teacher account</button>
 <small role=status>Your existing farm stays on this device until you choose to import it.</small></form>`)
 const [email,password]=box.querySelectorAll('input')
 box.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const create=e.submitter?.value==='new'
  const buttons=box.querySelectorAll('button')
  buttons.forEach(b=>b.disabled=true)
  try{
   const method=create?'signUp':'signInWithPassword'
   const {data,error}=await db.auth[method]({email:email.value.trim(),password:password.value})
   if(error)throw error
   if(data.session)return location.reload()
   box.querySelector('small').textContent='Check your email to confirm your account, then sign in.'
  }catch(err){box.querySelector('small').textContent=err.message}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
 return new Promise(()=>{})
}

export async function openFarm(key,apply){
 const legacy=localStorage.getItem(key)
 if(!config)return {read:()=>legacy,save:raw=>localStorage.setItem(key,raw),controls(){}}
 const db=window.supabase.createClient(config.url,config.key)
 const {data:{session}}=await db.auth.getSession()
 if(!session)return login(db)
 const {id,email}=session.user
 const ownership=key+':owner'
 const canImport=legacy&&(!localStorage.getItem(ownership)||localStorage.getItem(ownership)===id)
 const prefix='pixel:'+id+':'
 const pending=prefix+'pending'
 const table=()=>db.from('pixel_farms')
 const logout=async()=>{await db.auth.signOut({scope:'local'});location.reload()}
 db.auth.onAuthStateChange((event,current)=>{
  if(event==='SIGNED_OUT'||current?.user.id!==id)location.reload()
 })
 const readRemote=async()=>{
  const {data,error}=await table().select('revision,snapshot').eq('teacher',id).maybeSingle()
  if(error)throw error
  return data
 }
 let remote
 try{remote=await readRemote()}catch{
  const dlg=screen('Cannot load your farm','<p>Your saved data has not been replaced.</p><button>Retry</button><button>Sign out</button>')
  dlg.querySelector('button').onclick=()=>location.reload()
  dlg.lastChild.onclick=logout
  return new Promise(()=>{})
 }
 let revision=remote?.revision??null,raw=remote?.snapshot,dirty=false
 const draft=JSON.parse(localStorage.getItem(pending)||'null')
 if(draft&&draft.raw!==raw){
  if(draft.revision!==revision){
   const dlg=screen('Two farm versions','<p>The cloud copy changed while this device had unsaved edits. Save the local copy and import any missing classes in Farm settings.</p><button>Download local copy</button><button>Keep a backup and open cloud</button>')
   dlg.querySelector('button').onclick=()=>download(draft.raw)
   await new Promise(resolve=>dlg.lastChild.onclick=()=>{
    localStorage.setItem(prefix+'conflict',draft.raw)
    localStorage.removeItem(pending);dlg.remove();resolve()
   })
  }else{raw=draft.raw;dirty=true}
 }
 if(draft&&draft.raw===raw)localStorage.removeItem(pending)
 if(!raw){
  const dlg=screen('Set up your farm','<p></p><button class=green>Import existing browser farm</button><button>Start a new class</button><button>Sign out</button>')
  dlg.querySelector('p').textContent='Signed in as '+email+'. Only import classes that belong to this account. The original browser copy will stay on this device.'
  const [use,empty,out]=dlg.querySelectorAll('button')
  use.hidden=!canImport;out.onclick=logout
  if(canImport){
   const backup=document.createElement('button')
   backup.textContent='Download a backup first'
   backup.onclick=()=>download(legacy)
   dlg.insertBefore(backup,empty)
  }
  raw=await new Promise(resolve=>{
   use.onclick=()=>{localStorage.setItem(ownership,id);localStorage.setItem(prefix+'original',legacy);resolve(legacy)}
   empty.onclick=()=>resolve(JSON.stringify({g:0,classes:[{name:'My class',sel:0,students:[]}]}))
  })
  dlg.remove();dirty=true
 }
 const status=document.createElement('button')
 status.id='syncStatus'
 status.title='Teacher account and sync'
 status.onclick=()=>document.querySelector('#settings').click()
 document.body.append(status)
 let running=false,conflict=false
 const mark=text=>status.textContent=text
 function save(next){
  if(next===raw&&!dirty)return
  localStorage.setItem(pending,JSON.stringify({raw:next,revision}))
  raw=next;dirty=true
  if(!conflict)mark('Saving…')
  sync()
 }
 async function sync(){
  if(running||conflict)return
  running=true
  try{
   if(dirty){
    const sent=raw,newId=crypto.randomUUID()
    const change={revision:newId,snapshot:sent}
    const query=revision?table().update(change).eq('teacher',id).eq('revision',revision):table().insert({...change,teacher:id})
    const {data,error}=await query.select('revision').maybeSingle()
    if(error&&error.code!=='23505')throw error
    if(!data){
     const other=await readRemote()
     if(!other||other.snapshot!==sent){conflict=true;mark('Sync conflict');return}
     revision=other.revision
    }else revision=newId
    dirty=sent!==raw
    if(dirty)localStorage.setItem(pending,JSON.stringify({raw,revision}))
    else if(JSON.parse(localStorage.getItem(pending)||'null')?.raw===sent)localStorage.removeItem(pending)
   }else{
    const {data:head,error}=await table().select('revision').eq('teacher',id).single()
    if(error)throw error
    if(head.revision===revision){if(!dirty)mark('Synced');return}
    const next=await readRemote()
    if(!next)throw Error()
    if(!dirty&&next.revision!==revision&&!document.body.inert&&!document.querySelector('dialog[open]')){
     revision=next.revision;raw=next.snapshot;apply(raw)
    }
   }
   mark(dirty?'Saving…':'Synced')
  }catch{mark('Retry sync')}
  finally{running=false}
 }
 function controls(parent,button){
  const text=document.createElement('p')
  text.textContent=email+' · '+status.textContent;parent.append(text)
  button(parent,'Sign out',logout)
  if(conflict)button(parent,'Resolve conflict',()=>location.reload())
  else button(parent,'Sync now',()=>{parent.closest('dialog').close();sync()})
  if(canImport)button(parent,'Download original browser farm',()=>download(legacy))
  const backup=localStorage.getItem(prefix+'conflict')
  if(backup)button(parent,'Download conflict backup',()=>download(backup))
 }
 mark('Synced')
 if(dirty)save(raw)
 setInterval(()=>{if(!document.hidden)sync()},8000)
 window.addEventListener('online',sync)
 window.addEventListener('focus',sync)
 return {online:true,read:()=>raw,save,controls}
}
