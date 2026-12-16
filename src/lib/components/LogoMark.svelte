<script lang="ts">
  interface Props {
    class?: string
  }

  let { class: className }: Props = $props()
</script>

<svg viewBox="0 0 32 32" class={className} aria-hidden="true" focusable="false">
  <path
    fill="var(--color-band)"
    d="M2 0h20L32 10v20a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2A2 2 0 0 1 2 0Z"
  />
  <path fill="#e9e0cb" d="M22 0 32 10H22V0Z" />
  <path
    fill="var(--color-on-band)"
    fill-rule="evenodd"
    d="M4 6.5h11.8c3.8 0 6 1.8 6 5 0 1.9-.9 3.2-2.5 3.9 2.2.6 3.5 2.3 3.5 4.7 0 4.1-2.5 6.4-6.5 6.4H4V6.5Zm5 4.2v3.8h5.6c1.3 0 2-.6 2-1.9s-.7-1.9-2-1.9H9Zm0 7.6v4.8h6.4c1.5 0 2.3-.8 2.3-2.4s-.8-2.4-2.3-2.4H9Z"
  />
</svg>
