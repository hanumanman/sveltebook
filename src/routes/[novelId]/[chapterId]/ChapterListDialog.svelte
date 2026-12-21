<script lang="ts">
  import { browser } from '$app/environment'
  import ChapterRowControls from '$lib/components/ChapterRowControls.svelte'
  import ProgressUndoStrip from '$lib/components/ProgressUndoStrip.svelte'
  import { cn } from '$lib/utils'
  import { type BulkUndo } from '$lib/utils/progress'
  import { ArrowDown, ArrowUp, RefreshCw, Search, X } from 'lucide-svelte'

  interface Props {
    open: boolean
    toggleDialogFn: () => void
    novelId: number
    currentChapterNumber: number
    signedIn: boolean
    readChapterNumbers: number[]
    undo: BulkUndo | null
    undoPending: boolean
    error: string | null
    bulkPending: boolean
    oldestFirst: boolean
    onToggleOrder: () => void
    onToggleRead: (chapterNumber: number, isRead: boolean) => void
    onBulkRead: (from: number, to: number, isRead: boolean) => void
    onUndo: () => void
  }

  let {
    open,
    toggleDialogFn,
    novelId,
    currentChapterNumber,
    signedIn,
    readChapterNumbers,
    undo,
    undoPending,
    error,
    bulkPending,
    oldestFirst,
    onToggleOrder,
    onToggleRead,
    onBulkRead,
    onUndo
  }: Props = $props()

  let dialogEl: HTMLDialogElement | undefined = $state()
  let searchQuery = $state('')
  let chapters: { id: number; chapter_name: string; chapter_number: number }[] = $state([])
  let loading = $state(false)
  let loaded = $state(false)
  let loadError = $state<string | null>(null)

  const lastChapterNumber = $derived(
    chapters.reduce((max, chapter) => Math.max(max, chapter.chapter_number), 0)
  )

  async function fetchChapters() {
    loading = true
    loadError = null
    try {
      const res = await fetch(`/api/novel/${novelId}/chapters`)
      if (!res.ok) throw new Error('Failed to load chapters')
      chapters = await res.json()
      loaded = true
    } catch (_error) {
      loadError = 'Could not load the chapter list. Check your connection and try again.'
    } finally {
      loading = false
    }
  }

  function retryFetch() {
    loadError = null
    void fetchChapters()
  }

  $effect(() => {
    if (open && !loaded && !loading && !loadError) {
      void fetchChapters()
    }
  })

  $effect(() => {
    if (!dialogEl) return
    if (open && !dialogEl.open) dialogEl.showModal()
    if (!open && dialogEl.open) dialogEl.close()
  })

  $effect(() => {
    if (browser && open) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  })

  const orderedChapters = $derived(oldestFirst ? [...chapters].reverse() : chapters)

  const filteredChapters = $derived(
    orderedChapters.filter((chapter) => {
      const query = searchQuery.trim()

      if (!query) return true

      const isNumeric = /^\d+$/.test(query)
      if (isNumeric) {
        return chapter.chapter_number.toString() === query
      }

      return (
        chapter.chapter_name.toLowerCase().includes(query.toLowerCase()) ||
        chapter.chapter_number.toString().includes(query)
      )
    })
  )

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === dialogEl) {
      toggleDialogFn()
    }
  }

  function handleDialogClose() {
    if (open) toggleDialogFn()
  }
</script>

<dialog
  bind:this={dialogEl}
  class="modal-dialog"
  style="width: min(600px, calc(100vw - 2rem));"
  aria-labelledby="chapter-list-title"
  onclick={handleBackdropClick}
  onclose={handleDialogClose}
