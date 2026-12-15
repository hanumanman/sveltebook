<script lang="ts">
  import { getLocalStorageItem, setLocalStorageItem } from '$lib/utils/localStorage'
  import { ChevronDown } from 'lucide-svelte'

  const voices = [
    { id: 'female', name: 'Female' },
    { id: 'male', name: 'Male' }
  ] as const

  interface Props {
    compact?: boolean
  }

  let { compact = false }: Props = $props()

  let isOpen = $state(false)
  let selectedVoice = $state(getLocalStorageItem('tiktokVoice', 'female'))

  function toggleMenu() {
    isOpen = !isOpen
  }

  function setVoice(voiceId: 'male' | 'female') {
    selectedVoice = voiceId
    setLocalStorageItem('tiktokVoice', voiceId)
    isOpen = false
  }

  function handleClickOutside(event: MouseEvent) {
    if (!(event.target as Element).closest('.voice-selector-container')) {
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

<div class="voice-selector-container relative inline-block">
  <button
    type="button"
    onclick={toggleMenu}
    class="player-btn gap-1 {compact ? 'min-h-8 min-w-8 p-1.5' : ''}"
    aria-haspopup="menu"
    aria-expanded={isOpen}
    aria-label={`Narration voice: ${voices.find((voice) => voice.id === selectedVoice)?.name}`}
    title="Narration voice"
  >
    <span class="font-label text-xs font-semibold">
      {voices.find((voice) => voice.id === selectedVoice)?.name}
    </span>
    <ChevronDown size={14} aria-hidden="true" />
  </button>

  {#if isOpen}
    <div class="player-menu" role="menu" aria-label="Voice options">
      {#each voices as voice (voice.id)}
        <button
          type="button"
          onclick={() => setVoice(voice.id)}
          class="player-menu-item"
          role="menuitem"
          aria-current={selectedVoice === voice.id ? 'true' : undefined}
        >
          {voice.name}
        </button>
      {/each}
    </div>
  {/if}
</div>
