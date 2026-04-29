import { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigation } from 'react-router-dom'
import './style/App.css'
import { AdminContext, useAdmin } from './AdminContext'
import { loginAdmin, fetchLoghi } from './api'
import type { Logo } from './api'
import CampoPassword from './components/CampoPassword'

//* ----------------------------------------------------------------------------------------------------
//* Funzioni ScrollTop e MatitaBtn
// Scrolla in cima ad ogni cambio pagina
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

// Funzione per la matita per la modifica
function MatitaBtn() {
  // Ricavo l'url corrente e lo stato admin/modifica dal context AdminContext
  const location = useLocation()
  const { isAdmin, isEditMode, setIsEditMode } = useAdmin()

  // Resetto la modalità modifica ad ogni cambio di url
  useEffect(() => {
    setIsEditMode(false)
  }, [location.pathname])

  // Mostra solo sulle pagine che supportano la modifica
  const isOperaPage = /^\/opera\/[^/]+$/.test(location.pathname)
  const isAttivitaPage = /^\/attivita\/[^/]+$/.test(location.pathname)
  const isPaginaModificabile = ['/', '/chiesa', '/attivita'].includes(location.pathname) || isOperaPage || isAttivitaPage

  // Nascondo la matita se non sono admin, se la pagina non è modificabile o se sto modificando
  if (!isAdmin || !isPaginaModificabile || isEditMode) return null

  // Altrimenti torno il bottone
  return (
    <button className="matita-btn" title="Modifica pagina" onClick={() => setIsEditMode(true)}>
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7a5a5a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    </button>
  )
}

//* ----------------------------------------------------------------------------------------------------
//* Componente App
function App() {
  // State per gestione admin
  const [isAdmin, setIsAdmin] = useState(() => localStorage.getItem('isAdmin') === '1')
  const [isEditMode, setIsEditMode] = useState(false)
  const [logoChiesa, setLogoChiesa] = useState<Logo | null>(null)
  const [logoDiocesi, setLogoDiocesi] = useState<Logo | null>(null)

  useEffect(() => {
    fetchLoghi().then(l => { setLogoChiesa(l.chiesa); setLogoDiocesi(l.diocesi) })
  }, [])
  const [mostraLogin, setMostraLogin] = useState(false)
  const [loginUtente, setLoginUtente] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginErrore, setLoginErrore] = useState<'credenziali' | 'errore' | null>(null)

  // Stato navigazione per la barra di caricamento
  const navigation = useNavigation()

  // Fetch api per il login come admin
  async function handleLogin() {
    const esito = await loginAdmin(loginUtente, loginPassword)
    if (esito === 'ok') {
      localStorage.setItem('isAdmin', '1')
      setIsAdmin(true)
      setMostraLogin(false)
      setLoginErrore(null)
      setLoginUtente('')
      setLoginPassword('')
    } else {
      setLoginErrore(esito)
    }
  }

  // Logout da admin
  function handleLogout() {
    localStorage.removeItem('isAdmin')
    setIsAdmin(false)
    setIsEditMode(false)
  }

  //* ------------------------------------------------------------------------------------------------
  //* Render (passando come props del context le funzioni e stati per la gestione admin)
  return (
    <AdminContext.Provider value={{ isAdmin, onApriAdmin: () => setMostraLogin(true), onLogout: handleLogout, isEditMode, setIsEditMode, logoChiesa, logoDiocesi, setLogoChiesa, setLogoDiocesi }}>

      {/* Barra di caricamento durante la navigazione (visibile mentre il loader gira) */}
      {navigation.state === 'loading' && <div className="pagina-caricamento-bar" />}

      <ScrollToTop />

      {/* Render della pagina corrente (sostituisce <Routes>) */}
      <Outlet />

      {/* Modal login (campo username e password con bottone mostra/nascondi password) */}
      {mostraLogin && (
        <div className="modal-overlay" onClick={() => { setMostraLogin(false); setLoginErrore(null) }}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2 className="modal-titolo">Accesso amministratori</h2>

            <input
              className="modal-campo"
              type="text"
              placeholder="Nome utente"
              value={loginUtente}
              onChange={e => setLoginUtente(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleLogin() }}
            />

            <CampoPassword
              value={loginPassword}
              onChange={setLoginPassword}
              placeholder="Password"
              onKeyDown={e => { if (e.key === 'Enter') handleLogin() }}
            />

            {loginErrore === 'credenziali' && <p className="modal-errore">Username o password errati</p>}
            {loginErrore === 'errore' && <p className="modal-errore">Errore di connessione, riprova</p>}

            <div className="modal-bottoni">
              <button className="modal-btn-annulla" onClick={() => {
                setMostraLogin(false); setLoginErrore(null); setLoginUtente(''); setLoginPassword('')
              }}>Annulla</button>

              <button className="modal-btn-accedi" onClick={handleLogin}>Accedi</button>
            </div>

          </div>
        </div>
      )}

      <MatitaBtn />
    </AdminContext.Provider>
  )
}

export default App
