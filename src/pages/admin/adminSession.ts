export type SessionUser = {
  userId: string
  name: string
  isAdmin: boolean
}

export const currentUser: SessionUser = {
  userId: 'u16',
  name: '한국',
  isAdmin: true,
}
