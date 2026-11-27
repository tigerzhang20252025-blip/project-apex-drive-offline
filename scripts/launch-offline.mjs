import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { preview } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = new Set(process.argv.slice(2));
const supported = ['--build', '--lan', '--no-open'];
if ([...args].some(arg => !supported.includes(arg))) {
  console.error('Usage: Launch Apex Drive.command [--build] [--lan] [--no-open]');
  process.exit(2);
}
const lan = args.has('--lan');
const port = lan ? 4195 : 4194;
const relayPort = 8794;
const relayEndpoint = 'http://127.0.0.1:' + relayPort;

if (args.has('--build') || !existsSync(join(root, 'dist/index.html'))) {
  const result = spawnSync('npm', ['run', 'build'], {
    cwd:root, stdio:'inherit',
    env:{...process.env, VITE_MULTIPLAYER_URL:'', npm_config_offline:'true'},
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

let relay;
function stopRelay() {
  if (!relay?.pid) return;
  try { process.kill(-relay.pid, 'SIGTERM'); }
  catch (error) { if (error.code !== 'ESRCH') console.error('Could not close local relay:', error.message); }
}
process.once('exit', stopRelay);
for (const signal of ['SIGINT','SIGTERM']) process.once(signal, () => process.exit(0));

if (lan) {
  const relayRoot = join(root, 'multiplayer-poc');
  relay = spawn(join(relayRoot, 'node_modules/.bin/cf'), ['dev','--host','127.0.0.1','--port',String(relayPort),'--strictPort'], {
    cwd:relayRoot, detached:true, stdio:'inherit',
  });
  let relayError;
  relay.once('error', error => { relayError=error; });
  let ready = false;
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline && relay.exitCode === null && !relayError) {
    try {
      const response = await fetch(relayEndpoint + '/api/health', {signal:AbortSignal.timeout(500)});
      if (response.ok && (await response.json()).ok) { ready=true; break; }
    } catch { /* Wait for the bundled local relay to listen. */ }
    await delay(250);
  }
  if (!ready) throw new Error('The local LAN relay failed to start.', {cause:relayError});
  relay.once('exit', code => {
    console.error('The local LAN relay stopped.');
    process.exit(code || 1);
  });
}

const localHosts = new Set(['localhost', ...Object.values(networkInterfaces()).flat()
  .filter(address => address.family === 'IPv4').map(address => address.address)]);
function configureLocalOrigin(proxy) {
  // The relay sees a loopback request. Translate only same-origin requests sent
  // to an address assigned to this Mac, for HTTP admission and WebSocket upgrades.
  const forwardOrigin = (outgoing, incoming) => {
    const host = incoming.headers.host;
    if (host && localHosts.has(host.split(':')[0]) && incoming.headers.origin === 'http://' + host) {
      outgoing.setHeader('Origin', relayEndpoint);
    }
  };
  proxy.on('proxyReq', forwardOrigin);
  proxy.on('proxyReqWs', forwardOrigin);
}

const app = await preview({
  root,
  preview:{
    host:lan ? '0.0.0.0' : '127.0.0.1', port,
    open:!args.has('--no-open'),
    ...(lan ? {proxy:{
      '/api':{target:relayEndpoint,changeOrigin:true,configure:configureLocalOrigin},
      '/socket':{target:relayEndpoint,changeOrigin:true,ws:true,configure:configureLocalOrigin},
    }} : {}),
  },
});
app.printUrls();
