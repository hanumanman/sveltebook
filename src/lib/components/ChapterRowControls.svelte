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
  const anchorName = `--chapter-actions-${uid}`

  let triggerEl = $state<HTMLButtonElement | undefined>()
  let menuEl = $state<HTMLDivElement | undefined>()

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
    chapterMenuState.openId = uid
  }

  function closeMenu(returnFocus = false) {
    if (chapterMenuState.openId === uid) chapterMenuState.openId = null
    if (menuEl?.matches(':popover-open')) menuEl.hidePopover()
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

  function handleMenuToggle(event: ToggleEvent) {
    if (event.newState === 'open') {
      if (chapterMenuState.openId === null || chapterMenuState.openId === uid) {
        chapterMenuState.openId = uid
      }
    } else if (chapterMenuState.openId === uid) {
      chapterMenuState.openId = null
    }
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
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeMenu(true)
    } else if (event.key === 'Tab') {
      closeMenu(false)
    }
  }

  $effect(() => {
    const el = menuEl
    if (!el) return

    if (isOpen && !disabled) {
      if (!el.matches(':popover-open')) el.showPopover()
    } else if (el.matches(':popover-open')) {
      el.hidePopover()
    }
  })

  $effect(() => {
    if (!isOpen || disabled || !menuEl) return

    const id = uid
    tick().then(() => {
      if (chapterMenuState.openId === id && menuEl?.matches(':popover-open')) {
        menuEl.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
      }
    })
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
  <div
    class="relative z-10 flex shrink-0 items-center gap-1.5"
    style={`--chapter-actions-anchor: ${anchorName};`}
  >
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
        style="anchor-name: var(--chapter-actions-anchor)"
        onclick={toggleMenu}
      >
        <MoreHorizontal size={16} aria-hidden="true" />
      </button>

      <div
        bind:this={menuEl}
        id={menuId}
        role="menu"
        popover="auto"
        tabindex="-1"
        aria-label={`Chapter ${chapterNumber} actions`}
        class="chapter-actions-menu z-50 w-max min-w-[220px] max-w-[calc(100vw-1rem)] overflow-visible rounded-[2px] border border-line-strong bg-sheet p-1 text-ink"
        onkeydown={handleMenuKeyDown}
        ontoggle={handleMenuToggle}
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
  </div>
{/if}

<style>
  .chapter-actions-menu {
    margin: 0;
    inset: auto;
  }

  @supports not (anchor-name: --a) {
    .chapter-actions-menu {
      margin: auto;
      inset: 0;
    }
  }

  @supports (anchor-name: --a) {
    .chapter-actions-menu {
      position-anchor: var(--chapter-actions-anchor);
      position-area: bottom span-left;
      position-try-fallbacks:
        flip-block,
        flip-inline,
        flip-block flip-inline;
      margin-block: 4px;
      margin-inline: 0;
    }
  }
</style>
