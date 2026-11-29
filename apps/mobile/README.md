# OpenMeet mobile

A native iOS and Android app for OpenMeet, built with Expo (SDK 58, React Native 0.88, React 19.3) and Expo Router. It talks to an OpenMeet server over the same API the web app uses.

Status: in development. It is not in the App Store or Google Play; build it from source.

## What works

- **Connect**: enter the server address (checked with `GET /api/health`, remembered on the device). The server reports which sign-in methods it offers: **Continue with Microsoft** (Microsoft Entra through the system browser, Better Auth's Expo plugin) and, where developer login is on, email and password. The session cookie lives in the Keychain / Keystore (`expo-secure-store`). A cold start opens straight into the app (also offline) and confirms the session in the background; an ended session signs out with a notice.
- **Chat**: direct messages, channels, groups, OpenMeet AI threads and meeting chats with unread and mention badges (same rules as the web sidebar). The open room updates live over the server's event stream (new, edited and deleted messages, typing), falls back to polling while the stream is down, and resyncs after the app returns to the foreground. Sends are optimistic with retry; long-press a message to copy it. Older messages load as you scroll up.
- **Meetings**: today and the next 14 days from the calendar, a detail screen (time, agenda, people, RSVP), **Start a meeting** for an instant call, and **Join** for meetings with a video call.
- **Calls**: LiveKit through `@livekit/react-native` with participant tiles, speaking indicator, mute, camera, flip and leave. You join with mic and camera off.
- **Activity**: the notification ledger, mark one or all as read (optimistic).
- **You**: account, server, appearance (system, light, dark) and sign out (clears the session and everything cached on the device).
- **Offline**: lists and rooms show their cached copy (kept on the device for 24 hours), a banner says when the device or the server is unreachable, and everything refetches on reconnect.

Live updates: the open room streams `GET /api/messaging/rooms/[roomId]/events` (Server-Sent Events read with `expo/fetch` streaming), so a message sent from the web appears in the app as soon as the server has it. The room list polls every 15 seconds (as the web sidebar does), activity every 30 seconds, meetings every 60 seconds, and all of them refetch when the app comes back to the foreground.

Not built yet: threads, reactions, file upload and preview, message edit and delete, push notifications, CallKit / ConnectionService, the waiting-room knock (a waiting-room meeting shows a message instead), Spaces, meeting notes, and screen sharing.

## Server requirements

- The server must include the Better Auth `expo()` plugin and trust the `openmeet://` origin (`apps/web/lib/better-auth.ts`, `MOBILE_APP_ORIGIN` in `apps/web/lib/identity-config.ts`). Without it, sign-in fails with 403.
- Microsoft sign-in needs the server's Entra settings (`ENTRA_*`); `/api/health` then lists it in `signIn.providers` and the app shows the button. The Entra app registration keeps the server's own redirect URI (`/api/auth/callback/microsoft`); the server hands the session back to `openmeet://`.
- Email and password sign-in is only enabled when the server runs with `OPENMEET_DEV_LOGIN=1` (local development and demos). A server older than this release reports no methods; the app then offers email and password.
- The phone must reach the server and its LiveKit URL. A simulator on the same Mac can use `http://localhost:<port>`; a real phone needs the server's LAN or public address.

## Run on iOS

Needs macOS, Xcode with an iOS simulator, CocoaPods and Node 22.

```bash
cd apps/mobile
npm ci
npx expo prebuild --platform ios        # generates ios/ (gitignored)
npx expo run:ios --device "iPhone 18 Pro" --port 8081
```

`run:ios` builds a development build, installs it, and starts Metro. Expo Go does not work: LiveKit's WebRTC module is native code. The app does not use `expo-dev-client`: version 58.1.0 does not compile with Xcode 27.0 (`axisBehavior` is an iOS 27.1 API), so a Debug build loads straight from Metro.

## Run on Android

Needs Android Studio with an emulator or a device with USB debugging.

```bash
cd apps/mobile
npm ci
npx expo prebuild --platform android    # generates android/ (gitignored)
npx expo run:android
```

The emulator reaches the host machine at `10.0.2.2`; the app rewrites `localhost` in its default server address on Android.

## Pointing at a server

The first screen asks for the address. To pre-fill it, set `EXPO_PUBLIC_OPENMEET_SERVER_URL` when starting Metro (default `http://localhost:3001`):

```bash
EXPO_PUBLIC_OPENMEET_SERVER_URL=http://localhost:3001 npx expo start
```

Change servers later from **You > Sign out**, then **Change** on the sign-in screen. A setup link pre-fills both fields:

```bash
xcrun simctl openurl booted "openmeet://connect?server=http://localhost:3001&email=maya@example.com"
```

In development builds only (`__DEV__`), the link also accepts `password=` and signs in at once, and `openmeet://room/<id>?draft=<text>&send=1` sends a message. `simctl openurl` raises an "Open in OpenMeet?" prompt that a script cannot tap, so for scripted screenshots start Metro with `EXPO_PUBLIC_DEV_AUTOMATION_URL=http://127.0.0.1:<port>/`: the app polls that URL for `{"seq": 1, "href": "/chat"}` and navigates to each new `href` (`src/lib/dev-automation.ts`). Release builds ignore all three.

Demo data comes from `npm run seed:demo -w apps/web`. The seeded people's passwords are derived from the server's `BETTER_AUTH_SECRET` (see `devPassword` in `apps/web/scripts/seed-demo.mjs`).

## Checks

```bash
npx tsc --noEmit
npm test                                  # jest-expo unit and component tests
npx expo-doctor
npx expo export --platform android        # bundles the Android JS without an emulator
npx expo export --platform ios
```

## End-to-end tests

Flows in `flows/` run with [Maestro](https://maestro.mobile.dev) against a debug build on a booted simulator with Metro running:

```bash
curl -fsSL https://get.maestro.mobile.dev | bash         # installs ~/.maestro/bin/maestro (needs Java 17)
~/.maestro/bin/maestro --device <simulator-udid> test flows -e PASSWORD="$(cat /path/to/maya-password)"
```

`sign-in.yaml` signs in from a clean install, `send-message.yaml` sends a tagged message in the DM with Omar Haddad and waits for the server to confirm it, `sign-out.yaml` signs out. Each flow signs in first, so they run in any order. Debug builds log `[realtime] message.created <id> at <ms>`, which lets a script compare the time a message was posted through the web API with the time the open room received it.

## Layout

```
src/app/              routes (Expo Router)
  connect.tsx         server + sign-in
  (tabs)/             native tabs: chat, meetings, activity, profile
  room/[roomId].tsx   messages and composer (live)
  meeting/[id].tsx    meeting detail
  call/[id].tsx       LiveKit call
src/ui/               design system: tokens, Text, Button, ListRow, Sheet, Menu, Toast, …
src/lib/api/          typed API client and error model
src/lib/query/        TanStack Query client, persistence, query keys
src/lib/queries/      data hooks per domain (rooms, meetings, notifications)
src/lib/realtime/     SSE parser, reconnecting event stream, room events hook
src/lib/              session (Better Auth), formatting, preferences
src/components/       app composites (RoomIcon, MessageText, ConnectionBanner)
flows/                Maestro flows
```

Conventions for contributors and coding agents are in `AGENTS.md`.

This package is outside the root npm workspaces and has its own `package-lock.json`, so its React and React Native versions never touch `apps/web`.
