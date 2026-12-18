# Profile dashboard (v0.5.0)

The Profile page is the resident's dashboard: ID card (name, email, lot / block / area, **Sign out**),
land-payment progress (donut) and the monthly maintenance history (paid / pending, filterable).

- **Data**: `src/profile/demoProfile.js` (hard-coded demo). Keep the same shape when a backend exists and
  swap the import in `src/pages/ProfilePage.jsx`.
- **Logic**: `src/profile/payments.js` (pure, tested): totals, percent, money/month formatting (es-MX / en-US), filters.
- **Chart**: plain SVG (`DonutProgress.jsx`, stroke-dasharray). No D3 / chart library: zero dependencies,
  fully offline, identical on Android/iOS WebViews. Animation is one CSS transition (disabled with reduced motion).
- **UI**: `ProfileDashboard.jsx` + `profile.css`; single column on mobile, two columns from 900 px.
  Colors come from the global tokens; paid/pending use `--ok` / `--warn` (light and dark variants).
- **Texts**: `profile.*` keys in `src/i18n/{es,en}.js`.