>
  <div
    class="flex h-[min(42rem,calc(100dvh-2rem))] flex-col overflow-hidden rounded-[2px] border border-line-strong bg-sheet"
  >
    <div class="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
      <h2
        id="chapter-list-title"
        class="font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.02em]"
      >
        Table of contents
      </h2>
      <button
        type="button"
        onclick={toggleDialogFn}
        class="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line-strong bg-sheet text-ink transition-colors hover:bg-hover"
        aria-label="Close chapter list"
        title="Close chapter list"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>

    <div class="border-b border-line px-5 py-3">
      <label for="chapter-search" class="sr-only">Search chapters</label>
      <div class="flex items-center gap-2">
        <div class="relative min-w-0 flex-1">
          <Search
            size={15}
            strokeWidth={1.8}
            class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="chapter-search"
            type="search"
            bind:value={searchQuery}
            placeholder="Search by chapter number or title"
            class="field h-10 min-h-0 py-2 pr-9 pl-9 text-sm"
            autocomplete="off"
          />
          {#if searchQuery}
            <button
              type="button"
              onclick={() => (searchQuery = '')}
              class="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-[2px] text-ink-muted transition-colors hover:bg-hover hover:text-ink"
              aria-label="Clear chapter search"
            >
              <X size={15} aria-hidden="true" />
            </button>
          {/if}
        </div>
        <button
          type="button"
          class="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line-strong bg-sheet text-ink transition-colors hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={oldestFirst ? 'Show newest chapters first' : 'Show chapters from chapter 1'}
          title={oldestFirst ? 'Show newest chapters first' : 'Show chapters from chapter 1'}
          disabled={chapters.length < 2}
          onclick={onToggleOrder}
        >
          {#if oldestFirst}
            <ArrowUp size={15} aria-hidden="true" />
          {:else}
            <ArrowDown size={15} aria-hidden="true" />
          {/if}
        </button>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto">
      {#if loading}
        <div class="space-y-1 px-5 py-3" role="status" aria-label="Loading chapters">
          {#each { length: 6 } as _, index (index)}
            <div class="flex items-center gap-3 border-b border-line py-3">
              <div class="skeleton h-4 w-7"></div>
              <div class="skeleton h-4 flex-1"></div>
            </div>
          {/each}
        </div>
      {:else if loadError}
        <div class="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
          <p class="font-reading text-[0.975rem] text-ink-soft">{loadError}</p>
          <button type="button" class="btn btn-secondary btn-sm mt-4" onclick={retryFetch}>
            <RefreshCw size={13} aria-hidden="true" />
            Try again
          </button>
        </div>
      {:else if filteredChapters.length === 0}
        <div class="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
          <p class="font-display text-xl font-semibold tracking-[-0.02em]">
            {chapters.length === 0 ? 'No chapters yet' : 'No chapters match that search'}
          </p>
          <p class="mt-1.5 max-w-sm font-reading text-sm leading-relaxed text-ink-soft">
            {chapters.length === 0
              ? 'Chapters will appear here after they are uploaded.'
              : `Nothing matched “${searchQuery.trim()}”. Try a chapter number or part of a title.`}
          </p>
          {#if searchQuery}
            <button
              type="button"
              class="btn btn-secondary btn-sm mt-4"
              onclick={() => (searchQuery = '')}
            >
              Clear search
            </button>
          {/if}
        </div>
      {:else}
        <ul class="divide-y divide-line px-2 py-1">
          {#each filteredChapters as chapter (chapter.id)}
            {@const isCurrent = chapter.chapter_number === currentChapterNumber}
            {@const isRead = readChapterNumbers.includes(chapter.chapter_number)}
            <li>
              <div
                class={cn(
                  'flex items-center gap-2 rounded-[2px] px-3 py-2 transition-colors',
                  isCurrent ? 'bg-manila' : 'hover:bg-field'
                )}
              >
                <a
                  href={`/${novelId}/${chapter.chapter_number}`}
                  class="flex min-w-0 flex-1 items-center gap-3 py-1"
                  aria-current={isCurrent ? 'page' : undefined}
                  onclick={toggleDialogFn}
                >
                  <span
                    class={cn(
                      'w-8 shrink-0 text-right font-mono text-[0.6875rem] font-medium tabular-nums',
                      isCurrent ? 'text-due' : 'text-ink-muted'
                    )}
                  >
                    {String(chapter.chapter_number).padStart(2, '0')}
                  </span>
                  <span
                    lang="vi"
                    class="min-w-0 flex-1 truncate font-reading text-sm text-ink sm:text-[0.9375rem]"
                  >
                    {chapter.chapter_name}
                  </span>
                </a>
                <ChapterRowControls
                  chapterNumber={chapter.chapter_number}
                  {lastChapterNumber}
                  {isRead}
                  {isCurrent}
                  {signedIn}
                  disabled={bulkPending}
                  {onToggleRead}
                  {onBulkRead}
                />
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    {#if error || undo}
      <div class="space-y-2 border-t border-line px-5 py-3">
        {#if error}
          <p role="alert" class="font-ui text-[13px] text-due">{error}</p>
        {/if}
        {#if undo}
          <ProgressUndoStrip
            from={undo.from}
            to={undo.to}
            isRead={undo.isRead}
            pending={undoPending}
            {onUndo}
          />
        {/if}
      </div>
    {/if}

    {#if loaded && chapters.length > 0}
      <div class="border-t border-line px-5 py-3">
        <p class="font-mono text-[0.625rem] tracking-[0.04em] text-ink-muted tabular-nums">
          Showing {filteredChapters.length} of {chapters.length}
          {chapters.length === 1 ? 'chapter' : 'chapters'}
        </p>
      </div>
    {/if}
  </div>
</dialog>
