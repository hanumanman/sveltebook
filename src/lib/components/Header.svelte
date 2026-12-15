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
    const paper = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-paper-100')
      .trim()
    if (meta && paper) meta.setAttribute('content', paper)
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

<header id="blackbook-header" class="sticky top-0 z-40 border-b-2 border-ink bg-paper-50">
  <div
    class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8"
  >
    <a
      href="/"
      class="group inline-flex shrink-0 items-center gap-2.5"
      aria-label="Blackbook catalog"
    >
      <span
        aria-hidden="true"
        class="grid h-8 w-8 place-items-center border-2 border-ink bg-vermilion-500 font-display text-lg leading-none font-extrabold text-paper-50 transition-colors group-hover:bg-vermilion-600"
      >
        B
      </span>
      <span class="font-display text-[1.35rem] leading-none font-extrabold tracking-[-0.04em]">
        Blackbook
      </span>
    </a>

    <nav aria-label="Primary" class="flex items-center gap-1 sm:gap-2">
      <a
        href="/"
        class={cn(
          'hidden px-2 py-2 font-label text-xs font-semibold tracking-[0.1em] uppercase transition-colors hover:text-vermilion-600 sm:inline-flex',
          path === '/' ? 'text-vermilion-600 underline decoration-2 underline-offset-4' : 'text-ink'
        )}
        aria-current={path === '/' ? 'page' : undefined}
      >
        Catalog
      </a>
      <a
        href="/upload"
        class={cn(
          'inline-flex items-center gap-1.5 px-2 py-2 font-label text-xs font-semibold tracking-[0.1em] uppercase transition-colors hover:text-vermilion-600',
          path.startsWith('/upload')
            ? 'text-vermilion-600 underline decoration-2 underline-offset-4'
            : 'text-ink'
        )}
        aria-label="Upload chapters"
        title="Upload chapters"
        aria-current={path.startsWith('/upload') ? 'page' : undefined}
      >
        <Upload size={17} aria-hidden="true" />
        <span class="hidden sm:inline">Upload</span>
      </a>
      <Button
        variant="ghost"
        size="sm"
        class="px-2"
        onclick={toggleTheme}
        aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        {#if dark}
          <Sun size={16} aria-hidden="true" />
        {:else}
          <Moon size={16} aria-hidden="true" />
        {/if}
      </Button>

      <span class="mx-1 hidden h-6 w-px bg-ink/25 sm:block" aria-hidden="true"></span>

      {#if session}
        {#if user?.id}
          <span class="flex items-center gap-2 pl-1 text-sm font-semibold text-ink">
            <span
              class="grid h-8 w-8 place-items-center border-2 border-ink bg-pine-100 font-label text-xs font-bold uppercase"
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
          class="btn btn-primary btn-sm"
          aria-label="Sign in with Google"
        >
          <LogIn size={15} aria-hidden="true" />
          <span>Sign in</span>
        </a>
      {/if}
    </nav>
  </div>
</header>
