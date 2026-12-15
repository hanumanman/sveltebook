<script lang="ts">
  import { enhance } from '$app/forms'
  import { page } from '$app/state'
  import type { SessionValidationResult } from '$lib/server/auth/auth'
  import { cn } from '$lib/utils'
  import { LogIn, LogOut, Moon, Sun, Upload } from 'lucide-svelte'
  import { onMount } from 'svelte'

  import Button from './Button.svelte'

  interface Props {
    session: SessionValidationResult['session']
    user: SessionValidationResult['user']
  }

  let { session, user }: Props = $props()
  const path = $derived(page.url.pathname)

  let dark = $state(false)

  function applyTheme(nextDark: boolean, persist: boolean) {
    dark = nextDark
    document.documentElement.dataset.theme = nextDark ? 'dark' : 'light'
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', nextDark ? '#101417' : '#f3f2ee')
    if (persist) localStorage.setItem('theme', nextDark ? 'dark' : 'light')
  }

  function toggleTheme() {
    applyTheme(!dark, true)
  }

  onMount(() => {
    dark = document.documentElement.dataset.theme === 'dark'
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent) => {
      if (!localStorage.getItem('theme')) applyTheme(event.matches, false)
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  })
</script>

<header id="blackbook-header" class="sticky top-0 z-40 border-b border-line bg-sheet">
  <div class="wrap flex h-16 items-center justify-between gap-2">
    <a
      href="/"
      class="group inline-flex shrink-0 items-center gap-2.5"
      aria-label="Blackbook catalog"
    >
      <span
        aria-hidden="true"
        class="grid h-7 w-7 place-items-center rounded-[2px] bg-band font-mono text-[0.8125rem] leading-none font-bold text-on-band"
      >
        B
      </span>
      <span class="font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em] text-ink">
        Blackbook
      </span>
    </a>

    <nav aria-label="Primary" class="flex items-center gap-1 sm:gap-1.5">
      <a
        href="/"
        class={cn(
          'hidden px-2 py-2 text-[13px] font-medium transition-colors hover:text-ink sm:inline-flex',
          path === '/'
            ? 'font-semibold text-action underline decoration-1 underline-offset-4'
            : 'text-ink-soft'
        )}
        aria-current={path === '/' ? 'page' : undefined}
      >
        Catalog
      </a>
      <a
        href="/upload"
        class={cn(
          'inline-flex items-center gap-1.5 px-2 py-2 text-[13px] font-medium transition-colors hover:bg-hover hover:text-ink',
          path.startsWith('/upload')
            ? 'font-semibold text-action underline decoration-1 underline-offset-4'
            : 'text-ink-soft'
        )}
        aria-label="Upload chapters"
        title="Upload chapters"
        aria-current={path.startsWith('/upload') ? 'page' : undefined}
      >
        <Upload size={16} aria-hidden="true" />
        <span class="hidden sm:inline">Upload</span>
      </a>
      <button
        type="button"
        onclick={toggleTheme}
        class="grid h-9 w-9 cursor-pointer place-items-center rounded-[2px] text-ink-soft transition-colors hover:bg-hover hover:text-ink"
        aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        {#if dark}
          <Sun size={16} aria-hidden="true" />
        {:else}
          <Moon size={16} aria-hidden="true" />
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
          class="btn btn-secondary btn-sm border-action px-2.5 text-action sm:px-3"
          aria-label="Sign in with Google"
        >
          <LogIn size={14} aria-hidden="true" />
          <span>Sign in</span>
        </a>
      {/if}
    </nav>
  </div>
</header>
