const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export function relativeTime(iso: string, now: Date = new Date()) {
  const target = new Date(iso)
  if (Number.isNaN(target.getTime())) return ''

  const diff = now.getTime() - target.getTime()
  if (diff < MINUTE) return '방금'
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}분 전`
  if (diff < DAY) return `${Math.floor(diff / HOUR)}시간 전`
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)}일 전`

  return shortDate(iso)
}

export function shortDate(iso: string) {
  const target = new Date(iso)
  if (Number.isNaN(target.getTime())) return ''

  return `${target.getMonth() + 1}월 ${target.getDate()}일`
}

export function clockTime(iso: string) {
  const target = new Date(iso)
  if (Number.isNaN(target.getTime())) return ''

  return `${String(target.getHours()).padStart(2, '0')}:${String(target.getMinutes()).padStart(2, '0')}`
}
