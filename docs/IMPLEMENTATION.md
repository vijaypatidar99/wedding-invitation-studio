# Implementation phases and completion checks

Status: Phase 1 implemented and verified locally. Phase 2 remains planned. **Start Phase 1 here**, after reading [Product](PRODUCT.md), [Architecture](ARCHITECTURE.md), and [Repository instructions](../AGENTS.md). Keep [README](../README.md) current with verified commands and local URLs. All work runs locally; generated invitation links point to localhost and persist in local D1.

## Walkthrough-to-phase acceptance map

Use the fictional values and [sample guest invitation](PRODUCT.md#sample-guest-invitation-text-mockup) in Product as one reproducible local review scenario. Phase 1 rows have been exercised by the checks recorded below; Phase 2 rows remain planned. Run browser checks with Playwright or an available real browser against the verified localhost origin and local D1. Each row supplements the phase completion checklists below.

| Product step / behavior | Phase | Local acceptance check |
| --- | --- | --- |
| Step 1: wedding details form | 1 | Enter all six Riya/Aman family names, 12 December 2026, Gulmohar Palace/Jaipur, the illustrative main Maps URL, and the three sample functions. Leave each name blank in turn and confirm generation is blocked. Restore all fields and confirm no values are lost. |
| Step 2: ten populated previews | 1 | Inspect all ten designs listed in Product. Each shows all six names, the same welcome and venues, Haldi/Sangeet on 11 December and Wedding on 12 December. Change one field and confirm all previews update from the same data. |
| Step 3: choose and generate | 1 | Select Royal Marigold, generate, and confirm the local D1 record contains that template and all three events. Switch templates before generation and confirm the form remains intact. A validation failure preserves the draft. |
| Step 4: links and sharing screen | 1 | Confirm distinct guest/private labels, Open Invitation, Copy Link, and Share on WhatsApp. Guest copy/share output contains no token. Save the private link and confirm it opens the existing details with authorization. |
| Step 5: guest content and order | 1 | Open the generated localhost guest link. Compare initial HTML and browser content against the mockup: decorated welcome, couple/families, main wedding details, ordered day groups. Check every template; Phase 1 has no calendar controls or wishes section. |
| Step 5: directions on event cards | 1 | Haldi has no directions control; Sangeet and Wedding use the main Maps link. Main venue details also show directions. Clear the main Maps URL and confirm all inherited directions controls disappear. |
| Duplicate-name couples | 1 | Generate a second invitation with the same couple names; confirm distinct slugs and independently stored details. Each private token fails on the other's editor API. |
| Edit a generated function | 1 | Use the original private link to move Sangeet to 12 December at 17:00. Reload the original guest URL: Haldi remains on 11 December; Sangeet is before Wedding on 12 December. Confirm event ID, guest URL, selected template, and other details remain unchanged after reload. |
| Hindi instead of English | 1 | Switch to Hindi with a blank custom welcome. Check Hindi labels, preset names, dates/times, and default welcome in all previews and the saved guest page. Names/venues remain as entered. Repeat with Devanagari names and a custom welcome, confirming preservation. |
| Step 5: Add to Calendar | 2 | Download each event from its card. Confirm initial Sangeet UTC start `20261211T123000Z`; perform the edit above and download again to confirm `20261212T113000Z`, unchanged UID, and no end time. Confirm downloaded files do not imply automatic subscription updates. |
| Step 5: wishes at the bottom | 2 | Confirm wishes appear after the full schedule. Submit the mockup wish as Kavya without an account; reload to verify persistence. Remove it through the correct private editor and reload. Verify wrong-invitation removal fails. |

## Phase 1 — builder, guest pages, private editing

1. Scaffold React, TypeScript, Vite, plain CSS, and a TypeScript Cloudflare Worker using the official Cloudflare Vite plugin and Wrangler. Configure a single local origin and local D1.
2. Add versioned SQL migrations for invitations/events, prepared queries, shared Zod schemas, public view models, token generation/verification, and atomic saves.
3. Build the form with all six required names, wedding details, Hindi/English selection, welcome fallback, and editable functions with main/separate venues.
4. Build all ten designs listed in Product using shared React components/CSS for previews and server-rendered guest pages.
5. Add creation, stable unique slugs, Open Invitation, Copy Link, WhatsApp sharing, private edit links, authorized loading, and updates that keep the guest link stable.

Design completion requires the ten distinct compositions and typography/family/ornament/schedule treatments in Product, a side-by-side comparison, and phone/desktop checks with long Hindi and English names. Palette swaps alone do not pass.

Phase 1 excludes calendar downloads and wishes. Do not add their routes or tables until Phase 2.

### Completion checklist

- [x] Apply migrations to a fresh local D1 database and verify normal reruns work. Confirm no remote database command is needed.
- [x] Run type checking, Vitest, and the frontend/Worker build; fix failures and record actual results.
- [x] Vitest covers missing/blank values for each of the six names, actual dates and times, enums, conditional venues, and accepted/rejected Maps URLs.
- [x] Check localized labels, default welcome fallback, grouping by wedding-local date, time ordering, equal-time ordering, and preservation of custom text.
- [x] Integration checks against local D1 cover duplicate-name slug collisions, fallback slugs, stable slugs on update, retained event IDs, rejection of foreign event IDs, and rollback when a combined save fails.
- [x] Check missing, incorrect, and other-invitation tokens on private reads and writes. Verify private tokens/hashes are absent from guest HTML, public data, and share URLs.
- [x] In a real browser, enter all six names and details, add/edit/remove preset and custom functions across multiple days, switch among all ten previews, generate a link, and open its guest page.
- [x] Verify both parents' names appear for both families in every template, Hindi labels/defaults render correctly, custom text stays unchanged, and the welcome/family content precedes the ordered schedule in initial HTML.
- [x] Generate invitations for two couples with identical names and confirm distinct links. Verify a name pair without a usable readable slug still works.
- [x] Open the private link, update details/design/events, reload, and confirm persistence and an unchanged guest link. Verify wrong-token access fails without modifying data.
- [x] Verify Open Invitation, Copy Link, WhatsApp URL construction, and conditional main/event directions links. Check empty schedules and main-venue updates.
- [x] Review all templates on a small phone viewport with long English and Devanagari names, plus keyboard form operation and preview-to-guest consistency.
- [x] Update README with commands and local URLs actually verified; report checks performed, outcomes, and remaining issues. Do not claim unrun browser checks passed.

Phase 1 is complete when the full persisted local flow works in a browser, all six names are enforced, duplicate-name couples get distinct links, Hindi renders correctly, events are ordered, and editing requires the correct token while preserving the guest link.

## Phase 2 — calendar downloads, wishes, polish

1. Add scoped per-event `.ics` downloads, stable UIDs, wedding-local-to-UTC conversion, resolved venue content, and safe calendar escaping/folding.
2. Add a versioned wishes/throttle migration, bounded listing and guest submission with validation and throttling. Load wishes separately from the initial invitation HTML.
3. Add removal through the private editor with invitation-specific authorization and refresh behavior.
4. Polish mobile layouts, keyboard access, loading/error states, and consistency across previews and guest pages in both languages.

### Completion checklist

- [ ] Apply all migrations to fresh local D1 and upgrade a Phase 1 database, preserving existing invitations/events. Verify migration reruns.
- [ ] Run type checking, Vitest, and the complete frontend/Worker build; fix failures.
- [ ] Test exact UTC conversion, including date rollover: `2026-12-01 10:00 Asia/Kolkata` → `20261201T043000Z`, and `2026-12-01 00:15` → `20261130T184500Z`. Verify independence from the execution host time zone.
- [ ] Test stable calendar UIDs across edits/downloads, omission of end/duration, Unicode folding, CRLF formatting, and escaping of commas, semicolons, newlines, and backslashes.
- [ ] Verify event IDs from a different invitation cannot be downloaded under the requested invitation's route.
- [ ] Test wish validation/length limits, bounded pagination, plain-text rendering of HTML-like content, throttling including repeated/concurrent requests, and useful error responses.
- [ ] Verify missing/wrong/other-invitation tokens cannot remove wishes. Even a valid token must not remove another invitation's wish by substituting its ID.
- [ ] In a real browser, open a guest invitation, download an event calendar file and inspect/import it with an available calendar tool, post a named wish without an account, and remove it through the private editor. Confirm removal persists after reload.
- [ ] Check wishes loading/empty/failure/submission states and ensure invitation content remains available independently.
- [ ] Verify all ten templates at small phone and desktop sizes with long Hindi and English names, long venues, and multi-day schedules. Check wrapping, font coverage, readable contrast, and no horizontal overflow.
- [ ] Verify keyboard navigation, visible focus, field labels/errors, share controls, wish submission/removal, and preview-to-guest-page consistency for both languages and every template.
- [ ] Repeat the Phase 1 create/edit/guest flow to verify stable links, family details, schedule ordering, and token isolation still work.
- [ ] Update README and report verified results and remaining issues, including any unavailable calendar/browser checks.

Phase 2 is complete when a guest can open the local invitation, save an event, and leave a wish, and the couple can remove that wish through the private editor, with calendar conversion, isolation between invitations, and all template layouts verified.

## Phase 1 verification record

Verified locally during Phase 1:

- Local migration applied successfully and a rerun reported no pending migrations. Fresh isolated D1 databases are also migrated during Vitest.
- `npm run typecheck`: passed. `npm run test`: 45 checks passed. `npm run build`: client and Worker builds passed.
- `npm run test:browser`: three Chrome scenarios passed against the running local app. The full flow includes all ten previews, six required names, generation, clipboard actions, WhatsApp link privacy, token rejection, private edits, reload persistence, and an unchanged guest URL.
- The layout scenario captures 40 guest views: ten templates × English/Hindi × 390px/1440px widths. All six names and all five test functions were present with no horizontal overflow. Side-by-side visual review prompted long-name title sizing, stacked long family blocks, and botanical spacing refinements; final layouts were rechecked.
- The phone-editor scenario covers adding a custom function, invalid Maps feedback without losing the draft, main venue inheritance, separate venues, and rejection of a private URL without its token. Native keyboard focus and controls were reviewed; gallery thumbnails are inert.
- Real D1 tests verify concurrent duplicate-name saves, fallback slugs, hashed tokens, cross-invitation rejection, stable IDs/links, removal, foreign keys, and rollback on both create and update failures.
- Guest responses were checked for family/schedule content in initial HTML and absence of private tokens/hashes or Phase 2 controls. Preview text matches guest text for the selected design.

Review uses the URLs and commands in the README. Chrome was tested; other engines and physical phones remain unverified. Non-blocking dependency warnings are recorded in README. No known failing Phase 1 checks remain; Phase 2 has not started.

## Current continuous-scroll handoff — implementation only

The latest request supersedes the door/opening interactions and separate-view direction. It also explicitly excludes automated/manual verification, type checks, tests, builds, browser checks, screenshots, and recordings. Earlier phase checklists/results above are historical; they do not verify the current redesign.

Implementation scope:

- One full-width story containing an immediately visible Ganesha blessing, a couple reveal, family blessings, the entered day-wise programme, and a closing scene.
- Native scroll progress drives substantial reversible illustration handoffs, with only small movement on essential text; no intercepted input, snapping, forced pauses, invisible essential text, or full-screen locks.
- Ten distinct treatments using marigolds, botanical layers, engraved rules, architecture, garden paths, night filigree, textile borders, lotus forms, ink currents, and editorial typography.
- Shared rendering and saved palette tokens across guest and preview, including all illustrated layers and schedule. Full previews use native scrolling inside the iframe.
- Older Family/Functions subpaths redirect to native section anchors in the existing guest link.
- Existing six-name validation, Hindi/English, local-day ordering, directions, palette persistence, private editing, origin-derived links, and silent opt-in music remain in place. Calendars/wishes stay Phase 2.
- Old opening components/styles and page-style navigation are removed. Reference inspiration is documented in Product/Assets; reference images are not bundled.

Hand off the changed files, editor route, and instructions to select a design/palette and scroll its preview. No verification checks for this update are marked passed. Deployment is separate.

### Current motion-reference update

The latest supplied MP4, `gemini_generated_video_13354133.mp4`, replaces the earlier motion reference for this update. Its diya/botanical, arch/couple, pale-family, and illustrated-programme beats are translated into natural scene/day/event scroll ranges. The clip was studied as reference material; no app screenshots or recordings were captured.

Implemented: a shared three-pose motion model with per-template settings; native CSS view timelines with equivalent passive fallback; owner-scrollport preview progress; original diya, frame, family ornament, ceremony vignettes, and progress-driven petals. One-time canopy arrival is removed. All essential text remains in flow and fully opaque. Existing IDs, palettes, links, private editing, Hindi/English, directions, and music settings use their existing data formats. No migration is needed.

As explicitly requested, no verification passes, type checks, tests, builds, browser checks, screenshots, or recordings are run. Hand off the editor URL and instructions to scroll the selected design's full preview in both directions.

### Stronger illustrated-film handoff

The current update replaces the overly subtle choreography with three substantial transitions per template. `SceneTransition.tsx` and `scene-handoffs.css` supply overlapping, normal-flow background/frame/foreground/incoming layers, and each of the ten designs has three explicit configurations in `transitionDirections`.

Ganeshji stays still, while a separate detailed chakra rotates and expands. The diya bowl, flame, glow, and foreground use separate tracks. Flame bend/stretch/flicker and changing warm light use five scroll samples; no time-based animation continues at rest. The same positions produce the same composition in either scroll direction. Essential text stays above the illustration, and reduced/no-JavaScript modes present static readable scenes.

Existing template IDs, 30 palettes, guest links, legacy anchors, private editing, live names and local-day events, Hindi/English, directions, and silent opt-in music retain their existing formats. No new calendar/wishes scope is introduced.

The user will review the animation. Browser verification, tests, builds, screenshots, and recordings are not run; no current checks are marked passed. Open the editor, load the example, choose a design/palette, and scroll inside the full preview to experience all three handoffs.


## Current visual refinement: restrained stationery

Implemented without changing `useScrollStory.ts`, `scroll-motion.css`, cover ranges, five-pose interpolation, or scroll-stage geometry. `motion.ts` changes artwork poses only. `SceneTransition.tsx` renders one dominant original illustration per handoff; `StoryArtwork.tsx`, `Ornament.tsx`, and `scene-handoffs.css` refine open frames, motifs, spacing, and mobile names. Earlier descriptions of expanding chakras, multiple simultaneous depth layers, pale family veils, and drifting petals are superseded by this refinement.

One fixed-size fine chakra rotates gently behind the still Ganeshji. The diya remains, with restrained scroll-driven flame bending and light shifts. Marigold toran, floral stem, engraved corners, jharokha, garden vine, suspended filigree, printed selvage, lotus, ink current, and editorial rule provide ten distinct visual progressions. The same components and palette tokens serve both preview and guest HTML. Invitation records, all six names, language, event grouping, Maps links, private editing, template IDs, and saved colours retain their existing paths and formats.

User review entry point: the existing local editor, **Try Riya & Aman's example**, any gallery design, then scroll inside **Full invitation preview**. Choose Colours and Phone/Desktop remain available. Existing guest links use the same refined renderer. No tests, typechecks, builds, verification passes, screenshots, recordings, or deployment were run for this refinement, as requested.
