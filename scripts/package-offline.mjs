import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {chmod, copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const {version, dependencies} = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected an x.y.z package version.');
if (process.platform !== 'darwin' || process.arch !== 'arm64') {
  throw new Error('Build the macOS Apple Silicon ZIP on an Apple Silicon Mac.');
}

const runtime = 'node-v26.13.1-darwin-arm64';
const runtimeArchive = join(root, '.offline', runtime + '.tar.xz');
// Published in https://nodejs.org/dist/v26.13.1/SHASUMS256.txt.
const runtimeSha = 'af6202f5370a3a5209e85dc543758dfd9f44c8726626a236730cd603a67a8559';
const name = `Project-Apex-Drive-Offline-v${version}-macOS-arm64`;
const output = join(root, '.offline', 'releases');
const git = args => execFileSync('git', args, {cwd: root, encoding: 'utf8'}).trim();

async function sha256(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

if (git(['status', '--porcelain', '-uno'])) {
  throw new Error('Commit the release source before packaging it.');
}

if (await sha256(runtimeArchive) !== runtimeSha) {
  throw new Error('The Node.js runtime archive does not match the official SHA-256.');
}

execFileSync('npm', ['run', 'assets:fetch'], {cwd: root, stdio: 'inherit'});

await mkdir(output, {recursive: true});
const stage = await mkdtemp(join(output, '.stage-'));
const game = join(stage, name);

async function copy(source, target = source) {
  const dest = join(game, target);
  await mkdir(dirname(dest), {recursive: true});
  await copyFile(join(root, source), dest);
}

try {
  const compiled = join(stage, 'compiled');
  execFileSync('npm', ['run', 'build', '--', '--mode', 'offline-release', '--outDir', compiled],
    {cwd: root, stdio: 'inherit'});
  const trackedAssets = git(['ls-files', '-z', '--', 'public/assets']).split('\0').filter(Boolean);
  const modelHashes = JSON.parse(await readFile(join(root, 'scripts/vehicle-assets.json'), 'utf8'));
  for (const [model, hash] of Object.entries(modelHashes)) {
    const path = `assets/${model}`;
    if (await sha256(join(root, 'public', path)) !== hash) throw new Error('Invalid build model ' + model);
    await copy('public/' + path, 'dist/' + path);
  }
  for (const path of trackedAssets) {
    if (!path.startsWith('public/assets/')) throw new Error('Expected tracked public assets.');
    await copy(path, path.replace(/^public\//, 'dist/'));
  }
  await copyFile(join(compiled, 'index.html'), join(game, 'dist/index.html'));
  const chunks = await readdir(join(compiled, 'assets'), {withFileTypes: true});
  if (!chunks.some(chunk => chunk.name.endsWith('.js'))) throw new Error('The build has no compiled JavaScript.');
  for (const chunk of chunks) {
    if (!chunk.isFile() || !/\.(css|js|wasm)$/.test(chunk.name)) throw new Error('Unexpected build output: ' + chunk.name);
    await copyFile(join(compiled, 'assets', chunk.name), join(game, 'dist/assets', chunk.name));
  }

  for (const path of ['Launch Apex Drive.command', 'scripts/launch-offline.mjs', 'LICENSE', 'THIRD_PARTY_NOTICES.md']) {
    await copy(path);
  }
  await chmod(join(game, 'Launch Apex Drive.command'), 0o755);
  await copy('docs/OFFLINE_START.txt', 'START HERE.txt');

  // Extract the signed executable and license directly from the checksum-verified archive.
  execFileSync('/usr/bin/tar', ['-xJf', runtimeArchive, '-C', stage, runtime + '/bin/node', runtime + '/LICENSE']);
  await mkdir(join(game, '.offline/node/bin'), {recursive: true});
  await rename(join(stage, runtime, 'bin/node'), join(game, '.offline/node/bin/node'));
  await rename(join(stage, runtime, 'LICENSE'), join(game, '.offline/node/LICENSE'));
  for (const [pkg, name] of [['three', 'Three.js'], ['@dimforge/rapier3d-compat', 'Rapier']]) {
    await copy(`node_modules/${pkg}/LICENSE`, `licenses/${name}.txt`);
  }
  const lock = JSON.parse(await readFile(join(root, 'package-lock.json'), 'utf8'));
  const packages = Object.keys(dependencies).map(pkg => `${pkg} ${lock.packages['node_modules/' + pkg].version}`);
  await writeFile(join(game, 'BUILD.txt'), [
    `Project Apex Drive Offline v${version}`,
    `Source commit ${git(['rev-parse', 'HEAD'])}`,
    `Runtime ${runtime}`, ...packages,
    '',
  ].join('\n'));

  const zipName = name + '.zip';
  const zip = join(stage, zipName);
  execFileSync('/usr/bin/zip', ['-q', '-r', '-X', zip, name], {cwd: stage});
  const checksum = `${await sha256(zip)}  ${zipName}\n`;
  await rename(zip, join(output, zipName));
  await writeFile(join(output, zipName + '.sha256'), checksum);
  console.log(join(output, zipName));
  console.log(checksum.trim());
} finally {
  await rm(stage, {recursive: true, force: true});
}
