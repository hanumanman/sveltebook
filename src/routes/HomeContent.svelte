<script lang="ts">
  import BookCover from '$lib/components/BookCover.svelte'
  import LinkButton from '$lib/components/LinkButton.svelte'
  import { cn } from '$lib/utils'
  import { getLocalStorageItem } from '$lib/utils/localStorage'
  import { ArrowRight, BookOpen, LogIn, Search, X } from 'lucide-svelte'
  import { flip } from 'svelte/animate'

  import type { PageData } from './$types'
  import { searchHomepage } from './search'

  interface Props {
    content: Awaited<PageData['content']>
    session: PageData['session']
  }

  let { content, session }: Props = $props()
  const novels = $derived(content.novels)
  const latestChapters = $derived(content.latestChapters ?? [])

  let searchTerm = $state('')
  let lastReadNovelId = $state<number | null>(null)

  $effect(() => {
    const stored = getLocalStorageItem<number | null>('lastReadNovelId', null, Number)
    lastReadNovelId = stored !== null && !Number.isNaN(stored) ? stored : null
  })

  const trimmedSearch = $derived(searchTerm.trim())
  const results = $derived(searchHomepage({ searchTerm: trimmedSearch, novels }))
  const featured = $derived(!trimmedSearch ? (results[0] ?? null) : null)
  const shelf = $derived(featured ? results.slice(1) : results)
  const resume = $derived(
    content.progress.find((entry) => entry.novel_id === lastReadNovelId) ??
      content.progress[0] ??
      null
  )

  const resumeChapters = $derived(resume ? Number(resume.chapter_count) : 0)
  const resumeChapter = $derived(resume ? Number(resume.last_chapter_number) : 0)
  const resumeRead = $derived(resume ? Number(resume.read_count ?? 0) : 0)
  const resumeLeft = $derived(Math.max(0, resumeChapters - resumeRead))
  const resumeNumber = $derived(
    resume ? novels.findIndex((novel) => novel.id === resume.novel_id) + 1 || 1 : 1
  )

  const totalChapters = $derived(
    novels.reduce((total, novel) => total + Number(novel.chapter_count ?? 0), 0)
  )
  const shelfChapters = $derived(
    shelf.reduce((total, novel) => total + Number(novel.chapter_count ?? 0), 0)
  )
  const featuredNumber = $derived(
    featured ? novels.findIndex((novel) => novel.id === featured.id) + 1 || 1 : 1
  )

  function pad2(value: number | string): string {
    return String(value).padStart(2, '0')
  }

  function novelNumber(id: number): number {
    const index = novels.findIndex((novel) => novel.id === id)
    return index >= 0 ? index + 1 : 1
  }

  function handleSearchSubmit(event: SubmitEvent) {
    event.preventDefault()
    const heading = document.getElementById('shelf-heading')
    if (!heading) return
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
    heading.focus()
  }
</script>

