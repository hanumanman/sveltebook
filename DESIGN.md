---
name: Blackbook
description: Library circulation card reading desk for long-form serialized fiction.
colors:
  field: '#f3f2ee'
  sheet: '#fbfaf6'
  stock: '#fbf8ef'
  manila: '#e9e0cb'
  ink: '#1e2830'
  ink-soft: '#4d5b63'
  ink-muted: '#5c686e'
  line: '#d8d5ca'
  line-strong: '#b3b0a5'
  hover: '#ece9e1'
  action: '#213b57'
  action-hover: '#192f46'
  action-deep: '#132538'
  action-text: '#fbf8ef'
  band: '#213b57'
  on-band: '#fbf8ef'
  on-band-muted: '#cbd9e6'
  stamp: '#2f5f8b'
  due: '#b23a2e'
  error: '#a52f24'
  error-bg: '#f6e4df'
  success: '#2d6a4f'
  success-bg: '#e3efe7'
  warning: '#7c5312'
  warning-bg: '#f3ead7'
typography:
  display:
    fontFamily: "'Source Serif 4', Georgia, 'Times New Roman', serif"
    fontSize: '3.875rem'
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: '-0.035em'
  headline:
    fontFamily: "'Source Serif 4', Georgia, 'Times New Roman', serif"
    fontSize: '2.45rem'
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: '-0.03em'
  title:
    fontFamily: "'Source Serif 4', Georgia, 'Times New Roman', serif"
    fontSize: '1.5rem'
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: '-0.02em'
  reading:
    fontFamily: "'Source Serif 4', Georgia, 'Times New Roman', serif"
    fontSize: '1.125rem'
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: '0.003em'
  body:
    fontFamily: "'Archivo', ui-sans-serif, system-ui, sans-serif"
    fontSize: '0.9375rem'
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "'Archivo', ui-sans-serif, system-ui, sans-serif"
    fontSize: '0.6875rem'
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: '0.08em'
  mono:
    fontFamily: "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: '0.625rem'
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: '0.08em'
rounded:
  none: '0px'
  sm: '1px'
  md: '2px'
spacing:
  '2xs': '4px'
  xs: '8px'
  sm: '12px'
  md: '16px'
  lg: '24px'
  xl: '32px'
  '2xl': '40px'
  '3xl': '48px'
  gutter: '56px'
components:
  button-primary:
    backgroundColor: '{colors.action}'
    textColor: '{colors.action-text}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '8px 13px'
    height: '40px'
  button-primary-hover:
    backgroundColor: '{colors.action-hover}'
  button-primary-active:
    backgroundColor: '{colors.action-deep}'
  button-secondary:
    backgroundColor: '{colors.sheet}'
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '8px 13px'
    height: '40px'
  button-secondary-hover:
    backgroundColor: '{colors.hover}'
  button-ink:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.sheet}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '8px 13px'
    height: '40px'
  button-ink-hover:
    backgroundColor: '{colors.ink-soft}'
  button-ghost:
    backgroundColor: 'transparent'
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '8px 13px'
    height: '40px'
  field:
    backgroundColor: '{colors.sheet}'
    textColor: '{colors.ink}'
    rounded: '{rounded.md}'
    padding: '10px 14px'
    height: '44px'
  top-bar:
    backgroundColor: '{colors.sheet}'
    textColor: '{colors.ink}'
    height: '64px'
  reader-card:
    backgroundColor: '{colors.stock}'
    textColor: '{colors.ink}'
    rounded: '{rounded.md}'
    padding: '20px'
  reader-card-band:
    backgroundColor: '{colors.band}'
    textColor: '{colors.on-band}'
    typography: '{typography.mono}'
  genre-chip:
    backgroundColor: 'transparent'
    textColor: '{colors.ink-soft}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '3px 7px'
  search-hit:
    backgroundColor: '{colors.stamp}'
    textColor: '{colors.sheet}'
    rounded: '{rounded.sm}'
    padding: '0 2px'
  reading-toolbar:
    backgroundColor: '{colors.band}'
    textColor: '{colors.on-band}'
    height: '48px'
  reading-sheet:
    backgroundColor: '#f6f1e6'
    textColor: '#1b1c18'
    rounded: '{rounded.md}'
---

# Design System: Blackbook

## Overview

**Creative North Star: "The Circulation Card Reading Desk"**

