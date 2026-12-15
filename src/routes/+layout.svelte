<script lang="ts">
  import { navigating } from '$app/state'
  import Footer from '$lib/components/Footer.svelte'
  import Header from '$lib/components/Header.svelte'
  import LoadingPage from '$lib/components/LoadingPage.svelte'

  import '../app.css'
  import type { LayoutProps } from './$types'

  let { children, data }: LayoutProps = $props()
  const session = $derived(data.session ?? null)
  const user = $derived(data.user ?? null)
  const isNavigating = $derived(navigating?.to != null)
</script>

<div class="flex min-h-dvh flex-col bg-paper-100">
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:border-2 focus:border-ink focus:bg-paper-50 focus:px-4 focus:py-2 focus:font-label focus:text-xs focus:font-semibold focus:tracking-wider focus:uppercase"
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
