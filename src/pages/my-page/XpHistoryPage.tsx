import { useState } from 'react'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { XpCategoryIcon } from '@/components/icons/WordmateIcons'
import PageTitle from '@/components/layout/PageTitle'
import { getMe, getXpHistory } from '@/api/users'
import { useApiQuery } from '@/hooks/useApiQuery'
import { DAILY_XP_CAP, useTodayXp } from '@/pages/home/useTodayXp'
import {
  dayTotal,
  filterXpDays,
  formatXpAmount,
  groupXpHistory,
  xpCategoryIcon,
  xpCategoryLabel,
  xpFilterOptions,
  type XpEntry,
  type XpFilter,
} from '@/pages/my-page/xpHistoryData'
import { paths } from '@/routes/paths'

function EntryRow({ entry }: { entry: XpEntry }) {
  return (
    <li className="border-border-default flex items-center gap-3 border-b py-3.5 last:border-b-0">
      <span className="bg-background-icon flex size-11 shrink-0 items-center justify-center rounded-md">
        <XpCategoryIcon id={xpCategoryIcon[entry.category]} />
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-content truncate text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
          {entry.title}
        </span>
        <span className="text-content-secondary truncate text-[13px] leading-[19.5px] tracking-[-0.15px]">
          {xpCategoryLabel[entry.category]} · {entry.time}
        </span>
      </span>

      <span
        className={`shrink-0 text-base leading-6 font-extrabold tracking-[-0.15px] ${
          entry.amount < 0 ? 'text-error' : 'text-content'
        }`}
      >
        {formatXpAmount(entry.amount)}
      </span>
    </li>
  )
}

export default function XpHistoryPage() {
  const [filter, setFilter] = useState<XpFilter>('all')

  const history = useApiQuery('xp-history', () => getXpHistory({ size: 100 }))
  const me = useApiQuery('me', getMe)
  const todayXp = useTodayXp()

  const days = filterXpDays(groupXpHistory(history.data?.items ?? []), filter)
  const totalXp = me.data?.level.totalXp ?? 0
  const dailyLimit = DAILY_XP_CAP
  const todayPercent = Math.min(100, Math.round((todayXp.earned / dailyLimit) * 100))

  return (
    <div className="flex flex-col">
      <PageTitle title="XP 적립 내역" backTo={paths.myPage} backLabel="마이페이지로 돌아가기" />

      <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-6">
        <div className="flex min-w-0 flex-col gap-6">
          <SegmentedTabs
            label="XP 분류"
            options={xpFilterOptions}
            value={filter}
            onChange={setFilter}
          />

          {history.loading ? (
            <p className="text-content-muted px-1 text-sm leading-[21px]">
              XP 내역을 불러오고 있어요
            </p>
          ) : history.error ? (
            <p
              role="status"
              className="bg-background-card text-content-secondary rounded-lg px-4 py-10 text-center text-sm leading-[21px]"
            >
              XP 내역을 불러오지 못했어요.
            </p>
          ) : days.length === 0 ? (
            <p className="bg-background-card text-content-secondary rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
              이 분류로 받은 XP가 없어요.
            </p>
          ) : (
            days.map((day) => (
              <section key={day.date} aria-label={day.date} className="flex flex-col">
                <div className="flex items-center justify-between gap-3 px-1">
                  <h2 className="text-content-muted text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
                    {day.date}
                  </h2>
                  <p className="text-content-secondary text-[13px] leading-[19.5px] font-black tracking-[-0.15px]">
                    {formatXpAmount(dayTotal(day))} XP
                  </p>
                </div>

                <ul className="bg-background-card mt-2 flex flex-col rounded-lg px-4 py-1">
                  {day.entries.map((entry) => (
                    <EntryRow key={entry.id} entry={entry} />
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          <section
            aria-label="누적 XP"
            className="bg-background-card flex flex-col gap-5 rounded-lg p-5"
          >
            <p className="flex flex-col gap-1">
              <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
                누적 XP
              </span>
              <span className="text-content text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
                {totalXp.toLocaleString()}
              </span>
            </p>

            <div className="flex flex-col gap-2">
              <p className="text-content flex items-center justify-between gap-3 text-[13px] leading-[19.5px] tracking-[-0.15px]">
                <span>오늘 얻은 XP</span>
                <span className="font-bold">
                  {todayXp.earned} / {dailyLimit}
                </span>
              </p>

              <span
                role="progressbar"
                aria-label="오늘 얻은 XP"
                aria-valuemin={0}
                aria-valuemax={dailyLimit}
                aria-valuenow={todayXp.earned}
                className="bg-background-disabled h-1 w-full overflow-hidden rounded-xs"
              >
                <span
                  aria-hidden="true"
                  className="bg-brand block h-1"
                  style={{ width: `${todayPercent}%` }}
                />
              </span>

              <p className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]">
                하루에 받을 수 있는 XP는 최대 {dailyLimit}이에요. 같은 친구와는 하루 3번까지만 대결
                XP가 들어와요.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
