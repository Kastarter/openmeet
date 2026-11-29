---
title: Mobile app
description: A proof-of-concept iOS and Android app for chat, meetings and calls, built from source with Expo.
order: 6
---

The mobile app is a proof of concept. It is not in the App Store or Google Play. To try it, build it from source in [`apps/mobile`](https://github.com/Kastarter/openmeet/tree/main/apps/mobile).

It is a native app built with [Expo](https://expo.dev) and React Native, one codebase for iOS and Android. Unlike the [desktop app](/docs/desktop-app/), it does not load the web app: it draws native screens and calls your server's API.

## What it does

- **Chat**: channels, direct messages, groups, OpenMeet AI threads and meeting chats, with the same unread and mention badges as the web app. Read and send messages. New messages arrive by polling every few seconds.
- **Meetings**: today and the next two weeks from your calendar, meeting details and people, and **Start a meeting** for an instant call.
- **Calls**: join a meeting's video call with mute, camera, flip camera and leave. Calls use your server's LiveKit, like the web app.
- **Activity**: your notifications, with mark as read.
- **Settings**: server, light or dark theme, and sign out.

Threads, reactions, files, push notifications, Spaces and meeting notes are not in the app yet. Open them in the web app.

## Server requirements

- A server version that includes the mobile sign-in support (the Better Auth `expo()` plugin and the `openmeet://` trusted origin).
- Email and password sign-in. Today the server only offers it with `OPENMEET_DEV_LOGIN=1`, so the app suits local and demo servers. Microsoft Entra sign-in is not in the app yet.
- The phone must reach the server and its LiveKit address.

## Build and run

You need Node.js 22. For iOS, a Mac with Xcode and CocoaPods; for Android, Android Studio.

```bash
git clone https://github.com/Kastarter/openmeet.git
cd openmeet/apps/mobile
npm ci
npx expo run:ios        # or: npx expo run:android
```

`expo run` builds a development build with the native WebRTC module and installs it on a simulator, emulator or connected device. Expo Go is not enough, because calls need native code.

On first launch the app asks for your server's address and checks `GET <server>/api/health`, which must answer `{"service":"openmeet"}`. Then sign in with your email and password. The app keeps your session in the iOS Keychain or Android Keystore.

`apps/mobile/README.md` has more detail: pointing at a local server, setup links, and checks.
