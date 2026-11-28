# Project Apex Drive Offline

An open-source 3D racing and driving simulator built with Three.js, TypeScript and Rapier. Drive a Ferrari F40 or the fictional Nissan GT-R R35 Rally Edition on Alpine Proving Ground or Pineglass Run 2.0. Both courses and vehicles are available in single player. The game runs from a local web server without a room service or internet connection.

[Pineglass Run 2.0](docs/PINEGLASS_RUN.md) · [Asset credits](THIRD_PARTY_NOTICES.md) · [Repository strategy](docs/REPOSITORY_STRATEGY.md)

## Download and play

1. Download **Project-Apex-Drive-Offline-v0.2.1-macOS-arm64.zip** under **Assets** in the [v0.2.1 release](https://github.com/tigerzhang20252025-blip/project-apex-drive-offline/releases/tag/v0.2.1). GitHub's **Source code** archives contain the development files.
2. Double-click the ZIP to extract it. Open the extracted folder and double-click **Launch Apex Drive.command**.
3. Keep the Terminal window open while you play. If the game opens in a different browser, open [http://127.0.0.1:4194/](http://127.0.0.1:4194/) in Chrome. Choose a car and course in the garage, click **Drive**, then **Start engine**. Press **W** to accelerate, **A/D** to steer and **S** to brake. Press **Ctrl+C** in Terminal when finished.

The playable ZIP includes the compiled game, all assets and the local server runtime. You can play single-player after disconnecting from the internet. Games use your browser's local storage for settings and timing records.

### Requirements

- Apple Silicon Mac with macOS 13.5 or newer, about 200 MB of free space after extraction, a keyboard and an installed browser with WebGL 2 and Web Audio. Google Chrome with graphics acceleration is the verified browser. The package was tested on macOS 26.6.1.
- The installer-free launcher may trigger a first-open warning because the project launcher is unsigned. Verify the ZIP against the release's SHA-256 file. If macOS blocks the first launch, see Apple's instructions for allowing a trusted download in **System Settings → Privacy & Security**. A managed Mac may restrict this action. [Apple's Gatekeeper guide](https://support.apple.com/en-us/102445)
- This release supports Apple Silicon only. Pineglass includes the recovery button and **F8** observer mode. Alpine uses **R** to reset the session.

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

To develop from source, install [Node.js 26](https://nodejs.org/) and Git. The initial dependency and vehicle downloads require internet access.

```sh
git clone https://github.com/tigerzhang20252025-blip/project-apex-drive-offline.git
cd project-apex-drive-offline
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

In the F40, click the **AUTO/MAN** rocker on the dashboard or press **T** while stopped. In the GT-R, press **G** in cockpit view to look at the console, hold **S** or **↓**, and click **ENGINE START/STOP**. The HUD **Start engine** button and **I** start the GT-R without the brake.

## Stack and layout

Three.js renders through WebGL. TypeScript implements the game, Rapier 3D supplies dynamics, Vite builds the app, Web Audio synthesizes vehicle sound locally.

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

Proposed work includes additional vehicles and rally circuits, AI opponents, online multiplayer, weather and time of day, more detailed tire physics and browser performance improvements. These are planning items.

## Contributing and license

See the [offline repository strategy](docs/REPOSITORY_STRATEGY.md), [offline release guide](docs/RELEASING.md) and [changelog](CHANGELOG.md).

Original source is licensed under [MIT](LICENSE). MIT allows use, modification and redistribution if the copyright and license notices are retained. It provides the software as-is. Third-party assets retain the terms listed in [Third-party notices](THIRD_PARTY_NOTICES.md). Contributors are credited in Git history.
