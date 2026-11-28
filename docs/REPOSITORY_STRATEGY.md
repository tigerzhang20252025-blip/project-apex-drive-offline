# Offline repository strategy

Antigravity is the primary coding agent and Codex is an additional agent. They develop sequentially in the same project folders. Open this `project-apex-drive-offline` folder directly as the shared offline workspace. This checkout is the independent single-player distribution. Its `origin` is `https://github.com/tigerzhang20252025-blip/project-apex-drive-offline.git`.

## Develop and launch locally

The preserved macOS checkout keeps the Node runtime under `.offline/node`, the installed frontend dependencies under `node_modules`, and vehicle models under `public/assets`. Keep these local resources with the checkout. From this folder, double-click **Launch Apex Drive.command** or rebuild and launch without opening a browser.

```sh
"./Launch Apex Drive.command" --build --no-open
```

The launcher serves the game on `http://127.0.0.1:4194/`. Use the locally installed WebGL 2 browser to play. Run unit tests using the bundled runtime.

```sh
./.offline/node/bin/node --experimental-strip-types --test scripts/*.test.mjs
```

A fresh clone needs an initial dependency and asset download. Follow the [offline launch guide](../README.md#getting-started) to prepare it. Preserve third-party credits and licensing. Keep downloaded resources, credentials and local test evidence outside Git.

## Repository roles

Online development and public releases use `project-apex-drive-online`. Transfer selected single-player improvements only after checking compatibility and verifying an offline launch. The online repository's `collab` remote points to the existing GitHub fork for explicitly authorized upstream contributions. The archived checkouts are recovery copies. Work on branches in the existing checkout. External development worktrees and separate agent-specific copies are prohibited. Everyday development in this repository uses its own Git metadata and local resources.

Keep the existing offline `origin`. Review Git status before changes and use topic branches for scoped work. Get explicit owner approval before pushing, opening a pull request, or deploying.
