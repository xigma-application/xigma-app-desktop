# xigma-app-desktop

The Xigma desktop app for macOS and Windows. An Electron shell, built the way Figma desktop is: one window, a native tab
bar on top, one web view per tab. Unlike Figma it does not load a website. Each tab serves the app's built `dist`
from disk, so the interface works offline. Files, sign-in and multiplayer still go through the servers.

## Quick start

```bash
npm install
npm run pull:apps   # copies the built dist of files and every tool into resources/apps
npm start           # builds the shell and opens it
```

`pull:apps` expects the sibling repos next to this one (`../xigma-app-tools`, `../xigma-app-files`) with
`npm run build` already run in them. Apps whose `dist` is missing are skipped and their tabs show nothing.

## How it fits together

| Piece        | Where                           | What it does                                                                               |
| ------------ | ------------------------------- | ------------------------------------------------------------------------------------------ |
| Main process | `src/main/index.ts`             | Window, single instance, `xigma://` deep links, IPC                                        |
| Tabs         | `src/main/tabs/TabManager.ts`   | Tab bar view plus one `WebContentsView` per tab: open, close, reopen, switch               |
| App protocol | `src/main/protocol`             | `xigma-app://<app>/...` serves `resources/apps/<app>` with an SPA fallback to `index.html` |
| Menu         | `src/main/menu/buildAppMenu.ts` | Figma-like menu bar: tabs, windows, view scale, Troubleshooting                            |
| Tab bar      | `src/renderer/tabBar`           | Home, file tabs, `+`                                                                       |
| New tab page | `src/renderer/newTab`           | File types to start a new file, search and recents                                         |
| Bridges      | `src/preload`                   | `window.xigmaShell` for the shell pages, `window.xigmaDesktop` for the apps                |

Each app gets its own origin (`xigma-app://design`), so the absolute `/assets/...` paths of the Vite builds resolve and
`localStorage` stays separate per app. A `xigma-app://` link to another app opens a new tab. Web links open in the
system browser.

### Deep links

`xigma://design/file/abc?node=1` opens `xigma-app://design/file/abc?node=1` in a new tab.

### The bridge for the apps

Inside the desktop app every tab has `window.xigmaDesktop`:

```ts
type TXigmaDesktop = {
  isDesktop: true;
  platform: NodeJS.Platform;
  openApp: (app: TAppName, path?: string) => void;
};
```

The apps feature-detect it. "Open in desktop app" and "Get desktop app" in xigma-app-tools wait on it. The type belongs
in xigma-app-shared once the apps start using it.

## Scripts

| Script                                        | What it does                                                    |
| --------------------------------------------- | --------------------------------------------------------------- |
| `npm start`                                   | Build and run                                                   |
| `npm run build`                               | Bundle main, preloads and shell pages into `dist/` with esbuild |
| `npm run pull:apps`                           | Copy the apps' `dist` into `resources/apps`                     |
| `npm run dist:mac` / `dist:win`               | Package installers with electron-builder into `release/`        |
| `npm test` / `test:coverage`                  | Unit tests (vitest)                                             |
| `npm run typecheck` / `lint` / `format:check` | TypeScript, oxlint, oxfmt                                       |

## Not done yet

- Tabs list popup (search tabs, recently closed) at the right of the tab bar
- Recents on the new tab page, from the files server
- Mapping the files app's links to the tools onto `xigma-app://` tabs
- Signing, notarization and auto-update
- Local fonts through the bridge
- Restoring tabs after a restart
