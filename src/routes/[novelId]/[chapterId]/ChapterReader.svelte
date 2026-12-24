<script lang="ts">
  import { goto, preloadData, replaceState } from '$app/navigation'
  import { base } from '$app/paths'
  import ProgressUndoStrip from '$lib/components/ProgressUndoStrip.svelte'
  import { plainContentToParagraphs, scrollPage } from '$lib/utils'
  import { prefetchChapterList } from '$lib/utils/chapterList'
  import { setLocalStorageItem } from '$lib/utils/localStorage'
  import { type ChapterContent, cacheChapterContent, chapterContentUrl } from '$lib/utils/offline'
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
  import { SvelteMap } from 'svelte/reactivity'

  import type { PageData } from './$types'
  import ChapterListDialog from './ChapterListDialog.svelte'
  import PageSettingsDialog from './PageSettingsDialog.svelte'
  import { pageSettings } from './pageSettings.svelte'

  interface Props {
    chapter: NonNullable<Awaited<PageData['chapter']>>
    novel: NonNullable<Awaited<PageData['novel']>>
    progress: Awaited<PageData['progress']>
    readChapterNumbers: Awaited<PageData['readChapterNumbers']>
    session: PageData['session']
  }

  let { chapter, novel, progress, readChapterNumbers, session }: Props = $props()
  const { chapter_content, chapter_name, chapter_number, novel_id } = $derived(chapter)
  const novelName = $derived(novel.novel_name ?? 'Novel')
  const signedIn = $derived(Boolean(session))
  const chapterCount = $derived(Number(novel.chapter_count))
  let urlChapterNumber = $state(untrack(() => chapter_number))
  let urlChapterName = $state(untrack(() => chapter_name))
  const prevChapter = $derived(urlChapterNumber - 1)
  const nextChapter = $derived(urlChapterNumber + 1)
  const hasPrevChapter = $derived(prevChapter > 0)
  const hasNextChapter = $derived(nextChapter <= chapterCount)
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
  $effect(() => {
    const root = document.documentElement
    root.style.setProperty('--reader-font-size', `${pageSettings.fontSize}px`)
    root.style.setProperty('--reader-line-height', String(pageSettings.lineHeight))
  })

  let readNumbers = $state([...untrack(() => readChapterNumbers)])
  let readerAlert = $state<string | null>(null)
  let deskError = $state<string | null>(null)
  let pendingReads = $state(false)
  let bulkPending = $state(false)
  let undo = $state<BulkUndo | null>(null)
  let undoPending = $state(false)
  let currentPending = $state(false)
  let currentAnnouncement = $state('')
  let currentChapter = $state(
    untrack(() => (signedIn ? Number(progress?.last_chapter_number ?? 0) : 0))
  )
  let lastSavedCurrentChapter = untrack(() => currentChapter)
  let pendingCurrentSaves = 0
  let currentSaveChain: Promise<void> = Promise.resolve()
  const urlChapterIsRead = $derived(readNumbers.includes(urlChapterNumber))
  const urlChapterIsCurrent = $derived(currentChapter === urlChapterNumber)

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

  type ProgressSurface = 'reader' | 'desk'

  const readQueue = createChapterReadQueue<ProgressSurface>({
    save: (chapterNumber, isRead) => saveChapterRead(novel_id, chapterNumber, isRead),
    onPendingChange: (pending) => {
      pendingReads = pending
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
    const serverReadNumbers = readChapterNumbers
    untrack(() => {
      if (!pendingReads && !bulkPending && !undoPending) {
        readNumbers = [...serverReadNumbers]
      }
    })
  })

  function queueCurrentChapterSave(novelId: number, targetChapter: number) {
    if (!signedIn) return
    currentChapter = targetChapter
    pendingCurrentSaves += 1
    currentPending = true
    currentSaveChain = currentSaveChain.then(async () => {
      try {
        await saveCurrentChapter(novelId, targetChapter)
        lastSavedCurrentChapter = targetChapter
        readerAlert = null
        deskError = null
      } catch (error) {
        console.error('Failed to save reading progress:', error)
        if (currentChapter === targetChapter) {
          currentChapter = lastSavedCurrentChapter
          readerAlert = SAVE_ERROR
        }
      } finally {
        pendingCurrentSaves -= 1
        if (pendingCurrentSaves === 0) currentPending = false
      }
    })
  }

  function saveOpeningChapter(novelId: number, chapterNumberToSave: number) {
    setLocalStorageItem('lastReadNovelId', novelId)
    if (!signedIn) return
    queueCurrentChapterSave(novelId, chapterNumberToSave)
  }

  $effect(() => {
    const currentNovelId = novel_id
    const currentChapterNumber = chapter_number
    untrack(() => {
      if (currentChapterNumber < chapterCount) {
        preloadData(`/${currentNovelId}/${currentChapterNumber + 1}`)
      }
      saveOpeningChapter(currentNovelId, currentChapterNumber)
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
  let autoMarkedChapters: number[] = []
  let endObserver: IntersectionObserver | undefined
  let visibilityObserver: IntersectionObserver | undefined
  let sentinelEl = $state<HTMLElement | undefined>()
  let streamId = 0
  const chapterPrefetchCache = new SvelteMap<string, Promise<ChapterContent>>()

  function chapterCacheKey(novelId: number, chapterNumberToCache: number): string {
    return `${novelId}:${chapterNumberToCache}`
  }

  function canPrefetchNextChapter(): boolean {
    if (typeof navigator === 'undefined') return false
    if (navigator.onLine === false) return false
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData) return false
    return true
  }

  function scheduleIdle(task: () => void): () => void {
    if (typeof window === 'undefined') return () => {}
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(task, { timeout: 1500 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(task, 400)
    return () => window.clearTimeout(id)
  }

  function fetchChapterContent(
    novelId: number,
    chapterNumberToFetch: number
  ): Promise<ChapterContent> {
    const key = chapterCacheKey(novelId, chapterNumberToFetch)
    const existing = chapterPrefetchCache.get(key)
    if (existing) return existing
    const request = fetch(chapterContentUrl(novelId, chapterNumberToFetch))
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to fetch chapter ${chapterNumberToFetch}`)
        }
        const payload = (await response.json()) as Partial<ChapterContent> | null
        if (
          !payload ||
          typeof payload.chapter_number !== 'number' ||
          typeof payload.chapter_name !== 'string' ||
          typeof payload.chapter_content !== 'string'
        ) {
          throw new Error(`Invalid chapter data for chapter ${chapterNumberToFetch}`)
        }
        return {
          chapter_number: payload.chapter_number,
          chapter_name: payload.chapter_name,
          chapter_content: payload.chapter_content
        }
      })
      .catch((error) => {
        chapterPrefetchCache.delete(key)
        throw error
      })
    chapterPrefetchCache.set(key, request)
    return request
  }

  function prefetchChapterContent(novelId: number, chapterNumberToPrefetch: number) {
    if (!canPrefetchNextChapter()) return
    if (chapterNumberToPrefetch < 1 || chapterNumberToPrefetch > chapterCount) return
    const key = chapterCacheKey(novelId, chapterNumberToPrefetch)
    if (chapterPrefetchCache.has(key)) return
    void fetchChapterContent(novelId, chapterNumberToPrefetch)
      .then((content) => cacheChapterContent(novelId, content))
      .catch(() => {})
  }

  // Initialize loaded chapters with current chapter
  $effect(() => {
    const number = chapter_number
    const name = chapter_name
    const content = chapter_content
    const chapterNovelId = novel_id
    streamId += 1
    loadedChapters = [
      {
        number,
        name,
        content,
        novelId: chapterNovelId
      }
    ]
    currentMaxChapter = number
    isLoadingNext = false
    loadNextError = null
    urlChapterNumber = number
    urlChapterName = name
    autoMarkedChapters = []
    undo = null
    deskError = null
    readerAlert = null
    chapterPrefetchCache.clear()
    void cacheChapterContent(chapterNovelId, {
      chapter_number: number,
      chapter_name: name,
      chapter_content: content
    })
    return () => {
      visibilityObserver?.disconnect()
      visibilityObserver = undefined
    }
  })

  $effect(() => {
    if (!pageSettings.infiniteReading) return
    const currentNovelId = novel_id
    const nextChapterNumber = currentMaxChapter + 1
    const totalChapters = chapterCount
    if (nextChapterNumber < 1 || nextChapterNumber > totalChapters) return
    return scheduleIdle(() => prefetchChapterContent(currentNovelId, nextChapterNumber))
  })

  $effect(() => {
    if (pageSettings.infiniteReading) return
    const currentNovelId = novel_id
    const nextChapterNumber = urlChapterNumber + 1
    const totalChapters = chapterCount
    if (nextChapterNumber < 1 || nextChapterNumber > totalChapters) return
    return scheduleIdle(() => prefetchChapterContent(currentNovelId, nextChapterNumber))
  })

  $effect(() => {
    const currentNovelId = novel_id
    return scheduleIdle(() => {
      if (canPrefetchNextChapter()) prefetchChapterList(currentNovelId)
    })
  })

  function prefetchList() {
    prefetchChapterList(novel_id)
  }

  let wasInfiniteReading = untrack(() => pageSettings.infiniteReading)
  $effect(() => {
    const infinite = pageSettings.infiniteReading
    const previous = wasInfiniteReading
    wasInfiniteReading = infinite
    if (previous && !infinite && urlChapterNumber !== chapter_number) {
      void goto(`/${novel_id}/${urlChapterNumber}`, { replaceState: true }).catch((error) => {
        console.error('Failed to navigate to active chapter:', error)
      })
    }
  })

  $effect(() => {
    const node = sentinelEl
    const maxChapter = currentMaxChapter
    const totalChapters = chapterCount
    const infinite = pageSettings.infiniteReading
    if (!infinite || !node || maxChapter >= totalChapters) return
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && pageSettings.infiniteReading) void loadNextFromButton()
        }
      },
      { rootMargin: '900px 0px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  })

  $effect(() => {
    return () => {
      endObserver?.disconnect()
      endObserver = undefined
    }
  })

  function getVisibilityObserver(): IntersectionObserver | undefined {
    if (typeof IntersectionObserver === 'undefined') return undefined
    if (!visibilityObserver) {
      visibilityObserver = new IntersectionObserver(
        (entries) => {
          const intersecting = entries.filter((entry) => entry.isIntersecting)
          if (intersecting.length === 0) return
          const entry = intersecting.reduce((best, current) =>
            current.boundingClientRect.top < best.boundingClientRect.top ? current : best
          )
          const value = (entry.target as HTMLElement).dataset.chapterMarker
          const number = value ? Number(value) : NaN
          if (Number.isInteger(number)) handleVisibleChapter(number)
        },
        { rootMargin: '-112px 0px -65% 0px', threshold: 0 }
      )
    }
    return visibilityObserver
  }

  function handleVisibleChapter(nextNumber: number) {
    if (!pageSettings.infiniteReading) return
    if (nextNumber === urlChapterNumber) return
    const chapter = loadedChapters.find((item) => item.number === nextNumber)
    if (!chapter) return
    urlChapterNumber = chapter.number
    urlChapterName = chapter.name
    replaceState(`/${chapter.novelId}/${chapter.number}`, { chapterNumber: chapter.number })
    queueCurrentChapterSave(chapter.novelId, chapter.number)
  }

  function chapterVisibilitySensor(node: HTMLElement, chapterNumberToObserve: number) {
    if (!pageSettings.infiniteReading) return
    const observer = getVisibilityObserver()
    if (!observer) return
    node.dataset.chapterMarker = String(chapterNumberToObserve)
    observer.observe(node)
    return {
      update(nextChapterNumber: number) {
        node.dataset.chapterMarker = String(nextChapterNumber)
      },
      destroy() {
        observer.unobserve(node)
      }
    }
  }

  async function loadNextChapter(nextChapterNumber: number): Promise<boolean> {
    const requestStream = streamId
    const requestNovelId = novel_id
    const chapterData = await fetchChapterContent(requestNovelId, nextChapterNumber)
    const key = chapterCacheKey(requestNovelId, nextChapterNumber)
    if (requestStream === streamId) chapterPrefetchCache.delete(key)
    if (requestStream !== streamId) return false

    loadedChapters = [
      ...loadedChapters,
      {
        number: nextChapterNumber,
        name: chapterData.chapter_name,
        content: chapterData.chapter_content,
        novelId: requestNovelId
      }
    ]
    currentMaxChapter = nextChapterNumber
    void cacheChapterContent(requestNovelId, {
      chapter_number: nextChapterNumber,
      chapter_name: chapterData.chapter_name,
      chapter_content: chapterData.chapter_content
    })
    return true
  }

  async function loadNextFromButton(): Promise<boolean> {
    if (isLoadingNext || currentMaxChapter >= chapterCount) return false
    const nextChapterNumber = currentMaxChapter + 1
    const requestStream = streamId
    isLoadingNext = true
    loadNextError = null

    try {
      return await loadNextChapter(nextChapterNumber)
    } catch (error) {
      if (requestStream === streamId) {
        console.error('Failed to load next chapter:', error)
        loadNextError = `Could not load chapter ${nextChapterNumber}. Try again.`
      }
      return false
    } finally {
      if (requestStream === streamId) isLoadingNext = false
    }
  }

  function scrollToChapterMarker(chapterNumberToScroll: number): boolean {
    const marker = document.querySelector<HTMLElement>(
      `[data-chapter-marker="${chapterNumberToScroll}"]`
    )
    if (!marker) return false
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const top = marker.getBoundingClientRect().top + window.scrollY - 120
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' })
    return true
  }

  async function handleChapterNavigationClick(event: MouseEvent, targetChapter: number) {
    if (!pageSettings.infiniteReading) return
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    if (loadedChapters.some((chapter) => chapter.number === targetChapter)) {
      event.preventDefault()
      scrollToChapterMarker(targetChapter)
      return
    }
    if (targetChapter === currentMaxChapter + 1 && targetChapter <= chapterCount) {
      event.preventDefault()
      const requestStream = streamId
      const loaded = await loadNextFromButton()
      if (!loaded || requestStream !== streamId) return
      await tick()
      scrollToChapterMarker(targetChapter)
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

  function setUrlChapterCurrent() {
    if (!signedIn) return
    const target = urlChapterNumber
    if (currentChapter === target) return
    queueCurrentChapterSave(novel_id, target)
    currentAnnouncement = ''
    void tick().then(() => {
      currentAnnouncement = `Chapter ${pad2(target)} is set as current.`
    })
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
</script>

<svelte:head>
  <title>{`Chapter ${urlChapterNumber}: ${urlChapterName} · Blackbook`}</title>
  <meta
    name="description"
    content={`Chapter ${urlChapterNumber}: ${urlChapterName} · ${novelName}`}
  />
  <link
    rel="preload"
    href="{base}/fonts/source-serif-4-latin.woff2"
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
  <link
    rel="preload"
    href="{base}/fonts/source-serif-4-latin-ext.woff2"
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
  <link
    rel="preload"
    href="{base}/fonts/archivo-latin.woff2"
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
</svelte:head>

<PageSettingsDialog open={openSettingsDialog} toggleDialogFn={toggleSettingsDialog} {previewText} />
<ChapterListDialog
  open={openChapterListDialog}
  toggleDialogFn={toggleChapterListDialog}
  novelId={novel_id}
  {chapterCount}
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
            onclick={(event) => handleChapterNavigationClick(event, prevChapter)}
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
            onclick={(event) => handleChapterNavigationClick(event, nextChapter)}
          >
            <ChevronRight size={17} aria-hidden="true" />
          </a>
        {/if}
        <button
          type="button"
          onclick={() => scrollPage('bottom')}
          class="toolbar-btn hidden border-transparent px-1.5 sm:inline-flex"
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
          onpointerenter={prefetchList}
          onfocus={prefetchList}
          onpointerdown={prefetchList}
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
            aria-label={urlChapterIsRead
              ? `Mark chapter ${urlChapterNumber} unread`
              : `Mark chapter ${urlChapterNumber} read`}
            title={urlChapterIsRead
              ? `Mark chapter ${urlChapterNumber} unread`
              : `Mark chapter ${urlChapterNumber} read`}
          >
            <Check size={15} aria-hidden="true" />
            <span class="hidden sm:inline">{urlChapterIsRead ? 'Read' : 'Mark read'}</span>
          </button>
          <button
            type="button"
            onclick={setUrlChapterCurrent}
            class="toolbar-btn hidden gap-1.5 px-1.5 sm:inline-flex sm:px-2"
            aria-label={urlChapterIsCurrent
              ? `Chapter ${urlChapterNumber} is current`
              : `Set chapter ${urlChapterNumber} as current`}
            title={urlChapterIsCurrent
              ? `Chapter ${urlChapterNumber} is current`
              : `Set chapter ${urlChapterNumber} as current`}
            aria-busy={currentPending}
            disabled={currentPending}
          >
            <Bookmark size={15} aria-hidden="true" />
            <span class="hidden sm:inline">{urlChapterIsCurrent ? 'Current' : 'Set current'}</span>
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
            <div
              class="h-px w-full"
              data-chapter-marker={loadedChapter.number}
              aria-hidden="true"
              use:chapterVisibilitySensor={loadedChapter.number}
            ></div>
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
              style="font-size: var(--reader-font-size, 18px); line-height: var(--reader-line-height, 1.65);"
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

          {#if currentMaxChapter < chapterCount}
            <div bind:this={sentinelEl} class="h-px w-full" aria-hidden="true"></div>
            {#if isLoadingNext}
              <div
                class="mx-auto mt-8 max-w-[68ch] border-t pt-6 text-center"
                style="border-color: var(--reader-rule);"
                role="status"
                aria-live="polite"
              >
                <p class="reader-note">Loading chapter {currentMaxChapter + 1}…</p>
              </div>
            {:else}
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
                <button type="button" class="reader-btn" onclick={() => void loadNextFromButton()}>
                  Load chapter {currentMaxChapter + 1}
                </button>
                <p class="mt-3 font-reading text-sm" style="color: var(--reader-muted);">
                  Infinite reading is on. Scroll down or load the next chapter now.
                </p>
              </div>
            {/if}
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
            style="font-size: var(--reader-font-size, 18px); line-height: var(--reader-line-height, 1.65);"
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
