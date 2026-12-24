<script lang="ts">
  import { enhance } from '$app/forms'
  import { invalidateAll } from '$app/navigation'
  import Button from '$lib/components/Button.svelte'
  import {
    AlertCircle,
    ArrowLeft,
    BookPlus,
    CheckCircle2,
    FileText,
    Loader2,
    UploadCloud
  } from 'lucide-svelte'
  import Dropzone from 'svelte-file-dropzone'

  import type { PageData } from './$types'

  export let data: PageData

  let mode: 'upload' | 'create' = 'upload'
  let selectedNovelId = ''
  let text = ''
  let file: File | undefined
  let parsedChapters: { number: string; title: string }[] = []
  let isUploading = false
  let uploadStatus = ''
  let statusKind: 'success' | 'error' = 'success'

  function handleFilesSelect(e: CustomEvent) {
    const { acceptedFiles } = e.detail
    if (!acceptedFiles || acceptedFiles.length === 0) return

    file = acceptedFiles[0]
    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result
      if (typeof result === 'string') {
        text = result
        parseChapters(text)
      }
    }
    if (file) {
      reader.readAsText(file)
    }
  }

  function parseChapters(content: string) {
    const chapterRegex = /(?:CHƯƠNG|Chương) (\d+):\s*([^\n]+)/g
    const chapters = []
    let match
    while ((match = chapterRegex.exec(content)) !== null) {
      chapters.push({
        number: match[1],
        title: match[2].trim()
      })
    }
    parsedChapters = chapters
  }

  function handleCreateResult({ result }: { result: unknown }) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = result as any
    if (res.type === 'success') {
      statusKind = 'success'
      uploadStatus = 'Novel created successfully. You can now upload chapters.'
      invalidateAll().then(() => {
        if (res.data?.novelId) {
          selectedNovelId = res.data.novelId.toString()
          mode = 'upload'
        }
      })
    }
  }

  function handleUploadResult({ result }: { result: unknown }) {
    isUploading = false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = result as any
    if (res.type === 'success') {
      statusKind = 'success'
      uploadStatus = 'Chapters uploaded or updated successfully.'
    } else {
      statusKind = 'error'
      uploadStatus = 'Could not upload chapters. Check the file and try again.'
    }
  }
</script>

<svelte:head>
  <title>Manage the shelf · Blackbook</title>
  <meta name="description" content="Create novels and upload chapters to Blackbook." />
</svelte:head>

