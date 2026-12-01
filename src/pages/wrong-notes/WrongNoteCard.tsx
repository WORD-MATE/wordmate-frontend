import type { ReactNode } from 'react'
import { CheckIcon, GraduatedIcon, WrongCountIcon } from '@/components/icons/WordmateIcons'
import { modeLabel, shortDate, type WrongNote } from '@/pages/wrong-notes/wrongNotesData'

function ModeBadge({ note, selected }: { note: WrongNote; selected?: boolean }) {
  return (
    <span
      className={`text-content-secondary flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold ${
        selected ? 'bg-background-strong' : 'bg-background-disabled'
      }`}
    >
      {modeLabel[note.mode]}
    </span>
  )
}

function CardFrame({ children, selected }: { children: ReactNode; selected?: boolean }) {
  return (
    <li
      className={`flex h-[167px] flex-col gap-1.5 rounded-lg p-5 transition-colors duration-200 motion-reduce:transition-none ${
        selected ? 'bg-background-disabled' : 'bg-background-card'
      }`}
    >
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
  selected: boolean
  onToggle: (note: WrongNote) => void
}

export function ReviewCard({ note, selected, onToggle }: ReviewCardProps) {
  return (
    <CardFrame selected={selected}>
      <div className="flex items-center justify-between pb-1">
        <ModeBadge note={note} selected={selected} />
        <button
          type="button"
          onClick={() => onToggle(note)}
          role="checkbox"
          aria-checked={selected}
          aria-label={`${note.word} 선택`}
          className={`group focus-visible:ring-content flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors duration-200 outline-none focus-visible:ring-2 motion-reduce:transition-none ${
            selected ? 'border-brand bg-brand' : 'border-border-input hover:border-brand'
          }`}
        >
          <span
            className={`transition-opacity duration-200 motion-reduce:transition-none ${
              selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
            }`}
          >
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
          {note.source} · {shortDate(note.occurredAt)}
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
          {note.graduatedAt ? `${shortDate(note.graduatedAt)} 졸업` : '졸업'}
        </span>
      </div>
    </CardFrame>
  )
}
