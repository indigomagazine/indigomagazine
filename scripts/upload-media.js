import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import readline from "node:readline/promises";

const ROOT_DIR = process.cwd();
const STAGING_ROOT = path.join(ROOT_DIR, "media-upload");
const ISSUE_ARTICLES_ROOT = path.join(ROOT_DIR, "src", "components", "IssueArticles");
const DEFAULT_CDN_BASE = "https://cdn.indigomagazinetx.com";

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const MAX_FILE_BYTES = 15 * 1024 * 1024; // Must match workers/media-upload/src/index.js

const OPTIMIZABLE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".tif",
  ".tiff",
]);

const PASSTHROUGH_EXTENSIONS = new Map([
  [".gif", "image/gif"],
  [".svg", "image/svg+xml"],
  [".mp3", "audio/mpeg"],
  [".wav", "audio/wav"],
  [".ogg", "audio/ogg"],
  [".mp4", "video/mp4"],
  [".webm", "video/webm"],
]);

const MIME_BY_EXT = new Map([
  [".webp", "image/webp"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".avif", "image/avif"],
  ...PASSTHROUGH_EXTENSIONS,
]);

function printUsage() {
  console.log(`Usage:
  pnpm upload:media <issue> <article> [options]
  pnpm media:manifest <issue> <article> [options]

Examples:
  pnpm upload:media genesis my-article
  pnpm upload:media genesis my-article --dry-run
  pnpm media:manifest genesis my-article
  pnpm upload:media rollingcontent chalk-interview --no-optimize
  pnpm upload:media genesis my-article --overwrite

Options:
  --manifest-only    Generate media.js from media-upload/ without uploading to Cloudflare
  --dry-run          Preview renamed filenames, sizes, and CDN URLs without uploading
  --overwrite        Replace existing files on the CDN with the same name
  --no-optimize      Keep original image formats/dimensions instead of converting to WebP
  --max-width=<px>   Max width/height in pixels when optimizing (default: 2400)
  --quality=<1-100>  WebP quality when optimizing (default: 82)
  --out=<path>       Custom output path for generated media.js manifest
  --no-manifest      Skip writing media.js (still prints all CDN URLs)
  -h, --help         Show this help message

Staging folder:
  media-upload/<issue>/<article>/
`);
}

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function parseArgs(argv) {
  const positional = [];
  const options = {
    dryRun: false,
    manifestOnly: false,
    overwrite: false,
    optimize: true,
    maxWidth: 2400,
    quality: 82,
    manifest: true,
    out: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      options.help = true;
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--manifest-only") {
      options.manifestOnly = true;
    } else if (arg === "--overwrite") {
      options.overwrite = true;
    } else if (arg === "--no-optimize") {
      options.optimize = false;
    } else if (arg === "--no-manifest") {
      options.manifest = false;
    } else if (arg.startsWith("--max-width=")) {
      options.maxWidth = Number(arg.slice("--max-width=".length));
    } else if (arg.startsWith("--quality=")) {
      options.quality = Number(arg.slice("--quality=".length));
    } else if (arg.startsWith("--out=")) {
      options.out = arg.slice("--out=".length);
    } else if (arg === "--out" && argv[i + 1]) {
      options.out = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }

  if (!Number.isFinite(options.maxWidth) || options.maxWidth < 100) {
    throw new Error("--max-width must be a number >= 100.");
  }
  if (!Number.isFinite(options.quality) || options.quality < 1 || options.quality > 100) {
    throw new Error("--quality must be a number between 1 and 100.");
  }

  return { positional, options };
}

