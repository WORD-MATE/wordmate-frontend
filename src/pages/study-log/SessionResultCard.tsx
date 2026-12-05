import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { RecordDetail } from '@/api/records'
import { startStudySession } from '@/api/study'
import { ArrowRightAltIcon } from '@/components/icons/WordmateIcons'
import { studyRunPath } from '@/pages/study/studyRunPath'
import { learningModeOf } from '@/pages/study/studySettingsData'
import { recordAccuracy } from '@/pages/study-log/studyLogData'
import { paths } from '@/routes/paths'

function Row({ term, description }: { term: string; description: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-content-muted text-sm leading-[21px] tracking-[-0.15px]">{term}</dt>
      <dd className="text-content pl-10 text-sm leading-[21px] font-semibold tracking-[-0.15px]">
        {description}
      </dd>
    </div>
  )
}

const buttonClass =
  'flex h-12 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold'

export default function SessionResultCard({ record }: { record: RecordDetail }) {
  const navigate = useNavigate()
  const [pending, setPending] = useState<'wrong' | 'again' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const packId = record.pack.packId

  const start = async (kind: 'wrong' | 'again') => {
    setPending(kind)
    setError(null)

    try {
      const session = await startStudySession(
        kind === 'wrong'
          ? {
              source: 'RECORD_WRONG',
              recordId: record.recordId,
              mode: record.mode,
              direction: record.direction,
              shuffle: true,
              force: true,
            }
          : {
              source: 'PACK',
              packId: packId ?? undefined,
              mode: record.mode,
              direction: record.direction,
              shuffle: true,
              force: true,
            },
      )
      navigate(studyRunPath(packId ?? '', learningModeOf[record.mode], session.sessionId))
    } catch {
      setError('학습을 시작하지 못했어요. 잠시 뒤 다시 시도해주세요.')
      setPending(null)
    }
  }

  return (
    <section aria-label="결과" className="bg-background-card flex flex-col gap-3 rounded-lg p-5">
      <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">결과</h2>

      <p className="flex items-baseline gap-1">
        <span className="text-content text-[44px] leading-[44px] font-extrabold tracking-[-1.76px]">
          {recordAccuracy(record)}
        </span>
        <span className="text-content-secondary text-lg leading-[18px] font-extrabold tracking-[-1.76px]">
          %
        </span>
      </p>

      <dl className="flex flex-col gap-2.5 pt-[19px] pb-[23px]">
        <Row term="정답" description={`${record.correctCount}개`} />
        <Row term="오답" description={`${record.wrongCount}개`} />
        {record.knownCount !== null && <Row term="알아요" description={`${record.knownCount}개`} />}
      </dl>

      {record.wrongCount > 0 && (
        <button
          type="button"
          disabled={pending !== null}
          onClick={() => void start('wrong')}
          className={`bg-brand text-content-on-accent enabled:hover:bg-brand-strong disabled:bg-background-disabled disabled:text-content-muted ${buttonClass}`}
        >
          {pending === 'wrong' ? '시작하는 중' : `틀린 ${record.wrongCount}개 다시 풀기`}
        </button>
      )}

      {packId !== null && (
        <button
          type="button"
          disabled={pending !== null}
          onClick={() => void start('again')}
          className={`bg-background-subtle text-content enabled:hover:bg-background-disabled ${buttonClass}`}
        >
          {pending === 'again' ? '시작하는 중' : '같은 설정으로 다시 풀기'}
        </button>
      )}

      {error !== null && (
        <p role="status" className="text-alert text-[13px] leading-[19.5px]">
          {error}
        </p>
      )}

      <Link
        to={paths.wrongNotes}
        className="text-content-muted flex items-center justify-center gap-0.5 text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]"
      >
        오답노트에서 보기
        <ArrowRightAltIcon />
      </Link>
    </section>
  )
}
