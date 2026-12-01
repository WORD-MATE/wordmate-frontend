import { weeklyChart } from '@/pages/study-log/studyLogData'

const MAX_BAR_HEIGHT = 154

export default function WeeklyChart() {
  const max = Math.max(...weeklyChart.map((bar) => bar.words), 1)

  return (
    <section
      aria-label="이번 주 학습량"
      className="bg-background-card flex flex-col rounded-lg p-5"
    >
      <h2 className="text-content text-lg leading-[27px] font-bold tracking-[-0.36px]">
        이번 주 학습량
      </h2>
      <p className="text-content-secondary pt-0.5 text-[13px] leading-[19.5px] tracking-[-0.15px]">
        요일별 학습한 단어 수
      </p>

      <ul className="flex h-[200px] items-stretch gap-2 pt-3.5">
        {weeklyChart.map((bar) => (
          <li
            key={bar.day}
            aria-label={`${bar.day}요일 ${bar.words}개`}
            className="flex flex-1 flex-col items-center gap-1.5"
          >
            <span className="text-content-muted h-4 text-[11px] leading-[16.5px] font-bold tracking-[-0.15px]">
              {bar.words > 0 ? bar.words : ''}
            </span>

            <span className="flex w-9 flex-1 items-end">
              <span
                aria-hidden="true"
                className={`min-h-0.5 w-9 rounded-t-xs ${
                  bar.today ? 'bg-brand' : 'bg-background-disabled'
                }`}
                style={{ height: Math.round((bar.words / max) * MAX_BAR_HEIGHT) || 2 }}
              />
            </span>

            <span className="text-content-secondary text-xs leading-[18px] tracking-[-0.15px]">
              {bar.day}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
