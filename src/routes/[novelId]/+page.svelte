<script lang="ts">
  import BookCover from '$lib/components/BookCover.svelte'
  import Button from '$lib/components/Button.svelte'
  import LinkButton from '$lib/components/LinkButton.svelte'
  import StampProgress from '$lib/components/StampProgress.svelte'
  import { cn, readingPercent } from '$lib/utils'
  import { ArrowLeft, ArrowRight, List } from 'lucide-svelte'

  import type { PageProps } from './$types'
  import ChapterListDialog from './[chapterId]/ChapterListDialog.svelte'

  let { data }: PageProps = $props()
  const { novel, progress, chapters } = $derived(data)
  const {
    chapter_count,
    id,
    novel_author,
    novel_description,
    novel_genre,
    novel_image_link,
    novel_name
  } = $derived(novel)

  const genres = $derived(
    novel_genre
      .split(',')
      .map((genre) => genre.trim())
      .filter(Boolean)
  )
  const progressChapter = $derived(Number(progress?.last_chapter_number ?? 0))
  const chaptersLeft = $derived(Math.max(0, Number(chapter_count) - progressChapter))
  const percent = $derived(readingPercent(progressChapter, Number(chapter_count)))
  const displayedChapters = $derived(chapters.slice(0, 20))
  const hasChapters = $derived(chapter_count > 0)

  let openChapterListDialog = $state(false)
  function toggleChapterListDialog() {
    openChapterListDialog = !openChapterListDialog
  }

  function pad2(value: number | string): string {
    return String(value).padStart(2, '0')
  }
</script>

<svelte:head>
  <title>{novel_name} · Blackbook</title>
  <meta name="description" content={novel_description} />
</svelte:head>

