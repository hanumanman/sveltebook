<script lang="ts">
  import { page } from '$app/state'
  import LoadError from '$lib/components/LoadError.svelte'
  import NovelSkeleton from '$lib/components/skeletons/NovelSkeleton.svelte'
  import {
    SITE_NAME,
    buildBookJsonLd,
    buildCanonicalUrl,
    resolveAbsoluteUrl,
    serializeJsonLd
  } from '$lib/utils/seo'
  import { ArrowLeft } from 'lucide-svelte'

  import type { PageProps } from './$types'
  import NovelContent from './NovelContent.svelte'

  let { data }: PageProps = $props()

  const meta = $derived.by(() => {
    const novel = data.novel
    if (!novel) return null
    const siteOrigin = page.url.origin
    const canonicalUrl = buildCanonicalUrl(siteOrigin, `/${novel.id}`)
    const genres = novel.novel_genre
      .split(',')
      .map((genre) => genre.trim())
      .filter(Boolean)
    const coverImageUrl = resolveAbsoluteUrl(siteOrigin, novel.novel_image_link)
    return {
      title: `${novel.novel_name} · Blackbook`,
      description: novel.novel_description,
      canonicalUrl,
      coverImageUrl,
      coverImageAlt: `Cover of ${novel.novel_name}`,
      genres,
      jsonLd: serializeJsonLd(
        buildBookJsonLd({
          name: novel.novel_name,
          author: novel.novel_author,
          description: novel.novel_description,
          genres,
          imageUrl: coverImageUrl,
          url: canonicalUrl,
          inLanguage: 'vi'
        })
      )
    }
  })

  const loaded = $derived(
    Promise.all([
      data.novel,
      data.progress,
      data.readChapterNumbers,
      data.chapters,
      data.oldestChapters
    ]).then(([novel, progress, readChapterNumbers, chapters, oldestChapters]) => ({
      novel,
      progress,
      readChapterNumbers,
      chapters,
      oldestChapters
    }))
  )
</script>

<svelte:head>
  {#if meta}
    <title>{meta.title}</title>
    <meta name="description" content={meta.description} />
    <link rel="canonical" href={meta.canonicalUrl} />
    <meta property="og:type" content="book" />
    <meta property="og:site_name" content={SITE_NAME} />
    <meta property="og:title" content={meta.title} />
    <meta property="og:description" content={meta.description} />
    <meta property="og:url" content={meta.canonicalUrl} />
    {#if meta.coverImageUrl}
      <meta property="og:image" content={meta.coverImageUrl} />
      <meta property="og:image:alt" content={meta.coverImageAlt} />
    {/if}
    <meta name="twitter:card" content={meta.coverImageUrl ? 'summary_large_image' : 'summary'} />
    <meta name="twitter:title" content={meta.title} />
    <meta name="twitter:description" content={meta.description} />
    {#if meta.coverImageUrl}
      <meta name="twitter:image" content={meta.coverImageUrl} />
      <meta name="twitter:image:alt" content={meta.coverImageAlt} />
    {/if}
    <svelte:element this={'script'} type="application/ld+json">{meta.jsonLd}</svelte:element>
  {/if}
</svelte:head>

{#await loaded}
  <NovelSkeleton />
{:then content}
  {#if content.novel}
    <NovelContent
      novel={content.novel}
      progress={content.progress}
      readChapterNumbers={content.readChapterNumbers}
      chapters={content.chapters}
      oldestChapters={content.oldestChapters}
      session={data.session}
    />
  {:else}
    <div class="wrap pt-5 pb-12 lg:pt-6 lg:pb-16">
      <div class="flex items-center justify-between gap-4 border-b border-line pb-2.5">
        <a
          href="/"
          class="meta-mono inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-stamp"
        >
          <ArrowLeft size={13} aria-hidden="true" />
          Catalog
        </a>
        <span class="meta-mono text-ink-muted">Page not found</span>
      </div>
      <div
        class="mx-auto mt-10 max-w-xl rounded-[2px] border border-line-strong bg-sheet p-6 text-center sm:mt-14 sm:p-10"
      >
        <h1 class="font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.02em]">
          Novel not found
        </h1>
        <p class="mt-2 font-reading text-[0.9875rem] leading-relaxed text-ink-soft">
          This novel may have been removed or the link is incorrect.
        </p>
      </div>
    </div>
  {/if}
{:catch}
  <LoadError message="Could not load this novel." />
{/await}
