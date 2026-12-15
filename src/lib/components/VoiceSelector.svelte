<script lang="ts">
  import { cn } from '$lib/utils'
  import { getLocalStorageItem, setLocalStorageItem } from '$lib/utils/localStorage'

  const voices = [
    { id: 'female', name: 'Female' },
    { id: 'male', name: 'Male' }
  ] as const

  let selectedVoice = $state(getLocalStorageItem('tiktokVoice', 'female'))

  function handleVoiceChange(voiceId: 'male' | 'female') {
    selectedVoice = voiceId
    setLocalStorageItem('tiktokVoice', voiceId)
  }
</script>

<fieldset class="grid grid-cols-2 gap-2">
  <legend class="sr-only">Select narration voice</legend>
  {#each voices as voice (voice.id)}
    <label
      class={cn(
        'flex cursor-pointer items-center gap-2.5 border-2 px-3 py-2.5 transition-colors',
        selectedVoice === voice.id
          ? 'border-ink bg-ink text-paper-50'
          : 'border-ink/30 bg-paper-50 text-ink hover:bg-paper-100'
      )}
    >
      <input
        type="radio"
        name="voice"
        value={voice.id}
        checked={selectedVoice === voice.id}
        onchange={() => handleVoiceChange(voice.id)}
        class="h-4 w-4 accent-vermilion-500"
      />
      <span class="font-label text-xs font-semibold tracking-[0.08em] uppercase">
        {voice.name}
      </span>
    </label>
  {/each}
</fieldset>
