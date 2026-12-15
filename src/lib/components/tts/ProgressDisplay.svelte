<script lang="ts">
  import TikTokPlayer from '$lib/services/tiktokPlayer.svelte'
  import { cn } from '$lib/utils'

  interface Props {
    compact?: boolean
    class?: string
  }

  let { compact = false, class: className }: Props = $props()
  const player = TikTokPlayer.getInstance()

  const progressPercentage = $derived.by(() => {
    const currentChunk = player.getCurrentChunkNumber
    const totalChunks = player.getTotalChunks
    return totalChunks > 0 ? (currentChunk / totalChunks) * 100 : 0
  })
</script>

<div
  class={cn('w-full overflow-hidden bg-[var(--reader-rule)]', compact ? 'h-1.5' : 'h-2', className)}
  role="progressbar"
  aria-valuenow={progressPercentage}
  aria-valuemin="0"
  aria-valuemax="100"
  aria-label="Playback progress"
>
  <div
    class="h-full bg-[var(--reader-accent)] transition-all duration-300 ease-out"
    style="width: {progressPercentage}%;"
  ></div>
</div>
