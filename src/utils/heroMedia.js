// Dynamically discover all article media manifests under src/components/IssueArticles/<issue>/<article>/media.js.
// When team members run `pnpm upload:media <issue> <article>` (or `pnpm media:manifest`),
// Vite automatically picks up new or updated media.js files without manual map edits.
const MEDIA_MODULES = import.meta.glob(
  "../components/IssueArticles/*/*/media.js",
  { eager: true },
);

const HERO_IMAGE_EXT_RE = /\.(webp|jpe?g|png|avif)(\?.*)?$/i;
const MODULE_PATH_RE = /\/IssueArticles\/([^/]+)\/([^/]+)\/media\.js$/i;

function isHeroImageUrl(value) {
  return typeof value === "string" && HERO_IMAGE_EXT_RE.test(value.trim());
}

function parseModuleMeta(modulePath) {
  const normalized = modulePath.replace(/\\/g, "/");
  const match = normalized.match(MODULE_PATH_RE);
  if (!match) return null;
  return {
    issue: match[1].toLowerCase(),
    article: match[2].toLowerCase(),
  };
}

function extractUrlsFromModule(mod) {
  const media = mod?.MEDIA ?? mod?.default;
  if (!media || typeof media !== "object") return [];
  return Object.values(media).filter(isHeroImageUrl);
}

/**
 * Returns a deduplicated list of Cloudflare CDN image URLs collected from
 * `src/components/IssueArticles/<issue>/<article>/media.js` files.
 *
 * @param {object} [config]
 * @param {string} [config.activeGroup="genesis"] - Issue folder name (e.g. "genesis") or "all".
 * @param {string[]} [config.excludeArticles=[]] - Optional article slugs to skip (e.g. ["ultima"] or ["genesis/ultima"]).
 * @param {string[]} [config.excludeUrls=[]] - Optional specific image URLs to skip.
 * @param {string[] | Record<string, string[]>} [config.cdnImages] - Optional fallback/extra CDN URLs from hero-config.json.
 * @returns {string[]}
 */
export function getHeroImages(config = {}) {
  const activeGroup = (config.activeGroup || "all").trim().toLowerCase();
  const excludedArticles = new Set(
    (config.excludeArticles || []).map((entry) => String(entry).trim().toLowerCase()),
  );
  const excludedUrls = new Set(
    (config.excludeUrls || []).map((url) => String(url).trim()),
  );

  const imageSet = new Set();

  const collectFromManifests = (filterByIssue) => {
    for (const [modulePath, mod] of Object.entries(MEDIA_MODULES)) {
      const meta = parseModuleMeta(modulePath);
      if (!meta) continue;

      if (filterByIssue && activeGroup !== "all" && meta.issue !== activeGroup) {
        continue;
      }

      if (
        excludedArticles.has(meta.article) ||
        excludedArticles.has(`${meta.issue}/${meta.article}`)
      ) {
        continue;
      }

      for (const url of extractUrlsFromModule(mod)) {
        if (!excludedUrls.has(url)) {
          imageSet.add(url);
        }
      }
    }
  };

  // 1. Pull images from matching issue media.js manifests
  collectFromManifests(true);

  // 2. Include optional manual CDN overrides/legacy issue lists from hero-config.json
  const cdn = config.cdnImages;
  if (Array.isArray(cdn)) {
    for (const url of cdn) {
      if (isHeroImageUrl(url) && !excludedUrls.has(url)) {
        imageSet.add(url);
      }
    }
  } else if (cdn && typeof cdn === "object") {
    const lists =
      activeGroup === "all"
        ? Object.values(cdn)
        : [cdn[activeGroup]];

    for (const list of lists) {
      if (!Array.isArray(list)) continue;
      for (const url of list) {
        if (isHeroImageUrl(url) && !excludedUrls.has(url)) {
          imageSet.add(url);
        }
      }
    }
  }

  // 3. Fallback to all discovered media.js images if the configured group is empty
  if (imageSet.size === 0) {
    collectFromManifests(false);
  }

  return Array.from(imageSet);
}
