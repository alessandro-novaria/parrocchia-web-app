import { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigation } from 'react-router-dom'
import './style/App.css'
import { AdminContext, useAdmin } from './AdminContext'
import { loginAdmin, fetchLoghi, richiestaResetPassword } from './api'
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
  const [vistaModal, setVistaModal] = useState<'login' | 'richiesta_reset' | 'reset_inviato'>('login')
  const [resetEmail, setResetEmail] = useState('')
  const [resetCaricamento, setResetCaricamento] = useState(false)

  function chiudiModal() {
    setMostraLogin(false)
    setLoginErrore(null)
    setLoginUtente('')
    setLoginPassword('')
    setVistaModal('login')
    setResetEmail('')
  }

  async function handleRichiestaReset() {
    setResetCaricamento(true)
    await richiestaResetPassword(resetEmail.trim())
    setResetCaricamento(false)
    setVistaModal('reset_inviato')
  }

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

      {/* Modal login / recupero password */}
      {mostraLogin && (
        <div className="modal-overlay" onClick={chiudiModal}>
          <div className="area-personale-box" onClick={e => e.stopPropagation()}>

            <div className="area-personale-header">
              {vistaModal !== 'login' && vistaModal !== 'reset_inviato' && (
                <button className="area-personale-back" onClick={() => setVistaModal('login')}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
              )}
              <h2 className="modal-titolo" style={{ flex: 1 }}>
                {vistaModal === 'login' && 'Accesso amministratori'}
                {vistaModal === 'richiesta_reset' && 'Recupero password'}
                {vistaModal === 'reset_inviato' && 'Email inviata'}
              </h2>
            </div>

            {vistaModal === 'login' && (
              <div className="area-personale-form">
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
                  <button className="modal-btn-annulla" onClick={chiudiModal}>Annulla</button>
                  <button className="modal-btn-accedi" onClick={handleLogin}>Accedi</button>
                </div>
                <button
                  onClick={() => setVistaModal('richiesta_reset')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', color: '#9a8a7a', padding: 0, alignSelf: 'center' }}
                >
                  Password dimenticata?
                </button>
              </div>
            )}

            {vistaModal === 'richiesta_reset' && (
              <div className="area-personale-form">
                <p className="area-personale-suggerimento" style={{ textAlign: 'center' }}>
                  Inserisci l'email associata all'account. Riceverai un link per impostare una nuova password.
                </p>
                <input
                  className="modal-campo"
                  type="email"
                  placeholder="Email"
                  value={resetEmail}
                  onChange={e => setResetEmail(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleRichiestaReset() }}
                />
                <div className="modal-bottoni">
                  <button className="modal-btn-annulla" onClick={() => setVistaModal('login')}>Annulla</button>
                  <button className="modal-btn-accedi" onClick={handleRichiestaReset} disabled={resetCaricamento}>
                    {resetCaricamento ? 'Invio…' : 'Invia link'}
                  </button>
                </div>
              </div>
            )}

            {vistaModal === 'reset_inviato' && (
              <div className="area-personale-form">
                <p className="area-personale-suggerimento" style={{ textAlign: 'center' }}>
                  Se l'email è associata a un account, riceverai un link entro pochi secondi. Controlla anche la cartella spam.
                </p>
                <div className="modal-bottoni" style={{ justifyContent: 'center' }}>
                  <button className="modal-btn-accedi" onClick={chiudiModal}>Chiudi</button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      <MatitaBtn />
    </AdminContext.Provider>
  )
}

export default App
