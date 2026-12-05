import { getXpHistory } from '@/api/users'
import { useApiQuery } from '@/hooks/useApiQuery'

export const DAILY_XP_CAP = 500

const isSameDay = (iso: string, today: Date) => {
  const target = new Date(iso)

  return (
    target.getFullYear() === today.getFullYear() &&
    target.getMonth() === today.getMonth() &&
    target.getDate() === today.getDate()
  )
}

export function useTodayXp() {
  const query = useApiQuery('xp-history/today', () => getXpHistory({ size: 100 }))
  const today = new Date()

  const earned = (query.data?.items ?? [])
    .filter((log) => log.blockedReason === null && isSameDay(log.createdAt, today))
    .reduce((total, log) => total + log.amount, 0)

  return { earned, cap: DAILY_XP_CAP, loading: query.loading }
}
