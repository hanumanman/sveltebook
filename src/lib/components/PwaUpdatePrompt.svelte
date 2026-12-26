<script lang="ts">
  import { dev } from '$app/environment'
  import { RefreshCw } from 'lucide-svelte'
  import { onMount } from 'svelte'

  let updateAvailable = $state(false)
  let updating = $state(false)
  let waitingWorker: ServiceWorker | null = null
  let dismissedWorker: ServiceWorker | null = null
  let reloadRequested = false

  function promptForWorker(worker: ServiceWorker | null | undefined) {
    if (!worker || worker === dismissedWorker) return
    if (!navigator.serviceWorker.controller) return
    waitingWorker = worker
    updateAvailable = true
  }

  function handleControllerChange() {
    if (!reloadRequested) return
    window.location.reload()
  }

  function handleUpdateNow() {
    if (updating) return
    updating = true
    const worker = waitingWorker
    if (!worker) {
      window.location.reload()
      return
    }
    reloadRequested = true
    worker.postMessage({ type: 'SKIP_WAITING' })
  }

  function handleLater() {
    dismissedWorker = waitingWorker
    updateAvailable = false
  }

  onMount(() => {
    if (dev || !('serviceWorker' in navigator)) return

    let registration: ServiceWorkerRegistration | null = null
    let disposed = false

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)

    const showWaiting = () => {
      if (!registration) return
      promptForWorker(registration.waiting)
    }

    const register = async () => {
      try {
        const nextRegistration = await navigator.serviceWorker.register('/service-worker.js')
        if (disposed) return
        registration = nextRegistration
        showWaiting()
        nextRegistration.addEventListener('updatefound', () => {
          const installing = nextRegistration.installing
          if (!installing) return
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              promptForWorker(nextRegistration.waiting ?? installing)
            }
          })
        })
      } catch {
        // Service worker registration is best effort.
      }
    }

    void register()

    const checkForUpdate = () => {
      if (document.visibilityState !== 'visible') return
      if (!navigator.onLine) return
      void registration
        ?.update()
        .then(showWaiting)
        .catch(() => {})
    }

    document.addEventListener('visibilitychange', checkForUpdate)
    window.addEventListener('online', checkForUpdate)

    return () => {
      disposed = true
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
      document.removeEventListener('visibilitychange', checkForUpdate)
      window.removeEventListener('online', checkForUpdate)
    }
  })
</script>

{#if updateAvailable}
  <div
    class="pointer-events-none fixed inset-0 z-50 flex items-end justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))]"
    role="status"
    aria-live="polite"
  >
    <div
      class="pointer-events-auto flex w-full max-w-xl flex-wrap items-center justify-between gap-3 rounded-[2px] border border-line-strong bg-sheet px-4 py-3 text-ink"
    >
      <div class="flex min-w-0 items-center gap-2.5">
        <RefreshCw
          size={16}
          class={updating ? 'shrink-0 animate-spin text-stamp' : 'shrink-0 text-stamp'}
          aria-hidden="true"
        />
        <p class="font-reading text-sm leading-snug">A new version of Blackbook is ready.</p>
      </div>
      <div class="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          class="btn btn-ghost btn-sm px-2"
          onclick={handleLater}
          disabled={updating}
        >
          Later
        </button>
        <button
          type="button"
          class="btn btn-primary btn-sm"
          onclick={handleUpdateNow}
          disabled={updating}
          aria-busy={updating}
        >
          {updating ? 'Updating…' : 'Update now'}
        </button>
      </div>
    </div>
  </div>
{/if}
