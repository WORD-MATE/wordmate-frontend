import type { ReactNode } from 'react'
import { CheckIcon, GraduatedIcon, WrongCountIcon } from '@/components/icons/WordmateIcons'
import { modeLabel, type WrongNote } from '@/pages/wrong-notes/wrongNotesData'

function ModeBadge({ note }: { note: WrongNote }) {
  return (
    <span className="bg-background-disabled text-content-secondary flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold">
      {modeLabel[note.mode]}
    </span>
  )
}

function CardFrame({ children }: { children: ReactNode }) {
  return (
    <li className="bg-background-card flex h-[167px] flex-col gap-1.5 rounded-lg p-5">
      {children}
    </li>
  )
}

function CardBody({ note }: { note: WrongNote }) {
  return (
    <>
      <p className="text-content truncate text-xl leading-[30px] font-extrabold tracking-[-0.4px]">
        {note.word}
      </p>
      <p className="text-content-secondary truncate text-sm leading-[21px]">{note.meaning}</p>
    </>
  )
}

type ReviewCardProps = {
  note: WrongNote
  onGraduate: (note: WrongNote) => void
}

export function ReviewCard({ note, onGraduate }: ReviewCardProps) {
  return (
    <CardFrame>
      <div className="flex items-center justify-between pb-1">
        <ModeBadge note={note} />
        <button
          type="button"
          onClick={() => onGraduate(note)}
          aria-label={`${note.word} 졸업시키기`}
          className="group border-border-input hover:border-brand hover:bg-brand focus-visible:ring-content flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors duration-200 outline-none focus-visible:ring-2 motion-reduce:transition-none"
        >
          <span className="opacity-0 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none">
            <CheckIcon />
          </span>
        </button>
      </div>

      <CardBody note={note} />

      <div className="flex flex-1 items-end justify-between pt-3">
        <span className="text-error flex items-center gap-[3px] text-xs leading-[18px] font-bold">
          <WrongCountIcon />
          {note.wrongCount}회
        </span>
        <span className="text-content-muted text-xs leading-[18px]">
          {note.source} · {note.date}
        </span>
      </div>
    </CardFrame>
  )
}

export function GraduatedCard({ note }: { note: WrongNote }) {
  return (
    <CardFrame>
      <div className="flex items-center justify-between pb-1">
        <ModeBadge note={note} />
        <span className="text-content-secondary flex items-center gap-1 text-xs leading-[18px] font-bold tracking-[-0.15px]">
          <GraduatedIcon />
          졸업
        </span>
      </div>

      <CardBody note={note} />

      <div className="flex flex-1 items-end justify-between pt-3">
        <span className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]">
          틀린 횟수 {note.wrongCount}회
        </span>
        <span className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]">
          {note.graduatedDate} 졸업
        </span>
      </div>
    </CardFrame>
  )
}