Blackbook presents serialized fiction as a calm library desk. A quiet grey field carries off-white card stock, navy structure, mono counts, and one serif voice for titles and prose. The interface stays orderly and flat: hairline rules separate regions, and reading progress is plain text instead of a dashboard chart. Loud covers and emotional decoration do not belong here; the palette earns its colour through reading state and hierarchy.

The catalog leads with direct search and a reader's card. The novel page joins metadata, the same card, and the chapter list. The chapter reader is a quiet sheet with its own stored theme, chapter numeral and title in the header, and Source Serif prose at a 68-character measure; it carries no progress graphic. Light and dark themes share the same geometry: the dark "night desk" remaps surfaces and ink while keeping the reader sheet's ten stored themes independent.

**Key Characteristics:**

- Quiet grey field, card stock, manila stock, navy structure, stamp blue links and focus, and due red current-chapter text.
- Source Serif 4 titles and prose, Archivo UI labels, Roboto Mono figures and counts.
- One-pixel hairlines, 2px corners, flat surfaces with no shadows, gradients, glass, or blur.
- Reading progress appears only as plain chapter counts on the catalog and novel cards: current chapter in due red, total chapters and chapters left in muted mono.
- Light and dark themes share geometry; the chapter sheet keeps its own stored reading theme.

## Colors

The palette reads as a working library desk: neutral grey field, warm card stock, dark navy structure, one blue index mark, and one red current-chapter note.

### Primary

- **Desk Navy** (`#213b57`): Primary actions, the reader's card header band, and the sticky reading toolbar. Hover deepens to `#192f46`; active deepens to `#132538`.
- **Index Blue** (`#2f5f8b`): Search highlights, latest-chapter numbers, search icon, link hover, and focus/selection accents.
- **Due Red** (`#b23a2e`): The current chapter count on Reader's Cards, current chapter markers, and error accents. It never fills a primary button.

### Secondary

- **Manila Stock** (`#e9e0cb`): Featured cover fallback, genre/avatar tile, empty-state icon tile, and current-row highlight in the chapter list. It is an accent surface, not a page ground.

### Neutral

- **Quiet Grey Field** (`#f3f2ee`): Page background behind the desk.
- **Card Stock / Sheet** (`#fbfaf6`): Top bar, featured surfaces, forms, and dialogs. **Reader's Card Stock** is `#fbf8ef`.
- **Press Ink** (`#1e2830`): Primary text, ink buttons, and strong emphasis.
- **Soft Ink** (`#4d5b63`): Secondary prose, bylines, and metadata. **Muted Ink** (`#5c686e`): labels, hints, and counts; stays at or above 4.5:1 on field and sheet.
- **Hairline** (`#d8d5ca`) and **Strong Hairline** (`#b3b0a5`): 1px dividers, structural borders, and field outlines.
- **Hover** (`#ece9e1`): Ghost and secondary control hover fill.

### Dark Theme (Night Desk)

`html[data-theme="dark"]` remaps the same token names: field `#101417`, sheet `#181c20`, stock `#1c2125`, manila `#2a2721`, ink `#e7e5de`, ink-soft `#b6bec3`, ink-muted `#939da3`, line `#2c3238`, line-strong `#47515a`, hover `#242b32`, action `#8fb3d9`, action-text `#0f171f`, band `#223a52`, on-band `#eef4fb`, on-band-muted `#b7c9da`, stamp `#8ab6de`, due `#f08b7a`. Geometry, type, and progress presentation do not change between themes.

### Reader Themes

The chapter sheet swaps its own `--reader-bg`, `--reader-fg`, `--reader-muted`, `--reader-rule`, and `--reader-accent` values from the stored reader theme (Paper, Ink, Night, Amber, Twilight, Sepia, Mint, Lavender, Sand, E-ink). Paper is the default (`#f6f1e6` background, `#1b1c18` text, `#5f594d` muted, `#d6ccb9` rule, `#b8321d` accent). Those values stay inside the chapter sheet and never replace global desk tokens.

### Named Rules

**The Plain Count Rule.** Reading progress uses plain text only: chapter count and chapters left in muted mono, current chapter in due red. Do not add a grid, progress bar, or ring. The chapter reader header carries no progress display at all.

**The Single Active Overlay Rule.** Blue and red carry state: links, current chapter, and errors. They never decorate covers, cards, or page fills outside their job.

