<script lang="ts">
  import TikTokPlayer from '$lib/services/tiktokPlayer.svelte'
  import { Square } from 'lucide-svelte'

  interface Props {
    compact?: boolean
  }

  let { compact = false }: Props = $props()
  const player = TikTokPlayer.getInstance()
</script>

<button
  type="button"
  onclick={() => player.stop()}
  disabled={player.playbackState === 'stopped'}
  class="player-btn {compact ? 'min-h-8 min-w-8 p-1.5' : ''}"
  aria-label="Stop narration"
  title="Stop narration"
>
  <Square size={compact ? 14 : 16} aria-hidden="true" />
</button>
