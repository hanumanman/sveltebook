---
version: 1
slug: "src-routes"
primary_target: "src/routes"
related_targets: ["src/app.css"]
---

# Blackbook surfaces

## Scope and mode

Operate mode: the full Blackbook web app. This covers the shared shell, catalog and search, novel detail, chapter reader, chapter list and settings dialogs, upload area, error and loading states. The upload area can be visually simpler, but it keeps its routes and behavior.

## Audience, job, and constraints

Long-form readers on desktop and mobile want to find a novel, resume or start reading, and stay in the text. Preserve all existing reader features and routes: search, novel metadata, progress saving, chapter navigation, themes, font size, line height, infinite reading, text-to-speech controls, autoplay, Google login and logout, and chapter upload. Use standard web controls and semantic HTML. Do not break SvelteKit data flow.

## Direction contract

THESIS: Blackbook is a serialized chapbook reading desk, not a dark dashboard or a soft cream bookshop. Every screen makes the current installment, the way back to reading, and the text itself the first things a reader can act on.

OWN-WORLD: Cool gray-kraft paper stock (#ece9e0), ink black (#181915), full-strength vermilion series red (#cf341e), and deep pine (#184d45) for secondary structure. Woodtype display numerals and titles in Bricolage Grotesque, long-form text in Literata, compact labels in Archivo with stamped uppercase tracking. Square two-pixel corners, heavy ink rules, paper sheets that lift with an offset and soft blur, exposed red thread, no glass, no blur on controls, no pill buttons.

STORY: The reader sees the catalog as a shelf of installments. They open a novel and see progress as a sewn spine with a clear resume action. They read in a quiet chapter sheet with the next installment always reachable. The visual system makes search, resume, and chapter movement obvious before a reader admires it.

FIRST VIEWPORT: A compact paper top bar carries the Blackbook woodtype wordmark left and Catalog, Upload, and account controls right. Beneath it, a full-strength vermilion series band holds the page title or chapter folio, plus a direct search field or reading controls. In the catalog, a featured installment sheet and the remaining shelf grid sit below the band; the search field is the first interactive element and the shelf is visible above the fold. On the novel page, the sewn-spine progress rail and Resume action sit beside the cover and title. On the chapter page, the title block is followed by a slim sticky reading toolbar, then the text column at a 68-character measure.

FORM: Serialized chapbook installment, position 5 of 7 grounded directions, seed:4d0ada71fb9e3453. The signature move is the sewn-spine progress rail: chapter ticks run along a horizontal red thread, read chapters close as ink stitches, the current chapter is a vermilion knot, and the next chapter is an open loop. On the reader it doubles as the chapter position indicator; on the novel page it carries the resume action. Motion is one restrained 180ms step after state changes, with reduced-motion overrides and no entrance choreography.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved decisions

Real production catalog content is unavailable. Use repository data when present and synthetic demo data only for local verification.
