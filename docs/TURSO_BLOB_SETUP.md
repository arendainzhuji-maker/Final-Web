# Turso + Vercel Blob setup (production)

Local development works without these variables: the app uses `data/turso-local.db` and `data/uploads`. **Vercel production requires both Turso and Blob** because the serverless filesystem is ephemeral.

## 1. Turso database

1. Create an account at [https://turso.tech](https://turso.tech) (or sign in with GitHub).
2. Install the CLI (optional but useful):
   ```bash
   npm install -g @turso/cli
   turso auth login
   ```
3. Create a database (pick a region near your Vercel deploy, e.g. `aws-us-east-1`):
   ```bash
   turso db create last-stop-mail
   turso db show last-stop-mail --url
   turso db tokens create last-stop-mail
   ```
4. Copy:
   - **URL** → `TURSO_DATABASE_URL` (looks like `libsql://last-stop-mail-….turso.io`)
   - **Token** → `TURSO_AUTH_TOKEN`

### Load migrated data into Turso

From this repo (after a verified SQLite backup exists):

```bash
npm run db:checkpoint
# note the verifiedPath printed

set TURSO_DATABASE_URL=libsql://…
set TURSO_AUTH_TOKEN=…
npm run db:migrate -- backups/last-stop-mail-verified-XXXXXXXX.sqlite
npm run db:verify
```

On PowerShell use `$env:TURSO_DATABASE_URL="…"` / `$env:TURSO_AUTH_TOKEN="…"`.

Confirm `ok: true` and matching table counts before pointing Vercel at the database.

## 2. Vercel Blob

1. Open the Vercel project → **Storage** → create a **Blob** store (or use an existing one linked to the project).
2. Vercel injects `BLOB_READ_WRITE_TOKEN` automatically when the store is connected to the project.
   - For local upload-to-Blob testing, copy the token from the Blob store settings into `.env.local`.
3. Re-run migration with the token set to upload existing `data/uploads` files and rewrite DB paths to `https://….public.blob.vercel-storage.com/…`:
   ```bash
   set BLOB_READ_WRITE_TOKEN=vercel_blob_rw_…
   npm run db:migrate -- backups/last-stop-mail-verified-XXXXXXXX.sqlite
   ```

Until Blob is configured, media stays on disk under `data/uploads` and is served by `/api/media/[file]`. That works locally only.

## 3. Environment variables checklist

Set these in **Vercel → Project → Settings → Environment Variables** (Production + Preview):

| Variable | Required on Vercel | Notes |
|---|---|---|
| `TURSO_DATABASE_URL` | **Yes** | `libsql://…` from Turso |
| `TURSO_AUTH_TOKEN` | **Yes** | Turso DB token |
| `BLOB_READ_WRITE_TOKEN` | **Yes** | From Vercel Blob store |
| `SESSION_SECRET` | **Yes** | ≥32 chars |
| `ADMIN_EMAIL` | **Yes** | Existing admin login |
| `ADMIN_PASSWORD` | Only for reset | Use with `ADMIN_RESET_PASSWORD=true` once |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | Production canonical URL |
| `NOTIFY_EMAIL` | Recommended | Inquiry notifications |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | For email | Leave blank to skip sending |
| `ALLOW_DB_SEED` | No | Do **not** set to `1` on production |

Optional alias: `LIBSQL_URL` (same value as `TURSO_DATABASE_URL`).

## 4. After deploy smoke checks

1. Homepage loads without RecoveryScreen.
2. `/local/…` edition pages show migrated placements and images.
3. Admin login → campaigns list → open an edition → QR panel renders.
4. Inquiry form and newsletter subscribe hit Turso (check Turso dashboard row counts).
5. Admin upload stores a Blob URL (path starts with `https://`).
