'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

function parseArgs(argv) {
  const opts = { project: path.resolve(__dirname, '..'), pause: 1800, headless: false, record: false, only: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--headless') opts.headless = true;
    else if (a === '--record') opts.record = true;
    else if (a === '--fast') opts.pause = 200;
    else if (a === '--help') opts.help = true;
    else if (['--project', '--url', '--only', '--pause', '--channel', '--executable', '--output', '--assets'].includes(a)) {
      const v = argv[++i];
      if (!v || v.startsWith('--')) throw new Error(`${a} 缺少参数`);
      if (a === '--project') opts.project = path.resolve(v);
      if (a === '--executable') opts.executable = path.resolve(v);
      if (a === '--output') opts.output = path.resolve(v);
      if (a === '--assets') opts.assets = path.resolve(v);
      if (a === '--url') opts.url = v;
      if (a === '--only') opts.only = v.split(',').map(s => s.trim()).filter(Boolean);
      if (a === '--pause') { opts.pause = Number(v); if (!Number.isFinite(opts.pause) || opts.pause < 0) throw new Error('pause 必须为非负毫秒数'); }
      if (a === '--channel') { if (!['chrome', 'msedge'].includes(v)) throw new Error('channel 仅支持 chrome/msedge'); opts.channel = v; }
    } else throw new Error(`未知参数：${a}`);
  }
  if (opts.url && !/^https?:\/\//i.test(opts.url)) throw new Error('--url 必须为 http 或 https 地址');
  return opts;
}

// Bind loopback only. Serve assets with byte ranges for audio/video seeking.
async function startServer(root) {
  root = fs.realpathSync(root);
  const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css', '.json':'application/json', '.gymproject':'application/json', '.csv':'text/csv; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml', '.webp':'image/webp', '.mp4':'video/mp4', '.webm':'video/webm', '.mp3':'audio/mpeg', '.wav':'audio/wav', '.ogg':'audio/ogg', '.m4a':'audio/mp4', '.glb':'model/gltf-binary', '.gltf':'model/gltf+json', '.bin':'application/octet-stream', '.woff2':'font/woff2', '.ico':'image/x-icon' };
  const server = http.createServer((req, res) => {
    let file;
    try {
      if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
      const decoded = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const parts = decoded.split(/[\\/]/);
      if (parts.some(p => p.startsWith('.') || p === 'node_modules' || p === 'demo-results')) { res.writeHead(403).end(); return; }
      file = path.resolve(root, '.' + (decoded === '/' ? '/index.html' : decoded));
      const inside = p => { const rel = path.relative(root, p); return rel && !rel.startsWith('..') && !path.isAbsolute(rel); };
      if (!inside(file) || !mime[path.extname(file).toLowerCase()]) { res.writeHead(403).end(); return; }
      file = fs.realpathSync(file);
      if (!inside(file)) { res.writeHead(403).end(); return; }
      const stat = fs.statSync(file);
      if (!stat.isFile()) { res.writeHead(404).end(); return; }
      const headers = { 'Content-Type': mime[path.extname(file).toLowerCase()], 'Accept-Ranges':'bytes', 'Cache-Control':'no-store' };
      let start = 0, end = stat.size - 1, status = 200;
      if (req.headers.range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if (!m || (!m[1] && !m[2])) { res.writeHead(416, {'Content-Range':`bytes */${stat.size}`}).end(); return; }
        if (!m[1]) start = Math.max(0, stat.size - Number(m[2]));
        else { start = Number(m[1]); if (m[2]) end = Math.min(end, Number(m[2])); }
        if (start > end || start >= stat.size) { res.writeHead(416, {'Content-Range':`bytes */${stat.size}`}).end(); return; }
        headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`; status = 206;
      }
      headers['Content-Length'] = Math.max(0, end - start + 1);
      res.writeHead(status, headers);
      if (req.method === 'HEAD' || !stat.size) { res.end(); return; }
      fs.createReadStream(file, {start, end}).on('error', () => res.destroy()).pipe(res);
    } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  return { url:`http://127.0.0.1:${server.address().port}/`, close:() => new Promise(resolve => server.close(resolve)) };
}

function makeWav(seconds = 6) {
  const rate = 16000, count = rate * seconds, out = Buffer.alloc(44 + count * 2);
  out.write('RIFF'); out.writeUInt32LE(out.length - 8, 4); out.write('WAVEfmt ', 8);
  out.writeUInt32LE(16,16); out.writeUInt16LE(1,20); out.writeUInt16LE(1,22);
  out.writeUInt32LE(rate,24); out.writeUInt32LE(rate*2,28); out.writeUInt16LE(2,32); out.writeUInt16LE(16,34);
  out.write('data',36); out.writeUInt32LE(count*2,40);
  for (let i=0;i<count;i++) out.writeInt16LE(Math.round(900 * Math.sin(i/rate * Math.PI*2*440) * Math.min(1,i/800,(count-i)/800)),44+i*2);
  return out;
}

// Never forward writes. External XHR/fetch reads are fixtures, CDN static files still load.
function networkDecision({url, method, resourceType}, appOrigin, leaderboard) {
  const u = new URL(url);
  if (!['GET','HEAD','OPTIONS'].includes(method)) return {kind:'blocked', status:403, body:{message:'DEMO_MODE: 展示期间禁止真实写入'}};
  if (u.pathname.includes('/rest/v1/')) {
    return {kind:'fixture', status:200, body:u.pathname.endsWith('/global_leaderboard') ? leaderboard : []};
  }
  if (['xhr','fetch'].includes(resourceType) && (u.origin !== appOrigin) && !/\.(mp3|mp4|webm|wav|ogg|m4a|glb|gltf|bin)(?:$|\?)/i.test(u.pathname)) {
    return {kind:'fixture', status:200, body:[]};
  }
  if (u.origin === appOrigin && /^\/(api|upload|admin)(?:\/|$)/i.test(u.pathname)) return {kind:'blocked', status:403, body:{message:'DEMO_MODE'}};
  return {kind:'continue'};
}

module.exports = {parseArgs, startServer, makeWav, networkDecision};
