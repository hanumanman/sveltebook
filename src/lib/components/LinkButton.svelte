<script lang="ts">
  import { cn } from '$lib/utils'
  import type { Snippet } from 'svelte'
  import type { HTMLAnchorAttributes } from 'svelte/elements'

  type Variant = 'primary' | 'secondary' | 'ink' | 'ghost'
  type Size = 'sm' | 'md' | 'lg'

  type LinkButtonProps = HTMLAnchorAttributes & {
    children?: Snippet<[]>
    variant?: Variant
    size?: Size
  }

  let {
    children,
    href = '/',
    class: className,
    variant = 'primary',
    size = 'md',
    ...props
  }: LinkButtonProps = $props()

  const variantClasses: Record<Variant, string> = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ink: 'btn-ink',
    ghost: 'btn-ghost'
  }

  const sizeClasses: Record<Size, string> = {
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg'
  }
</script>

<a {href} class={cn('btn', variantClasses[variant], sizeClasses[size], className)} {...props}>
  {#if children}
    {@render children()}
  {/if}
</a>
