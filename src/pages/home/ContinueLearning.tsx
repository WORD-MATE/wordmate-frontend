import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRightAltIcon, ChevronRight20Icon } from '@/components/icons/WordmateIcons'
import { Link } from 'react-router-dom'
import { paths, studySettingsPath } from '@/routes/paths'
import type { HomeContinueStudy } from '@/lib/types'

type Props = {
  study: HomeContinueStudy
}

export default function ContinueLearning({ study }: Props) {
  const modeLabel =
    study.mode === 'MULTIPLE_CHOICE' ? '4지선다' : study.mode === 'TYPING' ? '타이핑' : '플래시카드'

  return (
    <section>
      <div className="flex items-end justify-between">
        <h2 className="text-content text-[18px] leading-[27px] font-bold tracking-[-0.36px]">
          이어서 학습
        </h2>
        <Link to={paths.wordPacks} className="flex items-center gap-0.5">
          <span className="text-content-muted text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
            전체 단어팩
          </span>
          <ArrowRightAltIcon />
        </Link>
      </div>

      <div className="pt-3.5">
        <Link
          to={studySettingsPath(study.packId)}
          className="bg-background-card flex w-full flex-col gap-4 rounded-lg p-5 text-left"
        >
          <span className="flex w-full items-center gap-3">
            <span className="flex flex-1 flex-col gap-1">
              <span className="text-content text-[18px] leading-[27px] font-extrabold tracking-[-0.36px]">
                {study.packName}
              </span>
              <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
                {modeLabel} · 남은 {study.remaining}문제
              </span>
            </span>
            <ChevronRight20Icon />
          </span>

          <span className="flex w-full items-center gap-3">
            <span className="bg-background-disabled h-1 flex-1 overflow-clip rounded-xs">
              <span className="bg-brand block h-1" style={{ width: `${study.progress}%` }} />
            </span>
            <span className="text-content text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
              {study.progress}%
            </span>
          </span>
        </Link>
      </div>
    </section>
  )
}
