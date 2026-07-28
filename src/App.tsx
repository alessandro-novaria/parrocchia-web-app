import { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigation } from 'react-router-dom'
import './style/App.css'
import { AdminContext, useAdmin } from './AdminContext'
import { loginAdmin, fetchLoghi, richiestaResetPassword, impostaPrimaPassword } from './api'
import type { Logo } from './api'
import CampoPassword from './components/CampoPassword'
import RequisitPassword from './components/RequisitPassword'
import { passwordValida } from './utils/password'
import Chatbot from './components/Chatbot'

//* ----------------------------------------------------------------------------------------------------
//* ChatbotGlobale — legge la route corrente e passa gli slug corretti al Chatbot
function ChatbotGlobale() {
  const { pathname } = useLocation()
  const operaMatch = pathname.match(/^\/opera\/([^/]+)$/)
  const attivitaMatch = pathname.match(/^\/attivita\/([^/]+)$/)
  return (
    <Chatbot
      slugOpera={operaMatch?.[1]}
      slugAttivita={attivitaMatch?.[1]}
    />
  )
}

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
  const [logoFavicon, setLogoFavicon] = useState<Logo | null>(null)

  // State per gestione modal login e recupero password
  const [mostraLogin, setMostraLogin] = useState(false)
  const [loginUtente, setLoginUtente] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginErrore, setLoginErrore] = useState<'credenziali' | 'errore' | null>(null)
  const [vistaModal, setVistaModal] = useState<'login' | 'richiesta_reset' | 'reset_inviato' | 'primo_accesso'>('login')
  const [resetEmail, setResetEmail] = useState('')
  const [resetCaricamento, setResetCaricamento] = useState(false)
  const [primoAccessoPassword, setPrimoAccessoPassword] = useState('')
  const [primoAccessoConferma, setPrimoAccessoConferma] = useState('')
  const [primoAccessoEmail, setPrimoAccessoEmail] = useState('')
  const [primoAccessoErrore, setPrimoAccessoErrore] = useState<'non_coincidono' | 'password_debole' | 'email_non_valida' | 'errore' | null>(null)
  const [primoAccessoCaricamento, setPrimoAccessoCaricamento] = useState(false)

  // Stato navigazione per la barra di caricamento
  const navigation = useNavigation()

  // UseEffect per i loghi (fetchati all'avvio dell'app)
  useEffect(() => {
    fetchLoghi().then(l => { setLogoChiesa(l.chiesa); setLogoDiocesi(l.diocesi); setLogoFavicon(l.favicon) })
  }, [])

  // Costante per definire la favicon di default
  const FAVICON_DEFAULT = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="42" y="8" width="16" height="84" rx="3" fill="%237a5a5a"/><rect x="13" y="28" width="74" height="16" rx="3" fill="%237a5a5a"/></svg>')}`

  // UseEffect per aggiornare la favicon dinamicamente in base al logo (favicon > chiesa > default)
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]') ?? document.createElement('link')
    link.rel = 'icon'

    if (logoFavicon?.percorso)
      link.href = logoFavicon.percorso
    else if (logoChiesa?.percorso)
      link.href = logoChiesa.percorso
    else
      link.href = FAVICON_DEFAULT

    if (!document.head.contains(link))
      document.head.appendChild(link)
  }, [logoFavicon, logoChiesa])

  //* ------------------------------------------------------------------------------------------------
  //* Funzioni
  // Funzione per chiudere la modal di login/reset e resettare tutti i campi e stati associati
  function chiudiModal() {
    setMostraLogin(false)
    setLoginErrore(null)
    setLoginUtente('')
    setLoginPassword('')
    setVistaModal('login')
    setResetEmail('')
    setPrimoAccessoPassword('')
    setPrimoAccessoConferma('')
    setPrimoAccessoEmail('')
    setPrimoAccessoErrore(null)
    setPrimoAccessoCaricamento(false)
  }

  // Funzione per gestire la richiesta di reset password
  async function handleRichiestaReset() {
    setResetCaricamento(true)
    await richiestaResetPassword(resetEmail.trim())
    setResetCaricamento(false)
    setVistaModal('reset_inviato')
  }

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
    }
    else if (esito === 'primo_accesso') {
      setVistaModal('primo_accesso')
      setLoginErrore(null)
    }
    else {
      setLoginErrore(esito)
    }
  }

  // Primo accesso per impostare la password e accedere direttamente
  async function handlePrimoAccesso() {
    if (primoAccessoPassword !== primoAccessoConferma) {
      setPrimoAccessoErrore('non_coincidono');
      return
    }

    if (!passwordValida(primoAccessoPassword)) {
      setPrimoAccessoErrore('password_debole');
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(primoAccessoEmail.trim())) {
      setPrimoAccessoErrore('email_non_valida')
      return
    }

    setPrimoAccessoCaricamento(true)
    const esito = await impostaPrimaPassword(primoAccessoPassword, primoAccessoEmail.trim())
    setPrimoAccessoCaricamento(false)

    if (esito === 'ok') {
      localStorage.setItem('isAdmin', '1')
      setIsAdmin(true)
      setMostraLogin(false)
      setVistaModal('login')
      setLoginUtente('')
      setLoginPassword('')
      setPrimoAccessoPassword('')
      setPrimoAccessoConferma('')
      setPrimoAccessoEmail('')
      setPrimoAccessoErrore(null)
    }
    else {
      setPrimoAccessoErrore('errore')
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
    <AdminContext.Provider value={{ isAdmin, onApriAdmin: () => setMostraLogin(true), onLogout: handleLogout, isEditMode, setIsEditMode, logoChiesa, logoDiocesi, logoFavicon, setLogoChiesa, setLogoDiocesi, setLogoFavicon }}>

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
              {vistaModal !== 'login' && vistaModal !== 'reset_inviato' && vistaModal !== 'primo_accesso' && (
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
                {vistaModal === 'primo_accesso' && 'Imposta la tua password'}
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

            {vistaModal === 'primo_accesso' && (
              <div className="area-personale-form">
                <p className="area-personale-suggerimento" style={{ textAlign: 'center' }}>
                  Benvenuto. Scegli una password e inserisci la tua email.
                  Potrai modificarli in qualsiasi momento dall'area personale.
                </p>
                <CampoPassword
                  value={primoAccessoPassword}
                  onChange={setPrimoAccessoPassword}
                  placeholder="Nuova password"
                />
                <RequisitPassword password={primoAccessoPassword} />
                <CampoPassword
                  value={primoAccessoConferma}
                  onChange={setPrimoAccessoConferma}
                  placeholder="Conferma password"
                />
                <input
                  className="modal-campo"
                  type="email"
                  placeholder="Email per recupero password"
                  value={primoAccessoEmail}
                  onChange={e => setPrimoAccessoEmail(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handlePrimoAccesso() }}
                />
                {primoAccessoErrore === 'non_coincidono' && <p className="modal-errore">Le password non coincidono</p>}
                {primoAccessoErrore === 'password_debole' && <p className="modal-errore">La password non soddisfa i requisiti</p>}
                {primoAccessoErrore === 'email_non_valida' && <p className="modal-errore">Inserisci un indirizzo email valido</p>}
                {primoAccessoErrore === 'errore' && <p className="modal-errore">Errore di connessione, riprova</p>}
                <div className="modal-bottoni" style={{ justifyContent: 'center' }}>
                  <button className="modal-btn-accedi" onClick={handlePrimoAccesso} disabled={primoAccessoCaricamento}>
                    {primoAccessoCaricamento ? 'Salvataggio…' : 'Conferma e accedi'}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      <MatitaBtn />
      <ChatbotGlobale />
    </AdminContext.Provider>
  )
}

export default App
