<script lang="ts">
  import { cn } from '$lib/utils'

  interface Props {
    value: number
    max: number
    label?: string
    compact?: boolean
    fg?: string
    bg?: string
    accent?: string
    class?: string
  }

  let {
    value,
    max,
    label = 'Reading progress',
    compact = false,
    fg = 'var(--color-ink)',
    bg = 'var(--color-paper-50)',
    accent = 'var(--color-vermilion-500)',
    class: className
  }: Props = $props()

  const safeMax = $derived(Math.max(1, max))
  const clamped = $derived(Math.min(safeMax, Math.max(0, Math.round(value))))

  const tickCount = $derived(Math.min(safeMax, compact ? 26 : 48))

  const tickChapters = $derived.by(() => {
    if (safeMax === 1) return [1]
    const chapters: number[] = []
    for (let i = 0; i < tickCount; i++) {
      const chapter = Math.round((i * (safeMax - 1)) / (tickCount - 1)) + 1
      if (!chapters.includes(chapter)) chapters.push(chapter)
    }
    return chapters.sort((a, b) => a - b)
  })

  function position(chapter: number): number {
    if (safeMax === 1) return 0
    return ((chapter - 1) / (safeMax - 1)) * 100
  }
</script>

<div
  class={cn('relative w-full', compact ? 'h-6' : 'h-9', className)}
  style="--sew-fg: {fg}; --sew-bg: {bg}; --sew-accent: {accent};"
  role="progressbar"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={safeMax}
  aria-valuenow={clamped}
  aria-valuetext={`${clamped} of ${safeMax} ${safeMax === 1 ? 'chapter' : 'chapters'} read`}
>
  <div class="absolute inset-x-2 top-1/2 h-full -translate-y-1/2">
    <div class="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-[var(--sew-accent)]"></div>

    {#each tickChapters as chapter (chapter)}
      {@const isRead = chapter <= clamped}
      <span
        aria-hidden="true"
        class={cn(
          'absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-colors duration-200',
          compact ? 'h-1.5' : 'h-2',
          isRead
            ? 'w-[2px] bg-[var(--sew-fg)]'
            : 'w-[2px] border border-[color-mix(in_srgb,var(--sew-fg)_36%,transparent)] bg-[var(--sew-bg)]'
        )}
        style="left: {position(chapter)}%;"
      ></span>
    {/each}

    {#if clamped > 0}
      <span
        aria-hidden="true"
        class={cn(
          'absolute top-1/2 z-10 border-2 border-[var(--sew-fg)] bg-[var(--sew-accent)] transition-[left] duration-200 ease-out',
          compact ? 'h-2.5 w-2.5' : 'h-3 w-3'
        )}
        style="left: {position(clamped)}%; transform: translate(-50%, -50%) rotate(45deg);"
      ></span>
    {/if}
  </div>
</div>
