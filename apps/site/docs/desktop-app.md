---
title: Desktop app
description: A small native app for macOS, Windows and Linux that opens your OpenMeet server, with a managed config for IT.
order: 5
---

The desktop app is a [Tauri](https://tauri.app) shell. It bundles no copy of the web app: the window loads your server, so server updates reach desktop users without a new install. It uses the system WebView, so installers stay small.

![Desktop app asking for the server address](/images/desktop-setup.png)

## Install

Installers are attached to [GitHub releases](https://github.com/Kastarter/openmeet/releases) when a version is tagged:

| OS | Files |
| --- | --- |
| macOS (Apple silicon and Intel) | `.dmg` |
| Windows x64 | `.msi` and `.exe` |
| Linux x64 | `.AppImage` and `.deb` |

The account menu in the web app has **Download desktop app**, which points at the latest GitHub release. `NEXT_PUBLIC_OPENMEET_DESKTOP_DOWNLOAD_URL` points it at your own build, but it is read when the web app is built, so it has no effect on the published container images.

## First launch

The app asks for your server's address once and checks `GET <server>/api/health`, which must answer `{"service":"openmeet"}`. Then it opens the server. Plain `http://` is accepted only for `localhost` and `127.0.0.1`, because calls need a secure context for the camera and microphone.

Change the server later from the menu: **OpenMeet > Change server...** on macOS, **File > Change server...** on Windows and Linux.

## Preconfigure it for a company

IT can skip the setup page with a managed config file, deployed by MDM, Group Policy or a package script:

| OS | Path |
| --- | --- |
| macOS | `/Library/Application Support/OpenMeet/managed.json` |
| Windows | `%ProgramData%\OpenMeet\managed.json` |
| Linux | `/etc/openmeet/managed.json` |

```json title="managed.json"
{
  "defaultServer": "https://meet.example.com",
  "lockServer": false,
  "autoUpdate": true
}
```

- `lockServer: true` stops people from changing the server.
- `autoUpdate: false` stops the background update check. **Check for updates** in the menu still works.

You can also build a company installer with the server baked in:

```bash
cd apps/desktop
OPENMEET_DESKTOP_DEFAULT_SERVER=https://meet.example.com npm run build
```

## What it adds

| Feature | How it works |
| --- | --- |
| Notifications | Native notifications for new unread items while the window is not focused. |
| Unread badge | The dock badge on macOS and the launcher badge on Linux. Windows shows a dot on the taskbar icon. |
| Meeting links | `openmeet://join/<slug>` opens the meeting on your server. |
| Single window | A second launch focuses the running window. |
| External links | Links to other sites open in the system browser. |

## Limits

- Builds are unsigned unless you add signing keys to the release workflow, so Gatekeeper (macOS) and SmartScreen (Windows) warn on first launch.
- Auto-update works only when the build has an updater key and endpoint.
- Screen sharing on macOS depends on the macOS version's WebView support. When it is missing, share from a browser.
- Clicking a native notification does not open the item.

`apps/desktop/README.md` in the repository covers local builds, releases and signing.
