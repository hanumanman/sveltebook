<script lang="ts">
  interface Props {
    from: number
    to: number
    isRead: boolean
    pending: boolean
    onUndo: () => void
  }

  let { from, to, isRead, pending, onUndo }: Props = $props()

  function pad2(value: number | string): string {
    return String(value).padStart(2, '0')
  }

  const message = $derived(
    `Chapters ${pad2(from)}–${pad2(to)} marked ${isRead ? 'read' : 'unread'}`
  )
</script>

<div
  class="flex flex-wrap items-center gap-1.5 rounded-[2px] border border-line bg-stock px-3 py-1.5 font-ui text-[13px] text-ink"
>
  <span>{message}</span>
  <span aria-hidden="true">·</span>
  <button
    type="button"
    class="hit-area inline-flex h-8 cursor-pointer items-center rounded-[2px] px-2 font-ui text-[13px] font-semibold text-stamp transition-colors hover:bg-hover hover:text-action disabled:cursor-not-allowed disabled:opacity-50"
    disabled={pending}
    onclick={onUndo}
  >
    Undo
  </button>
</div>