<div class="wrap pt-5 pb-12 lg:pt-6 lg:pb-16">
  <div class="flex items-center justify-between gap-4 border-b border-line pb-2.5">
    <a
      href="/"
      class="meta-mono inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-stamp"
    >
      <ArrowLeft size={13} aria-hidden="true" />
      Catalog
    </a>
    <span class="meta-mono text-ink-muted">
      {chapter_count}
      {Number(chapter_count) === 1 ? 'chapter' : 'chapters'}
    </span>
  </div>

  <div
    class="mt-7 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[300px_minmax(0,1fr)]"
  >
    <div
      class="mx-auto w-full max-w-[210px] sm:max-w-[240px] lg:sticky lg:top-24 lg:mx-0 lg:max-w-[260px] lg:self-start xl:max-w-[300px]"
    >
      <BookCover
        title={novel_name}
        author={novel_author}
        imageLink={novel_image_link}
        {genres}
        size="hero"
        tone="manila"
      />
    </div>

    <div class="min-w-0">
      <h1
        lang="vi"
        class="text-balance font-display text-[2.25rem] leading-[1] font-semibold tracking-[-0.035em] sm:text-[2.75rem] lg:text-[3rem]"
      >
        {novel_name}
      </h1>
      <p class="mt-3 text-sm text-ink-soft">
        by <span lang="vi" class="font-semibold text-ink">{novel_author}</span>
      </p>

      {#if genres.length > 0}
        <div class="mt-3 flex flex-wrap gap-1.5">
          {#each genres as genre, index (index)}
            <span class="chip" lang="vi">{genre}</span>
          {/each}
        </div>
      {/if}

      <section aria-labelledby="about-heading" class="mt-6 border-t border-line pt-4">
        <h2
          id="about-heading"
          class="font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.025em]"
        >
          About this book
        </h2>
        <p
          lang="vi"
          class="mt-2 max-w-[65ch] font-reading text-[1.0625rem] leading-[1.65] text-ink-soft"
        >
          {novel_description}
        </p>
      </section>

      {#if progress?.last_chapter_number}
        <section
          aria-labelledby="progress-heading"
          class="mt-6 overflow-hidden rounded-[2px] border border-line-strong bg-stock"
        >
          <div class="flex items-center justify-between gap-4 bg-band px-4 py-2.5 sm:px-5">
            <span
              class="font-mono text-[0.625rem] font-medium tracking-[0.1em] text-on-band uppercase"
            >
              Reader’s card
            </span>
            <span
              class="font-mono text-[0.625rem] font-medium tracking-[0.04em] text-on-band-muted uppercase"
            >
              No. {pad2(progressChapter)} / {chapter_count} chapters
            </span>
          </div>
          <div class="px-4 py-4 sm:px-5 sm:py-5">
            <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2
                id="progress-heading"
                class="font-display text-[1.5rem] leading-[1.06] font-semibold tracking-[-0.02em]"
              >
                Continue reading
              </h2>
              <span class="meta-mono text-ink-muted">{percent}% read</span>
            </div>
            <p class="mt-1 font-reading text-sm text-ink-soft">
              Chapter {pad2(progressChapter)} ·
              <span lang="vi">{progress.last_chapter_name ?? 'Untitled chapter'}</span>
            </p>

            <div class="mt-3.5">
              <StampProgress
                value={progressChapter}
                max={Number(chapter_count)}
                label="Progress in {novel_name}"
              />
            </div>
            <div
              class="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[0.625rem] tracking-[0.04em] text-ink-muted"
            >
              <span>
                <span class="font-medium text-due">Chapter {pad2(progressChapter)}</span> is due back
              </span>
              <span>{chaptersLeft} chapters left</span>
            </div>

            <div class="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <LinkButton href={`/${id}/${progress.last_chapter_number}`}>
                Resume chapter {progressChapter}
                <ArrowRight size={14} aria-hidden="true" />
              </LinkButton>
              <LinkButton href={`/${id}/1`} variant="secondary">Start from chapter 1</LinkButton>
            </div>
          </div>
        </section>
      {:else}
        <section
          aria-labelledby="start-heading"
          class="mt-6 overflow-hidden rounded-[2px] border border-line-strong bg-stock"
        >
          <div class="flex items-center justify-between gap-4 bg-band px-4 py-2.5 sm:px-5">
            <span
              class="font-mono text-[0.625rem] font-medium tracking-[0.1em] text-on-band uppercase"
            >
              Reader’s card
            </span>
            <span
              class="font-mono text-[0.625rem] font-medium tracking-[0.04em] text-on-band-muted uppercase"
            >
              No stamps yet
            </span>
          </div>
          <div class="px-4 py-4 sm:px-5 sm:py-5">
            <h2
              id="start-heading"
              class="font-display text-[1.5rem] leading-[1.06] font-semibold tracking-[-0.02em]"
            >
              Start reading
            </h2>
            {#if hasChapters}
              <p class="mt-1 max-w-[55ch] font-reading text-sm leading-relaxed text-ink-soft">
                Open chapter 1 to begin the serial. Sign in to keep your place as you read.
              </p>
              <div class="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <LinkButton href={`/${id}/1`}>
                  Start reading
                  <ArrowRight size={14} aria-hidden="true" />
                </LinkButton>
                {#if !data.session}
                  <a
                    href="/login/google"
                    data-sveltekit-preload-data="off"
                    class="btn btn-secondary"
                  >
                    Sign in to save progress
                  </a>
                {/if}
              </div>
            {:else}
              <p class="mt-1 max-w-[55ch] font-reading text-sm leading-relaxed text-ink-soft">
                No chapters have been uploaded yet. Add the first chapter from the upload area.
              </p>
              <div class="mt-4">
                <LinkButton href="/upload" variant="secondary">Upload chapters</LinkButton>
              </div>
            {/if}
          </div>
        </section>
      {/if}
    </div>
  </div>

  <section aria-labelledby="chapters-heading" class="mt-10 border-t border-line pt-5">
    <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div>
        <h2
          id="chapters-heading"
          class="font-display text-[1.65rem] leading-none font-semibold tracking-[-0.025em] sm:text-[1.75rem]"
        >
          Chapters
        </h2>
        {#if chapters.length > 0}
          <p class="meta-mono mt-2 text-ink-muted">
            Newest first · {chapters.length}
            {chapters.length === 1 ? 'chapter' : 'chapters'} total
          </p>
        {/if}
      </div>
      {#if chapters.length > 20}
        <Button variant="secondary" size="sm" onclick={toggleChapterListDialog}>
          <List size={14} aria-hidden="true" />
          View all {chapters.length} chapters
        </Button>
      {/if}
    </div>

    {#if chapters.length > 0}
      <div class="mt-4 grid grid-cols-1 gap-x-10 md:grid-cols-2">
        {#each displayedChapters as chapter (chapter.id)}
          {@const isCurrent = progressChapter === chapter.chapter_number}
          <a
            href={`/${id}/${chapter.chapter_number}`}
            class="group flex items-center gap-3 border-b border-line py-3 transition-colors"
            aria-current={isCurrent ? 'page' : undefined}
          >
            <span
              class={cn(
                'w-8 shrink-0 font-mono text-[0.6875rem] font-medium tabular-nums transition-colors',
                isCurrent ? 'text-due' : 'text-ink-muted group-hover:text-stamp'
              )}
            >
              {pad2(chapter.chapter_number)}
            </span>
            <span
              lang="vi"
              class="min-w-0 flex-1 font-reading text-[0.9375rem] leading-snug text-ink transition-colors group-hover:text-stamp"
            >
              {chapter.chapter_name}
            </span>
            {#if isCurrent}
              <span
                class="font-mono text-[0.5625rem] font-medium tracking-[0.08em] text-due uppercase"
              >
                Current
              </span>
            {/if}
            <ArrowRight
              size={14}
              class="hidden shrink-0 text-ink-muted transition-colors group-hover:text-stamp sm:block"
              aria-hidden="true"
            />
          </a>
        {/each}
      </div>
    {:else}
      <div class="mt-4 rounded-[2px] border border-line bg-sheet p-5 sm:p-6">
        <p class="font-reading text-[0.975rem] text-ink-soft">
          No chapters yet. Upload chapters to make this novel readable.
        </p>
      </div>
    {/if}
  </section>
</div>

<ChapterListDialog
  open={openChapterListDialog}
  toggleDialogFn={toggleChapterListDialog}
  novelId={id}
  currentChapterNumber={progress?.last_chapter_number || 1}
/>
