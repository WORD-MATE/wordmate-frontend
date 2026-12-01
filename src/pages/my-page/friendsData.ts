export type FriendTab = 'friends' | 'received' | 'sent' | 'blocked'

export type Person = {
  id: string
  name: string
  classroom: string
}

export type Friend = Person & { level: number; tier: string }

export type FriendRequest = Person & { note: string }

export const friends: Friend[] = [
  { id: 'f-1', name: '조성목', classroom: '1학년 3반', level: 23, tier: '골드' },
  { id: 'f-2', name: '박지호', classroom: '1학년 3반', level: 22, tier: '골드' },
  { id: 'f-3', name: '김하늘', classroom: '1학년 3반', level: 21, tier: '실버' },
  { id: 'f-4', name: '이서준', classroom: '1학년 3반', level: 20, tier: '실버' },
  { id: 'f-5', name: '최유진', classroom: '1학년 3반', level: 19, tier: '실버' },
]

export const receivedRequests: FriendRequest[] = [
  { id: 'r-1', name: '한지우', classroom: '1학년 3반', note: '2시간 전 요청' },
  { id: 'r-2', name: '오민석', classroom: '1학년 3반', note: '2일 전 요청' },
]

export const sentRequests: FriendRequest[] = [
  { id: 's-1', name: '정다은', classroom: '1학년 3반', note: '수락 기다리는 중' },
]

export const blockedPeople: Person[] = [{ id: 'b-1', name: '강태윤', classroom: '1학년 3반' }]

export const friendSubtitle = (friend: Friend) =>
  `${friend.classroom} · Lv.${friend.level} ${friend.tier}`
