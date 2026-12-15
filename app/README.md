# Persimon app (Flutter)

The Persimon member app for iOS and Android, one codebase, the same Apple-like design on both. It covers every screen of prototype v2.3:

| Flow | Screens |
|---|---|
| Welcome | Splash (Lottie), Welcome, Email, Code (one-time-code autofill), Make it yours, Location access, Welcome sheet |
| Discover | Discover (Gold member and new member with plan cards), Search, Watches, Product, Service, Event, Request sheet |
| Ask | New request sheet |
| Requests | Requests, Request detail, Checkout, Identity check, Verification (in-app browser) |
| Messages | Messages, Conversation (Elena replies, typing indicator, quotes) |
| Profile | Profile (plan bar, hexagon avatar), Wishlist, Preferences, Membership, App icon |

## Stack

- Flutter 3.50 / Dart 3.14, Impeller on iOS and Android
- `cupertino_ui` (the standalone Cupertino package that replaces `flutter/cupertino.dart` in 3.50)
- Riverpod 3 for state, go_router 18 for navigation (`StatefulShellRoute` keeps each tab's stack)
- Native iOS sheets (`CupertinoSheetRoute`), swipe-back pages, Lottie splash
- Inter, bundled (`assets/fonts`, OFL)

## Motion

Everything the finger touches answers on a spring (`ui/motion.dart`):

- **Press**: every control shrinks under the finger on a spring, with a light haptic.
- **Photos**: cards fly into detail pages as heroes with rounded-corner morphing; detail photos stretch when pulled and drift when scrolled.
- **Tab bar**: a floating glass bar whose selection lens slides with overshoot. The Profile tab is the member's hexagon in their plan's metal.
- **Plan cards**: they tilt toward the finger, and a sheen sweeps across them, the tier bar and the membership card.
- **Island**: banners drop from the top like the Dynamic Island (saved, sent, paid, calling).
- **Feedback**:
  - Buttons morph from label to spinner to check.
  - The code boxes pop in as digits arrive, and shake on a wrong code.
  - Numbers roll when they change.
  - The request progress track fills when a payment lands.
- **Chat**: messages spring in from their side, typing dots wave, and the send button pops in when there's text.
- **Reduce Motion** is respected everywhere.

## Run it

```bash
cd app
flutter pub get
flutter run            # iOS Simulator or an Android emulator
flutter test
```

The first CI run generates `ios/`, `android/` and `web/` with `flutter create` and commits them. Open `ios/Runner.xcworkspace` in Xcode to set the team and signing.

## Data

The app runs on sample data shared with the CMS (`lib/data/seed.dart`). `lib/data/backend.dart` is the seam for AWS Amplify: implement `Backend` with `amplify_flutter` (Cognito email code, Data models, subscriptions for messages) and return it from `backendProvider`. Screens don't change.

Identity checks open the partner's page in an in-app browser (`url_launcher`, SFSafariViewController / Custom Tabs). Until a partner is chosen, a stand-in page is shown. Build with `--dart-define=PERSIMON_DEMO_KYC=false --dart-define=PERSIMON_KYC_URL=…` to use the real one.

Alternate app icons per plan go through the `persimon/app_icon` method channel (`lib/services/app_icon.dart`).
