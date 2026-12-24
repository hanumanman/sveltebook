<script lang="ts">
  import LoadError from '$lib/components/LoadError.svelte'
  import HomeSkeleton from '$lib/components/skeletons/HomeSkeleton.svelte'

  import type { PageProps } from './$types'
  import HomeContent from './HomeContent.svelte'

  let { data }: PageProps = $props()
</script>

<svelte:head>
  <title>Blackbook · Find your next installment</title>
  <meta
    name="description"
    content="Browse serialized novels, resume your saved chapter, and read comfortably on any screen."
  />
</svelte:head>

{#await data.content}
  <HomeSkeleton />
{:then content}
  <HomeContent {content} session={data.session} />
{:catch}
  <LoadError message="Could not load the catalog." />
{/await}
