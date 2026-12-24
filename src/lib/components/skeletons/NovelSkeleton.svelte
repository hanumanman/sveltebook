<div class="wrap pt-5 pb-12 lg:pt-6 lg:pb-16" role="status" aria-label="Loading novel">
  <p class="sr-only">Loading novel…</p>

  <div class="flex items-center justify-between gap-4 border-b border-line pb-2.5">
    <div class="skeleton h-[13px] w-20"></div>
    <div class="skeleton h-[13px] w-24"></div>
  </div>

  <div
    class="mt-7 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[300px_minmax(0,1fr)]"
  >
    <div
      class="mx-auto w-full max-w-[210px] sm:max-w-[240px] lg:sticky lg:top-24 lg:mx-0 lg:max-w-[260px] lg:self-start xl:max-w-[300px]"
      aria-hidden="true"
    >
      <div class="skeleton aspect-[2/3] w-full"></div>
    </div>

    <div class="min-w-0" aria-hidden="true">
      <div class="skeleton h-12 w-4/5"></div>
      <div class="skeleton mt-3 h-5 w-40"></div>
      <div class="mt-3 flex flex-wrap gap-1.5">
        <div class="skeleton h-5 w-16"></div>
        <div class="skeleton h-5 w-20"></div>
      </div>

      <div class="mt-6 border-t border-line pt-4">
        <div class="skeleton h-[30px] w-44"></div>
        <div class="mt-2 space-y-2.5">
          <div class="skeleton h-5 w-full"></div>
          <div class="skeleton h-5 w-11/12"></div>
          <div class="skeleton h-5 w-full"></div>
          <div class="skeleton h-5 w-5/6"></div>
          <div class="skeleton h-5 w-2/3"></div>
        </div>
      </div>

      <div
        class="mt-6 flex h-[208px] flex-col overflow-hidden rounded-[2px] border border-line-strong bg-stock"
      >
        <div class="h-[35px] shrink-0 bg-band"></div>
        <div class="flex-1 space-y-3 px-4 py-4 sm:px-5 sm:py-5">
          <div class="skeleton h-7 w-48"></div>
          <div class="skeleton h-4 w-2/3"></div>
          <div class="skeleton h-4 w-5/6"></div>
          <div class="skeleton h-10 w-44"></div>
        </div>
      </div>
    </div>
  </div>

  <div class="mt-10 border-t border-line pt-5" aria-hidden="true">
    <div class="skeleton h-8 w-36"></div>
    <div class="mt-4 grid grid-cols-1 gap-x-10 md:grid-cols-2">
      {#each { length: 8 } as _, index (index)}
        <div class="flex items-center gap-3 border-b border-line py-2.5">
          <div class="skeleton h-3 w-7 shrink-0"></div>
          <div class="skeleton h-4 flex-1"></div>
        </div>
      {/each}
    </div>
  </div>
</div>
