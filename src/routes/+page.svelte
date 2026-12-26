<script lang="ts">
  import { page } from '$app/state'
  import LoadError from '$lib/components/LoadError.svelte'
  import HomeSkeleton from '$lib/components/skeletons/HomeSkeleton.svelte'
  import { SITE_NAME, buildCanonicalUrl, buildWebsiteJsonLd, serializeJsonLd } from '$lib/utils/seo'

  import type { PageProps } from './$types'
  import HomeContent from './HomeContent.svelte'

  let { data }: PageProps = $props()

  const metaTitle = 'Blackbook · Find your next installment'
  const metaDescription =
    'Browse serialized novels, resume your saved chapter, and read comfortably on any screen.'
  const canonicalUrl = $derived(buildCanonicalUrl(page.url.origin, '/'))
  const jsonLd = $derived(
    serializeJsonLd(
      buildWebsiteJsonLd({
        name: SITE_NAME,
        url: canonicalUrl,
        description: metaDescription
      })
    )
  )
</script>

<svelte:head>
  <title>{metaTitle}</title>
  <meta name="description" content={metaDescription} />
  <link rel="canonical" href={canonicalUrl} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:title" content={metaTitle} />
  <meta property="og:description" content={metaDescription} />
  <meta property="og:url" content={canonicalUrl} />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content={metaTitle} />
  <meta name="twitter:description" content={metaDescription} />
  <svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

{#await data.content}
  <HomeSkeleton />
{:then content}
  <HomeContent {content} session={data.session} />
{:catch}
  <LoadError message="Could not load the catalog." />
{/await}
