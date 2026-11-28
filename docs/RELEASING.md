# Offline releases

Build in the shared offline checkout on an Apple Silicon Mac. Verify that
`origin` is `tigerzhang20252025-blip/project-apex-drive-offline`. Update the
version and changelog and commit the release source before packaging so the
archive records the correct source revision.

Use Node.js 26 for development and install the locked dependencies with
`npm ci`. Put the official
[Node.js 26.13.1 Apple Silicon archive](https://nodejs.org/dist/v26.13.1/node-v26.13.1-darwin-arm64.tar.xz)
in `.offline/`. The packaging script verifies the pinned checksum, runs
`assets:fetch` and `build`, then writes the playable ZIP and a SHA-256 file
under `.offline/releases/`. The archive contains only the compiled game,
its local assets, the signed Node executable, the launcher and documentation.

```sh
npm run release:package
npm test
```

Extract the ZIP using Archive Utility or `ditto -x -k` into a fresh test folder
inside the checkout. Use a path with spaces and non-ASCII characters. From
the checkout, run the extracted launcher with a system-only PATH and a
loopback-only profile in a dedicated Terminal:

```sh
/usr/bin/env PATH=/usr/bin:/bin /usr/bin/sandbox-exec -f scripts/loopback-only.sb \
  "/absolute/path/to/extracted/Launch Apex Drive.command" --no-open
```

Run `scripts/production-smoke.mjs` against that server from the development
checkout. Pass the URL, evidence directory, car (`f40` or `r35`) and track
(`alpine-proving-ground` or `pineglass-run-v2`). Run all four combinations
under the same loopback profile. Pineglass smoke testing exercises the
observer, manual recovery and dust rendering. Keep the archive, extracted copies and test
evidence outside Git.

Before publication, audit the tracked files and reachable history for private
information and credentials. Review asset and dependency provenance, inspect
the exact ZIP file list, and check its checksum. Publish the tagged, tested
commit to the offline repository and attach the unchanged ZIP and SHA-256 file
to a GitHub Release. Verify the release and checksum with an unauthenticated
download. The earlier downloadable release remains available if a newer
release needs to be withdrawn.
