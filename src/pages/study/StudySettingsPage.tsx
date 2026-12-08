import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getPack } from '@/api/packs'
import {
  SESSION_EXISTS_CODE,
  existingSessionId,
  getStudySession,
  startStudySession,
} from '@/api/study'
import type { StudyDirection } from '@/api/types'
import { handleRadioGroupKeys } from '@/components/controls/radioGroupKeys'
import SegmentedTabs, { type SegmentedOption } from '@/components/controls/SegmentedTabs'
import ToggleSwitch from '@/components/controls/ToggleSwitch'
import {
  ArrowLeftIcon,
  FlashcardsIcon,
  KeyboardIcon,
  MultipleChoiceIcon,
} from '@/components/icons/WordmateIcons'
import { useApiQuery } from '@/hooks/useApiQuery'
import { isApiError } from '@/lib/apiError'
import LearningModeCard from '@/pages/study/LearningModeCard'
import SetupSummaryCard from '@/pages/study/SetupSummaryCard'
import { studyRunPath } from '@/pages/study/studyRunPath'
import {
  apiQuestionCount,
  countOptionIds,
  directionLabel,
  directionOptions,
  estimatedMinutes,
  learningModes,
  learningModeOf,
  resolveQuestionCount,
  studyModeOf,
  type LearningModeId,
  type QuestionCountId,
} from '@/pages/study/studySettingsData'
import { paths, wordPackDetailPath } from '@/routes/paths'

const modeIcon: Record<LearningModeId, ReactNode> = {
  flashcards: <FlashcardsIcon />,
  'multiple-choice': <MultipleChoiceIcon />,
  typing: <KeyboardIcon />,
}

const sectionHeadingClass =
  'text-content-secondary text-sm leading-[21px] font-bold tracking-[-0.15px]'

