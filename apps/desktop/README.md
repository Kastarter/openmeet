# OpenMeet desktop

A Tauri v2 app that opens your organization's OpenMeet server in a native
window. It bundles no copy of the web app: the window loads the server, so
server updates reach desktop users without a new install. It uses the system
WebView (WKWebView, WebView2, WebKitGTK), so installers stay small.

## How it starts

The window first shows a local setup page (`shell/`). It reads the configured
server, checks `GET <server>/api/health` (must return
`{"service":"openmeet"}`), and then navigates to the server. If no server is
configured, the page asks for an address. If the server cannot be reached, it
offers Try again and Use a different server.

Addresses are reduced to their origin. `https://` is added when the user types
a bare host. Plain `http://` is accepted only for `localhost` and `127.0.0.1`,
because calls need a secure context for camera and microphone.

Users change the server from the menu: **OpenMeet > Change server...** on
macOS, **File > Change server...** on Windows and Linux. The same menu has
Reload and Check for updates.

## Choosing the server

First match wins:

1. `OPENMEET_SERVER_URL` in the environment at runtime. Developer override;
   the menu cannot change it.
2. A managed config file with `"lockServer": true`.
3. The address the user saved on the setup page (`settings.json` in the app
   config folder, for example
   `~/Library/Application Support/dev.openmeet.desktop/settings.json`).
4. The managed config file's `defaultServer`.
5. `OPENMEET_DESKTOP_DEFAULT_SERVER` at build time, baked into the binary.

### Preconfiguring for a company

IT can skip the setup page in two ways.

Build-time default, for a company-specific installer:

```bash
OPENMEET_DESKTOP_DEFAULT_SERVER=https://meet.example.com npm run build
```

In CI, set the repository variable `OPENMEET_DESKTOP_DEFAULT_SERVER`.

Managed config file, deployed by MDM, Group Policy, or a package script next
to the stock installer:

| OS | Path |
|---|---|
| macOS | `/Library/Application Support/OpenMeet/managed.json` |
| Windows | `%ProgramData%\OpenMeet\managed.json` |
| Linux | `/etc/openmeet/managed.json` |

```json
{
  "defaultServer": "https://meet.example.com",
  "lockServer": false,
  "autoUpdate": true
}
```

- `lockServer: true` makes users unable to change the server.
- `autoUpdate: false` stops the background update check. Check for updates in
  the menu still works.
- `OPENMEET_DESKTOP_CONFIG=/path/to/file.json` points the app at another file,
  which is handy for testing.

## Native integration

| Feature | How it works |
|---|---|
| Notifications | `src-tauri/src/bridge.js` is injected into every page. On the server's pages it replaces `window.Notification` with a shim that shows native notifications, and polls `/api/notifications` every 30 seconds. New unread items show a native notification while the window is not focused. The first poll after install only records a baseline. |
| Unread badge | The unread count from the same poll sets the dock badge (macOS) or the launcher badge (Linux, Unity-style launchers). Windows shows a red overlay dot on the taskbar icon. `navigator.setAppBadge()` and `clearAppBadge()` also work. |
| Deep links | `openmeet://join/<slug>` opens `<server>/m/<slug>`. If no server is set yet, the meeting opens right after setup. |
| Single instance | A second launch, or a deep link on Windows and Linux, focuses the running window. |
| Window state | Size, position and maximized state are restored on launch. |
| External links | Links that open a new tab go to the system browser, unless they point at the server, which stays in the window. `mailto:` and `tel:` go to the system handler. Sign-in redirects stay in the window. |
| Theme | The bridge reports the web app's light or dark class on `<html>`, so the setup page and the native title bar match it. |
| Camera and microphone | `Info.plist` has the usage strings; `Entitlements.plist` has the hardened runtime entitlements for signed macOS builds. |
| Detection | Server pages get `data-openmeet-desktop="1"` on `<html>`. |

### Security model

Remote content gets IPC only through a capability created at runtime for the
configured server's origin, and only for the four `desktop_*` bridge commands
(`hello`, `notify`, `badge`, `theme`). Other origins in the window, such as a
sign-in provider, get nothing. The setup commands are granted to the local
page only (`src-tauri/capabilities/default.json`). Plugins are used from Rust,
not from JavaScript, so no plugin permissions are exposed to pages.