**The Night Desk Rule.** Dark theme remaps desk tokens only. The chapter sheet keeps the reader's stored theme, and both themes share identical structure and spacing.

## Typography

**Display Font:** Source Serif 4 (with Georgia, Times New Roman, serif fallback)
**Body Font:** Archivo for interface text; Source Serif 4 for reading prose
**Label/Mono Font:** Archivo for stamped labels and buttons; Roboto Mono for stamped numerals, counts, and card metadata

**Character:** A literary serif with steady, unfussy contrast sets titles, covers, and prose. Archivo keeps controls compact and plain. Roboto Mono appears only where the library card world counts or stamps: chapter numbers, chapter counts, and kicker metadata.

### Hierarchy

- **Display** (Source Serif 4, 600, 2.5rem mobile to 3.875rem desktop, line-height 0.98, tracking -0.035em): Catalog headline.
- **Headline** (Source Serif 4, 600, 2rem to 2.45rem, line-height 1.02, tracking -0.03em): Featured novel title and route-level h1 on novel pages (up to 3rem).
- **Title** (Source Serif 4, 600, 1.5rem, line-height 1.06, tracking -0.02em): Reader's card and section headings; dialog titles use 1.5rem.
- **Reading** (Source Serif 4, 400, 1.125rem default, line-height 1.65): Chapter prose at a 68ch maximum measure, adjustable from 14px to 28px and 1.2 to 2.4 line-height. A 3.05em serif drop cap opens the first paragraph in the reader accent.
- **Body** (Archivo, 400, 0.9375rem, line-height 1.4): UI controls and forms; long descriptions and summaries use Source Serif 4 at 0.975rem to 1.0625rem.
- **Label** (Archivo, 600, 0.6875rem, tracking 0.08em, uppercase): Buttons, form labels, and small actions.
- **Mono** (Roboto Mono, 500, 0.625rem, tracking 0.08em, uppercase): `.meta-mono` labels, card header figures, and chapter counts. Small secondary text drops to 0.5625rem in dense lists.

### Named Rules

**The Three Founts Rule.** Source Serif 4 sets titles, covers, and prose. Archivo sets buttons, navigation, form labels, and UI copy. Roboto Mono sets stamped numerals, counts, and card metadata only.

**The Measure Rule.** Reader prose stays at 68ch maximum with 18px and 1.65 line-height by default. UI text never uses Source Serif 4 below 12px.

## Layout

The app fills a minimum `100dvh` column on the quiet grey field. A sticky card-stock top bar is 64px tall with a 1px hairline bottom. Page content uses `.wrap`: full width capped at 1440px with 16px gutters, 24px at `sm`, and 56px at `lg`.

- **Catalog:** On `lg` and above, a two-column opening grid places the headline and search left and the Reader's Card right in a 360px column (400px at `xl`, 40px/64px gap). The hero opens with a 10px mono summary rule ("Catalog · 12 serials / 24865 chapters"), then the serif h1, serif lead, search field, and hint. Below a 1px divider, the featured serial is a three-part row: 140px/148px cover, flexible copy, and a 236px Latest chapters column separated by a hairline at `lg`. The shelf is a 1/2/3-column grid of compact cover-plus-text rows. In search mode the Reader's Card hides and results replace the featured area.
- **Novel:** A 260px/300px cover column sits beside the detail column, with a 48px gap at `lg` (32px at smaller widths) and a sticky cover at `top: 96px`. Detail content stacks title, byline, chips, About, Reader's Card, and the chapter section. Chapters use one column, then two at `md` with 40px gap; only the newest 20 show inline.
- **Reader:** A 48px navy reading toolbar sticks at `top: 64px`. The chapter sheet is max 860px wide inside a max 1024px route container, with 12px/24px gutters and a 1px reader-rule border. The header uses a 68ch inner measure with the large chapter numeral, chapter label, and serif title only; no progress display appears in the reader. Prose sits inside a 68ch column with 20px/40px horizontal padding.
- **Upload:** Centered 48rem column with the shared summary rule, serif heading, mode buttons, and one bordered card stock form at a time.
- **Dialogs:** Max 720px wide (600px for the chapter list), max `calc(100dvh - 2rem)` tall, centered, with a 1px strong hairline border.

The spacing rhythm uses 4px, 8px, 12px, 16px, 24px, 32px, 40px, 48px, and 56px steps. Breakpoints are `sm` 640px, `md` 768px, `lg` 1024px, and `xl` 1280px. No column count relies on hover.

