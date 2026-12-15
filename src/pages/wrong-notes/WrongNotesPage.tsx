import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import FilterChip from '@/components/controls/FilterChip'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { ReviewAgainIcon } from '@/components/icons/WordmateIcons'
import SelectionToolbar from '@/pages/wrong-notes/SelectionToolbar'
import { GraduatedCard, ReviewCard } from '@/pages/wrong-notes/WrongNoteCard'
import {
  countByMode,
  filterAndSort,
  modeLabel,
  sortOptions,
  toGraduatedNote,
  toWrongNote,
  type QuizMode,
  type WrongNote,
  type WrongNoteSort,
  type WrongNoteTab,
} from '@/pages/wrong-notes/wrongNotesData'
import { MAX_PAGE_SIZE } from '@/api/types'
import { deleteWrongNotes, getWrongNotes, graduateWrongNotes } from '@/api/wrongNotes'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import { paths } from '@/routes/paths'

export default function WrongNotesPage() {
  const [tab, setTab] = useState<WrongNoteTab>('review')
  const [mode, setMode] = useState<QuizMode | 'all'>('all')
  const [sort, setSort] = useState<WrongNoteSort>('recent')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const activeQuery = useApiQuery(`wrong-notes/active/${sort}`, () =>
    getWrongNotes({
      status: 'ACTIVE',
      sort: sort === 'most' ? 'MOST_WRONG' : 'RECENT',
      size: MAX_PAGE_SIZE,
    }),
  )
  const graduatedQuery = useApiQuery('wrong-notes/graduated', () =>
    getWrongNotes({ status: 'GRADUATED', size: MAX_PAGE_SIZE }),
  )

  const graduate = useApiMutation(graduateWrongNotes)
  const remove = useApiMutation(deleteWrongNotes)

  const notes = useMemo(() => (activeQuery.data?.items ?? []).map(toWrongNote), [activeQuery.data])
  const graduated = useMemo(
    () => (graduatedQuery.data?.items ?? []).map(toGraduatedNote),
    [graduatedQuery.data],
  )

  const counts = useMemo(() => countByMode(notes), [notes])
  const visibleNotes = useMemo(() => filterAndSort(notes, mode, sort), [notes, mode, sort])

  const tabOptions = [
    { id: 'review' as const, label: `오답 ${notes.length}` },
    { id: 'graduated' as const, label: `졸업 ${graduated.length}` },
  ]

  const toggleSelected = (note: WrongNote) =>
    setSelectedIds((prev) =>
      prev.includes(note.id) ? prev.filter((id) => id !== note.id) : [...prev, note.id],
    )

  const graduateSelected = async () => {
    const result = await graduate.run(selectedIds)
    setSelectedIds([])

    if (result) {
      activeQuery.reload()
      graduatedQuery.reload()
    }
  }

  const changeMode = (next: QuizMode | 'all') => {
    setMode(next)
    setSelectedIds([])
  }

  const changeSort = (next: WrongNoteSort) => {
    setSort(next)
    setSelectedIds([])
  }

  const deleteSelected = async () => {
    const result = await remove.run(selectedIds)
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
            <div className="flex flex-wrap items-center gap-1.5">
              <FilterChip selected={mode === 'all'} onClick={() => changeMode('all')}>
                전체
                <span className="opacity-60">{notes.length}</span>
              </FilterChip>

              {counts.map(({ mode: quizMode, count }) => (
                <FilterChip
                  key={quizMode}
                  selected={mode === quizMode}
                  onClick={() => changeMode(quizMode)}
                >
                  {modeLabel[quizMode]}
                  <span className="opacity-60">{count}</span>
                </FilterChip>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <SegmentedTabs
                label="오답 정렬"
                options={sortOptions}
                value={sort}
                onChange={changeSort}
              />
              <Link
                to={paths.wordPacks}
                className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold"
              >
                <ReviewAgainIcon />
                {selectedIds.length > 0 ? `${selectedIds.length}개 다시 풀기` : '전체 다시 풀기'}
              </Link>
            </div>
          </div>

          {activeQuery.loading ? (
            <p className="text-content-muted pt-5 text-sm leading-[21px]">오답을 불러오고 있어요</p>
          ) : visibleNotes.length === 0 ? (
            <p className="bg-background-card text-content-secondary mt-5 rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
              이 유형에는 틀린 단어가 없어요.
            </p>
          ) : (
            <ul className="desktop:grid-cols-3 grid grid-cols-1 gap-3 pt-5 sm:grid-cols-2">
              {visibleNotes.map((note) => (
                <ReviewCard
                  key={note.id}
                  note={note}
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
        <>
          <p className="text-content-muted pt-4 text-[13px] leading-5 tracking-[-0.15px]">
            졸업한 단어를 다시 틀리면 오답 목록으로 돌아와요.
          </p>

          {graduated.length === 0 ? (
            <p className="bg-background-card text-content-secondary mt-3 rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
              아직 졸업한 단어가 없어요.
            </p>
          ) : (
            <ul className="desktop:grid-cols-3 grid grid-cols-1 gap-3 pt-3 sm:grid-cols-2">
              {graduated.map((note) => (
                <GraduatedCard key={note.id} note={note} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
