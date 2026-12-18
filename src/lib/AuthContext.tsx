import { useCallback, useMemo, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useMe } from '@/hooks/queries'
import { clearSession, hasSession, markSignedIn } from '@/lib/session'
import { authApi } from '@/lib/services'
import { AuthContext, type AuthContextValue } from '@/lib/authContextValue'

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
