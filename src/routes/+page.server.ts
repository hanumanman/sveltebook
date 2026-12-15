import { getAllNovels, getUserProgress } from '$lib/server/db/queries/select'

import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ locals }) => {
  const novels = await getAllNovels()
  const progress = locals.user ? await getUserProgress(locals.user.id) : []

  return { novels, progress }
}
