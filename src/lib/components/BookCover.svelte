<script lang="ts">
  import { cn } from '$lib/utils'

  type Size = 'sm' | 'md' | 'lg' | 'hero'
  type Tone = 'auto' | 'manila' | 'stock' | 'sheet'

  interface Props {
    title: string
    author: string
    imageLink?: string | null
    genres?: string[]
    size?: Size
    index?: string | number | null
    tone?: Tone
    priority?: boolean
    class?: string
  }

  let {
    title,
    author,
    imageLink,
    genres = [],
    size = 'md',
    index = null,
    tone = 'auto',
    priority = false,
    class: className
  }: Props = $props()

  let failed = $state(false)

  $effect(() => {
    const link = imageLink
    if (link) failed = false
  })

  const toneIndex = $derived.by(() => {
    if (tone === 'manila') return 0
    if (tone === 'stock') return 1
    if (tone === 'sheet') return 2
    let hash = 2166136261
    for (const character of title + (genres[0] ?? '')) {
      hash ^= character.codePointAt(0) ?? 0
      hash = Math.imul(hash, 16777619)
    }
    return (hash >>> 0) % 4
  })

  const toneClasses = [
    'bg-manila text-action',
    'bg-stock text-ink',
    'bg-sheet text-ink',
    'bg-manila text-ink'
  ]

  const paddingClasses: Record<Size, string> = {
    sm: 'p-2',
    md: 'p-3.5',
    lg: 'p-3.5',
    hero: 'p-5 sm:p-6'
  }

  const brandClasses: Record<Size, string> = {
    sm: 'text-[0.45rem] tracking-[0.08em]',
    md: 'text-[0.5rem] tracking-[0.08em]',
    lg: 'text-[0.5rem] tracking-[0.08em]',
    hero: 'text-[0.625rem] tracking-[0.1em]'
  }

  const titleClasses: Record<Size, string> = {
    sm: 'text-[0.875rem] leading-[1.08] line-clamp-5',
    md: 'text-[1.15rem] leading-[1.05] line-clamp-4',
    lg: 'text-[1.25rem] leading-[1.04] line-clamp-5 sm:text-[1.5rem]',
    hero: 'text-[1.9rem] leading-[1.02] sm:text-[2.25rem] line-clamp-5'
  }

  const authorClasses: Record<Size, string> = {
    sm: 'hidden',
    md: 'text-[0.5rem]',
    lg: 'text-[0.5rem]',
    hero: 'text-[0.5625rem]'
  }

  const markVisible: Record<Size, boolean> = {
    sm: false,
    md: false,
    lg: true,
    hero: true
  }
</script>

<div
  class={cn(
    'relative aspect-[2/3] w-full overflow-hidden rounded-[2px] border border-line-strong',
    className
  )}
>
  <div
    class={cn(
      'absolute inset-0 flex flex-col justify-between',
      toneClasses[toneIndex],
      paddingClasses[size]
    )}
    aria-hidden={imageLink && !failed ? 'true' : undefined}
  >
    <span class={cn('font-mono font-medium uppercase opacity-70', brandClasses[size])}>
      Blackbook{index != null ? ` · ${String(index).padStart(2, '0')}` : ''}
    </span>
    <span lang="vi" class={cn('font-display font-semibold tracking-[-0.02em]', titleClasses[size])}>
      {title}
    </span>
    <div class="flex min-w-0 items-end justify-between gap-2">
      <span
        lang="vi"
        class={cn(
          'block min-w-0 truncate font-mono font-medium uppercase opacity-80',
          authorClasses[size]
        )}
      >
        {author}
      </span>
      {#if markVisible[size]}
        <span class="flex shrink-0 gap-[3px] opacity-35" aria-hidden="true">
          <i class="block h-1.5 w-1.5 bg-current"></i>
          <i class="block h-1.5 w-1.5 bg-current"></i>
          <i class="block h-1.5 w-1.5 bg-current"></i>
        </span>
      {/if}
    </div>
  </div>

  {#if imageLink && !failed}
    <img
      src={imageLink}
      alt={`Cover of ${title}`}
      class="absolute inset-0 h-full w-full object-cover"
      width="400"
      height="600"
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : undefined}
      decoding="async"
      referrerpolicy="no-referrer"
      onerror={() => {
        failed = true
      }}
    />
  {/if}
</div>
