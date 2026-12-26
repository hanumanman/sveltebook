<script lang="ts">
  import { WifiOff } from 'lucide-svelte'
  import { onMount } from 'svelte'

  let offline = $state(false)

  onMount(() => {
    const update = () => {
      offline = navigator.onLine === false
    }

    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)

    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  })
</script>

{#if offline}
  <div
    class="pointer-events-none fixed inset-0 z-40 flex items-end justify-start px-4 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
    role="status"
    aria-live="polite"
  >
    <p
      class="flex max-w-[min(22rem,calc(100vw-2rem))] items-start gap-2 rounded-[2px] border border-line-strong bg-sheet px-3 py-2 font-ui text-xs leading-snug text-ink"
    >
      <WifiOff size={14} class="mt-0.5 shrink-0 text-stamp" aria-hidden="true" />
      <span>You are offline. Saved chapters stay available.</span>
    </p>
  </div>
{/if}
