---
name: Blackbook
description: Serialized chapbook reading desk for long-form serialized fiction.
colors:
  paper-50: "#f7f4ec"
  paper-100: "#ece9e0"
  paper-200: "#ddd8ca"
  ink: "#181915"
  ink-soft: "#393a34"
  ink-muted: "#5d5c53"
  vermilion-100: "#fbe5dd"
  vermilion-500: "#cf341e"
  vermilion-600: "#ad2a17"
  vermilion-700: "#872011"
  pine-100: "#dbe8e3"
  pine-500: "#184d45"
  pine-600: "#123b35"
  pine-700: "#0d2b27"
typography:
  display:
    fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.4rem"
    fontWeight: 800
    lineHeight: 0.93
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  reading:
    fontFamily: "'Literata', Georgia, serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0.003em"
  body:
    fontFamily: "'Literata', Georgia, serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "0em"
  label:
    fontFamily: "'Archivo', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.14em"
rounded:
  none: "0px"
  sm: "1px"
  md: "2px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
  "2xl": "2.5rem"
  "3xl": "3rem"
components:
  button-primary:
    backgroundColor: "{colors.vermilion-500}"
    textColor: "{colors.paper-50}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.9375rem"
    height: "2.5rem"
  button-primary-hover:
    backgroundColor: "{colors.vermilion-600}"
  button-primary-active:
    backgroundColor: "{colors.vermilion-700}"
  button-secondary:
    backgroundColor: "{colors.paper-50}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.9375rem"
    height: "2.5rem"
  button-secondary-hover:
    backgroundColor: "{colors.paper-200}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-50}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.9375rem"
    height: "2.5rem"
  button-ink-hover:
    backgroundColor: "{colors.ink-soft}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.9375rem"
    height: "2.5rem"
  button-ghost-hover:
    backgroundColor: "{colors.paper-200}"
  field:
    backgroundColor: "{colors.paper-50}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.625rem 0.875rem"
    height: "2.75rem"
  top-bar:
    backgroundColor: "{colors.paper-50}"
    textColor: "{colors.ink}"
    height: "4rem"
  series-band:
    backgroundColor: "{colors.vermilion-500}"
    textColor: "{colors.paper-50}"
  paper-sheet:
    backgroundColor: "{colors.paper-50}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1.25rem"
  genre-chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.125rem 0.5rem"
  search-hit:
    backgroundColor: "{colors.vermilion-500}"
    textColor: "{colors.paper-50}"
    rounded: "{rounded.sm}"
    padding: "0 2px"
  sewn-rail:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    height: "2.25rem"
  reading-toolbar:
    backgroundColor: "{colors.vermilion-500}"
    textColor: "{colors.paper-50}"
    height: "3rem"
  reading-sheet:
    backgroundColor: "{colors.paper-50}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
---

# Design System: Blackbook

## Overview

**Creative North Star: "The Serialized Chapbook Reading Desk"**

Blackbook presents serialized fiction as a printed chapbook desk. Cool gray-kraft paper stock carries ink-black type. Full-strength series vermilion marks every route band, primary action, and progress knot. Deep pine supplies secondary structure and focus states. The system rejects dark dashboard panels and soft cream bookshop nostalgia. It also rejects glass, control blur, pill buttons, and rounded cards.

The reading surface is the center of the world. Each route leads back to the text with a short path: a direct search on the catalog, a sewn-spine progress rail with a resume action on the novel page, and a sticky chapter toolbar on the reader. Display titles and numerals use Bricolage Grotesque. Long-form text uses Literata at a 68-character measure. Labels use Archivo in stamped uppercase tracking. Borders are heavy ink rules at 2px, corners are square at 2px, and paper sheets lift with a soft long shadow.

Motion is restrained and state-driven. Controls step in 180ms. Toolbar and player controls step in 150ms. Progress ticks and cover lifts step in 200ms. The build includes no entrance choreography. A global reduced-motion rule collapses animation and transition durations to 0.01ms.

