<script lang="ts">
  import { page } from '$app/state'
  import LinkButton from '$lib/components/LinkButton.svelte'
  import { ArrowLeft, BookX } from 'lucide-svelte'
</script>

<svelte:head>
  <title>{page.status} · Blackbook</title>
</svelte:head>

<div class="wrap pt-5 pb-12 lg:pt-6 lg:pb-16">
  <div class="flex items-center justify-between gap-4 border-b border-line pb-2.5">
    <a
      href="/"
      class="meta-mono inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-stamp"
    >
      <ArrowLeft size={13} aria-hidden="true" />
      Catalog
    </a>
    <span class="meta-mono text-ink-muted">
      {page.status === 404 ? 'Page not found' : 'Something went wrong'}
    </span>
  </div>

  <div
    class="mx-auto mt-10 max-w-2xl rounded-[2px] border border-line-strong bg-sheet p-6 sm:mt-14 sm:p-10"
  >
    <div class="flex flex-col gap-6 sm:flex-row sm:items-start">
      <div
        class="grid h-14 w-14 shrink-0 place-items-center rounded-[2px] border border-line-strong bg-manila text-action"
      >
        <BookX size={26} strokeWidth={1.7} aria-hidden="true" />
      </div>
      <div class="min-w-0">
        <p
          class="font-display text-[3.5rem] leading-none font-semibold tracking-[-0.04em] sm:text-[4rem]"
        >
          {page.status}
        </p>
        <h1
          class="mt-3 font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[1.75rem]"
        >
          {page.error?.message || 'An unexpected error occurred'}
        </h1>
        <p class="mt-2 max-w-md font-reading text-[0.9875rem] leading-relaxed text-ink-soft">
          That page could not be opened. Go back to the catalog to find another installment.
        </p>
        <div class="mt-6">
          <LinkButton href="/">
            <ArrowLeft size={14} aria-hidden="true" />
            Return to catalog
          </LinkButton>
        </div>
      </div>
    </div>
  </div>
</div>
