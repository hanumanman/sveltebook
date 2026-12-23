<script lang="ts">
  import { cn } from '$lib/utils'
  import { Check, MoreHorizontal } from 'lucide-svelte'
  import { tick } from 'svelte'

  import { chapterMenuState } from './chapterMenu.svelte'

  interface Props {
    chapterNumber: number
    lastChapterNumber: number
    isRead: boolean
    isCurrent: boolean
    signedIn: boolean
    disabled: boolean
    onToggleRead: (chapterNumber: number, isRead: boolean) => void
    onBulkRead: (from: number, to: number, isRead: boolean) => void
  }

  let {
    chapterNumber,
    lastChapterNumber,
    isRead,
    isCurrent,
    signedIn,
    disabled,
    onToggleRead,
    onBulkRead
  }: Props = $props()

  const uid = $props.id()
  const menuId = `chapter-actions-${uid}`

  let triggerEl = $state<HTMLButtonElement | undefined>()
  let menuEl = $state<HTMLDivElement | undefined>()
  let menuPosition = $state({ top: 0, left: 0 })
  let menuReady = $state(false)

  const isOpen = $derived(chapterMenuState.openId === uid)
  const hasBefore = $derived(chapterNumber > 1)
  const hasAfter = $derived(chapterNumber < lastChapterNumber)
  const beforeEnd = $derived(chapterNumber - 1)
  const beforeCount = $derived(beforeEnd)
  const afterStart = $derived(chapterNumber + 1)
  const afterCount = $derived(lastChapterNumber - chapterNumber)

  function pad2(value: number | string): string {
    return String(value).padStart(2, '0')
  }

  function openMenu() {
    if (disabled) return
    menuReady = false
    chapterMenuState.openId = uid
  }

  function closeMenu(returnFocus = false) {
    if (chapterMenuState.openId === uid) chapterMenuState.openId = null
    menuReady = false
    if (returnFocus) triggerEl?.focus()
  }

  function toggleMenu() {
    if (isOpen) closeMenu(false)
    else openMenu()
  }

  function runBulk(from: number, to: number, nextIsRead: boolean) {
    closeMenu(true)
    onBulkRead(from, to, nextIsRead)
  }

  function handleMenuKeyDown(event: KeyboardEvent) {
    const items = Array.from(
      menuEl?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? []
    )
    if (items.length === 0) return

    const activeElement = document.activeElement as HTMLElement | null
    const currentIndex = activeElement ? items.indexOf(activeElement) : -1

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      items[(currentIndex + 1 + items.length) % items.length].focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      items[(currentIndex - 1 + items.length) % items.length].focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      items[0].focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      items[items.length - 1].focus()
    } else if (event.key === 'Tab') {
      closeMenu(false)
    }
  }

  $effect(() => {
    if (!isOpen || !triggerEl || !menuEl) {
      menuReady = false
      return
    }

    const placeMenu = () => {
      if (!triggerEl || !menuEl) return
      const rect = triggerEl.getBoundingClientRect()
      const width = menuEl.offsetWidth
      const height = menuEl.offsetHeight
      const margin = 8
      const maxLeft = Math.max(margin, window.innerWidth - width - margin)
      const left = Math.min(Math.max(margin, rect.right - width), maxLeft)
      let top = rect.bottom + 4
      if (top + height > window.innerHeight - margin) {
        top = Math.max(margin, rect.top - height - 4)
      }
      menuPosition = { top, left }
      menuReady = true
    }

    placeMenu()
    window.addEventListener('resize', placeMenu)
    window.addEventListener('scroll', placeMenu, true)
    return () => {
      window.removeEventListener('resize', placeMenu)
      window.removeEventListener('scroll', placeMenu, true)
    }
  })

  $effect(() => {
    if (!isOpen) return

    let cancelled = false
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (menuEl?.contains(target) || triggerEl?.contains(target)) return
      closeMenu(true)
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      closeMenu(true)
    }

    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleEscape, true)
    tick().then(() => {
      if (!cancelled && chapterMenuState.openId === uid) {
        menuEl?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
      }
    })

    return () => {
      cancelled = true
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleEscape, true)
    }
  })

  $effect(() => {
    if (disabled && isOpen) closeMenu(false)
  })

  $effect(() => {
    return () => {
      if (chapterMenuState.openId === uid) chapterMenuState.openId = null
    }
  })
