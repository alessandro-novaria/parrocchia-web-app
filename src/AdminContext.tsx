import { createContext, useContext } from 'react'

interface AdminCtx {
  isAdmin: boolean
  onApriAdmin: () => void
}

export const AdminContext = createContext<AdminCtx>({ isAdmin: false, onApriAdmin: () => {} })
export const useAdmin = () => useContext(AdminContext)
