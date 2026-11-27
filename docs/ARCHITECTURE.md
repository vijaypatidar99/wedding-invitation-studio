# Technical design

Status: Phase 1 is implemented locally; the current continuous-scroll update is unverified at the user’s request; Phase 2 calendar/wishes sections remain proposals. The Phase 1 schema, routes, limits, and source layout below describe the implementation and must stay synchronized with [Product](PRODUCT.md), [Implementation](IMPLEMENTATION.md), and [README](../README.md).

## Runtime and rendering

Current visual direction: premium Indian wedding stationery with one focal point per scene and one dominant illustrated movement per handoff. Earlier descriptions of four simultaneous handoff layers, expanding chakras, family veils, and decorative petals are superseded. The existing scroll engine, named timelines, cover ranges, scrollport selection, and forward/hold/reverse interpolation remain unchanged. Only artwork markup, compositions, and pose values are refined. One fixed-size chakra belongs behind the still Ganeshji; it does not travel into the couple scene.

Use React, TypeScript, Vite, and plain CSS for the editor, live previews, and sharing controls. Use a TypeScript Cloudflare Worker with the official Cloudflare Vite plugin and Wrangler. Serve editor assets, API requests, and guest routes through one local origin with local D1; no remote database is required.

Use the same React components, palette tokens, and CSS for editor previews and the server-rendered continuous guest invitation. `/i/:slug` is the stable entrance. All five scenes—blessing, couple, family, programme, closing—are present and visible in initial HTML. There is no hidden view state or tab router. Legacy `/family` and `/functions` subpaths return a 302 to the existing guest path with `#family` or `#functions`; native anchors preserve no-JavaScript navigation and browser history.

`guest.html` remains a separate Vite client entry. The Worker fetches its clean asset path `/guest`, inserts the shared renderer with React `renderToString`, and serializes only the public invitation into escaped boot JSON. `src/guest/main.tsx` hydrates the same component. User text is escaped and private token/hash fields are excluded. The shared CSS is inlined for initial styling, including without JavaScript. HTML entries are configured only for the client Vite environment; Worker React dependencies are prebundled together.

`StoryArtwork.tsx` supplies original Ganesha and diya illustrations, botanical sprays, per-design couple frames, small ceremony vignettes, a single blessing chakra, fine rails/currents, and original per-design motifs. `story.css` provides ten art directions across the five connected scenes. Every section uses the same root palette without hard scene-background swaps. Adjoining foreground motifs overlap; central text stays in normal flow and remains selectable. The old framed opening renderer and entrance styles are removed.

`src/templates/motion.ts` is the shared choreography source. Each unchanged template ID has distinct lift, horizontal sweep, turn, depth, and mobile-distance settings. Each artwork kind resolves to five complete transform/opacity poses at progress 0, 0.25, 0.5, 0.75, and 1. Main transitions are composed from an authored start/midpoint/end with derived quarter poses; flame and glow use explicit quarter poses for scroll-only flicker. Independent X/Y scales allow flame stretch and bend without affecting the diya bowl or deity. Essential-copy opacity is always 1. `motionAttributes()` serializes desktop/mobile pose variables into the server-rendered layer markup; `sampleTrack()` linearly interpolates those exact poses for the fallback.

`scroll-motion.css` defines a named `--scene` view timeline on each scene, day, and event. Supported browsers animate descendants against the nearest such ancestor with `animation-range: cover 0% cover 100%`, linear interpolation, and no elapsed-time duration. The feature-detection flag is set only when JavaScript is active and motion is allowed, so no-JavaScript rendering stays static. The [CSS animation-range](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-range) and [view-timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/view-timeline) definitions provide the timeline semantics.

`useScrollStory.ts` uses the native CSS engine when timeline/range support is present. Otherwise it finds the invitation's actual scrollport (including an iframe document or a containing scroll panel), listens passively to scroll, and coalesces reads/writes with requestAnimationFrame. Fallback cover progress is `clamp((scrollportTop + scrollportHeight - sceneTop) / (scrollportHeight + sceneHeight), 0, 1)`. It linearly samples the same five poses and transform order as CSS; no timer, perpetual RAF, easing catch-up, or accumulated animation state can continue the scene after scrolling stops. Resize/font/layout changes request a fresh sample. An observer handles newly entered functions without observing style changes made by the animation itself.

