<script lang="ts">
  import BookCover from '$lib/components/BookCover.svelte'
  import Button from '$lib/components/Button.svelte'
  import LinkButton from '$lib/components/LinkButton.svelte'
  import SewingProgress from '$lib/components/SewingProgress.svelte'
  import { readingPercent } from '$lib/utils'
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
  const percent = $derived(readingPercent(progress?.last_chapter_number ?? 0, chapter_count))
  const displayedChapters = $derived(chapters.slice(0, 20))
  const hasChapters = $derived(chapter_count > 0)

  let openChapterListDialog = $state(false)
  function toggleChapterListDialog() {
    openChapterListDialog = !openChapterListDialog
  }
</script>

<svelte:head>
  <title>{novel_name} · Blackbook</title>
  <meta name="description" content={novel_description} />
</svelte:head>

<section class="border-b-2 border-ink bg-vermilion-500 text-paper-50">
  <div class="mx-auto flex h-12 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
    <a
      href="/"
      class="inline-flex items-center gap-1.5 font-label text-xs font-semibold tracking-[0.1em] uppercase transition-colors hover:text-paper-100"
    >
      <ArrowLeft size={16} aria-hidden="true" />
      Catalog
    </a>
    <span class="label-caps text-paper-50">
      {chapter_count}
      {chapter_count === 1 ? 'chapter' : 'chapters'}
    </span>
  </div>
</section>

