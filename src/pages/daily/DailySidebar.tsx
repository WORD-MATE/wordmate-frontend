import { Link } from 'react-router-dom'
import { getMornings, saveMorningWords, type Morning } from '@/api/morning'
import { CompletedIcon, PlusAltIcon } from '@/components/icons/WordmateIcons'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import { pastDateLabel, quizTypesLabel } from '@/pages/daily/dailySentenceData'
import { paths } from '@/routes/paths'

const PAST_SIZE = 5

export default function DailySidebar({ morning }: { morning: Morning }) {
  const pastQuery = useApiQuery('morning/list', () => getMornings({ size: PAST_SIZE }))
  const saveMutation = useApiMutation(() => saveMorningWords(morning.date))
  const saved = saveMutation.data

  const past = (pastQuery.data?.items ?? []).filter((item) => item.date !== morning.date)

  return (
    <div className="flex flex-col gap-8">
      <section
        aria-label="오늘의 퀴즈"
        className="bg-background-card flex flex-col gap-2.5 rounded-lg p-5"
      >
        <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
          오늘의 퀴즈
        </h2>
        <p className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
          {quizTypesLabel(morning.quizzes)} {morning.quizzes.length}문제
          {morning.completed ? ' · 오늘은 이미 풀었어요' : ''}
        </p>

        <Link
          to={paths.todaySentenceQuiz}
          className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-12 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]"
        >
          {morning.completed ? '퀴즈 다시 보기' : '퀴즈 풀고 XP 받기'}
        </Link>

        <button
          type="button"
          onClick={() => void saveMutation.run()}
          disabled={saveMutation.pending || saved !== null}
          className="text-content-secondary hover:bg-background-subtle flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold disabled:cursor-default disabled:hover:bg-transparent"
        >
          {saved === null && !saveMutation.pending && <PlusAltIcon />}
          {saved !== null
            ? `내 단어팩에 ${saved.saved}개 저장했어요`
            : saveMutation.pending
              ? '저장하고 있어요'
              : '핵심 어휘 내 단어팩에 저장'}
        </button>

        {saveMutation.error !== null && (
          <p role="status" className="text-alert text-[13px] leading-[19.5px]">
            저장하지 못했어요. 다시 시도해주세요.
          </p>
        )}
      </section>

      <section aria-label="지난 문장" className="flex flex-col">
        <h2 className="text-content text-lg leading-[27px] font-bold tracking-[-0.36px]">
          지난 문장
        </h2>

        {past.length === 0 ? (
          <p role="status" className="text-content-muted pt-3 text-sm">
            {pastQuery.loading ? '불러오고 있어요' : '지난 문장이 없어요'}
          </p>
        ) : (
          <ul className="bg-background-card mt-3.5 flex flex-col rounded-lg px-5 py-1">
            {past.map((item) => (
              <li
                key={item.date}
                className="border-border-default flex items-center gap-3.5 border-b py-3.5 last:border-b-0"
              >
                <span className="text-content-muted w-10 shrink-0 text-[13px] leading-[19.5px] tracking-[-0.15px]">
                  {pastDateLabel(item.date)}
                </span>
                <span className="text-content min-w-0 flex-1 truncate text-sm leading-[21px] font-semibold tracking-[-0.15px]">
                  {item.sentence}
                </span>
                {item.completed && (
                  <span
                    role="img"
                    aria-label="퀴즈 완료"
                    className="bg-brand flex size-5 shrink-0 items-center justify-center rounded-full"
                  >
                    <CompletedIcon />
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
