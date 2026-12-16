---
version: 1
slug: 'src-routes'
primary_target: 'src-routes'
related_targets: ['src/app.css']
---

# Blackbook surfaces

## Scope and mode

Operate mode: the full Blackbook web app. This covers the shared shell, catalog and search, novel detail, chapter reader, chapter list and settings dialogs, upload area, error and loading states. The upload area can be visually simpler, but it keeps its routes and behavior.

## Audience, job, and constraints

Long-form readers on desktop and mobile want to find a novel, resume or start reading, and stay in the text. Preserve all existing reader features and routes: search, novel metadata, progress saving, chapter navigation, themes, font size, line height, infinite reading, Google login and logout, and chapter upload. Support both light and dark themes. Use standard web controls and semantic HTML. Do not break SvelteKit data flow.

## Direction contract

THESIS: Blackbook is a quiet library circulation card for serialized fiction, not an editorial poster or a dashboard. Every screen keeps search, reading progress, and the next chapter plain on a calm grey desk.

OWN-WORLD: Quiet grey field (#f3f2ee), off-white card stock (#fbf8ef), manila stock (#e9e0cb), ink (#1e2830), navy structure (#213b57), stamp blue (#2f5f8b), due red (#b23a2e). Source Serif 4 sets titles, covers, and prose; Archivo sets UI labels and controls; Roboto Mono sets stamped numbers and counts. Hairline 1px rules, 2px corners, flat ink with no shadows, gradients, glass, or blur. Light and dark themes share the same geometry with night-desk tokens; the reader sheet keeps its own stored theme.

STORY: The reader sees an orderly shelf, reads the plain chapter count on a reader's card, and moves to the resume action at once. The novel page joins metadata, the card, and the chapter list. The reader is a quiet paper sheet whose header carries only the chapter numeral and title, with no progress display.

FIRST VIEWPORT: A 64px card-stock top bar carries the serif Blackbook wordmark with a square B mark, plain nav, theme toggle, and sign-in action. On the grey desk, a serif "Find your next read." headline and direct search row sit left; a Reader's Card sits right with a navy header strip, serif title, plain chapter count line ("Chapter 07 of 34" and "27 chapters left"), navy Resume button, and details link. Below a hairline rule, the featured serial pairs a manila cover with serif title, description, metadata, navy Open novel action, and Latest chapters list. A compact shelf row follows. The reader uses a 68ch Source Serif measure.

FORM: Circulation Card, position 3 of 7 grounded directions, seed:f06bed81c05a8f49. Progress is plain text only: the catalog and novel cards show total and remaining chapter counts with the current chapter in due red, with no grid, bar, or ring. The chapter reader header shows no progress display at all.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved decisions

Real production catalog content is unavailable. Use repository data when present and synthetic demo data only for local verification.