<div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
  <div class="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
    <div
      class="mx-auto w-full max-w-[210px] sm:max-w-[240px] lg:sticky lg:top-24 lg:mx-0 lg:max-w-none lg:self-start"
    >
      <BookCover
        title={novel_name}
        author={novel_author}
        imageLink={novel_image_link}
        {genres}
        size="hero"
        class="shadow-paper"
      />
    </div>

    <div class="min-w-0">
      <div class="flex flex-wrap gap-1.5">
        {#each genres as genre, index (index)}
          <span
            class="inline-flex items-center border border-ink px-2.5 py-1 font-label text-[10px] font-semibold tracking-[0.08em] text-ink uppercase"
          >
            {genre}
          </span>
        {/each}
      </div>

      <h1
        class="mt-4 max-w-[22ch] font-display text-[2.5rem] leading-[0.94] font-extrabold tracking-[-0.04em] sm:text-5xl lg:text-6xl"
      >
        {novel_name}
      </h1>
      <p class="mt-3 font-reading text-lg text-ink-soft">
        by <span class="font-semibold text-ink">{novel_author}</span>
      </p>

      <section aria-labelledby="about-heading" class="mt-7 border-t-2 border-ink pt-5">
        <h2 id="about-heading" class="font-display text-2xl font-extrabold tracking-[-0.03em]">
          About this book
        </h2>
        <p
          class="mt-2 max-w-[65ch] font-reading text-base leading-relaxed text-ink-soft sm:text-[1.0625rem]"
        >
          {novel_description}
        </p>
      </section>

      {#if progress?.last_chapter_number}
        <section
          aria-labelledby="progress-heading"
          class="mt-7 border-2 border-ink bg-paper-50 p-5 shadow-paper sm:p-6"
        >
          <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div class="min-w-0">
              <h2
                id="progress-heading"
                class="font-display text-2xl font-extrabold tracking-[-0.03em]"
              >
                Continue reading
              </h2>
              <p class="mt-1 font-reading text-base text-ink-soft">
                Chapter {progress.last_chapter_number}: {progress.last_chapter_name ??
                  'Untitled chapter'}
              </p>
            </div>
            <span class="label-caps shrink-0 text-vermilion-600 tabular-nums">
              {percent}% read
            </span>
          </div>

          <div class="mt-4">
            <SewingProgress
              value={progress.last_chapter_number}
              max={chapter_count}
              label={`Progress in ${novel_name}`}
            />
          </div>
          <div
            class="mt-2 flex justify-between font-label text-xs font-semibold text-ink-muted tabular-nums"
          >
            <span>{progress.last_chapter_number} of {chapter_count} chapters</span>
            <span>{Math.max(0, chapter_count - progress.last_chapter_number)} left</span>
          </div>

          <div class="mt-5 flex flex-col gap-2 sm:flex-row">
            <LinkButton href={`/${id}/${progress.last_chapter_number}`} size="lg">
              Resume chapter {progress.last_chapter_number}
              <ArrowRight size={17} aria-hidden="true" />
            </LinkButton>
            <LinkButton href={`/${id}/1`} variant="secondary" size="lg">
              Start from chapter 1
            </LinkButton>
          </div>
        </section>
      {:else}
        <section
          aria-labelledby="start-heading"
          class="mt-7 border-2 border-ink bg-paper-50 p-5 shadow-paper sm:p-6"
        >
          <h2 id="start-heading" class="font-display text-2xl font-extrabold tracking-[-0.03em]">
            Start reading
          </h2>
          {#if hasChapters}
            <p class="mt-1 max-w-[55ch] font-reading text-base leading-relaxed text-ink-soft">
              Open chapter 1 to begin the serial. Sign in to keep your place as you read.
            </p>
            <div class="mt-4 flex flex-col gap-2 sm:flex-row">
              <LinkButton href={`/${id}/1`} size="lg">
                Start reading
                <ArrowRight size={17} aria-hidden="true" />
              </LinkButton>
              {#if !data.session}
                <a
                  href="/login/google"
                  data-sveltekit-preload-data="off"
                  class="btn btn-secondary btn-lg"
                >
                  Sign in to save progress
                </a>
              {/if}
            </div>
          {:else}
            <p class="mt-1 max-w-[55ch] font-reading text-base leading-relaxed text-ink-soft">
              No chapters have been uploaded yet. Add the first chapter from the upload area.
            </p>
            <div class="mt-4">
              <LinkButton href="/upload" variant="secondary" size="lg">Upload chapters</LinkButton>
            </div>
          {/if}
        </section>
      {/if}
    </div>
  </div>

  <section aria-labelledby="chapters-heading" class="mt-12 border-t-2 border-ink pt-8">
    <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div>
        <h2
          id="chapters-heading"
          class="font-display text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl"
        >
          Chapters
        </h2>
        {#if chapters.length > 0}
          <p class="mt-1 font-label text-xs font-semibold tracking-[0.04em] text-ink-muted">
            Newest first · {chapters.length}
            {chapters.length === 1 ? 'chapter' : 'chapters'} total
          </p>
        {/if}
      </div>
      {#if chapters.length > 20}
        <Button variant="secondary" onclick={toggleChapterListDialog}>
          <List size={16} aria-hidden="true" />
          View all {chapters.length} chapters
        </Button>
      {/if}
    </div>

    {#if chapters.length > 0}
      <div class="mt-5 grid grid-cols-1 gap-x-8 md:grid-cols-2">
        {#each displayedChapters as chapter (chapter.id)}
          {@const isCurrent = progress?.last_chapter_number === chapter.chapter_number}
          <a
            href={`/${id}/${chapter.chapter_number}`}
            class="group flex items-center gap-3 border-b border-ink/20 py-3.5 transition-colors hover:bg-paper-50"
            aria-current={isCurrent ? 'page' : undefined}
          >
            <span
              class="w-10 shrink-0 font-display text-lg leading-none font-extrabold tracking-[-0.03em] tabular-nums transition-colors group-hover:text-vermilion-600 {isCurrent
                ? 'text-vermilion-600'
                : 'text-ink-muted'}"
            >
              {chapter.chapter_number}
            </span>
            <span
              class="min-w-0 flex-1 font-reading text-base leading-snug text-ink transition-colors group-hover:text-vermilion-700"
            >
              {chapter.chapter_name}
            </span>
            {#if isCurrent}
              <span class="label-caps shrink-0 text-[10px] text-vermilion-600">Current</span>
            {/if}
            <ArrowRight
              size={16}
              class="hidden shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-vermilion-600 sm:block"
              aria-hidden="true"
            />
          </a>
        {/each}
      </div>
    {:else}
      <div class="mt-5 border-2 border-ink bg-paper-50 p-6 shadow-paper">
        <p class="font-reading text-base text-ink-soft">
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
