<div class="reader-page min-h-screen bg-field pb-12" role="status" aria-label="Loading chapter">
  <p class="sr-only">Loading chapter…</p>

  <div class="sticky top-16 z-30 border-b border-line bg-band text-on-band" aria-hidden="true">
    <div
      class="mx-auto flex h-12 max-w-5xl items-center justify-between gap-1 px-2 sm:gap-2 sm:px-4 lg:px-6"
    >
      <div class="skeleton h-5 w-16 opacity-30"></div>
      <div class="skeleton hidden h-3 w-56 opacity-30 md:block"></div>
      <div class="skeleton h-5 w-28 opacity-30"></div>
    </div>
  </div>

  <div class="mx-auto max-w-5xl px-3 pt-5 sm:px-6 sm:pt-8">
    <div
      class="reader-sheet mx-auto max-w-[860px] overflow-hidden rounded-[2px] border"
      style="border-color: var(--reader-rule);"
      aria-hidden="true"
    >
      <header
        class="border-b px-5 pt-6 pb-5 sm:px-10 sm:pt-8 sm:pb-6"
        style="border-color: var(--reader-rule);"
      >
        <div class="mx-auto max-w-[68ch]">
          <div class="skeleton h-[14px] w-32"></div>
          <div class="mt-2.5 flex items-end gap-4">
            <div class="skeleton h-[50px] w-16"></div>
            <div class="min-w-0 flex-1 pb-0.5">
              <div class="skeleton h-[14px] w-24"></div>
              <div class="skeleton mt-1 h-[38px] w-3/4"></div>
            </div>
          </div>
        </div>
      </header>

      <div class="px-5 py-7 sm:px-10 sm:py-9">
        <div class="mx-auto max-w-[68ch] space-y-4">
          {#each { length: 10 } as _, index (index)}
            <div class="skeleton h-4 w-full" class:opacity-70={index % 3 === 2}></div>
          {/each}
        </div>
      </div>
    </div>
  </div>
</div>
