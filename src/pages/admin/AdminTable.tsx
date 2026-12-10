import type { ReactNode, TdHTMLAttributes } from 'react'

export function AdminTable({ label, children }: { label: string; children: ReactNode }) {
  return (
    <table aria-label={label} className="w-full border-collapse text-sm max-md:block">
      {children}
    </table>
  )
}

export function AdminTableHead({ children }: { children: ReactNode }) {
  return (
    <thead className="max-md:hidden">
      <tr>{children}</tr>
    </thead>
  )
}

export function AdminTableBody({ children }: { children: ReactNode }) {
  return <tbody className="max-md:border-content max-md:block max-md:border-t">{children}</tbody>
}

type Align = { numeric?: boolean; shrink?: boolean }

const alignClass = ({ numeric, shrink }: Align, fallback = '') =>
  `${numeric ? 'text-right whitespace-nowrap tabular-nums max-md:text-left' : fallback} ${
    shrink ? 'w-px whitespace-nowrap max-md:w-auto' : ''
  }`

const mobileDisplay = (label: string | undefined, hideOnMobile: boolean) =>
  hideOnMobile
    ? 'max-md:hidden'
    : label
      ? 'max-md:before:text-content-muted max-md:flex max-md:flex-wrap max-md:items-baseline max-md:gap-x-1.5 max-md:text-[13px] max-md:before:mr-auto max-md:before:content-[attr(data-label)]'
      : 'max-md:block'

export function HeadCell({ children, ...align }: Align & { children?: ReactNode }) {
  return (
    <th
      scope="col"
      className={`text-content-muted border-content h-10 border-b px-3 text-[13px] font-medium whitespace-nowrap first:pl-0 last:pr-0 ${alignClass(align, 'text-left')}`}
    >
      {children}
    </th>
  )
}

type RowProps = {
  children: ReactNode
  onOpen?: () => void
}

export function AdminTableRow({ children, onOpen }: RowProps) {
  // 텍스트를 드래그해 선택하는 중에는 행 클릭으로 보지 않는다.
  const handleClick = onOpen
    ? () => {
        if (window.getSelection()?.toString()) return
        onOpen()
      }
    : undefined

  return (
    <tr
      onClick={handleClick}
      className={`max-md:border-border-default max-md:block max-md:border-b max-md:py-3 ${
        onOpen ? 'hover:bg-background-card cursor-pointer transition-colors' : ''
      }`}
    >
      {children}
    </tr>
  )
}

type CellProps = Align &
  Omit<TdHTMLAttributes<HTMLTableCellElement>, 'className'> & {
    label?: string
    hideOnMobile?: boolean
    muted?: boolean
    className?: string
    children?: ReactNode
  }

export function Cell({
  label,
  hideOnMobile = false,
  muted = false,
  numeric,
  shrink,
  className = '',
  children,
  ...rest
}: CellProps) {
  return (
    <td
      data-label={label}
      className={`border-border-default h-[52px] border-b px-3 py-2 align-middle first:pl-0 last:pr-0 max-md:h-auto max-md:border-0 max-md:px-0 max-md:py-0.5 max-md:first:mb-1 ${mobileDisplay(label, hideOnMobile)} ${shrink ? 'max-md:mt-2' : ''} ${
        muted ? 'text-content-muted' : 'text-content'
      } ${alignClass({ numeric, shrink })} ${className}`}
      {...rest}
    >
      {children}
    </td>
  )
}

export function CellSub({ children }: { children: ReactNode }) {
  return <span className="text-content-muted mt-0.5 block text-xs leading-[18px]">{children}</span>
}
