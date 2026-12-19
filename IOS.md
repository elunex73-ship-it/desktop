# Liner for iOS (Capacitor port)

This branch (`ios-port`) ports the Liner desktop client to iPhone and iPad.
The same React renderer runs in a Capacitor WKWebView shell. No UI is rewritten
from scratch; the desktop code is kept and a small bridge plus a mobile layout
layer make it run as a phone app.

## What was added

| File | Purpose |
| --- | --- |
| `capacitor.config.ts` | Capacitor app (`com.venmoth.liner`, name "Liner"), `CapacitorHttp` enabled so cross-origin calls skip WebKit CORS. |
| `src/shared/native/linerMobileBridge.ts` | Installs `window.linerElectron` inside the iOS shell with the same shape the desktop preload exposes, and routes `window.open` links (Google/Discord sign-in, external links) to the in-app Safari view (`@capacitor/browser`). Desktop-only calls (window buttons, tray, Discord RPC, updater, OBS overlay, Touch Bar, folders) become no-ops. Features with an existing web fallback (auth session in `localStorage`, covers, network probe, local/saved file libraries) are left out so the renderer uses its own fallback. |
| `src/main.tsx` | Calls `installMobileBridge()` before anything else loads. |
| `src/features/navigation/ui/MobileTabBar.tsx` | Bottom tab bar for phones: Home, Search, Library, Settings, Profile. |
| `src/features/navigation/ui/AppFrame.tsx` | Tags the desktop sidebar, content column, search popup and queue drawer; turns off the sidebar-morph search animation on narrow screens; mounts the tab bar. |
| `src/features/navigation/ui/WindowControls*.tsx` | Hide the desktop window buttons when the platform is `ios`. |
| `src/app/globals.css` | Phone layout rules under `html.ios-app` and `@media (max-width: 820px)`: full-bleed shell, safe-area insets, hidden desktop rail, bottom tab bar with blur, full-width queue drawer, phone-sized dialogs and search bar. |
| `index.html` | `viewport-fit=cover`, no zoom, web-app meta tags. |
| `ios/` | Capacitor iOS project (Swift Package Manager). `Info.plist` adds background audio, file sharing, and the app starts an `.playback` audio session in `AppDelegate.swift`. |
| `.github/workflows/ios.yml` | Builds the unsigned `.ipa` on a GitHub macOS runner. |

## What works on iOS

- Login, register, account switching and the human check (in-app iframe).
- Catalog, search, charts, home, library, playlists, liked tracks, queue.
- Playback: Liner R2 streams first, then direct YouTube audio profiles
  (VisionOS / Android VR), SoundCloud. Background audio and lock screen play
  continue through the WebKit media session.
- Lyrics, full-screen player, equalizer, speed and pitch, sleep timer.
- Light/dark theme, accent colors and the rest of the settings that do not
  depend on the desktop shell.

## Desktop-only features (no-op or hidden on iOS)

- Native window buttons, tray, mini overlay window, Touch Bar, Discord Rich
  Presence, auto-updater, OTA frontend bundles.
- Local file library and "save to device" (they use Node file paths) — the app
  shows its own "unavailable" state instead of crashing.
- YouTube TV / PO-token helpers that need the hidden Electron worker window.
  When the Liner stream is not available the app falls back to the direct
  YouTube profiles; some tracks may fail where the desktop app would succeed.

## Build the IPA

### On GitHub (no Mac needed)

Push to the `ios-port` branch (or run the workflow by hand):
**Actions → iOS unsigned IPA → Run workflow**.
Download the artifact **Liner-unsigned-ipa** (a zip with `Liner.ipa`).

### Local preview of the phone layout in a browser

```bash
VITE_MOBILE_PREVIEW=1 pnpm exec vite build
pnpm exec vite preview --port 4173 --host 127.0.0.1
# open http://127.0.0.1:4173/?ios=1 in a 390x844 viewport
```

### On a Mac

```bash
pnpm install
pnpm build:ios          # tsc -b && vite build && cap sync ios
npx cap open ios        # opens ios/App/App.xcodeproj
```

## Install on a phone

1. Unzip the artifact to get `Liner.ipa`.
2. Delete any older Liner app from the phone first.
3. Sign and install the IPA with SideStore, AltStore or Sideloadly using your
   Apple ID.

The build is unsigned. iOS will not install it until a signing tool signs it.
