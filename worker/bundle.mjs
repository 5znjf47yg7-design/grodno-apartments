import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const here = dirname(fileURLToPath(import.meta.url));
const [source, out] = process.argv.slice(2);
if (!source || !out) throw Error('Usage: node bundle.mjs <static asset directory> <destination Worker index.js>');
const src = resolve(source);
const dest = resolve(out);
if (dest.startsWith(src + sep)) throw Error('The output must be outside the asset input');
const types = Object.freeze({
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.webp':'image/webp',
  '.png':'image/png', '.jpg':'image/jpeg', '.ico':'image/x-icon', '.txt':'text/plain; charset=utf-8'
});
const assets = Object.create(null);

async function walk(dir) {
  const entries = (await readdir(dir, {withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name));
  for (const item of entries) {
    if (item.name.startsWith('.')) continue;
    const path = resolve(dir,item.name);
    if (item.isDirectory()) { await walk(path); continue; }
    if (!item.isFile()) throw Error('Do not bundle symlinks or special files');
    const mime = types[extname(item.name)];
    if (!mime) throw Error('Unexpected public asset extension: '+extname(item.name));
    const key = '/' + relative(src,path).split(sep).join('/');
    assets[key] = [mime, (await readFile(path)).toString('base64')];
  }
}
await walk(src);
if (!assets['/index.html']) throw Error('Site entry not found');
const handler = await readFile(resolve(here,'calendar.mjs'), 'utf8');
const worker = handler + '\nconst STATIC=' + JSON.stringify(assets) + ';\n' + `
export default {
  async fetch(request, env) {
    const availability = await availabilityRoute(request, env);
    if (availability) return availability;
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
    const url = new URL(request.url);
    const path = url.pathname;
    const key = path.endsWith('/') ? path + 'index.html' : path;
    if (!Object.hasOwn(STATIC,key)) {
      if (!path.endsWith('/') && Object.hasOwn(STATIC,path+'/index.html')) {
        url.pathname += '/'; return Response.redirect(url,308);
      }
      return new Response('Not found',{status:404});
    }
    const [mime,base64] = STATIC[key];
    return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(base64),c=>c.charCodeAt(0)),
      {headers:{'Content-Type':mime,'Cache-Control':'private, max-age='+ (mime.startsWith('text/html')?'0':'300'),
      'X-Content-Type-Options':'nosniff'}});
  }
};
`;
const bytes = Buffer.byteLength(worker), gz = gzipSync(worker).byteLength;
console.log(JSON.stringify({assets:Object.keys(assets).length, bytes, gzip_bytes:gz}));
const limit = process.env.WORKER_GZIP_LIMIT;
if (limit && (!/^\d+$/.test(limit) || gz > Number(limit))) throw Error('Generated Worker exceeds configured compressed size limit');
await mkdir(dirname(dest),{recursive:true});
await writeFile(dest,worker);