**Key Characteristics:**
- Cool gray-kraft paper field, ink text, full-strength vermilion series bands, and deep pine secondary structure.
- Bricolage Grotesque display titles and numerals, Literata reading text, and Archivo uppercase labels.
- 2px ink borders, 2px corners, paper sheets with soft long shadows, and no glass or blur.
- Sewn-spine progress rail with read ink stitches, a vermilion current-chapter knot, and open unread stitches.
- Search, resume, and next-chapter controls lead before decoration.

## Colors

The palette reads as printed matter: gray-kraft stock, press ink, one full-strength vermilion series ink, and deep pine for secondary structure.

### Primary
- **Series Vermilion** (`vermilion-500`): Full-strength series bands under the top bar, primary buttons, the current-chapter knot, search highlights, selection color, and focus caret. It owns action and series identity.
- **Series Vermilion Deep** (`vermilion-600`) and **Series Vermilion Shade** (`vermilion-700`): Hover and active states for primary actions, active nav links, and highlighted search text on titles.
- **Vermilion Wash** (`vermilion-100`): Error status banner background in the upload area.

### Secondary
- **Deep Pine** (`pine-500`): Focus border and outline on form fields, and cover-tone structure.
- **Pine Deep** (`pine-600`), **Pine Shadow** (`pine-700`), and **Pine Wash** (`pine-100`): Cover tone, upload file icon and success banner text, avatar tile, empty-state icon tile, and success banner surface.

### Neutral
- **Sheet White** (`paper-50`): Raised paper sheets, top bar, fields, and light text on ink or vermilion.
- **Kraft Paper** (`paper-100`): Page field behind the top bar, series bands, and sheets, plus dropzone and preview recess fill.
- **Paper Edge** (`paper-200`): Hover fill for secondary and ghost controls, and base behind cover fallback art.
- **Press Ink** (`ink`): Primary text, 2px structural borders, focus outline on paper controls, and ink button fill.
- **Soft Ink** (`ink-soft`): Secondary prose, metadata, and ink-button hover fill.
- **Muted Ink** (`ink-muted`): Placeholders, counters, captions, and secondary labels.

### Reader Themes
The chapter sheet swaps its own `--reader-bg`, `--reader-fg`, `--reader-muted`, `--reader-rule`, and `--reader-accent` values from the stored reader theme (`Paper` is the default: `#f6f1e6` background, `#1b1c18` text, `#5f594d` muted, `#d6ccb9` rule, `#b8321d` accent). The reader offers ten stored themes: Paper, Ink, Night, Amber, Twilight, Sepia, Mint, Lavender, Sand, and E-ink. These palettes stay inside the chapter sheet and do not replace the global Blackbook palette.

### Named Rules
**The Series Red Rule.** Vermilion marks series bands, primary actions, progress knots, and search hits. Keep it out of long-form body text and broad content fills.

**The Ink-on-Paper Rule.** Text and rules are ink on paper stock. Pine marks secondary structure and field focus only, never a competing primary accent.

**The No-Glass Rule.** Do not add glass panels, backdrop blur, or translucent overlays. Use solid paper sheets and ink rules. Translucent `color-mix` appears only for borders, hover washes, and the dialog scrim.

## Typography

**Display Font:** Bricolage Grotesque (with `ui-sans-serif`, `system-ui`, `sans-serif` fallback)
**Body Font:** Literata (with `Georgia`, `serif` fallback)
**Label Font:** Archivo (with `ui-sans-serif`, `system-ui`, `sans-serif` fallback)

**Character:** Tight, heavy woodtype display type sets titles and chapter numerals with negative tracking. Literata carries long-form prose with a true reading measure. Archivo supplies compact stamped uppercase labels and controls. All three faces are self-hosted WOFF2 files with font-display swap.

