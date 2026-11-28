<p align="right"><strong>English</strong> · <a href="README.zh-CN.md">简体中文</a></p>

<h1 align="center">Project Apex Drive Offline</h1>

<p align="center">A standalone 3D driving simulator for Apple Silicon Macs, with two cars, two mountain courses, and offline single-player driving.</p>

<p align="center"><strong><a href="https://github.com/tigerzhang20252025-blip/project-apex-drive-offline/releases/download/v0.2.1/Project-Apex-Drive-Offline-v0.2.1-macOS-arm64.zip">Download Game →</a></strong> · <a href="https://github.com/tigerzhang20252025-blip/project-apex-drive-offline/releases/tag/v0.2.1">v0.2.1</a> · <a href="https://github.com/tigerzhang20252025-blip/project-apex-drive-online">Online Edition</a></p>

![A Nissan GT-R R35 Rally Edition on Pineglass Run 2.0 in the mountain valley](docs/readme/offline-hero.webp)

## Download and drive

1. Download the **playable ZIP** above and extract it. The bundle includes the local runtime, cars, and courses, so you can play offline without installing development tools.
2. Double-click **Launch Apex Drive.command**. Keep the Terminal window open while driving. If the game opens in a different browser, open `http://127.0.0.1:4194/` in Chrome.
3. Pick a car and course in the garage, select **Drive**, then click **Start engine** or press **I**. To stop the launcher, press **Ctrl+C** in Terminal.

**Requirements.** Apple Silicon Mac, macOS 13.5 or newer, about 200 MB for the extracted game, a keyboard, and an installed browser with WebGL 2 and Web Audio. The bundle is single-player. Check the [ZIP checksum](https://github.com/tigerzhang20252025-blip/project-apex-drive-offline/releases/download/v0.2.1/Project-Apex-Drive-Offline-v0.2.1-macOS-arm64.zip.sha256). If the unsigned launcher is blocked on first open, see the [macOS first-open guide](https://support.apple.com/en-us/102445).

## Cars

<p>
  <a href="docs/readme/f40.webp"><img src="docs/readme/f40.webp" width="49%" alt="Red Ferrari F40 on the Alpine asphalt circuit"></a>
  <a href="docs/readme/r35.webp"><img src="docs/readme/r35.webp" width="49%" alt="White Nissan GT-R R35 Rally Edition on Pineglass gravel"></a>
</p>

- **Ferrari F40** · Rear-wheel drive, a five-speed gated gearbox, a mechanical ignition key, and pop-up headlights.
- **Nissan GT-R R35 Rally Edition** · A fictional all-wheel-drive rally build with a six-speed gearbox, paddle shifters, and a brake-to-start cockpit button.

Both cars have automatic and manual modes, working cockpit instruments and mirrors, synthesized engine audio, and cockpit, chase, hood, and orbit cameras.

## Courses

<p>
  <a href="docs/readme/alpine.webp"><img src="docs/readme/alpine.webp" width="49%" alt="The Alpine Proving Ground asphalt circuit winding through the mountains"></a>
  <a href="docs/readme/pineglass.webp"><img src="docs/readme/pineglass.webp" width="49%" alt="Pineglass Run 2.0 crossing the Glass Gorge viaduct"></a>
</p>

- **Alpine Proving Ground** · A 5.014 km asphalt circuit with fast climbs, linked corners, and lap and sector timing.
- **Pineglass Run 2.0** · A 6.554 km point-to-point gravel stage from the forest to the valley via Quarry Hook and the Glass Gorge viaduct. It features stage and sector timing, dust, and recovery to a safe point. [Pineglass course guide](docs/PINEGLASS_RUN.md)

The browser saves your settings and personal times locally.

## Controls

| Action | Keys |
| --- | --- |
| Accelerate, brake, steer | **W / S / A / D** or arrow keys |
| Start or stop the engine | **I** or the HUD button |
| Switch auto/manual when stopped | **T** or the F40 cockpit **AUTO/MAN** rocker |
| Downshift, upshift, handbrake | **Q / E / Space** |
| Cycle cameras, look around | **C** · right-drag in cockpit |
| Reset, recover on Pineglass, pause | **R / Backspace / Esc** |

In the GT-R cockpit, press **G** to look at the console. Hold **S** or **↓** and click **ENGINE START/STOP** to start. Open **Help → Controls** for the full list or **Settings → Keyboard bindings** to rebind controls.

## Release and credits

**v0.2.1** adds the F40 transmission rocker and the GT-R cockpit start interlock, and fixes mountain flicker near the Pineglass crest. [Release notes](https://github.com/tigerzhang20252025-blip/project-apex-drive-offline/releases/tag/v0.2.1) · [Changelog](CHANGELOG.md) · [Development guide](docs/DEVELOPMENT.md)

Based on Project Apex Drive by **jinyuze2028-source and the original contributors**. The game source uses the MIT license. The vehicle models are adapted from Black Snow’s work under CC BY 4.0. [Original project](https://github.com/jinyuze2028-source/project-apex-drive) · [MIT license](LICENSE) · [Asset credits](THIRD_PARTY_NOTICES.md)
