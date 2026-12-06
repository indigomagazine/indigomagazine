const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const FILENAME_RE = /^[a-z0-9][a-z0-9._-]{0,127}$/;
const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB per file

const ALLOWED_EXTENSIONS = new Map([
  [".webp", "image/webp"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".gif", "image/gif"],
  [".svg", "image/svg+xml"],
  [".avif", "image/avif"],
  [".mp3", "audio/mpeg"],
  [".wav", "audio/wav"],
  [".ogg", "audio/ogg"],
  [".mp4", "video/mp4"],
  [".webm", "video/webm"],
]);

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function constantTimeEqual(a, b) {
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

function getExtension(filename) {
  const dotIndex = filename.lastIndexOf(".");
  if (dotIndex <= 0) return "";
  return filename.slice(dotIndex).toLowerCase();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return jsonResponse({ ok: true, service: "indigo-media-upload" });
    }

    if (request.method !== "POST" || url.pathname !== "/upload") {
      return jsonResponse({ error: "Not found. Use POST /upload." }, 404);
    }

    if (!env.UPLOAD_TOKEN) {
      return jsonResponse(
        { error: "Server misconfigured: UPLOAD_TOKEN secret is not set." },
        500,
      );
    }

    if (!env.MEDIA_BUCKET) {
      return jsonResponse(
        { error: "Server misconfigured: MEDIA_BUCKET R2 binding is missing." },
        500,
      );
    }

    const authHeader = request.headers.get("Authorization") || "";
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    const providedToken = match ? match[1].trim() : "";

    if (!providedToken || !(await constantTimeEqual(providedToken, env.UPLOAD_TOKEN))) {
      return jsonResponse({ error: "Unauthorized." }, 401);
    }

    let formData;
    try {
      formData = await request.formData();
    } catch {
      return jsonResponse({ error: "Expected multipart/form-data body." }, 400);
    }

    const issue = String(formData.get("issue") || "").trim().toLowerCase();
    const article = String(formData.get("article") || "").trim().toLowerCase();
    const overwrite = String(formData.get("overwrite") || "false").toLowerCase() === "true";
    const file = formData.get("file");

    if (!SLUG_RE.test(issue)) {
      return jsonResponse(
        { error: "Invalid issue slug. Use lowercase letters, numbers, and hyphens only." },
        400,
      );
    }

    if (!SLUG_RE.test(article)) {
      return jsonResponse(
        { error: "Invalid article slug. Use lowercase letters, numbers, and hyphens only." },
        400,
      );
    }

    if (!file || typeof file === "string") {
      return jsonResponse({ error: "Missing file field in form data." }, 400);
    }

    const rawFilename = String(formData.get("filename") || file.name || "").trim().toLowerCase();
    if (!FILENAME_RE.test(rawFilename) || rawFilename.includes("..")) {
      return jsonResponse(
        {
          error:
            "Invalid filename. Use lowercase letters, numbers, dots, hyphens, or underscores only.",
        },
        400,
      );
    }

    const ext = getExtension(rawFilename);
    const contentType = ALLOWED_EXTENSIONS.get(ext);
    if (!contentType) {
      return jsonResponse(
        {
          error: `Unsupported file extension "${ext}". Allowed: ${[...ALLOWED_EXTENSIONS.keys()].join(", ")}`,
        },
        400,
      );
    }

    if (file.size === 0) {
      return jsonResponse({ error: "File is empty." }, 400);
    }

    if (file.size > MAX_FILE_BYTES) {
      return jsonResponse(
        { error: `File exceeds ${MAX_FILE_BYTES / (1024 * 1024)} MB limit.` },
        413,
      );
    }

    const key = `articlephotos/${issue}/${article}/${rawFilename}`;
    const cdnBase = (env.PUBLIC_CDN_BASE || "https://cdn.indigomagazinetx.com").replace(/\/+$/, "");
    const publicUrl = `${cdnBase}/${key}`;

    if (!overwrite) {
      const existing = await env.MEDIA_BUCKET.head(key);
      if (existing) {
        return jsonResponse(
          {
            error: "File already exists on CDN. Re-run with --overwrite to replace it.",
            key,
            url: publicUrl,
          },
          409,
        );
      }
    }

    await env.MEDIA_BUCKET.put(key, file.stream(), {
      httpMetadata: {
        contentType,
        cacheControl: "public, max-age=3600",
      },
    });

    return jsonResponse(
      {
        ok: true,
        key,
        url: publicUrl,
        size: file.size,
        contentType,
      },
      201,
    );
  },
};
