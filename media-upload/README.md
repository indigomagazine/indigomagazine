# Media Upload Staging Folder

Place raw article images and media files here before running the upload script. Everything inside this folder (except this README and `.gitkeep`) is ignored by Git so large assets never enter repository history.

## Folder Structure

```text
media-upload/
  <issue-name>/
    <article-name>/
      your-images-here.jpg
```

For standalone rolling articles, use `rollingcontent` as `<issue-name>`:

```text
media-upload/
  rollingcontent/
    <article-name>/
      your-images-here.jpg
```

## Uploading Files

From the project root, run:

```bash
pnpm upload:media <issue-name> <article-name>
```

Previewing changes without uploading:

```bash
pnpm upload:media <issue-name> <article-name> --dry-run
```

Generating `media.js` after uploading (if you created the component folder afterward):

```bash
pnpm media:manifest <issue-name> <article-name>
```

See [HOW_TO_UPLOAD_MEDIA.md](../docs/guides/HOW_TO_UPLOAD_MEDIA.md) for the full walkthrough.
