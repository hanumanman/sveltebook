<script lang="ts">
  import { invalidateAll } from '$app/navigation'
  import BookCover from '$lib/components/BookCover.svelte'
  import Button from '$lib/components/Button.svelte'
  import ChapterRowControls from '$lib/components/ChapterRowControls.svelte'
  import LinkButton from '$lib/components/LinkButton.svelte'
  import ProgressUndoStrip from '$lib/components/ProgressUndoStrip.svelte'
  import { cn, readingPercent } from '$lib/utils'
  import {
    type BulkUndo,
    SAVE_ERROR,
    createChapterReadQueue,
    restoreReadRange,
    saveChapterRead,
    saveRangeRead
  } from '$lib/utils/progress'
  import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, List } from 'lucide-svelte'
  import { untrack } from 'svelte'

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
  const signedIn = $derived(Boolean(data.session))

  const genres = $derived(
    novel_genre
      .split(',')
      .map((genre) => genre.trim())
      .filter(Boolean)
  )
  const progressChapter = $derived(Number(progress?.last_chapter_number ?? 0))
  const totalChapters = $derived(Number(chapter_count))
  const allChapterNumbers = $derived(new Set(chapters.map((chapter) => chapter.chapter_number)))
  let readNumbers = $state([...data.readChapterNumbers])
  const readCount = $derived(readNumbers.filter((number) => allChapterNumbers.has(number)).length)
  const chaptersLeft = $derived(Math.max(0, totalChapters - readCount))
  const percent = $derived(readingPercent(readCount, totalChapters))
  let oldestFirst = $state(false)
  const displayedChapters = $derived(
    oldestFirst ? [...chapters].reverse().slice(0, 20) : chapters.slice(0, 20)
  )
  const hasChapters = $derived(chapter_count > 0)

  let progressError = $state<string | null>(null)
  let pendingReads = $state(false)
  let bulkPending = $state(false)
  let undo = $state<BulkUndo | null>(null)
  let undoPending = $state(false)
  let refreshPromise: Promise<void> | null = null
  let refreshQueued = false

  $effect(() => {
    if (id) {
      undo = null
      progressError = null
    }
  })

  let openChapterListDialog = $state(false)
  function toggleChapterListDialog() {
    openChapterListDialog = !openChapterListDialog
  }

  function pad2(value: number | string): string {
    return String(value).padStart(2, '0')
  }

  function setLocalRead(chapterNumber: number, isRead: boolean) {
    const next = readNumbers.filter((number) => number !== chapterNumber)
    if (isRead) next.push(chapterNumber)
    next.sort((a, b) => a - b)
    readNumbers = next
  }

  function setLocalRange(from: number, to: number, isRead: boolean) {
    const next = readNumbers.filter((number) => number < from || number > to)
    if (isRead) {
      for (let number = from; number <= to; number += 1) next.push(number)
    }
    next.sort((a, b) => a - b)
    readNumbers = next
  }

  function restoreLocalRange(from: number, to: number, previousReadNumbers: number[]) {
    const next = readNumbers.filter((number) => number < from || number > to)
    for (const number of previousReadNumbers) {
      if (number >= from && number <= to && !next.includes(number)) next.push(number)
    }
    next.sort((a, b) => a - b)
    readNumbers = next
  }

  function refreshProgress(): Promise<void> {
    if (refreshPromise) {
      refreshQueued = true
      return refreshPromise
    }
    refreshQueued = false
    const run = async () => {
      do {
        refreshQueued = false
        try {
          await invalidateAll()
        } catch (error) {
          console.error('Failed to refresh progress:', error)
        }
      } while (refreshQueued)
    }
    refreshPromise = run().finally(() => {
      refreshPromise = null
      if (refreshQueued) void refreshProgress()
    })
    return refreshPromise
  }

  const readQueue = createChapterReadQueue({
    save: (chapterNumber, isRead) => saveChapterRead(id, chapterNumber, isRead),
    onPendingChange: (pending) => {
      pendingReads = pending
      if (!pending) void refreshProgress()
    },
    onRollback: setLocalRead,
    onSaved: () => {
      progressError = null
    },
    onError: () => {
      progressError = SAVE_ERROR
    }
  })

  $effect(() => {
    const serverReadNumbers = data.readChapterNumbers
    untrack(() => {
      if (!pendingReads && !bulkPending && !undoPending) {
        readNumbers = [...serverReadNumbers]
      }
    })
  })

  function toggleChapterRead(chapterNumber: number, isRead: boolean) {
    if (!signedIn || bulkPending) return
    const current = readNumbers.includes(chapterNumber)
    setLocalRead(chapterNumber, isRead)
    readQueue.toggle(chapterNumber, isRead, current)
  }

  async function runBulkRead(from: number, to: number, isRead: boolean) {
    if (!signedIn || bulkPending) return
    bulkPending = true
    undo = null
    let previousLocal: number[] | null = null
    try {
      await readQueue.whenIdle()
      previousLocal = readNumbers.filter((number) => number >= from && number <= to)
      setLocalRange(from, to, isRead)
      const previousReadNumbers = await saveRangeRead(id, from, to, isRead)
      undo = { from, to, isRead, previousReadNumbers }
      progressError = null
    } catch (error) {
      console.error('Failed to save chapter range:', error)
      if (previousLocal) restoreLocalRange(from, to, previousLocal)
      progressError = SAVE_ERROR
    } finally {
      bulkPending = false
      void refreshProgress()
    }
  }

  async function undoLastBulk() {
    if (!undo || undoPending) return
    const snapshot = undo
    undoPending = true
    let currentLocal: number[] | null = null
    try {
      await readQueue.whenIdle()
      currentLocal = readNumbers.filter(
        (number) => number >= snapshot.from && number <= snapshot.to
      )
      restoreLocalRange(snapshot.from, snapshot.to, snapshot.previousReadNumbers)
      await restoreReadRange(id, snapshot.from, snapshot.to, snapshot.previousReadNumbers)
      undo = null
      progressError = null
    } catch (error) {
      console.error('Failed to restore chapter range:', error)
      if (currentLocal) restoreLocalRange(snapshot.from, snapshot.to, currentLocal)
      progressError = SAVE_ERROR
    } finally {
      undoPending = false
      void refreshProgress()
    }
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
              <span class="meta-mono text-ink-muted">
                {readCount} of {totalChapters} read · {percent}% read
              </span>
            </div>
            <p class="mt-1 font-reading text-sm text-ink-soft">
              Chapter {pad2(progressChapter)} ·
              <span lang="vi">{progress.last_chapter_name ?? 'Untitled chapter'}</span>
            </p>

            <div
              class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[0.625rem] tracking-[0.04em] text-ink-muted"
            >
              <span>
                <span class="font-medium text-due">Chapter {pad2(progressChapter)}</span> of
                {chapter_count}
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
            {oldestFirst ? 'Oldest first' : 'Newest first'} · {chapters.length}
            {chapters.length === 1 ? 'chapter' : 'chapters'} total
          </p>
        {/if}
      </div>
      {#if chapters.length > 1}
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line-strong bg-sheet text-ink transition-colors hover:bg-hover"
            aria-label={oldestFirst ? 'Show newest chapters first' : 'Show chapters from chapter 1'}
            title={oldestFirst ? 'Show newest chapters first' : 'Show chapters from chapter 1'}
            onclick={() => (oldestFirst = !oldestFirst)}
          >
            {#if oldestFirst}
              <ArrowUp size={14} aria-hidden="true" />
            {:else}
              <ArrowDown size={14} aria-hidden="true" />
            {/if}
          </button>
          {#if chapters.length > 20}
            <Button variant="secondary" size="sm" onclick={toggleChapterListDialog}>
              <List size={14} aria-hidden="true" />
              View all {chapters.length} chapters
            </Button>
          {/if}
        </div>
      {/if}
    </div>

    {#if progressError}
      <p role="alert" class="mt-3 font-ui text-[13px] text-due">{progressError}</p>
    {/if}
    {#if undo}
      <div class="mt-3">
        <ProgressUndoStrip
          from={undo.from}
          to={undo.to}
          isRead={undo.isRead}
          pending={undoPending}
          onUndo={undoLastBulk}
        />
      </div>
    {/if}

    {#if chapters.length > 0}
      <div class="mt-4 grid grid-cols-1 gap-x-10 md:grid-cols-2">
        {#each displayedChapters as chapter (chapter.id)}
          {@const isCurrent = progressChapter === chapter.chapter_number}
          {@const isRead = readNumbers.includes(chapter.chapter_number)}
          <div class="flex items-center gap-2 border-b border-line py-1.5">
            <a
              href={`/${id}/${chapter.chapter_number}`}
              class="group flex min-w-0 flex-1 items-center gap-3 py-1 transition-colors"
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
            </a>
            <ChapterRowControls
              chapterNumber={chapter.chapter_number}
              lastChapterNumber={totalChapters}
              {isRead}
              {isCurrent}
              {signedIn}
              disabled={bulkPending}
              onToggleRead={toggleChapterRead}
              onBulkRead={runBulkRead}
            />
          </div>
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
  currentChapterNumber={progressChapter}
  {signedIn}
  readChapterNumbers={readNumbers}
  {undo}
  {undoPending}
  error={progressError}
  {bulkPending}
  {oldestFirst}
  onToggleOrder={() => (oldestFirst = !oldestFirst)}
  onToggleRead={toggleChapterRead}
  onBulkRead={runBulkRead}
  onUndo={undoLastBulk}
/>
