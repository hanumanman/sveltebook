<script lang="ts">
  import { base } from '$app/paths'
  import { page } from '$app/state'
  import LoadError from '$lib/components/LoadError.svelte'
  import ChapterSkeleton from '$lib/components/skeletons/ChapterSkeleton.svelte'
  import {
    SITE_NAME,
    buildCanonicalUrl,
    buildChapterJsonLd,
    resolveAbsoluteUrl,
    serializeJsonLd
  } from '$lib/utils/seo'
  import { ArrowLeft } from 'lucide-svelte'

  import type { PageProps } from './$types'
  import ChapterReader from './ChapterReader.svelte'

  let { data }: PageProps = $props()

  const meta = $derived.by(() => {
    const chapter = data.chapter
    const novel = data.novel
    if (!chapter || !novel) return null
    const siteOrigin = page.url.origin
    const chapterNumber = chapter.chapter_number
    const chapterName = chapter.chapter_name
    const novelName = novel.novel_name ?? 'Novel'
    const title = `Chapter ${chapterNumber}: ${chapterName} · Blackbook`
    const description = `Chapter ${chapterNumber}: ${chapterName} · ${novelName}`
    const canonicalUrl = buildCanonicalUrl(siteOrigin, `/${novel.id}/${chapterNumber}`)
    const novelUrl = buildCanonicalUrl(siteOrigin, `/${novel.id}`)
    const coverImageUrl = resolveAbsoluteUrl(siteOrigin, novel.novel_image_link)
    return {
      title,
      description,
      canonicalUrl,
      coverImageUrl,
      coverImageAlt: `Cover of ${novelName}`,
      jsonLd: serializeJsonLd(
        buildChapterJsonLd({
          name: chapterName,
          description,
          chapterNumber,
          url: canonicalUrl,
          novel: {
            name: novelName,
            author: novel.novel_author,
            url: novelUrl,
            imageUrl: coverImageUrl
          },
          author: novel.novel_author,
          imageUrl: coverImageUrl,
          inLanguage: 'vi'
        })
      )
    }
  })

  const loaded = $derived(
    Promise.all([data.chapter, data.novel, data.progress, data.readChapterNumbers]).then(
      ([chapter, novel, progress, readChapterNumbers]) => ({
        chapter,
        novel,
        progress,
        readChapterNumbers
      })
    )
  )
</script>

<svelte:head>
  {#if meta}
    <title>{meta.title}</title>
    <meta name="description" content={meta.description} />
    <link rel="canonical" href={meta.canonicalUrl} />
    <meta property="og:type" content="article" />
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

{#await loaded}
  <ChapterSkeleton />
{:then content}
  {#if content.chapter && content.novel}
    <ChapterReader
      chapter={content.chapter}
      novel={content.novel}
      progress={content.progress}
      readChapterNumbers={content.readChapterNumbers}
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
          Chapter not found
        </h1>
        <p class="mt-2 font-reading text-[0.9875rem] leading-relaxed text-ink-soft">
          This chapter may have been removed or the link is incorrect.
        </p>
      </div>
    </div>
  {/if}
{:catch}
  <LoadError message="Could not load this chapter." />
{/await}
