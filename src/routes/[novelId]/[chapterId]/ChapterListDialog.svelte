<script lang="ts">
  import { browser } from '$app/environment'
  import { cn } from '$lib/utils'
  import { ChevronRight, RefreshCw, Search, X } from 'lucide-svelte'

  interface Props {
    open: boolean
    toggleDialogFn: () => void
    novelId: number
    currentChapterNumber: number
  }

  let { open, toggleDialogFn, novelId, currentChapterNumber }: Props = $props()

  let dialogEl: HTMLDialogElement | undefined = $state()
  let searchQuery = $state('')
  let chapters: { id: number; chapter_name: string; chapter_number: number }[] = $state([])
  let loading = $state(false)
  let loaded = $state(false)
  let error = $state<string | null>(null)

  async function fetchChapters() {
    loading = true
    error = null
    try {
      const res = await fetch(`/api/novel/${novelId}/chapters`)
      if (!res.ok) throw new Error('Failed to load chapters')
      chapters = await res.json()
      loaded = true
    } catch (_error) {
      error = 'Could not load the chapter list. Check your connection and try again.'
    } finally {
      loading = false
    }
  }

  function retryFetch() {
    error = null
    void fetchChapters()
  }

  $effect(() => {
    if (open && !loaded && !loading && !error) {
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

  const filteredChapters = $derived(
    chapters.filter((chapter) => {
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
    class="flex h-[min(42rem,calc(100dvh-2rem))] flex-col border-2 border-ink bg-paper-50 shadow-float"
  >
    <div class="flex items-center justify-between gap-4 border-b-2 border-ink px-5 py-4">
      <div class="min-w-0">
        <h2 id="chapter-list-title" class="font-display text-2xl font-extrabold tracking-[-0.03em]">
          Table of contents
        </h2>
      </div>
      <button
        type="button"
        onclick={toggleDialogFn}
        class="grid h-9 w-9 shrink-0 cursor-pointer place-items-center border-2 border-ink bg-paper-50 text-ink transition-colors hover:bg-paper-200"
        aria-label="Close chapter list"
        title="Close chapter list"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>

    <div class="border-b border-ink/20 px-5 py-3">
      <label for="chapter-search" class="sr-only">Search chapters</label>
      <div class="relative">
        <Search
          size={17}
          class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
          aria-hidden="true"
        />
        <input
          id="chapter-search"
          type="search"
          bind:value={searchQuery}
          placeholder="Search by chapter number or title"
          class="field min-h-10 py-2 pr-9 pl-9 text-sm"
          autocomplete="off"
        />
        {#if searchQuery}
          <button
            type="button"
            onclick={() => (searchQuery = '')}
            class="absolute top-1/2 right-2.5 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center text-ink transition-colors hover:text-vermilion-600"
            aria-label="Clear chapter search"
          >
            <X size={16} aria-hidden="true" />
          </button>
        {/if}
      </div>
    </div>

    <div class="flex-1 overflow-y-auto">
      {#if loading}
        <div class="space-y-1 px-5 py-3" role="status" aria-label="Loading chapters">
          {#each { length: 6 } as _, index (index)}
            <div class="flex items-center gap-3 border-b border-ink/10 py-3">
              <div class="skeleton h-5 w-8"></div>
              <div class="skeleton h-5 flex-1"></div>
            </div>
          {/each}
        </div>
      {:else if error}
        <div class="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
          <p class="font-reading text-base text-ink-soft">{error}</p>
          <button type="button" class="btn btn-secondary btn-sm mt-4" onclick={retryFetch}>
            <RefreshCw size={14} aria-hidden="true" />
            Try again
          </button>
        </div>
      {:else if filteredChapters.length === 0}
        <div class="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
          <p class="font-display text-xl font-extrabold tracking-[-0.02em]">
            {chapters.length === 0 ? 'No chapters yet' : 'No chapters match that search'}
          </p>
          <p class="mt-1.5 max-w-sm font-reading text-sm text-ink-soft">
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
        <ul class="divide-y divide-ink/15 px-2 py-1">
          {#each filteredChapters as chapter (chapter.id)}
            {@const isCurrent = chapter.chapter_number === currentChapterNumber}
            <li>
              <a
                href={`/${novelId}/${chapter.chapter_number}`}
                class={cn(
                  'flex items-center gap-3 px-3 py-3 transition-colors',
                  isCurrent ? 'bg-paper-200' : 'hover:bg-paper-100'
                )}
                aria-current={isCurrent ? 'page' : undefined}
                onclick={toggleDialogFn}
              >
                <span
                  class={cn(
                    'w-10 shrink-0 text-right font-display text-base leading-none font-extrabold tabular-nums',
                    isCurrent ? 'text-vermilion-600' : 'text-ink-muted'
                  )}
                >
                  {chapter.chapter_number}
                </span>
                <span class="min-w-0 flex-1 truncate font-reading text-sm text-ink sm:text-base">
                  {chapter.chapter_name}
                </span>
                {#if isCurrent}
                  <span class="label-caps shrink-0 text-[10px] text-vermilion-600">Current</span>
                {/if}
                <ChevronRight size={16} class="shrink-0 text-ink-muted" aria-hidden="true" />
              </a>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    {#if loaded && chapters.length > 0}
      <div class="border-t border-ink/20 px-5 py-3">
        <p class="font-label text-xs font-semibold tracking-[0.04em] text-ink-muted tabular-nums">
          Showing {filteredChapters.length} of {chapters.length}
          {chapters.length === 1 ? 'chapter' : 'chapters'}
        </p>
      </div>
    {/if}
  </div>
</dialog>
