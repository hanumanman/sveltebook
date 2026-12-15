<script lang="ts">
  import { goto } from '$app/navigation'
  import TikTokPlayer from '$lib/services/tiktokPlayer.svelte'
  import { getLocalStorageItem } from '$lib/utils/localStorage'
  import { Loader2, Pause, Play } from 'lucide-svelte'

  interface Props {
    compact?: boolean
    text: string
    nextPageUrl?: string
  }

  let { compact = false, text, nextPageUrl }: Props = $props()
  const player = TikTokPlayer.getInstance()

  function handleClick() {
    switch (player.playbackState) {
      case 'playing':
        player.pause()
        break
      case 'paused':
        player.resume()
        break
      case 'stopped': {
        const voice = getLocalStorageItem('tiktokVoice', 'female') as 'male' | 'female'
        player.play(text, voice, nextPageUrl ? () => goto(nextPageUrl) : undefined)
        break
      }
    }
  }
</script>

<button
  type="button"
  onclick={handleClick}
  disabled={player.playbackState === 'loading'}
  class="player-btn {compact ? 'min-h-8 min-w-8 p-1.5' : ''}"
  aria-label={player.playbackState === 'playing' ? 'Pause narration' : 'Play narration'}
  title={player.playbackState === 'playing' ? 'Pause narration' : 'Play narration'}
>
  {#if player.playbackState === 'loading'}
    <Loader2 class="h-4 w-4 animate-spin" aria-hidden="true" />
  {:else if player.playbackState === 'playing'}
    <Pause size={compact ? 15 : 17} aria-hidden="true" />
  {:else}
    <Play size={compact ? 15 : 17} aria-hidden="true" />
  {/if}
</button>
