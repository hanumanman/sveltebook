<script lang="ts">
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
</script>

<div
  class="mini-player fixed right-4 bottom-4 left-4 z-50 border-2 p-3 sm:left-auto sm:w-[22rem]"
  style="--reader-bg: {theme.background}; --reader-fg: {theme.color}; --reader-muted: {theme.muted}; --reader-rule: {theme.rule}; --reader-accent: {theme.accent}; border-color: var(--reader-rule); background-color: var(--reader-bg); color: var(--reader-fg); box-shadow: var(--shadow-float);"
  role="region"
  aria-label="Mini chapter narration player"
>
  <div class="flex items-center gap-2">
    <PlayPauseButton compact={true} {text} {nextPageUrl} />
    <StopButton compact={true} />
    <div class="min-w-0 flex-1">
      <Wave />
    </div>
    <SpeedMenu />
    <VoiceSelector compact={true} />
  </div>
</div>

<style>
  .mini-player {
    animation: mini-player-in 180ms ease-out;
  }

  @keyframes mini-player-in {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
