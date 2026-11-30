# PRD: Sanity Article Management and Submission System

| | |
| --- | --- |
| **Status** | Draft v2 (Cloudflare CDN + Embedded Studio) |
| **Date** | 2026-11-29 |
| **Owners** | Dev team (implementation), Writing director / officers (review and approval) |
| **Scope** | Standard data-driven articles (`/articles`, `/submit`, `/studio`) |

---

## 1. Overview

Indigo Magazine currently publishes standard articles by committing JSON files and images directly into the repository. This PRD defines a self-service publishing workflow backed by **Sanity** for structured content and **Cloudflare R2 (`https://cdn.indigomagazinetx.com/`)** for images, so writers (both members and non-members) can submit articles on the website and officers can review, edit, and publish them without developer involvement or custom user-account code.

Key architecture choices:

- **Embedded Sanity Studio (`/studio/$`):** Mounted inside this Vite + TanStack Router app as a lazy-loaded route for officers (staying within Sanity's 20-user free tier).
- **Public submission page (`/submit`) + Vercel Function (`/api/submit`):** Allows unlimited writers and non-members to submit articles without Sanity accounts, keeping Sanity and Cloudflare R2 write credentials strictly server-side.
- **Single media CDN (Cloudflare):** Uploads submitted images directly to the existing Cloudflare R2 bucket (`https://cdn.indigomagazinetx.com/articlephotos/rollingcontent/<slug>/<filename>`) instead of introducing Sanity's separate image CDN. Sanity stores the resulting CDN URLs alongside required `alt` text and optional captions.
- **Existing content block format:** Stores article bodies using the block shapes already rendered by `Renderer.jsx` and `StandardTemplate.jsx` (`heading`, `text`, `image`, `gallery`, `quote`, `credits`), avoiding a frontend template rewrite.

---

## 2. Goals and Non-Goals

### Goals

1. Allowing Indigo members and outside contributors to submit articles and images from `/submit` without logging in.
2. Uploading submitted images directly to the existing Cloudflare CDN (`https://cdn.indigomagazinetx.com/`) under a predictable `articlephotos/rollingcontent/<slug>/` path.
3. Storing incoming submissions as unpublished drafts in a dedicated review queue inside Sanity.
4. Giving officers an embedded `/studio` management page for viewing, editing, and approving submissions into live articles.
5. Serving published articles through the existing `ArticlesHub`, `Renderer`, and `StandardTemplate` components via `src/services/api.ts`.
6. Keeping existing static articles (`src/data/posts/*.json`) working during and after rollout.

### Non-Goals

- Building custom user accounts, passwords, or session auth in React.
- Introducing a second image CDN (Sanity Image Assets will not be used for article photos).
- Replacing bespoke interactive issue articles under `src/components/IssueArticles/`.
- Migrating to Sanity Portable Text in v1 (keeping the existing block format first).
- Requiring a GitHub Actions rebuild for every article publish (articles load live from Sanity's read CDN).

---

## 3. Users and Roles

Only officers accessing `/studio` hold Sanity accounts. Readers and submitters do not count toward Sanity's 20-user free-tier limit.

| Role | Surface | Access | Counts Toward 20-User Limit |
| --- | --- | --- | --- |
| **Writer / Non-Member** | `/submit` | Public (protected by spam check / optional club passcode) | No |
| **Officer / Reviewer** | `/studio` | Sanity login (Google / GitHub / email) | Yes (typically 5–15 officers) |
| **Maintainer (Developer)** | `/studio`, Vercel, Cloudflare, GitHub | Sanity Admin + repo + Vercel/R2 env vars | Yes |
| **Reader** | `/articles`, `/articles/$articleSlug` | Public read via Sanity CDN + Cloudflare CDN | No |

---

## 4. System Architecture

```text
Writer / Non-Member                        Officer (<= 20 Sanity accounts)
        |                                                |
        v                                                v
  /submit (React form)                        /studio/$ (Embedded Sanity Studio)
        |                                                |
        | POST multipart/form-data                       | Sanity Auth (Google/GitHub)
        v                                                v
  Vercel Function (/api/submit)
   |-- uploads images (R2 credentials) -----> Cloudflare R2 (cdn.indigomagazinetx.com)
   |-- creates draft (SANITY_WRITE_TOKEN) --> Sanity Content Lake (drafts.<id> -> published <id>)
                                                         |
                                                         | Public GROQ query (useCdn: true)
                                                         v
                                             src/services/api.ts
                                                         |
                                                         v
                                      /articles & /articles/$articleSlug
                                      (ArticlesHub -> Renderer -> StandardTemplate)
```

### Hosting Split

- **Frontend (existing):** React 19 + Vite + TanStack Router.
- **Submission API:** Vercel Function (`/api/submit`) holding `SANITY_WRITE_TOKEN` and Cloudflare R2 S3-compatible upload credentials as server-side environment secrets, with CORS restricted to `https://indigomagazinetx.com` and local dev.
- **CMS:** Sanity Content Lake storing article metadata, status, and block arrays referencing Cloudflare CDN URLs.
- **Media CDN (existing):** Cloudflare R2 serving `https://cdn.indigomagazinetx.com/`.

---

## 5. End-to-End Data Walkthrough

Tracing one article from submitting in `/submit` to rendering inside `StandardTemplate.jsx`:

### Step 1: Submitting on `/submit`

1. A writer opens `/submit` (`src/routes/submit.jsx`) and fills out:
   - Metadata: `title`, `author`, `category` (dropdown), `summary` (max 300 chars), optional `date`, optional credits (`designers`, `photographers`, `graphics`), optional `coverImage` file.
   - Body blocks: adding paragraphs (`text`), section headings (`heading`), images (`image` with required `alt` and optional `caption`), or galleries (`gallery`), or pasting plain text separated by blank lines.
2. Clicking **Submit** sends a `POST` request (`multipart/form-data`) to the Vercel Function (`/api/submit`).

### Step 2: Processing in the Vercel Function (`/api/submit`)

1. The Vercel Function verifies the spam token (Cloudflare Turnstile) and validates required fields, summary length, allowed image MIME types (`image/jpeg`, `image/png`, `image/webp`), and file sizes (max 5 MB per image).
2. Generating a lowercase, URL-safe `slug` from `title` (checking Sanity for collisions and appending `-2`, `-3` if needed) and sanitizing each uploaded filename to lowercase with hyphens (matching existing CDN naming rules).
3. Uploading `coverImage` and each block image directly to the existing Cloudflare R2 bucket via the S3-compatible API (`PutObjectCommand`) at:
   ```text
   articlephotos/rollingcontent/<slug>/<safe-filename>
   ```
   Producing public URLs in the exact format already used across the site:
   ```text
   https://cdn.indigomagazinetx.com/articlephotos/rollingcontent/<slug>/<safe-filename>
   ```
4. Using `@sanity/client` initialized with `process.env.SANITY_WRITE_TOKEN`, creating a **draft** document with ID `drafts.<uuid>`, `_type: "article"`, `status: "submitted"`, `layout: "standard"`, metadata fields, `coverImage` URL, and the `content` array of blocks referencing those Cloudflare URLs.
5. Returning `201 Created` with the submission reference ID. The article is **not** visible on `/articles` yet because it is a draft with `status: "submitted"`.

### Step 3: Reviewing and Approving in `/studio`

1. An officer navigates to `/studio` (`src/routes/studio.$.jsx`, lazy-loaded so readers never download Studio's bundle) and signs in with Sanity.
2. Studio's desk structure displays a **Submissions Queue** filtered to `_type == "article" && status == "submitted"`.
3. The officer reads the draft, inspects the Cloudflare-hosted images inline in Studio, fixes any typos or missing alt text, sets `status` to `"approved"` (or `"needs_changes"` / `"rejected"`), and clicks **Publish**.
4. Sanity promotes `drafts.<id>` to `<id>` in the Content Lake.

### Step 4: Fetching in `src/services/api.ts`

1. **Hub page (`/articles`):** `src/routes/articles/index.jsx` calls `getAllArticlePosts()` in `src/services/api.ts`.
   - `getAllArticlePosts()` runs a public GROQ query against Sanity's CDN (`useCdn: true`):
     ```groq
     *[_type == "article" && !(_id in path("drafts.**")) && status == "approved"] | order(date desc) {
       "slug": slug.current,
       title,
       summary,
       author,
       category,
       date,
       coverImage
     }
     ```
   - Merges the Sanity results with existing static entries from `src/data/articles/articles-summary.json` (deduplicated by `slug`) and returns `ArticleSummaryDTO[]` to `ArticlesHub.jsx` -> `HubCard.jsx`.
2. **Article page (`/articles/$articleSlug`):** `src/routes/articles/$articleSlug.jsx` calls `getArticle(params.articleSlug)`.
   - `getArticle(slug)` queries Sanity by `slug.current == $slug` (published and `status == "approved"`), projecting each block into the exact shape `StandardTemplate.jsx` expects:
     ```groq
     *[_type == "article" && !(_id in path("drafts.**")) && status == "approved" && slug.current == $slug][0] {
       "id": _id,
       "slug": slug.current,
       title,
       author,
       summary,
       category,
       date,
       layout,
       designers,
       photographers,
       graphics,
       coverImage,
       content[] {
         "type": _type,
         value,
         text,
         speaker,
         url,
         alt,
         caption,
         images[] {
           url,
           alt,
           caption
         }
       }
     }
     ```
   - If Sanity returns `null`, `getArticle(slug)` falls back to dynamically importing `../data/posts/${slug}.json` so legacy articles keep working.

### Step 5: Rendering in Article Components

1. `src/routes/articles/$articleSlug.jsx` passes the returned `article` object to `<Renderer article={article} />` (`src/components/Articles/Renderer/Renderer.jsx`).
2. `Renderer.jsx` looks up `article.layout` (`"standard"`) and renders `<StandardTemplate article={article} />` (`src/components/Articles/Templates/StandardTemplate.jsx`).
3. `StandardTemplate.jsx` renders the header (`title`, `author`, `date`), `coverImage` (loaded directly from `https://cdn.indigomagazinetx.com/...`), and maps `article.content` onto existing blocks:
   - `heading` -> `<HeadingBlock value={block.value} />`
   - `text` -> `<TextBlock value={block.value ?? block.text} />` *(Note: `StandardTemplate.jsx` currently reads `block.text` on line 37 while `api.ts` types it as `value`; normalizing to `block.value ?? block.text` keeps both legacy JSON and Sanity consistent.)*
   - `image` -> `<ImageBlock {...block} />`
   - `gallery` -> `<GalleryBlock images={block.images} />`
   - `quote` -> `<QuoteBlock text={block.text} speaker={block.speaker} />`
   - `credits` -> `<CreditsBlock ... />`

---

## 6. Functional Requirements

| ID | Priority | Requirement |
| --- | --- | --- |
| FR-1 | P0 | Embed Sanity Studio at `/studio/$` using `React.lazy` so normal site routes do not bundle Studio. |
| FR-2 | P0 | Define the Sanity `article` schema matching existing metadata (`title`, `slug`, `author`, `category`, `summary`, `date`, `layout`, credits, `coverImage` CDN URL) and existing blocks (`heading`, `text`, `image`, `gallery`, `quote`, `credits`). |
| FR-3 | P0 | Add a `status` field (`submitted`, `in_review`, `needs_changes`, `approved`, `rejected`) and configure Studio desk views so officers see a dedicated **Submissions Queue**. |
| FR-4 | P0 | Build `/submit` in React allowing members and non-members to submit metadata, body content, and images without logging in. |
| FR-5 | P0 | Build Vercel Function `/api/submit` that validates input, uploads images to Cloudflare R2 (`articlephotos/rollingcontent/<slug>/<filename>`), and creates a `drafts.<id>` document in Sanity with `status: "submitted"`. |
| FR-6 | P0 | Enforce Cloudflare CDN URL validation (`https://cdn.indigomagazinetx.com/...`) on `coverImage`, `image.url`, and `gallery.images[].url` in Sanity schema rules, with inline image preview inside Studio. |
| FR-7 | P0 | Update `getAllArticlePosts()` and `getArticle(slug)` in `src/services/api.ts` to query published, approved Sanity articles with static JSON fallback for legacy articles. |
| FR-8 | P0 | Normalize `StandardTemplate.jsx` text block prop handling (`block.value ?? block.text`) so Sanity and existing JSON posts render identically. |
| FR-9 | P0 | Protect `/submit` and `/api/submit` with spam prevention (Cloudflare Turnstile + server-side rate limiting and file size/type validation). |
| FR-10 | P1 | Support an optional club passcode on `/submit` so submissions can be restricted to writing-team members during closed periods. |
| FR-11 | P1 | Allow officers to preview a draft article inside `/studio` using `StandardTemplate` before clicking Publish. |
| FR-12 | P2 | Send an optional email confirmation (e.g., via existing EmailJS or Resend from the Vercel Function) when a submission is received. |

---

## 7. Data Contract and Sanity Schema

### Document: `article`

| Field | Sanity Type | Validation / Notes |
| --- | --- | --- |
| `title` | `string` | Required. |
| `slug` | `slug` | Required, unique, generated from `title`. |
| `status` | `string` (list) | Required. Options: `submitted`, `in_review`, `needs_changes`, `approved`, `rejected`. Defaults to `submitted`. |
| `author` | `string` | Required. Display name shown on the site. |
| `submitterEmail` | `string` | Optional, internal only. Never projected in public GROQ queries. |
| `category` | `string` (list) | Required. Dropdown matching Indigo categories (`Culture`, `Campus Life`, `Valentine`, `indiGO LIVE!`, etc.). |
| `summary` | `text` | Required, max 300 characters. |
| `date` | `date` | Required (`YYYY-MM-DD`). |
| `layout` | `string` (list) | Defaults to `standard`. Supports `standard` in v1. |
| `coverImage` | `url` | Optional. Must start with `https://cdn.indigomagazinetx.com/`. |
| `designers`, `photographers`, `graphics` | `string` | Optional credits. |
| `content` | `array` | Required, min 1 block. Allowed types below. |

### Allowed `content` Block Types

Sanity reserves built-in names like `text` and `image`, so array members use `*Block` names in Sanity and map directly to `StandardTemplate.jsx` block types (stripping `Block`) in `src/services/api.ts`:

- `textBlock` -> `text`: `{ _type: 'textBlock', value: string }`
- `headingBlock` -> `heading`: `{ _type: 'headingBlock', value: string }`
- `imageBlock` -> `image`: `{ _type: 'imageBlock', url: string (Cloudflare CDN URL), alt: string (required), caption?: string }`
- `galleryBlock` -> `gallery`: `{ _type: 'galleryBlock', images: [{ url: string (Cloudflare CDN URL), alt: string (required), caption?: string }] }`
- `quoteBlock` -> `quote`: `{ _type: 'quoteBlock', text: string, speaker?: string }`
- `creditsBlock` -> `credits`: `{ _type: 'creditsBlock', author?: string, reporter?: string, editor?: string, photographer?: string }`

---

## 8. Security and Non-Functional Requirements

- **Secret isolation:** `SANITY_WRITE_TOKEN`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_BUCKET_NAME` exist only in Vercel environment variables, never in Vite `VITE_*` client env vars.
- **Privacy:** `submitterEmail` is excluded from all public GROQ projections and never exposed in browser network payloads for `/articles`.
- **Upload limits:** `/api/submit` enforces max file size (5 MB per image, max 10 images per submission) and allowed MIME types before uploading to Cloudflare R2.
- **Orphaned image cleanup (optional later):** Rejected drafts leave images under `articlephotos/rollingcontent/<slug>/`; a periodic cleanup or Studio delete action can prune unused R2 objects if needed.
- **CORS:** `/api/submit` accepts requests only from `https://indigomagazinetx.com` (and `http://localhost:5173` in development).
- **Bundle performance:** `/studio/$` uses dynamic `import()` so Sanity Studio code is split into its own chunk and never loaded on public reader routes.
- **React 19 compatibility check:** Verify `sanity` package peer dependencies with React 19 + Vite 7 during Milestone 1 while scaffolding the embedded `/studio/$` route.

---

## 9. Milestones

| Milestone | Deliverable |
| --- | --- |
| **M1: Local Sanity Sandbox** | Create Sanity project, add `sanity.config.ts` and `article` schema (using Cloudflare CDN `url` fields), embed lazy-loaded `/studio/$` route, confirm build and React 19 compatibility. |
| **M2: Reader Integration** | Add `@sanity/client` to `src/services/api.ts`, fix `StandardTemplate.jsx` `text` block prop, verify a published Sanity article renders on `/articles` and `/articles/$articleSlug` alongside legacy JSON posts. |
| **M3: Submission Flow + Cloudflare R2** | Build `/submit` UI and Vercel Function `/api/submit` with validation, direct upload to Cloudflare R2 (`articlephotos/rollingcontent/<slug>/`), Turnstile spam check, and Sanity draft creation (`status: "submitted"`). |
| **M4: Officer Rollout** | Configure Studio Submissions Queue view, onboard writing officers (within 20-user free tier), and run an end-to-end submission-to-publish test. |
