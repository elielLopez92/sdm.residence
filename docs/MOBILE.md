# Android / iOS

The recommended path is to **keep this React app and wrap it with Capacitor** (WebView).
Why: the whole map is Three.js/WebGL — it runs unchanged in a WebView, the router already
uses `HashRouter`, assets are relative (`base: './'`), there is no backend and no network.

```bash
npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init "Baja Malibú" com.example.bajamalibu --web-dir=dist
npm run build && npx cap add android && npx cap add ios && npx cap sync
npx cap open android   # Android Studio        npx cap open ios   # Xcode (macOS)
```

Already prepared for it: `viewport-fit=cover` + safe-area insets, `100dvh` layout, touch
gestures (pinch, twist, tilt), `touch-action: none` on the canvas, a demand-driven render loop
(battery), `dpr` capped at 2, reduced-motion support.

Alternative: **PWA** (add `vite-plugin-pwa` for install + offline cache) — good if you do not
need store distribution.

If you later choose **React Native**: reuse as-is everything framework-agnostic —
`src/map/core/*` (projection, geometry), `src/map/data/index.js` (`buildMapData`),
`src/map/camera/CameraController.js`, `src/map/materials/palette.js`, the GeoJSON files, `i18n/`
and the store. Replace only the rendering layer (`@react-three/fiber/native` + `expo-gl`) and the
DOM UI (`MapControls`, `InfoPanel`, `NavBar`, `Html` icons).

## Login and front view on phones (v0.4)

- The login card is `min(100%, 392px)` wide, inputs are 16 px (iOS does not zoom the page) and it
  stays inside the screen in landscape (`max-height: 560px` compact layout).
- Portrait screens use the `frontView.mobile` camera preset (closer, looking down a bit more).
- The map is full-bleed under the bottom bar; the map controls sit above it through the
  `--inset-bottom` CSS variable.
