<script lang="ts">
  import { cn } from '$lib/utils'
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'

  type Variant = 'primary' | 'secondary' | 'ink' | 'ghost'
  type Size = 'sm' | 'md' | 'lg'

  type ButtonProps = HTMLButtonAttributes & {
    children: Snippet<[]>
    variant?: Variant
    size?: Size
  }

  let {
    children,
    class: className,
    variant = 'primary',
    size = 'md',
    type = 'button',
    ...props
  }: ButtonProps = $props()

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

<button {type} class={cn('btn', variantClasses[variant], sizeClasses[size], className)} {...props}>
  {@render children()}
</button>
