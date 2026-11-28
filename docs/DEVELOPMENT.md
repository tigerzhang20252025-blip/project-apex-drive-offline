# Offline development

Use Node.js 26, Git, and a browser with WebGL 2 to develop from source. Three.js renders the game, Rapier supplies the physics, and Vite builds the frontend.

```sh
npm ci
npm run assets:fetch
npm run dev
```

Open `http://127.0.0.1:4177/`. Dependency setup and the initial vehicle asset download require internet access. The asset command verifies the models against their pinned checksums.

```sh
npm run build
npm test
npm run preview -- --port 4194
```

Run `node scripts/production-smoke.mjs http://127.0.0.1:4194/ test-evidence/production r35` against the preview. Use `f40` for the Ferrari. The headless runner uses Chrome on macOS or Chromium from `npx playwright-core install chromium`. Set `CHROME_PATH` to use another locally installed Chrome binary.

[Standalone package and release process](RELEASING.md) · [Pineglass course verification](PINEGLASS_RUN.md) · [Repository strategy](REPOSITORY_STRATEGY.md) · [Asset setup and credits](../THIRD_PARTY_NOTICES.md)
