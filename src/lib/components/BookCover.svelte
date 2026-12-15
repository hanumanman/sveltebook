<script lang="ts">
  import { cn } from '$lib/utils'

  type Size = 'sm' | 'md' | 'lg' | 'hero'

  interface Props {
    title: string
    author: string
    imageLink?: string | null
    genres?: string[]
    size?: Size
    class?: string
  }

  let { title, author, imageLink, genres = [], size = 'md', class: className }: Props = $props()

  let failed = $state(false)

  $effect(() => {
    const link = imageLink
    if (link) failed = false
  })

  const tone = $derived.by(() => {
    let hash = 2166136261
    for (const character of title + (genres[0] ?? '')) {
      hash ^= character.codePointAt(0) ?? 0
      hash = Math.imul(hash, 16777619)
    }
    return (hash >>> 0) % 4
  })

  const paddingClasses: Record<Size, string> = {
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-5 sm:p-6',
    hero: 'p-3 sm:p-5 md:p-8'
  }

  const titleClasses: Record<Size, string> = {
    sm: 'text-sm leading-[1.02] line-clamp-4',
    md: 'text-lg leading-[1.02] sm:text-2xl sm:leading-[0.96] md:text-[1.7rem] line-clamp-5',
    lg: 'text-2xl leading-[0.98] sm:text-4xl sm:leading-[0.95] line-clamp-5',
    hero: 'text-2xl leading-[0.98] sm:text-4xl sm:leading-[0.93] md:text-5xl lg:text-[3.4rem] line-clamp-5'
  }

  const authorClasses: Record<Size, string> = {
    sm: 'hidden',
    md: 'text-[10px]',
    lg: 'text-[11px]',
    hero: 'hidden text-xs sm:block'
  }
</script>

<div
  class={cn(
    'relative aspect-[2/3] w-full overflow-hidden border-2 border-ink bg-paper-200',
    className
  )}
>
  <div
    class={cn(
      'absolute inset-0 flex flex-col justify-between',
      `cover-tone-${tone}`,
      paddingClasses[size]
    )}
    aria-hidden={imageLink && !failed ? 'true' : undefined}
  >
    <span
      class="font-label text-[9px] font-semibold tracking-[0.16em] uppercase opacity-80"
      aria-hidden="true">Blackbook</span
    >
    <span class={cn('font-display font-extrabold tracking-[-0.04em]', titleClasses[size])}>
      {title}
    </span>
    <div class="min-w-0">
      <span class="mb-1.5 block h-[2px] w-8 bg-current opacity-60" aria-hidden="true"></span>
      <span
        class={cn(
          'block truncate font-label font-semibold tracking-[0.1em] uppercase',
          authorClasses[size]
        )}
      >
        {author}
      </span>
    </div>
  </div>

  {#if imageLink && !failed}
    <img
      src={imageLink}
      alt={`Cover of ${title}`}
      class="absolute inset-0 h-full w-full object-cover"
      loading="lazy"
      onerror={() => {
        failed = true
      }}
    />
  {/if}
</div>
