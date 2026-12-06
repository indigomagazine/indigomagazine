# Media Upload Worker

Cloudflare Worker proxy that lets Indigo Magazine developers upload article assets directly into Cloudflare R2 without holding raw R2 admin credentials.

## Guardrails

- Restricts writes strictly to `articlephotos/<issue>/<article>/<filename>`.
- Exposes no delete endpoint (write-only).
- Rejects overwriting existing files unless `overwrite=true` is explicitly passed.
- Validates slugs, filenames, allowed media extensions, and a 15 MB per-file size limit.
- Requires a shared bearer token stored as a Cloudflare Worker secret (`UPLOAD_TOKEN`).

## Deploying (Leads Only)

1. Confirm `bucket_name` in [wrangler.toml](./wrangler.toml) matches your Cloudflare R2 bucket name.
2. Sign in to Cloudflare from this folder:
   ```bash
   cd workers/media-upload
   npx wrangler login
   ```
3. Set the semester upload token:
   ```bash
   npx wrangler secret put UPLOAD_TOKEN
   ```
4. Deploy the Worker:
   ```bash
   npx wrangler deploy
   ```
5. Verify the Worker is reachable:
   ```bash
   curl https://<your-worker-url>/health
   ```
6. Share the Worker URL (`MEDIA_UPLOAD_URL`) and semester token (`MEDIA_UPLOAD_TOKEN`) with developers through a private team channel so they can paste both into their local `.env.local`.

## Rotating the Token

At the start of a new semester (or if a token leaks), run:

```bash
cd workers/media-upload
npx wrangler secret put UPLOAD_TOKEN
```

The previous token stops working immediately with no code changes required.
