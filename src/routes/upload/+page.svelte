<script lang="ts">
  import { enhance } from '$app/forms'
  import { invalidateAll } from '$app/navigation'
  import Button from '$lib/components/Button.svelte'
  import {
    AlertCircle,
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

<section class="border-b-2 border-ink bg-vermilion-500 text-paper-50">
  <div class="mx-auto max-w-3xl px-4 pt-7 pb-6 sm:px-6 sm:pt-9 sm:pb-8">
    <h1 class="font-display text-4xl leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-5xl">
      Manage the shelf
    </h1>
    <p class="mt-2 max-w-xl font-reading text-base leading-relaxed text-paper-50">
      Add a novel, then upload or update its chapters from a plain text file.
    </p>
  </div>
</section>

<div class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
  <div class="mb-6 flex gap-2 border-b-2 border-ink pb-4">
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
      class="mb-6 flex items-start gap-3 border-2 border-ink p-4 {statusKind === 'success'
        ? 'bg-pine-100 text-pine-700'
        : 'bg-vermilion-100 text-vermilion-700'}"
      role={statusKind === 'error' ? 'alert' : 'status'}
    >
      {#if statusKind === 'success'}
        <CheckCircle2 size={20} class="mt-0.5 shrink-0" aria-hidden="true" />
      {:else}
        <AlertCircle size={20} class="mt-0.5 shrink-0" aria-hidden="true" />
      {/if}
      <p class="font-reading text-sm leading-relaxed font-medium">{uploadStatus}</p>
    </div>
  {/if}

  {#if mode === 'upload'}
    <section
      class="border-2 border-ink bg-paper-50 p-5 shadow-paper sm:p-7"
      aria-labelledby="upload-heading"
    >
      <h2 id="upload-heading" class="font-display text-2xl font-extrabold tracking-[-0.03em]">
        Upload or update chapters
      </h2>
      <p class="mt-1 font-reading text-sm leading-relaxed text-ink-soft">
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
          <label for="novelId" class="label-caps block text-ink">Select novel</label>
          <select
            id="novelId"
            name="novelId"
            bind:value={selectedNovelId}
            class="field mt-2"
            required
          >
            <option value="" disabled>Choose a book</option>
            {#each data.novels as novel (novel.id)}
              <option value={String(novel.id)}>{novel.novel_name} (ID: {novel.id})</option>
            {/each}
          </select>
        </div>

        <div>
          <p class="label-caps text-ink">Text file</p>
          <div class="mt-2">
            <Dropzone
              id="file-upload"
              on:drop={handleFilesSelect}
              accept=".txt"
              containerClasses="flex min-h-44 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-ink/40 bg-paper-100 px-4 py-8 text-center transition-colors hover:border-ink hover:bg-paper-200"
              disableDefaultStyles={true}
            >
              {#if file}
                <FileText size={28} strokeWidth={1.8} class="text-pine-600" aria-hidden="true" />
                <p class="mt-3 font-display text-base font-bold break-all text-ink">{file.name}</p>
                <p class="mt-1 font-label text-xs font-semibold text-ink-muted tabular-nums">
                  {(file.size / 1024).toFixed(2)} KB
                </p>
                <p
                  class="mt-3 font-label text-xs font-semibold tracking-[0.08em] text-ink uppercase underline decoration-2 underline-offset-4"
                >
                  Choose another file
                </p>
              {:else}
                <UploadCloud
                  size={30}
                  strokeWidth={1.8}
                  class="text-ink-muted"
                  aria-hidden="true"
                />
                <p class="mt-3 font-display text-base font-bold text-ink">
                  Drop a .txt file here, or click to choose
                </p>
                <p class="mt-1 font-reading text-sm text-ink-soft">
                  Chapters use headings like “Chương 1: Title”.
                </p>
              {/if}
            </Dropzone>
          </div>
        </div>

        {#if parsedChapters.length > 0}
          <div class="border-2 border-ink bg-paper-100 p-4">
            <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 class="font-display text-lg font-extrabold tracking-[-0.02em]">File preview</h3>
              <p class="font-label text-xs font-semibold text-ink-muted tabular-nums">
                {parsedChapters.length}
                {parsedChapters.length === 1 ? 'chapter' : 'chapters'} found
              </p>
            </div>
            <div class="mt-3 max-h-44 overflow-y-auto border-t border-ink/20">
              {#each parsedChapters.slice(0, 10) as chapter (chapter.number)}
                <div class="flex items-baseline gap-3 border-b border-ink/15 py-2 last:border-0">
                  <span
                    class="w-8 shrink-0 font-display text-sm font-extrabold text-ink-muted tabular-nums"
                  >
                    {chapter.number}
                  </span>
                  <span class="truncate font-reading text-sm text-ink">{chapter.title}</span>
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
              <Loader2 size={17} class="animate-spin" aria-hidden="true" />
              Processing…
            {:else}
              <UploadCloud size={17} aria-hidden="true" />
              Upload chapters
            {/if}
          </Button>
        </div>
      </form>
    </section>
  {:else}
    <section
      class="border-2 border-ink bg-paper-50 p-5 shadow-paper sm:p-7"
      aria-labelledby="create-heading"
    >
      <h2 id="create-heading" class="font-display text-2xl font-extrabold tracking-[-0.03em]">
        Create a novel
      </h2>
      <p class="mt-1 font-reading text-sm leading-relaxed text-ink-soft">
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
            <label for="name" class="label-caps block text-ink">Novel title</label>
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
            <label for="author" class="label-caps block text-ink">Author</label>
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
          <label for="description" class="label-caps block text-ink">Description</label>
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
            <label for="genre" class="label-caps block text-ink">Genre</label>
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
            <label for="image" class="label-caps block text-ink">Cover image URL</label>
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
            <BookPlus size={17} aria-hidden="true" />
            Create novel
          </Button>
        </div>
      </form>
    </section>
  {/if}
</div>
