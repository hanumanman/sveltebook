<script lang="ts">
  import { browser } from '$app/environment'
  import Button from '$lib/components/Button.svelte'
  import { X } from 'lucide-svelte'

  import { type TTheme, pageSettings, themes } from './pageSettings.svelte'

  interface Props {
    open: boolean
    toggleDialogFn: () => void
    previewText?: string
  }

  let { open, toggleDialogFn, previewText }: Props = $props()

  let dialogEl: HTMLDialogElement | undefined = $state()

  const themesArray = Object.entries(themes).map(([key, value]) => ({
    key: key as TTheme,
    value
  }))

  const previewCopy = $derived(
    previewText?.trim() ||
      'Chapter text appears here at your chosen size, line height, and theme. Adjust the controls until a long chapter feels easy to read.'
  )

  $effect(() => {
    if (!dialogEl) return
    if (open && !dialogEl.open) dialogEl.showModal()
    if (!open && dialogEl.open) dialogEl.close()
  })

  $effect(() => {
    if (browser && open) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  })

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === dialogEl) {
      toggleDialogFn()
    }
  }

  function handleDialogClose() {
    if (open) toggleDialogFn()
  }
</script>

<dialog
  bind:this={dialogEl}
  class="modal-dialog"
  aria-labelledby="settings-title"
  onclick={handleBackdropClick}
  onclose={handleDialogClose}
>
  <div
    class="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-[2px] border border-line-strong bg-sheet"
  >
    <div class="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
      <h2
        id="settings-title"
        class="font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.02em]"
      >
        Reading settings
      </h2>
      <button
        type="button"
        onclick={toggleDialogFn}
        class="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line-strong bg-sheet text-ink transition-colors hover:bg-hover"
        aria-label="Close reading settings"
        title="Close reading settings"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>

    <div class="overflow-y-auto px-5 py-5 sm:px-6">
      <section aria-labelledby="text-settings-heading">
        <h3
          id="text-settings-heading"
          class="font-display text-[1.125rem] leading-tight font-semibold tracking-[-0.01em]"
        >
          Text
        </h3>
        <div class="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <div class="flex items-center justify-between gap-3">
              <label
                for="font-size"
                class="font-label text-[0.6875rem] font-semibold tracking-[0.08em] text-ink-soft uppercase"
              >
                Font size
              </label>
              <output
                for="font-size"
                class="font-mono text-[0.6875rem] font-medium text-ink-muted tabular-nums"
              >
                {pageSettings.fontSize.toFixed(1)} px
              </output>
            </div>
            <input
              id="font-size"
              type="range"
              class="mt-3 h-2 w-full cursor-pointer accent-stamp"
              bind:value={pageSettings.fontSize}
              min="14"
              max="28"
              step="0.5"
            />
          </div>

          <div>
            <div class="flex items-center justify-between gap-3">
              <label
                for="line-height"
                class="font-label text-[0.6875rem] font-semibold tracking-[0.08em] text-ink-soft uppercase"
              >
                Line height
              </label>
              <output
                for="line-height"
                class="font-mono text-[0.6875rem] font-medium text-ink-muted tabular-nums"
              >
                {pageSettings.lineHeight.toFixed(2)}
              </output>
            </div>
            <input
              id="line-height"
              type="range"
              class="mt-3 h-2 w-full cursor-pointer accent-stamp"
              bind:value={pageSettings.lineHeight}
              min="1.2"
              max="2.4"
              step="0.05"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="theme-settings-heading" class="mt-6 border-t border-line pt-5">
        <h3
          id="theme-settings-heading"
          class="font-display text-[1.125rem] leading-tight font-semibold tracking-[-0.01em]"
        >
          Theme
        </h3>
        <div class="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
          {#each themesArray as { key, value } (key)}
            <button
              type="button"
              class="flex min-h-15 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[2px] border px-0.5 py-1 transition-colors {pageSettings.theme ===
              key
                ? 'border-stamp ring-2 ring-stamp ring-offset-2 ring-offset-sheet'
                : 'border-line-strong hover:border-ink-muted'}"
              style="background-color: {value.background}; color: {value.color};"
              onclick={() => {
                pageSettings.theme = key
              }}
              aria-pressed={pageSettings.theme === key}
              aria-label={`Theme: ${value.label}`}
              title={value.label}
            >
              <span class="font-reading text-base leading-none font-semibold">Aa</span>
              <span
                class="w-full max-w-full text-center font-label text-[0.5rem] leading-[1.15] font-semibold tracking-[0.02em] break-words uppercase"
              >
                {value.label}
              </span>
            </button>
          {/each}
        </div>

        <div
          class="mt-4 rounded-[2px] border p-4"
          style="border-color: {themes[pageSettings.theme].rule}; background-color: {themes[
            pageSettings.theme
          ].background}; color: {themes[pageSettings.theme].color};"
        >
          <p
            lang={previewText?.trim() ? 'vi' : undefined}
            class="line-clamp-3 font-reading"
            style="font-size: var(--reader-font-size, 18px); line-height: var(--reader-line-height, 1.65);"
          >
            {previewCopy}
          </p>
        </div>
      </section>

      <section aria-labelledby="reading-settings-heading" class="mt-6 border-t border-line pt-5">
        <h3
          id="reading-settings-heading"
          class="font-display text-[1.125rem] leading-tight font-semibold tracking-[-0.01em]"
        >
          Reading flow
        </h3>
        <label class="mt-3 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            bind:checked={pageSettings.infiniteReading}
            class="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-stamp"
          />
          <span>
            <span class="block text-sm font-semibold text-ink">Infinite reading</span>
            <span class="mt-0.5 block font-reading text-[0.8125rem] leading-relaxed text-ink-soft">
              Load the next chapter as you scroll toward the end.
            </span>
          </span>
        </label>
      </section>
    </div>

    <div class="flex gap-2 border-t border-line px-5 py-4 sm:px-6">
      <Button variant="secondary" class="flex-1" onclick={() => pageSettings.reset()}>Reset</Button>
      <Button class="flex-1" onclick={toggleDialogFn}>Save & close</Button>
    </div>
  </div>
</dialog>
