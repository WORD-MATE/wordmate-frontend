import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '@/components/icons/WordmateIcons'
import type { HomeMorning } from '@/api/home'
import { shortDate } from '@/lib/datetime'
import { paths } from '@/routes/paths'
import type { HomeMorning } from '@/lib/types'

type Props = {
  morning: HomeMorning
}

export default function DailySentenceCard({ morning }: Props) {
  const dateLabel = new Date(morning.date).toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
  })

  return (
    <section className="bg-background-card desktop:px-8 desktop:py-7 flex flex-col rounded-lg px-5 py-5">
      <p className="text-content-muted text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
        오늘의 문장 · {dateLabel}
      </p>

      <p className="text-content flex-1 pt-3 pb-5 text-[26px] leading-[36.4px] font-extrabold tracking-[-0.52px]">
        {morning.sentence}
      </p>

      <div className="flex justify-end">
        {morning.completed ? (
          <span className="text-content-muted text-[13px] leading-[19.5px] font-semibold">
            완료
          </span>
        ) : (
          <Link
            to={paths.todaySentenceQuiz}
            className="bg-brand flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold tracking-[-0.15px] text-[#0b0c0e]"
          >
            퀴즈 풀기
            <ArrowRightIcon />
          </Link>
        )}
      </div>
    </section>
  )
}
