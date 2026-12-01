import { useSyncExternalStore } from 'react'
import { defaultFeaturedBadgeId } from '@/pages/my-page/badgesData'

let featuredBadgeId = defaultFeaturedBadgeId
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSnapshot = () => featuredBadgeId

export function setFeaturedBadgeId(badgeId: string) {
  if (badgeId === featuredBadgeId) return
  featuredBadgeId = badgeId
  listeners.forEach((listener) => listener())
}

export function resetFeaturedBadgeId() {
  setFeaturedBadgeId(defaultFeaturedBadgeId)
}

export function useFeaturedBadgeId() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
