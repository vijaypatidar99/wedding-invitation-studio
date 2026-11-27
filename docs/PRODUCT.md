# Product requirements

Status: Phase 1 established the working app. The current redesign replaces interactive openings and separate guest views with one continuous invitation. It is handed off without verification at the user's request. Palettes, private editing, and saved data are preserved. Calendars and wishes remain Phase 2. See [Architecture](ARCHITECTURE.md), [Implementation](IMPLEMENTATION.md), and [README](../README.md).

## Product idea

A couple enters their wedding and family details once, previews ten invitation websites populated with those same details, chooses one design, and generates a single guest link to share. Guests scroll through a connected blessing, couple reveal, family blessings, wedding programme, and closing scene. The couple receives a separate private edit link to update the invitation while keeping the guest link unchanged.

This document is the product source of truth. The walkthrough is the acceptance scenario for Phase 1 and the planned Phase 2 additions. Calendar downloads and wedding wishes are Phase 2; the rest of the core journey is Phase 1.

## Product walkthrough: Riya and Aman

All names, venues, dates, times, and sample wishes below are fictional. Maps URLs are illustrative search URLs for fictional venues, not verified locations. Route examples are relative paths on the running localhost origin. They illustrate behavior; refer to the README for the verified origin and a current sample link.

### Step 1: wedding details form — Phase 1

Riya and Aman open the builder and see labeled fields for family details, wedding details, language, welcome message, and an editable list of functions. They enter the following once:

| Field | Example entry |
| --- | --- |
| Bride (required) | Riya Sharma |
| Groom (required) | Aman Verma |
| Bride's mother (required) | Sunita Sharma |
| Bride's father (required) | Rajesh Sharma |
| Groom's mother (required) | Meena Verma |
| Groom's father (required) | Suresh Verma |
| Main wedding date | 12 December 2026 |
| Main venue | Gulmohar Palace |
| City | Jaipur |
| Main Google Maps URL (optional) | `https://www.google.com/maps/search/?api=1&query=Gulmohar+Palace+Jaipur` |
| Language | English |
| Custom welcome message (optional) | Left blank, so the English default appears |
| Wedding-local time zone | Asia/Kolkata (default) |

They use **Add Function** to enter the following schedule. Every function has its own date and start time; the main wedding date alone does not create an event.

| Function | Local date | Start time | Venue choice | Maps link |
| --- | --- | --- | --- | --- |
| Haldi | 11 December 2026 | 10:00 AM | Separate: Suraj Courtyard, Jaipur | None |
| Sangeet | 11 December 2026 | 6:00 PM | Main: Gulmohar Palace, Jaipur | Inherits main link |
| Wedding | 12 December 2026 | 7:00 PM | Main: Gulmohar Palace, Jaipur | Inherits main link |

The form lets them edit or remove these functions and add Mehndi, Reception, or custom functions. All six name fields are mandatory: omitting any one produces a field error and prevents generation.

### Step 2: ten populated template previews — Phase 1

The preview area shows all ten designs listed below using the same current form data. Each includes Riya and Aman, all four parents, the default welcome message, Gulmohar Palace in Jaipur, and the same three events grouped into 11 and 12 December in the wedding programme. Each full preview uses the same continuous scrolling story, palette, and optional music as the guest website. Royal Marigold uses marigold/deep red decoration, Floral Pastel uses soft floral decoration, and Classic Ivory uses restrained ivory styling. These are populated invitation websites, not empty design thumbnails.

The couple can inspect each design at a phone-sized width. Changing a name or event updates all ten previews from the shared data. Choosing another design never resets the form. Calendar controls and wishes become available in Phase 2 only.

### Step 3: template selection — Phase 1

Riya and Aman select **Royal Marigold**. The selection is clearly indicated, and **Generate Invitation** saves the chosen design together with all their details and events in local D1. Selecting a template alone does not create another invitation. Their current data remains available if validation fails, with errors shown beside the relevant fields.

### Step 4: guest link and private edit link — Phase 1

After a successful save, the result screen shows two separately labeled links:

