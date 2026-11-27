import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = new Set(process.argv.slice(2));
if ([...args].some(arg => arg !== '--build' && arg !== '--no-open')) {
  console.error('Usage: Launch Apex Drive.command [--build] [--no-open]');
  process.exit(2);
}

if (args.has('--build') || !existsSync(join(root, 'dist/index.html'))) {
  const result = spawnSync('npm', ['run', 'build'], {
    cwd: root, stdio: 'inherit',
    env: { ...process.env, npm_config_offline: 'true' },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

for (const model of ['f40-road.glb', 'r35-rally.glb']) {
  if (!existsSync(join(root, 'dist/assets', model))) {
    console.error('Missing vehicle model: ' + model + '. Restore the local assets or run npm run assets:fetch before going offline, then restart with --build.');
    process.exit(1);
  }
}

const app = await preview({
  root,
  preview: { host: '127.0.0.1', port: 4194, strictPort: true, open: !args.has('--no-open') },
});
app.printUrls();
