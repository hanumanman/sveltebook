<script lang="ts">
  import ChapterRowControls from '$lib/components/ChapterRowControls.svelte'
  import ProgressUndoStrip from '$lib/components/ProgressUndoStrip.svelte'
  import { cn } from '$lib/utils'
  import { type ChapterListItem, fetchChapterList } from '$lib/utils/chapterList'
  import { type BulkUndo } from '$lib/utils/progress'
  import {
    ArrowDown,
    ArrowUp,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Search,
    X
  } from 'lucide-svelte'
  import { tick } from 'svelte'

  interface Props {
    open: boolean
    toggleDialogFn: () => void
    novelId: number
    chapterCount: number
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
    chapterCount,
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

  const PAGE_SIZE = 50

  let dialogEl: HTMLDialogElement | undefined = $state()
  let searchInputEl: HTMLInputElement | undefined = $state()
  let listContainerEl: HTMLDivElement | undefined = $state()
  let searchQuery = $state('')
  let chapters = $state<ChapterListItem[]>([])
  let loading = $state(false)
  let loaded = $state(false)
  let loadError = $state<string | null>(null)
  let currentPage = $state(1)
  let activeNovelId = $state(novelId)

  const lastChapterNumber = $derived.by(() => {
    let max = 0
    for (const chapter of chapters) {
      if (chapter.chapter_number > max) max = chapter.chapter_number
    }
    return max || chapterCount
  })

  async function fetchChapters() {
    loading = true
    loadError = null
    try {
      chapters = await fetchChapterList(novelId)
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
    const id = novelId
    if (id !== activeNovelId) {
      activeNovelId = id
      chapters = []
      loaded = false
      loading = false
      loadError = null
      searchQuery = ''
      currentPage = 1
    }
  })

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
    if (!open) return
    let cancelled = false
    void tick().then(() => {
      if (cancelled) return
      if (window.matchMedia('(min-width: 640px)').matches) {
        searchInputEl?.focus({ preventScroll: true })
      } else {
        dialogEl?.focus({ preventScroll: true })
      }
    })
    return () => {
      cancelled = true
    }
  })

  const orderedChapters = $derived(oldestFirst ? [...chapters].reverse() : chapters)

  const searchTerm = $derived(searchQuery.trim())

  const filteredChapters = $derived.by(() => {
    if (!searchTerm) return orderedChapters
    const query = searchTerm.toLowerCase()
    const isNumeric = /^\d+$/.test(searchTerm)
    return orderedChapters.filter((chapter) => {
      if (isNumeric) {
        return chapter.chapter_number.toString() === searchTerm
      }

      return (
        chapter.chapter_name.toLowerCase().includes(query) ||
        chapter.chapter_number.toString().includes(searchTerm)
      )
    })
  })

  const pageCount = $derived(Math.max(1, Math.ceil(filteredChapters.length / PAGE_SIZE)))
  const pageChapters = $derived(
    filteredChapters.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  )
  const totalForFooter = $derived(
    searchTerm ? filteredChapters.length : chapterCount || chapters.length
  )
  const rangeStart = $derived(
    filteredChapters.length === 0
      ? 0
      : Math.min(filteredChapters.length, (currentPage - 1) * PAGE_SIZE + 1)
  )
  const rangeEnd = $derived(Math.min(filteredChapters.length, currentPage * PAGE_SIZE))

  $effect(() => {
    if (!open || !loaded) return
    const query = searchTerm
    const orderOldestFirst = oldestFirst
    const current = currentChapterNumber
    const list = chapters

    if (query) {
      currentPage = 1
      return
    }

    const ordered = orderOldestFirst ? [...list].reverse() : list
    const index = ordered.findIndex((chapter) => chapter.chapter_number === current)
    currentPage = index >= 0 ? Math.floor(index / PAGE_SIZE) + 1 : 1
  })

  function scrollCurrentRowIntoView() {
    const container = listContainerEl
    if (!container) return
    const row = container.querySelector<HTMLElement>(
      `[data-chapter-number="${currentChapterNumber}"]`
    )
    if (!row) {
      container.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    const containerRect = container.getBoundingClientRect()
    const rowRect = row.getBoundingClientRect()
    const rowCenter = rowRect.top - containerRect.top + container.scrollTop + rowRect.height / 2
    const targetTop = Math.max(0, rowCenter - container.clientHeight / 2)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    container.scrollTo({ top: targetTop, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  $effect(() => {
    const dependencies = [
      open,
      loaded,
      currentPage,
      currentChapterNumber,
      oldestFirst,
      searchQuery,
      chapters
    ]
    void dependencies
    if (!open || !loaded) return
    let cancelled = false
    void tick().then(() => {
      if (!cancelled) scrollCurrentRowIntoView()
    })
    return () => {
      cancelled = true
    }
  })

  function goToPage(page: number) {
    currentPage = Math.min(pageCount, Math.max(1, page))
  }

  function handleDialogClose() {
    if (open) toggleDialogFn()
  }
</script>

<dialog
  bind:this={dialogEl}
  closedby="any"
  class="modal-dialog"
  aria-labelledby="chapter-list-title"
  tabindex="-1"
  onclose={handleDialogClose}
  onclick={(event) => {
    const target = event.target
    if (
      target === event.currentTarget ||
      (target instanceof HTMLElement && target.classList.contains('modal-shell'))
    ) {
      toggleDialogFn()
    }
  }}
>
  <div class="modal-shell">
    <div
      class="modal-panel-chapters flex w-full max-w-[600px] flex-col overflow-hidden rounded-[2px] border border-line-strong bg-sheet"
    >
      <div class="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4">
        <h2
          id="chapter-list-title"
          class="font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.02em]"
        >
          Table of contents
        </h2>
        <button
          type="button"
          onclick={toggleDialogFn}
          class="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line-strong bg-sheet text-ink transition-colors hover:bg-hover"
          aria-label="Close chapter list"
          title="Close chapter list"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div class="shrink-0 border-b border-line px-5 py-3">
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
              bind:this={searchInputEl}
              id="chapter-search"
              type="search"
              bind:value={searchQuery}
              placeholder="Search by chapter number or title"
              class="field h-10 min-h-0 py-2 pr-12 pl-9 text-sm"
              autocomplete="off"
            />
            {#if searchQuery}
              <button
                type="button"
                onclick={() => (searchQuery = '')}
                class="hit-area absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-[2px] text-ink-muted transition-colors hover:bg-hover hover:text-ink"
                style="--hit-x: 0.5rem"
                aria-label="Clear chapter search"
              >
                <X size={15} aria-hidden="true" />
              </button>
            {/if}
          </div>
          <button
            type="button"
            class="hit-area grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line-strong bg-sheet text-ink transition-colors hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50"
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

      <div bind:this={listContainerEl} class="min-h-0 flex-1 overflow-y-auto">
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
            {#each pageChapters as chapter (chapter.id)}
              {@const isCurrent = chapter.chapter_number === currentChapterNumber}
              {@const isRead = readChapterNumbers.includes(chapter.chapter_number)}
              <li data-chapter-number={chapter.chapter_number}>
                <div
                  class={cn(
                    'relative flex items-center gap-2 rounded-[2px] px-3 py-2 transition-colors',
                    isCurrent ? 'bg-manila' : 'hover:bg-field'
                  )}
                >
                  <a
                    href={`/${novelId}/${chapter.chapter_number}`}
                    class="stretched-link flex min-w-0 flex-1 items-center gap-3 py-1"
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
                  {#if signedIn || isCurrent}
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
                  {/if}
                </div>
              </li>
            {/each}
          </ul>
        {/if}
      </div>

      {#if error || undo}
        <div class="shrink-0 space-y-2 border-t border-line px-5 py-3">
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

      {#if loaded && (chapters.length > 0 || chapterCount > 0)}
        <div
          class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3"
        >
          <p class="font-mono text-xs tracking-[0.04em] text-ink-muted tabular-nums">
            {#if filteredChapters.length === 0}
              Showing 0 of {chapters.length}
            {:else}
              Showing {rangeStart}–{rangeEnd} of {totalForFooter}
            {/if}
            {totalForFooter === 1 ? 'chapter' : 'chapters'}
          </p>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line-strong bg-sheet text-ink transition-colors hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Previous page"
              title="Previous page"
              disabled={currentPage <= 1}
              onclick={() => goToPage(currentPage - 1)}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span class="font-mono text-xs tracking-[0.04em] text-ink-muted tabular-nums">
              Page {currentPage} of {pageCount}
            </span>
            <button
              type="button"
              class="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line-strong bg-sheet text-ink transition-colors hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Next page"
              title="Next page"
              disabled={currentPage >= pageCount}
              onclick={() => goToPage(currentPage + 1)}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      {/if}
    </div>
  </div>
</dialog>