### Hierarchy
- **Display** (800, up to 4.4rem, line-height 0.93, tracking -0.04em): Catalog hero title, featured installments, book-cover titles, and chapter numerals (chapter numerals run 3.75rem to 4.5rem at line-height 0.78).
- **Headline** (800, 2.25rem, line-height 1, tracking -0.035em): Shelf section headings and route section titles (`The shelf`, `Chapters`).
- **Title** (800, 1.5rem, line-height 1.1, tracking -0.03em): Panel and dialog titles, sheet headings, and card titles; chapter titles in the reader use 700 weight at 1.5rem to 1.875rem with -0.02em tracking.
- **Reading** (Literata 400, 1.125rem default, line-height 1.65): Chapter prose at a 68ch maximum measure, user-adjustable from 14px to 28px and 1.2 to 2.4 line-height. Paragraphs take 1.35em bottom margin. The reader sheet opens with a display drop cap (3.05em, 800 weight, accent color).
- **Body** (Literata 400, 1rem, line-height 1.625): Descriptions, metadata, empty-state copy, and chapter list titles; summary bars cap at 55-65ch.
- **Label** (Archivo 600, 0.75rem, line-height 1.25, tracking 0.14em, uppercase): Stamped section labels; button labels use 0.08em tracking at 0.75rem, small buttons 0.6875rem and large buttons 0.8125rem; reader notes use 0.71875rem at 0.12em; genre chips use 9-10px at 0.08em; nav links use 0.75rem at 0.1em.

### Named Rules
**The Three Founts Rule.** Bricolage Grotesque sets titles, covers, and numerals. Literata sets prose and reading text. Archivo sets uppercase labels and controls. Do not set long prose in Bricolage or labels in Literata.

**The 68-Character Rule.** Reader prose stays at 68ch maximum with 18px and 1.65 line-height by default. Keep summary prose near 55-65ch.

**The Stamped Label Rule.** Labels, nav, chips, and buttons use Archivo 600 uppercase with 0.08em to 0.14em tracking. Do not use sentence-case micro-labels beside uppercase action labels.

## Layout

The app fills a minimum `100dvh` column with a sticky paper top bar (`4rem` tall, 2px ink bottom border, 1.5rem/2rem/2.5rem max width with `max-w-7xl` at 80rem). A skip link appears at top left on focus. Page routes use horizontal padding of 1rem, 1.5rem at `sm`, and 2rem at `lg`.

Each route opens under the top bar with a full-strength vermilion band with a 2px ink bottom border:
- The catalog band holds the display page title and a search block (up to 26rem wide on desktop) with a stamped label, search icon, and 3rem-tall field. It runs 2rem/1.75rem padding (2.5rem/2rem at `sm`).
- The novel page band is a slim 3rem bar with a back-to-catalog link and chapter count.
- The chapter page band is a 3rem sticky reading toolbar pinned at `top: 4rem` below the top bar.
- The upload band holds the page title and short description inside a 48rem container.

Content sits on the `paper-100` field inside centered containers: 80rem for catalog and novel pages, 64rem for the reader page, and 48rem for upload. The catalog stacks a resume sheet, a featured installment row (112px cover on mobile, 220px at `sm`, 270px at `lg` beside the description), then a two-column shelf grid that becomes three columns at `lg`. The novel page uses a 300px sticky cover column beside detail content at `lg` (gap 3rem), then a two-column chapter list. The chapter reader centers an 860px paper sheet inside the 64rem container; its inner text column caps at 68ch. Dialogs cap at 720px wide and `calc(100dvh - 2rem)` tall.

The spacing rhythm uses 0.5rem, 0.75rem, 1rem, 1.5rem, 2rem, 2.5rem, and 3rem steps. Section blocks use 2rem to 3rem vertical gaps. Mobile breakpoints `sm` (640px), `md` (768px), and `lg` (1024px) control stacking, label visibility, and column counts; no column count relies on hover.

### Named Rules
**The Band-and-Sheet Rule.** Every route opens with a vermilion series band under the paper top bar. Content lives on paper sheets over the kraft field.