## Elevation & Depth

The system is flat. There are no box shadows, no gradients, no glass, and no backdrop blur. Depth comes from tonal layering: quiet grey field, off-white card stock and stock cards, manila accent stock, navy band strips, 1px hairline rules, and open space. Floating dialogs use the same flat card-stock panel plus a solid `rgba(16, 20, 23, 0.62)` backdrop scrim. Controls never carry shadows.

### Named Rules

**The Flat Ink Rule.** No shadows, gradients, grain, glass, or blur on controls, cards, or sheets. Separate surfaces with 1px hairlines, stock tones, and space.

## Shapes

Corners are squared: 2px on controls, fields, buttons, chips, cards, sheets, and dialogs; 1px on search highlights. No pill buttons, pill chips, or pill inputs exist anywhere. Borders are 1px: hairline `--color-line` for dividers, strong hairline `--color-line-strong` for card and field outlines, ink for emphasis and ink buttons, and reader rule inside the chapter sheet. Covers keep a 2:3 aspect ratio. Focus rings are 2px outlines with a 2px offset: action navy on the desk, on-band paper inside the navy toolbar, and reader accent inside the chapter sheet.

### Named Rules

**The Two-Pixel Corner Rule.** Controls, fields, buttons, chips, cards, sheets, and dialogs use 2px corners; search hits use 1px. Do not add larger radii or pill shapes.

## Components

Motion is state-only: fields and buttons transition colour and border in 160ms ease; toolbar controls in 150ms; cover hover lifts 2px in 200ms; search results use a 180ms FLIP. Reduced-motion collapses all animation and transition durations to 0.01ms.

### Buttons

- **Shape:** 2px corners, 1px border, Archivo 600 uppercase labels at 0.08em tracking, min-height 40px, padding 8px 13px, gap 8px. Small buttons are 32px tall with 10px text; large buttons are 46px tall with 12px text and 16px horizontal padding.
- **Primary:** Action fill with action-text text; hover shifts to action-hover, active to action-deep.
- **Ink:** Ink fill with sheet text; hover fills ink-soft. Used for the featured "Open novel" action so navy stays on resume and primary actions.
- **Secondary:** Sheet fill with ink text and a 1px strong hairline border; hover fills with `--color-hover`. The header sign-in action uses a secondary button with an action-coloured border and text.
- **Ghost:** Transparent fill and border with ink text; hover fills with `--color-hover`. Used for header logout and theme icon controls (icon-only controls use a 36px square).
- **Focus / Disabled:** Global focus-visible outline is 2px action at 2px offset. Disabled controls use 0.5 opacity and a not-allowed cursor.

### Inputs / Fields

- **Style:** Card-stock fill, 1px strong hairline border, 2px corners, min-height 44px, padding 10px 14px, Archivo 15px text; search fields use Source Serif 4 at 16px inside a 48px-tall search row with an inset navy Search button and a 32px clear button when text exists.
- **Hover / Focus:** Hover improves the border to muted ink and fills field-hover. Focus switches border and 2px outline to stamp blue with a 1px offset and fills field-focus. Caret is stamp blue.
- **Disabled:** 0.6 opacity with a not-allowed cursor.

### Chips / Metadata

- **Chips:** 1px strong hairline border, 2px corners, transparent fill, soft-ink text, Archivo 600 uppercase at 9.5px and 0.08em tracking, padding 3px 7px. Used for genres only.
- **Meta labels:** `.meta-mono` (Roboto Mono 10px, 500, 0.08em uppercase, muted ink) marks catalog summaries, "Latest chapters", dialog counters, and card header details. `.label-caps` (Archivo 11px, 600, 0.08em uppercase) marks form labels in upload and settings.
- **Search hits:** `<mark class="search-hit">` uses stamp blue fill, sheet text, 1px corners, and 2px horizontal padding.

### Reader's Card / Containers

- **Reader's Card:** A 2px-corner card stock sheet (`#fbf8ef` light) with a 1px strong hairline border and a navy header strip. The strip holds "Reader's Card" left and "No. 01 / 34 chapters" right in on-band mono; the body holds a serif novel title, "Chapter 07 · title", a plain mono count line ("Chapter 07 of 34" with the chapter number in due red, and "{left} chapters left" from read marks right-aligned), and a primary Resume action with a quiet details link. The novel page card adds "{read} of {total} read · {percent}% read" in the existing percent position. It has no progress graphic.
- **Other surfaces:** Sheets and dialogs use card-stock fills, 1px strong hairline borders, and 2px corners, with 16px to 24px internal padding. Cards sit flat on the field; no nested cards are used.

