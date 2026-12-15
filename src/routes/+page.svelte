<script lang="ts">
  import BookCover from '$lib/components/BookCover.svelte'
  import LinkButton from '$lib/components/LinkButton.svelte'
  import SewingProgress from '$lib/components/SewingProgress.svelte'
  import { readingPercent } from '$lib/utils'
  import { ArrowRight, BookOpen, Search, X } from 'lucide-svelte'
  import { flip } from 'svelte/animate'

  import type { PageProps } from './$types'
  import { searchHomepage } from './search'

  let { data }: PageProps = $props()
  const { novels } = $derived(data)

  let searchTerm = $state('')

  const trimmedSearch = $derived(searchTerm.trim())
  const results = $derived(searchHomepage({ searchTerm, novels }))
  const featured = $derived(!trimmedSearch ? (results[0] ?? null) : null)
  const shelf = $derived(featured ? results.slice(1) : results)
  const resume = $derived(data.progress[0] ?? null)

  const resumeGenres = $derived(resume ? resume.novel_genre.split(',') : [])
  const resumePercent = $derived(
    resume ? readingPercent(resume.last_chapter_number, resume.chapter_count) : 0
  )
</script>

<svelte:head>
  <title>Blackbook · Find your next installment</title>
  <meta
    name="description"
    content="Browse serialized novels, resume your saved chapter, and read comfortably on any screen."
  />
</svelte:head>

