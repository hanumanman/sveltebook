<script lang="ts">
  import LinkButton from '$lib/components/LinkButton.svelte'
  import { ArrowLeft, RefreshCw } from 'lucide-svelte'

  interface Props {
    message?: string
  }

  let { message = 'Could not load this page.' }: Props = $props()

  function reload() {
    if (typeof window !== 'undefined') window.location.reload()
  }
</script>

<div class="wrap pt-5 pb-12 lg:pt-6 lg:pb-16" role="alert">
  <div class="flex items-center justify-between gap-4 border-b border-line pb-2.5">
    <a
      href="/"
      class="meta-mono inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-stamp"
    >
      <ArrowLeft size={13} aria-hidden="true" />
      Catalog
    </a>
    <span class="meta-mono text-ink-muted">Load failed</span>
  </div>

  <div
    class="mx-auto mt-10 max-w-xl rounded-[2px] border border-line-strong bg-sheet p-6 text-center sm:mt-14 sm:p-10"
  >
    <h1 class="font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.02em]">
      {message}
    </h1>
    <p class="mt-2 font-reading text-[0.9875rem] leading-relaxed text-ink-soft">
      Check your connection and try again.
    </p>
    <div class="mt-6 flex flex-wrap justify-center gap-2">
      <button type="button" class="btn btn-primary" onclick={reload}>
        <RefreshCw size={14} aria-hidden="true" />
        Try again
      </button>
      <LinkButton href="/" variant="secondary">
        <ArrowLeft size={14} aria-hidden="true" />
        Return to catalog
      </LinkButton>
    </div>
  </div>
</div>
