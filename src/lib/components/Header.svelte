<script lang="ts">
  import { enhance } from '$app/forms'
  import { page } from '$app/state'
  import type { SessionValidationResult } from '$lib/server/auth/auth'
  import { cn } from '$lib/utils'
  import { LogIn, LogOut, Monitor, Moon, Sun } from 'lucide-svelte'
  import { onMount } from 'svelte'

  import Button from './Button.svelte'
  import LogoMark from './LogoMark.svelte'

  interface Props {
    session: SessionValidationResult['session']
    user: SessionValidationResult['user']
  }

  type ThemeMode = 'light' | 'dark' | 'system'

  const themeLabels: Record<ThemeMode, string> = {
    light: 'Light',
    dark: 'Dark',
    system: 'System'
  }

  let { session, user }: Props = $props()
  const path = $derived(page.url.pathname)

  let mode = $state<ThemeMode>('system')
  let dark = $state(false)

  const nextMode = $derived<ThemeMode>(
    mode === 'light' ? 'dark' : mode === 'dark' ? 'system' : 'light'
  )
  const currentThemeLabel = $derived(
    mode === 'system' ? `System (${dark ? 'dark' : 'light'})` : themeLabels[mode]
  )
  const themeActionLabel = $derived(
    `Theme: ${currentThemeLabel}. Switch to ${themeLabels[nextMode].toLowerCase()} theme.`
  )

  function readStoredTheme(): ThemeMode {
    try {
      const stored = localStorage.getItem('theme')
      return stored === 'light' || stored === 'dark' ? stored : 'system'
    } catch {
      return 'system'
    }
  }

  function resolveDark(themeMode: ThemeMode): boolean {
    if (themeMode === 'light') return false
    if (themeMode === 'dark') return true
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  function applyTheme(themeMode: ThemeMode, persist: boolean) {
    mode = themeMode
    dark = resolveDark(themeMode)
    const colorScheme = themeMode === 'system' ? 'light dark' : themeMode
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', colorScheme)
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', dark ? '#101417' : '#f3f2ee')
    if (!persist) return
    try {
      if (themeMode === 'system') localStorage.removeItem('theme')
      else localStorage.setItem('theme', themeMode)
    } catch {
      // Ignore blocked storage; the theme still applies for this page view.
    }
  }

  function cycleTheme() {
    applyTheme(nextMode, true)
  }

  onMount(() => {
    applyTheme(readStoredTheme(), false)
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handleMediaChange = () => {
      if (mode === 'system') applyTheme('system', false)
    }
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== 'theme' && event.key !== null) return
      applyTheme(readStoredTheme(), false)
    }
    media.addEventListener('change', handleMediaChange)
    window.addEventListener('storage', handleStorage)
    return () => {
      media.removeEventListener('change', handleMediaChange)
      window.removeEventListener('storage', handleStorage)
    }
  })
</script>

<header id="blackbook-header" class="sticky top-0 z-40 border-b border-line bg-sheet">
  <div class="wrap flex h-16 items-center justify-between gap-2">
    <a
      href="/"
      class="hit-area group inline-flex shrink-0 items-center gap-2 sm:gap-2.5"
      aria-label="Blackbook catalog"
    >
      <LogoMark class="h-7 w-7 shrink-0" />
      <span
        class="font-display text-[1.375rem] leading-none font-bold tracking-[-0.02em] text-ink sm:text-[1.5rem]"
      >
        Blackbook
      </span>
    </a>

    <nav aria-label="Primary" class="flex items-center gap-1 sm:gap-1.5">
      <a
        href="/"
        class={cn(
          'hit-area hidden px-2 py-2 text-[13px] font-medium transition-colors hover:text-ink sm:inline-flex',
          path === '/'
            ? 'font-semibold text-action underline decoration-1 underline-offset-4'
            : 'text-ink-soft'
        )}
        aria-current={path === '/' ? 'page' : undefined}
      >
        Catalog
      </a>
      <button
        type="button"
        onclick={cycleTheme}
        class="grid h-11 w-11 cursor-pointer place-items-center rounded-[2px] text-ink-soft transition-colors hover:bg-hover hover:text-ink"
        aria-label={themeActionLabel}
        title={themeActionLabel}
      >
        {#if mode === 'system'}
          <Monitor size={16} aria-hidden="true" />
        {:else if mode === 'dark'}
          <Moon size={16} aria-hidden="true" />
        {:else}
          <Sun size={16} aria-hidden="true" />
        {/if}
      </button>

      <span class="mx-1 hidden h-5 w-px bg-line sm:block" aria-hidden="true"></span>

      {#if session}
        {#if user?.id}
          <span class="flex items-center gap-2 pl-1 text-sm font-semibold text-ink">
            <span
              class="grid h-8 w-8 place-items-center rounded-[2px] border border-line-strong bg-manila font-mono text-[0.6875rem] font-bold text-ink uppercase"
              aria-hidden="true"
            >
              {user.username.slice(0, 1).toUpperCase()}
            </span>
            <span class="hidden max-w-24 truncate md:inline">{user.username.split(' ')[0]}</span>
          </span>
          <form method="post" action="/logout" use:enhance>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              class="px-2"
              style="--hit-x: 0.3125rem"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={16} aria-hidden="true" />
              <span class="hidden md:inline">Log out</span>
            </Button>
          </form>
        {/if}
      {:else}
        <a
          href="/login/google"
          data-sveltekit-preload-data="off"
          class="btn btn-secondary btn-sm border-action px-2 text-action sm:px-3"
          aria-label="Sign in with Google"
        >
          <LogIn size={14} aria-hidden="true" />
          <span>Sign in</span>
        </a>
      {/if}
    </nav>
  </div>
</header>
