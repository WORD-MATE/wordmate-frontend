import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CompletedIcon, PlusAltIcon } from '@/components/icons/WordmateIcons'
import { useMorningList, useSaveMorningWords } from '@/hooks/queries'
import { paths } from '@/routes/paths'

type Props = {
  date?: string
  streak?: { current: number; todayDone: boolean }
  completed?: boolean
}

export default function DailySidebar({ date, streak, completed }: Props) {
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const { data } = useMorningList()
  const saveMutation = useSaveMorningWords()
  const pastSentences = data?.pages.flatMap((p) => p.items) ?? []

  const handleSaveWords = async () => {
    if (!date) return
    setSaving(true)
    setSaveError(false)
    try {
      await saveMutation.mutateAsync(date)
      setSaved(true)
    } catch {
      setSaveError(true)
    } finally {
      setSaving(false)
    }
  }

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
          {completed ? '퀴즈 완료!' : '퀴즈를 풀고 XP를 받으세요'}
          {streak && ` · ${streak.current}일 연속`}
        </p>

        <Link
          to={paths.todaySentenceQuiz}
          className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-12 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]"
        >
          {completed ? '다시 풀기' : '퀴즈 풀고 XP 받기'}
        </Link>

        <button
          type="button"
          onClick={handleSaveWords}
          disabled={saved}
          className="text-content-secondary hover:bg-background-subtle flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold disabled:cursor-default disabled:hover:bg-transparent"
        >
          {!saved && !saving && <PlusAltIcon />}
          {saved
            ? '내 단어팩에 저장했어요'
            : saving
              ? '저장하고 있어요'
              : '핵심 어휘 내 단어팩에 저장'}
        </button>

        {saveError && (
          <p role="status" className="text-alert text-[13px] leading-[19.5px]">
            저장하지 못했어요. 다시 시도해주세요.
          </p>
        )}
      </section>

      {pastSentences.length > 0 && (
        <section aria-label="지난 문장" className="flex flex-col">
          <h2 className="text-content text-lg leading-[27px] font-bold tracking-[-0.36px]">
            지난 문장
          </h2>

          <ul className="bg-background-card mt-3.5 flex flex-col rounded-lg px-5 py-1">
            {pastSentences.map((past) => (
              <li
                key={past.date}
                className="border-border-default flex items-center gap-3.5 border-b py-3.5 last:border-b-0"
              >
                <span className="text-content-muted w-10 shrink-0 text-[13px] leading-[19.5px] tracking-[-0.15px]">
                  {past.date.slice(5).replace('-', '.')}
                </span>
                <span className="text-content min-w-0 flex-1 truncate text-sm leading-[21px] font-semibold tracking-[-0.15px]">
                  {past.sentence}
                </span>
                {past.completed && (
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
        </section>
      )}
    </div>
  )
}
