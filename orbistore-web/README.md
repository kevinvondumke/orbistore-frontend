# Orbistore frontend development shell

React, TypeScript, Vite, Redux Toolkit, Axios, and SCSS. Current pages: home/session status, login, registration, and not-found. Storefront, checkout, admin UI, and password recovery remain pending backend-led work.

## Local setup

Use Node 22.19 or newer. Run `npm ci`, copy `.env.example` to `.env`, and run `npm run dev`. The API defaults to `http://localhost:4400/api`. Start the backend separately.

Authentication uses an HttpOnly cookie, not a token in Redux or localStorage. The API client includes credentials. Startup calls `GET /api/auth/me`; login/register return user metadata; explicit logout calls `POST /api/auth/logout`. A 401 clears local user state without issuing another HTTP request. If an old version left a `token` localStorage entry, remove it once using DevTools; it is no longer read or written.

## Checks

- `npm run lint`
- `npm test`: Node regression tests compiled with the existing Vite toolchain; no browser, database, or external API calls.
- `npm run build`: TypeScript and production bundle. Supply an HTTPS `VITE_API_URL` for production. A local HTTP URL intentionally fails production validation.
- `npm run build -- --mode development`: build for a local HTTP preview only.
- `npm run preview`: preview the generated bundle, not a production server.

## Future Netlify deployment

For the frontend repository, base directory: `orbistore-web`; build command: `npm run build`; publish directory: `dist` relative to that base.
Set `VITE_API_URL=https://orbistore.up.railway.app/api` in the build environment when that API exists. Vite embeds this public URL at build time. Never put secrets in VITE variables.
`public/_redirects` supports direct visits and refreshes on SPA routes.

Stripe is intentionally not initialized at app startup: there is no checkout page yet. Initialize Elements with a validated publishable key when implementing checkout. Payment request helpers remain available; their presence does not mean checkout is complete.

## Scope limits

No storefront, admin, order-history or checkout screens, password recovery, or completed payment flow. Client cart totals are display estimates; the backend owns pricing. Browser cookie restrictions still require ORB-004 verification. Mobile styling and labels have basic support; a full accessibility audit is pending.
