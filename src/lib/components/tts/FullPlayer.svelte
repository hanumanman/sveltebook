<script lang="ts">
  import SpeechPlayer from '$lib/services/speechPlayer.svelte'
  import { Headphones } from 'lucide-svelte'

  import PlayPauseButton from './PlayPauseButton.svelte'
  import SpeedMenu from './SpeedMenu.svelte'
  import StopButton from './StopButton.svelte'
  import VoiceSelector from './VoiceSelector.svelte'
  import Wave from './Wave.svelte'
  import type { PlayerTheme } from './theme'

  interface Props {
    text: string
    nextPageUrl?: string
    theme: PlayerTheme
  }

  let { text, nextPageUrl, theme }: Props = $props()
  const player = SpeechPlayer.getInstance()
</script>

<div
  class="border-b"
  style="--reader-bg: {theme.background}; --reader-fg: {theme.color}; --reader-muted: {theme.muted}; --reader-rule: {theme.rule}; --reader-accent: {theme.accent}; border-color: var(--reader-rule);"
  role="region"
  aria-label="Chapter narration"
>
  <div class="mx-auto flex max-w-[68ch] flex-col gap-2.5 px-5 py-4 sm:px-10">
    <div class="flex flex-wrap items-center gap-2">
      <PlayPauseButton {text} {nextPageUrl} />
      <StopButton />
      <div class="min-w-[4rem] flex-1">
        <Wave />
      </div>
      <SpeedMenu />
      <VoiceSelector />
    </div>
    {#if player.errorMessage}
      <p role="alert" class="font-reading text-sm" style="color: var(--reader-accent);">
        {player.errorMessage}
      </p>
    {/if}
    <p class="reader-note flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <Headphones size={13} aria-hidden="true" />
      <span>Listen to this chapter</span>
      <span class="font-normal tracking-normal normal-case">· Space to play or pause</span>
    </p>
  </div>
</div>
