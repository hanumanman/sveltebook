<script lang="ts">
  import TikTokPlayer from '$lib/services/tiktokPlayer.svelte'
  import { getLocalStorageItem, setLocalStorageItem } from '$lib/utils/localStorage'
  import { ChevronDown } from 'lucide-svelte'

  const speeds = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0] as const
  const player = TikTokPlayer.getInstance()

  let isOpen = $state(false)
  let currentSpeed = $state(getLocalStorageItem('tiktokPlaybackRate', 1.0, parseFloat))

  function toggleMenu() {
    isOpen = !isOpen
  }

  function setSpeed(speed: number) {
    currentSpeed = speed
    player.setPlaybackRate(speed)
    setLocalStorageItem('tiktokPlaybackRate', speed, String)
    isOpen = false
  }

  function handleClickOutside(event: MouseEvent) {
    if (!(event.target as Element).closest('.speed-menu-container')) {
      isOpen = false
    }
  }

  $effect(() => {
    if (typeof document !== 'undefined') {
      document.addEventListener('click', handleClickOutside)
      return () => {
        document.removeEventListener('click', handleClickOutside)
      }
    }
  })
</script>

<div class="speed-menu-container relative inline-block">
  <button
    type="button"
    onclick={toggleMenu}
    class="player-btn gap-1"
    aria-haspopup="menu"
    aria-expanded={isOpen}
    aria-label={`Playback speed: ${currentSpeed}x`}
    title="Playback speed"
  >
    <span class="font-label text-xs font-semibold tabular-nums">{currentSpeed}x</span>
    <ChevronDown size={14} aria-hidden="true" />
  </button>

  {#if isOpen}
    <div class="player-menu" role="menu" aria-label="Playback speed options">
      {#each speeds as speed (speed)}
        <button
          type="button"
          onclick={() => setSpeed(speed)}
          class="player-menu-item tabular-nums"
          role="menuitem"
          aria-current={currentSpeed === speed ? 'true' : undefined}
        >
          {speed}x
        </button>
      {/each}
    </div>
  {/if}
</div>