<div class="wrap pt-5 pb-12 lg:pt-6 lg:pb-16">
  <h1 class="sr-only">Blackbook catalog</h1>

  <div
    class="meta-mono flex items-center justify-between gap-4 border-b border-line pb-2.5 text-ink-muted"
  >
    <span>Catalog</span>
    <span>
      {novels.length}
      {novels.length === 1 ? 'serial' : 'serials'} / {totalChapters}
      {totalChapters === 1 ? 'chapter' : 'chapters'}
    </span>
  </div>

  <div class="pt-4 lg:pt-5">
    <form class="max-w-155" role="search" onsubmit={handleSearchSubmit}>
      <div class="relative">
        <Search
          size={16}
          strokeWidth={1.8}
          class="pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2 text-stamp"
          aria-hidden="true"
        />
        <input
          id="catalog-search"
          bind:value={searchTerm}
          type="search"
          aria-label="Search novels by title or author"
          placeholder="Title or author"
          autocomplete="off"
          class="field field-search h-12 pr-12 pl-10"
        />
        {#if searchTerm}
          <button
            type="button"
            onclick={() => (searchTerm = '')}
            class="hit-area absolute top-1/2 right-1.5 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-xs text-ink-muted transition-colors hover:bg-hover hover:text-ink"
            style="--hit-x: 0.375rem"
            aria-label="Clear search"
            title="Clear search"
          >
            <X size={15} aria-hidden="true" />
          </button>
        {/if}
      </div>
    </form>
  </div>

  <hr class="my-5 h-px border-0 bg-line lg:my-6" />

  {#if results.length === 0}
    <section
      aria-labelledby="shelf-heading"
      class="rounded-xs border border-line bg-sheet px-5 py-12 text-center sm:px-10"
    >
      <div
        class="mx-auto grid h-12 w-12 place-items-center rounded-xs border border-line-strong bg-manila text-action"
      >
        {#if trimmedSearch}
          <Search size={22} strokeWidth={1.8} aria-hidden="true" />
        {:else}
          <BookOpen size={22} strokeWidth={1.8} aria-hidden="true" />
        {/if}
      </div>
      <h2
        id="shelf-heading"
        tabindex="-1"
        class="mt-4 font-display text-[1.75rem] leading-tight font-semibold tracking-tight"
      >
        {trimmedSearch ? 'No novels match that search' : 'The shelf is empty'}
      </h2>
      <p class="mx-auto mt-2 max-w-md font-reading text-[0.9875rem] leading-relaxed text-ink-soft">
        {#if trimmedSearch}
          Nothing matched “{trimmedSearch}”. Try an author name or a shorter title.
        {:else}
          No novels are on the shelf yet. Check back soon.
        {/if}
      </p>
      {#if trimmedSearch}
        <div class="mt-5 flex justify-center">
          <button type="button" class="btn btn-secondary" onclick={() => (searchTerm = '')}>
            Clear search
          </button>
        </div>
      {/if}
    </section>
  {:else}
    {#if !trimmedSearch}
      <div
        class="grid items-start gap-y-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-x-10 xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-x-16"
      >
        {#if resume}
          <aside
            class="order-1 overflow-hidden rounded-xs border border-line-strong bg-stock lg:order-none lg:col-start-2 lg:row-start-1"
            aria-label="Continue reading"
          >
            <div class="flex items-center justify-between gap-4 bg-band px-4 py-2.5 sm:px-5">
              <span
                class="font-mono text-[0.625rem] font-medium tracking-widest text-on-band uppercase"
              >
                Reader’s card
              </span>
              <span
                class="font-mono text-[0.625rem] font-medium tracking-[0.04em] text-on-band-muted uppercase"
              >
                No. {pad2(resumeNumber)} / {resumeChapters} chapters
              </span>
            </div>
            <div class="px-4 py-4 sm:px-5 sm:py-5">
              <h2
                lang="vi"
                class="font-display text-[1.5rem] leading-[1.06] font-semibold tracking-[-0.02em] text-ink"
              >
                {resume.novel_name}
              </h2>
              <p class="mt-1 font-reading text-sm text-ink-soft">
                Chapter {pad2(resumeChapter)} ·
                <span lang="vi">{resume.last_chapter_name ?? 'Untitled chapter'}</span>
              </p>

              <div
                class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[0.625rem] tracking-[0.04em] text-ink-muted"
              >
                <span>
                  <span class="font-medium text-due">Chapter {pad2(resumeChapter)}</span> of
                  {resumeChapters}
                </span>
                <span>{resumeLeft} chapters left</span>
              </div>

              <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <LinkButton href={`/${resume.novel_id}/${resume.last_chapter_number}`}>
                  Resume chapter {resumeChapter}
                  <ArrowRight size={14} aria-hidden="true" />
                </LinkButton>
                <a href={`/${resume.novel_id}`} class="link-quiet">Novel details</a>
              </div>
            </div>
          </aside>
        {:else}
          <aside
            class="order-1 overflow-hidden rounded-xs border border-line-strong bg-stock lg:order-none lg:col-start-2 lg:row-start-1"
            aria-label="Start a reading record"
          >
            <div class="flex items-center justify-between gap-4 bg-band px-4 py-2.5 sm:px-5">
              <span
                class="font-mono text-[0.625rem] font-medium tracking-widest text-on-band uppercase"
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
                class="font-display text-[1.5rem] leading-[1.06] font-semibold tracking-[-0.02em] text-ink"
              >
                Start a reading record.
              </h2>
              <p class="mt-2 font-reading text-sm leading-relaxed text-ink-soft">
                Sign in to keep your place. Every chapter you finish gets stamped on your card.
              </p>
              <div class="mt-4 flex flex-wrap items-center gap-2.5">
                {#if !session}
                  <a href="/login/google" data-sveltekit-preload-data="off" class="btn btn-primary">
                    <LogIn size={14} aria-hidden="true" />
                    Sign in to save progress
                  </a>
                  {#if featured}
                    <LinkButton
                      href={(featured.chapter_count ?? 0) > 0
                        ? `/${featured.id}/1`
                        : `/${featured.id}`}
                      variant="secondary"
                    >
                      Start the featured novel
                      <ArrowRight size={14} aria-hidden="true" />
                    </LinkButton>
                  {/if}
                {:else if featured}
                  <LinkButton href={`/${featured.id}`}>
                    Start a novel
                    <ArrowRight size={14} aria-hidden="true" />
                  </LinkButton>
                {/if}
              </div>
            </div>
          </aside>
        {/if}

        {#if featured}
          <article
            class="group relative order-2 grid grid-cols-1 gap-5 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-6 lg:order-none lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:grid-cols-[148px_minmax(0,1fr)] lg:gap-8"
          >
            <div class="block w-32 self-start sm:w-full sm:max-w-37">
              <BookCover
                title={featured.novel_name}
                author={featured.novel_author}
                imageLink={featured.novel_image_link}
                genres={featured.novel_genre}
                size="lg"
                index={featuredNumber}
                tone="manila"
                priority
                class="transition-transform duration-200 group-hover:-translate-y-0.5"
              />
            </div>

            <div class="min-w-0">
              <h2
                class="max-w-[20ch] font-display text-[2rem] leading-[1.02] font-semibold tracking-[-0.03em] sm:text-[2.45rem]"
              >
                <a
                  href={`/${featured.id}`}
                  lang="vi"
                  class="stretched-link transition-colors hover:text-stamp"
                >
                  {featured.novel_name}
                </a>
              </h2>
              <p lang="vi" class="mt-1.5 text-[13px] font-medium text-ink-soft">
                {featured.novel_author}
              </p>
              <p
                lang="vi"
                class="mt-2.5 max-w-[62ch] font-reading text-[0.975rem] leading-[1.55] text-ink-soft sm:text-[1rem]"
              >
                {featured.novel_description}
              </p>
              <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span class="meta-mono text-ink-muted">
                  Serial · {featured.chapter_count ?? 0} chapters
                </span>
                {#if featured.novel_genre.length > 0}
                  <span class="hidden h-3 w-px bg-line sm:block" aria-hidden="true"></span>
                  <div class="flex flex-wrap gap-1.5">
                    {#each featured.novel_genre as genre, index (index)}
                      <span class="chip" lang="vi">{genre}</span>
                    {/each}
                  </div>
                {/if}
              </div>
              <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <LinkButton href={`/${featured.id}`} variant="ink" class="relative z-10">
                  Open novel
                  <ArrowRight size={14} aria-hidden="true" />
                </LinkButton>
                {#if (featured.chapter_count ?? 0) > 0}
                  <a href={`/${featured.id}/1`} class="link-quiet relative z-10">
                    Read from chapter 1
                  </a>
                {/if}
              </div>
            </div>
          </article>
        {/if}

        {#if featured && latestChapters.length > 0}
          <div
            class="order-3 min-w-0 border-t border-line pt-4 lg:order-none lg:col-start-2 lg:row-start-2"
          >
            <p class="meta-mono text-ink-muted">Latest chapters</p>
            <ul class="mt-2">
              {#each latestChapters as chapter (chapter.id)}
                <li>
                  <a
                    href={`/${featured.id}/${chapter.chapter_number}`}
                    class="flex min-w-0 items-center gap-3 border-t border-line py-2.5 text-ink transition-colors hover:text-stamp"
                  >
                    <span class="w-9 shrink-0 font-mono text-[0.6875rem] font-medium text-stamp">
                      {pad2(chapter.chapter_number)}
                    </span>
                    <span lang="vi" class="min-w-0 flex-1 truncate font-reading text-[0.84375rem]">
                      {chapter.chapter_name}
                    </span>
                    <ArrowRight size={13} class="shrink-0 text-ink-muted" aria-hidden="true" />
                  </a>
                </li>
              {/each}
            </ul>
          </div>
        {/if}
      </div>
    {/if}

    {#if shelf.length > 0}
      <section aria-labelledby="shelf-heading" class={cn(featured && 'mt-7 sm:mt-8')}>
        <div
          class="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-line pb-2.5"
        >
          <h2
            id="shelf-heading"
            tabindex="-1"
            class="font-display text-[1.65rem] leading-none font-semibold tracking-tight sm:text-[1.75rem]"
          >
            {trimmedSearch ? 'Search results' : 'The shelf'}
          </h2>
          <p class="meta-mono text-ink-muted" aria-live="polite">
            {#if trimmedSearch}
              {results.length} {results.length === 1 ? 'novel' : 'novels'} for “{trimmedSearch}”
            {:else}
              {shelf.length} more {shelf.length === 1 ? 'serial' : 'serials'} / {shelfChapters}
              chapters
            {/if}
          </p>
        </div>

        <div
          class={cn(
            'mt-4 grid grid-cols-1 gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-3',
            trimmedSearch && 'lg:gap-y-6'
          )}
        >
          {#each shelf as result (result.id)}
            <article
              animate:flip={{ duration: 180 }}
              class="group relative flex min-w-0 items-start gap-3.5"
            >
              <div class="block w-21 shrink-0 sm:w-23">
                <BookCover
                  title={result.novel_name}
                  author={result.novel_author}
                  imageLink={result.novel_image_link}
                  genres={result.novel_genre}
                  size="sm"
                  index={novelNumber(result.id)}
                  class="transition-transform duration-200 group-hover:-translate-y-0.5"
                />
              </div>

              <div class="min-w-0 flex-1">
                <h3
                  class="font-display text-[1.15rem] leading-[1.08] font-semibold tracking-[-0.015em] text-ink"
                >
                  <a
                    href={`/${result.id}`}
                    lang="vi"
                    class="stretched-link transition-colors hover:text-stamp"
                  >
                    {#if trimmedSearch && result.highlightName}
                      {#each result.segments as segment, index (index)}
                        {#if segment.match}
                          <mark class="search-hit">{segment.text}</mark>
                        {:else}
                          {segment.text}
                        {/if}
                      {/each}
                    {:else}
                      {result.novel_name}
                    {/if}
                  </a>
                </h3>
                <p lang="vi" class="mt-1 text-xs font-medium text-ink-soft">
                  {#if trimmedSearch && !result.highlightName}
                    {#each result.segments as segment, index (index)}
                      {#if segment.match}
                        <mark class="search-hit">{segment.text}</mark>
                      {:else}
                        {segment.text}
                      {/if}
                    {/each}
                  {:else}
                    {result.novel_author}
                  {/if}
                </p>
                <p class="meta-mono mt-2.5 text-ink-muted">
                  {result.chapter_count ?? 0} chapters
                </p>
                {#if result.novel_genre.length > 0}
                  <p
                    lang="vi"
                    class="mt-1.5 font-mono text-[0.5625rem] tracking-[0.06em] text-ink-muted uppercase"
                  >
                    {result.novel_genre.slice(0, 2).join(' · ')}
                  </p>
                {/if}
              </div>
            </article>
          {/each}
        </div>
      </section>
    {/if}
  {/if}
</div>
