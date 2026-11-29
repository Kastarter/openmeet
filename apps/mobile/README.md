# OpenMeet mobile

A native iOS and Android app for OpenMeet, built with Expo (SDK 58, React Native 0.88, React 19.3) and Expo Router. It talks to an OpenMeet server over the same API the web app uses.

Status: feature complete for what the web app does on a phone, tested on iOS simulators (iPhone SE to iPhone 18 Pro Max, light and dark, the largest text sizes). It is not in the App Store or Google Play: build it from source, or with EAS for TestFlight and Play testing (below). Android type checks and bundles but has not been run on a phone.

## What works

- **Connect**: enter the server address (checked with `GET /api/health`, remembered on the device). The server reports which sign-in methods it offers: **Continue with Microsoft** (Microsoft Entra through the system browser, Better Auth's Expo plugin) and, where developer login is on, email and password. The session cookie lives in the Keychain / Keystore (`expo-secure-store`). A cold start opens straight into the app (also offline) and confirms the session in the background; an ended session signs out with a notice.
- **Chat**: direct messages, channels, groups, OpenMeet AI threads and meeting chats with unread and mention badges (same rules as the web sidebar). The open room updates live over the server's event stream (new, edited and deleted messages, typing), falls back to polling while the stream is down, and resyncs after the app returns to the foreground. Sends are optimistic with retry, and unsent text stays as a per-conversation draft. Long-press a message for quick reactions, the emoji picker, reply in thread, copy text or link, and edit or delete your own. Threads, reactions, @mention autocomplete, Markdown (bold, italic, code, quotes, lists, links, mentions), photo, camera and file uploads with progress, a full-screen image viewer and Quick Look for files, message search, new DMs and group DMs, new channels and channel browsing. Opening a room shows a "New" divider at the first unread message and marks it read; calls started in a chat show as a call card with Join. Older messages load as you scroll up.
- **Meetings**: day and week agenda with a swipeable week strip, **Today**, pull to refresh; times in your OpenMeet time zone (`/api/profile`, else the device's). Detail (time, agenda, invitees and RSVPs, your reply, waiting room switch for hosts, share link), **Meet now**, schedule or edit a meeting with a people picker (directory search or any email), repeat, duration and waiting room, cancel or delete (one occurrence or the series).
- **Joining**: a pre-join screen with camera preview and mic/camera choices. With the waiting room on you knock and wait (admitted, denied and "ask again" as on the web's `/join/waiting`), then go straight into the call.
- **Calls**: LiveKit through `@livekit/react-native`. Speaker view (FaceTime-style self view you can drag, filmstrip, screen share spotlighted and fitted) and grid; people list with raised hands first; in-call chat (the meeting's chat room) with an unread badge; live captions from the captions agent; raise hand and the web's reactions; audio output (speaker, phone, Bluetooth and AirPlay through the system picker); network bars and a reconnecting state; picture in picture of the active speaker on iOS when you leave the app; background audio. Hosts get the knock banner (admit or deny in place), the waiting room queue and switch, mute, mute all, ask to unmute, lower hand, remove and end for all.
- **After the call**: summary, action items, full notes, your own notes and the transcript, plus recordings with native playback (AirPlay, picture in picture; password-protected recordings unlock with their password).
- **Activity**: the notification ledger grouped by day, unread dots, swipe left to mark one read, Mark all read, and a Mentions / Calls / Meetings filter.
- **Push notifications**: DMs, mentions, calls from a DM and meetings starting soon (see Push notifications below). Tapping one opens the room (at the message), joins the call, or opens the meeting; while the app is open a push shows as a toast with Open.
- **OpenMeet AI** (You > OpenMeet AI): the same threads as the web, new chat, rename, archive, replies that stream in as the server writes them, Stop, and Markdown. **Meeting AI**: ask about a recent meeting (transcript, notes and files), streamed with steps, sources, citations and Stop.
- **Spaces** (You > Spaces): read-only. The Spaces of your meetings, their docs (rendered from Markdown), sheets (computed values in a grid) and files (images inline; everything opens on the web).
- **You**: edit name, photo, status and status message; time zone; notification switches (per category, plus email); appearance (system, light, dark); server; About with the AGPL-3.0 notice, a link to the source and the libraries' licenses; sign out (unregisters this phone, clears the session and everything cached on the device).
- **Offline**: lists and rooms show their cached copy (kept on the device for 24 hours), a banner says when the device or the server is unreachable, and everything refetches on reconnect.

Live updates: the open room streams `GET /api/messaging/rooms/[roomId]/events` (Server-Sent Events read with `expo/fetch` streaming), so a message sent from the web appears in the app as soon as the server has it. The room list polls every 15 seconds (as the web sidebar does), activity every 30 seconds, meetings every 60 seconds, and all of them refetch when the app comes back to the foreground.

## Known limitations

- No CallKit (iOS) or ConnectionService (Android): no `voip` background mode, no lock-screen call UI. A call invite is an ordinary push.
- No sending your own screen in a call (iOS needs a broadcast upload extension). Watching someone else's share works.
- Portrait only (`"orientation": "portrait"` in `app.json`), calls included.
- Android has not been run on a real phone; only type check, unit tests and `expo export`.
- Not built: editing Spaces, translated speech audio in calls, recording control (hosts start and stop recordings on the web), and changing a series' repeat rule after it is created.

## Push notifications

The server sends through the Expo push service (`https://exp.host`) when `MOBILE_PUSH_ENABLED=true`; off by default, and a development server only logs each push (`[push] dev log only …`). `EXPO_ACCESS_TOKEN` is needed only when the Expo project turns on enhanced push security. Pushes go to devices of live sessions of people who allow the category (Settings > Notifications); muted conversations never push. Code: `apps/web/lib/push`, `POST/DELETE /api/mobile/push-devices`, `GET/PATCH /api/profile/preferences`.

The app asks for permission only when the person taps Turn on (the Activity card or Settings > Notifications). Getting an Expo push token needs an EAS project id: run `eas init` (writes `extra.eas.projectId` to app.json) or start Metro with `EXPO_PUBLIC_EAS_PROJECT_ID=<id>`. Without one the app shows why in Settings > Notifications and registers nothing; pushes delivered to the device still deep-link.

Try deep links on a simulator with an APNs payload; Expo puts the data under `body`:

```json
{
  "Simulator Target Bundle": "io.openmeet.app",
  "aps": { "alert": { "title": "Sam Rivera mentioned you", "body": "the venue contract is signed" }, "sound": "default" },
  "body": { "type": "mention", "roomId": "<room id>", "messageId": "<message id>" }
}
```

```bash
xcrun simctl push <udid> io.openmeet.app payload.apns
```

Data keys (`apps/web/lib/push/expo-push.mjs` `pushDeepLinkData`, read by `src/lib/push/deep-link.ts`): `type`, `href`, `roomId`, `messageId`, `meetingId`, `meetingSlug`, `notificationId` (marked read on tap).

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

`run:ios` builds a development build, installs it, and starts Metro. The build loads its JavaScript from the `--port` it was built with, so pick a free port when another Metro already runs (for example `--port 8103`) and keep using that port for that build. Expo Go does not work: LiveKit's WebRTC module is native code. The app does not use `expo-dev-client`: version 58.1.0 does not compile with Xcode 27.0 (`axisBehavior` is an iOS 27.1 API), so a Debug build loads straight from Metro.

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

## Build for TestFlight and Google Play

Release builds go through [EAS Build](https://docs.expo.dev/build/introduction/). `eas.json` has `development` (simulator debug build), `preview` (internal testers) and `production` (store builds, build number raised remotely on each build). Nothing here has been run against a real Expo account yet; expect to fix small things on the first build.

The operator needs:

- An Expo account and `eas-cli` (`npm install -g eas-cli`, `eas login`).
- An EAS project id: `eas init` writes `extra.eas.projectId` to `app.json`. Push tokens need it (see Push notifications).
- Bundle ids they own: replace `io.openmeet.app` in `ios.bundleIdentifier` and `android.package` (also used by the `simctl push` example below).
- iOS: a paid Apple Developer Program membership and an App Store Connect app record for that bundle id. Let EAS manage credentials (`eas credentials`); it creates the distribution certificate, the provisioning profile and the APNs key push needs. `expo-notifications` adds the `aps-environment` entitlement. The app uses standard HTTPS only, so answer "no" to the export compliance question (or set `ios.config.usesNonExemptEncryption: false`).
- Android: a Google Play Console account. For push, a Firebase project: add `google-services.json`, point `android.googleServicesFile` at it, and upload the FCM V1 service account key with `eas credentials`. Without it Android gets no push token. The first upload of a new app to Play must be done by hand in the console; `eas submit` works after that.

```bash
eas build --profile production --platform ios && eas submit --platform ios          # TestFlight
eas build --profile production --platform android && eas submit --platform android  # Play testing track
```

The server then needs `MOBILE_PUSH_ENABLED=true` (and `EXPO_ACCESS_TOKEN` if the Expo project turns on enhanced push security). Release builds ignore the development-only setup links and automation hooks.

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

`sign-in.yaml` signs in from a clean install, `send-message.yaml` sends a tagged message in the DM with Omar Haddad and waits for the server to confirm it, `sign-out.yaml` signs out. `edit-delete`, `react`, `thread-reply` and `upload` (needs a photo in the simulator library, `xcrun simctl addmedia`) work in the same DM and delete what they post. `create-meeting.yaml` schedules a meeting with Omar and cancels it; `join-leave.yaml` starts Meet now, joins with the microphone off and ends the call for all. `activity.yaml`, `settings.yaml` and `ai-chat.yaml` (needs the server's LLM) cover Activity filters and mark all read, the You screens, and an OpenMeet AI reply streamed then stopped; they start through `ensure-signed-in.yaml`, which signs in only when signed out. Each flow signs in first, so they run in any order. A debug build loads from the Metro port it was built with (`expo run:ios --port <port>`), so the flows' `clearState` launches keep working on any port. A build made for another port can be pointed elsewhere with `xcrun simctl spawn <udid> defaults write io.openmeet.app RCT_jsLocation localhost:<port>`, but `clearState` forgets that. `join-leave.yaml` joins with the microphone off; the simulator has no camera. Debug builds log `[realtime] message.created <id> at <ms>`, which lets a script compare the time a message was posted through the web API with the time the open room received it.

## Layout

```
src/app/              routes (Expo Router)
  connect.tsx         server + sign-in
  (tabs)/             native tabs: chat, meetings, activity, profile
  room/[roomId].tsx   messages and composer (live)
  meeting/[id].tsx    meeting detail; meeting/edit, meeting/notes, meeting/recording
  join/[id].tsx       pre-join and waiting room
  call/[id].tsx       LiveKit call
  thread/, chat-search, new-message, new-channel, browse-channels, viewer
  ai/, meeting-ai/    OpenMeet AI and Meeting AI
  spaces/             read-only Spaces
  settings/           profile, time zone, notifications, about
src/ui/               design system: tokens, Text, Button, ListRow, Sheet, Menu, Toast, …
src/lib/api/          typed API client and error model
src/lib/query/        TanStack Query client, persistence, query keys
src/lib/queries/      data hooks per domain (rooms, chat, meetings, notifications, AI, Spaces)
src/lib/realtime/     SSE parser, reconnecting event stream, room events hook
src/lib/              session (Better Auth), formatting, preferences
src/lib/push/          push registration and deep links
src/components/       app composites (chat timeline and composer, call UI, Markdown)
flows/                Maestro flows
```

Conventions for contributors and coding agents are in `AGENTS.md`.

This package is outside the root npm workspaces and has its own `package-lock.json`, so its React and React Native versions never touch `apps/web`.
