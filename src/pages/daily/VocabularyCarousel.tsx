import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { MorningKeyword } from '@/api/morning'
import {
  ArrowRightAltIcon,
  ChevronLeft16Icon,
  Volume20Icon,
} from '@/components/icons/WordmateIcons'
import { useSpeakEnglish } from '@/hooks/useSpeakEnglish'
import { keywordMeaning } from '@/pages/daily/dailySentenceData'
import { paths } from '@/routes/paths'

export default function VocabularyCarousel({ keywords }: { keywords: MorningKeyword[] }) {
  const { speak, canSpeak, unavailableTitle } = useSpeakEnglish()
  const [index, setIndex] = useState(0)

  const word = keywords[Math.min(index, keywords.length - 1)]

  if (!word) {
    return (
      <section aria-label="핵심 어휘" className="flex flex-col">
        <h2 className="text-content text-lg leading-[27px] font-bold tracking-[-0.36px]">
          핵심 어휘
        </h2>
        <p role="status" className="text-content-muted pt-3 text-sm">
          오늘은 핵심 어휘가 없어요
        </p>
      </section>
    )
  }

  const last = index === keywords.length - 1

  return (
    <section aria-label="핵심 어휘" className="flex flex-col">
      <h2 className="text-content text-lg leading-[27px] font-bold tracking-[-0.36px]">
        핵심 어휘
      </h2>
      <p className="text-content-secondary pt-0.5 text-[13px] leading-[19.5px] tracking-[-0.15px]">
        {index + 1} / {keywords.length}
      </p>

      <div className="bg-background-card mt-3.5 flex min-h-50 flex-col gap-1 rounded-lg px-6 pt-5 pb-6">
        <div className="flex items-center justify-between pb-2">
          <span className="text-content-muted text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
            {String(index + 1).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={() => speak(word.english)}
            disabled={!canSpeak}
            title={unavailableTitle}
            aria-label={`${word.english} 발음 듣기`}
            className="hover:bg-background-subtle flex size-10 items-center justify-center rounded-md disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Volume20Icon />
          </button>
        </div>

        <p className="text-content text-[36px] leading-[41.4px] font-extrabold tracking-[-1.08px]">
          {word.english}
        </p>
        <p className="text-content-secondary text-lg leading-[27px] font-bold tracking-[-0.15px]">
          {keywordMeaning(word)}
        </p>
        {word.example !== null && (
          <p className="text-content-muted pt-4 text-[15px] leading-[22.5px] tracking-[-0.15px]">
            {word.example}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between pt-3">
        <button
          type="button"
          onClick={() => setIndex((prev) => Math.max(0, prev - 1))}
          disabled={index === 0}
          className="bg-background-subtle text-content hover:bg-background-disabled flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft16Icon />
          이전
        </button>

        <span className="flex items-center gap-1.5" aria-hidden="true">
          {keywords.map((item, dot) => (
            <span
              key={item.index}
              className={`h-1.5 rounded-[3px] transition-[width,background-color] duration-200 motion-reduce:transition-none ${
                dot === index ? 'bg-brand w-[18px]' : 'bg-background-disabled w-1.5'
              }`}
            />
          ))}
        </span>

        {last ? (
          <Link
            to={paths.todaySentenceQuiz}
            className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold"
          >
            퀴즈 풀기
            <ArrowRightAltIcon />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setIndex((prev) => Math.min(keywords.length - 1, prev + 1))}
            className="bg-background-subtle text-content hover:bg-background-disabled flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold"
          >
            다음
            <ArrowRightAltIcon />
          </button>
        )}
      </div>
    </section>
  )
}
