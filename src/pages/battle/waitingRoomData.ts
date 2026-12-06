import type { BattleParticipant, BattleUser } from '@/api/battles'

export const activeParticipants = (participants: BattleParticipant[]) =>
  participants.filter(
    (participant) => participant.state === 'CONNECTED' || participant.state === 'DISCONNECTED',
  )

export const participantName = (user: BattleUser, myUserId: string | null) =>
  user.userId === myUserId ? `${user.name} (나)` : user.name

export const participantCaption = (user: BattleUser) =>
  [
    user.grade !== null && user.classNo !== null ? `${user.grade}학년 ${user.classNo}반` : null,
    user.tier,
  ]
    .filter((part): part is string => Boolean(part))
    .join(' · ')
