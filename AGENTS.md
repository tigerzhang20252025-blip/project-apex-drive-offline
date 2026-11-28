# Browser automation

- Run all automated browser checks in headless mode. Use `headless: true` with Playwright, Puppeteer, and any equivalent tool. In this project, import `launchTestBrowser` from `scripts/test-browser.mjs` for Playwright tests.
- Launch a separate browser instance with an isolated profile. Keep the user's browser windows, tabs, profiles, foreground application, and desktop untouched. Avoid focus commands such as `bringToFront()`.
- Use headless screenshots for visual review. Continue testing keyboard and mouse input, JavaScript, WebGL rendering, gameplay, and published URLs as part of authorized work.
- Close each test-owned browser in a `finally` block, including on assertion or setup failures. Close only the browser instance that the current test launched.
- Apply the same rules to browser MCP servers. Verify headless launch and isolation before use. If the server cannot satisfy either requirement, use the project's standalone runner.
- If a necessary check remains blocked after reasonable headless troubleshooting, ask for explicit permission before opening a visible browser. Wait for approval. Use a separate test instance if approved.

# Project Apex Drive

- Use the existing Three.js and TypeScript architecture, Rapier for vehicle dynamics, and Vite for the web build.
- Keep changes focused. Check both vehicles when editing shared systems. Verify driving behavior and rendering with real measurements.
- Run `npm run assets:fetch`, `npm run build` and `npm test` before requesting review.
- Track third-party licenses and keep vehicle GLBs, login data and local evidence outside Git.
- Antigravity is the primary coding agent. Codex is an additional agent. Both agents take turns working directly in the shared project checkouts.
- Open `project-apex-drive-offline` itself as the shared workspace for offline work. Read [Repository Strategy](docs/REPOSITORY_STRATEGY.md) before changing Git or packaging.
- Work directly in this checkout. External development worktrees, separate agent copies and temporary development directories are prohibited. Report access restrictions and keep essential files and Git metadata within this workspace.
- Keep the offline launcher, Node runtime, dependencies, models, and game assets available within this checkout. Preserve attribution and keep the bundled runtime, model files, test evidence, and credentials outside Git.
- Check the repository path, branch, Git status, and remotes before editing. Preserve existing work and use topic branches for changes. Git pushes, pull requests, and deployments require explicit owner approval.
