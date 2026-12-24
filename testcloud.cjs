const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('http'),fs=require('fs')
let row=null
const server=http.createServer((req,res)=>{
 let f='dist/'+(req.url==='/'?'index.html':req.url.slice(1))
 res.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('css')?'text/css':'text/html')
 res.end(fs.existsSync(f)?fs.readFileSync(f):'')
})
server.listen(0,'127.0.0.1',async()=>{
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
async function device(old){
 let p=await b.newPage();p.setDefaultTimeout(9000);p.on('pageerror',console.error)
 await p.route('**/cloud-config.js',r=>r.fulfill({contentType:'text/javascript',body:'export const config={url:"https://mock.supabase.co",key:"sb_publishable_test"}'}))
 await p.route('https://mock.supabase.co/**',async r=>{
  let req=r.request(),url=new URL(req.url()),method=req.method(),json=[]
  const headers={'access-control-allow-origin':'*','access-control-allow-methods':'GET, POST, PATCH, OPTIONS','access-control-allow-headers':'*'}
  if(method==='OPTIONS')return r.fulfill({headers,status:200,body:''})
  if(url.pathname.startsWith('/auth/'))json={access_token:'sample',refresh_token:'test',expires_in:3600,user:{id:'mock',email:'a@example.org'}}
  else if(method==='GET')json=url.searchParams.get('select')==='revision'?row:row?[row]:[]
  else if(method==='POST'||url.searchParams.get('revision')==='eq.'+row.revision){row={...row,...req.postDataJSON()};json=[row]}
  await r.fulfill({headers,json})
 })
 await p.goto('http://127.0.0.1:'+server.address().port)
 if(old)await p.evaluate(()=>localStorage.pixelGarden3=JSON.stringify({g:0,classes:[{name:'Existing',sel:0,students:[{name:'Sam',points:25}]}]}))
 await p.fill('input[type=email]','a@example.org');await p.fill('input[type=password]','TestOnly123')
 await p.click('form button')
 if(old)await p.getByText('Import existing browser farm').click()
 await p.waitForSelector('.tag')
 await p.waitForFunction(()=>document.querySelector('#syncStatus')?.textContent==='Synced')
 return p
}
let a=await device(true),c=await device(false)
assert.match(await c.innerText('#wallet'),/25 points/)
await a.click('#award');await a.fill('dialog input','12');await a.keyboard.press('Enter')
await a.waitForFunction(()=>document.querySelector('#syncStatus').textContent==='Synced')
await c.evaluate(()=>window.dispatchEvent(new Event('focus')))
await c.waitForFunction(()=>document.querySelector('#wallet').textContent.includes('37 points'))
assert.equal(await a.evaluate(()=>JSON.parse(localStorage.pixelGarden3).classes[0].students[0].points),25)
await c.click('#award')
await a.click('#award');await a.fill('dialog input','5');await a.keyboard.press('Enter')
await a.waitForFunction(()=>document.querySelector('#syncStatus').textContent==='Synced')
await c.fill('dialog input','3');await c.keyboard.press('Enter')
await c.waitForFunction(()=>document.querySelector('#syncStatus').textContent==='Sync conflict')
assert.equal(JSON.parse(row.snapshot).classes[0].students[0].points,42)
console.log('PASS conflict check')
console.log('PASS migration, login, two device sync and original data')
}finally{await b.close();server.close()}
})
