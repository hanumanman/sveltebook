<div class="wrap pt-5 pb-12 lg:pt-6 lg:pb-16" role="status" aria-label="Loading catalog">
  <p class="sr-only">Loading catalog…</p>

  <div class="flex items-center justify-between gap-4 border-b border-line pb-2.5">
    <div class="skeleton h-3 w-20"></div>
    <div class="skeleton h-3 w-36"></div>
  </div>

  <div class="pt-4 lg:pt-5">
    <div class="skeleton h-12 w-full max-w-155"></div>
  </div>

  <hr class="my-5 h-px border-0 bg-line lg:my-6" />

  <div
    class="grid items-start gap-y-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-x-10 xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-x-16"
  >
    <aside
      class="order-1 overflow-hidden rounded-xs border border-line-strong bg-stock lg:order-none lg:col-start-2 lg:row-start-1"
      aria-hidden="true"
    >
      <div class="h-9 bg-band"></div>
      <div class="space-y-3 px-4 py-4 sm:px-5 sm:py-5">
        <div class="skeleton h-6 w-3/4"></div>
        <div class="skeleton h-4 w-1/2"></div>
        <div class="skeleton h-3 w-full"></div>
        <div class="skeleton h-10 w-40"></div>
      </div>
    </aside>

    <div
      class="order-2 grid grid-cols-1 gap-5 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-6 lg:order-none lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:grid-cols-[148px_minmax(0,1fr)] lg:gap-8"
      aria-hidden="true"
    >
      <div class="skeleton aspect-[2/3] w-32 self-start sm:w-full sm:max-w-37"></div>
      <div class="min-w-0 space-y-3">
        <div class="skeleton h-9 w-4/5"></div>
        <div class="skeleton h-4 w-1/3"></div>
        <div class="skeleton h-4 w-full"></div>
        <div class="skeleton h-4 w-5/6"></div>
        <div class="skeleton h-10 w-36"></div>
      </div>
    </div>
  </div>

  <div class="mt-8 border-b border-line pb-2.5" aria-hidden="true">
    <div class="skeleton h-7 w-32"></div>
  </div>

  <div
    class="mt-4 grid grid-cols-1 gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"
    aria-hidden="true"
  >
    {#each { length: 6 } as _, index (index)}
      <div class="flex min-w-0 items-start gap-3.5">
        <div class="skeleton aspect-[2/3] w-21 shrink-0 sm:w-23"></div>
        <div class="min-w-0 flex-1 space-y-2.5">
          <div class="skeleton h-5 w-4/5"></div>
          <div class="skeleton h-3 w-1/2"></div>
          <div class="skeleton h-3 w-2/5"></div>
        </div>
      </div>
    {/each}
  </div>
</div>