<div class="wrap pt-5 pb-12 lg:pt-6 lg:pb-16">
  <div class="flex items-center justify-between gap-4 border-b border-line pb-2.5">
    <a
      href="/"
      class="meta-mono inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-stamp"
    >
      <ArrowLeft size={13} aria-hidden="true" />
      Catalog
    </a>
    <span class="meta-mono text-ink-muted">Shelf management</span>
  </div>

  <div class="mx-auto mt-7 max-w-3xl">
    <h1
      class="font-display text-[2.25rem] leading-[1] font-semibold tracking-[-0.03em] sm:text-[2.75rem]"
    >
      Manage the shelf
    </h1>
    <p class="mt-2 max-w-[55ch] font-reading text-[1.0625rem] leading-[1.55] text-ink-soft">
      Add a novel, then upload or update its chapters from a plain text file.
    </p>

    <div class="mt-6 flex gap-2 border-b border-line pb-4">
      <button
        type="button"
        class="btn {mode === 'upload' ? 'btn-ink' : 'btn-secondary'}"
        onclick={() => {
          mode = 'upload'
          uploadStatus = ''
        }}
        aria-pressed={mode === 'upload'}
      >
        Upload chapters
      </button>
      <button
        type="button"
        class="btn {mode === 'create' ? 'btn-ink' : 'btn-secondary'}"
        onclick={() => {
          mode = 'create'
          uploadStatus = ''
        }}
        aria-pressed={mode === 'create'}
      >
        Create novel
      </button>
    </div>

    {#if uploadStatus}
      <div
        class="mt-5 flex items-start gap-3 rounded-[2px] border p-4 {statusKind === 'success'
          ? 'border-success/40 bg-success-bg text-success'
          : 'border-due/40 bg-error-bg text-error'}"
        role={statusKind === 'error' ? 'alert' : 'status'}
      >
        {#if statusKind === 'success'}
          <CheckCircle2 size={18} class="mt-0.5 shrink-0" aria-hidden="true" />
        {:else}
          <AlertCircle size={18} class="mt-0.5 shrink-0" aria-hidden="true" />
        {/if}
        <p class="font-reading text-sm leading-relaxed font-medium">{uploadStatus}</p>
      </div>
    {/if}

    {#if mode === 'upload'}
      <section
        class="mt-5 rounded-[2px] border border-line-strong bg-sheet p-5 sm:p-7"
        aria-labelledby="upload-heading"
      >
        <h2
          id="upload-heading"
          class="font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.02em]"
        >
          Upload or update chapters
        </h2>
        <p class="mt-1.5 font-reading text-sm leading-relaxed text-ink-soft">
          Existing chapter numbers are updated. New chapter numbers are added.
        </p>

        <form
          action="?/update"
          method="POST"
          use:enhance={() => {
            isUploading = true
            uploadStatus = ''
            return handleUploadResult
          }}
          class="mt-6 flex flex-col gap-6"
        >
          <div>
            <label for="novelId" class="label-caps block text-ink-soft">Select novel</label>
            <select
              id="novelId"
              name="novelId"
              bind:value={selectedNovelId}
              class="field mt-2"
              required
            >
              <option value="" disabled>Choose a book</option>
              {#await data.novels}
                <option value="" disabled>Loading novels…</option>
              {:then novels}
                {#each novels as novel (novel.id)}
                  <option lang="vi" value={String(novel.id)}
                    >{novel.novel_name} (ID: {novel.id})</option
                  >
                {/each}
              {:catch}
                <option value="" disabled>Could not load novels</option>
              {/await}
            </select>
          </div>

          <div>
            <p class="label-caps text-ink-soft">Text file</p>
            <div class="mt-2">
              <Dropzone
                id="file-upload"
                on:drop={handleFilesSelect}
                accept=".txt"
                containerClasses="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-[2px] border border-dashed border-line-strong bg-field px-4 py-7 text-center transition-colors hover:border-ink-muted hover:bg-hover"
                disableDefaultStyles={true}
              >
                {#if file}
                  <FileText size={26} strokeWidth={1.7} class="text-stamp" aria-hidden="true" />
                  <p class="mt-3 font-display text-base font-semibold break-all text-ink">
                    {file.name}
                  </p>
                  <p class="meta-mono mt-1.5 text-ink-muted">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                  <p
                    class="mt-3 font-label text-[0.6875rem] font-semibold tracking-[0.08em] text-stamp uppercase underline decoration-1 underline-offset-4"
                  >
                    Choose another file
                  </p>
                {:else}
                  <UploadCloud
                    size={28}
                    strokeWidth={1.7}
                    class="text-ink-muted"
                    aria-hidden="true"
                  />
                  <p class="mt-3 font-display text-base font-semibold text-ink">
                    Drop a .txt file here, or click to choose
                  </p>
                  <p class="mt-1.5 font-reading text-sm text-ink-soft">
                    Chapters use headings like “Chương 1: Title”.
                  </p>
                {/if}
              </Dropzone>
            </div>
          </div>

          {#if parsedChapters.length > 0}
            <div class="rounded-[2px] border border-line bg-field p-4">
              <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 class="font-display text-lg leading-tight font-semibold tracking-[-0.01em]">
                  File preview
                </h3>
                <p class="meta-mono text-ink-muted tabular-nums">
                  {parsedChapters.length}
                  {parsedChapters.length === 1 ? 'chapter' : 'chapters'} found
                </p>
              </div>
              <div class="mt-3 max-h-44 overflow-y-auto border-t border-line">
                {#each parsedChapters.slice(0, 10) as chapter (chapter.number)}
                  <div class="flex items-baseline gap-3 border-b border-line py-2 last:border-0">
                    <span
                      class="w-7 shrink-0 font-mono text-[0.6875rem] font-medium text-stamp tabular-nums"
                    >
                      {chapter.number}
                    </span>
                    <span lang="vi" class="truncate font-reading text-sm text-ink">
                      {chapter.title}
                    </span>
                  </div>
                {/each}
                {#if parsedChapters.length > 10}
                  <p class="py-2 font-reading text-sm text-ink-muted italic">
                    …and {parsedChapters.length - 10} more
                  </p>
                {/if}
              </div>
            </div>
          {/if}

          <textarea class="hidden" name="text" bind:value={text}></textarea>

          <div class="flex justify-end">
            <Button type="submit" size="lg" disabled={!selectedNovelId || !text || isUploading}>
              {#if isUploading}
                <Loader2 size={16} class="animate-spin" aria-hidden="true" />
                Processing…
              {:else}
                <UploadCloud size={16} aria-hidden="true" />
                Upload chapters
              {/if}
            </Button>
          </div>
        </form>
      </section>
    {:else}
      <section
        class="mt-5 rounded-[2px] border border-line-strong bg-sheet p-5 sm:p-7"
        aria-labelledby="create-heading"
      >
        <h2
          id="create-heading"
          class="font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.02em]"
        >
          Create a novel
        </h2>
        <p class="mt-1.5 font-reading text-sm leading-relaxed text-ink-soft">
          Add the cover and details first. Upload chapters after the novel is created.
        </p>

        <form
          action="?/create_novel"
          method="POST"
          use:enhance={() => {
            return handleCreateResult
          }}
          class="mt-6 flex flex-col gap-5"
        >
          <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label for="name" class="label-caps block text-ink-soft">Novel title</label>
              <input
                type="text"
                id="name"
                name="name"
                class="field mt-2"
                placeholder="e.g. The Great Adventure"
                required
              />
            </div>
            <div>
              <label for="author" class="label-caps block text-ink-soft">Author</label>
              <input
                type="text"
                id="author"
                name="author"
                class="field mt-2"
                placeholder="e.g. John Doe"
                required
              />
            </div>
          </div>

          <div>
            <label for="description" class="label-caps block text-ink-soft">Description</label>
            <textarea
              id="description"
              name="description"
              rows="4"
              class="field mt-2"
              placeholder="Enter a brief description of the novel…"
              required
            ></textarea>
          </div>

          <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label for="genre" class="label-caps block text-ink-soft">Genre</label>
              <input
                type="text"
                id="genre"
                name="genre"
                class="field mt-2"
                placeholder="e.g. Fantasy, Adventure"
                required
              />
            </div>
            <div>
              <label for="image" class="label-caps block text-ink-soft">Cover image URL</label>
              <input
                type="url"
                id="image"
                name="image"
                class="field mt-2"
                placeholder="https://example.com/cover.jpg"
              />
            </div>
          </div>

          <div class="flex justify-end">
            <Button type="submit" size="lg">
              <BookPlus size={16} aria-hidden="true" />
              Create novel
            </Button>
          </div>
        </form>
      </section>
    {/if}
  </div>
</div>
