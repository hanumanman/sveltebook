import { and, eq, gte, lte } from 'drizzle-orm'

import { db } from '..'
import { chapterReadsTable, chaptersTable, progressTable, usersTable } from '../schema'
import { getChapter, getProgress } from './select'

const INSERT_CHUNK_SIZE = 100

function requireUser(userId: number) {
  if (!userId) throw new Error('Sign in to save progress.')
}

function chunkNumbers(numbers: number[], size: number) {
  const chunks: number[][] = []
  for (let index = 0; index < numbers.length; index += size) {
    chunks.push(numbers.slice(index, index + size))
  }
  return chunks
}

export async function createUser(googleId: number, username: string, imageUrl?: string) {
  const [createdUser] = await db
    .insert(usersTable)
    .values({
      google_id: googleId,
      user_name: username,
      image: imageUrl
    })
    .returning()

  return createdUser
}

export async function setCurrentChapter(userId: number, novelId: number, chapterNumber: number) {
  requireUser(userId)
  if (!Number.isInteger(chapterNumber)) throw new Error('Invalid chapter number.')

  try {
    const chapter = await getChapter({ novelID: novelId, chapter_number: chapterNumber })
    if (!chapter) throw new Error('Chapter not found.')

    const progress = await getProgress(novelId, userId)
    const updatedAt = Date.now()
    if (progress) {
      await db
        .update(progressTable)
        .set({
          last_chapter_number: chapterNumber,
          last_chapter_name: chapter.chapter_name,
          updated_at: updatedAt
        })
        .where(eq(progressTable.id, progress.id))
      return
    }

    await db.insert(progressTable).values({
      last_chapter_number: chapterNumber,
      last_chapter_name: chapter.chapter_name,
      novel_id: novelId,
      user_id: userId,
      updated_at: updatedAt
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Chapter not found.') throw error
    console.error('Failed to save current chapter:', error)
    throw new Error('Failed to save current chapter.')
  }
}

export async function setChapterRead(
  userId: number,
  novelId: number,
  chapterNumber: number,
  isRead: boolean
) {
  requireUser(userId)
  if (!Number.isInteger(chapterNumber)) throw new Error('Invalid chapter number.')

  try {
    const chapter = await getChapter({ novelID: novelId, chapter_number: chapterNumber })
    if (!chapter) throw new Error('Chapter not found.')

    if (isRead) {
      await db
        .insert(chapterReadsTable)
        .values({ user_id: userId, novel_id: novelId, chapter_number: chapterNumber })
        .onConflictDoNothing()
      return
    }

    await db
      .delete(chapterReadsTable)
      .where(
        and(
          eq(chapterReadsTable.user_id, userId),
          eq(chapterReadsTable.novel_id, novelId),
          eq(chapterReadsTable.chapter_number, chapterNumber)
        )
      )
  } catch (error) {
    if (error instanceof Error && error.message === 'Chapter not found.') throw error
    console.error('Failed to update chapter read mark:', error)
    throw new Error('Failed to update chapter read mark.')
  }
}

export async function setRangeRead(
  userId: number,
  novelId: number,
  from: number,
  to: number,
  isRead: boolean
) {
  requireUser(userId)
  if (!Number.isInteger(from) || !Number.isInteger(to)) throw new Error('Invalid chapter range.')

  try {
    return await db.transaction(async (tx) => {
      const chapterRows = await tx
        .select({ chapter_number: chaptersTable.chapter_number })
        .from(chaptersTable)
        .where(eq(chaptersTable.novel_id, novelId))

      if (chapterRows.length === 0) return []

      const chapterNumbers = chapterRows.map((row) => row.chapter_number)
      const start = Math.max(from, Math.min(...chapterNumbers))
      const end = Math.min(to, Math.max(...chapterNumbers))
      if (start > end) return []

      const existingInRange = chapterNumbers
        .filter((number) => number >= start && number <= end)
        .sort((a, b) => a - b)
      const existingSet = new Set(existingInRange)

      const marks = await tx
        .select({ chapter_number: chapterReadsTable.chapter_number })
        .from(chapterReadsTable)
        .where(
          and(
            eq(chapterReadsTable.user_id, userId),
            eq(chapterReadsTable.novel_id, novelId),
            gte(chapterReadsTable.chapter_number, start),
            lte(chapterReadsTable.chapter_number, end)
          )
        )
        .orderBy(chapterReadsTable.chapter_number)

      const previousReadNumbers = marks
        .map((mark) => mark.chapter_number)
        .filter((number) => existingSet.has(number))

      if (isRead) {
        const alreadyRead = new Set(previousReadNumbers)
        const toInsert = existingInRange.filter((number) => !alreadyRead.has(number))
        for (const chunk of chunkNumbers(toInsert, INSERT_CHUNK_SIZE)) {
          await tx
            .insert(chapterReadsTable)
            .values(
              chunk.map((chapterNumber) => ({
                user_id: userId,
                novel_id: novelId,
                chapter_number: chapterNumber
              }))
            )
            .onConflictDoNothing()
        }
      } else {
        await tx
          .delete(chapterReadsTable)
          .where(
            and(
              eq(chapterReadsTable.user_id, userId),
              eq(chapterReadsTable.novel_id, novelId),
              gte(chapterReadsTable.chapter_number, start),
              lte(chapterReadsTable.chapter_number, end)
            )
          )
      }

      return previousReadNumbers
    })
  } catch (error) {
    console.error('Failed to update chapter range:', error)
    throw new Error('Failed to update chapter range.')
  }
}

export async function restoreReadRange(
  userId: number,
  novelId: number,
  from: number,
  to: number,
  previousReadNumbers: number[]
) {
  requireUser(userId)
  if (!Number.isInteger(from) || !Number.isInteger(to)) throw new Error('Invalid chapter range.')

  try {
    await db.transaction(async (tx) => {
      const chapterRows = await tx
        .select({ chapter_number: chaptersTable.chapter_number })
        .from(chaptersTable)
        .where(eq(chaptersTable.novel_id, novelId))

      if (chapterRows.length === 0) return

      const chapterNumbers = chapterRows.map((row) => row.chapter_number)
      const start = Math.max(from, Math.min(...chapterNumbers))
      const end = Math.min(to, Math.max(...chapterNumbers))
      if (start > end) return

      const existingInRange = new Set(
        chapterNumbers.filter((number) => number >= start && number <= end)
      )
      const restoreNumbers = [
        ...new Set(previousReadNumbers.filter((number) => Number.isInteger(number)))
      ]
        .filter((number) => existingInRange.has(number))
        .sort((a, b) => a - b)

      await tx
        .delete(chapterReadsTable)
        .where(
          and(
            eq(chapterReadsTable.user_id, userId),
            eq(chapterReadsTable.novel_id, novelId),
            gte(chapterReadsTable.chapter_number, start),
            lte(chapterReadsTable.chapter_number, end)
          )
        )

      for (const chunk of chunkNumbers(restoreNumbers, INSERT_CHUNK_SIZE)) {
        await tx
          .insert(chapterReadsTable)
          .values(
            chunk.map((chapterNumber) => ({
              user_id: userId,
              novel_id: novelId,
              chapter_number: chapterNumber
            }))
          )
          .onConflictDoNothing()
      }
    })
  } catch (error) {
    console.error('Failed to restore chapter range:', error)
    throw new Error('Failed to restore chapter range.')
  }
}
