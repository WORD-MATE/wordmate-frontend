export type Participant = {
  id: string
  name: string
  caption: string
  host?: boolean
}

export const waitingRoom = {
  code: 'K7Q2MX',
  packName: '수능 필수 영단어 Day 12',
  direction: '영어 4지선다',
  questions: '10문항 · 문항당 10초',
  capacity: 8,
}

export const initialParticipants: Participant[] = [
  { id: 'me', name: '한국 (나)', caption: '2학년 2반 · 실버', host: true },
  { id: 'anyul', name: '안율', caption: '1학년 4반 · 골드' },
]

export const inviteLink = (code: string) => `https://wordmate.app/battle/join/${code}`
