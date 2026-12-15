<script lang="ts">
  import SpeechPlayer from '$lib/services/speechPlayer.svelte'

  const player = SpeechPlayer.getInstance()
</script>

<label class="block">
  <span class="sr-only">Select narration voice</span>
  <select
    value={player.selectedVoiceURI}
    onchange={(event) => player.setVoice(event.currentTarget.value)}
    disabled={player.availableVoices.length === 0}
    class="h-10 w-full cursor-pointer border-2 border-ink bg-paper-50 px-3 font-label text-xs font-semibold tracking-[0.04em] text-ink disabled:cursor-not-allowed disabled:opacity-50"
  >
    {#if player.availableVoices.length === 0}
      <option value="">No voices available</option>
    {:else}
      {#each player.availableVoices as voice, index (voice.uri + index)}
        <option value={voice.uri}>{voice.name} ({voice.lang})</option>
      {/each}
    {/if}
  </select>
</label>