### Navigation

The sticky top bar is 64px tall, card-stock fill, 1px hairline bottom. The wordmark pairs a 28px navy page mark (clipped top-right corner, manila fold, paper-white B) beside a 24px Source Serif 4 bold "Blackbook" wordmark. Nav items use Archivo 13px medium, soft-ink default, ink hover, and action colour with a 1px underline and `aria-current="page"` when active. Catalog hides below `sm`; Upload shows its Lucide icon alone below `sm`; theme toggle is a 36px icon button; Sign in is a small outlined action with a Lucide LogIn icon; signed-in users show a 32px manila avatar tile, first name from `md`, and a ghost logout button with a Lucide LogOut icon. The footer mirrors the bar with a compact brand block, Catalog/Upload links, and copyright.

### Progress Display

Progress is plain text only, with no component or graphic. The catalog Reader's Card shows a mono line with "Chapter 07 of 34" on the left (chapter number in due red) and "{left} chapters left" from read marks on the right. The novel page card repeats the same line and shows "{read} of {total} read · {percent}% read" in the existing percent position. The chapter reader header carries no progress display: it shows only the novel note, chapter numeral, chapter label, and chapter title. Progress stays accessible through the visible chapter counts; no grid, bar, or ring is drawn.

Signed-in readers manage read marks on chapter rows and in the reader toolbar. Read toggles update immediately and stay usable while a save is in progress; rapid presses collapse to the last choice. Chapter rows keep a link for the number and title, then a muted mono "Read" marker, the due-red "Current" marker when applicable, a 32px check toggle with `aria-pressed`, and a 32px chapter actions button. The actions menu offers only the chapter boundary ranges that exist: earlier chapters can be marked read and later chapters unread, each with its exact range and mono count. A bulk action shows one flat card-stock undo strip with an action-blue Undo control. Opening a chapter sets the current chapter; reaching the chapter end or pressing Mark read sets its read mark. The chapter-end sensor is invisible and marks once per chapter visit. Signed-out readers see no progress controls or read markers. Progress errors use due red on desk surfaces and reader theme custom properties inside the reader sheet. No progress bar, ring, or grid appears.

### BookCover

A 2:3 cover frame with 2px corners and a 1px strong hairline border. Fallback fills use manila and card stock only: manila with action text, stock with ink text, sheet with ink text, or manila with ink text; the featured cover and hero novel cover are pinned to manila. Blue and red never fill a cover. A mono "Blackbook · NN" line sits top-left, the Source Serif 4 semibold title sits in the middle, the author prints in tiny mono uppercase at lower left, and a three-square publisher mark in currentColor at 35% opacity appears on large covers. Sizes: `sm` 14px title (author hidden, 84–92px covers), `md` 18.4px, `lg` 20px mobile to 24px desktop (featured cover 128px mobile, 148px desktop), `hero` 30.4px to 36px (210–300px novel covers). Catalog covers lift 2px on hover over 200ms. Real cover URLs fill the frame with object-cover and fall back on error.

### Chapter Reading Sheet

- **Structure:** The reader page copies the stored page theme to `<html data-reader-theme>` before first paint. The max 860px sheet sets `--reader-bg`, `--reader-fg`, `--reader-muted`, `--reader-rule`, and `--reader-accent` from that theme, with a 1px reader-rule border, 2px corners, and the theme background. Its header stacks the novel note, a 56px/64px serif chapter numeral with padded chapter label and serif title, and no progress display. A quiet `role="alert"` line at the top of the sheet uses only reader theme custom properties for progress errors. Chapter separators in infinite mode use 1px reader-rule rules. The 68ch Source Serif 4 body has a serif drop cap in the reader accent; an invisible 1px chapter-end sensor sits after each chapter article, before the next separator in infinite mode. The footer pairs Previous/Top with a primary Next chapter action.
- **Reader buttons (`reader-btn`):** 2px corners, 1px reader-fg border, transparent fill, uppercase Archivo labels, hover at 9% reader-fg wash; primary uses reader-fg fill with reader-bg text. The sticky reading toolbar (`toolbar-btn`) uses 32px-tall controls, 1px on-band/45% borders for text buttons, transparent borders for icon-only controls, and fills on-band with band-coloured text on hover. For signed-in readers the toolbar adds Mark read (check icon, `aria-pressed`, label "Mark read" or "Read") and Set current (bookmark icon, polite live announcement) after Contents and before Display; both apply to the chapter in the URL and hide their visible labels below `sm` so the toolbar stays on one row at 320px. A bulk undo strip sits directly below the sticky toolbar outside the sheet after Contents closes. Focus outlines switch to on-band inside the toolbar and reader accent inside the sheet.

