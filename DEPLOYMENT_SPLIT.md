# Deployment split (recommended)

Use two repositories:

1. **Public frontend repository** — `src/`, `index.html`, Vite config, public content, and `.github/workflows/deploy.yml`.
2. **Private backend repository** — `worker/` including `worker/src/index.ts`, D1 schema, and `PRIVATE_OPERATOR_BIBLE.md`.

The frontend's `src/content.ts` is intentionally public and contains only discoverable fictional records and question wording. The private Worker contains canonical answers and the final reveal.

Set the public Pages repository variable `VITE_API_BASE_URL` to the deployed Worker URL. Configure the Worker `ALLOWED_ORIGIN` to the Pages origin. Do not put `SESSION_SECRET` or answer material in GitHub Pages variables or any `VITE_` variable.
