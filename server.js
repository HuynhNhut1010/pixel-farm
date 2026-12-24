const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
http.createServer((req,res)=>{
let p=req.url.split('?')[0].slice(1)||'index.html'
if(!/^[\w.@/-]+$/.test(p)||p.includes('..')||!['.html','.js','.css'].includes(path.extname(p))){res.writeHead(404);return res.end()}
fs.readFile(path.join(__dirname,p),(e,b)=>{res.writeHead(e?404:200,{'Content-Type':({'html':'text/html','js':'text/javascript','css':'text/css'})[p.split('.').pop()]+'; charset=utf-8'});res.end(b)})
}).listen(5188,'127.0.0.1')

