import { useCallback, useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import AdminIcon from '@/pages/admin/AdminIcon'
import { handleRadioGroupKeys } from '@/components/controls/radioGroupKeys'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'
import { buttonClass } from '@/pages/admin/adminStyles'

type AdminPageHeaderProps = {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  back?: { label: string; to?: string; onClick?: () => void }
  meta?: ReactNode
}

const backClass =
  'text-content-muted hover:bg-background-subtle hover:text-content mb-3 -ml-1.5 inline-flex items-center gap-0.5 rounded-sm px-1.5 py-1 text-[13px] leading-[19.5px] font-medium'

export function AdminPageHeader({ title, description, actions, back, meta }: AdminPageHeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        {back &&
          (back.to ? (
            <Link to={back.to} className={backClass}>
              <AdminIcon name="chevronLeft" size={16} />
              {back.label}
            </Link>
          ) : (
            <button type="button" onClick={back.onClick} className={backClass}>
              <AdminIcon name="chevronLeft" size={16} />
              {back.label}
            </button>
          ))}
        <h1 className="text-content flex flex-wrap items-center gap-x-3 gap-y-2 text-2xl leading-[1.3] font-extrabold tracking-[-0.48px] lg:text-[28px] lg:tracking-[-0.84px]">
          {title}
        </h1>
        {description && (
          <p className="text-content-secondary pt-1 text-sm leading-[21px]">{description}</p>
        )}
        {meta && <p className="text-content-secondary pt-1 text-sm leading-[21px]">{meta}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </header>
  )
}

type AdminSectionProps = {
  title?: string
  count?: ReactNode
  description?: ReactNode
  action?: ReactNode
  flush?: boolean
  className?: string
  children: ReactNode
}

export function AdminSection({
  title,
  count,
  description,
  action,
  flush = false,
  className = '',
  children,
}: AdminSectionProps) {
  const titleId = useId()
  const hasHead = Boolean(title || action)

  return (
    <section
      aria-labelledby={title ? titleId : undefined}
      className={`flex min-w-0 flex-col ${flush ? '' : 'gap-4'} ${className}`}
    >
      {hasHead && (
        <div
          className={`flex items-end justify-between gap-3 pb-3 ${flush ? '' : 'border-content border-b'}`}
        >
          {title && (
            <h2 className="text-content flex items-baseline gap-2 text-[15px] leading-[22.5px] font-bold">
              <span id={titleId}>{title}</span>
              {count !== undefined && (
                <small className="text-content-muted text-[13px] font-medium tabular-nums">
                  {count}
                </small>
              )}
            </h2>
          )}
          {action}
        </div>
      )}
      {description && (
        <p
          className={`text-content-secondary text-[13px] leading-[1.6] ${
            flush ? '-mt-2 pb-2' : hasHead ? '-mt-1' : ''
          }`}
        >
          {description}
        </p>
      )}
      {children}
    </section>
  )
}

type TagTone = 'default' | 'accent' | 'danger'

const tagTone: Record<TagTone, string> = {
  default: 'bg-background-disabled text-content-secondary',
  accent: 'bg-brand text-content-on-accent',
  danger: 'bg-error text-white',
}

export function AdminTag({ tone = 'default', children }: { tone?: TagTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex h-[22px] shrink-0 items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold whitespace-nowrap tabular-nums ${tagTone[tone]}`}
    >
      {children}
    </span>
  )
}

export function DoneNote({ children }: { children: ReactNode }) {
  return (
    <p className="text-content-secondary flex items-center gap-2 text-sm leading-[21px]">
      <span className="bg-brand text-content-on-accent flex size-5 shrink-0 items-center justify-center rounded-full">
        <AdminIcon name="check" size={14} />
      </span>
      {children}
    </p>
  )
}

export function AdminNotice({
  tone = 'warning',
  children,
}: {
  tone?: 'warning' | 'danger'
  children: ReactNode
}) {
  return (
    <div className="bg-background-card flex gap-2 rounded-md px-4 py-3 text-sm leading-[1.6]">
      <AdminIcon
        name="info"
        size={18}
        className={`mt-[3px] shrink-0 ${tone === 'danger' ? 'text-error' : 'text-learning'}`}
      />
      <div className="flex min-w-0 flex-col items-start gap-2">{children}</div>
    </div>
  )
}

export function KeyValueList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-2 text-sm leading-[21px]">
      {items.map(({ label, value }) => (
        <div key={label} className="grid grid-cols-[88px_minmax(0,1fr)] gap-4">
          <dt className="text-content-muted">{label}</dt>
          <dd className="text-content">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

type ChoiceOption<T extends string> = { id: T; label: string }

type ChoiceGroupProps<T extends string> = {
  label: string
  labelHidden?: boolean
  options: ChoiceOption<T>[]
  value: T | null
  onChange: (value: T) => void
}

export function ChoiceGroup<T extends string>({
  label,
  labelHidden = false,
  options,
  value,
  onChange,
}: ChoiceGroupProps<T>) {
  const labelId = useId()
  const focusable = value ?? options[0]?.id

  return (
    <div className="flex flex-col gap-1.5">
      <span
        id={labelId}
        className={labelHidden ? 'sr-only' : 'text-content text-[13px] font-semibold'}
      >
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={handleRadioGroupKeys}
        className="flex flex-wrap gap-1.5"
      >
        {options.map((option) => {
          const selected = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={option.id === focusable ? 0 : -1}
              onClick={() => onChange(option.id)}
              className={`focus-visible:ring-content flex h-10 items-center rounded-md px-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                selected
                  ? 'bg-content text-background'
                  : 'bg-background-subtle text-content-secondary hover:bg-background-disabled'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

type InboxItemProps = {
  selected: boolean
  onSelect: () => void
  pendingLabel?: string
  category: ReactNode
  when: ReactNode
  title: string
  meta?: ReactNode
}

export function InboxItem({
  selected,
  onSelect,
  pendingLabel,
  category,
  when,
  title,
  meta,
}: InboxItemProps) {
  return (
    <li className="border-border-default border-b">
      <button
        type="button"
        aria-current={selected ? 'true' : undefined}
        onClick={onSelect}
        className={`flex w-full flex-col gap-1 p-3 text-left transition-colors ${
          selected ? 'bg-background-subtle' : 'hover:bg-background-card'
        }`}
      >
        <span className="text-content-muted flex items-center gap-1.5 text-xs leading-[18px]">
          {pendingLabel && (
            <span className="bg-content size-1.5 shrink-0 rounded-full">
              <span className="sr-only">{pendingLabel}</span>
            </span>
          )}
          <span className="min-w-0 truncate">{category}</span>
          <span className="ml-auto whitespace-nowrap">{when}</span>
        </span>
        <span className="text-content truncate text-[15px] leading-[22.5px] font-semibold">
          {title}
        </span>
        {meta && (
          <span className="text-content-secondary truncate text-[13px] leading-[19.5px]">
            {meta}
          </span>
        )}
      </button>
    </li>
  )
}

export function InboxList({
  label,
  filters,
  empty,
  children,
}: {
  label: string
  filters?: ReactNode
  empty?: string
  children: ReactNode
}) {
  return (
    <div className="min-w-0">
      {filters && <div className="flex gap-1.5 overflow-x-auto pb-3">{filters}</div>}
      <ul aria-label={label} className="border-content border-t">
        {children}
        {empty && <li className="text-content-muted py-6 text-sm">{empty}</li>}
      </ul>
    </div>
  )
}

export function DetailPanel({
  label,
  eyebrow,
  title,
  tag,
  selectionKey,
  children,
}: {
  label: string
  eyebrow: ReactNode
  title: string
  tag?: ReactNode
  /** 선택 항목이 바뀌었는지 구분하는 값. 제목이 같은 항목이 있을 때 넘겨요. */
  selectionKey?: string
  children: ReactNode
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const firstRenderRef = useRef(true)
  const changeKey = selectionKey ?? title

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false
      return
    }
    const narrow = window.matchMedia?.('(max-width: 899px)').matches
    if (narrow) sectionRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [changeKey])

  return (
    <section
      ref={sectionRef}
      aria-label={label}
      className="flex min-w-0 scroll-mt-[116px] flex-col gap-6 min-[900px]:sticky min-[900px]:top-[116px] lg:top-6"
    >
      <div className="border-content flex items-start justify-between gap-3 border-b pb-4">
        <div className="min-w-0">
          <p className="text-content-muted text-[13px] leading-[19.5px]">{eyebrow}</p>
          <h2 className="text-content pt-1 text-[22px] leading-[1.35] font-bold tracking-[-0.44px]">
            {title}
          </h2>
        </div>
        {tag}
      </div>
      {children}
    </section>
  )
}

export function Divider() {
  return <div className="bg-border-default h-px" />
}

export function Quote({ children }: { children: ReactNode }) {
  return (
    <p className="bg-background-card text-content rounded-md p-4 text-[15px] leading-[1.7] whitespace-pre-wrap">
      {children}
    </p>
  )
}

type AdminDialogProps = {
  title: string
  description?: ReactNode
  children?: ReactNode
  confirmLabel: string
  confirmVariant?: 'primary' | 'danger'
  confirmDisabled?: boolean
  onConfirm: () => void
  onClose: () => void
}

export function AdminDialog({
  title,
  description,
  children,
  confirmLabel,
  confirmVariant = 'primary',
  confirmDisabled = false,
  onConfirm,
  onClose,
}: AdminDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  const onCloseRef = useRef(onClose)
  useLayoutEffect(() => {
    onCloseRef.current = onClose
  })
  const stableClose = useCallback(() => onCloseRef.current(), [])
  const dialogRef = useDialogBehavior(stableClose, cancelRef)
  const baseId = useId()
  const titleId = `${baseId}-title`
  const descriptionId = `${baseId}-description`

  return (
    <div
      className="bg-overlay/45 fixed inset-0 z-40 flex items-center justify-center p-4"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        ref={dialogRef}
        tabIndex={-1}
        className="bg-background flex max-h-full w-full max-w-[480px] flex-col overflow-y-auto rounded-lg p-7"
      >
        <h2
          id={titleId}
          className="text-content text-[19px] leading-[28.5px] font-extrabold tracking-[-0.15px]"
        >
          {title}
        </h2>
        {description && (
          <p
            id={descriptionId}
            className="text-content-secondary pt-1.5 text-[15px] leading-[22.5px] tracking-[-0.15px]"
          >
            {description}
          </p>
        )}
        {children && <div className="pt-4">{children}</div>}
        <div className="flex gap-2 pt-6">
          <button
            type="button"
            ref={cancelRef}
            onClick={onClose}
            className={`${buttonClass('secondary', 'lg')} flex-1`}
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirmDisabled}
            className={`${buttonClass(confirmVariant, 'lg')} flex-1`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function LengthCounter({ length, max }: { length: number; max: number }) {
  return (
    <p
      className={`self-end text-xs leading-[18px] tabular-nums ${
        length >= max ? 'text-error' : 'text-content-muted'
      }`}
    >
      {length}/{max}
    </p>
  )
}
