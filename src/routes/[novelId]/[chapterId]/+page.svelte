<script lang="ts">
  import { invalidateAll, preloadData } from '$app/navigation'
  import ProgressUndoStrip from '$lib/components/ProgressUndoStrip.svelte'
  import { plainContentToParagraphs, scrollPage } from '$lib/utils'
  import { setLocalStorageItem } from '$lib/utils/localStorage'
  import {
    type BulkUndo,
    SAVE_ERROR,
    createChapterReadQueue,
    restoreReadRange,
    saveChapterRead,
    saveCurrentChapter,
    saveRangeRead
  } from '$lib/utils/progress'
  import {
    ArrowLeft,
    Bookmark,
    Check,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    ChevronsDown,
    List,
    SlidersHorizontal
  } from 'lucide-svelte'
  import { tick, untrack } from 'svelte'

  import type { PageProps } from './$types'
  import ChapterListDialog from './ChapterListDialog.svelte'
  import PageSettingsDialog from './PageSettingsDialog.svelte'
  import { pageSettings } from './pageSettings.svelte'

  let { data }: PageProps = $props()
  const { chapter_content, chapter_name, chapter_number, novel_id } = $derived(data.chapter)
  const novelName = $derived(data.novel?.novel_name ?? 'Novel')
  const signedIn = $derived(Boolean(data.session))
  const prevChapter = $derived(chapter_number - 1)
  const nextChapter = $derived(chapter_number + 1)
  const paragraphs = $derived(plainContentToParagraphs(chapter_content))
  const previewText = $derived.by(() => {
    const sample =
      paragraphs.find((paragraph) => paragraph.trim().length > 80) ??
      paragraphs[paragraphs.length - 1] ??
      chapter_content
    return sample.trim().slice(0, 240)
  })
  $effect(() => {
    document.documentElement.dataset.readerTheme = pageSettings.theme
  })

  const hasNextChapter = $derived(chapter_number < data.chapter_count)
  const hasPrevChapter = $derived(prevChapter > 0)

  let readNumbers = $state([...data.readChapterNumbers])
  let readerAlert = $state<string | null>(null)
  let deskError = $state<string | null>(null)
  let pendingReads = $state(false)
  let bulkPending = $state(false)
  let undo = $state<BulkUndo | null>(null)
  let undoPending = $state(false)
  let currentPending = $state(false)
  let currentAnnouncement = $state('')
  let urlChapterNumber = $state(untrack(() => chapter_number))
  let urlChapterName = $state(untrack(() => chapter_name))
  const urlChapterIsRead = $derived(readNumbers.includes(urlChapterNumber))
  let refreshPromise: Promise<void> | null = null
  let refreshQueued = false

  function pad2(value: number | string): string {
    return String(value).padStart(2, '0')
  }

  function setLocalRead(chapterNumberToUpdate: number, isRead: boolean) {
    const next = readNumbers.filter((number) => number !== chapterNumberToUpdate)
    if (isRead) next.push(chapterNumberToUpdate)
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

  type ProgressSurface = 'reader' | 'desk'

  const readQueue = createChapterReadQueue<ProgressSurface>({
    save: (chapterNumber, isRead) => saveChapterRead(novel_id, chapterNumber, isRead),
    onPendingChange: (pending) => {
      pendingReads = pending
      if (!pending) void refreshProgress()
    },
    onRollback: setLocalRead,
    onSaved: () => {
      readerAlert = null
      deskError = null
    },
    onError: (surface) => {
      if (surface === 'reader') readerAlert = SAVE_ERROR
      else deskError = SAVE_ERROR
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

  async function saveOpeningChapter(novelId: number, chapterNumberToSave: number) {
    setLocalStorageItem('lastReadNovelId', novelId)
    if (!signedIn) return
    try {
      await saveCurrentChapter(novelId, chapterNumberToSave)
      readerAlert = null
    } catch (error) {
      console.error('Failed to save reading progress:', error)
      readerAlert = SAVE_ERROR
    }
  }

  $effect(() => {
    const currentNovelId = novel_id
    const currentChapterNumber = chapter_number
    untrack(() => {
      if (currentChapterNumber < data.chapter_count) {
        preloadData(`/${currentNovelId}/${currentChapterNumber + 1}`)
      }
      void saveOpeningChapter(currentNovelId, currentChapterNumber)
      scrollPage('top')
    })
  })

  let openSettingsDialog = $state(false)
  function toggleSettingsDialog() {
    openSettingsDialog = !openSettingsDialog
  }

  let openChapterListDialog = $state(false)
  let oldestFirst = $state(false)
  function toggleChapterListDialog() {
    openChapterListDialog = !openChapterListDialog
  }

  // Infinite reading state
  let loadedChapters = $state<
    Array<{ number: number; name: string; content: string; novelId: number }>
  >([])
  let isLoadingNext = $state(false)
  let loadNextError = $state<string | null>(null)
  let currentMaxChapter = $state(0)
  let chaptersMetadata: ChapterMetadata[] = []
  let autoMarkedChapters: number[] = []
  let endObserver: IntersectionObserver | undefined

  interface ChapterMetadata {
    chapter_number: number
    chapter_name: string
  }

  // Initialize loaded chapters with current chapter
  $effect(() => {
    const number = chapter_number
    const name = chapter_name
    const content = chapter_content
    const chapterNovelId = novel_id
    loadedChapters = [
      {
        number,
        name,
        content,
        novelId: chapterNovelId
      }
    ]
    currentMaxChapter = number
    loadNextError = null
    urlChapterNumber = number
    urlChapterName = name
    autoMarkedChapters = []
    undo = null
    deskError = null
    readerAlert = null
  })

  $effect(() => {
    return () => {
      endObserver?.disconnect()
      endObserver = undefined
    }
  })

  async function fetchChaptersMetadata() {
    if (chaptersMetadata.length > 0) return
    const response = await fetch(`/api/novel/${novel_id}/chapters`)
    if (!response.ok) throw new Error('Failed to load chapter metadata')
    chaptersMetadata = await response.json()
  }

  // Prefetch chapters metadata once
  $effect(() => {
    if (pageSettings.infiniteReading && chaptersMetadata.length === 0) {
      fetchChaptersMetadata().catch((error) =>
        console.error('Failed to prefetch chapters metadata:', error)
      )
    }
  })

  function findChapterMetadata(chapterNumber: number): ChapterMetadata | undefined {
    return chaptersMetadata.find((chapter) => chapter.chapter_number === chapterNumber)
  }

  function parseChapterContentFromHTML(html: string): string {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const articleElement = doc.querySelector('article.reader-body') ?? doc.querySelector('article')
    const paragraphs = articleElement?.querySelectorAll('p')
    return Array.from(paragraphs || [])
      .map((paragraph) => paragraph.textContent)
      .join('\n\n')
  }

  function updateChapterNavigation(nextNumber: number, nextName: string): void {
    const newUrl = `/${novel_id}/${nextNumber}`
    window.history.pushState({ chapterNumber: nextNumber }, '', newUrl)
    document.title = `Chapter ${nextNumber}: ${nextName} · Blackbook`
    urlChapterNumber = nextNumber
    urlChapterName = nextName
  }

  async function loadNextChapter(nextChapterNumber: number): Promise<void> {
    await fetchChaptersMetadata()
    const nextChapterData = findChapterMetadata(nextChapterNumber)
    if (!nextChapterData) {
      throw new Error(`Chapter ${nextChapterNumber} metadata is not available`)
    }

    const chapterResponse = await fetch(`/${novel_id}/${nextChapterNumber}`)
    if (!chapterResponse.ok) {
      throw new Error(`Failed to fetch chapter ${nextChapterNumber}`)
    }

    const html = await chapterResponse.text()
    const content = parseChapterContentFromHTML(html)
    if (!content) {
      throw new Error(`Chapter ${nextChapterNumber} has no readable content`)
    }

    loadedChapters = [
      ...loadedChapters,
      {
        number: nextChapterNumber,
        name: nextChapterData.chapter_name,
        content,
        novelId: novel_id
      }
    ]

    currentMaxChapter = nextChapterNumber
    updateChapterNavigation(nextChapterNumber, nextChapterData.chapter_name)
    void saveOpeningChapter(novel_id, nextChapterNumber)
  }

  async function loadNextFromButton() {
    if (isLoadingNext || currentMaxChapter >= data.chapter_count) return
    isLoadingNext = true
    loadNextError = null
    const nextChapterNumber = currentMaxChapter + 1

    try {
      await loadNextChapter(nextChapterNumber)
    } catch (error) {
      console.error('Failed to load next chapter:', error)
      loadNextError = `Could not load chapter ${nextChapterNumber}. Try again.`
    } finally {
      isLoadingNext = false
    }
  }

  function updateChapterRead(
    chapterNumberToUpdate: number,
    isRead: boolean,
    surface: ProgressSurface
  ) {
    if (!signedIn || bulkPending) return
    const current = readNumbers.includes(chapterNumberToUpdate)
    setLocalRead(chapterNumberToUpdate, isRead)
    readQueue.toggle(chapterNumberToUpdate, isRead, current, surface)
  }

  function toggleUrlChapterRead() {
    if (!signedIn) return
    const target = urlChapterNumber
    updateChapterRead(target, !readNumbers.includes(target), 'reader')
  }

  async function setUrlChapterCurrent() {
    if (!signedIn || currentPending) return
    const target = urlChapterNumber
    currentPending = true
    try {
      await saveCurrentChapter(novel_id, target)
      readerAlert = null
      deskError = null
      currentAnnouncement = ''
      await tick()
      currentAnnouncement = `Chapter ${pad2(target)} is set as current.`
      await refreshProgress()
    } catch (error) {
      console.error('Failed to set current chapter:', error)
      readerAlert = SAVE_ERROR
    } finally {
      currentPending = false
    }
  }

  function toggleDialogChapterRead(chapterNumberToUpdate: number, isRead: boolean) {
    updateChapterRead(chapterNumberToUpdate, isRead, 'desk')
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
      const previousReadNumbers = await saveRangeRead(novel_id, from, to, isRead)
      undo = { from, to, isRead, previousReadNumbers }
      readerAlert = null
      deskError = null
    } catch (error) {
      console.error('Failed to save chapter range:', error)
      if (previousLocal) restoreLocalRange(from, to, previousLocal)
      deskError = SAVE_ERROR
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
      await restoreReadRange(novel_id, snapshot.from, snapshot.to, snapshot.previousReadNumbers)
      undo = null
      readerAlert = null
      deskError = null
    } catch (error) {
      console.error('Failed to restore chapter range:', error)
      if (currentLocal) restoreLocalRange(snapshot.from, snapshot.to, currentLocal)
      deskError = SAVE_ERROR
    } finally {
      undoPending = false
      void refreshProgress()
    }
  }

  function handleChapterEnd(chapterNumberToMark: number) {
    if (!signedIn) return
    if (autoMarkedChapters.includes(chapterNumberToMark)) return
    autoMarkedChapters.push(chapterNumberToMark)
    if (readNumbers.includes(chapterNumberToMark)) return
    updateChapterRead(chapterNumberToMark, true, 'reader')
  }

  function chapterEndSensor(node: HTMLElement, chapterNumberToObserve: number) {
    if (typeof IntersectionObserver === 'undefined') return
    if (!endObserver) {
      endObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const value = (entry.target as HTMLElement).dataset.chapterEnd
          const number = value ? Number(value) : NaN
          if (Number.isInteger(number)) handleChapterEnd(number)
        }
      })
    }
    node.dataset.chapterEnd = String(chapterNumberToObserve)
    endObserver.observe(node)
    return {
      update(nextChapterNumber: number) {
        node.dataset.chapterEnd = String(nextChapterNumber)
      },
      destroy() {
        endObserver?.unobserve(node)
      }
    }
  }

  // Infinite scroll handler
  async function handleScroll() {
    if (!pageSettings.infiniteReading) return
    if (isLoadingNext) return
    if (currentMaxChapter >= data.chapter_count) return

    const scrollPosition = window.scrollY + window.innerHeight
    const documentHeight = document.documentElement.scrollHeight
    const threshold = 4000

    if (scrollPosition >= documentHeight - threshold) {
      await loadNextFromButton()
    }
  }

  // Add scroll listener when infinite reading is enabled
  $effect(() => {
    if (!pageSettings.infiniteReading) return

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  })
</script>

