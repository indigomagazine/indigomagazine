# Updating Hero Images

The homepage `HeroSection` automatically pulls Cloudflare CDN image URLs from the `media.js` manifests generated inside `src/components/IssueArticles/<issue>/<article>/media.js`.

## How It Works

- `src/utils/heroMedia.js` uses Vite's `import.meta.glob` to discover every `src/components/IssueArticles/*/*/media.js` file at build and dev time.
- When a team member runs `pnpm upload:media <issue> <article>` (or `pnpm media:manifest <issue> <article>`), the new or updated `media.js` file is picked up automatically with no manual list updates required.
- Only image URLs (`.webp`, `.jpg`, `.jpeg`, `.png`, `.avif`) are included, so audio/video/SVG assets in `media.js` are skipped automatically.
- `src/data/hero-config.json` controls which issue's manifests are active.

## Switching the Active Issue

Open `src/data/hero-config.json` and set `activeGroup` to the issue folder name (for example `"genesis"`), or `"all"` to pull from every issue's `media.js` files:

```json
{
  "activeGroup": "genesis",
  "excludeArticles": [],
  "excludeUrls": []
}
```

## Excluding Specific Articles or Photos

- Add an article slug (e.g. `"ultima"` or `"genesis/ultima"`) to `excludeArticles` in `src/data/hero-config.json` to keep that article's images out of the hero rotation.
- Add individual CDN URLs to `excludeUrls` to skip specific images.
- Older issues without `media.js` files (such as `"andscene"`) can still be served via the `cdnImages` map in `src/data/hero-config.json`.
