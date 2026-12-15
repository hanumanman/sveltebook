<script lang="ts">
  import TikTokPlayer from '$lib/services/tiktokPlayer.svelte'

  const player = TikTokPlayer.getInstance()
  const playbackStatus = $derived(player.playbackState)

  let containerWidth = $state(0)
  let animationStarted = $state(false)

  const barWidth = 4
  const barGap = 2

  const barCount = $derived(
    containerWidth > 0 ? Math.floor((containerWidth + barGap) / (barWidth + barGap)) : 5
  )

  $effect(() => {
    if (playbackStatus === 'playing' && !animationStarted) {
      animationStarted = true
    }
  })
</script>

<div
  bind:clientWidth={containerWidth}
  class="flex h-6 w-full items-end justify-center gap-0.5 overflow-hidden"
  role="status"
  aria-live="polite"
  aria-label="Narration status: {playbackStatus}"
>
  {#each { length: barCount } as _, i (i)}
    <div
      class="wave-bar w-1 rounded-full transition-all duration-150"
      class:playing={animationStarted && playbackStatus === 'playing'}
      class:paused={playbackStatus === 'paused' && animationStarted}
      class:loading={playbackStatus === 'loading'}
      style="--delay: {i * 0.1}s; height: {Math.min(
        100,
        Math.max(25, 25 + Math.sin(i * 1.5) * 100)
      )}%;"
    ></div>
  {/each}
</div>

<style>
  .wave-bar {
    background-color: var(--reader-accent, #cf341e);
    transform-origin: bottom;
  }

  @keyframes wave {
    0%,
    100% {
      transform: scaleY(0.3);
    }
    50% {
      transform: scaleY(1);
    }
  }

  .playing {
    animation: wave 0.6s ease-in-out infinite;
    animation-delay: var(--delay);
  }

  .paused {
    transform: scaleY(0.55);
  }

  .loading {
    animation: wave 0.5s ease-in-out infinite alternate;
    animation-delay: var(--delay);
    opacity: 0.45;
  }
</style>
