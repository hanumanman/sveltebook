<div
  class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
  role="status"
  aria-live="polite"
  aria-busy="true"
>
  <span class="sr-only">Opening the next page</span>
  <div class="border-2 border-ink/20 bg-paper-50 p-6 sm:p-8">
    <div class="skeleton h-9 w-2/3 max-w-md"></div>
    <div class="skeleton mt-4 h-5 w-1/2 max-w-sm"></div>
  </div>
  <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {#each { length: 3 } as _, index (index)}
      <div>
        <div class="skeleton aspect-[2/3] w-full"></div>
        <div class="skeleton mt-4 h-6 w-3/4"></div>
        <div class="skeleton mt-2 h-4 w-1/2"></div>
      </div>
    {/each}
  </div>
</div>
