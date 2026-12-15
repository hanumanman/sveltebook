<script lang="ts">
  import { preloadData } from '$app/navigation'
  import StampProgress from '$lib/components/StampProgress.svelte'
  import { plainContentToParagraphs, scrollPage } from '$lib/utils'
  import {
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    ChevronsDown,
    List,
    SlidersHorizontal
  } from 'lucide-svelte'

  import type { PageProps } from './$types'
  import ChapterListDialog from './ChapterListDialog.svelte'
  import PageSettingsDialog from './PageSettingsDialog.svelte'
  import { pageSettings, themes } from './pageSettings.svelte'

  let { data }: PageProps = $props()
  const { chapter_content, chapter_name, chapter_number, novel_id } = $derived(data.chapter)
  const novelName = $derived(data.novel?.novel_name ?? 'Novel')
  const last_chapter_number = $derived(data.progress?.last_chapter_number)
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
  const theme = $derived(themes[pageSettings.theme] ?? themes.default)

  const hasNextChapter = $derived(chapter_number < data.chapter_count)
  const hasPrevChapter = $derived(prevChapter > 0)

  function pad2(value: number | string): string {
    return String(value).padStart(2, '0')
  }

  function saveProgress(
    progressChapterNumber = chapter_number,
    progressChapterName = chapter_name
  ) {
    const formData = new FormData()
    formData.set('lastChapterNumber', String(last_chapter_number ?? 0))
    formData.set('chapterName', progressChapterName)
    formData.set('chapterNumber', String(progressChapterNumber))

    fetch(`/${novel_id}/${chapter_number}?/progress`, { method: 'POST', body: formData }).catch(
      (error) => console.error('Failed to save reading progress:', error)
    )
  }

  $effect(() => {
    if (hasNextChapter) {
      preloadData(`/${novel_id}/${nextChapter}`)
    }
    saveProgress()
    scrollPage('top')
  })

  let openSettingsDialog = $state(false)
  function toggleSettingsDialog() {
    openSettingsDialog = !openSettingsDialog
  }

  let openChapterListDialog = $state(false)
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

  interface ChapterMetadata {
    chapter_number: number
    chapter_name: string
  }

  // Initialize loaded chapters with current chapter
  $effect(() => {
    loadedChapters = [
      {
        number: chapter_number,
        name: chapter_name,
        content: chapter_content,
        novelId: novel_id
      }
    ]
    currentMaxChapter = chapter_number
    loadNextError = null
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

  function updateChapterNavigation(chapterNumber: number, chapterName: string): void {
    const newUrl = `/${novel_id}/${chapterNumber}`
    window.history.pushState({ chapterNumber }, '', newUrl)
    document.title = `Chapter ${chapterNumber}: ${chapterName} · Blackbook`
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
    saveProgress(nextChapterNumber, nextChapterData.chapter_name)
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
  currentChapterNumber={chapter_number}
/>

<div
  class="reader-page min-h-screen bg-field pb-12"
  style="--reader-bg: {theme.background}; --reader-fg: {theme.color}; --reader-muted: {theme.muted}; --reader-rule: {theme.rule}; --reader-accent: {theme.accent};"
>
  <div class="sticky top-16 z-30 border-b border-line bg-band text-on-band">
    <div class="mx-auto flex h-12 max-w-5xl items-center justify-between gap-2 px-3 sm:px-6">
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
          Chapter {pad2(chapter_number)}
        </span>
        <span lang="vi" class="truncate font-reading text-sm text-on-band-muted">
          {chapter_name}
        </span>
      </div>

      <div class="flex items-center gap-1 sm:gap-1.5">
        {#if hasPrevChapter}
          <a
            href={`/${novel_id}/${prevChapter}`}
            class="toolbar-btn border-transparent px-2"
            aria-label="Previous chapter"
            title="Previous chapter"
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </a>
        {/if}
        {#if hasNextChapter}
          <a
            href={`/${novel_id}/${nextChapter}`}
            class="toolbar-btn border-transparent px-2"
            aria-label="Next chapter"
            title="Next chapter"
          >
            <ChevronRight size={17} aria-hidden="true" />
          </a>
        {/if}
        <button
          type="button"
          onclick={() => scrollPage('bottom')}
          class="toolbar-btn border-transparent px-2"
          aria-label="Scroll to chapter end"
          title="Scroll to chapter end"
        >
          <ChevronsDown size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onclick={toggleChapterListDialog}
          class="toolbar-btn gap-1.5"
          aria-label="Open table of contents"
          title="Table of contents"
        >
          <List size={15} aria-hidden="true" />
          <span class="hidden sm:inline">Contents</span>
        </button>
        <button
          type="button"
          onclick={toggleSettingsDialog}
          class="toolbar-btn gap-1.5"
          aria-label="Open reading settings"
          title="Reading settings"
        >
          <SlidersHorizontal size={15} aria-hidden="true" />
          <span class="hidden sm:inline">Display</span>
        </button>
      </div>
    </div>
  </div>

  <div class="mx-auto max-w-5xl px-3 pt-5 sm:px-6 sm:pt-8">
    <div
      class="reader-sheet mx-auto max-w-[860px] overflow-hidden rounded-[2px] border"
      style="border-color: var(--reader-rule);"
    >
      <header
        class="border-b px-5 pt-6 pb-5 sm:px-10 sm:pt-8 sm:pb-6"
        style="border-color: var(--reader-rule);"
      >
        <div
          class="mx-auto flex max-w-[68ch] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <div class="min-w-0">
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

          <div class="w-full shrink-0 sm:w-56">
            <StampProgress
              value={chapter_number}
              max={Number(data.chapter_count)}
              compact={true}
              tone="reader"
              label={`Chapter ${chapter_number} of ${data.chapter_count}`}
            />
            <p class="reader-note mt-1.5 text-right tabular-nums">
              {pad2(chapter_number)} / {pad2(data.chapter_count)}
            </p>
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
