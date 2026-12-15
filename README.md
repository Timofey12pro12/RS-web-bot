# RS Web Bot — Mini App

Static Telegram Mini App frontend for RS Bot.

## Files
- `index.html` — registration interface
- `style.css` — black and gold RS styling
- `app.js` — Telegram Web App integration and API requests
- `config.js` — backend URL configuration
- `avatar.svg` — fallback avatar

## Backend connection
GitHub Pages serves static files only. It does **not** run the Python Telegram bot or FastAPI backend.

After deploying the RS Bot backend to a separate HTTPS host, set `window.RS_API_BASE_URL` in `config.js` to that backend's HTTPS origin. The backend must allow requests from the published Mini App origin and validate Telegram `initData` server-side.

Until the backend URL is configured, the form intentionally does not submit registrations.

## Privacy and security
- Never put bot tokens, SMTP passwords, API keys, Telegram `initData`, registration records, or database files in this repository.
- Do not use this static frontend to collect real people's personal data until the backend, access controls, retention/deletion process, and a clear privacy notice are ready.
- Collect only information genuinely needed for the application. Explain who can access it and how long it is retained.