<svelte:head>
  <title>{`Chapter ${chapter_number}: ${chapter_name} · Blackbook`}</title>
  <meta name="description" content={`Chapter ${chapter_number}: ${chapter_name} · ${novelName}`} />
</svelte:head>

<PageSettingsDialog open={openSettingsDialog} toggleDialogFn={toggleSettingsDialog} {previewText} />
<ChapterListDialog
  open={openChapterListDialog}
  toggleDialogFn={toggleChapterListDialog}
  novelId={novel_id}
  currentChapterNumber={urlChapterNumber}
  {signedIn}
  readChapterNumbers={readNumbers}
  {undo}
  {undoPending}
  error={deskError}
  {bulkPending}
  {oldestFirst}
  onToggleOrder={() => (oldestFirst = !oldestFirst)}
  onToggleRead={toggleDialogChapterRead}
  onBulkRead={runBulkRead}
  onUndo={undoLastBulk}
/>

<div class="reader-page min-h-screen bg-field pb-12">
  <div class="sticky top-16 z-30 border-b border-line bg-band text-on-band">
    <div
      class="mx-auto flex h-12 max-w-5xl items-center justify-between gap-1 px-2 sm:gap-2 sm:px-4 lg:px-6"
    >
      <a
        href={`/${novel_id}`}
        class="toolbar-btn border-transparent px-1.5"
        aria-label="Back to novel"
        title="Back to novel"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span class="hidden sm:inline">Novel</span>
      </a>

      <div class="hidden min-w-0 flex-1 items-baseline justify-center gap-2 md:flex">
        <span
          class="shrink-0 font-mono text-[0.625rem] font-medium tracking-[0.1em] text-on-band uppercase"
        >
          Chapter {pad2(urlChapterNumber)}
        </span>
        <span lang="vi" class="truncate font-reading text-sm text-on-band-muted">
          {urlChapterName}
        </span>
      </div>

      <div class="flex items-center gap-1 sm:gap-1.5">
        {#if hasPrevChapter}
          <a
            href={`/${novel_id}/${prevChapter}`}
            class="toolbar-btn border-transparent px-1.5"
            aria-label="Previous chapter"
            title="Previous chapter"
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </a>
        {/if}
        {#if hasNextChapter}
          <a
            href={`/${novel_id}/${nextChapter}`}
            class="toolbar-btn border-transparent px-1.5"
            aria-label="Next chapter"
            title="Next chapter"
          >
            <ChevronRight size={17} aria-hidden="true" />
          </a>
        {/if}
        <button
          type="button"
          onclick={() => scrollPage('bottom')}
          class="toolbar-btn border-transparent px-1.5"
          aria-label="Scroll to chapter end"
          title="Scroll to chapter end"
        >
          <ChevronsDown size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onclick={toggleChapterListDialog}
          class="toolbar-btn gap-1.5 px-1.5 sm:px-2"
          aria-label="Open table of contents"
          title="Table of contents"
        >
          <List size={15} aria-hidden="true" />
          <span class="hidden sm:inline">Contents</span>
        </button>
        {#if signedIn}
          <button
            type="button"
            onclick={toggleUrlChapterRead}
            class="toolbar-btn gap-1.5 px-1.5 sm:px-2"
            aria-pressed={urlChapterIsRead}
            aria-label={`Mark chapter ${urlChapterNumber} read`}
            title={urlChapterIsRead ? 'Mark unread' : 'Mark read'}
          >
            <Check size={15} aria-hidden="true" />
            <span class="hidden sm:inline">{urlChapterIsRead ? 'Read' : 'Mark read'}</span>
          </button>
          <button
            type="button"
            onclick={setUrlChapterCurrent}
            class="toolbar-btn gap-1.5 px-1.5 sm:px-2"
            aria-label={`Set chapter ${urlChapterNumber} as current`}
            title="Set current"
            disabled={currentPending}
          >
            <Bookmark size={15} aria-hidden="true" />
            <span class="hidden sm:inline">Set current</span>
          </button>
        {/if}
        <button
          type="button"
          onclick={toggleSettingsDialog}
          class="toolbar-btn gap-1.5 px-1.5 sm:px-2"
          aria-label="Open reading settings"
          title="Reading settings"
        >
          <SlidersHorizontal size={15} aria-hidden="true" />
          <span class="hidden sm:inline">Display</span>
        </button>
      </div>
    </div>
    <span class="sr-only" role="status" aria-live="polite">{currentAnnouncement}</span>
  </div>

  {#if !openChapterListDialog && (undo || deskError)}
    <div class="mx-auto max-w-5xl px-3 pt-3 sm:px-6">
      {#if deskError}
        <p role="alert" class="font-ui text-[13px] text-due" class:mb-2={undo}>{deskError}</p>
      {/if}
      {#if undo}
        <ProgressUndoStrip
          from={undo.from}
          to={undo.to}
          isRead={undo.isRead}
          pending={undoPending}
          onUndo={undoLastBulk}
        />
      {/if}
    </div>
  {/if}

  <div class="mx-auto max-w-5xl px-3 pt-5 sm:px-6 sm:pt-8">
    <div
      class="reader-sheet mx-auto max-w-[860px] overflow-hidden rounded-[2px] border"
      style="border-color: var(--reader-rule);"
    >
      {#if readerAlert}
        <p
          role="alert"
          class="border-b px-5 py-2.5 font-ui text-[13px] sm:px-10"
          style="border-color: var(--reader-rule); color: var(--reader-accent);"
        >
          {readerAlert}
        </p>
      {/if}
      <header
        class="border-b px-5 pt-6 pb-5 sm:px-10 sm:pt-8 sm:pb-6"
        style="border-color: var(--reader-rule);"
      >
        <div class="mx-auto max-w-[68ch]">
          <p lang="vi" class="reader-note">{novelName}</p>
          <div class="mt-2.5 flex items-end gap-4">
            <span
              aria-hidden="true"
              class="font-display text-[3.5rem] leading-[0.78] font-semibold tracking-[-0.04em] sm:text-[4rem]"
            >
              {pad2(chapter_number)}
            </span>
            <div class="min-w-0 pb-0.5">
              <p class="reader-note">Chapter {pad2(chapter_number)}</p>
              <h1
                lang="vi"
                class="mt-1 font-display text-[1.625rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[1.875rem]"
              >
                {chapter_name}
              </h1>
            </div>
          </div>
        </div>
      </header>

      <div class="px-5 py-7 sm:px-10 sm:py-9">
        {#if pageSettings.infiniteReading && loadedChapters.length > 0}
          {#each loadedChapters as loadedChapter, index (loadedChapter.number)}
            {#if index > 0}
              <div
                class="mx-auto mb-5 max-w-[68ch] border-t pt-8"
                style="border-color: var(--reader-rule);"
              >
                <p class="reader-note">Chapter {pad2(loadedChapter.number)}</p>
                <h2
                  lang="vi"
                  class="mt-1.5 font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[1.75rem]"
                >
                  {loadedChapter.name}
                </h2>
              </div>
            {/if}

            <article
              lang="vi"
              class="reader-body dropcap"
              style="font-size: {pageSettings.fontSize}px; line-height: {pageSettings.lineHeight};"
              aria-label={`Chapter ${loadedChapter.number}: ${loadedChapter.name}`}
            >
              {#each plainContentToParagraphs(loadedChapter.content) as paragraph, paragraphIndex (paragraphIndex)}
                <p>{paragraph}</p>
              {/each}
            </article>
            {#if signedIn}
              <div
                class="h-px w-full"
                aria-hidden="true"
                use:chapterEndSensor={loadedChapter.number}
              ></div>
            {/if}
          {/each}

          {#if currentMaxChapter < data.chapter_count}
            <div
              class="mx-auto mt-8 max-w-[68ch] border-t pt-6 text-center"
              style="border-color: var(--reader-rule);"
            >
              {#if loadNextError}
                <p
                  role="alert"
                  class="mb-3 font-reading text-sm"
                  style="color: var(--reader-accent);"
                >
                  {loadNextError}
                </p>
              {/if}
              <button
                type="button"
                class="reader-btn"
                onclick={loadNextFromButton}
                disabled={isLoadingNext}
              >
                {#if isLoadingNext}
                  Loading chapter {currentMaxChapter + 1}…
                {:else}
                  Load chapter {currentMaxChapter + 1}
                {/if}
              </button>
              <p class="mt-3 font-reading text-sm" style="color: var(--reader-muted);">
                Infinite reading is on. Scroll down or load the next chapter now.
              </p>
            </div>
          {:else}
            <div
              class="mx-auto mt-8 max-w-[68ch] border-t pt-8 text-center"
              style="border-color: var(--reader-rule);"
            >
              <p class="reader-note">End of the serial</p>
              <h2 class="mt-2 font-display text-[1.75rem] font-semibold tracking-[-0.02em]">
                You have caught up.
              </h2>
              <p class="mt-2 font-reading text-base" style="color: var(--reader-muted);">
                New chapters will appear here when they are added.
              </p>
              <div class="mt-5 flex flex-wrap justify-center gap-2">
                <a href={`/${novel_id}`} class="reader-btn reader-btn-primary">Back to novel</a>
                <button type="button" class="reader-btn" onclick={() => scrollPage('top')}>
                  Back to top
                </button>
              </div>
            </div>
          {/if}
        {:else}
          <article
            lang="vi"
            class="reader-body dropcap"
            style="font-size: {pageSettings.fontSize}px; line-height: {pageSettings.lineHeight};"
            aria-label={`Chapter ${chapter_number}: ${chapter_name}`}
          >
            {#if paragraphs.length > 0}
              {#each paragraphs as paragraph, index (index)}
                <p>{paragraph}</p>
              {/each}
            {:else}
              <p class="reader-note">This chapter has no text yet.</p>
            {/if}
          </article>
          {#if signedIn}
            <div class="h-px w-full" aria-hidden="true" use:chapterEndSensor={chapter_number}></div>
          {/if}

          {#if !hasNextChapter}
            <div
              class="mx-auto mt-8 max-w-[68ch] border-t pt-8 text-center"
              style="border-color: var(--reader-rule);"
            >
              <p class="reader-note">End of the serial</p>
              <h2 class="mt-2 font-display text-[1.75rem] font-semibold tracking-[-0.02em]">
                You have caught up.
              </h2>
              <p class="mt-2 font-reading text-base" style="color: var(--reader-muted);">
                New chapters will appear here when they are added.
              </p>
              <div class="mt-5 flex flex-wrap justify-center gap-2">
                <a href={`/${novel_id}`} class="reader-btn reader-btn-primary">Back to novel</a>
                <button type="button" class="reader-btn" onclick={() => scrollPage('top')}>
                  Back to top
                </button>
              </div>
            </div>
          {/if}
        {/if}
      </div>

      {#if !pageSettings.infiniteReading}
        <div class="border-t px-5 py-6 sm:px-10 sm:py-7" style="border-color: var(--reader-rule);">
          <div class="mx-auto flex max-w-[68ch] flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
              {#if hasPrevChapter}
                <a href={`/${novel_id}/${prevChapter}`} class="reader-btn">
                  <ChevronLeft size={15} aria-hidden="true" />
                  Previous
                </a>
              {/if}
              <button type="button" class="reader-btn" onclick={() => scrollPage('top')}>
                <ChevronUp size={15} aria-hidden="true" />
                Top
              </button>
            </div>

            {#if hasNextChapter}
              <a href={`/${novel_id}/${nextChapter}`} class="reader-btn reader-btn-primary">
                Next chapter
                <ChevronRight size={15} aria-hidden="true" />
              </a>
            {/if}
          </div>
        </div>
      {/if}
    </div>
  </div>
</div>
