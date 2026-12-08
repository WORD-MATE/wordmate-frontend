import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRightAltIcon, ChevronRight20Icon } from '@/components/icons/WordmateIcons'
import type { HomeContinueStudy } from '@/api/home'
import type { PackSummary } from '@/api/types'
import { getStudySession } from '@/api/study'
import { learningModeOf } from '@/pages/study/studySettingsData'
import { studyRunPath } from '@/pages/study/studyRunPath'
import { paths, wordPackDetailPath } from '@/routes/paths'

type ContinueLearningProps = {
  continueStudy: HomeContinueStudy | null
  recommendedPack: PackSummary | null
}

const cardClass = 'bg-background-card flex w-full flex-col gap-4 rounded-lg p-5 text-left'

export default function ContinueLearning({
  continueStudy,
  recommendedPack,
}: ContinueLearningProps) {
  const navigate = useNavigate()
  const [resuming, setResuming] = useState(false)
  const [resumeError, setResumeError] = useState<string | null>(null)

  const card = continueStudy
    ? {
        name: continueStudy.packName,
        caption: `이어서 학습 · ${continueStudy.answered + 1}번부터`,
        done: continueStudy.answered,
        total: continueStudy.total,
        to: null,
        sessionId: continueStudy.sessionId,
      }
    : recommendedPack
      ? {
          name: recommendedPack.name,
          caption: recommendedPack.description ?? `단어 ${recommendedPack.wordCount}개`,
          done: recommendedPack.progress.studied,
          total: recommendedPack.progress.total,
          to: wordPackDetailPath(recommendedPack.packId),
          sessionId: null,
        }
      : null

  if (!card) return null

  const percent = card.total > 0 ? Math.round((card.done / card.total) * 100) : 0

  const resume = async (sessionId: string) => {
    setResuming(true)
    setResumeError(null)

    try {
      const session = await getStudySession(sessionId)
      const packId = session.pack?.packId ?? continueStudy?.packId ?? null

      if (packId === null) {
        navigate(paths.wordPacks)
        return
      }

      navigate(studyRunPath(packId, learningModeOf[session.mode], session.sessionId))
    } catch {
      setResumeError('이어할 학습을 불러오지 못했어요. 단어팩에서 다시 시작해 주세요.')
      setResuming(false)
    }
  }

  const body: ReactNode = (
    <>
      <span className="flex w-full items-center gap-3">
        <span className="flex flex-1 flex-col gap-1">
          <span className="text-content text-[18px] leading-[27px] font-extrabold tracking-[-0.36px]">
            {card.name}
          </span>
          <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
            {card.caption}
          </span>
        </span>
        <ChevronRight20Icon />
      </span>

      <span className="flex w-full items-center gap-3">
        <span className="bg-background-disabled h-1 flex-1 overflow-clip rounded-xs">
          <span className="bg-brand block h-1" style={{ width: `${percent}%` }} />
        </span>
        <span className="text-content text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
          {card.done}
          <span className="text-content-muted font-normal"> / {card.total}</span>
        </span>
      </span>
    </>
  )

  return (
    <section>
      <div className="flex items-end justify-between">
        <h2 className="text-content text-[18px] leading-[27px] font-bold tracking-[-0.36px]">
          이어서 학습
        </h2>
        <Link to={paths.wordPacks} className="flex items-center gap-0.5">
          <span className="text-content-muted text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
            전체 단어팩
          </span>
          <ArrowRightAltIcon />
        </Link>
      </div>

      <div className="flex flex-col gap-2 pt-3.5">
        {card.sessionId === null ? (
          <Link to={card.to ?? paths.wordPacks} className={cardClass}>
            {body}
          </Link>
        ) : (
          <button
            type="button"
            disabled={resuming}
            onClick={() => void resume(card.sessionId)}
            className={`${cardClass} disabled:opacity-60`}
          >
            {body}
          </button>
        )}

        {resumeError !== null && (
          <p role="status" className="text-content-muted text-[13px] leading-[19.5px]">
            {resumeError}
          </p>
        )}
      </div>
    </section>
  )
}
