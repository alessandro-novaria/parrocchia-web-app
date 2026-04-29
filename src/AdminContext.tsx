import { createContext, useContext } from 'react'
import type { Logo } from './api'

// Interface del context
interface AdminCtx {
  isAdmin: boolean
  onApriAdmin: () => void
  onLogout: () => void
  isEditMode: boolean
  setIsEditMode: (v: boolean) => void
  logoChiesa: Logo | null
  logoDiocesi: Logo | null
  setLogoChiesa: (logo: Logo) => void
  setLogoDiocesi: (logo: Logo) => void
}

// Creo un context di tipo AdminCtx con valori di default
export const AdminContext = createContext<AdminCtx>({
  isAdmin: false,
  onApriAdmin: () => { },
  onLogout: () => { },
  isEditMode: false,
  setIsEditMode: () => { },
  logoChiesa: null,
  logoDiocesi: null,
  setLogoChiesa: () => { },
  setLogoDiocesi: () => { },
})

// Hook/alias per usare AdminContext nei componenti
export const useAdmin = () => useContext(AdminContext)
