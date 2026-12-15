import { createContext, useContext, useCallback, useMemo, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useMe } from '@/hooks/queries'
import { clearSession, hasSession, markSignedIn } from '@/lib/auth'
import { authApi } from '@/lib/services'
import type { Me } from '@/lib/types'

type AuthContextValue = {
  user: Me | null
  isLoading: boolean
  isLoggedIn: boolean
  login: () => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const session = hasSession()
  const { data: user, isLoading } = useMe()

  const login = useCallback(() => {
    markSignedIn()
    qc.invalidateQueries({ queryKey: ['me'] })
  }, [qc])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      /* ignore */
    }
    clearSession()
    qc.clear()
    window.location.href = '/login'
  }, [qc])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: user ?? null,
      isLoading: session && isLoading,
      isLoggedIn: !!user,
      login,
      logout,
    }),
    [user, isLoading, session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
