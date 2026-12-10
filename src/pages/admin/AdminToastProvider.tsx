import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AdminToastContext } from '@/pages/admin/adminToast'

const TOAST_DURATION = 2200

export default function AdminToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  const showToast = useCallback((next: string) => {
    window.clearTimeout(timerRef.current)
    setMessage(next)
    timerRef.current = window.setTimeout(() => setMessage(null), TOAST_DURATION)
  }, [])

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  return (
    <AdminToastContext.Provider value={showToast}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
      >
        {message && (
          <p className="bg-content text-background rounded-md px-4 py-3 text-sm leading-[21px] font-semibold drop-shadow-[0px_8px_16px_rgba(0,0,0,0.2)]">
            {message}
          </p>
        )}
      </div>
    </AdminToastContext.Provider>
  )
}
