import { useMemo, useState } from 'react'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { ReviewAgainIcon } from '@/components/icons/WordmateIcons'
import SelectionToolbar from '@/pages/wrong-notes/SelectionToolbar'
import { ReviewCard } from '@/pages/wrong-notes/WrongNoteCard'
import {
  sortOptions,
  type WrongNoteSort,
  type WrongNoteTab,
} from '@/pages/wrong-notes/wrongNotesData'
import { useWrongNotes, useGraduateWrongNotes } from '@/hooks/queries'

export default function WrongNotesPage() {
  const { data: wrongNotesData } = useWrongNotes()
  const graduateMutation = useGraduateWrongNotes()

  const [tab, setTab] = useState<WrongNoteTab>('review')
  const [sort, setSort] = useState<WrongNoteSort>('recent')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const notes = useMemo(
    () =>
      (wrongNotesData?.pages.flatMap((p) => p.items) ?? []).map((w) => ({
        id: w.wordId,
        word: w.english,
        meaning: w.korean,
        wrongCount: w.wrongCount,
        lastWrongAt: w.lastWrongAt,
        packName: w.packName,
      })),
    [wrongNotesData],
  )

  const sortedNotes = useMemo(() => {
    const sorted = [...notes]
    if (sort === 'recent') sorted.sort((a, b) => b.lastWrongAt.localeCompare(a.lastWrongAt))
    else sorted.sort((a, b) => b.wrongCount - a.wrongCount)
    return sorted
  }, [notes, sort])

  const tabOptions = [
    { id: 'review' as const, label: `오답 ${notes.length}` },
    { id: 'graduated' as const, label: '졸업' },
  ]

  const toggleSelected = (note: { id: string }) =>
    setSelectedIds((prev) =>
      prev.includes(note.id) ? prev.filter((id) => id !== note.id) : [...prev, note.id],
    )

  const graduateSelected = () => {
    graduateMutation.mutate(selectedIds, {
      onSuccess: () => setSelectedIds([]),
    })
  }

  const deleteSelected = () => {
    setSelectedIds([])

    if (result) activeQuery.reload()
  }

  return (
    <div className="flex flex-col">
      <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
        오답노트
      </h1>
      <p className="text-content-secondary pt-1 text-sm leading-[21px] tracking-[-0.15px]">
        틀린 단어는 문제 방식별로 따로 보관돼요. 외운 단어는 졸업시켜 정리하세요.
      </p>

      <div className="pt-6">
        <SegmentedTabs
          label="오답노트 보기"
          options={tabOptions}
          value={tab}
          onChange={(next) => {
            setTab(next)
            setSelectedIds([])
          }}
        />
      </div>

      {tab === 'review' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <div className="flex items-center gap-2">
              <SegmentedTabs
                label="오답 정렬"
                options={sortOptions}
                value={sort}
                onChange={(next) => {
                  setSort(next)
                  setSelectedIds([])
                }}
              />
              <button
                type="button"
                className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold"
              >
                <ReviewAgainIcon />
                {selectedIds.length > 0 ? `${selectedIds.length}개 다시 풀기` : '전체 다시 풀기'}
              </button>
            </div>
          </div>

          {sortedNotes.length === 0 ? (
            <p className="bg-background-card text-content-secondary mt-5 rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
              틀린 단어가 없어요!
            </p>
          ) : (
            <ul className="desktop:grid-cols-3 grid grid-cols-1 gap-3 pt-5 sm:grid-cols-2">
              {sortedNotes.map((note) => (
                <ReviewCard
                  key={note.id}
                  note={{
                    id: note.id,
                    word: note.word,
                    meaning: note.meaning,
                    mode: 'ko-choice' as const,
                    wrongCount: note.wrongCount,
                    source: note.packName,
                    occurredAt: note.lastWrongAt,
                  }}
                  selected={selectedIds.includes(note.id)}
                  onToggle={toggleSelected}
                />
              ))}
            </ul>
          )}

          {selectedIds.length > 0 && (
            <SelectionToolbar
              count={selectedIds.length}
              onGraduate={graduateSelected}
              onDelete={deleteSelected}
            />
          )}
        </>
      ) : (
        <p className="bg-background-card text-content-secondary mt-3 rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
          졸업한 단어는 아직 지원하지 않아요.
        </p>
      )}
    </div>
  )
}
