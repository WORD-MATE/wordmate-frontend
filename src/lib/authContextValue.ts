import { createContext } from 'react'
import type { Me } from '@/lib/types'

export type AuthContextValue = {
  user: Me | null
  isLoading: boolean
  isLoggedIn: boolean
  login: () => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
