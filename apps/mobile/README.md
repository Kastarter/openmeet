# OpenMeet mobile (proof of concept)

A native iOS and Android app for OpenMeet, built with Expo (SDK 58, React Native 0.88, React 19.3) and Expo Router. It talks to an OpenMeet server over the same API the web app uses.

Status: proof of concept. It is not in the App Store or Google Play; build it from source.

## What works

- **Connect**: enter the server address (checked with `GET /api/health`, remembered on the device), then sign in with email and password through Better Auth's Expo client. The session cookie lives in the Keychain / Keystore (`expo-secure-store`).
- **Chat**: direct messages, channels, groups, OpenMeet AI threads and meeting chats with unread and mention badges (same rules as the web sidebar). A room shows messages with author, time, day separators and light Markdown; send has haptics and an optimistic row. Pull to refresh on lists; older messages load as you scroll up.
- **Meetings**: today and the next 14 days from the calendar, a detail screen (time, agenda, people, RSVP), **Start a meeting** for an instant call, and **Join** for meetings with a video call.
- **Calls**: LiveKit through `@livekit/react-native` with participant tiles, speaking indicator, mute, camera, flip and leave. You join with mic and camera off.
- **Activity**: the notification ledger, mark one or all as read.
- **You**: account, server, theme (system, light, dark) and sign out.

Live updates are polling, not push: the open room every 4 seconds, the room list every 15 seconds (as the web sidebar does), activity every 30 seconds. The web app's SSE stream (`/api/messaging/rooms/[roomId]/events`) is not used because React Native's `fetch` cannot read a streaming body.

Not built yet: threads, reactions, file upload and preview, message edit and delete, push notifications, CallKit / ConnectionService, the waiting-room knock (a waiting-room meeting shows a message instead), Spaces, meeting notes, Microsoft Entra sign-in, and screen sharing.

## Server requirements

- The server must include the Better Auth `expo()` plugin and trust the `openmeet://` origin (`apps/web/lib/better-auth.ts`, `MOBILE_APP_ORIGIN` in `apps/web/lib/identity-config.ts`). Without it, sign-in fails with 403.
- Email and password sign-in is only enabled when the server runs with `OPENMEET_DEV_LOGIN=1` (local development and demos). Production servers that use Microsoft Entra need an Entra flow in the app first.
- The phone must reach the server and its LiveKit URL. A simulator on the same Mac can use `http://localhost:<port>`; a real phone needs the server's LAN or public address.

## Run on iOS

Needs macOS, Xcode with an iOS simulator, CocoaPods and Node 22.

```bash
cd apps/mobile
npm ci
npx expo prebuild --platform ios        # generates ios/ (gitignored)
npx expo run:ios --device "iPhone 18 Pro"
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
npx expo-doctor
npx expo export --platform android      # bundles the Android JS without an emulator
```

## Layout

```
src/app/              routes (Expo Router)
  connect.tsx         server + sign-in
  (tabs)/             native tabs: chat, meetings, activity, profile
  room/[roomId].tsx   messages and composer
  meeting/[id].tsx    meeting detail
  call/[id].tsx       LiveKit call
src/components/       shared views
src/lib/              session (Better Auth), API types, theme, formatting
```

This package is outside the root npm workspaces and has its own `package-lock.json`, so its React and React Native versions never touch `apps/web`.
