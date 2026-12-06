# xigma-app-desktop

The Xigma desktop app for macOS and Windows. An Electron shell, built the way Figma desktop is: one window, a native tab
bar on top, one web view per tab. Unlike Figma it does not load a website: the shell serves each app's build from disk
on that app's own `http://localhost:<port>`, the same ports as `DEV_PORTS` in `@xigma/utils`. So sign-in, the API and
links between apps work exactly as in the browser. Files, sign-in and multiplayer still go through the servers.

## Quick start

```bash
npm install
npm run build:apps  # builds files, auth and every tool in development mode into resources/apps
npm start           # builds the shell and opens it
```

`build:apps` expects the sibling repos next to this one (`../xigma-app-tools`, `../xigma-app-files`,
`../xigma-app-auth`) with their dependencies installed. Pass names to build only some: `npm run build:apps -- design jam`.

The apps are built with `NODE_ENV=development` on purpose: `getAppUrl` then points at `http://localhost:<port>`. A
production build points at the `*.xigma.app` domains instead, which the desktop app must not use.

If an app's port is already taken, its Vite dev server is running, and the tab simply loads that server.

## How it fits together

| Piece        | Where                                                | What it does                                                                                                    |
| ------------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Main process | `src/main/index.ts`                                  | Window, single instance, `xigma://` deep links, IPC                                                             |
| Tabs         | `src/main/tabs/TabManager.ts`                        | Tab bar view plus one `WebContentsView` per tab: open, close, reopen, switch                                    |
| App servers  | `src/main/server`                                    | `http://localhost:<port>` serves `resources/apps/<app>`, SPA fallback to `index.html`                           |
| Menu         | `src/main/menu/buildAppMenu.ts`                      | Figma-like menu bar: tabs, windows, view scale, Troubleshooting                                                 |
| Tab bar      | `src/renderer/tabBar`                                | Home, file tabs, `+`                                                                                            |
| Tabs list    | `src/main/tabs/TabsMenu.ts`, `src/renderer/tabsMenu` | Popup at the right of the tab bar: search tabs (⇧⌘Y), open tabs, recently closed (⇧⌘T)                          |
| New tab page | `src/renderer/newTab`, `src/main/files`              | New file of each type (created on the API, opened in place), search and recents from `localhost:7810/v1/recent` |
| Bridges      | `src/preload`                                        | `window.xigmaShell` for the shell pages, `window.xigmaDesktop` for the apps                                     |

A link from one app into a tool app (design, jam, slides…) opens a new tab. Files and sign-in navigate inside their tab,
so Home -> sign-in -> Home stays in one tab. Other web links open in the system browser.

### Signing in with Google

Google refuses OAuth inside embedded web views, so as in Figma desktop the shell opens "Continue with Google" in the
system browser. It adds `desktop=<challenge>` (PKCE) to the auth server's start url; after Google the browser is sent
to `xigma://auth?code=…`, and the shell trades that code plus its verifier at `POST localhost:7800/v1/desktop/exchange`
for a session of its own, then reloads the tabs. Email and password sign-in stays in the tab. Needs the desktop
handoff in xigma-server-auth.

### Tabs across restarts

Open tabs, the pages they are on and the active one are kept in `tabs.json` in the app's user data folder and come back
on the next start. Home always comes first; tabs whose url is no longer one of the apps are dropped.

### Permissions

Electron grants every permission when nothing decides, so the shell decides: only the apps on their localhost ports get
local fonts (`window.queryLocalFonts()` for the font picker, no prompt), the clipboard, full screen, microphone and
camera, pointer lock and notifications. Everything else, and every other page, is refused.

### Deep links

`xigma://design/file/abc?node=1` opens `http://localhost:7710/file/abc?node=1` in a new tab.

### The bridge for the apps

Inside the desktop app every tab has `window.xigmaDesktop`:

```ts
type TXigmaDesktop = {
  isDesktop: true;
  platform: NodeJS.Platform;
  openApp: (app: TAppName, path?: string) => void;
};
```

The apps read it through `getXigmaDesktop()` (null outside the desktop app) and build "Open in desktop app" links
with `toDesktopLink(url)`, both from `@xigma/utils` in xigma-app-shared, which also holds the `TXigmaDesktop` type.

## Scripts

| Script                                        | What it does                                                    |
| --------------------------------------------- | --------------------------------------------------------------- |
| `npm start`                                   | Build and run                                                   |
| `npm run build`                               | Bundle main, preloads and shell pages into `dist/` with esbuild |
| `npm run build:apps`                          | Build the apps in development mode into `resources/apps`        |
| `npm run dist:mac` / `dist:win`               | Package installers with electron-builder into `release/`        |
| `npm test` / `test:coverage`                  | Unit tests (vitest)                                             |
| `npm run typecheck` / `lint` / `format:check` | TypeScript, oxlint, oxfmt                                       |

## Releasing

`npm run dist:mac` / `dist:win` build the installers into `release/`: a dmg and zip for Apple silicon and Intel, an NSIS
installer for Windows x64 and arm64, plus `latest*.yml` for updates. What they need from the environment:

| Variable                                                   | For                                                                                                 |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `CSC_LINK`, `CSC_KEY_PASSWORD`                             | the signing certificate (.p12, path or base64) and its password; without them the build is unsigned |
| `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | notarization on macOS (hardened runtime, `build/entitlements.mac.plist`)                            |
| `XIGMA_UPDATE_URL`                                         | the address the installed app checks for updates; serve the contents of `release/` there            |

The app checks that address at start and every 4 hours (packaged builds only), downloads an update in the background
and installs it on quit; **Check for Updates…** sits in the app menu on macOS and under Help › Troubleshooting on
Windows. `.github/workflows/release.yml` does the same on a `v*` tag on macOS and Windows runners, given the secrets
listed at its top, and keeps the installers as the run's artifacts.