```text
Your invitation is ready
Guest link: /i/riya-and-aman
[Open Invitation] [Copy Link] [Share on WhatsApp]
[Copy Private Edit Link]

Private edit link: /edit/riya-and-aman#token=<private-token>
Save this private link. Anyone holding it can edit your invitation.
```

These paths use the same localhost origin that served the builder. The token shown above is a placeholder. Only the guest link is copied by **Copy Link** or included in **Share on WhatsApp**. The private edit link is separately available with **Copy Private Edit Link** and **Open private editor** for the couple to save and use. It opens the existing details and selected design for editing. There is no account-based link recovery.

### Step 5: guest experience — Phase 1, extended in Phase 2

A guest opens the unchanged `/i/:slug` link and scrolls naturally through one full-width illustrated composition:

1. **Blessing.** Original Lord Ganesha artwork, ornamental/floral layers, and a legible Sanskrit mantra are visible on arrival. Surrounding art has a short restrained entrance; there is no tap-to-open control or waiting gate.
2. **Couple reveal.** A shared motif carries into the couple scene as its foreground shifts with scroll progress. “You’re Invited,” the actual names, main wedding date, and the custom/default welcome remain selectable HTML text with space to wrap on phones.
3. **Family blessings.** Both sets of parents follow within the same visual language. All six names remain readable in Hindi or English; lineage typography and shared artwork replace profile-card layouts.
4. **Wedding programme.** The illustration continues into date moments and the day-wise schedule. Render only entered functions, ordered by wedding-local date/time. Each displays its name, start time, resolved venue/city, and Get Directions when a Maps URL exists. A compact date navigator is shown for multiple dates.
5. **Closing.** A short invitation/thank-you scene finishes with the couple's names and date. Optional music remains discreet, silent by default, and independent of motion.

A discreet **View Schedule** link jumps to `#functions` within the same document. There are no prominent Welcome/Family/Functions tabs, doors, gates, tap-to-open screens, or Replay Opening. Older `/i/:slug/family` and `/i/:slug/functions` URLs redirect to `/i/:slug#family` and `/i/:slug#functions`, respectively. Ordinary anchors and browser history work without an application-level view router.

### Sample guest invitation: text mockup

```text
/i/riya-and-aman — one continuous invitation
[View Schedule]                         [Play Music, only if enabled]

[Original full-width floral/ornamental blessing scene]
॥ श्री गणेशाय नमः ॥
वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।
निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥
Shubh Vivah
With blessings, a new story begins.

[The shared ornament carries into the next scene as the guest scrolls]
YOU’RE INVITED
Riya Sharma & Aman Verma
12 December 2026
Together with our families, we warmly invite you to celebrate our wedding.
Gulmohar Palace · Jaipur
[View Schedule — #functions]

[The same backdrop/motif continues into family blessings — #family]
Two families. One celebration.
The bride: Riya Sharma
Bride's parents: Sunita Sharma & Rajesh Sharma
The groom: Aman Verma
Groom's parents: Meena Verma & Suresh Verma

[Artwork continues into the wedding programme — #functions]
WEDDING CELEBRATIONS
All times: Asia/Kolkata
[11 December] [12 December]

11 December 2026
  Haldi — 10:00 AM
  Suraj Courtyard, Jaipur
  (No directions button: no Maps link entered.)

  Sangeet — 6:00 PM
  Gulmohar Palace, Jaipur
  [Get Directions]

12 December 2026
  Wedding — 7:00 PM
  Gulmohar Palace, Jaipur
  [Get Directions]

[Closing scene, within the same illustrated backdrop]
With love, we await you.
We look forward to celebrating with you.
Riya Sharma & Aman Verma
12 December 2026
```

The bracketed descriptions explain the composition for review. Calendar downloads and Wedding Wishes remain Phase 2 and have no guest controls in the current implementation.

### Scroll motion and optional music

The latest refinement keeps the existing scroll engine and timing. Use the Apple MacBook Neo reference for restraint and clear focal points, with original premium Indian wedding stationery artwork. Keep one dominant illustration movement per transition, generous room around names and mantra, and no expanding rings or bubble shapes. The earlier video sequence remains pacing context; expanding-chakra and multiple overlapping filler-layer directions are superseded.

