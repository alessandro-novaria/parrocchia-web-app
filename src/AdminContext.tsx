import { createContext, useContext } from 'react'

interface AdminCtx {
  isAdmin: boolean
  onApriAdmin: () => void
  onLogout: () => void
  isEditMode: boolean
  setIsEditMode: (v: boolean) => void
}

export const AdminContext = createContext<AdminCtx>({
  isAdmin: false,
  onApriAdmin: () => {},
  onLogout: () => {},
  isEditMode: false,
  setIsEditMode: () => {},
})
export const useAdmin = () => useContext(AdminContext)