export default function StudySettingsPage() {
  const { packId = '' } = useParams()
  const navigate = useNavigate()
  const [mode, setMode] = useState<LearningModeId>('multiple-choice')
  const [direction, setDirection] = useState<StudyDirection>('EN_TO_KO')
  const [count, setCount] = useState<QuestionCountId>('10')
  const [shuffle, setShuffle] = useState(true)
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)
  const [resumableId, setResumableId] = useState<string | null>(null)

  const packQuery = useApiQuery(`packs/${packId}`, () => getPack(packId))
  const pack = packQuery.data

  const resume = async (sessionId: string) => {
    setStarting(true)
    setStartError(null)

    try {
      const session = await getStudySession(sessionId)
      const sessionPackId = session.pack?.packId ?? packId
      navigate(studyRunPath(sessionPackId, learningModeOf[session.mode], session.sessionId))
    } catch {
      setStartError('이어할 학습을 불러오지 못했어요. 새로 시작해주세요.')
      setStarting(false)
    }
  }

  const start = async (force: boolean) => {
    setStarting(true)
    setStartError(null)
    setResumableId(null)

    try {
      const session = await startStudySession({
        source: 'PACK',
        packId,
        mode: studyModeOf[mode],
        direction,
        questionCount: apiQuestionCount(count),
        shuffle,
        force,
      })
      navigate(studyRunPath(packId, mode, session.sessionId))
    } catch (caught: unknown) {
      if (isApiError(caught) && caught.code === SESSION_EXISTS_CODE) {
        const sessionId = existingSessionId(caught.detail)
        if (sessionId !== null) {
          setResumableId(sessionId)
          setStarting(false)
          return
        }
      }
      setStartError('학습을 시작하지 못했어요. 잠시 뒤 다시 시도해주세요.')
      setStarting(false)
    }
  }

  if (packQuery.loading) {
    return (
      <p role="status" className="text-content-muted py-20 text-center text-sm">
        단어팩을 불러오고 있어요
      </p>
    )
  }

  if (!pack) {
    return (
      <section className="mx-auto flex w-full max-w-[1160px] flex-col items-center gap-3 py-20 text-center">
        <h1 className="text-content text-xl font-bold">단어팩을 찾을 수 없어요</h1>
        <p className="text-content-secondary text-sm">목록에서 다른 단어팩을 선택해주세요.</p>
        <Link
          to={paths.wordPacks}
          className="text-content mt-2 rounded-md px-4 py-2 font-semibold underline"
        >
          단어팩 목록으로
        </Link>
      </section>
    )
  }

  const total = pack.wordCount
  const selectedMode = learningModes.find((item) => item.id === mode) ?? learningModes[0]
  const countOptions: SegmentedOption<QuestionCountId>[] = [
    ...countOptionIds
      .filter((option) => Number(option) < total)
      .map((option) => ({ id: option, label: `${option}문항` })),
    { id: 'all' as const, label: `전체 ${total}` },
  ]
  const activeCount = countOptions.some((option) => option.id === count) ? count : 'all'
  const questionCount = resolveQuestionCount(activeCount, total)
  const maxXp = selectedMode.xpPerCorrect * questionCount

  const summaryRows = [
    { term: '방식', description: selectedMode.title },
    { term: '방향', description: directionLabel[direction] },
    {
      term: '문항',
      description: `${questionCount}문항 · ${shuffle ? '섞어서' : '순서대로'}`,
    },
    { term: '예상 시간', description: `약 ${estimatedMinutes(questionCount)}분` },
    { term: '최대 XP', description: maxXp > 0 ? `+${maxXp} XP` : 'XP 없음' },
  ]

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col">
      <div className="flex items-center gap-1 pb-6">
        <Link
          to={wordPackDetailPath(packId)}
          aria-label="단어팩으로 돌아가기"
          className="hover:bg-background-subtle -ml-2 flex size-10 shrink-0 items-center justify-center rounded-md"
        >
          <ArrowLeftIcon />
        </Link>
        <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
          학습 설정
        </h1>
      </div>

      <p className="text-content-secondary -mt-4 text-sm leading-[21px] tracking-[-0.15px]">
        {pack.name} · {total}단어
      </p>

      <div className="desktop:grid-cols-[788px_360px] grid grid-cols-1 gap-x-3 gap-y-8 pt-6">
        <div className="flex min-w-0 flex-col gap-7">
          <section className="flex flex-col gap-2.5">
            <h2 className={sectionHeadingClass}>학습 방식</h2>
            <div
              role="radiogroup"
              aria-label="학습 방식"
              onKeyDown={handleRadioGroupKeys}
              className="desktop:grid-cols-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {learningModes.map((item) => (
                <LearningModeCard
                  key={item.id}
                  mode={item}
                  icon={modeIcon[item.id]}
                  selected={item.id === mode}
                  onSelect={() => setMode(item.id)}
                />
              ))}
            </div>
          </section>

          <section className="flex flex-col items-start gap-2.5">
            <h2 className={sectionHeadingClass}>출제 방향</h2>
            <SegmentedTabs
              label="출제 방향"
              options={directionOptions}
              value={direction}
              onChange={setDirection}
            />
          </section>

          <section className="flex flex-col items-start gap-2.5">
            <h2 className={sectionHeadingClass}>문항 수</h2>
            <SegmentedTabs
              label="문항 수"
              options={countOptions}
              value={activeCount}
              onChange={setCount}
            />
          </section>

          <div className="bg-background-card flex items-center justify-between rounded-lg px-5 py-4">
            <span className="flex flex-col">
              <span className="text-content text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
                순서 섞기
              </span>
              <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
                끄면 단어팩 순서대로 나와요
              </span>
            </span>
            <ToggleSwitch label="순서 섞기" labelHidden checked={shuffle} onChange={setShuffle} />
          </div>
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first flex flex-col gap-3">
          <SetupSummaryCard
            rows={summaryRows}
            questionCount={questionCount}
            pending={starting}
            disabled={total === 0}
            onStart={() => void start(false)}
          />

          {resumableId !== null && (
            <div role="status" className="bg-background-card flex flex-col gap-2 rounded-lg p-5">
              <p className="text-content text-sm leading-[21px] font-bold">
                이 단어팩에 이어할 학습이 있어요
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void resume(resumableId)}
                  className="bg-brand text-content-on-accent hover:bg-brand-strong h-11 flex-1 rounded-md text-sm font-bold"
                >
                  이어서 풀기
                </button>
                <button
                  type="button"
                  onClick={() => void start(true)}
                  className="bg-background-subtle text-content hover:bg-background-disabled h-11 flex-1 rounded-md text-sm font-bold"
                >
                  새로 시작
                </button>
              </div>
            </div>
          )}

          {startError !== null && (
            <p role="status" className="text-alert text-sm leading-[21px]">
              {startError}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