The current motion reference is the supplied `gemini_generated_video_13354133.mp4`, studied as a ten-second progression. Reinterpret its beats as scroll ranges within the live invitation:

| Reference beat | Live scroll range and original composition |
| --- | --- |
| Approximately 0–2 seconds | The blessing range: a diya, botanical foreground, Ganesha illustration, and mantra establish the scene |
| Approximately 2–4 seconds | The couple range: an original frame/arch arrives behind the actual names while foreground and framing travel at different speeds |
| Approximately 4–6 seconds | The family range: one restrained ornamental edge connects the shared paper to both sets of parents' names |
| Approximately 6–10 seconds | The programme and event ranges: small ceremony illustrations and clear date typography carry the composition through the entered functions |

These are document-relative ranges, not timed playback or a fixed scroll length. Larger schedules naturally take more scrolling space. Each main range retains its existing deterministic beginning, midpoint, and end poses and interpolated quarter positions. Artwork movement has been refined without changing the scroll engine or cover timing. Every in-between position is interpolated linearly from scroll progress. Stopping scroll holds that composition; reverse scrolling retraces exactly the same path. Different templates use their own lift, sweep, rotation, depth, motif, and mobile movement amounts.

Use CSS named view timelines where supported and a lightweight passive scroll fallback elsewhere. Both engines consume the same poses and the same cover-range definition. Do not add one-time entry animations, time-based easing that keeps moving after scroll stops, blank-screen fades, snapping, intercepted wheel/touch input, forced pauses, or long pinned scenes. Essential names, dates, welcome text, parents, and schedule remain live HTML in normal flow and never fade out. The preview must use its own scroll viewport, not the surrounding editor window.

Adjoining illustrated layers overlap while a common background stays in view. Phone settings preserve the single dominant illustration movement while controlling its reach. Reduced motion removes movement; without JavaScript all scenes read in order and ordinary schedule/date anchors still work. Artwork is original vector work; the video reference is not embedded or redistributed.

#### Three substantial handoffs per design

Every template includes three full illustrated transitions: blessing into couple, couple into family, and family into programme. Each has an authored start, midpoint, and end. One outgoing illustrated edge, architectural frame, or textile border connects the adjacent scenes. Each transition has one dominant movement over the shared paper, with an intentionally open centre at its midpoint. Extra background copies and circular scaling are removed. The stages overlap their adjacent sections and occupy enough native scroll distance to be noticeable on a normal phone swipe. They are never pinned and do not intercept scrolling.

Ganeshji's illustration remains still in the document. One finely drawn chakra rotates gently behind it at a fixed diameter. The deity, chakra, diya bowl, flame, and soft light are separate elements. No chakra is reused as a transition or couple frame. Flame bend/stretch and glow shifts use extra quarter-progress poses, not a timer. Garlands and all other decorative movement likewise hold at rest and reverse along the same path. The Sanskrit mantra stays real, legible text above crossing artwork.

The three handoffs have independent settings for every design: marigold procession; a single botanical stem; engraved corners; rising palace architecture; a trailing garden vine; suspended night filigree; one printed selvage; lotus linework; paired ink lines; and cropped editorial rules. Shared implementation does not reduce them to a single repeated reveal. Essential names, parent names, dates, venues, and links remain in ordinary document flow above the decorative layers.

The couple can select **Music off**, **Saffron Dawn** (plucked strings), or **Courtyard Air** (flute/drone). Guests always start silent. Audio is requested only after Play Music is tapped; Pause stays available. The same player remains mounted while scrolling the story. Template or palette preview changes stop playback. A full refresh starts silent again. See [Assets and licences](ASSETS.md).

### Same names, later edits, and Hindi