Reduced motion switches both engines off and restores static artwork, with essential text visible. Without JavaScript every scene is present in normal order. There is no input interception, scroll position mutation, snapping, pinned wait, or whole-screen fade. The decorative diya, original couple frame, and small ceremony vignettes support one focal point per scene. Extra family veils, rosettes, petals, and duplicate background illustrations are removed.

The editor's full preview is a fixed-height iframe with native internal scrolling, not an iframe stretched to the entire invitation height. The shared hook uses its owner document/window, so progress is measured against the preview viewport. Palette/template switches remount that preview and stop audio. The same guest player remains mounted across the whole scroll journey and loads a source only after Play Music is tapped.

The content security policy permits same-origin scripts/assets/audio and inline styles. Development additionally permits Vite's refresh preamble and WebSocket. No remote art, video, fonts, or audio are loaded by the guest website. The external reference informed composition only; no reference files are bundled.

## How the stack supports the Riya and Aman walkthrough

The [product walkthrough](PRODUCT.md#product-walkthrough-riya-and-aman) defines the example data and page order. The flow below applies the agreed stack to that example without adding scope.

| Walkthrough step | Technical support |
| --- | --- |
| 1. Enter details once | The React editor holds one TypeScript invitation draft containing all six names, wedding details, language, and events. Shared Zod schemas provide field feedback and authoritative Worker validation. Keep the draft in memory on validation/network failure; reload recovery for unsaved drafts is outside scope. |
| 2. Preview ten websites | All ten designs listed in Product each consume the same draft/public view model through shared React components and plain CSS. Venue resolution, local-date grouping, ordering, and locale helpers are shared with guest rendering. No separate copies of form data per design. |
| 3. Select and generate | Selection changes the draft's template field. An explicit generate action posts to the Worker; prepared statements in a local D1 transaction save Riya/Aman's invitation and all three events together. D1 uniqueness handles duplicate-name slug collisions. |
| 4. Show both links | The Worker returns the stable guest path and a separate fragment-token edit link once. The client resolves paths against the current localhost origin. Copy/WhatsApp controls use only the guest URL; the private link is separately labeled for saving. |
| 5. Render the guest website | The unchanged guest link renders the entire continuous story. View Schedule uses a native anchor. Family lineage contains all six names; the programme resolves venues, groups/sorts events, and conditionally shows directions. |
| Edit an existing function | The private editor loads and saves using its authorization header. Updating Sangeet to 12 December at 17:00 retains its event ID and invitation slug; fresh guest loads show it before the 19:00 Wedding. Guest responses must reflect successful saves on reload, with no stale application cache. |
| Choose Hindi | One language value selects shared labels, preset event names, date/time formatting, and welcome defaults in all previews and guest rendering. Entered text is never translated. |
| Phase 2 calendar and wishes | Event cards link to scoped `.ics` responses; for the example, Sangeet initially starts at `20261211T123000Z`. After the example edit it starts at `20261212T113000Z` with the same UID. Wishes load via separate public API calls into the bottom section, and private removal uses the invitation's token. |

Vite and the official Cloudflare plugin provide the local development integration for client and Worker; Wrangler manages local D1 migrations. No hosted service or deployed origin is required for the walkthrough. The localhost port will be documented only after it has been verified.

## Shared validation

Share Zod schemas and inferred TypeScript types between the editor and Worker. The Worker validates every write authoritatively and returns field errors. Reject unknown template/language choices, invalid calendar dates (not just date-shaped strings), dates outside 1900–2200, invalid `HH:mm` times, and unsupported time zones. Initially support `Asia/Kolkata` only; broader zone selection is a future proposal.

Implemented Phase 1 limits: each name 1–120 characters after checking for nonblank content; venue 1–200; city 1–120; custom function name 1–120; welcome message at most 2,000; Maps URL at most 2,048; at most 50 events per invitation. Require all six names, main date, main venue/city, and each event's date/time. Require separate venue/city only for separate-venue events. Preserve meaningful entered text.

Parse Maps URLs with `URL`. Implemented allowlist: HTTPS only, no credentials, and exact hosts `google.com`, `www.google.com`, or `maps.google.com` for `/maps` paths (or paths beneath `/maps/`); `maps.app.goo.gl` for a nonempty share path. Reject lookalike hosts, unrelated paths, non-HTTPS schemes, and legacy shorteners. Do not fetch or resolve supplied URLs. Use the same rule in client and Worker and safe external-link attributes in templates.

## Local D1 model

Use versioned SQL migrations, foreign keys, and prepared statements with bound parameters. Phase 1 fields and constraints (Phase 2 remains planned):

### Phase 1: invitations

`invitations`:

- `id TEXT PRIMARY KEY`: Web Crypto UUID.
- `slug TEXT NOT NULL UNIQUE`: stable public identifier, nonblank.
- `edit_token_hash TEXT NOT NULL`: SHA-256 hex digest of the private token; never part of a public view model.
- `bride_name`, `groom_name`, `bride_mother_name`, `bride_father_name`, `groom_mother_name`, `groom_father_name`: each `TEXT NOT NULL` with nonblank/length checks matching validation.
- `wedding_date TEXT NOT NULL`: validated local `YYYY-MM-DD`.
- `venue_name`, `city`: nonblank `TEXT NOT NULL`; `maps_url TEXT NULL`; `welcome_message TEXT NULL` (null means use localized default).
- `language TEXT NOT NULL CHECK (language IN ('en','hi'))`.
- `template TEXT NOT NULL CHECK (template IN ('royal-marigold','floral-pastel','classic-ivory','palace-arch','garden-courtyard','midnight-sangeet','heritage-block-print','lotus-sandstone','monsoon-blue','modern-editorial'))`.
- `palette_id TEXT NOT NULL DEFAULT 'default'`: migration `0003_curated_palettes.sql` adds a CHECK for each allowed template/palette pair. Existing template IDs and slugs are retained.
- `music_track TEXT NOT NULL DEFAULT 'off' CHECK (music_track IN ('off','strings','flute'))`: added by migration `0002_optional_music.sql`; existing rows remain silent.
- `time_zone TEXT NOT NULL DEFAULT 'Asia/Kolkata' CHECK (time_zone = 'Asia/Kolkata')`.
- `created_at`, `updated_at`: `TEXT NOT NULL`, UTC ISO timestamps.

The unique slug constraint supplies the slug lookup index. Hash lookups are unnecessary: select the invitation by slug and verify its token digest.

### Phase 1: events

`events`:

- `id TEXT PRIMARY KEY`: stable Web Crypto UUID, retained when editing the event.
- `invitation_id TEXT NOT NULL REFERENCES invitations(id) ON DELETE CASCADE`.
- `kind TEXT NOT NULL CHECK (kind IN ('haldi','mehndi','sangeet','wedding','reception','custom'))`.
- `custom_name TEXT NULL`: nonblank and within the text limit when `kind = 'custom'`.
- `local_date TEXT NOT NULL`, `start_time TEXT NOT NULL`: validated `YYYY-MM-DD` and `HH:mm`.
- `use_main_venue INTEGER NOT NULL CHECK (use_main_venue IN (0,1))`.
- `venue_name`, `city`, `maps_url`: nullable `TEXT`; CHECK requires nonblank venue/city when `use_main_venue = 0`. Resolve main details dynamically when it is 1.
- `sort_order INTEGER NOT NULL CHECK (sort_order >= 0)`; `created_at`, `updated_at`: UTC timestamps.

Index `(invitation_id, local_date, start_time, sort_order, id)` for ordered schedules. Order by those fields, using `id` only as a final deterministic tie-breaker. SQL checks enforce basic nonblank, enum, length, and venue invariants; Zod also checks actual dates, times, and URLs.

Validate the entire invitation and schedule before writing. Use a transactional D1 `batch()` for invitation and event changes so a failure rolls back the whole save. Reconcile event IDs to preserve retained IDs, delete removed events, and reject IDs belonging to another invitation. Never perform independent nontransactional writes for a combined save.

### Phase 2: wishes

Add a new migration for `wishes`: `id TEXT PRIMARY KEY`, `invitation_id TEXT NOT NULL REFERENCES invitations(id) ON DELETE CASCADE`, `name TEXT NOT NULL` (1–80 nonblank characters), `message TEXT NOT NULL` (1–1,000 nonblank characters), and `created_at TEXT NOT NULL` (UTC). Mirror length/nonblank rules in SQL checks and Zod. Index `(invitation_id, created_at, id)` for bounded, paginated listing.

Proposed local throttle: a separate `wish_submission_limits` table keyed by `(invitation_id, client_hash, window_start)` with an integer attempt count and an expiry index on `window_start`. Hash a request-derived client identifier with a local secret; never trust a caller-supplied forwarding header or persist raw IPs. Use an atomic SQLite upsert with `RETURNING` to reserve an attempt; allow up to five per ten-minute window and return `429` beyond that. Expire old windows. Use a deterministic local adapter for browser tests where a trusted client address is unavailable. This best-effort local throttle is not a production abuse system.

## Route map

| Method and route | Access | Purpose / phase |
| --- | --- | --- |
| `GET /` | Public | Builder shell, Phase 1 |
| `POST /api/invitations` | Public | Validate and atomically create invitation/events; return guest URL and private link once, Phase 1 |
| `GET /edit/:slug` | Public shell | Editor shell; fragment supplies token to client, Phase 1 |
| `GET /api/invitations/:slug/editor` | Edit token | Read editable details/events, Phase 1 |
| `PUT /api/invitations/:slug` | Edit token | Atomically update details/events, preserving slug, Phase 1 |
| `GET /i/:slug` | Public | Complete continuous invitation |
| `GET /i/:slug/family` | Public | Compatibility redirect to `/i/:slug#family` |
| `GET /i/:slug/functions` | Public | Compatibility redirect to `/i/:slug#functions` |
| `GET /api/invitations/:slug/events/:eventId/calendar.ics` | Public | Scoped calendar download, Phase 2 |
| `GET /api/invitations/:slug/wishes` | Public | Paginated plain-text wish data, Phase 2 |
| `POST /api/invitations/:slug/wishes` | Public, throttled | Validate and create wish, Phase 2 |
| `DELETE /api/invitations/:slug/wishes/:wishId` | Edit token | Delete a wish scoped to this invitation, Phase 2 |

Never accept a client-supplied invitation ID as authorization. Scope every event/wish query through the requested invitation. Return consistent `401` for missing/invalid edit credentials, `404` for absent resources, validation errors for malformed input, and no database internals. Token-bearing API responses should use `Cache-Control: no-store`; private reads must not expose token hashes.

## Stable guest slugs and private editing

Try a readable name-based slug such as `riya-and-aman`; normalize and sanitize for the URL. If names yield no usable slug (including unsupported transliteration), fall back to `wedding`. Enforce uniqueness in D1, retry slug constraint collisions with a short Web Crypto random suffix, and bound retries with a retryable error on exhaustion. Do not regenerate the slug after edits.

Generate 32 random bytes with Web Crypto, encode as base64url, and persist only its SHA-256 hash. Return the raw token only at creation in a private link shaped `/edit/:slug#token=...`. The browser reads the fragment and sends `Authorization: Bearer <token>` on private API requests. The Worker hashes it and compares against the requested invitation's hash. Possessing a token for one invitation grants no access to another.

Do not put the token in query strings, public HTML, public JSON, logs, guest links, or WhatsApp URLs. Do not persist it in local storage; retain it in the private link and editor memory. Avoid logging authorization headers or creation response bodies. The editor shell contains no private data until authentication succeeds. No account-based recovery or token reissue flow is planned.

## Phase 2 calendar and wishes

Resolve an event only within its invitation. Produce a valid UTF-8 RFC 5545 `.ics` attachment with CRLF lines, escaping and byte-aware line folding. Use a stable UID based on immutable invitation/event IDs and a fixed application namespace, plus a UTC `DTSTAMP`. Convert stored wedding-local date/time to UTC for `DTSTART`; do not parse it in the host machine's default zone. For example, `2026-12-01 10:00 Asia/Kolkata` becomes `20261201T043000Z`. Omit `DTEND` and `DURATION` when only a start time was entered. Include the localized event title and resolved venue; escape custom content to prevent extra properties being injected.

Wishes use bounded, paginated responses, authoritative validation, and the throttle above. Render names/messages as React text, never HTML. A removal request requires the invitation's token and a wish belonging to that invitation. Refresh wish state after posting or removal and show loading, empty, validation, and error states without blocking the core guest content.

## Source structure and scripts

```text
src/client/                 editor, preview selection, sharing and wish interactions
src/shared/                 Zod schemas, types, locale/date helpers, public view models
src/templates/              shared continuous story, original SVGs, scroll progress, ten CSS compositions
src/guest/                  guest hydration entry (separate from the editor)
src/worker/                 request routing, auth, D1 access, SSR, Phase 2 calendar
migrations/                 versioned local D1 SQL migrations
tests/                      Vitest checks (including isolated D1) and Playwright browser scenarios
vite.config.ts              official Cloudflare Vite plugin
wrangler.jsonc              Worker and local D1 binding
```

Implemented npm scripts: `dev` (Vite with local Worker/D1), `db:migrate:local` (Wrangler D1 migrations with explicit `--local`), `typecheck` (frontend/Worker/shared and test types), `test` (Vitest run), `test:browser` (Playwright against the running app in Google Chrome), and `build` (Vite client/Worker build). See the README for verified commands and localhost URLs. The lockfile records resolved package versions.

The shared renderer lives in `src/templates/InvitationPage.tsx`; `invitation.css` includes `story.css` and `scroll-motion.css`. The full preview and the hydrated guest use the same renderer, original artwork, and root palette tokens. Gallery thumbnails are inert static blessing compositions; the full preview contains every scene. Long-name styles reduce title sizes on phones and allow lineage text to wrap.

The Vite integration follows the [official Cloudflare React/Vite guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/react/). Runtime binding types are supplied by `@cloudflare/workers-types`. Local integration tests use Miniflare's matching runtime and D1 binding. Build output includes a client asset directory and a Worker ES module; no deployment command is included or required for this phase.

## Optional music and asset ownership

The shared schema accepts `musicTrack` values `off`, `strings`, and `flute`; absent values in older payloads default to `off`. The additive `0002_optional_music.sql` migration leaves all existing invitation IDs, slugs, template IDs, tokens, names, and events intact. Create/update saves include music with invitation fields in the existing D1 transaction.

The single audio element uses `preload="none"` and no `src` until Play Music is tapped. Play sets the selected local asset URL and handles playback errors with a retry message. Pausing does not reset the track; the continuous document keeps it mounted. Reloading starts silent. Changing the chosen track, switching template previews, or unmounting pauses and clears the previous source. Music-off invitations expose no audio control. No-JavaScript pages omit the nonfunctional control while retaining every content view.

The two original synthesized loops, generator, SVG artwork, and licence details are recorded in [Assets](ASSETS.md). No external audio/visual downloads are required at runtime.

## Curated palette persistence

`src/shared/palettes.ts` retains three curated palettes per unchanged template ID. Background, text, accent, border, ornament, scene, scene-text, and soft-surface tokens drive the entire story and every illustrated layer, including the schedule. Monsoon Blue uses its saved scene/scene-text pair throughout the whole invitation for a continuous indigo treatment.

The shared Zod schema defaults a missing `paletteId` to `default` and rejects template/palette mismatches. `palette_id` remains part of the existing prepared insert/update statements and atomic D1 batch, with SQL constraints from `0003_curated_palettes.sql`. This redesign needs no new migration and does not change data, slugs, tokens, or template identifiers. The private editor continues to save colours and details at the same routes.

Editor branding remains Wedding Invitation Studio, and the guest document title uses the couple's names. Link generation uses the current origin. Verification passes, tests, builds, browser checks, screenshots, and recordings are excluded from this handoff by explicit user request.

## Substantial scene handoffs and the layered blessing

`SceneTransition.tsx` is inserted three times in the shared renderer. Each handoff owns its own native view timeline and four independently animated layers: background/horizon, outgoing frame, crossing foreground, and incoming motif. `transitionDirections` in `motion.ts` supplies three separate start/mid/end compositions per template. `scene-handoffs.css` gives each design and destination its own framing, aperture, art overlap, and transform origins. The stages are normal-flow elements with overlapping margins, not pinned scroll controllers. Start/mid/end poses include large translations and meaningful scale changes, rather than only heading shifts or opacity.

The Ganeshji SVG stays outside every motion layer and explicitly has no transform/animation. `Chakra` is a separate detailed SVG behind it. Its scroll track rotates gently from −10° through 0° to 14° at a constant diameter and position. It is used only behind Ganeshji. The diya has a separately moving foreground container, bowl artwork, flame group, and warm-glow layer. SVG flame transforms use a base-of-flame origin and independent horizontal/vertical scales. Flame/glow quarter poses are still pure functions of scroll position. No timestamp, timer, or direction-dependent animation state is introduced.

Native CSS and fallback both interpolate the independent scale axes, translation, rotation, and opacity directly from the same five poses, so they do not differ through multiplication of independently interpolated scales. The same renderer and scrollport logic are used in the guest and editor iframe. All palette tokens, IDs, routes, private editing, and data formats remain unchanged. No migration or dependency installation is required.

Reduced-motion and no-JavaScript layouts compact the decorative handoffs to static separators and retain the full live-text invitation. Static fallback does not introduce empty scroll-length filler. Verification remains explicitly deferred to the user.
