<script lang="ts">
  import { browser } from '$app/environment'
  import { goto } from '$app/navigation'
  import SpeechPlayer from '$lib/services/speechPlayer.svelte'
  import { getLocalStorageItem } from '$lib/utils/localStorage'

  import FullPlayer from './FullPlayer.svelte'
  import MiniPlayer from './MiniPlayer.svelte'
  import type { PlayerTheme } from './theme'

  interface Props {
    text: string
    nextPageUrl?: string
    theme: PlayerTheme
  }

  let { text, nextPageUrl, theme }: Props = $props()
  const player = SpeechPlayer.getInstance()

  let isInViewport = $state(true)
  let loadedText: string | null = null

  const shouldShowMiniPlayer = $derived(
    !isInViewport &&
      (player.playbackState === 'playing' ||
        player.playbackState === 'paused' ||
        player.playbackState === 'loading')
  )

  function observeIntersection(node: HTMLElement) {
    if (!browser) return {}

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        isInViewport = entry.isIntersecting
      },
      {
        root: null,
        rootMargin: '-50px 0px -50px 0px',
        threshold: 0
      }
    )

    observer.observe(node)

    return {
      destroy() {
        observer.disconnect()
      }
    }
  }

  function startOrTogglePlayback() {
    switch (player.playbackState) {
      case 'playing':
        player.pause()
        break
      case 'paused':
        player.resume()
        break
      case 'stopped': {
        player.play(text, nextPageUrl ? () => goto(nextPageUrl) : undefined)
        break
      }
    }
  }

  $effect(() => {
    if (!browser) return

    function handleKeyPress(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const isTyping =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      const isControl = target?.closest('button, a, select, [role="button"]')

      if (
        event.code === 'Space' &&
        !isTyping &&
        !isControl &&
        !document.querySelector('dialog[open]')
      ) {
        event.preventDefault()
        startOrTogglePlayback()
      }
    }

    window.addEventListener('keydown', handleKeyPress)

    return () => {
      window.removeEventListener('keydown', handleKeyPress)
    }
  })

  $effect(() => {
    if (!browser) return

    const currentText = text
    if (loadedText === currentText) return
    loadedText = currentText

    player.stop()
    if (getLocalStorageItem('speechAutoplay', false, (v) => v === 'true')) {
      player.play(currentText, nextPageUrl ? () => goto(nextPageUrl) : undefined)
    }
  })

  $effect(() => {
    if (!browser) return
    return () => {
      player.stop()
    }
  })
</script>

<div use:observeIntersection class="audio-player-full">
  <FullPlayer {text} {nextPageUrl} {theme} />
</div>

{#if shouldShowMiniPlayer}
  <MiniPlayer {text} {nextPageUrl} {theme} />
{/if}