**The Desk-Width Rule.** Catalog and novel pages use the 80rem desk, the reader uses 64rem around an 860px sheet, and upload uses 48rem. Do not widen the reader text beyond 68ch.

## Elevation & Depth

Depth comes from layered paper sheets over the kraft field, not from glass or heavy bevels. Two shadows exist as shared tokens. `shadow-paper` combines a 1px ink top edge with a long soft shadow (`0 1px 0 rgba(24, 25, 21, 0.16), 0 18px 36px -28px rgba(24, 25, 21, 0.55)`) for paper sheets, covers, the progress sheet, and the resume card. `shadow-float` adds depth for modal sheets (`0 2px 0 rgba(24, 25, 21, 0.14), 0 20px 45px -24px rgba(24, 25, 21, 0.5)`).

Controls, fields, buttons, and chips have no shadow. Hover depth comes from a 2px upward cover lift over 200ms. Modal scrims use ink at 62% through the native dialog backdrop. Reader dropdown menus use a small 1px rule border and compact drop shadow inside the themed sheet.

### Shadow Vocabulary
- **Paper sheet** (`box-shadow: var(--shadow-paper)`): Raised paper sheets, covers, resume card, forms, and the chapter reading sheet.
- **Floating dialog** (`box-shadow: var(--shadow-float)`): Chapter list and reading settings modal panels.

### Named Rules
**The Paper Lift Rule.** Sheets rise with `shadow-paper`; dialogs rise with `shadow-float`. Controls stay flat with no shadow. Do not use hard-offset block shadows.

**The No-Blur Rule.** Do not blur controls or panels. Use solid fills, 2px ink borders, and paper shadows.

## Shapes

Corners are square. Controls, fields, buttons, sheets, dialogs, reader buttons, and theme swatches use 2px corners. Search highlights use 1px corners. Genre chips use square 0px borders. No pill buttons, pill chips, or pill inputs exist. The only full-round shape is the browser scrollbar thumb and the small waveform bars in the TTS player.

Borders follow a two-weight rule: 2px ink for structural outlines, sheet borders, the top bar, series bands, dialog headers, and focus treatment on paper controls; 1px for inner dividers, list rows, chips, and the reader rule, using ink at 15-50% opacity or the active reader theme rule. Dashed 2px ink at 40% marks the file dropzone. The paper sheets, cover silhouettes, and drop caps create the recurring printed geometry; covers keep a 2:3 aspect ratio. Focus states use a 2px offset-3px ink outline on paper controls, pine focus outline on fields, paper-50 outline inside the vermilion toolbar, and reader accent outline inside the reader sheet.

### Named Rules
**The Two-Pixel Corner Rule.** Every control, field, sheet, dialog, and button uses 2px corners. Chips and search hits stay square at 0-1px. Do not use pill shapes on controls.

**The Two-Weight Border Rule.** Structural borders are 2px ink; inner dividers are 1px ink at 15-50% opacity or the reader rule. Do not add heavier or decorative borders.

## Components

Motion is shared across components: fields and buttons transition background, border, and color in 180ms ease; toolbar and player buttons use 150ms ease; sewing-progress ticks and the knot move in 200ms (the knot uses ease-out on left); cover hover lifts use 200ms transform; search result FLIP transitions use 180ms. Loading skeletons pulse at 1.5s. Reduced-motion overrides collapse all animation and transition durations.

### Buttons
- **Shape:** 2px corners, 2px ink border, uppercase Archivo 600 labels at 0.08em tracking, min-height 2.5rem, padding 0.5rem 0.9375rem, gap 0.5rem. Small buttons: min-height 2rem, padding 0.375rem 0.625rem, 0.6875rem text. Large buttons: min-height 3rem, padding 0.75rem 1.25rem, 0.8125rem text.
- **Primary:** Vermilion 500 fill with paper-50 text; hover darkens to vermilion 600, active to vermilion 700.
- **Secondary:** Paper-50 fill with ink text; hover fills paper-200.
- **Ink:** Ink fill with paper-50 text; hover fills ink-soft.
- **Ghost:** Transparent fill and border with ink text; hover fills paper-200. Used for header logout.
- **Focus / Disabled:** Global focus-visible outline is 2px ink at 3px offset. Disabled controls use 0.5 opacity and a not-allowed cursor.