### Reading Settings Dialog

A native modal dialog, max 720px wide and `calc(100dvh - 2rem)` tall, on a card-stock sheet with a 1px strong hairline border, 2px corners, and a flat `rgba(16, 20, 23, 0.62)` backdrop. Header and footer use 1px hairlines. Body sections: font-size and line-height sliders (14–28px, 1.2–2.4) with stamp-blue accents, a five-column swatch grid of ten reader themes using an `Aa` Source Serif sample with stamp-blue selection ring, a live theme preview using the chosen theme, and an Infinite reading checkbox. Footer actions are Reset (secondary) and Save & close (primary). All dialog controls remain standard buttons, ranges, and checkboxes.

### Chapter List Dialog

A native modal dialog, 600px wide, same flat card-stock panel and hairlines. Header: serif "Table of contents" and a 32px outlined close button. Search field with a 15px Search icon and clear button, beside a 40px outlined sort toggle with a down arrow for newest first and an up arrow for oldest first; the novel page shows the same sort toggle beside View all and labels the order above the list. Loading skeleton rows; error state with Retry; empty states for no chapters and no matches; and a divided chapter list with mono two-digit numbers, Source Serif titles, a due-red "Current" marker and manila active row, plus a footer count. Chapter numbers of any length use right-aligned tabular mono. Signed-in rows split the link (number and title) from a muted mono "Read" marker, a 32px pressed-state check toggle, and a 32px ellipsis chapter actions menu. The menu is a flat card-stock sheet with a 1px strong hairline border, 2px corners, Archivo 13px range labels, muted mono counts, and keyboard support for arrows, Home/End, Escape, and outside clicks. A bulk action shows the flat undo strip above the dialog footer; errors use the desk due-red alert line.

### Upload Area

The upload route uses the shared summary rule and a 48rem centered column: serif heading and lead, two mode buttons (active ink fill, inactive secondary outline), a flat status banner (success `#e3efe7`/`#2d6a4f` or error `#f6e4df`/`#a52f24` at 1px borders), and one card-stock form sheet. The dropzone is a dashed 1px strong-hairline field with a 28px Lucide UploadCloud icon, 15px helper copy, and mono file size. Parsed chapter preview rows use mono number + Source Serif title with hairline dividers.

## Do's and Don'ts

### Do:

- **Do** keep the quiet grey field, card stock, manila stock, navy structure, index blue links and focus, and due red current-chapter text.
- **Do** show reading progress as plain mono chapter counts on the catalog and novel cards only.
- **Do** set titles, covers, and prose in Source Serif 4, UI and controls in Archivo, and numerals and counts in Roboto Mono.
- **Do** use 1px hairlines, 2px corners, flat surfaces, and space for hierarchy.
- **Do** support both light and dark themes with the documented token remap; keep the chapter sheet's stored reader theme independent.
- **Do** keep search, Resume, and Next chapter as the first actions on every route, and keep reader prose at a 68ch maximum measure.
- **Do** keep focus-visible outlines at 2px and respect reduced-motion overrides.

### Don't:

- **Don't** add box shadows, gradients, glass panels, backdrop blur, hard offset shadows, or blurred controls.
- **Don't** use pill-shaped controls, chips, or radii larger than 2px (1px for search hits).
- **Don't** introduce another accent colour; blue and red carry state, and manila stays an accent surface.
- **Don't** add a grid, progress bar, or ring to any page; do not display progress in the chapter reader header.
- **Don't** set long-form prose in Archivo or mono labels in Source Serif 4.
- **Don't** override reader theme custom properties with fixed global colours inside the chapter sheet.
- **Don't** add entrance choreography; motion stays state-only and brief.
