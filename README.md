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

Design, Slides, Site and Buzz are builds of one codebase, so most of their files are the same. After a successful build
`scripts/share-app-files.mjs` moves every file that is identical in two or more apps into `resources/apps/_shared` and
the app servers look there when a file is not in the app's own folder. That takes the bundled apps from about 1.1 GB to
under 400 MB.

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
system browser. It adds `desktop=<challenge>` (PKCE) to the auth server's start url; after Google the browser lands on
the sign-in app's "You're signed in" page (`localhost:7725/desktop`), which opens `xigma://auth?code=…`, and the shell trades that code plus its verifier at `POST localhost:7800/v1/desktop/exchange`
for a session of its own, then reloads the tabs. Email and password sign-in stays in the tab. Needs the desktop
handoff in xigma-server-auth.

### Tabs across restarts

Open tabs, the pages they are on and the active one are kept in `tabs.json` in the app's user data folder and come back
on the next start. Home always comes first; tabs whose url is no longer one of the apps are dropped.

### Permissions

Electron grants every permission when nothing decides, so the shell decides: only the apps on their localhost ports get
local fonts (`window.queryLocalFonts()` for the font picker, no prompt), the clipboard, full screen, microphone and
camera, pointer lock and notifications. Everything else, and every other page, is refused.

### Notifications in the menu bar

As Figma desktop does, Xigma puts its mark in the macOS menu bar (the system tray on Windows): a template image macOS
tints, with a dot while there are unread notifications. Clicking it opens a panel with the account's notifications from
`localhost:7810/v1/notifications`, the same texts and links as the files app's bell (`@xigma/website-components`): All
and Unread, Mark all as read, Accept and Decline on access requests, and Home. Picking one opens the file in a tab and
marks it read. The list refreshes every minute and on opening; new unread ones also show as system notifications.
**Preferences › Show Xigma in Menu Bar** turns it off (kept in `settings.json`). The icons come from `npm run icon`.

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
| `npm run dist:mac` / `dist:win`               | Build the app locally into `release/` (see below)               |
| `npm run release`                             | Build every installer and publish them as a GitHub release      |
| `npm test` / `test:coverage`                  | Unit tests (vitest)                                             |
| `npm run typecheck` / `lint` / `format:check` | TypeScript, oxlint, oxfmt                                       |

## Building the app

The app is built locally: no Apple notarization, no update server. `npm run release` publishes it as a GitHub release
of this repo.

```bash
npm run build:apps   # the apps, in development mode
npm run dist:mac     # release/mac-arm64/Xigma.app (or mac/ on Intel) and a dmg
npm run dist:win     # on Windows: an NSIS installer in release/
```

### Releases and versions

```bash
npm run build:apps   # the apps, in development mode
npm run release      # Xigma-mac-universal.dmg, Xigma-win-x64.exe and Xigma-win-arm64.exe, released as v<version>
```

`versions.json` holds the next version, the last released one and the commit of each app repo it was built from. A push
to `main` in xigma-app-tools, xigma-app-files or xigma-app-auth runs their `Desktop version` workflow, which sends a
`repository_dispatch` here (token in their `DESKTOP_DISPATCH_TOKEN` secret). The `Record app commit` workflow writes
that commit into `versions.json` and, if the version was already released, bumps the patch: so the file always says what
the next release will be and which app commits are waiting for it. Building still happens on a Mac with the sibling
repos, because the apps need the local @xigma packages.

`npm run release` takes the version from `versions.json` (bumping the patch if it was already released), builds the
installers with it, writes it to `package.json` and `versions.json` with the local app commits, commits and pushes, then
creates the release `v<version>` and uploads the installers. The token comes from `GH_TOKEN` or
`~/.config/xigma/github-token`. `npm run release -- --upload-only` uploads whatever is missing from the last release.
The file names carry no version, so `releases/latest/download/<name>` always serves the newest one; the website's
`/download/desktop/mac`, `/win` and `/win-arm` redirect there. The Windows installers are built on macOS too.

### Updates

The packaged app checks the latest release 10 seconds after start and every hour, and from **Check for Updates…** (the
Xigma menu on macOS, Help on Windows). A newer release with an installer for this machine downloads in the background,
with progress on the Dock or taskbar icon, then the app asks to restart. On Windows it runs the installer silently and
starts again. On macOS it mounts the dmg, copies Xigma.app next to it, and after quitting a small script swaps the
installed bundle and opens it; when the app's folder is not writable it opens the dmg instead. Releases only exist with
their installers, so a version bumped in `versions.json` is not offered until it is released.

On macOS the app is signed ad hoc (`identity: "-"`, no hardened runtime), which Apple silicon needs to run a modified
Electron bundle. Copy `Xigma.app` to Applications and open it. A copy that came from another Mac through a download or
AirDrop carries the quarantine flag, so macOS calls it damaged; clear the flag once:

```bash
xattr -cr /Applications/Xigma.app
```

The icon is a white macOS tile with the Xigma mark, like Figma's: `build/icon.png` and `build/icon.icns`, rendered from
`build/logo.svg` (the mark from xigma-app-shared's assets) by `npm run icon`. electron-builder takes it from `build/`
for both macOS and Windows.

`postinstall` renames node_modules' `Electron.app` to `Xigma.app`, names it Xigma, gives it the icon and re-signs it ad
hoc, so `npm start` shows Xigma in the Dock and menu bar, and the browser asks "Open Xigma?" after Google sign-in
instead of "Open Electron?".

The dev build (`npm start`) and the packaged app share their data folder and single-instance lock, so only one of them
runs at a time.