### Inputs / Fields
- **Style:** Paper-50 fill, 2px ink border, 2px corners, min-height 2.75rem, padding 0.625rem 0.875rem, 1rem Bricolage text, ink caret. Placeholder uses muted ink.
- **Hover / Focus:** Hover brightens the fill toward `#fbf9f3`; focus brightens toward `#fffdf8`, switches the border and 2px offset-1px outline to pine-500. Caret and range-slider accents use vermilion-500.
- **Disabled:** 0.6 opacity with a not-allowed cursor.

### Chips
- **Style:** Rectangular genre tags with 1px ink border (full ink on featured and novel headers, 50% ink on shelf cards, 30% on dialog controls), transparent fill, ink text, Archivo 600 uppercase at 9-10px and 0.08em tracking. Padding 0.125rem 0.5rem, growing to 0.5rem 0.625rem on featured novel pages.
- **Selected:** Theme swatches in reading settings use a 2px border, 2px vermilion ring at 2px offset on paper-50, with `aria-pressed`. Static genre chips have no selected state.

### Cards / Containers
- **Corner Style:** 2px corners on sheets and dialogs; covers keep square 2px-bordered frames at a 2:3 ratio.
- **Background:** Paper-50 raised sheets over the paper-100 field; featured and shelf cards sit directly on the field with ink rules. Modal backdrops use ink at 62%.
- **Shadow Strategy:** Paper sheets use `shadow-paper`; dialogs use `shadow-float`; controls and cards on the field stay flat. See Elevation & Depth.
- **Border:** 2px ink structural border; 1px ink/20-50% dividers and list rows.
- **Internal Padding:** 1rem to 1.75rem across cards and forms; 2rem to 2.5rem for page gutters; 1.25rem to 1.5rem for modal bodies.

### Navigation
The top bar is sticky at `top: 0` with z-40, 4rem tall, paper-50 fill, and a 2px ink bottom border. The wordmark pairs a 2rem vermilion square with a 2px ink border and display "B" beside the 1.35rem extrabold Bricolage wordmark. Primary nav uses Archivo uppercase 0.75rem labels at 0.1em tracking. The active route uses vermilion-600 text with a 2px underline at 4px offset and `aria-current="page"`. A 1px ink/25 divider separates navigation from the account area. The catalog link hides below `sm`; the wordmark remains the catalog path. The upload label hides below `sm` to show its Lucide icon only; login is a small primary button, logout a ghost button. On the novel page, a back-to-catalog link sits in the slim vermilion band. On the chapter page, the sticky reading toolbar carries a back-to-novel button, centered chapter label and title at `md`, previous/next chapter links, scroll-to-end, Contents, and Display buttons.