</script>

{#if signedIn || isCurrent}
  <div class="flex shrink-0 items-center gap-1.5">
    {#if signedIn && isRead}
      <span
        class="font-mono text-[0.5625rem] font-medium tracking-[0.08em] text-ink-muted uppercase"
      >
        Read
      </span>
    {/if}
    {#if isCurrent}
      <span class="font-mono text-[0.5625rem] font-medium tracking-[0.08em] text-due uppercase">
        Current
      </span>
    {/if}
    {#if signedIn}
      <button
        type="button"
        class={cn(
          'row-control-btn grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line bg-sheet transition-colors hover:border-line-strong hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50',
          isRead ? 'text-stamp' : 'text-ink'
        )}
        aria-pressed={isRead}
        aria-label={isRead
          ? `Mark chapter ${chapterNumber} unread`
          : `Mark chapter ${chapterNumber} read`}
        title={isRead
          ? `Mark chapter ${chapterNumber} unread`
          : `Mark chapter ${chapterNumber} read`}
        {disabled}
        onclick={() => onToggleRead(chapterNumber, !isRead)}
      >
        {#if isRead}
          <Check size={15} aria-hidden="true" />
        {/if}
      </button>
      <button
        bind:this={triggerEl}
        type="button"
        class="row-control-btn grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line bg-sheet text-ink transition-colors hover:border-line-strong hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={`Chapter actions for chapter ${chapterNumber}`}
        title="Chapter actions"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        {disabled}
        onclick={toggleMenu}
      >
        <MoreHorizontal size={16} aria-hidden="true" />
      </button>

      {#if isOpen}
        <div
          bind:this={menuEl}
          id={menuId}
          role="menu"
          tabindex="-1"
          aria-label={`Chapter ${chapterNumber} actions`}
          class="fixed z-50 min-w-[220px] max-w-[calc(100vw-1rem)] rounded-[2px] border border-line-strong bg-sheet p-1"
          style="top: {menuPosition.top}px; left: {menuPosition.left}px; visibility: {menuReady
            ? 'visible'
            : 'hidden'};"
          onkeydown={handleMenuKeyDown}
        >
          {#if hasBefore}
            <button
              type="button"
              role="menuitem"
              class="flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-[2px] px-3 py-2 text-left font-ui text-[13px] leading-snug text-ink transition-colors hover:bg-hover focus-visible:bg-hover"
              onclick={() => runBulk(1, beforeEnd, true)}
            >
              <span>Mark chapters {pad2(1)}–{pad2(beforeEnd)} read</span>
              <span class="font-mono text-[0.625rem] tracking-[0.04em] text-ink-muted">
                {beforeCount}
                {beforeCount === 1 ? 'chapter' : 'chapters'}
              </span>
            </button>
          {/if}
          {#if hasAfter}
            <button
              type="button"
              role="menuitem"
              class="flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-[2px] px-3 py-2 text-left font-ui text-[13px] leading-snug text-ink transition-colors hover:bg-hover focus-visible:bg-hover"
              onclick={() => runBulk(afterStart, lastChapterNumber, false)}
            >
              <span>Mark chapters {pad2(afterStart)}–{pad2(lastChapterNumber)} unread</span>
              <span class="font-mono text-[0.625rem] tracking-[0.04em] text-ink-muted">
                {afterCount}
                {afterCount === 1 ? 'chapter' : 'chapters'}
              </span>
            </button>
          {/if}
        </div>
      {/if}
    {/if}
  </div>
{/if}
