# Project Apex Drive

An open-source 3D racing and driving simulator built with Three.js, TypeScript and Rapier. Drive a Ferrari F40 or the fictional Nissan GT-R R35 Rally Edition on Alpine Proving Ground or Pineglass Run 2.0.

**[Play the live demo](https://project-apex-drive-955.netlify.app/)** · [Contribute](CONTRIBUTING.md) · [Asset credits](THIRD_PARTY_NOTICES.md)

## Offline archive on Apple silicon macOS

Open **Launch Apex Drive.command** to start the preserved build in your default WebGL 2 browser. The terminal prints the local address, normally `http://127.0.0.1:4194/`. Leave the terminal running while you play and press **Ctrl+C** there to stop the game server.

Both courses and vehicles are available in **Single Player**. The archive contains the two car models, environment assets, engine audio worklets, both npm dependency trees, the lockfiles, a checksum-verified Node.js 26.13.1 distribution, and the compiled game. The game uses system fonts, procedural terrain, local Web Audio, and browser storage for settings and records. The normal solo launch starts a loopback web server. The game uses a compatible browser already installed on the Mac.

### Rebuild offline

From this repository folder, run the following command. The launcher uses the bundled Node.js and installed dependencies.

```sh
"./Launch Apex Drive.command" --build
```

Add `--no-open` to print the address and keep the browser launch manual. Keep the entire folder when moving the archive. Git contains the complete source and history through the archive snapshot. The bundled runtime, dependencies, compiled files, and licensed car GLBs are stored in the same folder outside Git.

### LAN multiplayer

```sh
"./Launch Apex Drive.command" --lan
```

The launcher runs the bundled relay locally and prints a **Network** address for your Wi-Fi or Ethernet adapter, normally on port 4195. Both players open that address on the same private network, then select **Multiplayer** and use the room code. The local relay uses the CPU and storage of this Mac. Room state lasts for the lifetime of the local relay process. Plain HTTP on a LAN address supports driving and timing. Full engine audio and clipboard access on a remote browser require a secure origin in browsers that restrict AudioWorklet and the Clipboard API.

Internet multiplayer uses a separately deployed relay and matching game build. The offline launcher serves the local archive.

### Verify offline

The macOS profile in `scripts/loopback-only.sb` blocks external outbound connections while allowing connections to this Mac. Use it to start a build without opening a browser and to run the headless smoke test in another terminal.

```sh
/usr/bin/sandbox-exec -f scripts/loopback-only.sb "./Launch Apex Drive.command" --build --no-open
/usr/bin/sandbox-exec -f scripts/loopback-only.sb ./.offline/node/bin/node scripts/production-smoke.mjs http://127.0.0.1:4194/ test-evidence/offline/pineglass-r35 r35 pineglass-run-v2
```

For the two-client LAN check, start the launcher with `--lan --no-open` under the same profile. Run the preserved smoke script with the **Network** address printed by the launcher.

```sh
/usr/bin/sandbox-exec -f scripts/loopback-only.sb ./.offline/node/bin/node scripts/offline-lan-smoke.mjs http://LAN_ADDRESS:4195/
```

## Screenshots

| Ferrari F40 | Nissan GT-R Rally Edition |
| --- | --- |
| ![F40 exterior](docs/screenshots/f40.jpg) | ![GT-R exterior](docs/screenshots/r35.jpg) |
| ![F40 cockpit](docs/screenshots/f40-cockpit.jpg) | ![GT-R cockpit](docs/screenshots/r35-cockpit.jpg) |
| ![Vehicle showroom](docs/screenshots/showroom.jpg) | ![Alpine mountain circuit](docs/screenshots/circuit.jpg) |

## Features

- Both cars have interactive cockpit instruments, animated controls, real-time mirrors and synthesized engine audio. Cockpit, chase, hood and orbit cameras are available.
- The F40 models rear-wheel drive and a five-speed gearbox. The GT-R models all-wheel drive and a six-speed gearbox. Both support manual and automatic operation.
- The showroom supports vehicle selection, orbit, zoom and close-up views. The track records lap times and renders dynamic tire marks.
- In-game Help and Settings explain the controls and support keyboard remapping, cockpit tutorials and independently saved driver-arm visibility.

## Getting started

Install [Node.js 26](https://nodejs.org/) and Git. The browser needs WebGL 2. Run these commands in a terminal.

```sh
git clone https://github.com/jinyuze2028-source/project-apex-drive.git
cd project-apex-drive
npm ci
npm run assets:fetch
npm run dev
```

Open [http://127.0.0.1:4177/](http://127.0.0.1:4177/). The asset command fetches checksum-verified vehicle GLBs. Attribution, licensing and manual setup are in [Third-party notices](THIRD_PARTY_NOTICES.md).

```sh
npm run build
npm test
npm run preview -- --port 4194
```

To run a headless end-to-end check with the preview running, use `node scripts/production-smoke.mjs http://127.0.0.1:4194/ test-evidence/production r35`. Replace `r35` with `f40` for the F40. On macOS the tests detect Google Chrome. Elsewhere run `npx playwright-core install chromium`, or set `CHROME_PATH` to a local Chrome binary.

## Default controls

| Keys | Action |
| --- | --- |
| W / S, A / D, arrow keys | Throttle, brake, steer. Hold brake after stopping for automatic reverse. |
| Space, R, Esc | Handbrake, reset car, pause |
| C, O, G, V, F2 | Cycle cameras, orbit, gear-gate view, recenter, telemetry |
| T, Q, E | Switch automatic/manual while stopped, downshift, upshift |
| M, N | Traction control, ABS (GT-R) |
| L, B, I | Headlights, wiper mode, ignition |
| F, P | Driver arms, pop-up lamps or auxiliary lamps |
| Z, X, H, K | Left signal, right signal, hazards, parking brake (F40) |

Right-drag to look around the cockpit. Open **Help → Controls** to see current bindings and **Settings → Keyboard bindings** to change them.

## Stack and layout

Three.js renders through WebGL. TypeScript implements the game, Rapier 3D supplies dynamics, Vite builds the app, Web Audio synthesizes vehicle sound and Netlify serves production.

| Path | Purpose |
| --- | --- |
| `src/main.ts`, `src/style.css`, `index.html` | Game loop, UI and Settings |
| `src/vehicle.ts`, `src/vehicle-spec.ts`, `src/rally-dynamics.ts` | Vehicle physics, specifications and AWD |
| `src/car-visual.ts`, `src/rally-visual.ts`, `src/*cabin.ts` | Vehicle rendering and cockpit |
| `src/chase-camera.ts`, `src/mirrors.ts`, `src/showroom.ts` | Cameras, mirrors and showroom |
| `src/track.ts`, `src/environment.ts`, `src/lap-timing.ts` | Circuit, environment and lap timing |
| `src/engine-audio.ts`, `public/assets/` | Audio synthesis and game assets |
| `scripts/`, `.github/` | Asset setup, tests and collaboration checks |

## Roadmap

Proposed work includes additional vehicles and rally circuits, AI opponents, weather and time of day, more detailed tire physics and browser performance improvements. These are planning items.

## Contributing and license

Fork the repository and target `develop` in a pull request. Maintainers review promotion to `main`. See the [contributor guide](CONTRIBUTING.md), [release and rollback guide](docs/RELEASING.md) and [changelog](CHANGELOG.md).

Original source is licensed under [MIT](LICENSE). MIT allows use, modification and redistribution if the copyright and license notices are retained. It provides the software as-is. Third-party assets retain the terms listed in [Third-party notices](THIRD_PARTY_NOTICES.md). Contributors are credited in Git history.