<section class="border-b-2 border-ink bg-vermilion-500 text-paper-50">
  <div class="mx-auto max-w-7xl px-4 pt-8 pb-7 sm:px-6 sm:pt-10 sm:pb-8 lg:px-8">
    <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
      <h1
        class="max-w-[12ch] font-display text-[2.65rem] leading-[0.93] font-extrabold tracking-[-0.04em] sm:text-6xl lg:text-[4.4rem]"
      >
        Find your next installment.
      </h1>

      <div class="w-full lg:max-w-[26rem] lg:pb-1">
        <label for="catalog-search" class="label-caps block text-paper-50">
          Search the shelf
        </label>
        <div class="relative mt-2">
          <Search
            size={19}
            strokeWidth={2.2}
            class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="catalog-search"
            bind:value={searchTerm}
            type="search"
            placeholder="Title or author"
            autocomplete="off"
            class="field h-12 pr-11 pl-11 text-base"
          />
          {#if searchTerm}
            <button
              type="button"
              onclick={() => (searchTerm = '')}
              class="absolute top-1/2 right-2.5 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center text-ink transition-colors hover:text-vermilion-600"
              aria-label="Clear search"
              title="Clear search"
            >
              <X size={18} aria-hidden="true" />
            </button>
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

<div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
  {#if resume && !trimmedSearch}
    <section aria-labelledby="resume-heading" class="mb-10">
      <div
        class="flex flex-col gap-5 border-2 border-ink bg-paper-50 p-4 shadow-paper sm:flex-row sm:items-center sm:p-5"
      >
        <div class="w-16 shrink-0">
          <BookCover
            title={resume.novel_name}
            author={resume.novel_author}
            imageLink={resume.novel_image_link}
            genres={resumeGenres}
            size="sm"
          />
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 id="resume-heading" class="font-display text-2xl font-extrabold tracking-[-0.03em]">
              Continue reading
            </h2>
            <span class="font-label text-xs font-semibold text-ink-muted tabular-nums">
              {resumePercent}% read
            </span>
          </div>
          <p class="mt-1 truncate font-display text-base font-bold">
            {resume.novel_name}
          </p>
          <p class="mt-0.5 truncate font-reading text-sm text-ink-soft">
            Chapter {resume.last_chapter_number}: {resume.last_chapter_name ?? 'Untitled chapter'}
          </p>
          <div class="mt-3 max-w-md">
            <SewingProgress
              value={resume.last_chapter_number}
              max={resume.chapter_count}
              label="Progress in {resume.novel_name}"
            />
          </div>
        </div>

        <div class="flex shrink-0 flex-col gap-2 sm:w-40">
          <LinkButton href={`/${resume.novel_id}/${resume.last_chapter_number}`} size="md">
            Resume chapter
            <ArrowRight size={16} aria-hidden="true" />
          </LinkButton>
          <LinkButton href={`/${resume.novel_id}`} variant="secondary" size="sm">
            Novel details
          </LinkButton>
        </div>
      </div>
    </section>
  {/if}

  <section aria-labelledby="shelf-heading">
    <div
      class="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-2 border-ink pb-4"
    >
      <h2
        id="shelf-heading"
        class="font-display text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl"
      >
        {trimmedSearch ? 'Search results' : 'The shelf'}
      </h2>
      <p
        class="font-label text-xs font-semibold tracking-[0.04em] text-ink-muted"
        aria-live="polite"
      >
        {#if trimmedSearch}
          {results.length} {results.length === 1 ? 'novel' : 'novels'} for “{trimmedSearch}”
        {:else}
          {results.length} {results.length === 1 ? 'novel' : 'novels'} ready to read
        {/if}
      </p>
    </div>

    {#if results.length === 0}
      <div class="border-2 border-ink bg-paper-50 px-6 py-12 text-center shadow-paper sm:px-10">
        <div class="mx-auto grid h-14 w-14 place-items-center border-2 border-ink bg-pine-100">
          <BookOpen size={26} strokeWidth={2} aria-hidden="true" />
        </div>
        <h2 class="mt-5 font-display text-3xl font-extrabold tracking-[-0.03em]">
          {trimmedSearch ? 'No novels match that search' : 'The shelf is empty'}
        </h2>
        <p class="mx-auto mt-2 max-w-md font-reading text-base leading-relaxed text-ink-soft">
          {#if trimmedSearch}
            Nothing matched “{trimmedSearch}”. Try an author name or a shorter title.
          {:else}
            Upload a novel to add the first installment to the catalog.
          {/if}
        </p>
        <div class="mt-6 flex justify-center">
          {#if trimmedSearch}
            <button type="button" class="btn btn-secondary" onclick={() => (searchTerm = '')}>
              Clear search
            </button>
          {:else}
            <LinkButton href="/upload">Upload a novel</LinkButton>
          {/if}
        </div>
      </div>
    {:else}
      {#if featured}
        <article
          class="mb-10 grid grid-cols-[112px_minmax(0,1fr)] gap-4 border-b-2 border-ink pb-8 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-8 sm:pb-10 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-10"
        >
          <a
            href={`/${featured.id}`}
            class="block w-full self-start transition-transform duration-200 hover:-translate-y-0.5 sm:max-w-[270px]"
          >
            <BookCover
              title={featured.novel_name}
              author={featured.novel_author}
              imageLink={featured.novel_image_link}
              genres={featured.novel_genre}
              size="hero"
              class="shadow-paper"
            />
          </a>

          <div class="flex min-w-0 flex-col justify-center">
            <div class="flex flex-wrap gap-1.5">
              {#each featured.novel_genre as genre, index (index)}
                <span
                  class="inline-flex items-center border border-ink px-1.5 py-0.5 font-label text-[9px] font-semibold tracking-[0.08em] text-ink uppercase sm:px-2 sm:py-1 sm:text-[10px]"
                >
                  {genre}
                </span>
              {/each}
            </div>

            <h3
              class="mt-3 max-w-[20ch] font-display text-2xl leading-[0.98] font-extrabold tracking-[-0.04em] sm:mt-4 sm:text-4xl sm:leading-[0.95] lg:text-5xl"
            >
              <a href={`/${featured.id}`} class="transition-colors hover:text-vermilion-600">
                {featured.novel_name}
              </a>
            </h3>
            <p class="mt-2 font-reading text-base text-ink-soft sm:mt-3 sm:text-lg">
              {featured.novel_author}
            </p>
            <p
              class="mt-4 hidden max-w-[62ch] font-reading text-base leading-relaxed text-ink-soft sm:block"
            >
              {featured.novel_description}
            </p>
            <div class="mt-4 sm:mt-6">
              <LinkButton href={`/${featured.id}`} size="lg">
                Open novel
                <ArrowRight size={17} aria-hidden="true" />
              </LinkButton>
            </div>
          </div>
        </article>
      {/if}

      {#if shelf.length > 0}
        <div class="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
          {#each shelf as result, index (result.id)}
            <article
              animate:flip={{ duration: 180 }}
              class="flex min-w-0 flex-col border-b border-ink/20 pb-8"
            >
              <a href={`/${result.id}`} class="group block">
                <div
                  class="overflow-hidden border-2 border-ink shadow-paper transition-transform duration-200 group-hover:-translate-y-0.5"
                >
                  <BookCover
                    title={result.novel_name}
                    author={result.novel_author}
                    imageLink={result.novel_image_link}
                    genres={result.novel_genre}
                    size={index === 0 && !trimmedSearch ? 'lg' : 'md'}
                  />
                </div>
              </a>

              <div class="mt-4 flex flex-wrap gap-1.5">
                {#each result.novel_genre.slice(0, 3) as genre, genreIndex (genreIndex)}
                  <span
                    class="inline-flex items-center border border-ink/50 px-2 py-0.5 font-label text-[10px] font-semibold tracking-[0.08em] text-ink-soft uppercase"
                  >
                    {genre}
                  </span>
                {/each}
              </div>

              <h3
                class="mt-3 font-display text-lg leading-[1.04] font-extrabold tracking-[-0.03em] sm:text-2xl sm:leading-[1.02]"
              >
                <a href={`/${result.id}`} class="transition-colors hover:text-vermilion-600">
                  {#if trimmedSearch && result.highlightName}
                    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                    {@html result.processedString}
                  {:else}
                    {result.novel_name}
                  {/if}
                </a>
              </h3>

              <p class="mt-1.5 font-reading text-sm text-ink-soft">
                {#if trimmedSearch && !result.highlightName}
                  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                  {@html result.processedString}
                {:else}
                  {result.novel_author}
                {/if}
              </p>

              <p
                class="mt-3 line-clamp-2 font-reading text-xs leading-relaxed text-ink-soft sm:line-clamp-3 sm:text-sm"
              >
                {result.novel_description}
              </p>

              <div class="mt-5 pt-1">
                <LinkButton href={`/${result.id}`} variant="secondary" size="sm">
                  Read novel
                  <ArrowRight size={14} aria-hidden="true" />
                </LinkButton>
              </div>
            </article>
          {/each}
        </div>
      {/if}
    {/if}
  </section>
</div>
