<script lang="ts">
  import { afterNavigate, onNavigate } from '$app/navigation'
  import { navigating } from '$app/state'
  import Footer from '$lib/components/Footer.svelte'
  import Header from '$lib/components/Header.svelte'
  import OfflineNotice from '$lib/components/OfflineNotice.svelte'
  import PwaUpdatePrompt from '$lib/components/PwaUpdatePrompt.svelte'
  import { onMount, tick } from 'svelte'

  import '../app.css'
  import type { LayoutProps } from './$types'

  let { children, data }: LayoutProps = $props()
  const session = $derived(data.session ?? null)
  const user = $derived(data.user ?? null)
  const isNavigating = $derived(navigating?.to != null)

  onMount(() => {
    const root = document.documentElement
    const updateViewportMetrics = () => {
      const viewport = window.visualViewport
      const height = viewport?.height ?? window.innerHeight
      const offsetTop = viewport?.offsetTop ?? 0
      root.style.setProperty('--app-height', `${height.toFixed(2)}px`)
      root.style.setProperty('--app-top', `${offsetTop.toFixed(2)}px`)
    }

    updateViewportMetrics()
    window.addEventListener('resize', updateViewportMetrics)
    window.addEventListener('orientationchange', updateViewportMetrics)
    window.visualViewport?.addEventListener('resize', updateViewportMetrics)
    window.visualViewport?.addEventListener('scroll', updateViewportMetrics)

    return () => {
      window.removeEventListener('resize', updateViewportMetrics)
      window.removeEventListener('orientationchange', updateViewportMetrics)
      window.visualViewport?.removeEventListener('resize', updateViewportMetrics)
      window.visualViewport?.removeEventListener('scroll', updateViewportMetrics)
    }
  })

  let pendingLink: HTMLAnchorElement | null = null
  let pendingClearTimer: ReturnType<typeof setTimeout> | null = null

  function clearPendingLink() {
    if (pendingClearTimer !== null) {
      clearTimeout(pendingClearTimer)
      pendingClearTimer = null
    }
    if (!pendingLink) return
    pendingLink.classList.remove('is-navigation-pending')
    pendingLink.removeAttribute('aria-busy')
    pendingLink = null
  }

  function isNavigatingAnchor(anchor: HTMLAnchorElement): boolean {
    const href = anchor.getAttribute('href')
    if (!href || href.startsWith('#')) return false
    if (anchor.hasAttribute('download')) return false
    if (anchor.target && anchor.target !== '_self') return false
    if (anchor.hasAttribute('data-sveltekit-reload')) return false

    let url: URL
    try {
      url = new URL(anchor.href, window.location.href)
    } catch {
      return false
    }
    if (url.origin !== window.location.origin) return false
    if (
      url.pathname === window.location.pathname &&
      url.search === window.location.search &&
      url.hash
    ) {
      return false
    }
    return true
  }

  function handleClickCapture(event: MouseEvent) {
    if (event.defaultPrevented) return
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    const target = event.target
    if (!(target instanceof Element)) return
    const anchor = target.closest<HTMLAnchorElement>('a[href]')
    if (!anchor || !isNavigatingAnchor(anchor)) return

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      event.preventDefault()
      event.stopPropagation()
      window.location.assign(anchor.href)
      return
    }

    clearPendingLink()
    anchor.classList.add('is-navigation-pending')
    anchor.setAttribute('aria-busy', 'true')
    pendingLink = anchor

    const markedLink = anchor
    pendingClearTimer = setTimeout(() => {
      pendingClearTimer = null
      if (pendingLink === markedLink && navigating?.to == null) {
        clearPendingLink()
      }
    }, 0)
  }

  $effect(() => {
    if (!isNavigating) {
      clearPendingLink()
    }
  })

  onNavigate((navigation) => {
    if (typeof document === 'undefined' || !document.startViewTransition) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return new Promise<void>((resolve) => {
      document.startViewTransition(async () => {
        resolve()
        await navigation.complete
      })
    })
  })

  afterNavigate(({ from, to, type }) => {
    if (type === 'enter' || type === 'popstate' || !from || !to) return
    if (from.url.pathname === to.url.pathname) return
    if (to.url.hash) return
    void tick().then(() => {
      const main = document.getElementById('main-content')
      if (!main) return
      const heading = main.querySelector<HTMLElement>('h1')
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
        heading.focus({ preventScroll: true })
        return
      }
      main.focus({ preventScroll: true })
    })
  })
</script>

<svelte:window onclickcapture={handleClickCapture} />

<div class="flex min-h-dvh flex-col bg-field text-ink">
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-[2px] focus:border focus:border-line-strong focus:bg-sheet focus:px-4 focus:py-2 focus:font-label focus:text-xs focus:font-semibold focus:tracking-wider focus:text-ink focus:uppercase"
  >
    Skip to content
  </a>

  <p class="sr-only" role="status" aria-live="polite">
    {isNavigating ? 'Opening page…' : ''}
  </p>

  <Header {session} {user} />

  <main id="main-content" tabindex="-1" class="min-h-[70dvh] flex-1">
    {@render children()}
  </main>

  <Footer />
</div>

<OfflineNotice />
<PwaUpdatePrompt />
