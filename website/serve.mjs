import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
const port=Number(process.env.PORT||4178),root=path.resolve('dist')
const types={html:'text/html',css:'text/css',js:'text/javascript',md:'text/plain',txt:'text/plain',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',zip:'application/zip',json:'application/json',mjs:'text/plain'}
createServer(async(req,res)=>{
  const host=req.headers.host
  if(!['localhost:'+port,'127.0.0.1:'+port].includes(host)){res.writeHead(403).end();return}
  try{
    const url=new URL(req.url,'http://'+host)
    const key=decodeURIComponent(url.pathname)
    const target=path.resolve(root,'.'+key+(key.endsWith('/')?'index.html':''))
    if(!target.startsWith(root+path.sep))throw Error()
    const ext=path.extname(target).slice(1)
    let body=await readFile(target)
    if(key.startsWith('/ask/')||key==='/build.md'||key==='/ask.md'||key==='/llms.txt'||key==='/llms-full.txt')body=Buffer.from(body.toString().replaceAll('](/','](http://'+host+'/'))
    const mime=types[ext]||(key.endsWith('/LICENSE')?'text/plain':'application/octet-stream')
    res.writeHead(200,{'Content-Type':mime+(mime.startsWith('text/')?'; charset=utf-8':''),'Content-Length':body.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
    res.end(body)
  }catch(error){
    if(error.code==='EISDIR'){res.writeHead(302,{Location:new URL(req.url,'http://'+host).pathname+'/'}).end();return}
    res.writeHead(404).end('Page not found')
  }
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
