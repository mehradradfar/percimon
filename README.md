# Persimon

Persimon is a luxury concierge app: browse curated pieces, stays and experiences, or ask for anything, and a personal concierge handles it from quote to delivery.

This repo holds three things:

| Folder | What it is | Served at |
|---|---|---|
| `/` | The clickable HTML prototype (v2.3) | `/` |
| [`cms/`](cms/README.md) | The CMS: Next.js admin for the team (inbox, requests, catalog, members, plans, content) | `/cms/` |
| [`app/`](app/README.md) | The member app in Flutter, iOS and Android | `/app/` (web preview) |

The CMS and the app share one data model, shaped like the AWS Amplify (Gen 2) models the backend will use. Until the backend exists, both run on the same sample data.

## Files

- `index.html` is the current prototype (v2.3), designed like a native iOS app: large titles, translucent bars, hairline lists, sheets, a floating tab bar, swipe-back and light/dark mode. It opens with the animated splash (`anim/persimon-onboarding.json`, played with lottie-web).
- `lofi.html` is the earlier grayscale lo-fi version of the flows.
- `img/` holds the generated photography.
- `design/` holds exports of the iOS design from Figma (page "Hi-Fi · iOS"): one image per flow plus the component kit.

Both pages are static files with no build step. Open `index.html` in a browser, or serve the folder.

## What's new in v2.3

- **Three plans, chosen by card.** Gold $1,000, Platinum $3,000 and Black $10,000 a year. Each card lists the services included.
- **New members pick a plan on Discover.** After sign-up, Home shows the three plan cards; tapping one opens Choose a plan and Join.
- **Hexagon profile icon.** The Profile tab and the account row show the member's initials on a hexagon in their plan colour: gold, platinum or black (an outline before they join).
- The member card on Profile and the Silver tier are gone.

## v2.2

- **Settings without lines.** Profile, Preferences and Membership separate sections with headers and space only.
- **Level everywhere.** Discover, Requests and Messages show "GOLD MEMBER" above the title.
- **App icons by plan.** Members pick an app icon in Profile → App icon. Icons unlock with the plan. Platinum is dark slate so it never reads as Silver.
- **Subscription plans.** Levels are paid yearly plans. Spending never changes the plan. Profile shows the renewal date and Upgrade.

## v2.1

- **No gray boxes.** Screens are white, lists use thin hairlines instead of gray cards, and chips, search, fields and segmented controls use thin outlines.
- **Near you.** Experiences on Discover follow the member's current location, with a city switch. The location prompt comes right after "Make it yours".
- **Membership level.** Silver, Gold, Platinum and Black. The level shows across the app, with perks where they apply (insured delivery, priority replies) and "Gold concierge" in Messages.
- **Identity check.** Purchases over € 10,000 need a one-time check. Checkout opens an Identity check sheet, which hands off to the verification partner's page in an in-app browser and returns to payment. Members can also verify ahead of time from Profile.

## Design

29 screens in six flows, built in Figma from an iOS-style kit that uses the Persimon colour variables. The prototype follows the same screens.

**Welcome** — one passwordless step for new and returning members: Apple, Google or email, then a code that fills itself in from Mail, then location access.
![Welcome flow](design/01-welcome.jpg)

**Discover** — active requests sit at the top of Home, followed by curated collections, categories, drops and experiences near you. Requesting an item opens a sheet.
![Discover flow](design/02-discover.jpg)

**Ask, Requests, Messages, Profile** — the + button asks Elena for anything; requests track quote, payment and delivery, with an identity check for purchases over € 10,000; chat is iMessage-style; Profile, in the tab bar only, shows the plan, renewal and app icon choice.

<p>
<img src="design/03-ask.jpg" alt="Ask Elena sheet" height="420">
<img src="design/04-requests.jpg" alt="Requests flow" height="420">
<img src="design/05-messages.jpg" alt="Messages flow" height="420">
<img src="design/06-profile.jpg" alt="Profile flow" height="420">
</p>

The component kit (status bar, nav bar, tab bar, buttons, rows, segmented controls, chips, tier badge, plan cards, hexagon avatar, app icons, cards, bubbles, sheet header) is in [`design/00-ios-kit.jpg`](design/00-ios-kit.jpg).

## Deploy on Vercel

`vercel.json` runs `scripts/vercel-build.sh`. It puts the prototype at `/` (the lo-fi stays at `/lofi.html`), builds the CMS into `/cms/` and the Flutter web preview into `/app/`. Every branch gets its own preview link.

## CI

`.github/workflows/flutter.yml` runs on every push that touches `app/`:

- Analyzes the Flutter app, runs its tests and builds it for the web.
- Builds the Android and iOS apps.
- Writes the results and the web build to the `app-preview` branch, and each native build log to `ci-android` and `ci-ios`.

## Using the prototype

- On desktop, the left panel lists every screen, sheet and state; pick one to jump straight there. Arrow keys step through them.
- On the phone, swipe from the left edge to go back and drag a sheet down to close it.
- Toggle dark mode and hotspots from the left panel.
- On a phone browser, the prototype runs full-screen; the "Screens" button at the top opens the list.

## Sign-in buttons

The "Continue with Apple" and "Continue with Google" buttons show text only. To show the official marks, add Apple's and Google's published button artwork as `img/apple.svg` and `img/google.svg`; the buttons pick them up automatically.

Images are AI-generated placeholders for presentation only. Product and brand names are illustrative.
