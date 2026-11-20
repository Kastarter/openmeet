# OpenMeet desktop

A Tauri v2 shell that opens an OpenMeet server in a native window. It has no
frontend of its own: the window loads the web app from the server, so server
updates reach desktop users without a new build. It uses the system WebView,
so the bundle stays small.

## Choose the server

The window opens `http://localhost:3000` by default. To point it at your own
server, set `OPENMEET_SERVER_URL`:

```bash
# For one run (dev or a built binary started from a shell)
OPENMEET_SERVER_URL=https://meet.example.com npm run dev

# Baked into a build, for apps launched from Finder or the Start menu
OPENMEET_SERVER_URL=https://meet.example.com npm run build
```

A runtime value wins over a build-time value. Only `http` and `https` URLs are
accepted; anything else falls back to the default. The logic is in
`src-tauri/src/lib.rs`.

Use HTTPS for anything other than localhost. Camera and microphone access in
the WebView require a secure origin.

## Build

Requirements: Rust (stable), Node 22, and the platform toolchain (Xcode
command line tools on macOS, WebView2 on Windows, webkit2gtk on Linux).

```bash
cd apps/desktop
npm install
npm run dev     # run against the configured server
npm run build   # produce installers
```

On macOS the build writes `src-tauri/target/release/bundle/macos/OpenMeet.app`
and a `.dmg` under `src-tauri/target/release/bundle/dmg/`.

## Files

- `src-tauri/tauri.conf.json`: app name, identifier (`dev.openmeet.desktop`),
  version, and bundle settings.
- `src-tauri/src/lib.rs`: creates the main window and resolves the server URL.
- `src-tauri/Info.plist`: camera and microphone usage strings for macOS.
- `shell/`: placeholder frontend that Tauri requires at build time. The window
  does not load it.
- `src-tauri/icons/`: generated icons. To regenerate, export a 1024px PNG of
  the OpenMeet mark to `app-icon.png` and run `npm run icon`. The web app's
  mark is `apps/web/app/icon.svg`.

## Known limitations

| Limitation | Detail | Workaround |
|---|---|---|
| Screen sharing | macOS WKWebView does not expose `getDisplayMedia` | Share from a browser or the installed PWA |
| Unsigned builds | Gatekeeper blocks the first launch | Right-click the app and choose Open, or sign and notarize your build |
| Other platforms | Windows and Linux builds must be made on those platforms | Set up a CI build matrix |
| Updates | No auto-updater is configured | Install new builds manually |

Bump `version` in `src-tauri/tauri.conf.json` before building a release.
