import { getPacks } from '@/api/packs'
import type { PackSummary } from '@/api/types'

export const MIN_PACK_WORDS = 10

export async function getBattlePacks(): Promise<PackSummary[]> {
  const [defaults, mine] = await Promise.all([
    getPacks({ type: 'DEFAULT', size: 50 }),
    getPacks({ type: 'MINE', size: 50 }),
  ])

  return [...defaults.items, ...mine.items].filter((pack) => pack.wordCount >= MIN_PACK_WORDS)
}

export const packOwnerLabel = (pack: PackSummary) =>
  pack.type === 'DEFAULT' ? '기본 단어팩' : '내 단어팩'

export const packCaption = (pack: PackSummary) => `${packOwnerLabel(pack)} · ${pack.wordCount}단어`
