# DARK PASSENGER

A story-driven, browser-based investigative archive. The public React application contains fictional source documents and investigation objectives. The Cloudflare Worker validates findings and controls chapter progression.

## Requirements

- Node.js 20+
- npm
- Cloudflare account with Workers and D1
- GitHub repository with GitHub Pages enabled through GitHub Actions

## Local frontend

```bash
npm install
cp .env.example .env.local
# Set VITE_API_BASE_URL to your running Worker URL
npm run dev
```

The frontend expects the API to be available at `VITE_API_BASE_URL`. For local backend development, run `npm install` and `npm run dev` from `worker/` using Wrangler.

## Cloudflare D1 + Worker

From `worker/`:

```bash
npm install
npx wrangler d1 create dark-passenger
```

Copy the returned database ID into `wrangler.toml`, then initialize:

```bash
npx wrangler d1 execute dark-passenger --remote --file=./schema.sql
```

Set a strong secret (at least 32 random bytes):

```bash
npx wrangler secret put SESSION_SECRET
```

Deploy:

```bash
npx wrangler deploy
```

Set `ALLOWED_ORIGIN` in `wrangler.toml` to the exact GitHub Pages origin, e.g. `https://your-user.github.io`. For a project Pages site, the origin is still the host origin, not the repository subpath.

## GitHub Pages

1. Push this repository to GitHub.
2. In repository Settings → Pages, select **GitHub Actions** as the build and deployment source.
3. Add repository variable `VITE_API_BASE_URL` containing the Worker base URL.
4. Ensure the workflow's `GITHUB_PAGES=true` base path matches the repository name. If you rename the repository, update `base` in `vite.config.ts`.
5. Push to `main`.

## Final review destination

Replace `GOOGLE_FORM_URL_HERE` in `src/App.tsx` with the actual Google Form URL. The redirect occurs only after all 18 findings have been accepted and the Worker has returned the final memorandum. No form fields are submitted automatically.

## Security model

- Answer keys and the final revelation are in Worker source only; never copy them into `src/`, static JSON, environment variables prefixed with `VITE_`, or GitHub Pages assets.
- Session tokens are HMAC-signed by the Worker. Local storage contains only the signed token; it is not authoritative progress.
- D1 stores accepted answers per session. The Worker computes chapter progression from server-side records.
- Attempts are rate-limited per session in D1.
- The Worker returns no answer key or expected answer in validation errors.
- The final revelation endpoint returns the narrative reveal and final archive seal only after all required answers are solved.

## Important hardening before a public launch

This is a complete starter implementation, but a production public deployment should add:
- Cloudflare Turnstile on session creation and answer submissions.
- Cloudflare rate limiting rules at the edge, plus IP-based abuse controls. The included D1 limit is session-based and can be bypassed by creating new sessions.
- A Durable Object or transactional rate limiter for robust concurrent attempt counting.
- Session expiry and cleanup cron.
- Strict origin allowlisting and HTTPS-only deployment.
- Security headers / CSP configured for the Pages host.
- Automated integration tests for all 18 findings and fresh-session progression.

The answer key is intentionally server-side. Do not expose Worker source, secrets, D1 exports, or private answer configuration in the public repository. The `.gitignore` excludes `PRIVATE_OPERATOR_BIBLE.md`, but it does not hide `worker/`. Do not push `worker/` to a public repository. Use a separate private Worker repository and deploy it from there.

## Project structure

```text
src/                 React interface and public fictional records
worker/src/          Cloudflare Worker API and private answer key
worker/migrations/   D1 schema migration
.github/workflows/   GitHub Pages deployment
```
