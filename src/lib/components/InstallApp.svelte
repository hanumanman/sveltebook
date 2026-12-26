<script lang="ts">
  import { Download } from 'lucide-svelte'
  import { onMount, tick } from 'svelte'

  interface InstallableNavigator extends Navigator {
    install?: () => Promise<unknown>
  }

  interface InstallPromptEvent extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
  }

  let showButton = $state(false)
  let busy = $state(false)
  let statusMessage = $state('')
  let statusEl: HTMLParagraphElement | undefined = $state()
  let deferredPrompt: InstallPromptEvent | null = null

  function isStandalone(): boolean {
    if (typeof window === 'undefined') return false
    const standaloneMedia = window.matchMedia('(display-mode: standalone)').matches
    const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
    return standaloneMedia || iosStandalone
  }

  async function focusStatusAndHide(message: string) {
    statusMessage = message
    await tick()
    statusEl?.focus()
    showButton = false
  }

  async function handleInstall() {
    if (busy) return
    const installableNavigator = navigator as InstallableNavigator

    if (typeof installableNavigator.install === 'function') {
      busy = true
      try {
        // Call install() directly in the click handler so transient user activation is kept.
        await installableNavigator.install()
        await focusStatusAndHide('Blackbook was installed or opened.')
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          statusMessage = 'Installation was canceled or could not complete.'
        } else {
          statusMessage = 'Installation could not start.'
          console.error(error)
        }
      } finally {
        busy = false
      }
      return
    }

    const promptEvent = deferredPrompt
    if (!promptEvent) return
    deferredPrompt = null
    busy = true

    try {
      await promptEvent.prompt()
      const { outcome } = await promptEvent.userChoice
      const message =
        outcome === 'accepted' ? 'Blackbook was installed.' : 'Installation was canceled.'

      if (deferredPrompt) {
        statusMessage = message
      } else {
        await focusStatusAndHide(message)
      }
    } catch (error) {
      statusMessage = 'Installation could not start.'
      console.error(error)
    } finally {
      busy = false
    }
  }

  onMount(() => {
    const installableNavigator = navigator as InstallableNavigator
    const supportsModernInstall = typeof installableNavigator.install === 'function'

    if (isStandalone()) return
    if (supportsModernInstall) showButton = true

    const handleBeforeInstallPrompt = (event: Event) => {
      const promptEvent = event as InstallPromptEvent
      promptEvent.preventDefault()
      deferredPrompt = promptEvent
      if (!supportsModernInstall && !isStandalone()) showButton = true
    }

    const handleAppInstalled = () => {
      deferredPrompt = null
      if (showButton) {
        void focusStatusAndHide('Blackbook was installed.')
      } else {
        statusMessage = 'Blackbook was installed.'
      }
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  })
</script>

{#if showButton || statusMessage}
  <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
    {#if showButton}
      <button
        type="button"
        class="link-quiet cursor-pointer border-0 bg-transparent p-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        onclick={handleInstall}
        aria-disabled={busy ? 'true' : undefined}
        aria-busy={busy}
      >
        <Download size={13} aria-hidden="true" />
        {busy ? 'Installing…' : 'Install app'}
      </button>
    {/if}
    {#if statusMessage}
      <p
        bind:this={statusEl}
        role="status"
        aria-live="polite"
        tabindex="-1"
        class="font-ui text-xs leading-snug text-ink-muted"
      >
        {statusMessage}
      </p>
    {/if}
  </div>
{/if}
