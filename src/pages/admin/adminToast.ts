import { createContext, useContext } from 'react'

export type ShowToast = (message: string) => void

export const AdminToastContext = createContext<ShowToast>(() => {})

export const useAdminToast = () => useContext(AdminToastContext)
