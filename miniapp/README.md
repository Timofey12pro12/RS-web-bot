# RS Mini App

Telegram Mini App frontend for RS Bot.

## Current status
- Telegram Web App SDK is loaded.
- The UI reads the Telegram user's username and profile photo from `initDataUnsafe.user`.
- The real Telegram avatar is shown when Telegram provides `photo_url`; otherwise the fallback SVG is used.
- Registration UI includes member/applicant paths, CAPTCHA placeholder integration, and email-code steps.

## Important
This is frontend code only. GitHub Pages cannot run the Python/FastAPI API. Before testing registration, set `API` in `app.js` to the HTTPS backend origin and configure CORS and Telegram `initData` validation on the backend. Do not collect real personal data until the backend, privacy notice, access controls, and retention/deletion rules are ready.

To preview the static page, open `index.html`. For Telegram use, publish it over HTTPS and configure the Mini App URL with BotFather.
