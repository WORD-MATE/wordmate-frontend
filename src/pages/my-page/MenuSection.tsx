import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { MenuChevronIcon } from '@/components/icons/WordmateIcons'

const rowClass =
  'border-border-default flex min-h-14 w-full items-center gap-3 border-b py-2 text-left last:border-b-0'

export function MenuSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col">
      <h2 className="text-content-muted px-1 text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
        {title}
      </h2>
      <div className="bg-background-card mt-2 flex flex-col rounded-lg px-4 py-1">{children}</div>
    </section>
  )
}

function RowBody({ icon, label, note }: { icon: ReactNode; label: string; note?: string }) {
  return (
    <>
      <span className="flex size-[22px] shrink-0 items-center justify-center">{icon}</span>
      <span className="text-content min-w-0 flex-1 truncate text-[15px] leading-[22.5px] font-semibold tracking-[-0.15px]">
        {label}
      </span>
      {note && (
        <span className="text-content-muted shrink-0 text-[13px] leading-[19.5px] tracking-[-0.15px]">
          {note}
        </span>
      )}
    </>
  )
}

type LinkRowProps = {
  to: string
  icon: ReactNode
  label: string
  note?: string
}

export function MenuLinkRow({ to, icon, label, note }: LinkRowProps) {
  return (
    <Link to={to} className={`${rowClass} hover:bg-background-subtle -mx-4 px-4`}>
      <RowBody icon={icon} label={label} note={note} />
      <MenuChevronIcon />
    </Link>
  )
}

type ButtonRowProps = {
  onClick: () => void
  icon: ReactNode
  label: string
}

export function MenuButtonRow({ onClick, icon, label }: ButtonRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${rowClass} hover:bg-background-subtle -mx-4 px-4`}
    >
      <RowBody icon={icon} label={label} />
    </button>
  )
}

type ControlRowProps = {
  icon: ReactNode
  label: string
  children: ReactNode
}

export function MenuControlRow({ icon, label, children }: ControlRowProps) {
  return (
    <div className={rowClass}>
      <RowBody icon={icon} label={label} />
      {children}
    </div>
  )
}
