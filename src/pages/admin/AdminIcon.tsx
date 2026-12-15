import chart from '@/assets/icons/chart-24.svg'
import check from '@/assets/icons/check-24.svg'
import chevronDown from '@/assets/icons/chevron-down-24.svg'
import chevronLeft from '@/assets/icons/chevron-left-24.svg'
import chevronRight from '@/assets/icons/chevron-right-24.svg'
import close from '@/assets/icons/close-24.svg'
import edit from '@/assets/icons/edit-24.svg'
import filter from '@/assets/icons/filter-24.svg'
import info from '@/assets/icons/info-24.svg'
import inquiry from '@/assets/icons/inquiry-24.svg'
import notice from '@/assets/icons/notice-24.svg'
import plus from '@/assets/icons/plus-24.svg'
import refresh from '@/assets/icons/refresh-24.svg'
import report from '@/assets/icons/report-24.svg'
import search from '@/assets/icons/search-24.svg'
import settings from '@/assets/icons/settings-24.svg'
import sun from '@/assets/icons/sun-24.svg'
import trophy from '@/assets/icons/trophy-24.svg'
import users from '@/assets/icons/users-24.svg'

const icons = {
  chart,
  check,
  chevronDown,
  chevronLeft,
  chevronRight,
  close,
  edit,
  filter,
  info,
  inquiry,
  notice,
  plus,
  refresh,
  report,
  search,
  settings,
  sun,
  trophy,
  users,
}

export type AdminIconName = keyof typeof icons

type AdminIconProps = {
  name: AdminIconName
  size?: number
  className?: string
}

export default function AdminIcon({ name, size = 20, className = '' }: AdminIconProps) {
  const mask = `url("${icons[name]}") center / contain no-repeat`

  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{ width: size, height: size, mask, WebkitMask: mask }}
    />
  )
}
