<script lang="ts">
  import { page } from '$app/state'
  import LinkButton from '$lib/components/LinkButton.svelte'
  import { ArrowLeft, BookX } from 'lucide-svelte'
</script>

<svelte:head>
  <title>{page.status} · Blackbook</title>
</svelte:head>

<section class="border-b-2 border-ink bg-vermilion-500 text-paper-50">
  <div class="mx-auto flex h-12 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
    <a
      href="/"
      class="inline-flex items-center gap-1.5 font-label text-xs font-semibold tracking-[0.1em] uppercase transition-colors hover:text-paper-100"
    >
      <ArrowLeft size={16} aria-hidden="true" />
      Catalog
    </a>
  </div>
</section>

<div class="mx-auto flex max-w-7xl items-center justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
  <div class="w-full max-w-2xl border-2 border-ink bg-paper-50 p-6 shadow-paper sm:p-10">
    <div class="flex flex-col gap-6 sm:flex-row sm:items-start">
      <div
        class="grid h-16 w-16 shrink-0 place-items-center border-2 border-ink bg-vermilion-500 text-paper-50"
      >
        <BookX size={30} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <div class="min-w-0">
        <p class="font-display text-6xl leading-none font-extrabold tracking-[-0.04em] sm:text-7xl">
          {page.status}
        </p>
        <h1
          class="mt-3 font-display text-2xl leading-tight font-bold tracking-[-0.02em] sm:text-3xl"
        >
          {page.error?.message || 'An unexpected error occurred'}
        </h1>
        <p class="mt-2 max-w-md font-reading text-base leading-relaxed text-ink-soft">
          That page could not be opened. Go back to the catalog to find another installment.
        </p>
        <div class="mt-6">
          <LinkButton href="/" size="lg">
            <ArrowLeft size={17} aria-hidden="true" />
            Return to catalog
          </LinkButton>
        </div>
      </div>
    </div>
  </div>
</div>