function slugifySegment(raw) {
  return raw
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function buildCleanFilename(originalName, convertToWebp) {
  const parsed = path.parse(originalName);
  const originalExt = parsed.ext.toLowerCase();
  const baseSlug = slugifySegment(parsed.name) || "asset";
  const finalExt = convertToWebp ? ".webp" : originalExt;
  return `${baseSlug}${finalExt}`;
}

function toCamelKey(filename) {
  const base = path.parse(filename).name;
  const parts = base.split(/[^a-z0-9]+/i).filter(Boolean);
  if (parts.length === 0) return "asset";
  let key = parts
    .map((part, idx) =>
      idx === 0 ? part.toLowerCase() : part[0].toUpperCase() + part.slice(1).toLowerCase(),
    )
    .join("");
  if (/^[0-9]/.test(key)) {
    key = `media${key[0].toUpperCase()}${key.slice(1)}`;
  }
  return key;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function loadSharp() {
  try {
    const mod = await import("sharp");
    return mod.default || mod;
  } catch {
    return null;
  }
}

async function prepareFile(filePath, sharpLib, options, usedNames) {
  const originalName = path.basename(filePath);
  const originalExt = path.extname(originalName).toLowerCase();

  const isOptimizable = OPTIMIZABLE_EXTENSIONS.has(originalExt);
  const isPassthrough = PASSTHROUGH_EXTENSIONS.has(originalExt);

  if (!isOptimizable && !isPassthrough) {
    return { skipped: true, reason: `unsupported extension "${originalExt || "(none)"}"`, originalName };
  }

  let originalSize = 0;
  let outputSize = 0;
  let outputBuffer = null;
  let convertToWebp = false;

  if (options.manifestOnly) {
    convertToWebp = isOptimizable && options.optimize;
  } else {
    const originalBuffer = await fs.promises.readFile(filePath);
    originalSize = originalBuffer.length;
    outputBuffer = originalBuffer;

    if (isOptimizable && options.optimize && sharpLib) {
      convertToWebp = true;
      outputBuffer = await sharpLib(originalBuffer)
        .rotate()
        .resize({
          width: options.maxWidth,
          height: options.maxWidth,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: options.quality })
        .toBuffer();
    }
    outputSize = outputBuffer.length;
  }

  let targetName = buildCleanFilename(originalName, convertToWebp);
  if (usedNames.has(targetName)) {
    const parsed = path.parse(targetName);
    let counter = 2;
    while (usedNames.has(`${parsed.name}-${counter}${parsed.ext}`)) {
      counter += 1;
    }
    targetName = `${parsed.name}-${counter}${parsed.ext}`;
  }
  usedNames.add(targetName);

  const finalExt = path.extname(targetName).toLowerCase();
  const contentType = MIME_BY_EXT.get(finalExt) || "application/octet-stream";

  return {
    skipped: false,
    originalName,
    targetName,
    originalSize,
    outputSize,
    buffer: outputBuffer,
    contentType,
  };
}

async function promptYesNo(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    const answer = (await rl.question(question)).trim().toLowerCase();
    return answer === "y" || answer === "yes";
  } finally {
    rl.close();
  }
}

function readExistingManifestEntries(manifestPath) {
  if (!fs.existsSync(manifestPath)) return {};
  const text = fs.readFileSync(manifestPath, "utf8");
  const entries = {};
  const lineRe = /^\s*([A-Za-z_$][A-Za-z0-9_$]*|"[^"]+")\s*:\s*"([^"]+)"\s*,?\s*$/gm;
  let match;
  while ((match = lineRe.exec(text)) !== null) {
    const rawKey = match[1].replace(/^"|"$/g, "");
    entries[rawKey] = match[2];
  }
  return entries;
}

function writeManifest(manifestPath, issue, article, uploadedItems) {
  const entries = readExistingManifestEntries(manifestPath);

  for (const item of uploadedItems) {
    const baseKey = toCamelKey(item.targetName);
    let key = baseKey;
    let counter = 2;
    while (key in entries && entries[key] !== item.url) {
      key = `${baseKey}${counter}`;
      counter += 1;
    }
    entries[key] = item.url;
  }

  const sortedKeys = Object.keys(entries).sort((a, b) => a.localeCompare(b));
  const lines = [
    `// Auto-generated by pnpm upload:media ${issue} ${article}`,
    `// Import in your component: import { MEDIA } from "./media";`,
    "export const MEDIA = {",
    ...sortedKeys.map((key) => `  ${key}: "${entries[key]}",`),
    "};",
    "",
  ];

  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, lines.join("\n"), "utf8");
}

async function uploadToWorker({ uploadUrl, uploadToken, issue, article, item, overwrite }) {
  const endpoint = `${uploadUrl.replace(/\/+$/, "")}/upload`;
  const form = new FormData();
  form.append("issue", issue);
  form.append("article", article);
  form.append("filename", item.targetName);
  form.append("overwrite", overwrite ? "true" : "false");
  form.append("file", new Blob([item.buffer], { type: item.contentType }), item.targetName);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${uploadToken}`,
    },
    body: form,
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = { error: await response.text() };
  }

  if (!response.ok) {
    const detail = payload?.error || `HTTP ${response.status}`;
    const err = new Error(detail);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

async function main() {
  // Load .env.local first, then .env as fallback
  loadEnvFile(path.join(ROOT_DIR, ".env.local"));
  loadEnvFile(path.join(ROOT_DIR, ".env"));

  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`Error: ${error.message}\n`);
    printUsage();
    process.exit(1);
  }

  const { positional, options } = parsed;
  if (options.help || positional.length < 2) {
    printUsage();
    process.exit(options.help ? 0 : 1);
  }

  const issue = positional[0].trim().toLowerCase();
  const article = positional[1].trim().toLowerCase();

  if (!SLUG_RE.test(issue)) {
    console.error(
      `Invalid issue slug "${positional[0]}". Use lowercase letters, numbers, and hyphens (for example: "${slugifySegment(positional[0]) || "genesis"}").`,
    );
    process.exit(1);
  }

  if (!SLUG_RE.test(article)) {
    console.error(
      `Invalid article slug "${positional[1]}". Use lowercase letters, numbers, and hyphens (for example: "${slugifySegment(positional[1]) || "my-article"}").`,
    );
    process.exit(1);
  }

  const sourceDir = path.join(STAGING_ROOT, issue, article);
  if (!fs.existsSync(sourceDir)) {
    console.error(`Staging folder not found: ${path.relative(ROOT_DIR, sourceDir)}`);
    console.error(`Create that folder and drop your article images inside it, then re-run.`);
    process.exit(1);
  }

  const dirEntries = await fs.promises.readdir(sourceDir, { withFileTypes: true });
  const filePaths = dirEntries
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .map((entry) => path.join(sourceDir, entry.name))
    .sort((a, b) => a.localeCompare(b));

  if (filePaths.length === 0) {
    console.error(`No files found in ${path.relative(ROOT_DIR, sourceDir)}.`);
    process.exit(1);
  }

  const defaultComponentDir = path.join(ISSUE_ARTICLES_ROOT, issue, article);
  const manifestPath = options.out
    ? path.resolve(ROOT_DIR, options.out)
    : fs.existsSync(defaultComponentDir)
      ? path.join(defaultComponentDir, "media.js")
      : null;

  if (options.manifestOnly && !manifestPath) {
    console.error(
      `No component folder found at src/components/IssueArticles/${issue}/${article}/.`,
    );
    console.error(
      `Create that folder first (or pass --out <path>/media.js), then re-run pnpm media:manifest ${issue} ${article}.`,
    );
    process.exit(1);
  }

  const uploadUrl = process.env.MEDIA_UPLOAD_URL || "";
  const uploadToken = process.env.MEDIA_UPLOAD_TOKEN || "";

  if (!options.dryRun && !options.manifestOnly) {
    if (!uploadUrl || uploadUrl.includes("<your-subdomain>")) {
      console.error("Missing MEDIA_UPLOAD_URL in .env.local.");
      console.error("Copy .env.example to .env.local and fill in MEDIA_UPLOAD_URL and MEDIA_UPLOAD_TOKEN.");
      process.exit(1);
    }
    if (!uploadToken) {
      console.error("Missing MEDIA_UPLOAD_TOKEN in .env.local.");
      console.error("Ask a dev lead for this semester's upload token.");
      process.exit(1);
    }
  }

  const sharpLib = !options.manifestOnly && options.optimize ? await loadSharp() : null;
  if (!options.manifestOnly && options.optimize && !sharpLib) {
    console.warn("Warning: sharp is not installed; uploading images without optimization.");
  }

  const modeLabel = options.manifestOnly
    ? " (MANIFEST ONLY)"
    : options.dryRun
      ? " (DRY RUN)"
      : "";

  console.log(
    `Processing ${filePaths.length} file(s) from media-upload/${issue}/${article}/${modeLabel}...`,
  );

  const usedNames = new Set();
  const prepared = [];
  const skipped = [];

  for (const filePath of filePaths) {
    const result = await prepareFile(filePath, sharpLib, options, usedNames);
    if (result.skipped) {
      skipped.push(result);
    } else {
      prepared.push(result);
    }
  }

  for (const item of skipped) {
    console.log(`  [skip] ${item.originalName} (${item.reason})`);
  }

  if (prepared.length === 0) {
    console.error("No supported media files found.");
    process.exit(1);
  }

  if (options.manifestOnly) {
    const manifestItems = prepared.map((item) => {
      const key = `articlephotos/${issue}/${article}/${item.targetName}`;
      const url = `${DEFAULT_CDN_BASE}/${key}`;
      console.log(`  [manifest] ${item.originalName} -> ${url}`);
      return { ...item, key, url };
    });

    if (options.dryRun) {
      console.log(`\nDry run: would write manifest to ${path.relative(ROOT_DIR, manifestPath)}`);
    } else {
      writeManifest(manifestPath, issue, article, manifestItems);
      console.log(`\nGenerated manifest: ${path.relative(ROOT_DIR, manifestPath)}`);
    }
    return;
  }

  const uploaded = [];
  const alreadyExists = [];
  const failed = [];

  for (const item of prepared) {
    const key = `articlephotos/${issue}/${article}/${item.targetName}`;
    const cdnUrl = `${DEFAULT_CDN_BASE}/${key}`;
    const sizeInfo =
      item.originalSize !== item.outputSize
        ? `${formatBytes(item.originalSize)} -> ${formatBytes(item.outputSize)}`
        : formatBytes(item.outputSize);

    if (item.outputSize > MAX_FILE_BYTES) {
      const msg = `exceeds ${formatBytes(MAX_FILE_BYTES)} limit (${formatBytes(item.outputSize)})`;
      console.error(`  [fail] ${item.originalName}: ${msg}`);
      failed.push({ item, error: msg });
      continue;
    }

    if (options.dryRun) {
      console.log(`  [dry-run] ${item.originalName} -> ${key} (${sizeInfo})`);
      uploaded.push({ ...item, key, url: cdnUrl });
      continue;
    }

    try {
      const res = await uploadToWorker({
        uploadUrl,
        uploadToken,
        issue,
        article,
        item,
        overwrite: options.overwrite,
      });
      console.log(`  [ok] ${item.originalName} -> ${res.url} (${sizeInfo})`);
      uploaded.push({ ...item, key: res.key, url: res.url });
    } catch (error) {
      if (error.status === 409) {
        const existingKey = error.payload?.key || key;
        const existingUrl = error.payload?.url || cdnUrl;
        console.log(`  [exists] ${item.originalName} -> already uploaded on CDN (${existingUrl})`);
        alreadyExists.push({ ...item, key: existingKey, url: existingUrl, sizeInfo });
      } else {
        console.error(`  [fail] ${item.originalName}: ${error.message}`);
        failed.push({ item, error: error.message });
      }
    }
  }

  if (alreadyExists.length > 0 && !options.dryRun) {
    console.log(
      `\nNotice: ${alreadyExists.length} image(s) have already been uploaded to the CDN.`,
    );

    if (process.stdin.isTTY && process.stdout.isTTY) {
      const shouldOverwrite = await promptYesNo(
        `Overwrite these ${alreadyExists.length} existing file(s) on the CDN? (y/N): `,
      );
      if (shouldOverwrite) {
        const remaining = [];
        for (const item of alreadyExists) {
          try {
            const res = await uploadToWorker({
              uploadUrl,
              uploadToken,
              issue,
              article,
              item,
              overwrite: true,
            });
            console.log(`  [overwritten] ${item.originalName} -> ${res.url} (${item.sizeInfo})`);
            uploaded.push({ ...item, key: res.key, url: res.url });
          } catch (error) {
            console.error(`  [fail] ${item.originalName}: ${error.message}`);
            failed.push({ item, error: error.message });
            remaining.push(item);
          }
        }
        alreadyExists.length = 0;
        alreadyExists.push(...remaining);
      } else {
        console.log("Keeping existing CDN files untouched.");
      }
    } else {
      console.log(
        "Skipping re-upload for already-uploaded file(s) (re-run with --overwrite to replace them).",
      );
    }
  }

  const manifestItems = [...uploaded, ...alreadyExists];

  console.log("\n--- Summary ---");
  console.log(
    `Uploaded: ${uploaded.length}, Already on CDN: ${alreadyExists.length}, Skipped: ${skipped.length}, Failed: ${failed.length}`,
  );

  if (manifestItems.length > 0) {
    console.log("\nCDN URLs:");
    for (const item of manifestItems) {
      console.log(`  ${toCamelKey(item.targetName)}: "${item.url}"`);
    }

    if (options.manifest && manifestPath) {
      if (options.dryRun) {
        console.log(`\nDry run: would write manifest to ${path.relative(ROOT_DIR, manifestPath)}`);
      } else {
        writeManifest(manifestPath, issue, article, manifestItems);
        console.log(`\nUpdated manifest: ${path.relative(ROOT_DIR, manifestPath)}`);
      }
    } else if (options.manifest && !manifestPath) {
      console.log(
        `\nTip: No component folder found at src/components/IssueArticles/${issue}/${article}/.`,
      );
      console.log(
        `After creating that folder, run: pnpm media:manifest ${issue} ${article}`,
      );
      console.log(
        `(or pass --out <path>/media.js) to generate media.js without re-uploading.`,
      );
    }
  }

  if (failed.length > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(`Unexpected error: ${error.message}`);
  process.exit(1);
});
