import type { Morning } from '@/api/morning'
import streakFire from '@/assets/streak-fire.png'
import { TranslateIcon } from '@/components/icons/WordmateIcons'
import { useSpeakEnglish } from '@/hooks/useSpeakEnglish'
import { sentenceDateLabel, splitHighlights } from '@/pages/daily/dailySentenceData'

export default function SentenceCard({ morning }: { morning: Morning }) {
  const { speak, canSpeak, unavailableTitle } = useSpeakEnglish()
  const parts = splitHighlights(morning.sentence, morning.keywords)
  const streakDays = morning.streak?.current ?? 0

  return (
    <section
      aria-label="오늘의 문장"
      className="bg-background-card desktop:p-11 flex flex-col gap-3.5 rounded-lg p-6"
    >
      <p className="flex items-center gap-2">
        <span className="text-content-secondary text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
          {sentenceDateLabel(morning.date)}
        </span>
        {streakDays > 0 && (
          <span className="bg-brand text-content-on-accent flex h-[22px] items-center gap-1 rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.15px]">
            <img src={streakFire} alt="" aria-hidden="true" width={13} height={13} />
            {streakDays}일 연속
          </span>
        )}
      </p>

      <p className="text-content desktop:text-[36px] desktop:leading-[48.6px] text-[28px] leading-[42px] font-extrabold tracking-[-0.9px]">
        {parts.map((part) =>
          part.highlighted ? (
            <span
              key={part.id}
              className="bg-gradient-to-b from-transparent from-62% to-[rgba(200,240,75,0.45)] to-62%"
            >
              {part.text}
            </span>
          ) : (
            <span key={part.id}>{part.text}</span>
          ),
        )}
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
