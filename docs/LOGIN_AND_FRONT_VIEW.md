# Front view and login (v0.4)

## 1. "Center on the residence" = street-level front view

`MAP_CONFIG.frontView` (`src/map/config.js`) defines a perspective **from outside the gate, looking into
the residence**, with the Front Desk on the left, the gates and the road ahead and the houses on the right.
It is relative to the Front Desk placement, so it follows the structure if it ever moves:

| setting    | meaning                                                                        |
| ---------- | ------------------------------------------------------------------------------ |
| `along`    | meters from the gate line into the residence: the point the camera looks at    |
| `side`     | meters across the road axis (negative = towards the Front Desk, 0 = road axis) |
| `distance` | camera ↔ target distance (≥ `limits.minDistance`, 28 m)                        |
| `polar`    | tilt, 0 = top view … 1.3 = maximum (near the horizon, shows the sky)           |

`web` is used on landscape screens and `mobile` on portrait ones. Defaults (estimated from your two
screenshots): web = camera ≈ 19 m outside the gate, ≈ 7.5 m high, tilt 1.3; mobile = ≈ 24 m outside, ≈ 14 m
high, tilt 1.15. The camera heading is the entrance-road direction, computed from the placement.

- The **home button** returns to it from anywhere (the short way round). It is also the camera of the login.
- In **2D mode** the home button still gives the top view of the whole residence.
- Tuning: change `along` / `side` / `distance` / `polar` and reload. Nothing else depends on them.

## 2. Login (front-end demo)

Account (hard-coded, **not secure**, in `src/auth/credentials.js`): `lgeliel92@gmail.com` / `helloworld`.

While logged out (every start, the session is never saved):

- the map is a picture of the front view: camera locked (no gestures), no clicks/hover on houses, POIs
  or the Front Desk, no POI icons/labels, no info panel, no navigation bar, no map controls;
- only the **day/night button** stays (bottom-left), and the login card is centered over the map
  (`src/components/auth/LoginOverlay.jsx`, styles in `auth.css`): email + password, show/hide password,
  validation, error shake, "signing in…" state. There is no sign-up.

On success the card eases up and fades while, with soft CSS transitions (transform / opacity only):
the navigation slides in, the day/night button glides up as the other controls fade in one after
another, and the POI icons and labels fade in. Nothing resizes — the map is full-bleed under the navigation,
so there is no jump.

**Sign out:** Profile → "Sign out" (returns to the front view and the login).

### Plugging in OAuth later

`useAuthStore` (`src/auth/useAuthStore.js`) is the only place that knows about credentials:
replace `login()` with the OAuth flow, hydrate `authed` / `user` from the session at start-up, and delete
`credentials.js`. The form, the lock and the animations do not change.

### How the lock works

`<div class="app" data-auth="out|in">` drives the CSS; the map components read `useAuthStore().authed`
(`House`, `FrontDesk`, `ResidencePois`, `CameraRig`, `MapControls`). Hidden elements are also `inert`, so
they cannot be reached with the keyboard or screen readers.
