# Swift Book

A polished reading app built with React, Vite, PWA support, and Capacitor Android packaging.

## Features

- Sign-in and account creation demo
- Personal library and reading view
- Friends and followers
- Reading channels
- Creator Studio with owner-only monetization placeholders
- Consent-based anonymous audience insights
- Green verified-creator badge
- PWA installation support
- Android project with debug APK build command

## Development

```bash
npm install
npm run dev
```

## Web build

```bash
npm run build
npm run preview
```

## Android APK

The Android wrapper is included. Building requires Android SDK/Google Maven network access:

```bash
npm run android:apk
```

The output is `android/app/build/outputs/apk/debug/app-debug.apk`.

## Payments

No payment provider credentials are included. Membership, tip, and payout actions remain disabled until a payment provider is explicitly configured.
