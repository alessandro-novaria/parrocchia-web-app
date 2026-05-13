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
  logoFavicon: Logo | null
  setLogoChiesa: (logo: Logo | null) => void
  setLogoDiocesi: (logo: Logo | null) => void
  setLogoFavicon: (logo: Logo | null) => void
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
  logoFavicon: null,
  setLogoChiesa: () => { },
  setLogoDiocesi: () => { },
  setLogoFavicon: () => { },
})

// Hook/alias per usare AdminContext nei componenti
export const useAdmin = () => useContext(AdminContext)
