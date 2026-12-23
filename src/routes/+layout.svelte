<script lang="ts">
  import { dev } from '$app/environment'
  import { navigating } from '$app/state'
  import Footer from '$lib/components/Footer.svelte'
  import Header from '$lib/components/Header.svelte'
  import LoadingPage from '$lib/components/LoadingPage.svelte'
  import { onMount } from 'svelte'

  import '../app.css'
  import type { LayoutProps } from './$types'

  let { children, data }: LayoutProps = $props()
  const session = $derived(data.session ?? null)
  const user = $derived(data.user ?? null)
  const isNavigating = $derived(navigating?.to != null)

  onMount(() => {
    if (!dev && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/service-worker.js').catch(() => {})
    }
  })
</script>

<div class="flex min-h-dvh flex-col bg-field text-ink">
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-[2px] focus:border focus:border-line-strong focus:bg-sheet focus:px-4 focus:py-2 focus:font-label focus:text-xs focus:font-semibold focus:tracking-wider focus:text-ink focus:uppercase"
  >
    Skip to content
  </a>

  <Header {session} {user} />

  <main id="main-content" class="min-h-[70dvh] flex-1">
    {#if isNavigating}
      <LoadingPage />
    {:else}
      {@render children()}
    {/if}
  </main>

  <Footer />
</div>
