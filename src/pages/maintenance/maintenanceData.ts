export type MaintenanceInfo = {
  message: string | null
  endsAt: string | null
}

export const maintenanceInfo: MaintenanceInfo = {
  message: '더 안정적인 서비스를 위해 점검하고 있어요. 점검이 끝나면 다시 이용할 수 있어요.',
  endsAt: '2026-11-12T04:00:00+09:00',
}

export const DEFAULT_MAINTENANCE_MESSAGE = '서버 점검 중입니다.'

const kstFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const HAS_OFFSET = /(Z|[+-]\d{2}:?\d{2})$/i

// 항상 한국 시간(KST)으로 표기한다. 오프셋이 없는 값은 KST로 본다.
export function formatMaintenanceEnd(endsAt: string | null) {
  if (!endsAt) return null
  const end = new Date(HAS_OFFSET.test(endsAt) ? endsAt : `${endsAt}+09:00`)
  if (Number.isNaN(end.getTime())) return null

  const parts = Object.fromEntries(kstFormat.formatToParts(end).map((p) => [p.type, p.value]))
  return `${parts.month}월 ${parts.day}일(${parts.weekday}) ${parts.hour}:${parts.minute}까지`
}