- **Two couples with the same names:** the first pair may receive `/i/riya-and-aman`; another receives a distinct route such as `/i/riya-and-aman-k7p2`. Each has its own data and private token. A suffix collision is retried; one invitation never overwrites another. The suffix is illustrative.
- **Editing a function after generation:** through their private link, Riya and Aman move Sangeet to 12 December at 5:00 PM. Saving updates the existing event atomically with the invitation. Reloading the original guest link shows Haldi on 11 December and Sangeet before Wedding on 12 December. The selected design, all other details, and guest link remain unchanged. In Phase 2, a newly downloaded Sangeet calendar file has the updated start time and the same event UID. A file already downloaded is not automatically refreshed; this is a download, not a calendar subscription.
- **Choosing Hindi:** built-in labels, preset function names, dates, times, and the default welcome switch to Hindi. For example, Wedding becomes “विवाह” and the blank-message welcome becomes “हम अपने परिवारों के साथ आपको अपने शुभ विवाह समारोह में सादर आमंत्रित करते हैं।” Riya Sharma, Aman Verma, parent names, venue names, and custom text remain exactly as entered. The couple can enter those fields in Devanagari themselves. A nonblank custom welcome remains unchanged. All ten previews use the same language selection; saving it updates the existing guest link.

## Wedding details

Require six separate nonblank name fields: bride, groom, bride's mother, bride's father, groom's mother, and groom's father. Every preview and guest template shows both sets of parents' names, together with the couple's names.

Collect the main wedding date, venue name, city, language, and design. Offer an optional Google Maps URL and optional custom welcome message. A blank custom welcome message uses the chosen language's default. Preserve names, venues, and custom text as entered; do not translate or transliterate them. Validation may reject whitespace-only required text without rewriting meaningful text.

Default welcome messages:

- English: “Together with our families, we warmly invite you to celebrate our wedding.”
- Hindi: “हम अपने परिवारों के साथ आपको अपने शुभ विवाह समारोह में सादर आमंत्रित करते हैं।”

## Functions and schedule

Couples can add, edit, and remove Haldi, Mehndi, Sangeet, Wedding, Reception, and custom functions, including multiple functions of the same type. Each function requires a date and start time. Custom functions also require a custom name. Preset names are localized; custom names remain as entered.

A function either uses the main venue, city, and Maps URL or provides a separate venue name and city with an optional Maps URL. Main-venue functions resolve the current main details, including after edits. Functions may span several days and need not share the main wedding date. Do not automatically create or duplicate a Wedding function from the main date.

Store dates and times in the invitation's wedding-local time zone, defaulting to `Asia/Kolkata`. Group functions by that local date and sort dates chronologically, then start times within each day. Use saved order as the tie-breaker for equal start times. An empty schedule is allowed; prompt the couple to add functions and omit empty schedule sections on the guest page.

## Language and designs

Support Hindi (`hi`) and English (`en`) for built-in labels, preset function names, formatted dates, and default welcome messages. Format schedule times consistently in the selected language. A language switch preserves user-entered text. Use fonts with Devanagari support.

| Design | Continuous composition and visual progression |
| --- | --- |
| Royal Marigold | A marigold toran carries from blessing to ceremonial names and family blessings, then becomes a procession timeline |
| Floral Pastel | Botanical sprays unfurl across asymmetric names, staggered family typography, and a lightly framed floral programme |
| Classic Ivory | Fine engraved rules and rosettes connect the blessing, monogram, formal lineage, and printed order of ceremonies |
| Palace Arch | An architectural horizon and repeating arch linework continue into symmetrical family names and architectural date moments |
| Garden Courtyard | Trailing vines and an illustrated courtyard continue into family blessings and winding wedding-day stops |
| Midnight Sangeet | Indigo and fine gold filigree connect dramatic names, family blessings, and an evening programme with prominent times |
| Heritage Block Print | Textile rails continue down the whole invitation; a travelling printed motif links bold names and block-printed date headings |
| Lotus & Sandstone | Lotus forms and courtyard linework carry across spacious names/family blessings into carved date dividers |
| Monsoon Blue | One continuous indigo pool with ink currents/ripples connects all scenes and a flowing timeline |
| Modern Editorial | An engraved blessing gives way to oversized asymmetric names, a magazine family spread, and bold date typography linked by rules |

### Curated colour palettes

Every design offers three named palettes, with the first as its default:

| Template | Default | Choice 2 | Choice 3 |
| --- | --- | --- | --- |
| Royal Marigold | Saffron & Gold | Vermilion & Ivory | Emerald & Antique Gold |
| Floral Pastel | Blush & Rosewood | Lavender & Pearl | Peach & Olive |
| Classic Ivory | Ivory & Champagne | Porcelain & Navy | Parchment & Bordeaux |
| Palace Arch | Burgundy & Old Gold | Peacock & Brass | Indigo & Silver |
| Garden Courtyard | Sage & Linen | Jasmine & Moss | Eucalyptus & Stone |
| Midnight Sangeet | Midnight & Gold | Aubergine & Copper | Forest & Moonlight |
| Heritage Block Print | Terracotta & Cream | Indigo & Cotton | Madder & Sand |
| Lotus & Sandstone | Lotus & Sandstone | Rose Quartz & Plum | Clay & Jasmine |
| Monsoon Blue | Indigo & Rain | Teal & Cloud | Slate & Mist |
| Modern Editorial | Paper & Charcoal | Ink & Cobalt | Linen & Oxblood |

**Choose Colours** sits beside the full preview. Each swatch has a visible name, Selected/Choose palette text, and an accessible pressed state; colour alone does not identify selection. A change immediately updates the entire shared story, its illustrated layers, and its programme; the preview restarts silently, and retains all entered details. Switching designs restores colours chosen earlier in the current editor session; a first selection uses that design's default.

The chosen template/palette pair is saved with the invitation and can be updated through the private editor without changing the guest URL. Existing invitations use their template's default. Allowed pairs are validated on the Worker and constrained in D1. Tokens cover background, text, accent, border, ornament, illustration background/text, and soft surfaces. Text and controls use deliberately contrasting text/background pairs. Curated choices are the scope; there is no arbitrary colour picker. The current update has not undergone a contrast or browser verification pass at the user's request.

### Design acceptance criteria

All ten are complete invitation websites, distinct through blessing/couple composition, typography, family treatment, ornament placement, and schedule layout. A palette swap alone is insufficient. Use professionally composed wedding stationery adapted for phones: deliberate spacing, clear order, comfortable contrast, readable Devanagari, and restrained motion. Avoid ubiquitous gradients, glass effects, repeated rounded cards, floating badges, random icons, and marketing copy. Keep the editor calm and task-focused.

All designs consume the same entered data, preserve it when switching, and show all six names plus the complete schedule. Shared React rendering and CSS keep previews consistent with guest pages. For a later authorized verification pass, review every design on phone and desktop with long English and Devanagari names and several functions per day; fix clipping, awkward wrapping, and horizontal overflow. Compare all ten side by side and refine overly similar designs. Use lightweight original decoration or document third-party asset sources.

## Guest experience

The five connected scenes follow the updated walkthrough and mockup above. All scenes and entered details appear in the initial HTML without waiting for client JavaScript. Show **Get Directions** wherever the main or resolved event venue has a supported Maps URL. Hide direction controls when no URL exists.

Phase 2 adds **Add to Calendar** on each event card (a calendar download) and an accessible **Wedding Wishes** section, loaded separately from the invitation HTML (planned below the Functions schedule). Guests can submit a name and message without an account. Display wishes as plain text, provide useful validation and submission feedback, and let the couple remove wishes through the private editor.

## Scope

The MVP is limited to entering details, previewing, sharing, private editing, the guest schedule, the continuous scrolling story, optional music, and Phase 2 calendar/wishes features. Accounts, RSVPs, payments, analytics, and guest management are outside scope. All implementation and review target local development; publishing and hosted deployment are outside these phases.

## Studio wording and current handoff

Use **Wedding Invitation Studio** as the editor heading and studio label. Use the couple's names as their guest document title. Gallery, palette, generation, and sharing actions describe what the couple can do; environment-specific setup instructions belong in README only. Links continue to use the current request/browser origin.

The current handoff is implementation-only. Tests, builds, browser checks, screenshots, recordings, and manual verification passes are explicitly skipped per the latest user request. The couple will review the scrolling compositions and animations themselves; deployment is separate.
