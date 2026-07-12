# Security Bundle Builder

A ReactJS prototype for a multi-step home security bundle builder with a live review panel.

## Run Locally

```bash
npm install
npm start
```

If PowerShell blocks `npm.ps1` on Windows, run the same commands as `npm.cmd install`
and `npm.cmd start`.

The app runs at:

```text
http://127.0.0.1:3000
```

The bonus JSON API runs alongside it at:

```text
http://127.0.0.1:4175/api/bundle
```

## Build

```bash
npm run build
npm run preview
```

Preview serves the production build at:

```text
http://127.0.0.1:4173
```

## Notes

- Built with ReactJS, plain JavaScript, Bootstrap CSS, and custom CSS.
- Product/step/review data is driven by `src/data/bundle.json`.
- Variant quantities are tracked separately, so each selected color appears as its own review line.
- Product-card and review-panel steppers stay synced through shared React state.
- `Save my system for later` persists the saved configuration in `localStorage` and restores it on reload.
- I included the bonus API with a small Node server. The React app fetches `/api/bundle` and falls back to the local JSON import if the API is unavailable.
- The Figma connector was installed, but the linked file rejected access for this account. The UI pass is matched from the supplied desktop/tablet/mobile screenshots.
