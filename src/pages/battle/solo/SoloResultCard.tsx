import { Link } from 'react-router-dom'
import { paths } from '@/routes/paths'
import { soloResultHeadline } from '@/pages/battle/solo/soloRunData'

type SoloResultCardProps = {
  score: number
  correctCount: number
  total: number
  xp: number | null
  xpNotice: string | null
  onRetry?: () => void
}

export default function SoloResultCard({
  score,
  correctCount,
  total,
  xp,
  xpNotice,
  onRetry,
}: SoloResultCardProps) {
  return (
    <section
      aria-label="결과"
      className="bg-background-card flex flex-col items-center rounded-lg px-6 py-10"
    >
      <h2 className="text-content text-center text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
        {soloResultHeadline(correctCount, total)}
      </h2>

      <dl className="grid w-full grid-cols-2 gap-2 pt-7">
        <div className="flex flex-col items-center gap-1">
          <dt className="text-content-secondary text-[13px] leading-[19.5px]">점수</dt>
          <dd className="text-content text-[22px] leading-[33px] font-extrabold tracking-[-0.66px]">
            {score.toLocaleString('ko-KR')}
          </dd>
        </div>
        <div className="flex flex-col items-center gap-1">
          <dt className="text-content-secondary text-[13px] leading-[19.5px]">정답</dt>
          <dd className="text-content text-[22px] leading-[33px] font-extrabold tracking-[-0.66px]">
            {correctCount}
            <span className="text-content-secondary pl-0.5 text-sm leading-[21px] font-semibold">
              /{total}
            </span>
          </dd>
        </div>
      </dl>

      {xp !== null && (
        <p className="text-content pt-5 text-[15px] leading-[22.5px] font-bold">+{xp} XP</p>
      )}
      {xpNotice && (
        <p className="text-content-muted pt-1 text-[13px] leading-[19.5px]">{xpNotice}</p>
      )}

      <div className="flex w-full flex-col gap-2 pt-7">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-12 w-full items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
          >
            한 번 더
          </button>
        )}
        <Link
          to={paths.battle}
          className="bg-background-subtle text-content hover:bg-background-disabled flex h-12 w-full items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
        >
          대결로 돌아가기
        </Link>
      </div>
    </section>
  )
}
