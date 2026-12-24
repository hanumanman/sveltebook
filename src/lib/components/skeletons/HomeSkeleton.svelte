<div class="wrap pt-5 pb-12 lg:pt-6 lg:pb-16" role="status" aria-label="Loading catalog">
  <p class="sr-only">Loading catalog…</p>

  <div class="flex items-center justify-between gap-4 border-b border-line pb-2.5">
    <div class="skeleton h-[13px] w-20"></div>
    <div class="skeleton h-[13px] w-36"></div>
  </div>

  <div class="pt-4 lg:pt-5">
    <div class="skeleton h-12 w-full max-w-155"></div>
  </div>

  <hr class="my-5 h-px border-0 bg-line lg:my-6" />

  <div
    class="grid items-start gap-y-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-x-10 xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-x-16"
  >
    <aside
      class="order-1 flex min-h-[262px] flex-col overflow-hidden rounded-xs border border-line-strong bg-stock lg:order-none lg:col-start-2 lg:row-start-1"
      aria-hidden="true"
    >
      <div class="h-[35px] shrink-0 bg-band"></div>
      <div class="flex-1 space-y-3 px-4 py-4 sm:px-5 sm:py-5">
        <div class="skeleton h-6 w-3/4"></div>
        <div class="skeleton h-4 w-1/2"></div>
        <div class="skeleton h-4 w-full"></div>
        <div class="flex flex-col gap-2.5">
          <div class="skeleton h-10 w-48"></div>
          <div class="skeleton h-10 w-44"></div>
        </div>
      </div>
    </aside>

    <div
      class="order-2 grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-6 lg:order-none lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:grid-cols-[148px_minmax(0,1fr)] lg:gap-8"
      aria-hidden="true"
    >
      <div class="skeleton aspect-[2/3] w-32 self-start sm:w-full sm:max-w-37"></div>
      <div class="min-w-0">
        <div class="space-y-2">
          <div class="skeleton h-9 w-4/5"></div>
          <div class="skeleton h-9 w-3/5"></div>
        </div>
        <div class="skeleton mt-1.5 h-5 w-1/3"></div>
        <div class="mt-2.5 space-y-1.5">
          <div class="skeleton h-5 w-full"></div>
          <div class="skeleton h-5 w-11/12"></div>
          <div class="skeleton h-5 w-full"></div>
          <div class="skeleton h-5 w-5/6"></div>
          <div class="skeleton h-5 w-2/3"></div>
        </div>
        <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <div class="skeleton h-5 w-28"></div>
          <div class="skeleton h-5 w-16"></div>
        </div>
        <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <div class="skeleton h-10 w-36"></div>
          <div class="skeleton h-10 w-32"></div>
        </div>
      </div>
    </div>

    <div
      class="order-3 min-h-[162px] min-w-0 border-t border-line pt-4 lg:order-none lg:col-start-2 lg:row-start-2"
      aria-hidden="true"
    >
      <div class="skeleton h-3 w-24"></div>
      <ul class="mt-2">
        {#each { length: 3 } as _, index (index)}
          <li class="flex items-center gap-3 border-t border-line py-2.5">
            <div class="skeleton h-5 w-9 shrink-0"></div>
            <div class="skeleton h-5 flex-1"></div>
            <div class="skeleton h-3 w-3 shrink-0"></div>
          </li>
        {/each}
      </ul>
    </div>
  </div>

  <div class="mt-8 border-b border-line pb-2.5" aria-hidden="true">
    <div class="skeleton h-7 w-32"></div>
  </div>

  <div
    class="mt-4 grid grid-cols-1 gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"
    aria-hidden="true"
  >
    {#each { length: 12 } as _, index (index)}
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
