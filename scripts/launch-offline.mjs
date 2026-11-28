import {execFile, spawnSync} from 'node:child_process';
import {createReadStream, existsSync} from 'node:fs';
import {realpath, stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {extname, join, sep} from 'node:path';
import {pipeline} from 'node:stream/promises';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const distPath = join(root, 'dist');
const args = new Set(process.argv.slice(2));
const host = '127.0.0.1';
const port = 4194;
const url = `http://${host}:${port}/`;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.hdr': 'application/octet-stream',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm',
};

if ([...args].some(arg => arg !== '--build' && arg !== '--no-open')) {
  console.error('Usage: Launch Apex Drive.command [--build] [--no-open]');
  process.exit(2);
}

if (args.has('--build') || !existsSync(join(distPath, 'index.html'))) {
  if (!existsSync(join(root, 'package.json'))) {
    console.error('The playable release uses a prebuilt game. Extract a fresh copy of the full ZIP and launch without --build.');
    process.exit(1);
  }
  const result = spawnSync('npm', ['run', 'build'], {
    cwd: root, stdio: 'inherit',
    env: {...process.env, npm_config_offline: 'true'},
  });
  if (result.status !== 0) {
    if (result.error) console.error(result.error.message);
    process.exit(result.status ?? 1);
  }
}

for (const model of ['f40-road.glb', 'r35-rally.glb']) {
  if (!existsSync(join(distPath, 'assets', model))) {
    console.error('Missing ' + model + '. Re-extract the full ZIP, or from a source checkout run npm run assets:fetch and restart with --build.');
    process.exit(1);
  }
}

const dist = await realpath(distPath);
const server = createServer(async (request, response) => {
  if (request.headers.host !== `${host}:${port}`) {
    response.writeHead(403).end();
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, {Allow: 'GET, HEAD'}).end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, url).pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (pathname === '/favicon.ico') {
    response.writeHead(204).end();
    return;
  }
  if (pathname === '/') pathname = '/index.html';
  const type = Object.hasOwn(types, extname(pathname)) && types[extname(pathname)];
  let file;
  try {
    if (type) file = await realpath(join(dist, pathname));
    if (!file?.startsWith(dist + sep)) {
      response.writeHead(404).end();
      return;
    }
    const info = await stat(file);
    if (!info.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      'Content-Type': type,
      'Content-Length': info.size,
      'X-Content-Type-Options': 'nosniff',
    });
  } catch {
    response.writeHead(404).end();
    return;
  }
  if (request.method === 'HEAD') response.end();
  else await pipeline(createReadStream(file), response).catch(() => response.destroy());
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? `Port ${port} is already in use. If Apex Drive is running, open ${url} or close its previous Terminal window and try again.`
    : error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log(`Project Apex Drive is running at ${url}\nKeep this window open while you play. Press Ctrl+C to stop.`);
  if (!args.has('--no-open') && process.platform === 'darwin') {
    execFile('/usr/bin/open', [url], error => {
      if (error) console.error(`Open ${url} in your browser to play.`);
    });
  }
});
