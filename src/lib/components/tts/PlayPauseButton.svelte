<script lang="ts">
  import { goto } from '$app/navigation'
  import SpeechPlayer from '$lib/services/speechPlayer.svelte'
  import { Loader2, Pause, Play } from 'lucide-svelte'

  interface Props {
    compact?: boolean
    text: string
    nextPageUrl?: string
  }

  let { compact = false, text, nextPageUrl }: Props = $props()
  const player = SpeechPlayer.getInstance()

  const label = $derived(
    player.playbackState === 'playing'
      ? 'Pause narration'
      : player.playbackState === 'paused'
        ? 'Resume narration'
        : player.playbackState === 'loading'
          ? 'Loading narration'
          : 'Play narration'
  )

  function handleClick() {
    switch (player.playbackState) {
      case 'playing':
        player.pause()
        break
      case 'paused':
        player.resume()
        break
      case 'stopped':
        player.play(text, nextPageUrl ? () => goto(nextPageUrl) : undefined)
        break
    }
  }
</script>

<button
  type="button"
  onclick={handleClick}
  disabled={player.playbackState === 'loading'}
  class="player-btn {compact ? 'min-h-8 min-w-8 p-1.5' : ''}"
  aria-label={label}
  title={label}
>
  {#if player.playbackState === 'loading'}
    <Loader2 class="h-4 w-4 animate-spin" aria-hidden="true" />
  {:else if player.playbackState === 'playing'}
    <Pause size={compact ? 15 : 17} aria-hidden="true" />
  {:else}
    <Play size={compact ? 15 : 17} aria-hidden="true" />
  {/if}
</button>
