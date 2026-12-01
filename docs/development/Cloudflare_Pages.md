# Cloudflare Pages deployment

Connect the private GitHub repository to Cloudflare Pages on the Free plan. In the Cloudflare GitHub app, grant access to this repository only. Repository visibility and website visibility are separate. The production Pages URL is publicly reachable by default.

- Framework preset — Vue
- Production branch — main
- Build system — Version 3
- Build command — npm run build
- Build output directory — dist
- Root directory — leave blank to use the repository root
- Node.js — 24.14.0, pinned in .node-version. If setting NODE_VERSION manually, use the same version.

Cloudflare installs dependencies before building. Keep package-lock.json committed. Deploy only dist. The published files are the compiled game, icons, web manifest, generated service worker and Pages header configuration. The repository's documentation, research, checkpoints, tests and simulator remain outside the output directory.

After the first online visit completes offline installation, the game can reload without a connection. On iPhone, open the HTTPS URL in Safari and choose Share, then Add to Home Screen. Test opening the installed game, buying a, closing it and relaunching in airplane mode. The automated mobile test uses Playwright WebKit with iPhone 13 settings. It cannot test the iOS Home Screen installation UI.

A new service worker precaches its complete build and waits until tabs using the previous build close before activating. Saves retain the existing version 1 schema and player storage key. Keep the same production origin across updates. Localhost, preview subdomains, and a new custom domain have separate browser storage. Move progress between origins using Settings → Export save and Import save.

Local verification commands

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd test
npx.cmd playwright install webkit
npm.cmd run test:production
```

The production smoke test uses installed Chrome and Playwright WebKit to check the compiled site, manifest images, offline reload, developer exclusion and save continuity on a service worker update. Use npm run preview for a manual check.
