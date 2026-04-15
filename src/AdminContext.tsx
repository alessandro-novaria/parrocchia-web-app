import { createContext, useContext } from 'react'

// Interface del context
interface AdminCtx {
  isAdmin: boolean
  onApriAdmin: () => void
  onLogout: () => void
  isEditMode: boolean
  setIsEditMode: (v: boolean) => void
}

// Creo un context di tipo AdminCtx con valori di default
export const AdminContext = createContext<AdminCtx>({
  isAdmin: false,
  onApriAdmin: () => { },
  onLogout: () => { },
  isEditMode: false,
  setIsEditMode: () => { },
})

// Hook/alias per usare AdminContext nei componenti
export const useAdmin = () => useContext(AdminContext)
