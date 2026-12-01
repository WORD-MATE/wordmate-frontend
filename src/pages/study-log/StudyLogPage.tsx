import { useState } from 'react'
import LearningCalendar from '@/pages/study-log/LearningCalendar'
import SessionCard from '@/pages/study-log/SessionCard'
import SummarySection from '@/pages/study-log/SummarySection'
import WeeklyChart from '@/pages/study-log/WeeklyChart'
import { studySessions, type StudyPeriod } from '@/pages/study-log/studyLogData'

export default function StudyLogPage() {
  const [period, setPeriod] = useState<StudyPeriod>('weekly')

  return (
    <div className="flex flex-col">
      <h1 className="text-content pb-6 text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
        학습 기록
      </h1>

      <SummarySection period={period} onChange={setPeriod} />

      <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-8 pt-8">
        <div className="flex min-w-0 flex-col gap-8">
          <WeeklyChart />

          <section aria-label="최근 풀이 기록" className="flex flex-col">
            <h2 className="text-content text-lg leading-[27px] font-bold tracking-[-0.36px]">
              최근 풀이 기록
            </h2>

            <ul className="grid grid-cols-1 gap-3 pt-3.5 sm:grid-cols-2">
              {studySessions.map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </ul>
          </section>
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          <LearningCalendar />
        </div>
      </div>
    </div>
  )
}