## Auto-update

The app uses `tauri-plugin-updater` against GitHub Releases
(`https://github.com/<owner>/<repo>/releases/latest/download/latest.json`).
Updates are off unless the build has a public key and endpoint, which CI
sets from repository settings. The app checks 15 seconds after launch and asks
before installing.

### Signing key setup

Do this once, on a trusted machine. Never commit the private key.

```bash
cd apps/desktop
npx tauri signer generate -w ~/.tauri/openmeet-updater.key
```

Then, in the GitHub repository settings:

- Secret `TAURI_SIGNING_PRIVATE_KEY`: contents of `~/.tauri/openmeet-updater.key`.
- Secret `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`: the password you chose.
- Variable `TAURI_UPDATER_PUBKEY`: contents of `~/.tauri/openmeet-updater.key.pub`.

Keep a backup of the private key. If it is lost, installed apps can no longer
update and users must reinstall a build signed with the new key.

`latest/download` points at the newest published release, so updates reach
users only after you publish the draft.

## Releases

`.github/workflows/release-desktop.yml` runs on a pushed `v*` tag (or by hand).
It builds:

- macOS universal (Apple silicon and Intel): `.dmg` and `.app`
- Windows x64: `.msi` and NSIS `.exe`
- Linux x64: `.AppImage` and `.deb`

and uploads them, plus `latest.json` when updater signing is set up, to a
draft GitHub Release. The version comes from the tag (`v0.2.0` becomes
`0.2.0`); `tauri.conf.json` keeps the version for local builds.

```bash
git tag v0.2.0 && git push origin v0.2.0
```

macOS signing and notarization are optional. Set `APPLE_CERTIFICATE`,
`APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, `APPLE_ID`,
`APPLE_PASSWORD` and `APPLE_TEAM_ID` as secrets to turn them on. Windows code
signing is not wired up; see Known limitations.

## Build locally

Requirements: Rust (stable), Node 22, and the platform toolchain (Xcode
command line tools on macOS, WebView2 on Windows, `libwebkit2gtk-4.1-dev` on
Linux).

```bash
cd apps/desktop
npm install
npm run dev                                # dev window
npx tauri build --debug --bundles app,dmg  # debug installer, faster
npm run build                              # release installers
```

A macOS debug build writes
`src-tauri/target/debug/bundle/macos/OpenMeet.app` and
`src-tauri/target/debug/bundle/dmg/OpenMeet_<version>_aarch64.dmg`. Release
builds go under `target/release/bundle/`.

Point a run at a local server without saving it:

```bash
OPENMEET_SERVER_URL=http://localhost:3001 npm run dev
```

Deep links on macOS only work from a bundled `.app` (the scheme is registered
by its `Info.plist`). Test with `open 'openmeet://join/<slug>'`.

`cd src-tauri && cargo test` runs the address parsing tests.

## Files

- `shell/`: the local setup page (`index.html`, `setup.css`, `setup.js`). It
  cannot use `@openmeet/ui` because it runs before any server is known, so
  `setup.css` mirrors the library's tokens. Keep them in sync.
- `src-tauri/src/lib.rs`: window, menu, commands, deep links, link handling.
- `src-tauri/src/config.rs`: server resolution, managed and user settings.
- `src-tauri/src/bridge.js`: script injected into server pages.
- `src-tauri/src/updates.rs`: update checks and install prompt.
- `src-tauri/build.rs`: app command manifest and build-time env.
- `src-tauri/tauri.conf.json`: bundle, deep-link scheme, updater defaults.
- `src-tauri/icons/`: generated icons. To regenerate, export a 1024px PNG of
  the mark to `app-icon.png` and run `npm run icon`.

## Known limitations

| Limitation | Detail |
|---|---|
| Screen sharing on macOS | WKWebView support for `getDisplayMedia` depends on the macOS version. When it is missing, share from a browser. |
| Notification clicks | Clicking a native notification does not open the item; desktop notification plugins do not report clicks. |
| Windows signing | Windows installers are unsigned, so SmartScreen warns on first run. Add a signing step (for example Azure Trusted Signing) to the workflow. |
| Unsigned macOS builds | Without Apple secrets, Gatekeeper blocks the first launch. Right-click the app and choose Open. |
| Badge on Windows | A dot, not a number. |
