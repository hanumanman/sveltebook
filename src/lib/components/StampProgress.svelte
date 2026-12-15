<script lang="ts">
  import { cn } from '$lib/utils'

  interface Props {
    value: number
    max: number
    label?: string
    compact?: boolean
    showNumbers?: boolean
    tone?: 'paper' | 'reader'
    class?: string
  }

  let {
    value,
    max,
    label = 'Reading progress',
    compact = false,
    showNumbers = true,
    tone = 'paper',
    class: className
  }: Props = $props()

  const MAX_CELLS = 34

  const safeMax = $derived(Math.max(1, Math.round(max || 0)))
  const clamped = $derived(Math.min(safeMax, Math.max(0, Math.round(value || 0))))
  const cellCount = $derived(Math.min(safeMax, MAX_CELLS))
  const windowed = $derived(safeMax > MAX_CELLS)

  const firstCell = $derived.by(() => {
    if (!windowed) return 1
    const half = Math.floor(MAX_CELLS / 2)
    return Math.min(Math.max(1, clamped - half), safeMax - MAX_CELLS + 1)
  })

  const cells = $derived(Array.from({ length: cellCount }, (_, index) => firstCell + index))

  const columns = $derived.by(() => {
    if (cellCount <= 1) return 1
    if (cellCount <= 17) return cellCount
    return Math.ceil(cellCount / 2)
  })

  const percent = $derived(safeMax <= 1 ? 0 : Math.round((clamped / safeMax) * 100))
  const showCellNumbers = $derived(showNumbers && !compact && safeMax <= 99)

  const valueText = $derived.by(() => {
    if (clamped === 0) return `No chapters read yet of ${safeMax}`
    if (clamped === safeMax) return `Chapter ${safeMax} of ${safeMax}`
    return `Chapter ${clamped} of ${safeMax}`
  })
</script>

{#if max > 0}
  <div
    class={cn(
      'stamp-progress',
      compact && 'is-compact',
      tone === 'reader' && 'is-reader',
      windowed && 'is-windowed',
      className
    )}
    style="--stamp-cols: {columns}; --stamp-percent: {percent}%;"
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={safeMax}
    aria-valuenow={clamped}
    aria-valuetext={valueText}
    title={windowed
      ? `Showing chapters ${cells[0]}–${cells[cells.length - 1]} of ${safeMax}`
      : undefined}
  >
    {#if windowed}
      <div class="stamp-rail" aria-hidden="true"><span></span></div>
    {/if}
    <div class="stamp-grid" aria-hidden="true">
      {#each cells as chapter (chapter)}
        <span
          class={cn(
            'stamp-cell',
            chapter < clamped && 'is-read',
            chapter === clamped && clamped > 0 && 'is-current'
          )}
        >
          {#if showCellNumbers}{chapter}{/if}
        </span>
      {/each}
    </div>
    {#if windowed}
      <span class="sr-only">
        Showing chapters {cells[0]}–{cells[cells.length - 1]} of {safeMax}.
      </span>
    {/if}
  </div>
{/if}

<style>
  .stamp-progress {
    --stamp-read: var(--color-read);
    --stamp-read-text: var(--color-read-text);
    --stamp-due: var(--color-due);
    --stamp-due-bg: var(--color-due-bg);
    --stamp-due-border: var(--color-due-border);
    --stamp-cell: var(--color-cell);
    --stamp-cell-border: var(--color-cell-border);
    --stamp-cell-text: var(--color-cell-text);
    width: 100%;
  }

  .stamp-progress.is-reader {
    --stamp-read: var(--reader-fg);
    --stamp-read-text: var(--reader-bg);
    --stamp-due: var(--reader-accent);
    --stamp-due-bg: var(--reader-bg);
    --stamp-due-border: var(--reader-accent);
    --stamp-cell: var(--reader-bg);
    --stamp-cell-border: var(--reader-rule);
    --stamp-cell-text: var(--reader-muted);
  }

  .stamp-rail {
    max-width: 28rem;
    height: 2px;
    margin-bottom: 5px;
    overflow: hidden;
    background: var(--stamp-cell-border);
  }

  .stamp-rail span {
    display: block;
    height: 100%;
    width: var(--stamp-percent);
    background: var(--stamp-read);
    transition: width 200ms ease;
  }

  .stamp-grid {
    display: grid;
    max-width: 28rem;
    grid-template-columns: repeat(var(--stamp-cols), minmax(0, 1.5rem));
    gap: 4px;
  }

  .stamp-cell {
    display: grid;
    height: 1.125rem;
    place-items: center;
    border: 1px solid var(--stamp-cell-border);
    border-radius: 1px;
    background-color: var(--stamp-cell);
    color: var(--stamp-cell-text);
    font-family: var(--font-mono);
    font-size: 0.5rem;
    font-variant-numeric: tabular-nums;
    font-weight: 500;
    line-height: 1;
    transition:
      background-color 200ms ease,
      border-color 200ms ease,
      color 200ms ease;
  }

  .stamp-cell.is-read {
    border-color: var(--stamp-read);
    background-color: var(--stamp-read);
    color: var(--stamp-read-text);
  }

  .stamp-cell.is-current {
    border: 2px solid var(--stamp-due-border);
    background-color: var(--stamp-due-bg);
    color: var(--stamp-due);
    font-weight: 700;
  }

  .is-compact .stamp-rail {
    height: 1px;
    margin-bottom: 4px;
  }

  .is-compact .stamp-grid {
    gap: 3px;
  }

  .is-compact .stamp-cell {
    height: 0.75rem;
    font-size: 0;
  }

  .is-compact .stamp-cell.is-current {
    border-width: 2px;
  }

  @media (max-width: 420px) {
    .stamp-grid {
      gap: 3px;
    }

    .stamp-cell {
      height: 1rem;
      font-size: 0.4375rem;
    }

    .is-compact .stamp-cell {
      height: 0.625rem;
    }
  }
</style>
