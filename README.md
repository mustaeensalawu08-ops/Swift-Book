# Swift Book

A polished reading app built with React, Vite, PWA support, and Capacitor Android packaging.

## Features

- Sign-in and account creation demo
- Personal library and reading view
- Friends and followers
- Editable reader and creator profile
- Notification center with unread/read controls
- Reading channels
- Creator Studio with owner-only monetization placeholders
- Consent-based anonymous audience insights
- Green verified-creator badge
- Blue verified badge at 2,000+ followers for ₦3,800/month
- Gold verified badge at more than 10,000 followers for ₦9,000/month
- Payout setup status for Opay/PalmPay accounts
- Fixed ₦1,500 ad placements
- Credential-free voice and video call interface
- Unique usernames
- User-created groups and communities
- HD photo and video sharing
- PWA installation support
- Android project with debug APK build command
- Custom Swift Book logo and a minimal “Made by Alpha” splash screen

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

## Download

- [Download the latest Android debug APK](releases/Swift-Book.apk)

You can also download a built APK from **Actions → Build Android APK → Artifacts** in GitHub. The artifact is retained for 30 days and can be downloaded on your phone while signed into the repository.

## Payments

No payment provider credentials are included. Membership, tip, and payout actions remain disabled until a payment provider is explicitly configured.

## Creator

Swift Book is created by **@mustaeen11**.

## Owner account

The configured app owner is **mustaeensalawu08@gmail.com**. The client-side owner view appears when that email is used to sign in.

For production security, this must be backed by Google OAuth and server-side role verification. Email matching alone is not authentication or authorization.
