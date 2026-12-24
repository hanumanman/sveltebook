<script lang="ts">
  import LoadError from '$lib/components/LoadError.svelte'
  import NovelSkeleton from '$lib/components/skeletons/NovelSkeleton.svelte'
  import { ArrowLeft } from 'lucide-svelte'

  import type { PageProps } from './$types'
  import NovelContent from './NovelContent.svelte'

  let { data }: PageProps = $props()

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
