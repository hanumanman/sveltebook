<script lang="ts">
  import SpeechPlayer from '$lib/services/speechPlayer.svelte'
  import { ChevronDown } from 'lucide-svelte'

  interface Props {
    compact?: boolean
  }

  let { compact = false }: Props = $props()
  const player = SpeechPlayer.getInstance()

  let isOpen = $state(false)

  function toggleMenu() {
    isOpen = !isOpen
  }

  function setVoice(voiceURI: string) {
    player.setVoice(voiceURI)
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

<div class="voice-selector-container relative inline-block min-w-0">
  <button
    type="button"
    onclick={toggleMenu}
    disabled={player.availableVoices.length === 0}
    class="player-btn max-w-32 gap-1 {compact ? 'min-h-8 min-w-8 p-1.5' : ''}"
    aria-haspopup="menu"
    aria-expanded={isOpen}
    aria-label={`Narration voice: ${player.selectedVoiceName}`}
    title="Narration voice"
  >
    <span class="font-label text-xs font-semibold truncate">{player.selectedVoiceName}</span>
    <ChevronDown size={14} aria-hidden="true" class="shrink-0" />
  </button>

  {#if isOpen}
    <div class="player-menu" role="menu" aria-label="Voice options">
      {#each player.availableVoices as voice, index (voice.uri + index)}
        <button
          type="button"
          onclick={() => setVoice(voice.uri)}
          class="player-menu-item"
          role="menuitem"
          aria-current={player.selectedVoiceURI === voice.uri ? 'true' : undefined}
        >
          {voice.name} <span class="opacity-60">{voice.lang}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>
