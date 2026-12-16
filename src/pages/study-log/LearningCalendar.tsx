import { useState } from 'react'
import { getStreak, getStudyCalendar } from '@/api/stats'
import streakFire from '@/assets/streak-fire.png'
import { ChevronRightAlt3Icon, PreviousMonthIcon } from '@/components/icons/WordmateIcons'
import { useApiQuery } from '@/hooks/useApiQuery'
import {
  buildCalendar,
  monthKey,
  shiftMonth,
  studiedDaysOf,
  todayOf,
} from '@/pages/study-log/studyLogData'

const weekdays = ['월', '화', '수', '목', '금', '토', '일']

export default function LearningCalendar() {
  const [today] = useState(todayOf)
  const [{ year, month }, setMonth] = useState({ year: today.year, month: today.month })

  const streakQuery = useApiQuery('stats/streak', getStreak)
  const key = monthKey(year, month)
  const calendarQuery = useApiQuery(`stats/calendar/${key}`, () => getStudyCalendar(key))

  const studiedDays = studiedDaysOf(calendarQuery.data?.days ?? [])
  const cells = buildCalendar(year, month, studiedDays, today)
  const atCurrentMonth = year === today.year && month === today.month
  const streak = streakQuery.data

  return (
    <section aria-label="학습 캘린더" className="bg-background-card flex flex-col rounded-lg p-5">
      <div className="flex items-center gap-3">
        <span className="bg-background-icon flex size-11 shrink-0 items-center justify-center rounded-md">
          <img src={streakFire} alt="" aria-hidden="true" width={24} height={24} />
        </span>
        <span className="flex flex-col">
          <span className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
            {streak === null ? '연속 학습 기록' : `${streak.current}일 연속 학습 중`}
          </span>
          <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
            {streak === null ? '불러오고 있어요' : `최장 기록 ${streak.best}일`}
          </span>
        </span>
      </div>

      <div className="flex h-13 items-center justify-between pt-5">
        <p className="text-[13px] leading-[19.5px] tracking-[-0.15px]">
          <span className="text-content font-bold">
            {year}년 {month}월
          </span>
          <span className="text-content-muted font-medium"> · {studiedDays.size}일 학습</span>
        </p>

        <div className="flex gap-0.5">
          <button
            type="button"
            aria-label="이전 달"
            onClick={() => setMonth(shiftMonth(year, month, -1))}
            className="hover:bg-background-subtle flex size-8 items-center justify-center rounded-md"
          >
            <PreviousMonthIcon />
          </button>
          <button
            type="button"
            aria-label="다음 달"
            disabled={atCurrentMonth}
            onClick={() => setMonth(shiftMonth(year, month, 1))}
            className="hover:bg-background-subtle flex size-8 items-center justify-center rounded-md disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronRightAlt3Icon />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 pt-2">
        {weekdays.map((weekday) => (
          <span
            key={weekday}
            className="text-content-muted pb-1 text-center text-[11px] leading-[16.5px] tracking-[-0.15px]"
          >
            {weekday}
          </span>
        ))}

        {cells.map((cell, index) =>
          cell === null ? (
            <span key={`empty-${index}`} />
          ) : (
            <span
              key={cell.day}
              role="img"
              aria-label={`${month}월 ${cell.day}일${cell.studied ? ' 학습함' : ''}`}
              className={`relative flex aspect-square items-center justify-center rounded-sm text-xs leading-[18px] tracking-[-0.15px] ${
                cell.studied
                  ? 'bg-brand text-content-on-accent'
                  : cell.future
                    ? 'text-content-muted opacity-50'
                    : 'bg-background-subtle text-content-muted'
              } ${cell.isToday ? 'font-extrabold' : 'font-semibold'}`}
            >
              {cell.day}
              {cell.isToday && (
                <span
                  aria-hidden="true"
                  className="bg-content-on-accent absolute bottom-1.5 size-1 rounded-xs"
                />
              )}
            </span>
          ),
        )}
      </div>
    </section>
  )
}
