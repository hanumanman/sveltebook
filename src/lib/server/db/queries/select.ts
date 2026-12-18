import { and, count, desc, eq, sql } from 'drizzle-orm'

import { db } from '..'
import { chapterReadsTable, chaptersTable, novelsTable, progressTable, usersTable } from '../schema'
import { type TSelectNovel } from '../schema'

export interface INovel extends Omit<TSelectNovel, 'novel_genre'> {
  novel_genre: string[]
  chapter_count: number
}

export async function getAllNovels(): Promise<INovel[]> {
  const [novels, counts] = await Promise.all([
    db.select().from(novelsTable),
    db
      .select({ novel_id: chaptersTable.novel_id, chapter_count: count() })
      .from(chaptersTable)
      .groupBy(chaptersTable.novel_id)
  ])

  return novels.map((novel) => ({
    ...novel,
    novel_genre: novel.novel_genre
      .split(',')
      .map((genre) => genre.trim())
      .filter(Boolean),
    chapter_count: counts.find((row) => row.novel_id === novel.id)?.chapter_count ?? 0
  }))
}

export async function getNovelFromId(id: number) {
  const result = await db.select().from(novelsTable).where(eq(novelsTable.id, id))

  const chapter_count_query = await db
    .select({ count: count() })
    .from(chaptersTable)
    .where(eq(chaptersTable.novel_id, id))
  return { ...result[0], chapter_count: chapter_count_query[0].count }
}

export async function getChapter({
  novelID,
  chapter_number
}: {
  novelID: number
  chapter_number: number
}) {
  const res = await db
    .select()
    .from(chaptersTable)
    .where(
      and(eq(chaptersTable.novel_id, novelID), eq(chaptersTable.chapter_number, chapter_number))
    )
    .limit(1)
  return res[0]
}

export type TNovels = Awaited<ReturnType<typeof getAllNovels>>
export type TNovel = TNovels[0]
export type TChapter = Awaited<ReturnType<typeof getChapter>>

export async function getUserFromGoogleId(googleId: number) {
  const existingUser = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.google_id, googleId))
    .limit(1)

  if (existingUser.length > 0) {
    return existingUser[0]
  } else {
    return null
  }
}

export async function getProgress(novelId: number, userId: number) {
  const progress = await db
    .select()
    .from(progressTable)
    .where(and(eq(progressTable.novel_id, novelId), eq(progressTable.user_id, userId)))
    .limit(1)
  return progress[0]
}

export async function getUserProgress(userId: number) {
  return await db
    .select({
      novel_id: progressTable.novel_id,
      last_chapter_number: progressTable.last_chapter_number,
      last_chapter_name: progressTable.last_chapter_name,
      novel_name: novelsTable.novel_name,
      novel_author: novelsTable.novel_author,
      novel_image_link: novelsTable.novel_image_link,
      novel_genre: novelsTable.novel_genre,
      chapter_count: sql<number>`(select count(*) from chapters where chapters.novel_id = ${progressTable.novel_id})`,
      read_count: sql<number>`(select count(*) from chapter_reads inner join chapters on chapters.novel_id = chapter_reads.novel_id and chapters.chapter_number = chapter_reads.chapter_number where chapter_reads.novel_id = ${progressTable.novel_id} and chapter_reads.user_id = ${userId})`
    })
    .from(progressTable)
    .innerJoin(novelsTable, eq(progressTable.novel_id, novelsTable.id))
    .where(eq(progressTable.user_id, userId))
    .orderBy(desc(progressTable.id))
}

export async function getChaptersList(novelId: number) {
  return await db
    .select({
      id: chaptersTable.id,
      chapter_name: chaptersTable.chapter_name,
      chapter_number: chaptersTable.chapter_number
    })
    .from(chaptersTable)
    .where(eq(chaptersTable.novel_id, novelId))
    .orderBy(desc(chaptersTable.chapter_number))
}

export async function getReadChapterNumbers(userId: number, novelId: number) {
  const rows = await db
    .select({ chapter_number: chapterReadsTable.chapter_number })
    .from(chapterReadsTable)
    .innerJoin(
      chaptersTable,
      and(
        eq(chaptersTable.novel_id, chapterReadsTable.novel_id),
        eq(chaptersTable.chapter_number, chapterReadsTable.chapter_number)
      )
    )
    .where(and(eq(chapterReadsTable.user_id, userId), eq(chapterReadsTable.novel_id, novelId)))
    .orderBy(chapterReadsTable.chapter_number)

  return rows.map((row) => row.chapter_number)
}

export async function getReadCount(userId: number, novelId: number) {
  try {
    const [row] = await db
      .select({ count: count() })
      .from(chapterReadsTable)
      .innerJoin(
        chaptersTable,
        and(
          eq(chaptersTable.novel_id, chapterReadsTable.novel_id),
          eq(chaptersTable.chapter_number, chapterReadsTable.chapter_number)
        )
      )
      .where(and(eq(chapterReadsTable.user_id, userId), eq(chapterReadsTable.novel_id, novelId)))

    return Number(row?.count ?? 0)
  } catch (error) {
    console.error('Failed to read chapter count:', error)
    throw new Error('Failed to read chapter count.')
  }
}
