import type { Morning } from '@/api/morning'
import streakFire from '@/assets/streak-fire.png'
import { TranslateIcon } from '@/components/icons/WordmateIcons'
import { useSpeakEnglish } from '@/hooks/useSpeakEnglish'
import type { MorningSentence } from '@/lib/types'

type Props = {
  morning?: MorningSentence | null
}

export default function SentenceCard({ morning }: Props) {
  const { speak, canSpeak, unavailableTitle } = useSpeakEnglish()

  if (!morning) return null

  const dateLabel = new Date(morning.date).toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
  })

  return (
    <section
      aria-label="오늘의 문장"
      className="bg-background-card desktop:p-11 flex flex-col gap-3.5 rounded-lg p-6"
    >
      <p className="flex items-center gap-2">
        <span className="text-content-secondary text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
          {dateLabel}
        </span>
        {morning.streak.current > 0 && (
          <span className="bg-brand text-content-on-accent flex h-[22px] items-center gap-1 rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.15px]">
            <img src={streakFire} alt="" aria-hidden="true" width={13} height={13} />
            {morning.streak.current}일 연속
          </span>
        )}
      </p>

      <p className="text-content desktop:text-[36px] desktop:leading-[48.6px] text-[28px] leading-[42px] font-extrabold tracking-[-0.9px]">
        {morning.sentence}
      </p>

      <p className="text-content-secondary text-[15px] leading-[22.5px] tracking-[-0.15px]">
        {morning.translation}
      </p>

      <div className="pt-1">
        <button
          type="button"
          onClick={() => speak(morning.sentence)}
          disabled={!canSpeak}
          title={unavailableTitle}
          className="bg-background-subtle text-content hover:bg-background-disabled flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold disabled:cursor-not-allowed disabled:opacity-50"
        >
          <TranslateIcon />
          문장 듣기
        </button>
      </div>
    </section>
  )
}
