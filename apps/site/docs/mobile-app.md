---
title: Mobile app
description: A native iOS and Android app for chat, meetings, calls, notes and AI, built from source with Expo.
order: 6
---

The mobile app is a native app built with [Expo](https://expo.dev) and React Native, one codebase for iOS and Android. Unlike the [desktop app](/docs/desktop-app/), it does not load the web app: it draws native screens and calls your server's API, the same API the web app uses. The source is in [`apps/mobile`](https://github.com/Kastarter/openmeet/tree/main/apps/mobile).

It is not in the App Store or Google Play. You build it yourself, either on your own machine for development or with EAS Build for TestFlight and Play testing (see [Ship to TestFlight and Google Play](#ship-to-testflight-and-google-play)).

## What it does

- **Sign in** with the methods your server offers. These can include a code delivered to your email, Microsoft in a system browser, or a developer password on a demo server. The app stores your session in the iOS Keychain or Android Keystore.
- **Teams** under **You** lets you switch teams, create one, review invitations and invite members as an administrator. A switch resets the current screen, cached lists and unsent drafts. Your browser and other phones keep their own team selections.
- **Chat**: channels, direct messages, groups, OpenMeet AI threads and meeting chats, with the same unread and mention badges as the web app. The open conversation updates live (new, edited and deleted messages, typing). Threads, reactions, edit and delete, @mentions, Markdown, photo, camera and file uploads with progress, image and file previews, message search, new DMs, group DMs and channels, channel browsing, and a draft per conversation. Sends show at once and retry when they fail.
- **Meetings**: a day and week agenda in your OpenMeet time zone, meeting details with invitees and replies, **Meet now**, and scheduling or editing a meeting with a people picker, repeat and waiting room.
- **Calls**: a pre-join screen with camera preview, the waiting room (knock, then admitted or denied), speaker and grid views, the people list, in-call chat, live captions, raise hand and reactions, audio output choice (speaker, phone, Bluetooth, AirPlay), picture in picture on iOS and background audio. Hosts can admit people, mute, mute all, remove and end the meeting for all. Calls use your server's LiveKit.
- **After a call**: the AI summary, action items, notes, your own notes, the transcript and recordings.
- **Activity**: your notifications by day, with filters and mark as read.
- **Push notifications**: direct messages, mentions, calls from a DM and meetings starting soon. Tapping one opens the conversation, the call or the meeting. Your server must have push turned on (`MOBILE_PUSH_ENABLED=true`).
- **OpenMeet AI**: the same AI threads as the web app, with replies that stream in and Stop. **Meeting AI** answers questions about a meeting from its transcript, notes and files.
- **Spaces**: read only. The docs, sheets and files of your meetings' Spaces.
- **You**: name, photo, status, time zone, notification choices, light or dark appearance, the server, About with the AGPL-3.0 notice and library licenses, and sign out.
- **Offline access** on single-workspace servers uses a 24-hour device cache. Shared teams check the active membership online at startup and keep lists and drafts in memory.

## Limits

- **No CallKit or Android ConnectionService.** Incoming calls arrive as a normal push, not as a phone call on the lock screen.
- **You can't share your own screen** from the phone. You can watch someone else's.
- **Calls are portrait only.** The app does not rotate.
- **Android has not been tested on a real device.** The Android build type checks and bundles, and Android-specific behavior (keyboard, back button, permissions) was written for it, but nobody has run it on a phone yet. Treat it as a preview.
- Spaces are read only, hosts start and stop recordings from the web app, and a series' repeat rule can't be changed after it is created.

## Server requirements

- A server version with mobile sign-in support (Better Auth's `expo()` plugin and the `openmeet://` trusted origin). Older servers answer sign-in with 403.
- Use your public HTTPS server address. Microsoft sign-in needs the server's Entra settings. Email codes need a [shared server](/docs/self-hosting/teams/) with mail delivery enabled. Developer passwords are available only on appropriately configured single-workspace servers.
- The phone must reach the server and its LiveKit address. A real phone needs the server's public or LAN address, not `localhost`.
- Push needs `MOBILE_PUSH_ENABLED=true` on the server, and an EAS project id in the app (below).

## Run it in development

You need Node.js 22. For iOS, a Mac with Xcode, an iOS simulator and CocoaPods. For Android, Android Studio with an emulator or a phone with USB debugging.

```bash
git clone https://github.com/Kastarter/openmeet.git
cd openmeet/apps/mobile
npm ci
npx expo prebuild --platform ios          # or android; writes ios/ or android/ (not committed)
npx expo run:ios --device "iPhone 18 Pro" # or: npx expo run:android
```

`expo run` builds a development build and starts Metro, the JavaScript server the build loads from. Expo Go does not work, because calls need LiveKit's native WebRTC module.

On first launch the app asks for your server's address and checks `GET <server>/api/health`, which must answer `{"service":"openmeet"}`. To pre-fill the address, start Metro with `EXPO_PUBLIC_OPENMEET_SERVER_URL=http://localhost:3001`. An Android emulator reaches your machine at `10.0.2.2`; the app rewrites `localhost` for you.

## Ship to TestFlight and Google Play

Release builds are made with [EAS Build](https://docs.expo.dev/build/introduction/), Expo's build service. `apps/mobile/eas.json` has three profiles: `development` (a debug build for simulators), `preview` (an internal build for testers) and `production` (store builds).

What you need:

- **An Expo account** and the EAS CLI (`npm install -g eas-cli`, then `eas login`).
- **An EAS project id.** Run `eas init` in `apps/mobile`. It writes `extra.eas.projectId` into `app.json`. The app needs this id to get push tokens; without it, push stays off and Settings > Notifications says why.
- **Your own bundle ids.** The app ships with `io.openmeet.app` for both `ios.bundleIdentifier` and `android.package` in `app.json`. Change both to ids you own, for example `com.example.meet`, before your first build. Push tests on a simulator use the same id.
- **For iOS: an Apple Developer Program membership** (paid) and an app record in App Store Connect with your bundle id. EAS creates the signing certificate, provisioning profile and the APNs key for push when you let it manage credentials (`eas credentials`).
- **For Android: a Google Play Console account** and, for push, a Firebase project with Cloud Messaging. Add its `google-services.json` to `apps/mobile`, set `android.googleServicesFile` in `app.json`, and upload the FCM V1 service account key to EAS (`eas credentials`). Without it Android builds run but get no push token.

Then build and submit:

```bash
cd apps/mobile
eas build --profile production --platform ios       # signed .ipa
eas submit --platform ios                           # uploads it to TestFlight
eas build --profile production --platform android   # signed .aab
eas submit --platform android                       # uploads it to a Play testing track
```

Google Play only accepts uploads through its API after the app's first build was uploaded by hand in the Play Console, so do that once with the first `.aab`. Before you submit, set `version` in `app.json` for each release (`production` raises the build number on its own), and on your server set `MOBILE_PUSH_ENABLED=true`. If your Expo project turns on enhanced push security, also set `EXPO_ACCESS_TOKEN` on the server.

`apps/mobile/README.md` has more detail: setup links, push testing on a simulator, checks and the end-to-end tests.
