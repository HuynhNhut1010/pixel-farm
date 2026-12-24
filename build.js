const fs = require('node:fs')
const path = require('node:path')
const output = path.join(__dirname, 'dist')
fs.mkdirSync(path.join(output, 'vendor'), {recursive:true})
for(const file of ['index.html','farm.js','field.js','sound.js','gifts.css']){
 const source=fs.readFileSync(path.join(__dirname,file),'utf8')
 fs.writeFileSync(path.join(output,file),source.replace(/node_modules\/(lucide\/dist\/umd|gsap\/dist|canvas-confetti\/dist|three\/build)\//g,'vendor/'))
}
for(const file of ['lucide/dist/umd/lucide.min.js','gsap/dist/gsap.min.js','canvas-confetti/dist/confetti.browser.js','three/build/three.module.js','three/build/three.core.js']){
 fs.copyFileSync(path.join(__dirname,'node_modules',file),path.join(output,'vendor',path.basename(file)))
}
