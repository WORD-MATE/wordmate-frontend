export type MaintenanceInfo = {
  message: string | null
  endsAt: string | null
}

export const maintenanceInfo: MaintenanceInfo = {
  message: '더 안정적인 서비스를 위해 점검하고 있어요. 점검이 끝나면 다시 이용할 수 있어요.',
  endsAt: '2026-11-12T04:00:00+09:00',
}

export const DEFAULT_MAINTENANCE_MESSAGE = '서버 점검 중입니다.'

const weekdays = ['일', '월', '화', '수', '목', '금', '토']

const pad = (value: number) => String(value).padStart(2, '0')

export function formatMaintenanceEnd(endsAt: string | null) {
  if (!endsAt) return null
  const end = new Date(endsAt)
  if (Number.isNaN(end.getTime())) return null

  const day = `${end.getMonth() + 1}월 ${end.getDate()}일(${weekdays[end.getDay()]})`
  return `${day} ${pad(end.getHours())}:${pad(end.getMinutes())}까지`
}
