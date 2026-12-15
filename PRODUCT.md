# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are long-form readers who read serialized novels on desktop and mobile. They return to a specific chapter, want to continue where they stopped, and read for extended sessions.

## Product Purpose

Blackbook is a novel reading platform. It lets readers browse a catalog, open a novel, read chapters comfortably, resume saved progress, and listen to chapters with text-to-speech. Success means a reader can find a novel, resume or start reading, and stay in the text without friction.

## Positioning

The reader is built around long-form serialized fiction: chapter navigation, saved progress, reading settings, infinite reading, and chapter narration live in one reading surface. The catalog and novel pages lead back to that surface.

## Operating Context

Readers use the catalog search, novel detail page, and chapter reader on desktop and phone screens. Reading sessions can be long, so typography, contrast, width, and controls must hold up in sustained use. Authentication uses Google login. An upload area creates novels and uploads chapters from plain text files with Vietnamese chapter headings.

## Capabilities and Constraints

Preserve all existing reader features and routes:

- Catalog and fuzzy search by title or author.
- Novel detail page with cover, metadata, genres, description, progress, chapter list, and chapter search dialog.
- Chapter reader with previous and next navigation, chapter list, progress saving, themes, font size, line height, infinite reading, and text-to-speech with voice, speed, play/pause, stop, and autoplay.
- Google login, logout, and saved progress for signed-in users.
- Upload area for creating a novel and uploading or updating chapters. This area can be visually simpler than the reader.

The app is a SvelteKit web app with Tailwind CSS 4, Lucide icons, and existing server routes and database queries. Do not break the data flow. The reading themes are stored in `pageSettings.svelte.ts`. Chapter text uses Vietnamese chapter parsing.

## Brand Commitments

The visible product name is Blackbook. The existing logo is a generic book icon and is not a binding identity.

## Evidence on Hand

The repository contains the catalog, novel, chapter, upload, auth, and TTS implementations. There is no production database or real cover art in the repository. I have not verified real catalog content.

## Product Principles

1. Reading comes first. Keep the chapter text and reading controls quiet, legible, and predictable.
2. Make resume and next chapter obvious.
3. Keep navigation and saved state easy to understand.
4. Let the catalog and novel page lead to reading with as few steps as possible.
5. Keep all existing reader behavior intact while replacing the visual system.

## Accessibility & Inclusion

No product-specific accessibility standard was confirmed. Keep standard keyboard access, focus states, contrast, semantic HTML, and reduced-motion support.
