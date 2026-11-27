# Indian wedding invitation builder

## What We Are Building

A couple enters their wedding and family details once, previews ten invitation websites populated with those same details, chooses one design, and generates a single guest link to share. Guests scroll from the blessing through the couple, families, wedding programme, and closing scene in the chosen design and palette. The couple receives a separate private edit link to update the invitation while keeping the guest link unchanged.

Read the [full product walkthrough with Riya and Aman and a sample guest page](docs/PRODUCT.md#product-walkthrough-riya-and-aman) before implementation.

Hindi and English are supported. All six names are required: bride, groom, bride's mother and father, and groom's mother and father. Phase 2 adds event calendar downloads and guest wishes that the couple can remove.

## Status and local setup

Phase 1 established the app. The current update gives all ten invitations three substantial scroll-controlled scene handoffs, a layered Ganeshji/diya blessing, three curated colour palettes per design, and optional music. This handoff is unverified at the user’s explicit request. Calendar downloads and wedding wishes remain Phase 2. No hosted deployment, account, or remote D1 is needed.

Prerequisites: Node.js 22.12+ and npm. Verified here with Node.js 26.13.1, npm 12.2.2, and Google Chrome. From the repository root:

```sh
npm install
npm run db:migrate:local
npm run dev
```

Open **http://127.0.0.1:5173/**. The editor, API, and server-rendered guest pages use this one local origin. The dev server uses a fixed port and reports an error if 5173 is occupied. Stop it with Ctrl+C in the terminal running it.

Wrangler applies the versioned SQL migrations in `migrations/` to local D1 in `.wrangler/state/v3/d1`. The additive music and palette migrations preserve existing invitation records and use music-off and the selected template’s default palette for older invitations. Keep `.wrangler/` to retain local invitations. The database ID in the configuration is a local placeholder; no remote database has been provisioned.

### Open the redesigned templates

1. Open **http://127.0.0.1:5173/**. The editor heading remains **Wedding Invitation Studio**.
2. Enter your wedding details or click **Try Riya & Aman’s example**.
3. Select any of the ten gallery designs. Its full preview appears below the gallery.
4. Under **Choose Colours**, select a named palette; the entire invitation, illustration, and schedule use those saved colour tokens.
5. Scroll **inside the full preview**. Follow the three large transitions: blessing into the couple’s frame, couple into family blessings, and family into the illustrated programme. Each handoff uses one travelling illustration: a botanical edge, architectural frame, textile border, ink current, or editorial rule. The centre stays open for the live text. Stop midway to hold the composition; reverse scrolling retraces it. **Phone** and **Desktop** change the preview width.
6. Use the discreet **View Schedule** link to jump within the same invitation. There are no opening/replay buttons or page-style guest tabs.
7. If desired, choose **Optional invitation music**. It starts silent and loads only after Play Music is tapped. Switching designs or palettes stops preview playback.
8. Click **Generate Invitation Link**, then **Open Invitation**, **Copy Link**, or **Share on WhatsApp**. Keep **Copy Private Edit Link** private; save later edits through that link without changing the guest URL.

The guest entrance remains `/i/:slug`. Older `/i/:slug/family` and `/i/:slug/functions` links redirect to the `#family` and `#functions` anchors of the continuous invitation. All generated links use the current app origin. No database migration is needed for this redesign; saved data, template IDs, palettes, and private tokens retain their existing format.

### Current handoff status

The requested changes are implemented for your review. Automated/manual verification passes, type checks, tests, builds, browser checks, screenshots, and recordings were **skipped as requested**. No current redesign checks are claimed to have passed. Historical Phase 1 verification is recorded in [Implementation](docs/IMPLEMENTATION.md); it does not verify these changes.

The existing `0003_curated_palettes.sql` migration provides palette persistence and validates template/palette pairs in local D1. The shared Worker/editor schema validates the same pairs. Existing invitations retain their template IDs and slugs and use their default palette.

Existing developer scripts remain available for a later authorized verification pass: `typecheck`, `test`, `test:browser`, and `build`. The browser runner expects the app running and Google Chrome installed. They were not run for this handoff.

### Assets and behaviour

The Ganeshji illustration, detailed chakra, independently layered diya/flame/glow, foreground botanicals, couple frames, ceremony illustrations, petals, courtyard horizon, textile borders, and ink currents are original SVG/CSS work. Sources and licences are in [Assets](docs/ASSETS.md). No reference artwork, third-party photos, remote fonts, or remotely hosted music are bundled.

CSS view timelines drive the decorative layers where supported; a passive JavaScript fallback samples the same progress and poses elsewhere. Stopping scroll holds the composition; scrolling back retraces it. Each template has three separately composed handoffs and its own lift, sweep, rotation, depth, and phone movement settings. Ganeshji stays still while one finely drawn chakra rotates gently behind it at a fixed size; the diya flame bends subtly and its light shifts only as scroll progress changes. Extra rings, bubble shapes, repeated background ornaments, and floating petals have been removed. There is no scroll interception, snapping, forced pause, or full-screen lock. Essential names, dates, welcome text, family details, and events remain live, selectable HTML in normal flow. Reduced motion disables the decorative movement; without JavaScript all content is visible and ordinary schedule/date anchors remain usable. Music is independent and opt-in. Calendars and wishes remain Phase 2.

Drafts stay in memory until saved. Save the private edit link; there is no account-based recovery. The app is ready for your own review of designs, motion, and palettes; deployment is a separate step.

## Implementation plan

- **Phase 1 and design updates:** local persistence, the editor, ten continuous designs with curated palettes, stable guest links, a server-rendered scrolling invitation, optional music, and private editing.
- **Phase 2:** add per-event `.ics` downloads, guest wishes and private removal, then polish and verify the full local flow.

Start Phase 1 with [Implementation](docs/IMPLEMENTATION.md). Read [Product](docs/PRODUCT.md) for behavior and scope, [Architecture](docs/ARCHITECTURE.md) for technical design, and [Repository instructions](AGENTS.md) for working rules.

The current motion reference is `gemini_generated_video_13354133.mp4` (the 10-second clip supplied by the user). Its timing is interpreted as natural scroll ranges, not a ten-second playback clock. The reference clip is not included in the guest assets. No verification passes, test/build runs, screenshots of the app, or recordings were performed for this update.
