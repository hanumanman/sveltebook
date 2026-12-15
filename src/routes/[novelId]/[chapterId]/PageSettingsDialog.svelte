<script lang="ts">
  import { browser } from '$app/environment'
  import Button from '$lib/components/Button.svelte'
  import VoiceSelector from '$lib/components/VoiceSelector.svelte'
  import TikTokPlayer from '$lib/services/tiktokPlayer.svelte'
  import { getLocalStorageItem, setLocalStorageItem } from '$lib/utils/localStorage'
  import { X } from 'lucide-svelte'

  import { type TTheme, pageSettings, themes } from './pageSettings.svelte'

  interface Props {
    open: boolean
    toggleDialogFn: () => void
    previewText?: string
  }

  let { open, toggleDialogFn, previewText }: Props = $props()

  const tts = TikTokPlayer.getInstance()

  let dialogEl: HTMLDialogElement | undefined = $state()
  let playbackSpeed = $state(1.0)
  let autoplay = $state(false)

  $effect(() => {
    if (!browser) return
    playbackSpeed = getLocalStorageItem('tiktokPlaybackRate', 1, parseFloat)
    autoplay = getLocalStorageItem('tiktokAutoplay', false, (value) => value === 'true')
  })

  $effect(() => {
    if (!browser) return
    tts.setPlaybackRate(playbackSpeed)
  })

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
  <div class="flex max-h-[calc(100dvh-2rem)] flex-col border-2 border-ink bg-paper-50 shadow-float">
    <div class="flex items-center justify-between gap-4 border-b-2 border-ink px-5 py-4 sm:px-6">
      <h2 id="settings-title" class="font-display text-2xl font-extrabold tracking-[-0.03em]">
        Reading settings
      </h2>
      <button
        type="button"
        onclick={toggleDialogFn}
        class="grid h-9 w-9 shrink-0 cursor-pointer place-items-center border-2 border-ink bg-paper-50 text-ink transition-colors hover:bg-paper-200"
        aria-label="Close reading settings"
        title="Close reading settings"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>

    <div class="overflow-y-auto px-5 py-5 sm:px-6">
      <section aria-labelledby="text-settings-heading">
        <h3
          id="text-settings-heading"
          class="font-display text-lg font-extrabold tracking-[-0.02em]"
        >
          Text
        </h3>
        <div class="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <div class="flex items-center justify-between gap-3">
              <label
                for="font-size"
                class="font-label text-xs font-semibold tracking-[0.08em] text-ink uppercase"
              >
                Font size
              </label>
              <output
                for="font-size"
                class="font-label text-xs font-semibold text-ink-muted tabular-nums"
              >
                {pageSettings.fontSize.toFixed(1)} px
              </output>
            </div>
            <input
              id="font-size"
              type="range"
              class="mt-3 h-2 w-full cursor-pointer accent-vermilion-500"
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
                class="font-label text-xs font-semibold tracking-[0.08em] text-ink uppercase"
              >
                Line height
              </label>
              <output
                for="line-height"
                class="font-label text-xs font-semibold text-ink-muted tabular-nums"
              >
                {pageSettings.lineHeight.toFixed(2)}
              </output>
            </div>
            <input
              id="line-height"
              type="range"
              class="mt-3 h-2 w-full cursor-pointer accent-vermilion-500"
              bind:value={pageSettings.lineHeight}
              min="1.2"
              max="2.4"
              step="0.05"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="theme-settings-heading" class="mt-6 border-t border-ink/20 pt-5">
        <h3
          id="theme-settings-heading"
          class="font-display text-lg font-extrabold tracking-[-0.02em]"
        >
          Theme
        </h3>
        <div class="mt-3 grid grid-cols-5 gap-2">
          {#each themesArray as { key, value } (key)}
            <button
              type="button"
              class="flex h-15 cursor-pointer flex-col items-center justify-center gap-0.5 border-2 px-1 transition-colors {pageSettings.theme ===
              key
                ? 'border-ink ring-2 ring-vermilion-500 ring-offset-2 ring-offset-paper-50'
                : 'border-ink/30 hover:border-ink'}"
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
                class="max-w-full truncate font-label text-[9px] font-semibold tracking-[0.04em] uppercase"
              >
                {value.label}
              </span>
            </button>
          {/each}
        </div>

        <div
          class="mt-4 border-2 p-4"
          style="border-color: {themes[pageSettings.theme].rule}; background-color: {themes[
            pageSettings.theme
          ].background}; color: {themes[pageSettings.theme].color};"
        >
          <p
            class="line-clamp-3 font-reading"
            style="font-size: {pageSettings.fontSize}px; line-height: {pageSettings.lineHeight};"
          >
            {previewCopy}
          </p>
        </div>
      </section>

      <section aria-labelledby="reading-settings-heading" class="mt-6 border-t border-ink/20 pt-5">
        <h3
          id="reading-settings-heading"
          class="font-display text-lg font-extrabold tracking-[-0.02em]"
        >
          Reading flow
        </h3>
        <label class="mt-3 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            bind:checked={pageSettings.infiniteReading}
            class="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-vermilion-500"
          />
          <span>
            <span class="block font-display text-base font-bold">Infinite reading</span>
            <span class="mt-0.5 block text-sm leading-relaxed text-ink-muted">
              Load the next chapter as you scroll toward the end.
            </span>
          </span>
        </label>
      </section>

      <section
        aria-labelledby="narration-settings-heading"
        class="mt-6 border-t border-ink/20 pt-5"
      >
        <h3
          id="narration-settings-heading"
          class="font-display text-lg font-extrabold tracking-[-0.02em]"
        >
          Narration
        </h3>

        <div class="mt-3">
          <p class="font-label text-xs font-semibold tracking-[0.08em] text-ink uppercase">Voice</p>
          <div class="mt-2">
            <VoiceSelector />
          </div>
        </div>

        <label class="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            bind:checked={autoplay}
            onchange={(event) => {
              setLocalStorageItem('tiktokAutoplay', event.currentTarget.checked, String)
            }}
            class="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-vermilion-500"
          />
          <span>
            <span class="block font-display text-base font-bold">Autoplay narration</span>
            <span class="mt-0.5 block text-sm leading-relaxed text-ink-muted">
              Start narration automatically when a chapter opens.
            </span>
          </span>
        </label>

        <div class="mt-4">
          <div class="flex items-center justify-between gap-3">
            <label
              for="playback-speed"
              class="font-label text-xs font-semibold tracking-[0.08em] text-ink uppercase"
            >
              Playback speed
            </label>
            <output
              for="playback-speed"
              class="font-label text-xs font-semibold text-ink-muted tabular-nums"
            >
              {playbackSpeed.toFixed(1)}x
            </output>
          </div>
          <input
            id="playback-speed"
            type="range"
            class="mt-3 h-2 w-full cursor-pointer accent-vermilion-500"
            bind:value={playbackSpeed}
            min="0.5"
            max="2.0"
            step="0.1"
          />
        </div>
      </section>
    </div>

    <div class="flex gap-2 border-t-2 border-ink px-5 py-4 sm:px-6">
      <Button variant="secondary" class="flex-1" onclick={() => pageSettings.reset()}>Reset</Button>
      <Button class="flex-1" onclick={toggleDialogFn}>Save & close</Button>
    </div>
  </div>
</dialog>