### SewingProgress (Signature)
- **Anatomy:** The sewn-spine rail is a full-width progress bar, 2.25rem tall normally and 1.5rem when compact. It renders a 2px vermilion thread spanning the inset rail, chapter ticks distributed across up to 48 positions (26 compact), and a current-chapter knot.
- **States:** Read chapters close as solid 2px ink stitches (8px tall, 6px compact). Unread chapters stay open as 2px hollow stitches with a 1px ink border at 36% opacity over the sheet fill. The current chapter is a vermilion 12px square knot with a 2px ink border rotated 45deg (10px compact). Changes transition in 200ms.
- **Use:** It carries the chapter position in the chapter sheet header (compact, inside a 14rem column) and the resume action on the catalog resume card and novel progress sheet. It accepts reader-theme colors so it adapts inside the themed sheet. It exposes `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, and an `aria-valuetext` that names chapters read.

### Chapter Reading Sheet
- **Structure:** The reader page sets `--reader-bg`, `--reader-fg`, `--reader-muted`, `--reader-rule`, and `--reader-accent` from the selected theme. The 860px paper sheet holds a 2px ink border and `shadow-paper`: header with novel note, woodtype chapter numeral, chapter title, and compact sewing rail; the TTS audio player; the 68ch Literata body with display drop cap; and a footer with Previous/Top and a primary Next chapter button.
- **Controls:** Reader buttons (`reader-btn`) use 2px reader-fg borders, transparent fill, uppercase Archivo labels, and invert to reader-fg fill with reader-bg text for the primary Next chapter action. The sticky toolbar uses 2rem-tall `toolbar-btn` controls with 1px paper-50/65 borders, transparent fills, and a paper-50 fill with ink text on hover. Focus outlines switch to paper-50 in the toolbar and reader accent inside the sheet.

### Reading Settings Dialog
A native modal dialog (`min(720px, calc(100vw - 2rem))`, max height `calc(100dvh - 2rem)`) with a paper-50 sheet, 2px ink border, `shadow-float`, 2px ink header and footer dividers, and an ink 62% backdrop. It contains font-size and line-height sliders (14-28px, 1.2-2.4), a five-column theme swatch grid with an `Aa` Literata sample, a live preview block in the chosen theme, an infinite-reading checkbox, and narration controls for voice, autoplay, and playback speed (0.5x-2.0x). Footer actions are Reset (secondary) and Save & close (primary).

### BookCover
A 2:3 cover frame with a 2px ink border and paper-200 fallback fill. When no image loads, a deterministic hash picks one of four tone sets: pine-600, vermilion-500, ink, or paper-50 with ink text. The fallback prints the stamped `Blackbook` label, display title at size-specific scales (from 0.875rem to 3.4rem extrabold with -0.03 to -0.04em tracking), a 2px rule, and a stamped uppercase author. Image covers fill the frame with object-cover and fall back on error. Catalog covers lift 2px upward on hover over 200ms.

### Upload Area
The upload route uses the same band and sheet system inside a 48rem column: mode buttons in a 2px ink bottom-rule tab row (ink fill for active, secondary for inactive), a paper-50 form sheet with `shadow-paper`, a dashed 2px ink/40 dropzone on paper-100, a paper-100 parsed-chapter preview box with 1px ink/15 row dividers, a pine-100/pine-700 success banner, and a vermilion-100/vermilion-700 error banner at 2px ink borders.

## Do's and Don'ts

### Do:
- **Do** keep the paper-50 top bar at 4rem with a 2px ink bottom border and a full-strength vermilion series band beneath it on every route.
- **Do** set display titles and numerals in Bricolage Grotesque 800 with -0.02em to -0.04em tracking.
- **Do** set chapter prose in Literata at 68ch maximum with 18px and 1.65 line-height by default.
- **Do** use 2px ink borders and 2px corners on controls, fields, sheets, and dialogs.
- **Do** give paper sheets `shadow-paper` and dialogs `shadow-float`; keep buttons, fields, and chips shadowless.
- **Do** use Archivo 600 uppercase labels at 0.08em to 0.14em tracking for labels, chips, nav, and buttons.
- **Do** use the sewn-spine rail for progress on the catalog resume card, novel page, and chapter header.
- **Do** make search, resume, and next-chapter actions first in the reading path.
- **Do** keep focus-visible outlines at 2px and respect the global reduced-motion rule.

### Don't:
- **Don't** use pill-shaped buttons, chips, or inputs, or radii larger than 2px on controls.
- **Don't** use glass panels, backdrop blur, or blurred controls; keep paper sheets solid.
- **Don't** use hard-offset block shadows or shadows on controls.
- **Don't** introduce a third accent. Pine stays secondary structure and field focus; vermilion carries series and action.
- **Don't** set long-form prose in Bricolage Grotesque or stamped labels in Literata.
- **Don't** override the reader theme custom properties with fixed global colors inside the chapter sheet.
- **Don't** add entrance choreography; keep motion as state transitions only.
