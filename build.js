const fs = require('node:fs')
const path = require('node:path')
const output = path.join(__dirname, 'dist')
fs.mkdirSync(path.join(output, 'vendor'), {recursive:true})
for(const file of ['index.html','farm.js','field.js','sound.js','gifts.css','cloud.js','cloud-config.js']){
 const source=fs.readFileSync(path.join(__dirname,file),'utf8')
 fs.writeFileSync(path.join(output,file),source.replace(/node_modules\/(@supabase\/supabase-js\/dist\/umd|lucide\/dist\/umd|gsap\/dist|canvas-confetti\/dist|three\/build)\//g,'vendor/'))
}
for(const file of ['@supabase/supabase-js/dist/umd/supabase.js','lucide/dist/umd/lucide.min.js','gsap/dist/gsap.min.js','canvas-confetti/dist/confetti.browser.js','three/build/three.module.js','three/build/three.core.js']){
 fs.copyFileSync(path.join(__dirname,'node_modules',file),path.join(output,'vendor',path.basename(file)))
}
const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY
if(url||key){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!key?.startsWith('sb_publishable_'))throw Error('Expected SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY')
 fs.writeFileSync(path.join(output,'cloud-config.js'),'export const config = '+JSON.stringify({url,key}))
}
