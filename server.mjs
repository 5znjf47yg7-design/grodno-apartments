import {createServer} from 'node:http';
import {readdir,readFile} from 'node:fs/promises';
import {extname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {availabilityRoute} from './worker/calendar.mjs';

const root=fileURLToPath(new URL('./web/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8'};
const assets=new Map();
async function index(dir,base=''){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    if(entry.name.startsWith('.')) continue;
    const disk=join(dir,entry.name), link=base+'/'+entry.name;
    if(entry.isDirectory()) await index(disk,link);
    else if(entry.isFile() && Object.hasOwn(types,extname(entry.name))) {
      assets.set(link,{disk,type:types[extname(entry.name)]});
    }
  }
}
await index(root);
createServer(async (req,res)=>{
  try{
    if(!req.url?.startsWith('/') || req.url.startsWith('//')) return res.writeHead(400).end();
    const url=new URL('http://localhost'+req.url);
    const api=await availabilityRoute(new Request(url,{method:req.method}),process.env);
    if(api) return res.writeHead(api.status,Object.fromEntries(api.headers)).end(Buffer.from(await api.arrayBuffer()));
    if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405,{'Allow':'GET, HEAD'}).end();
    const p=url.pathname;
    const asset=assets.get(p.endsWith('/')? p+'index.html':p);
    if(!asset){
      if(assets.has(p+'/index.html')) return res.writeHead(308,{Location:p+'/'+url.search}).end();
      return res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('Not found');
    }
    const body=await readFile(asset.disk);
    res.writeHead(200,{'Content-Type':asset.type,'Content-Length':body.length,'X-Content-Type-Options':'nosniff','Cache-Control':asset.type.startsWith('text/html')?'no-cache':'public, max-age=300'});
    res.end(req.method==='HEAD'?undefined:body);
  }catch{
    if(!res.headersSent) res.writeHead(500);
    res.end();
  }
}).listen(Number(process.env.PORT)||8080,'0.0.0.0');
