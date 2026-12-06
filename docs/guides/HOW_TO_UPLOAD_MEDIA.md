# Uploading Article Media

Article images, audio, and video live on the Indigo Magazine Cloudflare CDN (`https://cdn.indigomagazinetx.com/`). Use the `media-upload/` staging folder and the `pnpm upload:media` script to optimize, rename, and upload assets into the right CDN folder automatically.

---

## One-Time Setup

1. Copy `.env.example` to `.env.local` in the project root:
   ```bash
   cp .env.example .env.local
   ```
2. Ask a dev lead for this semester's `MEDIA_UPLOAD_URL` and `MEDIA_UPLOAD_TOKEN` values and paste them into `.env.local`.
   - Never commit `.env.local` (it is ignored by Git).

---

## Adding Media Steps

### 1. Staging Files Locally

Create a folder inside `media-upload/` matching your issue and article slugs (lowercase, hyphens only):

```text
media-upload/
  <issue-name>/
    <article-name>/
      cover.jpg
      hero-shot.png
```

Examples:
- Issue article: `media-upload/genesis/my-article/`
- Standalone rolling article: `media-upload/rollingcontent/my-article/`

Everything inside `media-upload/` is ignored by Git.

### 2. Previewing Before Uploading (Optional)

Run a dry run to check the cleaned filenames, optimized file sizes, and final CDN URLs without uploading anything:

```bash
pnpm upload:media <issue-name> <article-name> --dry-run
```

### 3. Uploading to Cloudflare

Run the upload command from the project root:

```bash
pnpm upload:media <issue-name> <article-name>
```

The script automatically:
- Normalizes filenames to lowercase with hyphens (for example, `Cover Photo (1).JPG` becomes `cover-photo-1.webp`).
- Resizes oversized photos (max 2400px) and converts raster images to `.webp` for fast page loads.
- Passes `.gif`, `.svg`, `.mp3`, `.wav`, `.ogg`, `.mp4`, and `.webm` files through untouched.
- Uploads every file to `https://cdn.indigomagazinetx.com/articlephotos/<issue-name>/<article-name>/<filename>`.
- Writes or updates `src/components/IssueArticles/<issue-name>/<article-name>/media.js` if that component folder exists, and prints every CDN URL in the terminal.
- Prompts you if any files have already been uploaded to the CDN so you can choose whether to overwrite them (`y/N`) while still updating `media.js` with their CDN URLs.

### Generating `media.js` After Uploading

If you uploaded your images before creating `src/components/IssueArticles/<issue-name>/<article-name>/`, create the component folder and run:

```bash
pnpm media:manifest <issue-name> <article-name>
```

This generates `media.js` locally from your `media-upload/<issue-name>/<article-name>/` files without re-uploading anything. (If you originally uploaded with `--no-optimize`, include `--no-optimize` here too so the file extensions match.)

### 4. Referencing Media in Code

Import the generated `MEDIA` object inside your article component:

```jsx
import { MEDIA } from "./media";

export default function MyArticle() {
  return <img src={MEDIA.coverPhoto1} alt="Article cover" />;
}
```

For your article card in `src/data/issues/<issue>.js`, paste the printed CDN URL into the `image` field:

```js
image: "https://cdn.indigomagazinetx.com/articlephotos/genesis/my-article/cover-photo-1.webp",
```

---

## Useful Flags

| Flag | Purpose |
| --- | --- |
| `--manifest-only` | Generate `media.js` without uploading (same as `pnpm media:manifest`). |
| `--dry-run` | Preview cleaned names, sizes, and CDN URLs without uploading. |
| `--overwrite` | Replace an existing CDN file with the same name without prompting. |
| `--no-optimize` | Keep original `.jpg`/`.png` formats and dimensions instead of converting to `.webp`. |
| `--max-width=1800` | Override the max image dimension in pixels (default: `2400`). |
| `--quality=85` | Override WebP compression quality from `1` to `100` (default: `82`). |
| `--out=<path>` | Write the generated `media.js` manifest to a custom path. |
| `--no-manifest` | Print CDN URLs without writing a `media.js` file. |

---

## Rules

- Do not place article photos inside `public/` or `src/assets/`. Keep those folders for site-wide logos, icons, fonts, and cursors.
- Keep `<issue-name>` and `<article-name>` lowercase with hyphens only.
- Commit only code files (including the generated `media.js` URL manifest), never raw images.
- Verify every image loads in `pnpm dev` before opening a pull request.

---

## Troubleshooting

- **Missing `MEDIA_UPLOAD_URL` or `MEDIA_UPLOAD_TOKEN`:** Confirm `.env.local` exists in the repo root and has both values filled in.
- **401 Unauthorized:** Your semester token may have rotated. Ask a dev lead for the current `MEDIA_UPLOAD_TOKEN`.
- **Images already uploaded (409):** The script tells you which files already exist on the CDN, asks whether to overwrite them (`y/N`), and still writes their CDN URLs into `media.js`. To generate `media.js` without contacting the CDN at all, run `pnpm media:manifest <issue-name> <article-name>`.
- **File exceeds 15 MB limit:** Drop `--no-optimize` so the script compresses the image, or compress audio/video before uploading.

---

## Lead Reference

Instructions for deploying the Cloudflare Worker proxy and rotating the semester token live in [workers/media-upload/README.md](../../workers/media-upload/README.md).
