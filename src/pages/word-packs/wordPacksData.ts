import type { PackSummary } from '@/api/types'
import type { WordPack } from '@/pages/word-packs/WordPackCard'

export const ALL_CATEGORY = 'all'

export const packProgress = (progress: PackSummary['progress']) =>
  progress.total > 0 ? Math.round((progress.studied / progress.total) * 100) : 0

export function toWordPack(pack: PackSummary): WordPack {
  const progress = packProgress(pack.progress)

  return {
    id: pack.packId,
    wordCount: pack.wordCount,
    name: pack.name,
    description: pack.description ?? '설명 없음',
    progress,
    badge: progress === 100 ? 'complete' : pack.shared ? 'shared' : undefined,
  }
}

export const packCaption = (pack: PackSummary) =>
  [pack.type === 'DEFAULT' ? '기본 단어팩' : '내 단어팩', `${pack.wordCount}단어`, pack.description]
    .filter((part): part is string => Boolean(part))
    .join(' · ')
